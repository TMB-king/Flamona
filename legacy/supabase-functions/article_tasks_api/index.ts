// Article tasks API — summary & retelling (AI graded, anti-cheat) + shared quiz (18 Qs) + progress stats.
// NOTE: reading articles is FREE for everyone, and so is the quiz — quiz generation and
// regeneration no longer require a plan. The ONLY paid actions here are grading a written
// summary and grading a spoken retelling; a blocked caller gets { ok:false, error:'ai_locked' }.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;

const OWNER_EMAILS = ['tmbdevtojiddinov@gmail.com'];

/* ---- paid gate for summary & retelling grading ----
   Reading is free and so is the quiz (generation included). Only grading a written
   summary or a spoken retelling with the model requires a paid plan. */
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
const words = (s: string) => String(s || '').trim().split(/\s+/).filter(Boolean).length;
const pushHist = (prev: any, score: number) => {
  const h = Array.isArray(prev) ? prev.slice() : [];
  h.push({ s: score, t: new Date().toISOString() });
  return h.slice(-20);
};

function articleText(body: any): string {
  if (!Array.isArray(body)) return '';
  return body.map((b: any) => Array.isArray(b) ? String(b[1] || '') : '').filter(Boolean).join('\n').slice(0, 9000);
}

function extractJson(text: string): any {
  let s = String(text || '').replace(/```json/gi, '').replace(/```/g, '').trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) s = s.slice(a, b + 1);
  return JSON.parse(s);
}

// Salvage a possibly truncated quiz JSON (e.g. the model hit max_tokens mid-array):
// pull out every complete question object and rebuild a valid { questions: [...] }.
function salvageQuestions(text: string): any {
  const s = String(text || '').replace(/```json/gi, '').replace(/```/g, '');
  const objs: any[] = [];
  // scan for balanced {...} blocks and keep the ones that parse as a question
  let depth = 0, start = -1, inStr = false, esc = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inStr) { if (esc) esc = false; else if (ch === '\\') esc = true; else if (ch === '"') inStr = false; continue; }
    if (ch === '"') { inStr = true; continue; }
    if (ch === '{') { if (depth === 0) start = i; depth++; }
    else if (ch === '}') { depth--; if (depth === 0 && start >= 0) { const chunk = s.slice(start, i + 1); try { const o = JSON.parse(chunk); if (o && (o.q || o.options)) objs.push(o); } catch (_e) {} start = -1; } }
  }
  return objs.length ? { questions: objs } : null;
}

async function askClaude(prompt: string, key: string, model: string, maxTokens: number): Promise<{ text?: string; err?: string }> {
  let r: Response;
  try {
    r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model, max_tokens: maxTokens, messages: [{ role: 'user', content: prompt }] }),
    });
  } catch (e) { return { err: 'fetch_failed: ' + String(e).slice(0, 160) }; }
  const j = await r.json().catch(() => null);
  if (r.status !== 200) { const err = 'claude_' + r.status + ': ' + JSON.stringify(j?.error || j || '').slice(0, 240); console.error('[article_tasks]', err); return { err }; }
  return { text: (j?.content || []).filter((c: any) => c.type === 'text').map((c: any) => c.text).join('') || '' };
}

type Grade = { understanding?: number; ai?: boolean; copied?: boolean; good?: string; improve?: string; err?: string };

async function grade(kind: string, article: string, answer: string, key: string, model: string): Promise<Grade> {
  const task = kind === 'retelling'
    ? 'The student RETOLD the article aloud; the text below is an automatic speech-recognition transcript (ignore punctuation/casing/small transcription errors — judge content only). A very short retelling should score lower.'
    : 'The student wrote a SUMMARY of the article (recommended 100+ words; a very short summary should score lower).';
  const prompt = 'You are an English reading tutor for language learners. ' + task + '\n\nARTICLE:\n' + article +
    '\n\nSTUDENT ' + kind.toUpperCase() + ':\n' + answer.slice(0, 6000) +
    '\n\nDo ALL of the following:\n' +
    '1. Score how well the student UNDERSTOOD the article (coverage of main ideas, accuracy, coherence). Ignore grammar/spelling unless it blocks meaning.\n' +
    '2. Integrity check: set "ai_generated" to true ONLY if the text was very likely produced by an AI assistant rather than a learner (unnaturally polished essay-like prose, generic AI phrasing, structure no learner would produce' + (kind === 'retelling' ? ' — note: this is a speech transcript, so be conservative' : '') + '). Set "copied" to true ONLY if large parts repeat the article almost word-for-word.\n' +
    '3. Give short feedback.\n' +
    'Output ONLY a JSON object, no markdown:\n' +
    '{"understanding": <int 0-100>, "ai_generated": <bool>, "copied": <bool>, "good": "<1-2 short sentences: what the student did well>", "improve": "<1-2 short sentences: what to improve next time>"}';
  const r = await askClaude(prompt, key, model, 1200);
  if (r.err) return { err: r.err };
  try {
    const d = extractJson(r.text || '');
    const u = Math.max(0, Math.min(100, Math.round(Number(d.understanding))));
    if (!isFinite(u)) return { err: 'bad_score' };
    return { understanding: u, ai: !!d.ai_generated, copied: !!d.copied, good: String(d.good || '').slice(0, 400), improve: String(d.improve || '').slice(0, 400) };
  } catch (_e) { console.error('[article_tasks] parse_failed', (r.text || '').slice(0, 200)); return { err: 'parse_failed' }; }
}

function normalizeQuiz(parsed: any): any[] {
  return (Array.isArray(parsed?.questions) ? parsed.questions : []).slice(0, 18).map((x: any) => {
    const type = x.type === 'tf' ? 'tf' : x.type === 'gap' ? 'gap' : 'mcq';
    let options = (Array.isArray(x.options) ? x.options : []).map((o: any) => String(o).slice(0, 200));
    if (type === 'tf') options = ['True', 'False']; else options = options.slice(0, 4);
    const maxIdx = options.length - 1;
    return { type, q: String(x.q || '').slice(0, 400), options, correct: Math.max(0, Math.min(maxIdx, Math.round(Number(x.correct) || 0))) };
  }).filter((x: any) => x.q && (x.type === 'tf' ? x.options.length === 2 : x.options.length === 4));
}

async function genQuiz(article: string, level: string, key: string, model: string): Promise<{ questions?: any[]; err?: string }> {
  const diff = level === 'Beginner'
    ? 'The article is for BEGINNERS: use simple clear language, but still test real understanding (not word-matching).'
    : 'The article is for ' + (level || 'INTERMEDIATE').toUpperCase() + ' learners: make the questions genuinely CHALLENGING — inference, paraphrase, cause and effect, author\'s intent, applying an idea to a new situation. NO robotic surface-recall questions whose answer is copied word-for-word. Distractors must be plausible and tempting; a student who only skimmed the article should get them wrong.';
  const prompt = 'You are an English reading tutor. Create a comprehension quiz for this article.\n\nARTICLE:\n' + article +
    '\n\n' + diff + '\n\nStructure — EXACTLY three sections, 6 questions each, 18 questions total, in this order:\n' +
    '1. type "mcq": multiple-choice questions with exactly 4 options.\n' +
    '2. type "tf": statements about the article; options exactly ["True","False"]. Make some statements subtly wrong (a detail changed), not obviously wrong.\n' +
    '3. type "gap": a sentence about the article with one blank written as "____"; exactly 4 options for the blank.\n' +
    'IMPORTANT: keep all options roughly the SAME length and detail — the correct answer must NOT be the longest or most detailed option. Vary which option index is correct across questions. Every question must be answerable from the article alone.\n' +
    'BE CONCISE: each question is one short sentence and each option is a short phrase (no explanations, no extra commentary) so the whole quiz fits in one response.\n' +
    'Output ONLY a compact JSON object, no markdown, no trailing text:\n' +
    '{"questions":[{"type":"mcq","q":"...","options":["a","b","c","d"],"correct":0}, ..., {"type":"tf","q":"...","options":["True","False"],"correct":1}, ..., {"type":"gap","q":"... ____ ...","options":["a","b","c","d"],"correct":2}, ...]}';

  let lastErr = '';
  for (let attempt = 0; attempt < 2; attempt++) {
    const r = await askClaude(prompt, key, model, 8000);
    if (r.err) { lastErr = r.err; continue; }
    let parsed: any = null;
    try { parsed = extractJson(r.text || ''); }
    catch (_e) { parsed = salvageQuestions(r.text || ''); }
    if (!parsed) { parsed = salvageQuestions(r.text || ''); }
    let qs = normalizeQuiz(parsed);
    if (qs.length < 12) { lastErr = 'bad_quiz(' + qs.length + ')'; console.error('[article_tasks] quiz too small', qs.length, (r.text || '').slice(-160)); continue; }
    // shuffle options server-side so the model's position habit doesn't leak the answer
    for (const q of qs) {
      const pairs = q.options.map((o: string, i: number) => ({ o, i }));
      for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]]; }
      q.options = pairs.map((p: any) => p.o);
      q.correct = pairs.findIndex((p: any) => p.i === q.correct);
    }
    return { questions: qs };
  }
  return { err: lastErr || 'gen_failed' };
}

async function getConfig(admin: any): Promise<{ key: string; model: string }> {
  const { data: cfg } = await admin.from('app_config').select('key, value').in('key', ['claude_api_key', 'claude_model']);
  const map: Record<string, string> = {};
  (cfg || []).forEach((c: any) => { map[c.key] = c.value; });
  return { key: (map['claude_api_key'] || '').trim(), model: (map['claude_model'] || 'claude-3-5-haiku-20241022').trim() };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') || '';
    if (!auth) return json({ ok: false, error: 'auth' });
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data: ures } = await userClient.auth.getUser();
    if (!ures?.user) return json({ ok: false, error: 'auth' });
    const uid = ures.user.id;

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || '');
    const articleId = String(body?.articleId || '').slice(0, 80);

    if (action === 'progress') {
      const { data: rows } = await admin.from('article_tasks').select('article_id, kind, score, xp').eq('user_id', uid);
      return json({ ok: true, tasks: rows || [] });
    }

    if (action === 'stats') {
      const { data: rows } = await admin.from('article_tasks').select('article_id, kind, score, xp, attempts, seconds, updated_at, history').eq('user_id', uid);
      const { data: st } = await admin.from('user_state').select('xp').eq('user_id', uid).maybeSingle();
      return json({ ok: true, totalXp: st?.xp || 0, tasks: rows || [] });
    }

    if (action === 'get') {
      if (!articleId) return json({ ok: false, error: 'no_article' });
      const { data: rows } = await admin.from('article_tasks').select('kind, text, score, xp, feedback, seconds, attempts, audio_path').eq('user_id', uid).eq('article_id', articleId);
      return json({ ok: true, tasks: rows || [] });
    }

    if (action === 'quiz_get') {
      if (!articleId) return json({ ok: false, error: 'no_article' });
      const force = !!body?.regenerate;
      let { data: qz } = await admin.from('article_quizzes').select('questions').eq('article_id', articleId).maybeSingle();
      if (!qz || force) {
        const { data: art } = await admin.from('articles').select('body, title, level').eq('id', articleId).maybeSingle();
        if (!art) return json({ ok: false, error: 'no_article', message: 'Article not found.' });
        const cfg = await getConfig(admin);
        if (!cfg.key) return json({ ok: false, error: 'no_api_key', message: 'AI is not set up yet.' });
        const g = await genQuiz('TITLE: ' + (art.title || '') + '\n' + articleText(art.body), String(art.level || ''), cfg.key, cfg.model);
        if (!g.questions) return json({ ok: false, error: 'gen_failed', message: 'Could not create the quiz. Try again.', detail: g.err || '' });
        await admin.from('article_quizzes').upsert({ article_id: articleId, questions: g.questions }, { onConflict: 'article_id' });
        qz = { questions: g.questions } as any;
      }
      const pub = (qz!.questions as any[]).map((x: any) => ({ type: x.type || 'mcq', q: x.q, options: x.options }));
      return json({ ok: true, questions: pub });
    }

    if (action === 'quiz_submit') {
      if (!articleId) return json({ ok: false, error: 'no_article' });
      const answers = Array.isArray(body?.answers) ? body.answers.map((n: any) => Math.round(Number(n))) : [];
      const { data: qz } = await admin.from('article_quizzes').select('questions').eq('article_id', articleId).maybeSingle();
      if (!qz) return json({ ok: false, error: 'no_quiz', message: 'Quiz not found.' });
      const qs = qz.questions as any[];
      if (answers.length !== qs.length) return json({ ok: false, error: 'bad_answers', message: 'Please answer all questions.' });
      const correct = qs.map((x: any) => x.correct);
      let right = 0;
      correct.forEach((c: number, i: number) => { if (answers[i] === c) right++; });
      const score = Math.round((right / qs.length) * 100);
      const xp = Math.max(1, Math.min(10, Math.round(score / 10)));

      const { data: prev } = await admin.from('article_tasks').select('id, score, xp_awarded, attempts, history').eq('user_id', uid).eq('article_id', articleId).eq('kind', 'quiz').maybeSingle();
      let awarded = false;
      const fb = JSON.stringify({ good: right + ' of ' + qs.length + ' points.', improve: '' });
      const hist = pushHist(prev?.history, score);
      if (!prev) {
        awarded = true;
        await admin.from('article_tasks').insert({ user_id: uid, article_id: articleId, kind: 'quiz', text: JSON.stringify(answers), score, xp, xp_awarded: true, seconds: 0, feedback: fb, attempts: 1, audio_path: '', history: hist, updated_at: new Date().toISOString() });
      } else {
        const best = score >= (prev.score || 0);
        awarded = !prev.xp_awarded;
        await admin.from('article_tasks').update({
          ...(best ? { text: JSON.stringify(answers), score, xp, feedback: fb } : {}),
          xp_awarded: prev.xp_awarded || awarded,
          attempts: (prev.attempts || 1) + 1,
          history: hist,
          updated_at: new Date().toISOString(),
        }).eq('id', prev.id);
      }
      if (awarded) {
        const { data: st } = await admin.from('user_state').select('xp').eq('user_id', uid).maybeSingle();
        if (st) await admin.from('user_state').update({ xp: (st.xp || 0) + xp }).eq('user_id', uid);
      }
      return json({ ok: true, score, right, total: qs.length, xp, awarded, correct });
    }

    if (action === 'submit_summary' || action === 'submit_retelling') {
      const kind = action === 'submit_summary' ? 'summary' : 'retelling';
      const answer = String((kind === 'summary' ? body?.text : body?.transcript) || '').trim();
      const seconds = Math.max(0, Math.round(Number(body?.seconds) || 0));
      const audioPath = String(body?.audioPath || '').slice(0, 300);
      if (!articleId) return json({ ok: false, error: 'no_article' });
      if (words(answer) < 1) return json({ ok: false, error: 'empty', message: kind === 'summary' ? 'Write something first.' : 'No speech was recognised — try again.' });

      const { data: art } = await admin.from('articles').select('body, title').eq('id', articleId).maybeSingle();
      if (!art) return json({ ok: false, error: 'no_article', message: 'Article not found.' });
      const artText = 'TITLE: ' + (art.title || '') + '\n' + articleText(art.body);

      const cfg = await getConfig(admin);
      if (!cfg.key) return json({ ok: false, error: 'no_api_key', message: 'AI checking is not set up yet.' });

      if (!(await aiAllowed(admin, uid, ures.user.email || ''))) return json({ ok: false, error: 'ai_locked' });
      const g = await grade(kind, artText, answer, cfg.key, cfg.model);
      if (typeof g.understanding !== 'number') return json({ ok: false, error: 'grade_failed', message: 'Could not check your work. Try again.', detail: g.err || '' });

      const { data: prev } = await admin.from('article_tasks').select('id, score, xp_awarded, attempts, history').eq('user_id', uid).eq('article_id', articleId).eq('kind', kind).maybeSingle();

      if (g.ai || g.copied) {
        const { data: st } = await admin.from('user_state').select('xp').eq('user_id', uid).maybeSingle();
        let penalty = 20;
        if (st) { const nx = Math.max(0, (st.xp || 0) - 20); penalty = (st.xp || 0) - nx; await admin.from('user_state').update({ xp: nx }).eq('user_id', uid); }
        if (prev) await admin.from('article_tasks').update({ attempts: (prev.attempts || 1) + 1, updated_at: new Date().toISOString() }).eq('id', prev.id);
        const reason = g.ai ? 'This looks like AI-generated text, not your own work.' : 'This is copied almost word-for-word from the article.';
        return json({ ok: true, cheated: true, penalty, reason, understanding: g.understanding });
      }

      const xp = Math.max(1, Math.min(10, Math.round(g.understanding / 10)));
      const feedback = JSON.stringify({ good: g.good || '', improve: g.improve || '' });
      const hist = pushHist(prev?.history, g.understanding);
      let awarded = false;
      if (!prev) {
        awarded = true;
        await admin.from('article_tasks').insert({ user_id: uid, article_id: articleId, kind, text: answer.slice(0, 12000), score: g.understanding, xp, xp_awarded: true, seconds, feedback, attempts: 1, audio_path: audioPath, history: hist, updated_at: new Date().toISOString() });
      } else {
        const best = g.understanding >= (prev.score || 0);
        awarded = !prev.xp_awarded;
        await admin.from('article_tasks').update({
          ...(best ? { text: answer.slice(0, 12000), score: g.understanding, xp, feedback, seconds } : {}),
          ...(audioPath ? { audio_path: audioPath } : {}),
          xp_awarded: prev.xp_awarded || awarded,
          attempts: (prev.attempts || 1) + 1,
          history: hist,
          updated_at: new Date().toISOString(),
        }).eq('id', prev.id);
      }
      if (awarded) {
        const { data: st } = await admin.from('user_state').select('xp').eq('user_id', uid).maybeSingle();
        if (st) await admin.from('user_state').update({ xp: (st.xp || 0) + xp }).eq('user_id', uid);
      }
      return json({ ok: true, understanding: g.understanding, xp, awarded, good: g.good || '', improve: g.improve || '', best: !prev || g.understanding >= (prev.score || 0) });
    }

    return json({ ok: false, error: 'unknown_action' });
  } catch (e) {
    console.error('[article_tasks] server_error', String(e).slice(0, 300));
    return json({ ok: false, error: 'server_error', detail: String(e).slice(0, 300) });
  }
});
