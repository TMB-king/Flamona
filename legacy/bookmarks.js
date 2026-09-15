/* Flamona — Saved words + spaced repetition */
VW.boot(function () {
if (VW.requireAuth()) {
VW.initTheme();
VW.mountNav('Saved');

const $ = id => document.getElementById(id);
const today = () => new Date().toISOString().slice(0, 10);

function savedWords() {
  return Object.keys(VW.state.bookmarks).map(id => VW.wordById(id)).filter(Boolean);
}
function boxOf(id) { return (VW.state.srs[id] && VW.state.srs[id].box) || 1; }
function dueOf(id) { return (VW.state.srs[id] && VW.state.srs[id].due) || today(); }
function isDue(id) { return dueOf(id) <= today(); }

function render() {
  const words = savedWords();
  const due = words.filter(w => isDue(w.id));
  const mastered = words.filter(w => boxOf(w.id) >= 5).length;

  $('msTotal').textContent = words.length;
  $('msDue').textContent = due.length;
  $('msMastered').textContent = mastered;

  // banner
  $('banner').innerHTML = due.length
    ? `<div class="review-banner fade-up"><div><h3>${due.length} word${due.length > 1 ? 's' : ''} ready for review</h3><p>Spaced repetition · keep them in long-term memory</p></div><button class="btn btn-primary" id="startReview">Start review →</button></div>`
    : (words.length ? `<div class="review-banner fade-up" style="background:var(--bg2);color:var(--ink);border:1px solid var(--border)"><div><h3>All caught up ✦</h3><p style="opacity:.6;color:var(--ink-muted)">Nothing due right now — come back tomorrow</p></div></div>` : '');
  if (due.length) $('startReview').addEventListener('click', () => startReview(due));

  // body
  if (!words.length) {
    $('body').innerHTML = `
      <div class="empty-state fade-up">
        <div class="ei">☆</div>
        <h3>No saved words yet</h3>
        <p>Tap the star on any word while studying to bank it here for spaced review.</p>
        <a class="btn btn-primary" href="study.html">Go to study →</a>
      </div>`;
    VW.reveal();
    return;
  }

  // sort: due first, then by box ascending
  words.sort((a, b) => (isDue(b.id) - isDue(a.id)) || (boxOf(a.id) - boxOf(b.id)));
  $('body').innerHTML = `
    <div class="row-head"><h2>Saved words</h2><span class="label">${words.length} total · ${mastered} mastered</span></div>
    <div class="saved-list">${words.map(w => {
      const box = boxOf(w.id), due = isDue(w.id);
      const dots = [1,2,3,4,5].map(n => `<i class="${n <= box ? 'on' : ''}"></i>`).join('');
      const dueLabel = due ? 'Due now' : 'Due ' + dueOf(w.id).slice(5);
      return `<div class="sv" data-id="${w.id}">
        <span class="cefr ${w.cefr}">${w.cefr}</span>
        <span class="sw">${VW.esc(w.word)}</span>
        <span class="sp">${VW.esc(w.pos)}</span>
        <span class="sd">${VW.esc(w.en)}</span>
        <span class="box-dots" title="Leitner box ${box}/5">${dots}</span>
        <span class="due ${due ? 'now' : ''}">${dueLabel}</span>
        <button class="speak" data-speak="${VW.esc(w.word)}">${VW.speakerSvg(11)}</button>
        <button class="rm" data-rm title="Remove">✕</button>
      </div>`;
    }).join('')}</div>`;

  $('body').querySelectorAll('[data-speak]').forEach(b => b.addEventListener('click', () => VW.pronounce(b.dataset.speak, b)));
  $('body').querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', e => {
    const id = e.target.closest('.sv').dataset.id;
    VW.toggleBookmark(id); render();
  }));
  VW.reveal();
}

/* ---------- review session ---------- */
let queue = [], ri = 0;
function startReview(due) {
  queue = due.slice(); ri = 0;
  $('revOverlay').classList.add('open');
  VW.touchStreak();
  renderCard();
}
function renderCard() {
  if (ri >= queue.length) { renderDone(); return; }
  const w = queue[ri];
  $('revCounter').textContent = (ri + 1) + ' / ' + queue.length;
  $('revContent').innerHTML = `
    <div class="rev-flash"><div class="rev-inner" id="revInner">
      <div class="rev-face rev-front">
        <div class="rfw">${VW.esc(w.word)}</div>
        <div class="rfp">${VW.esc(w.pos)}</div>
        <button class="speak" id="revSpeak" style="width:38px;height:38px">${VW.speakerSvg(13)}</button>
        <div class="rev-hint">tap to reveal meaning</div>
      </div>
      <div class="rev-face rev-back">
        <div class="rbw">${VW.esc(w.word)}</div>
        <div class="def-block"><span class="lang-chip en">EN</span><span class="def-text">${VW.esc(w.en)}</span></div>
        <div class="def-block"><span class="lang-chip uz">UZ</span><span class="def-text">${VW.esc(w.uz)}</span></div>
      </div>
    </div></div>
    <div class="rev-grade">
      <button class="btn btn-forgot" id="bForgot">Forgot</button>
      <button class="btn btn-got" id="bGot">Remembered</button>
    </div>`;
  const inner = $('revInner');
  inner.addEventListener('click', e => { if (e.target.closest('button')) return; inner.classList.toggle('flipped'); });
  $('revSpeak').addEventListener('click', e => { e.stopPropagation(); VW.pronounce(w.word, e.currentTarget); });
  $('bForgot').addEventListener('click', () => { VW.reviewSrs(w.id, false); ri++; renderCard(); syncNav(); });
  $('bGot').addEventListener('click', () => { VW.reviewSrs(w.id, true); ri++; renderCard(); syncNav(); });
}
function renderDone() {
  $('revContent').innerHTML = `
    <div class="rev-face rev-done" style="min-height:280px">
      <div style="font-family:var(--serif);font-style:italic;font-size:30px;color:var(--gold)">✦</div>
      <h2>Review complete</h2>
      <p style="font-family:var(--mono);font-size:12px;color:var(--ink-muted);margin-top:8px">${queue.length} words reviewed · +XP earned</p>
      <button class="btn btn-primary" id="revFinish" style="margin-top:22px">Done</button>
    </div>`;
  $('revFinish').addEventListener('click', closeReview);
}
function closeReview() { $('revOverlay').classList.remove('open'); render(); }
$('revClose').addEventListener('click', closeReview);
$('revOverlay').addEventListener('click', e => { if (e.target === $('revOverlay')) closeReview(); });
function syncNav() { const s = document.getElementById('navStreak'); if (s) s.textContent = VW.state.streak; }

render();
// The page boots before the user's saved words arrive from the DB, and books now
// load one at a time — redraw when either lands, or the list stays empty.
document.addEventListener('vw:hydrated', render);
document.addEventListener('vw:content', render);
VW.mountFooter();
}
}); /* end requireAuth guard */
