// Pronunciation checker — the learner records a word, Gemini scores it and marks
// which parts of the word were mispronounced. Signed-in users only.
import { GoogleGenAI } from 'npm:@google/genai';
import { createClient } from 'npm:@supabase/supabase-js@2';

const GKEY = Deno.env.get('GEMINI_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const MODELS = ['gemini-3.5-flash', 'gemini-3.1-flash', 'gemini-2.5-flash'];

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') || '';
    if (!auth) return json({ error: 'auth' }, 401);
    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: auth } } });
    const { data: u } = await sb.auth.getUser();
    if (!u?.user) return json({ error: 'auth' }, 401);

    const body = await req.json().catch(() => null);
    const word = String(body?.word || '').trim().slice(0, 60);
    const audio = String(body?.audio || '');
    const mime = String(body?.mime || 'audio/webm').slice(0, 40);
    if (!word || !audio) return json({ error: 'bad_request' }, 400);
    if (audio.length > 2_400_000) return json({ error: 'too_large' }, 413);   // ~1.8 MB

    const prompt =
      'You are a strict but fair English pronunciation examiner. The learner tried to pronounce the English word "' + word + '". Listen to the audio and judge the pronunciation.\n' +
      'Reply with ONLY strict JSON (no markdown, no extra text):\n' +
      '{"heard": true|false, "score": <0-100>, "segments": [{"t": "...", "ok": true|false}], "advice": "..."}\n' +
      'Rules:\n' +
      '- Split the word\'s SPELLING into 2 to 5 natural chunks; the concatenation of all "t" values must equal the word exactly (same letters, same order, keep original casing).\n' +
      '- ok=false only for chunks whose sounds were actually mispronounced; ok=true for the rest.\n' +
      '- score reflects overall accuracy (90+ = near-native, 60-89 = understandable with flaws, below 60 = hard to recognise).\n' +
      '- If there is no speech, or a completely different word was said: heard=false, score=0, all segments ok=false, advice says what you heard.\n' +
      '- advice: ONE short, concrete tip (max 20 words, simple English) about how to fix the worst sound.';

    const ai = new GoogleGenAI({ apiKey: GKEY });
    let text = '';
    let lastErr = '';
    for (const model of MODELS) {
      try {
        const r = await ai.models.generateContent({
          model,
          contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType: mime, data: audio } }] }],
          config: { responseMimeType: 'application/json', temperature: 0.2 },
        });
        text = (r as any).text ?? (r as any).candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        if (text) break;
      } catch (e) { lastErr = String(e).slice(0, 300); }
    }
    if (!text) return json({ error: 'model_failed', detail: lastErr }, 502);

    let out: any = null;
    try { out = JSON.parse(text.replace(/^```json\s*|```\s*$/g, '')); } catch (_e) { return json({ error: 'parse_failed' }, 502); }
    // validate segments — must reassemble the word; otherwise fall back to a single segment
    const segs = Array.isArray(out.segments) ? out.segments : [];
    const joined = segs.map((s: any) => String(s?.t ?? '')).join('');
    const score = Math.max(0, Math.min(100, Math.round(Number(out.score) || 0)));
    const segments = (joined.toLowerCase() === word.toLowerCase() && segs.length)
      ? segs.map((s: any) => ({ t: String(s.t), ok: !!s.ok }))
      : [{ t: word, ok: score >= 70 }];
    return json({ ok: true, heard: out.heard !== false, score, segments, advice: String(out.advice || '').slice(0, 220) });
  } catch (e) {
    return json({ error: 'server_error', detail: String(e).slice(0, 300) }, 500);
  }
});
