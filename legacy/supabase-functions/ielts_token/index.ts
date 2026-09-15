// Mints a short-lived Gemini Live ephemeral token for the IELTS Speaking app.
// The real GEMINI_API_KEY never leaves the server.
import { GoogleGenAI } from 'npm:@google/genai';
import { createClient } from 'npm:@supabase/supabase-js@2';

const GKEY = Deno.env.get('GEMINI_API_KEY') ?? '';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const ANON = Deno.env.get('SUPABASE_ANON_KEY')!;

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (b: unknown, s = 200) =>
  new Response(JSON.stringify(b), { status: s, headers: { ...cors, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    if (!GKEY) return json({ error: 'no_gemini_key' }, 500);
    const jwt = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
    if (!jwt) return json({ error: 'auth' }, 401);

    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: 'Bearer ' + jwt } } });
    const { data: u, error: ue } = await sb.auth.getUser();
    if (ue || !u?.user) return json({ error: 'auth' }, 401);

    const body = await req.json().catch(() => ({}));
    const mode = body?.mode === 'mock' ? 'mock' : 'coach';
    const windowMin = mode === 'mock' ? 35 : 45;

    const ai = new GoogleGenAI({ apiKey: GKEY, httpOptions: { apiVersion: 'v1alpha' } });
    const now = Date.now();
    const tok = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(now + windowMin * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
      },
    });
    return json({ token: (tok as any).name, mode, expires_in_min: windowMin });
  } catch (e) {
    return json({ error: 'server_error', detail: String(e).slice(0, 300) }, 500);
  }
});
