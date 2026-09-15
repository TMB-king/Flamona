"use client";
/* IELTS Writing — data layer.
   Two tasks, sixty minutes, the clock on the server. Handing in stores the
   scripts; the band comes from the writing_grade edge function, which reads
   the attempt back and marks both tasks on the four criteria. */
import { supabase, hasSupabase } from "./supabase/client";
import { invokeEdge } from "./edge";

export interface Figure { svg?: string; caption?: string; data?: string }
export interface Task { n: string; title: string; prompt: string; minutes?: number; min_words?: number; figure?: Figure }
export interface Paper { id: number; slug: string; title: string; kind: string; minutes: number; tasks: Task[] }

export interface StartResult {
  ok: boolean; error?: string; attempt?: string; deadline?: string; now?: string;
  answers?: Record<string, string>; test?: Paper;
}

export interface Criterion { band: number; summary: string; strengths: string[]; issues: { quote: string; better: string; why: string }[] }
export interface TaskReport {
  band: number; word_count: number;
  criteria: { task: Criterion; cohesion: Criterion; lexical: Criterion; grammar: Criterion };
  top_mistakes: { quote: string; corrected: string; rule: string }[];
  upgrades: { wrote: string; better: string; why: string }[];
  model_answer: string; next_steps: string[]; examiner_comment: string;
}
export interface Scores {
  overall: number;
  task1: { band: number; task: number; cohesion: number; lexical: number; grammar: number; words: number } | null;
  task2: { band: number; task: number; cohesion: number; lexical: number; grammar: number; words: number } | null;
}
export interface Result {
  ok: boolean; error?: string; attempt?: string; status?: string; band?: number | null;
  answers?: Record<string, string>; scores?: Scores | null;
  feedback?: { task1: TaskReport | null; task2: TaskReport | null; examiner?: string; model?: string } | null;
  title?: string; tasks?: Task[]; slug?: string;
}

export interface TestCard {
  id: number; slug: string; title: string; kind: string; level: string | null; series: string; ord: number;
  minutes: number; tasks: { n: string; title: string }[];
  best: number | null; attempts: number; open: string | null;
}
export interface HistoryRow { id: string; test: string; slug: string; finished_at: string; band: number | null; status: string; minutes: number; scores?: Scores | null }

export async function listTests(): Promise<TestCard[]> {
  if (!hasSupabase) return [];
  try { const { data, error } = await supabase().rpc("writing_list"); return error || !Array.isArray(data) ? [] : (data as TestCard[]); }
  catch { return []; }
}
export async function startTest(slug: string): Promise<StartResult> {
  if (!hasSupabase) return { ok: false, error: "offline" };
  try {
    const { data, error } = await supabase().rpc("writing_start", { p_slug: slug });
    if (error) return { ok: false, error: error.message };
    return (data || { ok: false, error: "failed" }) as StartResult;
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "failed" }; }
}
export async function saveAnswers(attempt: string, answers: Record<string, string>): Promise<void> {
  if (!hasSupabase) return;
  try { await supabase().rpc("writing_save", { p_attempt: attempt, p_answers: answers }); } catch { /* next save carries it */ }
}
export async function submitTest(attempt: string, answers: Record<string, string>): Promise<Result> {
  if (!hasSupabase) return { ok: false, error: "offline" };
  try {
    const { data, error } = await supabase().rpc("writing_submit", { p_attempt: attempt, p_answers: answers });
    if (error) return { ok: false, error: error.message };
    return (data || { ok: false, error: "failed" }) as Result;
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "failed" }; }
}
/** Ask the examiner for the band. Slow — a minute is normal. */
export async function gradeAttempt(attempt: string): Promise<{ ok: boolean; error?: string }> {
  try {
    const { data, error } = await invokeEdge("writing_grade", { attempt_id: attempt });
    if (error) return { ok: false, error };
    const d = (data || {}) as { ok?: boolean; error?: string };
    return d.ok ? { ok: true } : { ok: false, error: d.error || "failed" };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "failed" }; }
}
export async function fetchResult(attempt: string): Promise<Result> {
  if (!hasSupabase) return { ok: false, error: "offline" };
  try {
    const { data, error } = await supabase().rpc("writing_result", { p_attempt: attempt });
    if (error) return { ok: false, error: error.message };
    return (data || { ok: false, error: "failed" }) as Result;
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "failed" }; }
}
export async function writingHistory(limit = 30): Promise<HistoryRow[]> {
  if (!hasSupabase) return [];
  try { const { data, error } = await supabase().rpc("writing_history", { p_limit: limit }); return error || !Array.isArray(data) ? [] : (data as HistoryRow[]); }
  catch { return []; }
}

export const wordCount = (s: string) => s.trim() ? s.trim().split(/\s+/).length : 0;
