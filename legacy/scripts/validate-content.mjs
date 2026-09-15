#!/usr/bin/env node
/* Flamona — content validator.
   Checks every book in content/ against the rules the app relies on.
   Nothing reaches content_blob until this exits 0.

     node scripts/validate-content.mjs            # validate content/
     node scripts/validate-content.mjs --remote   # validate what is live in the DB
     node scripts/validate-content.mjs BOOK2      # just one book

   ERROR = breaks the app or a user's saved progress. Blocks the push.
   WARN  = quality problem worth fixing. Does not block. */

import {
  loadLocal, fetchBlob, BOOK_KEYS, BOOK_RULES, POS_VALUES, WORD_FIELDS,
  FORBIDDEN_WORD_FIELDS, CYRILLIC, BAD_APOSTROPHE, exampleUsesWord, c,
} from './content-lib.mjs';

const args = process.argv.slice(2);
const remote = args.includes('--remote');
const only = args.filter((a) => !a.startsWith('--')).map((a) => a.toUpperCase());

const errors = [];
const warns = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warns.push(`${where}: ${msg}`);

/* ------------------------------------------------------------------ */

function checkWord(w, { bookKey, bookId, rules, unit, index, seenWords, seenIds }) {
  const where = `${bookKey} ${unit.id}-${index + 1}`;

  if (!w || typeof w !== 'object') { err(where, 'not an object'); return; }

  const expectedId = `${unit.id}-${index + 1}`;
  if (w.id !== expectedId) err(where, `id is "${w.id}", expected "${expectedId}"`);
  if (seenIds.has(w.id)) err(where, `duplicate id "${w.id}"`);
  seenIds.add(w.id);

  for (const f of WORD_FIELDS) {
    if (f === 'pron') continue;               // checked as a warning below
    const v = w[f];
    if (typeof v !== 'string' || !v.trim()) err(where, `missing or empty "${f}"`);
  }
  for (const f of FORBIDDEN_WORD_FIELDS) {
    if (f in w) err(where, `"${f}" must not be stored — data-loader.js adds it at runtime`);
  }
  for (const f of Object.keys(w)) {
    if (!WORD_FIELDS.includes(f) && !FORBIDDEN_WORD_FIELDS.includes(f)) {
      warn(where, `unknown field "${f}"`);
    }
  }

  const word = String(w.word || '').trim();
  if (word !== w.word) err(where, 'word has leading/trailing whitespace');
  if (word) {
    const key = word.toLowerCase();
    // A headword twice inside ONE book is our mistake and breaks study/review.
    // Across books it is usually the source series repeating itself (Essential
    // Words reuses a handful of headwords between levels) — worth knowing, not
    // worth blocking a faithful word list over.
    const seen = seenWords.get(key);
    if (seen) {
      if (seen.startsWith(`${bookId} `)) err(where, `"${word}" already appears in ${seen}`);
      else warn(where, `"${word}" also appears in ${seen} (repeated in the source series)`);
    } else seenWords.set(key, `${bookId} ${unit.id}`);
  }

  if (w.pos && !POS_VALUES.includes(w.pos)) err(where, `pos "${w.pos}" is not in the allowed list`);
  if (w.cefr && !rules.cefr.includes(w.cefr)) {
    warn(where, `cefr "${w.cefr}" is outside ${bookId}'s range (${rules.cefr.join('/')})`);
  }

  if (!w.pron) warn(where, 'no IPA in "pron"');
  else if (!/^\/.*\/$/.test(w.pron)) warn(where, `pron "${w.pron}" is not wrapped in slashes`);

  // Uzbek text: latin script only, one apostrophe character
  for (const f of ['uz', 'simpleUz', 'exUz']) {
    const v = w[f];
    if (typeof v !== 'string') continue;
    if (CYRILLIC.test(v)) err(where, `"${f}" contains Cyrillic characters`);
    if (BAD_APOSTROPHE.test(v)) err(where, `"${f}" uses a curly apostrophe — use ' (U+0027)`);
  }
  for (const f of ['en', 'simpleEn', 'exEn', 'word']) {
    if (typeof w[f] === 'string' && BAD_APOSTROPHE.test(w[f])) {
      err(where, `"${f}" uses a curly apostrophe — use ' (U+0027)`);
    }
  }

  // the example has to actually use the word
  if (w.exEn && word && !exampleUsesWord(word, w.exEn)) {
    err(where, `exEn does not use "${word}": "${w.exEn}"`);
  }
  if (w.exEn && !/[.!?]$/.test(w.exEn.trim())) warn(where, 'exEn does not end with punctuation');
  if (w.exUz && !/[.!?]$/.test(w.exUz.trim())) warn(where, 'exUz does not end with punctuation');

  // the flashcard back must be shorter than the full definition
  if (w.simpleEn && w.en && w.simpleEn.length >= w.en.length) {
    warn(where, 'simpleEn is not shorter than en');
  }
  if (w.en && w.en.split(/\s+/).length > 18) warn(where, 'en is longer than 18 words');
  if (w.simpleUz && w.simpleUz.split(/\s+/).length > 5) warn(where, 'simpleUz is longer than 5 words');
}

function checkBook(bookKey, book, seenWords) {
  const bookId = BOOK_KEYS[bookKey];
  const rules = BOOK_RULES[bookId];
  if (!rules) { warn(bookKey, 'no rules defined — skipped'); return; }

  if (book.id !== bookId) err(bookKey, `book.id is "${book.id}", expected "${bookId}"`);
  if (!book.title) err(bookKey, 'missing title');
  if (!book.level) err(bookKey, 'missing level');
  if (!Array.isArray(book.units)) { err(bookKey, 'units is not an array'); return; }

  if (book.units.length !== rules.units) {
    warn(bookKey, `${book.units.length}/${rules.units} units — incomplete`);
  }

  const seenIds = new Set();
  const seenUnitIds = new Set();

  book.units.forEach((unit, ui) => {
    const where = `${bookKey} unit[${ui}]`;
    const n = ui + 1;
    const expectedUnitId = `${rules.prefix}u${n}`;

    if (unit.id !== expectedUnitId) err(where, `id is "${unit.id}", expected "${expectedUnitId}"`);
    if (seenUnitIds.has(unit.id)) err(where, `duplicate unit id "${unit.id}"`);
    seenUnitIds.add(unit.id);

    if (unit.n !== n) err(where, `n is ${unit.n}, expected ${n}`);
    if (unit.name !== `Unit ${n}`) warn(where, `name is "${unit.name}", expected "Unit ${n}"`);
    if (!unit.subtitle) err(where, 'missing subtitle (shown as the unit name in study.html)');

    if (!Array.isArray(unit.words)) { err(where, 'words is not an array'); return; }
    if (unit.words.length !== rules.perUnit) {
      err(where, `${unit.words.length} words, expected ${rules.perUnit}`);
    }

    unit.words.forEach((w, i) => {
      checkWord(w, { bookKey, bookId, rules, unit, index: i, seenWords, seenIds });
    });
  });
}

function checkSeries(series, blob) {
  if (!Array.isArray(series)) { err('SERIES', 'not an array'); return; }
  for (const s of series) {
    const key = Object.keys(BOOK_KEYS).find((k) => BOOK_KEYS[k] === s.id);
    if (!key) continue;
    const book = blob[key];
    const actual = book && Array.isArray(book.units)
      ? book.units.reduce((a, u) => a + (u.words || []).length, 0)
      : 0;
    if (s.words !== actual) {
      err('SERIES', `${s.id}: words is ${s.words} but the book holds ${actual}`);
    }
    if (s.available && actual === 0) {
      err('SERIES', `${s.id}: available:true but the book is empty`);
    }
    const rules = BOOK_RULES[s.id];
    if (s.available && rules && actual < rules.units * rules.perUnit) {
      warn('SERIES', `${s.id}: available:true while incomplete (${actual}/${rules.units * rules.perUnit})`);
    }
  }
}

/* ------------------------------------------------------------------ */

const blob = remote ? await fetchBlob() : loadLocal();
if (!Object.keys(blob).length) {
  console.error(c.red('content/ is empty — run scripts/pull-content.mjs first.'));
  process.exit(1);
}

const seenWords = new Map();           // headword -> where, across the whole corpus
const books = Object.keys(BOOK_KEYS).filter((k) => blob[k] && (!only.length || only.includes(k)));

for (const key of books) checkBook(key, blob[key], seenWords);
if (blob.SERIES && !only.length) checkSeries(blob.SERIES, blob);

/* ---------- report ---------- */

const totalWords = books.reduce((a, k) => {
  const b = blob[k];
  return a + (Array.isArray(b.units) ? b.units.reduce((s, u) => s + (u.words || []).length, 0) : 0);
}, 0);
const bytes = Buffer.byteLength(JSON.stringify(blob));

console.log('');
console.log(c.bold(`${books.length} book(s), ${totalWords} words, ${(bytes / 1024).toFixed(0)} KB of JSON`));
if (bytes > 1_200_000) {
  console.log(c.yellow(`  ! ${(bytes / 1048576).toFixed(2)} MB — a single blob this size will not survive localStorage. Split delivery per book.`));
}
console.log('');

for (const w of warns) console.log(`${c.yellow('WARN')}  ${w}`);
if (warns.length) console.log('');
for (const e of errors) console.log(`${c.red('ERROR')} ${e}`);

console.log('');
if (errors.length) {
  console.log(c.red(`${errors.length} error(s), ${warns.length} warning(s) — not safe to push.`));
  process.exit(1);
}
console.log(c.green(`OK — 0 errors, ${warns.length} warning(s).`));
