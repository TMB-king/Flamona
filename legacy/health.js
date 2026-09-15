/* Flamona — My health.
   The wellbeing half of the same person: one row per day, and the person
   decides what a row contains. Reads and writes health_days / health_targets
   directly; both tables are locked to the owner by RLS and have no shared-read
   policy at all, so nothing here reaches a teacher, the leaderboard or another
   learner.

   Four metrics are built in and keep their own columns (sleep, water, movement,
   screen time), because the chat and the Progress card read them by name. Any
   metric beyond those lives in health_targets.custom and its daily values in
   health_days.extra — so a target can be CREATED and DELETED, not only edited,
   and a built-in can be switched off without losing what was already logged.

   No emoji anywhere: the icons are line glyphs, the same weight as the rails
   and menus the rest of the app is drawn with, and mood and energy are a
   labelled 1-5 scale rather than a row of faces.

   Everything is optional. A day where only sleep was logged is a real day — the
   balance score simply averages the metrics that were actually filled in. */
VW.boot(async function () {
  VW.initTheme();
  if (!VW.requireAuth()) return;

  /* This page carries its own column, so the app's nav column must not try to
     lay itself out beside it. */
  document.documentElement.classList.remove('nav-side');
  document.body.classList.remove('nav-side');

  var $ = function (id) { return document.getElementById(id); };
  var esc = VW.esc;
  $('app').hidden = false;

  /* ================= the column ================= */
  var body = document.body;
  var sideOpen = localStorage.getItem('vw_side') !== 'closed';
  function paintSide() {
    body.classList.toggle('side-collapsed', !sideOpen);
    try { localStorage.setItem('vw_side', sideOpen ? 'open' : 'closed'); } catch (e) {}
  }
  paintSide();
  $('sideCollapse').addEventListener('click', function () { sideOpen = false; paintSide(); });
  $('sideReopen').addEventListener('click', function () { sideOpen = true; paintSide(); });
  $('burger').addEventListener('click', function () { body.classList.add('side-open'); });
  $('scrim').addEventListener('click', function () { body.classList.remove('side-open'); });
  addEventListener('keydown', function (e) {
    if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === 'b') { e.preventDefault(); sideOpen = !sideOpen; paintSide(); }
    if (e.key === 'Escape') body.classList.remove('side-open');
  });
  $('themeToggle').addEventListener('click', function () {
    var dark = !document.documentElement.classList.contains('dark');
    if (VW.applyTheme) VW.applyTheme(dark ? 'dark' : 'light');
    else document.documentElement.classList.toggle('dark', dark);
  });
  (function () {
    var me = (VW.auth && VW.auth.current && VW.auth.current()) || {};
    var ini = (String(me.name || 'Y').trim().charAt(0) || 'Y').toUpperCase();
    $('meName').innerHTML = esc(me.name || 'You') + '<span class="sub">Student</span>';
    $('meAva').innerHTML = me.avatar ? '<img src="' + esc(me.avatar) + '" alt="">' : esc(ini);
  })();

  /* ================= icons ================= */
  function svg(d) {
    return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.9" ' +
           'stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
  }
  var ICON = {
    sleep_h:  svg('<path d="M3 18v-7a1 1 0 0 1 1-1h13a4 4 0 0 1 4 4v4"/><path d="M3 14h18"/><circle cx="7.5" cy="11.5" r="1.6"/>'),
    water:    svg('<path d="M12 3.5s5.5 5.7 5.5 9.4a5.5 5.5 0 0 1-11 0C6.5 9.2 12 3.5 12 3.5z"/>'),
    move_min: svg('<path d="M4 20l3.5-5 3-2.5"/><path d="M7.5 15l-1-4.5 4-3 3 2 3 .8"/><path d="M13.5 12.5l2.5 3 1 4.5"/><circle cx="14.2" cy="4.6" r="1.9"/>'),
    screen_h: svg('<rect x="7" y="2.6" width="10" height="18.8" rx="2.4"/><path d="M10.8 5.4h2.4"/>'),
    mood:     svg('<circle cx="12" cy="12" r="8.6"/><path d="M8.7 14.2a4.2 4.2 0 0 0 6.6 0"/><path d="M9.3 9.6h.01M14.7 9.6h.01" stroke-width="2.4"/>'),
    energy:   svg('<path d="M13.2 2.8L5.4 13.4h5.3l-.9 7.8 7.8-10.6h-5.3z"/>'),
    note:     svg('<path d="M4 20.2l.9-3.9L15.6 5.6a2 2 0 0 1 2.8 2.8L7.7 19.1z"/><path d="M14 7.4l2.6 2.6"/>'),
    custom:   svg('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/>'),
    cross:    svg('<path d="M6 6l12 12M18 6L6 18"/>'),
    eye:      svg('<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>'),
    eyeOff:   svg('<path d="M4 4l16 16"/><path d="M9.6 5.9A9.6 9.6 0 0 1 12 5.6c6 0 9.5 6.2 9.5 6.2a17 17 0 0 1-3.5 4.2"/><path d="M6.3 7.9A16.7 16.7 0 0 0 2.5 11.8S6 18 12 18a9.4 9.4 0 0 0 3.4-.6"/>')
  };

  /* ================= the metrics ================= */
  /* `lower` marks the ones where a smaller number is the good outcome: you are
     trying to stay under your screen-time target, not reach it. */
  var BUILTIN = [
    { k: 'sleep_h',  label: 'Sleep',       hint: 'Last night, in hours',    unit: 'h',   step: 0.5, dec: 1, max: 24,   quick: [6, 7, 8, 9] },
    { k: 'water',    label: 'Water',       hint: 'Glasses today',           unit: '',    step: 1,   dec: 0, max: 40,   quick: [4, 6, 8, 10] },
    { k: 'move_min', label: 'Movement',    hint: 'Minutes on your feet',    unit: 'min', step: 5,   dec: 0, max: 1440, quick: [15, 30, 45, 60] },
    { k: 'screen_h', label: 'Screen time', hint: 'Hours, outside studying', unit: 'h',   step: 0.5, dec: 1, max: 24,   lower: true, quick: [1, 2, 3, 4] }
  ];
  var BUILTIN_KEY = {}; BUILTIN.forEach(function (m) { BUILTIN_KEY[m.k] = m; });
  var DEFAULTS = { sleep_h: 8, water: 8, move_min: 30, screen_h: 4 };

  var SCALES = [
    { k: 'mood',   label: 'Mood',   hint: 'How the day felt', words: ['Awful', 'Poor', 'OK', 'Good', 'Great'] },
    { k: 'energy', label: 'Energy', hint: 'How much you had', words: ['Empty', 'Low', 'OK', 'Good', 'Full'] }
  ];

  var uid = null;
  var targets = Object.assign({}, DEFAULTS);   // built-in target numbers
  var custom = [];                             // metrics the person (or Flamona) made
  var offKeys = [];                            // built-ins switched off
  var days = {}, today = dayKey(new Date());
  var saveT = null, tgSaveT = null;

  function dayKey(d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function num(v) { var n = Number(v); return isFinite(n) ? n : null; }
  function fmt(v, dec) {
    if (v == null) return '—';
    return dec ? String(Math.round(v * 10) / 10) : String(Math.round(v));
  }
  function todayRow() {
    var r = days[today] || (days[today] = { day: today });
    if (!r.extra || typeof r.extra !== 'object') r.extra = {};
    return r;
  }

  /* The one list everything else reads: built-ins that are still on, then the
     ones that were invented, in the order they were made. */
  function metrics() {
    var out = BUILTIN.filter(function (m) { return offKeys.indexOf(m.k) < 0; })
      .map(function (m) { return Object.assign({}, m, { target: Number(targets[m.k]) || DEFAULTS[m.k], builtin: true }); });
    custom.forEach(function (c) {
      out.push({
        k: c.key, label: c.label,
        hint: (c.lower ? 'Stay under ' : '') + fmt(c.target, c.dec) + (c.unit ? ' ' + c.unit : '') + ' a day',
        unit: c.unit || '', step: c.step || 1, dec: c.dec || 0, max: 100000,
        lower: !!c.lower, target: c.target, custom: true
      });
    });
    return out;
  }
  function valueOf(row, m) { return m.custom ? num((row.extra || {})[m.k]) : num(row[m.k]); }
  function setValue(row, m, v) {
    if (m.custom) { if (!row.extra) row.extra = {}; row.extra[m.k] = v; }
    else row[m.k] = v;
  }

  /* ---------- how good a day was, 0..1 per metric ----------
     Reaching the target is 1. Overshooting a "more is better" metric is still 1 —
     ten glasses of water is not 125% of a good day. For a "stay under" metric the
     scale runs the other way: at or under target is 1, and it falls off from there. */
  function metricScore(m, value) {
    if (value == null) return null;
    var t = Number(m.target); if (!t) return null;
    if (m.lower) return value <= t ? 1 : Math.max(0, t / value);
    return Math.max(0, Math.min(1, value / t));
  }
  function dayScore(row) {
    if (!row) return null;
    var sum = 0, n = 0;
    metrics().forEach(function (m) {
      var s = metricScore(m, valueOf(row, m));
      if (s != null) { sum += s; n++; }
    });
    return n ? sum / n : null;
  }

  /* ---------- load ---------- */
  function readCustom(raw) {
    var arr = Array.isArray(raw) ? raw : [];
    return arr.map(function (c) {
      if (!c || typeof c !== 'object') return null;
      var key = String(c.key || '').slice(0, 40);
      var label = String(c.label || '').trim().slice(0, 24);
      var t = Number(c.target);
      if (!key || !label || !isFinite(t) || t <= 0) return null;
      return { key: key, label: label, unit: String(c.unit || '').trim().slice(0, 8),
               target: t, step: Number(c.step) > 0 ? Number(c.step) : 1,
               dec: Number(c.dec) === 1 ? 1 : 0, lower: !!c.lower };
    }).filter(Boolean).slice(0, 12);
  }
  async function load() {
    var s = await VW.sb.auth.getSession();
    uid = s && s.data && s.data.session && s.data.session.user && s.data.session.user.id;
    if (!uid) return;

    var from = dayKey(new Date(Date.now() - 13 * 864e5));
    var res = await Promise.all([
      VW.sb.from('health_targets').select('sleep_h,water,move_min,screen_h,custom,off').eq('user_id', uid).maybeSingle(),
      VW.sb.from('health_days').select('day,sleep_h,water,move_min,screen_h,mood,energy,note,extra').eq('user_id', uid).gte('day', from).order('day', { ascending: false })
    ]);
    var t = res[0] && res[0].data;
    if (t) {
      BUILTIN.forEach(function (m) { var v = num(t[m.k]); if (v != null) targets[m.k] = v; });
      custom = readCustom(t.custom);
      offKeys = (Array.isArray(t.off) ? t.off : []).map(String).filter(function (k) { return !!BUILTIN_KEY[k]; }).slice(0, 4);
    }
    days = {};
    ((res[1] && res[1].data) || []).forEach(function (r) {
      if (!r.extra || typeof r.extra !== 'object') r.extra = {};
      days[String(r.day).slice(0, 10)] = r;
    });
  }

  /* ---------- saving the day (debounced: the steppers are meant to be tapped fast) ---------- */
  function queueSave() {
    var el = $('hMsg'); if (el) { el.textContent = 'Saving…'; el.className = 'hsave'; }
    clearTimeout(saveT);
    saveT = setTimeout(saveToday, 700);
  }
  async function saveToday() {
    var row = todayRow();
    var patch = { user_id: uid, day: today, updated_at: new Date().toISOString() };
    BUILTIN.forEach(function (m) { patch[m.k] = num(row[m.k]); });
    patch.mood = row.mood == null ? null : Math.round(row.mood);
    patch.energy = row.energy == null ? null : Math.round(row.energy);
    patch.note = (row.note || '').trim() ? String(row.note).trim().slice(0, 500) : null;
    // only the keys that still exist, so a deleted target stops being written
    var live = {};
    custom.forEach(function (c) { var v = num((row.extra || {})[c.key]); if (v != null) live[c.key] = v; });
    patch.extra = live;
    var el = $('hMsg');
    try {
      var r = await VW.sb.from('health_days').upsert(patch, { onConflict: 'user_id,day' });
      if (r && r.error) throw r.error;
      if (el) { el.textContent = 'Saved'; el.className = 'hsave ok'; }
      paintWeeks(); paintJournal(); paintRail();
    } catch (e) {
      if (el) { el.textContent = 'Not saved — check your connection and try again.'; el.className = 'hsave'; }
    }
  }

  /* ---------- saving the targets ---------- */
  function queueTargetSave(msgEl) {
    clearTimeout(tgSaveT);
    tgSaveT = setTimeout(function () { saveTargets(msgEl); }, 500);
  }
  async function saveTargets(msgEl) {
    var el = msgEl || $('tgMsg');
    el.textContent = 'Saving…'; el.className = 'hsave';
    var patch = { user_id: uid, updated_at: new Date().toISOString(), custom: custom, off: offKeys };
    BUILTIN.forEach(function (m) { patch[m.k] = targets[m.k]; });
    try {
      var r = await VW.sb.from('health_targets').upsert(patch, { onConflict: 'user_id' });
      if (r && r.error) throw r.error;
      el.textContent = 'Saved'; el.className = 'hsave ok';
      paintCheckin(); paintBalance(); paintWeeks(); paintRail();
      return true;
    } catch (e) { el.textContent = 'Not saved — please try again.'; el.className = 'hsave'; return false; }
  }

  /* ================= the check-in ================= */
  /* One-tap values, so the common answer is never a dozen taps on "+". */
  function quickValues(m) {
    if (m.quick) return m.quick.slice();
    var t = Number(m.target) || 1, st = m.step || 1;
    var raw = [st, Math.round((t / 2) / st) * st, t, t + st];
    var seen = {}, out = [];
    raw.forEach(function (v) {
      v = Math.round(v * 100) / 100;
      if (v <= 0 || seen[v]) return;
      seen[v] = 1; out.push(v);
    });
    return out.sort(function (a, b) { return a - b; }).slice(0, 4);
  }
  function paintCheckin() {
    var row = todayRow(), list = metrics(), html = '';
    list.forEach(function (m) {
      var v = valueOf(row, m);
      var sc = metricScore(m, v);
      html +=
        '<div class="hrow' + (sc != null && sc >= 1 ? ' done' : '') + '" data-m="' + esc(m.k) + '">' +
          '<div class="hi">' + (m.builtin ? ICON[m.k] : ICON.custom) + '</div>' +
          '<div class="hl"><b>' + esc(m.label) + '</b><span>' + esc(m.hint) + '</span></div>' +
          '<div class="step">' +
            '<button type="button" data-dir="-1" aria-label="Less ' + esc(m.label) + '"' + (v == null || v <= 0 ? ' disabled' : '') + '>&minus;</button>' +
            '<span class="val"><input type="number" inputmode="decimal" step="' + m.step + '" min="0" max="' + m.max +
              '" value="' + (v == null ? '' : fmt(v, m.dec)) + '" placeholder="0" aria-label="' + esc(m.label) + '">' +
              (m.unit ? '<small>' + esc(m.unit) + '</small>' : '') + '</span>' +
            '<button type="button" data-dir="1" aria-label="More ' + esc(m.label) + '">+</button>' +
          '</div>' +
          '<div class="quick">' + quickValues(m).map(function (q) {
            var isGoal = Math.abs(q - m.target) < 1e-9;
            return '<button type="button" data-q="' + q + '" class="' + (v === q ? 'on ' : '') + (isGoal ? 'goal' : '') + '"' +
                   (isGoal ? ' title="Your target"' : '') + '>' + fmt(q, m.dec) + (m.unit ? ' ' + esc(m.unit) : '') + '</button>';
          }).join('') + '</div>' +
        '</div>';
    });

    SCALES.forEach(function (s) {
      var v = num(row[s.k]);
      html +=
        '<div class="hrow" data-scale="' + s.k + '">' +
          '<div class="hi">' + ICON[s.k] + '</div>' +
          '<div class="hl"><b>' + esc(s.label) + '</b><span>' + esc(s.hint) + '</span></div>' +
          '<div class="scale">' + s.words.map(function (w, i) {
            var n = i + 1;
            return '<button type="button" data-v="' + n + '" class="' + (v === n ? 'on' : '') +
                   '" aria-pressed="' + (v === n) + '" aria-label="' + esc(s.label) + ' ' + n + ' of 5">' +
                   '<b>' + n + '</b><span>' + esc(w) + '</span></button>';
          }).join('') + '</div>' +
        '</div>';
    });

    html +=
      '<div class="hrow" style="align-items:flex-start">' +
        '<div class="hi">' + ICON.note + '</div>' +
        '<div class="hl" style="flex:1 1 200px"><b>One line about today</b>' +
          '<input class="hin hnote" id="hNote" type="text" maxlength="500" placeholder="Anything worth remembering.">' +
        '</div>' +
      '</div>' +
      '<div class="hsave" id="hMsg"></div>';

    $('checkCard').innerHTML = html;
    $('hNote').value = row.note || '';
    $('hNote').addEventListener('input', function () { todayRow().note = this.value; queueSave(); });
  }

  function metricByKey(k) { return metrics().filter(function (m) { return m.k === k; })[0]; }
  function commit(m, next) {
    var row = todayRow();
    if (next == null) setValue(row, m, null);
    else setValue(row, m, Math.max(0, Math.min(m.max, Math.round(next * 100) / 100)));
    paintCheckin(); paintBalance(); paintRail(); queueSave();
  }

  $('checkCard').addEventListener('click', function (e) {
    var rowEl = e.target.closest('.hrow'); if (!rowEl) return;

    var stepBtn = e.target.closest('.step button');
    if (stepBtn) {
      var m = metricByKey(rowEl.dataset.m); if (!m) return;
      var cur = valueOf(todayRow(), m), dir = Number(stepBtn.dataset.dir);
      // the first tap on an untouched metric starts at one step, not at zero
      commit(m, cur == null ? (dir > 0 ? m.step : 0) : cur + dir * m.step);
      return;
    }
    var qBtn = e.target.closest('.quick button');
    if (qBtn) {
      var m2 = metricByKey(rowEl.dataset.m); if (!m2) return;
      var q = Number(qBtn.dataset.q);
      commit(m2, valueOf(todayRow(), m2) === q ? null : q);   // tapping the chosen one again clears it
      return;
    }
    var sBtn = e.target.closest('.scale button');
    if (sBtn) {
      var k = rowEl.dataset.scale, v = Number(sBtn.dataset.v), row = todayRow();
      row[k] = (row[k] === v) ? null : v;
      paintCheckin(); paintBalance(); queueSave();
    }
  });
  // typing the number straight in — the fast path when the answer is not near zero
  $('checkCard').addEventListener('change', function (e) {
    var inp = e.target.closest('.step input'); if (!inp) return;
    var m = metricByKey(e.target.closest('.hrow').dataset.m); if (!m) return;
    var v = String(inp.value).trim();
    commit(m, v === '' ? null : num(v));
  });
  $('checkCard').addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && e.target.closest('.step input')) { e.preventDefault(); e.target.blur(); }
  });

  /* ================= today's balance ================= */
  function paintBalance() {
    var row = todayRow(), list = metrics();
    var score = dayScore(row);
    var logged = list.filter(function (m) { return valueOf(row, m) != null; }).length;
    var pct = score == null ? 0 : Math.round(score * 100);

    $('balPct').textContent = pct + '%';
    $('balBar').style.width = pct + '%';
    $('balLbl').textContent = (score != null && pct >= 100) ? 'A full day' : "Today's balance";

    if (!list.length) {
      $('balHead').textContent = 'Nothing to track yet';
      $('balSub').textContent = 'Add a target and it appears here.';
    } else if (!logged) {
      $('balHead').textContent = 'Nothing logged yet';
      $('balSub').textContent = 'Tap a number below — one is enough to start.';
    } else {
      $('balHead').textContent = pct >= 90 ? 'A good day' : pct >= 60 ? 'A decent day' : pct >= 30 ? 'A thin day' : 'A hard day';
      $('balSub').textContent = logged + ' of ' + list.length + ' logged' +
        (row.mood ? ' · mood ' + row.mood + '/5' : '') + (row.energy ? ' · energy ' + row.energy + '/5' : '');
    }

    $('balMarks').innerHTML = list.map(function (m) {
      var v = valueOf(row, m);
      var s = metricScore(m, v);
      return '<div class="bal-mark' + (s != null && s >= 1 ? ' done' : '') + '"><b>' +
             (v == null ? '—' : fmt(v, m.dec)) + ' / ' + fmt(m.target, m.dec) + (m.unit ? ' ' + esc(m.unit) : '') +
             '</b><span>' + esc(m.label) + (m.lower ? ' (under)' : '') + '</span></div>';
    }).join('');

    var d = new Date();
    try { $('todayTag').textContent = d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long' }); }
    catch (e) { $('todayTag').textContent = today; }
  }

  /* ---------- the counts beside the menu rows ---------- */
  function paintRail() {
    var score = dayScore(todayRow());
    $('nToday').textContent = score == null ? '' : Math.round(score * 100) + '%';
    var logged = 0;
    for (var i = 13; i >= 0; i--) {
      if (dayScore(days[dayKey(new Date(Date.now() - i * 864e5))]) != null) logged++;
    }
    $('nTrend').textContent = logged ? logged + '/14' : '';
    var notes = Object.keys(days).filter(function (k) { return (days[k].note || '').trim(); }).length;
    $('nJrn').textContent = notes || '';
  }

  /* ================= the target editor =================
     Editing a number is the small half of this. The point is that a target can
     be MADE and UNMADE: a built-in can be switched off (its history is kept, it
     just stops being asked for), and anything invented here — by the person or
     by Flamona with their OK — can be deleted outright. */
  function paintTargets() {
    var rows = '';
    BUILTIN.forEach(function (m) {
      var isOff = offKeys.indexOf(m.k) >= 0;
      rows +=
        '<div class="tg-row' + (isOff ? ' off' : '') + '" data-tk="' + m.k + '">' +
          '<div class="tn"><b>' + esc(m.label) + '</b><span>' + (m.lower ? 'Stay under it' : 'Reach it') + ' every day</span></div>' +
          '<div class="tg-in"><input class="hin" type="number" min="0.5" max="' + m.max + '" step="' + m.step +
            '" value="' + (Number(targets[m.k]) || DEFAULTS[m.k]) + '" data-tg="' + m.k + '"' + (isOff ? ' disabled' : '') +
            ' aria-label="' + esc(m.label) + ' target">' + (m.unit ? '<span class="tu">' + esc(m.unit) + '</span>' : '') + '</div>' +
          '<div class="tg-acts">' +
            '<button type="button" class="icon-act" data-toggle="' + m.k + '" aria-pressed="' + isOff + '" title="' +
              (isOff ? 'Track this again' : 'Stop tracking this') + '">' + (isOff ? ICON.eyeOff : ICON.eye) + '</button>' +
          '</div>' +
        '</div>';
    });
    custom.forEach(function (c) {
      rows +=
        '<div class="tg-row" data-tk="' + esc(c.key) + '">' +
          '<div class="tn"><b>' + esc(c.label) + '</b><span>' + (c.lower ? 'Stay under it' : 'Reach it') + ' every day</span>' +
            '<span class="made">Yours</span></div>' +
          '<div class="tg-in"><input class="hin" type="number" min="0.5" max="100000" step="' + c.step +
            '" value="' + c.target + '" data-tg="' + esc(c.key) + '" aria-label="' + esc(c.label) + ' target">' +
            (c.unit ? '<span class="tu">' + esc(c.unit) + '</span>' : '') + '</div>' +
          '<div class="tg-acts">' +
            '<button type="button" class="icon-act danger" data-del="' + esc(c.key) + '" title="Delete this target">' + ICON.cross + '</button>' +
          '</div>' +
        '</div>';
    });
    $('tgList').innerHTML = rows || '<p class="empty">Every target is switched off. Add one below.</p>';
    var on = metrics().length;
    $('tgCount').textContent = on + (on === 1 ? ' target' : ' targets');
  }

  $('tgList').addEventListener('change', function (e) {
    var inp = e.target.closest('input[data-tg]'); if (!inp) return;
    var k = inp.dataset.tg, v = Number(inp.value);
    var b = BUILTIN_KEY[k], max = b ? b.max : 100000;
    if (!isFinite(v) || v <= 0 || v > max) {
      $('tgMsg').textContent = 'A target has to be a number above zero.';
      $('tgMsg').className = 'hsave';
      return;
    }
    v = Math.round(v * 100) / 100;
    if (b) targets[k] = v;
    else custom.forEach(function (c) { if (c.key === k) c.target = v; });
    queueTargetSave($('tgMsg'));
  });
  $('tgList').addEventListener('click', function (e) {
    var t = e.target.closest('[data-toggle]');
    if (t) {
      var k = t.dataset.toggle, i = offKeys.indexOf(k);
      if (i >= 0) offKeys.splice(i, 1); else offKeys.push(k);
      paintTargets(); saveTargets($('tgMsg'));
      return;
    }
    var d = e.target.closest('[data-del]');
    if (d) {
      var key = d.dataset.del;
      var m = custom.filter(function (c) { return c.key === key; })[0];
      if (!m) return;
      if (!confirm('Delete "' + m.label + '"? It stops being tracked from today.')) return;
      custom = custom.filter(function (c) { return c.key !== key; });
      paintTargets(); saveTargets($('tgMsg'));
    }
  });

  /* ---------- making a new one ---------- */
  $('nwDir').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-dir]'); if (!b) return;
    [].forEach.call(this.querySelectorAll('button'), function (x) { x.classList.toggle('on', x === b); });
  });
  $('nwAdd').addEventListener('click', async function () {
    var msg = $('nwMsg');
    var label = $('nwLabel').value.trim().slice(0, 24);
    var unit = $('nwUnit').value.trim().slice(0, 8);
    var target = Number($('nwTarget').value);
    var step = Number($('nwStep').value);
    var lower = $('nwDir').querySelector('button.on').dataset.dir === 'down';

    msg.className = 'hsave';
    if (!label) { msg.textContent = 'Give it a name first.'; return; }
    if (!isFinite(target) || target <= 0 || target > 100000) { msg.textContent = 'The daily amount has to be a number above zero.'; return; }
    if (!isFinite(step) || step <= 0) step = target >= 20 ? 5 : 1;
    if (custom.length >= 12) { msg.textContent = 'Twelve of your own is the limit — delete one first.'; return; }
    var taken = custom.concat(BUILTIN.map(function (b) { return { label: b.label }; }))
      .some(function (c) { return c.label.toLowerCase() === label.toLowerCase(); });
    if (taken) { msg.textContent = 'You are already tracking something by that name.'; return; }

    custom.push({
      key: 'c_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      label: label, unit: unit,
      target: Math.round(target * 100) / 100,
      step: Math.round(step * 100) / 100,
      dec: (target % 1 || step % 1) ? 1 : 0,
      lower: lower
    });
    $('nwLabel').value = ''; $('nwUnit').value = ''; $('nwTarget').value = ''; $('nwStep').value = '';
    paintTargets();
    var ok = await saveTargets(msg);
    if (ok) msg.textContent = 'Added — it is on your check-in now.';
  });

  /* ================= the last two weeks ================= */
  function paintWeeks() {
    var cells = [], scores = [], sleeps = [], moves = [], moods = [];
    for (var i = 13; i >= 0; i--) {
      var d = new Date(Date.now() - i * 864e5);
      var key = dayKey(d), row = days[key], s = dayScore(row);
      scores.push({ key: key, s: s });
      if (row) {
        if (num(row.sleep_h) != null) sleeps.push(num(row.sleep_h));
        if (num(row.move_min) != null) moves.push(num(row.move_min));
        if (num(row.mood) != null) moods.push(num(row.mood));
      }
      var h = s == null ? 0 : Math.max(4, Math.round(s * 100));
      var lbl;
      try { lbl = d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2); } catch (e) { lbl = String(d.getDate()); }
      cells.push('<div class="d' + (key === today ? ' today' : '') + '" title="' + key +
        (s == null ? ' — nothing logged' : ' — ' + Math.round(s * 100) + '%') + '">' +
        '<div class="bar"><i style="height:' + h + '%"></i></div><div class="lb">' + esc(lbl) + '</div></div>');
    }
    $('wkChart').innerHTML = cells.join('');

    // a day counts towards the streak once anything at all is logged on it
    var streak = 0;
    for (var j = scores.length - 1; j >= 0; j--) {
      if (scores[j].s != null) streak++;
      else if (scores[j].key !== today) break;      // today still empty does not break yesterday's run
    }
    var avg = function (a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; };
    $('stStreak').textContent = streak;
    $('stAvgSleep').textContent = sleeps.length ? (Math.round(avg(sleeps) * 10) / 10) + 'h' : '—';
    $('stMove').textContent = moves.length ? Math.round(avg(moves)) + 'm' : '—';
    $('stMood').textContent = moods.length ? (Math.round(avg(moods) * 10) / 10) + '/5' : '—';
    var logged = scores.filter(function (x) { return x.s != null; }).length;
    $('wkTag').textContent = logged + ' of 14 days logged';
  }

  /* ================= what they wrote ================= */
  function paintJournal() {
    var keys = Object.keys(days).filter(function (k) { return (days[k].note || '').trim(); }).sort().reverse().slice(0, 14);
    $('jrnTag').textContent = keys.length ? keys.length + (keys.length === 1 ? ' entry' : ' entries') : '';
    if (!keys.length) {
      $('jrn').innerHTML = '<p class="empty">Nothing written down yet. The one line on Check in is the whole feature.</p>';
      return;
    }
    $('jrn').innerHTML = keys.map(function (k) {
      var d = new Date(k + 'T00:00:00'), lbl = k;
      try { lbl = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }); } catch (e) {}
      return '<div class="j"><time datetime="' + esc(k) + '">' + esc(lbl) + '</time><p>' + esc(days[k].note) + '</p></div>';
    }).join('');
  }

  /* ================= panes ================= */
  var PANES = {
    today:   { el: 'paneToday',   title: 'Check in',
               lede: 'English is one part of a day. Sleep, movement and how you actually feel are the rest of it — and they decide whether the studying sticks. Log them in ten seconds.' },
    trends:  { el: 'paneTrends',  title: 'Trends',
               lede: 'Two weeks of days, side by side. One thin day means nothing; five in a row is worth noticing.' },
    journal: { el: 'paneJournal', title: 'Journal',
               lede: 'The one line you wrote at the end of each day, newest first.' },
    targets: { el: 'paneTargets', title: 'Targets',
               lede: 'What you are aiming for — yours to add to, switch off or delete. Nothing here is scored against anybody else.' }
  };
  var firstShow = true;
  function show(name) {
    if (!PANES[name]) name = 'today';
    Object.keys(PANES).forEach(function (k) { $(PANES[k].el).hidden = (k !== name); });
    document.querySelectorAll('.side-item[data-tab]').forEach(function (b) {
      b.classList.toggle('on', b.dataset.tab === name);
    });
    $('paneTitle').textContent = PANES[name].title;
    $('paneLede').textContent = PANES[name].lede;
    $('barTitle').textContent = PANES[name].title;
    body.classList.remove('side-open');
    try { if (location.hash.slice(1) !== name) history.replaceState(null, '', '#' + name); } catch (e) {}
    if (name === 'targets') paintTargets();
    // moving between panes returns you to the top; arriving on the page does not
    if (!firstShow) { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); } }
    firstShow = false;
  }
  document.querySelectorAll('.side-item[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () { show(b.dataset.tab); });
  });
  $('tgJump').addEventListener('click', function () { show('targets'); });
  addEventListener('hashchange', function () { show(location.hash.slice(1)); });

  /* ================= go ================= */
  try { await load(); } catch (e) {}
  paintCheckin(); paintBalance(); paintWeeks(); paintJournal(); paintRail();
  show((location.hash || '').slice(1) || 'today');
});
