/* Flamona — shared helpers for the content scripts.
   No npm dependencies: plain Node 18+ (global fetch) and the PostgREST endpoint. */

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const CONTENT_DIR = join(ROOT, 'content');
export const BLOB_KEY = 'all';

/* ---------- the shape of the vocabulary ----------------------------------
   content_blob.data = {
     SERIES: [ { n, id, title, level, words, available } ],
     BOOK1: { id, title, level, units: [ { id, n, name, subtitle, words: [...] } ] },
     BOOK5: ..., BOOK6: ..., BOOKSAT: ..., DESTINATION: (different shape)
   }
   One file per top-level key lives in content/: SERIES.json, BOOK1.json, ...
   ------------------------------------------------------------------------ */

// key in the blob -> book id used by the app  (DESTINATION has its own shape)
export const BOOK_KEYS = {
  BOOK1: 'book1',
  BOOK2: 'book2',
  BOOK3: 'book3',
  BOOK4: 'book4',
  BOOK5: 'book5',
  BOOK6: 'book6',
  BOOKSAT: 'satmath',
};

// per-book authoring rules the validator enforces
export const BOOK_RULES = {
  book1: { prefix: 'b1', units: 30, perUnit: 20, cefr: ['A1', 'A2'] },
  book2: { prefix: 'b2', units: 30, perUnit: 20, cefr: ['A1', 'A2', 'B1'] },
  book3: { prefix: 'b3', units: 30, perUnit: 20, cefr: ['A2', 'B1'] },
  book4: { prefix: 'b4', units: 30, perUnit: 20, cefr: ['A2', 'B1', 'B2'] },
  book5: { prefix: 'b5', units: 30, perUnit: 20, cefr: ['B1', 'B2', 'C1'] },
  book6: { prefix: 'b6', units: 30, perUnit: 20, cefr: ['B2', 'C1', 'C2'] },
  satmath: { prefix: 'satmu', units: 10, perUnit: 15, cefr: ['SAT'] },
};

export const POS_VALUES = [
  'noun', 'verb', 'adjective', 'adverb', 'preposition', 'pronoun',
  'conjunction', 'determiner', 'interjection', 'phrasal verb', 'collocation', 'idiom',
];

// every field a word must carry, in the order they are written
export const WORD_FIELDS = [
  'id', 'word', 'pos', 'cefr', 'pron',
  'en', 'uz', 'simpleEn', 'simpleUz', 'exEn', 'exUz',
];

// fields data-loader.js re-derives at runtime — they must NOT be stored
export const FORBIDDEN_WORD_FIELDS = ['unitId', 'unitN', 'unitName', 'bookId'];

/* ---------- text checks -------------------------------------------------- */

export const CYRILLIC = /[Ѐ-ӿ]/;
// the app folds these away when searching, so the stored text must use only U+0027
export const BAD_APOSTROPHE = /[‘’ʻʼ`´]/;

/** crude English stem so "abandoned" still matches the headword "abandon" */
export function stem(w) {
  return String(w).toLowerCase().trim()
    .replace(/(ies|ied)$/, 'i')
    .replace(/(ing|ed|es|s)$/, '')
    .replace(/([a-z])\1$/, '$1');
}

export function exampleUsesWord(word, sentence) {
  const s = String(sentence).toLowerCase();
  const parts = String(word).toLowerCase().split(/\s+/);
  return parts.every((p) => s.includes(stem(p)) || s.includes(p));
}

/* ---------- files -------------------------------------------------------- */

export function loadLocal() {
  const out = {};
  if (!existsSync(CONTENT_DIR)) return out;
  for (const f of readdirSync(CONTENT_DIR)) {
    if (!f.endsWith('.json')) continue;
    const key = f.replace(/\.json$/, '');
    try {
      out[key] = JSON.parse(readFileSync(join(CONTENT_DIR, f), 'utf8'));
    } catch (e) {
      throw new Error(`content/${f} is not valid JSON: ${e.message}`);
    }
  }
  return out;
}

/* ---------- supabase ----------------------------------------------------- */

export function env() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error('Set SUPABASE_URL (https://<ref>.supabase.co)');
  if (!key) throw new Error('Set SERVICE_ROLE_KEY (Supabase → Project Settings → API → service_role)');
  return { url: url.replace(/\/+$/, ''), key };
}

async function rest(path, init = {}) {
  const { url, key } = env();
  const r = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      ...(init.headers || {}),
    },
  });
  const text = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${r.statusText} — ${text.slice(0, 400)}`);
  return text ? JSON.parse(text) : null;
}

export async function fetchBlob(key = BLOB_KEY) {
  const rows = await rest(`content_blob?key=eq.${encodeURIComponent(key)}&select=data`);
  if (!rows || !rows.length) throw new Error(`content_blob has no row with key='${key}'`);
  return rows[0].data;
}

export async function writeBlob(data, key = BLOB_KEY) {
  await rest('content_blob?on_conflict=key', {
    method: 'POST',
    headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify([{ key, data, updated_at: new Date().toISOString() }]),
  });
}

export async function backupBlob() {
  const stamp = new Date().toISOString().slice(0, 19).replace(/[-:T]/g, '');
  const data = await fetchBlob();
  await writeBlob(data, `backup_${stamp}`);
  return `backup_${stamp}`;
}

/* ---------- pretty output ------------------------------------------------ */

export const c = {
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
};
