"use client";
/* Learner record for the Lifelong Learning road: which stops and lessons
   are done, quiz and test scores, games played, words tapped, plus the
   Pomodoro numbers. Stored locally ("fl_learn") and summarised as plain
   text for every Flamona AI (lesson chat, bubble, main chat). */
import type { ProjectCtx } from "./chat";
import { K } from "./keys";
import { lessonTitle } from "./lesson-index";

export interface LearnRec {
  lessons: Record<string, { done: number; quizBest: number; quizLast: number; quizTotal: number }>;
  tests: Record<string, { best: number; last: number; total: number; attempts: number }>;
  games: number;
  words: number;
  updated: number;
}
const KEY = K.learn;
const empty = (): LearnRec => ({ lessons: {}, tests: {}, games: 0, words: 0, updated: 0 });

export function readLearn(): LearnRec {
  try { return { ...empty(), ...(JSON.parse(localStorage.getItem(KEY) || "{}") as Partial<LearnRec>) }; } catch { return empty(); }
}
/* one signal, so every card that shows progress can follow a change —
   including the merge that arrives from the database a second after load */
const announce = () => { try { window.dispatchEvent(new CustomEvent("fl-learn")); } catch {} };
function write(r: LearnRec) {
  r.updated = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {}
  announce();
  void import("./progress").then((m) => m.queueSync());
}
/* used by the cloud sync when it merges a saved row back in */
export function writeLearn(r: LearnRec) { try { localStorage.setItem(KEY, JSON.stringify({ ...r, updated: Date.now() })); } catch {} announce(); }
const lessonRow = (r: LearnRec, slug: string) => (r.lessons[slug] ??= { done: 0, quizBest: 0, quizLast: 0, quizTotal: 0 });

export function recordLesson(slug: string) { const r = readLearn(); lessonRow(r, slug).done ||= Date.now(); write(r); }
export function recordQuiz(slug: string, score: number, total: number) {
  const r = readLearn(); const l = lessonRow(r, slug);
  l.quizLast = score; l.quizTotal = total; l.quizBest = Math.max(l.quizBest, score); write(r);
}
export function recordTest(slug: string, score: number, total: number) {
  const r = readLearn(); const t = (r.tests[slug] ??= { best: 0, last: 0, total, attempts: 0 });
  t.last = score; t.total = total; t.best = Math.max(t.best, score); t.attempts += 1; write(r);
}
export function recordGame() { const r = readLearn(); r.games += 1; write(r); }
export function recordWord() { const r = readLearn(); r.words += 1; if (r.words % 5 === 0) write(r); else { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {} } }

/* How many road lessons are finished, whatever the road layout looks like. */
export function lessonsDoneCount(): number { const r = readLearn(); return Object.values(r.lessons).filter((l) => l.done).length; }

export interface LearnStats {
  road: number; roadTotal: number; next: string;
  lessonsDone: { slug: string; title: string; when: number; quiz?: string }[];
  tests: { slug: string; title: string; best: number; total: number; attempts: number }[];
  games: number; words: number;
  pomoToday: number; pomoTotal: number; pomoMinutes: number;
}
export function learnStats(): LearnStats {
  const r = readLearn();
  let road = 0, pomoToday = 0, pomoTotal = 0, pomoMinutes = 0, roadTotal = 55, next = "";
  try {
    road = Number(localStorage.getItem(K.stop) || 0);
    roadTotal = Number(localStorage.getItem(K.roadTotal) || 0) || 55;
    next = localStorage.getItem(K.roadNext) || "";
    const p = JSON.parse(localStorage.getItem(K.pomo) || "{}") as { days?: Record<string, number>; minutes?: number };
    const d = new Date().toISOString().slice(0, 10);
    pomoToday = p.days?.[d] || 0; pomoTotal = Object.values(p.days || {}).reduce((a, b) => a + b, 0); pomoMinutes = p.minutes || 0;
  } catch {}
  const title = lessonTitle;
  const lessonsDone = Object.entries(r.lessons).filter(([, v]) => v.done).map(([slug, v]) => ({
    slug, title: title(slug), when: v.done, quiz: v.quizTotal ? `${v.quizBest}/${v.quizTotal}` : undefined,
  })).sort((a, b) => b.when - a.when);
  const tests = Object.entries(r.tests).map(([slug, t]) => ({ slug, title: title(slug), best: t.best, total: t.total, attempts: t.attempts }));
  return { road, roadTotal, next, lessonsDone, tests, games: r.games, words: r.words, pomoToday, pomoTotal, pomoMinutes };
}

/* one paragraph the AIs can read */
export function learnerSummary(extra?: { name?: string | null; xp?: number; level?: number; streak?: number; lang?: string }): string {
  const s = learnStats();
  const lines: string[] = [];
  if (extra?.name) lines.push(`Name: ${extra.name}.`);
  if (extra?.xp != null) lines.push(`XP: ${extra.xp}${extra.level != null ? `, level ${extra.level}` : ""}${extra.streak != null ? `, study streak ${extra.streak} days` : ""}.`);
  lines.push(`Lifelong Learning road: ${s.road}/${s.roadTotal} stops done.`);
  lines.push(s.lessonsDone.length ? `Lessons completed: ${s.lessonsDone.map((l) => l.title + (l.quiz ? ` (quiz ${l.quiz})` : "")).join("; ")}.` : "No grammar lesson completed yet.");
  if (s.tests.length) lines.push(`Checkpoint tests: ${s.tests.map((t) => `${t.title} best ${t.best}/${t.total} in ${t.attempts} attempt(s)`).join("; ")}.`);
  lines.push(`Mini-games played: ${s.games}. Words tapped for pronunciation: ${s.words}.`);
  lines.push(`Pomodoro: ${s.pomoToday} session(s) today, ${s.pomoTotal} in total, about ${Math.round(s.pomoMinutes / 60 * 10) / 10} hours of focus.`);
  if (extra?.lang) lines.push(`Preferred explanation language: ${extra.lang === "uz" ? "Uzbek" : "English"}.`);
  return lines.join(" ");
}

/* a project context the chats can pass to flamona_chat when they have none */
export function learnerProject(extra?: Parameters<typeof learnerSummary>[0]): ProjectCtx {
  return {
    instructions: "You know this student's Flamona learning profile (below). Use it to personalise: mention what they have done, suggest the next step on the road, and pitch explanations to their level. Do not recite the whole profile unless asked.",
    knowledge: "### Student profile\n" + learnerSummary(extra),
  };
}
