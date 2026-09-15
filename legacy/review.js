/* Flamona — Review: drill weak words (test mistakes) + due SRS reviews.
   A flashcard session; "Got it" clears the word, "Still learning" keeps it. */
VW.boot(function () {
  VW.initTheme();
  if (!VW.requireAuth()) return;
  VW.mountNav('Review');
  VW.mountFooter();
  const $ = id => document.getElementById(id);
  const esc = VW.esc;
  let clearedToday = 0;

  function buildQueue() {
    const ids = {};
    VW.mistakeIds().forEach(id => { ids[id] = 1; });
    (VW.dueReviews ? VW.dueReviews() : []).forEach(id => { ids[id] = 1; });
    return Object.keys(ids).map(id => VW.wordById(id)).filter(Boolean);
  }
  function refreshStats() {
    $('rvWeak').textContent = VW.mistakeCount();
    $('rvDue').textContent = VW.dueReviews ? VW.dueReviews().length : 0;
    $('rvMastered').textContent = clearedToday;
  }

  let queue = buildQueue(), idx = 0, flipped = false;
  refreshStats();

  function emptyHTML() {
    return '<div class="empty-state fade-up in">' +
      '<div class="ei">✦</div><h3>Nothing to review.</h3>' +
      '<p>You have no weak words right now. Take a unit test or save words you want to revisit, and anything you miss will appear here.</p>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
      '<a class="btn btn-primary" href="study.html">Go study</a>' +
      '<a class="btn btn-ghost" href="library.html">Browse library</a></div></div>';
  }
  function doneHTML() {
    return '<div class="empty-state fade-up in"><div class="ei">★</div>' +
      '<h3>Session complete.</h3><p>You cleared ' + clearedToday + ' word' + (clearedToday === 1 ? '' : 's') + ' this session. Come back tomorrow to keep them fresh.</p>' +
      '<div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">' +
      '<button class="btn btn-primary" id="rvAgain">Review again</button>' +
      '<a class="btn btn-ghost" href="dashboard.html">See progress</a></div></div>';
  }

  function cardHTML(w) {
    const pct = Math.round(idx / queue.length * 100);
    return '<div class="rv-card fade-up in">' +
      '<div class="rv-bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="rv-flash" id="rvFlash"><div class="rv-inner" id="rvInner">' +
        '<div class="rv-face rv-front">' +
          '<div class="rfw">' + esc(w.word) + '</div>' +
          '<div class="rfp">' + esc(w.pos || '') + '</div>' +
          '<button class="rv-speak" id="rvSpeak">' + VW.speakerSvg(12) + ' Pronounce</button>' +
          '<div class="rv-hint">Tap or press Space to reveal</div>' +
        '</div>' +
        '<div class="rv-face rv-back">' +
          '<div class="rfen">' + esc(w.en) + '</div>' +
          (w.uz ? '<div class="rfuz">' + esc(w.uz) + '</div>' : '') +
          (w.exEn ? '<div class="rfex">' + VW.exBold(w.exEn, w.word) + '</div>' : '') +
          '<div class="rv-hint">How did you do?</div>' +
        '</div>' +
      '</div></div>' +
      '<div class="rv-grade" id="rvGrade" style="display:none">' +
        '<button class="btn btn-forgot" id="rvForgot">Still learning</button>' +
        '<button class="btn btn-got" id="rvGot">Got it ✓</button>' +
      '</div>' +
      '<button class="btn btn-primary rv-flipbtn" id="rvReveal">Reveal answer</button>' +
    '</div>';
  }

  function render() {
    if (!queue.length) { $('area').innerHTML = emptyHTML(); return; }
    if (idx >= queue.length) { $('area').innerHTML = doneHTML(); const a = $('rvAgain'); if (a) a.addEventListener('click', restart); return; }
    flipped = false;
    const w = queue[idx];
    $('area').innerHTML = cardHTML(w);
    $('rvSpeak').addEventListener('click', e => { e.stopPropagation(); VW.pronounce(w.word, e.currentTarget); });
    $('rvFlash').addEventListener('click', e => { if (e.target.closest('#rvSpeak')) return; flip(); });
    $('rvReveal').addEventListener('click', flip);
    $('rvForgot').addEventListener('click', () => grade(false, w));
    $('rvGot').addEventListener('click', () => grade(true, w));
  }
  function flip() {
    if (flipped) return; flipped = true;
    $('rvInner').classList.add('flipped');
    $('rvReveal').style.display = 'none';
    $('rvGrade').style.display = 'flex';
  }
  function grade(ok, w) {
    if (VW.reviewSrs) VW.reviewSrs(w.id, ok);
    if (ok) { VW.clearMistake(w.id); clearedToday++; VW.sfx('correct'); }
    else { VW.recordMistake(w.id); VW.sfx('wrong'); }
    idx++;
    refreshStats();
    if (idx >= queue.length) { VW.sfx('complete'); VW.confetti(); }
    render();
  }
  function restart() { queue = buildQueue(); idx = 0; clearedToday = 0; refreshStats(); render(); }

  document.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { if (!flipped && $('rvReveal')) { e.preventDefault(); flip(); } }
    else if (flipped && (e.key === '1' || e.key.toLowerCase() === 'f')) { const b = $('rvForgot'); if (b) b.click(); }
    else if (flipped && (e.key === '2' || e.key.toLowerCase() === 'g')) { const b = $('rvGot'); if (b) b.click(); }
  });

  render();
  // Progress and vocabulary both arrive after boot. Rebuild only while the queue is
  // still empty, so a session already under way is never reset.
  function refillIfEmpty() { if (!queue.length) restart(); }
  document.addEventListener('vw:hydrated', refillIfEmpty);
  document.addEventListener('vw:content', refillIfEmpty);
});
