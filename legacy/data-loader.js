/* Flamona — content loader (v2, per-book).
   The vocabulary is gated: it comes from the `content` edge function, which checks
   the user's plan via auth.uid() and trims free accounts to the first units.

   WHY PER-BOOK: the loader used to fetch the entire library in one response and keep
   it in localStorage under `vw_content_v2`. With Essential 1–6 that is ~1.65 MB of
   JSON — and browsers store strings as UTF-16, so ~3.3 MB against a 5 MB origin
   quota (less on iOS). setItem then throws, the catch swallows it, and every page
   load re-downloads the whole library. So now:

     manifest   ~1.6 KB   SERIES + per-book meta + a version per book
     book:<id>  one row    fetched only when the user actually needs that book

   Cache keys:  vw_manifest = {v, m}   ·   vw_bk_<id> = {v, lim, b}   ·   vw_books = [ids]
   The old vw_content_v2 key is deleted on first run to give the quota back. */
(function () {
  var VW = (window.VW = window.VW || {});

  var MKEY = 'vw_manifest';
  var BKEY = function (id) { return 'vw_bk_' + id; };
  var HINT = 'vw_books';          // which books this user has touched
  var LEGACY = 'vw_content_v2';   // the old single-blob cache

  var manifest = null;            // { v, series, books: { id: {id,title,level,units,words,v} } }
  var books = {};                 // id -> book object
  // The library is free for everyone now, so the server always answers
  // limited:false. The flag is still cached per book and compared on boot so a
  // browser holding a trimmed 2-unit copy from the old gate re-fetches it once.
  var limited = false;

  /* ---------- localStorage helpers ------------------------------------- */

  function get(k) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }

  /* Writing a book can hit the quota. Drop the books this user is not currently
     using and try once more, so the active book always wins the space. */
  function put(k, val) {
    var s;
    try { s = JSON.stringify(val); } catch (e) { return false; }
    try { localStorage.setItem(k, s); return true; } catch (e) {}
    try {
      var keep = neededIds();
      for (var i = localStorage.length - 1; i >= 0; i--) {
        var key = localStorage.key(i);
        if (!key || key.indexOf('vw_bk_') !== 0 || key === k) continue;
        if (keep.indexOf(key.slice(6)) < 0) localStorage.removeItem(key);
      }
      localStorage.setItem(k, s);
      return true;
    } catch (e2) { return false; }
  }

  /* ---------- which books does this user need? ------------------------- */

  /** 'b5u1-12' -> 'book5', 'satmu1-1' -> 'satmath' */
  function bookOfWordId(id) {
    if (typeof id !== 'string') return null;
    if (id.indexOf('satmu') === 0) return 'satmath';
    var m = /^b(\d+)u/.exec(id);
    return m ? 'book' + m[1] : null;
  }
  VW.bookOfWordId = bookOfWordId;

  function activeId() {
    // study.html?book=book2 wins: the page asks for that book after we have already
    // decided what to load, so read the URL here rather than loading the wrong one.
    try {
      var q = new URLSearchParams(location.search).get('book');
      if (q && /^[a-z0-9-]+$/.test(q)) return q;
    } catch (e) {}
    try { return localStorage.getItem('vw_active') || localStorage.getItem('vw_book') || 'book6'; }
    catch (e) { return 'book6'; }
  }

  /** current page file name, with or without the .html (vercel.json sets cleanUrls) */
  function pageName() {
    try {
      return (location.pathname.split('/').pop() || 'index').toLowerCase().replace(/\.html$/, '');
    } catch (e) { return ''; }
  }

  /** the active book, plus every book this user has progress in */
  function neededIds() {
    var out = [activeId()];
    // library.html draws the Destination shelf and destination.html *is* that book,
    // so both need it loaded even when the active book is an Essential one.
    var page = pageName();
    if (page === 'library' || page === 'destination') out.push('dest-b1');
    var hint = get(HINT);
    if (Array.isArray(hint)) hint.forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); });
    return out.filter(function (id, i, a) { return !!id && a.indexOf(id) === i; });
  }

  /** read the user's progress (available only after hydrate) for referenced books */
  function progressIds() {
    var out = [];
    var st = VW.state;
    if (!st) return out;
    ['bookmarks', 'srs', 'studied'].forEach(function (field) {
      var obj = st[field];
      if (!obj || typeof obj !== 'object') return;
      for (var id in obj) {
        if (!Object.prototype.hasOwnProperty.call(obj, id)) continue;
        var b = bookOfWordId(id);
        if (b && out.indexOf(b) < 0) out.push(b);
      }
    });
    return out;
  }

  /* ---------- build the globals the rest of the app reads -------------- */

  var STAGES = [
    { key: 'vocab', label: 'Topic vocabulary' },
    { key: 'phrasal', label: 'Phrasal verbs' },
    { key: 'prepositional', label: 'Prepositional phrases' },
    { key: 'formation', label: 'Word formation' },
    { key: 'patterns', label: 'Word patterns' }
  ];

  function buildDestination(D) {
    if (!D) return null;
    return {
      id: D.id, title: D.title, subtitle: D.subtitle, level: D.level, stages: STAGES, units: D.units,
      unit: function (id) { return D.units.find(function (u) { return u.id === id; }) || D.units[0]; },
      count: function (u) {
        if (!u) return 0;
        var pc = u.patterns ? (u.patterns.adjectives.length + u.patterns.verbs.length + u.patterns.nouns.length) : 0;
        return u.vocab.length + u.phrasal.length + u.prepositional.length + u.formation.length + pc;
      },
      items: function (u, key) {
        if (!u) return [];
        if (key === 'vocab') return u.vocab.map(function (w) { return w.word; });
        if (key === 'phrasal') return u.phrasal.map(function (w) { return w.v; });
        if (key === 'prepositional') return u.prepositional.map(function (w) { return w.p; });
        if (key === 'formation') return u.formation.map(function (w) { return w.root; });
        if (key === 'patterns') return u.patterns.adjectives.concat(u.patterns.verbs, u.patterns.nouns).map(function (x) { return x.p; });
        return [];
      },
      learned: function (u) {
        if (!u) return 0;
        var self = this, n = 0;
        ['vocab', 'phrasal', 'prepositional', 'formation', 'patterns'].forEach(function (k) {
          var set; try { set = JSON.parse(localStorage.getItem('vw_destlearned_' + u.id + '_' + k) || '[]'); } catch (e) { set = []; }
          n += self.items(u, k).filter(function (t) { return set.indexOf(t) >= 0; }).length;
        });
        return n;
      }
    };
  }

  /** Re-derive VW.BOOKS / VW.ALL_WORDS / VW.SERIES from whatever is loaded. */
  function rebuild() {
    VW.SERIES = (manifest && manifest.series) || VW.SERIES || [];
    VW.MANIFEST = manifest;

    var essential = {};
    Object.keys(books).forEach(function (id) { if (id !== 'dest-b1') essential[id] = books[id]; });
    VW.BOOKS = essential;

    VW.BOOK1 = essential.book1; VW.BOOK2 = essential.book2; VW.BOOK3 = essential.book3;
    VW.BOOK4 = essential.book4; VW.BOOK5 = essential.book5; VW.BOOK6 = essential.book6;
    VW.BOOKSAT = essential.satmath;

    VW.ALL_WORDS = Object.keys(essential).map(function (id) { return essential[id]; })
      .filter(Boolean)
      .reduce(function (acc, b) {
        (b.units || []).forEach(function (u) {
          (u.words || []).forEach(function (w) {
            acc.push(Object.assign({}, w, { unitId: u.id, unitName: u.name, unitN: u.n, bookId: b.id }));
          });
        });
        return acc;
      }, []);

    if (books['dest-b1']) VW.DESTINATION = buildDestination(books['dest-b1']);

    VW.contentLimited = limited;
    VW.loadedBooks = Object.keys(books);
    // Destination is a book too: a user sitting on destination.html has content
    // even though it contributes nothing to ALL_WORDS.
    VW.hasContent = !!(VW.SERIES && VW.SERIES.length && (VW.ALL_WORDS.length || books['dest-b1']));
    return VW.hasContent;
  }

  /** Back-compat: some older code may still hand us a whole {BOOK5,...} blob. */
  VW.applyContent = function (c) {
    if (!c) return false;
    if (c.SERIES) manifest = { v: 0, series: c.SERIES, books: {} };
    ['BOOK1', 'BOOK2', 'BOOK3', 'BOOK4', 'BOOK5', 'BOOK6', 'BOOKSAT', 'DESTINATION'].forEach(function (k) {
      var b = c[k];
      if (b && b.id) books[b.id] = b;
    });
    return rebuild();
  };

  /* ---------- synchronous boot from cache ------------------------------ */

  del(LEGACY);   // reclaim up to ~1.5 MB from the old single-blob cache

  (function bootFromCache() {
    var m = get(MKEY);
    if (m && m.m) manifest = m.m;
    neededIds().forEach(function (id) {
      var c = get(BKEY(id));
      if (c && c.b) books[id] = c.b;
    });
    if (manifest) rebuild();
    // library.html draws its Destination shelf once, at boot. If that book is not
    // cached yet, report "no content" so vw.js waits for the network instead of
    // painting a library with the shelf missing.
    var page = pageName();
    if (VW.hasContent && (page === 'library' || page === 'destination') && !books['dest-b1']) {
      VW.hasContent = false;
    }
  })();

  /* ---------- network ---------------------------------------------------- */

  function invoke(sb, body) {
    return sb.functions.invoke('content', { body: body }).then(function (r) {
      if (r && r.error) throw r.error;
      return (r && r.data) || null;
    });
  }

  function cachedVersion(id) { var c = get(BKEY(id)); return c && typeof c.v === 'number' ? c.v : -1; }
  function cachedLimited(id) { var c = get(BKEY(id)); return c ? !!c.lim : null; }

  /** Fetch one book unless the cached copy is already at the manifest's version. */
  function loadBook(sb, id, force) {
    var want = manifest && manifest.books && manifest.books[id] ? manifest.books[id].v : null;
    var haveV = cachedVersion(id);
    var haveL = cachedLimited(id);
    if (!force && books[id] && want !== null && haveV === want && haveL === limited) {
      return Promise.resolve(books[id]);
    }
    return invoke(sb, { book: id }).then(function (d) {
      if (!d || !d.book) return null;
      books[id] = d.book;
      limited = !!d.limited;
      put(BKEY(id), { v: typeof d.v === 'number' ? d.v : (want || 1), lim: limited, b: d.book });
      return d.book;
    }).catch(function () { return books[id] || null; });
  }

  /** Public: make sure a book is in memory (used when the user switches books). */
  VW.ensureBook = function (sb, id) {
    if (!id) return Promise.resolve(null);
    // No short-circuit on books[id]: a copy cached under the old 2-unit gate is
    // in memory but stale. loadBook() returns it untouched when the version and
    // the limited flag both still match, and re-fetches when they do not.
    return loadBook(sb || VW.sb, id).then(function (b) { rebuild(); rememberBooks(); return b; });
  };

  function rememberBooks() {
    var ids = Object.keys(books).filter(function (id) { return id !== 'dest-b1'; });
    put(HINT, ids.slice(0, 8));
  }

  /* ---------- the entry point vw.js awaits ----------------------------- */

  VW.fetchContent = async function (sb) {
    try {
      var d = await invoke(sb, { manifest: true });
      if (d && d.gated) {
        for (var i = localStorage.length - 1; i >= 0; i--) {
          var k = localStorage.key(i);
          if (k && (k.indexOf('vw_bk_') === 0 || k === MKEY)) del(k);
        }
        books = {}; manifest = null;
        VW.hasContent = false; VW.contentGated = true;
        return 'gated';
      }
      if (!d || !d.manifest) return VW.hasContent ? 'cache' : 'empty';

      manifest = d.manifest;
      limited = !!d.limited;
      put(MKEY, { v: manifest.v, m: manifest });

      var ids = neededIds().filter(function (id) { return manifest.books && manifest.books[id]; });
      if (!ids.length) ids = ['book6'];
      await Promise.all(ids.map(function (id) { return loadBook(sb, id); }));

      rebuild();
      rememberBooks();
      return VW.hasContent ? 'ok' : 'empty';
    } catch (e) {
      /* server unreachable — entitled users keep working from their cached copy */
      return VW.hasContent ? 'cache' : 'empty';
    }
  };

  /* ---------- after hydrate, pick up books the user has progress in ----- */

  var pulledProgress = false;
  document.addEventListener('vw:hydrated', function () {
    if (pulledProgress) return;
    var want = progressIds().filter(function (id) {
      return !books[id] && manifest && manifest.books && manifest.books[id];
    });
    if (!want.length) { pulledProgress = true; rememberBooks(); return; }
    pulledProgress = true;
    Promise.all(want.map(function (id) { return loadBook(VW.sb, id); })).then(function () {
      rebuild();
      rememberBooks();
      // Saved / Review resolve word ids against ALL_WORDS — let them redraw.
      document.dispatchEvent(new Event('vw:content'));
    });
  });
})();
