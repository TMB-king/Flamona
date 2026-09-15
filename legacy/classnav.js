/* The class rail, on a page that is not My class.
   ==================================================================
   My class opens Articles and Listening in class mode — those pages
   themselves, in the same tab, narrowed to one teacher's shelf. Leaving
   them with no left column made the class disappear from under the
   student's feet, so instead the page keeps its own sidebar frame (its
   width, its brand row, its theme button, its collapse button, its foot)
   and only the middle of it is swapped for the class rail. The result is
   one continuous menu: the same rows, in the same order, in the same
   place, whichever of the three pages you are on.

   What goes in is the WHOLE of My class's menu, not a trimmed copy: the
   brand still reads My class, Your classes still lists the classes you are
   in with their level, and This class still lists all seven rows. A student
   who opens a reading should see the same column they left, with their class
   still on it.

   Rows that belong to My class navigate back to it with ?tab=; Articles
   and Listening navigate to each other; a different class keeps you on the
   page you are on. Same tab throughout.
   ================================================================== */
(function (VW) {
  if (!VW) return;

  const IC = {
    work: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 14l2 2 4-4"/>',
    articles: '<path d="M4 5.2A2.2 2.2 0 0 1 6.2 3H18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6.2A2.2 2.2 0 0 0 4 21z"/><path d="M8 7.5h7"/>',
    listening: '<rect x="2" y="5" width="15" height="14" rx="2"/><path d="M22 7l-5 4 5 4z" fill="currentColor" stroke="none"/>',
    vocab: '<path d="M4 7V5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-2"/><path d="M4 7h9v10H4z"/>',
    rank: '<path d="M6 20v-8M12 20V4M18 20v-6"/>',
    who: '<path d="M16 20v-1.5a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4V20"/><circle cx="9.5" cy="7.5" r="3.5"/><path d="M21 20v-1.5a4 4 0 0 0-3-3.87"/><path d="M16.5 4.13a4 4 0 0 1 0 6.74"/>',
    chat: '<path d="M20 14a2 2 0 0 1-2 2H8l-4 4V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/>'
  };
  /* key, label, where it goes. 'mat' is My class's own name for the
     vocabulary pane, so the tab it asks for keeps that name. */
  const ROWS = [
    ['work', 'Work', 'class:work'],
    ['articles', 'Articles', 'page:articles.html'],
    ['listening', 'Listening', 'page:listening.html'],
    ['vocab', 'Vocabulary', 'class:mat'],
    ['rank', 'Ranking', 'class:rank'],
    ['who', 'Classmates', 'class:who'],
    ['chat', 'Chat', 'class:chat']
  ];

  /* the graduation cap My class marks each of your classes with */
  const CAP = '<path d="M3 9l9-4 9 4-9 4z"/><path d="M7 11.6V16c0 1 2.2 2.4 5 2.4s5-1.4 5-2.4v-4.4"/>';

  function svg(body) {
    return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" ' +
      'stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + body + '</svg>';
  }
  const esc = function (x) {
    return String(x == null ? '' : x).replace(/[<>&"]/g, function (c) {
      return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c];
    });
  };
  /* switching class keeps you on the page you are on, exactly as switching
     class inside My class keeps you on the pane you are on */
  function samePage(classId) {
    const f = (location.pathname.split('/').pop() || 'articles.html');
    return f + '?class=' + encodeURIComponent(classId);
  }

  function hrefFor(target, classId) {
    const q = 'class=' + encodeURIComponent(classId);
    if (target.slice(0, 5) === 'page:') return target.slice(5) + '?' + q;
    return 'my-class.html?' + q + '&tab=' + target.slice(6);
  }

  /* Mount the rail into a sidebar this page already owns.
       side  — the <aside> element (.art-side / .ls-side)
       here  — which row is the page you are on ('articles' | 'listening')
       classId — the class everything is scoped to
     Only the middle is replaced: the brand row at the top and the foot at
     the bottom are the page's own and stay exactly as they were, which is
     what keeps the three pages looking like one. */
  VW.classNav = function (opts) {
    opts = opts || {};
    const side = opts.side, classId = opts.classId, here = opts.here;
    if (!side || !classId) return;
    if (side.querySelector('.cn-rail')) return side.querySelector('#clsNav');   // already mounted

    /* Everything between the brand and the foot is this page's own library
       menu — All articles, Saved, Videos, Transcript. Inside a class it means
       nothing, so it is hidden rather than deleted: the page's own code still
       reads those buttons and their counters, and it should keep working
       untouched rather than needing a class-mode branch of its own. */
    Array.prototype.slice.call(side.children).forEach(function (el) {
      if (el.classList.contains('side-brand') || el.classList.contains('side-foot')) return;
      el.style.display = 'none';
    });

    /* The brand says what this column IS, and it is the class menu — the same
       words My class uses. It is not the class's name: the class's name is a
       row in Your classes below, where it can also be switched. */
    const brand = side.querySelector('.side-brand b');
    if (brand) { brand.textContent = 'My class'; brand.classList.add('cn-ready'); }

    const nav = document.createElement('div');
    nav.className = 'cn-rail';
    nav.innerHTML =
      '<div class="side-lbl">Your classes</div>' +
      '<nav class="side-nav" id="clsSwitch"></nav>' +
      '<div class="side-lbl">This class</div>' +
      '<nav class="side-nav" id="clsNav">' +
        ROWS.map(function (r) {
          return '<button type="button" class="side-item' + (r[0] === here ? ' on' : '') + '" ' +
            'data-cn="' + r[0] + '"><span>' + svg(IC[r[0]]) + '<span class="nm">' + r[1] + '</span></span>' +
            '<span class="ct" data-ct="' + r[0] + '"></span></button>';
        }).join('') +
      '</nav>';
    const foot = side.querySelector('.side-foot');
    side.insertBefore(nav, foot);

    side.querySelectorAll('[data-cn]').forEach(function (b) {
      const row = ROWS.filter(function (r) { return r[0] === b.dataset.cn; })[0];
      b.addEventListener('click', function () {
        if (b.classList.contains('on')) return;   // already here
        location.href = hrefFor(row[2], classId);
      });
    });

    /* Your classes — the same switcher My class shows, so a student in two
       classes can move between them without going back first. */
    const sw = side.querySelector('#clsSwitch');
    (VW.ready || Promise.resolve())
      .then(function () { return VW.klass.mine(); })
      .then(function (r) {
        const list = Array.isArray(r) ? r : (r && r.rows) || [];
        if (!sw || !list.length) return;
        sw.innerHTML = list.map(function (c) {
          return '<button type="button" class="side-item' + (c.id === classId ? ' on' : '') + '" ' +
            'data-cls="' + esc(c.id) + '" title="' + esc(c.name) + '">' +
            '<span>' + svg(CAP) + '<span class="nm">' + esc(c.name) + '</span></span>' +
            (c.level ? '<span class="ct">' + esc(c.level) + '</span>' : '') + '</button>';
        }).join('');
        sw.querySelectorAll('[data-cls]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.dataset.cls !== classId) location.href = samePage(b.dataset.cls);
          });
        });
      }).catch(function () {});

    return side.querySelector('#clsNav');
  };

  /* ---- mount, now, not after the app boots ---------------------------
     This file is a blocking script sitting below the sidebar markup, so the
     rail can be in place before the browser paints anything. Doing it from
     inside VW.boot() instead meant the page's own menu — All articles, Saved,
     Videos — was painted first and visibly swapped a moment later. That blink
     is what this removes; the class list fills in afterwards because only it
     needs the server. */
  (function selfMount() {
    let classId = '';
    try {
      const v = new URLSearchParams(location.search).get('class') || '';
      if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) classId = v;
    } catch (e) { return; }
    if (!classId) return;
    const art = document.getElementById('artSide');
    const ls = document.getElementById('lsSide');
    const side = art || ls;
    if (!side) return;   // some other page: nothing to mount into
    VW.classNav({ side: side, classId: classId, here: art ? 'articles' : 'listening' });
  })();

  /* Counts next to Articles and Listening, from the one call My class makes.
     Rows with nothing to count stay bare rather than showing a zero. */
  VW.classNavCounts = function (side, counts) {
    if (!side || !counts) return;
    Object.keys(counts).forEach(function (k) {
      const el = side.querySelector('[data-ct="' + k + '"]');
      if (el) el.textContent = counts[k] ? String(counts[k]) : '';
    });
  };
})(window.VW);
