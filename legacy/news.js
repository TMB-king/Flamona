/* ============================================================================
   news.js — the one-time "here is what changed" card.

   Anyone who already had an account when the library opened up never saw any of
   it announced, and never got asked the questions the sign-up wizard now asks.
   This tells them once, offers to collect the answers, and then never appears
   again — the acknowledgement lives in the database, so it is once per ACCOUNT,
   not once per browser.

   Sign-up acknowledges the key itself, so a brand-new account, which just went
   through the wizard, never sees this at all.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'news_2026_08';
  var LOCAL = 'vw_news_' + KEY;      // stops a second card while the RPC is in flight

  var ITEMS = [
    { i: '📚', t: 'The whole library is free',
      b: 'Every book, every unit, A1 to C1. No trial, no locked chapters — it was never meant to be the part you pay for.' },
    { i: '📰', t: 'Articles and listening are open',
      b: 'Read them, play the audio, take the quizzes, tap any word for its meaning. All of it, free.' },
    { i: '✍️', t: 'Writing practice',
      b: 'Type a word as many times as you set — and anything you spell wrong comes back at the end until it is right.' },
    { i: '🔥', t: 'Your streak is safe now',
      b: 'Days are counted on the server instead of in this browser, so clearing your cache no longer costs you the run.' },
    { i: '🧭', t: 'Tell Flamona who you are',
      b: 'Your role, what you are chasing, the level you started at, minutes a day. Flamona reads them to decide what to put in front of you.' }
  ];

  window.VW = window.VW || {};
  window.VW.showWhatsNew = function () { render(false); };   // for testing / a menu entry

  function boot() {
    if (!window.VW || !VW.sb || !VW.boot) return;
    VW.boot(function () {
      try {
        if (!VW.auth || !VW.auth.current()) return;
        if (localStorage.getItem(LOCAL) === '1') return;
      } catch (e) {}
      VW.sb.rpc('notice_state', { p_key: KEY }).then(function (r) {
        var d = r && r.data;
        if (!d || !d.ok || d.ack) {
          // already told: remember it locally so later visits skip the round trip
          if (d && d.ack) { try { localStorage.setItem(LOCAL, '1'); } catch (e) {} }
          return;
        }
        setTimeout(function () { render(!d.has_answers); }, 900);   // let the page settle first
      }).catch(function () {});
    });
  }

  function ack() {
    try { localStorage.setItem(LOCAL, '1'); } catch (e) {}
    try { if (VW.sb) VW.sb.rpc('notice_ack', { p_key: KEY }).catch(function () {}); } catch (e) {}
  }

  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function render(askProfile) {
    if (document.getElementById('vwNews')) return;

    var style = document.createElement('style');
    style.id = 'vwNewsCss';
    style.textContent = CSS;
    document.head.appendChild(style);

    var wrap = document.createElement('div');
    wrap.id = 'vwNews';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-labelledby', 'vwNewsTitle');
    wrap.innerHTML =
      '<div class="vwn-card" role="document">' +
        '<button class="vwn-x" id="vwNewsX" type="button" aria-label="Close">&times;</button>' +
        '<div class="vwn-eyebrow">While you were away</div>' +
        '<h2 id="vwNewsTitle">Flamona changed under you.</h2>' +
        '<p class="vwn-lead">You had an account before any of this landed, so nobody ever told you. Here it is, once.</p>' +
        '<ul class="vwn-list">' +
          ITEMS.map(function (it, n) {
            return '<li style="animation-delay:' + (0.08 + n * 0.06) + 's">' +
              '<span class="vwn-i" aria-hidden="true">' + it.i + '</span>' +
              '<span><b>' + esc(it.t) + '</b><em>' + esc(it.b) + '</em></span></li>';
          }).join('') +
        '</ul>' +
        (askProfile
          ? '<div class="vwn-ask">Those last questions are still empty for you. They take about a minute, every one of them is optional, and you can change any answer later.</div>'
          : '') +
        '<div class="vwn-actions">' +
          (askProfile
            ? '<a class="vwn-go" id="vwNewsGo" href="profile.html">Fill them in <span aria-hidden="true">&rarr;</span></a>' +
              '<button class="vwn-later" id="vwNewsLater" type="button">Not now</button>'
            : '<button class="vwn-go" id="vwNewsLater" type="button">Got it</button>') +
        '</div>' +
      '</div>';

    document.body.appendChild(wrap);
    var prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    function close() {
      ack();
      wrap.classList.add('out');
      document.removeEventListener('keydown', onKey);
      setTimeout(function () {
        wrap.remove(); style.remove();
        document.documentElement.style.overflow = prevOverflow;
      }, 260);
    }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); close(); } }

    document.getElementById('vwNewsX').addEventListener('click', close);
    document.getElementById('vwNewsLater').addEventListener('click', close);
    // going to the profile counts as having been told, so it must not come back
    var go = document.getElementById('vwNewsGo');
    if (go) go.addEventListener('click', function () { ack(); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.addEventListener('keydown', onKey);

    var first = go || document.getElementById('vwNewsLater');
    if (first) setTimeout(function () { try { first.focus(); } catch (e) {} }, 240);
  }

  var CSS = [
    '#vwNews{position:fixed;inset:0;z-index:9998;display:grid;place-items:center;padding:22px;',
      'background:rgba(8,8,10,.55);backdrop-filter:blur(4px);animation:vwnFade .26s ease both;}',
    '#vwNews.out{animation:vwnFade .26s ease reverse both;}',
    '@keyframes vwnFade{from{opacity:0}to{opacity:1}}',
    '.vwn-card{position:relative;width:min(540px,100%);max-height:calc(100vh - 44px);overflow:auto;',
      'background:var(--surface,#fff);color:var(--ink,#0a0a0a);border:1px solid var(--border,rgba(0,0,0,.12));',
      'border-radius:20px;padding:30px 28px 24px;box-shadow:0 40px 90px -40px rgba(0,0,0,.55);',
      'animation:vwnRise .34s cubic-bezier(.22,.61,.36,1) both;}',
    '@keyframes vwnRise{from{opacity:0;transform:translateY(16px) scale(.985)}to{opacity:1;transform:none}}',
    '.vwn-x{position:absolute;top:12px;right:14px;border:none;background:none;font-size:24px;line-height:1;',
      'color:var(--ink-faint,#9a9a9f);cursor:pointer;padding:6px 9px;border-radius:9px;}',
    '.vwn-x:hover{color:var(--ink,#0a0a0a);}',
    '.vwn-eyebrow{font-family:var(--mono,inherit);font-size:10.5px;letter-spacing:.12em;text-transform:uppercase;',
      'color:#2f6fd0;margin-bottom:9px;}',
    '.vwn-card h2{font-family:var(--serif,inherit);font-size:clamp(21px,4.4vw,26px);font-weight:700;',
      'letter-spacing:-.02em;line-height:1.18;margin:0 0 8px;}',
    '.vwn-lead{font-size:14px;line-height:1.6;color:var(--ink-mid,#5f5f63);margin:0 0 20px;}',
    '.vwn-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:13px;}',
    '.vwn-list li{display:flex;gap:12px;opacity:0;animation:vwnUp .42s cubic-bezier(.22,.61,.36,1) both;}',
    '@keyframes vwnUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}',
    '.vwn-i{flex:none;display:grid;place-items:center;width:34px;height:34px;border-radius:11px;font-size:16px;',
      'background:#f1f6fd;border:1px solid #b6d0f0;}',
    '.vwn-list b{display:block;font-family:var(--serif,inherit);font-size:14.5px;font-weight:600;letter-spacing:-.01em;}',
    '.vwn-list em{display:block;font-style:normal;font-size:12.8px;line-height:1.55;color:var(--ink-mid,#5f5f63);margin-top:2px;}',
    '.vwn-ask{margin-top:20px;font-size:13px;line-height:1.6;color:var(--ink-mid,#5f5f63);',
      'background:#f1f6fd;border:1px solid #b6d0f0;border-radius:13px;padding:13px 15px;}',
    '.vwn-actions{display:flex;gap:9px;margin-top:22px;}',
    '.vwn-go{flex:1;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;',
      'border:none;border-radius:100px;padding:14px;font-family:inherit;font-weight:600;font-size:15px;cursor:pointer;',
      'background:var(--ink,#0a0a0a);color:var(--accent-inv,#fff);transition:opacity .2s,transform .2s;}',
    '.vwn-go:hover{opacity:.9;transform:translateY(-1px);}',
    '.vwn-later{flex:none;border:1px solid var(--border-dark,rgba(0,0,0,.24));border-radius:100px;padding:14px 20px;',
      'background:transparent;color:var(--ink-mid,#5f5f63);font-family:inherit;font-weight:600;font-size:15px;cursor:pointer;',
      'transition:border-color .18s,color .18s;}',
    '.vwn-later:hover{border-color:var(--ink,#0a0a0a);color:var(--ink,#0a0a0a);}',
    '@media (prefers-reduced-motion: reduce){',
      '#vwNews,.vwn-card,.vwn-list li{animation:none!important;opacity:1!important;transform:none!important}',
    '}'
  ].join('');

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
