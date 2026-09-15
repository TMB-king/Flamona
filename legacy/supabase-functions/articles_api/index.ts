// Articles API — list/like/save + copy-strike (with account ban at 3).
//
// v9: READING IS FREE. Every signed-in account gets every article in full.
//     The old FREE_N=2 body-stripping is gone: `locked` is always false and
//     `limited` always false, so no card is a teaser any more.
//
//     What is still paid is the AI *on top of* an article — quiz generation,
//     summary/retelling grading, dictionary advice, new AI word entries. Those
//     live in article_tasks_api / listening_api / vocab_api and answer
//     { error: 'ai_locked' }. This function reports the same entitlement as
//     `ai` so the page can mark those buttons before the user taps one.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SUPABASE_URL = Deno.env.get('SUPABASE_URL')!;
const SERVICE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const ANON_KEY = Deno.env.get('SUPABASE_ANON_KEY')!;
const OWNER_EMAILS = ['tmbdevtojiddinov@gmail.com'];
const STRIKE_LIMIT = 3;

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
    const userClient = createClient(SUPABASE_URL, ANON_KEY, { global: { headers: { Authorization: auth } } });
    const { data: ures } = await userClient.auth.getUser();
    const user = ures?.user;
    if (!user) return json({ error: 'auth' }, 401);
    const uid = user.id;
    const isOwner = OWNER_EMAILS.includes(String(user.email || '').toLowerCase());

    const admin = createClient(SUPABASE_URL, SERVICE_KEY);
    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'list');

    if (action === 'list') {
      const { data: st } = await admin.from('user_state').select('banned, article_access, flamona_ai, plan, pro').eq('user_id', uid).maybeSingle();
      // Reading no longer depends on this — it only decides whether the AI
      // buttons on the page are live. Mirrors VW.hasAI() on the client.
      const aiAllowed = isOwner || !!st?.pro || !!st?.flamona_ai || !!st?.article_access || (!!st?.plan && st.plan !== 'free');

      const { data: allArts } = await admin.from('articles').select('*').order('sort', { ascending: true }).order('created_at', { ascending: false });

      /* Reading a teacher deployed to a class lives in this table too, so the
         list has to know who each row belongs to. Anything without a teacher is
         the platform's own and open to everyone. */
      const { data: myCls } = await admin.from('class_members').select('class_id').eq('user_id', uid);
      const clsIds = (myCls || []).map((r: any) => r.class_id);
      let allowed = new Set<string>();
      if ((allArts || []).some((a: any) => a.teacher_id)) {
        let q = admin.from('material_shares').select('material_id');
        q = clsIds.length
          ? q.or('user_id.eq.' + uid + ',class_id.in.(' + clsIds.join(',') + ')')
          : q.eq('user_id', uid);
        const { data: shares } = await q;
        allowed = new Set((shares || []).map((r: any) => r.material_id));
      }
      /* A teacher's reading is NOT platform content. It reaches the teacher who
         wrote it and the people it was actually handed to — a class or a named
         student — and nobody else. `visibility: 'public'` on a teacher's
         material means "my students may open it without being named", so it
         must not appear here; that is why it is not part of this test. */
      const arts = (allArts || []).filter((a: any) =>
        !a.teacher_id || a.teacher_id === uid ||
        (a.material_id && allowed.has(a.material_id)));
      const { data: likes } = await admin.from('article_likes').select('article_id');
      const counts: Record<string, number> = {};
      (likes || []).forEach((r: any) => { counts[r.article_id] = (counts[r.article_id] || 0) + 1; });
      const { data: myLikes } = await admin.from('article_likes').select('article_id').eq('user_id', uid);
      const { data: mySaves } = await admin.from('article_saves').select('article_id').eq('user_id', uid);
      const { data: cs } = await admin.from('copy_strikes').select('strikes').eq('user_id', uid).maybeSingle();

      const shaped = (arts || []).map((a: any) => ({ ...a, locked: false }));

      return json({
        ok: true,
        access: true,
        limited: false,
        freeCount: shaped.length,
        ai: aiAllowed,
        articles: shaped,
        counts,
        liked: (myLikes || []).map((r: any) => r.article_id),
        saved: (mySaves || []).map((r: any) => r.article_id),
        strikes: cs?.strikes || 0,
        banned: !isOwner && !!st?.banned,
      });
    }

    if (action === 'like' || action === 'save') {
      const id = String(body?.id || '');
      const on = !!body?.on;
      if (!id) return json({ error: 'bad_request' }, 400);
      const table = action === 'like' ? 'article_likes' : 'article_saves';
      if (on) await admin.from(table).upsert({ article_id: id, user_id: uid }, { onConflict: 'article_id,user_id' });
      else await admin.from(table).delete().eq('article_id', id).eq('user_id', uid);
      let count = 0;
      if (action === 'like') {
        const { count: c } = await admin.from('article_likes').select('*', { count: 'exact', head: true }).eq('article_id', id);
        count = c || 0;
      }
      return json({ ok: true, id, on, count });
    }

    if (action === 'copy_strike') {
      const { data: cur } = await admin.from('copy_strikes').select('strikes').eq('user_id', uid).maybeSingle();
      const strikes = (cur?.strikes || 0) + 1;
      const hit = strikes >= STRIKE_LIMIT;
      if (isOwner) {
        await admin.from('copy_strikes').upsert({ user_id: uid, strikes: hit ? 0 : strikes, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
        return json({ ok: true, strikes, limit: STRIKE_LIMIT, banned: hit, owner: true });
      }
      await admin.from('copy_strikes').upsert({ user_id: uid, strikes, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      if (hit) await admin.from('user_state').update({ banned: true }).eq('user_id', uid);
      return json({ ok: true, strikes, limit: STRIKE_LIMIT, banned: hit });
    }

    return json({ error: 'unknown_action' }, 400);
  } catch (e) {
    return json({ error: 'server_error', detail: String(e).slice(0, 300) }, 500);
  }
});
