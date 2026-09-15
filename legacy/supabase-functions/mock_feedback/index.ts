// Grades a finished speaking mock with Claude (Anthropic API) and stores the report.
// Secrets needed: ANTHROPIC_API_KEY (Supabase secret). Also cleans up expired recordings.
// v12: + TOKEN METERING — grading runs on Opus 4.8 ("Flamona Wise") and spends the
//      user's monthly WISE tokens (pre-check via ai_tokens_spend(0); real usage after).
//
// Pronunciation used to be a pure guess: Claude only ever saw the TEXT transcript, so it could
// only infer pronunciation from disfluencies/garbled words in the transcription — never actually
// hear the candidate. When the candidate consented to recording, we now have their real voice in
// storage (`mock-recordings`) by the time this function runs, so we additionally send that audio
// to Gemini (which, unlike the Anthropic Messages API, can listen to audio) for a genuine acoustic
// pronunciation assessment, and that real score overrides Claude's text-only guess.
import { createClient } from 'npm:@supabase/supabase-js@2';
import { GoogleGenAI } from 'npm:@google/genai';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const AKEY = Deno.env.get('ANTHROPIC_API_KEY') || '';
const GKEY = Deno.env.get('GEMINI_API_KEY') || '';
const MODELS = ['claude-opus-4-8', 'claude-sonnet-5', 'claude-sonnet-4-5', 'claude-3-5-sonnet-latest'];
const AUDIO_MODELS = ['gemini-3.5-flash', 'gemini-3.1-flash', 'gemini-2.5-flash'];
const RECORDINGS_BUCKET = 'mock-recordings';
const MAX_AUDIO_BYTES = 14_000_000; // keep the base64 inline payload safely under Gemini's ~20MB request limit

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

const GRADER = `You are a strict, experienced IELTS Speaking examiner. You grade a mock speaking test transcript.
Return ONLY valid JSON (no markdown fences, no prose outside JSON) with exactly this shape:
{
  "overall": number,            // IELTS band 1.0-9.0 in 0.5 steps
  "criteria": {
    "fluency":       {"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]},
    "lexical":       {"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]},
    "grammar":       {"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]},
    "pronunciation": {"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]}
  },
  "vocab_notes": {
    "overused": [string],                                    // words/phrases repeated too much
    "unnatural": [{"said": string, "better": string}],       // odd/awkward word choices with natural alternatives
    "good": [{"word": string, "pos": string, "cefr": string, "meaning": string, "uz": string, "ipa": string, "examples": [{"en": string, "uz": string}], "tip": string}],      // genuinely strong vocabulary they actually used
    "suggested": [{"word": string, "pos": string, "cefr": string, "meaning": string, "uz": string, "ipa": string, "examples": [{"en": string, "uz": string}], "tip": string}]   // 5-8 NEW natural words/phrases/collocations the candidate did NOT use but could have, fitting the exact topics discussed; would lift their lexical score at their level
  },
  "top_mistakes": [{"quote": string, "corrected": string, "rule": string}],   // 3-6 biggest mistakes, exact quotes
  "next_steps": [string],                                    // 3-4 concrete actions to reach the next band
  "examiner_comment": string                                 // 2-3 sentence honest overall comment, warm but truthful
}
Rules:
- Quote the candidate's EXACT words in every "quote"/"said" field.
- In vocab_notes.good and vocab_notes.suggested, ALWAYS fully fill EVERY field for EVERY item:
    - "pos": part of speech in lowercase (e.g. "noun", "verb", "phrasal verb", "collocation", "idiom", "adjective").
    - "cefr": estimated CEFR level of the word, one of A1, A2, B1, B2, C1, C2.
    - "meaning": short, simple, learner-friendly English definition (max 12 words).
    - "uz": natural Uzbek translation, Latin script.
    - "ipa": British English phonemic transcription in slashes, e.g. "/ˈkʌtɪŋ edʒ/".
    - "examples": exactly 2 items, each an object {"en": one short natural example sentence that actually uses the word/phrase (tie it to the topics discussed where possible), "uz": a natural Uzbek translation of that sentence}.
    - "tip": ONE clear, learner-friendly sentence on WHEN to use it and when NOT to (register, formality, or typical context) — e.g. "Use it in formal/academic answers; avoid it in casual small talk."
- vocab_notes.suggested must be words the candidate did NOT say: fresh, natural, topic-relevant upgrades (idioms, collocations, precise verbs), pitched just above their current level.
- Be honest and calibrated in BOTH directions — never inflate a weak performance, AND never deflate a genuinely strong one. Match the official IELTS Speaking band descriptors exactly; do not default toward the middle (5.5-6.5) out of caution when the evidence supports higher.
- Concrete band anchors — use these, not a vague gut feeling:
    - Band 4-5: frequent hesitation, limited/repetitive vocabulary, mostly simple grammar with frequent errors, meaning often unclear.
    - Band 6: willing to speak at length but with noticeable hesitation and some repetition; a mix of simple and complex grammar with frequent errors; generally understood despite the errors; some inappropriate vocabulary choices.
    - Band 7: speaks at length with only occasional, mostly self-corrected hesitation; uses some less-common and idiomatic vocabulary with some awareness of style; produces a range of complex sentences with good control — errors are occasional and never obscure meaning.
    - Band 8: speaks fluently with only rare hesitation, and any hesitation is to find ideas/content, not language; wide, precise, natural vocabulary used flexibly with only occasional inaccuracy; wide range of grammatical structures used flexibly, with only very occasional, minor slips.
    - Band 9: speaks with complete fluency, no noticeable effort or language-related hesitation at all; vocabulary is used with full precision and naturalness in every context; a full range of structures is used naturally and accurately.
  A candidate who sounds like a fluent, confident, well-organised speaker with only occasional, minor slips is a 7 or 8, not a 6 — do not let a single filler word, self-correction or short pause pull a genuinely strong answer down, since natural, fluent, even native speech always contains some of these.
- Self-correction specifically (candidate catches and fixes their own word/grammar mid-sentence, e.g. "she go— she went to the store"): this is a sign of good self-monitoring, NOT a fluency defect. An occasional self-correction — even a few of them scattered across the whole test — must never by itself pull fluency (or any other criterion) down; treat the corrected version as what counts. Only treat self-correction as a genuine weakness when it is truly excessive: happening over and over in nearly every answer, to the point that it visibly disrupts the flow and coherence of the response — that pattern matches the official IELTS fluency descriptors for bands 5-6 ("some repetition and self-correction") and should be reflected honestly in the fluency band and summary. The bar for "excessive" is high — a handful of self-corrections across a whole mock is normal, even native-like, speech.
- Pronunciation inferred from the transcript only (no recording): judge it from genuine signs that a learner's accent, rhythm or word stress got in the way of communication (words the transcription clearly could not make out, repeated garbling, sentences that visibly broke down) — NOT from ordinary fillers ("well", "I mean", "you know"), self-corrections, or natural conversational hesitation, all of which occur in fluent and native speech too and are not pronunciation errors. If the transcript reads as clear, natural, well-formed English throughout with no signs of the transcription struggling, pronunciation should be estimated as good (7+), not marked down by default. (If the candidate consented to recording, a separate acoustic pass replaces this estimate with a real one.)
- Bands are per official IELTS Speaking descriptors. Overall = average of the four, rounded to nearest 0.5.
- If the candidate spoke very little, grade what exists and note the limited sample in examiner_comment.
- Base everything ONLY on lines marked CANDIDATE. EXAMINER lines are context.`;

async function callClaude(transcriptText: string, durationSecs: number) {
  const user = `Mock speaking test transcript (duration: ${Math.round(durationSecs / 60)} min).\n\n${transcriptText}\n\nGrade the CANDIDATE now. JSON only.`;
  let lastErr = '';
  for (const model of MODELS) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': AKEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model,
        max_tokens: 6000,
        temperature: 0.2,
        system: GRADER,
        messages: [{ role: 'user', content: user }],
      }),
    });
    if (r.status === 404 || r.status === 400) { lastErr = await r.text(); continue; }  // model not found → try next
    if (!r.ok) { lastErr = await r.text(); break; }
    const data = await r.json();
    const text = (data.content || []).map((c: any) => c.text || '').join('');
    const m = text.match(/\{[\s\S]*\}/);
    if (!m) { lastErr = 'no JSON in response'; break; }
    const tokens = (data.usage?.input_tokens || 0) + (data.usage?.output_tokens || 0);
    return { ok: true as const, report: JSON.parse(m[0]), model, tokens };
  }
  return { ok: false as const, error: lastErr.slice(0, 400) };
}

function bytesToBase64(buf: Uint8Array): string {
  let bin = '';
  const CH = 0x8000;
  for (let i = 0; i < buf.length; i += CH) bin += String.fromCharCode(...buf.subarray(i, i + CH));
  return btoa(bin);
}

// Real acoustic pronunciation grading from the candidate's actual mock recording (mic + examiner
// mixed into one track). Only runs when a recording exists. Returns null on any failure so the
// caller can silently fall back to Claude's text-only estimate.
async function gradePronunciationFromAudio(
  svc: ReturnType<typeof createClient>,
  recordingPath: string,
  candidateLines: string,
): Promise<{ band: number; summary: string; strengths: string[]; issues: { quote: string; better: string; why: string }[] } | null> {
  if (!GKEY || !recordingPath) return null;
  try {
    const dl = await svc.storage.from(RECORDINGS_BUCKET).download(recordingPath);
    if (dl.error || !dl.data) return null;
    const buf = new Uint8Array(await dl.data.arrayBuffer());
    if (buf.byteLength < 5000 || buf.byteLength > MAX_AUDIO_BYTES) return null;   // empty or too large to send inline
    const b64 = bytesToBase64(buf);

    const prompt =
      'This audio is a recording of an IELTS speaking mock test. It contains TWO voices mixed together: an AI EXAMINER ' +
      '(asking questions, calm and clear) and a human CANDIDATE (a non-native English learner, answering). ' +
      'Listen ONLY to the CANDIDATE\'s spoken English and judge their PRONUNCIATION — individual sounds, word stress, ' +
      'sentence stress/rhythm, intonation, and how easy they are to understand. Ignore the examiner\'s voice entirely, ' +
      'and ignore fluency, grammar and vocabulary (those are scored separately from the transcript).\n' +
      'For reference only (the automatic transcript can be imperfect), here is roughly what the candidate said:\n' +
      candidateLines.slice(0, 6000) + '\n\n' +
      'Return ONLY strict JSON, no markdown fences, no extra text:\n' +
      '{"band": number, "summary": string, "strengths": [string], "issues": [{"quote": string, "better": string, "why": string}]}\n' +
      'Rules:\n' +
      '- "band": an official IELTS Speaking Pronunciation band, 1.0-9.0, in 0.5 steps, based ONLY on what you actually hear.\n' +
      '- "summary": 2-3 sentences describing their accent, which sounds are clear vs. unclear, word stress and intonation.\n' +
      '- "strengths": specific sounds, words or intonation patterns they genuinely get right.\n' +
      '- "issues": 2-5 items; "quote" is a word/short phrase they mispronounced, "better" describes the correct sound in plain words ' +
      '(e.g. "the \'th\' in \'think\' should be a soft breathy sound, not \'s\' or \'t\'"), "why" is one short rule.\n' +
      '- Be honest and calibrated in BOTH directions per official IELTS descriptors — never inflate, and never deflate. A clear, natural accent ' +
      'that is easy to understand throughout, with only minor and occasional non-native traits, is band 7-8+, not a default 6 — reserve 5 and below ' +
      'for pronunciation that regularly strains understanding. Judge sound production only, not word choice.';

    const ai = new GoogleGenAI({ apiKey: GKEY });
    for (const model of AUDIO_MODELS) {
      try {
        const r = await ai.models.generateContent({
          model,
          contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: 'audio/webm', data: b64 } }] }],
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
                better: String(i?.better || '').slice(0, 200),
                why: String(i?.why || '').slice(0, 200),
              }))
            : [],
        };
      } catch (_e) { continue; }
    }
    return null;
  } catch (_e) {
    return null;
  }
}

async function cleanupExpired(svc: ReturnType<typeof createClient>) {
  try {
    const { data } = await svc
      .from('speaking_mocks')
      .select('id, recording_path')
      .not('recording_path', 'is', null)
      .lt('recording_expires_at', new Date().toISOString())
      .limit(20);
    if (!data || !data.length) return;
    const paths = data.map((r: any) => r.recording_path).filter(Boolean);
    if (paths.length) await svc.storage.from('mock-recordings').remove(paths);
    await svc.from('speaking_mocks')
      .update({ recording_path: null, recording_expires_at: null })
      .in('id', data.map((r: any) => r.id));
  } catch (_) { /* best-effort */ }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!AKEY) return json({ error: 'no_anthropic_key' }, 500);
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!jwt) return json({ error: 'auth' }, 401);

    const body = await req.json().catch(() => ({}));
    const mockId = body.mock_id as string;
    const transcript = Array.isArray(body.transcript) ? body.transcript : [];
    const durationSecs = Math.max(0, Number(body.duration_secs) || 0);
    const questions = (body.questions && typeof body.questions === 'object') ? body.questions : null;
    const force = body?.force === true;   // explicit "Regenerate" click — bypass the cached-result short-circuit below
    if (!mockId) return json({ error: 'bad_request' }, 400);

    // verify the caller owns this mock (RLS does the check)
    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: 'Bearer ' + jwt } } });
    const { data: row, error: re } = await sb.from('speaking_mocks')
      .select('id, user_id, status, scores, transcript, recording_path').eq('id', mockId).single();
    if (re || !row) return json({ error: 'not_found' }, 404);
    if (row.scores && !force) return json({ ok: true, cached: true, scores: row.scores, feedback: (row as any).feedback });

    const svc = createClient(SUPABASE_URL, SERVICE);

    // token pre-check: grading spends WISE (Opus 4.8) tokens (owner is effectively unlimited)
    const { data: bal } = await svc.rpc('ai_tokens_spend', { p_user: row.user_id, p_tier: 'wise', p_tokens: 0 });
    if (bal && bal.ok && Number(bal.remaining || 0) <= 0) {
      return json({ error: 'no_tokens', tier: 'wise', limit: bal.limit || 0 }, 402);
    }

    const lines = (transcript.length ? transcript : (row.transcript as any[]) || [])
      .filter((t: any) => t && t.text)
      .map((t: any) => (t.role === 'user' ? 'CANDIDATE: ' : 'EXAMINER: ') + String(t.text).trim());
    const candLines = lines.filter(l => l.startsWith('CANDIDATE'));
    const candWords = candLines.join(' ').split(/\s+/).length;
    if (lines.length < 4 || candWords < 40) return json({ error: 'too_short' }, 422);

    const res = await callClaude(lines.join('\n'), durationSecs);
    if (!res.ok) return json({ error: 'grader_failed', detail: res.error }, 502);

    // record the real spend (input+output tokens of the grading call) on the Wise pool
    if (res.tokens > 0) {
      try { await svc.rpc('ai_tokens_spend', { p_user: row.user_id, p_tier: 'wise', p_tokens: res.tokens }); } catch (_e) { /* best-effort */ }
    }

    const rep = res.report;

    // real acoustic pronunciation pass, only possible when the candidate consented to recording —
    // overrides Claude's text-only guess with a genuine listen of their actual voice.
    if ((row as any).recording_path) {
      const audioReport = await gradePronunciationFromAudio(svc, (row as any).recording_path, candLines.join(' '));
      if (audioReport) {
        rep.criteria = rep.criteria || {};
        rep.criteria.pronunciation = {
          band: audioReport.band,
          summary: audioReport.summary + ' (Scored from your actual voice recording, not just the transcript.)',
          strengths: audioReport.strengths,
          issues: audioReport.issues,
        };
        // keep the overall band consistent with the corrected pronunciation score
        const bands = [rep.criteria?.fluency?.band, rep.criteria?.lexical?.band, rep.criteria?.grammar?.band, rep.criteria?.pronunciation?.band]
          .map(Number).filter((n) => !isNaN(n));
        if (bands.length) rep.overall = Math.round((bands.reduce((a, b) => a + b, 0) / bands.length) * 2) / 2;
      }
    }

    const scores = {
      overall: rep.overall,
      fluency: rep.criteria?.fluency?.band ?? null,
      lexical: rep.criteria?.lexical?.band ?? null,
      grammar: rep.criteria?.grammar?.band ?? null,
      pronunciation: rep.criteria?.pronunciation?.band ?? null,
    };

    await svc.from('speaking_mocks').update({
      scores,
      feedback: rep,
      transcript: transcript.length ? transcript : row.transcript,
      duration_secs: durationSecs,
      status: 'done',
      ...(questions ? { questions } : {}),
    }).eq('id', mockId);

    cleanupExpired(svc);   // fire-and-forget
    return json({ ok: true, scores, feedback: rep, model: res.model });
  } catch (e) {
    return json({ error: 'server_error', detail: String(e).slice(0, 300) }, 500);
  }
});
