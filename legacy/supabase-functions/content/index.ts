import { createClient } from 'jsr:@supabase/supabase-js@2';

// Serves the Flamona vocabulary to signed-in users.
//
// v10: THE VOCABULARY IS FREE. Every signed-in account gets every unit of
//      every book — Essential 1-6, Destination B1 and SAT Math. The old
//      FREE_UNITS trim (first 2 units per book for non-paying users) is gone,
//      along with trimBook()/trimForFree(). What you pay for now lives
//      elsewhere: Flamona AI, the Speaking coach, Articles/Listening and
//      Classroom — none of which this function serves.
//
//      `limited` stays in the response shape, always false, because
//      data-loader.js caches it per book and compares it on the next boot:
//      a browser holding a trimmed 2-unit copy sees lim:true !== false and
//      re-fetches the full book by itself. Do not drop the field.
//
// v9: PER-BOOK DELIVERY. The whole library no longer travels in one response.
//     content_blob now holds  'manifest'  (~1.6 KB: SERIES + per-book meta + version)
//     and one row per book    'book:<id>' (book1 … book6, satmath, dest-b1).
//     The client fetches the manifest, then only the books it actually needs,
//     and caches each one separately — a single blob would not survive
//     localStorage once books 2–4 land (~1.65 MB of JSON ≈ 3.3 MB as UTF-16).
//
// Request shapes:
//   {}                    → legacy: the full blob from key='all'   (old clients)
//   { manifest: true }    → { manifest: { v, series, books } }
//   { book: 'book2' }     → { book: {...}, v }
//
// The legacy shape is kept unchanged so browsers still running the old
// data-loader.js keep working through the rollout.

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const OWNER_EMAILS = ['tmbdevtojiddinov@gmail.com'];

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};
const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: CORS });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const authHeader = req.headers.get('Authorization') || '';
  if (!authHeader) return json({ error: 'no token' }, 401);

  const admin = createClient(SUPABASE_URL, SERVICE_KEY);
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: authHeader } } });
  const { data: ures } = await userClient.auth.getUser();
  const user = ures?.user;
  if (!user) return json({ error: 'unauthorized' }, 401);

  // plan/pro no longer decide anything here — the only account state that can
  // still close the library is a ban.
  const { data: prof } = await admin.from('profiles').select('email').eq('id', user.id).maybeSingle();
  const { data: st } = await admin.from('user_state').select('banned').eq('user_id', user.id).maybeSingle();
  const email = String((prof?.email ?? user.email) || '').toLowerCase();
  const isOwner = OWNER_EMAILS.includes(email);

  if (st?.banned && !isOwner) return json({ gated: true, reason: 'banned' });

  const body = await req.json().catch(() => ({} as any));

  /* ---------- manifest: SERIES + per-book meta, ~1.6 KB ---------- */
  if (body?.manifest === true) {
    const { data: row } = await admin.from('content_blob').select('data').eq('key', 'manifest').maybeSingle();
    if (!row?.data) return json({ gated: false, manifest: null });
    return json({ gated: false, limited: false, manifest: row.data });
  }

  /* ---------- a single book ---------- */
  if (typeof body?.book === 'string' && body.book) {
    const id = String(body.book).slice(0, 40);
    if (!/^[a-z0-9-]+$/.test(id)) return json({ error: 'bad_book' }, 400);

    const { data: row } = await admin.from('content_blob').select('data').eq('key', 'book:' + id).maybeSingle();
    if (!row?.data) return json({ gated: false, book: null });

    const { data: man } = await admin.from('content_blob').select('data').eq('key', 'manifest').maybeSingle();
    const v = man?.data?.books?.[id]?.v ?? 1;

    return json({ gated: false, limited: false, book: row.data, v });
  }

  /* ---------- legacy: everything at once ---------- */
  const { data: row } = await admin.from('content_blob').select('data').eq('key', 'all').maybeSingle();
  const full = row?.data ?? null;
  if (!full) return json({ gated: false, content: null });
  return json({ gated: false, limited: false, content: full });
});
