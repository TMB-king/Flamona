/* ============================================================
   Flamona — the teaching dashboard.

   One page, seven views, one shared pile of state. Everything the
   teacher can see or do here is a call into the database, and every
   rule about who may see or do it lives there — this file only asks
   the questions and paints the answers.

   Loaded after vw.js (the API) and teach.js (the sheet, the toast,
   the word editor and the two sheets shared with the older pages).
   ============================================================ */
VW.boot(async function () {
  VW.initTheme();
  /* This page carries its own rail, so the app's side-nav column must not
     lay itself out beside it — initTheme sets that class from the account's
     saved preference and here it would only shove the page sideways. */
  document.documentElement.classList.remove('nav-side');
  document.body.classList.remove('nav-side');
  if (!VW.requireAuth()) return;

  const $ = T.$, esc = T.esc, pct = T.pct;

  /* The database refuses a student regardless; this is so they see a
     sentence rather than an empty frame. */
  if (!VW.isTeacher()) {
    $('gate').hidden = false;
    if (VW.mountFooter) VW.mountFooter();
    return;
  }
  $('dash').hidden = false;

  /* ------------------------------------------------------------
     STATE
     ------------------------------------------------------------ */
  const S = {
    view: 'progress',
    cls: 0,                       // index into S.classes
    classes: [], materials: [], shares: {},
    overview: null, report: null,
    assignments: [], roll: [], classLoaded: null,
    groups: [], people: [], chatTab: 'groups',
    chat: null,                   // { kind:'group'|'direct', id, name, sub }
    thread: [], threadFor: null,
    vocab: { level: 'B1', count: 20, vis: 'private', image: null, busy: false, target: 'new' },
    art:   { level: 'B1', vis: 'private', id: null },
    lis:   { level: 'B1', vis: 'private', id: null },
    stopLive: null
  };
  const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
  const cur = () => S.classes[S.cls] || null;

  /* ------------------------------------------------------------
     THE RAIL
     ------------------------------------------------------------ */
  const dash = $('dash');
  let railOpen = localStorage.getItem('vw_rail') !== 'closed';
  function paintRail() {
    dash.classList.toggle('closed', !railOpen);
    try { localStorage.setItem('vw_rail', railOpen ? 'open' : 'closed'); } catch (e) {}
  }
  paintRail();
  $('railClose').addEventListener('click', () => { railOpen = false; paintRail(); });
  $('railOpen').addEventListener('click', () => { railOpen = true; paintRail(); });
  $('burger').addEventListener('click', () => dash.classList.add('rail-open'));
  $('scrim').addEventListener('click', () => dash.classList.remove('rail-open'));
  addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'b') {
      e.preventDefault(); railOpen = !railOpen; paintRail();
    }
    if (e.key === 'Escape') dash.classList.remove('rail-open');
  });

  /* ------------------------------------------------------------
     WHO IS LOOKING
     ------------------------------------------------------------ */
  const me = VW.auth.current() || {};
  function paintMe() {
    const name = (S.overview && S.overview.teacher && S.overview.teacher.name) || me.name || 'Teacher';
    const av = (S.overview && S.overview.teacher && S.overview.teacher.avatar) || me.avatar;
    $('meName').textContent = name;
    $('meAva').innerHTML = av ? '<img src="' + esc(av) + '" alt="">' : esc(T.initials(name));
  }
  paintMe();

  $('meMenu').addEventListener('click', function () {
    const dark = document.documentElement.classList.contains('dark');
    const s = T.sheet({
      title: 'Your account',
      sub: 'The rest of Flamona is still here — this page is only the teaching side of it.',
      body:
        '<div class="fields">' +
          '<div class="fr"><label>Appearance</label><div class="chips" id="thChips">' +
            '<button class="chip' + (dark ? '' : ' on') + '" data-v="light">Light</button>' +
            '<button class="chip' + (dark ? ' on' : '') + '" data-v="dark">Dark</button>' +
          '</div></div>' +
          '<div class="fr"><label>Go to</label><div class="dotline">' +
            '<a class="btn btn-ghost btn-sm" href="dashboard.html">Student side</a>' +
            '<a class="btn btn-ghost btn-sm" href="profile.html">Profile &amp; settings</a>' +
            '<a class="btn btn-ghost btn-sm" href="library.html">Library</a>' +
          '</div></div>' +
        '</div>',
      foot: '<button class="btn btn-ghost btn-sm" data-out>Sign out</button><span class="grow"></span>' +
            '<button class="btn btn-primary btn-sm" data-done>Done</button>'
    });
    T.wireChips(s.q('#thChips'), v => VW.applyTheme(v));
    s.q('[data-done]').addEventListener('click', s.close);
    s.q('[data-out]').addEventListener('click', async function () {
      await VW.auth.logout(); location.href = 'index.html';
    });
  });

  /* ------------------------------------------------------------
     THE HEADER, AND WHAT ITS TWO BUTTONS DO
     ------------------------------------------------------------ */
  const HEAD = {
    progress:  ['Teaching',  'Progress',   'Export report', 'Set homework'],
    class:     ['Teaching',  'Class',      'New class',     'Set homework'],
    chat:      ['Teaching',  'Chat',       'Mark all read', 'New group'],
    vocab:     ['Materials', 'Vocab Book', 'Add by hand',   'Generate with AI'],
    article:   ['Materials', 'Article',    'Clear the form','Deploy article'],
    listening: ['Materials', 'Listening',  'Clear the form','Deploy listening'],
    speaking:  ['Materials', 'Speaking',   'Read the plan', 'Notify me']
  };
  const ACT = {
    progress:  [exportReport,   () => setWork(null)],
    class:     [newClassSheet,  () => setWork(cur() && cur().id)],
    chat:      [markAllRead,    () => newGroupSheet()],
    vocab:     [addByHand,      () => makeBook()],
    article:   [() => resetArticle(true), () => deployArticle(true)],
    listening: [() => resetListening(true), () => deployListening()],
    speaking:  [() => T.toast('Recording, marking and a report per student — the same shape as the vocabulary work you already set.'),
                () => T.toast('Noted. You will get a message here the day it opens.')]
  };

  function paintHead() {
    const h = HEAD[S.view] || HEAD.progress;
    $('crumb').textContent = h[0];
    $('pageTitle').textContent = S.view === 'class' && cur() ? cur().name : h[1];
    $('actB').textContent = h[2];
    $('actA').textContent = h[3];
    $('actA').disabled = S.view === 'vocab' && !aiLeft();
    if (S.view === 'vocab' && !aiLeft()) $('actA').textContent = 'None left this week';
  }
  $('actB').addEventListener('click', () => { const a = ACT[S.view]; if (a) a[0](); });
  $('actA').addEventListener('click', () => { const a = ACT[S.view]; if (a) a[1](); });
  $('refreshBtn').addEventListener('click', () => { T.toast('Refreshing…'); refreshAll(); });
  $('soonBtn').addEventListener('click', () => T.toast('Noted. You will get a message here the day it opens.'));

  /* ------------------------------------------------------------
     MOVING BETWEEN VIEWS
     ------------------------------------------------------------ */
  function go(view, opts) {
    opts = opts || {};
    if (!HEAD[view]) view = 'progress';
    S.view = view;
    if (typeof opts.cls === 'number') S.cls = opts.cls;
    document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + view));
    document.querySelectorAll('.rail-row[data-view]').forEach(b => b.classList.toggle('on', b.dataset.view === view));
    $('railClassList').hidden = !(view === 'class' && S.classes.length);
    dash.classList.remove('rail-open');
    paintHead();
    if (view !== 'chat' && S.stopLive) { S.stopLive(); S.stopLive = null; }
    if (view === 'class') loadClass();
    if (view === 'chat') openChat();
    if (view === 'vocab') paintBooks();
    if (view === 'article') paintArticleSide();
    if (view === 'listening') paintListeningSide();
    try { history.replaceState(null, '', '?v=' + view + (view === 'class' && cur() ? '&class=' + cur().id : '')); } catch (e) {}
    if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  document.querySelectorAll('.rail-row[data-view]').forEach(b =>
    b.addEventListener('click', () => go(b.dataset.view)));

  /* ------------------------------------------------------------
     SEARCH — one box over classes, students and material
     ------------------------------------------------------------ */
  $('railQ').addEventListener('keydown', function (e) {
    if (e.key === 'Enter') searchSheet(this.value.trim());
    if (e.key === 'Escape') this.value = '';
  });

  async function searchSheet(q) {
    if (q.length < 2) { T.toast('Two letters at least.'); return; }
    const s = T.sheet({ title: 'Search', sub: '“' + q + '”', body: '<div class="loading">Looking…</div>' });
    const needle = q.toLowerCase();
    const hitC = S.classes.filter(c => (c.name || '').toLowerCase().includes(needle));
    const hitM = S.materials.filter(m => (m.title || '').toLowerCase().includes(needle));
    const rolls = await Promise.all(S.classes.map(c =>
      VW.teach.roll(c.id).then(r => ({ c: c, students: (r && r.students) || [] })).catch(() => ({ c: c, students: [] }))));
    const hitS = [];
    rolls.forEach(r => r.students.forEach(st => {
      if ((st.name || '').toLowerCase().includes(needle)) hitS.push({ st: st, c: r.c });
    }));

    const sec = (title, html) => html ? '<div class="row-head" style="margin:18px 0 10px"><h2 style="font-size:18px">' + title + '</h2></div>' + html : '';
    const body =
      sec('Classes', hitC.map(c =>
        '<div class="row"><span class="row-ic">&#8919;</span><span class="row-body"><b>' + esc(c.name) + '</b>' +
        '<span>' + T.plural(c.members || 0, 'student') + ' · ' + pct(c.pct) + '% complete</span></span>' +
        '<button class="btn btn-ghost btn-sm" data-cls="' + esc(c.id) + '">Open</button></div>').join('')) +
      sec('Students', hitS.map(h =>
        '<div class="row">' + T.ava(h.st.avatar, h.st.name) + '<span class="row-body"><b>' + esc(h.st.name) + '</b>' +
        '<span>' + esc(h.c.name) + ' · ' + pct(h.st.pct) + '% of the work</span></span>' +
        '<button class="btn btn-ghost btn-sm" data-dm="' + esc(h.st.user_id) + '" data-nm="' + esc(h.st.name) + '" data-sub="' + esc(h.c.name) + '">Message</button></div>').join('')) +
      sec('Material', hitM.map(m =>
        '<div class="row"><span class="row-ic">' + VW.material.icon(m.kind) + '</span>' +
        '<span class="row-body"><b>' + esc(m.title) + '</b><span>' + esc(VW.material.label(m.kind)) +
        (m.level ? ' · ' + esc(m.level) : '') + '</span></span>' +
        '<a class="btn btn-ghost btn-sm" href="' + VW.material.hrefFor(m) + '">Open</a></div>').join(''));

    s.q('.sheet-body').innerHTML = body || '<div class="empty"><b>Nothing matched</b>No class, student or piece of material with that in the name.</div>';
    s.qa('[data-cls]').forEach(b => b.addEventListener('click', function () {
      s.close(); const i = S.classes.findIndex(c => c.id === b.dataset.cls); go('class', { cls: i < 0 ? 0 : i });
    }));
    s.qa('[data-dm]').forEach(b => b.addEventListener('click', function () {
      s.close(); go('chat'); pickChat({ kind: 'direct', id: b.dataset.dm, name: b.dataset.nm, sub: b.dataset.sub });
    }));
  }

  /* ============================================================
     LOADING
     One overview call carries the classes, the numbers and the AI
     allowance; the report and the shelf come alongside it.
     ============================================================ */
  function aiLeft() { const a = (S.overview && S.overview.ai) || {}; return (a.left == null ? 4 : a.left) > 0; }

  async function refreshAll() {
    const [ov, rep, mats, shares] = await Promise.all([
      VW.teach.overview(), VW.teach.weekly(), VW.teach.materials(), VW.teach.allShares()
    ]);
    if (!ov || !ov.ok) {
      $('pStats').innerHTML = '<div class="stat-cell"><b>—</b><span>could not load</span></div>';
      T.toast('Could not reach the server. Trying again will usually do it.');
      return;
    }
    S.overview = ov;
    S.report = (rep && rep.ok) ? rep : null;
    S.materials = mats || [];
    S.shares = {};
    (((shares && shares.rows) || [])).forEach(r => { S.shares[r.material_id] = r; });

    const before = cur() && cur().id;
    S.classes = ov.classes || [];
    if (before) { const i = S.classes.findIndex(c => c.id === before); if (i >= 0) S.cls = i; }
    if (S.cls >= S.classes.length) S.cls = 0;

    paintMe(); paintQuota(); paintRailClasses(); paintProgress(); paintHead();
    if (S.view === 'class') loadClass(true);
    if (S.view === 'vocab') paintBooks();
    if (S.view === 'article') paintArticleSide();
    if (S.view === 'listening') paintListeningSide();
  }

  function paintQuota() {
    const a = (S.overview && S.overview.ai) || { limit: 4, used: 0, left: 4 };
    const lim = a.limit || 4, used = a.used || 0, left = Math.max(0, lim - used);
    let dots = '';
    for (let i = 0; i < lim; i++) dots += '<i class="' + (i < used ? 'used' : '') + '"></i>';
    const day = a.resets_at ? new Date(a.resets_at).toLocaleDateString(undefined, { weekday: 'long' }) : 'Monday';
    $('quotaBox').innerHTML =
      '<div class="n"><b>' + left + ' of ' + lim + '</b><span>AI books left</span></div>' +
      '<div class="dots">' + dots + '</div>' +
      '<em>Resets ' + esc(day) + ' · by hand unlimited</em>';
    $('railQuota').textContent = left + ' left';
    const go = $('vGo');
    if (go) {
      go.disabled = !left || S.vocab.busy;
      go.textContent = S.vocab.busy ? 'Writing it…' : (left ? 'Generate the book' : 'None left this week');
    }
  }

  function paintRailClasses() {
    $('railClasses').textContent = S.classes.length || '';
    const box = $('railClassList');
    box.innerHTML = S.classes.map((c, i) =>
      '<button class="' + (i === S.cls && S.view === 'class' ? 'on' : '') + '" data-i="' + i + '">' +
        '<span class="dot"></span><span class="nm">' + esc(c.name) + '</span>' +
        '<span class="rt">' + pct(c.pct) + '%</span></button>').join('');
    box.hidden = !(S.view === 'class' && S.classes.length);
    box.querySelectorAll('button').forEach(b =>
      b.addEventListener('click', () => go('class', { cls: +b.dataset.i })));
    const avg = S.classes.length
      ? Math.round(S.classes.reduce((a, c) => a + pct(c.pct), 0) / S.classes.length) : 0;
    $('railAvg').textContent = S.classes.length ? avg + '%' : '';
  }

  /* ============================================================
     PROGRESS
     ============================================================ */
  function paintProgress() {
    const st = (S.overview && S.overview.stats) || {};
    const avg = S.classes.length
      ? Math.round(S.classes.reduce((a, c) => a + pct(c.pct), 0) / S.classes.length) : 0;

    const cells = [
      [st.classes || 0, 'Classes', (st.classes_with_work || 0) + ' with work open'],
      [st.students || 0, 'Students', (st.joined_week || 0) + ' joined this week'],
      [avg + '%', 'Average progress', S.classes.length ? 'across every class' : 'nothing set yet'],
      [st.open_assignments || 0, 'Homework open', (st.due_week || 0) + ' due this week'],
      [st.waiting || 0, 'Waiting on', 'students yet to pass']
    ];
    $('pStats').innerHTML = cells.map(c =>
      '<div class="stat-cell"><b>' + esc(String(c[0])) + '</b><span>' + esc(c[1]) + '</span>' +
      '<em>' + esc(c[2]) + '</em></div>').join('');

    $('pClsLabel').textContent = S.classes.length
      ? T.plural(S.classes.length, 'class', 'classes') + ' · ' + T.plural(st.students || 0, 'student') : '';

    $('pClasses').innerHTML = S.classes.length ? S.classes.map((c, i) =>
      '<div class="cls-row">' +
        '<div class="nm"><b>' + esc(c.name) + '</b><span>' +
          esc([c.level, T.plural(c.members || 0, 'student'), c.schedule].filter(Boolean).join(' · ')) +
        '</span></div>' +
        '<div class="pr">' + T.bar(c.pct) + '<span>' +
          (c.open_work ? T.plural(c.open_work, 'task') + ' open' +
            (c.next_due ? ' · next ' + esc(T.when(c.next_due)) : '') : 'nothing open') +
        '</span></div>' +
        '<div class="end"><div class="num"><b>' + pct(c.pct) + '%</b><span>complete</span></div>' +
          '<button class="btn-quiet" data-i="' + i + '">Open</button></div>' +
      '</div>').join('')
      : '<div class="empty"><b>No classes yet</b>Open one and give your students the six-character code. ' +
        'Nobody can find a class without it.<br><button class="btn btn-primary" id="firstClass">Open your first class</button></div>';

    $('pClasses').querySelectorAll('[data-i]').forEach(b =>
      b.addEventListener('click', () => go('class', { cls: +b.dataset.i })));
    const fc = $('firstClass'); if (fc) fc.addEventListener('click', newClassSheet);

    paintReport();
  }

  function paintReport() {
    const r = S.report || {};
    const weeks = r.weeks || [];
    const top = Math.max(10, ...weeks.map(w => w.pct == null ? 0 : w.pct));
    $('pChart').innerHTML = weeks.length ? weeks.map((w, i) =>
      '<div class="col' + (i === weeks.length - 1 ? ' last' : '') + '">' +
        '<span class="v">' + (w.pct == null ? '—' : w.pct + '%') + '</span>' +
        '<div class="b" style="height:' + Math.round((w.pct || 0) / top * 130) + 'px"></div>' +
        '<span class="l">' + esc(w.label || '') + '</span>' +
      '</div>').join('')
      : '<div class="loading">No work set yet</div>';

    const sm = r.summary || {};
    const lines = [
      ['Homework completed', sm.homework || 0],
      ['Average test score', sm.score || 0],
      ['Active this week', sm.active || 0],
      ['Material read', sm.material || 0]
    ];
    $('pSummary').innerHTML = lines.map(l =>
      '<div class="sum-line"><div class="t"><span>' + esc(l[0]) + '</span><b>' + pct(l[1]) + '%</b></div>' +
      '<div class="bar thin"><i style="width:' + pct(l[1]) + '%"></i></div></div>').join('');

    const att = (r.attention || []).filter(a => a.pct < 100).slice(0, 4);
    $('pAttention').innerHTML = att.length ? att.map(a =>
      '<div class="att">' + T.ava(a.avatar, a.name) +
        '<span class="who"><b>' + esc(a.name) + '</b><span>' +
          (a.owing > 0 ? T.plural(a.owing, 'task') + ' outstanding' : 'all set work passed') +
          (a.last_seen ? ' · seen ' + esc(T.when(a.last_seen)) : ' · never opened it') +
        '</span></span>' +
        '<button class="btn-quiet" data-dm="' + esc(a.user_id) + '" data-nm="' + esc(a.name) + '" data-sub="' + esc(a.class_name || '') + '">Write</button>' +
      '</div>').join('')
      : '<p style="font-size:13px;color:var(--ink-muted);line-height:1.6;margin-top:12px">' +
        (S.classes.length ? 'Nobody is behind. Set some work and this fills up on its own.'
                          : 'Open a class first — this is a list of the students in them.') + '</p>';

    $('pAttention').querySelectorAll('[data-dm]').forEach(b => b.addEventListener('click', function () {
      go('chat'); pickChat({ kind: 'direct', id: b.dataset.dm, name: b.dataset.nm, sub: b.dataset.sub });
    }));
  }

  /* A report a teacher can hand to a head of department — the numbers as a
     CSV, made in the browser so nothing leaves the account. */
  function exportReport() {
    if (!S.classes.length) { T.toast('Open a class first — there is nothing to report on.'); return; }
    const r = S.report || {}, sm = r.summary || {};
    const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
    const lines = [
      ['Flamona teaching report', new Date().toLocaleString()].map(q).join(','),
      '',
      ['Class', 'Level', 'Students', 'Progress %', 'Open work', 'Next due', 'Join code'].map(q).join(','),
      ...S.classes.map(c => [c.name, c.level || '', c.members || 0, pct(c.pct),
        c.open_work || 0, c.next_due ? new Date(c.next_due).toLocaleString() : '', c.join_code].map(q).join(',')),
      '',
      ['This week', 'Value'].map(q).join(','),
      ...[['Homework completed', sm.homework || 0], ['Average test score', sm.score || 0],
          ['Active this week', sm.active || 0], ['Material read', sm.material || 0]]
        .map(x => [x[0], x[1] + '%'].map(q).join(',')),
      '',
      ['Week', 'Passed', 'Set', 'Completed %'].map(q).join(','),
      ...(r.weeks || []).map(w => [w.label, w.passed, w.total, w.pct == null ? '' : w.pct].map(q).join(',')),
      '',
      ['Needs attention', 'Class', 'Progress %', 'Outstanding', 'Last seen'].map(q).join(','),
      ...(r.attention || []).map(a => [a.name, a.class_name || '', a.pct, a.owing,
        a.last_seen ? new Date(a.last_seen).toLocaleDateString() : 'never'].map(q).join(','))
    ].join('\n');

    const blob = new Blob(['﻿' + lines], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'flamona-report-' + new Date().toISOString().slice(0, 10) + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    T.toast('Downloaded — open it in Excel or Sheets.');
  }

  /* ============================================================
     CLASS
     ============================================================ */
  function classPills() {
    $('cPills').innerHTML = S.classes.map((c, i) =>
      '<button class="chip' + (i === S.cls ? ' on' : '') + '" data-i="' + i + '">' + esc(c.name) + '</button>').join('') +
      '<button class="chip" data-new>+ New class</button>';
    $('cPills').querySelectorAll('[data-i]').forEach(b =>
      b.addEventListener('click', () => go('class', { cls: +b.dataset.i, keepScroll: true })));
    $('cPills').querySelector('[data-new]').addEventListener('click', newClassSheet);
  }

  async function loadClass(force) {
    classPills();
    const c = cur();
    $('cTitle').textContent = c ? c.name : 'No class yet';
    if (!c) {
      $('cBody').innerHTML = '<div class="empty"><b>No classes yet</b>A class is where the work goes. ' +
        'Open one, read out the six-character code, and your students are in.<br>' +
        '<button class="btn btn-primary" id="firstClass2">Open your first class</button></div>';
      $('firstClass2').addEventListener('click', newClassSheet);
      return;
    }
    if (S.classLoaded === c.id && !force) { paintClass(); return; }
    $('cBody').innerHTML = '<div class="loading">Loading…</div>';
    const [asg, roll] = await Promise.all([VW.teach.assignments(c.id), VW.teach.roll(c.id)]);
    S.assignments = (asg && asg.rows) || [];
    S.roll = (roll && roll.students) || [];
    S.classLoaded = c.id;
    paintClass();
  }

  function hwTag(a) {
    if (a.closed) return ['done', 'good'];
    if (a.overdue) return ['overdue', 'bad'];
    return ['open', ''];
  }

  function paintClass() {
    const c = cur(); if (!c) return;
    const open = S.assignments.filter(a => !a.closed).length;
    const next = c.next_due ? 'next due ' + T.when(c.next_due) : (open ? 'no deadline set' : 'nothing open');

    const cards =
      '<div class="card-grid">' +
        '<div class="mini"><span class="cap">Join code</span>' +
          '<div class="code">' + esc(c.join_code) + '<button data-copy>Copy</button></div></div>' +
        '<div class="mini"><span class="cap">Class progress</span>' +
          '<b class="big">' + pct(c.pct) + '%</b>' + T.bar(c.pct) + '</div>' +
        '<div class="mini"><span class="cap">Students</span><b class="big">' + (c.members || 0) + '</b>' +
          '<em>' + esc([c.level || 'no level', c.schedule || 'no timetable'].join(' · ')) + '</em></div>' +
        '<div class="mini"><span class="cap">Open homework</span><b class="big">' + open + '</b>' +
          '<em>' + esc(next) + '</em></div>' +
      '</div>';

    const band = c.group_id
      ? '<div class="band"><span class="ic">&#9677;</span>' +
          '<span class="txt"><b>Group chat · ' + esc(c.group_name || c.name) + '</b>' +
          '<span>' + T.plural(c.group_members || 0, 'member') + ' · homework reminders and announcements land here</span></span>' +
          '<span class="end"><span class="tag">Linked</span>' +
          '<button class="btn btn-primary btn-sm" data-open-group="' + esc(c.group_id) + '">Open group chat</button></span></div>'
      : '<div class="band"><span class="ic">&#9677;</span>' +
          '<span class="txt"><b>No group chat for this class</b>' +
          '<span>Open one and every student in the class joins automatically — no codes, no invitations.</span></span>' +
          '<span class="end"><button class="btn-quiet" data-link-group>Attach an existing group</button>' +
          '<button class="btn btn-primary btn-sm" data-make-group>Create group and link it</button></span></div>';

    const hw = S.assignments.length ? S.assignments.map(a => {
      const done = a.set_for ? Math.round(a.passed / a.set_for * 100) : 0;
      const tg = hwTag(a);
      return '<div class="hw-row"><span class="ic">&#9998;</span>' +
        '<span class="txt"><b>' + esc(a.title) + '</b><span>' +
          esc(T.plural(a.word_count || 0, 'word') + ' · needs ' + (a.require_pct || 100) + '%' +
            (a.due_at ? ' · due ' + T.when(a.due_at) : ' · no deadline')) + '</span>' +
          T.bar(done) + '</span>' +
        '<span class="num"><b>' + (a.passed || 0) + '/' + (a.set_for || 0) + '</b><span>passed</span></span>' +
        '<span class="end"><span class="tag' + (tg[1] ? ' ' + tg[1] : '') + '">' + tg[0] + '</span>' +
          '<button class="btn-quiet" data-report="' + esc(a.id) + '">Report</button>' +
          '<button class="btn-quiet" data-del-asg="' + esc(a.id) + '" title="Delete">&times;</button></span></div>';
    }).join('')
      : '<div class="empty"><b>No homework set</b>Vocabulary is marked for you — a student keeps going until every word is right, ' +
        'and you get the list of who has and who has not.<br><button class="btn btn-primary" data-set-work>Set the first one</button></div>';

    const roll = S.roll.length ? '<div class="roll">' + S.roll.map((r, i) => {
      const tag = r.pct >= 80 ? ['on track', 'good'] : r.pct >= 50 ? ['slipping', ''] : ['behind', 'bad'];
      return '<div class="roll-row">' +
        '<span class="rank">' + (i + 1) + '</span>' + T.ava(r.avatar, r.name) +
        '<span class="who"><b>' + esc(r.name) + '</b><span>' +
          (r.last_seen ? 'active ' + esc(T.when(r.last_seen)) : 'has not opened Flamona yet') +
          (r.assigned ? ' · ' + r.passed + '/' + r.assigned + ' passed' : '') + '</span></span>' +
        '<span class="pr">' + T.bar(r.pct) + '</span>' +
        '<span class="num">' + pct(r.pct) + '%</span>' +
        '<span class="act"><span class="tag' + (tag[1] ? ' ' + tag[1] : '') + '">' + tag[0] + '</span>' +
          '<button class="btn-quiet" data-dm="' + esc(r.user_id) + '" data-nm="' + esc(r.name) + '">Write</button>' +
          '<button class="btn-quiet" data-drop="' + esc(r.user_id) + '" data-nm="' + esc(r.name) + '" title="Remove">&times;</button>' +
        '</span></div>';
    }).join('') + '</div>'
      : '<div class="empty"><b>Nobody has joined yet</b>Read the code <b style="display:inline">' + esc(c.join_code) +
        '</b> out in class. They put it in once and they are on your roll for good.</div>';

    $('cBody').innerHTML =
      cards + band +
      '<div class="row-head"><h2>Homework</h2><span class="grow"></span><span class="label">' +
        (S.assignments.length ? S.assignments.length + ' set · ' + open + ' open' : '') + '</span></div>' +
      '<div class="list">' + hw + '</div>' +
      '<div class="row-head"><h2>The roll</h2><span class="grow"></span>' +
        '<div class="dotline"><button class="btn-quiet" data-edit-class>Class settings</button>' +
        '<span class="label">Sorted by progress</span></div></div>' + roll;

    wireClass();
  }

  function wireClass() {
    const c = cur(); if (!c) return;
    const box = $('cBody');
    const on = (sel, fn) => box.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => fn(b)));

    on('[data-copy]', b => T.copy(c.join_code, b));
    on('[data-edit-class]', () => editClassSheet(c));
    on('[data-set-work]', () => setWork(c.id));
    on('[data-report]', b => T.reportSheet(b.dataset.report, () => loadClass(true)));
    on('[data-open-group]', b => { go('chat'); pickChat({ kind: 'group', id: b.dataset.openGroup }); });
    on('[data-make-group]', async () => {
      const r = await VW.chat.createGroup(null, c.id);
      if (!r || !r.ok) { T.toast(r && r.error === 'already_linked' ? 'This class already has a group.' : 'Could not open the group.'); return; }
      T.toast('Group open — everyone on the roll is already in it.');
      await refreshAll();
      go('chat'); pickChat({ kind: 'group', id: r.group.id });
    });
    on('[data-link-group]', () => linkGroupSheet(c));
    on('[data-dm]', b => { go('chat'); pickChat({ kind: 'direct', id: b.dataset.dm, name: b.dataset.nm, sub: c.name }); });
    on('[data-del-asg]', async b => {
      const yes = await T.confirm('Delete this homework?',
        'It disappears for every student, and the marks against it go with it. Nothing else is touched.', 'Delete it', true);
      if (!yes) return;
      const r = await VW.teach.deleteAssignment(b.dataset.delAsg);
      if (r && r.ok) { T.toast('Deleted'); await refreshAll(); loadClass(true); }
    });
    on('[data-drop]', async b => {
      const yes = await T.confirm('Take ' + b.dataset.nm + ' off the roll?',
        'They lose the class, its material and the work set in it. They can join again with the code whenever you say so.',
        'Remove them', true);
      if (!yes) return;
      const r = await VW.teach.removeMember(c.id, b.dataset.drop);
      if (r && r.ok) { T.toast('Removed'); await refreshAll(); loadClass(true); }
    });
  }

  /* ---------- the class sheets ---------- */
  function classFields(c) {
    c = c || {};
    return '<div class="fields">' +
      '<div class="fr"><label for="cName">Name</label>' +
        '<input id="cName" maxlength="80" placeholder="Evening B1" value="' + esc(c.name || '') + '">' +
        '<span class="hint">Something you will recognise in a list — the group, the time, the level.</span></div>' +
      '<div class="two">' +
        '<div class="fr"><label>Level</label><div class="chips" id="cLevel">' +
          '<button class="chip' + (!c.level ? ' on' : '') + '" data-v="">Not set</button>' +
          T.LEVELS.map(l => '<button class="chip' + (c.level === l ? ' on' : '') + '" data-v="' + l + '">' + l + '</button>').join('') +
        '</div></div>' +
        '<div class="fr"><label for="cSched">When it meets</label>' +
          '<input id="cSched" maxlength="60" placeholder="Mon · Wed · Fri" value="' + esc(c.schedule || '') + '">' +
        '</div>' +
      '</div>' +
      '<div class="msg" id="cMsg"></div></div>';
  }

  function newClassSheet() {
    const s = T.sheet({
      title: 'Open a class',
      sub: 'Students join with the code. That is the whole of it — no invitations, no approving anybody.',
      body: classFields() +
        '<label class="tick" style="margin-top:14px"><input type="checkbox" id="cGroup" checked>' +
        'Open a group chat for it at the same time</label>',
      foot: '<span class="grow"></span><button class="btn btn-primary" data-go>Open the class</button>'
    });
    let level = '';
    T.wireChips(s.q('#cLevel'), v => { level = v; });
    s.q('[data-go]').addEventListener('click', async function () {
      const msg = s.q('#cMsg'), name = s.q('#cName').value.trim();
      msg.className = 'msg';
      if (!name) { msg.className = 'msg err'; msg.textContent = 'Give the class a name.'; return; }
      this.disabled = true; msg.textContent = 'Opening…';
      const r = await VW.teach.createClass(name, level || null, s.q('#cSched').value.trim() || null);
      if (!r || !r.ok) {
        this.disabled = false;
        msg.className = 'msg err';
        msg.textContent = r && r.error === 'not_a_teacher' ? 'Your account is not set up as a teacher.'
          : r && r.error === 'too_many' ? 'That is a lot of classes — archive one first.'
          : 'Could not open the class.';
        return;
      }
      if (s.q('#cGroup').checked) await VW.chat.createGroup(null, r.class.id);
      s.close();
      T.toast('Class open. The code is ' + r.class.join_code + '.');
      await refreshAll();
      const i = S.classes.findIndex(c => c.id === r.class.id);
      go('class', { cls: i < 0 ? 0 : i });
    });
  }

  function editClassSheet(c) {
    const s = T.sheet({
      title: 'Class settings',
      sub: 'The code stays the same, so nobody has to re-join.',
      body: classFields(c),
      foot: '<button class="btn btn-ghost btn-sm" data-arch>Archive</button><span class="grow"></span>' +
            '<button class="btn btn-primary" data-go>Save</button>'
    });
    let level = c.level || '';
    T.wireChips(s.q('#cLevel'), v => { level = v; });
    s.q('[data-go]').addEventListener('click', async function () {
      this.disabled = true;
      const r = await VW.teach.updateClass(c.id, {
        name: s.q('#cName').value.trim(), level: level, schedule: s.q('#cSched').value.trim()
      });
      this.disabled = false;
      if (!r || !r.ok) { s.q('#cMsg').className = 'msg err'; s.q('#cMsg').textContent = 'Could not save.'; return; }
      s.close(); T.toast('Saved'); await refreshAll(); loadClass(true);
    });
    s.q('[data-arch]').addEventListener('click', async function () {
      s.close();
      const yes = await T.confirm('Archive this class?',
        'It disappears from your list and from your students’. Nothing is deleted — the work, the marks and the roll all stay.',
        'Archive it', true);
      if (!yes) return;
      const r = await VW.teach.updateClass(c.id, { archived: true });
      if (r && r.ok) { T.toast('Archived'); S.cls = 0; S.classLoaded = null; await refreshAll(); loadClass(true); }
    });
  }

  function setWork(preClass, from) {
    T.workSheet({
      classes: S.classes, materials: S.materials, preClass: preClass || (cur() && cur().id),
      preBook: from && from.book, preUnit: from && from.unit,
      onNoClass: newClassSheet,
      onDone: async () => { await refreshAll(); if (S.view === 'class') loadClass(true); }
    });
  }

  /* ============================================================
     CHAT
     Groups on one tab, one-to-one on the other. The list refreshes
     on a socket where the project has one and on a timer where it
     does not, so an unread badge is never more than a few seconds
     out of date.
     ============================================================ */
  /* "who is about" — a dot while they are on, a plain sentence when they are not */
  function presence(p) {
    if (!p) return '';
    if (p.online) return 'Online now';
    if (!p.last_seen) return 'Has not opened Flamona yet';
    return 'Active ' + T.when(p.last_seen);
  }

  function chatTime(iso) {
    if (!iso) return '';
    const d = new Date(iso), now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    if (sameDay) return d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
    const days = Math.round((now - d) / 864e5);
    if (days < 7) return d.toLocaleDateString(undefined, { weekday: 'short' });
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
  }

  $('newGroup').addEventListener('click', () => newGroupSheet());

  document.querySelectorAll('.seg button[data-tab]').forEach(b =>
    b.addEventListener('click', function () {
      S.chatTab = b.dataset.tab;
      document.querySelectorAll('.seg button[data-tab]').forEach(o => o.classList.toggle('on', o === b));
      paintChatList();
      const first = (S.chatTab === 'groups' ? S.groups[0] : S.people[0]);
      if (first) pickChat(S.chatTab === 'groups'
        ? { kind: 'group', id: first.id }
        : { kind: 'direct', id: first.user_id, name: first.name, sub: first.sub });
      else { S.chat = null; paintThread(); }
    }));

  async function openChat() {
    await loadChat();
    if (!S.chat) {
      const first = S.chatTab === 'groups' ? S.groups[0] : S.people[0];
      if (first) await pickChat(S.chatTab === 'groups'
        ? { kind: 'group', id: first.id }
        : { kind: 'direct', id: first.user_id, name: first.name, sub: first.sub });
      else paintThread();
    }
    if (!S.stopLive) S.stopLive = VW.chat.live(async function () {
      await loadChat();
      if (S.chat) await loadThread(true);
    }, 10000);
  }

  async function loadChat() {
    const [g, p] = await Promise.all([VW.chat.groups(), VW.chat.people()]);
    S.groups = (g && g.rows) || [];
    S.people = (p && p.rows) || [];
    paintChatList();
    paintUnread();
  }

  function paintUnread() {
    const n = S.groups.reduce((a, x) => a + (x.unread || 0), 0) +
              S.people.reduce((a, x) => a + (x.unread || 0), 0);
    const pill = $('railUnread');
    pill.hidden = !n; pill.textContent = n > 99 ? '99+' : n;
  }

  function paintChatList() {
    const box = $('chatList');
    const rows = S.chatTab === 'groups'
      ? S.groups.map(g => ({
          key: g.id, kind: 'group', name: g.name, avaCls: 'ava lg sq', avatar: null,
          last: g.last_body ? (g.last_mine ? 'You: ' : (g.last_name ? g.last_name.split(' ')[0] + ': ' : '')) + g.last_body
                            : 'No messages yet',
          time: g.last_at ? chatTime(g.last_at) : 'new', unread: g.unread || 0
        }))
      : S.people.map(p => ({
          key: p.user_id, kind: 'direct', name: p.name, avaCls: 'ava lg' + (p.online ? ' on' : ''), avatar: p.avatar,
          last: p.last_body ? (p.last_mine ? 'You: ' : '') + p.last_body : (p.sub || presence(p)),
          time: p.last_at ? chatTime(p.last_at) : '', unread: p.unread || 0
        }));

    if (!rows.length) {
      box.innerHTML = S.chatTab === 'groups'
        ? '<div class="empty" style="margin:8px"><b>No groups yet</b>Open one for a class and every student on the roll joins by itself.</div>'
        : '<div class="empty" style="margin:8px"><b>Nobody yet</b>Students appear here the moment they join one of your classes.</div>';
      return;
    }

    box.innerHTML = rows.map(r =>
      '<button class="chat-item' + (S.chat && S.chat.id === r.key ? ' on' : '') + '" data-k="' + esc(r.key) + '">' +
        '<span class="' + r.avaCls + '">' + (r.avatar ? '<img src="' + esc(r.avatar) + '" alt="">' : esc(T.initials(r.name))) + '</span>' +
        '<span class="who"><b>' + esc(r.name) + '</b><span>' + esc(r.last) + '</span></span>' +
        '<span class="end"><span class="tm">' + esc(r.time) + '</span>' +
          (r.unread ? '<span class="n">' + r.unread + '</span>' : '') + '</span></button>').join('');

    box.querySelectorAll('[data-k]').forEach(b => b.addEventListener('click', function () {
      const r = rows.find(x => String(x.key) === b.dataset.k);
      if (!r) return;
      pickChat(r.kind === 'group' ? { kind: 'group', id: r.key } : { kind: 'direct', id: r.key, name: r.name });
    }));
  }

  async function pickChat(sel) {
    if (!sel || !sel.id) return;
    if (sel.kind === 'group') {
      if (!S.groups.length) await loadChat();
      const g = S.groups.find(x => x.id === sel.id);
      S.chatTab = 'groups';
      S.chat = { kind: 'group', id: sel.id, name: (g && g.name) || sel.name || 'Group',
                 sub: g ? (T.plural(g.members || 0, 'member') + (g.class_name ? ' · class group' : '')) : '' };
    } else {
      if (!S.people.length) await loadChat();
      const p = S.people.find(x => x.user_id === sel.id);
      S.chatTab = 'direct';
      S.chat = { kind: 'direct', id: sel.id, name: (p && p.name) || sel.name || 'Student',
                 sub: [presence(p), (p && p.sub) || sel.sub || ''].filter(Boolean).join(' · '),
                 online: !!(p && p.online), username: p && p.username };
    }
    document.querySelectorAll('.seg button[data-tab]').forEach(o => o.classList.toggle('on', o.dataset.tab === S.chatTab));
    $('chatGrid').classList.add('reading');
    paintChatList();
    await loadThread();
  }

  async function loadThread(quiet) {
    const c = S.chat;
    if (!c) { paintThread(); return; }
    if (!quiet) $('thread').innerHTML = '<div class="loading">Loading…</div>';
    const r = c.kind === 'group' ? await VW.chat.thread(c.id) : await VW.chat.dmThread(c.id);
    if (!S.chat || S.chat.id !== c.id) return;      // the teacher moved on while it loaded
    S.thread = (r && r.rows) || [];
    S.threadFor = c.id;
    paintThread(quiet);
    if (r && r.ok) { await loadChatCounts(); }
  }

  /* after reading a thread the badges are stale — refresh them without
     repainting the thread underneath the reader */
  async function loadChatCounts() {
    const [g, p] = await Promise.all([VW.chat.groups(), VW.chat.people()]);
    S.groups = (g && g.rows) || S.groups;
    S.people = (p && p.rows) || S.people;
    paintChatList(); paintUnread();
  }

  function paintThread(keepScroll) {
    const c = S.chat, head = $('threadHead'), box = $('thread');
    if (!c) {
      head.innerHTML = '';
      box.innerHTML = '<div class="empty" style="margin:auto"><b>Nothing open</b>Pick a conversation on the left.</div>';
      $('composer').hidden = true;
      return;
    }
    const isG = c.kind === 'group';
    const g = isG ? S.groups.find(x => x.id === c.id) : null;
    head.innerHTML =
      '<button class="icon-btn" data-back title="Back" aria-label="Back">&larr;</button>' +
      '<span class="ava lg' + (isG ? ' sq' : (c.online ? ' on' : '')) + '">' + esc(T.initials(c.name)) + '</span>' +
      '<span class="who"><b>' + esc(c.name) + '</b><span>' + esc(c.sub || (isG ? 'Group' : 'One to one')) + '</span></span>' +
      (isG ? '<button class="btn-quiet" data-members>Members</button>' : '') +
      '<button class="icon-btn" data-more title="More" aria-label="More">&ctdot;</button>';

    const prev = box.scrollTop, atEnd = box.scrollHeight - box.scrollTop - box.clientHeight < 80;
    box.innerHTML = S.thread.length ? S.thread.map((m, i, arr) => {
      if (m.kind === 'system') return '<div class="bub sys"><span class="tx">' + esc(m.body) + '</span></div>';
      const mine = !!m.mine;
      const showName = !mine && isG && (i === 0 || arr[i - 1].name !== m.name || arr[i - 1].kind === 'system');
      return '<div class="bub' + (mine ? ' me' : '') + '">' +
        (showName ? '<span class="nm">' + esc(m.name) + '</span>' : '') +
        '<span class="tx">' + esc(m.body) + '</span>' +
        '<span class="tm">' + esc(chatTime(m.created_at)) + '</span></div>';
    }).join('')
      : '<div class="empty" style="margin:auto"><b>No messages yet</b>' +
        (isG ? 'Say hello — everybody on the roll sees it.' : 'Write the first one.') + '</div>';

    box.scrollTop = (keepScroll && !atEnd) ? prev : box.scrollHeight;

    $('composer').hidden = false;
    $('composerNote').textContent = isG
      ? 'Everyone in this group sees it.'
      : 'Only ' + c.name.split(' ')[0] + ' sees it.';
    $('draft').placeholder = 'Write to ' + c.name + '…';

    head.querySelector('[data-back]').addEventListener('click', () => $('chatGrid').classList.remove('reading'));
    const mem = head.querySelector('[data-members]');
    if (mem) mem.addEventListener('click', () => membersSheet(c.id));
    head.querySelector('[data-more]').addEventListener('click', () => moreSheet(c, g));
  }

  /* ---------- writing ---------- */
  const draft = $('draft');
  function autoGrow() { draft.style.height = 'auto'; draft.style.height = Math.min(120, draft.scrollHeight) + 'px'; }
  draft.addEventListener('input', autoGrow);
  draft.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  });
  $('sendBtn').addEventListener('click', send);

  async function send() {
    const c = S.chat, text = draft.value.trim();
    if (!c || !text) return;
    draft.value = ''; autoGrow();
    /* show it at once — the round trip is quick but not instant, and a
       message that hangs in the box reads as a message that failed */
    S.thread = S.thread.concat([{ body: text, mine: true, name: 'You', created_at: new Date().toISOString(), kind: 'text' }]);
    paintThread();
    const r = c.kind === 'group' ? await VW.chat.send(c.id, text) : await VW.chat.dmSend(c.id, text);
    if (!r || !r.ok) {
      S.thread = S.thread.slice(0, -1);
      paintThread();
      draft.value = text; autoGrow();
      T.toast(r && r.error === 'forbidden' ? 'You cannot write to them — they are not in one of your classes.' : 'It did not send.');
      return;
    }
    await loadThread(true);
  }

  /* ---------- the group housekeeping ---------- */
  async function membersSheet(id) {
    const s = T.sheet({ title: 'Members', body: '<div class="loading">Loading…</div>' });
    const r = await VW.chat.members(id);
    const rows = (r && r.rows) || [];
    const g = S.groups.find(x => x.id === id) || {};
    s.q('.sheet-body').innerHTML = rows.length
      ? '<div class="list">' + rows.map(m =>
          '<div class="row">' + T.ava(m.avatar, m.name) +
          '<span class="row-body"><b>' + esc(m.name) + '</b><span style="text-transform:none;letter-spacing:0;font-size:12.5px">' +
            (m.role === 'owner' ? 'Teacher · ' : '') + esc(presence(m)) + '</span></span>' +
          (m.role === 'owner' || !g.mine ? '<span class="tag quiet">' + (m.role === 'owner' ? 'owner' : 'member') + '</span>'
            : '<button class="btn-quiet" data-rm="' + esc(m.user_id) + '">Remove</button>') +
          '</div>').join('') + '</div>'
      : '<div class="empty">Nobody in it yet.</div>';
    s.qa('[data-rm]').forEach(b => b.addEventListener('click', async function () {
      const x = await VW.chat.removeMember(id, b.dataset.rm);
      if (x && x.ok) { s.close(); T.toast('Removed'); loadChat(); }
    }));
  }

  function moreSheet(c, g) {
    const isG = c.kind === 'group';
    const mine = !isG || (g && g.mine);
    const s = T.sheet({
      title: c.name,
      sub: isG ? (g && g.class_name ? 'Linked to ' + g.class_name : 'Not linked to a class') : 'One to one',
      body: '<div class="fields"><div class="fr"><label>Actions</label><div class="dotline">' +
        (isG && mine ? '<button class="btn btn-ghost btn-sm" data-rename>Rename</button>' : '') +
        (isG && mine ? '<button class="btn btn-ghost btn-sm" data-link>' + (g && g.class_id ? 'Change the class' : 'Link a class') + '</button>' : '') +
        (isG && mine ? '<button class="btn btn-ghost btn-sm" data-delete>Delete the group</button>' : '') +
        (isG && !mine ? '<button class="btn btn-ghost btn-sm" data-leave>Leave the group</button>' : '') +
        (!isG ? '<button class="btn btn-ghost btn-sm" data-open-profile>Open their profile</button>' : '') +
        '</div></div></div>'
    });
    const q = sel => s.q(sel);
    if (q('[data-rename]')) q('[data-rename]').addEventListener('click', async function () {
      s.close();
      const name = prompt('New name for the group', c.name);
      if (!name || !name.trim()) return;
      const r = await VW.chat.renameGroup(c.id, name.trim());
      if (r && r.ok) { T.toast('Renamed'); S.chat.name = name.trim(); await loadChat(); paintThread(); }
    });
    if (q('[data-link]')) q('[data-link]').addEventListener('click', function () { s.close(); linkGroupToClassSheet(c.id); });
    if (q('[data-delete]')) q('[data-delete]').addEventListener('click', async function () {
      s.close();
      const yes = await T.confirm('Delete this group?',
        'Every message in it goes. The class, the roll and the work are not touched.', 'Delete it', true);
      if (!yes) return;
      const r = await VW.chat.deleteGroup(c.id);
      if (r && r.ok) { T.toast('Deleted'); S.chat = null; await refreshAll(); await loadChat(); paintThread(); }
    });
    if (q('[data-leave]')) q('[data-leave]').addEventListener('click', async function () {
      s.close();
      const r = await VW.chat.leaveGroup(c.id);
      if (r && r.ok) { T.toast('Left'); S.chat = null; await loadChat(); paintThread(); }
    });
    if (q('[data-open-profile]')) q('[data-open-profile]').addEventListener('click', function () {
      const p = S.people.find(x => x.user_id === c.id);
      s.close();
      if (p && p.username) location.href = 'u.html?u=' + encodeURIComponent(p.username);
      else T.toast('They have not made a public profile.');
    });
  }

  function newGroupSheet() {
    const s = T.sheet({
      title: 'New group',
      sub: 'Link it to a class and everybody on that roll is in it straight away. Leave it unlinked and you add people by hand.',
      body: '<div class="fields">' +
        '<div class="fr"><label for="gName">Name</label><input id="gName" maxlength="80" placeholder="Evening B1"></div>' +
        '<div class="fr"><label>Link it to a class</label><div class="chips" id="gCls">' +
          '<button class="chip on" data-v="">No class</button>' +
          S.classes.filter(c => !c.group_id).map(c =>
            '<button class="chip" data-v="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('') +
        '</div><span class="hint">A class can have one group. The ones that already have theirs are not listed.</span></div>' +
        '<div class="msg" id="gMsg"></div></div>',
      foot: '<span class="grow"></span><button class="btn btn-primary" data-go>Open the group</button>'
    });
    let cls = '';
    T.wireChips(s.q('#gCls'), v => {
      cls = v;
      const c = S.classes.find(x => x.id === v);
      if (c && !s.q('#gName').value.trim()) s.q('#gName').value = c.name;
    });
    s.q('[data-go]').addEventListener('click', async function () {
      const name = s.q('#gName').value.trim();
      const msg = s.q('#gMsg'); msg.className = 'msg';
      if (!name && !cls) { msg.className = 'msg err'; msg.textContent = 'Give it a name, or pick a class to take the name from.'; return; }
      this.disabled = true; msg.textContent = 'Opening…';
      const r = await VW.chat.createGroup(name || null, cls || null);
      this.disabled = false;
      if (!r || !r.ok) {
        msg.className = 'msg err';
        msg.textContent = r && r.error === 'already_linked' ? 'That class already has a group.' : 'Could not open it.';
        return;
      }
      s.close(); T.toast('Group open');
      await refreshAll(); await loadChat();
      go('chat'); pickChat({ kind: 'group', id: r.group.id });
    });
  }

  /* attach one of the groups you already have to this class */
  function linkGroupSheet(c) {
    const free = S.groups.filter(g => g.mine && !g.class_id);
    if (!free.length) { T.toast('You have no spare group — make one and it can be linked from there.'); return; }
    const s = T.sheet({
      title: 'Attach a group to ' + c.name,
      sub: 'Everyone on the roll is added to it, and anyone who joins later is added too.',
      body: '<div class="list">' + free.map(g =>
        '<div class="row"><span class="row-ic">&#9677;</span><span class="row-body"><b>' + esc(g.name) + '</b>' +
        '<span>' + T.plural(g.members || 0, 'member') + '</span></span>' +
        '<button class="btn btn-primary btn-sm" data-g="' + esc(g.id) + '">Attach</button></div>').join('') + '</div>'
    });
    s.qa('[data-g]').forEach(b => b.addEventListener('click', async function () {
      const r = await VW.chat.linkClass(b.dataset.g, c.id);
      if (!r || !r.ok) { T.toast(r && r.error === 'already_linked' ? 'That class already has a group.' : 'Could not attach it.'); return; }
      s.close(); T.toast('Attached — the roll is in it.');
      await refreshAll(); loadClass(true);
    }));
  }

  function linkGroupToClassSheet(groupId) {
    const s = T.sheet({
      title: 'Link a class',
      sub: 'The whole roll joins the group, now and as people arrive.',
      body: '<div class="fields"><div class="fr"><label>Class</label><div class="chips" id="lkCls">' +
        '<button class="chip on" data-v="">None</button>' +
        S.classes.map(c => '<button class="chip" data-v="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('') +
        '</div></div><div class="msg" id="lkMsg"></div></div>',
      foot: '<span class="grow"></span><button class="btn btn-primary" data-go>Save</button>'
    });
    let v = '';
    T.wireChips(s.q('#lkCls'), x => { v = x; });
    s.q('[data-go]').addEventListener('click', async function () {
      this.disabled = true;
      const r = await VW.chat.linkClass(groupId, v || null);
      this.disabled = false;
      if (!r || !r.ok) {
        s.q('#lkMsg').className = 'msg err';
        s.q('#lkMsg').textContent = r && r.error === 'already_linked' ? 'That class already has a group.' : 'Could not save.';
        return;
      }
      s.close(); T.toast(v ? 'Linked' : 'Unlinked');
      await refreshAll(); await loadChat();
    });
  }

  async function markAllRead() {
    const unread = S.groups.filter(g => g.unread > 0);
    await Promise.all(unread.map(g => VW.chat.read(g.id)));
    await Promise.all(S.people.filter(p => p.unread > 0).map(p => VW.chat.dmThread(p.user_id, 1)));
    await loadChat();
    T.toast('All caught up');
  }

  /* ============================================================
     VOCAB BOOK
     A photograph of a coursebook page, a list pasted in, or a topic
     in words — any one of the three is enough. What comes back is a
     draft on the shelf; nothing reaches a student until it is
     deployed to a class.
     ============================================================ */
  function chipRow(box, values, current, onPick, labels) {
    $(box).innerHTML = values.map((v, i) =>
      '<button class="chip' + (String(v) === String(current) ? ' on' : '') + '" data-v="' + esc(String(v)) + '">' +
      esc(String(labels ? labels[i] : v)) + '</button>').join('');
    T.wireChips($(box), onPick);
  }
  /* A generated set can start a new book or land in one you already have as
     its next unit. Either way it costs one of the four. */
  function paintTarget() {
    const books = S.materials.filter(m => m.kind === 'book');
    const vals = ['new'].concat(books.map(b => b.id));
    const labels = ['New book'].concat(books.map(b => b.title));
    if (vals.indexOf(S.vocab.target) < 0) S.vocab.target = 'new';
    chipRow('vTarget', vals, S.vocab.target, v => { S.vocab.target = v; paintTargetNote(); }, labels);
    paintTargetNote();
  }
  function paintTargetNote() {
    const isNew = S.vocab.target === 'new';
    const b = S.materials.find(m => m.id === S.vocab.target);
    const units = b ? (unitsOf(b).length) : 0;
    $('vTargetNote').textContent = isNew
      ? 'A new book with this as its first unit.'
      : 'Added to “' + (b ? b.title : '') + '” as unit ' + (units + 1) + '.';
    $('vTitle').closest('.fr').hidden = !isNew;
    if (!isNew && b) $('vTitle').value = b.title;
  }

  chipRow('vLevel', LEVELS, S.vocab.level, v => { S.vocab.level = v; });
  chipRow('vCount', [10, 15, 20, 30, 40], S.vocab.count, v => { S.vocab.count = +v; });
  chipRow('vVis', ['private', 'public'], S.vocab.vis, v => { S.vocab.vis = v; }, ['Private', 'Public']);

  /* ---------- the image ---------- */
  const vDrop = $('vDrop'), vFile = $('vFile');
  vDrop.addEventListener('click', () => vFile.click());
  vDrop.addEventListener('dragover', e => { e.preventDefault(); vDrop.classList.add('over'); });
  vDrop.addEventListener('dragleave', () => vDrop.classList.remove('over'));
  vDrop.addEventListener('drop', function (e) {
    e.preventDefault(); vDrop.classList.remove('over');
    const f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (f) takeImage(f);
  });
  vFile.addEventListener('change', function () { if (this.files && this.files[0]) takeImage(this.files[0]); });
  /* a paste straight from the clipboard is how most screenshots arrive */
  $('vText').addEventListener('paste', function (e) {
    const items = (e.clipboardData && e.clipboardData.items) || [];
    for (let i = 0; i < items.length; i++) {
      if (items[i].type && items[i].type.indexOf('image/') === 0) {
        const f = items[i].getAsFile();
        if (f) { e.preventDefault(); takeImage(f); return; }
      }
    }
  });

  /* Photographs off a phone are 4 MB and more, and the model does not need
     the pixels — 1600px on the long edge reads a page perfectly and keeps
     the request small enough to survive a classroom wifi. */
  function takeImage(file) {
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) { T.toast('PNG or JPG, please.'); return; }
    if (file.size > 16 * 1024 * 1024) { T.toast('That one is very big — 16 MB is the ceiling.'); return; }
    const fr = new FileReader();
    fr.onload = function () {
      const img = new Image();
      img.onload = function () {
        const max = 1600;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(img.width * scale); cv.height = Math.round(img.height * scale);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        S.vocab.image = cv.toDataURL('image/jpeg', 0.85);
        vDrop.innerHTML = '<img src="' + S.vocab.image + '" alt="">' +
          '<b style="margin-top:12px">Page attached</b>' +
          '<span>Click to swap it, or <button type="button" data-clear style="border:none;background:none;color:var(--ink);text-decoration:underline;cursor:pointer;font:inherit">take it off</button></span>';
        vDrop.querySelector('[data-clear]').addEventListener('click', function (e) { e.stopPropagation(); clearImage(); });
      };
      img.onerror = () => T.toast('That file would not open as an image.');
      img.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  function clearImage() {
    S.vocab.image = null; vFile.value = '';
    vDrop.innerHTML = '<div class="up" aria-hidden="true">&uarr;</div><b>Drop an image here</b>' +
      '<span>PNG or JPG up to 8&nbsp;MB · photographed pages are read too</span>';
  }

  $('vGo').addEventListener('click', () => makeBook());

  async function makeBook() {
    if (S.vocab.busy) return;
    if (!aiLeft()) { T.toast('All four are spent. They come back on Monday — by hand is unlimited.'); return; }
    go('vocab', { keepScroll: true });

    const text = $('vText').value.trim();
    const toBook = S.vocab.target !== 'new' ? S.vocab.target : null;
    const book = toBook ? S.materials.find(m => m.id === toBook) : null;
    const title = toBook ? (book ? book.title : '') : $('vTitle').value.trim();
    const unit = $('vUnit').value.trim();
    if (!S.vocab.image && !text && !title && !unit) {
      $('vMsg').className = 'hint';
      $('vMsg').textContent = 'Give it something to work from — a photo of the page, a list of words, or a title that says the topic.';
      $('vText').focus();
      return;
    }

    S.vocab.busy = true; paintQuota(); paintHead();
    const msg = $('vMsg');
    msg.className = 'hint';
    msg.textContent = 'Writing it — this takes about half a minute. You can leave the page.';

    const r = await VW.teach.makeBook({
      topic: (unit || title) || null,
      source: text || null,
      image: S.vocab.image || null,
      title: title || null,
      level: S.vocab.level,
      count: S.vocab.count,
      visibility: S.vocab.vis,
      note: $('vNote').value.trim() || null,
      book_id: toBook,
      unit_name: unit || null
    });

    S.vocab.busy = false;
    if (!r || !r.ok) {
      msg.className = 'msg err';
      msg.textContent =
        (r && r.error === 'quota') ? 'You have used all four for this week.' :
        (r && r.error === 'no_source') ? 'It needs a photo, a list, or a topic in the title.' :
        (r && r.error === 'not_a_teacher') ? 'Your account is not set up as a teacher.' :
        (r && r.error === 'ai_thin') ? 'It came back too thin. Try a clearer photo or a broader topic.' :
        'It did not come back. Your allowance was not spent — try again.';
      await refreshAll();
      return;
    }

    msg.className = 'hint';
    msg.textContent = toBook
      ? 'Added to “' + (book ? book.title : 'the book') + '” as ' + ((r.unit && r.unit.name) || 'a new unit') + '.'
      : 'Done — it is at the top of your books as a draft. Read it over, then deploy.';
    $('vText').value = ''; $('vUnit').value = ''; $('vNote').value = '';
    if (!toBook) $('vTitle').value = '';
    clearImage();
    T.toast(toBook
      ? ((r.unit && r.unit.name) || 'Unit') + ' added — ' + r.words + ' words.'
      : '“' + (r.material && r.material.title) + '” — ' + r.words + ' words, on your shelf.');
    if (toBook) S.vocab.target = toBook;
    await refreshAll();
  }

  /* ---------- the shelf ---------- */
  function deployedTo(id) {
    const sh = S.shares[id];
    if (!sh) return [];
    return (sh.class_names || []).filter(Boolean);
  }

  /* A book is a list of units. Books made before units existed have a flat
     word list; they read as a single unit so nothing looks broken. */
  function unitsOf(m) {
    const d = m && m.data ? m.data : {};
    if (Array.isArray(d.units) && d.units.length) return d.units;
    if (Array.isArray(d.words) && d.words.length) {
      return [{ n: 1, id: 'u1', name: 'Unit 1', subtitle: '', words: d.words }];
    }
    return [];
  }

  function bookRow(m) {
    const where = deployedTo(m.id);
    const live = where.length > 0 || (S.shares[m.id] && S.shares[m.id].students > 0);
    const units = unitsOf(m);
    const bits = [m.made_by_ai ? 'AI' : 'by hand'];
    if (m.data && m.data.from === 'image') bits.push('from a photo');
    else if (m.data && m.data.from === 'list') bits.push('from your list');
    bits.push(T.plural(units.length, 'unit'));
    if (m.word_count) bits.push(T.plural(m.word_count, 'word'));
    if (m.level) bits.push(m.level);
    if (where.length) bits.push(where.join(', '));

    return '<div class="book">' +
      '<div class="hw-row"><span class="ic">' + VW.material.icon(m.kind) + '</span>' +
        '<span class="txt"><b>' + esc(m.title) + '</b><span>' + esc(bits.join(' · ')) + '</span></span>' +
        '<span class="tag' + (live ? ' solid' : ' quiet') + '">' + (live ? 'Deployed' : 'Draft') + '</span>' +
        '<span class="end">' +
          '<a class="btn-quiet" href="' + VW.material.href(m.id) + '">Preview</a>' +
          '<button class="btn-quiet" data-edit="' + esc(m.id) + '">Edit</button>' +
          '<button class="btn-quiet" data-add-unit="' + esc(m.id) + '">+ Unit</button>' +
          '<button class="btn' + (live ? ' btn-ghost' : ' btn-primary') + ' btn-sm" data-deploy="' + esc(m.id) + '">' +
            (live ? 'Unshare' : 'Deploy') + '</button>' +
          '<button class="btn-quiet" data-del="' + esc(m.id) + '" title="Delete">&times;</button>' +
        '</span></div>' +
      unitsHtml(m) +
      '</div>';
  }

  function unitsHtml(m) {
    const units = unitsOf(m);
    if (!units.length) {
      return '<div class="units"><div class="empty">No units yet. Press <b style="display:inline">+ Unit</b> to write the first one.</div></div>';
    }
    return '<div class="units">' + units.map((u, i) =>
      '<div class="unit-row"><span class="n">' + (i + 1) + '</span>' +
        '<span class="nm"><b>' + esc(u.name || ('Unit ' + (i + 1))) + '</b>' +
          (u.subtitle ? '<span>' + esc(u.subtitle) + '</span>' : '') + '</span>' +
        '<span class="ct">' + T.plural((u.words || []).length, 'word') + '</span>' +
        '<span class="act">' +
          '<button class="btn-quiet" data-edit-unit="' + esc(m.id) + '|' + i + '">Edit</button>' +
          '<button class="btn-quiet" data-set-unit="' + esc(m.id) + '|' + i + '">Set as work</button>' +
          '<button class="btn-quiet" data-del-unit="' + esc(m.id) + '|' + i + '" title="Remove">&times;</button>' +
        '</span></div>').join('') + '</div>';
  }

  function paintBooks() {
    const books = S.materials.filter(m => m.kind === 'book');
    const live = books.filter(b => deployedTo(b.id).length).length;
    const units = books.reduce((a, b) => a + unitsOf(b).length, 0);
    $('vBooksLabel').textContent = books.length
      ? books.length + ' books · ' + units + ' units · ' + live + ' deployed' : '';
    $('vBooks').innerHTML = books.length ? books.map(bookRow).join('')
      : '<div class="empty"><b>No books yet</b>Photograph a page, paste a list, or just say the topic — ' +
        'the meanings, the phonetics and the examples are written for you.</div>';
    paintTarget();
    wireShelf($('vBooks'));
  }

  /* ---------- writing a unit by hand, or fixing one the model wrote ---------- */
  function unitSheet(bookId, index) {
    const m = S.materials.find(x => x.id === bookId); if (!m) return;
    const units = unitsOf(m).slice();
    const editing = typeof index === 'number' && units[index];
    const u = editing || { name: 'Unit ' + (units.length + 1), subtitle: '', words: [] };

    const sheet = T.sheet({
      wide: true,
      title: editing ? 'Edit ' + (u.name || 'the unit') : 'New unit in “' + m.title + '”',
      sub: 'Every unit is a name, a line about it, and its words — the same shape the Essential books use.',
      body: '<div class="fields">' +
        '<div class="two">' +
          '<div class="fr"><label for="uName">Unit name</label>' +
            '<input id="uName" maxlength="80" placeholder="Unit ' + (units.length + 1) + '" value="' + esc(u.name || '') + '"></div>' +
          '<div class="fr"><label for="uSub">One line about it</label>' +
            '<input id="uSub" maxlength="120" placeholder="Feelings &amp; actions" value="' + esc(u.subtitle || '') + '"></div>' +
        '</div>' +
        '<div id="uWords"></div><div class="msg" id="uMsg"></div></div>',
      foot: (editing ? '<button class="btn btn-ghost btn-sm" data-ai>Rewrite it with AI</button>' : '') +
            '<span class="grow"></span><button class="btn btn-primary" data-go>Save the unit</button>'
    });

    sheet.q('#uWords').innerHTML = T.wordEditorHtml((u.words || []).map(w => ({ word: w.word, uz: w.uz })));
    const words = T.wireWordEditor(sheet.q('#uWords'));

    const ai = sheet.q('[data-ai]');
    if (ai) ai.addEventListener('click', function () {
      sheet.close();
      S.vocab.target = bookId;
      $('vUnit').value = u.name || '';
      $('vText').value = (u.words || []).map(w => w.word).join('\n');
      go('vocab');
      paintTarget();
      T.toast('The words are in the box — press Generate and it writes the meanings again.');
    });

    sheet.q('[data-go]').addEventListener('click', async function () {
      const msg = sheet.q('#uMsg'); msg.className = 'msg';
      const rows = words.read();
      if (!rows.length) { msg.className = 'msg err'; msg.textContent = 'A unit needs at least one word and its meaning.'; return; }
      this.disabled = true; msg.textContent = 'Saving…';

      /* keep whatever the model already wrote for a word that has not changed —
         the phonetics and the example are the expensive part */
      const before = {};
      (u.words || []).forEach(w => { before[String(w.word).toLowerCase()] = w; });
      const merged = rows.map(r => Object.assign({}, before[r.word.toLowerCase()] || {}, { word: r.word, uz: r.uz }));

      const next = { name: sheet.q('#uName').value.trim(), subtitle: sheet.q('#uSub').value.trim(), words: merged };
      let r;
      if (editing) {
        units[index] = next;
        r = await VW.teach.setUnits(bookId, units);
      } else {
        r = await VW.teach.addUnit(bookId, next.name, next.subtitle, next.words);
      }
      this.disabled = false;
      if (!r || !r.ok) { msg.className = 'msg err'; msg.textContent = 'Could not save it.'; return; }
      sheet.close();
      T.toast(editing ? 'Unit saved' : 'Unit added');
      await refreshAll();
    });
  }

  async function removeUnit(bookId, index) {
    const m = S.materials.find(x => x.id === bookId); if (!m) return;
    const units = unitsOf(m).slice();
    const u = units[index]; if (!u) return;
    const yes = await T.confirm('Remove ' + (u.name || 'this unit') + '?',
      T.plural((u.words || []).length, 'word') + ' go with it. Work already set from this unit keeps its own copy of the words.',
      'Remove it', true);
    if (!yes) return;
    units.splice(index, 1);
    const r = await VW.teach.setUnits(bookId, units);
    if (r && r.ok) { T.toast('Removed'); await refreshAll(); }
  }

  function hasQ(m) { return !!(m.data && Array.isArray(m.data.questions) && m.data.questions.length); }

  /* who answered the comprehension questions, and what they wrote */
  async function answersSheet(id) {
    const m = S.materials.find(x => x.id === id) || {};
    const s = T.sheet({ wide: true, title: 'Answers', sub: m.title || '', body: '<div class="loading">Loading…</div>' });
    const d = await VW.material.quizReport(id);
    if (!d || !d.ok) { s.q('.sheet-body').innerHTML = '<div class="empty">Could not load it.</div>'; return; }
    const qs = d.questions || [], rows = d.rows || [];
    s.q('.sheet-body').innerHTML = rows.length
      ? '<div class="t-stats four" style="margin:0 0 18px">' +
          '<div class="t-stat"><b>' + rows.length + '</b><span>answered</span></div>' +
          '<div class="t-stat"><b>' + qs.length + '</b><span>questions</span></div>' +
          '<div class="t-stat"><b>' + Math.round(rows.reduce((a, r) => a + (r.total ? r.score / r.total : 0), 0) / rows.length * 100) +
            '%</b><span>average</span></div>' +
          '<div class="t-stat"><b>' + rows.filter(r => r.total && r.score === r.total).length + '</b><span>full marks</span></div>' +
        '</div>' +
        '<div class="list">' + rows.map(r =>
          '<div class="row">' + T.ava(r.avatar, r.name) +
          '<span class="row-body"><b>' + esc(r.name) + '</b><span>' +
            r.score + '/' + r.total + ' · ' + T.plural(r.attempts, 'try', 'tries') + ' · ' + esc(T.when(r.updated_at)) +
          '</span>' +
          '<div style="margin-top:9px;display:grid;gap:5px">' +
            (r.answers || []).map((a, i) =>
              '<div style="font-size:13px;color:var(--ink-mid);line-height:1.5">' +
                '<span style="color:var(--' + (a.ok ? 'success' : 'danger') + ')">' + (a.ok ? '✓' : '✗') + '</span> ' +
                esc((qs[i] && qs[i].q) || ('Q' + (i + 1))) + ' — <b style="font-weight:600">' +
                esc(a.given || '(left blank)') + '</b></div>').join('') +
          '</div></span></div>').join('') + '</div>'
      : '<div class="empty"><b>Nobody has answered yet</b>The questions appear under the reading, so they answer once they have finished it.</div>';
  }

  function wireShelf(box) {
    box.querySelectorAll('[data-answers]').forEach(b => b.addEventListener('click', () => answersSheet(b.dataset.answers)));
    box.querySelectorAll('[data-add-unit]').forEach(b => b.addEventListener('click', () => unitSheet(b.dataset.addUnit)));
    box.querySelectorAll('[data-edit-unit]').forEach(b => b.addEventListener('click', function () {
      const [id, i] = b.dataset.editUnit.split('|'); unitSheet(id, +i);
    }));
    box.querySelectorAll('[data-del-unit]').forEach(b => b.addEventListener('click', function () {
      const [id, i] = b.dataset.delUnit.split('|'); removeUnit(id, +i);
    }));
    box.querySelectorAll('[data-set-unit]').forEach(b => b.addEventListener('click', function () {
      const [id, i] = b.dataset.setUnit.split('|');
      setWork(cur() && cur().id, { book: id, unit: +i });
    }));
    box.querySelectorAll('[data-deploy]').forEach(b => b.addEventListener('click', async function () {
      const id = b.dataset.deploy;
      if (deployedTo(id).length || (S.shares[id] && S.shares[id].students)) {
        const yes = await T.confirm('Take it back?',
          'It disappears from the classes you gave it to. Nothing is deleted — you can deploy it again whenever you like.',
          'Take it back', true);
        if (!yes) return;
        const r = await VW.teach.setShares(id, [], []);
        if (r && r.ok) { T.toast('Nobody can see it now'); await refreshAll(); }
        return;
      }
      deploySheet(id);
    }));
    box.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', function () {
      editSheet(b.dataset.edit);
    }));
    box.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', async function () {
      const m = S.materials.find(x => x.id === b.dataset.del); if (!m) return;
      const yes = await T.confirm('Delete “' + m.title + '”?',
        'It goes from your shelf and from everyone you gave it to. Work already built on it keeps its own copy of the words.',
        'Delete it', true);
      if (!yes) return;
      const r = await VW.teach.deleteMaterial(m.id);
      if (r && r.ok) { T.toast('Deleted'); await refreshAll(); }
    }));
  }


  /* ============================================================
     EDITING WHAT YOU MADE

     A material is not frozen once it is deployed. The title, the level,
     the line under it, the text itself, the questions — all of it is
     editable here, and the students see the change the next time they
     open it, because they read this row rather than a copy of it.
     Words inside a book stay where they were: a book is edited unit by
     unit, through unitSheet, which already knows how to keep the
     phonetics and the examples the model wrote.
     ============================================================ */

  function qRowsHtml(qs) {
    return (qs && qs.length ? qs : [{ q: '', a: '' }]).map((x, i) => qRowHtml(x, i)).join('');
  }
  function qRowHtml(x, i) {
    return '<div class="q-row" data-qrow>' +
      '<span class="q-n">' + (i + 1) + '</span>' +
      '<input data-qq maxlength="240" placeholder="The question" value="' + esc((x && x.q) || '') + '">' +
      '<input data-qa maxlength="160" placeholder="The answer you expect" value="' + esc((x && x.a) || '') + '">' +
      '<button class="btn-quiet" data-qdel title="Remove">&times;</button>' +
    '</div>';
  }
  function readQs(host) {
    return Array.prototype.slice.call(host.querySelectorAll('[data-qrow]')).map(function (r) {
      return { q: r.querySelector('[data-qq]').value.trim(), a: r.querySelector('[data-qa]').value.trim() };
    }).filter(function (x) { return x.q; });
  }
  function wireQs(host) {
    function renumber() {
      host.querySelectorAll('[data-qrow]').forEach(function (r, i) { r.querySelector('.q-n').textContent = i + 1; });
    }
    host.addEventListener('click', function (e) {
      const del = e.target.closest('[data-qdel]');
      if (del) { del.closest('[data-qrow]').remove(); renumber(); return; }
      const add = e.target.closest('[data-qadd]');
      if (add) {
        const box = host.querySelector('[data-qlist]');
        box.insertAdjacentHTML('beforeend', qRowHtml({}, box.children.length));
        renumber();
      }
    });
  }

  const LEVEL_OPTS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  function editSheet(id) {
    const m = S.materials.find(x => x.id === id);
    if (!m) return;
    const d = Object.assign({}, m.data || {});
    const isArticle = m.kind === 'article';
    const isListening = m.kind === 'listening';
    const takesText = isArticle || isListening;

    const sheet = T.sheet({
      wide: true,
      title: 'Edit “' + (m.title || 'this') + '”',
      sub: VW.material.label(m.kind) + ' · everyone you gave it to sees the change straight away.',
      body: '<div class="fields">' +
        '<div class="fr"><label for="eTitle">Title</label>' +
          '<input id="eTitle" maxlength="120" value="' + esc(m.title || '') + '"></div>' +
        '<div class="two">' +
          '<div class="fr"><label for="eLevel">Level</label><select id="eLevel">' +
            '<option value="">Not set</option>' +
            LEVEL_OPTS.map(l => '<option value="' + l + '"' + (m.level === l ? ' selected' : '') + '>' + l + '</option>').join('') +
          '</select></div>' +
          '<div class="fr"><label for="eSummary">One line about it</label>' +
            '<input id="eSummary" maxlength="180" placeholder="What is this for?" value="' + esc(m.summary || '') + '"></div>' +
        '</div>' +
        (isListening
          ? '<div class="fr"><label for="eUrl">Link to the recording</label>' +
              '<input id="eUrl" maxlength="500" placeholder="https://…" value="' + esc(d.url || '') + '"></div>'
          : '') +
        (takesText
          ? '<div class="fr"><label for="eBody">' + (isListening ? 'Transcript' : 'The text') + '</label>' +
              '<textarea id="eBody" rows="' + (isListening ? 10 : 16) + '" placeholder="' +
                (isListening ? 'What is said, in paragraphs.' : 'Leave a blank line between paragraphs.') +
              '">' + esc(d.body || '') + '</textarea>' +
              '<span class="hint" id="eCount"></span></div>'
          : '<div class="fr"><label>Words</label><span class="hint">A book is edited unit by unit — close this and press Edit on the unit you want.</span></div>') +
        (takesText
          ? '<div class="fr" id="eQs"><label>Questions</label>' +
              '<span class="hint">They answer these under the text; the marking happens on the server.</span>' +
              '<div data-qlist>' + qRowsHtml(d.questions) + '</div>' +
              '<button class="btn-quiet" data-qadd style="align-self:flex-start;margin-top:8px">+ Question</button></div>'
          : '') +
        '<div class="msg" id="eMsg"></div>' +
      '</div>',
      foot: '<span class="grow"></span><button class="btn btn-primary" data-go>Save changes</button>'
    });

    const qs = sheet.q('#eQs');
    if (qs) wireQs(qs);

    const bodyEl = sheet.q('#eBody');
    if (bodyEl) {
      const count = sheet.q('#eCount');
      const tally = function () {
        const n = (bodyEl.value.trim().match(/\S+/g) || []).length;
        count.textContent = n ? T.plural(n, 'word') : 'nothing written yet';
      };
      bodyEl.addEventListener('input', tally);
      tally();
    }

    sheet.q('[data-go]').addEventListener('click', async function () {
      const msg = sheet.q('#eMsg'); msg.className = 'msg';
      const title = sheet.q('#eTitle').value.trim();
      if (!title) { msg.className = 'msg err'; msg.textContent = 'It needs a title.'; return; }

      const next = Object.assign({}, d);
      if (isListening) {
        const url = sheet.q('#eUrl').value.trim();
        if (!url) { msg.className = 'msg err'; msg.textContent = 'It needs a link to play.'; return; }
        next.url = url;
      }
      if (takesText) {
        next.body = bodyEl.value.trim();
        if (isArticle && !next.body) { msg.className = 'msg err'; msg.textContent = 'There is nothing to read.'; return; }
        next.questions = readQs(qs);
      }

      this.disabled = true; msg.textContent = 'Saving…';
      const r = await VW.teach.updateMaterial(id, {
        title: title,
        level: sheet.q('#eLevel').value || null,
        summary: sheet.q('#eSummary').value.trim() || null,
        data: next
      });
      if (!r || !r.ok) { this.disabled = false; msg.className = 'msg err'; msg.textContent = 'Could not save it.'; return; }

      /* If a copy of this was ever pushed into the reader tables, keep it in
         step rather than leaving a stale twin behind. */
      if (isArticle && d.article_id) await VW.teach.publishArticle(id);
      if (isListening && d.video_uid) await VW.teach.publishListening(id);

      this.disabled = false;
      sheet.close();
      T.toast('Saved — your students have the new version.');
      await refreshAll();
    });
  }

  /* one sheet for handing anything to anybody */
  async function deploySheet(id) {
    const m = S.materials.find(x => x.id === id); if (!m) return;
    if (!S.classes.length) { T.toast('Open a class first — then you have somebody to give it to.'); return; }
    const s = T.sheet({
      title: 'Deploy “' + m.title + '”',
      sub: 'Tick a whole class, or pick students one by one. They read it inside Flamona — they cannot copy it, print it or photograph it.',
      body: '<div class="loading">Loading your classes…</div>',
      foot: '<span class="msg" id="shMsg"></span><span class="grow"></span><button class="btn btn-primary" data-go>Deploy</button>'
    });

    const [curShares, rolls] = await Promise.all([
      VW.teach.shares(id),
      Promise.all(S.classes.map(c => VW.teach.roll(c.id).then(r => ({ c: c, students: (r && r.students) || [] }))))
    ]);
    const haveC = {}, haveU = {};
    ((curShares && curShares.classes) || []).forEach(x => { haveC[x] = 1; });
    ((curShares && curShares.students) || []).forEach(x => { haveU[x] = 1; });

    s.q('.sheet-body').innerHTML = rolls.map(r =>
      '<div class="panel" style="margin-bottom:12px">' +
        '<label class="tick" style="font-weight:600;font-size:15px;color:var(--ink)">' +
          '<input type="checkbox" data-cls="' + esc(r.c.id) + '"' + (haveC[r.c.id] ? ' checked' : '') + '>' +
          esc(r.c.name) + '<span class="tag quiet" style="margin-left:auto">' + T.plural(r.students.length, 'student') + '</span></label>' +
        (r.students.length
          ? '<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border);display:grid;gap:8px">' +
            r.students.map(st => '<label class="tick" style="font-size:14px">' +
              '<input type="checkbox" data-usr="' + esc(st.user_id) + '"' + (haveU[st.user_id] ? ' checked' : '') + '>' +
              esc(st.name) + '</label>').join('') + '</div>'
          : '<div class="msg" style="margin-top:8px">Nobody has joined this one yet.</div>') +
      '</div>').join('');

    s.qa('[data-cls]').forEach(cb => cb.addEventListener('change', function () {
      cb.closest('.panel').querySelectorAll('[data-usr]').forEach(u => { u.checked = cb.checked; });
    }));

    s.q('[data-go]').addEventListener('click', async function () {
      const cls = [], usr = [];
      s.qa('[data-cls]').forEach(c => { if (c.checked) cls.push(c.dataset.cls); });
      s.qa('[data-usr]').forEach(u => {
        const c = u.closest('.panel').querySelector('[data-cls]');
        if (u.checked && !(c && c.checked)) usr.push(u.dataset.usr);
      });
      this.disabled = true;
      const r = await VW.teach.setShares(id, cls, usr);
      this.disabled = false;
      if (!r || !r.ok) { s.q('#shMsg').className = 'msg err'; s.q('#shMsg').textContent = 'Could not save.'; return; }
      s.close();
      T.toast(cls.length || usr.length
        ? 'Deployed to ' + [cls.length ? T.plural(cls.length, 'class', 'classes') : '',
                            usr.length ? T.plural(usr.length, 'student') : ''].filter(Boolean).join(' and ')
        : 'Nobody can see it now');
      await refreshAll();
      /* a group chat is the fastest way to tell them it is there */
      const names = cls.map(id2 => (S.classes.find(c => c.id === id2) || {}).name).filter(Boolean);
      cls.forEach(async function (id2) {
        const c = S.classes.find(x => x.id === id2);
        if (c && c.group_id) await VW.chat.send(c.group_id, 'Yangi material: “' + m.title + '”. Kutubxonangizda.', m.id);
      });
      if (names.length) T.toast('Told the group chats too.');
    });
  }

  /* by hand: the word editor from teach.js, in a sheet */
  function addByHand() {
    let level = S.vocab.level, vis = S.vocab.vis, words = null;
    const s = T.sheet({
      wide: true,
      title: 'Add a book by hand',
      sub: 'No allowance is spent on these — make as many as you like.',
      body: '<div class="fields">' +
        '<div class="fr"><label for="hTitle">Title</label><input id="hTitle" maxlength="140" placeholder="Unit 4 — describing people"></div>' +
        '<div class="two">' +
          '<div class="fr"><label>Level</label><div class="chips" id="hLevel">' +
            T.LEVELS.map(l => '<button class="chip' + (l === level ? ' on' : '') + '" data-v="' + l + '">' + l + '</button>').join('') +
          '</div></div>' +
          '<div class="fr"><label>Who can see it</label><div class="chips" id="hVis">' +
            '<button class="chip on" data-v="private">Private</button><button class="chip" data-v="public">Public</button>' +
          '</div></div>' +
        '</div>' +
        '<div id="hWords"></div><div class="msg" id="hMsg"></div></div>',
      foot: '<span class="grow"></span><button class="btn btn-primary" data-go>Save it</button>'
    });
    s.q('#hWords').innerHTML = T.wordEditorHtml();
    words = T.wireWordEditor(s.q('#hWords'));
    T.wireChips(s.q('#hLevel'), v => { level = v; });
    T.wireChips(s.q('#hVis'), v => { vis = v; });
    s.q('[data-go]').addEventListener('click', async function () {
      const msg = s.q('#hMsg'); msg.className = 'msg';
      const title = s.q('#hTitle').value.trim();
      const rows = words.read();
      if (!title) { msg.className = 'msg err'; msg.textContent = 'It needs a title.'; return; }
      if (!rows.length) { msg.className = 'msg err'; msg.textContent = 'Put at least one word in.'; return; }
      this.disabled = true; msg.textContent = 'Saving…';
      const r = await VW.teach.createMaterial({
        kind: 'book', title: title, level: level, visibility: vis, data: { words: rows }
      });
      this.disabled = false;
      if (!r || !r.ok) { msg.className = 'msg err'; msg.textContent = 'Could not save it.'; return; }
      s.close(); T.toast('On your shelf'); await refreshAll(); go('vocab', { keepScroll: true });
    });
  }

  /* ============================================================
     ARTICLE
     The text, the questions that go with it, the words worth
     keeping, and the classes it is handed to — one form, one press.
     ============================================================ */
  chipRow('aLevel', LEVELS, S.art.level, v => { S.art.level = v; });
  chipRow('aVis', ['private', 'public'], S.art.vis, v => { S.art.vis = v; paintVisNote(); }, ['Private', 'Public']);
  function paintVisNote() {
    $('aVisNote').textContent = S.art.vis === 'private'
      ? 'Only the classes you tick. It cannot be copied, printed or screenshotted.'
      : 'Anyone can read it from your public profile.';
  }
  paintVisNote();

  /* The comprehension questions and the key-word list used to be typed in
     here. They are not any more: a deployed article opens in the Articles
     reader and a deployed listening in the Listening player, and both write
     their own questions the way they do for every other piece on Flamona.
     One place where questions come from, not two. */

  $('aBody').addEventListener('input', function () {
    const n = this.value.trim() ? this.value.trim().split(/\s+/).length : 0;
    $('aCount').textContent = n + ' words · about ' + Math.max(1, Math.round(n / 200)) + ' min to read';
  });

  function classTicks(box) {
    $(box).innerHTML = S.classes.length ? S.classes.map(c =>
      '<label class="tick"><input type="checkbox" data-c="' + esc(c.id) + '">' + esc(c.name) +
      '<span class="rt">' + T.plural(c.members || 0, 'student') + '</span></label>').join('')
      : '<span class="hint">No classes yet — a public piece still works, but there is nobody to hand it to.</span>';
  }
  function ticked(box) {
    return Array.prototype.slice.call($(box).querySelectorAll('[data-c]:checked')).map(x => x.dataset.c);
  }

  function paintArticleSide() {
    classTicks('aClasses');
    const arts = S.materials.filter(m => m.kind === 'article').slice(0, 8);
    $('aList').innerHTML = arts.length ? arts.map(m => {
      const where = deployedTo(m.id);
      return '<div class="att"><span class="who"><b>' + esc(m.title) + '</b><span>' +
        esc([m.level, m.word_count ? m.word_count + ' words' : '', where.join(', ')].filter(Boolean).join(' · ')) +
        '</span></span>' +
        '<a class="btn-quiet" href="' + VW.material.href(m.id) + '">Preview</a>' +
        '<button class="btn-quiet" data-edit="' + esc(m.id) + '">Edit</button>' +
        (hasQ(m) ? '<button class="btn-quiet" data-answers="' + esc(m.id) + '">Answers</button>' : '') +
        '<button class="btn-quiet" data-del="' + esc(m.id) + '" title="Delete">&times;</button>' +
        '<span class="tag' + (where.length ? '' : ' quiet') + '">' +
        (where.length ? 'Live' : 'Draft') + '</span></div>';
    }).join('')
      : '<p style="font-size:13px;color:var(--ink-muted);line-height:1.6;margin-top:12px">Nothing yet. The first one you deploy shows up here.</p>';
    wireShelf($('aList'));
  }

  function resetArticle(tell) {
    ['aTitle', 'aSource', 'aSummary', 'aBody'].forEach(id => { $(id).value = ''; });
    $('aCount').textContent = '0 words · reading time is worked out for you';
    $('aMsg').textContent = ''; $('aMsg').className = 'msg';
    $('aClasses').querySelectorAll('[data-c]').forEach(x => { x.checked = false; });
    if (tell) T.toast('Cleared');
  }

  $('aDraft').addEventListener('click', () => deployArticle(false));
  $('aGo').addEventListener('click', () => deployArticle(true));

  async function deployArticle(share) {
    const msg = $('aMsg'); msg.className = 'msg';
    const title = $('aTitle').value.trim(), body = $('aBody').value.trim();
    if (!title) { msg.className = 'msg err'; msg.textContent = 'It needs a title.'; $('aTitle').focus(); return; }
    if (body.length < 40) { msg.className = 'msg err'; msg.textContent = 'There is not much of an article there yet.'; $('aBody').focus(); return; }
    const classes = share ? ticked('aClasses') : [];
    if (share && !classes.length && S.art.vis === 'private') {
      msg.className = 'msg err'; msg.textContent = 'Tick at least one class, or make it public.'; return;
    }

    $('aGo').disabled = true; $('aDraft').disabled = true;
    msg.textContent = share ? 'Deploying…' : 'Saving the draft…';

    const r = await VW.teach.createMaterial({
      kind: 'article', title: title, level: S.art.level, visibility: S.art.vis,
      summary: $('aSummary').value.trim() || null,
      data: {
        body: body,
        source: $('aSource').value.trim() || null
      }
    });
    if (!r || !r.ok) {
      $('aGo').disabled = false; $('aDraft').disabled = false;
      msg.className = 'msg err'; msg.textContent = 'Could not save it.'; return;
    }
    /* into the Articles table, so it opens in the reader the students use */
    const pub = await VW.teach.publishArticle(r.material.id);
    if (classes.length) {
      await VW.teach.setShares(r.material.id, classes, []);
      classes.forEach(async function (id) {
        const c = S.classes.find(x => x.id === id);
        if (c && c.group_id) await VW.chat.send(c.group_id, 'Yangi o‘qish: “' + title + '”.', r.material.id);
      });
    }
    $('aGo').disabled = false; $('aDraft').disabled = false;
    msg.className = pub && pub.ok ? 'msg ok' : 'msg err';
    msg.textContent = !(pub && pub.ok) ? 'Saved, but it could not be put in the reader — try deploying it again.'
      : classes.length ? 'Deployed to ' + T.plural(classes.length, 'class', 'classes') +
          ' — they read it in Articles, with its questions.'
      : 'Saved as a draft.';
    T.toast(classes.length ? 'Your students have it now, in their Articles reader.' : 'Draft saved to your shelf.');
    resetArticle(false);
    await refreshAll();
  }

  /* ============================================================
     LISTENING
     ============================================================ */
  chipRow('lLevel', LEVELS, S.lis.level, v => { S.lis.level = v; });
  chipRow('lVis', ['private', 'public'], S.lis.vis, v => { S.lis.vis = v; }, ['Private', 'Public']);

  function paintListeningSide() {
    classTicks('lClasses');
    const items = S.materials.filter(m => m.kind === 'listening');
    $('lLabel').textContent = items.length ? T.plural(items.length, 'listening', 'listenings') : '';
    $('lList').innerHTML = items.length ? items.map(m => {
      const where = deployedTo(m.id);
      return '<div class="hw-row"><span class="ic">' + VW.material.icon('listening') + '</span>' +
        '<span class="txt"><b>' + esc(m.title) + '</b><span>' +
          esc([m.level, (m.data && m.data.body) ? 'transcript' : 'no transcript', where.join(', ')].filter(Boolean).join(' · ')) +
        '</span></span>' +
        '<span class="tag' + (where.length ? ' solid' : ' quiet') + '">' + (where.length ? 'Deployed' : 'Draft') + '</span>' +
        '<span class="end"><a class="btn-quiet" href="' + VW.material.href(m.id) + '">Preview</a>' +
          '<button class="btn-quiet" data-edit="' + esc(m.id) + '">Edit</button>' +
          (hasQ(m) ? '<button class="btn-quiet" data-answers="' + esc(m.id) + '">Answers</button>' : '') +
          '<button class="btn' + (where.length ? ' btn-ghost' : ' btn-primary') + ' btn-sm" data-deploy="' + esc(m.id) + '">' +
            (where.length ? 'Unshare' : 'Deploy') + '</button>' +
          '<button class="btn-quiet" data-del="' + esc(m.id) + '" title="Delete">&times;</button></span></div>';
    }).join('')
      : '<div class="empty"><b>Nothing set yet</b>A link and a transcript is enough. Private listening plays inside Flamona and is never handed over as a file.</div>';
    wireShelf($('lList'));
  }

  function resetListening(tell) {
    ['lTitle', 'lUrl', 'lSummary', 'lText'].forEach(id => { $(id).value = ''; });
    $('lMsg').textContent = ''; $('lMsg').className = 'msg';
    $('lClasses').querySelectorAll('[data-c]').forEach(x => { x.checked = false; });
    if (tell) T.toast('Cleared');
  }

  $('lGo').addEventListener('click', () => deployListening());

  async function deployListening() {
    const msg = $('lMsg'); msg.className = 'msg';
    const title = $('lTitle').value.trim(), url = $('lUrl').value.trim();
    if (!title) { msg.className = 'msg err'; msg.textContent = 'It needs a title.'; $('lTitle').focus(); return; }
    if (!/^https?:\/\/\S+$/i.test(url)) { msg.className = 'msg err'; msg.textContent = 'Give it a link to play — YouTube, Vimeo or a direct audio file.'; $('lUrl').focus(); return; }
    const classes = ticked('lClasses');
    if (!classes.length && S.lis.vis === 'private') {
      msg.className = 'msg err'; msg.textContent = 'Tick at least one class, or make it public.'; return;
    }
    $('lGo').disabled = true; msg.textContent = 'Deploying…';
    const r = await VW.teach.createMaterial({
      kind: 'listening', title: title, level: S.lis.level, visibility: S.lis.vis,
      summary: $('lSummary').value.trim() || null,
      data: { url: url, body: $('lText').value.trim() }
    });
    if (!r || !r.ok) { $('lGo').disabled = false; msg.className = 'msg err'; msg.textContent = 'Could not save it.'; return; }
    /* into the listening library, so it opens in the player the students use */
    const pub = await VW.teach.publishListening(r.material.id);
    if (classes.length) {
      await VW.teach.setShares(r.material.id, classes, []);
      classes.forEach(async function (id) {
        const c = S.classes.find(x => x.id === id);
        if (c && c.group_id) await VW.chat.send(c.group_id, 'Yangi listening: “' + title + '”.', r.material.id);
      });
    }
    $('lGo').disabled = false;
    msg.className = pub && pub.ok ? 'msg ok' : 'msg err';
    msg.textContent = !(pub && pub.ok)
      ? (pub && pub.error === 'no_url' ? 'It needs a link to play.'
         : 'Saved, but it could not be put in the player — try deploying it again.')
      : classes.length ? 'Deployed to ' + T.plural(classes.length, 'class', 'classes') +
          ' — they open it in Listening, with its questions.'
      : 'Saved as a draft.';
    T.toast(classes.length ? 'Your students have it now, in their Listening player.' : 'Draft saved to your shelf.');
    resetListening(false);
    await refreshAll();
  }

  /* ============================================================
     GO
     ============================================================ */
  await refreshAll();

  /* a link straight into a view, so "Open group chat" survives a reload */
  const qs = new URLSearchParams(location.search);
  const wantClass = qs.get('class');
  if (wantClass) {
    const i = S.classes.findIndex(c => c.id === wantClass);
    go('class', { cls: i < 0 ? 0 : i });
  } else {
    go(qs.get('v') || 'progress');
  }

  /* the badge on the Chat row should be right even before the teacher
     opens it, and it should keep up while they are elsewhere */
  loadChat();
  setInterval(function () { if (S.view !== 'chat') loadChat(); }, 45000);
});
