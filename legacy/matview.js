/* ============================================================
   Flamona — the one renderer for a teacher's material.

   Both the class page and the standalone material page draw
   through this, so a student never meets two versions of the same
   book. The shapes it draws are the platform's own: a book is a
   shelf of units like the Library's, a reading is the article
   column, a clip is the Listening player.

   Needs: vw.js (VW.material, VW.pronounce), teach.js (T).
   ============================================================ */
(function (VW) {
  'use strict';

  var T = window.T || {};
  var esc = T.esc || function (s) {
    return (s == null ? '' : String(s)).replace(/[<>&"]/g, function (c) {
      return ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c];
    });
  };
  var pct = T.pct || function (n) { return Math.max(0, Math.min(100, Math.round(n || 0))); };
  var plural = T.plural || function (n, one, many) { return n + ' ' + (n === 1 ? one : (many || one + 's')); };

  /* ---------- the pieces every kind shares ---------- */

  function paragraphs(text) {
    return String(text || '').split(/\n{2,}/).map(function (p) {
      var t = p.trim();
      return t ? '<p>' + esc(t).replace(/\n/g, '<br>') + '</p>' : '';
    }).join('');
  }

  /* YouTube and Vimeo become a frame; anything else goes to the browser's own
     player. A shared clip is never offered as a file — no download control,
     no direct URL on show. */
  function embed(url) {
    var u = String(url || '');
    var yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (yt) return '<div class="mv-play"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(yt[1]) +
      '?rel=0&modestbranding=1" title="" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';
    var vm = u.match(/vimeo\.com\/(\d+)/);
    if (vm) return '<div class="mv-play"><iframe src="https://player.vimeo.com/video/' + esc(vm[1]) +
      '" title="" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    if (/\.(mp3|m4a|wav|ogg)(\?|$)/i.test(u))
      return '<audio class="mv-audio" controls controlsList="nodownload" src="' + esc(u) + '"></audio>';
    return '<div class="mv-play"><video controls controlsList="nodownload" disablePictureInPicture src="' + esc(u) + '"></video></div>';
  }

  function wordCard(w) {
    return '<div class="vw-card">' +
      '<div class="vw-top"><b>' + esc(w.word) + '</b>' +
        (w.ipa ? '<span class="vw-ipa">' + esc(w.ipa) + '</span>' : '') +
        (w.pos ? '<span class="vw-pos">' + esc(w.pos) + '</span>' : '') +
        '<button class="tag" data-say="' + esc(w.word) + '" style="margin-left:auto" aria-label="Say it">' +
          (VW.speakerSvg ? VW.speakerSvg(12) : 'play') + '</button></div>' +
      '<div class="vw-uz">' + esc(w.uz || '') + '</div>' +
      (w.en ? '<div class="vw-en">' + esc(w.en) + '</div>' : '') +
      (w.example ? '<div class="vw-ex">' + esc(w.example) +
        (w.example_uz ? '<em>' + esc(w.example_uz) + '</em>' : '') + '</div>' : '') +
    '</div>';
  }

  function wireSay(host) {
    host.querySelectorAll('[data-say]').forEach(function (b) {
      b.addEventListener('click', function () { VW.pronounce(b.dataset.say, b); });
    });
  }

  /* A book carries units the way the Essential books do. One made before units
     existed reads as a single unit rather than as nothing. */
  function unitsOf(m) {
    var d = (m && m.data) || {};
    if (Array.isArray(d.units) && d.units.length) return d.units;
    if ((d.words || []).length) return [{ name: '', subtitle: '', words: d.words }];
    return [];
  }

  function wordCount(m) {
    if (m.word_count) return m.word_count;
    return unitsOf(m).reduce(function (n, u) { return n + ((u.words || []).length); }, 0);
  }

  /* ============================================================
     THE SHELF — what a class has been given
     ============================================================ */

  var KIND_SECTION = [
    ['book',      'Vocabulary', 'books your teacher built for this class'],
    ['article',   'Reading',    'written for you, not for the feed'],
    ['listening', 'Listening',  'clips with their transcript'],
    ['note',      'Notes',      'everything else your teacher left']
  ];

  function stateLine(m) {
    if (m.my_done) return 'finished';
    if (m.my_opens) return pct(m.my_pct) + '% in';
    return 'not opened';
  }

  function cardFor(m) {
    var meta = [];
    if (m.level) meta.push(esc(m.level));
    if (m.kind === 'book') meta.push(plural(wordCount(m), 'word'));
    else if (m.word_count) meta.push(m.word_count + ' words');
    if (m.has_questions) meta.push('questions' + (m.my_answers ? ' ' + esc(m.my_answers) : ''));
    if (m.made_by_ai) meta.push('made with AI');

    var p = pct(m.my_pct);
    return '<button class="mv-card" data-open="' + esc(m.id) + '">' +
      '<span class="mv-cat">' + stateLine(m) + '</span>' +
      '<h3>' + esc(m.title || 'Untitled') + '</h3>' +
      (m.summary ? '<span class="mv-ex">' + esc(m.summary) + '</span>' : '') +
      '<span class="mv-meta">' + meta.map(function (x, i) {
        return (i ? '<i class="dot"></i>' : '') + '<span>' + x + '</span>';
      }).join('') + '</span>' +
      (m.my_opens && !m.my_done ? '<span class="mv-prog"><i style="width:' + p + '%"></i></span>' : '') +
    '</button>';
  }

  function bookCard(m, i) {
    return '<button class="mv-book' + (m.my_done ? ' live' : '') + '" data-open="' + esc(m.id) + '">' +
      '<span class="bn">' + (m.level ? esc(m.level) : 'Book') + '</span>' +
      '<span class="bnum">' + (i + 1) + '</span>' +
      '<span class="bmeta">' + esc(m.title || 'Untitled') + '<br>' +
        plural(wordCount(m), 'word') + '<br>' + stateLine(m) +
      '</span>' +
    '</button>';
  }

  /* host: an element. mats: rows from class_materials / materials_shared_with_me.
     opts.onOpen(id) is called when one is chosen. */
  function list(host, mats, opts) {
    opts = opts || {};
    mats = mats || [];

    if (!mats.length) {
      host.innerHTML = '<div class="empty"><b>Nothing shared yet</b>' +
        'Books, reading and listening your teacher hands to this class appear here — and only here. ' +
        'None of it is part of the public Library.</div>';
      return;
    }

    var html = '<p class="msg" style="margin:0 0 6px">Finishing one of these adds to your ranking, ' +
      'the same as anything else you read or watch on Flamona.</p>';

    KIND_SECTION.forEach(function (sec) {
      var kind = sec[0], rows = mats.filter(function (m) { return m.kind === kind; });
      if (!rows.length) return;
      html += '<div class="row-head"><h2>' + sec[1] + '</h2><span class="grow"></span>' +
                '<span class="label">' + esc(sec[2]) + '</span></div>' +
              (kind === 'book'
                ? '<div class="mv-shelf">' + rows.map(bookCard).join('') + '</div>'
                : '<div class="mv-grid">' + rows.map(cardFor).join('') + '</div>');
    });

    host.innerHTML = html;
    host.querySelectorAll('[data-open]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (opts.onOpen) opts.onOpen(b.dataset.open);
      });
    });
  }

  /* ============================================================
     ONE MATERIAL
     ============================================================ */

  function headHtml(m, mine, teacher, opts) {
    var tags = [];
    if (m.level) tags.push('<span class="tag">' + esc(m.level) + '</span>');
    if (m.made_by_ai) tags.push('<span class="tag quiet">made with AI</span>');
    var wc = wordCount(m);
    if (wc) tags.push('<span class="tag quiet">' + (m.kind === 'book' ? plural(wc, 'word') : wc + ' words') + '</span>');
    if (!mine && teacher.username && VW.profileHref)
      tags.push('<a class="tag" href="' + VW.profileHref(teacher.username) + '">@' + esc(teacher.username) + '</a>');

    return (opts.onBack ? '<button class="mv-crumb" data-back>&larr; ' + esc(opts.backLabel || 'All material') + '</button>' : '') +
      '<header class="mv-head">' +
        '<div class="eyebrow">' + esc((VW.material && VW.material.label(m.kind)) || 'Material') + '</div>' +
        '<h1>' + esc(m.title || 'Material') + '</h1>' +
        '<p class="sub">' + esc(m.summary || (mine
          ? 'Yours. Everyone you shared it with sees exactly this.'
          : 'From ' + (teacher.name || 'your teacher') + '. Shared with this class and nobody else.')) + '</p>' +
        '<div class="dotline" style="margin-top:16px">' + tags.join('') +
          (opts.canEdit ? '<button class="btn btn-ghost btn-sm" data-edit style="margin-left:auto">Edit</button>' : '') +
        '</div>' +
      '</header>';
  }

  function bookBody(m, state) {
    var units = unitsOf(m);
    if (!units.length) return '<div class="empty">This book is empty.</div>';

    /* One unit is not a shelf — it is just the words. */
    if (units.length === 1) return '<div class="mv-words">' + (units[0].words || []).map(wordCard).join('') + '</div>';

    if (state.unit == null) {
      return '<div class="row-head" style="margin:0 0 16px"><h2>Units</h2><span class="grow"></span>' +
        '<span class="label">' + plural(units.length, 'unit') + ' &middot; ' + plural(wordCount(m), 'word') + '</span></div>' +
        '<div class="mv-units">' + units.map(function (u, i) {
          return '<button class="mv-unit" data-unit="' + i + '">' +
            '<span class="mv-unit-top"><span>' +
              '<span class="mv-unit-n">Unit ' + (i + 1) + '</span>' +
              '<span class="mv-unit-name">' + esc(u.name || ('Unit ' + (i + 1))) + '</span>' +
              (u.subtitle ? '<span class="mv-unit-sub">' + esc(u.subtitle) + '</span>' : '') +
            '</span></span>' +
            '<span class="mv-unit-foot"><span class="mv-unit-words">' + plural((u.words || []).length, 'word') + '</span>' +
              '<span class="mv-unit-go">Open &rarr;</span></span>' +
          '</button>';
        }).join('') + '</div>';
    }

    var u = units[state.unit] || { words: [] };
    return '<button class="mv-crumb" data-units>&larr; All units</button>' +
      '<div class="row-head" style="margin:8px 0 16px"><h2>' + esc(u.name || ('Unit ' + (state.unit + 1))) + '</h2>' +
        '<span class="grow"></span><span class="label">' +
        (u.subtitle ? esc(u.subtitle) + ' &middot; ' : '') + plural((u.words || []).length, 'word') + '</span></div>' +
      '<div class="mv-words">' + (u.words || []).map(wordCard).join('') + '</div>';
  }

  function bodyHtml(m, state) {
    var d = m.data || {};
    if (m.kind === 'book') return bookBody(m, state);
    if (m.kind === 'listening') {
      return (d.url ? embed(d.url) : '<div class="empty">No recording on this one.</div>') +
        (d.body ? '<div class="reader" style="margin-top:30px"><h2>Transcript</h2>' + paragraphs(d.body) + '</div>' : '');
    }
    return d.body
      ? '<div class="reader">' + paragraphs(d.body) + '</div>'
      : '<div class="empty">Nothing written here yet.</div>';
  }

  /* ---------- the questions that came with it ----------
     The teacher wrote a question and the answer it expects. The marking
     happens in the database, so nothing here can award a mark. */
  function mountQuiz(box, id, m) {
    var d = m.data || {};
    var QS = (d.questions || []).filter(function (q) { return q && q.q; });
    var KV = (d.vocab || []).filter(function (v) { return v && v.word; });
    if (!QS.length && !KV.length) { box.hidden = true; return; }
    box.hidden = false;

    function paint(result) {
      Promise.resolve(result || VW.material.quizMine(id)).then(function (prev) {
        var done = prev && prev.done;
        box.innerHTML =
          (QS.length
            ? '<h3>Questions</h3><p class="note">' +
                (done ? 'You scored ' + prev.score + ' of ' + prev.total + '. Answer again if you want a better mark.'
                      : 'Answer these when you have finished. Your teacher sees the result.') + '</p>' +
              '<div class="fields">' + QS.map(function (q, i) {
                var mk = prev && prev.answers && prev.answers[i];
                return '<div class="fr"><label>' + (i + 1) + '. ' + esc(q.q) + '</label>' +
                  '<input data-q="' + i + '" maxlength="240" placeholder="Your answer" value="' +
                    esc((mk && mk.given) || '') + '">' +
                  (mk ? '<span class="hint" style="color:var(--' + (mk.ok ? 'success' : 'danger') + ')">' +
                    (mk.ok ? 'right' : 'not quite') + '</span>' : '') + '</div>';
              }).join('') + '</div>' +
              '<div class="actions" style="margin-top:16px">' +
                '<button class="btn btn-primary btn-sm" data-qgo>' + (done ? 'Answer again' : 'Send my answers') + '</button>' +
                '<span class="msg" data-qmsg></span></div>'
            : '') +
          (KV.length
            ? (QS.length ? '<div style="height:1px;background:var(--border);margin:22px 0"></div>' : '') +
              '<h3>Key vocabulary</h3><p class="note">Words worth keeping from this one.</p>' +
              '<div class="mv-words">' + KV.map(wordCard).join('') + '</div>'
            : '');

        wireSay(box);
        var go = box.querySelector('[data-qgo]');
        if (!go) return;
        go.addEventListener('click', function () {
          var msg = box.querySelector('[data-qmsg]');
          var answers = Array.prototype.slice.call(box.querySelectorAll('[data-q]')).map(function (i2) { return i2.value.trim(); });
          if (!answers.some(Boolean)) { msg.textContent = 'Write at least one answer.'; return; }
          go.disabled = true; msg.textContent = 'Sending…';
          VW.material.quizSubmit(id, answers).then(function (r) {
            if (!r || !r.ok) { go.disabled = false; msg.textContent = 'Could not send them.'; return; }
            if (T.toast) T.toast('Sent — ' + r.score + ' of ' + r.total + ' right.');
            paint({ done: true, score: r.score, total: r.total, answers: r.marked });
          });
        });
      });
    }
    paint(null);
  }

  /* ============================================================
     RENDER
     ============================================================ */

  var activeTeardown = null;

  function render(host, d, opts) {
    opts = opts || {};
    if (activeTeardown) { try { activeTeardown(); } catch (e) {} activeTeardown = null; }

    var m = d.material || {}, mine = !!d.mine, teacher = d.teacher || {};

    /* A reading and a clip are not panes — they are the whole screen, the way
       Articles and Listening are. The page that asked for them keeps its place
       underneath and gets it back when the reader closes. */
    if ((m.kind === 'article' || m.kind === 'listening') && VW.reader) {
      host.innerHTML = '';
      VW.reader.open(d, {
        backLabel: opts.backLabel || 'Back',
        onClose: opts.onBack || function () {},
        onDone: opts.onDone
      });
      return { material: m, mine: mine, fullscreen: true };
    }

    var id = m.id;
    var state = { unit: null };

    host.innerHTML =
      '<div class="mv-open">' +
        headHtml(m, mine, teacher, opts) +
        (mine ? '' : '<div class="mv-rail" data-rail><i></i></div>') +
        '<div class="mv-body" data-body></div>' +
        '<div class="panel" data-quiz style="margin:34px 0 0" hidden></div>' +
        (mine ? '' :
          '<div class="actions" style="margin:34px 0 10px">' +
            '<button class="btn btn-primary" data-done>I have finished this</button>' +
            '<span class="msg" data-donemsg style="margin-left:auto"></span></div>') +
      '</div>';

    var bodyEl = host.querySelector('[data-body]');
    var railEl = host.querySelector('[data-rail]');

    function paintBody() {
      bodyEl.innerHTML = bodyHtml(m, state);
      wireSay(bodyEl);
      bodyEl.querySelectorAll('[data-unit]').forEach(function (b) {
        b.addEventListener('click', function () {
          state.unit = parseInt(b.dataset.unit, 10);
          paintBody();
          try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) {}
        });
      });
      var up = bodyEl.querySelector('[data-units]');
      if (up) up.addEventListener('click', function () { state.unit = null; paintBody(); });
    }
    paintBody();

    var back = host.querySelector('[data-back]');
    if (back && opts.onBack) back.addEventListener('click', opts.onBack);

    var edit = host.querySelector('[data-edit]');
    if (edit && opts.onEdit) edit.addEventListener('click', function () { opts.onEdit(m); });

    if (mine) { activeTeardown = function () {}; return { material: m, mine: mine }; }

    mountQuiz(host.querySelector('[data-quiz]'), id, m);

    /* ---------- how far they got ----------
       Reading is measured by how far down you are, listening by how long you
       stayed. Both stop at 100 and both are saved on the way out, not on
       every scroll tick. */
    var started = Date.now();
    var best = pct(d.progress && d.progress.pct);
    var doneBtn = host.querySelector('[data-done]');
    var doneMsg = host.querySelector('[data-donemsg]');

    function markDone() {
      doneBtn.textContent = 'Finished';
      doneBtn.disabled = true;
      doneMsg.className = 'msg ok';
      doneMsg.textContent = 'Counted towards your ranking.';
    }
    if (d.progress && d.progress.done_at) markDone();

    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var h = document.documentElement.scrollHeight - window.innerHeight;
        var p = h > 40 ? pct(window.scrollY / h * 100) : 100;
        if (p > best) best = p;
        if (railEl) railEl.firstElementChild.style.width = best + '%';
      });
    }

    function push() {
      var secs = Math.round((Date.now() - started) / 1000);
      if (best < 1 && secs < 5) return;
      VW.material.progress(id, best, secs);
    }
    function onHide() { if (document.visibilityState === 'hidden') push(); }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', push);
    document.addEventListener('visibilitychange', onHide);
    var timer = setTimeout(push, 45000);
    onScroll();

    doneBtn.addEventListener('click', function () {
      doneBtn.disabled = true;
      var secs = Math.round((Date.now() - started) / 1000);
      VW.material.progress(id, 100, secs).then(function (r) {
        if (!r || !r.ok) {
          doneBtn.disabled = false;
          doneMsg.className = 'msg err';
          doneMsg.textContent = 'Could not save that.';
          return;
        }
        best = 100;
        markDone();
        if (T.toast) T.toast('Marked as finished — it counts towards your class ranking.');
        if (opts.onDone) opts.onDone();
      });
    });

    /* Closing the reader must not leave listeners on the window. */
    activeTeardown = function () {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', push);
      document.removeEventListener('visibilitychange', onHide);
      clearTimeout(timer);
      push();
    };

    return { material: m, mine: mine };
  }

  /* Only the in-pane reader is ours to close. The full-screen one owns its own
     life: it is opened over whatever page asked for it and closes itself from
     Back, Exit or Escape — tearing it down here would shut it the instant the
     caller tidied its panes. */
  function close() {
    if (activeTeardown) { try { activeTeardown(); } catch (e) {} activeTeardown = null; }
  }

  function open(host, id, opts) {
    host.innerHTML = '<div class="loading">Loading…</div>';
    return VW.material.open(id).then(function (d) {
      if (!d || !d.ok) {
        var forbidden = d && d.error === 'forbidden';
        host.innerHTML =
          ((opts && opts.onBack) ? '<button class="mv-crumb" data-back>&larr; ' +
            esc((opts && opts.backLabel) || 'All material') + '</button>' : '') +
          '<div class="empty"><b>' + (forbidden ? 'Not for you, this one' : 'Nothing here') + '</b>' +
          (forbidden
            ? 'Either this was never shared with you, or your teacher has taken it back.'
            : 'This material has been deleted, or the link is wrong.') + '</div>';
        var b = host.querySelector('[data-back]');
        if (b && opts && opts.onBack) b.addEventListener('click', opts.onBack);
        return null;
      }
      return render(host, d, opts);
    });
  }

  VW.matview = {
    list: list, open: open, render: render, close: close, mountQuiz: mountQuiz,
    embed: embed, paragraphs: paragraphs, wordCard: wordCard, unitsOf: unitsOf, wordCount: wordCount
  };
})(window.VW = window.VW || {});
