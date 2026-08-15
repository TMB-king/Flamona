/* Flamona — content loader.
   The vocabulary is no longer shipped as public static files. It comes from the
   gated `content` edge function (server checks trial / paid plan via auth.uid()).
   A local cache keeps returning, entitled users instant; the static files are
   only a transition fallback and are removed once the server path is proven. */
(function () {
  var VW = (window.VW = window.VW || {});
  var CKEY = 'vw_content_v2';

  /* Rebuild the same global structures the old data-core/book1/destination files produced. */
  function applyContent(c) {
    if (!c || !c.BOOK5) return false;
    VW.BOOK5 = c.BOOK5; VW.BOOK6 = c.BOOK6; VW.BOOK1 = c.BOOK1; VW.BOOKSAT = c.BOOKSAT;
    VW.SERIES = c.SERIES;
    VW.BOOKS = { book5: c.BOOK5, book6: c.BOOK6, book1: c.BOOK1, satmath: c.BOOKSAT };
    VW.ALL_WORDS = [c.BOOK5, c.BOOK6, c.BOOK1, c.BOOKSAT].filter(Boolean).flatMap(function (b) {
      return b.units.flatMap(function (u) {
        return u.words.map(function (w) { return Object.assign({}, w, { unitId: u.id, unitName: u.name, unitN: u.n, bookId: b.id }); });
      });
    });
    var D = c.DESTINATION;
    if (D) {
      var STAGES = [
        { key: 'vocab', label: 'Topic vocabulary' },
        { key: 'phrasal', label: 'Phrasal verbs' },
        { key: 'prepositional', label: 'Prepositional phrases' },
        { key: 'formation', label: 'Word formation' },
        { key: 'patterns', label: 'Word patterns' }
      ];
      VW.DESTINATION = {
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
    VW.hasContent = true;
    return true;
  }
  VW.applyContent = applyContent;

  /* apply the cached copy synchronously so returning, entitled users render instantly */
  try { var cached = localStorage.getItem(CKEY); if (cached) applyContent(JSON.parse(cached)); } catch (e) {}

  /* fetch the gated content (sb = the supabase client created in vw.js) */
  VW.fetchContent = async function (sb) {
    try {
      var r = await sb.functions.invoke('content', { body: {} });
      var d = r && r.data;
      if (d && d.gated) { try { localStorage.removeItem(CKEY); } catch (e) {} VW.hasContent = false; VW.contentGated = true; return 'gated'; }
      if (d && d.content && d.content.BOOK5) { VW.contentLimited = !!d.limited; applyContent(d.content); try { localStorage.setItem(CKEY, JSON.stringify(d.content)); } catch (e) {} return 'ok'; }
    } catch (e) { /* server unreachable — entitled users keep working from their cached copy */ }
    return VW.hasContent ? 'cache' : 'empty';
  };
})();
