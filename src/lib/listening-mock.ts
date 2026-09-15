"use client";
/* The Listening paper.

   Deliberately the same shapes as lib/reading.ts — a question is a question,
   and every component that draws one already knows this form. What differs is
   what a paper is made of: one audio file and four sections instead of three
   passages, and its own raw-to-band table on the server. */
import { supabase, hasSupabase } from "./supabase/client";
import type { QType, Question, Breakdown } from "./reading";

export type { QType, Question, Breakdown };

export interface Section { n: string; title: string; blurb?: string }
export interface TranscriptPart { n: string; lines: string[] }

export interface Paper {
  id: number; slug: string; title: string; kind: string; minutes: number;
  audio_url: string; sections: Section[]; questions: Question[];
}

export interface StartResult {
  ok: boolean; error?: string;
  attempt?: string;
  /** one part on its own: where in the recording it starts and stops */
  part?: string | null; audio_from?: number | null; audio_to?: number | null;
  /** the server's clock, not the device's */
  deadline?: string; now?: string;
  answers?: Record<string, string>;
  test?: Paper;
}

export interface Result {
  ok: boolean; error?: string; already?: boolean;
  raw?: number; band?: number;
  /** questions marked (40 for a whole paper, 10 for one part) */
  total?: number;
  part?: string | null;
  answers?: Record<string, string>;
  marks?: Record<string, boolean>;
  by_type?: Record<string, Breakdown>;
  by_section?: Record<string, Breakdown>;
  questions?: Question[];
  transcript?: TranscriptPart[];
  sections?: Section[];
  title?: string;
}

export interface TestCard {
  id: number; slug: string; title: string; kind: string;
  series: string; ord: number; minutes: number;
  sections: Section[]; questions: number;
  best: number | null; attempts: number; open: string | null;
  /** the recording has part markers, so single parts can be sat */
  has_parts?: boolean;
  parts?: Record<string, PartStat>;
}
export interface PartStat { attempts: number; best: number | null; open: boolean }

export interface HistoryRow {
  id: string; test: string; slug: string; finished_at: string;
  part?: string | null;
  raw: number; band: number; minutes: number;
  by_type: Record<string, Breakdown>;
  by_section: Record<string, Breakdown>;
}

/* ---------------- calls ---------------- */

export async function listTests(): Promise<TestCard[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase().rpc("listening_list");
    if (error || !Array.isArray(data)) return [];
    return data as TestCard[];
  } catch { return []; }
}

export async function startTest(slug: string, part?: string | null): Promise<StartResult> {
  if (!hasSupabase) return { ok: false, error: "offline" };
  try {
    const { data, error } = await supabase().rpc("listening_start", { p_slug: slug, p_part: part || null });
    if (error) return { ok: false, error: error.message };
    return (data || { ok: false, error: "failed" }) as StartResult;
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "failed" }; }
}

export async function saveAnswers(attempt: string, answers: Record<string, string>): Promise<void> {
  if (!hasSupabase) return;
  try { await supabase().rpc("listening_save", { p_attempt: attempt, p_answers: answers }); }
  catch { /* the next save will carry it */ }
}

export async function submitTest(attempt: string, answers: Record<string, string>): Promise<Result> {
  if (!hasSupabase) return { ok: false, error: "offline" };
  try {
    const { data, error } = await supabase().rpc("listening_submit", { p_attempt: attempt, p_answers: answers });
    if (error) return { ok: false, error: error.message };
    return (data || { ok: false, error: "failed" }) as Result;
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "failed" }; }
}

export async function listeningHistory(limit = 30): Promise<HistoryRow[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase().rpc("listening_history", { p_limit: limit });
    if (error || !Array.isArray(data)) return [];
    return data as HistoryRow[];
  } catch { return []; }
}

/* ---------------- shaping ---------------- */

export interface Group {
  key: string; group: string; instruction: string; type: QType;
  options?: string[]; items: Question[];
}

/** The questions of one section, gathered back into the groups they were set in. */
export function groupsFor(qs: Question[], section: string): Group[] {
  const out: Group[] = [];
  for (const q of qs) {
    if (String(q.passage) !== String(section)) continue;
    const last = out[out.length - 1];
    if (last && last.group === q.group) { last.items.push(q); continue; }
    out.push({
      key: `${section}-${q.group}-${q.n}`,
      group: q.group, instruction: q.instruction, type: q.type,
      options: q.options, items: [q],
    });
  }
  return out;
}

export const clockText = (secs: number) => {
  const s = Math.max(0, Math.round(secs));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
};
