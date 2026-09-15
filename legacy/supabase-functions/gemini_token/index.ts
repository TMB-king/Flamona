// Mints a short-lived Gemini Live ephemeral token.
// Normal calls: only if the user still has Speaking minutes (speaking_quota).
// Mock exam calls ({mode:'mock'}): only if today's mock hasn't been used (mock_quota) — mocks don't burn weekly minutes.
// Classroom calls ({mode:'classroom'}): owner, or users granted classroom access by the admin.
// The real GEMINI_API_KEY stays server-side (Supabase secret).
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
function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const auth = req.headers.get('Authorization') || '';
    const jwt = auth.replace(/^Bearer\s+/i, '');
    if (!jwt) return json({ error: 'auth' }, 401);

    const body = await req.json().catch(() => ({}));
    const isMock = body && body.mode === 'mock';
    const isClassroom = body && body.mode === 'classroom';

    const sb = createClient(SUPABASE_URL, ANON, { global: { headers: { Authorization: 'Bearer ' + jwt } } });

    let remaining = 0;
    if (isClassroom) {
      // AI Classroom: owner, or admin-granted classroom access — long lessons (screen + whiteboard teaching)
      const { data: q, error: qe } = await sb.rpc('speaking_quota');
      if (qe || !q || !q.ok) return json({ error: 'quota_failed' }, 403);
      if (!q.owner && !q.classroom) return json({ error: 'owner_only' }, 403);
      remaining = 90 * 60;
    } else if (isMock) {
      // mock exams: one per day, independent of weekly minutes
      const { data: mq, error: me } = await sb.rpc('mock_quota');
      if (me || !mq || !mq.ok) return json({ error: 'quota_failed' }, 403);
      if (!mq.can_start) return json({ error: 'daily_mock_used', quota: mq }, 403);
      remaining = 20 * 60;   // mock sessions run up to 20 minutes
    } else {
      const { data: q, error: qe } = await sb.rpc('speaking_quota');
      if (qe || !q || !q.ok) return json({ error: 'quota_failed' }, 403);
      if ((q.remaining || 0) <= 0) return json({ error: 'no_minutes', quota: q }, 403);
      remaining = q.remaining;
    }

    // mint a one-use ephemeral token (v1alpha). 1 min to open a session; mock/classroom sessions get a longer total window.
    const ai = new GoogleGenAI({ apiKey: GKEY, httpOptions: { apiVersion: 'v1alpha' } });
    const now = Date.now();
    const windowMin = isClassroom ? 95 : (isMock ? 35 : 30);
    const tok = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(now + windowMin * 60 * 1000).toISOString(),
        newSessionExpireTime: new Date(now + 60 * 1000).toISOString(),
      },
    });
    return json({ token: (tok as any).name, remaining, mock: isMock, classroom: isClassroom });
  } catch (e) {
    return json({ error: 'server_error', detail: String(e) }, 500);
  }
});
