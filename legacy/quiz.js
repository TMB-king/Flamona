/* Flamona — Quiz logic */
VW.boot(function () {
if (VW.requireAuth()) {
VW.initTheme();
VW.mountNav('Quiz');

const $ = id => document.getElementById(id);
const cfg = { unitId: VW.book().units[0].id, mode: 'mc-word', len: 10 };

/* ---------- setup ---------- */
$('unitSelect').innerHTML =
  `<div class="opt sel" data-unit="all">All units<small>200 words</small></div>` +
  VW.book().units.map(u =>
    `<div class="opt" data-unit="${u.id}">Unit ${String(u.n).padStart(2,'0')}<small>${VW.esc(u.subtitle)}</small></div>`).join('');
cfg.unitId = 'all';

function wireGroup(containerId, key, attr, cast) {
  $(containerId).addEventListener('click', e => {
    const o = e.target.closest('.opt'); if (!o) return;
    $(containerId).querySelectorAll('.opt').forEach(x => x.classList.remove('sel'));
    o.classList.add('sel');
    cfg[key] = cast ? cast(o.dataset[attr]) : o.dataset[attr];
  });
}
wireGroup('unitSelect', 'unitId', 'unit');
wireGroup('modeSelect', 'mode', 'mode');
wireGroup('lenSelect', 'len', 'len', Number);

/* ---------- quiz state ---------- */
let pool = [], questions = [], qi = 0, score = 0, wrongList = [];

function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function start() {
  pool = cfg.unitId === 'all' ? VW.ALL_WORDS.slice() : VW.unitById(cfg.unitId).words.slice();
  let qs = shuffle(pool);
  const len = cfg.len === 0 ? qs.length : Math.min(cfg.len, qs.length);
  questions = qs.slice(0, len);
  qi = 0; score = 0; wrongList = [];
  $('setup').classList.remove('show'); $('setup').style.display = 'none';
  $('result').classList.remove('show');
  $('stage').classList.add('show');
  VW.touchStreak();
  renderQuestion();
}

function distractors(correct, n) {
  const others = shuffle(pool.filter(w => w.id !== correct.id)).slice(0, n);
  return shuffle([correct, ...others]);
}

function renderQuestion() {
  const w = questions[qi];
  $('qBar').style.width = ((qi) / questions.length * 100) + '%';
  $('qCount').textContent = `Question ${qi + 1} / ${questions.length}`;
  $('qScore').textContent = `Score ${score}`;
  $('qFoot').innerHTML = '';
  const card = $('qCard');

  if (cfg.mode === 'type') {
    card.innerHTML = `
      <div class="q-prompt-label">Spell the word</div>
      <div class="q-prompt def">${VW.esc(w.en)}</div>
      ${w.uz ? `<div class="def-block" style="justify-content:center;gap:10px;margin-top:6px"><span class="lang-chip uz">UZ</span><span class="q-sub" style="font-style:normal">${VW.esc(w.uz)}</span></div>` : ''}
      <input class="type-input" id="typeIn" autocomplete="off" spellcheck="false" placeholder="type here…">`;
    const inp = $('typeIn'); inp.focus();
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') checkType(w, inp); });
    $('qFoot').innerHTML = `<button class="btn btn-primary" id="submitType">Check</button>`;
    $('submitType').addEventListener('click', () => checkType(w, inp));
    return;
  }

  if (cfg.mode === 'listen') {
    const opts = distractors(w, 3);
    card.innerHTML = `
      <div class="q-prompt-label">Listen, then choose</div>
      <div class="q-audio"><button class="speak speaking" id="qPlay" title="Play">${VW.speakerSvg(22)}</button></div>
      <div class="q-sub">tap to replay</div>
      <div class="answers" id="answers">${opts.map(o => `<button class="ans" data-id="${o.id}">${VW.esc(o.word)}</button>`).join('')}</div>`;
    setTimeout(() => VW.pronounce(w.word, $('qPlay')), 250);
    $('qPlay').addEventListener('click', () => VW.pronounce(w.word, $('qPlay')));
    wireAnswers(w);
    return;
  }

  // mc-word: definition -> word ; mc-def: word -> definition
  const opts = distractors(w, 3);
  if (cfg.mode === 'mc-word') {
    card.innerHTML = `
      <div class="q-prompt-label">Which word means…</div>
      <div class="q-prompt def">${VW.esc(w.en)}</div>
      ${w.uz ? `<div class="def-block" style="justify-content:center;gap:10px;margin-top:4px"><span class="lang-chip uz">UZ</span><span class="q-sub" style="font-style:normal">${VW.esc(w.uz)}</span></div>` : ''}
      <div class="answers" id="answers">${opts.map(o => `<button class="ans" data-id="${o.id}">${VW.esc(o.word)}</button>`).join('')}</div>`;
  } else {
    card.innerHTML = `
      <div class="q-prompt-label">What does this word mean?</div>
      <div class="q-prompt word">${VW.esc(w.word)}</div>
      <div class="q-sub">${VW.esc(w.pos)}</div>
      <div class="answers" id="answers">${opts.map(o => `<button class="ans" data-id="${o.id}" style="font-size:14px;font-family:var(--sans);font-weight:400;line-height:1.5">${VW.esc(o.en)}</button>`).join('')}</div>`;
  }
  wireAnswers(w);
}

function wireAnswers(w) {
  $('answers').querySelectorAll('.ans').forEach(btn => {
    btn.addEventListener('click', () => {
      if ($('answers').dataset.done) return;
      $('answers').dataset.done = '1';
      const correct = btn.dataset.id === w.id;
      $('answers').querySelectorAll('.ans').forEach(b => {
        if (b.dataset.id === w.id) b.classList.add('correct');
        else if (b === btn) b.classList.add('wrong');
        else b.classList.add('dim');
      });
      grade(w, correct);
    });
  });
}

function checkType(w, inp) {
  if (inp.dataset.done) return;
  inp.dataset.done = '1'; inp.disabled = true;
  const correct = inp.value.trim().toLowerCase() === w.word.toLowerCase();
  inp.classList.add(correct ? 'correct' : 'wrong');
  if (!correct) inp.value = inp.value + '  →  ' + w.word;
  grade(w, correct);
}

function grade(w, correct) {
  if (correct) { score++; try { VW.markKnown && VW.markKnown(w.id); VW.addXp && VW.addXp(1); } catch (e) {} }   // a right answer counts as learned AND earns +1 XP
  else wrongList.push(w);
  $('qScore').textContent = `Score ${score}`;
  $('qFoot').innerHTML = `
    <div style="display:flex;align-items:center;gap:18px">
      <span class="feedback ${correct ? 'ok' : 'no'}">${correct ? '✓ Correct' : '✕ ' + VW.esc(w.word)}</span>
      <button class="btn btn-primary" id="nextBtn">${qi + 1 < questions.length ? 'Next →' : 'See results'}</button>
    </div>`;
  $('nextBtn').addEventListener('click', next);
  syncNav();
}

function next() { qi++; if (qi >= questions.length) finish(); else renderQuestion(); }

function finish() {
  $('stage').classList.remove('show');
  const pct = Math.round((score / questions.length) * 100);
  VW.state.quizzesTaken = (VW.state.quizzesTaken || 0) + 1;
  if (pct > (VW.state.bestQuiz || 0)) VW.state.bestQuiz = pct;
  // XP only for IMPROVING this unit's best score — no points for repeating a mastered unit
  VW.state.stats = VW.state.stats || {};
  const qbest = VW.state.stats.qbest = VW.state.stats.qbest || {};
  const prev = qbest[cfg.unitId] || 0;
  let xpGain = 0;
  if (pct > prev) { xpGain = Math.round((pct - prev) / 2); qbest[cfg.unitId] = pct; }
  if (xpGain > 0) VW.addXp(xpGain);
  VW.save();
  $('rScore').textContent = pct + '%';
  $('rGrade').textContent = pct >= 90 ? 'Masterful' : pct >= 75 ? 'Strong' : pct >= 50 ? 'Getting there' : 'Keep going';
  $('rMeta').textContent = xpGain > 0
    ? `${score} of ${questions.length} correct · +${xpGain} XP`
    : (prev >= 100 ? `${score} of ${questions.length} correct · unit already mastered — no new XP`
                   : `${score} of ${questions.length} correct · no new XP (your best here is ${prev}%)`);
  $('review').innerHTML = wrongList.length ? `
    <h3>Words to revisit</h3>
    ${wrongList.map(w => `<div class="rev-item"><span class="rev-x">✕</span><span class="rw">${VW.esc(w.word)}</span><span class="rd">${VW.esc(w.en)}</span><button class="speak" data-speak="${VW.esc(w.word)}">${VW.speakerSvg(11)}</button></div>`).join('')}
    <p style="font-family:var(--mono);font-size:11px;color:var(--ink-muted);margin-top:12px">Tip · save these in Study, then review them in Saved.</p>` : `<h3>Perfect — nothing to revisit. ✦</h3>`;
  $('review').querySelectorAll('[data-speak]').forEach(b => b.addEventListener('click', () => VW.pronounce(b.dataset.speak, b)));
  $('result').classList.add('show');
  syncNav();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function syncNav() { const s = document.getElementById('navStreak'); if (s) s.textContent = VW.state.streak; }

$('startBtn').addEventListener('click', start);
$('rRetry').addEventListener('click', () => {
  $('result').classList.remove('show');
  $('setup').style.display = 'block';
  window.scrollTo({ top: 0, behavior: 'smooth' });
});
}
}); /* end requireAuth guard */
