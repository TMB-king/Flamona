/* ============================================================
   Flamona — small shared parts for the teaching pages.
   A sheet, a toast, a confirm, and the handful of formatters that
   would otherwise be copied into four files and drift apart.
   Load after vw.js.
   ============================================================ */
(function (w) {
  const T = {};

  T.$ = id => document.getElementById(id);
  T.esc = s => (window.VW && VW.esc) ? VW.esc(s == null ? '' : String(s))
    : String(s == null ? '' : s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]));

  /* ---------- toast ---------- */
  let toastBox = null;
  T.toast = function (text, ms) {
    if (!toastBox) {
      toastBox = document.createElement('div');
      toastBox.className = 'toasts';
      document.body.appendChild(toastBox);
    }
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = String(text || '');
    el.setAttribute('role', 'status');
    toastBox.appendChild(el);
    setTimeout(() => {
      el.classList.add('leaving');
      setTimeout(() => el.remove(), 260);
    }, Math.max(1200, ms || 2600));
    return el;
  };

  /* ---------- sheet ----------
     One modal for every "type this in and press the button" moment. The
     caller passes markup for the body and the buttons; everything about
     closing (backdrop, ✕, Escape, focus) is handled here so no page has to
     remember it.                                                          */
  T.sheet = function (opts) {
    opts = opts || {};
    const back = document.createElement('div');
    back.className = 'sheet-back';
    back.innerHTML =
      '<div class="sheet' + (opts.wide ? ' wide' : '') + '" role="dialog" aria-modal="true">' +
        '<div class="sheet-head"><div><h3>' + T.esc(opts.title || '') + '</h3>' +
          (opts.sub ? '<p>' + T.esc(opts.sub) + '</p>' : '') + '</div>' +
          '<button class="sheet-x" type="button" aria-label="Close">✕</button></div>' +
        '<div class="sheet-body">' + (opts.body || '') + '</div>' +
        (opts.foot ? '<div class="sheet-foot">' + opts.foot + '</div>' : '') +
      '</div>';
    document.body.appendChild(back);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    requestAnimationFrame(() => back.classList.add('open'));

    let closed = false;
    function close() {
      if (closed) return; closed = true;
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', onKey);
      back.remove();
      if (opts.onClose) { try { opts.onClose(); } catch (e) {} }
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', onKey);
    back.addEventListener('mousedown', e => { if (e.target === back) close(); });
    back.querySelector('.sheet-x').addEventListener('click', close);

    const api = { el: back, close: close, q: sel => back.querySelector(sel), qa: sel => back.querySelectorAll(sel) };
    setTimeout(() => {
      const f = back.querySelector('input, textarea, select');
      if (f && !opts.noFocus) { try { f.focus(); } catch (e) {} }
    }, 60);
    return api;
  };

  /* ---------- confirm ----------
     Never window.confirm(): it looks like the browser scolding the user and
     it cannot say what is actually about to happen.                        */
  T.confirm = function (title, body, okLabel, danger) {
    return new Promise(resolve => {
      let done = false;
      const s = T.sheet({
        title: title,
        body: '<p style="font-size:14.5px;line-height:1.7;color:var(--ink-mid)">' + (body || '') + '</p>',
        foot: '<span class="grow"></span>' +
              '<button class="btn btn-ghost btn-sm" data-no>Keep it</button>' +
              '<button class="btn btn-primary btn-sm" data-yes>' + T.esc(okLabel || 'Do it') + '</button>',
        noFocus: true,
        onClose: () => { if (!done) { done = true; resolve(false); } }
      });
      s.q('[data-no]').addEventListener('click', () => { done = true; resolve(false); s.close(); });
      s.q('[data-yes]').addEventListener('click', () => { done = true; resolve(true); s.close(); });
      if (danger) s.q('[data-yes]').style.background = 'var(--danger)';
    });
  };

  /* ---------- dates ---------- */
  T.date = function (iso) {
    if (!iso) return '';
    try { return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch (e) { return ''; }
  };
  T.dateTime = function (iso) {
    if (!iso) return '';
    try { return new Date(iso).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
    catch (e) { return ''; }
  };
  /* "in 3 days" / "2 hours ago" — a deadline reads better as a distance
     than as a date the reader has to subtract in their head. */
  T.when = function (iso) {
    if (!iso) return '';
    const ms = new Date(iso).getTime() - Date.now();
    const a = Math.abs(ms), past = ms < 0;
    const mins = Math.round(a / 6e4), hrs = Math.round(a / 36e5), days = Math.round(a / 864e5);
    let s;
    if (mins < 1) s = 'just now';
    else if (mins < 60) s = mins + (mins === 1 ? ' minute' : ' minutes');
    else if (hrs < 24) s = hrs + (hrs === 1 ? ' hour' : ' hours');
    else if (days < 31) s = days + (days === 1 ? ' day' : ' days');
    else return T.date(iso);
    if (s === 'just now') return s;
    return past ? s + ' ago' : 'in ' + s;
  };
  // for <input type="datetime-local">, which wants local time with no zone
  T.toLocalInput = function (iso) {
    const d = iso ? new Date(iso) : new Date();
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
  };
  T.fromLocalInput = function (v) {
    if (!v) return null;
    const d = new Date(v);
    return isNaN(d.getTime()) ? null : d.toISOString();
  };

  /* ---------- people ---------- */
  T.initials = n => (String(n || 'S').trim().charAt(0) || 'S').toUpperCase();
  T.ava = function (url, name) {
    return '<span class="ava">' + (url
      ? '<img src="' + T.esc(url) + '" alt="" loading="lazy">'
      : T.esc(T.initials(name))) + '</span>';
  };

  /* ---------- misc ---------- */
  T.plural = (n, one, many) => n + ' ' + (n === 1 ? one : (many || one + 's'));
  T.pct = n => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));
  T.bar = function (n) { return '<div class="bar"><i style="width:' + T.pct(n) + '%"></i></div>'; };
  T.copy = async function (text, btn) {
    try { await navigator.clipboard.writeText(text); T.toast('Copied'); if (btn) { const o = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = o; }, 1500); } }
    catch (e) { T.toast('Select it and copy by hand'); }
  };
  T.LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  /* Every teaching page is gated the same way: signed in, and set up as a
     teacher. The database refuses the rest regardless — this is only so the
     person sees a sentence instead of an empty screen. */
  T.gateTeacher = function () {
    if (VW.isTeacher()) { const m = T.$('main'); if (m) m.hidden = false; return true; }
    const g = T.$('gate'); if (g) g.hidden = false;
    if (VW.mountFooter) VW.mountFooter();
    return false;
  };

  /* --- more parts appended below --- */
  w.T = T;
})(window);

/* ============================================================
   Flamona — the pieces both teaching pages need: the chip rows, the
   word editor, the "set vocabulary" sheet and the report. They live
   here rather than in one page so the other page cannot drift.
   ============================================================ */
(function (T) {
  const esc = T.esc;

  /* one row of choices where exactly one is on */
  T.wireChips = function (box, onPick) {
    if (!box) return;
    box.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        box.querySelectorAll('.chip').forEach(function (o) { o.classList.toggle('on', o === b); });
        if (onPick) onPick(b.dataset.v);
      });
    });
  };

  T.wordRowHtml = function (r) {
    r = r || {};
    return '<div class="wordrow">' +
      '<input placeholder="reluctant" maxlength="80" data-w value="' + esc(r.word || '') + '">' +
      '<input placeholder="istamaydigan" maxlength="160" data-u value="' + esc(r.uz || '') + '">' +
      '<button type="button" class="del" data-x aria-label="Remove">×</button></div>';
  };

  T.wordEditorHtml = function (rows) {
    rows = (rows && rows.length) ? rows : [{}, {}, {}];
    return '<div class="fr"><label>Words</label>' +
      '<div class="wordhead"><span>English</span><span>Uzbek</span><span></span></div>' +
      '<div class="wordgrid" data-words>' + rows.map(T.wordRowHtml).join('') + '</div>' +
      '<div class="actions" style="margin-top:9px">' +
        '<button type="button" class="btn btn-ghost btn-sm" data-addrow>Add a row</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-paste>Paste a list</button>' +
        '<span class="msg" data-count style="margin-left:auto"></span>' +
      '</div></div>';
  };

  /* One paste box saves twenty rows of typing. Teachers arrive with the list
     already written somewhere, and it is nearly always "word", a separator,
     then the meaning. */
  T.parsePasted = function (text) {
    const out = [];
    String(text || '').split(/\r?\n/).forEach(function (line) {
      line = line.trim();
      if (!line) return;
      const m = line.split(/\s*(?:—|–|\t|\s-\s|\s=\s|:|;|,)\s*/);
      const w = (m[0] || '').trim();
      const u = m.slice(1).join(', ').trim();
      if (w && u) out.push({ word: w.slice(0, 80), uz: u.slice(0, 160) });
    });
    return out;
  };

  T.wireWordEditor = function (root) {
    const grid = root.querySelector('[data-words]');
    const count = root.querySelector('[data-count]');
    function read() {
      return Array.prototype.slice.call(grid.querySelectorAll('.wordrow')).map(function (r) {
        return { word: r.querySelector('[data-w]').value.trim(), uz: r.querySelector('[data-u]').value.trim() };
      }).filter(function (r) { return r.word && r.uz; });
    }
    function tally() {
      const n = read().length;
      count.textContent = n ? T.plural(n, 'word') + ' ready' : 'nothing yet';
    }
    function add(rows) {
      grid.insertAdjacentHTML('beforeend', (rows || [{}]).map(T.wordRowHtml).join(''));
      wire(); tally();
    }
    function wire() {
      grid.querySelectorAll('[data-x]').forEach(function (b) {
        if (b.dataset.wired) return; b.dataset.wired = '1';
        b.addEventListener('click', function () {
          if (grid.querySelectorAll('.wordrow').length > 1) b.closest('.wordrow').remove();
          else b.closest('.wordrow').querySelectorAll('input').forEach(function (i) { i.value = ''; });
          tally();
        });
      });
      grid.querySelectorAll('input').forEach(function (i) {
        if (i.dataset.wired) return; i.dataset.wired = '1';
        i.addEventListener('input', function () {
          tally();
          // typing in the last row makes another, so the list never runs out
          const rows = grid.querySelectorAll('.wordrow');
          if (i.closest('.wordrow') === rows[rows.length - 1] && i.value.trim()) add();
        });
      });
    }
    root.querySelector('[data-addrow]').addEventListener('click', function () { add(); });
    root.querySelector('[data-paste]').addEventListener('click', function () {
      const ps = T.sheet({
        title: 'Paste your list',
        sub: 'One word to a line, the English first. A dash, a comma, a colon or a tab between the two — whichever you already use.',
        body: '<div class="fr"><textarea id="pasteBox" style="min-height:200px" placeholder="reluctant — istamaydigan"></textarea>' +
              '<span class="hint">Lines that cannot be split in two are skipped, and it tells you how many made it.</span></div>',
        foot: '<span class="grow"></span><button class="btn btn-primary" data-go>Add them</button>'
      });
      ps.q('[data-go]').addEventListener('click', function () {
        const rows = T.parsePasted(ps.q('#pasteBox').value);
        if (!rows.length) { T.toast('Nothing there could be split into a word and a meaning.'); return; }
        grid.querySelectorAll('.wordrow').forEach(function (r) {
          if (!r.querySelector('[data-w]').value.trim() && !r.querySelector('[data-u]').value.trim()) r.remove();
        });
        add(rows);
        ps.close();
        T.toast(T.plural(rows.length, 'word') + ' added');
      });
    });
    wire(); tally();
    return { read: read, add: add };
  };
})(window.T);

/* ============================================================
   Setting vocabulary, and reading back who did it.
   ============================================================ */
(function (T) {
  const esc = T.esc;

  T.STATUS_TAG = {
    passed: '<span class="tag good">passed</span>',
    trying: '<span class="tag">trying</span>',
    missed: '<span class="tag bad">missed it</span>',
    waiting: '<span class="tag quiet">not started</span>'
  };

  /* opts: { classes, materials, preClass, onNoClass, onDone } */
  T.workSheet = function (opts) {
    opts = opts || {};
    const classes = opts.classes || [];
    if (!classes.length) {
      T.toast('Open a class first — work is set for a class.');
      if (opts.onNoClass) opts.onNoClass();
      return;
    }
    let cls = opts.preClass || classes[0].id, req = 100, source = 'type', words = null;
    /* A book is a list of units; one made before units existed reads as a
       single unit so the picker never has to know the difference. */
    function unitsOf(m) {
      const d = (m && m.data) || {};
      if (Array.isArray(d.units) && d.units.length) return d.units;
      if (Array.isArray(d.words) && d.words.length) {
        return [{ n: 1, id: 'u1', name: 'Unit 1', subtitle: '', words: d.words }];
      }
      return [];
    }
    const books = (opts.materials || []).filter(function (m) {
      return m.kind === 'book' && unitsOf(m).length;
    });
    if (opts.preBook && books.some(function (b) { return b.id === opts.preBook; })) source = 'book';

    const s = T.sheet({
      wide: true,
      title: 'Set vocabulary',
      sub: 'Type the words in, or pull them straight off one of your books. Flamona marks every attempt — only the score you ask for counts as done.',
      body:
        '<div class="fields">' +
          '<div class="fr"><label>Which class</label><div class="chips" id="wCls">' +
            classes.map(function (c) {
              return '<button class="chip' + (c.id === cls ? ' on' : '') + '" data-v="' + esc(c.id) + '">' + esc(c.name) + '</button>';
            }).join('') +
          '</div></div>' +
          '<div class="fr"><label for="wTitle">What to call it</label>' +
            '<input id="wTitle" maxlength="140" placeholder="Unit 4 — words for Monday"></div>' +
          '<div class="fr"><label for="wNote">Instructions</label>' +
            '<textarea id="wNote" maxlength="800" style="min-height:70px" placeholder="Optional. “Learn these by Monday — we start the unit with a dictation.”"></textarea></div>' +
          '<div class="two">' +
            '<div class="fr"><label for="wDue">Deadline</label><input id="wDue" type="datetime-local">' +
              '<span class="hint">Leave it empty and there is no clock on it. A pass after the deadline is recorded but does not count.</span></div>' +
            '<div class="fr"><label>Score needed</label><div class="chips" id="wReq">' +
              [100, 90, 80].map(function (n) { return '<button class="chip' + (n === 100 ? ' on' : '') + '" data-v="' + n + '">' + n + '%</button>'; }).join('') +
            '</div><span class="hint">100% is the point of a vocabulary list: they keep going until every word is right.</span></div>' +
          '</div>' +
          (books.length
            ? '<div class="fr"><label>Where the words come from</label><div class="chips" id="wSrc">' +
                '<button class="chip' + (source === 'type' ? ' on' : '') + '" data-v="type">Type them in</button>' +
                '<button class="chip' + (source === 'book' ? ' on' : '') + '" data-v="book">From one of my books</button></div></div>' +
              '<div class="two" id="wBookPick"' + (source === 'book' ? '' : ' hidden') + '>' +
                '<div class="fr"><label for="wBook">Which book</label><select id="wBook">' +
                  books.map(function (b) {
                    return '<option value="' + esc(b.id) + '"' + (b.id === opts.preBook ? ' selected' : '') + '>' +
                      esc(b.title) + ' — ' + T.plural(unitsOf(b).length, 'unit') + '</option>';
                  }).join('') +
                '</select></div>' +
                '<div class="fr"><label for="wUnit">Which unit</label><select id="wUnit"></select>' +
                  '<span class="hint">The words are copied in, so editing the book later never changes work already set.</span></div>' +
              '</div>'
            : '') +
          '<div id="wWords"></div>' +
          '<div class="msg" id="wMsg"></div>' +
        '</div>',
      foot: '<span class="grow"></span><button class="btn btn-primary" data-go>Set it</button>'
    });

    s.q('#wWords').innerHTML = T.wordEditorHtml();
    words = T.wireWordEditor(s.q('#wWords'));

    T.wireChips(s.q('#wCls'), function (v) { cls = v; });
    T.wireChips(s.q('#wReq'), function (v) { req = +v; });
    if (books.length) {
      T.wireChips(s.q('#wSrc'), function (v) {
        source = v;
        s.q('#wBookPick').hidden = v !== 'book';
        if (v === 'book') { paintUnits(); pullBook(); }
      });
      s.q('#wBook').addEventListener('change', function () { paintUnits(); pullBook(); });
      s.q('#wUnit').addEventListener('change', pullBook);
      if (source === 'book') { paintUnits(); pullBook(); }
    }

    function currentBook() {
      return books.find(function (x) { return x.id === s.q('#wBook').value; });
    }
    function paintUnits() {
      const b = currentBook(); if (!b) return;
      const us = unitsOf(b);
      const total = us.reduce(function (a, u) { return a + (u.words || []).length; }, 0);
      s.q('#wUnit').innerHTML =
        '<option value="all">The whole book — ' + T.plural(total, 'word') + '</option>' +
        us.map(function (u, i) {
          return '<option value="' + i + '">' + esc(u.name || ('Unit ' + (i + 1))) +
            (u.subtitle ? ' · ' + esc(u.subtitle) : '') + ' — ' + (u.words || []).length + '</option>';
        }).join('');
      if (b.id === opts.preBook && typeof opts.preUnit === 'number') s.q('#wUnit').value = String(opts.preUnit);
    }
    function pullBook() {
      const b = currentBook(); if (!b) return;
      const us = unitsOf(b);
      const pick = s.q('#wUnit').value;
      const chosen = pick === 'all' ? us : [us[+pick]].filter(Boolean);
      const rows = chosen.reduce(function (a, u) { return a.concat(u.words || []); }, []);
      s.q('#wWords').innerHTML = T.wordEditorHtml(rows.map(function (w) { return { word: w.word, uz: w.uz }; }));
      words = T.wireWordEditor(s.q('#wWords'));
      if (!s.q('#wTitle').value.trim()) {
        s.q('#wTitle').value = pick === 'all' ? b.title
          : b.title + ' — ' + ((us[+pick] && us[+pick].name) || ('Unit ' + (+pick + 1)));
      }
    }

    s.q('[data-go]').addEventListener('click', async function () {
      const msg = s.q('#wMsg'); msg.className = 'msg';
      const title = s.q('#wTitle').value.trim();
      const rows = words.read();
      if (!title) { msg.className = 'msg err'; msg.textContent = 'Give it a name your students will recognise.'; return; }
      if (!rows.length) { msg.className = 'msg err'; msg.textContent = 'There are no words in it yet.'; return; }
      this.disabled = true; msg.textContent = 'Setting it…';
      const r = await VW.teach.createAssignment({
        class_id: cls, title: title, words: rows,
        instructions: s.q('#wNote').value.trim() || null,
        due_at: T.fromLocalInput(s.q('#wDue').value),
        require_pct: req,
        material_id: (source === 'book' && books.length) ? s.q('#wBook').value : null
      });
      this.disabled = false;
      if (!r || !r.ok) {
        msg.className = 'msg err';
        msg.textContent = (r && r.error === 'not_your_class') ? 'That is not one of your classes.'
          : (r && r.error === 'no_words') ? 'None of those rows had both a word and a meaning.'
          : 'Could not set it.';
        return;
      }
      s.close();
      T.toast('Set — ' + T.plural(r.words, 'word') + '. Your students see it the moment they open Flamona.');
      if (opts.onDone) opts.onDone(r);
    });
  };

  /* who did what, and the switch that stops new attempts */
  T.reportSheet = async function (id, onChange) {
    const s = T.sheet({ wide: true, title: 'Report', body: '<div class="loading">Loading…</div>' });
    const d = await VW.teach.report(id);
    if (!d || !d.ok) { s.q('.sheet-body').innerHTML = '<div class="empty">Could not load the report.</div>'; return; }
    const a = d.assignment || {}, rows = d.rows || [];
    const count = function (k) { return rows.filter(function (r) { return r.status === k; }).length; };

    s.q('.sheet-head h3').textContent = a.title || 'Report';
    const sub = document.createElement('p');
    sub.textContent = T.plural(a.word_count || 0, 'word') + ' · needs ' + (a.require_pct || 100) + '%' +
      (a.due_at ? ' · due ' + T.dateTime(a.due_at) : ' · no deadline');
    s.q('.sheet-head div').appendChild(sub);

    s.q('.sheet-body').innerHTML =
      '<div class="t-stats four" style="margin:0 0 18px">' +
        '<div class="t-stat"><b>' + count('passed') + '</b><span>passed</span></div>' +
        '<div class="t-stat"><b>' + count('trying') + '</b><span>trying</span></div>' +
        '<div class="t-stat"><b>' + count('waiting') + '</b><span>not started</span></div>' +
        '<div class="t-stat"><b>' + count('missed') + '</b><span>missed it</span></div>' +
      '</div>' +
      (rows.length
        ? '<div class="list">' + rows.map(function (r) {
            return '<div class="row">' + T.ava(r.avatar, r.name) +
              '<span class="row-body"><b>' + esc(r.name) + '</b><span>' +
                (r.attempts ? T.plural(r.attempts, 'try', 'tries') + ' · best ' + r.best_pct + '%' : 'no attempt yet') +
                (r.passed_at ? ' · passed ' + esc(T.when(r.passed_at)) : '') + '</span></span>' +
              (T.STATUS_TAG[r.status] || '') + '</div>';
          }).join('') + '</div>'
        : '<div class="empty">Nobody is in this class yet.</div>');

    const foot = document.createElement('div');
    foot.className = 'sheet-foot';
    foot.innerHTML = '<button class="btn btn-ghost btn-sm" data-close-work>' +
      (a.closed ? 'Open it again' : 'Close it to new attempts') + '</button><span class="grow"></span>' +
      '<button class="btn btn-primary btn-sm" data-done>Done</button>';
    s.q('.sheet').appendChild(foot);
    foot.querySelector('[data-done]').addEventListener('click', s.close);
    foot.querySelector('[data-close-work]').addEventListener('click', async function () {
      const r = await VW.teach.closeAssignment(id, !a.closed);
      if (r && r.ok) { s.close(); T.toast(a.closed ? 'Open again' : 'Closed'); if (onChange) onChange(); }
    });
  };
})(window.T);

/* ============================================================
   The vocabulary test.
   The meaning is shown in Uzbek and the English word is TYPED, not
   picked off a list — recognising a word among four is not the same as
   knowing it, and the teacher asked for 100%. The marking is forgiving
   about the things that are not vocabulary (case, punctuation, "to"
   before a verb, "a/an/the") and strict about the word itself.
   ============================================================ */
(function (T) {
  const esc = T.esc;

  function norm(s) {
    return String(s || '')
      .toLowerCase()
      .replace(/[’‘`´]/g, "'")
      .replace(/[.,!?;:"()\[\]]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^(?:to|a|an|the)\s+/, '');
  }
  /* "give up / surrender" counts as right either way */
  function accepts(word) {
    return String(word || '').split(/\s*[\/;]\s*|\s*,\s*(?=\S)/).map(norm).filter(Boolean);
  }
  T.answerOk = function (given, word) {
    const g = norm(given);
    if (!g) return false;
    return accepts(word).indexOf(g) >= 0;
  };

  function shuffle(a) {
    const x = a.slice();
    for (let i = x.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = x[i]; x[i] = x[j]; x[j] = t;
    }
    return x;
  }

  /* ------------------------------------------------------------
     The homework test.

     Same shape as the Quiz: one question on a card, a bar across
     the top, a score at the end. What is different is that a
     teacher set this one, so it is sat rather than browsed —
     it takes the whole screen, asks the browser for full screen,
     and while it is running there is no close button, Escape does
     nothing, the back button does not go back and closing the tab
     asks first. The only way out is the last question.
     ------------------------------------------------------------ */
  T.vocabTest = async function (id, onDone) {
    const root = document.createElement('div');
    root.className = 'ex';
    root.innerHTML = '<div class="ex-mid"><div class="ex-col"><div class="loading">Fetching the words…</div></div></div>';
    document.body.appendChild(root);
    document.documentElement.classList.add('ex-on');
    document.body.classList.add('ex-on');

    const q = sel => root.querySelector(sel);
    let locked = false;          // is the exam under way?
    let finished = false;

    /* ---- the lock ---- */
    function beforeUnload(e) { e.preventDefault(); e.returnValue = ''; return ''; }
    function onPop() { if (locked) { history.pushState({ ex: 1 }, ''); warn('Finish the test first — there is no way back out of it.'); } }
    function onKey(e) {
      if (!locked) return;
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); warn('Finish the test first.'); }
    }
    function onBlur() { if (locked && !finished) warn('Stay on this page until you have finished.'); }

    let warnTimer = null;
    const warnEl = document.createElement('div');
    warnEl.className = 'ex-warn';
    document.body.appendChild(warnEl);
    function warn(text) {
      warnEl.textContent = text;
      warnEl.classList.add('show');
      clearTimeout(warnTimer);
      warnTimer = setTimeout(() => warnEl.classList.remove('show'), 2600);
    }

    function lock() {
      locked = true;
      addEventListener('beforeunload', beforeUnload);
      addEventListener('popstate', onPop);
      addEventListener('keydown', onKey, true);
      addEventListener('blur', onBlur);
      try { history.pushState({ ex: 1 }, ''); } catch (e) {}
      try {
        const el = document.documentElement;
        const go = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
        if (go) go.call(el).catch(function () {});
      } catch (e) {}
    }
    function unlock() {
      locked = false;
      removeEventListener('beforeunload', beforeUnload);
      removeEventListener('popstate', onPop);
      removeEventListener('keydown', onKey, true);
      removeEventListener('blur', onBlur);
      try { if (document.fullscreenElement) document.exitFullscreen().catch(function () {}); } catch (e) {}
    }
    function shut() {
      unlock();
      clearTimeout(warnTimer);
      warnEl.remove();
      root.remove();
      document.documentElement.classList.remove('ex-on');
      document.body.classList.remove('ex-on');
    }

    /* ---- what we are being asked ---- */
    const d = await VW.klass.take(id);
    if (!d || !d.ok) {
      root.innerHTML =
        '<div class="ex-mid"><div class="ex-col"><div class="empty"><b>Not now</b>' +
        (d && d.error === 'closed' ? 'Your teacher has closed this one to new attempts.'
          : d && d.error === 'forbidden' ? 'This one is not set for you.'
          : 'Could not open it.') +
        '<button class="btn btn-primary" data-out style="margin-top:16px">Back to my class</button></div></div></div>';
      q('[data-out]').addEventListener('click', shut);
      return;
    }

    const words = shuffle(d.words || []);
    if (!words.length) {
      root.innerHTML = '<div class="ex-mid"><div class="ex-col"><div class="empty"><b>Nothing to answer</b>' +
        'There are no words in this one yet.<button class="btn btn-primary" data-out style="margin-top:16px">Back to my class</button></div></div></div>';
      q('[data-out]').addEventListener('click', shut);
      return;
    }

    let at = 0, right = 0, held = false;
    const missed = [];

    /* ---- the frame the whole test lives in ---- */
    function frame(inner, foot) {
      root.innerHTML =
        '<div class="ex-top">' +
          '<div class="ex-bar"><i data-fill></i></div>' +
          '<div class="ex-meta">' +
            '<span class="ex-title" data-title></span>' +
            '<span data-count></span><span class="grow"></span>' +
            '<span data-score></span>' +
            '<span class="ex-lock" data-lock hidden>&#9679; test in progress</span>' +
          '</div>' +
        '</div>' +
        '<div class="ex-mid"><div class="ex-col" data-col></div></div>' +
        '<div class="ex-foot" data-foot></div>';
      q('[data-title]').textContent = d.title || 'Vocabulary';
      q('[data-col]').innerHTML = inner;
      q('[data-foot]').innerHTML = foot;
    }

    function paintTop() {
      q('[data-fill]').style.width = (at / words.length * 100) + '%';
      q('[data-count]').textContent = 'Word ' + Math.min(at + 1, words.length) + ' of ' + words.length;
      q('[data-score]').textContent = right + ' right';
      const l = q('[data-lock]'); if (l) l.hidden = !locked;
    }

    /* ---- the door, before it shuts ----
       Full screen has to be asked for from a real press, so the test always
       opens on this one card. It is also the only honest place to say what
       sitting it means. */
    function intro() {
      frame(
        '<div class="ex-card">' +
          '<div class="ex-lbl">Set by your teacher</div>' +
          '<div class="ex-word">' + esc(d.title || 'Vocabulary') + '</div>' +
          '<div class="ex-hint">' + T.plural(words.length, 'word') + ' &middot; ' + d.require_pct + '% to pass' +
            (d.due_at ? (d.overdue ? ' &middot; the deadline has passed' : ' &middot; due ' + esc(T.when(d.due_at))) : '') +
            (d.attempts ? ' &middot; best so far ' + d.best_pct + '%' : '') + '</div>' +
          '<p style="color:var(--ink-mid);font-size:14.5px;line-height:1.7;margin-top:22px;max-width:44ch;margin-left:auto;margin-right:auto">' +
            'One word at a time. You see the meaning in Uzbek and type the English. ' +
            'Once you begin, the test fills the screen and stays there until the last word — ' +
            'you cannot leave it, go back, or open anything else.' +
          '</p>' +
        '</div>',
        '<span class="msg">Nothing is sent until you finish.</span><span class="grow"></span>' +
        '<button class="btn btn-ghost" data-not>Not now</button>' +
        '<button class="btn btn-primary" data-start>Begin</button>'
      );
      paintTop();
      q('[data-not]').addEventListener('click', shut);
      q('[data-start]').addEventListener('click', function () { lock(); ask(); });
    }

    /* ---- one word ---- */
    function ask() {
      const w = words[at];
      frame(
        '<div class="ex-card">' +
          '<div class="ex-lbl">What is the English for</div>' +
          '<div class="ex-word">' + esc(w.uz) + '</div>' +
          (w.hint ? '<div class="ex-hint">' + esc(w.hint) + '</div>' : '') +
          '<input class="ex-in" data-in autocomplete="off" autocorrect="off" autocapitalize="off" ' +
            'spellcheck="false" placeholder="type it">' +
          '<div class="ex-verdict" data-out></div>' +
        '</div>',
        '<span class="msg">Type it, press Enter.</span><span class="grow"></span>' +
        '<button class="btn btn-primary" data-go>Check</button>'
      );
      paintTop();
      held = false;
      const inp = q('[data-in]');
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 40);
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); answer(); } });
      q('[data-go]').addEventListener('click', function () { if (held) next(); else answer(); });
    }

    function answer() {
      if (held) { next(); return; }
      const w = words[at], inp = q('[data-in]'), out = q('[data-out]');
      const given = inp.value;
      if (!given.trim()) { inp.focus(); return; }
      held = true;
      const ok = T.answerOk(given, w.word);
      inp.classList.add(ok ? 'right' : 'wrong');
      inp.disabled = true;
      if (ok) {
        right++;
        out.className = 'ex-verdict ok';
        out.innerHTML = '<b>' + esc(w.word) + '</b> — yes.';
      } else {
        missed.push({ word: w.word, uz: w.uz, given: given.trim() });
        out.className = 'ex-verdict no';
        out.innerHTML = 'It was <b>' + esc(w.word) + '</b>.';
      }
      paintTop();
      const go = q('[data-go]');
      go.textContent = (at + 1 >= words.length) ? 'See the score' : 'Next word';
      setTimeout(function () { try { go.focus(); } catch (e) {} }, 30);
    }

    function next() {
      at++;
      if (at >= words.length) finish(); else ask();
    }

    /* ---- the score ---- */
    async function finish() {
      finished = true;
      at = words.length;
      frame('<div class="ex-card"><div class="loading">Marking it…</div></div>', '');
      paintTop();

      const r = await VW.klass.submit(id, right, words.length);
      const pct = Math.floor(right * 100 / words.length);
      const passed = !!(r && r.passed);
      const late = !!(r && r.late);

      frame(
        '<div class="ex-score">' +
          '<div class="ex-pct">' + pct + '%</div>' +
          '<div class="ex-of">' + right + ' of ' + words.length + ' right</div>' +
          '<div class="ex-verd">' +
            (passed ? '<span class="tag good">passed — this one is done</span>'
              : late ? '<span class="tag bad">after the deadline, so it does not count</span>'
              : '<span class="tag">' + d.require_pct + '% needed — go again</span>') +
          '</div>' +
        '</div>' +
        (missed.length
          ? '<div class="ex-missed"><div class="flabel">The ones that got away</div>' +
            missed.map(function (m) {
              return '<div class="ex-miss"><b>' + esc(m.word) + '</b><span>' + esc(m.uz) + '</span>' +
                '<span class="yours">you put &ldquo;' + esc(m.given) + '&rdquo;</span></div>';
            }).join('') + '</div>'
          : '<p style="text-align:center;color:var(--ink-mid);font-size:15px;line-height:1.7;margin-top:30px">' +
            'Every one. Nothing left to fix.</p>'),
        '<span class="grow"></span>' +
        (passed ? '' : '<button class="btn btn-ghost" data-again>Go again</button>') +
        '<button class="btn btn-primary" data-done>Done</button>'
      );
      paintTop();
      q('[data-fill]').style.width = '100%';

      /* the lock comes off the moment there is a score */
      unlock();

      q('[data-done]').addEventListener('click', function () { shut(); if (onDone) onDone(r); });
      const again = q('[data-again]');
      if (again) again.addEventListener('click', function () { shut(); T.vocabTest(id, onDone); });
      if (onDone) onDone(r);
    }

    intro();
  };

})(window.T);
