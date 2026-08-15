/* Flamona — shared chrome (nav + footer + motion). Load after vw.js */
(function (VW) {
  const GROUPS = [
    ['Learn', [['study.html', 'Study'], ['review.html', 'Review'], ['quiz.html', 'Quiz']]],
    ['Practice', [['speaking.html', 'Speaking'], ['articles.html', 'Articles'], ['listening.html', 'Listening']]]
  ];
  const LINKS = [['library.html', 'Library'], ['dashboard.html', 'Progress']];

  // top links: Library · Learn ▾ (Study/Review/Quiz) · Practice ▾ (Speaking/Articles) · Progress
  function navLinksMarkup(active) {
    const href = ([h, l]) => (l === 'Study' && VW.studyHref) ? VW.studyHref() : h;
    const item = it => `<a class="nav-link${active === it[1] ? ' active' : ''}" href="${href(it)}">${it[1]}</a>`;
    const drop = ([name, items]) => `
      <div class="nav-drop">
        <button class="nav-link nav-drop-btn${items.some(([, l]) => l === active) ? ' active' : ''}" aria-haspopup="true" aria-expanded="false">${name} <span class="caret">▾</span></button>
        <div class="menu drop-menu">${items.map(it => `<a${active === it[1] ? ' class="active"' : ''} href="${href(it)}">${it[1]}</a>`).join('')}</div>
      </div>`;
    const groups = GROUPS.map(([n, its]) => [n, its.slice()]);
    const owner = (function () { try { return VW.isOwner && VW.isOwner(); } catch (e) { return false; } })();
    const hasAI = (function () { try { return VW.hasAI ? VW.hasAI() : owner; } catch (e) { return owner; } })();
    const hasCls = (function () { try { return VW.hasClassroom ? VW.hasClassroom() : owner; } catch (e) { return owner; } })();
    try { if (hasCls) groups[0][1].push(['classroom.html', 'Classroom']); } catch (e) {}
    const flLink = hasAI ? `<a class="nav-link${active === 'Chat' ? ' active' : ''}" href="flamona.html">Chat</a>` : '';
    return item(LINKS[0]) + groups.map(drop).join('') + flLink + item(LINKS[1]);
  }
  function wireDrops() {
    const closeAll = except => document.querySelectorAll('.nav .drop-menu.open').forEach(o => {
      if (o === except) return;
      o.classList.remove('open');
      const b = o.parentElement.querySelector('.nav-drop-btn'); if (b) b.setAttribute('aria-expanded', 'false');
    });
    const hoverable = () => window.matchMedia && matchMedia('(hover: hover) and (min-width: 881px)').matches;
    document.querySelectorAll('.nav .nav-drop').forEach(w => {
      const btn = w.querySelector('.nav-drop-btn'), m = w.querySelector('.drop-menu');
      if (!btn || !m) return;
      btn.addEventListener('click', e => {
        e.stopPropagation(); closeAll(m);
        const open = m.classList.toggle('open'); btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      // hover bilan ochish — chiqib ketganda 300ms kechikish bilan yopiladi (desktop)
      let t;
      w.addEventListener('mouseenter', () => {
        if (!hoverable()) return;
        clearTimeout(t); closeAll(m);
        m.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
      });
      w.addEventListener('mouseleave', () => {
        if (!hoverable()) return;
        clearTimeout(t);
        t = setTimeout(() => { m.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }, 300);
      });
    });
    document.addEventListener('click', e => { if (!e.target.closest('.nav-drop')) closeAll(null); });
  }

  /* ---------- settings (⚙) panel: theme + accent colour + font ---------- */
  function settingsMarkup() {
    const P = VW.PREFS || { fonts: [], fontStacks: {}, fabs: [] };
    const fonts = P.fonts.map(([v, l]) =>
      `<button class="font-opt" data-font-val="${v}" style="font-family:${P.fontStacks[v]}">${l}</button>`).join('');
    const owner = (function () { try { return (VW.hasAI ? VW.hasAI() : (VW.isOwner && VW.isOwner())); } catch (e) { return false; } })();
    const fabRow = owner ? `
      <div class="set-row"><span class="set-lbl">Flamona</span>
        <div class="set-seg">
          ${(P.fabs || []).map(([v, l]) => `<button data-fab-val="${v}">${l}</button>`).join('')}
        </div></div>` : '';
    return `
      <div class="set-head">Appearance</div>
      <div class="set-row"><span class="set-lbl">Theme</span>
        <div class="set-seg">
          <button data-theme-val="light">Light</button>
          <button data-theme-val="dark">Dark</button>
        </div></div>
      <div class="set-row col"><span class="set-lbl">Font</span>
        <div class="set-fonts">${fonts}</div></div>${fabRow}`;
  }
  function settingsButton() {
    return `
      <div class="set-wrap" style="position:relative">
        <button class="icon-btn" id="navSettings" title="Settings" aria-label="Settings">⚙</button>
        <div class="menu settings-menu" id="settingsMenu">${settingsMarkup()}</div>
      </div>`;
  }
  function wireSettings() {
    const btn = document.getElementById('navSettings');
    const sm = document.getElementById('settingsMenu');
    if (!btn || !sm) return;
    btn.addEventListener('click', e => { e.stopPropagation(); sm.classList.toggle('open'); });
    document.addEventListener('click', e => {
      if (!e.target.closest('#settingsMenu') && !e.target.closest('#navSettings')) sm.classList.remove('open');
    });
    sm.querySelectorAll('[data-theme-val]').forEach(b => b.addEventListener('click', () => VW.applyTheme(b.dataset.themeVal)));
    sm.querySelectorAll('[data-font-val]').forEach(b => b.addEventListener('click', () => VW.applyFont(b.dataset.fontVal)));
    sm.querySelectorAll('[data-fab-val]').forEach(b => b.addEventListener('click', () => VW.applyFab && VW.applyFab(b.dataset.fabVal)));
    if (VW.refreshPrefsUI) VW.refreshPrefsUI();
  }

  // shared authed-nav markup — used by both the real mount and the instant (cached) pre-render
  function authedNavInner(d, active) {
    const brand = `<a class="brand" href="dashboard.html" aria-label="Flamona"><span class="logo"><img class="brandlogo" src="${document.documentElement.classList.contains('dark')?'logo-dark.png':'logo.png'}?v=3" alt="Flamona"></span><span class="mark"><em>Flamona</em></span></a>`;
    const links = navLinksMarkup(active);
    const initials = (d.name || 'Y').trim().slice(0, 1).toUpperCase();
    return `
      <div class="nav-inner">
        ${brand}
        <nav class="nav-links" id="navLinks">${links}</nav>
        <div class="nav-right">
          <button class="icon-btn nav-search" title="Find people" aria-label="Find people" onclick="VW.openPeople&&VW.openPeople()">⌕</button>
          <div style="position:relative">
            <button class="icon-btn nav-bell" id="navBell" title="Notifications" aria-label="Notifications"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg><span class="bell-badge" id="bellBadge"></span></button>
            <div class="menu notif-menu" id="notifMenu"></div>
          </div>
          ${settingsButton()}
          <div style="position:relative">
            <button class="user-btn" id="userBtn"><span class="un">${VW.esc(d.name || 'You')}</span><span class="avatar">${d.avatar ? '<img src="' + VW.esc(d.avatar) + '" alt="">' : VW.esc(initials)}</span></button>
            <div class="menu" id="userMenu">
              <div class="mhead"><b>${VW.esc(d.name || 'You')}</b><span>${VW.esc(d.email || '')}</span></div>
              <a href="profile.html">◴ Profile</a>
              <a href="profile.html" id="navMyProfile">◉ My public profile</a>
              <a href="people.html">⌕ Find people</a>
              <a href="chat.html">◈ Messages</a>
              <a href="achievements.html">★ Achievements</a>
              <a href="dashboard.html">◷ Your progress</a>
              <a href="bookmarks.html">☆ Saved words</a>
              <a href="pricing.html">✦ Upgrade plan</a>
              <button class="danger" id="logoutBtn">→ Log out</button>
            </div>
          </div>
          <button class="icon-btn nav-toggle" id="navToggle" aria-label="Menu">☰</button>
        </div>
      </div>`;
  }
  // render a nav instantly from the cached hint, so it never blinks away during navigation
  function instantNav() {
    if (document.body && document.body.hasAttribute('data-no-chrome')) return;   // full-screen pages (e.g. Articles) render their own shell
    if (document.querySelector('.nav')) return;
    let hint = null; try { hint = JSON.parse(localStorage.getItem('vw_nav') || 'null'); } catch (e) {}
    if (!hint || !hint.a) return;
    const file = location.pathname.split('/').pop() || 'index.html';
    const M = { 'library.html': 'Library', 'study.html': 'Study', 'review.html': 'Review', 'quiz.html': 'Quiz', 'speaking.html': 'Speaking', 'articles.html': 'Articles', 'dashboard.html': 'Progress' };
    const nav = document.createElement('div'); nav.className = 'nav';
    nav.innerHTML = authedNavInner({ name: hint.n, avatar: hint.av, email: '', lvl: hint.lv, streak: hint.st, xp: hint.xp }, M[file] || '');
    if (document.body) { document.body.prepend(nav); document.body.classList.add('vw-has-nav'); }
  }

  /* fixed bottom "Upgrade" bar — shown to free (non-pro) members on nav pages */
  function mountUpgradeBar() {
    if (document.getElementById('vwUpgradeBar')) return;
    if (VW.isOwner && VW.isOwner()) return;
    var file = location.pathname.split('/').pop() || '';
    if (file === 'pricing.html' || file === 'pricing') return;       // already on the upgrade page
    var a = VW.access ? VW.access() : null;
    if (!a || a.pro) return;                                         // paid users don't see it
    var msg = 'Free plan — the first 2 units of every book are open';
    var bar = document.createElement('div');
    bar.id = 'vwUpgradeBar'; bar.className = 'vw-upbar';
    bar.innerHTML = '<span class="ub-msg">' + msg + '</span><a class="ub-btn" href="pricing.html">✦ Upgrade plan</a>';
    document.body.appendChild(bar);
    document.body.classList.add('vw-has-upbar');
  }

  function relTime(d) { try { const s = (Date.now() - new Date(d).getTime()) / 1000; if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + 'm ago'; if (s < 86400) return Math.floor(s / 3600) + 'h ago'; return Math.floor(s / 86400) + 'd ago'; } catch (e) { return ''; } }
  async function wireNotifs() {
    const bell = document.getElementById('navBell'), menu = document.getElementById('notifMenu'), badge = document.getElementById('bellBadge');
    if (!bell || !menu) return;
    let seen = []; try { seen = JSON.parse(localStorage.getItem('vw_seen_notifs') || '[]'); } catch (e) {}
    const notifs = [];
    const acc = VW.access ? VW.access() : null;
    if (acc && !acc.pro && acc.trial) {
      if (acc.expired) notifs.push({ id: 'trial-expired', icon: (VW.lockSvg ? VW.lockSvg(14) : '!'), title: 'Your free trial has ended', body: 'Update your payment to keep full access.', href: 'pricing.html' });
      else notifs.push({ id: 'trial-' + acc.daysLeft, icon: '◴', title: 'Free trial — ' + acc.daysLeft + ' day' + (acc.daysLeft === 1 ? '' : 's') + ' left', body: 'Upgrade anytime to keep full access after the trial.', href: 'pricing.html' });
    }
    const mine = VW.myNotifications ? await VW.myNotifications() : [];
    mine.forEach(n => { if (n.type === 'follow') notifs.push({ id: 'n' + n.id, icon: '◉', title: (n.actor_name || ('@' + (n.actor_username || 'Someone'))) + ' started following you', body: n.actor_username ? ('@' + n.actor_username) : '', time: relTime(n.created_at), href: (n.actor_public && n.actor_username) ? ('u.html?u=' + encodeURIComponent(n.actor_username)) : null }); });
    mine.forEach(n => { if (n.type === 'invite_reward') notifs.push({ id: 'n' + n.id, icon: '✸', title: 'You earned 1 month of Pro!', body: '5 friends joined with your invite link', time: relTime(n.created_at), href: 'profile.html' }); });
    /* promo_approved notifications frozen — referral hidden for now */
    const chats = VW.myConversations ? await VW.myConversations() : [];
    chats.forEach(c => { if (c.unread > 0) notifs.push({ id: 'm' + c.username + (c.last_at || ''), icon: '◈', title: (c.name || ('@' + c.username)) + (c.unread > 1 ? ' sent you ' + c.unread + ' messages' : ' sent you a message'), body: (c.last_body || '').slice(0, 50), time: relTime(c.last_at), href: 'chat.html?u=' + encodeURIComponent(c.username) }); });
    const ann = VW.getAnnouncements ? await VW.getAnnouncements() : [];
    ann.forEach(a => notifs.push({ id: 'a' + a.id, icon: '✦', title: a.title, body: a.body, time: relTime(a.created_at) }));
    function paintBadge() { const unread = notifs.filter(n => seen.indexOf(n.id) < 0).length; badge.textContent = unread > 9 ? '9+' : String(unread); badge.classList.toggle('show', unread > 0); }
    function render() {
      menu.innerHTML = '<div class="notif-head">Notifications</div>' + (notifs.length ? notifs.map(n => {
        const uns = seen.indexOf(n.id) < 0;
        const inner = '<span class="nic">' + n.icon + '</span><span style="min-width:0"><span class="nt">' + VW.esc(n.title) + '</span><span class="nb">' + VW.esc(n.body || '') + '</span>' + (n.time ? '<span class="ntime">' + n.time + '</span>' : '') + '</span>';
        return n.href ? '<a class="notif' + (uns ? ' unseen' : '') + '" href="' + n.href + '">' + inner + '</a>' : '<div class="notif' + (uns ? ' unseen' : '') + '">' + inner + '</div>';
      }).join('') : '<div class="notif-empty">No notifications yet.</div>');
    }
    paintBadge(); render();
    bell.addEventListener('click', e => {
      e.stopPropagation();
      const open = menu.classList.toggle('open');
      if (open) { seen = Array.from(new Set(seen.concat(notifs.map(n => n.id)))); try { localStorage.setItem('vw_seen_notifs', JSON.stringify(seen.slice(-200))); } catch (x) {} paintBadge(); render(); }
    });
    document.addEventListener('click', e => { if (!e.target.closest('#notifMenu') && !e.target.closest('#navBell')) menu.classList.remove('open'); });
  }

  VW.mountNav = function (active, opts) {
    opts = opts || {};
    VW._navLabel = active;
    document.body.classList.add('vw-has-nav');
    const user = VW.auth.current();
    const _old = document.querySelector('.nav'); if (_old) _old.remove();
    const nav = document.createElement('div');
    nav.className = 'nav';

    const brand = `
      <a class="brand" href="${user ? 'dashboard.html' : 'index.html'}" aria-label="Flamona">
        <span class="logo"><img class="brandlogo" src="${document.documentElement.classList.contains('dark')?'logo-dark.png':'logo.png'}?v=3" alt="Flamona"></span><span class="mark"><em>Flamona</em></span>
      </a>`;

    if (opts.guest || !user) {
      nav.innerHTML = `
        <div class="nav-inner">
          ${brand}
          <div class="nav-right">
            <a class="nav-link hide-sm" href="pricing.html">Pricing</a>
            ${settingsButton()}
            <a class="btn btn-ghost" href="auth.html" style="padding:10px 18px">Log in</a>
            <a class="btn btn-primary" href="auth.html?mode=register" style="padding:10px 18px">Get started</a>
          </div>
        </div>`;
      document.body.prepend(nav);
      wireSettings();
      return;
    }

    if (enforceTrial()) return;   // 7-day free trial over & not paid → locked to Pricing
    nav.innerHTML = authedNavInner({ name: user.name, avatar: user.avatar, email: user.email, lvl: VW.level(), streak: VW.state.streak, xp: VW.state.xp }, active);
    document.body.prepend(nav);
    (function () { const mp = document.getElementById('navMyProfile'); if (mp && user.username) mp.href = VW.profileHref(user.username); })();

    document.getElementById('navToggle').addEventListener('click', () =>
      document.getElementById('navLinks').classList.toggle('open'));
    wireDrops();
    wireSettings();
    const menu = document.getElementById('userMenu');
    document.getElementById('userBtn').addEventListener('click', e => { e.stopPropagation(); menu.classList.toggle('open'); });
    document.addEventListener('click', e => { if (!e.target.closest('#userMenu') && !e.target.closest('#userBtn')) menu.classList.remove('open'); });
    document.getElementById('logoutBtn').addEventListener('click', async () => { await VW.auth.logout(); location.replace('index.html'); });
    wireNotifs();
    mountUpgradeBar();
    maybeUsernamePrompt();
    maybeOnboarding();
    document.addEventListener('vw:hydrated', enforceTrial);   // re-check once real created_at/plan load
  };

  /* trial gate: when the 7-day free trial is over and the user hasn't paid, allow only the Pricing page */
  function onPricingPage() { return /\/pricing\.html(?:[?#]|$)/i.test(location.pathname) || /pricing\.html(?:[?#]|$)/i.test(location.href); }
  function enforceTrial() {
    try {
      if (onPricingPage()) return false;
      const acc = VW.access ? VW.access() : null;
      if (acc && acc.expired) { location.replace('pricing.html'); return true; }
    } catch (e) {}
    return false;
  }

  /* one-time popups: approved-promo reveal (with sound) + Telegram subscribe */
  function tgSvg() {
    return '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M22 3 2 11l6 2.5L11 21l3-5 5 4z"/><path d="M22 3 11 16"/></svg>';
  }
  function showPromoReveal(code, onClose) {
    if (document.getElementById('vwPromoModal')) { if (onClose) onClose(); return; }
    const m = document.createElement('div');
    m.id = 'vwPromoModal'; m.className = 'vw-modal-back';
    m.innerHTML =
      '<div class="vw-modal vw-promo">' +
        '<div class="vw-modal-ic">✸</div>' +
        '<h2>Your promo code is approved!</h2>' +
        '<p>Share this code with friends. Copy it now — this popup won\'t appear again.</p>' +
        '<div class="vw-promo-code" id="vwPromoCode">' + VW.esc(code) + '</div>' +
        '<button class="vw-modal-primary" id="vwPromoCopy">Copy code</button>' +
        '<button class="vw-modal-ghost" id="vwPromoClose">Close</button>' +
      '</div>';
    document.body.appendChild(m);
    // celebratory chime — try now, and also on first interaction (browsers block audio until a gesture)
    let chimed = false;
    const chime = function () { if (chimed) return; try { if (VW.sfx) { VW.sfx('complete'); chimed = true; } } catch (e) {} };
    chime();
    if (!chimed) { const g = function () { chime(); document.removeEventListener('pointerdown', g); document.removeEventListener('keydown', g); }; document.addEventListener('pointerdown', g); document.addEventListener('keydown', g); }
    let done = false;
    function close() { if (done) return; done = true; if (VW.markPromoSeen) VW.markPromoSeen(); m.remove(); if (onClose) onClose(); }
    document.getElementById('vwPromoCopy').addEventListener('click', async function () {
      try { await navigator.clipboard.writeText(code); } catch (e) {}
      const b = document.getElementById('vwPromoCopy'); if (b) { b.textContent = 'Copied ✓'; b.classList.add('ok'); }
      setTimeout(close, 700);
    });
    document.getElementById('vwPromoClose').addEventListener('click', close);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
  }
  function showTelegramPrompt(onClose) {
    if (document.getElementById('vwTgModal')) { if (onClose) onClose(); return; }
    const url = 'https://t.me/+HeEPFigcRm8wMDdi';
    const m = document.createElement('div');
    m.id = 'vwTgModal'; m.className = 'vw-modal-back';
    m.innerHTML =
      '<div class="vw-modal vw-tg">' +
        '<div class="vw-modal-ic vw-tg-ic">' + tgSvg() + '</div>' +
        '<h2>Join our Telegram channel</h2>' +
        '<p>New words, features and important updates are announced on our channel. Please subscribe to stay in the loop and get the most out of Flamona.</p>' +
        '<a class="vw-modal-primary" id="vwTgJoin" href="' + url + '" target="_blank" rel="noopener">Join channel</a>' +
        '<button class="vw-modal-ghost" id="vwTgClose">I\'ve joined</button>' +
      '</div>';
    document.body.appendChild(m);
    let tgDone = false;
    function close() { if (tgDone) return; tgDone = true; if (VW.dismissFlag) VW.dismissFlag('tg_join'); m.remove(); if (onClose) onClose(); }
    document.getElementById('vwTgClose').addEventListener('click', close);
    document.getElementById('vwTgJoin').addEventListener('click', function () { close(); });
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
  }
  function maybeOnboarding() {
    (VW.ready || Promise.resolve()).then(function () {
      return Promise.all([VW.appOnboarding ? VW.appOnboarding() : null, VW.myGift ? VW.myGift() : null]);
    }).then(function (arr) {
      const o = arr[0], gift = arr[1];
      const queue = [];
      if (gift && gift.found) queue.push(function (next) { showGift(gift, next); });
      /* promo/referral reveal frozen — hidden for now */
      if (o && o.tg_prompt) queue.push(function (next) { showTelegramPrompt(next); });
      (function run() { const f = queue.shift(); if (f) f(run); })();
    });
  }

  /* gift popup — same modal pattern; claim applies the reward and never shows again */
  function showGift(gift, onClose) {
    if (document.getElementById('vwGift')) { if (onClose) onClose(); return; }
    const reward = gift.type === 'xp' ? ('+' + (gift.amount || 0) + ' XP')
      : gift.type === 'standard' ? 'Standard plan unlocked'
      : gift.type === 'ultra' ? 'Ultra plan unlocked' : 'A gift for you';
    const m = document.createElement('div');
    m.id = 'vwGift'; m.className = 'vw-modal-back';
    m.innerHTML =
      '<div class="vw-modal vw-gift">' +
        '<div class="vw-modal-ic">✦</div>' +
        '<h2>You\'ve got a gift!</h2>' +
        (gift.message ? '<p>' + VW.esc(gift.message) + '</p>' : '<p>A little something from the Flamona team.</p>') +
        '<div class="vw-gift-reward">' + VW.esc(reward) + '</div>' +
        '<button class="vw-modal-primary" id="vwGiftClaim">Claim gift</button>' +
      '</div>';
    document.body.appendChild(m);
    try { if (VW.sfx) VW.sfx('complete'); } catch (e) {}
    let done = false;
    const finish = function () { if (done) return; done = true; m.remove(); if (onClose) onClose(); };
    document.getElementById('vwGiftClaim').addEventListener('click', async function () {
      const b = this; b.disabled = true; b.textContent = 'Claiming…';
      const r = VW.claimGift ? await VW.claimGift(gift.id) : { ok: false };
      if (r && r.ok) {
        b.textContent = 'Claimed ✓'; b.classList.add('ok');
        if (VW.toast) VW.toast(gift.type === 'xp' ? ('Gift claimed — +' + (gift.amount || 0) + ' XP') : 'Gift claimed', { icon: '✦' });
        setTimeout(finish, 800);
      } else { b.disabled = false; b.textContent = 'Claim gift'; if (VW.toast) VW.toast('Could not claim — try again', {}); }
    });
  }

  /* visual walkthrough — shown once per account, re-openable from Settings (VW.openGuide) */
  function guideSteps() {
    const screen = function (inner) { return '<svg viewBox="0 0 320 168" width="100%" height="100%" fill="none" preserveAspectRatio="xMidYMid meet">' + inner + '</svg>'; };
    const card = 'stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity=".05"';
    const ln = 'stroke="currentColor" stroke-linecap="round"';
    return [
      { ic: '✦', where: '', title: 'Welcome to Flamona', body: 'Master advanced English with bilingual English–Uzbek definitions, native audio, flashcards, spaced review and tests. Here’s a quick tour of everything.',
        art: screen('<rect x="125" y="34" width="70" height="92" rx="11" ' + card + '/><text x="160" y="92" text-anchor="middle" font-family="Georgia,serif" font-size="40" font-weight="700" fill="currentColor">V</text><line x1="139" y1="46" x2="139" y2="114" ' + ln + ' stroke-width="1" opacity=".35"/><path d="M150 138 h20" ' + ln + ' stroke-width="3"/>') },
      { ic: '❖', where: 'Top menu → Library', title: 'Start in the Library', body: 'Open the Library, choose a book, then a unit. Each unit is a focused set of words to learn step by step.',
        art: screen('<rect x="34" y="40" width="74" height="86" rx="9" ' + card + '/><rect x="123" y="40" width="74" height="86" rx="9" ' + card + '/><rect x="212" y="40" width="74" height="86" rx="9" ' + card + '/><line x1="48" y1="104" x2="94" y2="104" ' + ln + ' stroke-width="3"/><line x1="137" y1="104" x2="183" y2="104" ' + ln + ' stroke-width="3"/><line x1="226" y1="104" x2="272" y2="104" ' + ln + ' stroke-width="3"/>') },
      { ic: '◆', where: 'Library → Study', title: 'Study with flashcards', body: 'Flip cards to reveal the meaning and an example. Tap the speaker to hear native pronunciation, and mark the words you already know.',
        art: screen('<rect x="83" y="30" width="154" height="100" rx="13" ' + card + '/><line x1="106" y1="62" x2="214" y2="62" ' + ln + ' stroke-width="3"/><line x1="106" y1="83" x2="186" y2="83" ' + ln + ' stroke-width="2" opacity=".5"/><circle cx="160" cy="146" r="3" fill="currentColor"/><path d="M150 108 h9 l8 7 v-14 l-8 7 z M171 110 a6 6 0 0 1 0 8" ' + ln + ' stroke-width="2"/>') },
      { ic: '✸', where: 'Top menu → Review', title: 'Review to remember', body: 'Spaced review brings words back right before you would forget them — the proven way to move vocabulary into long-term memory.',
        art: screen('<rect x="96" y="44" width="128" height="84" rx="11" ' + card + '/><rect x="86" y="36" width="128" height="84" rx="11" stroke="currentColor" stroke-width="2" fill="var(--bg)"/><path d="M150 60 a18 18 0 1 1 -13 6" ' + ln + ' stroke-width="2.5" fill="none"/><path d="M133 56 l4 10 11 -3" ' + ln + ' stroke-width="2.5" fill="none"/>') },
      { ic: '◎', where: 'Top menu → Quiz', title: 'Test yourself', body: 'Quizzes come in three modes — multiple choice, typing and listening. Your accuracy is tracked so you can see your strongest mode.',
        art: screen('<rect x="60" y="38" width="200" height="26" rx="8" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity=".12"/><rect x="60" y="72" width="200" height="26" rx="8" ' + card + '/><rect x="60" y="106" width="200" height="26" rx="8" ' + card + '/><circle cx="78" cy="51" r="6" ' + ln + ' stroke-width="2"/><path d="M75 51 l2.5 2.5 5 -5" ' + ln + ' stroke-width="2"/><circle cx="78" cy="85" r="6" ' + ln + ' stroke-width="2"/><circle cx="78" cy="119" r="6" ' + ln + ' stroke-width="2"/>') },
      { ic: '♛', where: 'Top menu → Dashboard', title: 'Track your progress', body: 'Your Dashboard shows points, level, words learned and your daily streak. Study a little every day to keep the streak alive.',
        art: screen('<rect x="40" y="40" width="110" height="40" rx="9" ' + card + '/><rect x="170" y="40" width="110" height="40" rx="9" ' + card + '/><rect x="40" y="90" width="110" height="40" rx="9" ' + card + '/><rect x="170" y="90" width="110" height="40" rx="9" ' + card + '/><line x1="56" y1="60" x2="92" y2="60" ' + ln + ' stroke-width="4"/><line x1="186" y1="60" x2="222" y2="60" ' + ln + ' stroke-width="4"/><line x1="56" y1="110" x2="92" y2="110" ' + ln + ' stroke-width="4"/><line x1="186" y1="110" x2="222" y2="110" ' + ln + ' stroke-width="4"/>') },
      { ic: '◉', where: 'Bell · ⌕ search · ◈ Messages', title: 'Connect', body: 'Make your profile public, find people, follow friends and message them. Re-open this guide anytime in Settings.',
        art: screen('<circle cx="86" cy="74" r="26" ' + card + '/><circle cx="86" cy="66" r="9" ' + ln + ' stroke-width="2"/><path d="M71 90 a15 13 0 0 1 30 0" ' + ln + ' stroke-width="2" fill="none"/><rect x="150" y="50" width="130" height="48" rx="13" ' + card + '/><line x1="166" y1="68" x2="248" y2="68" ' + ln + ' stroke-width="3"/><line x1="166" y1="82" x2="222" y2="82" ' + ln + ' stroke-width="2" opacity=".5"/><path d="M168 98 l0 14 14 -10" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity=".05" stroke-linejoin="round"/>') }
    ];
  }
  function showGuide(opts) {
    opts = opts || {};
    if (document.getElementById('vwGuideModal')) return;
    const steps = guideSteps(); let i = 0;
    const m = document.createElement('div');
    m.id = 'vwGuideModal'; m.className = 'vw-modal-back vw-guide-back';
    m.innerHTML =
      '<div class="vw-guide">' +
        '<button class="vw-guide-x" id="vwGuideX" aria-label="Close">✕</button>' +
        '<div class="vw-guide-art" id="vwGuideArt"></div>' +
        '<div class="vw-guide-where" id="vwGuideWhere"></div>' +
        '<h2 id="vwGuideTitle"></h2>' +
        '<p id="vwGuideBody"></p>' +
        '<div class="vw-guide-dots" id="vwGuideDots"></div>' +
        '<div class="vw-guide-nav">' +
          '<button class="vw-modal-ghost" id="vwGuideBack">Back</button>' +
          '<button class="vw-modal-primary" id="vwGuideNext">Next</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    const g = id => document.getElementById(id);
    function paint() {
      const s = steps[i];
      g('vwGuideArt').innerHTML = s.art;
      const w = g('vwGuideWhere');
      if (s.where) { w.innerHTML = '<span class="nic">' + s.ic + '</span>' + VW.esc(s.where); w.style.display = ''; } else { w.style.display = 'none'; }
      g('vwGuideTitle').textContent = s.title;
      g('vwGuideBody').textContent = s.body;
      g('vwGuideDots').innerHTML = steps.map((_, k) => '<i class="' + (k === i ? 'on' : '') + '"></i>').join('');
      g('vwGuideBack').style.visibility = i === 0 ? 'hidden' : 'visible';
      g('vwGuideNext').textContent = i === steps.length - 1 ? 'Got it' : 'Next';
    }
    function close() { if (VW.dismissFlag) VW.dismissFlag('guide'); m.remove(); if (opts.onClose) opts.onClose(); }
    g('vwGuideX').addEventListener('click', close);
    g('vwGuideBack').addEventListener('click', function () { if (i > 0) { i--; paint(); } });
    g('vwGuideNext').addEventListener('click', function () { if (i < steps.length - 1) { i++; paint(); } else { close(); } });
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    paint();
  }
  VW.openGuide = function () { showGuide({}); };

  /* one-time prompt asking users (including existing ones) to pick a username + privacy */
  function maybeUsernamePrompt() { (VW.ready || Promise.resolve()).then(function () {
    const u = VW.auth && VW.auth.current();
    if (!u || u.username) return;                          // already has a username (checked AFTER hydrate)
    try { if (parseInt(localStorage.getItem('vw_uname_skip') || '0', 10) > Date.now()) return; } catch (e) {}
    if (document.getElementById('vwUnameModal')) return;
    const m = document.createElement('div');
    m.id = 'vwUnameModal'; m.className = 'vw-uname-wrap';
    m.innerHTML =
      '<div class="vw-uname">' +
        '<h2>Choose your username</h2>' +
        '<p>Pick a username so friends can find you. Make your profile public, or keep it private.</p>' +
        '<div class="vw-uname-field"><span class="at">@</span><input id="vwUnameInput" maxlength="20" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="username"></div>' +
        '<div class="vw-uname-msg" id="vwUnameMsg"></div>' +
        '<div class="vw-uname-vis">' +
          '<button class="vw-vis on" data-vis="1">Public — others can view your profile</button>' +
          '<button class="vw-vis" data-vis="0">Private — only you can see it</button>' +
        '</div>' +
        '<div class="vw-uname-actions">' +
          '<button class="vw-uname-skip" id="vwUnameLater">Later</button>' +
          '<button class="vw-uname-save" id="vwUnameSave">Save</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(m);
    let isPublic = true, t = null;
    const inp = document.getElementById('vwUnameInput');
    const msg = document.getElementById('vwUnameMsg');
    m.querySelectorAll('[data-vis]').forEach(b => b.addEventListener('click', () => {
      isPublic = b.dataset.vis === '1';
      m.querySelectorAll('[data-vis]').forEach(x => x.classList.toggle('on', x === b));
    }));
    function check() {
      const v = (inp.value || '').trim();
      msg.className = 'vw-uname-msg';
      if (!/^[A-Za-z0-9_]{3,20}$/.test(v)) { msg.textContent = v ? '3-20 letters, numbers or _' : ''; if (v) msg.classList.add('no'); return; }
      msg.textContent = 'Checking…';
      VW.usernameAvailable(v).then(a => {
        if ((inp.value || '').trim() !== v) return;
        msg.className = 'vw-uname-msg ' + (a ? 'ok' : 'no');
        msg.textContent = a ? 'Available ✓' : 'Already taken';
      });
    }
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(check, 350); });
    setTimeout(() => inp.focus(), 60);
    document.getElementById('vwUnameLater').addEventListener('click', () => {
      try { localStorage.setItem('vw_uname_skip', String(Date.now() + 864e5)); } catch (e) {}
      m.remove();
    });
    document.getElementById('vwUnameSave').addEventListener('click', async () => {
      const v = (inp.value || '').trim();
      if (!/^[A-Za-z0-9_]{3,20}$/.test(v)) { msg.className = 'vw-uname-msg no'; msg.textContent = '3-20 letters, numbers or _'; return; }
      const save = document.getElementById('vwUnameSave'); save.disabled = true; save.textContent = 'Saving…';
      const r = await VW.setUsername(v, isPublic);
      save.disabled = false; save.textContent = 'Save';
      if (r && r.ok) { m.remove(); if (VW.toast) VW.toast('Username saved — @' + r.username, { icon: '✓' }); }
      else { msg.className = 'vw-uname-msg no'; msg.textContent = (r && r.error) || 'Could not save.'; }
    });
  }); }

  VW.mountFooter = function () {
    const f = document.createElement('footer');
    f.className = 'foot';
    const wc = (VW.ALL_WORDS || []).length || 800;
    const uc = Object.keys(VW.BOOKS || {}).reduce((a, k) => a + ((VW.BOOKS[k].units || []).length), 0) || 40;
    f.innerHTML = `
      <div class="wrap foot-top">
        <div class="foot-brand">
          <div class="fb"><span class="logo"><img class="brandlogo" src="${document.documentElement.classList.contains('dark')?'logo-dark.png':'logo.png'}?v=3" alt="Flamona"></span> <em>Flamona</em></div>
          <p class="foot-desc">A calm, focused place to master advanced English vocabulary — bilingual English–Uzbek definitions, native audio, flashcards, spaced review and unit tests. Built for Uzbek learners who want to go deep.</p>
          <div class="foot-meta">
            <div class="fm"><b>${wc}</b><span>Words</span></div>
            <div class="fm"><b>${uc}</b><span>Units</span></div>
            <div class="fm"><b>B2–C1</b><span>Level</span></div>
          </div>
          <a class="foot-author" href="https://tmb-articles.com/author" target="_blank" rel="noopener">✎ By the author →</a>
        </div>
        <div class="foot-cols">
          <div class="foot-col">
            <h4>Learn</h4>
            <a href="library.html">Library</a>
            <a href="people.html">People</a>
            <a href="chat.html">Messages</a>
            <a href="study.html">Study</a>
            <a href="review.html">Review</a>
            <a href="quiz.html">Quiz</a>
          </div>
          <div class="foot-col">
            <h4>Progress</h4>
            <a href="dashboard.html">Dashboard</a>
            <a href="achievements.html">Achievements</a>
            <a href="bookmarks.html">Saved words</a>
            <a href="profile.html">Profile</a>
          </div>
          <div class="foot-col">
            <h4>Account</h4>
            <a href="pricing.html">Pricing</a>
            <a href="auth.html">Log in</a>
            <a href="auth.html?mode=register">Get started</a>
            <a href="index.html">Home</a>
          </div>
        </div>
      </div>
      <div class="wrap foot-bottom">
        <small>© 2026 Flamona · Learn English, word by word.</small>
        <small>Bilingual English ↔ Uzbek · Press <b style="background:var(--bg2);padding:1px 6px;border-radius:5px">/</b> to search</small>
      </div>`;
    document.body.appendChild(f);
  };

  /* ---------- motion engine (progressive enhancement; never hides content) ---------- */
  VW.reveal = function () { document.querySelectorAll('.fade-up:not(.in)').forEach(el => el.classList.add('in')); };

  function initTilt() {
    document.querySelectorAll('[data-tilt]').forEach(el => {
      const max = parseFloat(el.dataset.tilt) || 7;
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5;
        el.style.transform = `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateZ(6px)`;
        el.style.boxShadow = `${-px * 26}px ${py * 26 + 18}px 50px rgba(0,0,0,.16)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; el.style.boxShadow = ''; });
    });
  }
  function initCounters() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const els = document.querySelectorAll('.num-anim');
    if (!els.length || reduce || !('IntersectionObserver' in window)) return;
    const animate = el => {
      const m = el.textContent.trim().match(/^(\d[\d,]*)(.*)$/); if (!m) return;
      const target = parseInt(m[1].replace(/,/g, ''), 10), suffix = m[2], dur = 1100, t0 = performance.now();
      const step = now => { const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(target * e) + suffix; if (p < 1) requestAnimationFrame(step); else el.textContent = target + suffix; };
      requestAnimationFrame(step);
    };
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { animate(en.target); io.unobserve(en.target); } }), { threshold: .5 });
    els.forEach(el => io.observe(el));
  }
  VW.enhance = function () { initTilt(); initCounters(); };

  /* ---------- Flamona floating AI assistant (owner-only) ---------- */
  function logoSrc() { return (document.documentElement.classList.contains('dark') ? 'logo-dark.png' : 'logo.png') + '?v=3'; }
  function isOwner() { try { return !!(VW.isOwner && VW.isOwner()); } catch (e) { return false; } }
  function hasAI() { try { return !!(VW.hasAI ? VW.hasAI() : (VW.isOwner && VW.isOwner())); } catch (e) { return false; } }

  // (re)mount / update / remove the floating button according to the saved mode
  VW.renderFab = function () {
    const existing = document.querySelector('.flamona-fab');
    const mode = (VW.fabMode ? VW.fabMode() : (localStorage.getItem('vw_fab') || 'round'));
    const noChrome = document.body && document.body.hasAttribute('data-no-chrome');
    if (!hasAI() || mode === 'off' || noChrome) { if (existing) existing.remove(); return; }
    const btn = existing || document.createElement('button');
    if (!existing) {
      btn.type = 'button';
      btn.setAttribute('aria-label', 'Flamona AI');
      btn.addEventListener('click', openFlamonaChat);
      document.body.appendChild(btn);
    }
    btn.className = 'flamona-fab' + (mode === 'round' ? ' round' : '');
    btn.innerHTML = '<img class="ffab-logo brandlogo" src="' + logoSrc() + '" alt="Flamona">' + (mode === 'full' ? '<span class="ffab-txt">Flamona</span>' : '');
  };

  /* ---------- dynamic chat panel ---------- */
  const chat = { msgs: [], busy: false, mounted: false, id: null };

  /* Persist the floating widget's conversation into the SAME store the full Flamona
     page uses (localStorage 'flamona_chats'), so it shows up in chat history. The full
     page merges local + DB on load and pushes it to Supabase. */
  const FCHAT_KEYS = { chats: 'flamona_chats', cur: 'flamona_cur' };
  function ensureChatId() { if (!chat.id) chat.id = 'f' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); return chat.id; }
  function persistFabChat() {
    try {
      if (!chat.msgs.length || !chat.id) return;
      // Cloud-only: push the widget conversation straight to Supabase, never localStorage.
      if (VW.flamonaWidgetSave) VW.flamonaWidgetSave(chat);
    } catch (e) {}
  }
  function gotoFullChat() {
    persistFabChat();
    location.href = 'flamona.html';
  }

  /* model picker — shares the 'flamona_model' choice with the full Flamona page */
  const FMODELS = [
    { id: 'claude-sonnet-5', name: 'Flamona Fast', desc: 'Quick, everyday help' },
    { id: 'claude-opus-4-8', name: 'Flamona Wise', desc: 'Deeper reasoning & nuance' },
    { id: 'claude-fable-5', name: 'Flamona Genius', desc: 'Most powerful — for hard problems' }
  ];
  const FMKEY = 'flamona_model';
  function fCurModelId() { const v = localStorage.getItem(FMKEY); return FMODELS.some(m => m.id === v) ? v : FMODELS[0].id; }
  function fCurModel() { return FMODELS.find(m => m.id === fCurModelId()) || FMODELS[0]; }

  /* monthly token balances (Fast / Wise / Genius) — shown inside the model menu */
  let FTOKBAL = null;
  const fTier = id => id === 'claude-opus-4-8' ? 'wise' : id === 'claude-fable-5' ? 'genius' : 'fast';
  const fFmtTok = n => { n = Math.max(0, Math.round(n || 0)); return n >= 1000000 ? (Math.round(n / 100000) / 10) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'K' : String(n); };
  function fTokLeft(tier) {
    if (!FTOKBAL) return null;
    const lim = +(((FTOKBAL.limits || {})[tier]) || 0), used = +(((FTOKBAL.used || {})[tier]) || 0);
    return Math.max(0, lim - used);
  }
  function fRefreshTokens() {
    try {
      (VW.ready || Promise.resolve()).then(() => VW.sb.rpc('ai_token_balance')).then(r => {
        if (r && r.data && r.data.ok) {
          FTOKBAL = r.data;
          const mm = document.getElementById('fchatMMenu');
          if (mm && mm.classList.contains('open')) renderFModelMenu();
        }
      }).catch(() => {});
    } catch (e) {}
  }
  function renderFModelMenu() {
    const mm = document.getElementById('fchatMMenu'); if (!mm) return;
    const cur = fCurModelId();
    mm.innerHTML = FMODELS.map(m => {
      const left = fTokLeft(fTier(m.id));
      const locked = (left != null && left <= 0);
      const tok = left == null ? '' : (left > 0
        ? '<span class="mt">' + fFmtTok(left) + ' tokens left</span>'
        : '<span class="mt zero">Out of tokens</span>');
      return '<button type="button" data-m="' + m.id + '"' + (locked ? ' disabled aria-disabled="true" style="opacity:.45;cursor:not-allowed"' : '') +
        ' class="' + (m.id === cur ? 'on' : '') + (locked ? ' locked' : '') + '">' +
      '<span class="mn">' + m.name + (m.id === cur ? '<span class="chk">✓</span>' : '') + '</span>' +
      '<span class="md">' + m.desc + '</span>' + tok + '</button>';
    }).join('');
    mm.querySelectorAll('button').forEach(b => b.addEventListener('click', () => {
      if (b.disabled) return;   // no tokens for this model — not selectable
      try { localStorage.setItem(FMKEY, b.dataset.m); } catch (e) {}
      const nm = document.getElementById('fchatModelName'); if (nm) nm.textContent = fCurModel().name;
      closeFModelMenu();
    }));
  }
  function openFModelMenu() { const mm = document.getElementById('fchatMMenu'); if (!mm) return; renderFModelMenu(); fRefreshTokens(); mm.classList.add('open'); const b = document.getElementById('fchatModel'); if (b) b.setAttribute('aria-expanded', 'true'); }
  function closeFModelMenu() { const mm = document.getElementById('fchatMMenu'); if (mm) mm.classList.remove('open'); const b = document.getElementById('fchatModel'); if (b) b.setAttribute('aria-expanded', 'false'); }
  function toggleFModelMenu() { const mm = document.getElementById('fchatMMenu'); if (mm && mm.classList.contains('open')) closeFModelMenu(); else openFModelMenu(); }

  function buildChatPanel() {
    if (chat.mounted) return;
    const wrap = document.createElement('div');
    wrap.className = 'fchat';
    wrap.id = 'flamonaChat';
    wrap.innerHTML = `
      <div class="fchat-head">
        <span class="fchat-brand"><img class="brandlogo" src="${logoSrc()}" alt=""><b>Flamona AI</b></span>
        <div class="fchat-acts">
          <button class="fchat-ic" id="fchatOpen" title="Open in full chat" aria-label="Open in full chat"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></button>
          <button class="fchat-ic" id="fchatClear" title="New chat" aria-label="New chat">⟳</button>
          <button class="fchat-ic" id="fchatClose" title="Close" aria-label="Close">✕</button>
        </div>
      </div>
      <div class="fchat-body" id="fchatBody"></div>
      <div class="fchat-foot">
        <div class="fchat-mmenu" id="fchatMMenu"></div>
        <form class="fchat-composer" id="fchatForm">
          <textarea id="fchatText" rows="1" placeholder="Ask Flamona anything…" autocomplete="off"></textarea>
          <div class="fchat-row">
            <button type="button" class="fchat-model" id="fchatModel" aria-haspopup="true" aria-expanded="false" title="Choose model">
              <span class="dot"></span><span id="fchatModelName">${fCurModel().name}</span><span class="car">▾</span>
            </button>
            <button type="submit" class="fchat-send" id="fchatSend" aria-label="Send">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>
            </button>
          </div>
        </form>
      </div>`;
    document.body.appendChild(wrap);
    chat.mounted = true;

    document.getElementById('fchatClose').addEventListener('click', closeFlamonaChat);
    document.getElementById('fchatOpen').addEventListener('click', gotoFullChat);
    document.getElementById('fchatClear').addEventListener('click', () => { chat.msgs = []; chat.id = null; renderChat(); });
    const form = document.getElementById('fchatForm');
    const ta = document.getElementById('fchatText');
    form.addEventListener('submit', e => { e.preventDefault(); sendChat(); });
    ta.addEventListener('input', () => { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChat(); } });
    document.getElementById('fchatModel').addEventListener('click', e => { e.stopPropagation(); toggleFModelMenu(); });
    document.addEventListener('click', e => {
      const mm = document.getElementById('fchatMMenu'); const mb = document.getElementById('fchatModel');
      if (mm && mm.classList.contains('open') && !mm.contains(e.target) && mb && !mb.contains(e.target)) closeFModelMenu();
    });
    renderChat();
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  // minimal, safe markdown: code fences, inline code, bold, line breaks
  function mdToHtml(t) {
    var blocks = [];
    let s = esc(t).replace(/```([\s\S]*?)```/g, function (m, code) { blocks.push('<pre><code>' + code.replace(/^\n/, '') + '<\/code><\/pre>'); return ''+(blocks.length - 1)+''; });
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>')
         .replace(/(^|\n)\s*#{1,6}\s+(.+)/g, '$1<b class="fmd-h">$2<\/b>')
         .replace(/(^|\n)\s*(?:-{3,}|_{3,}|\*\*\*+)\s*(?=\n|$)/g, '$1@@HR@@')
         .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1<\/strong>')
         .replace(/(^|\n)\s*[-*] (.+)/g, '$1• $2')
         .replace(/(^|[^*])\*([^*\n]+)\*(?!\*)/g, '$1<em>$2<\/em>')
         .replace(/\n/g, '<br>')
         .replace(/(?:<br>)?@@HR@@/g, '<hr>');
    s = s.replace(/(\d+)/g, (m, i) => blocks[+i]);
    return s;
  }

  function renderChat() {
    const body = document.getElementById('fchatBody');
    if (!body) return;
    if (!chat.msgs.length) {
      body.innerHTML = `<div class="fchat-empty">
        <img class="brandlogo" src="${logoSrc()}" alt="">
        <p>Hi! I'm <b>Flamona AI</b> — your assistant. Ask me anything: explain a word, draft text, brainstorm, code, or plan a lesson.</p>
      </div>`;
      return;
    }
    body.innerHTML = chat.msgs.map(m =>
      `<div class="fmsg ${m.role}">${m.role === 'assistant' ? '<img class="fmsg-av brandlogo" src="' + logoSrc() + '" alt="">' : ''}<div class="fmsg-b">${m.role === 'assistant' ? mdToHtml(m.content) : esc(m.content)}</div></div>`
    ).join('') + (chat.busy ? '<div class="fmsg assistant"><img class="fmsg-av" src="' + logoSrc() + '" alt=""><div class="fmsg-b fmsg-typing"><span></span><span></span><span></span></div></div>' : '');
    body.scrollTop = body.scrollHeight;
  }

  async function sendChat() {
    if (chat.busy) return;
    const ta = document.getElementById('fchatText');
    const text = (ta.value || '').trim();
    if (!text) return;
    ta.value = ''; ta.style.height = 'auto';
    ensureChatId();
    chat.msgs.push({ role: 'user', content: text });
    persistFabChat();
    chat.busy = true; renderChat();
    const res = await VW.flamonaChat(chat.msgs.map(m => ({ role: m.role, content: m.content })), fCurModelId());
    chat.busy = false;
    if (res && res.reply) chat.msgs.push({ role: 'assistant', content: res.reply });
    else {
      const err = (res && res.error) || 'failed';
      const msg = err === 'owner_only' ? 'This assistant is currently limited to the owner account.'
        : err === 'auth' ? 'Please sign in to use Flamona AI.'
        : err === 'no_tokens' ? 'You\'ve used up this month\'s tokens for this model. They renew at the start of next month — or upgrade to a higher plan.'
        : err === 'no_key' ? 'The AI key is not configured yet.'
        : 'Sorry — something went wrong. Please try again.';
      chat.msgs.push({ role: 'assistant', content: msg });
    }
    fRefreshTokens();
    persistFabChat();
    renderChat();
  }

  function openFlamonaChat() {
    buildChatPanel();
    const w = document.getElementById('flamonaChat');
    w.classList.add('open');
    document.body.classList.add('fchat-on');
    setTimeout(() => { const ta = document.getElementById('fchatText'); if (ta) ta.focus(); }, 60);
  }
  function closeFlamonaChat() {
    const w = document.getElementById('flamonaChat');
    if (w) w.classList.remove('open');
    document.body.classList.remove('fchat-on');
  }
  VW.openFlamonaChat = openFlamonaChat;

  function boot() { const noChrome = document.body && document.body.hasAttribute('data-no-chrome'); instantNav(); VW.reveal(); VW.enhance(); if (!noChrome) VW.renderFab(); }
  if (document.readyState !== 'loading') boot();
  else document.addEventListener('DOMContentLoaded', boot);
})(window.VW);
