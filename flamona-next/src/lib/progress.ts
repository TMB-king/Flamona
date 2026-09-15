"use client";
/* Where the learner stands on the Lifelong Learning road.
   The truth lives in two places on purpose: localStorage answers instantly
   (and keeps working offline), the `road_progress` table in Supabase keeps
   it safe and follows the learner to another phone. Every write is merged,
   never overwritten: the highest stop and the best scores win. */
import { supabase, hasSupabase } from "./supabase/client";
import { readLearn, writeLearn, type LearnRec } from "./learn";
import { K } from "./keys";

export const STOP_KEY = K.stop;
/* one road per level band: A1 (the original) and A2. Each keeps its own stop. */
export type RoadKey = "a1" | "a2";
export const roadForLevel = (level: string | null | undefined): RoadKey => (!level || level === "A1" ? "a1" : "a2");
const stopKey = (road: RoadKey) => (road === "a2" ? K.stopA2 : STOP_KEY);

export function readStop(road: RoadKey = "a1"): number {
  try { return Number(localStorage.getItem(stopKey(road)) || 0) || 0; } catch { return 0; }
}
/* The road only ever moves forward. */
export function setStopAtLeast(n: number, road: RoadKey = "a1"): number {
  const cur = readStop(road);
  const next = Math.max(cur, n | 0);
  if (next !== cur) { try { localStorage.setItem(stopKey(road), String(next)); } catch {} }
  queueSync();
  return next;
}

/* The A2 road is new: nobody can be past a lesson they have not finished.
   Lowers a saved stop that got ahead of the work (a one-time repair). */
export function clampStop(maxAllowed: number, road: RoadKey): number {
  const cur = readStop(road);
  if (cur <= maxAllowed) return cur;
  try { localStorage.setItem(stopKey(road), String(Math.max(0, maxAllowed | 0))); } catch {}
  queueSync();
  return Math.max(0, maxAllowed | 0);
}

/* ---------- cloud ---------- */
interface Row {
  stop: number; stop_a2?: number | null; lessons: LearnRec["lessons"]; tests: LearnRec["tests"]; games: number; words: number;
  pomo?: PomoRow | null; online?: Record<string, number> | null; notify?: Record<string, boolean> | null;
  road_total?: number | null; road_next?: string | null;
  tour_done?: boolean | null; intro_done?: boolean | null;
}
interface PomoRow { days?: Record<string, number>; minutes?: number; focus?: number; brk?: number }

/* the three small records that used to live only in this browser */
const readJSON = <T,>(key: string, fallback: T): T => {
  try { return { ...fallback, ...(JSON.parse(localStorage.getItem(key) || "{}") as T) }; } catch { return fallback; }
};
const writeJSON = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch {} };
/* every day keeps its highest count — two devices can both have worked */
const mergeDays = (a: Record<string, number> = {}, b: Record<string, number> = {}) => {
  const out: Record<string, number> = { ...a };
  for (const [d, n] of Object.entries(b)) out[d] = Math.max(out[d] || 0, n || 0);
  return out;
};

const mergeLessons = (a: LearnRec["lessons"], b: LearnRec["lessons"]) => {
  const out: LearnRec["lessons"] = { ...a };
  for (const [slug, r] of Object.entries(b || {})) {
    const m = out[slug];
    out[slug] = m
      ? { done: Math.max(m.done, r.done || 0), quizBest: Math.max(m.quizBest, r.quizBest || 0), quizLast: r.quizLast || m.quizLast, quizTotal: r.quizTotal || m.quizTotal }
      : { ...r };
  }
  return out;
};
const mergeTests = (a: LearnRec["tests"], b: LearnRec["tests"]) => {
  const out: LearnRec["tests"] = { ...a };
  for (const [slug, r] of Object.entries(b || {})) {
    const m = out[slug];
    out[slug] = m
      ? { best: Math.max(m.best, r.best || 0), last: r.last || m.last, total: r.total || m.total, attempts: Math.max(m.attempts, r.attempts || 0) }
      : { ...r };
  }
  return out;
};

let timer: ReturnType<typeof setTimeout> | null = null;

/* Everything a learner does is kept per account. Two people who share one
   browser (or one person who signs out and a friend signs in) must never see
   each other's road, so the moment the signed-in id changes, this device's
   copy of the learning record is wiped and rebuilt from that account's row. */
const OWNED = [
  K.learn, K.stop, K.stopA2, K.roadTotal, K.roadNext, K.pomo, K.online, K.notify,
  K.introDone, K.tourDone, K.target, K.birth, K.level, K.levelAsked,
  K.book, K.active, K.mistakes, K.stats, K.testDone, K.writeDone, K.qBest,
  K.writeReps, K.activity, K.dailyGoal, K.goalDate, K.goalCount, K.lastUnit,
  K.speakHist, K.onb,
];
/** True while `id` is still the account this device belongs to. */
const stillOwner = (id: string | null) => {
  try { return localStorage.getItem(K.owner) === (id || ""); } catch { return false; }
};
export function bindUser(id: string | null): void {
  if (typeof window === "undefined") return;
  try {
    /* "never signed in" is stored as no key at all and arrives here as "",
       so the two are the same owner — otherwise every page load by a visitor
       wiped that visitor's own timer, streak and settings. */
    const was = localStorage.getItem(K.owner) ?? "";
    const now = id || "";
    if (was === now) return;
    /* a sync queued by the previous account must never land on this one */
    if (timer) { clearTimeout(timer); timer = null; }
    for (const k of OWNED) localStorage.removeItem(k);
    /* the per-mock step records are keyed by id, so sweep them by prefix */
    try {
      const drop: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith("vw_mock_steps_")) drop.push(k);
      }
      drop.forEach((k) => localStorage.removeItem(k));
    } catch {}
    if (now) localStorage.setItem(K.owner, now); else localStorage.removeItem(K.owner);
    window.dispatchEvent(new CustomEvent("fl-learn"));
    window.dispatchEvent(new CustomEvent("fl-pomo"));
  } catch {}
}

let uid: string | null = null;
export function setProgressUser(id: string | null) { bindUser(id); uid = id; }

/* Pull the saved row, merge it into what this device knows, return the stop. */
export async function pullProgress(userId: string, road: RoadKey = "a1"): Promise<number> {
  bindUser(userId);
  uid = userId;
  if (!hasSupabase) return readStop(road);
  try {
    const { data, error } = await supabase().from("road_progress").select("stop,stop_a2,lessons,tests,games,words,pomo,online,notify,road_total,road_next,tour_done,intro_done").eq("user_id", userId).maybeSingle();
    if (error || !data) return readStop(road);
    /* the account may have changed while the network was busy */
    if (!stillOwner(userId)) return readStop(road);
    const row = data as Row;
    const local = readLearn();
    const merged: LearnRec = {
      lessons: mergeLessons(local.lessons, row.lessons || {}),
      tests: mergeTests(local.tests, row.tests || {}),
      games: Math.max(local.games, row.games || 0),
      words: Math.max(local.words, row.words || 0),
      updated: Date.now(),
    };
    writeLearn(merged);

    /* pomodoro, time online and the coming-soon reminders */
    const localPomo = readJSON<PomoRow>(K.pomo, {});
    const remotePomo = (row.pomo || {}) as PomoRow;
    writeJSON(K.pomo, {
      ...localPomo,
      days: mergeDays(localPomo.days, remotePomo.days),
      minutes: Math.max(localPomo.minutes || 0, remotePomo.minutes || 0),
    });
    writeJSON(K.online, mergeDays(readJSON<Record<string, number>>(K.online, {}), row.online || {}));
    /* the reminder list: this device's choice wins, anything only in the cloud is kept */
    writeJSON(K.notify, { ...(row.notify || {}), ...readJSON<Record<string, boolean>>(K.notify, {}) });
    /* how long the road is and what the next stop is called: a phone that has
       never opened /lessons still shows the right numbers on the dashboard */
    try {
      const total = Number(row.road_total || 0);
      if (total > 0 && !localStorage.getItem(K.roadTotal)) localStorage.setItem(K.roadTotal, String(total));
      if (row.road_next && !localStorage.getItem(K.roadNext)) localStorage.setItem(K.roadNext, row.road_next);
    } catch {}
    /* the welcome tour and the introduction are shown once per account, not
       once per browser: a learner who signs in on a second device, or clears
       the site data, must not be greeted all over again. */
    try {
      if (row.tour_done) localStorage.setItem(K.tourDone, "1");
      if (row.intro_done) localStorage.setItem(K.introDone, "1");
    } catch {}
    try { window.dispatchEvent(new CustomEvent("fl-pomo")); } catch {}
    try { window.dispatchEvent(new CustomEvent("fl-onboarding")); } catch {}

    const stopA1 = setStopAtLeast(row.stop || 0, "a1");
    const stopA2 = setStopAtLeast(row.stop_a2 || 0, "a2");
    /* every card that shows progress listens for this */
    try { window.dispatchEvent(new CustomEvent("fl-learn")); } catch {}
    return road === "a2" ? stopA2 : stopA1;
  } catch { return readStop(road); }
}

/* Debounced save. Nothing is lost if it fails: localStorage still has it. */
export function queueSync() {
  if (!uid || !hasSupabase) return;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { void pushProgress(); }, 900);
}
export async function pushProgress(): Promise<void> {
  if (!uid || !hasSupabase || typeof window === "undefined") return;
  const me = uid;
  if (!stillOwner(me)) return;
  const r = readLearn();
  try {
    await supabase().from("road_progress").upsert(
      {
        user_id: me, stop: readStop("a1"), stop_a2: readStop("a2"), lessons: r.lessons, tests: r.tests, games: r.games, words: r.words,
        pomo: readJSON<PomoRow>(K.pomo, {}), online: readJSON<Record<string, number>>(K.online, {}),
        notify: readJSON<Record<string, boolean>>(K.notify, {}),
        road_total: Number(localStorage.getItem(K.roadTotal) || 0) || null,
        road_next: localStorage.getItem(K.roadNext) || null,
        tour_done: localStorage.getItem(K.tourDone) === "1",
        intro_done: localStorage.getItem(K.introDone) === "1",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
  } catch { /* the local copy is still the source of truth */ }
}

/* The welcome tour and the introduction are once-per-account. They are written
   straight away rather than through the debounced sync, so that closing the tab
   a second later still leaves the account marked as greeted. */
export async function markOnboarding(what: "tour" | "intro"): Promise<void> {
  if (typeof window === "undefined") return;
  try { localStorage.setItem(what === "tour" ? K.tourDone : K.introDone, "1"); } catch {}
  if (!uid || !hasSupabase) return;
  const me = uid;
  try {
    await supabase().from("road_progress").upsert(
      {
        user_id: me,
        stop: readStop(),
        [what === "tour" ? "tour_done" : "intro_done"]: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" },
    );
  } catch { /* the local flag still holds on this device */ }
}
