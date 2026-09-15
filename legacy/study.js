/* Flamona — sidebar study: Word list / Flashcards / Test, with a unit switcher.
   A word is "learned" only when answered correctly in the test.
   Test runs fullscreen; leaving the page during a test = -5 points + restart. */
VW.boot(function () {
  if (!VW.requireAuth()) return;
  const $ = id => document.getElementById(id);
  const esc = VW.esc;
  const params = new URLSearchParams(location.search);
  if (params.get('book')) VW.setBook(params.get('book'));

  let reqUnit = params.get('unit');
  if (!reqUnit) { try { reqUnit = localStorage.getItem('vw_last_unit'); } catch (e) {} }
  const book = VW.book();
  // Books load one at a time. On a deep link to a book that is not in memory yet
  // VW.book() hands back an empty shell — fetch it, then draw once, rather than
  // reading unit[0] of nothing.
  if (!book.units.length) {
    if (book.pending && VW.ensureBook) VW.ensureBook(VW.sb, book.id).then(function () { location.reload(); });
    return;
  }
  let unitIdx = book.units.findIndex(u => u.id === reqUnit);
  if (unitIdx < 0) unitIdx = 0;
  const unit = book.units[unitIdx];
  const words = unit.words;
  try { localStorage.setItem('vw_last_unit', unit.id); } catch (e) {}

  /* ---------- per-unit test completion (2 modes) ---------- */
  function testDoneMap() { try { return JSON.parse(localStorage.getItem('vw_testdone') || '{}'); } catch (e) { return {}; } }
  function isModeDone(m) { return !!(testDoneMap()[unit.id] || {})[m]; }
  function markModeDone(m) { const all = testDoneMap(); all[unit.id] = all[unit.id] || {}; all[unit.id][m] = 1; try { localStorage.setItem('vw_testdone', JSON.stringify(all)); } catch (e) {} }
  function modesDoneCount() { const d = testDoneMap()[unit.id] || {}; return ['choose', 'type'].filter(m => d[m]).length; }

  /* ---------- sidebar header ---------- */
  $('sbUnitN').textContent = 'Unit ' + String(unit.n).padStart(2, '0');
  $('sbUnitName').textContent = unit.subtitle || '';
  $('topUnit').textContent = 'Unit ' + String(unit.n).padStart(2, '0');
  function refreshProgress() {
    const learned = words.filter(w => VW.isStudied(w.id)).length;
    const pct = Math.round(learned / words.length * 100);
    $('suPct').textContent = pct + '%';
    $('suMini').style.width = pct + '%';
  }
  refreshProgress();
  function markKnownUI() { document.querySelectorAll('#words .w').forEach(el => el.classList.toggle('known', VW.isStudied(el.dataset.id))); }

  /* ---------- units switcher ---------- */
  function renderUnits() {
    $('sbUnits').innerHTML = book.units.map(function (u) {
      const done = u.words.filter(w => VW.isStudied(w.id)).length;
      const full = done === u.words.length;
      return '<div class="sb-u' + (u.id === unit.id ? ' cur' : '') + (full ? ' done' : '') + '" data-unit="' + u.id + '">' +
        '<span class="un">' + (full ? '✓' : String(u.n).padStart(2, '0')) + '</span>' +
        '<span class="ut">' + esc(u.subtitle || ('Unit ' + u.n)) + '</span>' +
        '<span class="uc">' + done + '/' + u.words.length + '</span></div>';
    }).join('');
  }
  renderUnits();
  $('sbUnits').addEventListener('click', function (e) {
    const el = e.target.closest('.sb-u');
    if (el && el.dataset.unit !== unit.id) location.href = 'study.html?book=' + book.id + '&unit=' + el.dataset.unit;
  });
  // the DB-synced "studied" data loads after the optimistic first paint — refresh
  // the progress, the unit list and the word highlights once it arrives
  document.addEventListener('vw:hydrated', function () { refreshProgress(); renderUnits(); markKnownUI(); });

  /* ---------- word list (accordion) ---------- */
  function listCard(w, i) {
    const simpleBtn = w.simpleEn ? '<button class="w-simple-btn" data-simple>Simple meaning</button>' : '';
    const simple = w.simpleEn ? '<div class="w-simple"><div class="s-en">' + esc(w.simpleEn) + '</div>' + (w.simpleUz ? '<div class="s-uz">' + esc(w.simpleUz) + '</div>' : '') + '</div>' : '';
    return '<div class="w' + (VW.isStudied(w.id) ? ' known' : '') + '" data-id="' + w.id + '">' +
      '<div class="w-top"><div class="w-num">' + String(i + 1).padStart(2, '0') + '</div>' +
        '<div class="w-main"><div class="w-word">' + esc(w.word) + '</div><div class="w-pos">' + esc(w.pos || '') + '</div></div>' +
        (w.cefr ? '<span class="w-cefr">' + esc(w.cefr) + '</span>' : '') + '<span class="w-chev">▼</span></div>' +
      '<div class="w-collapse"><div><div class="w-inner">' +
        '<div class="w-tools"><button class="w-speak" data-speak="' + esc(w.word) + '" title="Pronounce">' + VW.speakerSvg(14) + '</button>' + simpleBtn + '</div>' +
        '<div class="w-en">' + esc(w.en) + '</div>' + (w.uz ? '<div class="w-uz">' + esc(w.uz) + '</div>' : '') +
        '<div class="w-ex"><span class="ex-en">' + VW.exBold(w.exEn, w.word) + '</span>' + (w.exUz ? '<span class="ex-uz">' + esc(w.exUz) + '</span>' : '') + '</div>' + simple +
      '</div></div></div></div>';
  }
  $('words').innerHTML = words.map(listCard).join('');
  $('words').addEventListener('click', function (e) {
    const sp = e.target.closest('.w-speak');
    if (sp) { VW.pronounce(sp.dataset.speak, sp); return; }
    const sm = e.target.closest('[data-simple]');
    if (sm) { sm.classList.toggle('on'); sm.closest('.w-inner').querySelector('.w-simple').classList.toggle('show'); return; }
    const top = e.target.closest('.w-top');
    if (top) top.parentNode.classList.toggle('open');
  });

  /* ---------- flashcards ---------- */
  let fcIdx = 0, flipped = false, flashReady = false;
  function renderFlash() {
    const w = words[fcIdx];
    $('viewFlash').innerHTML =
      '<div class="flash-stage"><div class="flash" id="flash"><div class="flash-inner" id="flashInner">' +
        '<div class="flash-face flash-front"><div class="fc-word">' + esc(w.word) + '</div><div class="fc-pos">' + esc(w.pos || '') + '</div>' +
          '<button class="fc-speak" id="fcSpeak">' + VW.speakerSvg(12) + ' Pronounce</button><div class="fc-hint">Tap or press Space to flip</div></div>' +
        '<div class="flash-face flash-back"><div class="fc-en">' + esc(w.en) + '</div>' + (w.uz ? '<div class="fc-uz">' + esc(w.uz) + '</div>' : '') +
          '<div class="fc-ex">' + VW.exBold(w.exEn, w.word) + '</div><div class="fc-hint">Tap to flip back</div></div>' +
      '</div></div>' +
      '<div class="flash-nav"><button id="fcPrev">←</button><button class="fc-flip" id="fcFlip">Flip</button>' +
        '<span class="fc-counter">' + (fcIdx + 1) + ' / ' + words.length + '</span><button id="fcNext">→</button></div>' +
      '<div class="fc-keys"><b>←</b> <b>→</b> navigate · <b>Space</b> flip</div></div>';
    flipped = false;
    $('flash').addEventListener('click', function (e) { if (e.target.closest('#fcSpeak')) return; doFlip(); });
    $('fcFlip').addEventListener('click', function (e) { e.stopPropagation(); doFlip(); });
    $('fcSpeak').addEventListener('click', function (e) { e.stopPropagation(); VW.pronounce(w.word, e.currentTarget); });
    $('fcPrev').addEventListener('click', fcPrev);
    $('fcNext').addEventListener('click', fcNext);
  }
  function doFlip() { flipped = !flipped; const fi = $('flashInner'); if (fi) fi.classList.toggle('flipped', flipped); }
  function fcPrev() { fcIdx = (fcIdx - 1 + words.length) % words.length; renderFlash(); }
  function fcNext() { fcIdx = (fcIdx + 1) % words.length; renderFlash(); }
  document.addEventListener('keydown', function (e) {
    if (view !== 'flash') return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); fcPrev(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); fcNext(); }
    else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); doFlip(); }
  });

  /* ---------- test ---------- */
  const pool = book.units.reduce(function (a, u) { return a.concat(u.words); }, []);
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function buildStage(mode) {
    const useEn = (mode === 'def' || mode === 'listen');
    return shuffle(words).map(function (w) {
      const seen = {}; seen[(useEn ? w.en : w.word)] = 1;
      const distract = [], sh = shuffle(pool);
      for (let k = 0; k < sh.length && distract.length < 3; k++) {
        const x = sh[k], key = useEn ? x.en : x.word;
        if (x.id === w.id || seen[key]) continue;
        seen[key] = 1; distract.push(x);
      }
      return { w: w, mode: mode, opts: shuffle([w].concat(distract)) };
    });
  }
  const T = $('viewTest');
  let stages, si, qi, correct, stageScore, testMode = 'choose', testActive = false, pendingRestart = false;
  const norm = s => (s || '').trim().toLowerCase().replace(/[.,!?;:'"()]/g, '');
  const stageHdr = totalThis => (stages.length > 1 ? ('Stage ' + (si + 1) + ' / ' + stages.length + ' · ') : '') + 'Question ' + (qi + 1) + ' / ' + totalThis;
  const isLastQ = totalThis => (qi + 1 >= totalThis && si + 1 >= stages.length);
  function enterFs() {
    const el = document.documentElement, r = el.requestFullscreen || el.webkitRequestFullscreen;
    if (r) { try { const p = r.call(el); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
    document.body.classList.add('test-fs'); T.classList.add('fs');
  }
  function exitFs() {
    try { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen || function () {}).call(document); } catch (e) {}
    document.body.classList.remove('test-fs'); T.classList.remove('fs');
  }
  function penalize() { try { VW.state.xp = Math.max(0, (VW.state.xp || 0) - 5); VW.save(); } catch (e) {} }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (testActive) { testActive = false; pendingRestart = true; penalize(); } }
    else if (pendingRestart) { pendingRestart = false; $('cheat').classList.add('show'); }
  });
  $('cheatOk').addEventListener('click', function () { $('cheat').classList.remove('show'); startTest(); });

  function modeBtn(v, ic, t, s) { const done = isModeDone(v); return '<button class="test-mode' + (done ? ' done' : '') + '" data-mode="' + v + '"><span class="tm-ic">' + ic + '</span><span class="tm-txt"><span class="tm-t">' + t + (done ? '<span class="tm-check">✓</span>' : '') + '</span><span class="tm-s">' + s + '</span></span></button>'; }
  function intro() {
    testActive = false; exitFs();
    T.innerHTML =
      '<div class="test-card"><div class="test-eyebrow">Unit test · required to learn</div><h2>Prove you know them</h2>' +
      '<p>Choose a mode. A word counts as <b>learned</b> only when you answer it correctly here.</p>' +
      '<div class="test-modes" id="testModes">' +
        modeBtn('choose', '◧', 'Multiple choice', 'Two stages · ' + (words.length * 2) + ' questions') +
        modeBtn('type', '⌨', 'Typing', 'Spell each word · ' + words.length + ' questions') +
      '</div>' +
      '<div class="test-modes-done">' + modesDoneCount() + ' / 2 modes complete for this unit</div>' +
      '<div class="test-warn">⚠ Opens in full screen. Leaving the page during the test = −5 points and a restart.</div>' +
      '<button class="btn btn-primary btn-lg" id="startTest" style="margin-top:22px">Start the test <span class="ar">→</span></button></div>';
    T.querySelectorAll('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () { testMode = b.dataset.mode; T.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b)); });
    });
    const cur = T.querySelector('[data-mode="' + testMode + '"]'); if (cur) cur.classList.add('on');
    $('startTest').addEventListener('click', startTest);
  }
  function startTest() {
    if (testMode === 'choose') stages = [buildStage('word'), buildStage('def')];
    else if (testMode === 'listen') stages = [buildStage('listen')];
    else stages = [shuffle(words).map(w => ({ w: w, mode: 'type' }))];
    si = 0; qi = 0; correct = 0; stageScore = stages.map(() => 0); testActive = true; pendingRestart = false; enterFs(); renderQ();
  }
  function renderQ() {
    const stage = stages[si], q = stage[qi], totalThis = stage.length;
    if (q.mode === 'type') { renderTypeQ(q, totalThis); return; }
    const isWord = q.mode === 'word', isListen = q.mode === 'listen';
    const prompt = isListen
      ? '<div class="q-prompt audio"><button class="q-audio" id="qAudio" type="button">' + VW.speakerSvg(20) + ' Play word</button></div><div class="q-sub">Listen, then choose the meaning</div>'
      : isWord
        ? '<div class="q-prompt def">' + esc(q.w.en) + '</div><div class="q-sub">Which word matches this meaning?</div>'
        : '<div class="q-prompt">' + esc(q.w.word) + '</div><div class="q-sub">Choose the correct meaning</div>';
    const opts = q.opts.map(function (o) { return '<button class="q-opt' + (isWord ? '' : ' def-opt') + '" data-id="' + o.id + '">' + (isWord ? esc(o.word) : esc(o.en)) + '</button>'; }).join('');
    T.innerHTML =
      '<div class="test-card"><div class="q-stage">' + stageHdr(totalThis) + '</div>' +
      '<div class="q-bar"><i style="width:' + Math.round(qi / totalThis * 100) + '%"></i></div>' + prompt +
      '<div class="q-opts" id="qOpts">' + opts + '</div>' +
      '<div class="q-foot"><span class="q-feedback" id="qFb"></span><button class="btn btn-ghost" id="qNext" style="display:none">Next <span class="ar">→</span></button></div></div>';
    if (isListen) { const ab = $('qAudio'); const play = function () { VW.pronounce(q.w.word, ab); }; ab.addEventListener('click', play); setTimeout(play, 320); }
    let answered = false;
    $('qOpts').querySelectorAll('.q-opt').forEach(function (b) {
      b.addEventListener('click', function () {
        if (answered) return; answered = true;
        const chosen = b.dataset.id, right = q.w.id;
        $('qOpts').querySelectorAll('.q-opt').forEach(function (x) {
          if (x.dataset.id === right) x.classList.add('correct');
          else if (x.dataset.id === chosen) x.classList.add('wrong');
          else x.classList.add('dim');
        });
        const fb = $('qFb');
        if (chosen === right) { correct++; stageScore[si]++; VW.markStudied(right); VW.recordAnswer && VW.recordAnswer(true, testMode); VW.sfx && VW.sfx('correct'); refreshProgress(); markKnownUI(); fb.textContent = 'Correct ✓'; fb.className = 'q-feedback ok'; }
        else { VW.recordMistake && VW.recordMistake(right); VW.recordAnswer && VW.recordAnswer(false, testMode); VW.sfx && VW.sfx('wrong'); fb.textContent = 'Answer: ' + (isWord ? q.w.word : q.w.en); fb.className = 'q-feedback no'; }
        const nx = $('qNext'); nx.style.display = '';
        nx.textContent = isLastQ(totalThis) ? 'See results' : 'Next';
        nx.onclick = nextQ;
      });
    });
  }
  function renderTypeQ(q, totalThis) {
    T.innerHTML =
      '<div class="test-card"><div class="q-stage">' + stageHdr(totalThis) + '</div>' +
      '<div class="q-bar"><i style="width:' + Math.round(qi / totalThis * 100) + '%"></i></div>' +
      '<div class="q-prompt def">' + esc(q.w.en) + '</div><div class="q-sub">Type the word' + (q.w.pos ? ' · ' + esc(q.w.pos) : '') + '</div>' +
      '<input class="q-type" id="qType" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type here…">' +
      '<div class="q-foot"><span class="q-feedback" id="qFb"></span><div style="display:flex;gap:8px"><button class="btn btn-ghost" id="qShow">Show</button><button class="btn btn-primary" id="qSubmit">Check</button></div></div></div>';
    const inp = $('qType'); setTimeout(function () { inp.focus(); }, 60);
    let answered = false;
    function finish(reveal) {
      if (answered) return; answered = true; inp.disabled = true;
      const ok = !reveal && norm(inp.value) === norm(q.w.word);
      const fb = $('qFb');
      if (ok) { inp.classList.add('ok'); correct++; stageScore[si]++; VW.markStudied(q.w.id); VW.recordAnswer && VW.recordAnswer(true, testMode); VW.sfx && VW.sfx('correct'); refreshProgress(); markKnownUI(); fb.textContent = 'Correct ✓'; fb.className = 'q-feedback ok'; }
      else { inp.classList.add('no'); VW.recordMistake && VW.recordMistake(q.w.id); VW.recordAnswer && VW.recordAnswer(false, testMode); VW.sfx && VW.sfx('wrong'); fb.textContent = 'Answer: ' + q.w.word; fb.className = 'q-feedback no'; }
      $('qShow').style.display = 'none';
      const sb = $('qSubmit'); sb.textContent = isLastQ(totalThis) ? 'See results' : 'Next'; sb.onclick = nextQ;
    }
    $('qSubmit').addEventListener('click', function () { if (!norm(inp.value)) { inp.focus(); return; } finish(false); });
    $('qShow').addEventListener('click', function () { finish(true); });
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (answered) nextQ(); else if (norm(inp.value)) finish(false); } });
  }
  function nextQ() { qi++; if (qi >= stages[si].length) { si++; qi = 0; } if (si >= stages.length) { results(); return; } renderQ(); }
  function results() {
    testActive = false; exitFs();
    markModeDone(testMode);
    const learned = words.filter(w => VW.isStudied(w.id)).length, total = stages.reduce((a, s) => a + s.length, 0), pct = Math.round(correct / total * 100);
    VW.recordTestPass && VW.recordTestPass();
    VW.sfx && VW.sfx('complete'); VW.confetti && VW.confetti();
    const stageLine = stages.length > 1 ? ('Stage 1: ' + stageScore[0] + '/' + words.length + ' · Stage 2: ' + stageScore[1] + '/' + words.length + ' · ') : '';
    T.innerHTML =
      '<div class="test-card" style="text-align:center"><div class="test-eyebrow">Test complete</div>' +
      '<div class="res-grade">' + correct + '<span style="font-size:24px;color:var(--ink-muted)">/' + total + '</span></div>' +
      '<div class="res-sub">' + stageLine + pct + '%</div>' +
      '<div class="res-sub" style="margin-top:14px"><b>' + learned + ' / ' + words.length + '</b> words learned in this unit.</div>' +
      '<div style="margin-top:24px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap"><button class="btn btn-primary" id="retake">Try another mode</button><a class="btn btn-ghost" href="library.html">Back to Library</a></div></div>';
    $('retake').addEventListener('click', intro);
  }

  /* ---------- writing practice ----------
     Type each word N times from its meaning. A typo does not just cost that
     repetition — the word is queued for a full re-write at the end, and the
     round repeats until every word has been written cleanly. Pasting is off:
     the point is the keystrokes. Practice only — it never marks a word
     "learned"; that still requires the test. */
  const W = $('viewWrite');
  const REPS = [3, 5, 10], MAX_REPS = 50;
  const wnorm = s => (s || '').trim().toLowerCase().replace(/\s+/g, ' ');
  function clampReps(n) { n = parseInt(n, 10); return isFinite(n) && n > 0 ? Math.min(MAX_REPS, n) : 0; }
  function wrReps() { let n = 0; try { n = clampReps(localStorage.getItem('vw_write_reps')); } catch (e) {} return n || 5; }
  function setWrReps(n) { try { localStorage.setItem('vw_write_reps', String(n)); } catch (e) {} }
  function writeDoneMap() { try { return JSON.parse(localStorage.getItem('vw_writedone') || '{}'); } catch (e) { return {}; } }
  function isWriteDone() { return !!writeDoneMap()[unit.id]; }
  function markWriteDone() { const all = writeDoneMap(); all[unit.id] = 1; try { localStorage.setItem('vw_writedone', JSON.stringify(all)); } catch (e) {} }

  let wrQueue = [], wrIdx = 0, wrHits = 0, wrDirty = false, wrRedo = [], wrRound = 1, wrActive = false, wrStats = null;

  function wrIntro() {
    wrActive = false;
    const n = wrReps();
    W.innerHTML =
      '<div class="wr-card"><div class="wr-eyebrow">Writing practice' + (isWriteDone() ? ' · completed ✓' : '') + '</div>' +
      '<h2>Write them out</h2>' +
      '<p>You get the meaning, you type the word — no multiple choice, no copy and paste. ' +
      'Spell one wrong and it comes back for a full re-write at the end.</p>' +
      '<div class="wr-reps" id="wrReps">' +
        REPS.map(r => '<button class="wr-rep' + (r === n ? ' on' : '') + '" data-rep="' + r + '"><b>' + r + '×</b><span>' + (words.length * r) + ' in total</span></button>').join('') +
        '<label class="wr-rep wr-rep-custom' + (REPS.indexOf(n) < 0 ? ' on' : '') + '" id="wrCustomBox">' +
          '<input id="wrCustom" type="number" min="1" max="' + MAX_REPS + '" inputmode="numeric" placeholder="?" ' +
            'value="' + (REPS.indexOf(n) < 0 ? n : '') + '"><span>your own</span></label>' +
      '</div>' +
      '<div class="wr-note" id="wrTotal"></div>' +
      '<div class="wr-note">The first time you write a word it stays on screen — after that you do it from memory. ' +
        'Nothing here counts a word as <b>learned</b>; only the test does that.</div>' +
      '<button class="btn btn-primary btn-lg" id="wrStart" style="margin-top:22px">Start writing <span class="ar">→</span></button></div>';

    const cbox = $('wrCustomBox'), cin = $('wrCustom');
    function showTotal(r) {
      $('wrTotal').innerHTML = r
        ? words.length + ' words × <b>' + r + '</b> = <b>' + (words.length * r) + '</b> to write, in full screen.'
        : 'Pick how many times each word gets written (1–' + MAX_REPS + ').';
    }
    function pick(r, fromCustom) {
      setWrReps(r);
      W.querySelectorAll('[data-rep]').forEach(x => x.classList.toggle('on', !fromCustom && +x.dataset.rep === r));
      cbox.classList.toggle('on', !!fromCustom);
      if (!fromCustom) cin.value = '';
      showTotal(r);
    }
    showTotal(n);
    W.querySelectorAll('[data-rep]').forEach(function (b) {
      b.addEventListener('click', function () { pick(parseInt(b.dataset.rep, 10), false); });
    });
    cin.addEventListener('input', function () {
      const r = clampReps(cin.value);
      if (cin.value !== '' && String(r) !== cin.value) cin.value = r || '';
      if (r) pick(r, true); else { cbox.classList.add('on'); W.querySelectorAll('[data-rep]').forEach(x => x.classList.remove('on')); showTotal(0); }
    });
    cin.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (clampReps(cin.value)) wrStart(); } });
    $('wrStart').addEventListener('click', wrStart);
  }

  function wrEnterFs() { document.body.classList.add('write-fs'); W.classList.add('fs'); window.scrollTo(0, 0); }
  function wrExitFs() { document.body.classList.remove('write-fs'); W.classList.remove('fs'); }
  function wrQuit() { wrActive = false; wrExitFs(); wrIntro(); }

  function wrStart() {
    wrQueue = shuffle(words); wrIdx = 0; wrHits = 0; wrDirty = false; wrRedo = []; wrRound = 1;
    wrStats = { written: 0, typos: 0, redone: 0 };
    wrActive = true;
    wrEnterFs();
    wrRender();
  }

  function wrNextWord() {
    if (wrDirty) { wrRedo.push(wrQueue[wrIdx]); wrDirty = false; }
    wrIdx++; wrHits = 0;
    if (wrIdx < wrQueue.length) { wrRender(); return; }
    if (wrRedo.length) {                       // the words that were mistyped
      wrStats.redone += wrRedo.length;
      wrQueue = shuffle(wrRedo); wrRedo = []; wrIdx = 0; wrRound++;
      wrRender(); return;
    }
    wrFinish();
  }

  function wrRender() {
    const reps = wrReps(), w = wrQueue[wrIdx];
    const pct = Math.round((wrIdx + wrHits / reps) / wrQueue.length * 100);
    W.innerHTML =
      '<div class="wr-card"><div class="wr-top"><span>' + (wrRound === 1 ? 'Writing' : 'Re-write · round ' + wrRound) + '</span>' +
        '<span style="display:flex;align-items:center;gap:12px">' + (wrIdx + 1) + ' / ' + wrQueue.length +
        '<button class="wr-exit" id="wrExit">Esc · exit</button></span></div>' +
      '<div class="wr-bar"><i style="width:' + pct + '%"></i></div>' +
      (wrRound > 1 ? '<div class="wr-redo">mistyped earlier</div>' : '') +
      '<div class="wr-prompt">' + esc(w.en) + '</div>' +
      (w.uz ? '<div class="wr-uz">' + esc(w.uz) + '</div>' : '') +
      '<div class="wr-meta">' + (w.pos ? esc(w.pos) + ' · ' : '') + w.word.replace(/\s/g, '').length + ' letters · write it ' + reps + '×</div>' +
      (wrHits === 0
        ? '<div class="wr-reveal" id="wrReveal"><span class="wr-reveal-lbl">Write this one — it disappears after</span>' +
            '<b>' + esc(w.word) + '</b></div>'
        : '') +
      '<input class="wr-input" id="wrIn" autocomplete="new-password" autocapitalize="off" autocorrect="off" ' +
        'spellcheck="false" placeholder="Type the word…">' +
      '<div class="wr-dots" id="wrDots">' +
        Array.from({ length: reps }, (_, i) => '<span class="wr-dot' + (i < wrHits ? ' fill' : '') + '"></span>').join('') +
      '</div>' +
      '<div class="wr-foot"><span class="wr-fb" id="wrFb"></span>' +
        '<div style="display:flex;gap:8px"><button class="btn btn-ghost" id="wrHear">' + (VW.speakerSvg ? VW.speakerSvg(12) + ' Hear it' : 'Hear it') + '</button>' +
        '<button class="btn btn-primary" id="wrOk">Check</button></div></div>' +
      '<div class="wr-keys"><b>Enter</b> to check · copy and paste are disabled</div></div>';

    const inp = $('wrIn'), fb = $('wrFb');
    setTimeout(function () { inp.focus(); }, 50);
    $('wrExit').addEventListener('click', wrQuit);
    $('wrHear').addEventListener('click', function (e) { e.preventDefault(); VW.pronounce && VW.pronounce(w.word, e.currentTarget); inp.focus(); });

    /* --- no copy, no paste: the keystrokes are the exercise --- */
    function blocked(e) { e.preventDefault(); fb.textContent = 'Copy and paste are off here — type it out.'; fb.className = 'wr-fb no'; return false; }
    ['paste', 'copy', 'cut', 'drop', 'dragstart', 'contextmenu'].forEach(function (ev) { inp.addEventListener(ev, blocked); });
    inp.addEventListener('beforeinput', function (e) {
      if (e.inputType && /paste|drop/i.test(e.inputType)) blocked(e);
    });

    let busy = false;
    function submit() {
      if (busy) return;
      const val = inp.value;
      if (!wnorm(val)) { inp.focus(); return; }
      if (wnorm(val) === wnorm(w.word)) {
        wrStats.written++; wrHits++;
        VW.sfx && VW.sfx('correct');
        const dots = $('wrDots').children;
        if (dots[wrHits - 1]) dots[wrHits - 1].classList.add('fill');
        const rv = $('wrReveal'); if (rv) rv.classList.add('gone');   // from memory from here on
        inp.value = '';
        if (wrHits >= reps) { busy = true; inp.disabled = true; fb.textContent = 'Done ✓'; fb.className = 'wr-fb ok'; setTimeout(wrNextWord, 320); return; }
        fb.textContent = wrHits + ' / ' + reps;
        fb.className = 'wr-fb ok';
        inp.focus();
        return;
      }
      /* wrong: this repetition does not count, and the word is re-queued */
      busy = true; wrDirty = true; wrStats.typos++;
      VW.sfx && VW.sfx('wrong');
      inp.classList.add('no'); inp.disabled = true;
      fb.textContent = '✗ ' + val.trim() + ' — it is “' + w.word + '”. Write it again.';
      fb.className = 'wr-fb no';
      setTimeout(function () {
        inp.value = ''; inp.disabled = false; inp.classList.remove('no');
        fb.textContent = 'This word comes back at the end.'; fb.className = 'wr-fb no';
        busy = false; inp.focus();
      }, 1800);
    }
    $('wrOk').addEventListener('click', submit);
    inp.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && ['v', 'x', 'c', 'a'].indexOf((e.key || '').toLowerCase()) >= 0) { blocked(e); return; }
      if (e.shiftKey && e.key === 'Insert') { blocked(e); return; }
      if (e.key === 'Enter') { e.preventDefault(); submit(); }
    });
  }

  function wrFinish() {
    wrActive = false;
    wrExitFs();
    markWriteDone();
    VW.sfx && VW.sfx('complete'); VW.confetti && VW.confetti();
    VW.addXp && VW.addXp(12); VW.bumpActivity && VW.bumpActivity(1); VW.touchStreak && VW.touchStreak();
    const clean = wrStats.typos === 0;
    W.innerHTML =
      '<div class="wr-card" style="text-align:center"><div class="wr-eyebrow">Writing complete</div>' +
      '<div class="res-grade">' + wrStats.written + '</div>' +
      '<div class="res-sub">words written · ' + wrStats.typos + ' ' + (wrStats.typos === 1 ? 'typo' : 'typos') +
        (wrStats.redone ? ' · ' + wrStats.redone + ' re-written' : '') + '</div>' +
      '<div class="res-sub" style="margin-top:14px">' + (clean ? 'Not one mistake. Spelling is solid.' : 'Every mistyped word was written out again.') + '</div>' +
      '<div style="margin-top:24px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
        '<button class="btn btn-primary" id="wrAgain">Practise again</button>' +
        '<a class="btn btn-ghost" href="library.html">Back to Library</a></div></div>';
    $('wrAgain').addEventListener('click', wrIntro);
  }

  /* ---------- view switching (sidebar nav) ---------- */
  let view = 'list';
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && wrActive) { e.preventDefault(); wrQuit(); }
  });

  function setView(name) {
    if (testActive && name !== 'test') { testActive = false; exitFs(); }
    if (wrActive && name !== 'write') wrQuit();   // leaving mid-drill ends it cleanly
    view = name;
    document.querySelectorAll('.sb-item').forEach(b => b.classList.toggle('active', b.dataset.nav === name));
    $('viewList').classList.toggle('hide', name !== 'list');
    $('viewFlash').classList.toggle('hide', name !== 'flash');
    $('viewWrite').classList.toggle('hide', name !== 'write');
    $('viewTest').classList.toggle('hide', name !== 'test');
    if (name === 'flash' && !flashReady) { renderFlash(); flashReady = true; }
    if (name === 'write') { if (!W.innerHTML) wrIntro(); }
    if (name === 'test') intro();
    closeDrawer();
  }
  document.querySelectorAll('.sb-item').forEach(b => b.addEventListener('click', function () { setView(b.dataset.nav); }));

  /* ---------- mobile drawer ---------- */
  function openDrawer() { document.body.classList.remove('nav-collapsed'); try { localStorage.setItem('vw_sb', 'open'); } catch (e) {} $('sidebar').classList.add('open'); $('sbScrim').classList.add('show'); }
  function closeDrawer() { $('sidebar').classList.remove('open'); $('sbScrim').classList.remove('show'); }
  function collapseNav() { document.body.classList.add('nav-collapsed'); try { localStorage.setItem('vw_sb', 'collapsed'); } catch (e) {} }
  $('sbOpen').addEventListener('click', openDrawer);
  $('sbClose').addEventListener('click', closeDrawer);
  $('sbCollapse').addEventListener('click', collapseNav);
  $('sbScrim').addEventListener('click', closeDrawer);
  try { if (localStorage.getItem('vw_sb') === 'collapsed') document.body.classList.add('nav-collapsed'); } catch (e) {}

  setView('list');
});
