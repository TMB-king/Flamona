"use client";
/* ============================================================
   IELTS Academic Reading — data layer.

   Three passages, forty questions, sixty minutes. The clock belongs to
   the server (`deadline`), so closing the tab buys no extra time, and the
   answer key never reaches the browser until the paper has been handed in.

   Backed by:
     - rpc reading_list()                   the papers, with your best band
     - rpc reading_start(slug)              sit down; resumes an open paper
     - rpc reading_save(attempt, answers)   autosave
     - rpc reading_submit(attempt, answers) marked server-side
     - rpc reading_history(limit)           every paper you have handed in
   ============================================================ */
import { supabase, hasSupabase } from "./supabase/client";

/* The eleven types the official format lists, plus `mcm` for the
   choose-several variant of multiple choice. */
export type QType =
  | "tfng" | "ynng" | "mc" | "mcm" | "heading" | "para"
  | "feature" | "ending" | "sentence" | "summary" | "table"
  | "diagram" | "short";

export const TYPE_LABEL: Record<QType, string> = {
  tfng: "True / False / Not Given",
  ynng: "Yes / No / Not Given",
  mc: "Multiple choice",
  mcm: "Choose several",
  heading: "Matching headings",
  para: "Which paragraph",
  feature: "Matching features",
  ending: "Matching sentence endings",
  sentence: "Sentence completion",
  summary: "Summary completion",
  table: "Table completion",
  diagram: "Diagram label completion",
  short: "Short answer",
};

/* The same thirteen names, short enough to sit round a radar or in a narrow
   column without being cut off mid-word. */
export const TYPE_SHORT: Record<QType, string> = {
  tfng: "T / F / NG",
  ynng: "Y / N / NG",
  mc: "Multiple choice",
  mcm: "Choose several",
  heading: "Headings",
  para: "Which paragraph",
  feature: "Features",
  ending: "Endings",
  sentence: "Sentences",
  summary: "Summary",
  table: "Table",
  diagram: "Diagram",
  short: "Short answer",
};

/** Which types are typed in rather than picked. */
export const TYPED: QType[] = ["sentence", "summary", "table", "short", "diagram"];
export const isTyped = (t: string) => (TYPED as string[]).includes(t);

export interface Para { label: string; text: string }
/** A word the passage uses technically, defined for the candidate as the real
    paper does when a text carries specialist vocabulary. */
export interface Gloss { w: string; d: string }
/** A drawing the passage refers to, with numbered callouts a diagram-label
    group fills in. Monochrome SVG, drawn in currentColor. */
export interface Figure { caption?: string; svg: string }
export interface Passage {
  n: string; title: string; subtitle?: string; source_note?: string;
  paras: Para[]; glossary?: Gloss[]; figure?: Figure;
}

export interface Question {
  n: number;
  passage: string;
  type: QType;
  group: string;
  instruction: string;
  prompt?: string;
  options?: string[];
  words?: number;
  /** only present after the paper is marked */
  answer?: string;
  accept?: string[];
  explain?: string;
}

export interface Paper {
  id: number; slug: string; title: string; kind: string; minutes: number;
  passages: Passage[]; questions: Question[];
}

export interface StartResult {
  ok: boolean; error?: string;
  attempt?: string;
  /** the passage sat on its own, or null for the whole paper */
  part?: string | null;
  /** the server's clock, not the device's */
  deadline?: string;
  now?: string;
  answers?: Record<string, string>;
  test?: Paper;
}

export interface Breakdown { right: number; total: number }
export interface Result {
  ok: boolean; error?: string; already?: boolean;
  raw?: number; band?: number;
  /** questions marked (40 for a whole paper, 13–14 for one passage) */
  total?: number;
  part?: string | null;
  answers?: Record<string, string>;
  marks?: Record<string, boolean>;
  by_type?: Record<string, Breakdown>;
  by_passage?: Record<string, Breakdown>;
  questions?: Question[];
  passages?: Passage[];
  title?: string;
}

export interface TestCard {
  id: number; slug: string; title: string; kind: string; level: string | null;
  /** the shelf this paper sits on, and its place on it */
  series: string; ord: number;
  minutes: number; questions: number;
  passages: { n: string; title: string; subtitle?: string }[];
  best: number | null; attempts: number; open: string | null;
  /** single-passage sittings, keyed by passage number */
  parts?: Record<string, PartStat>;
}
export interface PartStat { attempts: number; best: number | null; open: boolean }

export interface HistoryRow {
  id: string; test: string; slug: string; finished_at: string;
  /** set when only one passage was sat */
  part?: string | null;
  raw: number; band: number; minutes: number;
  by_type: Record<string, Breakdown>;
  by_passage: Record<string, Breakdown>;
}

/* ---------------- calls ---------------- */

export async function listTests(): Promise<TestCard[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase().rpc("reading_list");
    if (error || !Array.isArray(data)) return [];
    return data as TestCard[];
  } catch { return []; }
}

export async function startTest(slug: string, part?: string | null): Promise<StartResult> {
  if (!hasSupabase) return { ok: false, error: "offline" };
  try {
    const { data, error } = await supabase().rpc("reading_start", { p_slug: slug, p_part: part || null });
    if (error || !data) return { ok: false, error: error?.message || "failed" };
    return data as StartResult;
  } catch (e) { return { ok: false, error: String(e) }; }
}

export async function saveAnswers(attempt: string, answers: Record<string, string>): Promise<boolean> {
  if (!hasSupabase) return false;
  try {
    const { data } = await supabase().rpc("reading_save", { p_attempt: attempt, p_answers: answers });
    return !!(data as { ok?: boolean })?.ok;
  } catch { return false; }
}

export async function submitTest(attempt: string, answers: Record<string, string>): Promise<Result> {
  if (!hasSupabase) return { ok: false, error: "offline" };
  try {
    const { data, error } = await supabase().rpc("reading_submit", { p_attempt: attempt, p_answers: answers });
    if (error || !data) return { ok: false, error: error?.message || "failed" };
    return data as Result;
  } catch (e) { return { ok: false, error: String(e) }; }
}

export async function readingHistory(limit = 30): Promise<HistoryRow[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase().rpc("reading_history", { p_limit: limit });
    if (error || !Array.isArray(data)) return [];
    return data as HistoryRow[];
  } catch { return []; }
}

/* ---------------- helpers the pages share ---------------- */

/** mm:ss, and the hour when there is one. */
export function clockText(secs: number): string {
  const s = Math.max(0, Math.round(secs));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  const two = (x: number) => String(x).padStart(2, "0");
  return h > 0 ? `${h}:${two(m)}:${two(r)}` : `${two(m)}:${two(r)}`;
}

/** The choices a picked-answer question offers, as [value, label] pairs. */
export function choicesFor(q: Question): [string, string][] {
  if (q.type === "tfng") return [["TRUE", "True"], ["FALSE", "False"], ["NOT GIVEN", "Not Given"]];
  if (q.type === "ynng") return [["YES", "Yes"], ["NO", "No"], ["NOT GIVEN", "Not Given"]];
  if (q.type === "para") return [];  /* the letter is typed, the paragraphs vary */
  const out: [string, string][] = [];
  for (const o of q.options || []) {
    /* options arrive as "A something" or "iv something" — split the label off */
    const m = /^([A-Z]|[ivx]+)[.)]?\s+(.*)$/.exec(o.trim());
    if (m) out.push([m[1], m[2]]);
    else out.push([o.trim(), o.trim()]);
  }
  return out;
}

/** Questions in their groups, in order, for one passage. */
export function groupsFor(qs: Question[], passage: string) {
  const out: { key: string; group: string; instruction: string; type: QType; items: Question[]; options?: string[] }[] = [];
  for (const q of qs.filter((x) => String(x.passage) === String(passage)).sort((a, b) => a.n - b.n)) {
    const last = out[out.length - 1];
    if (last && last.group === q.group && last.type === q.type) last.items.push(q);
    else out.push({ key: `${q.group}·${q.type}·${q.n}`, group: q.group, instruction: q.instruction, type: q.type, items: [q], options: q.options });
  }
  return out;
}

/** The band a raw score converts to — the same table the server uses. */
export function bandFor(raw: number): number {
  const t: [number, number][] = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5],
    [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [1, 2]];
  for (const [n, b] of t) if (raw >= n) return b;
  return 0;
}

/** The papers shelved by series, in the order the shelf runs. */
export function bySeries(tests: TestCard[]): { series: string; items: TestCard[] }[] {
  const out: { series: string; items: TestCard[] }[] = [];
  for (const t of [...tests].sort((a, b) => a.series.localeCompare(b.series) || a.ord - b.ord)) {
    const last = out[out.length - 1];
    if (last && last.series === t.series) last.items.push(t);
    else out.push({ series: t.series, items: [t] });
  }
  return out;
}

/** Which paragraph a matching-headings question belongs to ("Paragraph C" -> "C"). */
export function headingPara(q: Question): string | null {
  const m = /paragraph\s+([A-Z])\b/i.exec(q.prompt || "");
  return m ? m[1].toUpperCase() : null;
}

/** The heading list as [numeral, text] pairs, from a group's options. */
export function headingList(options?: string[]): [string, string][] {
  return (options || []).map((o) => {
    const m = /^\s*([ivxIVX]+)[.)]?\s+(.*)$/.exec(o.trim());
    return m ? [m[1].toLowerCase(), m[2]] as [string, string] : [o.trim(), o.trim()] as [string, string];
  });
}
