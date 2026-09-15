// Grades IELTS speaking work with Gemini and stores the report.
//   { attempt_id, question }                       -> listens to one recorded answer
//   { session_id, transcript, duration_secs,
//     recording_path }                             -> grades a live coaching session or full mock
// When a recording exists, a second acoustic pass listens to the candidate's real
// voice and that pronunciation band overrides the transcript-only estimate.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { GoogleGenAI } from 'npm:@google/genai';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const GKEY = Deno.env.get('GEMINI_API_KEY') || '';
const MODELS = ['gemini-3.5-flash', 'gemini-3.1-flash', 'gemini-2.5-flash'];
const BUCKET = 'ielts-recordings';
const MAX_AUDIO = 14_000_000;   // keep the inline base64 payload under Gemini's request limit

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

const SHAPE = `{
  "transcript": string,
  "overall": number,
  "criteria": {
    "fluency":       {"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]},
    "lexical":       {"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]},
    "grammar":       {"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]},
    "pronunciation": {"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]}
  },
  "vocab_notes": {
    "overused": [string],
    "unnatural": [{"said": string, "better": string, "why": string}],
    "good": [{"term": string, "pos": string, "cefr": string, "ipa": string, "meaning": string, "uz": string, "examples": [{"en": string, "uz": string}], "tip": string}],
    "suggested": [{"term": string, "pos": string, "cefr": string, "ipa": string, "meaning": string, "uz": string, "examples": [{"en": string, "uz": string}], "tip": string}]
  },
  "top_mistakes": [{"quote": string, "corrected": string, "rule": string}],
  "upgrades": [{"said": string, "better": string, "why": string}],
  "model_answer": string,
  "next_steps": [string],
  "examiner_comment": string
}`;

const RULES = `You are a strict, experienced IELTS Speaking examiner.
Return ONLY valid JSON (no markdown fences, no prose outside the JSON) with exactly this shape:
${SHAPE}

Rules:
- Bands are 1.0-9.0 in 0.5 steps, per the official IELTS Speaking band descriptors. overall = average of the four criteria, rounded to the nearest 0.5.
- Quote the candidate's EXACT words in every "quote"/"said" field.
- Base everything ONLY on lines marked CANDIDATE. EXAMINER lines are context.

Band anchors - use these, not a vague gut feeling:
- Band 4-5: frequent hesitation, limited repetitive vocabulary, mostly simple grammar with frequent errors, meaning often unclear.
- Band 6: willing to speak at length but with noticeable hesitation and repetition; a mix of simple and complex grammar with frequent errors; generally understood despite them.
- Band 7: speaks at length with only occasional, mostly self-corrected hesitation; some less-common and idiomatic vocabulary with awareness of style; a range of complex sentences with good control - errors are occasional and never obscure meaning.
- Band 8: fluent with only rare hesitation, and any hesitation is to find ideas, not language; wide, precise, natural vocabulary used flexibly; wide range of structures with only very occasional minor slips.
- Band 9: complete fluency with no language-related hesitation at all; full precision and naturalness throughout.
Be honest and calibrated in BOTH directions - never inflate a weak performance, AND never deflate a genuinely strong one. Do not drift toward 5.5-6.5 out of caution when the evidence supports higher. A candidate who sounds fluent, confident and well organised with only occasional minor slips is a 7 or 8, not a 6.

Self-correction (the candidate catches and fixes their own word or grammar mid-sentence, e.g. "she go- she went"): this is good self-monitoring, NOT a fluency defect. A handful of self-corrections across a whole test is normal, even native-like, and must never by itself pull any band down - grade the corrected version. Only treat it as a weakness when it is truly excessive: recurring in nearly every answer to the point that it visibly disrupts flow.

vocab_notes:
- "overused": words or phrases the candidate repeated too often.
- "unnatural": awkward or non-native word choices, with the natural alternative and one short reason.
- "good": 3-6 genuinely strong words, collocations or idioms the candidate ACTUALLY used.
- "suggested": 5-8 natural words, collocations or idioms the candidate did NOT use but that fit the exact topics discussed, pitched just above their current level.
- In BOTH "good" and "suggested", fill EVERY field for EVERY item:
    "pos": part of speech, lowercase ("noun", "verb", "phrasal verb", "collocation", "idiom", "adjective").
    "cefr": one of A1, A2, B1, B2, C1, C2.
    "ipa": British English phonemic transcription in slashes, e.g. "/ˈkʌtɪŋ edʒ/".
    "meaning": simple learner-friendly definition, max 12 words.
    "uz": natural Uzbek translation, Latin script.
    "examples": exactly 2 items, each {"en": a short natural sentence using it, tied to the topics discussed where possible, "uz": a natural Uzbek translation of that sentence}.
    "tip": ONE sentence on when to use it and when not to (register, formality, typical context).

- "upgrades": 4-8 things they actually said in plain or awkward English, rewritten the way a band 8 candidate would say them.
- "model_answer": a band 8-9 answer to the main question, in natural spoken English, the right length for the part (Part 1: 3-4 sentences; Part 2: about 2 minutes; Part 3: 5-7 sentences).
- "next_steps": 3-4 concrete actions to reach the next half band.
- "examiner_comment": 2-3 honest sentences, warm but truthful.
- If the candidate spoke very little, grade what exists and say so in examiner_comment.`;

const PRON_FROM_TEXT = `Pronunciation here is inferred from the transcript only, with no recording. Judge it from genuine signs that accent, rhythm or word stress got in the way of communication - words the transcription clearly could not make out, repeated garbling, sentences that visibly broke down - NOT from ordinary fillers ("well", "I mean", "you know"), self-corrections or natural hesitation, which occur in fluent and native speech too. If the transcript reads as clear, natural, well-formed English throughout, estimate pronunciation as good (7 or above) rather than marking it down by default.`;

function b64(buf: Uint8Array): string {
  let bin = ''; const CH = 0x8000;
  for (let i = 0; i < buf.length; i += CH) bin += String.fromCharCode(...buf.subarray(i, i + CH));
  return btoa(bin);
}

async function ask(parts: any[]) {
  const ai = new GoogleGenAI({ apiKey: GKEY });
  let lastErr = '';
  for (const model of MODELS) {
    try {
      const r = await ai.models.generateContent({
        model,
        contents: [{ role: 'user', parts }],
        config: { responseMimeType: 'application/json', temperature: 0.2, maxOutputTokens: 12000 },
      });
      const text = (r as any).text ?? (r as any).candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      if (!text) { lastErr = 'empty response'; continue; }
      const m = String(text).replace(/^```json\s*|```\s*$/g, '').match(/\{[\s\S]*\}/);
      if (!m) { lastErr = 'no json in response'; continue; }
      return { ok: true as const, report: JSON.parse(m[0]), model };
    } catch (e) { lastErr = String(e).slice(0, 200); continue; }
  }
  return { ok: false as const, error: lastErr };
}

/** Real acoustic pronunciation grading from the candidate's own recording. */
async function pronunciationFromAudio(svc: any, path: string, candidateLines: string) {
  if (!GKEY || !path) return null;
  try {
    const dl = await svc.storage.from(BUCKET).download(path);
    if (dl.error || !dl.data) return null;
    const buf = new Uint8Array(await dl.data.arrayBuffer());
    if (buf.byteLength < 5000 || buf.byteLength > MAX_AUDIO) return null;

    const prompt =
      'This audio is a recording of an IELTS speaking test. It may contain TWO voices mixed together: an AI EXAMINER ' +
      '(asking questions, calm and clear) and a human CANDIDATE (a non-native English learner, answering). ' +
      "Listen ONLY to the CANDIDATE's spoken English and judge their PRONUNCIATION - individual sounds, word stress, " +
      'sentence stress and rhythm, intonation, and how easy they are to understand. Ignore the examiner entirely, and ' +
      'ignore fluency, grammar and vocabulary (those are scored separately).\n' +
      'For reference only (the automatic transcript can be imperfect), here is roughly what the candidate said:\n' +
      candidateLines.slice(0, 6000) + '\n\n' +
      'Return ONLY strict JSON, no markdown fences:\n' +
      '{"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]}\n' +
      'Rules:\n' +
      '- "band": official IELTS Speaking Pronunciation band, 1.0-9.0 in 0.5 steps, based ONLY on what you actually hear.\n' +
      '- "summary": 2-3 sentences on their accent, which sounds are clear vs unclear, word stress and intonation.\n' +
      '- "strengths": specific sounds, words or intonation patterns they genuinely get right.\n' +
      '- "issues": 2-5 items; "quote" is a word or short phrase they mispronounced, "better" describes the correct sound in plain words, "why" is one short rule.\n' +
      '- Be calibrated in BOTH directions. A clear, natural accent that is easy to understand throughout, with only minor ' +
      'non-native traits, is band 7-8 or above - reserve 5 and below for pronunciation that regularly strains understanding.';

    const ai = new GoogleGenAI({ apiKey: GKEY });
    for (const model of MODELS) {
      try {
        const r = await ai.models.generateContent({
          model,
          contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: dl.data.type || 'audio/webm', data: b64(buf) } }] }],
          config: { responseMimeType: 'application/json', temperature: 0.2 },
        });
        const text = (r as any).text ?? (r as any).candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        if (!text) continue;
        const parsed = JSON.parse(String(text).replace(/^```json\s*|```\s*$/g, ''));
        const band = Math.round((Number(parsed.band) || 0) * 2) / 2;
        if (!band || band < 1 || band > 9) continue;
        return {
          band,
          summary: String(parsed.summary || '').slice(0, 800),
          strengths: Array.isArray(parsed.strengths) ? parsed.strengths.slice(0, 6).map((s: any) => String(s).slice(0, 200)) : [],
          issues: Array.isArray(parsed.issues)
            ? parsed.issues.slice(0, 6).map((i: any) => ({
                quote: String(i?.quote || '').slice(0, 120),
                better: String(i?.better || '').slice(0, 240),
                why: String(i?.why || '').slice(0, 200),
              }))
            : [],
        };
      } catch (_e) { continue; }
    }
    return null;
  } catch (_e) { return null; }
}

function scoresOf(rep: any) {
  const c = rep?.criteria || {};
  const bands = ['fluency', 'lexical', 'grammar', 'pronunciation'].map((k) => Number(c[k]?.band)).filter((n) => !isNaN(n));
  const overall = bands.length ? Math.round((bands.reduce((a, b) => a + b, 0) / bands.length) * 2) / 2 : (Number(rep?.overall) || null);
  return { overall, fluency: c.fluency?.band ?? null, lexical: c.lexical?.band ?? null, grammar: c.grammar?.band ?? null, pronunciation: c.pronunciation?.band ?? null };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!GKEY) return json({ error: 'no_gemini_key' }, 500);
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!jwt) return json({ error: 'auth' }, 401);
    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: 'Bearer ' + jwt } } });
    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return json({ error: 'auth' }, 401);
    const svc = createClient(SUPABASE_URL, SERVICE);

    const body = await req.json().catch(() => ({}));

    // ---------- one recorded answer ----------
    if (body.attempt_id) {
      const { data: row, error } = await sb.from('ielts_attempts').select('*').eq('id', body.attempt_id).single();
      if (error || !row) return json({ error: 'not_found' }, 404);
      if (row.scores && body.force !== true) return json({ ok: true, cached: true, scores: row.scores, feedback: row.feedback });
      if (!row.audio_path) return json({ error: 'no_audio' }, 422);

      const dl = await svc.storage.from(BUCKET).download(row.audio_path);
      if (dl.error || !dl.data) return json({ error: 'audio_missing' }, 404);
      const buf = new Uint8Array(await dl.data.arrayBuffer());
      if (buf.byteLength < 3000) return json({ error: 'too_short' }, 422);
      if (buf.byteLength > MAX_AUDIO) return json({ error: 'audio_too_large' }, 413);

      const q = body.question || {};
      const part = Number(q.part || row.part || 1);
      const bullets = Array.isArray(q.cue_bullets) && q.cue_bullets.length ? 'Cue card points: ' + q.cue_bullets.join('; ') : '';
      const head = `${RULES}\n\nThis audio is a candidate answering an IELTS Speaking Part ${part} question.\nQuestion: ${q.prompt || '(not supplied)'}\n${bullets}\nFirst transcribe exactly what they said into "transcript" (verbatim, including fillers), then grade it. You can HEAR this candidate, so score pronunciation from the actual audio.`;

      await svc.from('ielts_attempts').update({ status: 'grading' }).eq('id', row.id);
      const res = await ask([{ text: head }, { inlineData: { mimeType: dl.data.type || 'audio/webm', data: b64(buf) } }]);
      if (!res.ok) {
        await svc.from('ielts_attempts').update({ status: 'failed' }).eq('id', row.id);
        return json({ error: 'grader_failed', detail: res.error }, 502);
      }
      res.report.pronunciation_source = 'audio';
      const scores = scoresOf(res.report);
      const transcript = String(res.report.transcript || '');
      await svc.from('ielts_attempts').update({
        scores, feedback: res.report, transcript, status: 'graded',
        word_count: transcript.split(/\s+/).filter(Boolean).length,
      }).eq('id', row.id);
      return json({ ok: true, scores, feedback: res.report, model: res.model });
    }

    // ---------- live session or full mock ----------
    if (body.session_id) {
      const { data: row, error } = await sb.from('ielts_sessions').select('*').eq('id', body.session_id).single();
      if (error || !row) return json({ error: 'not_found' }, 404);
      if (row.scores && body.force !== true) return json({ ok: true, cached: true, scores: row.scores, feedback: row.feedback });

      const turns = Array.isArray(body.transcript) && body.transcript.length ? body.transcript : (row.transcript as any[]) || [];
      const lines = turns.filter((t: any) => t && t.text)
        .map((t: any) => (t.role === 'user' ? 'CANDIDATE: ' : 'EXAMINER: ') + String(t.text).trim());
      const candidateLines = lines.filter((l: string) => l.startsWith('CANDIDATE')).join('\n');
      if (lines.length < 3 || candidateLines.split(/\s+/).length < 30) return json({ error: 'too_short' }, 422);

      const dur = Math.max(0, Number(body.duration_secs) || row.duration_sec || 0);
      const recPath = body.recording_path || row.recording_path || null;
      const isMock = row.mode === 'mock';
      const topicLine = body.set?.part2 ? `The Part 2 cue card was: "${body.set.part2}".` : '';

      const head = `${RULES}\n\n${recPath ? '' : PRON_FROM_TEXT + '\n\n'}Below is the transcript of a live IELTS speaking ${isMock ? 'mock exam' : 'practice session'} lasting about ${Math.round(dur / 60)} minutes. ${topicLine}\nGrade ONLY the CANDIDATE lines; EXAMINER lines are context. Put the candidate's own words back into "transcript".\n\n${lines.join('\n')}`;

      const [res, pron] = await Promise.all([
        ask([{ text: head }]),
        recPath ? pronunciationFromAudio(svc, recPath, candidateLines) : Promise.resolve(null),
      ]);
      if (!res.ok) return json({ error: 'grader_failed', detail: res.error }, 502);

      if (pron) {
        res.report.criteria = res.report.criteria || {};
        res.report.criteria.pronunciation = pron;
        res.report.pronunciation_source = 'audio';
      } else {
        res.report.pronunciation_source = 'transcript';
      }

      const scores = scoresOf(res.report);
      res.report.overall = scores.overall;
      await svc.from('ielts_sessions').update({
        scores, feedback: res.report, transcript: turns, duration_sec: dur,
        recording_path: recPath, status: 'done', ended_at: new Date().toISOString(),
      }).eq('id', row.id);
      return json({ ok: true, scores, feedback: res.report, model: res.model, pronunciation_source: res.report.pronunciation_source });
    }

    return json({ error: 'bad_request' }, 400);
  } catch (e) {
    return json({ error: 'server_error', detail: String(e).slice(0, 300) }, 500);
  }
});
