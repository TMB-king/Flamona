/* Flamona — state, Supabase auth, cloud sync, audio, helpers.
   Load AFTER data-core.js, @supabase/supabase-js and vw-config.js. */
window.VW = window.VW || {};
(function (VW) {
  'use strict';
  /* Supabase-backed build */

  /* ============================================================
     SUPABASE CLIENT  (real Postgres database + auth)
       public.profiles    : { id, name, email, created_at }
       public.user_state  : per-user progress document
     Row Level Security guarantees each user only ever touches
     their own rows.
     ============================================================ */
  if (!window.supabase || !window.VW_CONFIG) {
    console.error('Flamona: Supabase library or config missing.');
  }
  const sb = window.supabase.createClient(window.VW_CONFIG.url, window.VW_CONFIG.key);
  VW.sb = sb;

  /* ---------- in-memory caches (kept in sync with the DB) ---------- */
  let currentUser = null; // { id, name, email } or null
  let state = null;       // mirrors a public.user_state row
  let hydrated = false;   // true once the real user_state row has loaded — gates cloud writes so a boot-time default state can never overwrite saved progress

  /* ---------- per-user state document ---------- */
  const defaults = () => ({
    xp: 0, streak: 0, lastActive: null,
    studied: {}, bookmarks: {}, srs: {}, stats: {}, activity: {},
    quizzesTaken: 0, bestQuiz: 0, pro: false, banned: false, plan: 'free',
    flamonaAi: false, speakingAccess: false, speakingMinutes: 0, articleAccess: false, classroomAccess: false,
    theme: localStorage.getItem('vw_theme') || 'light',
    accent: localStorage.getItem('vw_accent') || 'default',
    font: localStorage.getItem('vw_font') || 'default',
    fab: localStorage.getItem('vw_fab') || 'round',
    name: 'You'
  });

  function rowToState(row, name) {
    const d = defaults();
    if (!row) { d.name = name || d.name; return d; }
    return {
      xp: row.xp || 0,
      streak: row.streak || 0,
      lastActive: row.last_active || null,
      studied: row.studied || {},
      bookmarks: row.bookmarks || {},
      srs: row.srs || {},
      stats: row.stats || {},
      activity: row.activity || {},
      quizzesTaken: row.quizzes_taken || 0,
      bestQuiz: row.best_quiz || 0,
      pro: row.pro || false,
      banned: row.banned || false,
      plan: row.plan || 'free',
      // access flags an admin can grant per-user (kept read-only on the client; set via admin RPCs)
      flamonaAi: !!row.flamona_ai,
      speakingAccess: !!row.speaking_access,
      speakingMinutes: row.speaking_minutes || 0,
      articleAccess: !!row.article_access,
      classroomAccess: !!row.classroom_access,
      theme: row.theme || 'light',
      accent: row.accent || 'default',
      font: row.font || 'default',
      fab: localStorage.getItem('vw_fab') || 'round',
      name: name || 'You'
    };
  }
  function stateToRow() {
    return {
      xp: state.xp, streak: state.streak, last_active: state.lastActive,
      studied: state.studied, bookmarks: state.bookmarks, srs: state.srs, stats: state.stats, activity: state.activity,
      quizzes_taken: state.quizzesTaken, best_quiz: state.bestQuiz, pro: state.pro, banned: state.banned, plan: state.plan,
      theme: state.theme, accent: state.accent, font: state.font
    };
  }

  /* ---------- load a logged-in user's profile + progress ---------- */
  async function hydrate(user) {
    let prof = null, st = null, ok = false;
    try {
      const res = await Promise.all([
        sb.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        sb.from('user_state').select('*').eq('user_id', user.id).maybeSingle()
      ]);
      prof = res[0].data; st = res[1].data;
      ok = !res[1].error;   // user_state read cleanly (a brand-new user legitimately has st === null)
    } catch (e) { console.error('hydrate failed', e); }
    const name = (prof && prof.name) || (user.user_metadata && user.user_metadata.name) || 'You';
    currentUser = { id: user.id, name: name, email: user.email, avatar: (prof && prof.avatar_url) || null, created_at: user.created_at, username: (prof && prof.username) || null, isPublic: !!(prof && prof.is_public) };
    state = rowToState(st, name);
    VW.state = state;
    if (ok) hydrated = true;   // real row is loaded — cloud saves are now safe (never persist before this)
    // a different account on this browser? wipe the per-device counters so they don't bleed across users
    try {
      if (localStorage.getItem('vw_uid') !== currentUser.id) {
        ['vw_goal_date', 'vw_goal_count', 'vw_activity', 'vw_mistakes', 'vw_stats', 'vw_testdone', 'vw_ach_seen', 'vw_last_unit'].forEach(k => localStorage.removeItem(k));
        localStorage.setItem('vw_uid', currentUser.id);
      }
    } catch (e) {}
    // mirror prefs to localStorage so the early head-script paints them instantly next load
    try { localStorage.setItem('vw_theme', state.theme || 'light'); localStorage.setItem('vw_font', state.font || 'default'); } catch (e) {}
    writeNavHint();
  }

  // cache a tiny snapshot of the nav so it can render instantly (no flash) on the next page load
  function writeNavHint() {
    try {
      if (currentUser && state) localStorage.setItem('vw_nav', JSON.stringify({ a: 1, n: currentUser.name, av: currentUser.avatar || '', cr: currentUser.created_at || null, un: currentUser.username || null, lv: VW.level(), st: state.streak || 0, xp: state.xp || 0, pro: !!state.pro, plan: state.plan || '', bn: !!state.banned }));
      else localStorage.removeItem('vw_nav');
    } catch (e) {}
  }
  VW.writeNavHint = writeNavHint;

  function setGuest() {
    currentUser = null;
    state = defaults();
    VW.state = state;
    try { localStorage.removeItem('vw_nav'); } catch (e) {}
  }

  /* ============================================================
     BOOT GATE
     Page scripts register their work with VW.boot(fn); it runs
     once the session is resolved and state is loaded, so all the
     existing synchronous code (VW.requireAuth, VW.state.xp, ...)
     keeps working unchanged.
     ============================================================ */
  const bootFns = [];
  let booted = false;
  function runBoot() {
    if (booted) return;
    booted = true;
    bootFns.splice(0).forEach(fn => { try { fn(); } catch (e) { console.error(e); } });
  }
  VW.boot = function (fn) { if (booted) { try { fn(); } catch (e) { console.error(e); } } else bootFns.push(fn); };

  // Read the Supabase session straight from localStorage — synchronous, no network.
  function readLocalSession() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.indexOf('sb-') === 0 && k.indexOf('-auth-token') > 0) {
          const v = JSON.parse(localStorage.getItem(k) || 'null');
          const u = v && (v.user || (v.currentSession && v.currentSession.user) || (v.session && v.session.user));
          if (u && u.id) return u;
        }
      }
    } catch (e) {}
    return null;
  }

  let hint = {}; try { hint = JSON.parse(localStorage.getItem('vw_nav') || '{}') || {}; } catch (e) {}

  /* ---- OPTIMISTIC INSTANT BOOT --------------------------------------------
     Books / units / words are 100% static, and the session + name are already
     in localStorage, so there is no reason to wait on the network before
     painting. We read the stored session synchronously and boot immediately —
     the user's name, the books and the units render in the very first frame.
     getSession() then refreshes the token and hydrate() loads live progress in
     the background, with no flash. */
  const localU = readLocalSession();
  if (localU) {
    currentUser = {
      id: localU.id,
      name: hint.n || (localU.user_metadata && localU.user_metadata.name) || 'You',
      email: localU.email || '',
      avatar: hint.av || null,
      created_at: localU.created_at || hint.cr || null,
      username: hint.un || null
    };
    state = defaults();
    if (typeof hint.xp === 'number') state.xp = hint.xp;
    if (typeof hint.st === 'number') state.streak = hint.st;
    if (hint.pro) state.pro = true;
    if (hint.plan) state.plan = hint.plan;
    if (hint.bn) state.banned = true;
    VW.state = state;
    if (VW.hasContent) runBoot();               // instant-boot only if cached vocabulary is present
  }

  VW.ready = (async function init() {
    let u = null, sessErr = false;
    try {
      const { data } = await sb.auth.getSession();
      u = data && data.session && data.session.user;
    } catch (e) { console.error('init: getSession failed', e); sessErr = true; }

    if (!u) {
      if (sessErr) { if (!booted) { setGuest(); runBoot(); } return; }   // network blip — keep optimistic state, never kick the user out
      if (booted) {
        // stale cache: the stored token is no longer valid — clear it so the
        // login page won't optimistically bounce us back (no redirect loop).
        try { for (let i = localStorage.length - 1; i >= 0; i--) { const k = localStorage.key(i); if (k && k.indexOf('sb-') === 0 && k.indexOf('-auth-token') > 0) localStorage.removeItem(k); } } catch (e) {}
        setGuest(); location.replace('auth.html'); return;
      }
      setGuest(); runBoot(); return;                                     // genuine guest
    }

    // confirmed signed in — set / repair the authoritative identity
    if (!currentUser || currentUser.id !== u.id) {
      currentUser = { id: u.id, name: hint.n || 'You', email: u.email, avatar: hint.av || null, created_at: u.created_at };
      state = state || defaults(); VW.state = state;
    } else {
      currentUser.email = u.email; currentUser.created_at = u.created_at;
    }
    // Load the vocabulary from the gated server function. Returning entitled users
    // already booted from cache above — for them we just re-validate in the background.
    if (!booted) {
      try { if (VW.fetchContent) await VW.fetchContent(sb); } catch (e) { console.error('content load failed', e); }
      runBoot();
    } else if (VW.fetchContent) {
      // background refresh of the gated vocabulary; re-render pages when newer content arrives
      VW.fetchContent(sb).then(function (r) { if (r === 'ok') document.dispatchEvent(new Event('vw:hydrated')); }).catch(function () {});
    }

    const prevName = currentUser.name, prevLv = VW.level(), prevAv = currentUser.avatar || '';
    try { await hydrate(u); } catch (e) { console.error('hydrate failed', e); }
    if (VW.touchOnline) VW.touchOnline();   // mark the user as online for "last seen" status

    // refresh only what actually changed, so there is no needless re-render flash
    try {
      writeNavHint();
      const changed = currentUser.name !== prevName || VW.level() !== prevLv || (currentUser.avatar || '') !== prevAv;
      if (changed && VW._navLabel) VW.mountNav(VW._navLabel);
      document.dispatchEvent(new Event('vw:hydrated'));   // pages refresh their live progress
      if (VW.gatePaywall) VW.gatePaywall();   // expired free trial -> redirect to pricing (authoritative)
    } catch (e) {}
  })();

  /* ============================================================
     AUTH  (real Supabase email + password)
     ============================================================ */
  VW.auth = {
    current() { return currentUser; },

    async register({ name, email, password }) {
      name = (name || '').trim(); email = (email || '').trim().toLowerCase();
      if (name.length < 2) return { ok: false, error: 'Please enter your name.' };
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
      if ((password || '').length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };

      const { data, error } = await sb.auth.signUp({
        email, password,
        options: { data: { name }, emailRedirectTo: new URL('auth.html?confirmed=1', location.href).href }
      });
      if (error) {
        let em = (error && error.message) || '';
        if (em === '{}' || em === '[object Object]') em = '';
        const m = /already registered|already exists/i.test(em) ? 'An account with this email already exists.'
          : /rate limit|too many|429/i.test(em) ? 'Too many sign-ups right now — please wait a minute and try again.'
          : /sending.*(confirmation|email)|smtp|500/i.test(em) ? 'We could not send the confirmation email just now. Please try again shortly.'
          : (em || 'Could not create the account — please wait a minute and try again.');
        return { ok: false, error: m };
      }
      if (data.user) { try { await sb.rpc('touch_device', { p_device: VW.deviceId(), p_user: data.user.id }); } catch (e) {} }
      if (data.session && data.user) {     // email confirmation off → straight in
        await hydrate(data.user);
        return { ok: true, user: currentUser };
      }
      return { ok: true, needsConfirm: true }; // email confirmation on
    },

    async login({ email, password }) {
      email = (email || '').trim().toLowerCase();
      const { data, error } = await sb.auth.signInWithPassword({ email, password });
      if (error) {
        const m = /Email not confirmed/i.test(error.message)
          ? 'Please confirm your email first — check your inbox.'
          : 'Email or password is incorrect.';
        return { ok: false, error: m };
      }
      await hydrate(data.user);
      return { ok: true, user: currentUser };
    },

    async logout() {
      try { await sb.auth.signOut(); } catch (e) { console.error(e); }
      setGuest();
    },

    // re-send the confirmation email to an unverified address
    async resend(email) {
      email = (email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
      const { error } = await sb.auth.resend({
        type: 'signup', email,
        options: { emailRedirectTo: new URL('auth.html?confirmed=1', location.href).href }
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true };
    }
  };

  /* ---------- route guards (sync — run inside VW.boot) ---------- */
  VW.requireAuth = function () {
    if (!currentUser) { location.replace('auth.html'); return false; }
    // hard paywall: once the 7-day trial ends, the only page a free user can reach is pricing.
    // optimistic redirect only when we already have a cached nav hint (so we won't wrongly lock a paid user mid-boot).
    try {
      var p = (location.pathname || '').toLowerCase();
      var exempt = p.indexOf('pricing') >= 0 || p.indexOf('auth') >= 0;
      var haveHint = !!localStorage.getItem('vw_nav');
      if (!exempt && haveHint && VW.access && VW.access().expired) { location.replace('pricing.html'); return false; }
    } catch (e) {}
    return true;
  };
  // authoritative paywall check — run after hydrate, when plan/pro is loaded from the server
  VW.gatePaywall = function () {
    if (!currentUser) return false;
    try {
      var p = (location.pathname || '').toLowerCase();
      if (p.indexOf('pricing') >= 0 || p.indexOf('auth') >= 0) return false;
      if (VW.access && VW.access().expired) { location.replace('pricing.html'); return true; }
    } catch (e) {}
    return false;
  };
  VW.redirectIfAuthed = function (to) {
    if (currentUser) { location.replace(to || 'dashboard.html'); return true; }
    return false;
  };

  /* ---------- profile: name + avatar ---------- */
  VW.updateProfile = async function (fields) {
    if (!currentUser) return { ok: false, error: 'Not signed in' };
    const patch = {};
    if (typeof fields.name === 'string') {
      const nm = fields.name.trim();
      if (nm.length < 2) return { ok: false, error: 'Name must be at least 2 characters.' };
      patch.name = nm;
    }
    if (typeof fields.avatar_url === 'string') patch.avatar_url = fields.avatar_url;
    if (!Object.keys(patch).length) return { ok: true };
    try {
      const { error } = await sb.from('profiles').update(patch).eq('id', currentUser.id);
      if (error) return { ok: false, error: error.message };
    } catch (e) { return { ok: false, error: String(e) }; }
    if (patch.name) { currentUser.name = patch.name; if (state) state.name = patch.name; }
    if ('avatar_url' in patch) currentUser.avatar = patch.avatar_url;
    writeNavHint();
    return { ok: true };
  };

  VW.uploadAvatar = async function (file) {
    if (!currentUser) return { ok: false, error: 'Not signed in' };
    if (!file || !/^image\//.test(file.type)) return { ok: false, error: 'Please choose an image file.' };
    if (file.size > 4 * 1024 * 1024) return { ok: false, error: 'Image is too large (max 4 MB).' };
    const ext = ((file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')) || 'jpg';
    const path = currentUser.id + '/avatar_' + Date.now() + '.' + ext;
    try {
      const up = await sb.storage.from('avatars').upload(path, file, { upsert: true, contentType: file.type });
      if (up.error) return { ok: false, error: up.error.message };
      const { data: pub } = sb.storage.from('avatars').getPublicUrl(path);
      const url = pub.publicUrl + '?t=' + Date.now(); // cache-bust
      const r = await VW.updateProfile({ avatar_url: url });
      if (!r.ok) return r;
      return { ok: true, url: url };
    } catch (e) { return { ok: false, error: String(e) }; }
  };

  /* ============================================================
     CLOUD SYNC  (debounced upsert to public.user_state)
     ============================================================ */
  let saveTimer = null;
  async function flush() {
    if (!currentUser || !hydrated) return;   // never write until the saved row has loaded — guards against wiping studied/xp with defaults
    try {
      await sb.from('user_state').upsert(Object.assign(
        { user_id: currentUser.id, updated_at: new Date().toISOString() },
        stateToRow()
      ), { onConflict: 'user_id' });
    } catch (e) { console.error('save failed', e); }
  }
  function save() {
    if (state) localStorage.setItem('vw_theme', state.theme || 'light'); // theme works for guests too
    writeNavHint();
    if (!currentUser) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 500);
  }
  VW.save = save;
  // make sure the last change isn't lost when leaving the page
  window.addEventListener('pagehide', () => { if (currentUser && saveTimer) { clearTimeout(saveTimer); flush(); } });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && currentUser && saveTimer) { clearTimeout(saveTimer); flush(); } });

  /* ============================================================
     PROGRESS HELPERS  (unchanged behaviour)
     ============================================================ */
  // local-timezone day key — toISOString() is UTC and gave the wrong date
  // between local midnight and the UTC offset (e.g. 00:00–05:00 in UZT)
  const dkey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const today = () => dkey(new Date());

  VW.touchStreak = function () {
    const t = today();
    if (state.lastActive === t) return;
    const yest = dkey(new Date(Date.now() - 864e5));
    state.streak = state.lastActive === yest ? state.streak + 1 : 1;
    state.lastActive = t; save();
  };
  VW.addXp = function (n) { state.xp += n; save(); };
  VW.level = () => Math.floor(Math.sqrt(state.xp / 50)) + 1;
  VW.levelProgress = function () {
    const lvl = VW.level(), cur = 50 * (lvl - 1) * (lvl - 1), next = 50 * lvl * lvl;
    return { lvl, cur, next, pct: Math.round(((state.xp - cur) / (next - cur)) * 100) };
  };
  // per-day learning-activity counter, persisted to the cloud (user_state.activity)
  // so the Progress heatmap / weekly bars are real and cross-device
  VW.bumpActivity = function (n) {
    if (!state) return;
    if (!state.activity || typeof state.activity !== 'object') state.activity = {};
    const t = today();
    state.activity[t] = (state.activity[t] || 0) + (n || 1);
  };
  VW.markStudied = function (id) {
    if (!state.studied[id]) { state.studied[id] = true; VW.addXp(5); VW.bumpDaily(); VW.bumpActivity(1); }
    VW.touchStreak(); save();
  };
  // mark a word as learned WITHOUT awarding the +5 study XP — used when a word is
  // answered correctly in a quiz/test, so quiz-based learning also counts toward "words learned"
  VW.markKnown = function (id) {
    if (id && state && state.studied && !state.studied[id]) { state.studied[id] = true; VW.bumpActivity(1); VW.touchStreak && VW.touchStreak(); save(); }
  };
  VW.isStudied = id => !!state.studied[id];
  VW.studiedCount = () => Object.keys(state.studied).length;
  // per-answer accuracy + per-mode stats, synced to the cloud for public profiles
  VW.recordAnswerStat = function (ok, mode) {
    if (!state) return;
    if (!state.stats || typeof state.stats !== 'object') state.stats = {};
    const s = state.stats;
    s.a = (s.a || 0) + 1; if (ok) s.c = (s.c || 0) + 1;
    if (mode === 'choose' || mode === 'type' || mode === 'listen') {
      s.modes = s.modes || {};
      const m = s.modes[mode] || { a: 0, c: 0 };
      m.a += 1; if (ok) m.c += 1; s.modes[mode] = m;
    }
    save();
  };

  /* ---------- access: free forever (limited content — first units of each book, served by the content function). No trial, no paywall. ---------- */
  VW.OWNERS = ['tmbdevtojiddinov@gmail.com'];
  VW.TRIAL_DAYS = 0;
  VW.isOwner = () => !!(currentUser && VW.OWNERS.indexOf((currentUser.email || '').toLowerCase()) >= 0);
  VW.plan = () => (state && state.plan) || 'free';
  VW.isPro = () => !!((state && (state.pro || (state.plan && state.plan !== 'free'))) || VW.isOwner());
  // per-user feature access (admin-granted via RPC → user_state flags). Owners always have access.
  VW.hasAI = () => !!(VW.isOwner() || (state && (state.flamonaAi || VW.isPro())));
  VW.hasSpeaking = () => !!(VW.isOwner() || (state && (state.speakingAccess || VW.isPro())));
  VW.hasArticles = () => !!(VW.isOwner() || (state && (state.articleAccess || VW.isPro())));
  VW.hasClassroom = () => !!(VW.isOwner() || (state && state.classroomAccess));
  // persist a floating-widget conversation straight to the cloud (flamona_chats), merged
  // by id into the same JSON doc the full Flamona page uses. Debounced.
  let _fwT = null;
  VW.flamonaWidgetSave = function (chat) {
    if (!chat || !chat.id || !currentUser || !sb) return;
    clearTimeout(_fwT);
    _fwT = setTimeout(async function () {
      try {
        const msgs = (chat.msgs || []).map(m => ({ role: m.role, text: (m.content != null ? m.content : m.text) || '' }));
        let title = '';
        for (const m of (chat.msgs || [])) { if (m.role === 'user') { title = ((m.content != null ? m.content : m.text) || '').slice(0, 40); break; } }
        const rec = { id: chat.id, title: title || 'New chat', projectId: null, ts: Date.now(), msgs };
        const r = await sb.from('flamona_chats').select('data').eq('user_id', currentUser.id).maybeSingle();
        const data = (r && r.data && r.data.data && typeof r.data.data === 'object') ? r.data.data : { chats: [], projects: [], curId: null };
        if (!Array.isArray(data.chats)) data.chats = [];
        let found = false;
        for (let j = 0; j < data.chats.length; j++) { if (data.chats[j] && data.chats[j].id === chat.id) { data.chats[j] = rec; found = true; break; } }
        if (!found) data.chats.unshift(rec);
        data.curId = chat.id;
        await sb.from('flamona_chats').upsert({ user_id: currentUser.id, data: data, updated_at: new Date().toISOString() }, { onConflict: 'user_id' });
      } catch (e) {}
    }, 800);
  };
  VW.access = function () {
    if (!currentUser) return { pro: false, expired: false, daysLeft: 0, trial: false };
    if (VW.isPro()) return { pro: true, expired: false, daysLeft: 0, trial: false };
    return { pro: false, expired: false, daysLeft: 0, trial: false, free: true };
  };
  VW.setPro = function (on) { if (state) { state.pro = !!on; save(); } return VW.isPro(); };

  /* ---------- device id + ban (one account per device) ---------- */
  VW.deviceId = function () {
    try {
      let d = localStorage.getItem('vw_did');
      if (!d) { d = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 'd-' + Date.now() + '-' + Math.random().toString(36).slice(2); localStorage.setItem('vw_did', d); }
      return d;
    } catch (e) { return 'd-anon'; }
  };
  VW.checkDeviceBanned = async function () {
    try { const r = await sb.rpc('is_device_banned', { p_device: VW.deviceId() }); return !!r.data; } catch (e) { return false; }
  };

  /* ---------- promo codes & referral earnings ---------- */
  VW.requestPromo = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('request_promo'); return { ok: !r.error, status: r.data, error: r.error && r.error.message }; } catch (e) { return { ok: false, error: String(e) }; } };
  VW.myPromo = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('my_promo'); if (r.error) return null; return (r.data && r.data[0]) || null; } catch (e) { return null; } };
  VW.validatePromo = async function (code) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('validate_promo', { p_code: (code || '').trim() }); return !r.error && r.data === true; } catch (e) { return false; } };
  VW.setPendingPromo = async function (code) { try { const r = await sb.rpc('set_pending_promo', { p_code: (code || '') }); return !r.error; } catch (e) { return false; } };

  /* ---------- public account / social (username, follow, search) ---------- */
  VW.usernameAvailable = async function (name) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('username_available', { p_username: (name || '') }); return !r.error && r.data === true; } catch (e) { return false; } };
  VW.setUsername = async function (name, isPublic) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('set_username', { p_username: (name || ''), p_public: !!isPublic }); if (r.error) return { ok: false, error: r.error.message }; const d = r.data || { ok: false }; if (d.ok && currentUser) { currentUser.username = d.username; currentUser.isPublic = d.is_public; writeNavHint(); } return d; } catch (e) { return { ok: false, error: String(e) }; } };
  VW.setPublic = async function (isPublic) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('set_public', { p_public: !!isPublic }); if (!r.error && currentUser) currentUser.isPublic = r.data; return r.error ? null : r.data; } catch (e) { return null; } };
  VW.myAccount = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('my_account'); if (r.error) return null; return (r.data && r.data[0]) || null; } catch (e) { return null; } };
  VW.publicProfile = async function (name) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('public_profile', { p_username: (name || '') }); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.speakingQuota = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('speaking_quota'); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.speakingLog = async function (seconds) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('speaking_log', { p_seconds: Math.max(0, Math.round(seconds || 0)) }); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.geminiToken = async function (opts) { try { if (VW.ready) await VW.ready; const r = await sb.functions.invoke('gemini_token', { body: (opts && opts.mode === 'mock') ? { mode: 'mock' } : {} }); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  /* ---------- speaking mock exam (1 per day, Claude-graded) ---------- */
  VW.mockQuota  = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('mock_quota'); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.mockStart  = async function (topic) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('mock_start', { p_topic: topic || null }); if (r.error) return { ok: false, error: r.error.message }; return r.data || { ok: false }; } catch (e) { return { ok: false, error: String(e) }; } };
  VW.mockFinish = async function (id, secs, transcript) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('mock_finish', { p_id: id, p_secs: Math.max(0, Math.round(secs || 0)), p_transcript: transcript || null }); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.mockFeedback = async function (id, transcript, secs, questions, force) { try { if (VW.ready) await VW.ready; const body = { mock_id: id, transcript: transcript || [], duration_secs: Math.round(secs || 0) }; if (questions) body.questions = questions; if (force) body.force = true; const r = await sb.functions.invoke('mock_feedback', { body }); if (r.error) { try { const d = await r.error.context.json(); return d; } catch (e2) { return { error: 'failed' }; } } return r.data || { error: 'failed' }; } catch (e) { return { error: String(e) }; } };
  VW.mockList   = async function () { try { if (VW.ready) await VW.ready; const r = await sb.from('speaking_mocks').select('id, created_at, status, duration_secs, part2_topic, scores, feedback, transcript, questions, recording_path, recording_expires_at').in('status', ['done']).order('created_at', { ascending: false }).limit(30); if (r.error) return []; return r.data || []; } catch (e) { return []; } };
  VW.mockGet    = async function (id) { try { if (VW.ready) await VW.ready; const r = await sb.from('speaking_mocks').select('id, created_at, status, duration_secs, part2_topic, scores, feedback, transcript, questions, recording_path, recording_expires_at').eq('id', id).single(); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.mockDelete = async function (id) { try { if (VW.ready) await VW.ready; const row = await sb.from('speaking_mocks').select('recording_path').eq('id', id).single(); const p = row.data && row.data.recording_path; if (p) { try { await sb.storage.from('mock-recordings').remove([p]); } catch (e2) {} } const r = await sb.from('speaking_mocks').delete().eq('id', id); return !r.error; } catch (e) { return false; } };
  VW.mockDeleteRecording = async function (id, path) { try { if (VW.ready) await VW.ready; if (path) { try { await sb.storage.from('mock-recordings').remove([path]); } catch (e2) {} } const r = await sb.rpc('mock_delete_recording', { p_id: id }); return !r.error; } catch (e) { return false; } };
  VW.mockUploadRecording = async function (id, blob) {
    try {
      if (VW.ready) await VW.ready;
      const u = await sb.auth.getUser(); const uid = u && u.data && u.data.user && u.data.user.id;
      if (!uid) return null;
      const path = uid + '/' + id + '.webm';
      const up = await sb.storage.from('mock-recordings').upload(path, blob, { contentType: 'audio/webm', upsert: true });
      if (up.error) return null;
      const r = await sb.rpc('mock_set_recording', { p_id: id, p_path: path });
      if (r.error) return null;
      return path;
    } catch (e) { return null; }
  };
  VW.mockRecordingUrl = async function (path) { try { if (VW.ready) await VW.ready; const r = await sb.storage.from('mock-recordings').createSignedUrl(path, 3600); if (r.error) return null; return (r.data && r.data.signedUrl) || null; } catch (e) { return null; } };
  /* ---------- Flamona AI assistant chat (owner-gated) ---------- */
  VW.flamonaChat = async function (messages, model) {
    try {
      if (VW.ready) await VW.ready;
      const { data: sess } = await sb.auth.getSession();
      const token = sess && sess.session && sess.session.access_token;
      if (!token) return { error: 'auth' };
      const body = { messages: messages || [] };
      if (model) body.model = model;
      const r = await sb.functions.invoke('flamona_chat', { body: body, headers: { Authorization: 'Bearer ' + token } });
      if (r.error) { try { return await r.error.context.json(); } catch (e2) { return { error: 'failed' }; } }
      let d = r.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) {} }
      return d || { error: 'failed' };
    } catch (e) { return { error: String(e) }; }
  };
  /* ---------- Planner: to-do list & study plan (dars reja) ---------- */
  async function plannerUid() { try { if (VW.ready) await VW.ready; const { data: sess } = await sb.auth.getSession(); return (sess && sess.session && sess.session.user && sess.session.user.id) || null; } catch (e) { return null; } }
  VW.todos = {
    list: async function (status) { try { if (VW.ready) await VW.ready; let q = sb.from('todos').select('*').order('created_at', { ascending: false }).limit(100); if (status) q = q.eq('status', status); const r = await q; if (r.error) return []; return r.data || []; } catch (e) { return []; } },
    add: async function (title, opts) {
      try {
        const uid = await plannerUid(); if (!uid || !title || !String(title).trim()) return { ok: false, error: 'bad_input' };
        const o = opts || {};
        const row = { user_id: uid, title: String(title).trim().slice(0, 300), note: o.note ? String(o.note).slice(0, 1000) : null, due_date: /^\d{4}-\d{2}-\d{2}$/.test(o.due_date || '') ? o.due_date : null, priority: ['low', 'normal', 'high'].indexOf(o.priority) >= 0 ? o.priority : 'normal', source: o.source === 'ai' ? 'ai' : 'user' };
        const r = await sb.from('todos').insert(row).select('*').maybeSingle();
        if (r.error) return { ok: false, error: r.error.message };
        return { ok: true, todo: r.data };
      } catch (e) { return { ok: false, error: String(e) }; }
    },
    toggle: async function (id, done) { try { if (VW.ready) await VW.ready; const patch = done ? { status: 'done', done_at: new Date().toISOString() } : { status: 'open', done_at: null }; const r = await sb.from('todos').update(patch).eq('id', id).select('id'); if (r.error) return { ok: false, error: r.error.message }; return { ok: true }; } catch (e) { return { ok: false, error: String(e) }; } },
    remove: async function (id) { try { if (VW.ready) await VW.ready; const r = await sb.from('todos').delete().eq('id', id); if (r.error) return { ok: false, error: r.error.message }; return { ok: true }; } catch (e) { return { ok: false, error: String(e) }; } },
    update: async function (id, patch) {
      try {
        if (VW.ready) await VW.ready;
        const p = patch || {}, row = {};
        if (p.title !== undefined) row.title = String(p.title).trim().slice(0, 300);
        if (p.note !== undefined) row.note = p.note ? String(p.note).slice(0, 1000) : null;
        if (p.due_date !== undefined) row.due_date = /^\d{4}-\d{2}-\d{2}$/.test(p.due_date || '') ? p.due_date : null;
        if (p.priority !== undefined && ['low', 'normal', 'high'].indexOf(p.priority) >= 0) row.priority = p.priority;
        if (!Object.keys(row).length) return { ok: false, error: 'nothing_to_update' };
        const r = await sb.from('todos').update(row).eq('id', id).select('*').maybeSingle();
        if (r.error) return { ok: false, error: r.error.message };
        return { ok: true, todo: r.data };
      } catch (e) { return { ok: false, error: String(e) }; }
    }
  };
  VW.studyPlan = {
    active: async function () { try { if (VW.ready) await VW.ready; const r = await sb.from('study_plans').select('*').eq('status', 'active').order('created_at', { ascending: false }).limit(1); if (r.error) return null; return (r.data && r.data[0]) || null; } catch (e) { return null; } },
    archive: async function (id) { try { if (VW.ready) await VW.ready; const r = await sb.from('study_plans').update({ status: 'archived', updated_at: new Date().toISOString() }).eq('id', id); if (r.error) return { ok: false, error: r.error.message }; return { ok: true }; } catch (e) { return { ok: false, error: String(e) }; } },
    update: async function (id, patch) {
      try {
        if (VW.ready) await VW.ready;
        const p = patch || {};
        const row = { updated_at: new Date().toISOString() };
        if (p.title) row.title = String(p.title).slice(0, 200);
        if (p.goal !== undefined) row.goal = p.goal ? String(p.goal).slice(0, 1000) : null;
        if (/^\d{4}-\d{2}-\d{2}$/.test(p.start_date || '')) row.start_date = p.start_date;
        if (Array.isArray(p.days)) row.days = p.days;
        const r = await sb.from('study_plans').update(row).eq('id', id).select('*').maybeSingle();
        if (r.error) return { ok: false, error: r.error.message };
        return { ok: true, plan: r.data };
      } catch (e) { return { ok: false, error: String(e) }; }
    },
    remove: async function (id) { try { if (VW.ready) await VW.ready; const r = await sb.from('study_plans').delete().eq('id', id); if (r.error) return { ok: false, error: r.error.message }; return { ok: true }; } catch (e) { return { ok: false, error: String(e) }; } },
    create: async function (plan) {
      try {
        const uid = await plannerUid(); if (!uid || !plan || !plan.title || !Array.isArray(plan.days) || !plan.days.length) return { ok: false, error: 'bad_input' };
        await sb.from('study_plans').update({ status: 'archived', updated_at: new Date().toISOString() }).eq('status', 'active');
        const row = { user_id: uid, title: String(plan.title).slice(0, 200), goal: plan.goal ? String(plan.goal).slice(0, 1000) : null, start_date: /^\d{4}-\d{2}-\d{2}$/.test(plan.start_date || '') ? plan.start_date : undefined, days: plan.days, source: plan.source === 'ai' ? 'ai' : 'user' };
        if (row.start_date === undefined) delete row.start_date;
        const r = await sb.from('study_plans').insert(row).select('*').maybeSingle();
        if (r.error) return { ok: false, error: r.error.message };
        return { ok: true, plan: r.data };
      } catch (e) { return { ok: false, error: String(e) }; }
    }
  };
  /* ---------- vocab lookup (shared by Articles transcripts) ---------- */
  VW.vocabLookup = async function (word, ids) {
    try {
      if (VW.ready) await VW.ready;
      const { data: sess } = await sb.auth.getSession();
      const token = sess && sess.session && sess.session.access_token;
      const body = Object.assign({ action: 'lookup', word: word }, ids || {});
      const r = await sb.functions.invoke('vocab_api', { body: body, headers: token ? { Authorization: 'Bearer ' + token } : undefined });
      if (r.error) { try { return await r.error.context.json(); } catch (e2) { return { ok: false, error: 'failed' }; } }
      let d = r.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) {} }
      return d || { ok: false, error: 'failed' };
    } catch (e) { return { ok: false, error: String(e) }; }
  };
  VW.searchUsers = async function (q) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('search_users', { p_q: (q || '') }); if (r.error) return []; return r.data || []; } catch (e) { return []; } };
  VW.topUsers = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('top_users'); if (r.error) return []; return r.data || []; } catch (e) { return []; } };
  VW.myNotifications = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('my_notifications'); if (r.error) return []; return r.data || []; } catch (e) { return []; } };
  /* ---------- chat / messages ---------- */
  VW.sendMessage = async function (toUsername, body) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('send_message', { p_to_username: (toUsername || ''), p_body: (body || '') }); if (r.error) return { ok: false, error: r.error.message }; return r.data || { ok: false }; } catch (e) { return { ok: false, error: String(e) }; } };
  VW.conversation = async function (withUsername) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('conversation', { p_with_username: (withUsername || '') }); if (r.error) return []; return r.data || []; } catch (e) { return []; } };
  VW.myConversations = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('my_conversations'); if (r.error) return []; return r.data || []; } catch (e) { return []; } };
  VW.deleteConversation = async function (name, scope) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('delete_conversation', { p_username: (name || ''), p_scope: (scope === 'both' ? 'both' : 'me') }); if (r.error) return { ok: false, error: r.error.message }; return r.data || { ok: false }; } catch (e) { return { ok: false, error: String(e) }; } };
  VW.toggleFollow = async function (name) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('toggle_follow', { p_username: (name || '') }); if (r.error) return { ok: false, error: r.error.message }; return r.data || { ok: false }; } catch (e) { return { ok: false, error: String(e) }; } };
  VW.profileHref = function (name) { return 'u.html?u=' + encodeURIComponent(name || ''); };
  VW.followList = async function (name, kind) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('follow_list', { p_username: (name || ''), p_kind: kind === 'following' ? 'following' : 'followers' }); if (r.error) return []; return r.data || []; } catch (e) { return []; } };
  VW.touchOnline = function () { try { sb.rpc('touch_online').then(function () {}, function () {}); } catch (e) {} };
  VW.appOnboarding = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('app_onboarding'); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.dismissFlag = async function (flag) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('dismiss_flag', { p_flag: (flag || '') }); if (r.error) return { ok: false }; return r.data || { ok: false }; } catch (e) { return { ok: false }; } };
  VW.markPromoSeen = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('mark_promo_seen'); if (r.error) return { ok: false }; return r.data || { ok: false }; } catch (e) { return { ok: false }; } };
  VW.myGift = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('my_gift'); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.claimGift = async function (id) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('claim_gift', { p_id: id }); if (r.error) return { ok: false }; return r.data || { ok: false }; } catch (e) { return { ok: false }; } };
  /* competition / challenges */
  VW.sendChallenge = async function (username, mode, count) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('send_challenge', { p_opponent_username: (username || ''), p_mode: (mode || ''), p_count: (count | 0) || 10 }); if (r.error) return { ok: false, error: r.error.message }; return r.data || { ok: false }; } catch (e) { return { ok: false, error: String(e) }; } };
  VW.forfeitChallenge = async function (id) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('forfeit_challenge', { p_id: id }); if (r.error) return { ok: false }; return r.data || { ok: false }; } catch (e) { return { ok: false }; } };
  VW.respondChallenge = async function (id, accept) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('respond_challenge', { p_id: id, p_accept: !!accept }); if (r.error) return { ok: false, error: r.error.message }; return r.data || { ok: false }; } catch (e) { return { ok: false, error: String(e) }; } };
  VW.myChallenges = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('my_challenges'); if (r.error) return []; return r.data || []; } catch (e) { return []; } };
  VW.getChallenge = async function (id) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('get_challenge', { p_id: id }); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.submitChallengeResult = async function (id, score, mistakes) { try { if (VW.ready) await VW.ready; const r = await sb.rpc('submit_challenge_result', { p_id: id, p_score: score | 0, p_mistakes: mistakes | 0 }); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.competeOverview = async function () { try { if (VW.ready) await VW.ready; const r = await sb.rpc('compete_overview'); if (r.error) return null; return r.data || null; } catch (e) { return null; } };
  VW.isOnline = function (ts) { return !!ts && (Date.now() - new Date(ts).getTime()) < 120000; };
  VW.lastSeen = function (ts) {
    if (!ts) return '';
    let s = (Date.now() - new Date(ts).getTime()) / 1000; if (s < 0) s = 0;
    if (s < 120) return 'Online now';
    if (s < 3600) return 'active ' + Math.floor(s / 60) + 'm ago';
    if (s < 86400) return 'active ' + Math.floor(s / 3600) + 'h ago';
    if (s < 2592000) return 'active ' + Math.floor(s / 86400) + 'd ago';
    return 'active ' + Math.floor(s / 2592000) + 'mo ago';
  };

  /* ---------- announcements (admin → users) ---------- */
  VW.getAnnouncements = async function () {
    try { const r = await sb.from('announcements').select('id,title,body,created_at').eq('active', true).order('created_at', { ascending: false }).limit(20); return r.data || []; } catch (e) { return []; }
  };

  /* ---------- daily goal (per-device, resets each day) ---------- */
  VW.bumpDaily = function () {
    try {
      const t = today();
      let gc = (localStorage.getItem('vw_goal_date') === t) ? (parseInt(localStorage.getItem('vw_goal_count') || '0', 10) || 0) : 0;
      gc++;
      localStorage.setItem('vw_goal_date', t);
      localStorage.setItem('vw_goal_count', String(gc));
    } catch (e) {}
  };
  VW.dailyGoal = function () {
    let goal = 10, count = 0;
    try {
      goal = parseInt(localStorage.getItem('vw_daily_goal') || '10', 10) || 10;
      if (localStorage.getItem('vw_goal_date') === today()) count = parseInt(localStorage.getItem('vw_goal_count') || '0', 10) || 0;
    } catch (e) {}
    return { count: count, goal: goal, pct: Math.min(100, Math.round(count / goal * 100)), met: count >= goal };
  };
  VW.setDailyGoal = function (n) { try { localStorage.setItem('vw_daily_goal', String(n)); } catch (e) {} };

  /* ---------- share (Web Share API → clipboard fallback) ---------- */
  VW.share = async function (text, url) {
    const data = { title: 'Flamona', text: text };
    if (url) data.url = url;
    try { if (navigator.share) { await navigator.share(data); return true; } } catch (e) { if (e && e.name === 'AbortError') return false; }
    try { await navigator.clipboard.writeText(text + (url ? (' ' + url) : '')); return 'copied'; } catch (e) {}
    return false;
  };

  VW.toggleBookmark = function (id) {
    if (state.bookmarks[id]) delete state.bookmarks[id];
    else { state.bookmarks[id] = true; VW.scheduleSrs(id); }
    save(); return !!state.bookmarks[id];
  };
  VW.isBookmarked = id => !!state.bookmarks[id];
  VW.bookmarkCount = () => Object.keys(state.bookmarks).length;

  const BOX_DAYS = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 16 };
  VW.scheduleSrs = function (id, box) {
    box = box || 1;
    state.srs[id] = { box, due: new Date(Date.now() + BOX_DAYS[box] * 864e5).toISOString().slice(0, 10) };
    save();
  };
  VW.reviewSrs = function (id, remembered) {
    const cur = state.srs[id] || { box: 1 };
    VW.scheduleSrs(id, remembered ? Math.min(5, cur.box + 1) : 1);
    VW.addXp(remembered ? 8 : 3); VW.bumpActivity(1); VW.touchStreak();
  };
  VW.dueReviews = function () { const t = today(); return Object.keys(state.srs).filter(id => state.srs[id].due <= t); };

  VW.wordById = id => VW.ALL_WORDS.find(w => w.id === id);

  /* ---------- active book (Book 5 / Book 6) ---------- */
  VW.book = function () {
    let id = 'book6';
    try { id = localStorage.getItem('vw_book') || 'book6'; } catch (e) {}
    return (VW.BOOKS && VW.BOOKS[id]) || VW.BOOK6;
  };
  VW.setBook = function (id) {
    if (VW.BOOKS && VW.BOOKS[id]) { try { localStorage.setItem('vw_book', id); localStorage.setItem('vw_active', id); } catch (e) {} }
    return VW.book();
  };
  /* the LAST book the user opened — an Essential book id ('book1'..'book6') or 'dest-b1' (Destination) */
  VW.setActive = function (id) { try { localStorage.setItem('vw_active', id); } catch (e) {} };
  VW.activeBookId = function () { try { return localStorage.getItem('vw_active') || localStorage.getItem('vw_book') || 'book6'; } catch (e) { return 'book6'; } };
  VW.isDestActive = function () { return VW.activeBookId() === 'dest-b1'; };
  VW.studyHref = function () { return VW.isDestActive() ? 'destination.html' : 'study.html'; };
  VW.unitById = function (id) {
    const books = Object.keys(VW.BOOKS || {}).map(k => VW.BOOKS[k]).filter(Boolean);
    for (let i = 0; i < books.length; i++) {
      if (books[i]) { const u = books[i].units.find(u => u.id === id); if (u) return u; }
    }
    return null;
  };

  /* ---------- leaderboard (real users, via secure RPC) ---------- */
  VW.leaderboard = async function (n) {
    try {
      const { data, error } = await sb.rpc('get_leaderboard', { limit_n: n || 10 });
      if (error) throw error;
      return data || [];
    } catch (e) { console.error('leaderboard failed', e); return []; }
  };
  VW.myRank = async function () {
    try {
      const { data, error } = await sb.rpc('my_leaderboard_rank');
      if (error) throw error;
      return data;
    } catch (e) { console.error('myRank failed', e); return null; }
  };

  /* ---------- appearance: theme + font (monochrome, no accent colours) ---------- */
  const FONTS = {
    default: "'Inter', system-ui, sans-serif",
    inter:   "'Inter', system-ui, sans-serif",
    system:  "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    serif:   "'Lora', Georgia, 'Times New Roman', serif",
    rounded: "'Nunito', 'Segoe UI', sans-serif",
    montserrat: "'Montserrat', system-ui, sans-serif"
  };
  // exposed for the settings UI (nav.js)
  VW.PREFS = {
    fonts: [['default', 'Inter'], ['system', 'System'], ['serif', 'Lora'], ['rounded', 'Nunito'], ['montserrat', 'Montserrat']],
    fontStacks: FONTS,
    fabs: [['round', 'Round'], ['full', 'Full'], ['off', 'Off']]
  };
  const FAB_MODES = ['round', 'full', 'off'];

  function setThemeClass(t) {
    const on = t === 'dark';
    document.documentElement.classList.toggle('dark', on);
    document.body.classList.toggle('dark', on);
  }
  function setFontVar(f) {
    const s = document.documentElement.style;
    if (!f || f === 'default' || !FONTS[f]) {
      s.removeProperty('--sans'); s.removeProperty('--serif'); s.removeProperty('--mono');
    } else {
      // a chosen font replaces EVERY text style across the whole UI
      s.setProperty('--sans', FONTS[f]); s.setProperty('--serif', FONTS[f]); s.setProperty('--mono', FONTS[f]);
    }
  }
  function markActive(attr, val) {
    document.querySelectorAll('[' + attr + ']').forEach(b => b.classList.toggle('active', b.getAttribute(attr) === val));
  }

  VW.applyTheme = function (t) {
    t = t === 'dark' ? 'dark' : 'light';
    setThemeClass(t);
    try { localStorage.setItem('vw_theme', t); } catch (e) {}   // cache for instant paint next load
    if (state) { state.theme = t; save(); }
    markActive('data-theme-val', t);
    if (VW.renderFab) VW.renderFab();   // swap the floating logo (dark/light) live
  };
  VW.applyFont = function (f) {
    f = FONTS[f] ? f : 'default';
    setFontVar(f);
    try { localStorage.setItem('vw_font', f); } catch (e) {}
    if (state) { state.font = f; save(); }
    markActive('data-font-val', f);
  };
  // Flamona floating-assistant button mode: 'round' | 'full' | 'off'
  VW.applyFab = function (m) {
    m = FAB_MODES.indexOf(m) >= 0 ? m : 'round';
    try { localStorage.setItem('vw_fab', m); } catch (e) {}
    if (state) state.fab = m;
    markActive('data-fab-val', m);
    if (VW.renderFab) VW.renderFab();
  };
  VW.fabMode = function () {
    const s = state || {};
    return s.fab || localStorage.getItem('vw_fab') || 'round';
  };

  // apply current prefs without persisting (used on every page load)
  VW.initTheme = function () {
    const s = state || {};
    const t = s.theme || localStorage.getItem('vw_theme') || 'light';
    const f = s.font || localStorage.getItem('vw_font') || 'default';
    setThemeClass(t); setFontVar(f);
    VW.refreshPrefsUI();
    if (VW.renderFab) VW.renderFab();
  };
  // re-sync the settings panel's active highlights with current state
  VW.refreshPrefsUI = function () {
    const s = state || {};
    markActive('data-theme-val', s.theme || 'light');
    markActive('data-font-val', s.font || 'default');
    markActive('data-fab-val', s.fab || localStorage.getItem('vw_fab') || 'round');
  };

  /* ---------- audio: browser speech with ONE pinned voice ----------
     Google TTS is blocked on many networks (gives no sound), so we use the
     browser's built-in speech and lock onto a single English voice. This is
     always audible and never switches voices. */
  let _vwVoice = null;

  function _pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    if (!voices.length) return null;
    const prefer = [
      'Google US English', 'Google UK English Female',
      'Microsoft Aria Online (Natural) - English (United States)',
      'Microsoft Zira - English (United States)',
      'Microsoft David - English (United States)', 'Samantha'
    ];
    for (let i = 0; i < prefer.length; i++) {
      const v = voices.find(x => x.name === prefer[i]);
      if (v) return v;
    }
    return voices.find(v => /^en[-_]?US/i.test(v.lang))
        || voices.find(v => /^en/i.test(v.lang))
        || voices[0];
  }
  function _ensureVoice() { if (!_vwVoice) _vwVoice = _pickVoice(); return _vwVoice; }
  if ('speechSynthesis' in window) {
    _ensureVoice();
    // voices often load asynchronously — pin once they arrive
    window.speechSynthesis.onvoiceschanged = function () { _vwVoice = _pickVoice() || _vwVoice; };
  }

    /* Flow: play from the DATABASE first (public Storage). If a word has no audio
     yet, the `pronounce` edge function generates it with ElevenLabs, saves it to
     the DB, and returns the URL — so every later play comes straight from the DB.
     Browser speech is only a last-resort fallback. */
  const _audioCache = {};
  function pronounce(word, btn) {
    try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
    document.querySelectorAll('.speaking').forEach(b => b.classList.remove('speaking'));
    if (btn) btn.classList.add('speaking');
    const clear = () => { if (btn) btn.classList.remove('speaking'); };
    const key = (word || '').trim().toLowerCase();
    if (!key) { clear(); return; }

    function speak() {
      if (!('speechSynthesis' in window)) { clear(); return; }
      const u = new SpeechSynthesisUtterance(word);
      const v = _ensureVoice();
      if (v) { u.voice = v; u.lang = v.lang; } else { u.lang = 'en-US'; }
      u.rate = 0.92; u.onend = clear; u.onerror = clear;
      window.speechSynthesis.speak(u);
    }
    function playUrl(url, onFail) {
      let a; try { a = new Audio(url); } catch (e) { onFail(); return; }
      a.onended = clear; a.onerror = function () { onFail(); };
      const p = a.play(); if (p && p.catch) p.catch(function () { onFail(); });
    }
    function generate() {
      sb.functions.invoke('pronounce', { body: { word: word } })
        .then(function (res) { const d = res && res.data; if (!(res && res.error) && d && d.url) { _audioCache[key] = d.url; playUrl(d.url, speak); } else speak(); })
        .catch(function () { speak(); });
    }

    if (_audioCache[key]) { playUrl(_audioCache[key], speak); return; }
    // ask the backend: it returns the DB-cached audio (new voice), or generates it with ElevenLabs and saves it
    generate();
  }

  VW.pronounce = pronounce;

  /* ---------- text helpers ---------- */
  VW.esc = s => (s == null ? '' : String(s)).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));
  // fold for search: lowercase + drop every apostrophe variant so "oquv" matches "o'quv", "oʻquv", etc.
  VW.fold = s => (s == null ? '' : String(s)).toLowerCase().replace(/['`´ʻʼ‘’]/g, '');
  VW.highlight = function (text, q) { const safe = VW.esc(text); if (!q) return safe; const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'); return safe.replace(re, '<mark>$1</mark>'); };
  VW.exBold = function (text, word) { const safe = VW.esc(text); const base = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); const re = new RegExp('\\b(' + base + '(?:s|es|ed|d|ing|ises|ised)?)\\b', 'gi'); return safe.replace(re, '<b>$1</b>'); };
  VW.posGroup = function (pos) { if (!pos) return 'phrase'; const p = pos.toLowerCase(); if (p.includes('noun')) return 'noun'; if (p.includes('adj')) return 'adjective'; if (p.includes('adverb')) return 'adverb'; if (p.includes('verb')) return 'verb'; return 'phrase'; };
  VW.wordOfDay = function () { const seed = parseInt(today().replace(/-/g, ''), 10); const pool = VW.ALL_WORDS.filter(w => w.bookId === 'book6'); const list = pool.length ? pool : VW.ALL_WORDS; return list[seed % list.length]; };
  VW.speakerSvg = (s) => '<svg viewBox="0 0 24 24" width="' + (s || 12) + '" height="' + (s || 12) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>';
  VW.lockSvg = (s) => '<svg viewBox="0 0 24 24" width="' + (s || 13) + '" height="' + (s || 13) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';

  /* ---------- invite rewards: ?ref=<username> saved on auth.html, claimed here after sign-in.
     5 signups (free — no payment needed) = 1 month of Pro for the referrer, automatic. ---------- */
  (async function () {
    try {
      const code = localStorage.getItem('vw_ref');
      if (!code) return;
      if (VW.ready) await VW.ready;
      const s = await sb.auth.getSession();
      if (!(s && s.data && s.data.session)) return;   // not signed in yet — keep for the next page load
      const r = await sb.rpc('claim_invite', { p_ref: code });
      // success or a permanent error (self / not found / already claimed / account too old) — stop retrying
      if (!r.error) localStorage.removeItem('vw_ref');
    } catch (e) { /* network — retry next load */ }
  })();
})(window.VW);
