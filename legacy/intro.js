/* ============================================================================
   intro.js — the arrival sequence.

   One ornamented plate, the owl at its heart, and the line the whole thing
   exists for. It plays at the two moments worth marking and nowhere else:
   finishing sign-up (flag "new") and signing in (flag "1"). The flag is cleared
   before the first frame is drawn, so opening another page — or refreshing
   half-way through — lands on the dashboard instead of replaying.

   Everything visual is the artwork plus CSS. Sound is generated in the browser
   with Web Audio, so there is no audio asset to load and nothing to fail:
   autoplay rules may open the context suspended, in which case it resumes on
   the first pointer or key event, and if it never unlocks the sequence is
   unchanged apart from silence.
   ========================================================================== */
(function () {
  'use strict';

  var KEY  = 'vw_intro';
  var FRAME = 'assets/naqsh-frame.png';   // the border, stretched to the whole screen
  var OWL   = 'assets/owl-branch.png';    // the bird on its branch, centred inside it
  var OWL_AR = 1300 / 726;
  var TOTAL = 12800;                   // curtain-up to dashboard, in ms

  window.VW = window.VW || {};
  window.VW.playIntro = function (o) { try { play(o || {}); } catch (e) {} };

  function boot() {
    var flag = null;
    try { flag = localStorage.getItem(KEY); } catch (e) {}
    if (!flag) return;
    try { localStorage.removeItem(KEY); } catch (e) {}
    var reduce = false;
    try { reduce = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
    try { play({ reduce: reduce, fresh: flag === 'new' }); }
    catch (e) {
      var n = document.getElementById('vwIntro'); if (n) n.remove();
      try {
        var c = document.getElementById('vwIntroBoot');
        if (c && c.parentNode) c.parentNode.removeChild(c);
        document.documentElement.removeAttribute('data-vw-intro');
      } catch (x) {}
    }
  }

  // The same two pictures work on either ground — they were cut out, not
  // painted onto black — so the theme only changes the field they sit on and
  // the few effects that depend on it (a white flash is nothing on white).
  function isDark() {
    try {
      var d = document.documentElement;
      if (d.classList.contains('dark') || (document.body && document.body.classList.contains('dark'))) return true;
      if (d.getAttribute('data-theme') === 'dark') return true;
      var t = localStorage.getItem('vw_theme');
      if (t === 'dark') return true;
      if (t === 'light') return false;
    } catch (e) {}
    return false;                       // the app ships light
  }

  function firstName() {
    try {
      var raw = localStorage.getItem('vw_nav');
      if (raw) { var n = JSON.parse(raw); if (n && n.n) return String(n.n).split(/\s+/)[0]; }
    } catch (e) {}
    try { if (VW.auth && VW.auth.current()) return String(VW.auth.current().name || '').split(/\s+/)[0]; } catch (e) {}
    return '';
  }

  /* ---------------------------------------------------------------- sound --
     Everything is synthesised in the browser, so there is no audio file to
     load, nothing to license, and nothing that can 404 — but it is modelled
     rather than beeped.

       - the melody is a plucked string (Karplus-Strong): a short burst of
         filtered noise fed through a delay line the length of one period, with
         a little loss and a two-tap average each time round. That is what makes
         a dutar sound like a dutar and a sine wave sound like a test tone.
       - the drum is a doira: a pitched membrane that falls in pitch as it
         decays, plus the skin noise, plus a touch of rim.
       - the drone breathes — vibrato and a slowly opening filter — because a
         held tone with no movement in it is exactly what sounds robotic.
       - all of it goes through a real convolution reverb built from decaying
         noise, so the notes sit in a room instead of in your ear.

     If you would rather use a recording, set VW.introSound to its URL before
     the page loads and the file plays instead of any of this.                */
  function Audio_() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    var ctx;
    try { ctx = new Ctx(); } catch (e) { return null; }

    var master = ctx.createGain();
    master.gain.value = 0.0001;

    // a gentle limiter so a chord landing on a drum never clips
    var comp = ctx.createDynamicsCompressor();
    try {
      comp.threshold.value = -14; comp.knee.value = 22;
      comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.22;
    } catch (e) {}
    // a shelf off the top: the ticking people hear in synthesised sound is
    // almost always transient energy above 5k, and nothing here needs it
    var tone = ctx.createBiquadFilter();
    tone.type = 'highshelf'; tone.frequency.value = 5000; tone.gain.value = -7;
    master.connect(tone); tone.connect(comp); comp.connect(ctx.destination);

    // ---- the room ----------------------------------------------------------
    var verb = ctx.createConvolver();
    (function () {
      var sec = 2.6, sr = ctx.sampleRate, n = Math.floor(sr * sec);
      var ir = ctx.createBuffer(2, n, sr);
      for (var c = 0; c < 2; c++) {
        var d = ir.getChannelData(c), run = 0;
        for (var i = 0; i < n; i++) {
          var t = i / n;
          // lowpassed noise decaying on a curve — bright at the front, dark in the tail
          run = run * 0.62 + (Math.random() * 2 - 1) * 0.38;
          d[i] = run * Math.pow(1 - t, 2.6) * (i < sr * 0.006 ? i / (sr * 0.006) : 1);
        }
      }
      verb.buffer = ir;
    })();
    var wet = ctx.createGain(); wet.gain.value = 0.34;
    verb.connect(wet); wet.connect(master);

    function unlock() { if (ctx.state === 'suspended') ctx.resume().catch(function () {}); }
    unlock();
    ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
      document.addEventListener(ev, unlock, { once: true, passive: true });
    });

    var t0 = ctx.currentTime;
    function at(ms) { return t0 + ms / 1000; }
    function level(v, ms, ramp) { master.gain.setTargetAtTime(v, at(ms), (ramp || 400) / 1000); }

    /* ---- plucked string ------------------------------------------------- */
    var plucks = {};                          // buffers are reused across notes
    function pluckBuffer(freq, dur, warmth) {
      var key = Math.round(freq) + '|' + dur.toFixed(2) + '|' + warmth;
      if (plucks[key]) return plucks[key];
      var sr = ctx.sampleRate;
      var n = Math.floor(sr * dur);
      var N = Math.max(2, Math.round(sr / freq));
      var buf = ctx.createBuffer(1, n, sr);
      var d = buf.getChannelData(0);

      // excitation: noise rolled off, so the attack is a fingertip and not a click
      var ring = new Float32Array(N), lp = 0;
      for (var i = 0; i < N; i++) {
        lp = lp * (1 - warmth) + (Math.random() * 2 - 1) * warmth;
        ring[i] = lp;
      }
      // fade the very start of the excitation to kill the initial edge
      var edge = Math.min(N, 24);
      for (var e = 0; e < edge; e++) ring[e] *= e / edge;

      // the delay line: average neighbouring samples (a one-zero lowpass) and
      // lose a little energy each lap. Longer notes lose less.
      var loss = Math.pow(0.5, 1 / Math.max(1, dur * freq * 0.62));
      var idx = 0, prev = 0;
      for (var j = 0; j < n; j++) {
        var cur = ring[idx];
        d[j] = cur;
        ring[idx] = ((cur + prev) * 0.5) * loss;
        prev = cur;
        idx = (idx + 1) % N;
      }
      var f = Math.floor(sr * 0.04);
      for (var k = 0; k < f && k < n; k++) d[n - 1 - k] *= k / f;
      plucks[key] = buf;
      return buf;
    }

    function pluck(ms, freq, gain, dur, warmth) {
      var t = at(ms);
      dur = dur || 2.6;
      var src = ctx.createBufferSource();
      src.buffer = pluckBuffer(freq, dur, warmth == null ? 0.34 : warmth);
      // The delay line can only be a whole number of samples, so high notes come
      // out flat — a quarter-tone by the top of the range. Play the buffer back
      // at the ratio that corrects it (the +0.5 is the averaging filter's own
      // half-sample of delay), and add a hair of jitter on top, because no two
      // strokes of a real instrument are ever identical.
      var N = Math.max(2, Math.round(ctx.sampleRate / freq));
      var sounded = ctx.sampleRate / (N + 0.5);
      src.playbackRate.value = (freq / sounded) * (1 + (Math.random() - 0.5) * 0.006);
      var body = ctx.createBiquadFilter();     // the instrument's body resonance
      body.type = 'lowpass';
      body.frequency.value = Math.min(9000, freq * 9);
      body.Q.value = 0.6;
      var g = ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      src.connect(body); body.connect(g);
      g.connect(master); g.connect(verb);
      src.start(t); src.stop(t + dur + 0.1);
    }

    /* ---- doira (frame drum) --------------------------------------------- */
    function drum(ms, gain, size) {
      var t = at(ms);
      size = size || 1;                        // 1 = deep centre stroke, 0.4 = rim
      var dur = 0.7 * size + 0.12;
      // the membrane: a sine that falls in pitch as it decays
      var o = ctx.createOscillator(), og = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(126 / size, t);
      o.frequency.exponentialRampToValueAtTime(48 / size, t + dur * 0.6);
      og.gain.setValueAtTime(0.0001, t);
      og.gain.exponentialRampToValueAtTime(gain, t + 0.032);   // a hand, not a click
      og.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(og); og.connect(master); og.connect(verb);
      o.start(t); o.stop(t + dur + 0.05);
      // the skin — rolled off and eased in, so it is a thump and not a tick
      var sr = ctx.sampleRate;
      var n = Math.floor(sr * dur * 0.6);
      var buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0);
      var ease = Math.max(1, Math.floor(sr * 0.014));
      for (var i = 0; i < n; i++) {
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5) * Math.min(1, i / ease);
      }
      var src = ctx.createBufferSource(); src.buffer = buf;
      var f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = 620 / size; f.Q.value = 0.5;
      var g = ctx.createGain(); g.gain.value = gain * 0.20;
      src.connect(f); f.connect(g); g.connect(master); g.connect(verb);
      src.start(t); src.stop(t + dur);
    }

    /* ---- the drone ------------------------------------------------------- */
    function drone(ms, freq, gain, dur) {
      var t = at(ms);
      var g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.Q.value = 0.7;
      f.frequency.setValueAtTime(300, t);
      f.frequency.linearRampToValueAtTime(1500, t + dur * 0.55);
      f.frequency.linearRampToValueAtTime(500, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + dur * 0.3);
      g.gain.setValueAtTime(gain, t + dur * 0.66);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      // vibrato — the single thing that stops a held note sounding synthetic
      var lfo = ctx.createOscillator(), lfoGain = ctx.createGain();
      lfo.type = 'sine'; lfo.frequency.value = 4.6;
      lfoGain.gain.setValueAtTime(0, t);
      lfoGain.gain.linearRampToValueAtTime(freq * 0.006, t + dur * 0.35);
      lfo.connect(lfoGain);
      lfo.start(t); lfo.stop(t + dur + 0.1);

      [[1, 0.55], [2, 0.22], [3, 0.10], [4.02, 0.05]].forEach(function (h) {
        var o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = freq * h[0];
        og.gain.value = h[1];
        lfoGain.connect(o.frequency);
        o.connect(og); og.connect(f);
        o.start(t); o.stop(t + dur + 0.1);
      });

      // breath, so it sounds blown rather than generated
      var bn = Math.floor(ctx.sampleRate * dur);
      var bb = ctx.createBuffer(1, bn, ctx.sampleRate), bd = bb.getChannelData(0);
      var run = 0;
      for (var i = 0; i < bn; i++) { run = run * 0.985 + (Math.random() * 2 - 1) * 0.015; bd[i] = run; }
      var bs = ctx.createBufferSource(); bs.buffer = bb;
      var bf = ctx.createBiquadFilter(); bf.type = 'bandpass'; bf.frequency.value = freq * 3; bf.Q.value = 1.4;
      var bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0001, t);
      bg.gain.linearRampToValueAtTime(gain * 0.5, t + dur * 0.3);
      bg.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      bs.connect(bf); bf.connect(bg); bg.connect(f);
      bs.start(t); bs.stop(t + dur);

      f.connect(g); g.connect(master); g.connect(verb);
    }

    /* ---- a bowed line, to carry the tune between the plucks ------------- */
    function bow(ms, freq, gain, dur) {
      var t = at(ms);
      var g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.Q.value = 0.8;
      f.frequency.setValueAtTime(freq * 2.4, t);
      f.frequency.linearRampToValueAtTime(freq * 6, t + dur * 0.45);
      f.frequency.linearRampToValueAtTime(freq * 2.2, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + Math.min(0.42, dur * 0.34));
      g.gain.setValueAtTime(gain, t + dur * 0.62);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.type = 'sine'; lfo.frequency.value = 5.2;
      lg.gain.setValueAtTime(0, t);
      lg.gain.linearRampToValueAtTime(freq * 0.007, t + dur * 0.4);
      lfo.connect(lg); lfo.start(t); lfo.stop(t + dur + 0.1);

      [[1, 0.5], [2, 0.26], [3, 0.13], [5, 0.05]].forEach(function (h) {
        var o = ctx.createOscillator(), og = ctx.createGain();
        o.type = 'sine'; o.frequency.value = freq * h[0]; og.gain.value = h[1];
        lg.connect(o.frequency);
        o.connect(og); og.connect(f);
        o.start(t); o.stop(t + dur + 0.1);
      });
      f.connect(g); g.connect(master); g.connect(verb);
    }

    function stop() {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.14);
        setTimeout(function () { ctx.close().catch(function () {}); }, 600);
      } catch (e) {}
    }

    return { pluck: pluck, drum: drum, drone: drone, bow: bow, level: level, stop: stop };
  }

  /* A recording, if one is provided, instead of all of the above. */
  function FileSound(url) {
    var el;
    try {
      el = new window.Audio(url);
      el.preload = 'auto';
      el.volume = 0.85;
      var pr = el.play();
      if (pr && pr.catch) pr.catch(function () {
        ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
          document.addEventListener(ev, function () { el.play().catch(function () {}); }, { once: true, passive: true });
        });
      });
    } catch (e) { return null; }
    return {
      pluck: function () {}, drum: function () {}, drone: function () {}, bow: function () {}, level: function () {},
      stop: function () {
        try {
          var v = el.volume, id = setInterval(function () {
            v -= 0.08;
            if (v <= 0) { clearInterval(id); el.pause(); el.src = ''; } else { el.volume = v; }
          }, 40);
        } catch (e) {}
      }
    };
  }

  /* ----------------------------------------------------------------- play -- */
  function play(opt) {
    opt = opt || {};
    var who = firstName();

    var css = document.createElement('style');
    css.textContent = CSS;
    document.head.appendChild(css);

    var el = document.createElement('div');
    el.id = 'vwIntro';
    el.className = isDark() ? 'dark' : 'light';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.innerHTML =
      '<div class="vwi-veil" aria-hidden="true"></div>' +
      '<div class="vwi-amb" aria-hidden="true"></div>' +
      '<div class="vwi-frame" aria-hidden="true"><img src="' + FRAME + '" alt="" draggable="false"></div>' +
      '<div class="vwi-stage">' +
        '<div class="vwi-owl">' +
          '<span class="vwi-glow" aria-hidden="true"></span>' +
          '<img src="' + OWL + '" alt="" draggable="false">' +
        '</div>' +
        '<div class="vwi-words">' +
        '<h1 class="vwi-line" aria-label="Flamona is coming for you">' +
          words('Flamona is coming for you') +
        '</h1>' +
        '<div class="vwi-rule" aria-hidden="true"><i></i>' +
          '<svg viewBox="-16 -16 32 32"><path fill="currentColor" d="M0,-13 L2.1,-5 L9.2,-9.2 L5,-2.1 L13,0 L5,2.1 L9.2,9.2 L2.1,5 L0,13 L-2.1,5 L-9.2,9.2 L-5,2.1 L-13,0 L-5,-2.1 L-9.2,-9.2 L-2.1,-5 Z"/></svg>' +
        '<i></i></div>' +
        '<p class="vwi-sub">' + (who ? esc(who) + ', ' : '') +
          (opt.fresh ? 'day one starts now' : 'pick up where you left off') + '</p>' +
        '</div>' +
      '</div>' +
      '<button class="vwi-skip" id="vwiSkip" type="button">Skip <span aria-hidden="true">&rarr;</span></button>' +
      '<div class="vwi-flash" aria-hidden="true"></div>';

    document.body.appendChild(el);
    // the page-head cover has done its job — the overlay is opaque and in front
    // of everything, so the dashboard can exist behind it now
    try {
      var bootCover = document.getElementById('vwIntroBoot');
      if (bootCover && bootCover.parentNode) bootCover.parentNode.removeChild(bootCover);
      document.documentElement.removeAttribute('data-vw-intro');
    } catch (e) {}
    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    var motes = spawnMotes(el, opt.reduce ? 0 : 30);
    var snd = opt.reduce ? null : ((VW.introSound && FileSound(VW.introSound)) || Audio_());
    var timers = [];
    var closed = false;
    function at(ms, fn) { timers.push(setTimeout(fn, ms)); }

    function end() {
      if (closed) return;
      closed = true;
      timers.forEach(clearTimeout);
      document.removeEventListener('keydown', onKey);
      if (snd) snd.stop();
      el.classList.add('out');
      setTimeout(function () {
        el.remove(); css.remove();
        document.documentElement.style.overflow = prevOverflow;
      }, 700);
    }
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { e.preventDefault(); end(); }
    }
    document.getElementById('vwiSkip').addEventListener('click', end);
    document.addEventListener('keydown', onKey);

    if (opt.reduce) { el.classList.add('still'); at(3800, end); return; }

    // ---- the cue sheet. CSS owns the motion; this owns the timing and the sound.
    //      The notes sit in a Hijaz-flavoured scale on D — the tetrachord that
    //      runs through so much of the music this ornament belongs to.
    var D4 = 293.66, Eb4 = 311.13, Fs4 = 369.99, G4 = 392.00,
        A4 = 440.00, Bb4 = 466.16, Cs5 = 554.37, D5 = 587.33, Fs5 = 739.99, A5 = 880.00;

    if (snd) {
      snd.level(0.85, 0, 700);

      // ---- the ground it all sits on
      snd.drone(60,   D4 / 2, 0.075, 6.8);               // tonic, breathing
      snd.drone(2400, A4 / 2, 0.042, 8.2);               // the fifth joins under it
      snd.drone(6600, D4 / 2, 0.05,  6.4);

      snd.drum(340, 0.26, 1);                            // one soft stroke as the curtain lifts

      // ---- the border arriving: three strokes up the scale, unhurried
      snd.pluck(760,  D4,  0.32, 3.6);
      snd.pluck(1420, Fs4, 0.28, 3.4);
      snd.pluck(2080, A4,  0.28, 3.6);
      snd.bow(1500, Fs4, 0.055, 3.4);                    // a bowed line under them

      // ---- the owl settling on the branch
      snd.drum(2560, 0.22, 0.9);
      snd.pluck(2620, D5,  0.26, 3.8);
      snd.pluck(2760, A4,  0.16, 3.2);
      snd.bow(2800, D5, 0.06, 3.2);

      // ---- a quiet bed keeps moving underneath the whole middle, so the gaps
      //      between the sung notes are never empty
      [[3400, A4], [4100, Fs4], [4800, D5], [5500, Cs5], [6200, A4],
       [6900, Bb4], [7600, Fs4], [8300, D5], [9000, A4], [9700, G4]]
        .forEach(function (n) { snd.pluck(n[0], n[1] / 2, 0.055, 3.0, 0.24); });

      // ---- one plucked note under each word. This is the line the whole thing
      //      exists for, so it sits well above the bed rather than inside it.
      [Fs5, A5, Fs5, D5, Cs5].forEach(function (f, i) {
        snd.pluck(4800 + i * 430, f, 0.175, 2.6, 0.26);
      });
      snd.bow(4900, A4,  0.078, 2.6);
      snd.bow(6100, Bb4, 0.078, 2.4);

      // ---- the line lands: the full chord, the drum, and a bowed swell over it
      snd.drum(7580, 0.30, 1);
      [D4, Fs4, A4, D5, Fs5].forEach(function (f, i) {
        snd.pluck(7600 + i * 62, f, 0.21, 5.4);
      });
      snd.bow(7620, A4, 0.075, 4.2);
      snd.bow(8900, D5, 0.06, 3.4);
      snd.pluck(8600,  Bb4, 0.10, 4.4);
      snd.pluck(9500,  Eb4, 0.09, 4.2);
      snd.pluck(10300, G4,  0.08, 3.8);
      snd.pluck(10700, D5,  0.07, 3.4);

      snd.drum(11450, 0.14, 1);                          // the last stroke on the way out
      snd.level(0.0001, 11700, 950);
    }

    at(TOTAL - 900, function () { el.classList.add('lift'); });
    at(TOTAL, end);
    motes.start();
    timers.push(setTimeout(motes.stop, TOTAL));
  }

  /* ------------------------------------------------------------- fragments -- */
  function words(text) {
    return text.split(' ').map(function (w, i) {
      return '<span class="vwi-w" style="animation-delay:' + (4.7 + i * 0.43) + 's">' + esc(w) + '</span>';
    }).join(' ');
  }

  // gold and blue specks lifted from the plate's own palette
  function spawnMotes(host, n) {
    if (!n) return { start: function () {}, stop: function () {} };
    var COLORS = ['#c9a227', '#1b4f9c', '#2e7d5b', '#d9403a'];
    var layer = document.createElement('div');
    layer.className = 'vwi-motes';
    layer.setAttribute('aria-hidden', 'true');
    var html = '';
    for (var i = 0; i < n; i++) {
      html += '<i style="left:' + (Math.random() * 100).toFixed(2) + '%' +
        ';width:' + (2 + Math.random() * 4).toFixed(1) + 'px' +
        ';height:' + (2 + Math.random() * 4).toFixed(1) + 'px' +
        ';background:' + COLORS[(Math.random() * COLORS.length) | 0] +
        ';animation-duration:' + (8 + Math.random() * 9).toFixed(1) + 's' +
        ';animation-delay:' + (-Math.random() * 14).toFixed(1) + 's' +
        ';opacity:' + (0.18 + Math.random() * 0.42).toFixed(2) + '"></i>';
    }
    layer.innerHTML = html;
    host.appendChild(layer);
    return {
      start: function () { layer.classList.add('on'); },
      stop: function () { layer.classList.remove('on'); }
    };
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ------------------------------------------------------------------ CSS -- */
  var CSS = [
    /* The scene is dark on purpose: both pieces of artwork were painted for a
       dark ground, and the ornament's blues and reds only glow against it. */
    '#vwIntro{position:fixed;inset:0;z-index:99999;overflow:hidden;background:#07080c;color:#f4f4f6;',
      'font-family:var(--serif,\'Space Grotesk\',system-ui,sans-serif);',
      'display:grid;place-items:center;animation:vwiIn .5s ease both;}',
    '#vwIntro.out{animation:vwiOut .7s cubic-bezier(.22,.61,.36,1) both;}',
    '@keyframes vwiIn{from{opacity:0}to{opacity:1}}',
    '@keyframes vwiOut{to{opacity:0;transform:scale(1.04)}}',
    '#vwIntro.lift .vwi-stage{transform:scale(1.06);opacity:.15;transition:transform 1.1s cubic-bezier(.22,.61,.36,1),opacity 1.1s ease;}',
    '#vwIntro.lift .vwi-frame{transform:scale(1.05);opacity:0;transition:transform 1.1s cubic-bezier(.22,.61,.36,1),opacity .9s ease;}',

    /* the curtain that peels back at the start */
    '.vwi-veil{position:absolute;inset:0;background:#07080c;z-index:6;pointer-events:none;',
      'animation:vwiVeil 1.35s cubic-bezier(.65,0,.35,1) .1s both;}',
    '@keyframes vwiVeil{0%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 100% 0)}}',

    /* a warm room-light behind everything, breathing */
    '.vwi-amb{position:absolute;inset:0;pointer-events:none;',
      'background:radial-gradient(60% 55% at 50% 46%,rgba(201,162,39,.13) 0%,rgba(27,79,156,.10) 42%,transparent 74%);',
      'animation:vwiAmb 7s ease-in-out 1.2s infinite;}',
    '@keyframes vwiAmb{0%,100%{opacity:.7;transform:scale(1)}50%{opacity:1;transform:scale(1.06)}}',

    /* THE FRAME — stretched to every edge of the screen. On a portrait phone the
       border is 16:9 the wrong way round, so it is turned a quarter turn and
       stretched to the screen's other axis: still edge to edge, still whole. */
    '.vwi-frame{position:absolute;inset:0;z-index:4;pointer-events:none;',
      'animation:vwiFrameIn 2.4s cubic-bezier(.22,.61,.36,1) .3s both;}',
    '.vwi-frame img{position:absolute;left:50%;top:50%;width:100%;height:100%;',
      'object-fit:fill;transform:translate(-50%,-50%);',
      'filter:drop-shadow(0 0 22px rgba(47,111,208,.35));}',
    '@media (max-aspect-ratio:1/1){',
      '.vwi-frame img{width:100vh;height:100vw;transform:translate(-50%,-50%) rotate(90deg);}',
    '}',
    '@keyframes vwiFrameIn{from{opacity:0;transform:scale(1.045)}to{opacity:1;transform:none}}',

    /* everything that lives inside the border */
    '.vwi-stage{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;',
      'justify-content:center;gap:clamp(8px,2.2vh,26px);width:100%;height:100%;',
      'padding:clamp(52px,10vmin,132px) clamp(56px,11vmin,150px);}',

    /* the owl on its branch */
    '.vwi-owl{position:relative;flex:0 1 auto;width:min(64vw,calc((100vh - 300px) * ' + OWL_AR.toFixed(4) + '));',
      'max-height:48vh;aspect-ratio:' + OWL_AR.toFixed(4) + ';',
      'animation:vwiOwlIn 2.0s cubic-bezier(.22,.61,.36,1) 1.5s both;}',
    '.vwi-owl img{width:100%;height:100%;object-fit:contain;display:block;user-select:none;',
      'animation:vwiFloat 6.4s ease-in-out 3s infinite;}',
    '@keyframes vwiOwlIn{0%{opacity:0;transform:translateY(34px) scale(.9);filter:blur(12px)}',
      '65%{opacity:1;filter:blur(0)}100%{opacity:1;transform:none;filter:blur(0)}}',
    '@keyframes vwiFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}',
    /* a lamp behind the bird so the middle keeps the eye */
    '.vwi-glow{position:absolute;left:50%;top:34%;width:38%;aspect-ratio:1;transform:translate(-50%,-50%);',
      'border-radius:50%;pointer-events:none;',
      'background:radial-gradient(circle,rgba(255,214,120,.22) 0%,rgba(201,162,39,.10) 45%,transparent 70%);',
      'animation:vwiGlow 5.2s ease-in-out 2.4s infinite;}',
    '@keyframes vwiGlow{0%,100%{opacity:.55;transform:translate(-50%,-50%) scale(1)}',
      '50%{opacity:1;transform:translate(-50%,-50%) scale(1.18)}}',

    /* the words */
    '.vwi-words{position:relative;text-align:center;flex:none;max-width:100%;}',
    '.vwi-line{margin:0;font-weight:700;letter-spacing:-.015em;line-height:1.08;',
      'font-size:clamp(20px,4.4vw,44px);text-shadow:0 2px 26px rgba(0,0,0,.7);}',
    '.vwi-w{display:inline-block;opacity:0;animation:vwiWord .85s cubic-bezier(.22,.61,.36,1) both;}',
    '@keyframes vwiWord{0%{opacity:0;transform:translateY(20px) scale(.94);filter:blur(6px)}',
      '100%{opacity:1;transform:none;filter:blur(0)}}',
    '.vwi-rule{display:flex;align-items:center;justify-content:center;gap:12px;margin:12px auto 0;',
      'max-width:280px;color:#e3c05c;opacity:0;animation:vwiRule .9s ease 7.3s both;}',
    '.vwi-rule i{flex:1;height:1px;background:linear-gradient(90deg,transparent,rgba(227,192,92,.7),transparent);}',
    '.vwi-rule svg{width:15px;height:15px;flex:none;}',
    '@keyframes vwiRule{from{opacity:0;transform:scaleX(.4)}to{opacity:1;transform:none}}',
    '.vwi-sub{margin:9px 0 0;font-family:var(--sans,\'Inter\',system-ui,sans-serif);',
      'font-size:clamp(10px,2.1vw,13px);letter-spacing:.24em;text-transform:uppercase;color:#9a9aa6;',
      'opacity:0;animation:vwiSub .9s ease 7.6s both;}',
    '@keyframes vwiSub{from{opacity:0;letter-spacing:.44em}to{opacity:1;letter-spacing:.24em}}',

    /* motes in the ornament\'s own colours */
    '.vwi-motes{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .8s ease;z-index:5;}',
    '.vwi-motes.on{opacity:1;}',
    '.vwi-motes i{position:absolute;bottom:-8%;border-radius:50%;filter:blur(.2px);',
      'animation-name:vwiDrift;animation-timing-function:linear;animation-iteration-count:infinite;}',
    '@keyframes vwiDrift{0%{transform:translateY(0) translateX(0)}',
      '50%{transform:translateY(-54vh) translateX(24px)}',
      '100%{transform:translateY(-108vh) translateX(-16px)}}',

    /* one pulse of light as the line completes */
    '.vwi-flash{position:absolute;inset:0;pointer-events:none;background:#fff;opacity:0;z-index:5;',
      'animation:vwiFlash 1.1s ease-out 7.45s both;}',
    '@keyframes vwiFlash{0%{opacity:0}12%{opacity:.32}100%{opacity:0}}',

    '.vwi-skip{position:absolute;right:clamp(14px,4vmin,44px);bottom:clamp(14px,4vmin,44px);z-index:7;',
      'border:1px solid rgba(255,255,255,.22);border-radius:100px;background:rgba(255,255,255,.06);',
      'color:#b9b9c4;font-weight:600;font-size:12.5px;line-height:1;',
      'font-family:var(--sans,\'Inter\',system-ui,sans-serif);letter-spacing:.04em;',
      'padding:11px 18px;cursor:pointer;backdrop-filter:blur(6px);',
      'opacity:0;animation:vwiFade .5s ease 4.2s forwards;transition:color .18s,border-color .18s;}',
    '.vwi-skip:hover{color:#fff;border-color:rgba(255,255,255,.55);}',
    '@keyframes vwiFade{to{opacity:1}}',

    /* a still frame for anyone who asked the system for less movement */
    '#vwIntro.still .vwi-veil,#vwIntro.still .vwi-flash{display:none;}',
    '#vwIntro.still *{animation:none!important;opacity:1!important;transform:none!important;filter:none!important;}',
    '#vwIntro.still .vwi-frame img{transform:translate(-50%,-50%)!important;}',
    '@media (prefers-reduced-motion: reduce){',
      '#vwIntro .vwi-veil,#vwIntro .vwi-flash{display:none!important}',
      '#vwIntro *{animation:none!important;opacity:1!important;filter:none!important}',
    '}',
    '@media (max-width:640px){.vwi-owl{max-height:38vh;width:min(72vw,100%);}}',

    /* ---------------- light theme ----------------
       Same frame, same owl, same timing — a white field instead of a black one,
       and the handful of effects that only read against dark are re-tuned:
       the flash becomes a warm bloom and the ink flips. */
    '#vwIntro.light{background:#ffffff;color:#0a0a0a;}',
    '#vwIntro.light .vwi-veil{background:#ffffff;}',
    '#vwIntro.light .vwi-amb{background:radial-gradient(60% 55% at 50% 46%,rgba(201,162,39,.10) 0%,rgba(27,79,156,.07) 42%,transparent 74%);}',
    '#vwIntro.light .vwi-frame img{filter:drop-shadow(0 8px 22px rgba(27,79,156,.16));}',
    '#vwIntro.light .vwi-glow{background:radial-gradient(circle,rgba(255,206,92,.20) 0%,rgba(27,79,156,.08) 46%,transparent 70%);}',
    '#vwIntro.light .vwi-line{text-shadow:0 2px 18px rgba(255,255,255,.9);}',
    '#vwIntro.light .vwi-rule{color:#b8901f;}',
    '#vwIntro.light .vwi-rule i{background:linear-gradient(90deg,transparent,rgba(184,144,31,.65),transparent);}',
    '#vwIntro.light .vwi-sub{color:#6f6f7a;}',
    '#vwIntro.light .vwi-flash{background:radial-gradient(circle at 50% 42%,rgba(255,214,120,.9) 0%,rgba(255,214,120,0) 62%);}',
    '#vwIntro.light .vwi-skip{border-color:rgba(10,10,10,.16);background:rgba(255,255,255,.75);color:#6a6a74;}',
    '#vwIntro.light .vwi-skip:hover{color:#0a0a0a;border-color:rgba(10,10,10,.45);}'
  ].join('');

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
