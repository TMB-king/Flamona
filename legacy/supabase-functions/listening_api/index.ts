// listening_api v14 — the Listening practice section.
// Video library curated by the admin: uploaded files (private storage bucket, signed URLs)
// or YouTube links. Per-user notes and watch progress. Transcripts are time-synced:
//   youtube  -> the video's own caption track, tried in this order:
//               1) InnerTube player API / watch-page scrape (direct, but YouTube
//                  bot-gates most datacenter IPs, including Supabase egress)
//               2) Piped mirror instances (proxy the same caption data, not gated)
//               3) Invidious instances (same idea as Piped, different network)
//               4) FALLBACK: Google Gemini transcribes the YouTube URL directly. It is
//                  asked for clock-string timestamps ("M:SS") because it reliably reads
//                  the player clock but botches the arithmetic converting it to seconds
//                  (e.g. it used to emit 1:02 as "102"). Real captions are always preferred.
//   upload   -> Google Gemini speech-to-text transcribes the stored file with timestamps.
// image_note  -> Claude vision turns a photo of notes into clean text for the Notes panel.
// quiz_get    -> Claude writes a 10–30 question comprehension quiz (6 types) from the
//                transcript; built once per video (atomic claim) and saved for everyone.
// summary_get -> Claude writes a short AI description of the video from the transcript;
//                built once per video (atomic claim, same pattern as the quiz) and shared.
// dict_advice -> Claude compares a learner's dictation attempt with the real transcript
//                and returns short personal coaching advice (per attempt, not cached).
// like_toggle / save_toggle -> per-user like and bookmark on a video (listening_likes /
//                listening_saves); `get` returns the like count + this user's states and
//                `list` marks each item with `saved` + a global `likes` count for the cards.
// Titles come from YouTube's oEmbed endpoint (reliable) with the watch-page scrape as backup.
// Transcripts are saved once to listening_videos.transcript and reused by everyone; builders
// take an atomic claim on the row so only one build ever runs (others are told to wait).
// v10: background transcript builds are wrapped in EdgeRuntime.waitUntil so they survive
//      after the response is sent, and the user `transcribe` action treats a pending claim
//      older than PENDING_STALE_MS as dead and rebuilds instead of reporting "busy".
// v11: `kind` column — 'video' (default) or 'audio' (dictation clips for the Transcript
//      section, uploaded by the admin). Audio rows use levels Easy / Middle / Hard.
// v12: dict_advice action (Claude coaching on dictation results).
// v13: watching and listening are FREE for everyone; only actions that make an AI model
//      actually RUN are paid (aiAllowed gate -> { ok:false, error:'ai_locked' }).
// v14: the paid gate is narrowed to image_note ONLY — Claude vision on a photo of notes,
//      which is expensive and never cached. quiz_get, summary_get and dict_advice are now
//      FREE for everyone, including a real Claude call. `transcribe` is free as before:
//      the transcript is the video's subtitles, i.e. content, cached per video in
//      listening_videos.transcript.
//
// verify_jwt is OFF because this function serves two auth paths and checks both itself:
//   * user actions   -> require a real Supabase session JWT (validated via auth.getUser)
//   * admin actions  -> require the admin email+password via the admin_ok SECURITY DEFINER RPC
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const GKEY = (Deno.env.get('GEMINI_API_KEY') || '').trim();
const BUCKET = 'listening-videos';
const SIGN_SECS = 60 * 60 * 12;
const MAX_STT_BYTES = 60 * 1024 * 1024;
const STT_MODEL = 'gemini-2.5-flash';
const PENDING_STALE_MS = 10 * 60 * 1000;
const PIPED_HOSTS = ['api.piped.private.coffee', 'pipedapi.adminforge.de', 'pipedapi.kavin.rocks', 'pipedapi.drgns.space'];
const INVIDIOUS_HOSTS = ['inv.nadeko.net', 'yewtu.be', 'invidious.nerdvpn.de', 'iv.melmac.space', 'invidious.f5.si'];
const OWNER_EMAILS = ['tmbdevtojiddinov@gmail.com'];

/* ---- paid gate for image_note only ----
   Watching, listening, the transcript, the quiz, the AI summary and the dictation
   advice are all free. Only image_note (Claude vision, uncached) requires a paid plan. */
async function aiAllowed(admin: any, userId: string, email: string): Promise<boolean> {
  if (OWNER_EMAILS.includes(String(email || '').toLowerCase())) return true;
  const { data: st } = await admin.from('user_state').select('pro, plan, flamona_ai, article_access').eq('user_id', userId).maybeSingle();
  return !!st?.pro || !!st?.flamona_ai || !!st?.article_access || (!!st?.plan && st.plan !== 'free');
}

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
// keep a background promise alive after the response is sent; without this the
// runtime kills the isolate mid-build and the row stays "pending" forever
function inBackground(p: Promise<unknown>) {
  try { (globalThis as any).EdgeRuntime?.waitUntil?.(p); } catch (_e) { /* older runtime: best effort */ }
}
// a pending claim older than PENDING_STALE_MS belongs to a dead build
function pendingIsStale(row: any): boolean {
  if (row?.transcript_status !== 'pending') return false;
  const t = new Date(row.transcript_started_at || 0).getTime();
  return !isFinite(t) || t === 0 || (Date.now() - t) > PENDING_STALE_MS;
}

/* ---------------- Claude (shared by image_note + quiz + summary + dict_advice) ---------------- */
async function claudeCfg(admin: any): Promise<{ key: string; model: string }> {
  const { data: cfg } = await admin.from('app_config').select('key, value').in('key', ['claude_api_key', 'claude_model']);
  const map: Record<string, string> = {};
  (cfg || []).forEach((c: any) => { map[c.key] = c.value; });
  return { key: (map['claude_api_key'] || '').trim(), model: (map['claude_model'] || 'claude-3-5-haiku-20241022').trim() };
}
async function claudeCall(key: string, model: string, content: any, maxTokens: number): Promise<string> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'user', content }] }),
  });
  const j = await r.json().catch(() => null);
  if (r.status !== 200) throw new Error('ai_' + r.status + ': ' + JSON.stringify(j?.error || '').slice(0, 150));
  return (j?.content || []).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('');
}

/* ---------------- YouTube helpers ---------------- */
function extractVideoId(input: string): string | null {
  const s = String(input || '').trim();
  const m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/|v\/))([a-zA-Z0-9_-]{6,15})/);
  if (m) return m[1];
  if (/^[a-zA-Z0-9_-]{6,15}$/.test(s) && !s.includes('.')) return s;
  try { const u = new URL(s); const v = u.searchParams.get('v'); if (v) return v; } catch (_e) { /* not a URL */ }
  return null;
}

async function fetchOEmbedTitle(videoId: string): Promise<string> {
  try {
    const r = await fetch('https://www.youtube.com/oembed?url=' + encodeURIComponent('https://www.youtube.com/watch?v=' + videoId) + '&format=json');
    if (!r.ok) return '';
    const j = await r.json().catch(() => null);
    return String(j?.title || '').trim();
  } catch (_e) { return ''; }
}

async function fetchWatchPage(videoId: string): Promise<{ html: string; title: string; durationSecs: number }> {
  const res = await fetch(`https://www.youtube.com/watch?v=${videoId}`, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  });
  if (!res.ok) throw new Error('video_page_failed');
  const html = await res.text();
  const titleMatch = html.match(/<meta name="title" content="([^"]*)"/) || html.match(/<title>([^<]*)<\/title>/);
  const title = titleMatch ? titleMatch[1].replace(/ - YouTube$/, '').trim() : '';
  const durMatch = html.match(/"lengthSeconds":"(\d+)"/);
  const durationSecs = durMatch ? parseInt(durMatch[1], 10) : 0;
  return { html, title, durationSecs };
}

function parseCaptionTracks(html: string): any[] {
  const parts = html.split('"captionTracks":');
  if (parts.length < 2) return [];
  const tail = parts[1];
  const endIdx = tail.indexOf(',"audioTracks"');
  const arrText = (endIdx > -1 ? tail.slice(0, endIdx) : tail).replace(/\n/g, '');
  try { return JSON.parse(arrText); } catch (_e) { return []; }
}
function pickTrack(tracks: any[]): any | null {
  if (!tracks || !tracks.length) return null;
  const en = tracks.filter((t) => String(t.languageCode || '').toLowerCase().startsWith('en'));
  if (en.length) return en.find((t) => t.kind !== 'asr') || en[0];
  return tracks.find((t) => t.kind !== 'asr') || tracks[0];
}

async function innertubeCaptionTracks(videoId: string): Promise<any[]> {
  const clients = [
    { ctx: { clientName: 'ANDROID', clientVersion: '20.10.38', androidSdkVersion: 30, hl: 'en' }, key: 'AIzaSyA8eiZmM1FaDVjRy-df2KTyQ_vz_yYM39w', ua: 'com.google.android.youtube/20.10.38 (Linux; U; Android 11) gzip' },
    { ctx: { clientName: 'WEB', clientVersion: '2.20250620.00.00', hl: 'en' }, key: 'AIzaSyAO_FJ2SlqU8Q4STEHLGCilw_Y9_11qcW8', ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36' },
  ];
  for (const c of clients) {
    try {
      const r = await fetch('https://www.youtube.com/youtubei/v1/player?key=' + c.key + '&prettyPrint=false', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'user-agent': c.ua },
        body: JSON.stringify({ videoId, context: { client: c.ctx } }),
      });
      if (!r.ok) continue;
      const j = await r.json().catch(() => null);
      const tracks = j?.captions?.playerCaptionsTracklistRenderer?.captionTracks;
      if (Array.isArray(tracks) && tracks.length) return tracks;
    } catch (_e) { /* try the next client */ }
  }
  return [];
}

/* ---------------- caption text parsing (json3 / TTML / VTT / srv XML) ---------------- */
const decodeEnt = (s: string) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

function parseClock(v: string): number {
  const sm = String(v).match(/^([\d.]+)s$/); if (sm) return parseFloat(sm[1]);
  const p = String(v).split(':').map(parseFloat);
  if (p.length === 3) return p[0] * 3600 + p[1] * 60 + p[2];
  if (p.length === 2) return p[0] * 60 + p[1];
  return parseFloat(v) || 0;
}

function parseCaptionText(txt: string): any[] {
  const segments: any[] = [];
  const push = (t: number, end: number, raw: string) => {
    const text = decodeEnt(raw.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim();
    if (!text) return;
    segments.push({ t: Math.round(t * 10) / 10, d: Math.max(0, Math.round((end - t) * 10) / 10), text });
  };
  try {
    const j = JSON.parse(txt);
    for (const e of j.events || []) {
      if (!e.segs) continue;
      const text = e.segs.map((s: any) => s.utf8 || '').join('').replace(/\n/g, ' ').replace(/\s+/g, ' ').trim();
      if (!text) continue;
      const t = (e.tStartMs || 0) / 1000;
      segments.push({ t: Math.round(t * 10) / 10, d: Math.round(((e.dDurationMs || 0) / 1000) * 10) / 10, text });
    }
    if (segments.length) return segments;
  } catch (_e) { /* not json3 */ }
  for (const m of txt.matchAll(/<p[^>]*\bbegin="([^"]+)"[^>]*\bend="([^"]+)"[^>]*>([\s\S]*?)<\/p>/g)) push(parseClock(m[1]), parseClock(m[2]), m[3]);
  if (segments.length) return segments;
  const toS = (h: string, m: string, s: string, ms: string) => (+h) * 3600 + (+m) * 60 + (+s) + (+ms) / 1000;
  for (const m of txt.matchAll(/(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})\s*-->\s*(?:(\d+):)?(\d{2}):(\d{2})[.,](\d{3})[^\n]*\n([\s\S]*?)(?=\n\n|\n*$)/g)) {
    push(toS(m[1] || '0', m[2], m[3], m[4]), toS(m[5] || '0', m[6], m[7], m[8]), m[9]);
  }
  if (segments.length) return segments;
  for (const m of txt.matchAll(/<text start="([\d.]+)"(?: dur="([\d.]+)")?[^>]*>([\s\S]*?)<\/text>/g)) {
    const t = parseFloat(m[1]);
    push(t, t + parseFloat(m[2] || '0'), m[3]);
  }
  return segments;
}

async function fetchTrackSegments(baseUrl: string): Promise<any[]> {
  let url = String(baseUrl).replace(/([?&])fmt=[^&]*&?/, '$1').replace(/[?&]$/, '');
  url += (url.includes('?') ? '&' : '?') + 'fmt=json3';
  const r = await fetch(url);
  if (!r.ok) throw new Error('captions_fetch_failed');
  return parseCaptionText(await r.text());
}

async function pipedCaptions(videoId: string): Promise<{ segments: any[]; duration: number }> {
  let lastErr = 'no_captions';
  for (const host of PIPED_HOSTS) {
    try {
      const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 9000);
      const r = await fetch(`https://${host}/streams/${videoId}`, { signal: ac.signal });
      clearTimeout(to);
      if (!r.ok) { lastErr = 'piped_' + r.status; continue; }
      const j = await r.json().catch(() => null);
      const subs = j?.subtitles || [];
      if (!subs.length) { lastErr = 'no_captions'; continue; }
      const en = subs.filter((s: any) => String(s.code || '').toLowerCase().startsWith('en'));
      const pick = en.find((s: any) => !s.autoGenerated) || en[0] || subs[0];
      if (!pick?.url) { lastErr = 'no_captions'; continue; }
      const tr = await fetch(pick.url);
      if (!tr.ok) { lastErr = 'captions_fetch_failed'; continue; }
      const segments = parseCaptionText(await tr.text());
      if (segments.length) return { segments, duration: Math.max(0, Math.round(Number(j?.duration) || 0)) };
      lastErr = 'captions_empty';
    } catch (_e) { lastErr = 'piped_unreachable'; }
  }
  throw new Error(lastErr);
}

async function invidiousCaptions(videoId: string): Promise<{ segments: any[]; duration: number }> {
  let lastErr = 'no_captions';
  for (const host of INVIDIOUS_HOSTS) {
    try {
      const ac = new AbortController(); const to = setTimeout(() => ac.abort(), 9000);
      const r = await fetch(`https://${host}/api/v1/captions/${videoId}`, { signal: ac.signal });
      clearTimeout(to);
      if (!r.ok) { lastErr = 'invidious_' + r.status; continue; }
      const j = await r.json().catch(() => null);
      const caps = j?.captions || [];
      if (!caps.length) { lastErr = 'no_captions'; continue; }
      const en = caps.filter((c: any) => String(c.language_code || c.languageCode || '').toLowerCase().startsWith('en'));
      const pick = en.find((c: any) => !/auto/i.test(String(c.label || ''))) || en[0] || caps[0];
      if (!pick?.url) { lastErr = 'no_captions'; continue; }
      const tr = await fetch(String(pick.url).startsWith('http') ? pick.url : `https://${host}${pick.url}`);
      if (!tr.ok) { lastErr = 'captions_fetch_failed'; continue; }
      const segments = parseCaptionText(await tr.text());
      if (segments.length) return { segments, duration: 0 };
      lastErr = 'captions_empty';
    } catch (_e) { lastErr = 'invidious_unreachable'; }
  }
  throw new Error(lastErr);
}

async function youtubeCaptions(videoId: string): Promise<{ segments: any[]; duration: number }> {
  let track = pickTrack(await innertubeCaptionTracks(videoId));
  if (!track || !track.baseUrl) {
    try { const { html } = await fetchWatchPage(videoId); track = pickTrack(parseCaptionTracks(html)); } catch (_e) { /* gated: mirrors below */ }
  }
  if (track && track.baseUrl) {
    try { const segments = await fetchTrackSegments(track.baseUrl); if (segments.length) return { segments, duration: 0 }; } catch (_e) { /* mirrors below */ }
  }
  try { return await pipedCaptions(videoId); } catch (_e) { return invidiousCaptions(videoId); }
}

/* ---------------- Gemini speech-to-text ---------------- */
const STT_PROMPT = `Transcribe the speech in this media with timestamps.
Return ONLY valid JSON (no markdown fences, no prose) with exactly this shape:
{"segments": [{"t": "M:SS", "text": string}]}
Rules:
- "t" is the START time of the segment as a clock string, exactly as a video player would show it: "M:SS" (e.g. "0:07", "1:02", "12:45"), or "H:MM:SS" past one hour.
- Never write times as raw seconds. Timestamps must be strictly increasing.
- Each segment is one short spoken phrase or sentence (roughly 3-12 words), in the order spoken.
- Transcribe exactly what is said, in the language spoken. Do not summarize, do not translate.
- Skip long silences and music; only include actual speech.`;

function segTime(v: any): number {
  if (typeof v === 'number' && isFinite(v)) return v;
  const s = String(v ?? '').trim();
  if (!s) return NaN;
  if (s.includes(':')) {
    const p = s.split(':').map((x) => parseFloat(x));
    if (p.some((x) => !isFinite(x) || x < 0)) return NaN;
    return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0];
  }
  const n = parseFloat(s);
  return isFinite(n) ? n : NaN;
}

function normalizeSegments(raw: any[]): any[] {
  const segments = (Array.isArray(raw) ? raw : [])
    .map((s: any) => ({ t: Math.round(Math.max(0, segTime(s?.t)) * 10) / 10, text: String(s?.text || '').trim() }))
    .filter((s: any) => s.text && isFinite(s.t))
    .sort((a: any, b: any) => a.t - b.t)
    .map((s: any, i: number, arr: any[]) => ({ ...s, d: i + 1 < arr.length ? Math.max(0.5, Math.round((arr[i + 1].t - s.t) * 10) / 10) : 4 }));
  if (!segments.length) throw new Error('stt_empty');
  return segments;
}

async function geminiSTT(mediaPart: any): Promise<any[]> {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${STT_MODEL}:generateContent?key=${GKEY}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [mediaPart, { text: STT_PROMPT }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 60000 },
    }),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error('gemini_stt_' + r.status + ': ' + String(j?.error?.message || '').slice(0, 200));
  const text = (j?.candidates?.[0]?.content?.parts || []).map((p: any) => p.text || '').join('');
  const m = text.match(/\{[\s\S]*\}/);
  if (!m) throw new Error('stt_no_json');
  let parsed: any;
  try { parsed = JSON.parse(m[0]); } catch (_e) { throw new Error('stt_bad_json'); }
  return normalizeSegments(parsed?.segments);
}

async function geminiYoutubeTranscribe(videoId: string): Promise<any[]> {
  return geminiSTT({ file_data: { file_uri: 'https://www.youtube.com/watch?v=' + videoId } });
}

async function geminiUploadFile(bytes: Uint8Array, mime: string): Promise<string> {
  const start = await fetch(`https://generativelanguage.googleapis.com/upload/v1beta/files?key=${GKEY}`, {
    method: 'POST',
    headers: {
      'X-Goog-Upload-Protocol': 'resumable',
      'X-Goog-Upload-Command': 'start',
      'X-Goog-Upload-Header-Content-Length': String(bytes.byteLength),
      'X-Goog-Upload-Header-Content-Type': mime,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ file: { display_name: 'listening-clip' } }),
  });
  if (!start.ok) throw new Error('gemini_upload_start_' + start.status);
  const uploadUrl = start.headers.get('x-goog-upload-url');
  if (!uploadUrl) throw new Error('gemini_no_upload_url');
  const up = await fetch(uploadUrl, {
    method: 'POST',
    headers: { 'X-Goog-Upload-Command': 'upload, finalize', 'X-Goog-Upload-Offset': '0', 'Content-Type': mime },
    body: bytes,
  });
  if (!up.ok) throw new Error('gemini_upload_' + up.status);
  const info = await up.json();
  let name = info?.file?.name, state = info?.file?.state, uri = info?.file?.uri;
  for (let i = 0; i < 40 && state === 'PROCESSING'; i++) {
    await sleep(3000);
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/${name}?key=${GKEY}`);
    const j = await r.json().catch(() => null);
    state = j?.state; uri = j?.uri || uri;
  }
  if (state !== 'ACTIVE' || !uri) throw new Error('gemini_file_not_ready');
  return uri;
}

async function geminiFileTranscribe(bytes: Uint8Array, mime: string): Promise<any[]> {
  const uri = await geminiUploadFile(bytes, mime);
  return geminiSTT({ file_data: { mime_type: mime, file_uri: uri } });
}

/* ---------------- shared transcript builder (single-runner via atomic claim) ---------------- */
async function claimTranscript(admin: any, id: string): Promise<boolean> {
  const staleIso = new Date(Date.now() - PENDING_STALE_MS).toISOString();
  const { data } = await admin.from('listening_videos')
    .update({ transcript_status: 'pending', transcript_error: null, transcript_started_at: new Date().toISOString() })
    .eq('id', id)
    .or(`transcript_status.in.(none,failed),and(transcript_status.eq.pending,transcript_started_at.lt."${staleIso}"),and(transcript_status.eq.pending,transcript_started_at.is.null)`)
    .select('id');
  return !!(data && data.length);
}

async function buildTranscript(admin: any, row: any): Promise<{ ok: boolean; row?: any; busy?: boolean; error?: string }> {
  if (row.transcript_status === 'ready' && Array.isArray(row.transcript)) return { ok: true, row };
  const claimed = await claimTranscript(admin, row.id);
  if (!claimed) return { ok: false, busy: true, error: 'already_pending' };
  try {
    let segments: any[] = [];
    let realDuration = 0;
    if (row.source === 'youtube') {
      try { const c = await youtubeCaptions(row.video_id); segments = c.segments; realDuration = c.duration; }
      catch (capErr) {
        if (!GKEY) throw capErr;
        segments = await geminiYoutubeTranscribe(row.video_id);
      }
    } else {
      if (!GKEY) throw new Error('no_gemini_key');
      if (!row.file_path) throw new Error('no_file');
      const dl = await admin.storage.from(BUCKET).download(row.file_path);
      if (dl.error || !dl.data) throw new Error('download_failed');
      const buf = new Uint8Array(await dl.data.arrayBuffer());
      if (buf.byteLength > MAX_STT_BYTES) throw new Error('file_too_large_for_stt');
      const ext = (row.file_path.split('.').pop() || 'mp4').toLowerCase();
      const mime = ext === 'webm' ? 'video/webm' : ext === 'mov' ? 'video/quicktime' : ext === 'mp3' ? 'audio/mpeg' : ext === 'wav' ? 'audio/wav' : ext === 'm4a' ? 'audio/mp4' : ext === 'ogg' ? 'audio/ogg' : 'video/mp4';
      segments = await geminiFileTranscribe(buf, mime);
    }

    const patch: any = { transcript: segments, transcript_status: 'ready', transcript_error: null };
    if (realDuration) patch.duration_secs = realDuration;
    else if (!row.duration_secs && segments.length) {
      const last = segments[segments.length - 1];
      patch.duration_secs = Math.round((last.t || 0) + (last.d || 0));
    }
    if (row.source === 'youtube' && !(row.title || '').trim()) {
      const t = await fetchOEmbedTitle(row.video_id);
      if (t) patch.title = t.slice(0, 160);
    }
    const { data: saved, error } = await admin.from('listening_videos').update(patch).eq('id', row.id).select('*').single();
    if (error) throw new Error('db_save_failed');
    return { ok: true, row: saved };
  } catch (e) {
    const msg = String((e as Error)?.message || e).slice(0, 300);
    await admin.from('listening_videos').update({ transcript_status: 'failed', transcript_error: msg }).eq('id', row.id);
    return { ok: false, error: msg };
  }
}

/* ---------------- comprehension quiz (built once, shared by everyone) ---------------- */
function sanitizeQuiz(raw: any): any[] {
  const out: any[] = [];
  for (const q of (Array.isArray(raw) ? raw : [])) {
    const type = String(q?.type || '');
    const text = String(q?.q || '').trim();
    if (!text) continue;
    if (type === 'mcq' || type === 'vocab') {
      const opts = (Array.isArray(q.options) ? q.options : []).map((o: any) => String(o).trim()).filter(Boolean).slice(0, 4);
      const ans = Number(q.answer);
      if (opts.length === 4 && ans >= 0 && ans < 4) out.push({ type, q: text, options: opts, answer: ans });
    } else if (type === 'tf') {
      if (typeof q.answer === 'boolean' || q.answer === 'true' || q.answer === 'false') out.push({ type, q: text, answer: q.answer === true || q.answer === 'true' });
    } else if (type === 'gap') {
      const ans = String(q.answer || '').trim().toLowerCase();
      if (ans && text.includes('____')) out.push({ type, q: text, answer: ans });
    } else if (type === 'short') {
      const ans = String(q.answer || '').trim().toLowerCase();
      if (ans && ans.split(' ').length <= 3) out.push({ type, q: text, answer: ans });
    } else if (type === 'order') {
      const opts = (Array.isArray(q.options) ? q.options : []).map((o: any) => String(o).trim()).filter(Boolean);
      if (opts.length >= 3 && opts.length <= 5) out.push({ type, q: text, options: opts });
    }
  }
  return out;
}

async function buildQuiz(admin: any, row: any): Promise<{ ok: boolean; questions?: any[]; busy?: boolean; error?: string }> {
  if (row.questions_status === 'ready' && Array.isArray(row.questions) && row.questions.length) return { ok: true, questions: row.questions };
  if (row.transcript_status !== 'ready' || !Array.isArray(row.transcript) || !row.transcript.length) return { ok: false, error: 'no_transcript' };
  const staleIso = new Date(Date.now() - PENDING_STALE_MS).toISOString();
  const { data: claim } = await admin.from('listening_videos')
    .update({ questions_status: 'pending', questions_started_at: new Date().toISOString() })
    .eq('id', row.id)
    .or(`questions_status.in.(none,failed),questions_status.is.null,and(questions_status.eq.pending,questions_started_at.lt."${staleIso}"),and(questions_status.eq.pending,questions_started_at.is.null)`)
    .select('id');
  if (!claim || !claim.length) return { ok: false, busy: true };
  try {
    const { key, model } = await claudeCfg(admin);
    if (!key) throw new Error('no_api_key');
    const mins = Math.max(1, (row.duration_secs || 300) / 60);
    const n = Math.max(10, Math.min(30, Math.round(mins * 2.5)));
    const text = row.transcript.map((s: any) => s.text).join(' ').slice(0, 24000);
    const prompt = `You write listening-comprehension quizzes for English learners. Based ONLY on this video transcript, write exactly ${n} questions in English.\n\nDistribute them across ALL SIX types as evenly as possible, interleaved (do not group by type):\n1. "mcq"   - multiple choice about the content. Fields: q, options (exactly 4 short strings), answer (index 0-3 of the correct option).\n2. "tf"    - true/false. Fields: q (a statement), answer (true or false).\n3. "gap"   - one sentence based on the transcript with ONE key word replaced by "____". Fields: q, answer (the missing word, lowercase).\n4. "vocab" - the meaning of a word or phrase AS USED in the video. Fields: q, options (exactly 4), answer (index 0-3).\n5. "order" - put events in the order they happen in the video. Fields: q (short instruction), options (3-5 short events listed IN THE CORRECT ORDER).\n6. "short" - a question answered by ONE word (max two) from the video. Fields: q, answer (lowercase).\n\nRules: every question must be answerable from the transcript alone; cover the WHOLE video from start to end; keep wording short and clear; do not number the questions inside their text.\nReturn ONLY valid JSON, no markdown fences: {"questions":[{"type":"mcq","q":"...","options":["...","...","...","..."],"answer":0}, ...]}\n\nTranscript:\n"""${text}"""`;
    const out = await claudeCall(key, model, prompt, 8000);
    const m = out.match(/\{[\s\S]*\}/);
    if (!m) throw new Error('quiz_no_json');
    const qs = sanitizeQuiz(JSON.parse(m[0])?.questions);
    if (qs.length < 5) throw new Error('quiz_too_few');
    const { error } = await admin.from('listening_videos').update({ questions: qs, questions_status: 'ready' }).eq('id', row.id);
    if (error) throw new Error('db_save_failed');
    return { ok: true, questions: qs };
  } catch (e) {
    const msg = String((e as Error)?.message || e).slice(0, 300);
    await admin.from('listening_videos').update({ questions_status: 'failed' }).eq('id', row.id);
    return { ok: false, error: msg };
  }
}

/* ---------------- AI summary (built once from the transcript, shared by everyone) ---------------- */
async function buildSummary(admin: any, row: any): Promise<{ ok: boolean; summary?: string; busy?: boolean; error?: string }> {
  if (row.summary_status === 'ready' && (row.summary || '').trim()) return { ok: true, summary: row.summary };
  if (row.transcript_status !== 'ready' || !Array.isArray(row.transcript) || !row.transcript.length) return { ok: false, error: 'no_transcript' };
  const staleIso = new Date(Date.now() - PENDING_STALE_MS).toISOString();
  const { data: claim } = await admin.from('listening_videos')
    .update({ summary_status: 'pending', summary_started_at: new Date().toISOString() })
    .eq('id', row.id)
    .or(`summary_status.in.(none,failed),summary_status.is.null,and(summary_status.eq.pending,summary_started_at.lt."${staleIso}"),and(summary_status.eq.pending,summary_started_at.is.null)`)
    .select('id');
  if (!claim || !claim.length) return { ok: false, busy: true };
  try {
    const { key, model } = await claudeCfg(admin);
    if (!key) throw new Error('no_api_key');
    const text = row.transcript.map((s: any) => s.text).join(' ').slice(0, 24000);
    const prompt = `Based ONLY on this video transcript, write a short description of the video for an English-learning app. It appears under the video before the learner watches it.\n\nRules:\n- 2 to 4 sentences, 90 words maximum.\n- Simple, clear English (around B1 level), present tense.\n- Say what the video is about and what happens in it, in order, without giving away small details learners should catch by listening.\n- No greetings, no "In this video..." opener for every sentence, no markdown, no quotes around the text.\nReturn ONLY the description text.\n\nTranscript:\n"""${text}"""`;
    const out = String(await claudeCall(key, model, prompt, 500) || '').trim().replace(/^["'“]|["'”]$/g, '').trim();
    if (out.length < 20) throw new Error('summary_empty');
    const summary = out.slice(0, 1500);
    const { error } = await admin.from('listening_videos').update({ summary, summary_status: 'ready' }).eq('id', row.id);
    if (error) throw new Error('db_save_failed');
    return { ok: true, summary };
  } catch (e) {
    const msg = String((e as Error)?.message || e).slice(0, 300);
    await admin.from('listening_videos').update({ summary_status: 'failed' }).eq('id', row.id);
    return { ok: false, error: msg };
  }
}

/* Which of these rows may this viewer see? Platform rows (no created_by) and
   anything marked public are open; a teacher's private clip is open to that
   teacher, to a class it was handed to, and to a student handed it by name. */
async function scopeToViewer(admin: any, uid: string, rows: any[]): Promise<any[]> {
  if (!rows.some((v) => v.created_by)) return rows;
  const { data: myCls } = await admin.from('class_members').select('class_id').eq('user_id', uid);
  const clsIds = (myCls || []).map((r: any) => r.class_id);
  let q = admin.from('material_shares').select('material_id');
  q = clsIds.length
    ? q.or('user_id.eq.' + uid + ',class_id.in.(' + clsIds.join(',') + ')')
    : q.eq('user_id', uid);
  const { data: shares } = await q;
  const allowed = new Set((shares || []).map((r: any) => r.material_id));
  return rows.filter((v) =>
    !v.created_by || v.visibility === 'public' || v.created_by === uid ||
    (v.material_id && allowed.has(v.material_id)));
}

/* ---------------- request handler ---------------- */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'list');
    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    /* ---------- admin actions ---------- */
    if (action.startsWith('admin_')) {
      const email = String(body?.email || ''), pass = String(body?.pass || '');
      const chk = await admin.rpc('admin_ok', { p_email: email, p_pass: pass });
      if (chk.error || chk.data !== true) return json({ ok: false, error: 'admin_auth' }, 403);

      if (action === 'admin_list') {
        const { data, error } = await admin.from('listening_videos').select('*').order('created_at', { ascending: false });
        if (error) return json({ ok: false, error: 'db_error' }, 500);
        return json({ ok: true, items: data || [] });
      }

      if (action === 'admin_add_youtube') {
        const videoId = extractVideoId(String(body?.url || ''));
        if (!videoId) return json({ ok: false, error: 'bad_url', message: 'Could not read a YouTube video ID from that link.' }, 400);
        const { data: existing } = await admin.from('listening_videos').select('id').eq('video_id', videoId).maybeSingle();
        if (existing) return json({ ok: false, error: 'duplicate', message: 'That video is already in the library.' }, 409);
        let title = String(body?.title || '').trim(), durationSecs = 0;
        if (!title) title = await fetchOEmbedTitle(videoId);
        try { const p = await fetchWatchPage(videoId); if (!title) title = p.title; durationSecs = p.durationSecs; } catch (_e) { /* oEmbed already tried */ }
        if (!title) title = videoId;
        const level = ['Beginner', 'Intermediate', 'Advanced'].includes(body?.level) ? body.level : 'Intermediate';
        const { data: saved, error } = await admin.from('listening_videos').insert({
          source: 'youtube', video_id: videoId, title: title.slice(0, 160),
          description: String(body?.description || '').slice(0, 500), level, duration_secs: durationSecs, kind: 'video',
        }).select('*').single();
        if (error || !saved) return json({ ok: false, error: 'db_error' }, 500);
        // waitUntil keeps the build alive after this response returns
        inBackground(buildTranscript(admin, saved).catch(() => {}));
        return json({ ok: true, item: saved });
      }

      if (action === 'admin_upload_url') {
        const fname = String(body?.filename || 'video.mp4').replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `uploads/${crypto.randomUUID()}_${fname}`.slice(0, 180);
        const { data, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(path);
        if (error || !data) return json({ ok: false, error: 'sign_failed', detail: error?.message }, 500);
        return json({ ok: true, path, token: data.token });
      }

      if (action === 'admin_register_upload') {
        const path = String(body?.path || '');
        if (!path.startsWith('uploads/')) return json({ ok: false, error: 'bad_path' }, 400);
        // kind 'audio' = a dictation clip for the Transcript section (Easy/Middle/Hard);
        // kind 'video' = a normal listening video (Beginner/Intermediate/Advanced)
        const kind = body?.kind === 'audio' ? 'audio' : 'video';
        const allowed = kind === 'audio' ? ['Easy', 'Middle', 'Hard'] : ['Beginner', 'Intermediate', 'Advanced'];
        const level = allowed.includes(body?.level) ? body.level : (kind === 'audio' ? 'Middle' : 'Intermediate');
        const { data: saved, error } = await admin.from('listening_videos').insert({
          source: 'upload', file_path: path, kind,
          title: String(body?.title || 'Untitled').slice(0, 160),
          description: String(body?.description || '').slice(0, 500),
          level, duration_secs: Math.max(0, Math.round(Number(body?.duration_secs) || 0)),
        }).select('*').single();
        if (error || !saved) return json({ ok: false, error: 'db_error' }, 500);
        return json({ ok: true, item: saved });
      }

      if (action === 'admin_delete') {
        const id = String(body?.id || '');
        const { data: row } = await admin.from('listening_videos').select('file_path').eq('id', id).maybeSingle();
        if (row?.file_path) { try { await admin.storage.from(BUCKET).remove([row.file_path]); } catch (_e) { /* best effort */ } }
        const { error } = await admin.from('listening_videos').delete().eq('id', id);
        if (error) return json({ ok: false, error: 'db_error' }, 500);
        return json({ ok: true });
      }

      if (action === 'admin_transcribe') {
        const id = String(body?.id || '');
        const { data: row } = await admin.from('listening_videos').select('*').eq('id', id).maybeSingle();
        if (!row) return json({ ok: false, error: 'not_found' }, 404);
        const r = await buildTranscript(admin, row);
        if (!r.ok && r.busy) return json({ ok: true, pending: true, busy: true, message: 'A transcript build is already running for this video. It will finish on its own.' });
        return r.ok ? json({ ok: true, item: r.row }) : json({ ok: false, error: 'transcribe_failed', detail: r.error }, 502);
      }

      return json({ ok: false, error: 'unknown_action' }, 400);
    }

    /* ---------- user actions ---------- */
    const auth = req.headers.get('Authorization') || '';
    if (!auth) return json({ ok: false, error: 'auth' }, 401);
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data: ures } = await userClient.auth.getUser();
    const user = ures?.user;
    if (!user) return json({ ok: false, error: 'auth' }, 401);
    const { data: stt } = await admin.from('user_state').select('banned').eq('user_id', user.id).maybeSingle();
    if (stt?.banned) return json({ ok: false, error: 'banned' }, 403);

    if (action === 'list') {
      const [vids, prog, saves, likes] = await Promise.all([
        admin.from('listening_videos').select('id, source, kind, title, description, summary, level, video_id, duration_secs, transcript_status, created_at, created_by, material_id, visibility').order('created_at', { ascending: false }),
        admin.from('listening_progress').select('video_uid, seconds_watched, last_pos, completed').eq('user_id', user.id),
        admin.from('listening_saves').select('video_uid').eq('user_id', user.id),
        admin.from('listening_likes').select('video_uid'),
      ]);
      if (vids.error) return json({ ok: false, error: 'db_error' }, 500);
      /* A clip a teacher deployed to a class lives in this table too, so the
         library hands each person only what is theirs. A row with no creator
         is the platform's own and stays open to everybody. */
      const visible = await scopeToViewer(admin, user.id, vids.data || []);
      const pmap: Record<string, any> = {};
      for (const p of prog.data || []) pmap[p.video_uid] = p;
      const smap: Record<string, boolean> = {};
      for (const s of saves.data || []) smap[s.video_uid] = true;
      const lmap: Record<string, number> = {};
      for (const l of likes.data || []) lmap[l.video_uid] = (lmap[l.video_uid] || 0) + 1;
      const items = visible.map((v) => ({ ...v, progress: pmap[v.id] || null, saved: !!smap[v.id], likes: lmap[v.id] || 0 }));
      return json({ ok: true, items });
    }

    if (action === 'overview') {
      const [vids, prog] = await Promise.all([
        admin.from('listening_videos').select('id, created_by, material_id, visibility'),
        admin.from('listening_progress').select('seconds_watched, completed').eq('user_id', user.id),
      ]);
      // count only what this viewer could actually open, so the dashboard total
      // matches the number of cards the library hands them
      const visible = await scopeToViewer(admin, user.id, vids.data || []);
      const rows = prog.data || [];
      const totalSecs = rows.reduce((a, r) => a + (r.seconds_watched || 0), 0);
      return json({ ok: true, total_videos: visible.length, completed: rows.filter((r) => r.completed).length, started: rows.length, minutes: Math.round(totalSecs / 60) });
    }

    if (action === 'get') {
      const id = String(body?.id || '');
      if (!id) return json({ ok: false, error: 'bad_request' }, 400);
      const { data: row, error } = await admin.from('listening_videos').select('*').eq('id', id).maybeSingle();
      if (error || !row) return json({ ok: false, error: 'not_found' }, 404);
      if ((await scopeToViewer(admin, user.id, [row])).length === 0) return json({ ok: false, error: 'forbidden' }, 403);
      let videoUrl = '';
      if (row.source === 'upload' && row.file_path) {
        const { data: s } = await admin.storage.from(BUCKET).createSignedUrl(row.file_path, SIGN_SECS);
        videoUrl = s?.signedUrl || '';
      }
      const [note, prog, likeCt, myLike, mySave] = await Promise.all([
        admin.from('listening_notes').select('content, updated_at').eq('video_uid', id).eq('user_id', user.id).maybeSingle(),
        admin.from('listening_progress').select('seconds_watched, last_pos, completed').eq('video_uid', id).eq('user_id', user.id).maybeSingle(),
        admin.from('listening_likes').select('*', { count: 'exact', head: true }).eq('video_uid', id),
        admin.from('listening_likes').select('user_id').eq('video_uid', id).eq('user_id', user.id).maybeSingle(),
        admin.from('listening_saves').select('user_id').eq('video_uid', id).eq('user_id', user.id).maybeSingle(),
      ]);
      return json({
        ok: true, video: { ...row, video_url: videoUrl }, note: note.data?.content || '', progress: prog.data || null,
        likes: likeCt.count || 0, liked: !!myLike.data, saved: !!mySave.data,
      });
    }

    if (action === 'transcribe') {
      const id = String(body?.id || '');
      const { data: row } = await admin.from('listening_videos').select('*').eq('id', id).maybeSingle();
      if (!row) return json({ ok: false, error: 'not_found' }, 404);
      if ((await scopeToViewer(admin, user.id, [row])).length === 0) return json({ ok: false, error: 'forbidden' }, 403);
      if (row.transcript_status === 'ready' && Array.isArray(row.transcript)) return json({ ok: true, item: row, cached: true });
      // a FRESH pending claim really is another build running -> wait. A STALE one
      // belongs to a dead build: fall through and let claimTranscript reclaim it.
      if (row.transcript_status === 'pending' && !pendingIsStale(row)) return json({ ok: true, pending: true, busy: true });
      const r = await buildTranscript(admin, row);
      if (!r.ok && r.busy) return json({ ok: true, pending: true, busy: true });
      return r.ok ? json({ ok: true, item: r.row }) : json({ ok: false, error: 'transcribe_failed', detail: r.error }, 502);
    }

    // Comprehension quiz: 10-30 questions (by video length), six types, generated from
    // the transcript by Claude ONCE per video and shared by everyone afterwards.
    if (action === 'quiz_get') {
      const id = String(body?.id || '');
      const { data: row } = await admin.from('listening_videos').select('*').eq('id', id).maybeSingle();
      if (!row) return json({ ok: false, error: 'not_found' }, 404);
      if ((await scopeToViewer(admin, user.id, [row])).length === 0) return json({ ok: false, error: 'forbidden' }, 403);
      if (row.questions_status === 'ready' && Array.isArray(row.questions) && row.questions.length) return json({ ok: true, questions: row.questions, cached: true });
      const r = await buildQuiz(admin, row);
      if (!r.ok && r.busy) return json({ ok: true, pending: true });
      if (!r.ok && r.error === 'no_transcript') return json({ ok: false, error: 'no_transcript', message: 'The transcript is not ready yet. Open the Transcript tab first, then try again.' }, 200);
      return r.ok ? json({ ok: true, questions: r.questions }) : json({ ok: false, error: 'quiz_failed', detail: r.error }, 502);
    }

    // AI summary: a short description written by Claude from the transcript,
    // generated ONCE per video (atomic claim) and shared by everyone afterwards.
    if (action === 'summary_get') {
      const id = String(body?.id || '');
      const { data: row } = await admin.from('listening_videos').select('*').eq('id', id).maybeSingle();
      if (!row) return json({ ok: false, error: 'not_found' }, 404);
      if ((await scopeToViewer(admin, user.id, [row])).length === 0) return json({ ok: false, error: 'forbidden' }, 403);
      if (row.summary_status === 'ready' && (row.summary || '').trim()) return json({ ok: true, summary: row.summary, cached: true });
      const r = await buildSummary(admin, row);
      if (!r.ok && r.busy) return json({ ok: true, pending: true });
      if (!r.ok && r.error === 'no_transcript') return json({ ok: false, error: 'no_transcript' }, 200);
      return r.ok ? json({ ok: true, summary: r.summary }) : json({ ok: false, error: 'summary_failed', detail: r.error }, 502);
    }

    // Dictation coach: Claude compares the learner's attempt with the real transcript
    // and returns short personal advice. Per attempt — intentionally not cached.
    if (action === 'dict_advice') {
      const target = String(body?.target || '').slice(0, 6000);
      const attempt = String(body?.attempt || '').slice(0, 6000);
      const pct = Math.max(0, Math.min(100, Math.round(Number(body?.pct) || 0)));
      const mode = body?.mode === 'gap' ? 'gap' : 'dict';
      if (!target || !attempt) return json({ ok: false, error: 'bad_request' }, 400);
      const { key, model } = await claudeCfg(admin);
      if (!key) return json({ ok: false, error: 'no_api_key', message: 'AI advice is not set up yet (admin must add the Claude API key).' }, 200);
      try {
        const prompt = `You are a friendly English listening coach. A learner just finished a ${mode === 'gap' ? 'fill-the-gaps' : 'full dictation'} listening exercise and scored ${pct}% word accuracy (the checker ignores punctuation and capitalization).\n\nREAL TRANSCRIPT:\n"""${target}"""\n\nWHAT THE LEARNER WROTE${mode === 'gap' ? ' (each gap shown as [their answer | correct: word])' : ''}:\n"""${attempt}"""\n\nCompare them and coach the learner:\n- Point out the 2-4 biggest problem patterns you notice (missed word endings like -s/-ed, small words like a/the/of, similar-sounding words, spelling of specific words, whole phrases lost in fast parts, etc.).\n- Quote 2-3 concrete examples from THEIR text: what they wrote vs what was actually said.\n- End with 2 short practical tips for the next attempt.\nRules: simple English (B1 level), warm and encouraging, 140 words maximum, plain text with "-" bullets only, no headings, no markdown.`;
        const out = String(await claudeCall(key, model, prompt, 700) || '').trim();
        if (!out) return json({ ok: false, error: 'ai_empty' }, 502);
        return json({ ok: true, advice: out.slice(0, 4000) });
      } catch (e) {
        return json({ ok: false, error: 'ai_failed', detail: String(e).slice(0, 200) }, 502);
      }
    }

    // Like / bookmark toggles (per-user). Insert if absent, delete if present.
    if (action === 'like_toggle' || action === 'save_toggle') {
      const id = String(body?.id || '');
      if (!id) return json({ ok: false, error: 'bad_request' }, 400);
      const table = action === 'like_toggle' ? 'listening_likes' : 'listening_saves';
      const { data: ex } = await admin.from(table).select('user_id').eq('video_uid', id).eq('user_id', user.id).maybeSingle();
      if (ex) {
        const { error } = await admin.from(table).delete().eq('video_uid', id).eq('user_id', user.id);
        if (error) return json({ ok: false, error: 'db_error' }, 500);
      } else {
        const { error } = await admin.from(table).insert({ video_uid: id, user_id: user.id });
        if (error && error.code !== '23505') return json({ ok: false, error: 'db_error' }, 500);
      }
      const on = !ex;
      if (action === 'like_toggle') {
        const { count } = await admin.from('listening_likes').select('*', { count: 'exact', head: true }).eq('video_uid', id);
        return json({ ok: true, liked: on, likes: count || 0 });
      }
      return json({ ok: true, saved: on });
    }

    if (action === 'image_note') {
      if (!(await aiAllowed(admin, user.id, user.email || ''))) return json({ ok: false, error: 'ai_locked' });
      const b64 = String(body?.image || '');
      const mime = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(String(body?.mime)) ? String(body.mime) : 'image/jpeg';
      if (b64.length < 100) return json({ ok: false, error: 'no_image' }, 400);
      if (b64.length > 7000000) return json({ ok: false, error: 'too_large', message: 'Image is too large.' }, 400);
      const { key, model } = await claudeCfg(admin);
      if (!key) return json({ ok: false, error: 'no_api_key', message: 'AI notes are not set up yet (admin must add the Claude API key).' }, 200);
      try {
        const text = await claudeCall(key, model, [
          { type: 'image', source: { type: 'base64', media_type: mime, data: b64 } },
          { type: 'text', text: 'You are given a photo or screenshot that a language learner wants to keep as study notes (handwritten notes, a textbook page, a whiteboard, a slide, or any text). Transcribe and lightly organize its content as clean study notes. Keep the original languages exactly; do not translate. If parts are unreadable, skip them silently. Output ONLY the notes text - no preamble, no commentary, no code fences.' },
        ], 4000);
        const out = String(text || '').trim();
        if (!out) return json({ ok: false, error: 'ai_empty' }, 502);
        return json({ ok: true, text: out.slice(0, 20000) });
      } catch (e) {
        return json({ ok: false, error: 'ai_failed', detail: String(e).slice(0, 200) }, 502);
      }
    }

    if (action === 'notes_get') {
      const id = String(body?.id || '');
      const { data: row } = await admin.from('listening_notes').select('content, updated_at').eq('video_uid', id).eq('user_id', user.id).maybeSingle();
      return json({ ok: true, content: row?.content || '', updated_at: row?.updated_at || null });
    }

    if (action === 'notes_save') {
      const id = String(body?.id || '');
      if (!id) return json({ ok: false, error: 'bad_request' }, 400);
      const content = String(body?.content || '').slice(0, 30000);
      const { error } = await admin.from('listening_notes')
        .upsert({ video_uid: id, user_id: user.id, content, updated_at: new Date().toISOString() }, { onConflict: 'video_uid,user_id' });
      if (error) return json({ ok: false, error: 'db_error' }, 500);
      return json({ ok: true });
    }

    if (action === 'progress_save') {
      const id = String(body?.id || '');
      if (!id) return json({ ok: false, error: 'bad_request' }, 400);
      const delta = Math.max(0, Math.min(120, Math.round(Number(body?.watched_delta) || 0)));
      const lastPos = Math.max(0, Number(body?.pos) || 0);
      const completed = !!body?.completed;
      const { data: cur } = await admin.from('listening_progress').select('seconds_watched, completed').eq('video_uid', id).eq('user_id', user.id).maybeSingle();
      const { error } = await admin.from('listening_progress').upsert({
        video_uid: id, user_id: user.id,
        seconds_watched: (cur?.seconds_watched || 0) + delta,
        last_pos: lastPos,
        completed: completed || cur?.completed || false,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'video_uid,user_id' });
      if (error) return json({ ok: false, error: 'db_error' }, 500);
      return json({ ok: true });
    }

    return json({ ok: false, error: 'unknown_action' }, 400);
  } catch (e) {
    console.error('[listening_api]', String(e).slice(0, 300));
    return json({ ok: false, error: 'server_error', detail: String(e).slice(0, 300) }, 500);
  }
});
