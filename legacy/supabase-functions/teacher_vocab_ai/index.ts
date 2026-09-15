// Flamona — the teacher's vocabulary-book generator.
//
// One call makes one book. The weekly allowance (four) is claimed BEFORE the
// model is called, so two tabs cannot spend the same last slot, and refunded if
// the generation falls over — a teacher should never lose a book to our error.
//
// Request:  { topic?, source?, image?, level?, count?, title?, note?, visibility?,
//             book_id?, unit_name?, unit_subtitle? }
//           With book_id the result is appended to that book as a new UNIT,
//           in the same shape the Essential books use, and still costs one
//           of the four the teacher gets a week.
//           `source` is a list the teacher pasted, `image` a data: URL of a
//           photographed page. At least one of topic / source / image.
// Response: { ok, material, quota } | { error, ... }
// Requires the ANTHROPIC_API_KEY secret.
import { createClient } from 'npm:@supabase/supabase-js@2';

const AKEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const MODELS = [
  Deno.env.get('FLAMONA_BOOK_MODEL') || 'claude-sonnet-5',
  'claude-haiku-4-5-20251001',
];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const SYSTEM = `You build vocabulary books for Flamona, an English-learning platform used by Uzbek speakers. Your reader is an English TEACHER preparing material for their class, so the book has to be good enough to hand out without editing.

Return ONE JSON object and nothing else — no prose, no markdown fence:

{
  "title": "short book title, 2-5 words, in English",
  "summary": "one sentence, max 140 characters, telling the teacher what this set covers",
  "level": "A1|A2|B1|B2|C1|C2",
  "words": [
    {
      "word": "the word or phrase, lowercase unless it is a proper noun",
      "pos": "noun|verb|adjective|adverb|phrase|idiom|phrasal verb",
      "ipa": "British phonemic transcription in slashes, e.g. /kənˈsɪdə/",
      "uz": "the Uzbek meaning — clean Uzbek Latin, no English words in it",
      "en": "a short English definition, max 12 words",
      "example": "one natural English sentence that really uses the word",
      "example_uz": "a natural Uzbek translation of that sentence"
    }
  ]
}

Rules that matter:
- Every word must genuinely belong to the requested topic and sit AT the requested CEFR level — not one level easier, not two harder. At A1/A2 use everyday words; at C1/C2 reach for precise, less common ones, collocations and idioms.
- No duplicates, no two words that mean the same thing, no words that differ only by ending (accept/acceptance).
- Uzbek must be real Uzbek Latin (o', g', sh, ch), never Russian, never transliterated English, never left in English.
- Examples are sentences a person would actually say, 6-16 words, and each one must contain the word itself.
- IPA must be plausible British RP. If you are unsure of a transcription, give your best honest attempt rather than omitting the field.
- Produce EXACTLY the number of words asked for.
- EVERY field above must be filled for EVERY word — pos, ipa, uz, en, example and example_uz. This holds just as strictly when the teacher hands you their own list of words: they gave you the words, you owe them the complete entry.
- Valid JSON. No trailing commas. No comments. No text before or after the object.

When the teacher gives you an IMAGE of a coursebook page, read the vocabulary off
that page and build the book from the words that are actually there — do not
invent a topic of your own. When the teacher gives you a LIST of words, use
exactly those words, in that order, and add nothing; if a line is not an English
word or phrase, skip it. In both cases every other rule above still holds.`;

type Block = { type: 'text'; text: string } | { type: 'image'; source: Record<string, string> };

async function callClaude(content: Block[]) {
  let lastErr = '';
  for (const model of MODELS) {
    let r: Response;
    try {
      r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'x-api-key': AKEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
        body: JSON.stringify({
          model,
          max_tokens: 8000,
          temperature: 0.5,
          system: SYSTEM,
          messages: [{ role: 'user', content }],
        }),
      });
    } catch (e) { lastErr = String(e); continue; }
    if (r.status === 404 || r.status === 400) { lastErr = (await r.text()).slice(0, 300); continue; }
    if (!r.ok) { lastErr = (await r.text()).slice(0, 300); break; }
    const data = await r.json();
    const text = (data.content || []).map((c: any) => c.text || '').join('');
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) { lastErr = 'no JSON in response'; continue; }
    try { return { ok: true as const, book: JSON.parse(m[0]), model }; }
    catch (e) { lastErr = 'unparsable JSON'; continue; }
  }
  return { ok: false as const, error: lastErr };
}

function clean(s: unknown, max: number): string {
  return String(s ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

/* The model is told the shape; this is what makes sure it kept to it. Anything
   missing a word or a meaning is dropped rather than shown to a class. */
function tidy(book: any, level: string, want: number) {
  const seen = new Set<string>();
  const words: any[] = [];
  for (const w of (Array.isArray(book?.words) ? book.words : [])) {
    const word = clean(w?.word, 80);
    const uz = clean(w?.uz, 160);
    if (!word || !uz) continue;
    const key = word.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    words.push({
      word,
      pos: clean(w?.pos, 24) || 'phrase',
      ipa: clean(w?.ipa, 60),
      uz,
      en: clean(w?.en, 160),
      example: clean(w?.example, 240),
      example_uz: clean(w?.example_uz, 240),
    });
    if (words.length >= want) break;
  }
  return {
    title: clean(book?.title, 140),
    summary: clean(book?.summary, 300),
    level: LEVELS.includes(String(book?.level || '').toUpperCase()) ? String(book.level).toUpperCase() : level,
    words,
  };
}

/* A data: URL from the browser, turned into the block the model wants.
   Anything that is not a plain PNG/JPEG/WebP under 8 MB is refused rather
   than forwarded. */
function parseImage(v: unknown): Record<string, string> | null {
  const s = String(v ?? '');
  const m = s.match(/^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  const b64 = m[2];
  if (b64.length * 0.75 > 8 * 1024 * 1024) return null;
  const media = m[1] === 'image/jpg' ? 'image/jpeg' : m[1];
  return { type: 'base64', media_type: media, data: b64 };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!AKEY) return json({ error: 'no_anthropic_key' }, 500);
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!jwt) return json({ error: 'auth' }, 401);

    const body = await req.json().catch(() => ({}));
    const topic = clean(body?.topic, 160);
    const note = clean(body?.note, 400);
    const wantTitle = clean(body?.title, 140);
    const level = LEVELS.includes(String(body?.level || '').toUpperCase())
      ? String(body.level).toUpperCase() : 'B1';
    let count = Math.min(Math.max(Number(body?.count) || 20, 5), 60);
    const visibility = body?.visibility === 'public' ? 'public' : 'private';

    /* Three ways in: a topic, a list the teacher pasted, or a photograph of a
       page. Any one of them is enough; two together is better. */
    const source = String(body?.source ?? '').replace(/\r/g, '').trim().slice(0, 6000);
    const given = source
      ? source.split(/[\n,;\u2014\u2013]+/).map((x) => x.trim()).filter((x) => x && x.length < 60)
      : [];
    const img = parseImage(body?.image);
    if (!topic && !given.length && !img) return json({ error: 'no_source' }, 400);
    if (given.length) count = Math.min(Math.max(given.length, 1), 60);

    /* Appending a unit to a book the teacher already has, rather than making
       a book of its own. Same allowance either way — one unit, one slot. */
    const bookId = typeof body?.book_id === 'string' && body.book_id.length > 20 ? body.book_id : null;
    const unitName = clean(body?.unit_name, 80);
    const unitSubtitle = clean(body?.unit_subtitle, 120);

    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: 'Bearer ' + jwt } } });

    // Claim first. This is also the teacher check and the quota check.
    const { data: claim, error: ce } = await sb.rpc('teacher_ai_claim');
    if (ce) return json({ error: 'claim_failed', detail: ce.message }, 500);
    if (!claim?.ok) {
      const status = claim?.error === 'quota' ? 429 : 403;
      return json({ error: claim?.error || 'refused', used: claim?.used, limit: claim?.limit,
                    resets_at: claim?.resets_at }, status);
    }

    const prompt =
      `Make a vocabulary book for my class.\n` +
      (topic ? `Topic: ${topic}\n` : '') +
      (img ? `I have attached a photograph of the coursebook page. Take the vocabulary from it.\n` : '') +
      (given.length
        ? `Use exactly these ${given.length} words, in this order, and add nothing:\n` +
          given.map((w) => '- ' + w).join('\n') + '\n'
        : '') +
      `CEFR level: ${level}\n` +
      `Number of words: exactly ${count}\n` +
      (wantTitle ? `Use this title: ${wantTitle}\n` : '') +
      (note ? `Extra instructions from the teacher: ${note}\n` : '') +
      `\nJSON only.`;

    const content: Block[] = [];
    if (img) content.push({ type: 'image', source: img });
    content.push({ type: 'text', text: prompt });

    const res = await callClaude(content);
    if (!res.ok) {
      await sb.rpc('teacher_ai_refund');
      return json({ error: 'ai_failed', detail: res.error }, 502);
    }

    const book = tidy(res.book, level, count);
    if (book.words.length < 3) {
      await sb.rpc('teacher_ai_refund');
      return json({ error: 'ai_thin', got: book.words.length }, 502);
    }

    const subject = topic || (given.length ? given.slice(0, 3).join(', ') : 'a coursebook page');
    const title = wantTitle || book.title || (subject.charAt(0).toUpperCase() + subject.slice(1));

    if (bookId) {
      const { data: added, error: ae } = await sb.rpc('book_unit_add', {
        p_id: bookId,
        p_name: unitName || book.title || title,
        p_subtitle: unitSubtitle || book.summary || subject,
        p_words: book.words,
      });
      if (ae || !added?.ok) {
        await sb.rpc('teacher_ai_refund');
        return json({ error: 'save_failed', detail: ae?.message || added?.error }, 500);
      }
      const { data: q } = await sb.rpc('teacher_ai_quota');
      return json({ ok: true, material: added.material, unit: added.unit,
                    words: book.words.length, model: res.model, quota: q });
    }

    const { data: made, error: me } = await sb.rpc('material_create', {
      p_kind: 'book',
      p_title: title,
      p_level: book.level,
      p_visibility: visibility,
      p_summary: book.summary || `${book.words.length} words on ${subject}.`,
      p_data: {
        topic: subject, model: res.model,
        from: img ? (given.length ? 'image+list' : 'image') : (given.length ? 'list' : 'topic'),
        generated_at: new Date().toISOString(),
        units: [{
          name: unitName || 'Unit 1',
          subtitle: unitSubtitle || book.summary || subject,
          words: book.words,
        }],
      },
      p_made_by_ai: true,
    });
    if (me || !made?.ok) {
      await sb.rpc('teacher_ai_refund');
      return json({ error: 'save_failed', detail: me?.message || made?.error }, 500);
    }

    const { data: quota } = await sb.rpc('teacher_ai_quota');
    return json({ ok: true, material: made.material, words: book.words.length, model: res.model, quota });
  } catch (e) {
    return json({ error: 'unexpected', detail: String(e) }, 500);
  }
});
