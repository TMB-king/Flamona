/* ============================================================
   Flamona — reading mode for a teacher's material.

   The Articles reader, for something a teacher wrote. The page it
   was opened from goes away, a toolbar sits across the top and
   the text runs down one column: Back, Listen, Vocab, Settings,
   Exit, and a clock counting down the reading time.

   Open:   VW.reader.open({ material, progress, teacher }, opts)
   Close:  VW.reader.close()

   Needs: vw.js (VW.vocabLookup, VW.material, VW.pronounce), reader.css.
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

  var SIZE_KEY = 'vw_rd_size';
  var live = null;   // the one open reader

  /* ---------- the text, word by word ----------
     Every word becomes something you can ask about, the way the
     Articles reader lets you tap a word for its meaning. Punctuation
     stays outside the tappable part so the lookup gets a clean word. */
  function words(line) {
    return line.replace(/[A-Za-zÀ-ÿ’'-]+/g, function (w) {
      return '<span class="rd-w">' + esc(w) + '</span>';
    });
  }
  function paragraphs(text) {
    return String(text || '').split(/\n{2,}/).map(function (p) {
      var t = p.trim();
      if (!t) return '';
      return '<p>' + words(esc(t)).replace(/\n/g, '<br>') + '</p>';
    }).join('');
  }

  function embed(url) {
    var u = String(url || '');
    var yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
    if (yt) return '<div class="rd-play"><iframe src="https://www.youtube-nocookie.com/embed/' + esc(yt[1]) +
      '?rel=0&modestbranding=1" title="" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>';
    var vm = u.match(/vimeo\.com\/(\d+)/);
    if (vm) return '<div class="rd-play"><iframe src="https://player.vimeo.com/video/' + esc(vm[1]) +
      '" title="" allow="fullscreen; picture-in-picture" allowfullscreen></iframe></div>';
    if (/\.(mp3|m4a|wav|ogg)(\?|$)/i.test(u))
      return '<audio class="rd-audio" controls controlsList="nodownload" src="' + esc(u) + '"></audio>';
    return '<div class="rd-play"><video controls controlsList="nodownload" disablePictureInPicture src="' + esc(u) + '"></video></div>';
  }

  function minutes(text) {
    var n = (String(text || '').trim().match(/\S+/g) || []).length;
    return Math.max(1, Math.round(n / 200));
  }
  function clock(s) {
    s = Math.max(0, Math.round(s));
    return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  }

  /* ---------- the toolbar ---------- */
  var IC_LISTEN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/>' +
    '<path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a9 9 0 0 1 0 14"/></svg>';
  var IC_STOP = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor" stroke="none"/></svg>';
  var IC_SET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>';

  function shell(m, teacher, mins, backLabel) {
    var d = m.data || {};
    var isListening = m.kind === 'listening';
    var bits = [];
    if (m.level) bits.push(esc(m.level));
    bits.push(isListening ? 'listening' : mins + ' min read');
    if (teacher && teacher.name) bits.push('from ' + esc(teacher.name));

    return '' +
      '<div class="rd-prog"><i></i></div>' +
      '<div class="rd-bar">' +
        '<button class="rb-btn" data-back>&larr; ' + esc(backLabel || 'Back') + '</button>' +
        '<div class="rd-right">' +
          (isListening ? '' : '<button class="rb-btn" data-listen title="Read it aloud">' + IC_LISTEN + '<span class="lbl">Listen</span></button>') +
          '<button class="rb-btn" data-vocab title="Words you looked up"><span class="lbl">Vocab</span><span class="ct" data-vct></span></button>' +
          '<div class="rd-setwrap">' +
            '<button class="rb-btn" data-set title="Reading settings">' + IC_SET + '<span class="lbl">Settings</span></button>' +
            '<div class="rd-pop" data-pop>' +
              '<div class="rd-row"><span class="rd-lbl">Text size</span>' +
                '<span class="rd-seg"><button data-size="-">A&minus;</button><button data-size="+">A+</button></span></div>' +
              '<div class="rd-row"><span class="rd-lbl">Theme</span>' +
                '<span class="rd-seg"><button data-theme="light">Light</button><button data-theme="dark">Dark</button></span></div>' +
              '<div class="rd-row"><span class="rd-lbl">Clock</span>' +
                '<span class="rd-seg"><button data-clock="run">Run</button><button data-clock="hold">Hold</button></span></div>' +
            '</div>' +
          '</div>' +
          '<button class="rb-btn" data-exit>Exit</button>' +
          '<button class="rb-timer" data-timer title="Time left for this one">' + clock(mins * 60) + '</button>' +
        '</div>' +
      '</div>' +
      '<div class="rd-body">' +
        '<article class="rd-col">' +
          '<div class="rd-cat">' + esc((VW.material && VW.material.label(m.kind)) || 'Material') + '</div>' +
          '<h1 class="rd-title">' + esc(m.title || 'Untitled') + '</h1>' +
          '<div class="rd-meta">' + bits.join(' &middot; ') + '</div>' +
          (m.summary ? '<p class="rd-hint">' + esc(m.summary) + '</p>' : '') +
          '<p class="rd-hint">Tap any word to see what it means — it is kept in Vocab for you.</p>' +
          (isListening && d.url ? embed(d.url) : '') +
          '<div class="rd-text" data-text>' +
            (isListening
              ? (d.body ? '<h2>Transcript</h2>' + paragraphs(d.body) : '<p>No transcript on this one.</p>')
              : (d.body ? paragraphs(d.body) : '<p>Nothing written here yet.</p>')) +
          '</div>' +
          '<div class="panel" data-quiz style="margin:40px 0 0" hidden></div>' +
          '<div class="actions" style="margin:34px 0 0">' +
            '<button class="btn btn-primary" data-done>I have finished this</button>' +
            '<span class="msg" data-donemsg style="margin-left:auto"></span>' +
          '</div>' +
        '</article>' +
        '<aside class="rd-vocab" data-vpanel>' +
          '<div class="rd-vhead"><h3>Vocab</h3><span class="rd-lbl" data-vnote>tap a word</span></div>' +
          '<div class="rd-vlist" data-vlist><p class="rd-vempty">Nothing yet. Tap a word in the text and its meaning lands here.</p></div>' +
        '</aside>' +
      '</div>';
  }

  /* ============================================================
     OPEN
     ============================================================ */
  function open(d, opts) {
    opts = opts || {};
    close();

    var m = d.material || {};
    var teacher = d.teacher || {};
    var mins = m.kind === 'listening' ? 10 : minutes((m.data || {}).body);

    var root = document.createElement('div');
    root.className = 'rd';
    root.innerHTML = shell(m, teacher, mins, opts.backLabel || 'Back');
    document.body.appendChild(root);
    document.documentElement.classList.add('rd-on');
    document.body.classList.add('rd-on');

    var q = function (sel) { return root.querySelector(sel); };
    var scroller = q('.rd-body');
    var railFill = q('.rd-prog > i');

    /* ---------- text size, kept between readings ---------- */
    var size = parseFloat(localStorage.getItem(SIZE_KEY) || '19') || 19;
    function paintSize() {
      q('[data-text]').style.setProperty('--rd-size', size + 'px');
      q('[data-text]').style.fontSize = size + 'px';
      try { localStorage.setItem(SIZE_KEY, String(size)); } catch (e) {}
    }
    paintSize();

    /* ---------- the settings sheet ---------- */
    var pop = q('[data-pop]');
    q('[data-set]').addEventListener('click', function (e) {
      e.stopPropagation();
      pop.classList.toggle('open');
    });
    root.addEventListener('click', function (e) {
      if (!e.target.closest('.rd-setwrap')) pop.classList.remove('open');
    });
    pop.querySelectorAll('[data-size]').forEach(function (b) {
      b.addEventListener('click', function () {
        size = Math.max(15, Math.min(26, size + (b.dataset.size === '+' ? 1 : -1)));
        paintSize();
      });
    });
    function paintTheme() {
      var dark = document.documentElement.classList.contains('dark');
      pop.querySelectorAll('[data-theme]').forEach(function (b) {
        b.classList.toggle('on', (b.dataset.theme === 'dark') === dark);
      });
    }
    pop.querySelectorAll('[data-theme]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (VW.applyTheme) VW.applyTheme(b.dataset.theme);
        else document.documentElement.classList.toggle('dark', b.dataset.theme === 'dark');
        paintTheme();
      });
    });
    paintTheme();

    /* ---------- the clock ----------
       It counts down the time this piece is worth, so a student can see
       whether they are racing it. Running out changes nothing — it turns
       green and starts counting up. */
    var left = mins * 60, running = true, overrun = 0;
    var timerEl = q('[data-timer]');
    function paintClock() {
      timerEl.classList.toggle('paused', !running);
      timerEl.classList.toggle('done', left <= 0);
      timerEl.textContent = left > 0 ? clock(left) : '+' + clock(overrun);
    }
    var tick = setInterval(function () {
      if (!running) return;
      if (left > 0) left--; else overrun++;
      paintClock();
    }, 1000);
    timerEl.addEventListener('click', function () { running = !running; paintClock(); });
    pop.querySelectorAll('[data-clock]').forEach(function (b) {
      b.addEventListener('click', function () { running = b.dataset.clock === 'run'; paintClock(); });
    });
    paintClock();

    /* ---------- reading it aloud ----------
       The browser's own voice, one paragraph at a time, so stopping is
       instant and a long piece does not have to be sent anywhere. */
    var speaking = false;
    var listenBtn = q('[data-listen]');
    function stopSpeech() {
      speaking = false;
      try { window.speechSynthesis.cancel(); } catch (e) {}
      if (listenBtn) { listenBtn.classList.remove('on'); listenBtn.innerHTML = IC_LISTEN + '<span class="lbl">Listen</span>'; }
    }
    if (listenBtn) listenBtn.addEventListener('click', function () {
      if (speaking) { stopSpeech(); return; }
      if (!('speechSynthesis' in window)) { if (T.toast) T.toast('This browser cannot read aloud.'); return; }
      var text = q('[data-text]').innerText.trim();
      if (!text) return;
      speaking = true;
      listenBtn.classList.add('on');
      listenBtn.innerHTML = IC_STOP + '<span class="lbl">Stop</span>';
      var parts = text.split(/\n{1,}/).filter(Boolean);
      var i = 0;
      (function next() {
        if (!speaking || i >= parts.length) { stopSpeech(); return; }
        var u = new SpeechSynthesisUtterance(parts[i++]);
        u.lang = 'en-GB'; u.rate = .95;
        u.onend = next;
        u.onerror = function () { stopSpeech(); };
        try { window.speechSynthesis.speak(u); } catch (e) { stopSpeech(); }
      })();
    });

    /* ---------- a word you tapped ---------- */
    var vlist = q('[data-vlist]'), vnote = q('[data-vnote]'), vct = q('[data-vct]');
    var looked = [];
    function paintVocab() {
      if (vct) vct.textContent = looked.length ? ' ' + looked.length : '';
      vnote.textContent = looked.length ? looked.length + ' word' + (looked.length === 1 ? '' : 's') : 'tap a word';
      vlist.innerHTML = looked.length
        ? looked.map(function (w) {
            return '<div class="vw-card">' +
              '<div class="vw-top"><b>' + esc(w.word) + '</b>' +
                (w.ipa ? '<span class="vw-ipa">' + esc(w.ipa) + '</span>' : '') +
                '<button class="tag" data-say="' + esc(w.word) + '" style="margin-left:auto" aria-label="Say it">' +
                  (VW.speakerSvg ? VW.speakerSvg(12) : 'play') + '</button></div>' +
              '<div class="vw-uz">' + esc(w.uz || '—') + '</div>' +
              (w.en ? '<div class="vw-en">' + esc(w.en) + '</div>' : '') +
            '</div>';
          }).join('')
        : '<p class="rd-vempty">Nothing yet. Tap a word in the text and its meaning lands here.</p>';
      vlist.querySelectorAll('[data-say]').forEach(function (b) {
        b.addEventListener('click', function () { VW.pronounce(b.dataset.say, b); });
      });
    }
    paintVocab();

    q('[data-vocab]').addEventListener('click', function () {
      document.body.classList.toggle('rd-vocab-open');
      this.classList.toggle('on', document.body.classList.contains('rd-vocab-open'));
    });

    q('[data-text]').addEventListener('click', async function (e) {
      var el = e.target.closest('.rd-w');
      if (!el) return;
      var word = el.textContent.trim();
      if (!word) return;
      el.classList.add('asked');
      document.body.classList.add('rd-vocab-open');
      q('[data-vocab]').classList.add('on');
      if (looked.some(function (w) { return w.word.toLowerCase() === word.toLowerCase(); })) return;
      var entry = { word: word, uz: '…' };
      looked.unshift(entry); paintVocab();
      var r = VW.vocabLookup ? await VW.vocabLookup(word, { material_id: m.id }) : null;
      var got = (r && (r.word || r.entry)) || r || {};
      entry.uz = got.uz || got.translation || '—';
      entry.en = got.en || got.definition || '';
      entry.ipa = got.ipa || '';
      paintVocab();
    });

    /* ---------- the questions, under the text ---------- */
    if (!d.mine && VW.matview && VW.matview.mountQuiz) VW.matview.mountQuiz(q('[data-quiz]'), m.id, m);

    /* ---------- how far down, and how long ---------- */
    var started = Date.now();
    var best = pct(d.progress && d.progress.pct);
    var doneBtn = q('[data-done]'), doneMsg = q('[data-donemsg]');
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
        var h = scroller.scrollHeight - scroller.clientHeight;
        var p = h > 40 ? pct(scroller.scrollTop / h * 100) : 100;
        if (p > best) best = p;
        railFill.style.width = best + '%';
      });
    }
    scroller.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    function push() {
      var secs = Math.round((Date.now() - started) / 1000);
      if (best < 1 && secs < 5) return;
      if (VW.material && VW.material.progress) VW.material.progress(m.id, best, secs);
    }
    function onHide() { if (document.visibilityState === 'hidden') push(); }
    window.addEventListener('pagehide', push);
    document.addEventListener('visibilitychange', onHide);
    var save = setInterval(push, 45000);

    doneBtn.addEventListener('click', function () {
      doneBtn.disabled = true;
      var secs = Math.round((Date.now() - started) / 1000);
      Promise.resolve(VW.material.progress(m.id, 100, secs)).then(function (r) {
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

    /* ---------- leaving ---------- */
    function leave() { close(); if (opts.onClose) opts.onClose(); }
    q('[data-back]').addEventListener('click', leave);
    q('[data-exit]').addEventListener('click', leave);
    function onKey(e) { if (e.key === 'Escape') { if (pop.classList.contains('open')) pop.classList.remove('open'); else leave(); } }
    document.addEventListener('keydown', onKey);

    live = {
      root: root,
      teardown: function () {
        clearInterval(tick);
        clearInterval(save);
        stopSpeech();
        scroller.removeEventListener('scroll', onScroll);
        window.removeEventListener('pagehide', push);
        document.removeEventListener('visibilitychange', onHide);
        document.removeEventListener('keydown', onKey);
        push();
      }
    };
    return live;
  }

  function close() {
    if (!live) return;
    try { live.teardown(); } catch (e) {}
    if (live.root && live.root.parentNode) live.root.parentNode.removeChild(live.root);
    live = null;
    document.documentElement.classList.remove('rd-on');
    document.body.classList.remove('rd-on', 'rd-vocab-open');
  }

  function isOpen() { return !!live; }

  VW.reader = { open: open, close: close, isOpen: isOpen, paragraphs: paragraphs, embed: embed, minutes: minutes };
})(window.VW = window.VW || {});
