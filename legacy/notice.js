/* ============================================================
   Flamona — the maintenance ribbon.

   A thin strip along the bottom of the page saying that work is
   going on, so a hesitation or a moved button reads as expected
   rather than broken. It is meant to be temporary: set ON to false
   below (or drop the <script> tag) the day the work is finished.

   It sits at the bottom on purpose — the top belongs to the nav on
   some pages and to the rail on others, and a ribbon up there would
   have to fight both.
   ============================================================ */
(function () {
  var ON = true;
  var TEXT = 'Tizimda ta’mirlash ishlari olib borilmoqda — shu sababdan qotishlar va ' +
             'o‘zgarishlar bo‘lishi mumkin. Noqulaylik uchun uzr, tez orada hammasi joyida bo‘ladi.';
  if (!ON) return;

  function mount() {
    if (document.getElementById('mntBar')) return;
    if (!document.body) return;

    var css = document.createElement('style');
    css.textContent = [
      '.mnt-bar{position:fixed;left:0;right:0;bottom:0;z-index:190;display:flex;align-items:center;',
      'gap:10px;height:34px;overflow:hidden;background:var(--ink,#111113);color:var(--accent-inv,#fff);',
      'font-family:var(--sans,system-ui),sans-serif;font-size:12.5px;box-shadow:0 -6px 24px rgba(0,0,0,.18)}',
      '.mnt-bar .mnt-tag{flex:none;display:flex;align-items:center;gap:7px;padding:0 12px;height:100%;',
      'font-size:10px;letter-spacing:.1em;text-transform:uppercase;font-weight:600;opacity:.72}',
      '.mnt-bar .mnt-dot{width:7px;height:7px;border-radius:50%;background:currentColor;',
      'animation:mntPulse 1.6s ease-in-out infinite}',
      '@keyframes mntPulse{0%,100%{opacity:.35}50%{opacity:1}}',
      '.mnt-track{flex:1;min-width:0;overflow:hidden;position:relative;height:100%}',
      '.mnt-run{position:absolute;top:0;left:0;height:100%;display:flex;align-items:center;',
      'white-space:nowrap;will-change:transform;animation:mntRun 34s linear infinite}',
      '.mnt-run span{padding-right:60px}',
      '@keyframes mntRun{from{transform:translateX(0)}to{transform:translateX(-50%)}}',
      '.mnt-bar .mnt-x{flex:none;width:34px;height:34px;border:none;background:none;color:inherit;',
      'opacity:.6;cursor:pointer;font-size:15px;line-height:1}',
      '.mnt-bar .mnt-x:hover{opacity:1}',
      '@media (prefers-reduced-motion: reduce){.mnt-run{animation:none}.mnt-dot{animation:none}}',
      'body.mnt-on .vw-upbar{bottom:42px}',
      /* the ribbon must not sit on top of anything anchored to the bottom */
      'body.mnt-on .dash-rail{bottom:34px}',
      'body.mnt-on .dash-body{padding-bottom:120px}',
      'body.mnt-on .foot{padding-bottom:44px}',
      '@media (max-width:640px){.mnt-bar .mnt-tag{display:none}.mnt-bar{font-size:12px}}'
    ].join('');
    document.head.appendChild(css);

    var bar = document.createElement('div');
    bar.className = 'mnt-bar';
    bar.id = 'mntBar';
    bar.setAttribute('role', 'status');
    // the text twice, so the loop meets itself with no gap
    bar.innerHTML =
      '<span class="mnt-tag"><i class="mnt-dot"></i>Ta’mirlash</span>' +
      '<span class="mnt-track"><span class="mnt-run"><span></span><span></span></span></span>' +
      '<button class="mnt-x" type="button" aria-label="Yopish">✕</button>';
    bar.querySelectorAll('.mnt-run span').forEach(function (s) { s.textContent = TEXT; });
    document.body.appendChild(bar);
    document.body.classList.add('mnt-on');

    bar.querySelector('.mnt-x').addEventListener('click', function () {
      bar.remove();
      document.body.classList.remove('mnt-on');
      try { sessionStorage.setItem('vw_mnt_off', '1'); } catch (e) {}
    });
  }

  try { if (sessionStorage.getItem('vw_mnt_off')) return; } catch (e) {}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
