"use client";
/* ============================================================
   Flamona AI chat — typed port of the legacy flamona.html logic.

   Everything that talks to the backend lives here, with the
   contracts kept IDENTICAL to legacy:
   - edge function `flamona_chat` (SSE streaming, model choice,
     vision blocks, project context, 402 no_tokens);
   - rpc `ai_token_balance` (Fast weekly, Wise/Genius monthly quotas);
   - table `flamona_chats` — ONE JSONB doc per user
     { chats, projects, curId } (images stripped before save);
   - tables `todos` / `study_plans` (planner proposal Save);
   - rpc `onboarding_get` / `onboarding_save` / `goal_targets_set`
     and table `health_targets` (settings proposal cards).
   ============================================================ */
import { supabase } from "./supabase/client";
import { edgeFetch, readSse } from "./edge";
import { GOALS, METRICS, MARK_LABELS, goalMeta, goalMarks, goalDetailLabel } from "./dashboard";

/* ---------------- models & token tiers ---------------- */

export interface ModelInfo { id: string; name: string; desc: string }
/* The free tier runs on Gemini — it costs us nothing at this volume, and it
   is the model every automatic check (exercises, marking) runs on. Everything
   above Free is Claude. The edge function hides the difference: both answer in
   the same streaming shape, so nothing here has to care which replied — and it
   also picks whichever Gemini is answering fastest right now, which is why this
   id names the tier rather than a version. */
export const FREE_MODEL = "gemini-flash-latest";
export const MODELS: ModelInfo[] = [
  { id: FREE_MODEL, name: "Flamona Free", desc: "Free for everyone — the fastest answers" },
  { id: "claude-sonnet-5", name: "Flamona Fast", desc: "Quick, everyday help" },
  { id: "claude-opus-4-8", name: "Flamona Wise", desc: "Deeper reasoning & nuance" },
  { id: "claude-fable-5", name: "Flamona Genius", desc: "Most powerful — for hard problems" },
];
/** Everything above Free needs a paid plan. */
export const isFreeModel = (id: string) => id === FREE_MODEL;

/* Which models each plan may choose. The token quotas decide how much;
   this decides what appears in the picker at all. */
const PLAN_MODELS: Record<string, string[]> = {
  free:     [FREE_MODEL],
  standard: [FREE_MODEL, "claude-sonnet-5"],
  pro:      [FREE_MODEL, "claude-sonnet-5", "claude-opus-4-8"],
  ultra:    [FREE_MODEL, "claude-sonnet-5", "claude-opus-4-8", "claude-fable-5"],
  vip:      [FREE_MODEL, "claude-sonnet-5", "claude-opus-4-8", "claude-fable-5"],
};
export function modelsForPlan(plan?: string | null, owner = false): ModelInfo[] {
  if (owner) return MODELS;
  const ids = PLAN_MODELS[(plan || "free").toLowerCase()] || PLAN_MODELS.free;
  return MODELS.filter((m) => ids.includes(m.id));
}
export function allowedModel(id: string, plan?: string | null, owner = false): string {
  return modelsForPlan(plan, owner).some((m) => m.id === id) ? id : FREE_MODEL;
}
export const MODEL_KEY = "flamona_model"; // same localStorage key as legacy

export type Tier = "fast" | "wise" | "genius";
export function tierOf(id: string): Tier {
  return id === "claude-opus-4-8" ? "wise" : id === "claude-fable-5" ? "genius" : "fast";
}
export function readModelId(): string {
  try {
    const v = localStorage.getItem(MODEL_KEY);
    if (v && MODELS.some((m) => m.id === v)) return v;
  } catch {}
  return MODELS[0].id;
}
export function writeModelId(id: string): void {
  try { localStorage.setItem(MODEL_KEY, id); } catch {}
}
export function fmtTok(n: number): string {
  n = Math.max(0, Math.round(n || 0));
  return n >= 1_000_000 ? Math.round(n / 100_000) / 10 + "M" : n >= 1000 ? Math.round(n / 1000) + "K" : String(n);
}

export interface TokenBalance {
  ok: boolean;
  limits?: Partial<Record<Tier, number>>;
  used?: Partial<Record<Tier, number>>;
}
export async function fetchTokenBalance(): Promise<TokenBalance | null> {
  try {
    const { data, error } = await supabase().rpc("ai_token_balance");
    if (error || !data || !(data as TokenBalance).ok) return null;
    return data as TokenBalance;
  } catch { return null; }
}
export function tokensLeft(bal: TokenBalance | null, tier: Tier): number | null {
  if (!bal) return null;
  const lim = Number(bal.limits?.[tier] ?? 0);
  const used = Number(bal.used?.[tier] ?? 0);
  return Math.max(0, lim - used);
}

/* ---------------- chat document types ---------------- */

export interface ChatImg { mt: string; data: string } // media_type + raw base64
export interface ChangeRow { label: string; from: string; to: string }

export interface ChatMsg {
  role: "user" | "assistant";
  text: string;
  /** full text actually sent to the API (context prefix included) — user msgs only */
  send?: string;
  imgs?: ChatImg[];
  ts?: number | null;
  /* transient */
  streaming?: boolean;
  /** what the model is reasoning about, while it is still reasoning */
  think?: string;
  /** the answer is complete, but the typewriter is still revealing it */
  revealing?: boolean;
  cut?: boolean;
  contBusy?: boolean;
  /* persisted "Saved" state for proposal cards */
  savedTodos?: boolean;
  savedPlan?: boolean;
  savedTarget?: boolean;
  savedTargetRows?: ChangeRow[] | null;
  savedHealth?: boolean;
  savedHealthRows?: ChangeRow[] | null;
}
export interface Chat {
  id: string;
  title: string;
  projectId: string | null;
  ts: number;
  msgs: ChatMsg[];
}

export function uid(): string {
  return "f" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/* ---------------- Supabase persistence (flamona_chats) ---------------- */

const DB_TABLE = "flamona_chats";

export interface ChatDoc {
  chats: Chat[];
  /** Claude-style projects — preserved verbatim (project pages are not ported yet) */
  projects: unknown[];
  curId: string | null;
}

/** Strip heavy base64 image data + transient flags — same shape legacy writes. */
function chatsForDb(chats: Chat[]): unknown[] {
  return (chats || []).map((c) => ({
    id: c.id,
    title: c.title || "New chat",
    projectId: c.projectId || null,
    ts: c.ts || Date.now(),
    msgs: (c.msgs || []).map((m) => {
      const o: Record<string, unknown> = { role: m.role, text: m.text || "", ts: m.ts ?? null };
      if (m.savedTodos) o.savedTodos = true;
      if (m.savedPlan) o.savedPlan = true;
      if (m.savedTarget) { o.savedTarget = true; o.savedTargetRows = m.savedTargetRows || null; }
      if (m.savedHealth) { o.savedHealth = true; o.savedHealthRows = m.savedHealthRows || null; }
      return o;
    }),
  }));
}

export async function pullChatDoc(userId: string): Promise<ChatDoc | null> {
  try {
    const r = await supabase().from(DB_TABLE).select("data").eq("user_id", userId).maybeSingle();
    if (r.error || !r.data) return null;
    const d = (r.data as { data?: unknown }).data as Partial<ChatDoc> | null;
    if (!d || !Array.isArray(d.chats)) return null;
    const chats = (d.chats as Chat[])
      .filter((c) => c && typeof c === "object" && typeof c.id === "string")
      .map((c) => ({
        id: c.id,
        title: c.title || "New chat",
        projectId: c.projectId || null,
        ts: c.ts || 0,
        /* streaming/think are live-turn state. A doc written mid-answer by an
           older build could carry them, and a restored message would then keep
           a blinking cursor for ever. Nothing loaded is ever still streaming. */
        msgs: Array.isArray(c.msgs)
          ? c.msgs.map((m) => ({ ...m, streaming: false, revealing: false, contBusy: false, think: "" }))
          : [],
      }))
      .sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return {
      chats,
      projects: Array.isArray(d.projects) ? d.projects : [],
      curId: typeof d.curId === "string" ? d.curId : null,
    };
  } catch { return null; }
}

export async function pushChatDoc(userId: string, doc: ChatDoc): Promise<void> {
  try {
    await supabase().from(DB_TABLE).upsert(
      {
        user_id: userId,
        data: { chats: chatsForDb(doc.chats), projects: doc.projects, curId: doc.curId },
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );
  } catch { /* best-effort, like legacy */ }
}

/* ---------------- access gate ---------------- */

export interface SpeakingQuota { ok?: boolean; owner?: boolean; flamona_ai?: boolean; [k: string]: unknown }
/** owner, or accounts the admin has opened Flamona AI for (user_state.flamona_ai). */
export async function checkAiAccess(): Promise<boolean> {
  try {
    const { data, error } = await supabase().rpc("speaking_quota");
    if (error || !data) return true; // fail open — the edge function enforces anyway
    const q = data as SpeakingQuota;
    return !!(q.owner || q.flamona_ai);
  } catch { return true; }
}

/* ---------------- streaming call ---------------- */

export interface ProjectCtx { instructions: string; knowledge: string }
export type ApiContentBlock =
  | { type: "text"; text: string }
  | { type: "image"; source: { type: "base64"; media_type: string; data: string } };
export interface ApiMsg { role: "user" | "assistant"; content: string | ApiContentBlock[] }

export function buildApiMessages(msgs: ChatMsg[]): ApiMsg[] {
  return (msgs || []).map((m) => {
    const apiText = m.send || m.text || "";
    if (m.imgs && m.imgs.length) {
      const blocks: ApiContentBlock[] = m.imgs.map((im) => ({
        type: "image" as const,
        source: { type: "base64" as const, media_type: im.mt, data: im.data },
      }));
      if (apiText) blocks.push({ type: "text", text: apiText });
      return { role: m.role, content: blocks };
    }
    return { role: m.role, content: apiText };
  });
}

export interface StreamResult { reply?: string; cut?: boolean; error?: string }

/* The assistant is not carrying a map of the app around in every prompt — it
   would cost several hundred tokens on every message to answer a question that
   comes up once a week. Instead it asks: when a learner wants to know where
   something is, the model replies with this one token and nothing else, and we
   send the same turn back with the map attached. */
export const MAP_CALL = "[[SYSTEM_MAP]]";
const wantsMap = (t: string) => t.trim().replace(/[`*\s]/g, "").toUpperCase().startsWith("[[SYSTEM_MAP]]");

/** POST flamona_chat with stream:true, walk the SSE events, surface JSON errors. */
export async function streamChat(
  messages: ApiMsg[],
  model: string,
  project: ProjectCtx | null,
  onDelta: (full: string) => void,
  /* the free model thinks before it speaks; this is how the app can say so
     instead of showing a silent cursor for eight seconds */
  onThinking?: (full: string) => void,
  /* which screen is asking — it lands in the usage log, nothing else */
  surface = "chat",
  /* set on the second pass, once the model has asked for the map */
  withMap = false,
): Promise<StreamResult> {
  let res: Response;
  try {
    const payload: Record<string, unknown> = { messages, stream: true, model, surface };
    if (project) payload.project = project;
    if (withMap) payload.map = true;
    res = await edgeFetch("flamona_chat", payload);
  } catch (e) {
    return { error: e instanceof Error ? e.message : String(e) };
  }
  const ct = res.headers.get("content-type") || "";
  if (!res.ok || ct.indexOf("event-stream") < 0) {
    try {
      const j = (await res.json()) as { error?: string };
      return { error: (j && j.error) || "failed" };
    } catch { return { error: "failed" }; }
  }
  let full = "";
  let think = "";
  let cut = false;
  try {
    await readSse(res, (data) => {
      if (!data || data === "[DONE]") return;
      try {
        const ev = JSON.parse(data) as {
          type?: string;
          delta?: { text?: unknown; stop_reason?: unknown };
        };
        if (ev.type === "content_block_delta" && ev.delta && typeof ev.delta.text === "string") {
          full += ev.delta.text;
          /* hold the map request back — the learner should never see it */
          if (!wantsMap(full)) onDelta(full);
        } else if (ev.type === "thinking" && ev.delta && typeof ev.delta.text === "string") {
          think += ev.delta.text;
          onThinking?.(think);
        } else if (ev.type === "message_delta" && ev.delta && ev.delta.stop_reason === "max_tokens") {
          // the model ran into the ceiling rather than finishing its sentence
          cut = true;
        } else if (ev.type === "message_stop") {
          /* the turn is over here, whatever the socket does next */
          return false;
        }
      } catch { /* partial line */ }
      return undefined;
    });
  } catch (e) {
    if (!full) return { error: e instanceof Error ? e.message : String(e) };
  }
  /* the model asked where things are — send the turn again, with the map */
  if (!withMap && wantsMap(full)) {
    onThinking?.("Looking up where that lives in Flamona…");
    onDelta("");
    return await streamChat(messages, model, project, onDelta, onThinking, surface, true);
  }
  return { reply: full, cut };
}

export function errMsg(err?: string): string {
  return err === "owner_only" ? "This assistant is limited to the owner account."
    : err === "auth" ? "Please sign in to use Flamona AI."
    : err === "no_tokens" ? "You've used up this month's tokens for this model. They renew at the start of next month — or upgrade to a higher plan."
    : err === "no_key" ? "The AI key is not configured yet."
    : err === "bad_input" ? "Please type a message."
    : "Sorry — something went wrong. Please try again.";
}

/* ---------------- proposal extraction (fenced flamona-* blocks) ---------------- */

export interface TodoItem { title?: string; due_date?: string; priority?: string; note?: string }
export interface TodosProposal { items?: TodoItem[] }
export interface PlanDayItem { time?: string; activity?: string; detail?: string }
export interface PlanDay { label?: string; date?: string; items?: PlanDayItem[] }
export interface PlanProposal { title?: string; goal?: string; start_date?: string; days?: PlanDay[] }
export type PendingKind = "todos" | "plan" | "target" | "health";

export interface Proposals {
  text: string;
  todos: TodosProposal | null;
  plan: PlanProposal | null;
  target: Record<string, unknown> | null;
  health: Record<string, unknown> | null;
  pending: PendingKind | null;
  cut: PendingKind | null;
}

/** Strip fenced flamona-* JSON blocks from the prose; parse them into proposals.
    While streaming, a still-open block becomes `pending`; after the stream it
    means the reply was cut off (`cut`) — either way the raw JSON never shows. */
export function extractProposals(text: string, streaming?: boolean): Proposals {
  const out: Proposals = { text: text || "", todos: null, plan: null, target: null, health: null, pending: null, cut: null };
  const grab = (kind: "todos" | "plan" | "target" | "health") => {
    out.text = out.text.replace(new RegExp("```flamona-" + kind + "\\s*([\\s\\S]*?)```", "g"), (_m, j: string) => {
      try { (out as unknown as Record<string, unknown>)[kind] = JSON.parse(j); } catch {}
      return "";
    });
  };
  grab("todos"); grab("plan"); grab("target"); grab("health");
  const pm = out.text.match(/```flamona-(todos|plan|target|health)[\s\S]*$/);
  if (pm) {
    out.text = out.text.replace(/```flamona-[\s\S]*$/, "");
    if (streaming) out.pending = pm[1] as PendingKind;
    else out.cut = pm[1] as PendingKind;
  }
  if (streaming && !out.pending) {
    out.pending = out.plan ? "plan" : out.target ? "target" : out.health ? "health" : out.todos ? "todos" : null;
  }
  out.text = out.text.replace(/\n{3,}/g, "\n\n").replace(/\s+$/, "");
  return out;
}

/* ---------------- planner writes (same contracts as VW.todos / VW.studyPlan) ---------------- */

async function authedUid(): Promise<string | null> {
  try {
    const { data } = await supabase().auth.getSession();
    return data.session?.user?.id ?? null;
  } catch { return null; }
}

export async function addTodo(title: string, opts: { due_date?: string; priority?: string; note?: string }): Promise<{ ok: boolean; error?: string }> {
  try {
    const userId = await authedUid();
    if (!userId || !title || !String(title).trim()) return { ok: false, error: "bad_input" };
    const row = {
      user_id: userId,
      title: String(title).trim().slice(0, 300),
      note: opts.note ? String(opts.note).slice(0, 1000) : null,
      due_date: /^\d{4}-\d{2}-\d{2}$/.test(opts.due_date || "") ? opts.due_date : null,
      priority: ["low", "normal", "high"].indexOf(opts.priority || "") >= 0 ? opts.priority : "normal",
      source: "ai",
    };
    const r = await supabase().from("todos").insert(row).select("*").maybeSingle();
    if (r.error) return { ok: false, error: r.error.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: String(e) }; }
}

export async function createStudyPlan(plan: PlanProposal): Promise<{ ok: boolean; error?: string }> {
  try {
    const userId = await authedUid();
    if (!userId || !plan || !plan.title || !Array.isArray(plan.days) || !plan.days.length) return { ok: false, error: "bad_input" };
    // one active plan at a time — archive the current one first (same as legacy)
    await supabase().from("study_plans").update({ status: "archived", updated_at: new Date().toISOString() }).eq("status", "active");
    const row: Record<string, unknown> = {
      user_id: userId,
      title: String(plan.title).slice(0, 200),
      goal: plan.goal ? String(plan.goal).slice(0, 1000) : null,
      days: plan.days,
      source: "ai",
    };
    if (/^\d{4}-\d{2}-\d{2}$/.test(plan.start_date || "")) row.start_date = plan.start_date;
    const r = await supabase().from("study_plans").insert(row).select("*").maybeSingle();
    if (r.error) return { ok: false, error: r.error.message };
    return { ok: true };
  } catch (e) { return { ok: false, error: String(e) }; }
}

/* ================================================================
   Settings proposals — target (goal) & wellbeing (health) cards.
   The model only PROPOSES; the diff is computed here against what
   the learner actually has, drawn as "now → proposed", and written
   only when they press the button. Ported from flamona.html +
   goals.js (labels, defaults and validation kept identical).
   ================================================================ */

/* Goal metadata lives in one place: lib/dashboard.ts. The chat only needs a
   couple of shapes of it, so it borrows them instead of keeping a copy. */
const goalDetailLabelChat = (goal: string, detail: string) => goalDetailLabel(goal, detail);
const goalMarksChat = (goal: string, overrides: Record<string, unknown> | null | undefined): [string, number][] =>
  goalMarks(goal, overrides).map((m) => [m[0], m[1]] as [string, number]);

export interface OnboardingData {
  goal?: string; goal_detail?: string; goal_other?: string; goal_deadline?: string;
  goal_targets?: Record<string, unknown>;
  level_start?: string; daily_minutes?: number; about?: string;
  [k: string]: unknown;
}
export interface HealthCustom { key: string; label: string; unit?: string; target: number; step?: number; dec?: number; lower?: boolean }
export interface HealthTargets {
  sleep_h?: number; water?: number; move_min?: number; screen_h?: number;
  custom?: HealthCustom[]; off?: string[];
  [k: string]: unknown;
}
export interface Mine { onb: OnboardingData | null; health: HealthTargets | null; loaded: boolean }

export async function loadMine(userId: string | null): Promise<Mine> {
  const mine: Mine = { onb: null, health: null, loaded: true };
  try {
    const r = await supabase().rpc("onboarding_get");
    mine.onb = (r.data as OnboardingData) || null;
  } catch {}
  try {
    if (userId) {
      const h = await supabase().from("health_targets")
        .select("sleep_h,water,move_min,screen_h,custom,off").eq("user_id", userId).maybeSingle();
      mine.health = (h.data as HealthTargets) || null;
    }
  } catch {}
  return mine;
}

function fmtDate(iso: string): string {
  try { return new Date(iso + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }
  catch { return iso; }
}
function okDate(v: unknown): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v || ""))) return "";
  const d = new Date(String(v) + "T00:00:00");
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const max = new Date(t); max.setFullYear(max.getFullYear() + 10);
  return !isNaN(d.getTime()) && d > t && d <= max ? String(v) : "";
}
function num(v: unknown, lo: number, hi: number): number | null {
  const n = Number(v);
  return isFinite(n) && n >= lo && n <= hi ? n : null;
}

export interface TargetDiff { rows: ChangeRow[]; payload: Record<string, unknown>; targets: Record<string, number | null> | null }

/** A target proposal reduced to the rows that would actually change (legacy targetDiff). */
export function targetDiff(t: Record<string, unknown> | null, mine: Mine): TargetDiff | null {
  if (!t || typeof t !== "object") return null;
  const now = mine.onb || {};
  const rows: ChangeRow[] = [];
  const payload: Record<string, unknown> = {};
  let targets: Record<string, number | null> | null = null;
  const goal = typeof t.goal === "string" && GOALS[t.goal] ? t.goal : "";
  const effGoal = goal || now.goal || "";
  if (goal && goal !== now.goal) {
    rows.push({ label: "Goal", from: now.goal ? goalMeta(now.goal).label : "—", to: goalMeta(goal).label });
    payload.goal = goal;
    if (goal !== "other") payload.goal_other = "";
  }
  if (typeof t.goal_detail === "string" && t.goal_detail) {
    const lbl = goalDetailLabel(effGoal, t.goal_detail);
    if (lbl && t.goal_detail !== now.goal_detail) {
      const was = payload.goal ? "—" : goalDetailLabel(now.goal || "", now.goal_detail || "") || "—";
      rows.push({ label: goalMeta(effGoal).label, from: was, to: lbl });
      payload.goal_detail = t.goal_detail;
    }
  }
  if (t.goal_deadline !== undefined) {
    const nowDl = now.goal_deadline ? String(now.goal_deadline).slice(0, 10) : "";
    if (t.goal_deadline === null || t.goal_deadline === "") {
      if (nowDl) { rows.push({ label: "Target date", from: fmtDate(nowDl), to: "none" }); payload.goal_deadline = ""; }
    } else {
      const dl = okDate(t.goal_deadline);
      if (dl && dl !== nowDl) {
        rows.push({ label: "Target date", from: nowDl ? fmtDate(nowDl) : "—", to: fmtDate(dl) });
        payload.goal_deadline = dl;
      }
    }
  }
  if (t.targets && typeof t.targets === "object") {
    const proposed = t.targets as Record<string, unknown>;
    const saved = (now.goal_targets && typeof now.goal_targets === "object" ? now.goal_targets : {}) as Record<string, unknown>;
    const cur: Record<string, number> = {};
    goalMarksChat(effGoal, saved).forEach((mk) => { cur[mk[0]] = mk[1]; });
    const next: Record<string, number | null> = {};
    let changed = false, live = 0;
    METRICS.forEach((k) => {
      const was = cur[k] || 0;
      let v: number;
      const p = Object.prototype.hasOwnProperty.call(proposed, k) ? num(proposed[k], 0, 100000) : null;
      if (p !== null) {
        v = Math.floor(p);
        next[k] = v;
      } else {
        v = was;
        next[k] = Object.prototype.hasOwnProperty.call(saved, k) ? (saved[k] as number) : null;
      }
      if (v >= 1) live++;
      if (v !== was) {
        changed = true;
        rows.push({ label: MARK_LABELS[k] || k, from: was ? String(was) : "not counted", to: v ? String(v) : "not counted" });
      }
    });
    if (!changed) targets = null;
    else if (live) targets = next;
    else return null; // every metric off would leave the bar with nothing to draw
  }
  if (!rows.length) return null;
  return { rows, payload, targets };
}

const HEALTH_DEF: Record<string, number> = { sleep_h: 8, water: 8, move_min: 30, screen_h: 4 };
const HEALTH_META: Record<string, { label: string; unit: string; min: number; max: number }> = {
  sleep_h: { label: "hours of sleep", unit: "h", min: 3, max: 14 },
  water: { label: "glasses of water", unit: "", min: 1, max: 25 },
  move_min: { label: "minutes moving", unit: "min", min: 5, max: 600 },
  screen_h: { label: "hours of screen", unit: "h", min: 1, max: 16 },
};

export interface HealthDiff { rows: ChangeRow[]; payload: Record<string, number>; custom: HealthCustom[] | null }

function curCustom(mine: Mine): HealthCustom[] {
  const raw = mine.health && Array.isArray(mine.health.custom) ? mine.health.custom : [];
  return raw.filter((c) => c && typeof c === "object" && !!c.key && !!c.label);
}

/** Wellbeing proposal diff — numbers moved, targets added, targets removed (legacy healthDiff). */
export function healthDiff(h: Record<string, unknown> | null, mine: Mine): HealthDiff | null {
  if (!h || typeof h !== "object") return null;
  const src = (h.targets && typeof h.targets === "object" ? h.targets : h) as Record<string, unknown>;
  const now: Record<string, unknown> = mine.health || {};
  const rows: ChangeRow[] = [];
  const payload: Record<string, number> = {};
  Object.keys(HEALTH_META).forEach((k) => {
    if (!Object.prototype.hasOwnProperty.call(src, k)) return;
    const meta = HEALTH_META[k];
    let v = num(src[k], meta.min, meta.max);
    if (v === null) return;
    v = Math.round(v * 2) / 2;
    let was = Number(now[k]);
    if (!isFinite(was)) was = HEALTH_DEF[k];
    if (v === was) return;
    rows.push({ label: meta.label, from: was + (meta.unit ? " " + meta.unit : ""), to: v + (meta.unit ? " " + meta.unit : "") });
    payload[k] = v;
  });

  const custom = curCustom(mine);
  const added: HealthCustom[] = [];
  const removed: string[] = [];

  (Array.isArray(h.add) ? (h.add as unknown[]) : []).slice(0, 6).forEach((a) => {
    if (!a || typeof a !== "object") return;
    const ar = a as Record<string, unknown>;
    const label = String(ar.label || "").trim().slice(0, 24);
    const target = num(ar.target, 0.1, 100000);
    if (!label || target === null) return;
    const taken = custom.concat(added).some((c) => String(c.label).toLowerCase() === label.toLowerCase()) ||
      Object.keys(HEALTH_META).some((k) => HEALTH_META[k].label.toLowerCase().indexOf(label.toLowerCase()) >= 0);
    if (taken) return;
    if (custom.length + added.length >= 12) return;
    const unit = String(ar.unit || "").trim().slice(0, 8);
    let step = num(ar.step, 0.1, 1000);
    if (step === null) step = target >= 20 ? 5 : 1;
    const dec = target % 1 || step % 1 ? 1 : 0;
    added.push({
      key: "c_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      label, unit, target: Math.round(target * 100) / 100,
      step: Math.round(step * 100) / 100, dec, lower: !!ar.lower,
    });
    rows.push({
      label,
      from: "not tracked",
      to: (ar.lower ? "under " : "") + Math.round(target * 100) / 100 + (unit ? " " + unit : "") + " a day",
    });
  });

  (Array.isArray(h.remove) ? (h.remove as unknown[]) : []).slice(0, 6).forEach((r) => {
    const want = String(r || "").trim().toLowerCase();
    if (!want) return;
    const hit = custom.filter((c) => String(c.label).toLowerCase() === want || String(c.key) === String(r))[0];
    if (!hit || removed.indexOf(hit.key) >= 0) return;
    removed.push(hit.key);
    rows.push({ label: hit.label, from: hit.target + (hit.unit ? " " + hit.unit : "") + " a day", to: "no longer tracked" });
  });

  if (!rows.length) return null;
  let nextCustom: HealthCustom[] | null = null;
  if (added.length || removed.length) {
    nextCustom = custom.filter((c) => removed.indexOf(c.key) < 0).concat(added).slice(0, 12);
  }
  return { rows, payload, custom: nextCustom };
}

/** Write a target proposal once the learner pressed the button (recomputed, never trusted). */
export async function applyTarget(raw: Record<string, unknown>, mine: Mine): Promise<ChangeRow[] | null> {
  const d = targetDiff(raw, mine);
  if (!d) return null;
  let ok = false;
  try {
    if (Object.keys(d.payload).length) {
      const r = await supabase().rpc("onboarding_save", { p: d.payload });
      if (r.error || !(r.data && (r.data as { ok?: boolean }).ok)) return null;
      ok = true;
    }
    if (d.targets) {
      const r2 = await supabase().rpc("goal_targets_set", { p: d.targets });
      if (r2.error || !(r2.data && (r2.data as { ok?: boolean }).ok)) return null;
      ok = true;
    }
  } catch { return null; }
  return ok ? d.rows : null;
}

/** Write a health proposal — only the columns that change, upsert by user_id. */
export async function applyHealth(raw: Record<string, unknown>, mine: Mine, userId: string): Promise<ChangeRow[] | null> {
  const d = healthDiff(raw, mine);
  if (!d || !userId) return null;
  const row: Record<string, unknown> = { user_id: userId, ...d.payload };
  if (d.custom) row.custom = d.custom;
  try {
    const r = await supabase().from("health_targets").upsert(row, { onConflict: "user_id" });
    if (r.error) return null;
  } catch { return null; }
  return d.rows;
}

/* ---------------- misc ---------------- */

/** markdown → plain text (for the Copy button) */
export function plainText(md: string): string {
  return String(md || "")
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/[*_#>~]/g, "")
    .replace(/\n{2,}/g, ". ")
    .trim();
}

/* TODO(port): gemini_token — the legacy page called it twice, both times with
   { mode: 'classroom' }, to mint a short-lived Gemini Live ephemeral token for
   (1) read-aloud TTS of an answer (already disabled in the legacy UI) and
   (2) streaming voice dictation into the composer (mic button). Both need the
   @google/genai browser SDK loaded at runtime from a CDN plus Web Audio
   plumbing; ported later as a follow-up. The helper below is ready for it. */
export async function geminiToken(mode: "classroom" | "mock" | null = "classroom"): Promise<string | null> {
  try {
    const { data, error } = await supabase().functions.invoke("gemini_token", { body: mode ? { mode } : {} });
    if (error || !data) return null;
    const d = data as { token?: string; name?: string };
    return d.token || d.name || null;
  } catch { return null; }
}
