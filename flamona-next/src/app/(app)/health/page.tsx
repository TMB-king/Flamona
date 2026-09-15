"use client";
/* My health — 1:1 structural port of legacy /root/flamona/health.html + health.js.
   The legacy page carried its own side column with four rows (Check in / Trends /
   Journal / Targets); here the page lives inside the main AppShell, so those four
   rows become an in-page tab strip with the same counts, the same order and the
   same #hash navigation. Everything below it is ported section by section:
   today's balance card → check-in rows (steppers, one-tap values, 1–5 scales,
   one-line note) → disclaimer; trends (stat strip + two-week bars); journal;
   target editor (built-ins with on/off, customs with delete, "track something
   else" form).
   Data contracts identical to legacy (and to src/lib/chat.ts applyHealth and the
   dashboard's Wellbeing section): table `health_targets` — one row per user
   (sleep_h, water, move_min, screen_h, custom jsonb[], off jsonb[]), upsert on
   user_id; table `health_days` — one row per user per day (day, sleep_h, water,
   move_min, screen_h, mood, energy, note, extra jsonb), upsert on user_id,day.
   Scoring, streaks and all copy kept identical. The only legacy localStorage key
   (`vw_side`) belonged to the legacy shell, which AppShell replaces. */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";

/* ---------- bespoke CSS from health.html <style>, legacy vars translated
   (--bg→--paper, --bg2→--paper-2, --bg3→--paper-3, --border→--line,
   --border-dark→--line-strong, --ink-mid→--ink-2, --ink-muted→--ink-3,
   --ink-faint→--ink-4, --accent-inv→--inv, --serif→var(--font-display),
   --sans→var(--font-sans), --mono→var(--font-mono), #16a34a→--good,
   #dc2626→--bad). Generic legacy class names that could collide with
   Tailwind utilities (.grow, .step, .quick, .scale, .strip, .stat, .seg,
   .empty, .note) are prefixed hl-. ---------- */
const CSS = `
  /* ---- the page head ---- */
  .hl-head { margin-bottom: 4px; }
  .hl-head .hl-crumb { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .09em; text-transform: uppercase; color: var(--ink-3); }
  .hl-head h1 { font-family: var(--font-display); font-size: clamp(28px, 4vw, 40px); font-weight: 700; letter-spacing: -.03em; line-height: 1.06; margin: 8px 0 0; }
  .hl-head p { margin: 12px 0 0; color: var(--ink-2); font-size: 14.5px; max-width: 60ch; line-height: 1.65; }
  .hl-top { display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
  .hl-top .hl-grow { flex: 1; }

  /* ---- the four legacy side rows, worn as a tab strip ---- */
  .hl-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin: 20px 0 0; }
  .hl-tabs button { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px; padding: 8px 14px; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; cursor: pointer; transition: border-color .16s, background .16s, color .16s; white-space: nowrap; }
  .hl-tabs button:hover { border-color: var(--ink); color: var(--ink); }
  .hl-tabs button.on { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .hl-tabs button svg { display: block; }
  .hl-tabs button .ct { font-family: var(--font-mono); font-size: 10px; letter-spacing: .04em; color: var(--ink-3); }
  .hl-tabs button .ct.good { color: var(--good); font-weight: 700; }
  .hl-tabs button.on .ct { color: inherit; }

  /* one row that titles a block inside a pane */
  .hl-rowhead { display: flex; align-items: baseline; gap: 12px; margin: 34px 0 14px; }
  .hl-rowhead h2 { font-family: var(--font-display); font-size: 19px; font-weight: 700; margin: 0; letter-spacing: -.02em; }
  .hl-rowhead .hl-grow { flex: 1; }
  .hl-rowhead .hl-note { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }

  /* ---- today's balance: the same shape as the target card on Progress ---- */
  .bal-card { display: block; background: var(--ink); color: var(--inv); border-radius: 18px; padding: 20px 24px; margin: 22px 0 0; }
  .bal-main { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
  .bal-body { flex: 1; min-width: 180px; }
  .bal-label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; opacity: .62; }
  .bal-head { font-family: var(--font-display); font-size: 20px; font-weight: 600; margin-top: 4px; }
  .bal-sub { font-size: 12.5px; opacity: .72; margin-top: 5px; line-height: 1.5; }
  .bal-sub:empty { display: none; }
  .bal-actions { display: flex; gap: 8px; flex-shrink: 0; }
  .bal-actions .btn { padding: 8px 16px; font-size: 12.5px; }
  .bal-card .btn-ghost { background: transparent; color: var(--inv); border-color: color-mix(in srgb, currentColor 30%, transparent); }
  .bal-card .btn-ghost:hover { border-color: var(--inv); }
  .bal-prog { margin-top: 18px; padding-top: 16px; border-top: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
  .bal-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; opacity: .74; }
  .bal-top b { font-family: var(--font-display); font-size: 19px; letter-spacing: 0; opacity: 1; }
  .bal-bar { height: 8px; border-radius: 999px; background: color-mix(in srgb, currentColor 18%, transparent); overflow: hidden; margin: 10px 0 12px; }
  .bal-bar > i { display: block; height: 100%; border-radius: 999px; background: var(--inv); width: 0; transition: width .6s cubic-bezier(.2,.7,.2,1); }
  .bal-marks { display: flex; gap: 10px; flex-wrap: wrap; }
  .bal-mark { flex: 1 1 130px; background: color-mix(in srgb, currentColor 8%, transparent); border: 1px solid color-mix(in srgb, currentColor 15%, transparent); border-radius: 12px; padding: 9px 12px; }
  .bal-mark.done { background: color-mix(in srgb, currentColor 18%, transparent); border-color: color-mix(in srgb, currentColor 32%, transparent); }
  .bal-mark b { display: block; font-family: var(--font-display); font-size: 16px; font-weight: 600; }
  .bal-mark span { display: block; font-size: 11.5px; opacity: .72; margin-top: 2px; }
  @media (max-width: 560px) { .bal-card { padding: 18px; } .bal-actions { width: 100%; } .bal-actions .btn { flex: 1; text-align: center; } .bal-mark { flex-basis: calc(50% - 5px); } }

  /* ---- cards and the check-in rows ---- */
  .hcard { border: 1px solid var(--line); border-radius: 18px; background: var(--surface); padding: 22px 24px; }
  .hcard + .hcard { margin-top: 14px; }
  .hrow { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
  .hrow:first-child { padding-top: 0; }
  .hrow:last-child { border-bottom: 0; padding-bottom: 0; }
  /* the icon well — a line glyph, never a colour emoji */
  .hrow .hi { flex: none; width: 34px; height: 34px; border-radius: 10px; display: grid; place-items: center;
              background: var(--paper-2); border: 1px solid var(--line); color: var(--ink-2); }
  .hrow .hi svg { display: block; }
  .hrow .hl { flex: 1 1 150px; min-width: 0; }
  .hrow .hl b { display: block; font-size: 14.5px; font-weight: 600; }
  .hrow .hl span { display: block; font-size: 12px; color: var(--ink-3); margin-top: 2px; }
  .hrow.done .hi { background: var(--ink); border-color: var(--ink); color: var(--inv); }

  /* ---- the stepper: minus, a number you can simply type into, plus ---- */
  .hl-step { display: flex; align-items: center; gap: 8px; flex: none; }
  .hl-step button { width: 32px; height: 32px; border-radius: 10px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink); font-size: 17px; line-height: 1; cursor: pointer; font-family: inherit; transition: border-color .16s, transform .12s; }
  .hl-step button:hover { border-color: var(--ink); }
  .hl-step button:active { transform: scale(.94); }
  .hl-step button:disabled { opacity: .35; cursor: default; }
  .hl-step .val { display: inline-flex; align-items: baseline; justify-content: center; gap: 1px; min-width: 82px; }
  /* the number itself is the input */
  .hl-step .val input { width: 52px; border: 1px solid transparent; background: none; border-radius: 9px;
                     text-align: center; font-family: var(--font-display); font-size: 19px; font-weight: 600;
                     color: var(--ink); font-variant-numeric: tabular-nums; padding: 4px 2px; outline: none;
                     -moz-appearance: textfield; transition: border-color .16s, background .16s; }
  .hl-step .val input::-webkit-outer-spin-button, .hl-step .val input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .hl-step .val input:hover { border-color: var(--line-strong); }
  .hl-step .val input:focus { border-color: var(--ink); background: var(--paper); box-shadow: none; }
  .hl-step .val small { font-family: var(--font-sans); font-size: 11.5px; font-weight: 400; color: var(--ink-3); }

  /* ---- one-tap values, so the common answer is never a dozen taps ---- */
  .hl-quick { display: flex; gap: 6px; flex-wrap: wrap; flex: 1 1 100%; padding-left: 48px; margin-top: -2px; }
  .hl-quick button { border: 1px solid var(--line); background: var(--paper); color: var(--ink-2);
                  font-family: var(--font-mono); font-size: 11px; letter-spacing: .02em; padding: 5px 11px;
                  border-radius: 100px; cursor: pointer; transition: border-color .14s, background .14s, color .14s; }
  .hl-quick button:hover { border-color: var(--ink); color: var(--ink); }
  .hl-quick button.on { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .hl-quick button.goal { border-style: dashed; }
  @media (max-width: 620px) { .hl-quick { padding-left: 0; } }

  /* ---- mood and energy: a labelled scale, not a row of faces ---- */
  .hl-scale { display: flex; gap: 6px; flex: none; }
  .hl-scale button { width: 46px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2);
                  border-radius: 11px; padding: 6px 0 7px; cursor: pointer; font-family: inherit;
                  transition: border-color .14s, background .14s, color .14s, transform .12s; }
  .hl-scale button:hover { transform: translateY(-2px); border-color: var(--ink); color: var(--ink); }
  .hl-scale button.on { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .hl-scale button b { display: block; font-family: var(--font-display); font-size: 15px; font-weight: 700; line-height: 1; }
  .hl-scale button span { display: block; font-family: var(--font-mono); font-size: 8.5px; letter-spacing: .06em;
                       text-transform: uppercase; margin-top: 4px; opacity: .75; }
  @media (max-width: 620px) { .hl-scale { flex: 1 1 100%; } .hl-scale button { flex: 1; width: auto; } }

  /* the app's own field look */
  .hin { background: var(--paper); border: 1.5px solid var(--line-strong); border-radius: 11px;
         padding: 10px 13px; font-family: var(--font-sans); font-size: 14.5px; color: var(--ink);
         outline: none; transition: border-color .18s, box-shadow .18s; }
  .hin:focus { border-color: var(--ink); box-shadow: var(--ring); }
  .hnote { width: 100%; box-sizing: border-box; margin-top: 7px; }
  .hsave { font-size: 12.5px; color: var(--ink-3); margin-top: 14px; min-height: 18px; }
  .hsave.ok { color: var(--ink-2); }

  /* ---- the target editor ---- */
  .tg-list { display: flex; flex-direction: column; }
  .tg-row { display: flex; align-items: center; gap: 12px; padding: 14px 0; border-bottom: 1px solid var(--line); flex-wrap: wrap; }
  .tg-row:last-child { border-bottom: 0; padding-bottom: 0; }
  .tg-row.off { opacity: .5; }
  .tg-row .tn { flex: 1 1 160px; min-width: 0; }
  .tg-row .tn b { display: block; font-size: 14.5px; font-weight: 600; }
  .tg-row .tn span { display: block; font-size: 12px; color: var(--ink-3); margin-top: 2px; }
  .tg-row .tn .made { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase;
                      color: var(--ink-4); border: 1px solid var(--line); border-radius: 100px;
                      padding: 1px 7px; display: inline-block; margin-top: 5px; }
  .tg-in { position: relative; flex: none; }
  .tg-row input[type=number] { width: 108px; text-align: right; font-variant-numeric: tabular-nums; padding: 9px 11px; }
  .tg-in .tu { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); pointer-events: none;
               font-size: 11.5px; color: var(--ink-3); }
  .tg-in:has(.tu) input[type=number] { padding-right: 40px; }
  .tg-acts { display: flex; gap: 6px; flex: none; }
  .icon-act { width: 34px; height: 34px; border-radius: 10px; border: 1px solid var(--line-strong);
              background: var(--paper); color: var(--ink-2); cursor: pointer; display: grid; place-items: center;
              transition: border-color .14s, color .14s, background .14s; }
  .icon-act:hover { border-color: var(--ink); color: var(--ink); }
  .icon-act.danger:hover { border-color: var(--bad); color: var(--bad); }
  .icon-act[aria-pressed="true"] { background: var(--ink); border-color: var(--ink); color: var(--inv); }

  .hl-seg { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 11px; overflow: hidden; }
  .hl-seg button { border: 0; background: var(--paper); color: var(--ink-2); font-family: var(--font-sans); font-size: 12.5px;
                padding: 9px 13px; cursor: pointer; transition: background .14s, color .14s; white-space: nowrap; }
  .hl-seg button + button { border-left: 1px solid var(--line-strong); }
  .hl-seg button.on { background: var(--ink); color: var(--inv); font-weight: 600; }

  .tg-new { display: flex; gap: 10px; flex-wrap: wrap; align-items: flex-end; }
  .tg-fld { display: flex; flex-direction: column; gap: 6px; flex: 0 0 auto; }
  .tg-fld.tg-grow { flex: 1 1 180px; }
  .tg-fld > span { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .13em; text-transform: uppercase; color: var(--ink-4); }
  .tg-fld .hin { width: 100%; box-sizing: border-box; }
  .tg-fld input[type=number] { width: 96px; }
  .tg-fld input.nw-unit { width: 110px; }

  /* ---- the last two weeks ---- */
  .wk { display: flex; align-items: stretch; gap: 6px; height: 150px; }
  .wk .d { flex: 1; display: flex; flex-direction: column; gap: 7px; min-width: 0; height: 100%; }
  .wk .bar { flex: 1; width: 100%; max-width: 26px; margin: 0 auto; background: var(--paper-3); border-radius: 6px 6px 3px 3px; position: relative; overflow: hidden; }
  .wk .bar > i { position: absolute; left: 0; right: 0; bottom: 0; background: var(--ink); border-radius: 6px 6px 3px 3px; transition: height .5s cubic-bezier(.2,.7,.2,1); }
  .wk .lb { flex: none; text-align: center; font-family: var(--font-mono); font-size: 9.5px; color: var(--ink-4); letter-spacing: .04em; white-space: nowrap; }
  .wk .d.today .lb { color: var(--ink); font-weight: 600; }

  .hl-strip { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; margin-bottom: 16px; }
  .hl-stat { border: 1px solid var(--line); border-radius: 16px; background: var(--surface); padding: 16px 18px; }
  .hl-stat b { display: block; font-family: var(--font-display); font-size: 30px; font-weight: 700; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .hl-stat span { display: block; font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); margin-top: 8px; }

  /* ---- what you wrote ---- */
  .jrn .j { display: flex; gap: 14px; padding: 12px 0; border-bottom: 1px solid var(--line); }
  .jrn .j:first-child { padding-top: 0; }
  .jrn .j:last-child { border-bottom: 0; padding-bottom: 0; }
  .jrn .j time { flex: none; width: 92px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); padding-top: 3px; }
  .jrn .j p { margin: 0; font-size: 14.5px; line-height: 1.6; }
  .hl-empty { color: var(--ink-3); font-size: 14px; line-height: 1.65; margin: 0; }

  .disclaim { margin-top: 34px; padding: 16px 18px; border: 1px dashed var(--line-strong); border-radius: 14px; color: var(--ink-3); font-size: 12.5px; line-height: 1.65; }

  .hl-retry { margin-top: 12px; border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px; padding: 7px 15px; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; cursor: pointer; }
  .hl-retry:hover { border-color: var(--ink); color: var(--ink); }
`;

/* ================= icons (legacy line glyphs, 1:1) ================= */
const Ic = ({ d, size = 17, sw = 1.9 }: { d: string; size?: number; sw?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={sw}
    strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: d }} />
);
const ICON: Record<string, string> = {
  sleep_h: '<path d="M3 18v-7a1 1 0 0 1 1-1h13a4 4 0 0 1 4 4v4"/><path d="M3 14h18"/><circle cx="7.5" cy="11.5" r="1.6"/>',
  water: '<path d="M12 3.5s5.5 5.7 5.5 9.4a5.5 5.5 0 0 1-11 0C6.5 9.2 12 3.5 12 3.5z"/>',
  move_min: '<path d="M4 20l3.5-5 3-2.5"/><path d="M7.5 15l-1-4.5 4-3 3 2 3 .8"/><path d="M13.5 12.5l2.5 3 1 4.5"/><circle cx="14.2" cy="4.6" r="1.9"/>',
  screen_h: '<rect x="7" y="2.6" width="10" height="18.8" rx="2.4"/><path d="M10.8 5.4h2.4"/>',
  mood: '<circle cx="12" cy="12" r="8.6"/><path d="M8.7 14.2a4.2 4.2 0 0 0 6.6 0"/><path d="M9.3 9.6h.01M14.7 9.6h.01" stroke-width="2.4"/>',
  energy: '<path d="M13.2 2.8L5.4 13.4h5.3l-.9 7.8 7.8-10.6h-5.3z"/>',
  note: '<path d="M4 20.2l.9-3.9L15.6 5.6a2 2 0 0 1 2.8 2.8L7.7 19.1z"/><path d="M14 7.4l2.6 2.6"/>',
  custom: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18"/>',
  eye: '<path d="M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
  eyeOff: '<path d="M4 4l16 16"/><path d="M9.6 5.9A9.6 9.6 0 0 1 12 5.6c6 0 9.5 6.2 9.5 6.2a17 17 0 0 1-3.5 4.2"/><path d="M6.3 7.9A16.7 16.7 0 0 0 2.5 11.8S6 18 12 18a9.4 9.4 0 0 0 3.4-.6"/>',
  /* tab strip rows — the legacy side-nav glyphs */
  tabToday: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M8.5 14.5l2.2 2.2 4.3-4.3"/>',
  tabTrends: '<path d="M6 20v-7M12 20V8M18 20v-4"/><path d="M3 20h18"/>',
  tabJournal: '<path d="M4 5.2A2.2 2.2 0 0 1 6.2 3H18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H6.2A2.2 2.2 0 0 0 4 21z"/><path d="M8 7.5h7M8 11h5"/>',
  tabTargets: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
};

/* ================= the metrics (ported 1:1) ================= */
/* `lower` marks the ones where a smaller number is the good outcome. */
interface BuiltinMetric { k: string; label: string; hint: string; unit: string; step: number; dec: number; max: number; lower?: boolean; quick: number[] }
const BUILTIN: BuiltinMetric[] = [
  { k: "sleep_h", label: "Sleep", hint: "Last night, in hours", unit: "h", step: 0.5, dec: 1, max: 24, quick: [6, 7, 8, 9] },
  { k: "water", label: "Water", hint: "Glasses today", unit: "", step: 1, dec: 0, max: 40, quick: [4, 6, 8, 10] },
  { k: "move_min", label: "Movement", hint: "Minutes on your feet", unit: "min", step: 5, dec: 0, max: 1440, quick: [15, 30, 45, 60] },
  { k: "screen_h", label: "Screen time", hint: "Hours, outside studying", unit: "h", step: 0.5, dec: 1, max: 24, lower: true, quick: [1, 2, 3, 4] },
];
const BUILTIN_KEY: Record<string, BuiltinMetric> = {};
BUILTIN.forEach((m) => { BUILTIN_KEY[m.k] = m; });
const DEFAULTS: Record<string, number> = { sleep_h: 8, water: 8, move_min: 30, screen_h: 4 };

const SCALES: { k: "mood" | "energy"; label: string; hint: string; words: string[] }[] = [
  { k: "mood", label: "Mood", hint: "How the day felt", words: ["Awful", "Poor", "OK", "Good", "Great"] },
  { k: "energy", label: "Energy", hint: "How much you had", words: ["Empty", "Low", "OK", "Good", "Full"] },
];

interface CustomMetric { key: string; label: string; unit: string; target: number; step: number; dec: number; lower: boolean }
interface Metric { k: string; label: string; hint: string; unit: string; step: number; dec: number; max: number; lower?: boolean; quick?: number[]; target: number; builtin?: boolean; custom?: boolean }
interface DayRow {
  day: string;
  mood?: number | null; energy?: number | null; note?: string | null;
  extra: Record<string, unknown>;
  [k: string]: unknown;
}

/* ================= helpers (ported 1:1) ================= */
function dayKey(d: Date): string {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function num(v: unknown): number | null { const n = Number(v); return isFinite(n) ? n : null; }
function fmt(v: number | null | undefined, dec: number): string {
  if (v == null) return "—";
  return dec ? String(Math.round(v * 10) / 10) : String(Math.round(v));
}
function readCustom(raw: unknown): CustomMetric[] {
  const arr = Array.isArray(raw) ? raw : [];
  return arr.map((c): CustomMetric | null => {
    if (!c || typeof c !== "object") return null;
    const cr = c as Record<string, unknown>;
    const key = String(cr.key || "").slice(0, 40);
    const label = String(cr.label || "").trim().slice(0, 24);
    const t = Number(cr.target);
    if (!key || !label || !isFinite(t) || t <= 0) return null;
    return {
      key, label, unit: String(cr.unit || "").trim().slice(0, 8),
      target: t, step: Number(cr.step) > 0 ? Number(cr.step) : 1,
      dec: Number(cr.dec) === 1 ? 1 : 0, lower: !!cr.lower,
    };
  }).filter((x): x is CustomMetric => !!x).slice(0, 12);
}

/* ---------- how good a day was, 0..1 per metric (ported 1:1) ---------- */
function metricScore(m: Metric, value: number | null): number | null {
  if (value == null) return null;
  const t = Number(m.target); if (!t) return null;
  if (m.lower) return value <= t ? 1 : Math.max(0, t / value);
  return Math.max(0, Math.min(1, value / t));
}

/* One-tap values, so the common answer is never a dozen taps on "+". */
function quickValues(m: Metric): number[] {
  if (m.quick) return m.quick.slice();
  const t = Number(m.target) || 1, st = m.step || 1;
  const raw = [st, Math.round((t / 2) / st) * st, t, t + st];
  const seen: Record<number, 1> = {}; const out: number[] = [];
  raw.forEach((v) => {
    v = Math.round(v * 100) / 100;
    if (v <= 0 || seen[v]) return;
    seen[v] = 1; out.push(v);
  });
  return out.sort((a, b) => a - b).slice(0, 4);
}

/* ================= panes ================= */
type TabName = "today" | "trends" | "journal" | "targets";
const PANES: Record<TabName, { title: string; lede: string; icon: string }> = {
  today: {
    title: "Check in", icon: "tabToday",
    lede: "English is one part of a day. Sleep, water, movement and how you actually feel are the rest of it — and they decide whether the studying sticks. Log them in ten seconds.",
  },
  trends: {
    title: "Trends", icon: "tabTrends",
    lede: "Two weeks of days, side by side. One thin day means nothing; five in a row is worth noticing.",
  },
  journal: {
    title: "Journal", icon: "tabJournal",
    lede: "The one line you wrote at the end of each day, newest first.",
  },
  targets: {
    title: "Targets", icon: "tabTargets",
    lede: "What you are aiming for — yours to add to, switch off or delete. Nothing here is scored against anybody else.",
  },
};
const TAB_ORDER: TabName[] = ["today", "trends", "journal", "targets"];
const TAB_LABEL: Record<TabName, string> = { today: "Check in", trends: "Trends", journal: "Journal", targets: "Targets" };

interface Msg { t: string; ok: boolean }

function Inner() {
  const v = useVocab();
  const uid = v.user?.id;

  /* legacy state, held in refs and mutated in place the way health.js did;
     `force` repaints after each mutation */
  const todayRef = useRef(dayKey(new Date()));
  const daysRef = useRef<Record<string, DayRow>>({});
  const targetsRef = useRef<Record<string, number>>({ ...DEFAULTS });
  const customRef = useRef<CustomMetric[]>([]);
  const offRef = useRef<string[]>([]);

  const [phase, setPhase] = useState<"loading" | "ready" | "error">("loading");
  const [tab, setTabState] = useState<TabName>("today");
  const [hMsg, setHMsg] = useState<Msg | null>(null);
  const [tgMsg, setTgMsg] = useState<Msg | null>(null);
  const [nwMsg, setNwMsg] = useState<Msg | null>(null);
  const [nwDir, setNwDir] = useState<"up" | "down">("up");
  const [, force] = useState(0);
  const rerender = () => force((x) => x + 1);

  const saveT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tgSaveT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const firstShow = useRef(true);
  const nwLabel = useRef<HTMLInputElement>(null);
  const nwUnit = useRef<HTMLInputElement>(null);
  const nwTarget = useRef<HTMLInputElement>(null);
  const nwStep = useRef<HTMLInputElement>(null);

  const today = todayRef.current;
  function todayRow(): DayRow {
    const days = daysRef.current;
    const r = days[today] || (days[today] = { day: today, extra: {} });
    if (!r.extra || typeof r.extra !== "object") r.extra = {};
    return r;
  }

  /* The one list everything else reads: built-ins that are still on, then the
     ones that were invented, in the order they were made. */
  function metrics(): Metric[] {
    const out: Metric[] = BUILTIN
      .filter((m) => offRef.current.indexOf(m.k) < 0)
      .map((m) => ({ ...m, target: Number(targetsRef.current[m.k]) || DEFAULTS[m.k], builtin: true }));
    customRef.current.forEach((c) => {
      out.push({
        k: c.key, label: c.label,
        hint: (c.lower ? "Stay under " : "") + fmt(c.target, c.dec) + (c.unit ? " " + c.unit : "") + " a day",
        unit: c.unit || "", step: c.step || 1, dec: c.dec || 0, max: 100000,
        lower: !!c.lower, target: c.target, custom: true,
      });
    });
    return out;
  }
  const valueOf = (row: DayRow, m: Metric): number | null => (m.custom ? num((row.extra || {})[m.k]) : num(row[m.k]));
  function setValue(row: DayRow, m: Metric, val: number | null) {
    if (m.custom) { if (!row.extra) row.extra = {}; row.extra[m.k] = val; }
    else row[m.k] = val;
  }
  function dayScore(row?: DayRow): number | null {
    if (!row) return null;
    let sum = 0, n = 0;
    metrics().forEach((m) => {
      const s = metricScore(m, valueOf(row, m));
      if (s != null) { sum += s; n++; }
    });
    return n ? sum / n : null;
  }

  /* ---------- load ---------- */
  const load = useCallback(async () => {
    if (!uid || !hasSupabase) { setPhase("ready"); return; }
    setPhase("loading");
    try {
      const sb = supabase();
      const from = dayKey(new Date(Date.now() - 13 * 864e5));
      const [tr, dr] = await Promise.all([
        sb.from("health_targets").select("sleep_h,water,move_min,screen_h,custom,off").eq("user_id", uid).maybeSingle(),
        sb.from("health_days").select("day,sleep_h,water,move_min,screen_h,mood,energy,note,extra").eq("user_id", uid).gte("day", from).order("day", { ascending: false }),
      ]);
      if (tr.error || dr.error) { setPhase("error"); return; }
      targetsRef.current = { ...DEFAULTS };
      customRef.current = []; offRef.current = [];
      const t = tr.data as Record<string, unknown> | null;
      if (t) {
        BUILTIN.forEach((m) => { const val = num(t[m.k]); if (val != null) targetsRef.current[m.k] = val; });
        customRef.current = readCustom(t.custom);
        offRef.current = (Array.isArray(t.off) ? t.off : []).map(String).filter((k) => !!BUILTIN_KEY[k]).slice(0, 4);
      }
      const days: Record<string, DayRow> = {};
      (((dr.data || []) as unknown) as DayRow[]).forEach((r) => {
        if (!r.extra || typeof r.extra !== "object") r.extra = {};
        days[String(r.day).slice(0, 10)] = r;
      });
      daysRef.current = days;
      setPhase("ready");
    } catch { setPhase("error"); }
  }, [uid]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => () => {
    if (saveT.current) clearTimeout(saveT.current);
    if (tgSaveT.current) clearTimeout(tgSaveT.current);
  }, []);

  /* ---------- saving the day (debounced: the steppers are meant to be tapped fast) ---------- */
  const saveToday = async () => {
    const row = todayRow();
    if (!uid || !hasSupabase) { setHMsg({ t: "Not saved — check your connection and try again.", ok: false }); return; }
    const patch: Record<string, unknown> = { user_id: uid, day: today, updated_at: new Date().toISOString() };
    BUILTIN.forEach((m) => { patch[m.k] = num(row[m.k]); });
    patch.mood = row.mood == null ? null : Math.round(Number(row.mood));
    patch.energy = row.energy == null ? null : Math.round(Number(row.energy));
    patch.note = (row.note || "").trim() ? String(row.note).trim().slice(0, 500) : null;
    // only the keys that still exist, so a deleted target stops being written
    const live: Record<string, number> = {};
    customRef.current.forEach((c) => { const val = num((row.extra || {})[c.key]); if (val != null) live[c.key] = val; });
    patch.extra = live;
    try {
      const r = await supabase().from("health_days").upsert(patch, { onConflict: "user_id,day" });
      if (r && r.error) throw r.error;
      setHMsg({ t: "Saved", ok: true });
      rerender();
    } catch {
      setHMsg({ t: "Not saved — check your connection and try again.", ok: false });
    }
  };
  const queueSave = () => {
    setHMsg({ t: "Saving…", ok: false });
    if (saveT.current) clearTimeout(saveT.current);
    saveT.current = setTimeout(saveToday, 700);
  };

  /* ---------- saving the targets ---------- */
  const saveTargets = async (setMsg: (m: Msg | null) => void): Promise<boolean> => {
    setMsg({ t: "Saving…", ok: false });
    if (!uid || !hasSupabase) { setMsg({ t: "Not saved — please try again.", ok: false }); return false; }
    const patch: Record<string, unknown> = {
      user_id: uid, updated_at: new Date().toISOString(),
      custom: customRef.current, off: offRef.current,
    };
    BUILTIN.forEach((m) => { patch[m.k] = targetsRef.current[m.k]; });
    try {
      const r = await supabase().from("health_targets").upsert(patch, { onConflict: "user_id" });
      if (r && r.error) throw r.error;
      setMsg({ t: "Saved", ok: true });
      rerender();
      return true;
    } catch { setMsg({ t: "Not saved — please try again.", ok: false }); return false; }
  };
  const queueTargetSave = () => {
    if (tgSaveT.current) clearTimeout(tgSaveT.current);
    tgSaveT.current = setTimeout(() => { saveTargets(setTgMsg); }, 500);
  };

  /* ================= the check-in ================= */
  const commit = (m: Metric, next: number | null) => {
    const row = todayRow();
    if (next == null) setValue(row, m, null);
    else setValue(row, m, Math.max(0, Math.min(m.max, Math.round(next * 100) / 100)));
    rerender(); queueSave();
  };

  /* ================= panes ================= */
  const show = (name: TabName) => {
    setTabState(name);
    try { if (location.hash.slice(1) !== name) history.replaceState(null, "", "#" + name); } catch { /* sandboxed */ }
    // moving between panes returns you to the top; arriving on the page does not
    if (!firstShow.current) {
      try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch { window.scrollTo(0, 0); }
    }
    firstShow.current = false;
  };
  useEffect(() => {
    const fromHash = () => {
      const h = location.hash.slice(1) as TabName;
      if (PANES[h]) setTabState(h);
    };
    fromHash();
    firstShow.current = false;
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  /* ================= derived (paintBalance / paintRail / paintWeeks / paintJournal) ================= */
  const list = metrics();
  const row = todayRow();
  const score = dayScore(row);
  const logged = list.filter((m) => valueOf(row, m) != null).length;
  const pct = score == null ? 0 : Math.round(score * 100);

  let balHead: string, balSub: string;
  if (!list.length) {
    balHead = "Nothing to track yet"; balSub = "Add a target and it appears here.";
  } else if (!logged) {
    balHead = "Nothing logged yet"; balSub = "Tap a number below — one is enough to start.";
  } else {
    balHead = pct >= 90 ? "A good day" : pct >= 60 ? "A decent day" : pct >= 30 ? "A thin day" : "A hard day";
    balSub = logged + " of " + list.length + " logged" +
      (row.mood ? " · mood " + row.mood + "/5" : "") + (row.energy ? " · energy " + row.energy + "/5" : "");
  }
  let todayTag = today;
  try { todayTag = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" }); } catch { /* keep key */ }

  /* the last two weeks */
  const wkCells: { key: string; today: boolean; title: string; h: number; lbl: string }[] = [];
  const wkScores: { key: string; s: number | null }[] = [];
  const sleeps: number[] = [], moves: number[] = [], moods: number[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5);
    const key = dayKey(d), r = daysRef.current[key], s = dayScore(r);
    wkScores.push({ key, s });
    if (r) {
      if (num(r.sleep_h) != null) sleeps.push(num(r.sleep_h) as number);
      if (num(r.move_min) != null) moves.push(num(r.move_min) as number);
      if (num(r.mood) != null) moods.push(num(r.mood) as number);
    }
    const h = s == null ? 0 : Math.max(4, Math.round(s * 100));
    let lbl: string;
    try { lbl = d.toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2); } catch { lbl = String(d.getDate()); }
    wkCells.push({
      key, today: key === today, h, lbl,
      title: key + (s == null ? " — nothing logged" : " — " + Math.round(s * 100) + "%"),
    });
  }
  // a day counts towards the streak once anything at all is logged on it
  let streak = 0;
  for (let j = wkScores.length - 1; j >= 0; j--) {
    if (wkScores[j].s != null) streak++;
    else if (wkScores[j].key !== today) break; // today still empty does not break yesterday's run
  }
  const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
  const stAvgSleep = sleeps.length ? Math.round((avg(sleeps) as number) * 10) / 10 + "h" : "—";
  const stMove = moves.length ? Math.round(avg(moves) as number) + "m" : "—";
  const stMood = moods.length ? Math.round((avg(moods) as number) * 10) / 10 + "/5" : "—";
  const wkLogged = wkScores.filter((x) => x.s != null).length;

  /* the counts beside the tab rows (legacy paintRail) */
  const nToday = score == null ? "" : pct + "%";
  const nTrend = wkLogged ? wkLogged + "/14" : "";
  const noteKeys = Object.keys(daysRef.current).filter((k) => ((daysRef.current[k].note || "") as string).trim()).sort().reverse();
  const nJrn = noteKeys.length ? String(noteKeys.length) : "";
  const tabCount: Record<TabName, string> = { today: nToday, trends: nTrend, journal: nJrn, targets: "" };

  /* journal entries, newest first */
  const jrnKeys = noteKeys.slice(0, 14);

  /* ================= target editor handlers ================= */
  const toggleBuiltin = (k: string) => {
    const i = offRef.current.indexOf(k);
    if (i >= 0) offRef.current.splice(i, 1); else offRef.current.push(k);
    rerender();
    saveTargets(setTgMsg);
  };
  const deleteCustom = (key: string) => {
    const m = customRef.current.filter((c) => c.key === key)[0];
    if (!m) return;
    if (!confirm('Delete "' + m.label + '"? It stops being tracked from today.')) return;
    customRef.current = customRef.current.filter((c) => c.key !== key);
    rerender();
    saveTargets(setTgMsg);
  };
  const commitTarget = (k: string, raw: string) => {
    const val = Number(raw);
    const b = BUILTIN_KEY[k], max = b ? b.max : 100000;
    if (!isFinite(val) || val <= 0 || val > max) {
      setTgMsg({ t: "A target has to be a number above zero.", ok: false });
      return;
    }
    const rounded = Math.round(val * 100) / 100;
    if (b) targetsRef.current[k] = rounded;
    else customRef.current.forEach((c) => { if (c.key === k) c.target = rounded; });
    rerender();
    queueTargetSave();
  };

  /* ---------- making a new one ---------- */
  const addNew = async () => {
    const label = (nwLabel.current?.value || "").trim().slice(0, 24);
    const unit = (nwUnit.current?.value || "").trim().slice(0, 8);
    const target = Number(nwTarget.current?.value);
    let step = Number(nwStep.current?.value);
    const lower = nwDir === "down";

    if (!label) { setNwMsg({ t: "Give it a name first.", ok: false }); return; }
    if (!isFinite(target) || target <= 0 || target > 100000) { setNwMsg({ t: "The daily amount has to be a number above zero.", ok: false }); return; }
    if (!isFinite(step) || step <= 0) step = target >= 20 ? 5 : 1;
    if (customRef.current.length >= 12) { setNwMsg({ t: "Twelve of your own is the limit — delete one first.", ok: false }); return; }
    const taken = customRef.current.map((c) => c.label).concat(BUILTIN.map((b) => b.label))
      .some((l) => l.toLowerCase() === label.toLowerCase());
    if (taken) { setNwMsg({ t: "You are already tracking something by that name.", ok: false }); return; }

    customRef.current.push({
      key: "c_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      label, unit,
      target: Math.round(target * 100) / 100,
      step: Math.round(step * 100) / 100,
      dec: (target % 1 || step % 1) ? 1 : 0,
      lower,
    });
    if (nwLabel.current) nwLabel.current.value = "";
    if (nwUnit.current) nwUnit.current.value = "";
    if (nwTarget.current) nwTarget.current.value = "";
    if (nwStep.current) nwStep.current.value = "";
    rerender();
    const ok = await saveTargets(setNwMsg);
    if (ok) setNwMsg({ t: "Added — it is on your check-in now.", ok: true });
  };

  const tgOn = list.length;

  /* ================= render ================= */
  return (
    <main className="wrap py-8 lg:py-10" style={{ ["--w" as string]: "1040px" }}>
      <style>{CSS}</style>

      <header className="hl-head">
        <div className="hl-top">
          <div style={{ minWidth: 0 }}>
            <div className="hl-crumb">My life · the rest of you</div>
            <h1>{PANES[tab].title}</h1>
          </div>
          <span className="hl-grow" />
        </div>
        <p>{PANES[tab].lede}</p>
        {/* the four legacy side rows, with the same counts */}
        <div className="hl-tabs" role="tablist" aria-label="My health sections">
          {TAB_ORDER.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t}
              className={tab === t ? "on" : ""} onClick={() => show(t)}>
              <Ic d={ICON[PANES[t].icon]} size={15} />
              {TAB_LABEL[t]}
              {tabCount[t] ? <span className={"ct" + (t === "today" ? " good" : "")}>{tabCount[t]}</span> : null}
            </button>
          ))}
        </div>
      </header>

      {phase === "loading" ? (
        <div className="hcard" style={{ marginTop: 22 }}>
          <p className="hl-empty">Loading your days…</p>
        </div>
      ) : phase === "error" ? (
        <div className="hcard" style={{ marginTop: 22 }}>
          <p className="hl-empty">Could not load your health diary — check your connection.</p>
          <button className="hl-retry" type="button" onClick={load}>Try again</button>
        </div>
      ) : (
        <>
          {/* ---------------- CHECK IN ---------------- */}
          {tab === "today" && (
            <section>
              <div className="bal-card" aria-label="Today's balance">
                <div className="bal-main">
                  <div className="bal-body">
                    <div className="bal-label">Today</div>
                    <div className="bal-head">{balHead}</div>
                    <div className="bal-sub">{balSub}</div>
                  </div>
                  <div className="bal-actions">
                    <button className="btn btn-ghost" type="button" onClick={() => show("targets")}>Targets</button>
                  </div>
                </div>
                <div className="bal-prog">
                  <div className="bal-top">
                    <span>{score != null && pct >= 100 ? "A full day" : "Today's balance"}</span>
                    <b>{pct}%</b>
                  </div>
                  <div className="bal-bar"><i style={{ width: pct + "%" }} /></div>
                  <div className="bal-marks">
                    {list.map((m) => {
                      const mv = valueOf(row, m);
                      const s = metricScore(m, mv);
                      return (
                        <div key={m.k} className={"bal-mark" + (s != null && s >= 1 ? " done" : "")}>
                          <b>{(mv == null ? "—" : fmt(mv, m.dec)) + " / " + fmt(m.target, m.dec) + (m.unit ? " " + m.unit : "")}</b>
                          <span>{m.label}{m.lower ? " (under)" : ""}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="hl-rowhead"><h2>Today</h2><span className="hl-grow" /><span className="hl-note">{todayTag}</span></div>
              <div className="hcard">
                {list.map((m) => {
                  const mv = valueOf(row, m);
                  const s = metricScore(m, mv);
                  return (
                    <div key={m.k} className={"hrow" + (s != null && s >= 1 ? " done" : "")}>
                      <div className="hi"><Ic d={m.builtin ? ICON[m.k] : ICON.custom} /></div>
                      <div className="hl"><b>{m.label}</b><span>{m.hint}</span></div>
                      <div className="hl-step">
                        <button type="button" aria-label={"Less " + m.label}
                          disabled={mv == null || mv <= 0}
                          onClick={() => {
                            const cur = valueOf(todayRow(), m);
                            // the first tap on an untouched metric starts at one step, not at zero
                            commit(m, cur == null ? 0 : cur - m.step);
                          }}>&minus;</button>
                        <span className="val">
                          {/* typing the number straight in — the fast path when the answer is not near zero */}
                          <input
                            key={m.k + ":" + (mv == null ? "" : fmt(mv, m.dec))}
                            type="number" inputMode="decimal" step={m.step} min={0} max={m.max}
                            defaultValue={mv == null ? "" : fmt(mv, m.dec)}
                            placeholder="0" aria-label={m.label}
                            onBlur={(e) => {
                              const val = String(e.target.value).trim();
                              const next = val === "" ? null : num(val);
                              if ((next == null ? null : next) !== mv) commit(m, next);
                            }}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); (e.target as HTMLInputElement).blur(); } }}
                          />
                          {m.unit ? <small>{m.unit}</small> : null}
                        </span>
                        <button type="button" aria-label={"More " + m.label}
                          onClick={() => {
                            const cur = valueOf(todayRow(), m);
                            commit(m, cur == null ? m.step : cur + m.step);
                          }}>+</button>
                      </div>
                      <div className="hl-quick">
                        {quickValues(m).map((q) => {
                          const isGoal = Math.abs(q - m.target) < 1e-9;
                          return (
                            <button key={q} type="button"
                              className={(mv === q ? "on " : "") + (isGoal ? "goal" : "")}
                              title={isGoal ? "Your target" : undefined}
                              onClick={() => commit(m, valueOf(todayRow(), m) === q ? null : q)}>
                              {fmt(q, m.dec)}{m.unit ? " " + m.unit : ""}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                {SCALES.map((s) => {
                  const sv = num(row[s.k]);
                  return (
                    <div key={s.k} className="hrow">
                      <div className="hi"><Ic d={ICON[s.k]} /></div>
                      <div className="hl"><b>{s.label}</b><span>{s.hint}</span></div>
                      <div className="hl-scale">
                        {s.words.map((w, i) => {
                          const n = i + 1;
                          return (
                            <button key={n} type="button" className={sv === n ? "on" : ""}
                              aria-pressed={sv === n} aria-label={s.label + " " + n + " of 5"}
                              onClick={() => {
                                const r2 = todayRow();
                                r2[s.k] = (num(r2[s.k]) === n) ? null : n;
                                rerender(); queueSave();
                              }}>
                              <b>{n}</b><span>{w}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}

                <div className="hrow" style={{ alignItems: "flex-start" }}>
                  <div className="hi"><Ic d={ICON.note} /></div>
                  <div className="hl" style={{ flex: "1 1 200px" }}>
                    <b>One line about today</b>
                    <input className="hin hnote" type="text" maxLength={500}
                      placeholder="Anything worth remembering."
                      value={String(row.note ?? "")}
                      onChange={(e) => { todayRow().note = e.target.value; rerender(); queueSave(); }} />
                  </div>
                </div>
                <div className={"hsave" + (hMsg?.ok ? " ok" : "")}>{hMsg?.t || ""}</div>
              </div>

              <p className="disclaim">Flamona is not a doctor and this page is not medical advice — it is a habit
                diary, the same as writing it on paper. If something about your health worries you, talk to a
                doctor. What you log here is private to your account: no teacher, no leaderboard, nobody else sees it.</p>
            </section>
          )}

          {/* ---------------- TRENDS ---------------- */}
          {tab === "trends" && (
            <section>
              <div className="hl-strip" style={{ marginTop: 22 }}>
                <div className="hl-stat"><b>{streak}</b><span>Day streak</span></div>
                <div className="hl-stat"><b>{stAvgSleep}</b><span>Average sleep</span></div>
                <div className="hl-stat"><b>{stMove}</b><span>Movement / day</span></div>
                <div className="hl-stat"><b>{stMood}</b><span>Average mood</span></div>
              </div>
              <div className="hl-rowhead" style={{ marginTop: 26 }}>
                <h2>The last two weeks</h2><span className="hl-grow" />
                <span className="hl-note">{wkLogged} of 14 days logged</span>
              </div>
              <div className="hcard">
                <div className="wk">
                  {wkCells.map((c) => (
                    <div key={c.key} className={"d" + (c.today ? " today" : "")} title={c.title}>
                      <div className="bar"><i style={{ height: c.h + "%" }} /></div>
                      <div className="lb">{c.lbl}</div>
                    </div>
                  ))}
                </div>
              </div>
              <p className="hl-empty" style={{ marginTop: 16 }}>Each bar is that day&apos;s balance — how close the four numbers
                came to your targets. An empty bar is a day nothing was logged, not a bad day.</p>
            </section>
          )}

          {/* ---------------- JOURNAL ---------------- */}
          {tab === "journal" && (
            <section>
              <div className="hl-rowhead" style={{ marginTop: 22 }}>
                <h2>What you wrote</h2><span className="hl-grow" />
                <span className="hl-note">{jrnKeys.length ? jrnKeys.length + (jrnKeys.length === 1 ? " entry" : " entries") : ""}</span>
              </div>
              <div className="hcard">
                <div className="jrn">
                  {!jrnKeys.length ? (
                    <p className="hl-empty">Nothing written down yet. The one line on Check in is the whole feature.</p>
                  ) : (
                    jrnKeys.map((k) => {
                      let lbl = k;
                      try { lbl = new Date(k + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short" }); } catch { /* keep key */ }
                      return (
                        <div className="j" key={k}>
                          <time dateTime={k}>{lbl}</time>
                          <p>{String(daysRef.current[k].note || "")}</p>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </section>
          )}

          {/* ---------------- TARGETS ---------------- */}
          {tab === "targets" && (
            <section>
              <div className="hl-rowhead" style={{ marginTop: 22 }}>
                <h2>What a good day looks like</h2><span className="hl-grow" />
                <span className="hl-note">{tgOn + (tgOn === 1 ? " target" : " targets")}</span>
              </div>
              <div className="hcard">
                <p className="hl-empty" style={{ marginBottom: 4 }}>Each one is a number you are aiming for. &quot;Stay under&quot; flips it —
                  you are trying to keep below the figure rather than reach it. Switch one off and it leaves the check-in
                  without losing what you have already logged; delete one you made and it goes for good.</p>
                <div className="tg-list">
                  {!BUILTIN.length && !customRef.current.length ? (
                    <p className="hl-empty">Every target is switched off. Add one below.</p>
                  ) : (
                    <>
                      {BUILTIN.map((m) => {
                        const isOff = offRef.current.indexOf(m.k) >= 0;
                        const tv = Number(targetsRef.current[m.k]) || DEFAULTS[m.k];
                        return (
                          <div key={m.k} className={"tg-row" + (isOff ? " off" : "")}>
                            <div className="tn"><b>{m.label}</b><span>{(m.lower ? "Stay under it" : "Reach it") + " every day"}</span></div>
                            <div className="tg-in">
                              <input className="hin" type="number" min={0.5} max={m.max} step={m.step}
                                key={m.k + ":" + tv} defaultValue={tv} disabled={isOff}
                                aria-label={m.label + " target"}
                                onBlur={(e) => { if (Number(e.target.value) !== tv) commitTarget(m.k, e.target.value); }}
                                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); (e.target as HTMLInputElement).blur(); } }} />
                              {m.unit ? <span className="tu">{m.unit}</span> : null}
                            </div>
                            <div className="tg-acts">
                              <button type="button" className="icon-act" aria-pressed={isOff}
                                title={isOff ? "Track this again" : "Stop tracking this"}
                                onClick={() => toggleBuiltin(m.k)}>
                                <Ic d={isOff ? ICON.eyeOff : ICON.eye} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                      {customRef.current.map((c) => (
                        <div key={c.key} className="tg-row">
                          <div className="tn">
                            <b>{c.label}</b><span>{(c.lower ? "Stay under it" : "Reach it") + " every day"}</span>
                            <span className="made">Yours</span>
                          </div>
                          <div className="tg-in">
                            <input className="hin" type="number" min={0.5} max={100000} step={c.step}
                              key={c.key + ":" + c.target} defaultValue={c.target}
                              aria-label={c.label + " target"}
                              onBlur={(e) => { if (Number(e.target.value) !== c.target) commitTarget(c.key, e.target.value); }}
                              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); (e.target as HTMLInputElement).blur(); } }} />
                            {c.unit ? <span className="tu">{c.unit}</span> : null}
                          </div>
                          <div className="tg-acts">
                            <button type="button" className="icon-act danger" title="Delete this target"
                              onClick={() => deleteCustom(c.key)}>
                              <Ic d={ICON.cross} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
                <div className={"hsave" + (tgMsg?.ok ? " ok" : "")} style={{ marginTop: 14 }}>{tgMsg?.t || ""}</div>
              </div>

              <div className="hl-rowhead"><h2>Track something else</h2></div>
              <div className="hcard">
                <p className="hl-empty" style={{ marginBottom: 16 }}>Anything you can put a daily number on — pages read, cigarettes
                  not smoked, minutes of piano. It joins the check-in straight away and counts towards your balance.</p>
                <div className="tg-new">
                  <label className="tg-fld tg-grow"><span>Name</span>
                    <input className="hin" ref={nwLabel} maxLength={24} placeholder="Reading" autoComplete="off" /></label>
                  <label className="tg-fld"><span>Unit</span>
                    <input className="hin nw-unit" ref={nwUnit} maxLength={8} placeholder="pages" autoComplete="off" /></label>
                  <label className="tg-fld"><span>A day</span>
                    <input className="hin" ref={nwTarget} type="number" min={0.5} max={100000} step={0.5} placeholder="20" /></label>
                  <label className="tg-fld"><span>Step</span>
                    <input className="hin" ref={nwStep} type="number" min={0.1} max={1000} step={0.1} placeholder="5" /></label>
                  <div className="tg-fld"><span>Aim</span>
                    <div className="hl-seg">
                      <button type="button" className={nwDir === "up" ? "on" : ""} onClick={() => setNwDir("up")}>Reach it</button>
                      <button type="button" className={nwDir === "down" ? "on" : ""} onClick={() => setNwDir("down")}>Stay under</button>
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginTop: 16, flexWrap: "wrap" }}>
                  <button className="btn btn-primary" type="button" onClick={addNew}>Add this target</button>
                  <span className={"hsave" + (nwMsg?.ok ? " ok" : "")} style={{ margin: 0 }}>{nwMsg?.t || ""}</span>
                </div>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}

export default function Health() { return <Inner />; }
