// article_tts v5 — Gemini TTS -> MP3, generated ONCE per article. Long-text safe + concurrency safe.
// v5: ARTICLE AUDIO IS FREE. The old gate (`article_access` required) is gone — the
//     audio for an article is generated a single time and cached in Storage, so the
//     second listener and the ten-thousandth cost the same as the first: nothing.
//     Only a banned account is refused. The paid line now sits at the AI *tasks*
//     (quiz, grading, dictionary advice), not at pressing play.
// v3 split the work into cheap requests:
//   {action:'gen', i}      -> Gemini TTS for text chunk i, stores RAW PCM (no encoding; CPU ~0)
//   {action:'enc', i, j}   -> encodes ~20s slice j of chunk i's PCM to MP3 (fits CPU budget)
//   {action:'finish'}      -> concatenates all CBR MP3 slices into one file in Storage
// v4 adds a job lease (article_tts_jobs): the FIRST user to press Listen becomes the driver;
// everyone else gets {busy:true} + progress and polls 'get' until the audio is ready.
// If the driver disappears, the lease goes stale after LEASE_MS and the next caller takes over —
// already-stored parts are never regenerated, so a takeover resumes instead of restarting.
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as lame from 'npm:@breezystack/lamejs@1.2.7';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const GKEY = (Deno.env.get('GEMINI_API_KEY') || '').trim();
const OWNER_EMAILS = ['tmbdevtojiddinov@gmail.com'];
const BUCKET = 'article-audio';
const VOICE = 'Kore';
const MODEL = 'gemini-2.5-flash-preview-tts';
const RATE = 24000;             // Gemini TTS output: 24kHz 16-bit mono PCM
const KBPS = 112;               // MP3 bitrate — transparent for speech
const CHUNK_CHARS = 1900;       // text per Gemini call
const SLICE_SECONDS = 20;       // audio per 'enc' request — keeps MP3 encoding under the CPU limit
const SLICE_SAMPLES = RATE * SLICE_SECONDS;
const SIGN_SECS = 60 * 60 * 24;
const LEASE_MS = 45_000;        // driver lease — refreshed by every gen/enc call

const Mp3Encoder = (lame as any).Mp3Encoder || (lame as any).default?.Mp3Encoder;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

function b64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const a = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
  return a;
}

function encodeSlice(pcm: Uint8Array, j: number): Uint8Array {
  const n = Math.floor(pcm.byteLength / 2);
  const all = new Int16Array(pcm.buffer, pcm.byteOffset, n);
  const from = j * SLICE_SAMPLES;
  const to = Math.min(n, from + SLICE_SAMPLES);
  const samples = all.subarray(from, to);
  const enc = new Mp3Encoder(1, RATE, KBPS);
  const out: Uint8Array[] = [];
  const block = 1152;
  for (let i = 0; i < samples.length; i += block) {
    const buf = enc.encodeBuffer(samples.subarray(i, i + block));
    if (buf.length) out.push(new Uint8Array(buf));
  }
  const end = enc.flush();
  if (end.length) out.push(new Uint8Array(end));
  let total = 0; out.forEach(b => { total += b.length; });
  const res = new Uint8Array(total);
  let off = 0; out.forEach(b => { res.set(b, off); off += b.length; });
  return res;
}

function buildChunks(body: any[]): string[] {
  const texts = (Array.isArray(body) ? body : []).map((b) => (Array.isArray(b) && b[0] !== 'img' ? String(b[1] || '').replace(/\*\*?/g, '').replace(/\s+/g, ' ').trim() : ''));
  const chunks: string[] = [];
  let cur = '';
  for (const t of texts) {
    if (!t) continue;
    if (cur && cur.length + t.length + 2 > CHUNK_CHARS) { chunks.push(cur); cur = t; }
    else cur += (cur ? '\n\n' : '') + t;
  }
  if (cur) chunks.push(cur);
  return chunks;
}

async function ttsChunk(text: string): Promise<Uint8Array> {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${GKEY}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICE } } },
      },
    }),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error('gemini_' + r.status + ': ' + String(j?.error?.message || '').slice(0, 200));
  const part = (j?.candidates?.[0]?.content?.parts || []).find((p: any) => p.inlineData?.data);
  if (!part) throw new Error('gemini_no_audio');
  return b64ToBytes(part.inlineData.data);
}

const safeId = (id: string) => id.replace(/[^a-zA-Z0-9_-]+/g, '_');
const partDir = (id: string) => 'parts/' + safeId(id);
const pcmPath = (id: string, i: number) => partDir(id) + '/' + i + '.pcm';
const slicePath = (id: string, i: number, j: number) => partDir(id) + '/' + i + '.' + j + '.mp3';
const oldPartPath = (id: string, i: number) => partDir(id) + '/' + i + '.mp3';   // v2 leftovers

const slicesOf = (pcmBytes: number) => Math.max(1, Math.ceil((pcmBytes / 2) / SLICE_SAMPLES));

async function fileSize(admin: any, id: string, name: string): Promise<number> {
  const { data } = await admin.storage.from(BUCKET).list(partDir(id), { limit: 1000, search: name });
  const f = (data || []).find((f: any) => f.name === name);
  return f ? Number(f.metadata?.size || 0) : 0;
}

/* ---- job lease helpers ---- */
async function getJob(admin: any, id: string) {
  const { data } = await admin.from('article_tts_jobs').select('*').eq('article_id', id).maybeSingle();
  return data || null;
}
const jobFresh = (job: any) => !!(job && job.heartbeat && (Date.now() - new Date(job.heartbeat).getTime() < LEASE_MS));
async function claimJob(admin: any, id: string, userId: string, progress: number, total: number) {
  await admin.from('article_tts_jobs').upsert(
    { article_id: id, locked_by: userId, heartbeat: new Date().toISOString(), progress, total },
    { onConflict: 'article_id' }
  );
}
async function dropJob(admin: any, id: string) {
  try { await admin.from('article_tts_jobs').delete().eq('article_id', id); } catch (_e) {}
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') || '';
    if (!auth) return json({ ok: false, error: 'auth' });
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data: ures } = await userClient.auth.getUser();
    const user = ures?.user;
    if (!user) return json({ ok: false, error: 'auth' });
    const isOwner = OWNER_EMAILS.includes(String(user.email || '').toLowerCase());

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'get');
    const articleId = String(body?.articleId || '').slice(0, 80);
    if (!articleId) return json({ ok: false, error: 'bad_request' });

    // Free for everyone — a ban is the only thing that still closes the audio.
    const { data: st } = await admin.from('user_state').select('banned').eq('user_id', user.id).maybeSingle();
    if (!isOwner && st?.banned) return json({ ok: false, error: 'no_access' });

    // already generated? (works for old .wav files too)
    const { data: row } = await admin.from('article_audio').select('path').eq('article_id', articleId).maybeSingle();
    if (row?.path) {
      const { data: s } = await admin.storage.from(BUCKET).createSignedUrl(row.path, SIGN_SECS);
      if (s?.signedUrl) { dropJob(admin, articleId); return json({ ok: true, url: s.signedUrl, cached: true }); }
    }

    if (!GKEY) return json({ ok: false, error: 'no_api_key', message: 'GEMINI_API_KEY is not set on the server.' });
    const { data: art } = await admin.from('articles').select('body').eq('id', articleId).maybeSingle();
    if (!art) return json({ ok: false, error: 'not_found' });
    const chunks = buildChunks(art.body);
    if (!chunks.length) return json({ ok: false, error: 'empty' });

    const job = await getJob(admin, articleId);
    const lockedByOther = jobFresh(job) && job.locked_by && job.locked_by !== user.id;

    if (action === 'get') {
      if (lockedByOther) {
        // someone else is generating — tell the client to wait & poll
        return json({ ok: true, busy: true, progress: job.progress || 0, total: job.total || chunks.length });
      }
      // become (or stay) the driver
      await claimJob(admin, articleId, user.id, job?.progress || 0, chunks.length);
      return json({ ok: true, pending: true, chunks: chunks.length });
    }

    // ---- 'gen': Gemini TTS for chunk i -> store RAW PCM (no MP3 encoding here — that hit the CPU limit in v2)
    if (action === 'gen') {
      if (lockedByOther) return json({ ok: true, busy: true, progress: job.progress || 0, total: job.total || chunks.length });
      const i = Math.max(0, Math.min(chunks.length - 1, Number(body?.i) || 0));
      await claimJob(admin, articleId, user.id, i, chunks.length);   // refresh the lease + progress
      const existing = await fileSize(admin, articleId, i + '.pcm');
      if (existing > 0) return json({ ok: true, done: true, i, slices: slicesOf(existing) });
      const pcm = await ttsChunk('Read this article text aloud in a clear, calm, natural teaching voice:\n\n' + chunks[i]);
      const up = await admin.storage.from(BUCKET).upload(pcmPath(articleId, i), pcm, { contentType: 'application/octet-stream', upsert: true });
      if (up.error) return json({ ok: false, error: 'upload_failed', detail: up.error.message });
      await claimJob(admin, articleId, user.id, i, chunks.length);   // gemini can take ~30-60s — refresh again
      return json({ ok: true, done: true, i, slices: slicesOf(pcm.byteLength) });
    }

    // ---- 'enc': encode ONE ~20s slice of chunk i's PCM to MP3 — small enough for the per-request CPU budget
    if (action === 'enc') {
      if (lockedByOther) return json({ ok: true, busy: true, progress: job.progress || 0, total: job.total || chunks.length });
      const i = Math.max(0, Math.min(chunks.length - 1, Number(body?.i) || 0));
      const j = Math.max(0, Number(body?.j) || 0);
      await claimJob(admin, articleId, user.id, i, chunks.length);   // refresh the lease
      const already = await fileSize(admin, articleId, i + '.' + j + '.mp3');
      if (already > 0) return json({ ok: true, done: true, i, j });
      const { data: blob, error } = await admin.storage.from(BUCKET).download(pcmPath(articleId, i));
      if (error || !blob) return json({ ok: false, error: 'pcm_missing', i });
      const pcm = new Uint8Array(await blob.arrayBuffer());
      if (j >= slicesOf(pcm.byteLength)) return json({ ok: true, done: true, i, j, empty: true });
      const mp3 = encodeSlice(pcm, j);
      const up = await admin.storage.from(BUCKET).upload(slicePath(articleId, i, j), mp3, { contentType: 'audio/mpeg', upsert: true });
      if (up.error) return json({ ok: false, error: 'upload_failed', detail: up.error.message });
      return json({ ok: true, done: true, i, j });
    }

    // ---- 'finish': concatenate every CBR MP3 slice, store the final file, clean up parts + the job
    if (action === 'finish') {
      if (lockedByOther) return json({ ok: true, busy: true, progress: job.progress || 0, total: job.total || chunks.length });
      const parts: Uint8Array[] = [];
      let total = 0;
      for (let i = 0; i < chunks.length; i++) {
        const pcmBytes = await fileSize(admin, articleId, i + '.pcm');
        if (pcmBytes > 0) {
          const n = slicesOf(pcmBytes);
          for (let j = 0; j < n; j++) {
            const { data: blob, error } = await admin.storage.from(BUCKET).download(slicePath(articleId, i, j));
            if (error || !blob) return json({ ok: false, error: 'slice_missing', i, j });
            const bytes = new Uint8Array(await blob.arrayBuffer());
            parts.push(bytes); total += bytes.length;
          }
        } else {
          // v2 leftover: a whole-chunk mp3 may already exist
          const { data: blob, error } = await admin.storage.from(BUCKET).download(oldPartPath(articleId, i));
          if (error || !blob) return json({ ok: false, error: 'part_missing', i });
          const bytes = new Uint8Array(await blob.arrayBuffer());
          parts.push(bytes); total += bytes.length;
        }
      }
      const all = new Uint8Array(total);
      let off = 0; parts.forEach(b => { all.set(b, off); off += b.length; });
      const path = safeId(articleId) + '.mp3';
      const up = await admin.storage.from(BUCKET).upload(path, all, { contentType: 'audio/mpeg', upsert: true });
      if (up.error) return json({ ok: false, error: 'upload_failed', detail: up.error.message });
      await admin.from('article_audio').upsert({ article_id: articleId, path, voice: VOICE, model: MODEL }, { onConflict: 'article_id' });
      try {
        const { data: files } = await admin.storage.from(BUCKET).list(partDir(articleId), { limit: 1000 });
        if (files?.length) await admin.storage.from(BUCKET).remove(files.map((f: any) => partDir(articleId) + '/' + f.name));
      } catch (_e) {}
      await dropJob(admin, articleId);
      const { data: s2 } = await admin.storage.from(BUCKET).createSignedUrl(path, SIGN_SECS);
      return json({ ok: true, url: s2?.signedUrl || '', cached: false });
    }

    return json({ ok: false, error: 'unknown_action' });
  } catch (e) {
    console.error('[article_tts]', String(e).slice(0, 300));
    return json({ ok: false, error: 'server_error', detail: String(e).slice(0, 300) });
  }
});
