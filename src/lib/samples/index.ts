"use client";
/* ============================================================
   Writing · Samples — the index, and the small amount of state
   the feature keeps.

   Twenty worked answers: ten Task 1, ten Task 2, half at band 7
   and half at band 8. Everything here is static — no network, no
   waiting — so the shelf opens instantly and works offline.

   The only state is the typing record: for each sample, the best
   words per minute and the best accuracy the learner has reached
   in the rewriting drill. It lives in the browser.
   ============================================================ */
import { TASK1 } from "./task1";
import { TASK2 } from "./task2";
import { strip, countWords } from "./markup";
import type { Sample } from "./types";

export * from "./types";
export { parseLine, strip, countWords } from "./markup";
export type { Token } from "./markup";

export const SAMPLES: Sample[] = [...TASK1, ...TASK2].map((s) => ({
  ...s,
  words: s.paras.reduce((a, p) => a + countWords(strip(p.text)), 0),
}));

export const byId = (id: string) => SAMPLES.find((s) => s.id === id) || null;

/** The clean essay, paragraph by paragraph — what the drill types against. */
export const plainParas = (s: Sample) => s.paras.map((p) => strip(p.text));
export const plainText = (s: Sample) => plainParas(s).join("\n\n");

/* ---------------------------------------------------------- records */
export interface TypeRecord { wpm: number; acc: number; at: number; runs: number }
const KEY = "fl_sample_type";

type Store = Record<string, TypeRecord>;
const read = (): Store => {
  if (typeof window === "undefined") return {};
  try { return JSON.parse(localStorage.getItem(KEY) || "{}") as Store; } catch { return {}; }
};
const write = (s: Store) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode */ } };

export const allRecords = read;
export const recordOf = (id: string): TypeRecord | null => read()[id] || null;

/** Keep the best run, but always bump the counter and the date. */
export function saveRun(id: string, wpm: number, acc: number): TypeRecord {
  const s = read();
  const prev = s[id];
  const next: TypeRecord = {
    wpm: Math.max(Math.round(wpm), prev?.wpm || 0),
    acc: Math.max(Math.round(acc), prev?.acc || 0),
    at: Date.now(),
    runs: (prev?.runs || 0) + 1,
  };
  s[id] = next;
  write(s);
  return next;
}

/** XP is paid once per sample, and only for a run that was actually accurate. */
const XP_KEY = "fl_sample_xp";
export function claimXp(id: string, acc: number): number {
  if (acc < 92) return 0;
  if (typeof window === "undefined") return 0;
  try {
    const paid = new Set<string>(JSON.parse(localStorage.getItem(XP_KEY) || "[]") as string[]);
    if (paid.has(id)) return 0;
    paid.add(id);
    localStorage.setItem(XP_KEY, JSON.stringify([...paid]));
    return 15;
  } catch { return 0; }
}
