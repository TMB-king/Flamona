/* Flamona — Destination B1 study engine
   Two-panel study for the STAGED book: left = units + practice, right = sections panel.
   - The chosen MODE (Sections / Flashcards / Test) persists; a section tab only
     changes WHICH section you study.
   - Flashcards + Test are section-aware. English meaning first. No emojis.
   - Test has 3 modules (Multiple choice / Typing / Listening) and runs fullscreen;
     leaving the page during a test = -5 points + restart. */
(function () {
  if (!window.VW) return;

  VW.boot(function () {
    VW.initTheme();
    if (!VW.requireAuth()) return;
    if (VW.setActive) VW.setActive('dest-b1');   // remember this is the last book opened

    const D = VW.DESTINATION;
    const $ = id => document.getElementById(id);
    const esc = VW.esc;
    const say = (term, cls) => '<button class="' + (cls || 'say') + '" data-say="' + esc(term) + '" title="Pronounce">' + VW.speakerSvg(13) + '</button>';

    const qs = new URLSearchParams(location.search);
    let curUnit = D.unit(qs.get('unit'));
    let curStage = 'vocab';
    let mode = 'section';                 // section | flash | test

    /* ---------------- progress: words become "learned" by getting them right in the TEST ---------------- */
    const lkey = (uId, s) => 'vw_destlearned_' + uId + '_' + s;
    function getLearned(uId, s) { try { return JSON.parse(localStorage.getItem(lkey(uId, s)) || '[]'); } catch (e) { return []; } }
    function markLearned(uId, s, term) { const a = getLearned(uId, s); if (a.indexOf(term) < 0) { a.push(term); try { localStorage.setItem(lkey(uId, s), JSON.stringify(a)); } catch (e) {} } }
    const isLearnedTerm = (uId, s, term) => getLearned(uId, s).indexOf(term) >= 0;
    const learnedCount = (u, s) => { const set = getLearned(u.id, s); return sectionItems(u, s).filter(it => set.indexOf(it.term) >= 0).length; };
    const isDone = (uId, s) => { const u = D.unit(uId); return stageCount(u, s) > 0 && learnedCount(u, s) === stageCount(u, s); };
    function unitDonePct(u) { let done = 0, tot = 0; D.stages.forEach(s => { done += learnedCount(u, s.key); tot += stageCount(u, s.key); }); return tot ? Math.round(done / tot * 100) : 0; }
    const lmark = term => isLearnedTerm(curUnit.id, curStage, term) ? '<span class="learn-tick" title="Learned in the test">✓</span>' : '';

    /* ---------------- helpers ---------------- */
    function boldTerm(text, term) {
      let e = esc(text);
      if (term) { const re = new RegExp('(' + term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi'); e = e.replace(re, '<b>$1</b>'); }
      return e;
    }
    function exBlock(ex, exUz, term, cls) {
      if (!ex) return '';
      return '<div class="' + (cls || 'ex') + '">“' + boldTerm(ex, term) + '”' + (exUz ? '<span class="uz">' + esc(exUz) + '</span>' : '') + '</div>';
    }
    function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
    function stageLabel(key) { const s = D.stages.find(x => x.key === key); return s ? s.label : key; }
    const norm = s => (s || '').trim().toLowerCase().replace(/[.,!?;:'"’()]/g, '');

    /* normalise any section into items {term,pos,en,uz,ex,exUz} */
    function sectionItems(u, key) {
      if (key === 'vocab') return u.vocab.map(w => ({ term: w.word, pos: w.pos, en: w.en, uz: w.uz, ex: w.ex, exUz: w.exUz }));
      if (key === 'phrasal') return u.phrasal.map(w => ({ term: w.v, pos: 'phrasal verb', en: w.en, uz: w.uz, ex: w.ex, exUz: w.exUz }));
      if (key === 'prepositional') return u.prepositional.map(w => ({ term: w.p, pos: 'phrase', en: '', uz: w.uz, ex: w.ex, exUz: w.exUz }));
      if (key === 'formation') return u.formation.map(w => ({ term: w.root, pos: 'word family', en: w.forms.join(', '), uz: w.uz, ex: '', exUz: '' }));
      if (key === 'patterns') {
        const p = u.patterns;
        const all = p.adjectives.map(x => ({ x, c: 'adjective' })).concat(p.verbs.map(x => ({ x, c: 'verb' })), p.nouns.map(x => ({ x, c: 'noun' })));
        return all.map(o => ({ term: o.x.p, pos: o.c, en: '', uz: o.x.uz, ex: o.x.ex, exUz: o.x.exUz }));
      }
      return [];
    }
    const stageCount = (u, key) => sectionItems(u, key).length;

    /* ---------------- section reference renderers (English first) ---------------- */
    const RENDER = {
      vocab(u) {
        return '<div class="vgrid">' + u.vocab.map(w =>
          '<div class="vcard' + (isLearnedTerm(u.id, 'vocab', w.word) ? ' learned' : '') + '"><div class="vc-top"><span class="vc-word">' + esc(w.word) + '</span><span class="vc-pos">' + esc(w.pos) + '</span>' + lmark(w.word) + say(w.word) + '</div>' +
            (w.en ? '<div class="vc-en">' + esc(w.en) + '</div>' : '') +
            '<div class="vc-uz">' + esc(w.uz) + '</div>' +
            (w.ex ? '<div class="vc-ex">“' + boldTerm(w.ex, w.word) + '”' + (w.exUz ? '<span class="uz">' + esc(w.exUz) + '</span>' : '') + '</div>' : '') +
          '</div>'
        ).join('') + '</div>';
      },
      phrasal(u) {
        return '<div class="rows">' + u.phrasal.map(p =>
          '<div class="row2' + (isLearnedTerm(u.id, 'phrasal', p.v) ? ' learned' : '') + '"><div class="lhs"><span class="term">' + esc(p.v) + '</span>' + lmark(p.v) + say(p.v) + '</div>' +
            '<div class="rhs"><div class="en">' + esc(p.en) + '</div><div class="uz">' + esc(p.uz) + '</div>' + exBlock(p.ex, p.exUz, p.v) + '</div></div>'
        ).join('') + '</div>';
      },
      prepositional(u) {
        return '<div class="rows">' + u.prepositional.map(p =>
          '<div class="row2' + (isLearnedTerm(u.id, 'prepositional', p.p) ? ' learned' : '') + '"><div class="lhs"><span class="term">' + esc(p.p) + '</span>' + lmark(p.p) + '</div>' +
            '<div class="rhs"><div class="uz">' + esc(p.uz) + '</div>' + exBlock(p.ex, p.exUz, p.p) + '</div></div>'
        ).join('') + '</div>';
      },
      formation(u) {
        return '<div class="fgrid">' + u.formation.map(f =>
          '<div class="fcard' + (isLearnedTerm(u.id, 'formation', f.root) ? ' learned' : '') + '"><div class="fc-top2"><span class="fc-root">' + esc(f.root) + '</span>' + lmark(f.root) + say(f.root) + '</div>' +
            '<div class="fc-uz2">' + esc(f.uz) + '</div>' +
            '<div class="chips">' + f.forms.map(x => '<span class="chip">' + esc(x) + '</span>').join('') + '</div></div>'
        ).join('') + '</div>';
      },
      patterns(u) {
        const cat = (title, arr) => !arr.length ? '' :
          '<div class="pcat"><h3>' + title + '</h3><div class="pgrid">' + arr.map(p =>
            '<div class="pcard' + (isLearnedTerm(u.id, 'patterns', p.p) ? ' learned' : '') + '"><div class="pc-term">' + esc(p.p) + lmark(p.p) + '</div><div class="pc-uz">' + esc(p.uz) + '</div>' +
            (p.ex ? '<div class="pc-ex">“' + esc(p.ex) + '”' + (p.exUz ? '<span class="uz">' + esc(p.exUz) + '</span>' : '') + '</div>' : '') + '</div>'
          ).join('') + '</div></div>';
        return cat('Adjectives', u.patterns.adjectives) + cat('Verbs', u.patterns.verbs) + cat('Nouns', u.patterns.nouns);
      }
    };

    /* ---------------- sidebar + tabs ---------------- */
    function renderSidebar() {
      $('sbUnitName').textContent = 'Unit ' + curUnit.n + ' · ' + curUnit.name;
      $('sbBook').textContent = D.title;
      const pct = unitDonePct(curUnit);
      $('suMini').style.width = pct + '%';
      $('suPct').textContent = pct + '%';
      $('topUnit').textContent = 'Unit ' + curUnit.n;
      document.querySelectorAll('.sb-item').forEach(b => b.classList.toggle('active', b.dataset.nav === mode));
      $('sbUnits').innerHTML = D.units.map(u =>
        '<div class="sb-u' + (u.id === curUnit.id ? ' cur' : '') + (unitDonePct(u) === 100 ? ' done' : '') + '" data-unit="' + u.id + '">' +
          '<span class="un">' + u.n + '</span><span class="ut">' + esc(u.name) + '</span><span class="uc">' + unitDonePct(u) + '%</span></div>'
      ).join('');
    }
    function renderTabs() {
      $('dstabs').innerHTML = D.stages.map((s, i) =>
        '<button class="dstab' + (s.key === curStage ? ' active' : '') + (isDone(curUnit.id, s.key) ? ' done' : '') + '" data-stage="' + s.key + '">' +
          '<span class="si">' + (i + 1) + '</span><span class="lbl">' + s.label + '</span><span class="tk">✓</span></button>'
      ).join('');
    }

    /* ---------------- views (with smooth transition on change) ---------------- */
    let currentView = null;
    function showView(v) {
      ['viewSection', 'viewFlash', 'viewTest'].forEach(id => $(id).classList.toggle('hide', id !== v));
      if (v !== currentView) { const el = $(v); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; currentView = v; }
    }
    function renderSection() {
      const s = D.stages.find(x => x.key === curStage);
      const lc = learnedCount(curUnit, curStage), tot = stageCount(curUnit, curStage);
      const full = lc === tot && tot > 0;
      $('viewSection').innerHTML =
        '<div class="stage-bar"><h2>' + s.label + '</h2><div style="display:flex;align-items:center;gap:14px">' +
          '<span class="count">' + tot + ' items</span>' +
          '<span class="learn-stat' + (full ? ' full' : '') + '">' + lc + ' / ' + tot + ' learned</span></div></div>' +
        '<div class="learn-hint">Words turn complete automatically when you get them right in the test — there is no manual marking.</div>' +
        RENDER[curStage](curUnit);
      showView('viewSection');
    }

    /* ---------------- flashcards (section-aware, English first) ---------------- */
    let deck = [], fi = 0, flipped = false;
    function buildDeck() { deck = shuffle(sectionItems(curUnit, curStage)); fi = 0; flipped = false; }
    function renderFlash() {
      if (!deck.length) buildDeck();
      const c = deck[fi];
      const front = '<div class="flash-face">' +
        '<div class="fc-word">' + esc(c.term) + '</div>' +
        '<div class="fc-pos2">' + esc(c.pos) + '</div>' +
        '<button class="fc-speak" data-say="' + esc(c.term) + '">' + VW.speakerSvg(12) + ' Pronounce</button>' +
        '<div class="fc-hint">Tap or press Space to flip</div></div>';
      const back = '<div class="flash-face flash-back">' +
        (c.en ? '<div class="fc-en2">' + esc(c.en) + '</div>' : '') +
        '<div class="fc-uz3">' + esc(c.uz) + '</div>' +
        (c.ex ? '<div class="fc-ex">“' + esc(c.ex) + '”' + (c.exUz ? '<br>' + esc(c.exUz) : '') + '</div>' : '') +
        '<div class="fc-hint">Tap to flip back</div></div>';
      $('viewFlash').innerHTML =
        '<div class="flash-stage"><div class="flash" id="flash"><div class="flash-inner' + (flipped ? ' flipped' : '') + '" id="flashInner">' +
          front + back +
        '</div></div>' +
        '<div class="flash-nav"><button id="fPrev">←</button><button class="fc-flip" id="fFlip">Flip</button>' +
          '<span class="fc-counter">' + (fi + 1) + ' / ' + deck.length + '</span><button id="fNext">→</button></div>' +
        '<div class="fc-keys"><b>Space</b> flip · <b>←</b> <b>→</b> move · <b>R</b> shuffle · ' + esc(stageLabel(curStage)) + '</div></div>';
      showView('viewFlash');
    }
    function flip() { flipped = !flipped; const el = $('flashInner'); if (el) el.classList.toggle('flipped', flipped); }
    function fcGo(d) { fi = (fi + d + deck.length) % deck.length; flipped = false; renderFlash(); }

    /* ================= TEST — 3 modules + rules ================= */
    const T = $('viewTest');
    let stages, si, qi, correct, testMode = 'choose', testActive = false, pendingRestart = false;

    function mkey() { return 'vw_destmodes_' + curUnit.id + '_' + curStage; }
    function modesMap() { try { return JSON.parse(localStorage.getItem(mkey()) || '{}'); } catch (e) { return {}; } }
    function isModeDone(m) { return !!modesMap()[m]; }
    function markModeDone(m) { const d = modesMap(); d[m] = 1; try { localStorage.setItem(mkey(), JSON.stringify(d)); } catch (e) {} }
    function modesDoneCount() { const d = modesMap(); return ['choose', 'type', 'listen'].filter(m => d[m]).length; }

    function enterFs() {
      const el = document.documentElement, r = el.requestFullscreen || el.webkitRequestFullscreen;
      if (r) { try { const p = r.call(el); if (p && p.catch) p.catch(function () {}); } catch (e) {} }
      document.body.classList.add('test-fs'); T.classList.add('fs');
    }
    function exitFs() {
      try { if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen || function () {}).call(document); } catch (e) {}
      document.body.classList.remove('test-fs'); T.classList.remove('fs');
    }
    function penalize() { try { VW.state.xp = Math.max(0, (VW.state.xp || 0) - 5); VW.save && VW.save(); } catch (e) {} }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { if (testActive) { testActive = false; pendingRestart = true; penalize(); } }
      else if (pendingRestart) { pendingRestart = false; $('cheat').classList.add('show'); }
    });
    $('cheatOk').addEventListener('click', function () { $('cheat').classList.remove('show'); startTest(); });

    function buildStage() {
      const pool = sectionItems(curUnit, curStage);
      // test the WHOLE section so every word can be completed (no 12-word cap)
      return shuffle(pool).map(w => {
        const wrong = shuffle(pool.filter(x => x.uz !== w.uz)).slice(0, 3).map(x => x.uz);
        return { w: w, opts: shuffle([w.uz].concat(wrong)) };
      });
    }
    function modeBtn(v, ic, t, s) {
      const done = isModeDone(v);
      return '<button class="test-mode' + (done ? ' done' : '') + '" data-mode="' + v + '"><span class="tm-ic">' + ic + '</span>' +
        '<span class="tm-txt"><span class="tm-t">' + t + (done ? '<span class="tm-check">✓</span>' : '') + '</span><span class="tm-s">' + s + '</span></span></button>';
    }
    function renderTestIntro() {
      testActive = false; exitFs();
      const n = stageCount(curUnit, curStage);
      T.innerHTML =
        '<div class="test-card"><div class="test-eyebrow">Unit ' + curUnit.n + ' · ' + esc(stageLabel(curStage)) + '</div>' +
        '<h2>Prove you know them</h2><p>Pick a module and test this section — all ' + n + ' words.</p>' +
        '<div class="test-modes" id="testModes">' +
          modeBtn('choose', 'A', 'Multiple choice', 'Read the word, pick the meaning') +
          modeBtn('type', 'T', 'Typing', 'See the meaning, spell the word') +
          modeBtn('listen', VW.speakerSvg(16), 'Listening', 'Hear it, then pick the meaning') +
        '</div>' +
        '<div class="test-modes-done">' + modesDoneCount() + ' / 3 modules complete · ' + esc(stageLabel(curStage)) + '</div>' +
        '<div class="test-warn">Note: opens in full screen. Leaving the page during the test = −5 points and a restart.</div>' +
        '<button class="btn btn-primary" id="startTest" style="margin-top:22px">Start the test →</button></div>';
      T.querySelectorAll('[data-mode]').forEach(b => b.addEventListener('click', () => {
        testMode = b.dataset.mode; T.querySelectorAll('[data-mode]').forEach(x => x.classList.toggle('on', x === b));
      }));
      const cur = T.querySelector('[data-mode="' + testMode + '"]'); if (cur) cur.classList.add('on');
      $('startTest').addEventListener('click', startTest);
      showView('viewTest');
    }
    function startTest() {
      stages = [buildStage()]; si = 0; qi = 0; correct = 0;
      testActive = true; pendingRestart = false; enterFs(); renderQ();
    }
    function renderQ() {
      const stage = stages[si], q = stage[qi], total = stage.length;
      if (testMode === 'type') { renderTypeQ(q, total); return; }
      const isListen = testMode === 'listen';
      const prompt = isListen
        ? '<div class="q-prompt audio"><button class="q-audio" id="qAudio" type="button">' + VW.speakerSvg(20) + ' Play word</button></div><div class="q-sub">Listen, then choose the meaning</div>'
        : '<div class="q-prompt">' + esc(q.w.term) + ' <span class="vc-pos">' + esc(q.w.pos) + '</span></div><div class="q-sub">Choose the correct meaning</div>';
      T.innerHTML =
        '<div class="test-card"><div class="q-stage">Question ' + (qi + 1) + ' / ' + total + ' · ' + esc(stageLabel(curStage)) + '</div>' +
        '<div class="q-bar"><i style="width:' + Math.round(qi / total * 100) + '%"></i></div>' + prompt +
        '<div class="q-opts" id="qOpts">' + q.opts.map(o => '<button class="q-opt def-opt" data-opt="' + esc(o) + '">' + esc(o) + '</button>').join('') + '</div>' +
        '<div class="q-foot"><span class="q-feedback" id="qFb"></span><button class="btn btn-ghost" id="qNext" style="display:none">Next →</button></div></div>';
      if (isListen) { const ab = $('qAudio'); const play = () => VW.pronounce && VW.pronounce(q.w.term, ab); ab.addEventListener('click', play); setTimeout(play, 320); }
      let answered = false;
      $('qOpts').querySelectorAll('.q-opt').forEach(b => b.addEventListener('click', () => {
        if (answered) return; answered = true;
        const chosen = b.dataset.opt, right = q.w.uz;
        $('qOpts').querySelectorAll('.q-opt').forEach(x => { if (x.dataset.opt === right) x.classList.add('correct'); else if (x.dataset.opt === chosen) x.classList.add('wrong'); else x.classList.add('dim'); });
        const fb = $('qFb');
        if (chosen === right) { correct++; markLearned(curUnit.id, curStage, q.w.term); renderSidebar(); VW.recordAnswer && VW.recordAnswer(true, testMode); VW.sfx && VW.sfx('correct'); fb.textContent = 'Correct'; fb.className = 'q-feedback ok'; }
        else { VW.recordAnswer && VW.recordAnswer(false, testMode); VW.sfx && VW.sfx('wrong'); fb.textContent = 'Answer: ' + q.w.uz; fb.className = 'q-feedback no'; }
        const nx = $('qNext'); nx.style.display = ''; nx.textContent = (qi + 1 >= total) ? 'See results' : 'Next'; nx.onclick = nextQ;
      }));
    }
    function renderTypeQ(q, total) {
      T.innerHTML =
        '<div class="test-card"><div class="q-stage">Question ' + (qi + 1) + ' / ' + total + ' · ' + esc(stageLabel(curStage)) + '</div>' +
        '<div class="q-bar"><i style="width:' + Math.round(qi / total * 100) + '%"></i></div>' +
        '<div class="q-prompt def">' + esc(q.w.uz) + '</div><div class="q-sub">Type the word' + (q.w.pos ? ' · ' + esc(q.w.pos) : '') + '</div>' +
        '<input class="q-type" id="qType" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="Type here…">' +
        '<div class="q-foot"><span class="q-feedback" id="qFb"></span><div style="display:flex;gap:8px"><button class="btn btn-ghost" id="qShow">Show</button><button class="btn btn-primary" id="qSubmit">Check</button></div></div></div>';
      const inp = $('qType'); setTimeout(() => inp.focus(), 60);
      let answered = false;
      function finish(reveal) {
        if (answered) return; answered = true; inp.disabled = true;
        const ok = !reveal && norm(inp.value) === norm(q.w.term);
        const fb = $('qFb');
        if (ok) { inp.classList.add('ok'); correct++; markLearned(curUnit.id, curStage, q.w.term); renderSidebar(); VW.recordAnswer && VW.recordAnswer(true, testMode); VW.sfx && VW.sfx('correct'); fb.textContent = 'Correct'; fb.className = 'q-feedback ok'; }
        else { inp.classList.add('no'); VW.recordAnswer && VW.recordAnswer(false, testMode); VW.sfx && VW.sfx('wrong'); fb.textContent = 'Answer: ' + q.w.term; fb.className = 'q-feedback no'; }
        $('qShow').style.display = 'none';
        const sb = $('qSubmit'); sb.textContent = (qi + 1 >= total) ? 'See results' : 'Next'; sb.onclick = nextQ;
      }
      $('qSubmit').addEventListener('click', () => { if (!norm(inp.value)) { inp.focus(); return; } finish(false); });
      $('qShow').addEventListener('click', () => finish(true));
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); if (answered) nextQ(); else if (norm(inp.value)) finish(false); } });
    }
    function nextQ() { qi++; if (qi >= stages[si].length) { results(); return; } renderQ(); }
    function results() {
      testActive = false; exitFs();
      const total = stages[0].length, pct = Math.round(correct / total * 100), pass = pct >= 60;
      const firstTime = !isModeDone(testMode);
      markModeDone(testMode);
      if (firstTime) { try { VW.state.xp = (VW.state.xp || 0) + Math.max(2, correct); VW.save && VW.save(); } catch (e) {} }
      VW.recordTestPass && VW.recordTestPass();
      VW.sfx && VW.sfx('complete'); if (pass && VW.confetti) VW.confetti();
      T.innerHTML =
        '<div class="test-card" style="text-align:center"><div class="test-eyebrow">' + (pass ? 'Well done' : 'Keep practising') + '</div>' +
        '<div class="res-grade">' + correct + '<span style="font-size:24px;color:var(--ink-muted)">/' + total + '</span></div>' +
        '<div class="res-sub">' + pct + '% · ' + esc(stageLabel(curStage)) + '</div>' +
        '<div class="res-sub" style="margin-top:10px">' + modesDoneCount() + ' / 3 modules complete</div>' +
        '<div style="margin-top:24px;display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
          '<button class="btn btn-primary" id="retake">Try another module</button>' +
          '<button class="btn btn-ghost" id="backSection">Back to sections</button></div></div>';
      $('retake').addEventListener('click', renderTestIntro);
      $('backSection').addEventListener('click', () => setMode('section'));
      renderTabs(); renderSidebar();
    }

    /* ---------------- dispatch (mode persists across section / unit changes) ---------------- */
    function renderCurrent() {
      if (mode === 'section') renderSection();
      else if (mode === 'flash') { buildDeck(); renderFlash(); }
      else if (mode === 'test') renderTestIntro();
      renderTabs(); renderSidebar();
    }
    function setMode(m) { if (testActive && m !== 'test') { testActive = false; exitFs(); } mode = m; renderCurrent(); }
    renderCurrent();

    /* ---------------- events ---------------- */
    document.querySelector('.sidebar nav').addEventListener('click', e => {
      const b = e.target.closest('[data-nav]'); if (!b) return;
      setMode(b.dataset.nav); closeMenu();
    });
    $('sbUnits').addEventListener('click', e => {
      const b = e.target.closest('[data-unit]'); if (!b) return;
      if (testActive) { testActive = false; exitFs(); }
      curUnit = D.unit(b.dataset.unit); deck = [];
      history.replaceState(null, '', '?unit=' + curUnit.id);
      renderCurrent(); closeMenu(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    $('dstabs').addEventListener('click', e => {
      const b = e.target.closest('[data-stage]'); if (!b) return;
      curStage = b.dataset.stage; deck = [];
      renderCurrent();
    });
    $('viewSection').addEventListener('click', e => {
      const s = e.target.closest('[data-say]'); if (s) VW.pronounce && VW.pronounce(s.dataset.say, s);
    });
    $('viewFlash').addEventListener('click', e => {
      const s = e.target.closest('[data-say]'); if (s) { e.stopPropagation(); VW.pronounce && VW.pronounce(s.dataset.say, s); return; }
      if (e.target.closest('#fPrev')) return fcGo(-1);
      if (e.target.closest('#fNext')) return fcGo(1);
      if (e.target.closest('#fFlip') || e.target.closest('#flash')) flip();
    });
    document.addEventListener('keydown', e => {
      if (mode !== 'flash') return;
      if (e.code === 'Space') { e.preventDefault(); flip(); }
      else if (e.code === 'ArrowLeft') fcGo(-1);
      else if (e.code === 'ArrowRight') fcGo(1);
      else if (e.key === 'r' || e.key === 'R') { buildDeck(); renderFlash(); }
    });

    /* ---------------- mobile menu ---------------- */
    function openMenu() { $('sidebar').classList.add('open'); $('sbScrim').classList.add('show'); }
    function closeMenu() { $('sidebar').classList.remove('open'); $('sbScrim').classList.remove('show'); }
    $('sbOpen').addEventListener('click', () => { document.body.classList.remove('nav-collapsed'); openMenu(); });
    $('sbClose').addEventListener('click', closeMenu);
    $('sbScrim').addEventListener('click', closeMenu);
    $('sbCollapse').addEventListener('click', () => document.body.classList.toggle('nav-collapsed'));
  });
})();
