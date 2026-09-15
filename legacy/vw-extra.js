/* Flamona — feature engine (load AFTER vw.js on every page).
   Self-contained: injects its own CSS + DOM. Adds activity log, mistakes,
   stats, achievements, search/command-palette, confetti, sound, toasts.
   No DB migration needed — new per-user data lives in localStorage. */
window.VW = window.VW || {};
(function (VW) {
  'use strict';
  if (VW._extra) return; VW._extra = true;

  /* ---------- tiny localStorage helpers ---------- */
  const ls = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    getJSON(k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } },
    setJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  // local-timezone day key (YYYY-MM-DD) — toISOString() is UTC and shifts the
  // date for UTC+ timezones, which made today's activity land on the wrong cell
  const dayKey = function (d) { d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  VW.dayKey = dayKey;
  const today = () => dayKey();
  const esc = VW.esc || (s => (s || ''));

  /* ============================================================
     1) ACTIVITY LOG  (per-day count of words learned)
     ============================================================ */
  VW.logActivity = function (n) { if (VW.bumpActivity) { VW.bumpActivity(n || 1); if (VW.save) VW.save(); } else { n = n || 1; const m = ls.getJSON('vw_activity', {}); m[today()] = (m[today()] || 0) + n; ls.setJSON('vw_activity', m); } };
  // real, cloud-backed daily activity (user_state.activity); legacy localStorage kept only as a fallback
  VW.activityMap = () => (VW.state && VW.state.activity && typeof VW.state.activity === 'object' && Object.keys(VW.state.activity).length) ? VW.state.activity : ls.getJSON('vw_activity', {});
  VW.activityTotal = () => { const m = VW.activityMap(); return Object.keys(m).reduce((a, k) => a + m[k], 0); };
  VW.activityStreak = function () {
    const m = VW.activityMap(); let s = 0; const d = new Date();
    for (;;) { const k = dayKey(d); if (m[k]) { s++; d.setDate(d.getDate() - 1); } else { break; } }
    return s;
  };
  VW.activityBestDay = function () { const m = VW.activityMap(); return Object.keys(m).reduce((a, k) => Math.max(a, m[k] || 0), 0); };
  VW.activityLongestStreak = function () {
    const m = VW.activityMap(); const days = Object.keys(m).filter(k => m[k] > 0).sort();
    if (!days.length) return 0;
    let best = 1, cur = 1;
    for (let i = 1; i < days.length; i++) {
      const p = new Date(days[i - 1]); p.setDate(p.getDate() + 1);
      if (p.toISOString().slice(0, 10) === days[i]) { cur++; if (cur > best) best = cur; } else cur = 1;
    }
    return best;
  };
  VW.testModesCompletedUnits = function () {
    try { const d = JSON.parse(localStorage.getItem('vw_testdone') || '{}'); return Object.keys(d).filter(u => ['choose', 'type', 'listen'].every(m => d[u] && d[u][m])).length; } catch (e) { return 0; }
  };
  // wrap markStudied so learning a word logs daily activity (once)
  const _ms = VW.markStudied;
  if (typeof _ms === 'function' && !_ms._wrapped) {
    VW.markStudied = function (id) { const had = VW.isStudied ? VW.isStudied(id) : false; _ms.call(VW, id); if (!had) { VW.logActivity(1); VW.clearMistake(id); VW._checkAchievements(); } };
    VW.markStudied._wrapped = true;
  }
  // wrap markKnown too — quiz-learned words must also show up in the Activity heatmap
  const _mk = VW.markKnown;
  if (typeof _mk === 'function' && !_mk._wrapped) {
    VW.markKnown = function (id) { const had = VW.isStudied ? VW.isStudied(id) : false; _mk.call(VW, id); if (!had) { VW.logActivity(1); VW.clearMistake(id); VW._checkAchievements(); } };
    VW.markKnown._wrapped = true;
  }

  /* ============================================================
     2) MISTAKES  (words answered wrong — for targeted review)
     ============================================================ */
  VW.recordMistake = function (id) { const m = ls.getJSON('vw_mistakes', {}); m[id] = (m[id] || 0) + 1; ls.setJSON('vw_mistakes', m); };
  VW.clearMistake = function (id) { const m = ls.getJSON('vw_mistakes', {}); if (m[id]) { delete m[id]; ls.setJSON('vw_mistakes', m); } };
  VW.mistakeIds = () => Object.keys(ls.getJSON('vw_mistakes', {}));
  VW.mistakeCount = () => VW.mistakeIds().length;

  /* ============================================================
     3) STATS  (answer accuracy + tests passed)
     ============================================================ */
  VW.recordAnswer = function (ok, mode) { const s = ls.getJSON('vw_stats', { right: 0, wrong: 0, tests: 0 }); ok ? s.right++ : s.wrong++; ls.setJSON('vw_stats', s); if (VW.recordAnswerStat) VW.recordAnswerStat(ok, mode); };
  VW.recordTestPass = function () { const s = ls.getJSON('vw_stats', { right: 0, wrong: 0, tests: 0 }); s.tests = (s.tests || 0) + 1; ls.setJSON('vw_stats', s); };
  VW.stats = function () { const s = ls.getJSON('vw_stats', { right: 0, wrong: 0, tests: 0 }); const tot = s.right + s.wrong; s.total = tot; s.accuracy = tot ? Math.round(s.right / tot * 100) : 0; return s; };

  /* ============================================================
     4) ACHIEVEMENTS  (derived from state — with unlock toasts)
     ============================================================ */
  VW.achievements = function () {
    const learned = VW.studiedCount ? VW.studiedCount() : 0;
    const totalWords = (VW.ALL_WORDS || []).length || 800;
    const longest = VW.activityLongestStreak();
    const lvl = VW.level ? VW.level() : 1;
    const st = VW.stats();
    const saved = VW.bookmarkCount ? VW.bookmarkCount() : 0;
    const best = VW.activityBestDay();
    const tri = VW.testModesCompletedUnits();
    const def = [
      ['first', 'First steps', 'Learn your first word', '✦', learned >= 1, learned / 1],
      ['fifty', 'Warming up', 'Learn 50 words', '✺', learned >= 50, learned / 50],
      ['twohundred', 'Dedicated', 'Learn 200 words', '◆', learned >= 200, learned / 200],
      ['fivehundred', 'Word master', 'Learn 500 words', '✸', learned >= 500, learned / 500],
      ['completionist', 'Completionist', 'Learn every word (' + totalWords + ')', '♛', learned >= totalWords, learned / totalWords],
      ['streak7', 'On fire', 'Reach a 7-day streak', '✷', longest >= 7, longest / 7],
      ['streak30', 'Unstoppable', 'Reach a 30-day streak', '★', longest >= 30, longest / 30],
      ['streak100', 'Iron will', 'Reach a 100-day streak', '✪', longest >= 100, longest / 100],
      ['lvl10', 'Veteran', 'Reach level 10', '⬆', lvl >= 10, lvl / 10],
      ['lvl25', 'Legend', 'Reach level 25', '♕', lvl >= 25, lvl / 25],
      ['acc95', 'Sharpshooter', '95%+ accuracy over 100+ answers', '◎', (st.total >= 100 && st.accuracy >= 95), st.total >= 100 ? st.accuracy / 95 : st.total / 100],
      ['saved30', 'Curator', 'Save 30 words', '☆', saved >= 30, saved / 30],
      ['tests20', 'Battle-tested', 'Pass 20 unit tests', '✓', (st.tests || 0) >= 20, (st.tests || 0) / 20],
      ['marathon', 'Marathon', 'Learn 50 words in a single day', '⚡', best >= 50, best / 50],
      ['triple', 'Triple threat', 'Finish all 3 test modes on 5 units', '◧', tri >= 5, tri / 5]
    ];
    return def.map(a => ({ id: a[0], name: a[1], desc: a[2], icon: a[3], earned: !!a[4], progress: Math.max(0, Math.min(1, a[5] || 0)) }));
  };
  VW.achievementsEarned = () => VW.achievements().filter(a => a.earned).length;
  // fire a toast the first time each badge is unlocked
  VW._checkAchievements = function () {
    const seen = ls.getJSON('vw_ach_seen', {});
    let changed = false;
    VW.achievements().forEach(a => {
      if (a.earned && !seen[a.id]) { seen[a.id] = 1; changed = true; setTimeout(() => VW.toast('Achievement unlocked — ' + a.name, { icon: a.icon, type: 'ok', ms: 3200 }), 250); }
    });
    if (changed) ls.setJSON('vw_ach_seen', seen);
  };

  /* ============================================================
     5) SEARCH  (across every word in every book)
     ============================================================ */
  const fold = s => VW.fold ? VW.fold(s) : (s == null ? '' : String(s)).toLowerCase();
  VW.searchWords = function (q, limit) {
    const qf = fold(q); if (!qf) return [];
    const all = VW.ALL_WORDS || []; const out = [];
    for (let i = 0; i < all.length; i++) {
      const w = all[i];
      if (fold(w.word).indexOf(qf) >= 0 || fold(w.en).indexOf(qf) >= 0 || fold(w.uz).indexOf(qf) >= 0) {
        out.push(w); if (out.length >= (limit || 40)) break;
      }
    }
    return out;
  };

  /* ============================================================
     6) SOUND FX  (WebAudio blips, user-toggleable)
     ============================================================ */
  let _ac = null;
  VW.soundOn = () => ls.get('vw_sound', 'on') !== 'off';
  VW.setSound = on => ls.set('vw_sound', on ? 'on' : 'off');
  VW.sfx = function (type) {
    if (!VW.soundOn()) return;
    try {
      _ac = _ac || new (window.AudioContext || window.webkitAudioContext)();
      if (_ac.state === 'suspended') _ac.resume();
      const t = _ac.currentTime;
      const notes = type === 'correct' ? [523.25, 783.99] : type === 'wrong' ? [196, 164.8] : type === 'complete' ? [523.25, 659.25, 783.99, 1046.5] : [440];
      notes.forEach((f, i) => {
        const o = _ac.createOscillator(), g = _ac.createGain(), s = t + i * 0.09;
        o.type = type === 'wrong' ? 'sawtooth' : 'sine'; o.frequency.value = f;
        o.connect(g); g.connect(_ac.destination);
        g.gain.setValueAtTime(0.0001, s);
        g.gain.exponentialRampToValueAtTime(0.16, s + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, s + 0.2);
        o.start(s); o.stop(s + 0.22);
      });
    } catch (e) {}
  };

  /* ============================================================
     7) CONFETTI  (monochrome burst; respects reduced-motion)
     ============================================================ */
  VW.confetti = function (opts) {
    opts = opts || {};
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = document.createElement('canvas'); cv.className = 'vwx-confetti'; document.body.appendChild(cv);
    const ctx = cv.getContext('2d'); const dpr = Math.min(2, window.devicePixelRatio || 1); let w, h;
    function size() { w = cv.width = innerWidth * dpr; h = cv.height = innerHeight * dpr; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; }
    size();
    const N = opts.count || 150, cols = ['#111113', '#3a3a3e', '#6c6c72', '#a0a0a6', '#ffffff'];
    const ox = (opts.x != null ? opts.x : innerWidth / 2) * dpr, oy = (opts.y != null ? opts.y : innerHeight * 0.32) * dpr;
    const parts = [];
    for (let i = 0; i < N; i++) parts.push({ x: ox, y: oy, vx: (Math.random() - 0.5) * 15 * dpr, vy: (Math.random() * -15 - 4) * dpr, g: 0.34 * dpr, s: (4 + Math.random() * 6) * dpr, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.35, c: cols[i % cols.length] });
    const t0 = performance.now();
    function frame(now) {
      ctx.clearRect(0, 0, w, h); let alive = false; const life = 1 - (now - t0) / 2400;
      for (const p of parts) { p.vy += p.g; p.x += p.vx; p.y += p.vy; p.rot += p.vr; if (life > 0 && p.y < h + 40) { alive = true; ctx.save(); ctx.globalAlpha = Math.max(0, life); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore(); } }
      if (alive) requestAnimationFrame(frame); else cv.remove();
    }
    requestAnimationFrame(frame);
  };

  /* ============================================================
     8) TOASTS
     ============================================================ */
  VW.toast = function (msg, opts) {
    opts = opts || {};
    let host = document.querySelector('.vwx-toasts');
    if (!host) { host = document.createElement('div'); host.className = 'vwx-toasts'; document.body.appendChild(host); }
    const el = document.createElement('div');
    el.className = 'vwx-toast' + (opts.type ? ' ' + opts.type : '');
    el.innerHTML = (opts.icon ? '<span class="i">' + opts.icon + '</span>' : '') + '<span>' + esc(msg) + '</span>';
    host.appendChild(el);
    requestAnimationFrame(() => el.classList.add('in'));
    setTimeout(() => { el.classList.remove('in'); setTimeout(() => el.remove(), 320); }, opts.ms || 2600);
  };

  /* ============================================================
     9) COMMAND PALETTE + GLOBAL SEARCH  (Ctrl/⌘+K  or  /)
     ============================================================ */
  const NAV_CMDS = [
    ['Library', 'library.html', '▦'], ['Continue studying', 'study.html', '▶'],
    ['Review (due + mistakes)', 'review.html', '↻'], ['Achievements', 'achievements.html', '★'],
    ['Progress', 'dashboard.html', '◷'], ['Saved words', 'bookmarks.html', '☆'],
    ['Quiz', 'quiz.html', '?'], ['Articles', 'articles.html', '◫'], ['Profile', 'profile.html', '◴']
  ];
  let pal, palInput, palResults, palSel = 0, palItems = [];
  function buildPalette() {
    if (pal) return;
    pal = document.createElement('div'); pal.className = 'vwx-pal'; pal.innerHTML =
      '<div class="vwx-pal-box" role="dialog" aria-label="Command palette">' +
      '<input class="vwx-pal-input" placeholder="Search words, people, or jump to a page…" aria-label="Search">' +
      '<div class="vwx-pal-results"></div>' +
      '<div class="vwx-pal-foot"><span><b>↑↓</b> move · <b>↵</b> open · <b>esc</b> close</span><span>Flamona</span></div></div>';
    document.body.appendChild(pal);
    palInput = pal.querySelector('.vwx-pal-input');
    palResults = pal.querySelector('.vwx-pal-results');
    pal.addEventListener('click', e => { if (e.target === pal) closePalette(); });
    palInput.addEventListener('input', renderPalette);
    palInput.addEventListener('keydown', palKeys);
  }
  function openPalette() {
    buildPalette(); pal.classList.add('open'); document.body.style.overflow = 'hidden';
    palInput.value = ''; renderPalette(); setTimeout(() => palInput.focus(), 20);
  }
  function closePalette() { if (pal) { pal.classList.remove('open'); document.body.style.overflow = ''; } }
  let palPeople = [], palQ = '';
  function renderPalette() {
    const q = palInput.value.trim(); palQ = q;
    paintPalette(q);
    if (q && VW.searchUsers) {
      const reqQ = q;
      VW.searchUsers(q).then(function (list) { if (palQ === reqQ) { palPeople = list || []; paintPalette(q); } });
    } else { palPeople = []; }
  }
  function paintPalette(q) {
    palSel = 0; palItems = [];
    const words = q ? VW.searchWords(q, 6) : [];
    const people = q ? (palPeople || []) : [];
    const cmds = NAV_CMDS.filter(c => !q || c[0].toLowerCase().indexOf(q.toLowerCase()) >= 0);
    words.forEach(w => palItems.push({ type: 'word', w }));
    people.forEach(u => palItems.push({ type: 'user', u }));
    cmds.forEach(c => palItems.push({ type: 'nav', c }));
    let h2 = ''; let idx = 0; let wW = false, wP = false, wN = false;
    palItems.forEach(function (it) {
      if (it.type === 'word' && !wW) { h2 += '<div class="vwx-pal-grp">Words</div>'; wW = true; }
      if (it.type === 'user' && !wP) { h2 += '<div class="vwx-pal-grp">People</div>'; wP = true; }
      if (it.type === 'nav' && !wN) { h2 += '<div class="vwx-pal-grp">Go to</div>'; wN = true; }
      if (it.type === 'word') {
        h2 += '<button class="vwx-pal-item" data-i="' + idx + '"><span class="ic">' + VW.speakerSvg(13) + '</span><span class="tx"><b>' + esc(it.w.word) + '</b><small>' + esc((it.w.en || '').slice(0, 60)) + '</small></span><span class="kbd">↵</span></button>';
      } else if (it.type === 'user') {
        const u = it.u; const init = esc((u.name || u.username || 'U').charAt(0).toUpperCase());
        const av = u.avatar_url ? '<img src="' + esc(u.avatar_url) + '" alt="" style="width:100%;height:100%;object-fit:cover">' : init;
        h2 += '<button class="vwx-pal-item" data-i="' + idx + '"><span class="ic" style="border-radius:50%;overflow:hidden;background:var(--ink);color:var(--accent-inv);font-weight:700">' + av + '</span><span class="tx"><b>' + esc(u.name || u.username) + '</b><small>@' + esc(u.username) + '</small></span><span class="kbd">↵</span></button>';
      } else {
        h2 += '<button class="vwx-pal-item" data-i="' + idx + '"><span class="ic">' + it.c[2] + '</span><span class="tx"><b>' + esc(it.c[0]) + '</b></span><span class="kbd">↵</span></button>';
      }
      idx++;
    });
    palResults.innerHTML = h2 || '<div class="vwx-pal-empty">No matches.</div>';
    palResults.querySelectorAll('.vwx-pal-item').forEach(b => {
      b.addEventListener('click', () => runPalItem(parseInt(b.dataset.i, 10)));
      b.addEventListener('mousemove', () => { palSel = parseInt(b.dataset.i, 10); paintSel(); });
    });
    paintSel();
  }
  function paintSel() { palResults.querySelectorAll('.vwx-pal-item').forEach((b, i) => b.classList.toggle('sel', i === palSel)); }
  function runPalItem(i) {
    const it = palItems[i]; if (!it) return;
    if (it.type === 'nav') { location.href = it.c[1]; }
    else if (it.type === 'user') { location.href = VW.profileHref ? VW.profileHref(it.u.username) : ('u.html?u=' + encodeURIComponent(it.u.username)); }
    else { // a word — pronounce + go to its unit
      VW.pronounce(it.w.word);
      const u = (VW.unitById && it.w.unitId) ? it.w.unitId : null;
      const book = it.w.bookId || 'book6';
      setTimeout(() => { location.href = 'study.html?book=' + book + (it.w.unitId ? '&unit=' + it.w.unitId : ''); }, 120);
    }
  }
  function palKeys(e) {
    if (e.key === 'Escape') { closePalette(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); palSel = Math.min(palItems.length - 1, palSel + 1); paintSel(); ensureVisible(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); palSel = Math.max(0, palSel - 1); paintSel(); ensureVisible(); }
    else if (e.key === 'Enter') { e.preventDefault(); runPalItem(palSel); }
  }
  function ensureVisible() { const el = palResults.querySelectorAll('.vwx-pal-item')[palSel]; if (el) el.scrollIntoView({ block: 'nearest' }); }
  VW.openPalette = openPalette;

  /* ---- people-only search overlay (the nav magnifier) ---- */
  let ppl, pplInput, pplResults, pplSel = 0, pplItems = [], pplT = null;
  function buildPeople() {
    if (ppl) return;
    ppl = document.createElement('div'); ppl.className = 'vwx-pal'; ppl.innerHTML =
      '<div class="vwx-pal-box" role="dialog" aria-label="Find people">' +
      '<input class="vwx-pal-input" placeholder="Search people by username or name…" aria-label="Search people">' +
      '<div class="vwx-pal-results"></div>' +
      '<div class="vwx-pal-foot"><span><b>↑↓</b> move · <b>↵</b> open · <b>esc</b> close</span><span>People</span></div></div>';
    document.body.appendChild(ppl);
    pplInput = ppl.querySelector('.vwx-pal-input');
    pplResults = ppl.querySelector('.vwx-pal-results');
    ppl.addEventListener('click', e => { if (e.target === ppl) closePeople(); });
    pplInput.addEventListener('input', () => { clearTimeout(pplT); pplT = setTimeout(renderPeople, 250); });
    pplInput.addEventListener('keydown', pplKeys);
  }
  function openPeople() { buildPeople(); ppl.classList.add('open'); document.body.style.overflow = 'hidden'; pplInput.value = ''; renderPeople(); setTimeout(() => pplInput.focus(), 20); }
  function closePeople() { if (ppl) { ppl.classList.remove('open'); document.body.style.overflow = ''; } }
  async function renderPeople() {
    const q = pplInput.value.trim(); pplSel = 0;
    pplResults.innerHTML = '<div class="vwx-pal-grp">' + (q ? 'People' : 'Popular learners') + '</div><div class="vwx-pal-empty">Searching…</div>';
    const list = q ? await VW.searchUsers(q) : (VW.topUsers ? await VW.topUsers() : []);
    if (pplInput.value.trim() !== q) return;
    pplItems = list || [];
    if (!pplItems.length) { pplResults.innerHTML = '<div class="vwx-pal-empty">' + (q ? 'No people found.' : 'No public learners yet.') + '</div>'; return; }
    let h = '<div class="vwx-pal-grp">' + (q ? 'People' : 'Popular learners') + '</div>';
    pplItems.forEach((u, i) => {
      const init = esc((u.name || u.username || 'U').charAt(0).toUpperCase());
      const av = u.avatar_url ? '<img src="' + esc(u.avatar_url) + '" alt="" style="width:100%;height:100%;object-fit:cover">' : init;
      const on = VW.isOnline && VW.isOnline(u.last_seen);
      const lvl = Math.floor(Math.sqrt((u.xp || 0) / 50)) + 1;
      h += '<button class="vwx-pal-item" data-i="' + i + '"><span class="ic" style="border-radius:50%;overflow:hidden;background:var(--ink);color:var(--accent-inv);font-weight:700;position:relative">' + av + (on ? '<i style="position:absolute;right:-1px;bottom:-1px;width:9px;height:9px;border-radius:50%;background:#3c9a5f;border:2px solid var(--bg2)"></i>' : '') + '</span><span class="tx"><b>' + esc(u.name || u.username) + '</b><small>@' + esc(u.username) + ' · Lvl ' + lvl + (on ? ' · Online' : '') + '</small></span><span class="kbd">↵</span></button>';
    });
    pplResults.innerHTML = h;
    pplResults.querySelectorAll('.vwx-pal-item').forEach(b => {
      b.addEventListener('click', () => runPpl(parseInt(b.dataset.i, 10)));
      b.addEventListener('mousemove', () => { pplSel = parseInt(b.dataset.i, 10); paintPpl(); });
    });
    paintPpl();
  }
  function paintPpl() { pplResults.querySelectorAll('.vwx-pal-item').forEach((b, i) => b.classList.toggle('sel', i === pplSel)); }
  function runPpl(i) { const u = pplItems[i]; if (!u) return; location.href = VW.profileHref ? VW.profileHref(u.username) : ('u.html?u=' + encodeURIComponent(u.username)); }
  function pplKeys(e) {
    if (e.key === 'Escape') { closePeople(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); pplSel = Math.min(pplItems.length - 1, pplSel + 1); paintPpl(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); pplSel = Math.max(0, pplSel - 1); paintPpl(); }
    else if (e.key === 'Enter') { e.preventDefault(); runPpl(pplSel); }
  }
  VW.openPeople = openPeople;

  document.addEventListener('keydown', function (e) {
    const k = e.key;
    if ((e.metaKey || e.ctrlKey) && (k === 'k' || k === 'K')) { e.preventDefault(); pal && pal.classList.contains('open') ? closePalette() : openPalette(); return; }
    const tag = (e.target && e.target.tagName) || '';
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(tag) || (e.target && e.target.isContentEditable);
    if (k === '/' && !typing && !(pal && pal.classList.contains('open'))) { e.preventDefault(); openPalette(); }
  });

  /* ============================================================
     TRIAL GATE  (7-day free trial, then a blocking paywall)
     ============================================================ */
  const GATED = ['study.html', 'library.html', 'dashboard.html', 'quiz.html', 'review.html', 'bookmarks.html', 'achievements.html', 'destination.html'];
  function curFile() { return location.pathname.split('/').pop() || 'index.html'; }
  function showPaywall() {
    if (document.getElementById('vwx-paywall')) return;
    const el = document.createElement('div'); el.id = 'vwx-paywall'; el.className = 'vwx-paywall';
    el.innerHTML =
      '<div class="vwx-pw-box">' +
        '<div class="vwx-pw-ic">' + (VW.lockSvg ? VW.lockSvg(30) : '🔒') + '</div>' +
        '<h2>Your free trial has ended</h2>' +
        '<p>Your 7-day free trial is over. Update your payment to keep learning — the full library, every test mode and spaced review.</p>' +
        '<div class="vwx-pw-plans">' +
          '<div><b>Standard</b><span>30 000 so\'m / oy</span></div>' +
          '<div><b>Ultra</b><span>70 000 so\'m / oy</span></div>' +
        '</div>' +
        '<a class="vwx-pw-btn" href="pricing.html">Update payment →</a>' +
        '<div class="vwx-pw-foot"><a href="profile.html">Account</a> · <a href="#" id="vwxLogout">Log out</a></div>' +
      '</div>';
    document.body.appendChild(el);
    document.documentElement.style.overflow = 'hidden';
    const lo = document.getElementById('vwxLogout');
    if (lo) lo.addEventListener('click', async function (e) { e.preventDefault(); try { if (VW.auth) await VW.auth.logout(); } catch (x) {} location.href = 'index.html'; });
  }
  function showTrialPill(daysLeft) {
    if (document.getElementById('vwx-trial')) return;
    const b = document.createElement('div'); b.id = 'vwx-trial'; b.className = 'vwx-trial';
    b.innerHTML = '<span>Free trial · <b>' + daysLeft + ' day' + (daysLeft === 1 ? '' : 's') + '</b> left</span><a href="pricing.html">Upgrade</a>';
    document.body.appendChild(b);
  }
  function showBanned(kind) {
    if (document.getElementById('vwx-paywall')) return;
    const el = document.createElement('div'); el.id = 'vwx-paywall'; el.className = 'vwx-paywall';
    const msg = kind === 'device'
      ? 'This device was blocked because more than one account was registered on it. If you believe this is a mistake, contact @FlamonaAdmin on Telegram.'
      : 'Your account has been suspended. If you believe this is a mistake, contact @FlamonaAdmin on Telegram.';
    el.innerHTML =
      '<div class="vwx-pw-box">' +
        '<div class="vwx-pw-ic">' + (VW.lockSvg ? VW.lockSvg(30) : '🔒') + '</div>' +
        '<h2>' + (kind === 'device' ? 'Device blocked' : 'Account suspended') + '</h2>' +
        '<p>' + msg + '</p>' +
        '<a class="vwx-pw-btn" href="https://t.me/FlamonaAdmin" target="_blank" rel="noopener">Contact @FlamonaAdmin →</a>' +
        '<div class="vwx-pw-foot"><a href="#" id="vwxLogout">Log out</a></div>' +
      '</div>';
    document.body.appendChild(el);
    document.documentElement.style.overflow = 'hidden';
    const lo = document.getElementById('vwxLogout');
    if (lo) lo.addEventListener('click', async function (e) { e.preventDefault(); try { if (VW.auth) await VW.auth.logout(); } catch (x) {} location.href = 'index.html'; });
  }
  function enforceTrial() {
    if (!VW.auth || !VW.auth.current()) return;        // guests are redirected by requireAuth
    if (GATED.indexOf(curFile()) < 0) return;          // page is not gated (pricing/profile/index/auth)
    if (VW.isOwner && VW.isOwner()) return;            // owner is never gated
    if (VW.state && VW.state.banned) { showBanned('account'); return; }
    const a = VW.access ? VW.access() : { pro: true };
    if (!a.pro && a.expired) showPaywall();   // active-trial nudge handled by nav.js upgrade bar (mountUpgradeBar)
    if (VW.checkDeviceBanned) VW.checkDeviceBanned().then(function (banned) { if (banned) showBanned('device'); });
  }
  if (VW.boot) VW.boot(enforceTrial);

  /* ============================================================
     CSS  (injected once; monochrome, theme-aware via existing vars)
     ============================================================ */
  /* ============================================================
     AI upsell — the one paywall the app still has.
     Reading, listening and every word list are free; what costs money is a
     model actually running. When the server answers { error: 'ai_locked' },
     or the page already knows the user has no AI access, this is what they see.
     ============================================================ */
  const AI_PITCH = {
    /* quiz + word are free now; the keys stay so an old call site cannot crash */
    quiz:      { t: 'This part runs on AI',           s: 'Reading, listening, quizzes and word meanings are free. What you pay for is the AI that reads your own work.' },
    grading:   { t: 'AI reads what you wrote',        s: 'Write a summary or retell it in your own words, and get it back graded in seconds: understanding, vocabulary, grammar, and what to fix.' },
    word:      { t: 'This part runs on AI',           s: 'Reading, listening, quizzes and word meanings are free. What you pay for is the AI that reads your own work.' },
    advice:    { t: 'AI explains it for you',         s: 'Ask about any line you did not catch and get it broken down — meaning, structure, and why it sounds like that.' },
    transcript:{ t: 'Transcript check is graded by AI', s: 'Type out what you hear, line by line, and have every word checked against the real transcript — with the mistakes explained, not just marked.' },
    chat:      { t: 'Flamona AI is a paid feature',   s: 'Your own tutor in the corner of every page: explain a word, fix a sentence, plan a lesson, practise a dialogue.' },
    default:   { t: 'This part runs on AI',           s: 'Reading, listening, quizzes and word meanings are free. What you pay for is the AI that reads your own work — and marks it.' },
  };

  VW.aiUpsell = function (kind) {
    const p = AI_PITCH[kind] || AI_PITCH.default;
    let ov = document.getElementById('vwx-ai-up');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'vwx-ai-up'; ov.className = 'vwx-up';
      ov.innerHTML =
        '<div class="vwx-up-card" role="dialog" aria-modal="true" aria-labelledby="vwxUpT">' +
          '<div class="vwx-up-eyebrow"><span class="vwx-up-dot"></span>Flamona AI</div>' +
          '<h2 class="vwx-up-t" id="vwxUpT"></h2>' +
          '<p class="vwx-up-s"></p>' +
          '<ul class="vwx-up-list">' +
            '<li>Your summary graded in seconds — understanding, vocabulary, grammar</li>' +
            '<li>Your spoken retelling transcribed and marked</li>' +
            '<li>Transcript check: every word you type verified</li>' +
            '<li>Flamona AI chat, IELTS mock feedback, 35+ min of speaking a week</li>' +
          '</ul>' +
          '<div class="vwx-up-free">Still free, always: every book and unit, every article and video, the audio, the quizzes, the word meanings — and 8 minutes of speaking a week.</div>' +
          '<div class="vwx-up-actions">' +
            '<a class="vwx-up-cta" href="pricing.html">See the plans <span aria-hidden="true">→</span></a>' +
            '<button class="vwx-up-no" type="button">Not now</button>' +
          '</div>' +
          '<div class="vwx-up-price">from <b>38 000</b> so‘m / month · cancel anytime</div>' +
        '</div>';
      document.body.appendChild(ov);
      const close = function () { ov.classList.remove('in'); setTimeout(function () { ov.style.display = 'none'; }, 200); };
      ov.addEventListener('click', function (e) { if (e.target === ov || e.target.closest('.vwx-up-no')) close(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && ov.classList.contains('in')) close(); });
    }
    ov.querySelector('.vwx-up-t').textContent = p.t;
    ov.querySelector('.vwx-up-s').textContent = p.s;
    ov.style.display = 'flex';
    requestAnimationFrame(function () { ov.classList.add('in'); });
    return true;
  };

  /* Does this account have AI? Same answer as VW.hasAI(), but safe to call
     before vw.js has hydrated. Pages use it to decide before firing a request. */
  VW.aiReady = function () { try { return !!(VW.hasAI && VW.hasAI()); } catch (e) { return false; } };

  /* One-liner for every API caller: pass the response, get true if it was an
     AI paywall (and the pitch is now on screen). */
  VW.aiLocked = function (res, kind) {
    if (!res || res.error !== 'ai_locked') return false;
    VW.aiUpsell(kind);
    return true;
  };

  const CSS = `
  .vwx-confetti{position:fixed;inset:0;pointer-events:none;z-index:9998}
  .vwx-toasts{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:9999;display:flex;flex-direction:column;gap:10px;align-items:center;pointer-events:none}
  .vwx-toast{display:flex;align-items:center;gap:10px;background:var(--ink,#111);color:var(--bg,#fff);padding:12px 18px;border-radius:14px;font:600 14px/1.2 var(--sans,system-ui);box-shadow:0 12px 34px rgba(0,0,0,.28);opacity:0;transform:translateY(14px) scale(.96);transition:.32s cubic-bezier(.2,.9,.3,1);max-width:90vw}
  .vwx-toast.in{opacity:1;transform:translateY(0) scale(1)}
  .vwx-toast .i{font-size:16px;display:grid;place-items:center}
  html.dark .vwx-toast{background:#f5f5f6;color:#111}
  .vwx-pal{position:fixed;inset:0;z-index:9997;background:rgba(10,10,12,.46);backdrop-filter:blur(3px);display:flex;align-items:flex-start;justify-content:center;padding:12vh 16px 16px;opacity:0;pointer-events:none;transition:opacity .18s}
  .vwx-pal.open{opacity:1;pointer-events:auto}
  .vwx-pal-box{width:min(620px,100%);background:var(--bg,#fff);border:1px solid var(--border);border-radius:18px;box-shadow:0 30px 80px rgba(0,0,0,.34);overflow:hidden;transform:translateY(-12px) scale(.98);transition:.2s cubic-bezier(.2,.9,.3,1)}
  .vwx-pal.open .vwx-pal-box{transform:none}
  .vwx-pal-input{width:100%;border:0;outline:0;background:transparent;color:var(--ink,#111);font:500 17px/1.3 var(--sans,system-ui);padding:18px 20px;border-bottom:1px solid var(--border)}
  .vwx-pal-results{max-height:46vh;overflow:auto;padding:6px}
  .vwx-pal-grp{font:700 11px/1 var(--sans,system-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--ink-muted,#888);padding:12px 12px 6px}
  .vwx-pal-item{display:flex;align-items:center;gap:12px;width:100%;text-align:left;border:0;background:transparent;color:var(--ink,#111);padding:10px 12px;border-radius:11px;cursor:pointer;font:inherit}
  .vwx-pal-item .ic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--bg2);color:var(--ink-mid,#444);flex:none}
  .vwx-pal-item .tx{display:flex;flex-direction:column;gap:1px;min-width:0;flex:1}
  .vwx-pal-item .tx b{font-size:14.5px;font-weight:600}
  .vwx-pal-item .tx small{font-size:12.5px;color:var(--ink-muted,#888);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vwx-pal-item .kbd{opacity:0;font-size:12px;color:var(--ink-muted,#888)}
  .vwx-pal-item.sel{background:var(--bg3)}
  .vwx-pal-item.sel .kbd{opacity:1}
  .vwx-pal-empty{padding:26px;text-align:center;color:var(--ink-muted,#888);font:500 14px var(--sans,system-ui)}
  .vwx-pal-foot{display:flex;justify-content:space-between;align-items:center;padding:10px 16px;border-top:1px solid var(--border);font:600 11.5px var(--sans,system-ui);color:var(--ink-muted,#999)}
  .vwx-pal-foot b{background:var(--bg2);padding:1px 6px;border-radius:6px;font-weight:700}
  .vwx-paywall{position:fixed;inset:0;z-index:10000;background:color-mix(in srgb,var(--bg,#fff) 78%,#000);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;padding:24px}
  .vwx-pw-box{max-width:430px;width:100%;text-align:center;background:var(--bg,#fff);border:1px solid var(--border);border-radius:22px;padding:34px 30px;box-shadow:0 30px 80px rgba(0,0,0,.42)}
  .vwx-pw-ic{display:flex;justify-content:center;color:var(--ink,#111)}
  .vwx-pw-box h2{font-family:var(--serif,Georgia,serif);font-size:25px;font-weight:700;margin:14px 0 10px;color:var(--ink,#111)}
  .vwx-pw-box p{font-size:14px;line-height:1.6;color:var(--ink-mid,#555);margin-bottom:20px}
  .vwx-pw-plans{display:flex;gap:12px;margin-bottom:22px}
  .vwx-pw-plans div{flex:1;border:1px solid var(--border);border-radius:13px;padding:13px}
  .vwx-pw-plans b{font-family:var(--serif,Georgia,serif);font-size:16px;display:block;color:var(--ink,#111)}
  .vwx-pw-plans span{font-family:var(--mono,monospace);font-size:10.5px;color:var(--ink-muted,#888);display:block;margin-top:3px}
  .vwx-pw-btn{display:block;background:var(--ink,#111);color:var(--accent-inv,#fff);border-radius:100px;padding:14px;font-weight:600;font-family:var(--sans,system-ui);font-size:15px}
  .vwx-pw-foot{margin-top:16px;font-family:var(--mono,monospace);font-size:11px;color:var(--ink-muted,#888)}
  .vwx-pw-foot a{color:var(--ink-muted,#888);text-decoration:underline}
  .vwx-trial{position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:90;display:flex;align-items:center;gap:12px;background:var(--ink,#111);color:var(--bg,#fff);padding:8px 8px 8px 16px;border-radius:100px;font-family:var(--sans,system-ui);font-size:13px;box-shadow:0 12px 30px rgba(0,0,0,.28)}
  html.dark .vwx-trial{background:#f5f5f6;color:#111}
  .vwx-trial a{background:rgba(127,127,127,.28);padding:6px 13px;border-radius:100px;font-weight:600;font-size:12px;color:inherit}
  @media (max-width:600px){.vwx-pal-item .kbd{display:none}}

  /* ---- AI upsell ---- */
  .vwx-up{position:fixed;inset:0;z-index:10000;display:none;align-items:center;justify-content:center;padding:22px;
    background:color-mix(in srgb,var(--ink,#111) 55%,transparent);backdrop-filter:blur(5px);opacity:0;transition:opacity .2s}
  .vwx-up.in{opacity:1}
  .vwx-up-card{width:100%;max-width:430px;background:var(--bg,#fff);color:var(--ink,#111);border:1px solid var(--line,#e6e6e8);
    border-radius:20px;padding:28px 26px 22px;box-shadow:0 30px 80px -20px rgba(0,0,0,.45);
    transform:translateY(14px) scale(.97);transition:.28s cubic-bezier(.2,.9,.3,1)}
  .vwx-up.in .vwx-up-card{transform:none}
  .vwx-up-eyebrow{display:flex;align-items:center;gap:7px;font-family:var(--mono,monospace);font-size:10.5px;
    letter-spacing:.14em;text-transform:uppercase;color:var(--ink-muted,#888)}
  .vwx-up-dot{width:7px;height:7px;border-radius:50%;background:var(--ink,#111)}
  .vwx-up-t{font-family:var(--serif,Georgia,serif);font-size:25px;font-weight:700;letter-spacing:-.01em;line-height:1.2;margin:12px 0 0}
  .vwx-up-s{font-size:14.5px;line-height:1.6;color:var(--ink-mid,#555);margin:10px 0 0}
  .vwx-up-list{list-style:none;margin:18px 0 0;padding:0;display:flex;flex-direction:column;gap:9px}
  .vwx-up-list li{position:relative;padding-left:24px;font-size:13.5px;line-height:1.45;color:var(--ink-mid,#555)}
  .vwx-up-list li:before{content:'';position:absolute;left:6px;top:6px;width:6px;height:6px;border-radius:50%;background:var(--ink,#111)}
  .vwx-up-free{margin-top:18px;padding:11px 13px;border-radius:12px;background:var(--bg2,#f6f6f7);
    font-size:12.5px;line-height:1.5;color:var(--ink-mid,#555)}
  .vwx-up-actions{display:flex;gap:9px;margin-top:20px;flex-wrap:wrap}
  .vwx-up-cta{flex:1 1 auto;text-align:center;background:var(--ink,#111);color:var(--accent-inv,#fff);text-decoration:none;
    border-radius:12px;padding:12px 18px;font-family:var(--sans,system-ui);font-size:14.5px;font-weight:600;transition:.15s}
  .vwx-up-cta:hover{transform:translateY(-1px);box-shadow:0 12px 28px -12px color-mix(in srgb,var(--ink,#111) 55%,transparent)}
  .vwx-up-no{background:none;border:1px solid var(--line,#e6e6e8);color:var(--ink-mid,#555);border-radius:12px;
    padding:12px 18px;font-family:var(--sans,system-ui);font-size:14.5px;font-weight:600;cursor:pointer;transition:.15s}
  .vwx-up-no:hover{background:var(--bg2,#f6f6f7);color:var(--ink,#111)}
  .vwx-up-price{margin-top:14px;text-align:center;font-family:var(--mono,monospace);font-size:11px;color:var(--ink-muted,#888)}`;
  function injectCSS() { if (document.getElementById('vwx-style')) return; const s = document.createElement('style'); s.id = 'vwx-style'; s.textContent = CSS; document.head.appendChild(s); }
  if (document.head) injectCSS(); else document.addEventListener('DOMContentLoaded', injectCSS);

})(window.VW);
