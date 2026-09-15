// movies_api — Entertainment » Movies (OWNER-ONLY section).
// Films are curated from the ADMIN PANEL. Uploaded video files live in the
// private 'movie-files' storage bucket (served via short-lived signed URLs),
// each with one or more subtitle tracks (.srt or .vtt) that are converted to
// WebVTT on read and handed to the browser as a blob <track>. The card
// description is written by Claude from the subtitle text. Per-user watch progress.
//
// Auth model (mirrors listening_api: verify_jwt is OFF, checked here):
//   * admin_* actions -> admin email + password, verified by the admin_ok RPC
//     (this is how the admin panel authenticates; no session needed).
//   * read / watch actions (list, get, progress_save) -> a real Supabase session
//     JWT whose email is an app owner (the private movies.html page).
//
// AUDIT NOTE (2026-08-28): admin_ok() now ignores p_email/p_pass and answers
// is_owner(), which reads auth.uid(). The admin_* branch below calls it through a
// SERVICE-ROLE client, which has no auth.uid() — so that branch can never return
// true any more. The matching movies.html page is also absent from the repo, so
// this whole section appears to be unfinished rather than broken in production.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const BUCKET = 'movie-files';
const SIGN_SECS = 60 * 60 * 12;
const OWNERS = ['tmbdevtojiddinov@gmail.com']; // keep in sync with VW.OWNERS
const LEVELS = ['Beginner', 'Intermediate', 'Advanced'];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const clip = (v: unknown, n: number) => String(v ?? '').slice(0, n);
const isOwnerEmail = (e: string) => OWNERS.indexOf(String(e || '').toLowerCase()) >= 0;

/* ---------------- subtitle conversion (SRT / VTT -> WebVTT) ---------------- */
function srtToVtt(src: string): string {
  let s = String(src || '').replace(/\r+/g, '');
  if (/^﻿?WEBVTT/.test(s)) return s.replace(/^﻿/, '');
  s = s.replace(/(\d{1,2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2');
  s = s.replace(/(^|\s|>)(\d{1,2}):(\d{2})\.(\d{3})(\s*-->)/g, (_m, p, mm, ss, ms, arrow) =>
    `${p}00:${String(mm).padStart(2, '0')}:${ss}.${ms}${arrow}`);
  return 'WEBVTT\n\n' + s.replace(/^\n+/, '');
}
// strip cue numbers, timestamps and tags -> just the spoken words
function vttToPlain(vtt: string): string {
  return String(vtt || '').split('\n').filter((l) => {
    const t = l.trim();
    if (!t || /^WEBVTT/i.test(t) || /-->/.test(t) || /^\d+$/.test(t)) return false;
    return true;
  }).join(' ').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

/* ---------------- Claude (AI description from subtitles) ---------------- */
async function claudeCfg(admin: any): Promise<{ key: string; model: string }> {
  const { data: cfg } = await admin.from('app_config').select('key, value').in('key', ['claude_api_key', 'claude_model']);
  const map: Record<string, string> = {};
  (cfg || []).forEach((c: any) => { map[c.key] = c.value; });
  return { key: (map['claude_api_key'] || '').trim(), model: (map['claude_model'] || 'claude-3-5-haiku-20241022').trim() };
}
async function claudeCall(key: string, model: string, prompt: string, maxTokens: number): Promise<string> {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }),
  });
  const j = await r.json().catch(() => null);
  if (r.status !== 200) throw new Error('ai_' + r.status + ': ' + JSON.stringify(j?.error || '').slice(0, 150));
  return (j?.content || []).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('');
}
async function subtitleText(admin: any, movieId: string): Promise<string> {
  const { data: subs } = await admin.from('movie_subtitles').select('*').eq('movie_id', movieId).order('created_at', { ascending: true });
  if (!subs || !subs.length) return '';
  const pick = subs.find((s: any) => String(s.lang || '').toLowerCase().startsWith('en')) || subs[0];
  try {
    const dl = await admin.storage.from(BUCKET).download(pick.file_path);
    if (dl.error || !dl.data) return '';
    return vttToPlain(srtToVtt(await dl.data.text())).slice(0, 24000);
  } catch (_e) { return ''; }
}
async function buildDescription(admin: any, movieId: string, title: string): Promise<{ ok: boolean; description?: string; error?: string }> {
  const text = await subtitleText(admin, movieId);
  if (!text || text.length < 40) return { ok: false, error: 'no_subtitles' };
  const { key, model } = await claudeCfg(admin);
  if (!key) return { ok: false, error: 'no_api_key' };
  try {
    const prompt = `You write short catalog descriptions for a movie library used by English learners. Based ONLY on this movie's subtitle text, write a description for the film titled "${title || 'this film'}".\n\nRules:\n- 2 to 4 sentences, 75 words maximum.\n- Say what the movie is about and its tone/genre, WITHOUT spoilers or the ending.\n- Natural, engaging English (around B1-B2 level), present tense.\n- No markdown, no quotes around the text, no "In this movie..." opener.\nReturn ONLY the description text.\n\nSubtitles:\n"""${text}"""`;
    const out = String(await claudeCall(key, model, prompt, 400) || '').trim().replace(/^["'“]|["'”]$/g, '').trim();
    if (out.length < 20) return { ok: false, error: 'ai_empty' };
    const description = out.slice(0, 1500);
    await admin.from('movies').update({ description }).eq('id', movieId);
    return { ok: true, description };
  } catch (e) {
    return { ok: false, error: String((e as Error)?.message || e).slice(0, 200) };
  }
}

/* ---------------- request handler ---------------- */
Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'list');
    const admin = createClient(SUPABASE_URL, SERVICE_KEY);

    /* ---------- admin panel actions (email + password) ---------- */
    if (action.startsWith('admin_')) {
      const email = String(body?.email || ''), pass = String(body?.pass || '');
      const chk = await admin.rpc('admin_ok', { p_email: email, p_pass: pass });
      if (chk.error || chk.data !== true) return json({ ok: false, error: 'admin_auth' }, 403);

      if (action === 'admin_list') {
        const [mv, subs] = await Promise.all([
          admin.from('movies').select('*').order('created_at', { ascending: false }),
          admin.from('movie_subtitles').select('*').order('created_at', { ascending: true }),
        ]);
        if (mv.error) return json({ ok: false, error: 'db_error', detail: mv.error.message }, 500);
        const byMovie: Record<string, any[]> = {};
        for (const s of subs.data || []) (byMovie[s.movie_id] ||= []).push(s);
        return json({ ok: true, items: (mv.data || []).map((m) => ({ ...m, subtitles: byMovie[m.id] || [] })) });
      }

      if (action === 'admin_upload_url') {
        const kindMap: Record<string, string> = { movie: 'movies', poster: 'posters', subtitle: 'subs' };
        const folder = kindMap[String(body?.kind || 'movie')] || 'movies';
        const fname = clip(body?.filename || 'file', 120).replace(/[^a-zA-Z0-9._-]/g, '_');
        const path = `${folder}/${crypto.randomUUID()}_${fname}`.slice(0, 200);
        const { data, error } = await admin.storage.from(BUCKET).createSignedUploadUrl(path);
        if (error || !data) return json({ ok: false, error: 'sign_failed', detail: error?.message }, 500);
        return json({ ok: true, path, token: data.token });
      }

      if (action === 'admin_register') {
        const path = String(body?.path || '');
        if (!path.startsWith('movies/')) return json({ ok: false, error: 'bad_path' }, 400);
        const level = LEVELS.includes(body?.level) ? body.level : 'Intermediate';
        const poster = String(body?.poster_path || '');
        const yearNum = parseInt(String(body?.year || ''), 10);
        const { data: saved, error } = await admin.from('movies').insert({
          title: clip(body?.title || 'Untitled movie', 200),
          description: '',
          level, genre: clip(body?.genre || '', 120),
          year: isFinite(yearNum) && yearNum > 1800 && yearNum < 3000 ? yearNum : null,
          file_path: path,
          poster_path: poster.startsWith('posters/') ? poster : null,
          duration_secs: Math.max(0, Math.round(Number(body?.duration_secs) || 0)),
        }).select('*').single();
        if (error || !saved) return json({ ok: false, error: 'db_error', detail: error?.message }, 500);
        return json({ ok: true, item: saved });
      }

      if (action === 'admin_add_subtitle') {
        const movieId = String(body?.movie_id || '');
        const path = String(body?.path || '');
        if (!movieId || !path.startsWith('subs/')) return json({ ok: false, error: 'bad_request' }, 400);
        const fmt = /\.vtt$/i.test(path) || body?.format === 'vtt' ? 'vtt' : 'srt';
        const { data: saved, error } = await admin.from('movie_subtitles').insert({
          movie_id: movieId,
          lang: clip(body?.lang || 'en', 12) || 'en',
          label: clip(body?.label || 'English', 60) || 'English',
          format: fmt, file_path: path,
        }).select('*').single();
        if (error || !saved) return json({ ok: false, error: 'db_error', detail: error?.message }, 500);
        return json({ ok: true, item: saved });
      }

      // Write the description with Claude from the movie's subtitles.
      if (action === 'admin_gen_description') {
        const movieId = String(body?.movie_id || '');
        if (!movieId) return json({ ok: false, error: 'bad_request' }, 400);
        const { data: m } = await admin.from('movies').select('title').eq('id', movieId).maybeSingle();
        const r = await buildDescription(admin, movieId, m?.title || '');
        return r.ok ? json({ ok: true, description: r.description }) : json({ ok: false, error: r.error }, 200);
      }

      if (action === 'admin_update') {
        const id = String(body?.id || '');
        if (!id) return json({ ok: false, error: 'bad_request' }, 400);
        const patch: any = {};
        if (body?.title != null) patch.title = clip(body.title, 200);
        if (body?.description != null) patch.description = clip(body.description, 4000);
        if (body?.genre != null) patch.genre = clip(body.genre, 120);
        if (body?.level != null && LEVELS.includes(body.level)) patch.level = body.level;
        if (body?.year != null) { const y = parseInt(String(body.year), 10); patch.year = isFinite(y) && y > 1800 && y < 3000 ? y : null; }
        if (!Object.keys(patch).length) return json({ ok: false, error: 'nothing_to_update' }, 400);
        const { data: saved, error } = await admin.from('movies').update(patch).eq('id', id).select('*').single();
        if (error) return json({ ok: false, error: 'db_error', detail: error.message }, 500);
        return json({ ok: true, item: saved });
      }

      if (action === 'admin_delete_subtitle') {
        const id = String(body?.id || '');
        const { data: row } = await admin.from('movie_subtitles').select('file_path').eq('id', id).maybeSingle();
        if (row?.file_path) { try { await admin.storage.from(BUCKET).remove([row.file_path]); } catch (_e) { /* best effort */ } }
        const { error } = await admin.from('movie_subtitles').delete().eq('id', id);
        if (error) return json({ ok: false, error: 'db_error' }, 500);
        return json({ ok: true });
      }

      if (action === 'admin_delete') {
        const id = String(body?.id || '');
        const [{ data: m }, { data: subs }] = await Promise.all([
          admin.from('movies').select('file_path, poster_path').eq('id', id).maybeSingle(),
          admin.from('movie_subtitles').select('file_path').eq('movie_id', id),
        ]);
        const paths = [m?.file_path, m?.poster_path, ...((subs || []).map((s: any) => s.file_path))].filter(Boolean) as string[];
        if (paths.length) { try { await admin.storage.from(BUCKET).remove(paths); } catch (_e) { /* best effort */ } }
        const { error } = await admin.from('movies').delete().eq('id', id);
        if (error) return json({ ok: false, error: 'db_error' }, 500);
        return json({ ok: true });
      }

      return json({ ok: false, error: 'unknown_action' }, 400);
    }

    /* ---------- read / watch actions (owner session) ---------- */
    const auth = req.headers.get('Authorization') || '';
    if (!auth) return json({ ok: false, error: 'auth' }, 401);
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data: ures } = await userClient.auth.getUser();
    const user = ures?.user;
    if (!user) return json({ ok: false, error: 'auth' }, 401);
    if (!isOwnerEmail(user.email || '')) return json({ ok: false, error: 'owner_only' }, 403);

    if (action === 'list') {
      const [mv, prog, subs] = await Promise.all([
        admin.from('movies').select('id, title, description, level, genre, year, poster_path, duration_secs, created_at').order('created_at', { ascending: false }),
        admin.from('movie_progress').select('movie_id, seconds_watched, last_pos, completed').eq('user_id', user.id),
        admin.from('movie_subtitles').select('movie_id, lang'),
      ]);
      if (mv.error) return json({ ok: false, error: 'db_error' }, 500);
      const pmap: Record<string, any> = {};
      for (const p of prog.data || []) pmap[p.movie_id] = p;
      const smap: Record<string, number> = {};
      for (const s of subs.data || []) smap[s.movie_id] = (smap[s.movie_id] || 0) + 1;
      const items = [] as any[];
      for (const m of mv.data || []) {
        let poster = '';
        if (m.poster_path) { const { data: s } = await admin.storage.from(BUCKET).createSignedUrl(m.poster_path, SIGN_SECS); poster = s?.signedUrl || ''; }
        items.push({ ...m, poster_url: poster, subtitle_count: smap[m.id] || 0, progress: pmap[m.id] || null });
      }
      return json({ ok: true, items });
    }

    if (action === 'get') {
      const id = String(body?.id || '');
      if (!id) return json({ ok: false, error: 'bad_request' }, 400);
      const { data: row, error } = await admin.from('movies').select('*').eq('id', id).maybeSingle();
      if (error || !row) return json({ ok: false, error: 'not_found' }, 404);
      let videoUrl = '';
      if (row.file_path) { const { data: s } = await admin.storage.from(BUCKET).createSignedUrl(row.file_path, SIGN_SECS); videoUrl = s?.signedUrl || ''; }
      const { data: subRows } = await admin.from('movie_subtitles').select('*').eq('movie_id', id).order('created_at', { ascending: true });
      const subtitles: any[] = [];
      for (const s of subRows || []) {
        try {
          const dl = await admin.storage.from(BUCKET).download(s.file_path);
          if (dl.error || !dl.data) continue;
          subtitles.push({ id: s.id, lang: s.lang, label: s.label, vtt: srtToVtt(await dl.data.text()) });
        } catch (_e) { /* skip broken track */ }
      }
      const { data: prog } = await admin.from('movie_progress').select('seconds_watched, last_pos, completed').eq('movie_id', id).eq('user_id', user.id).maybeSingle();
      return json({ ok: true, movie: { ...row, video_url: videoUrl }, subtitles, progress: prog || null });
    }

    if (action === 'progress_save') {
      const id = String(body?.id || '');
      if (!id) return json({ ok: false, error: 'bad_request' }, 400);
      const delta = Math.max(0, Math.min(600, Math.round(Number(body?.watched_delta) || 0)));
      const lastPos = Math.max(0, Number(body?.pos) || 0);
      const completed = !!body?.completed;
      const { data: cur } = await admin.from('movie_progress').select('seconds_watched, completed').eq('movie_id', id).eq('user_id', user.id).maybeSingle();
      const { error } = await admin.from('movie_progress').upsert({
        movie_id: id, user_id: user.id,
        seconds_watched: (cur?.seconds_watched || 0) + delta,
        last_pos: lastPos,
        completed: completed || cur?.completed || false,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'movie_id,user_id' });
      if (error) return json({ ok: false, error: 'db_error' }, 500);
      return json({ ok: true });
    }

    return json({ ok: false, error: 'unknown_action' }, 400);
  } catch (e) {
    console.error('[movies_api]', String(e).slice(0, 300));
    return json({ ok: false, error: 'server_error', detail: String(e).slice(0, 300) }, 500);
  }
});
