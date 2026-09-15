// Admin image upload -> Supabase Storage (public bucket).
//
// v2: the admin is an identity, not a shared password. admin_ok() ignores its
// arguments now and asks whether the CALLER is listed in app_owners, so the
// check has to be made on the caller's own JWT — an anon or service-role
// client has no auth.uid() and would never pass.
//
// verify_jwt stays off so the function can answer OPTIONS and return its own
// 401 body; the Authorization header is required and validated below.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const BUCKET = 'article-images';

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
    if (!auth) return json({ error: 'unauthorized' }, 401);

    const body = await req.json().catch(() => ({}));
    const name = String(body?.name || 'image');
    const type = String(body?.type || 'image/png').slice(0, 60);
    const dataB64 = String(body?.data || '');
    if (!dataB64) return json({ error: 'bad_request' }, 400);

    const asCaller = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data: ok, error: okErr } = await asCaller.rpc('admin_ok', { p_email: '', p_pass: '' });
    if (okErr || ok !== true) return json({ error: 'unauthorized' }, 401);

    // decode base64 -> bytes
    const bin = atob(dataB64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    if (bytes.length > 6_000_000) return json({ error: 'too_large' }, 413);

    const ext = (name.split('.').pop() || 'png').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'png';
    const path = Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const { error: upErr } = await admin.storage.from(BUCKET).upload(path, bytes, { contentType: type, upsert: true });
    if (upErr) return json({ error: 'upload_failed', detail: String(upErr.message || upErr).slice(0, 200) }, 500);

    const url = SUPABASE_URL + '/storage/v1/object/public/' + BUCKET + '/' + path;
    return json({ ok: true, url });
  } catch (e) {
    return json({ error: 'server_error', detail: String(e).slice(0, 200) }, 500);
  }
});
