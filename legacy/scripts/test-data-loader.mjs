#!/usr/bin/env node
/* Flamona — headless test for data-loader.js.
   Fakes localStorage / document / location and a `content` edge function, then
   checks that the loader fetches only the books it needs, caches them per book,
   boots from cache with no network, and picks up extra books after hydrate.

     node scripts/test-data-loader.mjs */

import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = readFileSync(join(ROOT, 'data-loader.js'), 'utf8');

let failures = 0;
const ok = (cond, label) => {
  console.log(`${cond ? '  \x1b[32m✓\x1b[0m' : '  \x1b[31m✗\x1b[0m'} ${label}`);
  if (!cond) failures++;
};

/* ---------- fixtures ---------- */

const mkBook = (id, units, per = 20) => ({
  id,
  title: id.toUpperCase(),
  level: 'X',
  units: Array.from({ length: units }, (_, u) => ({
    id: `b${id.replace('book', '')}u${u + 1}`,
    n: u + 1,
    name: `Unit ${u + 1}`,
    subtitle: 'Theme',
    words: Array.from({ length: per }, (_, i) => ({
      id: `b${id.replace('book', '')}u${u + 1}-${i + 1}`,
      word: `${id}w${u}_${i}`,
      pos: 'noun', cefr: 'B1', pron: '/x/',
      en: 'def', uz: 'tarif', simpleEn: 's', simpleUz: 'q',
      exEn: 'ex', exUz: 'misol',
    })),
  })),
});

const DB = {
  manifest: {
    v: 1,
    series: [
      { n: 1, id: 'book1', title: 'Book 1', words: 600, available: true },
      { n: 5, id: 'book5', title: 'Book 5', words: 600, available: true },
      { n: 6, id: 'book6', title: 'Book 6', words: 600, available: true },
    ],
    books: {
      book1: { id: 'book1', title: 'Book 1', level: 'A1', units: 30, words: 600, v: 1 },
      book5: { id: 'book5', title: 'Book 5', level: 'B2', units: 30, words: 600, v: 1 },
      book6: { id: 'book6', title: 'Book 6', level: 'C1', units: 30, words: 600, v: 1 },
      'dest-b1': { id: 'dest-b1', title: 'Destination B1', level: 'B1', units: 13, words: 0, v: 1 },
    },
  },
  books: { book1: mkBook('book1', 30), book5: mkBook('book5', 30), book6: mkBook('book6', 30) },
};

/* ---------- fake browser ---------- */

function makeEnv({ store = {}, quota = 5_000_000, search = '' } = {}) {
  const calls = [];
  const listeners = {};

  const localStorage = {
    _d: store,
    get length() { return Object.keys(this._d).length; },
    key(i) { return Object.keys(this._d)[i] ?? null; },
    getItem(k) { return Object.prototype.hasOwnProperty.call(this._d, k) ? this._d[k] : null; },
    removeItem(k) { delete this._d[k]; },
    setItem(k, v) {
      const size = Object.entries(this._d).reduce((a, [kk, vv]) => a + (kk === k ? 0 : kk.length + vv.length), 0);
      if ((size + k.length + v.length) * 2 > quota) throw new Error('QuotaExceededError');
      this._d[k] = String(v);
    },
  };

  const document = {
    addEventListener(t, fn) { (listeners[t] = listeners[t] || []).push(fn); },
    dispatchEvent(e) { (listeners[e.type] || []).forEach((fn) => fn(e)); return true; },
  };

  const sb = {
    functions: {
      invoke(name, { body }) {
        calls.push(body);
        if (body.manifest) return Promise.resolve({ data: { gated: false, limited: false, freeUnits: 2, manifest: DB.manifest } });
        if (body.book) {
          const b = DB.books[body.book];
          return Promise.resolve({ data: { gated: false, book: b || null, v: DB.manifest.books[body.book]?.v ?? 1 } });
        }
        return Promise.resolve({ data: null });
      },
    },
  };

  const win = { VW: { sb } };
  const ctx = vm.createContext({
    window: win, localStorage, document, location: { search },
    URLSearchParams, Event: class { constructor(t) { this.type = t; } },
    console, Promise, Object, Array, JSON, RegExp, Error, setTimeout,
  });
  vm.runInContext(SRC, ctx);
  return { VW: win.VW, calls, localStorage, document, sb, store: localStorage._d };
}

const bytesIn = (store) => Object.entries(store).reduce((a, [k, v]) => a + (k.length + v.length) * 2, 0);

/* ---------- 1. cold start ---------- */
console.log('\n\x1b[1mCold start (no cache, active book = book6)\x1b[0m');
{
  const e = makeEnv();
  const r = await e.VW.fetchContent(e.sb);
  ok(r === 'ok', `fetchContent → "${r}"`);
  ok(e.calls.length === 2, `2 requests, not 1 big one (${e.calls.map((c) => c.book || 'manifest').join(', ')})`);
  ok(e.calls[1].book === 'book6', 'fetched only the active book');
  ok(e.VW.ALL_WORDS.length === 600, `ALL_WORDS = ${e.VW.ALL_WORDS.length}`);
  ok(e.VW.ALL_WORDS[0].bookId === 'book6' && e.VW.ALL_WORDS[0].unitId === 'b6u1', 'unitId/bookId re-derived at runtime');
  ok(e.VW.SERIES.length === 3, 'SERIES from the manifest');
  ok(!!e.store['vw_bk_book6'] && !!e.store['vw_manifest'], 'cached per book');
  ok(!e.store['vw_content_v2'], 'legacy single-blob cache removed');
  console.log(`  \x1b[2mlocalStorage: ${(bytesIn(e.store) / 1024).toFixed(0)} KB\x1b[0m`);
}

/* ---------- 2. warm start ---------- */
console.log('\n\x1b[1mWarm start (cache present)\x1b[0m');
{
  const first = makeEnv();
  await first.VW.fetchContent(first.sb);
  const e = makeEnv({ store: { ...first.store } });
  ok(e.VW.hasContent === true, 'content available synchronously, before any network');
  ok(e.VW.ALL_WORDS.length === 600, 'ALL_WORDS built from cache at parse time');
  await e.VW.fetchContent(e.sb);
  ok(e.calls.filter((c) => c.book).length === 0, 'no book re-downloaded — version matched');
}

/* ---------- 3. stale version ---------- */
console.log('\n\x1b[1mA book was republished (version bump)\x1b[0m');
{
  const first = makeEnv();
  await first.VW.fetchContent(first.sb);
  DB.manifest.books.book6.v = 2;
  const e = makeEnv({ store: { ...first.store } });
  await e.VW.fetchContent(e.sb);
  ok(e.calls.some((c) => c.book === 'book6'), 'stale book re-fetched');
  ok(JSON.parse(e.store['vw_bk_book6']).v === 2, 'cache stamped with the new version');
  DB.manifest.books.book6.v = 1;
}

/* ---------- 4. progress in another book ---------- */
console.log('\n\x1b[1mUser has saved words in Book 1 (arrives after hydrate)\x1b[0m');
{
  const e = makeEnv();
  await e.VW.fetchContent(e.sb);
  ok(!e.VW.BOOKS.book1, 'book1 not loaded yet');
  e.VW.state = { bookmarks: { 'b1u3-19': true }, srs: {}, studied: {} };
  let redrew = false;
  e.document.addEventListener('vw:content', () => { redrew = true; });
  e.document.dispatchEvent({ type: 'vw:hydrated' });
  await new Promise((r) => setTimeout(r, 20));
  ok(!!e.VW.BOOKS.book1, 'book1 pulled in because the user has progress in it');
  ok(!!e.VW.ALL_WORDS.find((w) => w.id === 'b1u3-19'), 'the saved word now resolves via wordById');
  ok(redrew, 'vw:content fired so Saved / Review redraw');
}

/* ---------- 5. ?book= in the URL ---------- */
console.log('\n\x1b[1mstudy.html?book=book1\x1b[0m');
{
  const e = makeEnv({ search: '?book=book1&unit=b1u4' });
  await e.VW.fetchContent(e.sb);
  ok(e.calls.some((c) => c.book === 'book1'), 'loads the book the URL asks for, not the stored one');
  ok(!!e.VW.BOOKS.book1, 'book1 is in VW.BOOKS before study.js boots');
}

/* ---------- 6. quota pressure ---------- */
console.log('\n\x1b[1mlocalStorage quota is tight\x1b[0m');
{
  const e = makeEnv({ quota: 900_000 });     // room for roughly one book
  await e.VW.fetchContent(e.sb);
  e.VW.state = { bookmarks: { 'b1u1-1': true }, srs: {}, studied: {} };
  e.document.dispatchEvent({ type: 'vw:hydrated' });
  await new Promise((r) => setTimeout(r, 20));
  ok(!!e.VW.BOOKS.book6 && !!e.VW.BOOKS.book1, 'both books usable in memory');
  ok(bytesIn(e.store) * 1 <= 900_000, `cache stayed under quota (${(bytesIn(e.store) / 1024).toFixed(0)} KB)`);
  console.log('  \x1b[2mthe old loader would have thrown here and cached nothing\x1b[0m');
}

/* ---------- 7. offline ---------- */
console.log('\n\x1b[1mServer unreachable\x1b[0m');
{
  const first = makeEnv();
  await first.VW.fetchContent(first.sb);
  const e = makeEnv({ store: { ...first.store } });
  e.sb.functions.invoke = () => Promise.reject(new Error('offline'));
  const r = await e.VW.fetchContent(e.sb);
  ok(r === 'cache', `fetchContent → "${r}" (keeps working from cache)`);
  ok(e.VW.ALL_WORDS.length === 600, 'vocabulary still present');
}

console.log('');
if (failures) { console.log(`\x1b[31m${failures} check(s) failed.\x1b[0m\n`); process.exit(1); }
console.log('\x1b[32mAll checks passed.\x1b[0m\n');
