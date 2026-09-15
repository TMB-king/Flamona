"use client";
/* Flamona · Speaking — data layer.
   Ported 1:1 from legacy vw.js (VW.speakingQuota / speakingLog / geminiToken /
   VW.mock* helpers). Same RPCs, same edge functions, same storage bucket, so the
   Next app talks to the exact same backend rows as the legacy pages. */
import { supabase } from "./supabase/client";
import { invokeEdge } from "./edge";
import type { MockSet } from "./mock-questions";

/* ---------------- types (server payloads) ---------------- */

export interface SpeakingQuota {
  ok: boolean;
  /** seconds of speaking left this week */
  remaining?: number;
  plan?: string;
  owner?: boolean;
  /** feature not enabled for this account at all */
  owner_only?: boolean;
  classroom?: boolean;
}

export interface MockQuota {
  ok: boolean;
  can_start?: boolean;
  used_today?: boolean;
}

export interface TranscriptTurn {
  role: "user" | "ai";
  text: string;
}

export interface MockIssue {
  quote?: string;
  said?: string;
  better?: string;
  corrected?: string;
  why?: string;
  rule?: string;
}

export interface MockCriterion {
  band?: number | null;
  summary?: string;
  strengths?: string[];
  issues?: MockIssue[];
}

export interface MockVocabWord {
  word?: string;
  pos?: string;
  cefr?: string;
  meaning?: string;
  uz?: string;
  ipa?: string;
  examples?: { en?: string; uz?: string }[];
  tip?: string;
}

export interface MockFeedbackReport {
  overall?: number;
  criteria?: {
    fluency?: MockCriterion;
    lexical?: MockCriterion;
    grammar?: MockCriterion;
    pronunciation?: MockCriterion;
  };
  vocab_notes?: {
    overused?: string[];
    unnatural?: { said?: string; better?: string }[];
    good?: (MockVocabWord | string)[];
    suggested?: (MockVocabWord | string)[];
  };
  top_mistakes?: MockIssue[];
  next_steps?: string[];
  examiner_comment?: string;
}

export interface MockScores {
  overall?: number | null;
  fluency?: number | null;
  lexical?: number | null;
  grammar?: number | null;
  pronunciation?: number | null;
}

/** Question set snapshot stored with a mock (subset of MockSet). */
export interface MockQuestions {
  id?: string;
  part1?: MockSet["part1"];
  part2?: MockSet["part2"];
  part3?: MockSet["part3"];
}

export interface MockRow {
  id: string;
  created_at: string;
  status?: string;
  duration_secs?: number | null;
  part2_topic?: string | null;
  scores?: MockScores | null;
  feedback?: MockFeedbackReport | null;
  transcript?: TranscriptTurn[] | null;
  questions?: MockQuestions | null;
  recording_path?: string | null;
  recording_expires_at?: string | null;
}

export interface MockFeedbackResult {
  ok?: boolean;
  cached?: boolean;
  scores?: MockScores;
  feedback?: MockFeedbackReport;
  error?: string;
  model?: string;
}

const MOCK_COLS =
  "id, created_at, status, duration_secs, part2_topic, scores, feedback, transcript, questions, recording_path, recording_expires_at";
const RECORDINGS_BUCKET = "mock-recordings";

/* ---------------- speaking quota (server-enforced minute limits) ---------------- */

export async function speakingQuota(): Promise<SpeakingQuota | null> {
  try {
    const r = await supabase().rpc("speaking_quota");
    if (r.error) return null;
    return (r.data as SpeakingQuota) || null;
  } catch {
    return null;
  }
}

export async function speakingLog(seconds: number): Promise<unknown> {
  try {
    const r = await supabase().rpc("speaking_log", { p_seconds: Math.max(0, Math.round(seconds || 0)) });
    if (r.error) return null;
    return r.data ?? null;
  } catch {
    return null;
  }
}

/** One-use ephemeral Gemini Live token — the real API key stays server-side. */
export async function geminiToken(opts?: { mode?: "mock" }): Promise<{ token?: string; name?: string; remaining?: number } | null> {
  const { data } = await invokeEdge<{ token?: string; name?: string; remaining?: number }>(
    "gemini_token",
    opts && opts.mode === "mock" ? { mode: "mock" } : {}
  );
  return data || null;
}

/** Admin-written "about the project" prompt tail (rpc get_project_prompt). */
export async function projectPrompt(): Promise<string> {
  try {
    const { data } = await supabase().rpc("get_project_prompt");
    return String(data || "").trim();
  } catch {
    return "";
  }
}

/* ---------------- speaking mock exam (1 per day, Claude-graded) ---------------- */

export async function mockQuota(): Promise<MockQuota | null> {
  try {
    const r = await supabase().rpc("mock_quota");
    if (r.error) return null;
    return (r.data as MockQuota) || null;
  } catch {
    return null;
  }
}

export async function mockStart(topic?: string | null): Promise<{ ok: boolean; id?: string; error?: string }> {
  try {
    const r = await supabase().rpc("mock_start", { p_topic: topic || null });
    if (r.error) return { ok: false, error: r.error.message };
    return (r.data as { ok: boolean; id?: string; error?: string }) || { ok: false };
  } catch (e) {
    return { ok: false, error: String(e) };
  }
}

export async function mockFinish(id: string, secs: number, transcript: TranscriptTurn[] | null): Promise<unknown> {
  try {
    const r = await supabase().rpc("mock_finish", {
      p_id: id,
      p_secs: Math.max(0, Math.round(secs || 0)),
      p_transcript: transcript || null,
    });
    if (r.error) return null;
    return r.data ?? null;
  } catch {
    return null;
  }
}

/** Grade a finished mock via the mock_feedback edge function (Claude + optional Gemini audio pass). */
export async function mockFeedback(
  id: string,
  transcript: TranscriptTurn[],
  secs: number,
  questions?: MockQuestions | null,
  force?: boolean
): Promise<MockFeedbackResult> {
  const body: Record<string, unknown> = {
    mock_id: id,
    transcript: transcript || [],
    duration_secs: Math.round(secs || 0),
  };
  if (questions) body.questions = questions;
  if (force) body.force = true;
  const { data, error } = await invokeEdge<MockFeedbackResult>("mock_feedback", body);
  if (error) return { error };
  return data || { error: "failed" };
}

export async function mockList(): Promise<MockRow[]> {
  try {
    const r = await supabase()
      .from("speaking_mocks")
      .select(MOCK_COLS)
      .in("status", ["done"])
      .order("created_at", { ascending: false })
      .limit(30);
    if (r.error) return [];
    return (r.data as MockRow[]) || [];
  } catch {
    return [];
  }
}

export async function mockGet(id: string): Promise<MockRow | null> {
  try {
    const r = await supabase().from("speaking_mocks").select(MOCK_COLS).eq("id", id).single();
    if (r.error) return null;
    return (r.data as MockRow) || null;
  } catch {
    return null;
  }
}

export async function mockDelete(id: string): Promise<boolean> {
  try {
    const sb = supabase();
    const row = await sb.from("speaking_mocks").select("recording_path").eq("id", id).single();
    const p = (row.data as { recording_path?: string } | null)?.recording_path;
    if (p) {
      try { await sb.storage.from(RECORDINGS_BUCKET).remove([p]); } catch {}
    }
    const r = await sb.from("speaking_mocks").delete().eq("id", id);
    return !r.error;
  } catch {
    return false;
  }
}

export async function mockDeleteRecording(id: string, path?: string | null): Promise<boolean> {
  try {
    const sb = supabase();
    if (path) {
      try { await sb.storage.from(RECORDINGS_BUCKET).remove([path]); } catch {}
    }
    const r = await sb.rpc("mock_delete_recording", { p_id: id });
    return !r.error;
  } catch {
    return false;
  }
}

export async function mockUploadRecording(id: string, blob: Blob): Promise<string | null> {
  try {
    const sb = supabase();
    const u = await sb.auth.getUser();
    const uid = u.data.user?.id;
    if (!uid) return null;
    const path = `${uid}/${id}.webm`;
    const up = await sb.storage.from(RECORDINGS_BUCKET).upload(path, blob, { contentType: "audio/webm", upsert: true });
    if (up.error) return null;
    const r = await sb.rpc("mock_set_recording", { p_id: id, p_path: path });
    if (r.error) return null;
    return path;
  } catch {
    return null;
  }
}

export async function mockRecordingUrl(path: string): Promise<string | null> {
  try {
    const r = await supabase().storage.from(RECORDINGS_BUCKET).createSignedUrl(path, 3600);
    if (r.error) return null;
    return r.data?.signedUrl || null;
  } catch {
    return null;
  }
}

/* ---------------- shared band formatting ---------------- */

export function bandNum(b: unknown): number | null {
  const n = Number(b);
  return b == null || isNaN(n) ? null : Math.round(n * 2) / 2;
}
export function bandFmt(b: unknown): string {
  const n = bandNum(b);
  return n == null ? "—" : n.toFixed(1);
}
/** red (<5) / amber (5–5.5) / green (6+) — same thresholds as the legacy overlay */
export function bandTone(b: unknown): "lo" | "mid" | "hi" | "" {
  const n = bandNum(b);
  if (n == null) return "";
  return n < 5 ? "lo" : n < 6 ? "mid" : "hi";
}

export const CRIT_ORDER = ["fluency", "lexical", "grammar", "pronunciation"] as const;
export type CritKey = (typeof CRIT_ORDER)[number];
export const CRIT_NAMES: Record<CritKey, string> = {
  fluency: "Fluency & Coherence",
  lexical: "Lexical Resource",
  grammar: "Grammatical Range & Accuracy",
  pronunciation: "Pronunciation",
};

export function fmtClock(ms: number): string {
  const s = Math.floor(ms / 1000);
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}
