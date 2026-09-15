#!/usr/bin/env node
/* Flamona — download the live vocabulary into content/, one file per book.
   This makes the DB row reviewable in git. Run it before editing anything.

     SUPABASE_URL=https://semarhsupmrtsxnckdfp.supabase.co \
     SERVICE_ROLE_KEY=... \
     node scripts/pull-content.mjs

   Windows PowerShell:
     $env:SUPABASE_URL="https://semarhsupmrtsxnckdfp.supabase.co"
     $env:SERVICE_ROLE_KEY="<service_role key>"
     node scripts/pull-content.mjs
*/

import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fetchBlob, CONTENT_DIR, c } from './content-lib.mjs';

const key = process.argv[2] || 'all';
const blob = await fetchBlob(key);

mkdirSync(CONTENT_DIR, { recursive: true });

let total = 0;
for (const [name, value] of Object.entries(blob)) {
  const file = join(CONTENT_DIR, `${name}.json`);
  const json = JSON.stringify(value, null, 2) + '\n';
  writeFileSync(file, json, 'utf8');
  total += json.length;
  const words = Array.isArray(value?.units)
    ? value.units.reduce((a, u) => a + (u.words || []).length, 0)
    : null;
  console.log(
    `  content/${name}.json`.padEnd(30),
    `${(json.length / 1024).toFixed(0)} KB`.padStart(8),
    words != null ? c.dim(`  ${value.units.length} units · ${words} words`) : '',
  );
}

console.log('');
console.log(c.green(`Pulled content_blob key='${key}' — ${(total / 1024).toFixed(0)} KB into content/`));
