"use client";
/* Shared helpers for the progress/account pages (dashboard, profile, achievements).
   Ported 1:1 from legacy /root/flamona/goals.js and the achievements / activity
   sections of /root/flamona/vw-extra.js — same metrics, same numbers, same
   localStorage keys (vw_activity, vw_stats, vw_testdone), same DB contracts. */
import { supabase, hasSupabase } from "./supabase/client";

/* ============================================================
   GOALS — one definition of what a learner's goal means
   (port of goals.js; legacy .html CTAs mapped to Next routes)
   ============================================================ */
export interface GoalDetailOpt { v: string; label: string; note?: string }
export type GoalMark = [string, number, string];
export interface GoalDef {
  icon: string;
  label: string;
  cta: string;
  ctaLabel: string;
  marks: GoalMark[];
  detail?: { q: string; opts: GoalDetailOpt[] };
}

export const GOALS: Record<string, GoalDef> = {
  ielts: {
    icon: "🎯", label: "A band score",
    cta: "/speaking", ctaLabel: "Practise speaking",
    marks: [["speak", 6, "speaking mocks"], ["listen", 10, "videos listened"], ["words", 600, "words learned"]],
    detail: {
      q: "Which band are you going for?",
      opts: [
        { v: "band_5_5", label: "5.5", note: "A pass for many courses" },
        { v: "band_6", label: "6.0", note: "Most undergraduate places" },
        { v: "band_6_5", label: "6.5", note: "Most master’s places" },
        { v: "band_7", label: "7.0", note: "Competitive universities" },
        { v: "band_7_5", label: "7.5", note: "Scholarships, visas" },
        { v: "band_8", label: "8.0+", note: "Near-native precision" },
      ],
    },
  },
  study_abroad: {
    icon: "🎓", label: "Study abroad",
    cta: "/study", ctaLabel: "Continue Destination",
    marks: [["words", 800, "words learned"], ["read", 12, "articles read"], ["listen", 8, "videos listened"]],
    detail: {
      q: "What are you going for?",
      opts: [
        { v: "bachelor", label: "Bachelor’s", note: "First degree" },
        { v: "master", label: "Master’s", note: "Postgraduate" },
        { v: "phd", label: "PhD", note: "Research" },
        { v: "scholarship", label: "A scholarship", note: "Funded place" },
        { v: "language_school", label: "Language school", note: "A term abroad" },
        { v: "undecided", label: "Not decided yet", note: "Still looking" },
      ],
    },
  },
  career: {
    icon: "💼", label: "Work and career",
    cta: "/study", ctaLabel: "Keep building",
    marks: [["words", 600, "words learned"], ["read", 10, "articles read"], ["speak", 4, "speaking mocks"]],
    detail: {
      q: "What would change for you?",
      opts: [
        { v: "better_job", label: "A better job", note: "Somewhere new" },
        { v: "work_abroad", label: "Working abroad", note: "Or remotely" },
        { v: "interviews", label: "Interviews", note: "Getting through them" },
        { v: "daily_work", label: "Everyday work", note: "Calls, email, meetings" },
        { v: "promotion", label: "A promotion", note: "Where you already are" },
      ],
    },
  },
  school: {
    icon: "📚", label: "School and lessons",
    cta: "/lessons?go=1", ctaLabel: "Jump back in",
    marks: [["words", 500, "words learned"], ["read", 8, "articles read"], ["listen", 6, "videos listened"]],
    detail: {
      q: "Which one is it?",
      opts: [
        { v: "school_lessons", label: "School lessons", note: "Keeping up in class" },
        { v: "school_exam", label: "An exam", note: "Coming up this year" },
        { v: "university", label: "University", note: "Studying in English" },
        { v: "olympiad", label: "An olympiad", note: "Competing" },
      ],
    },
  },
  travel: {
    icon: "✈️", label: "Travel and people",
    cta: "/speaking", ctaLabel: "Practise speaking",
    marks: [["speak", 8, "speaking mocks"], ["listen", 8, "videos listened"], ["words", 400, "words learned"]],
    detail: {
      q: "What is waiting for you?",
      opts: [
        { v: "trip_soon", label: "A trip soon", note: "A date in the calendar" },
        { v: "living_abroad", label: "Living abroad", note: "Moving, not visiting" },
        { v: "talking_freely", label: "Talking freely", note: "To anyone, anywhere" },
        { v: "friends_online", label: "Friends online", note: "People you already know" },
      ],
    },
  },
  self_growth: {
    icon: "🔥", label: "To become someone else",
    cta: "/planning", ctaLabel: "See your plan",
    marks: [["streak", 30, "day streak"], ["words", 700, "words learned"], ["read", 10, "articles read"]],
    detail: {
      q: "What are you building?",
      opts: [
        { v: "discipline", label: "Discipline", note: "Showing up daily" },
        { v: "knowledge", label: "Knowledge", note: "Reading what you could not" },
        { v: "confidence", label: "Confidence", note: "Speaking without freezing" },
        { v: "everything", label: "All of it", note: "The whole thing" },
      ],
    },
  },
  other: {
    icon: "✨", label: "Something of my own",
    cta: "/planning", ctaLabel: "See your plan",
    marks: [["words", 500, "words learned"], ["read", 10, "articles read"], ["speak", 4, "speaking mocks"]],
  },
};

/** The goal object, always something usable. */
export const goalMeta = (goal?: string | null): GoalDef => (goal && GOALS[goal]) || GOALS.other;

/* Every metric the target bar can measure, in the order Profile lists them. */
export const METRICS = ["words", "speak", "listen", "read", "streak", "quiz", "review"] as const;
export const MARK_LABELS: Record<string, string> = {
  words: "words learned",
  speak: "speaking mocks",
  listen: "videos listened",
  read: "articles read",
  streak: "day streak",
  quiz: "quizzes taken",
  review: "words in review",
};
export const MARK_SUGGEST: Record<string, number> = { words: 500, speak: 5, listen: 10, read: 10, streak: 30, quiz: 10, review: 200 };

/* The milestones the bar averages, with the learner's own choices applied. */
export function goalMarks(goal: string, overrides?: Record<string, unknown> | null): GoalMark[] {
  const defs: Record<string, number> = {};
  goalMeta(goal).marks.forEach((m) => { defs[m[0]] = m[1]; });
  const o = overrides && typeof overrides === "object" ? overrides : {};
  const out: GoalMark[] = [];
  METRICS.forEach((k) => {
    let target: number | null = null;
    if (Object.prototype.hasOwnProperty.call(o, k)) {
      const n = Number((o as Record<string, unknown>)[k]);
      if (isFinite(n) && n >= 0 && n <= 100000) {
        if (n < 1) return; // explicitly switched off
        target = Math.floor(n);
      }
    }
    if (target === null) target = defs[k] || null;
    if (target) out.push([k, target, MARK_LABELS[k]]);
  });
  if (!out.length) return goalMeta(goal).marks.map((m) => [m[0], m[1], m[2]]);
  return out;
}

/** The default target for one metric of a goal, or 0 when the goal does not use it. */
export function goalMarkDefault(goal: string, metric: string): number {
  const marks = goalMeta(goal).marks;
  for (let i = 0; i < marks.length; i++) if (marks[i][0] === metric) return marks[i][1];
  return 0;
}

/** Is this metric counted right now — either by the goal's default or by choice? */
export function goalMarkOn(goal: string, metric: string, overrides?: Record<string, unknown> | null): boolean {
  const o = overrides && typeof overrides === "object" ? overrides : {};
  if (Object.prototype.hasOwnProperty.call(o, metric)) {
    const n = Number((o as Record<string, unknown>)[metric]);
    if (isFinite(n) && n >= 0 && n <= 100000) return n >= 1;
  }
  return !!goalMarkDefault(goal, metric);
}

/** The label of a stored goal_detail, or '' when it does not belong to this goal. */
export function goalDetailLabel(goal?: string | null, detail?: string | null): string {
  const g = goal ? GOALS[goal] : undefined;
  if (!g || !g.detail || !detail) return "";
  for (const o of g.detail.opts) if (o.v === detail) return o.label;
  return "";
}

/** The onboarding row as onboarding_get returns it (loose server payload). */
export interface OnboardingRow {
  surname?: string | null;
  role?: string | null;
  birth_date?: string | null;
  goal?: string | null;
  goal_other?: string | null;
  goal_detail?: string | null;
  goal_deadline?: string | null;
  goal_targets?: Record<string, unknown> | null;
  level_start?: string | null;
  daily_minutes?: number | string | null;
  about?: string | null;
  [k: string]: unknown;
}

/** How the target reads in one line: "A band score" -> "Band 7.0". */
export function goalHeadline(o: OnboardingRow | null): string {
  const r = o || {};
  if (r.goal === "other") return r.goal_other || GOALS.other.label;
  const g = r.goal ? GOALS[r.goal] : undefined;
  if (!g) return "";
  const d = goalDetailLabel(r.goal, r.goal_detail);
  if (!d) return g.label;
  if (r.goal === "ielts") return "Band " + d;
  return g.label + " · " + d;
}

/* ============================================================
   ACTIVITY (per-day count of words learned) + local stats
   — same localStorage keys as legacy vw-extra.js
   ============================================================ */
export type ActivityMap = Record<string, number>;

/** Local-timezone day key (YYYY-MM-DD) — toISOString() is UTC and shifts the date. */
export const dayKey = (d?: Date): string => {
  const x = d || new Date();
  return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
};

const lsJSON = <T,>(k: string, d: T): T => {
  try { return (JSON.parse(localStorage.getItem(k) || "") as T) || d; } catch { return d; }
};

/** Legacy localStorage fallback for the daily-activity map (key: vw_activity). */
export const localActivity = (): ActivityMap => lsJSON<ActivityMap>("vw_activity", {});

/** Cloud-backed per-day activity (user_state.activity); localStorage kept as fallback. */
export async function fetchActivityAndStats(userId: string): Promise<{ activity: ActivityMap; stats: { a: number; c: number } }> {
  const fallback = { activity: localActivity(), stats: { a: 0, c: 0 } };
  if (!hasSupabase) return fallback;
  try {
    const { data, error } = await supabase().from("user_state").select("activity,stats").eq("user_id", userId).maybeSingle();
    if (error || !data) return fallback;
    const row = data as { activity?: ActivityMap | null; stats?: { a?: number; c?: number } | null };
    const act = row.activity && typeof row.activity === "object" && Object.keys(row.activity).length ? row.activity : localActivity();
    const st = row.stats || {};
    return { activity: act, stats: { a: Number(st.a) || 0, c: Number(st.c) || 0 } };
  } catch { return fallback; }
}

export function activityBestDay(m: ActivityMap): number {
  return Object.keys(m).reduce((a, k) => Math.max(a, m[k] || 0), 0);
}
export function activityLongestStreak(m: ActivityMap): number {
  const days = Object.keys(m).filter((k) => m[k] > 0).sort();
  if (!days.length) return 0;
  let best = 1, cur = 1;
  for (let i = 1; i < days.length; i++) {
    const p = new Date(days[i - 1]); p.setDate(p.getDate() + 1);
    if (p.toISOString().slice(0, 10) === days[i]) { cur++; if (cur > best) best = cur; } else cur = 1;
  }
  return best;
}

/** Local answer stats (key: vw_stats) — accuracy + tests passed. */
export function localStats(): { right: number; wrong: number; tests: number; total: number; accuracy: number } {
  const s = lsJSON("vw_stats", { right: 0, wrong: 0, tests: 0 } as { right: number; wrong: number; tests: number });
  const tot = (s.right || 0) + (s.wrong || 0);
  return { right: s.right || 0, wrong: s.wrong || 0, tests: s.tests || 0, total: tot, accuracy: tot ? Math.round(((s.right || 0) / tot) * 100) : 0 };
}

/** Units with all 3 test modes done (key: vw_testdone). */
export function testModesCompletedUnits(): number {
  try {
    const d = JSON.parse(localStorage.getItem("vw_testdone") || "{}") as Record<string, Record<string, unknown>>;
    return Object.keys(d).filter((u) => ["choose", "type", "listen"].every((m) => d[u] && d[u][m])).length;
  } catch { return 0; }
}

/* ============================================================
   ACHIEVEMENTS (derived from state — same 15 badges as legacy)
   ============================================================ */
export interface Achievement { id: string; name: string; desc: string; icon: string; earned: boolean; progress: number }

export interface AchievementInputs {
  learned: number;
  totalWords: number;
  activity: ActivityMap;
  level: number;
  saved: number;
}

export function achievements(inp: AchievementInputs): Achievement[] {
  const learned = inp.learned;
  const totalWords = inp.totalWords || 800;
  const longest = activityLongestStreak(inp.activity);
  const lvl = inp.level;
  const st = localStats();
  const saved = inp.saved;
  const best = activityBestDay(inp.activity);
  const tri = testModesCompletedUnits();
  const def: [string, string, string, string, boolean, number][] = [
    ["first", "First steps", "Learn your first word", "✦", learned >= 1, learned / 1],
    ["fifty", "Warming up", "Learn 50 words", "✺", learned >= 50, learned / 50],
    ["twohundred", "Dedicated", "Learn 200 words", "◆", learned >= 200, learned / 200],
    ["fivehundred", "Word master", "Learn 500 words", "✸", learned >= 500, learned / 500],
    ["completionist", "Completionist", "Learn every word (" + totalWords + ")", "♛", learned >= totalWords, learned / totalWords],
    ["streak7", "On fire", "Reach a 7-day streak", "✷", longest >= 7, longest / 7],
    ["streak30", "Unstoppable", "Reach a 30-day streak", "★", longest >= 30, longest / 30],
    ["streak100", "Iron will", "Reach a 100-day streak", "✪", longest >= 100, longest / 100],
    ["lvl10", "Veteran", "Reach level 10", "⬆", lvl >= 10, lvl / 10],
    ["lvl25", "Legend", "Reach level 25", "♕", lvl >= 25, lvl / 25],
    ["acc95", "Sharpshooter", "95%+ accuracy over 100+ answers", "◎", st.total >= 100 && st.accuracy >= 95, st.total >= 100 ? st.accuracy / 95 : st.total / 100],
    ["saved30", "Curator", "Save 30 words", "☆", saved >= 30, saved / 30],
    ["tests20", "Battle-tested", "Pass 20 unit tests", "✓", (st.tests || 0) >= 20, (st.tests || 0) / 20],
    ["marathon", "Marathon", "Learn 50 words in a single day", "⚡", best >= 50, best / 50],
    ["triple", "Triple threat", "Finish all 3 test modes on 5 units", "◧", tri >= 5, tri / 5],
  ];
  return def.map((a) => ({ id: a[0], name: a[1], desc: a[2], icon: a[3], earned: !!a[4], progress: Math.max(0, Math.min(1, a[5] || 0)) }));
}
