// Vocab API — lookup / list / unlink. Order: cache -> existing app vocab -> Claude.
// Meanings (vocab_words) are a GLOBAL cache — generated once, reused by everyone, from anywhere
// in the app (an Article, a Listening transcript, ...) that looks up the same word.
// Article links (article_vocab) are PER-USER, PER-ARTICLE — each user only sees the words THEY
// looked up in that article. Listening links (listening_vocab) are the same idea, scoped to a
// listening clip's transcript instead — pass `clipId` instead of `articleId` to use it.
// v14: word meanings are FREE for everyone. There is no paid gate in this function at all —
// a cached hit in vocab_words or content_blob AND minting a brand-new entry with Claude are
// both open to every signed-in user. list / unlink are unchanged and free.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const norm = (s: string) => s.toLowerCase().trim().replace(/\s+/g, ' ');

function findInBlob(blob: any, w: string): any {
  if (!blob || typeof blob !== 'object') return null;
  const target = norm(w);
  for (const k of Object.keys(blob)) {
    const b = blob[k];
    if (b && Array.isArray(b.units)) {
      for (const u of b.units) {
        for (const word of (u.words || [])) {
          if (norm(String(word.word || '')) === target) {
            const en = word.def || word.en || '';
            const uz = word.uz || '';
            return { word: word.word, base: word.word, pron: word.ipa || word.pron || '', pos: word.pos || '', en, uz, senses: [{ pos: word.pos || '', en, uz }], examples: word.examples || (word.example ? [word.example] : []) };
          }
        }
      }
    }
  }
  return null;
}

function extractJson(text: string): any {
  let s = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) s = s.slice(a, b + 1);
  try { return JSON.parse(s); }
  catch (_e) {
    /* attempt to repair truncated JSON: close open strings/brackets */
    let t = s.replace(/,\s*$/, '');
    let inStr = false, esc = false; const stack: string[] = [];
    for (const ch of t) {
      if (esc) { esc = false; continue; }
      if (ch === '\\') { esc = true; continue; }
      if (ch === '"') { inStr = !inStr; continue; }
      if (inStr) continue;
      if (ch === '{') stack.push('}');
      else if (ch === '[') stack.push(']');
      else if (ch === '}' || ch === ']') stack.pop();
    }
    if (inStr) t += '"';
    t = t.replace(/,\s*$/, '');
    while (stack.length) t += stack.pop();
    return JSON.parse(t);
  }
}

async function callClaude(word: string, key: string, model: string): Promise<{ data?: any; err?: string }> {
  const prompt = 'You are a bilingual English–Uzbek dictionary for Uzbek learners. For the English word or phrase "' + word + '", output ONLY a JSON object (no explanation, no markdown), exactly these keys:\n' +
    '{"word":"' + word + '","base":"dictionary/base form (lemma): running->run, studied->study; if already base, repeat it","pron":"IPA like /.../","senses":[{"pos":"part of speech e.g. noun","en":"short English definition","uz":"Uzbek translation (latin)"}],"examples":["short example","short example"]}\n' +
    'Put EACH distinct part of speech / main meaning as a separate object in "senses" (usually 1-3). Keep definitions and examples SHORT. Do not number them yourself.';
  let r: Response;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: model, max_tokens: 2000, messages: [{ role: 'user', content: prompt }] }),
    });
  } catch (e) { const err = 'fetch_failed: ' + String(e).slice(0, 160); console.error('[vocab_api]', err); return { err }; }
  const j = await r.json().catch(() => null);
  if (r.status !== 200) { const err = 'claude_' + r.status + ': ' + JSON.stringify(j?.error || j || '').slice(0, 240); console.error('[vocab_api]', err); return { err }; }
  if (j?.stop_reason === 'max_tokens') console.error('[vocab_api] response hit max_tokens for word:', word);
  const text = (j?.content || []).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('') || '';
  try { return { data: extractJson(text) }; }
  catch (_e) { const err = 'parse_failed: ' + String(text).slice(0, 200); console.error('[vocab_api]', err); return { err }; }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') || '';
    if (!auth) return json({ ok: false, error: 'auth' }, 200);
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data: ures } = await userClient.auth.getUser();
    if (!ures?.user) return json({ ok: false, error: 'auth' }, 200);
    const uid = ures.user.id;
    const email = ures.user.email || '';

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'lookup');
    const articleId = String(body?.articleId || '').slice(0, 80);
    const clipId = String(body?.clipId || '').slice(0, 80);
    // which per-user link table this request is scoped to — article (default) or a listening clip
    const linkTable = clipId ? 'listening_vocab' : 'article_vocab';
    const linkIdCol = clipId ? 'clip_id' : 'article_id';
    const linkIdVal = clipId || articleId;

    if (action === 'list') {
      // per-user: only the words THIS user looked up in this article/clip
      if (!linkIdVal) return json({ ok: true, words: [] });
      const { data: rows } = await admin.from(linkTable).select(`word, vocab_words(word, display, data)`).eq(linkIdCol, linkIdVal).eq('user_id', uid).order('created_at', { ascending: true });
      const words = (rows || []).map((r: any) => ({ word: r.vocab_words?.display || r.word, key: r.word, data: r.vocab_words?.data || {} }));
      return json({ ok: true, words });
    }

    if (action === 'unlink') {
      const key = norm(String(body?.word || ''));
      if (key && linkIdVal) await admin.from(linkTable).delete().eq(linkIdCol, linkIdVal).eq('word', key).eq('user_id', uid);
      return json({ ok: true });
    }

    if (action === 'lookup') {
      const raw = String(body?.word || '').trim();
      const key = norm(raw);
      if (!key) return json({ ok: false, error: 'empty' }, 200);
      if (key.split(' ').length > 2) return json({ ok: false, error: 'too_long', message: 'Select at most two words.' }, 200);
      if (key.length > 60) return json({ ok: false, error: 'too_long', message: 'Selection too long.' }, 200);

      // GLOBAL meaning cache: if any user already generated this word (from an article, a clip,
      // anywhere), reuse it — never re-generate.
      let { data: existing } = await admin.from('vocab_words').select('word, display, data').eq('word', key).maybeSingle();
      let cached: string | boolean = true;

      if (!existing) {
        const { data: blobRow } = await admin.from('content_blob').select('data').eq('key', 'all').maybeSingle();
        const found = findInBlob(blobRow?.data, key);
        if (found) {
          await admin.from('vocab_words').upsert({ word: key, display: found.word || raw, data: found, source: 'existing' }, { onConflict: 'word' });
          existing = { word: key, display: found.word || raw, data: found } as any;
          cached = 'existing';
        }
      }

      if (!existing) {
        // Both cache layers missed — mint a brand-new entry with Claude. This is FREE for
        // everyone: word meanings are not a paid feature.
        const { data: cfg } = await admin.from('app_config').select('key, value').in('key', ['claude_api_key', 'claude_model']);
        const map: Record<string, string> = {};
        (cfg || []).forEach((c: any) => { map[c.key] = c.value; });
        const apiKey = (map['claude_api_key'] || '').trim();
        if (!apiKey) return json({ ok: false, error: 'no_api_key', message: 'AI meanings are not set up yet (admin must add the Claude API key).' }, 200);
        const model = (map['claude_model'] || 'claude-3-5-haiku-20241022').trim();
        const res = await callClaude(raw, apiKey, model);
        if (!res.data) return json({ ok: false, error: 'gen_failed', message: 'Could not generate the meaning. (' + (res.err || 'no data') + ')', detail: res.err || 'no data' }, 200);
        let senses = Array.isArray(res.data.senses) ? res.data.senses.map((s: any) => ({ pos: String(s.pos || ''), en: String(s.en || ''), uz: String(s.uz || '') })).filter((s: any) => s.en || s.uz) : [];
        if (!senses.length) senses = [{ pos: String(res.data.pos || ''), en: String(res.data.en || ''), uz: String(res.data.uz || '') }];
        if (!senses[0].en && !senses[0].uz) return json({ ok: false, error: 'gen_failed', message: 'Could not generate the meaning. (empty senses)', detail: res.err || 'empty' }, 200);
        const data = { word: res.data.word || raw, base: String(res.data.base || ''), pron: String(res.data.pron || ''), senses, pos: senses[0].pos, en: senses[0].en, uz: senses[0].uz, examples: Array.isArray(res.data.examples) ? res.data.examples.slice(0, 3).map((x: any) => String(x)) : [] };
        await admin.from('vocab_words').upsert({ word: key, display: data.word, data, source: 'ai' }, { onConflict: 'word' });
        existing = { word: key, display: data.word, data } as any;
        cached = false;
      }

      // PER-USER link: the underline/vocab-panel entry belongs only to the user who looked it up
      if (linkIdVal) await admin.from(linkTable).upsert({ [linkIdCol]: linkIdVal, word: key, user_id: uid }, { onConflict: `${linkIdCol},word,user_id` });
      return json({ ok: true, word: existing!.display, key, data: existing!.data, cached });
    }

    return json({ ok: false, error: 'unknown_action' }, 200);
  } catch (e) {
    console.error('[vocab_api] server_error', String(e).slice(0, 300));
    return json({ ok: false, error: 'server_error', detail: String(e).slice(0, 300) }, 500);
  }
});
