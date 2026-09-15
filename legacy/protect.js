/* ============================================================
   Flamona — protection for material a teacher kept private.

   What this honestly is: a set of locked doors on a building with
   windows. Selection, copying, cutting, dragging, the right-click
   menu, printing and saving are all genuinely blocked; a screenshot
   key or a window losing focus drops a curtain over the text; every
   attempt is reported to the teacher who owns the material; and the
   reader's own name is written across the page, so anything that does
   escape carries the name of whoever let it out.

   What it is not: a way to stop a camera pointed at a screen. Nothing
   in a browser can be. The watermark is the part that still works when
   the rest does not, which is why it is not optional.
   ============================================================ */
(function (w) {
  const P = {};
  let box = null, opts = {}, wired = false, curtain = null, watermark = null;

  function flag(kind) {
    try { if (opts.onFlag) opts.onFlag(kind); } catch (e) {}
    try { if (opts.id && w.VW && VW.material) VW.material.flag(opts.id, kind); } catch (e) {}
  }

  /* ---------- the reader's name, across everything ---------- */
  function paintWatermark() {
    if (!watermark) return;
    const line = (opts.name || 'Flamona') + '  ·  ' + (opts.stamp || '');
    const cell = 300, rows = Math.ceil(window.innerHeight / 160) + 2, cols = Math.ceil(window.innerWidth / cell) + 2;
    let out = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out += '<span style="position:absolute;left:' + (c * cell - 120) + 'px;top:' + (r * 160) + 'px;' +
          'transform:rotate(-28deg);transform-origin:left top;white-space:nowrap;' +
          'font-family:var(--mono),monospace;font-size:12px;letter-spacing:.06em">' +
          esc(line) + '</span>';
      }
    }
    watermark.innerHTML = out;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[<>&"]/g, function (c) {
      return ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c];
    });
  }

  /* ---------- the curtain ---------- */
  function drop(reason) {
    if (!curtain) return;
    curtain.querySelector('[data-why]').textContent = reason || 'Hidden while Flamona is not the window in front.';
    curtain.classList.add('on');
    document.documentElement.classList.add('pr-blind');
  }
  function lift() {
    if (!curtain) return;
    curtain.classList.remove('on');
    document.documentElement.classList.remove('pr-blind');
  }

  /* ---------- keys ---------- */
  function onKey(e) {
    const k = (e.key || '').toLowerCase();
    const meta = e.ctrlKey || e.metaKey;

    // the print-screen key: no browser can stop the capture, but it can make
    // sure there is nothing on the screen worth capturing a moment later
    if (k === 'printscreen' || e.keyCode === 44) {
      drop('A screenshot key was pressed. This material is not for sharing — your teacher has been told.');
      flag('screenshot');
      setTimeout(lift, 2600);
      try { navigator.clipboard.writeText(''); } catch (x) {}
      e.preventDefault();
      return;
    }
    // macOS screenshot shortcuts
    if (e.metaKey && e.shiftKey && ['3', '4', '5'].indexOf(k) >= 0) {
      drop('A screenshot shortcut was pressed. Your teacher has been told.');
      flag('screenshot');
      setTimeout(lift, 2600);
      e.preventDefault();
      return;
    }
    if (meta && k === 'p') { e.preventDefault(); flag('print'); notify('This cannot be printed.'); return; }
    if (meta && k === 's') { e.preventDefault(); flag('download'); notify('There is no file to save — this only exists inside Flamona.'); return; }
    if (meta && (k === 'c' || k === 'x')) { e.preventDefault(); flag(k === 'c' ? 'copy' : 'cut'); notify('This text cannot be copied.'); return; }
    if (meta && e.shiftKey && ['i', 'j', 'c'].indexOf(k) >= 0) { e.preventDefault(); flag('devtools'); return; }
    if (k === 'f12') { e.preventDefault(); flag('devtools'); return; }
  }

  let noteEl = null, noteT = null;
  function notify(text) {
    if (w.T && T.toast) { T.toast(text); return; }
    if (!noteEl) {
      noteEl = document.createElement('div');
      noteEl.className = 'pr-note';
      document.body.appendChild(noteEl);
    }
    noteEl.textContent = text;
    noteEl.classList.add('on');
    clearTimeout(noteT);
    noteT = setTimeout(function () { noteEl.classList.remove('on'); }, 2400);
  }

  /* Built once, so removeEventListener can actually find them again. */
  function stopper(kind, words) {
    return function (e) { e.preventDefault(); flag(kind); notify(words); return false; };
  }
  const onCopy = stopper('copy', 'This text cannot be copied.');
  const onCut = stopper('cut', 'This text cannot be taken.');
  function noMenu(e) { e.preventDefault(); return false; }
  function noDrag(e) { e.preventDefault(); return false; }
  function onVis() { if (document.visibilityState === 'hidden') { drop(); flag('hidden'); } else lift(); }
  function onBlur() { drop(); }
  function onFocus() { lift(); }
  function onResize() { paintWatermark(); }

  /* Printing is blocked by CSS, but the event is worth knowing about. */
  function onBeforePrint() { flag('print'); }

  P.on = function (el, options) {
    if (wired) P.off();
    box = el; opts = options || {};
    opts.stamp = opts.stamp || new Date().toLocaleString();
    document.documentElement.classList.add('pr-locked');

    watermark = document.createElement('div');
    watermark.className = 'pr-mark';
    watermark.setAttribute('aria-hidden', 'true');
    document.body.appendChild(watermark);
    paintWatermark();

    curtain = document.createElement('div');
    curtain.className = 'pr-curtain';
    curtain.innerHTML = '<div class="pr-curtain-in"><b>Hidden</b><p data-why></p></div>';
    document.body.appendChild(curtain);

    document.addEventListener('keydown', onKey, true);
    document.addEventListener('contextmenu', noMenu, true);
    document.addEventListener('copy', onCopy, true);
    document.addEventListener('cut', onCut, true);
    document.addEventListener('dragstart', noDrag, true);
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('blur', onBlur);
    window.addEventListener('focus', onFocus);
    window.addEventListener('resize', onResize);
    window.addEventListener('beforeprint', onBeforePrint);
    wired = true;
  };

  P.off = function () {
    if (!wired) return;
    document.documentElement.classList.remove('pr-locked', 'pr-blind');
    document.removeEventListener('keydown', onKey, true);
    document.removeEventListener('contextmenu', noMenu, true);
    document.removeEventListener('copy', onCopy, true);
    document.removeEventListener('cut', onCut, true);
    document.removeEventListener('dragstart', noDrag, true);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('focus', onFocus);
    window.removeEventListener('resize', onResize);
    window.removeEventListener('beforeprint', onBeforePrint);
    if (watermark) { watermark.remove(); watermark = null; }
    if (curtain) { curtain.remove(); curtain = null; }
    wired = false;
  };

  w.Protect = P;
})(window);
