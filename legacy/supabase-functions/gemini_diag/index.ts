// Diagnostic — which generateContent models work with this key?
//
// NOTE: this is deployed with verify_jwt=false and performs no auth check of its
// own, so anyone who knows the URL can make it run six Gemini calls. It should be
// retired the way article_diag and mk_agent already were, or gated behind admin_ok.
import { GoogleGenAI } from 'npm:@google/genai';
const GKEY = Deno.env.get('GEMINI_API_KEY') ?? '';
const MODELS = ['gemini-3.5-flash', 'gemini-3.1-flash', 'gemini-3-flash', 'gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-flash-latest'];
Deno.serve(async (_req) => {
  const out: Record<string, string> = {};
  const ai = new GoogleGenAI({ apiKey: GKEY });
  for (const m of MODELS) {
    try {
      const r = await ai.models.generateContent({ model: m, contents: [{ role: 'user', parts: [{ text: 'Say OK' }] }] });
      out[m] = 'ok: ' + String((r as any).text ?? '').slice(0, 20);
    } catch (e) { out[m] = 'ERR: ' + String(e).slice(0, 140); }
  }
  return new Response(JSON.stringify(out, null, 2), { headers: { 'Content-Type': 'application/json' } });
});
