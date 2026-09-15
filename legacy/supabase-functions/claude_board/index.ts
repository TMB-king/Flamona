// AI Classroom board writer + answer checker + lesson summarizer (Claude). Owner only.
// Modes:
//   default   {topic, instruction, context, subject, model?}   -> { cards: [...] }
//   'check'   {topic, question, answer, model?}       -> { verdict, feedback }
//   'summary' {topic, talk, cards, model?}            -> { summary }
//   model? = optional Claude model chosen in the Classroom lobby (validated against ALLOWED_MODELS).
// Requires the ANTHROPIC_API_KEY secret.
import { createClient } from 'npm:@supabase/supabase-js@2';

const AKEY = Deno.env.get('ANTHROPIC_API_KEY') ?? '';
const MODEL = Deno.env.get('CLAUDE_BOARD_MODEL') || 'claude-haiku-4-5-20251001';
const ALLOWED_MODELS = ['claude-sonnet-5', 'claude-opus-4-8', 'claude-fable-5', 'claude-haiku-4-5-20251001'];
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

const SYS_CARDS = `You write whiteboard cards for a live spoken lesson (SAT or English, teacher "Flamona" on the Flamona platform). Cards appear one by one on an infinite canvas, connected with lines, while the teacher explains aloud. Cards with "attach":true branch off SIDEWAYS from the previous card, like a mind-map note.
Return ONLY a JSON array (no prose, no code fences) of 4 to 10 card objects:
{"kind":"title|heading|text|formula|example|note|answer|task","content":"...","color":"blue|green|orange|purple|red|teal|pink","attach":true|false,"say":"..."}
Hard rules:
- TEACHER SCRIPT ("say") — REQUIRED on EVERY card: besides the visible "content", write a hidden "say" field = a short SPOKEN teaching script in Uzbek that tells the live voice-teacher exactly how to teach THIS one card. It is NEVER shown on the board — only the teacher hears it. Put THREE things in it: (1) how to explain this card in one warm, plain sentence; (2) ONE concrete mini-example to say out loud; (3) ONE short question to ask the student to check understanding (or, on a "task" card, how to nudge/encourage while they solve). Keep it 2-4 natural spoken sentences (English terms/formulas may stay in English). For title/heading cards, "say" is just a one-line framing of what's coming + a warm question. This lets the fast voice-model teach confidently without having to invent content on the spot — so write a genuinely useful, specific script every time, not a generic one.
- UZBEK LANGUAGE QUALITY — critical: explanations (both "content" and "say") are in clean, correct Uzbek (Latin script). Use real Uzbek words only and standard grammar terminology: fe'l (verb), ot (noun), sifat (adjective), olmosh (pronoun), ega (subject), kesim (predicate), zamon (tense). NEVER invent, distort or misspell a word (e.g. it is "'be' fe'lini", never "haloqini" or any made-up form). Proofread every card's Uzbek before you output it — a spelling mistake on the board confuses the student badly.
- NEVER output a bare list of formulas/rules. EVERY formula or rule card MUST be immediately followed by an attached card ({"attach":true,"kind":"text"}) that explains it in plain friendly Uzbek: nima degani, qachon ishlatiladi, kichik misol bilan.
- CARD LENGTH — obey the [LESSON STYLE] block inside the instruction, it is the student's own choice and OVERRIDES the default:
  * If it asks for DETAILED / INFORMATION-RICH cards: write 4-6 REAL lines on every explaining card — the rule, WHY it works, a fully worked example step by step, and the common trap/mistake. Genuine teaching detail, never filler. Formula cards still hold ONE formula, but their attached explanation cards must be long and thorough.
  * If it asks for BRIEF cards: one short line each.
  * Default (no style block): SHORT, 1-2 lines.
  (The "say" script is always 2-4 spoken sentences regardless of card length — it is the teacher's guide, not board text.)
- SAT math: one formula per "formula" card, display LaTeX $$...$$, inline math $x^2$. English lessons: the "formula" kind holds a grammar pattern or structure (e.g. "Subject + am/is/are + V-ing"), example sentences stay in English with Uzbek explanations.
- text/example/note cards: conversational Uzbek mixed with English terms (terms, formulas and example sentences stay English).
- You MAY end with ONE "task" card: a short practice exercise the student solves right on the board (phrase it as a direct task, e.g. "Soddalashtiring: $x^3 \\cdot x^5$" or "To'g'ri shaklni yozing: She ___ (read) a book now"). Do not attach anything to a task card.
- NO markdown headings (#). **bold** sparingly.
- Colors: formulas/patterns blue, worked steps orange, answers green, traps/warnings red, definitions purple, tips teal, tasks pink.
- Do not repeat cards already on the board (see context).`;

const SYS_CHECK = `You grade a student's answer to a short practice task (SAT or English) from a live lesson. Be fair: accept equivalent forms (x^8 = x**8 = x⁸, 0.5 = 1/2, different variable order; for English accept contractions and minor casing/punctuation differences when the grammar is right). Return ONLY a JSON object, no prose:
{"verdict":"correct|partial|wrong","feedback":"1-2 short sentences in friendly, correctly spelled Uzbek mixed with English terms: why it is right, or a kind hint + the correct answer"}`;

const SYS_SUM = `You write the KONSPEKT (study notes) of a finished live lesson (SAT or English) on the Flamona platform, from its transcript and whiteboard cards. Write in friendly conversational, correctly spelled Uzbek mixed with English terms; formulas/patterns and example sentences stay in English/LaTeX ($...$ inline, $$...$$ display).
Return ONLY markdown (no code fences), structured EXACTLY like this:
# <lesson topic>
## Asosiy g'oyalar
3-6 bullet lines — the core ideas actually taught.
## Formulalar
Each formula/pattern on its own line, followed by one short Uzbek line: nima degani / qachon ishlatiladi.
## Ishlangan misollar
The worked examples from the lesson, each solved step by step, compact.
## Xatolar va tuzoqlar
Mistakes the student actually made (from the transcript/tasks) + the common traps warned about, each with the fix.
## Esda tuting
2-4 short memorable one-liners.
Rules: base EVERYTHING on the given material — do not invent content that was not taught. Keep it compact but complete: this must be enough to revise the whole lesson without replaying it.`;

async function claude(system: string, user: string, maxTokens: number, model: string) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': AKEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: model || MODEL, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error((d && d.error && d.error.message) || 'claude_error');
  return ((d.content || []) as Array<{ text?: string }>).map((c) => c.text || '').join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') || '';
    const jwt = auth.replace(/^Bearer\s+/i, '');
    if (!jwt) return json({ error: 'auth' }, 401);
    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: 'Bearer ' + jwt } } });
    const { data: q, error: qe } = await sb.rpc('speaking_quota');
    if (qe || !q || !q.ok) return json({ error: 'quota_failed' }, 403);
    if (!q.owner) return json({ error: 'owner_only' }, 403);
    if (!AKEY) return json({ error: 'no_key', detail: 'Add the ANTHROPIC_API_KEY secret in Supabase → Edge Functions → Secrets.' }, 500);

    const body = await req.json().catch(() => ({}));
    const topic = String(body.topic || '').slice(0, 200);
    const model = ALLOWED_MODELS.includes(body.model) ? body.model : MODEL;

    /* ---- mode: check a student's board-task answer ---- */
    if (body.mode === 'check') {
      const question = String(body.question || '').slice(0, 600);
      const answer = String(body.answer || '').slice(0, 600);
      if (!question || !answer) return json({ error: 'bad_input' }, 400);
      const text = await claude(SYS_CHECK, 'Lesson topic: ' + topic + '\nTask: ' + question + '\nStudent answer: ' + answer, 400, model);
      const m = text.match(/\{[\s\S]*\}/);
      if (!m) return json({ error: 'parse' }, 502);
      let out: any;
      try { out = JSON.parse(m[0]); } catch { return json({ error: 'parse' }, 502); }
      const verdict = ['correct', 'partial', 'wrong'].includes(out && out.verdict) ? out.verdict : 'partial';
      return json({ verdict, feedback: String((out && out.feedback) || '').slice(0, 400) });
    }

    /* ---- mode: lesson summary (konspekt) ---- */
    if (body.mode === 'summary') {
      const talk = String(body.talk || '').slice(0, 12000);
      const cards = String(body.cards || '').slice(0, 8000);
      if (!talk && !cards) return json({ error: 'bad_input' }, 400);
      const user = 'Lesson topic: ' + topic +
        (cards ? '\n\nWHITEBOARD CARDS (in order):\n' + cards : '') +
        (talk ? '\n\nTRANSCRIPT:\n' + talk : '');
      const text = await claude(SYS_SUM, user, 3000, model);
      const summary = text.trim();
      if (!summary) return json({ error: 'empty' }, 502);
      return json({ summary: summary.slice(0, 16000) });
    }

    /* ---- default mode: write cards ---- */
    const instruction = String(body.instruction || '').slice(0, 2000);
    const context = String(body.context || '').slice(0, 900);
    const subject = body.subject === 'english' ? 'English' : 'SAT';
    if (!instruction) return json({ error: 'no_instruction' }, 400);
    const user = 'Lesson subject: ' + subject + '\nLesson topic: ' + topic + '\nWrite cards for: ' + instruction + (context ? '\nAlready on the board / recently said:\n' + context : '');
    const text = await claude(SYS_CARDS, user, 4000, model);
    const m = text.match(/\[[\s\S]*\]/);
    if (!m) return json({ error: 'parse' }, 502);
    let cards: unknown;
    try { cards = JSON.parse(m[0]); } catch { return json({ error: 'parse' }, 502); }
    const KINDS = ['title', 'heading', 'text', 'formula', 'example', 'note', 'answer', 'task'];
    const COLORS = ['blue', 'green', 'orange', 'purple', 'red', 'teal', 'pink'];
    const out = (Array.isArray(cards) ? cards : []).slice(0, 12).map((c: any) => ({
      kind: KINDS.includes(c && c.kind) ? c.kind : 'text',
      content: String((c && c.content) || '').slice(0, 1200),
      color: COLORS.includes(c && c.color) ? c.color : undefined,
      attach: !!(c && c.attach),
      say: String((c && c.say) || '').slice(0, 800),
    })).filter((c) => c.content);
    if (!out.length) return json({ error: 'empty' }, 502);
    return json({ cards: out });
  } catch (e) {
    return json({ error: 'server_error', detail: String(e) }, 500);
  }
});
