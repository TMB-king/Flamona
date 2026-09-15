"use client";
/* Shared helpers for the vocabulary pages — ported from the legacy vw.js /
   vw-extra.js so behaviour AND localStorage keys stay identical. */
import React, { useState } from "react";
import { exBoldParts } from "@/lib/data";
import { flamonaVoice } from "@/lib/tts";

/* ---------- misc ---------- */
export function shuffle<T>(a: T[]): T[] {
  const x = a.slice();
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}
export const pad2 = (n: number) => String(n).padStart(2, "0");
export const todayStr = () => new Date().toISOString().slice(0, 10);

/* ---------- localStorage (same keys as the legacy build) ---------- */
export function lsGetJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function lsSetJSON(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
}
export function lsGet(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}
export function lsSet(key: string, v: string) {
  try { localStorage.setItem(key, v); } catch {}
}

/* mistakes — legacy vw-extra.js: 'vw_mistakes' = { [wordId]: count } */
export const recordMistake = (id: string) => {
  const m = lsGetJSON<Record<string, number>>("vw_mistakes", {});
  m[id] = (m[id] || 0) + 1;
  lsSetJSON("vw_mistakes", m);
};
export const clearMistake = (id: string) => {
  const m = lsGetJSON<Record<string, number>>("vw_mistakes", {});
  if (m[id]) { delete m[id]; lsSetJSON("vw_mistakes", m); }
};
export const mistakeIds = (): string[] => Object.keys(lsGetJSON<Record<string, number>>("vw_mistakes", {}));
export const mistakeCount = (): number => mistakeIds().length;

/* per-answer stats — legacy 'vw_stats' = { right, wrong, tests } */
export const recordAnswer = (ok: boolean) => {
  const s = lsGetJSON<{ right: number; wrong: number; tests: number }>("vw_stats", { right: 0, wrong: 0, tests: 0 });
  if (ok) s.right++; else s.wrong++;
  lsSetJSON("vw_stats", s);
};
export const recordTestPass = () => {
  const s = lsGetJSON<{ right: number; wrong: number; tests: number }>("vw_stats", { right: 0, wrong: 0, tests: 0 });
  s.tests = (s.tests || 0) + 1;
  lsSetJSON("vw_stats", s);
};

/* per-unit test completion — legacy 'vw_testdone' = { [unitId]: { [mode]: 1 } } */
export const testDoneMap = () => lsGetJSON<Record<string, Record<string, number>>>("vw_testdone", {});
export const isModeDone = (unitId: string, mode: string) => !!(testDoneMap()[unitId] || {})[mode];
export const markModeDone = (unitId: string, mode: string) => {
  const all = testDoneMap();
  all[unitId] = all[unitId] || {};
  all[unitId][mode] = 1;
  lsSetJSON("vw_testdone", all);
};
export const modesDoneCount = (unitId: string) => {
  const d = testDoneMap()[unitId] || {};
  return ["choose", "type"].filter((m) => d[m]).length;
};

/* writing practice — legacy 'vw_writedone' / 'vw_write_reps' */
export const MAX_REPS = 50;
export function clampReps(n: unknown): number {
  const v = parseInt(String(n), 10);
  return isFinite(v) && v > 0 ? Math.min(MAX_REPS, v) : 0;
}
export const wrReps = () => clampReps(lsGet("vw_write_reps")) || 5;
export const setWrReps = (n: number) => lsSet("vw_write_reps", String(n));
export const isWriteDone = (unitId: string) => !!lsGetJSON<Record<string, number>>("vw_writedone", {})[unitId];
export const markWriteDone = (unitId: string) => {
  const all = lsGetJSON<Record<string, number>>("vw_writedone", {});
  all[unitId] = 1;
  lsSetJSON("vw_writedone", all);
};

/* "Write your own sentences" — the learner's own sentences for every new word.
   Drafts survive a reload, so a half-written unit is never lost:
     'vw_sent:<unitId>'    = { [wordId]: string[] }   the drafts
     'vw_sentdone'         = { [unitId]: 1 }          checked at least once
     'vw_sentrep:<unitId>' = the last report from Flamona AI            */
export const MIN_SENTENCES = 2;
export const MAX_SENTENCES = 6;
export const sentDrafts = (unitId: string) => lsGetJSON<Record<string, string[]>>("vw_sent:" + unitId, {});
export const setSentDrafts = (unitId: string, d: Record<string, string[]>) => lsSetJSON("vw_sent:" + unitId, d);
export const isSentDone = (unitId: string) => !!lsGetJSON<Record<string, number>>("vw_sentdone", {})[unitId];
export const markSentDone = (unitId: string) => {
  const all = lsGetJSON<Record<string, number>>("vw_sentdone", {});
  all[unitId] = 1;
  lsSetJSON("vw_sentdone", all);
};
export const sentReport = <T,>(unitId: string): T | null => lsGetJSON<T | null>("vw_sentrep:" + unitId, null);
export const setSentReport = (unitId: string, r: unknown) => lsSetJSON("vw_sentrep:" + unitId, r);

/* per-unit best quiz score. TODO(port): the legacy build kept this in the
   cloud-synced VW.state.stats.qbest; the Next store doesn't expose stats yet,
   so it lives in localStorage until the store grows a stats field. */
export const qbestMap = () => lsGetJSON<Record<string, number>>("vw_qbest", {});
export const setQbest = (unitId: string, pct: number) => {
  const m = qbestMap();
  m[unitId] = pct;
  lsSetJSON("vw_qbest", m);
};

/* ---------- small render helpers ---------- */

/** Example sentence with the headword bolded — legacy VW.exBold. */
export function ExBold({ text, word }: { text: string; word: string }) {
  return (
    <>
      {exBoldParts(text, word).map((p, i) => (p.b ? <b key={i}>{p.t}</b> : <React.Fragment key={i}>{p.t}</React.Fragment>))}
    </>
  );
}

/** Search highlight — legacy VW.highlight (<mark> around the match). */
export function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${safe})`, "gi"));
  /* split with a capture group: odd indices are the matches */
  return (
    <>
      {parts.map((p, i) => (i % 2 === 1 ? <mark key={i}>{p}</mark> : <React.Fragment key={i}>{p}</React.Fragment>))}
    </>
  );
}

/** Legacy speaker glyph — identical path to VW.speakerSvg. */
export function SpeakerSvg({ size = 12 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 5 6 9H2v6h4l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    </svg>
  );
}

/** Pronounce button with a custom class — legacy VW.pronounce(word, btn) adds
    .speaking to whichever button triggered it. */
export function SpeakBtn({
  word, className = "speak", size = 12, children, id, title,
}: {
  word: string;
  className?: string;
  size?: number;
  children?: React.ReactNode;
  id?: string;
  title?: string;
}) {
  const [on, setOn] = useState(false);
  return (
    <button
      type="button"
      id={id}
      title={title}
      className={`${className}${on ? " speaking" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        /* the Flamona voice (ElevenLabs, cached in the word-audio bucket);
           it falls back to the browser voice by itself if that ever fails */
        void flamonaVoice(word, (st) => setOn(st === "loading" || st === "playing"));
      }}
    >
      <SpeakerSvg size={size} />
      {children}
    </button>
  );
}
