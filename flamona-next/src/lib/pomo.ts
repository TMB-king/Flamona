"use client";
/* Pomodoro state shared by the headless runner (every page) and the clock
   page. State lives in localStorage (fl_pomo) so a running timer survives
   navigation and reloads; every write is announced with a `fl-pomo` event
   so the other instance follows. Only the *active* instance ticks, so a
   session finishes exactly once. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";
import { K } from "./keys";

export interface PomoState { focus: number; brk: number; mode: "focus" | "break"; endAt: number | null; left: number; days: Record<string, number>; minutes: number }
export const POMO_KEY = K.pomo;
export const today = () => new Date().toISOString().slice(0, 10);
export const mmss = (n: number) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

export const loadPomo = (): PomoState => {
  const d: PomoState = { focus: 25, brk: 5, mode: "focus", endAt: null, left: 25 * 60, days: {}, minutes: 0 };
  try {
    const s = { ...d, ...(JSON.parse(localStorage.getItem(POMO_KEY) || "{}") as Partial<PomoState>) };
    /* While a session runs, the stored `left` is deliberately stale: the second
       hand is derived from endAt and never written (see the tick below). So it
       is derived again on every read — otherwise Pause would save the minute
       the session STARTED with and the timer would jump back to full. */
    if (s.endAt) s.left = Math.max(0, Math.round((s.endAt - Date.now()) / 1000));
    return s;
  } catch { return d; }
};
const savePomo = (s: PomoState) => {
  try { localStorage.setItem(POMO_KEY, JSON.stringify(s)); } catch {}
  try { window.dispatchEvent(new CustomEvent("fl-pomo")); } catch {}
  /* the focus record follows the account, not the device */
  void import("./progress").then((m) => m.queueSync());
};

export interface PomoStats { days: { d: string; n: number; label: string }[]; max: number; todayN: number; total: number; streak: number }

export function usePomo(active: boolean, onFinish?: (mode: "focus" | "break", minutes: number) => void) {
  const [s, setS] = useState<PomoState | null>(null);
  const tick = useRef<ReturnType<typeof setInterval> | null>(null);
  const finish = useRef(onFinish); finish.current = onFinish;

  useEffect(() => { setS(loadPomo()); }, []);
  useEffect(() => {
    if (active) setS(loadPomo());
    const h = () => setS(loadPomo());
    window.addEventListener("fl-pomo", h); window.addEventListener("storage", h);
    return () => { window.removeEventListener("fl-pomo", h); window.removeEventListener("storage", h); };
  }, [active]);

  const update = useCallback((fn: (p: PomoState) => PomoState) => { const n = fn(loadPomo()); savePomo(n); setS(n); }, []);

  /* derive "left" from endAt so it is exact after a reload */
  const running = !!s?.endAt;
  useEffect(() => {
    if (!active || !running) { if (tick.current) clearInterval(tick.current); tick.current = null; return; }
    tick.current = setInterval(() => {
      const p = loadPomo();
      if (!p.endAt) return;
      const left = Math.max(0, Math.round((p.endAt - Date.now()) / 1000));
      /* Only the number on screen changes every second — it is derived from
         endAt, so it survives a reload without being written. Saving here
         used to write localStorage, fire an app-wide event and re-arm the
         road sync twice a second, which kept the road from ever syncing
         while a focus session was running. */
      if (left > 0) { setS((prev) => (prev && prev.left === left ? prev : { ...(prev ?? p), left })); return; }
      sfx.bell();
      if (p.mode === "focus") {
        const d = today();
        update(() => ({ ...p, mode: "break", endAt: null, left: p.brk * 60, days: { ...p.days, [d]: (p.days[d] || 0) + 1 }, minutes: p.minutes + p.focus }));
        finish.current?.("focus", p.focus);
      } else {
        update(() => ({ ...p, mode: "focus", endAt: null, left: p.focus * 60 }));
        finish.current?.("break", p.brk);
      }
    }, 500);
    return () => { if (tick.current) clearInterval(tick.current); tick.current = null; };
  }, [active, running, update]);

  const stats = useMemo<PomoStats | null>(() => {
    if (!s) return null;
    const days: PomoStats["days"] = [];
    for (let i = 6; i >= 0; i--) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      const k = dt.toISOString().slice(0, 10);
      days.push({ d: k, n: s.days[k] || 0, label: ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"][dt.getDay()] });
    }
    let streak = 0;
    for (let i = s.days[today()] ? 0 : 1; i < 365; i++) {
      const dt = new Date(); dt.setDate(dt.getDate() - i);
      if (s.days[dt.toISOString().slice(0, 10)]) streak++; else break;
    }
    const max = Math.max(1, ...days.map((x) => x.n));
    return { days, max, todayN: s.days[today()] || 0, total: Object.values(s.days).reduce((a, b) => a + b, 0), streak };
  }, [s]);

  const start = () => { sfx.tap(); update((p) => ({ ...p, endAt: Date.now() + p.left * 1000 })); };
  /* pause keeps the time that is actually left — loadPomo has already derived
     it from endAt, so nothing here has to guess */
  const pause = () => { sfx.tap(); update((p) => ({ ...p, endAt: null, left: p.left })); };
  const reset = () => { sfx.tap(); update((p) => ({ ...p, endAt: null, left: (p.mode === "focus" ? p.focus : p.brk) * 60 })); };
  const skip = () => { sfx.tap(); update((p) => ({ ...p, endAt: null, mode: p.mode === "focus" ? "break" : "focus", left: (p.mode === "focus" ? p.brk : p.focus) * 60 })); };
  const setLen = (k: "focus" | "brk", v: number) => { sfx.tap(); update((p) => ({ ...p, [k]: v, ...(p.endAt ? {} : { left: (p.mode === "focus" ? (k === "focus" ? v : p.focus) : (k === "brk" ? v : p.brk)) * 60 }) })); };

  const total = s ? (s.mode === "focus" ? s.focus : s.brk) * 60 : 1;
  const pct = s ? 1 - s.left / total : 0;
  const idle = !!s && !running && s.left === total;
  return { s, stats, running, total, pct, idle, start, pause, reset, skip, setLen };
}
