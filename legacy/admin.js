/* Flamona — the admin panel.

   There is no admin password any more. You sign in with your own Flamona
   account and the server decides: admin_ok() ignores what it is passed and
   asks whether the signed-in account is listed in app_owners. Nothing
   privileged is decided here — every action still goes through a SECURITY
   DEFINER RPC that re-checks the caller. */
(function () {
  'use strict';
  if (!window.supabase || !window.VW_CONFIG) { document.body.innerHTML = '<p style="padding:40px">Config missing.</p>'; return; }
  const sb = window.supabase.createClient(window.VW_CONFIG.url, window.VW_CONFIG.key);
  const $ = id => document.getElementById(id);
  const esc = s => (s == null ? '' : String(s)).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  const lvl = xp => Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
  const fdate = d => { try { return new Date(d).toLocaleDateString(); } catch (e) { return '—'; } };
  const fmtNum = n => (n || 0).toLocaleString('en-US').replace(/,/g, ' ');
  /* The two arguments stay in every admin_* signature so the 27 server
     functions did not have to change; they are ignored on the server. What
     actually opens the panel is the session this client carries. */
  async function rpc(fn, extra) {
    return sb.rpc(fn, Object.assign({ p_email: '', p_pass: '' }, extra || {}));
  }
  async function signedIn() {
    try { const { data } = await sb.auth.getSession(); return !!(data && data.session); } catch (e) { return false; }
  }

  /* ---------- auth ----------
     Your own Flamona email and password. Signing in here signs you in to
     Flamona; whether the panel then opens is a separate question the server
     answers. */
  async function doLogin() {
    const email = $('aEmail').value.trim();
    const pass = $('aPass').value;
    const btn = $('aLogin');
    $('aErr').textContent = '';
    if (!email || !pass) { $('aErr').textContent = 'Enter your email and password.'; return; }
    btn.disabled = true; btn.textContent = 'Signing in…';
    try {
      /* A session already open on this browser is usually the same person —
         but not always. If it belongs to a different account than the one
         being typed, honour what was typed: without this, an owner who is
         signed in as a student here is told they are not an owner, and no
         amount of retyping the right password changes anything. */
      const { data: s } = await sb.auth.getSession();
      const open = s && s.session && s.session.user && String(s.session.user.email || '').toLowerCase();
      if (open && open !== email.toLowerCase()) { try { await sb.auth.signOut(); } catch (e) {} }

      if (!(await signedIn())) {
        const { error } = await sb.auth.signInWithPassword({ email: email, password: pass });
        if (error) {
          const m = String(error.message || '').toLowerCase();
          $('aErr').textContent = m.indexOf('confirm') >= 0
            ? 'That account has never confirmed its email address, so it cannot sign in. Use an owner account that has.'
            : 'That email and password did not match an account. This is your own Flamona login now — not the old admin password.';
          return;
        }
      }
      const { data, error: e2 } = await sb.rpc('admin_ok', { p_email: '', p_pass: '' });
      if (e2) throw e2;
      if (data === true) showPanel();
      else $('aErr').textContent = 'This account is signed in, but it is not an owner. Ask an owner to add it.';
    } catch (e) {
      $('aErr').textContent = 'Sign-in failed. Try again.';
    } finally {
      btn.disabled = false; btn.textContent = 'Enter';
    }
  }
  function showLogin() { $('panel').classList.add('hide'); $('login').classList.remove('hide'); }
  function showPanel() { $('login').classList.add('hide'); $('panel').classList.remove('hide'); loadUsers(); loadDevices(); loadTeacherReqs(); }
  async function logout() { try { await sb.auth.signOut(); } catch (e) {} showLogin(); }

  /* ---------- users ---------- */
  let USERS = [];
  async function loadUsers() {
    $('uBody').innerHTML = '<tr><td colspan="7" class="empty">Loading…</td></tr>';
    try {
      const { data, error } = await rpc('admin_users');
      if (error) throw error;
      USERS = data || [];
      $('stUsers').textContent = USERS.length;
      $('stPro').textContent = USERS.filter(u => (u.plan && u.plan !== 'free') || u.pro).length;
      $('stBanned').textContent = USERS.filter(u => u.banned).length;
      renderUsers();
    } catch (e) { $('uBody').innerHTML = '<tr><td colspan="7" class="empty">Could not load users.</td></tr>'; }
  }
  function renderUsers() {
    const q = ($('uSearch').value || '').toLowerCase().trim();
    const rows = USERS.filter(u => !q || (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q));
    const sort = ($('uSort') && $('uSort').value) || 'new';
    rows.sort(function (a, b) {
      if (sort === 'level') return (b.xp || 0) - (a.xp || 0);
      if (sort === 'name') return (a.name || '').localeCompare(b.name || '');
      if (sort === 'plan') { const rk = p => p === 'vip' ? 4 : p === 'ultra' ? 3 : p === 'pro' ? 2 : p === 'standard' ? 1 : 0; return rk(b.plan) - rk(a.plan); }
      if (sort === 'old') return new Date(a.created_at) - new Date(b.created_at);
      return new Date(b.created_at) - new Date(a.created_at);
    });
    if (!rows.length) { $('uBody').innerHTML = '<tr><td colspan="7" class="empty">No users.</td></tr>'; return; }
    const label = p => p === 'vip' ? 'VIP' : p === 'ultra' ? 'Ultra' : p === 'pro' ? 'Pro' : p === 'standard' ? 'Standard' : 'Free';
    /* the plan drives access automatically now (set server-side by admin_set_plan) */
    const planMins = p => p === 'vip' ? 75 : p === 'ultra' ? 50 : p === 'pro' ? 35 : 0;
    $('uBody').innerHTML = rows.map(function (u) {
      const plan = u.plan || (u.pro ? 'standard' : 'free');
      const pb = (val, txt) => '<button class="mini' + (plan === val ? ' cur' : '') + '" data-plan-set="' + u.user_id + '" data-plan="' + val + '"' + (plan === val ? ' disabled' : '') + '>' + txt + '</button>';
      const mins = u.speaking ? (u.speaking_minutes || planMins(plan)) : 0;
      const access = [];
      if (u.speaking) access.push('Speaking' + (mins ? ' ' + mins + 'm/wk' : ''));
      if (u.article) access.push('Articles');
      if (u.flamona) access.push('AI');
      var expTxt = '';
      if (plan !== 'free' && u.plan_expires_at) {
        var dLeft = Math.ceil((new Date(u.plan_expires_at) - Date.now()) / 86400000);
        expTxt = '<div class="em" style="margin-top:3px">' +
          (dLeft > 0 ? dLeft + ' days left · ' + fdate(u.plan_expires_at) : 'Expired') + '</div>';
      }
      return '<tr>' +
        '<td><div class="nm">' + esc(u.name || 'Learner') + '</div><div class="em">' + esc(u.email) + '</div></td>' +
        '<td>Lv ' + lvl(u.xp) + '</td>' +
        '<td>' + (plan !== 'free' ? '<span class="pill-state on">' + label(plan) + '</span>' + expTxt : '<span class="pill-state">Free</span>') + '</td>' +
        '<td>' + (u.banned ? '<span class="pill-state ban">Suspended</span>' : '<span class="pill-state">Active</span>') + '</td>' +
        '<td>' + (access.length ? '<span class="pill-state on">' + access.join(' · ') + '</span>' : '<span class="pill-state">—</span>') + '</td>' +
        '<td>' + fdate(u.created_at) + '</td>' +
        '<td><div class="row-act">' +
          pb('free', 'Free') + pb('standard', 'Standard') + pb('pro', 'Pro') + pb('ultra', 'Ultra') +
          (u.speaking ? '<button class="mini" data-spk-min="' + u.user_id + '" data-mins="' + (u.speaking_minutes || planMins(plan) || '') + '">Minutes</button>' : '') +
          '<button class="mini danger" data-ban="' + u.user_id + '" data-val="' + (u.banned ? '0' : '1') + '">' + (u.banned ? 'Unsuspend' : 'Suspend') + '</button>' +
        '</div></td>' +
      '</tr>';
    }).join('');
  }

  /* ---------- devices ---------- */
  async function loadDevices() {
    $('dBody').innerHTML = '<tr><td colspan="5" class="empty">Loading…</td></tr>';
    try {
      const { data, error } = await rpc('admin_devices');
      if (error) throw error;
      const devs = data || [];
      $('stDevices').textContent = devs.length;
      if (!devs.length) { $('dBody').innerHTML = '<tr><td colspan="5" class="empty">No devices yet.</td></tr>'; return; }
      $('dBody').innerHTML = devs.map(d =>
        '<tr>' +
          '<td><span class="em">' + esc((d.id || '').slice(0, 18)) + '…</span></td>' +
          '<td>' + (d.user_count || 0) + ' account' + (d.user_count === 1 ? '' : 's') + '</td>' +
          '<td>' + (d.banned ? '<span class="pill-state ban">Blocked</span>' : '<span class="pill-state">OK</span>') + '</td>' +
          '<td>' + fdate(d.created_at) + '</td>' +
          '<td><button class="mini ' + (d.banned ? '' : 'danger') + '" data-dev="' + esc(d.id) + '" data-val="' + (d.banned ? '0' : '1') + '">' + (d.banned ? 'Unblock' : 'Block') + '</button></td>' +
        '</tr>'
      ).join('');
    } catch (e) { $('dBody').innerHTML = '<tr><td colspan="5" class="empty">Could not load devices.</td></tr>'; }
  }

  /* ---------- announcements ---------- */
  async function loadAnnouncements() {
    $('anList').innerHTML = '<tr><td colspan="4" class="empty">Loading…</td></tr>';
    try {
      const { data, error } = await rpc('admin_announcements'); if (error) throw error;
      const rows = data || [];
      if (!rows.length) { $('anList').innerHTML = '<tr><td colspan="4" class="empty">No announcements yet.</td></tr>'; return; }
      $('anList').innerHTML = rows.map(a =>
        '<tr><td><b>' + esc(a.title) + '</b></td>' +
        '<td><span class="em" style="white-space:normal">' + esc((a.body || '').slice(0, 120)) + '</span></td>' +
        '<td>' + fdate(a.created_at) + '</td>' +
        '<td><div class="row-act"><button class="mini danger" data-ann-del="' + a.id + '">Delete</button></div></td></tr>'
      ).join('');
    } catch (e) { $('anList').innerHTML = '<tr><td colspan="4" class="empty">Could not load.</td></tr>'; }
  }
  async function postAnnouncement() {
    const title = $('anTitle').value.trim(), body = $('anText').value.trim(), msg = $('anMsg');
    msg.textContent = '';
    if (!title) { msg.textContent = 'Enter a title.'; return; }
    const b = $('anPost'); b.disabled = true; b.textContent = 'Posting…';
    try { await rpc('admin_post_announcement', { p_title: title, p_body: body }); $('anTitle').value = ''; $('anText').value = ''; await loadAnnouncements(); }
    catch (e) { msg.textContent = 'Failed to post.'; }
    b.disabled = false; b.textContent = 'Post to all users';
  }

  /* ---------- articles ---------- */
  let ARTS = [];
  function bodyToText(body) {
    if (!Array.isArray(body)) return '';
    return body.map(function (b) {
      var t = b[0], x = b[1] || '';
      if (t === 'h2') return '## ' + x;
      if (t === 'tip') return '> ' + x;
      if (t === 'img') return 'img: ' + x;
      return x;
    }).join('\n\n');
  }
  function textToBody(text) {
    var blocks = String(text || '').split(/\n\s*\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    return blocks.map(function (s) {
      if (s.indexOf('## ') === 0) return ['h2', s.slice(3).trim()];
      if (s.indexOf('> ') === 0) return ['tip', s.slice(2).trim()];
      if (/^img:\s*/i.test(s)) return ['img', s.replace(/^img:\s*/i, '').trim()];
      return ['p', s.replace(/\s*\n\s*/g, ' ').trim()];
    });
  }
  async function loadArticles() {
    $('arList').innerHTML = '<tr><td colspan="5" class="empty">Loading…</td></tr>';
    try {
      const { data, error } = await rpc('admin_articles_list'); if (error) throw error;
      ARTS = data || [];
      renderArticles();
    } catch (e) { $('arList').innerHTML = '<tr><td colspan="5" class="empty">Could not load articles.</td></tr>'; }
  }
  function renderArticles() {
    if (!ARTS.length) { $('arList').innerHTML = '<tr><td colspan="5" class="empty">No articles yet.</td></tr>'; return; }
    $('arList').innerHTML = ARTS.map(function (a) {
      return '<tr>' +
        '<td><b>' + esc(a.title) + '</b><div class="em">' + esc(a.id) + '</div></td>' +
        '<td>' + esc(a.cat) + '</td>' +
        '<td>' + esc(a.level) + '</td>' +
        '<td>' + (a.mins || 0) + '</td>' +
        '<td><div class="row-act"><button class="mini" data-ar-edit="' + esc(a.id) + '">Edit</button><button class="mini danger" data-ar-del="' + esc(a.id) + '">Delete</button></div></td>' +
      '</tr>';
    }).join('');
  }
  function fillArticleForm(a) {
    $('arId').value = a.id || ''; $('arTitle').value = a.title || ''; $('arCat').value = a.cat || '';
    $('arLevel').value = a.level || 'Intermediate'; $('arMins').value = a.mins || 3;
    $('arExcerpt').value = a.excerpt || ''; $('arBody').value = bodyToText(a.body);
    $('arMsg').textContent = ''; window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function clearArticleForm() { fillArticleForm({ level: 'Intermediate', mins: 3, body: [] }); $('arId').value = ''; $('arTitle').focus(); }
  async function saveArticle() {
    const msg = $('arMsg'); msg.style.color = ''; msg.textContent = '';
    const title = $('arTitle').value.trim();
    if (!title) { msg.style.color = 'var(--danger)'; msg.textContent = 'Enter a title.'; return; }
    const payload = {
      p_id: $('arId').value.trim(),
      p_cat: $('arCat').value.trim() || 'General',
      p_level: $('arLevel').value,
      p_mins: Math.max(1, parseInt($('arMins').value, 10) || 3),
      p_title: title,
      p_excerpt: $('arExcerpt').value.trim(),
      p_body: textToBody($('arBody').value),
      p_sort: 0
    };
    const b = $('arSave'); b.disabled = true; b.textContent = 'Saving…';
    try {
      const { data, error } = await rpc('admin_article_save', payload); if (error) throw error;
      if (data && data.ok) { $('arId').value = data.id; await loadArticles(); msg.style.color = 'green'; msg.textContent = 'Saved.'; }
      else { msg.style.color = 'var(--danger)'; msg.textContent = 'Failed to save.'; }
    } catch (e) { msg.style.color = 'var(--danger)'; msg.textContent = 'Failed. ' + (e.message || ''); }
    b.disabled = false; b.textContent = 'Save article';
  }

  async function uploadArticleImage() {
    const f = $('arImg').files && $('arImg').files[0];
    const msg = $('arImgMsg'); msg.style.color = ''; msg.textContent = '';
    if (!f) { msg.style.color = 'var(--danger)'; msg.textContent = 'Choose an image first.'; return; }
    if (f.size > 6000000) { msg.style.color = 'var(--danger)'; msg.textContent = 'Image is too large (max 6 MB).'; return; }
    if (!(await signedIn())) { msg.style.color = 'var(--danger)'; msg.textContent = 'Not signed in.'; return; }
    const b = $('arImgUp'); b.disabled = true; b.textContent = 'Uploading…';
    try {
      const dataB64 = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1] || ''); r.onerror = rej; r.readAsDataURL(f); });
      const { data, error } = await sb.functions.invoke('admin_upload', { body: { name: f.name, type: f.type || 'image/png', data: dataB64 } });
      if (error) throw error;
      if (data && data.ok && data.url) {
        const ta = $('arBody');
        ta.value = 'img: ' + data.url + (ta.value.trim() ? '\n\n' + ta.value : '\n');
        msg.style.color = 'green'; msg.textContent = 'Uploaded & inserted at the top of the body.';
        $('arImg').value = '';
      } else { msg.style.color = 'var(--danger)'; msg.textContent = (data && data.error) || 'Upload failed.'; }
    } catch (e) { msg.style.color = 'var(--danger)'; msg.textContent = 'Upload failed. ' + (e.message || ''); }
    b.disabled = false; b.textContent = 'Upload & insert';
  }

  async function saveAiKey() {
    const v = $('aiKey').value.trim(); const msg = $('aiKeyMsg'); msg.style.color = ''; msg.textContent = '';
    if (!v) { msg.style.color = 'var(--danger)'; msg.textContent = 'Paste your Claude API key.'; return; }
    const b = $('aiKeySave'); b.disabled = true; b.textContent = 'Saving…';
    try { await rpc('admin_set_config', { p_key: 'claude_api_key', p_val: v }); $('aiKey').value = ''; msg.style.color = 'green'; msg.textContent = 'Saved securely.'; }
    catch (e) { msg.style.color = 'var(--danger)'; msg.textContent = 'Failed to save.'; }
    b.disabled = false; b.textContent = 'Save key';
  }

  /* ---------- actions (event delegation) ---------- */
  document.addEventListener('click', async function (e) {
    const planBtn = e.target.closest('[data-plan-set]');
    const ban = e.target.closest('[data-ban]');
    const spkMin = e.target.closest('[data-spk-min]');
    const dev = e.target.closest('[data-dev]');
    const annDel = e.target.closest('[data-ann-del]');
    const arEdit = e.target.closest('[data-ar-edit]');
    const arDel = e.target.closest('[data-ar-del]');
    try {
      if (arEdit) { const a = ARTS.find(x => x.id === arEdit.dataset.arEdit); if (a) fillArticleForm(a); return; }
      if (arDel) { if (!confirm('Delete this article?')) return; arDel.disabled = true; await rpc('admin_article_delete', { p_id: arDel.dataset.arDel }); await loadArticles(); return; }
      if (planBtn) {
        planBtn.disabled = true;
        await rpc('admin_set_plan', { p_user: planBtn.dataset.planSet, p_plan: planBtn.dataset.plan });
        await loadUsers();
      }
      else if (spkMin) {
        const m = prompt('Weekly speaking minutes for this user:', spkMin.dataset.mins || '35');
        if (m === null) return;
        spkMin.disabled = true;
        await rpc('admin_set_speaking_access', { p_user: spkMin.dataset.spkMin, p_val: true, p_minutes: Math.max(0, parseInt(m, 10) || 0) });
        await loadUsers();
      }
      else if (ban) { ban.disabled = true; await rpc('admin_set_banned', { p_user: ban.dataset.ban, p_val: ban.dataset.val === '1' }); await loadUsers(); }
      else if (dev) { dev.disabled = true; await rpc('admin_set_device_ban', { p_device: dev.dataset.dev, p_val: dev.dataset.val === '1' }); await loadDevices(); }
      else if (annDel) { if (!confirm('Delete this announcement?')) return; annDel.disabled = true; await rpc('admin_delete_announcement', { p_id: annDel.dataset.annDel }); await loadAnnouncements(); }
    } catch (x) { alert('Action failed. Please try again.'); }
  });

  /* ---------- teacher requests ----------
     Ticking "teacher" in onboarding files a request; it is this table that
     turns it into a role. Until someone here says yes, the account is an
     ordinary student and is_teacher() answers false. */
  let TREQS = [];
  async function loadTeacherReqs() {
    const body = $('trBody');
    if (!body) return;
    body.innerHTML = '<tr><td colspan="5" class="empty">Loading…</td></tr>';
    try {
      const { data, error } = await rpc('admin_teacher_requests');
      if (error) throw error;
      TREQS = Array.isArray(data) ? data : [];
    } catch (e) {
      body.innerHTML = '<tr><td colspan="5" class="empty">Could not load the requests.</td></tr>';
      return;
    }
    renderTeacherReqs();
  }

  function teachLine(r) {
    const bits = [];
    if (r.teach_focus) bits.push(r.teach_focus);
    if (r.teach_levels) bits.push(r.teach_levels);
    if (r.teach_where) bits.push(r.teach_where);
    if (r.classes) bits.push(r.classes + (r.classes === 1 ? ' class' : ' classes'));
    return bits.length ? esc(bits.join(' · ')) : '<span class="empty">said nothing</span>';
  }

  function trPillFor(status) {
    if (status === 'approved') return '<span class="pill-state on">Teaching</span>';
    if (status === 'rejected') return '<span class="pill-state ban">Turned down</span>';
    return '<span class="pill-state">Waiting</span>';
  }

  function renderTeacherReqs() {
    const body = $('trBody');
    const pending = TREQS.filter(r => r.status === 'pending').length;
    const badge = $('trCount');
    if (badge) { badge.textContent = String(pending); badge.hidden = pending === 0; }

    if (!TREQS.length) {
      body.innerHTML = '<tr><td colspan="5" class="empty">Nobody has asked to teach yet.</td></tr>';
      return;
    }
    body.innerHTML = TREQS.map(function (r) {
      const name = [r.name, r.surname].filter(Boolean).join(' ');
      const act = r.status === 'approved'
        ? '<button class="mini danger" data-tr-no="' + esc(r.user_id) + '">Withdraw</button>'
        : '<button class="mini" data-tr-yes="' + esc(r.user_id) + '">Approve</button>' +
          (r.status === 'rejected' ? '' : ' <button class="mini danger" data-tr-no="' + esc(r.user_id) + '">Turn down</button>');
      return '<tr>' +
        '<td><span class="tr-who"><b>' + esc(name || 'Unnamed') + '</b><span>' + esc(r.email || '') + '</span></span>' +
          (r.about ? '<div class="tr-about">' + esc(String(r.about).slice(0, 160)) + '</div>' : '') + '</td>' +
        '<td>' + teachLine(r) + '</td>' +
        '<td>' + fdate(r.requested_at) + '</td>' +
        '<td>' + trPillFor(r.status) + '</td>' +
        '<td>' + act + '</td>' +
      '</tr>';
    }).join('');

    body.querySelectorAll('[data-tr-yes]').forEach(b =>
      b.addEventListener('click', () => decideTeacher(b.dataset.trYes, true, b)));
    body.querySelectorAll('[data-tr-no]').forEach(b =>
      b.addEventListener('click', () => decideTeacher(b.dataset.trNo, false, b)));
  }

  async function decideTeacher(userId, approve, btn) {
    if (!approve && !confirm('Take teaching away from this account? Their classes stay, but they cannot open new ones or spend AI books.')) return;
    btn.disabled = true;
    const was = btn.textContent;
    btn.textContent = '…';
    try {
      const { data, error } = await rpc('admin_decide_teacher', { p_user: userId, p_approve: approve });
      if (error || !data || data.ok !== true) throw new Error('failed');
      const row = TREQS.find(r => r.user_id === userId);
      if (row) row.status = data.status;
      else await loadTeacherReqs();
      renderTeacherReqs();
    } catch (e) {
      btn.disabled = false; btn.textContent = was;
      alert('That did not go through. Try again.');
    }
  }

  /* ---------- product video ----------
     One row, one YouTube link, shown on the public /product-video page. The
     link is written by admin_product_video_save, which asks admin_ok() again
     on the server — nothing here decides who may publish. Reading the row back
     is an ordinary select: the row is public by row-level security, which is
     the whole point of the page. */
  let PVID = null;
  async function loadProductVideo() {
    const body = $('pvCurrentBody');
    if (!body) return;
    body.className = 'empty'; body.textContent = 'Loading…';
    try {
      const { data, error } = await sb.from('product_video')
        .select('youtube_id,url,title,description,updated_at').eq('id', 1).maybeSingle();
      if (error) throw error;
      PVID = data || null;
      renderProductVideo();
    } catch (e) {
      body.className = 'empty'; body.textContent = 'Could not load the video.';
    }
  }
  function renderProductVideo() {
    const body = $('pvCurrentBody');
    if (!PVID) {
      body.className = 'empty';
      body.textContent = 'No video yet. The page tells visitors it is not up yet.';
      return;
    }
    body.className = '';
    const id = String(PVID.youtube_id || '');
    body.innerHTML =
      '<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">' +
        '<a href="https://www.youtube.com/watch?v=' + esc(id) + '" target="_blank" rel="noopener" style="flex:none">' +
          '<img src="https://i.ytimg.com/vi/' + esc(id) + '/mqdefault.jpg" alt="" width="240" height="135" ' +
               'style="width:240px;max-width:100%;height:auto;border-radius:12px;border:1px solid var(--border);display:block">' +
        '</a>' +
        '<div style="flex:1;min-width:220px">' +
          '<div class="nm" style="font-size:15px">' + esc(PVID.title || 'See Flamona in motion') + '</div>' +
          (PVID.description ? '<div style="color:var(--ink-mid);font-size:13.5px;margin-top:6px;white-space:pre-line">' + esc(PVID.description) + '</div>' : '') +
          '<div class="em" style="margin-top:8px">' + esc(id) + ' · updated ' + fdate(PVID.updated_at) + '</div>' +
        '</div>' +
      '</div>';
    /* Fill the form so "edit" is the same act as "save" — change what you want
       and press the button again. */
    if ($('pvUrl') && !$('pvUrl').value) $('pvUrl').value = PVID.url || ('https://www.youtube.com/watch?v=' + id);
    if ($('pvTitleIn') && !$('pvTitleIn').value) $('pvTitleIn').value = PVID.title || '';
    if ($('pvDescIn') && !$('pvDescIn').value) $('pvDescIn').value = PVID.description || '';
  }
  async function saveProductVideo() {
    const msg = $('pvMsg'); msg.style.color = ''; msg.textContent = '';
    const url = $('pvUrl').value.trim();
    if (!url) { msg.style.color = 'var(--danger)'; msg.textContent = 'Paste a YouTube link first.'; return; }
    const b = $('pvSave'); b.disabled = true; b.textContent = 'Saving…';
    try {
      const { data, error } = await rpc('admin_product_video_save', {
        p_url: url, p_title: $('pvTitleIn').value.trim(), p_desc: $('pvDescIn').value.trim()
      });
      if (error) throw error;
      if (data && data.ok) {
        await loadProductVideo();
        msg.style.color = 'green'; msg.textContent = 'Saved. It is live on /product-video.';
      } else {
        msg.style.color = 'var(--danger)';
        msg.textContent = (data && data.error) || 'Could not save that link.';
      }
    } catch (e) { msg.style.color = 'var(--danger)'; msg.textContent = 'Failed. ' + (e.message || ''); }
    b.disabled = false; b.textContent = 'Save video';
  }
  async function deleteProductVideo() {
    const msg = $('pvMsg'); msg.style.color = ''; msg.textContent = '';
    if (!confirm('Remove the product video? The page will say the video is not up yet.')) return;
    const b = $('pvDelete'); b.disabled = true;
    try {
      const { error } = await rpc('admin_product_video_delete');
      if (error) throw error;
      $('pvUrl').value = ''; $('pvTitleIn').value = ''; $('pvDescIn').value = '';
      await loadProductVideo();
      msg.style.color = 'green'; msg.textContent = 'Removed.';
    } catch (e) { msg.style.color = 'var(--danger)'; msg.textContent = 'Could not remove it.'; }
    b.disabled = false;
  }

  /* ---------- wiring ---------- */
  $('aLogin').addEventListener('click', doLogin);
  $('aPass').addEventListener('keydown', e => { if (e.key === 'Enter') doLogin(); });
  $('aLogout').addEventListener('click', logout);
  $('uSearch').addEventListener('input', renderUsers);
  $('uSort').addEventListener('change', renderUsers);
  const TABS = ['users', 'notify', 'gifts', 'devices', 'articles', 'listening', 'teachers', 'pvideo'];
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', function () {
    document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x === t));
    TABS.forEach(n => { const el = $('tab' + cap(n)); if (el) el.classList.toggle('hide', t.dataset.tab !== n); });
    if (t.dataset.tab === 'notify') loadAnnouncements();
    else if (t.dataset.tab === 'gifts') initGifts();
    else if (t.dataset.tab === 'articles') loadArticles();
    else if (t.dataset.tab === 'listening') loadListening();
    else if (t.dataset.tab === 'teachers') loadTeacherReqs();
    else if (t.dataset.tab === 'pvideo') loadProductVideo();
  }));
  if ($('arSave')) $('arSave').addEventListener('click', saveArticle);
  if ($('arNew')) $('arNew').addEventListener('click', clearArticleForm);
  if ($('arImgUp')) $('arImgUp').addEventListener('click', uploadArticleImage);
  if ($('aiKeySave')) $('aiKeySave').addEventListener('click', saveAiKey);
  if ($('pvSave')) $('pvSave').addEventListener('click', saveProductVideo);
  if ($('pvDelete')) $('pvDelete').addEventListener('click', deleteProductVideo);
  $('anPost').addEventListener('click', postAnnouncement);

  /* ---------- listening videos ----------
     All actions go through the listening_api edge function, which re-checks the
     caller's session against app_owners on every call. */
  let LSVIDS = [];
  async function lsApi(action, extra) {
    if (!(await signedIn())) return { ok: false, error: 'no_session' };
    try {
      /* No credentials travel in the body any more — invoke() sends the
         session JWT and the function checks that. */
      const r = await sb.functions.invoke('listening_api', { body: Object.assign({ action: action }, extra || {}) });
      if (r.error) { try { return await r.error.context.json(); } catch (e) { return { ok: false, error: 'network' }; } }
      return r.data || { ok: false };
    } catch (e) { return { ok: false, error: String(e) }; }
  }
  const fmtLen = s => { s = Math.max(0, Math.round(s || 0)); const m = Math.floor(s / 60); return s ? (m + ':' + String(s % 60).padStart(2, '0')) : '?'; };
  function trPill(v) {
    if (v.transcript_status === 'ready') return '<span class="pill-state on">Ready</span>';
    if (v.transcript_status === 'pending') return '<span class="pill-state">Building…</span>';
    if (v.transcript_status === 'failed') return '<span class="pill-state ban" title="' + esc(v.transcript_error || '') + '">Failed</span>';
    return '<span class="pill-state">None</span>';
  }
  async function loadListening() {
    $('lvList').innerHTML = '<tr><td colspan="6" class="empty">Loading…</td></tr>';
    const d = await lsApi('admin_list');
    if (!d.ok) { $('lvList').innerHTML = '<tr><td colspan="6" class="empty">Could not load videos.</td></tr>'; return; }
    LSVIDS = d.items || [];
    renderListening();
  }
  function renderListening() {
    if (!LSVIDS.length) { $('lvList').innerHTML = '<tr><td colspan="6" class="empty">No videos yet. Add one above.</td></tr>'; return; }
    $('lvList').innerHTML = LSVIDS.map(v =>
      '<tr><td style="max-width:280px"><b>' + esc(v.title) + '</b></td>' +
      '<td>' + (v.kind === 'audio' ? 'Audio' : v.source === 'youtube' ? 'YouTube' : 'Upload') + '</td>' +
      '<td>' + esc(v.level || '') + '</td>' +
      '<td>' + fmtLen(v.duration_secs) + '</td>' +
      '<td>' + trPill(v) + '</td>' +
      '<td style="white-space:nowrap">' +
        (v.transcript_status !== 'ready' && v.transcript_status !== 'pending' ? '<button class="mini" data-lv-tr="' + v.id + '">Generate transcript</button> ' : '') +
        '<button class="mini danger" data-lv-del="' + v.id + '">Delete</button>' +
      '</td></tr>').join('');
    $('lvList').querySelectorAll('[data-lv-del]').forEach(b => b.addEventListener('click', async function () {
      if (!confirm('Delete this video (and its transcript, notes and progress)?')) return;
      this.disabled = true;
      await lsApi('admin_delete', { id: this.dataset.lvDel });
      loadListening();
    }));
    $('lvList').querySelectorAll('[data-lv-tr]').forEach(b => b.addEventListener('click', async function () {
      this.disabled = true; this.textContent = 'Working…';
      const r = await lsApi('admin_transcribe', { id: this.dataset.lvTr });
      if (!r.ok) alert('Transcript failed: ' + (r.detail || r.error || 'unknown error'));
      loadListening();
    }));
  }
  async function lvAddYoutube() {
    const url = $('lvYtUrl').value.trim();
    const msg = $('lvYtMsg'); msg.style.color = ''; msg.textContent = '';
    if (!url) { msg.textContent = 'Paste a YouTube link first.'; return; }
    const b = $('lvYtAdd'); b.disabled = true; b.textContent = 'Adding…';
    const d = await lsApi('admin_add_youtube', { url: url, level: $('lvYtLevel').value });
    if (d.ok) { $('lvYtUrl').value = ''; msg.style.color = 'green'; msg.textContent = 'Added. The transcript is building in the background.'; loadListening(); }
    else { msg.textContent = d.message || 'Could not add that video.'; }
    b.disabled = false; b.textContent = 'Add video';
  }
  function mediaDuration(file) {
    return new Promise(res => {
      try {
        const v = document.createElement('video');
        v.preload = 'metadata';
        v.onloadedmetadata = () => { const d = v.duration; URL.revokeObjectURL(v.src); res(isFinite(d) ? Math.round(d) : 0); };
        v.onerror = () => { URL.revokeObjectURL(v.src); res(0); };
        v.src = URL.createObjectURL(file);
      } catch (e) { res(0); }
    });
  }
  async function lvUpload() {
    const f = $('lvUpFile').files && $('lvUpFile').files[0];
    const msg = $('lvUpMsg'); msg.style.color = ''; msg.textContent = '';
    if (!f) { msg.style.color = 'var(--danger)'; msg.textContent = 'Choose a file first.'; return; }
    const title = $('lvUpTitle').value.trim();
    if (!title) { msg.style.color = 'var(--danger)'; msg.textContent = 'Enter a title.'; return; }
    const b = $('lvUpBtn'); b.disabled = true; b.textContent = 'Uploading…';
    try {
      const sig = await lsApi('admin_upload_url', { filename: f.name });
      if (!sig.ok) throw new Error(sig.detail || sig.error || 'sign failed');
      const up = await sb.storage.from('listening-videos').uploadToSignedUrl(sig.path, sig.token, f, { contentType: f.type || 'video/mp4' });
      if (up.error) throw new Error(up.error.message || 'upload failed');
      const dur = await mediaDuration(f);
      const reg = await lsApi('admin_register_upload', { path: sig.path, title: title, level: $('lvUpLevel').value, duration_secs: dur });
      if (!reg.ok) throw new Error(reg.error || 'register failed');
      msg.style.color = 'green'; msg.textContent = 'Uploaded. Generating the transcript now…';
      $('lvUpFile').value = ''; $('lvUpTitle').value = '';
      loadListening();
      lsApi('admin_transcribe', { id: reg.item.id }).then(() => loadListening());
    } catch (e) { msg.style.color = 'var(--danger)'; msg.textContent = 'Failed. ' + (e.message || e); }
    b.disabled = false; b.textContent = 'Upload';
  }
  /* ---------- audio upload (Transcript / dictation section, Easy/Middle/Hard) ---------- */
  async function lvAudioUpload() {
    const f = $('lvAuFile').files && $('lvAuFile').files[0];
    const msg = $('lvAuMsg'); msg.style.color = ''; msg.textContent = '';
    if (!f) { msg.style.color = 'var(--danger)'; msg.textContent = 'Choose an audio file first.'; return; }
    const title = $('lvAuTitle').value.trim();
    if (!title) { msg.style.color = 'var(--danger)'; msg.textContent = 'Enter a title.'; return; }
    const b = $('lvAuBtn'); b.disabled = true; b.textContent = 'Uploading…';
    try {
      const sig = await lsApi('admin_upload_url', { filename: f.name });
      if (!sig.ok) throw new Error(sig.detail || sig.error || 'sign failed');
      const up = await sb.storage.from('listening-videos').uploadToSignedUrl(sig.path, sig.token, f, { contentType: f.type || 'audio/mpeg' });
      if (up.error) throw new Error(up.error.message || 'upload failed');
      const dur = await mediaDuration(f);   // <video> element reads audio metadata too
      const reg = await lsApi('admin_register_upload', { path: sig.path, title: title, level: $('lvAuLevel').value, duration_secs: dur, kind: 'audio' });
      if (!reg.ok) throw new Error(reg.error || 'register failed');
      msg.style.color = 'green'; msg.textContent = 'Uploaded. Generating the transcript now…';
      $('lvAuFile').value = ''; $('lvAuTitle').value = '';
      loadListening();
      lsApi('admin_transcribe', { id: reg.item.id }).then(() => loadListening());
    } catch (e) { msg.style.color = 'var(--danger)'; msg.textContent = 'Failed. ' + (e.message || e); }
    b.disabled = false; b.textContent = 'Upload audio';
  }
  if ($('lvYtAdd')) $('lvYtAdd').addEventListener('click', lvAddYoutube);
  if ($('lvUpBtn')) $('lvUpBtn').addEventListener('click', lvUpload);
  if ($('lvAuBtn')) $('lvAuBtn').addEventListener('click', lvAudioUpload);

  /* ---------- gifts ---------- */
  let giftMode = 'random'; const giftSel = {};
  function renderGiftUsers() {
    const host = $('giftUserList'); if (!host) return;
    const q = ($('giftSearch').value || '').toLowerCase().trim();
    const rows = USERS.filter(u => !q || (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q)).slice(0, 200);
    if (!rows.length) { host.innerHTML = '<div class="empty" style="padding:18px">No users.</div>'; return; }
    host.innerHTML = rows.map(u =>
      '<label style="display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid var(--border);cursor:pointer">' +
        '<input type="checkbox" data-gu="' + u.user_id + '"' + (giftSel[u.user_id] ? ' checked' : '') + ' style="width:16px;height:16px;flex:none">' +
        '<span><span class="nm" style="font-size:13.5px">' + esc(u.name || 'Learner') + '</span> <span class="em">' + esc(u.email) + '</span></span>' +
      '</label>').join('');
    host.querySelectorAll('[data-gu]').forEach(c => c.addEventListener('change', function () {
      if (this.checked) giftSel[this.dataset.gu] = 1; else delete giftSel[this.dataset.gu];
      updateGiftSel();
    }));
  }
  function updateGiftSel() { const n = Object.keys(giftSel).length; const el = $('giftSelCount'); if (el) el.textContent = n + ' selected'; }
  function setGiftMode(m) {
    giftMode = m;
    document.querySelectorAll('#giftMode [data-gmode]').forEach(b => b.classList.toggle('cur', b.dataset.gmode === m));
    $('giftRandomWrap').classList.toggle('hide', m !== 'random');
    $('giftSelectWrap').classList.toggle('hide', m !== 'select');
    if (m === 'select') renderGiftUsers();
  }
  let giftsInit = false;
  function initGifts() {
    if (giftsInit) { if (giftMode === 'select') renderGiftUsers(); return; }
    giftsInit = true;
    document.querySelectorAll('#giftMode [data-gmode]').forEach(b => b.addEventListener('click', () => setGiftMode(b.dataset.gmode)));
    $('giftSearch').addEventListener('input', renderGiftUsers);
    $('giftType').addEventListener('change', function () { $('giftAmountWrap').classList.toggle('hide', this.value !== 'xp'); });
    $('giftSend').addEventListener('click', sendGift);
    $('pmSetPlan').addEventListener('click', pmSetPlan);
    $('pmAddMin').addEventListener('click', pmAddMin);
    setGiftMode('random');
  }
  async function pmSetPlan() {
    const st = $('pmStatus'); st.textContent = ''; st.style.color = '';
    const email = $('pmEmail').value.trim(), plan = $('pmPlan').value;
    if (!email) { st.style.color = 'var(--danger)'; st.textContent = 'Enter a user email.'; return; }
    const b = $('pmSetPlan'); b.disabled = true;
    try {
      const { data, error } = await rpc('admin_set_plan', { p_target: email, p_plan: plan });
      if (error) throw error;
      if (data && data.ok) { st.style.color = 'green'; st.textContent = 'Plan set to ' + plan + '.'; }
      else { st.style.color = 'var(--danger)'; st.textContent = (data && data.error) || 'Failed.'; }
    } catch (e) { st.style.color = 'var(--danger)'; st.textContent = 'Failed. ' + (e.message || ''); }
    b.disabled = false;
  }
  async function pmAddMin() {
    const st = $('pmStatus'); st.textContent = ''; st.style.color = '';
    const email = $('pmEmail').value.trim(), mins = Math.max(0, parseInt($('pmMinutes').value, 10) || 0);
    if (!email) { st.style.color = 'var(--danger)'; st.textContent = 'Enter a user email.'; return; }
    if (!mins) { st.style.color = 'var(--danger)'; st.textContent = 'Enter minutes.'; return; }
    const b = $('pmAddMin'); b.disabled = true;
    try {
      const { data, error } = await rpc('admin_add_speaking_minutes', { p_target: email, p_minutes: mins });
      if (error) throw error;
      if (data && data.ok) { st.style.color = 'green'; st.textContent = 'Added ' + mins + ' min. Extra balance: ' + Math.round((data.extra_seconds || 0) / 60) + ' min.'; }
      else { st.style.color = 'var(--danger)'; st.textContent = (data && data.error) || 'Failed.'; }
    } catch (e) { st.style.color = 'var(--danger)'; st.textContent = 'Failed. ' + (e.message || ''); }
    b.disabled = false;
  }
  async function sendGift() {
    const status = $('giftStatus'); status.textContent = ''; status.style.color = '';
    const type = $('giftType').value;
    const amount = type === 'xp' ? Math.max(0, parseInt($('giftAmount').value, 10) || 0) : 0;
    const message = $('giftMsg').value.trim();
    let payload = { p_type: type, p_amount: amount, p_message: message, p_user_ids: null, p_random_count: 0 };
    if (giftMode === 'select') {
      const ids = Object.keys(giftSel);
      if (!ids.length) { status.textContent = 'Pick at least one user.'; return; }
      payload.p_user_ids = ids;
    } else {
      const count = Math.max(1, parseInt($('giftCount').value, 10) || 0);
      if (!count) { status.textContent = 'Enter how many random users.'; return; }
      payload.p_random_count = count;
    }
    if (type === 'xp' && !amount) { status.textContent = 'Enter an XP amount.'; return; }
    const b = $('giftSend'); b.disabled = true; b.textContent = 'Sending…';
    try {
      const { data, error } = await rpc('admin_send_gift', payload);
      if (error) throw error;
      const sent = (data && data.sent) || 0;
      status.style.color = 'var(--ink)'; status.textContent = 'Sent to ' + sent + ' user' + (sent === 1 ? '' : 's') + ' ✓';
      $('giftMsg').value = ''; Object.keys(giftSel).forEach(k => delete giftSel[k]); updateGiftSel();
    } catch (e) { status.textContent = 'Failed to send. Try again.'; }
    b.disabled = false; b.textContent = 'Send gift';
  }

  /* Already signed in on this browser? Then there is nothing to type. */
  (async function () {
    if (!(await signedIn())) { showLogin(); return; }
    try {
      const { data } = await sb.rpc('admin_ok', { p_email: '', p_pass: '' });
      if (data === true) showPanel(); else showLogin();
    } catch (e) { showLogin(); }
  })();
})();
