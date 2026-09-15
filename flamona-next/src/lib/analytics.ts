"use client";
/* Funnel events for Vercel Web Analytics (landing → register → tour →
   first stop → Pro). Names are stable; the dashboard filters on them.
   The insights script in the root layout puts `va` on window when analytics
   is switched on for the project — so no package is needed here, and track()
   is a silent no-op when it is off. */

export type FunnelEvent =
  | "signup"          // account created (auth page)
  | "tour_done"       // welcome tour finished or skipped
  | "lesson_done"     // a lesson on the road completed
  | "checkpoint_done" // a 20-question test finished
  | "speaking_start"  // a Speaking mock session started
  | "placement_done"  // the placement test handed in
  | "pro_click"       // "Choose Pro" opened the checkout
  | "pro_send"        // "Send to @FlamonaAdmin" tapped
  | "lang";           // landing language switched

type Va = (op: "event", payload: { name: string } & Record<string, unknown>) => void;

export function track(name: FunnelEvent, props?: Record<string, string | number | boolean>) {
  try {
    const va = (window as unknown as { va?: Va }).va;
    if (typeof va === "function") va("event", { name, ...(props || {}) });
  } catch { /* analytics must never break a page */ }
}
