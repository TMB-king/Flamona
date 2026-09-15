#!/usr/bin/env node
/* Flamona — publish content/ into content_blob.
   Validates first, backs up first, and refuses to shrink the corpus by accident.

     node scripts/push-content.mjs --dry     # show the diff, write nothing
     node scripts/push-content.mjs           # validate → backup → write

   Layout written (see supabase-functions/content/index.ts):
     manifest      SERIES + per-book meta + a version per book   (~2 KB)
     book:<id>     one row per book                              (book1 … satmath, dest-b1)
     all           the old single blob — still written so browsers running the
                   previous data-loader.js keep working. Drop it once every
                   client has picked up the per-book loader.

   A book's version is bumped only when its content actually changed; the client
   caches per book and re-downloads only what moved. */

import { spawnSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadLocal, fetchBlob, writeBlob, backupBlob, BOOK_KEYS, c } from './content-lib.mjs';

const dry = process.argv.includes('--dry');
const force = process.argv.includes('--force');
const here = dirname(fileURLToPath(import.meta.url));

/* ---------- 1. validate ---------- */
const v = spawnSync(process.execPath, [join(here, 'validate-content.mjs')], { stdio: 'inherit' });
if (v.status !== 0) {
  console.error(c.red('Validation failed — nothing was written.'));
  process.exit(1);
}

/* ---------- 2. diff against what is live ---------- */
const local = loadLocal();
const live = await fetchBlob().catch(() => ({}));
const liveManifest = await fetchBlob('manifest').catch(() => null);

const countWords = (b) => (Array.isArray(b?.units)
  ? b.units.reduce((a, u) => a + (u.words || []).length, 0) : 0);

console.log(c.bold('Changes'));
let shrinks = 0;
const changed = [];

for (const key of Object.keys(BOOK_KEYS)) {
  const before = countWords(live[key]);
  const after = countWords(local[key]);
  const same = JSON.stringify(live[key]) === JSON.stringify(local[key]);
  if (same) continue;
  changed.push(key);
  const delta = after - before;
  if (delta < 0) shrinks++;
  const sign = delta > 0 ? `+${delta}` : delta < 0 ? String(delta) : '~';
  const line = `  ${key.padEnd(12)} ${String(before).padStart(5)} → ${String(after).padStart(5)}  ${sign}`;
  console.log(delta < 0 ? c.red(line) : delta > 0 ? c.green(line) : c.dim(line));
}
if (local.DESTINATION && JSON.stringify(live.DESTINATION) !== JSON.stringify(local.DESTINATION)) {
  changed.push('DESTINATION');
  console.log(c.dim('  DESTINATION  changed'));
}
if (JSON.stringify(live.SERIES) !== JSON.stringify(local.SERIES)) console.log(c.dim('  SERIES       changed'));
for (const key of Object.keys(live)) {
  if (!(key in local)) { console.log(c.red(`  ${key.padEnd(12)} would be DELETED`)); shrinks++; }
}
if (!changed.length) console.log(c.dim('  (no book changed)'));

/* ---------- 3. build the manifest ---------- */
const prevBooks = liveManifest?.books || {};
const books = {};
for (const [key, value] of Object.entries(local)) {
  if (key === 'SERIES' || !value?.id) continue;
  const prev = prevBooks[value.id];
  const moved = JSON.stringify(live[key]) !== JSON.stringify(value);
  books[value.id] = {
    id: value.id,
    title: value.title || '',
    level: value.level || '',
    units: Array.isArray(value.units) ? value.units.length : 0,
    words: countWords(value),
    v: moved ? ((prev?.v || 0) + 1) : (prev?.v || 1),
  };
}
const manifest = {
  v: (liveManifest?.v || 0) + (changed.length ? 1 : 0) || 1,
  series: local.SERIES || [],
  books,
};

const bytes = Buffer.byteLength(JSON.stringify(local));
const biggest = Object.entries(local)
  .map(([k, val]) => [k, Buffer.byteLength(JSON.stringify(val))])
  .sort((a, b) => b[1] - a[1])[0];

console.log('');
console.log(`  whole library  ${(Buffer.byteLength(JSON.stringify(live)) / 1024).toFixed(0)} KB → ${c.bold((bytes / 1024).toFixed(0) + ' KB')}`);
console.log(`  largest single book: ${biggest[0]} ${c.bold((biggest[1] / 1024).toFixed(0) + ' KB')} ${c.dim('← what a reader actually downloads')}`);
console.log(`  manifest ${(Buffer.byteLength(JSON.stringify(manifest)) / 1024).toFixed(1)} KB`);

if (shrinks && !force) {
  console.error('');
  console.error(c.red(`${shrinks} book(s) would lose content. Re-run with --force if that is intended.`));
  process.exit(1);
}

if (dry) {
  console.log('');
  console.log(c.dim('  version bumps: ' + Object.values(books).map((b) => `${b.id} v${b.v}`).join(', ')));
  console.log(c.dim('--dry: nothing written.'));
  process.exit(0);
}

/* ---------- 4. backup, then write ---------- */
const backup = await backupBlob();
console.log('');
console.log(c.dim(`  backup saved as content_blob key='${backup}'`));

for (const [key, value] of Object.entries(local)) {
  if (key === 'SERIES' || !value?.id) continue;
  await writeBlob(value, 'book:' + value.id);
  const mark = changed.includes(key) ? c.green(`v${books[value.id].v}`) : c.dim(`v${books[value.id].v}`);
  console.log(`  book:${value.id}`.padEnd(24) + mark);
}
await writeBlob(manifest, 'manifest');
console.log('  manifest'.padEnd(24) + c.green(`v${manifest.v}`));

await writeBlob(local);   // transition copy for clients on the old loader
console.log('  all'.padEnd(24) + c.dim('legacy copy'));

console.log('');
console.log(c.green('  Published.'));
console.log(c.dim('  Readers pick up a changed book on their next page view — the manifest is'));
console.log(c.dim('  ~2 KB, so the version check costs nothing and only moved books re-download.'));
