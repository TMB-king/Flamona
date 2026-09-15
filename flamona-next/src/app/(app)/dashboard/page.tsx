"use client";
/* Progress dashboard — 1:1 structural port of legacy /root/flamona/dashboard.html
   (its inline <style> + inline VW.boot script). Same sections in the same order:
   page head → today's plan → your target → 01 Overview → 02 Practice →
   03 Consistency → 04 Wellbeing → 05 Mastery → 06 Milestones → Leaderboard,
   plus the share modal and the once-a-day plan popup.
   Data contracts identical to legacy: user_state (stats/activity), speaking_mocks,
   listening_progress, article_reading, onboarding_get/onboarding_save RPCs,
   health_targets/health_days, study_plans, get_leaderboard / my_leaderboard_rank. */
import LearnCard from "@/components/LearnCard";
import LampCard from "@/components/LampCard";
import Link from "next/link";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { daysUntil } from "@/lib/deadline";
import { useT } from "@/lib/i18n";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { book, ALL_WORDS } from "@/lib/data";
import {
  achievements as buildAchievements,
  dayKey,
  fetchActivityAndStats,
  goalDetailLabel,
  goalHeadline,
  goalMarks,
  goalMeta,
  localActivity,
  type ActivityMap,
  type OnboardingRow,
} from "@/lib/dashboard";

/* ---------- bespoke CSS, copied from dashboard.html <style> with legacy vars
   translated to the SIYOH tokens (--bg→--paper, --border→--line, …) ---------- */
const CSS = `
  @keyframes shFade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes shPop { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
  @keyframes dashUp { from { opacity: 0; transform: translateY(20px) scale(.985); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
  .fade-up { animation: dashUp .75s cubic-bezier(.16,.84,.28,1) both; }
  .fade-up.d1 { animation-delay: .07s; } .fade-up.d2 { animation-delay: .14s; } .fade-up.d3 { animation-delay: .21s; }

  .page-head { padding: 46px 0 24px; }
  .page-head .top { display: flex; justify-content: space-between; align-items: flex-end; gap: 20px; flex-wrap: wrap; }
  .page-head h1 { font-family: var(--font-display); font-size: clamp(38px, 6vw, 60px); font-weight: 700; letter-spacing: -.03em; line-height: 1; margin: 14px 0 0; }
  .page-head h1 em { font-style: italic; }

  .sect { display: flex; align-items: center; gap: 12px; margin: 54px 0 18px; }
  .sect .no { font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); font-weight: 600; font-family: var(--font-mono); }
  .sect .rule { flex: 1; height: 1px; background: var(--line); }
  .sect .tag { font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); font-family: var(--font-mono); }
  .sect .tag:hover { color: var(--ink); }
  a.sect-link { text-decoration: none; }

  .ov-grid { display: grid; grid-template-columns: 1.4fr 1fr; gap: 16px; }
  @media (max-width: 880px) { .ov-grid { grid-template-columns: 1fr; } }
  .level-card { background: var(--ink); color: var(--inv); border-radius: 22px; padding: 32px 34px; position: relative; overflow: hidden; }
  /* Ulugbek with his astrolabe keeps the level card company */
  .level-card::before { content: ''; position: absolute; right: 6px; bottom: -8px; width: 46%; max-width: 230px; aspect-ratio: 523 / 680; pointer-events: none;
    background: url('/lessons/h-ulugbek.webp') right bottom / contain no-repeat; filter: invert(1); opacity: .2;
    -webkit-mask-image: linear-gradient(to left, #000 60%, transparent); mask-image: linear-gradient(to left, #000 60%, transparent); }
  .level-card::after { content: ''; position: absolute; right: -60px; top: -60px; width: 240px; height: 240px; border-radius: 50%; border: 1px solid rgba(255,255,255,.12); pointer-events: none; }
  .dark .level-card::before { filter: none; }
  .level-card > * { position: relative; }
  .lc-eyebrow { font-family: var(--font-mono); font-size: 10px; letter-spacing: .15em; text-transform: uppercase; }
  .lc-lv { font-family: var(--font-display); font-size: 76px; font-weight: 700; line-height: .92; letter-spacing: -.03em; margin: 8px 0 2px; }
  .lc-xp { font-family: var(--font-mono); font-size: 12px; }
  /* the card flips with the theme, so everything on it is drawn from the
     card's own text colour — a hard-coded white bar disappeared in dark mode
     and a --inv one disappeared in light mode */
  .lc-bar { display: block; width: 100%; height: 8px; border-radius: 6px; margin: 20px 0 8px; overflow: hidden;
    background: color-mix(in srgb, currentColor 20%, transparent); }
  .lc-bar > i { display: block; height: 100%; min-width: 6px; background: currentColor; border-radius: 6px; transition: width .8s cubic-bezier(.2,.7,.2,1); }
  .lc-pct { font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; color: currentColor; opacity: .92; }
  .lc-next { font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; color: currentColor; opacity: .66; margin-top: 2px; }
  .lc-eyebrow, .lc-xp { color: currentColor; opacity: .82; }

  .streak-card { border: 1px solid var(--line); border-radius: 22px; padding: 28px; display: flex; flex-direction: column; justify-content: space-between; background: var(--surface); }
  .streak-card .label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .streak-num { font-family: var(--font-display); font-size: 60px; font-weight: 700; line-height: 1; display: flex; align-items: baseline; gap: 10px; margin-top: 8px; }
  .streak-num .fl { color: var(--ink-3); font-size: 34px; }
  .week { display: flex; gap: 8px; margin-top: 22px; }
  .day { flex: 1; text-align: center; }
  .day .dot { height: 38px; border-radius: 9px; background: var(--paper-3); border: 1px solid var(--line); display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 11px; color: var(--ink-4); }
  .day.on .dot { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .day.today .dot { box-shadow: 0 0 0 2px var(--ink); }
  .day .dl { font-family: var(--font-mono); font-size: 8.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); margin-top: 7px; }

  .metrics { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin-top: 14px; }
  @media (max-width: 720px) { .metrics { grid-template-columns: repeat(2, 1fr); } }
  .metric { border: 1px solid var(--line); border-radius: 16px; padding: 22px 20px; background: var(--surface); text-decoration: none; color: inherit; transition: border-color .16s; }
  a.metric:hover { border-color: var(--ink); }
  .metric b { font-family: var(--font-display); font-size: 38px; font-weight: 700; line-height: 1; display: block; }
  .metric span { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); margin-top: 9px; display: block; }

  .skills { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  @media (max-width: 560px) { .skills { grid-template-columns: 1fr; } }
  .skill { border: 1px solid var(--line); border-radius: 16px; padding: 20px 20px 18px; background: var(--surface); }
  .skill .top { display: flex; align-items: baseline; gap: 6px; }
  .skill .top b { font-family: var(--font-display); font-size: 34px; font-weight: 700; line-height: 1; }
  .skill .top span { font-family: var(--font-mono); font-size: 12px; color: var(--ink-4); }
  .skill .nm { font-family: var(--font-display); font-size: 15px; font-weight: 700; margin-top: 12px; }
  .skill .sub { font-size: 11px; color: var(--ink-3); margin-top: 3px; line-height: 1.4; }

  /* the two cards share one width and one height; the goal card pushes its
     bar and message to the foot so the extra room reads as deliberate */
  .cons-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: stretch; }
  @media (max-width: 720px) { .cons-grid { grid-template-columns: 1fr; } }
  .goal-card { border: 1px solid var(--line); border-radius: 18px; padding: 22px 24px; background: var(--surface); display: flex; flex-direction: column; min-height: 168px; }
  .goal-card.done { border-color: var(--ink); }
  .goal-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; }
  .goal-top .label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .goal-count { font-size: 13px; color: var(--ink-2); }
  .goal-count b { font-family: var(--font-display); font-size: 22px; color: var(--ink); }
  .goal-bar { height: 10px; border-radius: 999px; background: var(--paper-3); overflow: hidden; margin: 16px 0 10px; }
  .goal-card .goal-bar { margin-top: auto; }
  .goal-bar > i { display: block; height: 100%; border-radius: 999px; background: var(--ink); width: 0; transition: width .5s cubic-bezier(.2,.7,.2,1); }
  .goal-msg { font-size: 11.5px; color: var(--ink-3); }

  .target-card { position: relative; overflow: hidden; isolation: isolate; display: block; background: var(--ink); color: var(--inv); border-radius: 18px; padding: 20px 24px; margin: 0 0 8px; }
  /* history on the dark card: the Registan skyline along the foot, a girih lattice fading in from the corner */
  .target-card::before { content: ''; position: absolute; z-index: -1; right: 0; bottom: -6px; width: min(560px, 70%); aspect-ratio: 680 / 193; pointer-events: none;
    background: url('/lessons/e-registan.webp') right bottom / contain no-repeat; filter: invert(1); opacity: .16;
    -webkit-mask-image: linear-gradient(to left, #000 55%, transparent); mask-image: linear-gradient(to left, #000 55%, transparent); }
  .target-card::after { content: ''; position: absolute; z-index: -1; top: -40px; right: -40px; width: 300px; height: 300px; pointer-events: none;
    background: url('/lessons/n-girih.webp') center / 300px repeat; filter: invert(1); opacity: .08;
    -webkit-mask-image: radial-gradient(circle at 100% 0, #000 20%, transparent 70%); mask-image: radial-gradient(circle at 100% 0, #000 20%, transparent 70%); }
  .dark .target-card::before, .dark .target-card::after { filter: none; }
  .target-card .tc-main { display: flex; align-items: center; gap: 18px; flex-wrap: wrap; }
  .target-card .tc-icon { font-size: 30px; line-height: 1; flex-shrink: 0; }
  .target-card .tc-body { flex: 1; min-width: 180px; }
  .target-card .tc-label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; opacity: .62; }
  .target-card .tc-goal { font-family: var(--font-display); font-size: 20px; font-weight: 600; margin-top: 4px; }
  .target-card .tc-own { font-size: 12.5px; opacity: .72; margin-top: 5px; line-height: 1.5; }
  .target-card .tc-own:empty { display: none; }
  .target-card .tc-actions { display: flex; gap: 8px; flex-shrink: 0; }
  .target-card .tc-actions .btn { padding: 8px 16px; font-size: 12.5px; }
  .target-card .btn-ghost { background: transparent; color: var(--inv); border-color: color-mix(in srgb, currentColor 30%, transparent); }
  .target-card .btn-ghost:hover { border-color: var(--inv); }
  .target-card .btn-primary { background: var(--inv); color: var(--ink); }
  .target-card .tc-prog { margin-top: 18px; padding-top: 16px; border-top: 1px solid color-mix(in srgb, currentColor 16%, transparent); }
  .target-card .tc-prog-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; opacity: .74; }
  .target-card .tc-prog-top b { font-family: var(--font-display); font-size: 19px; letter-spacing: 0; opacity: 1; }
  .target-card .tc-bar { height: 8px; border-radius: 999px; background: color-mix(in srgb, currentColor 18%, transparent); overflow: hidden; margin: 10px 0 12px; }
  .target-card .tc-bar > i { display: block; height: 100%; border-radius: 999px; background: var(--inv); width: 0; transition: width .6s cubic-bezier(.2,.7,.2,1); }
  .target-card .tc-marks { display: flex; gap: 10px; flex-wrap: wrap; }
  .target-card .tc-mark { flex: 1 1 130px; background: color-mix(in srgb, currentColor 8%, transparent); border: 1px solid color-mix(in srgb, currentColor 15%, transparent); border-radius: 12px; padding: 9px 12px; }
  .target-card .tc-mark.done { background: color-mix(in srgb, currentColor 18%, transparent); border-color: color-mix(in srgb, currentColor 32%, transparent); }
  .target-card .tc-mark b { display: block; font-family: var(--font-display); font-size: 16px; font-weight: 600; }
  .target-card .tc-mark span { display: block; font-size: 11.5px; opacity: .72; margin-top: 2px; }
  .target-card .tc-foot { position: relative; display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 14px; font-size: 12.5px; }
  .target-card .tc-deadline { opacity: .82; }
  .target-card .tc-deadline:empty { display: none; }
  .target-card .tc-date { background: transparent; border: 1px dashed color-mix(in srgb, currentColor 36%, transparent); color: inherit; font: inherit; font-size: 12.5px; padding: 5px 12px; border-radius: 999px; cursor: pointer; }
  .target-card .tc-date:hover { border-color: var(--inv); border-style: solid; }
  .target-card .tc-date:disabled { opacity: .5; cursor: default; }
  .target-card .tc-date-in { position: absolute; left: 0; bottom: 0; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
  .target-card .tc-mins-edit { display: inline-flex; align-items: center; gap: 7px; }
  .target-card .tc-mins-edit[hidden] { display: none; }
  .target-card .tc-mins-edit input { width: 62px; background: transparent; color: inherit; font: inherit;
    font-size: 12.5px; font-variant-numeric: tabular-nums; text-align: right;
    border: 1px solid color-mix(in srgb, currentColor 55%, transparent); border-radius: 999px;
    padding: 5px 10px; outline: none; -moz-appearance: textfield; }
  .target-card .tc-mins-edit input::-webkit-outer-spin-button,
  .target-card .tc-mins-edit input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .target-card .tc-mins-edit input:focus { border-color: var(--inv); }
  .target-card .tc-mins-edit .u { opacity: .78; }
  .target-card .tc-dot { opacity: .34; }
  @media (max-width: 560px) { .target-card { padding: 18px; } .target-card .tc-actions { width: 100%; } .target-card .tc-actions .btn { flex: 1; text-align: center; } .target-card .tc-mark { flex-basis: calc(50% - 5px); } }

  .wk-card { border: 1px solid var(--line); border-radius: 18px; padding: 22px 24px; background: var(--surface); display: flex; flex-direction: column; min-height: 168px; }
  .wk-card .wk-bars { margin-top: auto; }
  .wk-top { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; margin-bottom: 6px; }
  .wk-top .label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .wk-top .tot { font-size: 13px; color: var(--ink-2); }
  .wk-top .tot b { font-family: var(--font-display); font-size: 18px; color: var(--ink); }
  .wk-bars { display: flex; align-items: flex-end; gap: 6px; height: 76px; margin-top: 14px; }
  .wk-bars .col { flex: 1; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; height: 100%; }
  .wk-bars .col > i { width: 100%; border-radius: 4px 4px 2px 2px; background: var(--paper-3); transition: height .5s cubic-bezier(.2,.7,.2,1); }
  .wk-bars .col.last > i { background: var(--ink); }
  .wk-foot { display: flex; justify-content: space-between; margin-top: 8px; }
  .wk-foot span { font-family: var(--font-mono); font-size: 9px; color: var(--ink-4); }

  .heat-card { border: 1px solid var(--line); border-radius: 18px; padding: 24px 26px; background: var(--surface); margin-top: 16px; }
  .heat-head { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 18px; }
  .heat-head .label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .heat-head .act { font-size: 11.5px; color: var(--ink-2); }
  .heat-head .act b { font-family: var(--font-display); font-size: 16px; }
  .heat-wrap { overflow-x: auto; }
  .heat-body { display: flex; gap: 6px; align-items: flex-start; }
  .heat-wd { display: flex; flex-direction: column; gap: 4px; flex: none; width: 26px; }
  .heat-wd span { height: 14px; line-height: 14px; font-family: var(--font-mono); font-size: 8.5px; color: var(--ink-4); }
  .heat { display: flex; gap: 4px; }
  .heat .hcol { display: flex; flex-direction: column; gap: 4px; flex: none; }
  .heat i { width: 14px; height: 14px; border-radius: 4px; background: var(--paper-3); border: 1px solid var(--line); display: block; }
  .heat i.l1 { background: color-mix(in srgb, var(--ink) 26%, var(--paper)); border-color: transparent; }
  .heat i.l2 { background: color-mix(in srgb, var(--ink) 50%, var(--paper)); border-color: transparent; }
  .heat i.l3 { background: color-mix(in srgb, var(--ink) 74%, var(--paper)); border-color: transparent; }
  .heat i.l4 { background: var(--ink); border-color: transparent; }
  .heat i.fut { background: transparent; border-color: transparent; }
  .heat-legend { display: flex; align-items: center; gap: 6px; justify-content: flex-end; margin-top: 14px; font-family: var(--font-mono); font-size: 10px; color: var(--ink-3); }
  .heat-legend i { width: 12px; height: 12px; border-radius: 4px; display: inline-block; }

  .mast-grid { display: grid; grid-template-columns: .85fr 1.15fr; gap: 16px; align-items: stretch; }
  @media (max-width: 760px) { .mast-grid { grid-template-columns: 1fr; } }
  .ring-card { border: 1px solid var(--line); border-radius: 18px; padding: 26px; background: var(--surface); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
  .ring-box { position: relative; width: 168px; height: 168px; }
  .ring-box svg { transform: rotate(-90deg); }
  .ring-box .val { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .ring-box .val .pc { font-family: var(--font-display); font-size: 40px; font-weight: 700; line-height: 1; }
  .ring-box .val .pc small { font-size: 19px; color: var(--ink-4); }
  .ring-box .val .cl { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); margin-top: 6px; }
  .ring-card .sum { font-size: 13px; color: var(--ink-2); margin-top: 18px; line-height: 1.5; }
  .ring-card .sum b { font-family: var(--font-display); font-size: 16px; color: var(--ink); }
  .units-card { border: 1px solid var(--line); border-radius: 18px; overflow: hidden; background: var(--surface); }
  .uprow { display: flex; align-items: center; gap: 16px; padding: 15px 20px; background: var(--surface); text-decoration: none; color: inherit; }
  .uprow.alt { background: var(--paper-2); }
  .uprow:hover { background: var(--paper-3); }
  .uprow .uname { flex-shrink: 0; width: 150px; }
  .uprow .uname b { font-family: var(--font-display); font-size: 17px; font-weight: 700; letter-spacing: -.01em; display: block; }
  .uprow .uname small { font-family: var(--font-mono); font-size: 9px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); display: block; margin-top: 2px; }
  .uprow .ubar { flex: 1; height: 7px; background: var(--paper-3); border-radius: 5px; overflow: hidden; }
  .uprow .ubar > i { display: block; height: 100%; background: var(--ink); border-radius: 5px; }
  .uprow .upct { font-family: var(--font-mono); font-size: 12px; color: var(--ink-2); width: 44px; text-align: right; }
  .up-toggle { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 14px; background: var(--paper-2); border: 0; border-top: 1px solid var(--line); cursor: pointer; font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-2); }
  .up-toggle:hover { background: var(--paper-3); color: var(--ink); }
  .up-extra { display: flex; flex-direction: column; overflow: hidden; max-height: 0; opacity: 0; transition: max-height .55s cubic-bezier(.2,.7,.2,1), opacity .4s ease; }
  .up-extra.open { opacity: 1; }
  @media (max-width: 600px) { .uprow .uname { width: 110px; } .uprow .uname b { font-size: 15px; } }

  .acc { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; margin-top: 16px; }
  @media (max-width: 560px) { .acc { grid-template-columns: 1fr; } }

  .hl-card { border: 1px solid var(--line); border-radius: 18px; background: var(--surface); padding: 20px 22px; }
  .hl-main { display: flex; align-items: center; gap: 16px; flex-wrap: wrap; }
  .hl-ico { flex: none; width: 40px; height: 40px; border-radius: 12px; display: grid; place-items: center;
             background: var(--paper-2); border: 1px solid var(--line); color: var(--ink-2); }
  .hl-body { flex: 1; min-width: 180px; }
  .hl-head { font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: -.02em; margin-top: 4px; }
  .hl-sub { font-size: 12.5px; color: var(--ink-3); margin-top: 4px; line-height: 1.5; }
  .hl-cta { flex: none; padding: 8px 16px; font-size: 12.5px; }
  .hl-bar { height: 8px; border-radius: 999px; background: var(--paper-3); overflow: hidden; margin: 16px 0 0; }
  .hl-bar > i { display: block; height: 100%; width: 0; border-radius: 999px; background: var(--ink); transition: width .7s cubic-bezier(.2,.7,.2,1); }
  .hl-strip { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 18px; }
  .hl-stat { border: 1px solid var(--line); border-radius: 13px; background: var(--paper); padding: 12px 14px; }
  .hl-stat b { display: block; font-family: var(--font-display); font-size: 22px; font-weight: 700; line-height: 1; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
  .hl-stat span { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .11em; text-transform: uppercase; color: var(--ink-3); margin-top: 7px; }
  .hl-wk { display: flex; align-items: flex-end; gap: 5px; height: 62px; margin-top: 18px; }
  .hl-wk .d { flex: 1; min-width: 0; height: 100%; background: var(--paper-3); border-radius: 5px; position: relative; overflow: hidden; }
  .hl-wk .d > i { position: absolute; left: 0; right: 0; bottom: 0; background: var(--ink); border-radius: 5px; }
  .hl-wk .d.today > i { background: var(--ink); }
  .hl-wk .d.today { outline: 1.5px solid var(--ink); outline-offset: 1.5px; }
  .hl-foot { display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); margin-top: 8px; }
  .hl-card.off .hl-strip, .hl-card.off .hl-wk, .hl-card.off .hl-foot, .hl-card.off .hl-bar { display: none; }
  @media (max-width: 620px) { .hl-strip { grid-template-columns: repeat(2, 1fr); } .hl-cta { width: 100%; text-align: center; } }

  .badges { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
  .badge { display: flex; align-items: center; gap: 12px; border: 1px solid var(--line); border-radius: 14px; padding: 14px 16px; background: var(--surface); text-decoration: none; color: inherit; }
  .badge.locked { opacity: .5; }
  .badge .bic { width: 38px; height: 38px; border-radius: 11px; display: grid; place-items: center; font-size: 18px; background: var(--ink); color: var(--inv); flex: none; }
  .badge.locked .bic { background: var(--paper-3); color: var(--ink-4); }
  .badge b { font-family: var(--font-display); font-size: 15px; font-weight: 700; display: block; }
  .badge span { font-family: var(--font-mono); font-size: 9px; letter-spacing: .05em; text-transform: uppercase; color: var(--ink-3); margin-top: 2px; display: block; }

  .lb { border: 1px solid var(--line); border-radius: 16px; overflow: hidden; background: var(--surface); }
  .lbrow { display: flex; align-items: center; gap: 16px; padding: 15px 20px; border-bottom: 1px solid var(--line); }
  .lbrow:last-child { border-bottom: none; }
  .lbrow.you { background: var(--paper-3); }
  .lb-rank { font-family: var(--font-display); font-size: 22px; font-weight: 700; width: 34px; color: var(--ink-3); }
  .lb-rank.top { color: var(--ink); }
  .lbrow.you .lb-rank { color: var(--ink); }
  .lb-av { width: 38px; height: 38px; border-radius: 50%; background: var(--paper-2); border: 1px solid var(--line-strong); display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 16px; font-weight: 700; color: var(--ink-2); flex-shrink: 0; }
  .lbrow.you .lb-av { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .lb-name { flex: 1; min-width: 0; font-size: 15px; font-weight: 500; }
  .lb-name small { font-family: var(--font-mono); font-size: 10px; color: var(--ink-3); display: block; margin-top: 2px; }
  .lb-xp { font-family: var(--font-mono); font-size: 13px; color: var(--ink-2); }
  .lb-xp b { font-family: var(--font-display); font-size: 18px; }

  .tp-card { background: var(--surface); border: 1px solid var(--line); border-radius: 18px; padding: 18px 20px 16px; margin-bottom: 26px; }
  .tp-head { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 6px; }
  .tp-head .cap { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .tp-head .cnt { font-size: 11px; color: var(--ink-2); }
  .tp-it { display: flex; align-items: center; gap: 10px; padding: 8px 0; border-bottom: 1px dashed var(--line); cursor: pointer; }
  .tp-it:last-child { border-bottom: 0; }
  .tp-it .chk { width: 20px; height: 20px; min-width: 20px; border-radius: 6px; border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--paper); font-size: 11px; cursor: pointer; display: flex; align-items: center; justify-content: center; padding: 0; }
  .tp-it.done .chk { background: var(--ink); border-color: var(--ink); color: var(--surface); }
  .tp-it .tm { font-size: 11px; color: var(--ink-3); min-width: 42px; }
  .tp-it .act { font-size: 13.5px; color: var(--ink-2); line-height: 1.4; }
  .tp-it.done .act { text-decoration: line-through; color: var(--ink-3); }
  .tp-empty { font-size: 13px; color: var(--ink-3); padding: 8px 0; }
  .tp-link { display: inline-block; margin-top: 10px; font-size: 12px; color: var(--ink-2); text-decoration: none; border-bottom: 1px solid var(--line-strong); }
  .tp-link:hover { color: var(--ink); }
  .pp-title { font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: -.01em; margin: 4px 0 10px; }
  .pp-foot { display: flex; gap: 10px; margin-top: 18px; }

  .sh-back { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; padding: 20px; background: color-mix(in srgb, var(--ink) 42%, transparent); backdrop-filter: blur(6px); -webkit-backdrop-filter: blur(6px); animation: shFade .2s ease; }
  .sh-modal { width: min(430px, 100%); background: var(--surface); border: 1px solid var(--line); border-radius: 22px; padding: 24px; box-shadow: 0 24px 70px rgba(0,0,0,.28); animation: shPop .28s cubic-bezier(.2,.8,.25,1); }
  .sh-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }
  .sh-head b { font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: -.02em; }
  .sh-x { width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--line); background: var(--paper); color: var(--ink-3); cursor: pointer; font-size: 13px; }
  .sh-x:hover { border-color: var(--ink); color: var(--ink); }
  .sh-card { background: var(--ink); color: var(--inv); border-radius: 18px; padding: 22px; position: relative; overflow: hidden; }
  .sh-card::before { content: ''; position: absolute; right: -40px; top: -40px; width: 150px; height: 150px; border-radius: 50%; border: 1px solid rgba(255,255,255,.12); }
  .sh-card > * { position: relative; }
  .sh-brand { display: flex; align-items: center; gap: 9px; }
  .sh-brand .lg { width: 26px; height: 26px; border-radius: 7px; background: var(--inv); color: var(--ink); display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; font-size: 14px; }
  .sh-brand .nm { font-family: var(--font-display); font-size: 16px; font-weight: 700; }
  .sh-brand .lv { margin-left: auto; font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; opacity: .6; }
  .sh-name { font-family: var(--font-display); font-size: 24px; font-weight: 700; letter-spacing: -.02em; margin: 16px 0 2px; }
  .sh-tag { font-size: 11.5px; opacity: .7; }
  .sh-stats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-top: 18px; }
  .sh-stats b { font-family: var(--font-display); font-size: 22px; font-weight: 700; line-height: 1; display: block; }
  .sh-stats span { font-family: var(--font-mono); font-size: 8px; letter-spacing: .1em; text-transform: uppercase; opacity: .6; margin-top: 5px; display: block; }
  .sh-copy { display: flex; gap: 8px; margin-top: 16px; }
  .sh-copy input { flex: 1; min-width: 0; border: 1.5px solid var(--line-strong); border-radius: 11px; padding: 10px 13px; font-family: var(--font-mono); font-size: 13px; background: var(--paper-2); color: var(--ink-2); outline: none; }
  .sh-copy button { border: none; background: var(--ink); color: var(--inv); border-radius: 11px; padding: 0 16px; font-family: var(--font-sans); font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap; }
  .sh-copy button:hover { opacity: .9; }
  .sh-social { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 10px; }
  .sh-social a { display: flex; align-items: center; justify-content: center; gap: 7px; border: 1px solid var(--line-strong); border-radius: 11px; padding: 11px; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; color: var(--ink-2); text-decoration: none; }
  .sh-social a:hover { border-color: var(--ink); color: var(--ink); }
`;

/* ---------- types for the loose server payloads ---------- */
interface SkillStat { stat: string; unit: string; sub: string }
interface PlanItem { time?: string; activity?: string; detail?: string; done?: boolean }
interface PlanDay { date?: string; items?: PlanItem[] }
interface StudyPlan { id: string | number; title: string; start_date?: string; days: PlanDay[] }
interface LbRow { name?: string; xp?: number; is_me?: boolean }
/* the health card keeps its copy as English dictionary keys (plus the numbers
   they need), so the render site can hand them to t() — same strings, one
   translation step later */
interface HealthView {
  off: boolean; head: string; sub: string; subVars?: Record<string, number>;
  tag: string; tagVars?: Record<string, number>; pct: number;
  streak: number; sleep: string; move: string; mood: string;
  cells: { key: string; today: boolean; pct: number | null; h: number }[];
}

const lvlOf = (xp: number) => Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
const isoDay = (d: Date) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
function fmtDay(d: Date): string {
  try { return d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); }
  catch { return d.toISOString().slice(0, 10); }
}

function Inner() {
  const v = useVocab();
  const t = useT();

  /* live share stats derive from the same state the page paints */
  const [act, setAct] = useState<ActivityMap>(() => (typeof window === "undefined" ? {} : localActivity()));
  const [cloudStats, setCloudStats] = useState<{ a: number; c: number }>({ a: 0, c: 0 });
  const [skills, setSkills] = useState<{ speak: SkillStat; listen: SkillStat; read: SkillStat }>({
    speak: { stat: "—", unit: "mocks", sub: "AI speaking practice" },
    listen: { stat: "—", unit: "videos", sub: "Real videos watched" },
    read: { stat: "—", unit: "read", sub: "Articles with tap-translate" },
  });
  const [hyd, setHyd] = useState<{ speak: number; listen: number; read: number }>({ speak: 0, listen: 0, read: 0 });
  const [tgt, setTgt] = useState<OnboardingRow | null>(null);
  const [dateBusy, setDateBusy] = useState(false);
  const [minsOpen, setMinsOpen] = useState(false);
  const [minsBusy, setMinsBusy] = useState(false);
  const minsRef = useRef<HTMLInputElement>(null);
  const minsCancelled = useRef(false);
  const dateRef = useRef<HTMLInputElement>(null);
  const [health, setHealth] = useState<HealthView | null>(null);
  const [board, setBoard] = useState<LbRow[] | null>(null);
  const [meRow, setMeRow] = useState<{ rank: number; xp: number } | null>(null);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [planDi, setPlanDi] = useState(-1);
  const [popupOpen, setPopupOpen] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [unitsOpen, setUnitsOpen] = useState(false);
  const upExtraRef = useRef<HTMLDivElement>(null);
  const planSaveT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [, force] = useState(0); // re-render after mutating plan days in place (mirrors legacy)

  const uid = v.user?.id;

  /* ---------- hydrate: user_state extras + practice counts + article days ---------- */
  useEffect(() => {
    if (!uid || !hasSupabase) return;
    let alive = true;
    (async () => {
      try {
        const base = await fetchActivityAndStats(uid);
        if (!alive) return;
        setCloudStats(base.stats);
        const sb = supabase();
        const [spk, lst, ar] = await Promise.all([
          sb.from("speaking_mocks").select("id", { count: "exact", head: true }).eq("user_id", uid).eq("status", "done"),
          sb.from("listening_progress").select("video_uid", { count: "exact", head: true }).eq("user_id", uid).eq("completed", true),
          sb.from("article_reading").select("pos,days").eq("user_id", uid).maybeSingle(),
        ]);
        if (!alive) return;
        const spN = spk.count || 0, lsN = lst.count || 0;
        let arN = 0;
        const merged: ActivityMap = { ...base.activity };
        if (ar && ar.data) {
          const row = ar.data as { pos?: Record<string, { p?: number }>; days?: Record<string, { n?: number }> };
          const pos = row.pos || {};
          arN = Object.keys(pos).filter((k) => pos[k] && (pos[k].p || 0) >= 90).length;
          const days = row.days || {};
          Object.keys(days).forEach((d) => { const n = (days[d] && days[d].n) || 0; if (n) merged[d] = (merged[d] || 0) + n; });
        }
        setAct(merged);
        setHyd({ speak: spN, listen: lsN, read: arN });
        setSkills({
          speak: { stat: String(spN), unit: spN === 1 ? "mock" : "mocks", sub: spN ? "IELTS mocks completed" : "Try your first speaking mock" },
          listen: { stat: String(lsN), unit: lsN === 1 ? "video" : "videos", sub: lsN ? "Real videos completed" : "Watch a real video" },
          read: { stat: String(arN), unit: "read", sub: arN ? "Articles finished" : "Read your first article" },
        });
      } catch { /* placeholders stay */ }
    })();
    return () => { alive = false; };
  }, [uid]);

  /* ---------- your target (onboarding_get) ---------- */
  useEffect(() => {
    if (!uid || !hasSupabase) return;
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase().rpc("onboarding_get");
        if (!alive || error || !data) return;
        setTgt(data as OnboardingRow);
      } catch { /* card stays hidden */ }
    })();
    return () => { alive = false; };
  }, [uid]);

  /* ---------- wellbeing (04) — same maths as My health ---------- */
  useEffect(() => {
    if (!uid) return;
    let alive = true;
    const dk = dayKey;
    const num = (x: unknown) => { const n = Number(x); return isFinite(n) ? n : null; };
    (async () => {
      const offView: HealthView = { off: true, head: "My health", sub: "Sleep, water, movement and mood — ten seconds a day, private to you.", tag: "Open →", pct: 0, streak: 0, sleep: "—", move: "—", mood: "—", cells: [] };
      if (!hasSupabase) { setHealth(offView); return; }
      try {
        const sb = supabase();
        const from = dk(new Date(Date.now() - 13 * 864e5));
        const [tg, dy] = await Promise.all([
          sb.from("health_targets").select("sleep_h,water,move_min,screen_h,custom,off").eq("user_id", uid).maybeSingle(),
          sb.from("health_days").select("day,sleep_h,water,move_min,screen_h,mood,extra").eq("user_id", uid).gte("day", from),
        ]);
        if (!alive) return;
        const t = (tg && (tg.data as Record<string, unknown> | null)) || null;
        const off = t && Array.isArray(t.off) ? (t.off as unknown[]).map(String) : [];
        const H_BUILTIN: { k: string; dec: number; lower?: boolean }[] = [
          { k: "sleep_h", dec: 1 }, { k: "water", dec: 0 }, { k: "move_min", dec: 0 }, { k: "screen_h", dec: 1, lower: true },
        ];
        const H_DEFAULTS: Record<string, number> = { sleep_h: 8, water: 8, move_min: 30, screen_h: 4 };
        interface Metric { k: string; dec: number; lower?: boolean; target: number; custom?: boolean }
        const METRICS_H: Metric[] = H_BUILTIN
          .filter((m) => off.indexOf(m.k) < 0)
          .map((m) => ({ ...m, target: t && num(t[m.k]) != null ? (num(t[m.k]) as number) : H_DEFAULTS[m.k] }));
        ((t && Array.isArray(t.custom) ? (t.custom as unknown[]) : []) as Record<string, unknown>[]).slice(0, 12).forEach((c) => {
          if (!c || typeof c !== "object") return;
          const key = String(c.key || ""), target = Number(c.target);
          if (!key || !isFinite(target) || target <= 0) return;
          METRICS_H.push({ k: key, dec: Number(c.dec) === 1 ? 1 : 0, lower: !!c.lower, target, custom: true });
        });
        type HRow = Record<string, unknown> & { extra?: Record<string, unknown> };
        const days: Record<string, HRow> = {};
        (((dy && dy.data) || []) as HRow[]).forEach((r) => { days[String(r.day).slice(0, 10)] = r; });
        const valOf = (row: HRow, m: Metric) => (m.custom ? num((row.extra || {})[m.k]) : num(row[m.k]));
        const score = (m: Metric, val: number | null) => {
          if (val == null || !m.target) return null;
          if (m.lower) return val <= m.target ? 1 : Math.max(0, m.target / val);
          return Math.max(0, Math.min(1, val / m.target));
        };
        const dayScore = (row?: HRow) => {
          if (!row) return null;
          let sum = 0, c = 0;
          METRICS_H.forEach((m) => { const sc = score(m, valOf(row, m)); if (sc != null) { sum += sc; c++; } });
          return c ? sum / c : null;
        };
        const today = dk(new Date());
        const cells: HealthView["cells"] = [];
        const scores: { key: string; s: number | null }[] = [];
        const sleeps: number[] = [], moves: number[] = [], moods: number[] = [];
        for (let i = 13; i >= 0; i--) {
          const d = new Date(Date.now() - i * 864e5), key = dk(d), row = days[key], sc = dayScore(row);
          scores.push({ key, s: sc });
          if (row) {
            if (num(row.sleep_h) != null) sleeps.push(num(row.sleep_h) as number);
            if (num(row.move_min) != null) moves.push(num(row.move_min) as number);
            if (num(row.mood) != null) moods.push(num(row.mood) as number);
          }
          const h = sc == null ? 0 : Math.max(6, Math.round(sc * 100));
          cells.push({ key, today: key === today, pct: sc == null ? null : Math.round(sc * 100), h });
        }
        const logged = scores.filter((x) => x.s != null).length;
        if (!logged) {
          setHealth({ ...offView, head: "Not started yet", sub: "Sleep, water, movement and mood — ten seconds a day, private to you.", tag: "Start logging →" });
          return;
        }
        const todayScore = dayScore(days[today]);
        const pct = todayScore == null ? 0 : Math.round(todayScore * 100);
        let streak = 0;
        for (let j = scores.length - 1; j >= 0; j--) {
          if (scores[j].s != null) streak++;
          else if (scores[j].key !== today) break; // a blank today does not break yesterday's run
        }
        const avg = (a: number[]) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : null);
        setHealth({
          off: false,
          head: todayScore == null ? "Nothing logged today" : pct >= 90 ? "A good day" : pct >= 60 ? "A decent day" : pct >= 30 ? "A thin day" : "A hard day",
          sub: todayScore == null ? "Yesterday counted — today is still blank." : "{pct}% of your targets so far today",
          subVars: todayScore == null ? undefined : { pct },
          tag: "{n} of 14 days logged",
          tagVars: { n: logged },
          pct,
          streak,
          sleep: sleeps.length ? Math.round((avg(sleeps) as number) * 10) / 10 + "h" : "—",
          move: moves.length ? Math.round(avg(moves) as number) + "m" : "—",
          mood: moods.length ? Math.round((avg(moods) as number) * 10) / 10 + "/5" : "—",
          cells,
        });
      } catch {
        if (alive) setHealth(offView);
      }
    })();
    return () => { alive = false; };
  }, [uid]);

  /* ---------- leaderboard ---------- */
  useEffect(() => {
    let alive = true;
    (async () => {
      const rows = (await v.leaderboard(10)) as unknown as LbRow[];
      if (!alive) return;
      setBoard(rows);
      if (!rows.some((r) => r.is_me)) {
        const rank = await v.myRank();
        if (!alive) return;
        setMeRow({ rank: Number(rank) || rows.length + 1, xp: v.state.xp });
      }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  /* ---------- today's study plan ---------- */
  const TK = useMemo(() => new Date().toISOString().slice(0, 10), []);
  useEffect(() => {
    if (!uid || !hasSupabase) return;
    let alive = true;
    (async () => {
      try {
        const r = await supabase().from("study_plans").select("*").eq("status", "active").order("created_at", { ascending: false }).limit(1);
        if (!alive || r.error) return;
        const p = ((r.data && r.data[0]) || null) as StudyPlan | null;
        if (!p) return;
        const days = Array.isArray(p.days) ? p.days : [];
        let di = -1;
        for (let i = 0; i < days.length; i++) if (days[i].date === TK) { di = i; break; }
        if (di < 0 && p.start_date && /^\d{4}-\d{2}-\d{2}$/.test(p.start_date)) {
          const off = Math.round((new Date(TK + "T00:00:00").getTime() - new Date(p.start_date + "T00:00:00").getTime()) / 864e5);
          if (off >= 0 && off < days.length) di = off;
        }
        setPlan(p); setPlanDi(di);
        if (di >= 0) {
          let seen = ""; try { seen = localStorage.getItem("vw_plan_pop") || ""; } catch {}
          if (seen !== TK) {
            try { localStorage.setItem("vw_plan_pop", TK); } catch {}
            const items = (days[di] && days[di].items) || [];
            if (items.length && !items.every((x) => x.done)) setPopupOpen(true);
          }
        }
      } catch { /* card stays hidden */ }
    })();
    return () => { alive = false; };
  }, [uid, TK]);

  const planItems = (): PlanItem[] => {
    const d = plan && plan.days && plan.days[planDi];
    return (d && d.items) || [];
  };
  /* the newest plan, so a save that fires from a cleanup still writes the
     latest ticks rather than the ones captured when the timer was set */
  const planRef = useRef(plan);
  planRef.current = plan;
  const writePlan = useCallback(() => {
    const p = planRef.current;
    if (!p) return;
    supabase().from("study_plans").update({ days: p.days, updated_at: new Date().toISOString() }).eq("id", p.id).then(() => {}, () => {});
  }, []);
  const planSave = useCallback(() => {
    if (!planRef.current) return;
    if (planSaveT.current) clearTimeout(planSaveT.current);
    planSaveT.current = setTimeout(() => { planSaveT.current = null; writePlan(); }, 400);
  }, [writePlan]);
  /* leaving the page (or closing the tab) must not lose the last tick */
  useEffect(() => {
    const flushPlan = () => {
      if (!planSaveT.current) return;
      clearTimeout(planSaveT.current); planSaveT.current = null;
      writePlan();
    };
    const onVis = () => { if (document.visibilityState === "hidden") flushPlan(); };
    window.addEventListener("pagehide", flushPlan);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      window.removeEventListener("pagehide", flushPlan);
      document.removeEventListener("visibilitychange", onVis);
      flushPlan();
    };
  }, [writePlan]);
  const planToggle = (ii: number) => {
    const it = planItems()[ii]; if (!it) return;
    it.done = !it.done;
    planSave();
    force((x) => x + 1);
  };

  /* ---------- escape closes the modals ---------- */
  useEffect(() => {
    if (!shareOpen && !popupOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setShareOpen(false); setPopupOpen(false); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [shareOpen, popupOpen]);

  /* ============ derived paint (mirrors legacy paint()) ============ */
  const hr = new Date().getHours();
  const part = hr < 12 ? t("Good morning") : hr < 18 ? t("Good afternoon") : t("Good evening");
  const lp = v.levelProgress();

  /* streak week strip */
  const dayLetters = ["S", "M", "T", "W", "T", "F", "S"];
  const todayK = new Date().toISOString().slice(0, 10);
  const yestK = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  const streakLive = v.state.lastActive === todayK || v.state.lastActive === yestK;
  const shownStreak = streakLive ? v.state.streak : 0;
  const strOff = v.state.lastActive === todayK ? 0 : 1;
  const week: { on: boolean; today: boolean; dl: string }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 864e5);
    week.push({ on: streakLive && i - strOff >= 0 && i - strOff < v.state.streak, today: i === 0, dl: dayLetters[d.getDay()] });
  }

  const studied = v.studiedCount();
  const goal = v.dailyGoal();

  /* mastery ring + units (default book — the Destination course is not ported) */
  const bk = book();
  let unitsDone = 0;
  const unitRows = bk.units.map((u) => {
    const done = u.words.filter((w) => v.isStudied(w.id)).length;
    if (u.words.length > 0 && done >= u.words.length) unitsDone++;
    const pct = Math.round((done / u.words.length) * 100);
    return { id: u.id, name: u.subtitle || u.name, n: u.n, pct };
  });
  const totW = bk.totalWords || bk.units.reduce((a, u) => a + u.words.length, 0);
  /* only THIS book's words count toward its mastery — studiedCount() spans every book */
  const doneW = bk.units.reduce((a, u) => a + u.words.filter((w) => v.isStudied(w.id)).length, 0);
  const overallPct = totW ? Math.min(100, Math.round((doneW / totW) * 100)) : 0;
  const bookTitle = bk.title;

  /* accuracy + questions — straight from user_state.stats (cloud): a=attempts, c=correct */
  const accA = cloudStats.a || 0, accC = cloudStats.c || 0;
  const accPct = accA ? Math.round((accC / accA) * 100) : 0;
  const weakN = Object.keys(v.state.srs).filter((k) => ((v.state.srs[k] && v.state.srs[k].box) || 1) <= 1).length;

  /* achievements */
  const ach = buildAchievements({ learned: studied, totalWords: ALL_WORDS.length, activity: act, level: lp.lvl, saved: v.bookmarkCount() });
  const earned = ach.filter((a) => a.earned).length;
  /* one badge description carries the book's word count inside it, so it is
     matched back to a key with a placeholder before it reaches the dictionary */
  const badgeDesc = (d: string) => {
    const m = /^Learn every word \((\d+)\)$/.exec(d);
    return m ? t("Learn every word ({n})", { n: m[1] }) : t(d);
  };
  const shownBadges = ach.slice().sort((a, b) => Number(b.earned) - Number(a.earned) || b.progress - a.progress).slice(0, 8);

  /* weekly bars (last 10 weeks) */
  const now0 = new Date(); now0.setHours(0, 0, 0, 0);
  const monIdx = (now0.getDay() + 6) % 7;
  const thisMon = new Date(now0); thisMon.setDate(now0.getDate() - monIdx);
  const weeks: number[] = [];
  for (let w = 9; w >= 0; w--) {
    let sum = 0;
    for (let d = 0; d < 7; d++) {
      const dt = new Date(thisMon); dt.setDate(thisMon.getDate() - w * 7 + d);
      if (dt > now0) continue;
      sum += act[dayKey(dt)] || 0;
    }
    weeks.push(sum);
  }
  const wkMax = Math.max(1, ...weeks);
  const wkTotal = weeks.reduce((a, b) => a + b, 0);

  /* heatmap (last 17 weeks) */
  const HEAT_WEEKS = 17;
  const startMon = new Date(now0); startMon.setDate(now0.getDate() - monIdx - (HEAT_WEEKS - 1) * 7);
  let heatActive = 0;
  const heatCols: { lvl: number; fut: boolean; title: string }[][] = [];
  for (let c = 0; c < HEAT_WEEKS; c++) {
    const cells: { lvl: number; fut: boolean; title: string }[] = [];
    for (let r = 0; r < 7; r++) {
      const d = new Date(startMon); d.setDate(startMon.getDate() + c * 7 + r);
      if (d > now0) { cells.push({ lvl: 0, fut: true, title: "" }); continue; }
      const k = dayKey(d), n = act[k] || 0;
      const lvl = n === 0 ? 0 : n < 3 ? 1 : n < 6 ? 2 : n < 10 ? 3 : 4;
      if (lvl) heatActive++;
      cells.push({ lvl, fut: false, title: t("{d}: {n} learned", { d: k, n }) });
    }
    heatCols.push(cells);
  }

  /* target card derivations */
  const goalOn = !!(tgt && tgt.goal);
  const gm = goalOn ? goalMeta(tgt!.goal) : null;
  const PROG: Record<string, number> = {
    words: studied,
    streak: v.state.streak || 0,
    quiz: v.state.quizzesTaken || 0,
    review: Object.keys(v.state.srs).length,
    speak: hyd.speak, listen: hyd.listen, read: hyd.read,
  };
  const marks = goalOn ? goalMarks(tgt!.goal as string, tgt!.goal_targets) : [];
  let markSum = 0;
  marks.forEach((mk) => { markSum += Math.min(1, (PROG[mk[0]] || 0) / mk[1]); });
  const tcPct = marks.length ? Math.max(0, Math.min(100, Math.round((markSum / marks.length) * 100))) : 0;
  const tcBits: string[] = [];
  if (goalOn) {
    if (goalDetailLabel(tgt!.goal, tgt!.goal_detail)) tcBits.push(t(gm!.label));
    if (tgt!.level_start) tcBits.push(t("Started at {lvl}", { lvl: String(tgt!.level_start) }));
  }
  /* goalHeadline() composes "Study abroad · Master’s" from two library labels;
     each half is a dictionary key on its own, so translate the halves */
  const headline = goalHeadline(tgt);
  const headlineT = headline ? headline.split(" · ").map((s) => t(s)).join(" · ") : "";
  const rawDeadline = tgt && tgt.goal_deadline ? String(tgt.goal_deadline).slice(0, 10) : "";
  const dlDate = rawDeadline ? new Date(rawDeadline + "T00:00:00") : null;
  let dlText = "";
  if (dlDate && !isNaN(dlDate.getTime())) {
    const daysLeft = daysUntil(rawDeadline) ?? 0;
    const on = fmtDay(dlDate);
    dlText = daysLeft > 0 ? t(daysLeft === 1 ? "{n} day left — {date}" : "{n} days left — {date}", { n: daysLeft, date: on })
      : daysLeft === 0 ? t("Today is the day — {date}", { date: on })
      : t("That date has passed — {date}", { date: on });
  }
  const minsN = tgt ? Number(tgt.daily_minutes) : NaN;
  const hasMins = !!(minsN && isFinite(minsN));

  /* target date + minutes writers (onboarding_save, same RPC as legacy) */
  const openDatePicker = () => {
    const inp = dateRef.current; if (!inp) return;
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const min = new Date(t.getTime() + 864e5);
    const max = new Date(t); max.setFullYear(max.getFullYear() + 5);
    inp.min = isoDay(min); inp.max = isoDay(max);
    if (tgt && tgt.goal_deadline) inp.value = String(tgt.goal_deadline).slice(0, 10);
    try { (inp as HTMLInputElement & { showPicker?: () => void }).showPicker?.(); } catch { try { inp.focus(); inp.click(); } catch {} }
  };
  const onDateChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val || !tgt) return;
    setDateBusy(true);
    try {
      const r = await supabase().rpc("onboarding_save", { p: { goal_deadline: val } });
      if (!r || !r.error) setTgt({ ...tgt, goal_deadline: val });
    } catch {}
    setDateBusy(false);
  };
  const openMins = () => {
    setMinsOpen(true);
    setTimeout(() => {
      const inp = minsRef.current; if (!inp) return;
      inp.value = hasMins ? String(minsN) : "";
      inp.focus(); inp.select();
    }, 0);
  };
  const commitMins = async () => {
    if (minsBusy) return;
    if (minsCancelled.current) { minsCancelled.current = false; setMinsOpen(false); return; }
    const inp = minsRef.current; if (!inp || !tgt) { setMinsOpen(false); return; }
    const raw = String(inp.value).trim();
    const n = Number(raw);
    const ok = raw === "" || (isFinite(n) && n >= 1 && n <= 600);
    if (!ok) { setMinsOpen(false); return; }
    setMinsBusy(true);
    const value = raw === "" ? "" : String(Math.round(n));
    try {
      const r = await supabase().rpc("onboarding_save", { p: { daily_minutes: value } });
      if (r && !r.error) setTgt({ ...tgt, daily_minutes: value === "" ? null : Number(value) });
    } catch {}
    setMinsBusy(false);
    setMinsOpen(false);
  };

  /* units show-all toggle (same animation contract as legacy renderUnits) */
  const UNITS_SHOW = 6;
  const toggleUnits = () => {
    const ex = upExtraRef.current;
    const next = !unitsOpen;
    setUnitsOpen(next);
    if (!ex) return;
    if (next) {
      ex.style.maxHeight = ex.scrollHeight + "px";
      setTimeout(() => { if (upExtraRef.current && upExtraRef.current.classList.contains("open")) upExtraRef.current.style.maxHeight = "none"; }, 600);
    } else {
      ex.style.maxHeight = ex.scrollHeight + "px";
      requestAnimationFrame(() => { if (upExtraRef.current) upExtraRef.current.style.maxHeight = "0px"; });
    }
  };

  /* share modal values */
  const shareName = v.user?.name || t("You");
  const shareUrl = typeof location !== "undefined" ? location.origin : "";
  const shareText = t("I'm Level {lvl} on Flamona — {words} words learned, {streak}-day streak & {acc}% test accuracy. Learning English every day!",
    { lvl: lp.lvl, words: studied, streak: shownStreak, acc: accPct });
  const shareStats: [string, string][] = [[String(studied), "Words"], [shownStreak + "d", "Streak"], [accPct + "%", "Accuracy"], [hyd.speak ? String(hyd.speak) : "—", "Speaking"]];

  const skillCards: [string, SkillStat][] = [["Speaking", skills.speak], ["Listening", skills.listen], ["Articles", skills.read]];
  const items = planItems();
  const itemsDone = items.filter((x) => x.done).length;

  const boardRows = board || [];

  return (
    <main className="wrap py-8 lg:py-10">
      <style>{CSS}</style>

      <header className="page-head">
        <div className="top">
          <div>
            <div className="eyebrow fade-up"><span className="rule" />{t("As wise as an owl")}</div>
            <h1 className="fade-up d1">{part}, <em>{v.user?.name || t("there")}</em>.</h1>
          </div>
          <div className="fade-up d1" style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button className="btn btn-ghost" type="button" onClick={() => setShareOpen(true)}>{t("Share")}</button>
            <Link className="btn btn-ghost" href="/planning">{t("Planning")}</Link>
            {/* straight into the stop the learner stands on — see /lessons?go=1 */}
            <Link className="btn btn-primary" href="/lessons?go=1">{t("Jump back in")} <span className="ar">→</span></Link>
          </div>
        </div>
      </header>

      {/* TODAY'S PLAN */}
      {plan && planDi >= 0 && (
        <div className="fade-up">
          <div className="tp-card">
            <div className="tp-head">
              <span className="cap">{t("Today’s plan")} · {plan.title}</span>
              {items.length > 0 && <span className="cnt">{t("{a} / {b} done", { a: itemsDone, b: items.length })}</span>}
            </div>
            {items.length ? items.map((it, ii) => (
              <div key={ii} role="button" tabIndex={0} aria-pressed={!!it.done} className={"tp-it" + (it.done ? " done" : "")}
                onClick={() => planToggle(ii)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); planToggle(ii); } }}>
                <button className="chk" type="button" tabIndex={-1} aria-hidden title={t("Mark done")}>{it.done ? "✓" : ""}</button>
                {it.time ? <span className="tm">{it.time}</span> : null}
                <span className="act">{it.activity || ""}{it.detail ? " — " + it.detail : ""}</span>
              </div>
            )) : <div className="tp-empty">{t("Rest day — nothing scheduled for today.")}</div>}
            <Link className="tp-link" href="/planning">{t("Open full plan →")}</Link>
          </div>
        </div>
      )}

      {/* THE LAMP — only while a morning is still unopened */}
      <LampCard />

      {/* LIFELONG LEARNING */}
      <LearnCard />

      {/* YOUR TARGET */}
      {goalOn && gm && (
        <section className="target-card fade-up" aria-label={t("Your target")} data-tour="target">
          <div className="tc-main">
            <div className="tc-icon">{gm.icon}</div>
            <div className="tc-body">
              <div className="tc-label">{t("Your target")}</div>
              <div className="tc-goal">{headlineT || "—"}</div>
              <div className="tc-own">{tcBits.join("  ·  ")}</div>
            </div>
            <div className="tc-actions">
              <Link className="btn btn-ghost" href="/profile#obGoal">{t("Change")}</Link>
              <Link className="btn btn-primary" href={gm.cta}>{t(gm.ctaLabel)} <span className="ar">→</span></Link>
            </div>
          </div>
          <div className="tc-prog">
            <div className="tc-prog-top"><span>{tcPct >= 100 ? t("Target reached") : t("Target progress")}</span><b>{tcPct}%</b></div>
            <div className="tc-bar"><i style={{ width: tcPct + "%" }} /></div>
            <div className="tc-marks">
              {marks.map((mk) => {
                const have = Math.min(PROG[mk[0]] || 0, mk[1]);
                return (
                  <div key={mk[0]} className={"tc-mark" + (have >= mk[1] ? " done" : "")}>
                    <b>{have} / {mk[1]}</b><span>{t(mk[2])}</span>
                  </div>
                );
              })}
            </div>
            <div className="tc-foot">
              <span className="tc-deadline">{dlText}</span>
              <button type="button" className="tc-date" disabled={dateBusy} onClick={openDatePicker}>{dlText ? t("Change date") : t("Set a target date")}</button>
              <input ref={dateRef} type="date" className="tc-date-in" aria-label={t("Target date")} tabIndex={-1} onChange={onDateChange} />
              {dlText && !minsOpen ? <span className="tc-dot">·</span> : null}
              {!minsOpen && (
                <button type="button" className="tc-date" onClick={openMins}>{hasMins ? t("{n} min a day", { n: minsN }) : t("Set minutes a day")}</button>
              )}
              <span className="tc-mins-edit" hidden={!minsOpen}>
                <input
                  ref={minsRef} type="number" min={1} max={600} step={5} inputMode="numeric" aria-label={t("Minutes a day")}
                  disabled={minsBusy}
                  onBlur={commitMins}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") { e.preventDefault(); (e.target as HTMLInputElement).blur(); }
                    if (e.key === "Escape") { e.preventDefault(); minsCancelled.current = true; (e.target as HTMLInputElement).blur(); }
                  }}
                />
                <span className="u">{t("min a day")}</span>
              </span>
            </div>
          </div>
        </section>
      )}

      {/* 01 · OVERVIEW */}
      <div className="sect"><span className="no">{t("01 · Overview")}</span><span className="rule" /></div>
      <div className="ov-grid fade-up">
        <div className="level-card">
          <div className="lc-eyebrow">{t("Current level")}</div>
          <div className="lc-lv">Lv&nbsp;<span>{lp.lvl}</span></div>
          <div className="lc-xp">{t("{n} XP earned", { n: v.state.xp })}</div>
          <div className="lc-bar"><i style={{ width: Math.max(4, lp.pct) + "%" }} /></div>
          <div className="lc-pct">{t("{n}% to the next level", { n: Math.round(lp.pct) })}</div>
          <div className="lc-next">{t("{n} XP to level {lvl}", { n: lp.next - v.state.xp, lvl: lp.lvl + 1 })}</div>
        </div>
        <div className="streak-card">
          <div>
            <div className="label">{t("Daily streak")}</div>
            <div className="streak-num"><span className="fl">▲</span><span>{shownStreak}</span></div>
          </div>
          <div className="week">
            {week.map((d, i) => (
              <div key={i} className={"day" + (d.on ? " on" : "") + (d.today ? " today" : "")}>
                <div className="dot">{d.on ? "✓" : ""}</div>
                <div className="dl">{d.dl}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="metrics fade-up">
        <div className="metric"><b>{studied}</b><span>{t("Words learned")}</span></div>
        <div className="metric"><b>{unitsDone}</b><span>{t("Units complete")}</span></div>
        <Link className="metric" href="/bookmarks"><b>{v.bookmarkCount()}</b><span>{t("Saved words")}</span></Link>
        <Link className="metric" href="/quiz"><b>{v.state.bestQuiz || 0}%</b><span>{t("Best quiz")}</span></Link>
      </div>

      {/* 02 · PRACTICE */}
      <div className="sect"><span className="no">{t("02 · Practice")}</span><span className="rule" /><span className="tag">{t("Speaking · Listening · Articles")}</span></div>
      <div className="skills fade-up">
        {skillCards.map(([name, s]) => (
          <div className="skill" key={name}>
            <div className="top"><b>{s.stat}</b><span>{t(s.unit)}</span></div>
            <div className="nm">{t(name)}</div>
            <div className="sub">{t(s.sub)}</div>
          </div>
        ))}
      </div>

      {/* 03 · CONSISTENCY */}
      <div className="sect"><span className="no">{t("03 · Consistency")}</span><span className="rule" /><span className="tag">{t("Keep the streak alive")}</span></div>
      <div className="cons-grid fade-up">
        <div className={"goal-card" + (goal.met ? " done" : "")}>
          <div className="goal-top"><span className="label">{t("Today's goal")}</span><span className="goal-count"><b>{goal.count}</b> / {goal.goal} {t("words")}</span></div>
          <div className="goal-bar"><i style={{ width: goal.pct + "%" }} /></div>
          <div className="goal-msg">{goal.met ? t("Daily goal complete — nice work.") : t("{n} words to go today", { n: goal.goal - goal.count })}</div>
        </div>
        <div className="wk-card">
          <div className="wk-top"><span className="label">{t("Words learned · last 10 weeks")}</span><span className="tot"><b>{wkTotal}</b></span></div>
          <div className="wk-bars">
            {weeks.map((n, i) => (
              <div key={i} className={"col" + (i === weeks.length - 1 ? " last" : "")}>
                <i style={{ height: Math.max(4, Math.round((n / wkMax) * 100)) + "%" }} title={t("{n} words", { n })} />
              </div>
            ))}
          </div>
          <div className="wk-foot"><span>{t("10 wk ago")}</span><span>{t("This week")}</span></div>
        </div>
      </div>
      <div className="heat-card fade-up">
        <div className="heat-head"><span className="label">{t("Activity · last 17 weeks")}</span><span className="act"><b>{heatActive}</b> {t("active days")}</span></div>
        <div className="heat-wrap">
          <div className="heat-body">
            <div className="heat-wd"><span>{t("Mon")}</span><span></span><span>{t("Wed")}</span><span></span><span>{t("Fri")}</span><span></span><span></span></div>
            <div className="heat">
              {heatCols.map((col, c) => (
                <div className="hcol" key={c}>
                  {col.map((cell, r) => (
                    <i key={r} className={cell.fut ? "fut" : cell.lvl ? "l" + cell.lvl : ""} title={cell.title || undefined} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="heat-legend">{t("Less")} <i style={{ background: "var(--paper-3)", border: "1px solid var(--line)" }} /><i className="l1" /><i className="l2" /><i className="l3" /><i className="l4" /> {t("More")}</div>
      </div>

      {/* 04 · WELLBEING */}
      <Link className="sect sect-link" href="/health"><span className="no">{t("04 · Wellbeing")}</span><span className="rule" /><span className="tag">{health ? t(health.tag, health.tagVars) : t("My health →")}</span></Link>
      <section className={"hl-card fade-up" + (!health || health.off ? " off" : "")}>
        <div className="hl-main">
          <div className="hl-ico" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><path d="M20.4 5.6a5.6 5.6 0 0 0-7.9 0L12 6.1l-.5-.5a5.6 5.6 0 0 0-7.9 7.9l8.4 8.4 8.4-8.4a5.6 5.6 0 0 0 0-7.9z" /></svg>
          </div>
          <div className="hl-body">
            <span className="label">{t("Today's balance")}</span>
            <div className="hl-head">{health ? t(health.head) : "—"}</div>
            <div className="hl-sub">{health ? t(health.sub, health.subVars) : t("Loading…")}</div>
          </div>
          <Link className="btn btn-ghost hl-cta" href="/health">{t("Check in")} <span className="ar">→</span></Link>
        </div>
        {health && !health.off && (
          <>
            <div className="hl-bar"><i style={{ width: health.pct + "%" }} /></div>
            <div className="hl-strip">
              <div className="hl-stat"><b>{health.streak}</b><span>{t("Day streak")}</span></div>
              <div className="hl-stat"><b>{health.sleep}</b><span>{t("Average sleep")}</span></div>
              <div className="hl-stat"><b>{health.move}</b><span>{t("Movement / day")}</span></div>
              <div className="hl-stat"><b>{health.mood}</b><span>{t("Average mood")}</span></div>
            </div>
            <div className="hl-wk" aria-hidden="true">
              {health.cells.map((c) => (
                <div key={c.key} className={"d" + (c.today ? " today" : "")}
                  title={c.key + (c.pct == null ? " — " + t("nothing logged") : " — " + c.pct + "%")}><i style={{ height: c.h + "%" }} /></div>
              ))}
            </div>
            <div className="hl-foot"><span>{t("2 weeks ago")}</span><span>{t("Today")}</span></div>
          </>
        )}
      </section>

      {/* 05 · MASTERY */}
      <div className="sect"><span className="no">{t("05 · Mastery")}</span><span className="rule" /><span className="tag">{bookTitle}</span></div>
      <div className="mast-grid fade-up">
        <div className="ring-card">
          <div className="ring-box">
            <svg viewBox="0 0 120 120" width="168" height="168">
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--paper-3)" strokeWidth="10" />
              <circle cx="60" cy="60" r="52" fill="none" stroke="var(--ink)" strokeWidth="10" strokeLinecap="round"
                strokeDasharray="326.7" strokeDashoffset={(326.7 * (1 - overallPct / 100)).toFixed(1)}
                style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1)" }} />
            </svg>
            <div className="val"><div className="pc"><span>{overallPct}</span><small>%</small></div><div className="cl">{t("Complete")}</div></div>
          </div>
          <div className="sum"><b>{Math.max(0, totW - doneW)}</b> {t("words to go")} · <span>{totW}</span> {t("total")}</div>
        </div>
        <div className="units-card">
          {unitRows.slice(0, UNITS_SHOW).map((u, i) => (
            <Link key={u.id} className={"uprow" + (i % 2 ? " alt" : "")} href={`/study?unit=${u.id}`}>
              <div className="uname"><b>{u.name}</b><small>{t("Unit")} {String(u.n).padStart(2, "0")}</small></div>
              <div className="ubar"><i style={{ width: u.pct + "%" }} /></div>
              <div className="upct">{u.pct}%</div>
            </Link>
          ))}
          {unitRows.length > UNITS_SHOW && (
            <>
              <div className={"up-extra" + (unitsOpen ? " open" : "")} ref={upExtraRef}>
                {unitRows.slice(UNITS_SHOW).map((u, i) => (
                  <Link key={u.id} className={"uprow" + ((i + UNITS_SHOW) % 2 ? " alt" : "")} href={`/study?unit=${u.id}`}>
                    <div className="uname"><b>{u.name}</b><small>{t("Unit")} {String(u.n).padStart(2, "0")}</small></div>
                    <div className="ubar"><i style={{ width: u.pct + "%" }} /></div>
                    <div className="upct">{u.pct}%</div>
                  </Link>
                ))}
              </div>
              <button className="up-toggle" type="button" onClick={toggleUnits}>
                {unitsOpen ? t("Show less ↑") : t("Show all {n} units ↓", { n: unitRows.length })}
              </button>
            </>
          )}
        </div>
      </div>
      <div className="acc fade-up">
        <Link className="metric" href="/review"><b>{accPct}%</b><span>{t("Test accuracy")}</span></Link>
        <div className="metric"><b>{accA}</b><span>{t("Questions answered")}</span></div>
        <Link className="metric" href="/review"><b>{weakN}</b><span>{t("Weak words →")}</span></Link>
      </div>

      {/* 06 · MILESTONES */}
      <div className="sect"><span className="no">{t("06 · Milestones")}</span><span className="rule" /><Link className="sect-link" href="/achievements"><span className="tag">{earned} / {ach.length} →</span></Link></div>
      <div className="badges fade-up">
        {shownBadges.length ? shownBadges.map((a) => (
          <Link key={a.id} className={"badge" + (a.earned ? "" : " locked")} href="/achievements">
            <div className="bic">{a.icon}</div>
            <div><b>{t(a.name)}</b><span>{badgeDesc(a.desc)}</span></div>
          </Link>
        )) : <div className="label" style={{ color: "var(--ink-3)" }}>{t("No achievements yet — start learning!")}</div>}
      </div>

      <div className="sect"><span className="no">{t("Leaderboard")}</span><span className="rule" /><span className="tag">{t("Top learners · XP")}</span></div>
      <div className="lb fade-up">
        {board === null ? (
          <div className="lbrow" style={{ opacity: 0.55 }}><div className="lb-name">{t("Loading leaderboard…")}</div></div>
        ) : boardRows.length === 0 && !meRow ? (
          <div className="lbrow"><div className="lb-name">{t("No learners yet — be the first!")}</div></div>
        ) : (
          <>
            {boardRows.map((p, i) => (
              <div key={i} className={"lbrow" + (p.is_me ? " you" : "")}>
                <div className={"lb-rank" + (i < 3 ? " top" : "")}>{i + 1}</div>
                <div className="lb-av">{p.is_me ? "★" : (p.name || "?").charAt(0)}</div>
                <div className="lb-name">{p.is_me ? t("You") : p.name || t("Learner")}<small>{t("Level")} {lvlOf(p.xp || 0)}</small></div>
                <div className="lb-xp"><b>{p.xp || 0}</b> XP</div>
              </div>
            ))}
            {meRow && (
              <div className="lbrow you">
                <div className="lb-rank">{meRow.rank}</div>
                <div className="lb-av">★</div>
                <div className="lb-name">{t("You")}<small>{t("Level")} {lvlOf(v.state.xp)}</small></div>
                <div className="lb-xp"><b>{v.state.xp}</b> XP</div>
              </div>
            )}
          </>
        )}
      </div>

      {/* SHARE MODAL */}
      {shareOpen && (
        <div className="sh-back" onClick={() => setShareOpen(false)}>
          <div className="sh-modal" role="dialog" aria-modal="true" aria-label={t("Share your progress")} onClick={(e) => e.stopPropagation()}>
            <div className="sh-head"><b>{t("Share your progress")}</b><button className="sh-x" type="button" aria-label={t("Close")} onClick={() => setShareOpen(false)}>✕</button></div>
            <div className="sh-card">
              <div className="sh-brand"><span className="lg">F</span><span className="nm">Flamona</span><span className="lv">{t("Level")} {lp.lvl}</span></div>
              <div className="sh-name">{shareName}</div><div className="sh-tag">{t("Learning English, word by word.")}</div>
              <div className="sh-stats">{shareStats.map((s) => <div key={s[1]}><b>{s[0]}</b><span>{t(s[1])}</span></div>)}</div>
            </div>
            <div className="sh-copy">
              <input readOnly value={shareUrl} />
              <button type="button" onClick={() => { try { navigator.clipboard.writeText(shareUrl); } catch {} setCopied(true); setTimeout(() => setCopied(false), 1800); }}>
                {copied ? t("Copied ✓") : t("Copy link")}
              </button>
            </div>
            <div className="sh-social">
              <a href={`https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`} target="_blank" rel="noopener noreferrer">Telegram</a>
              <a href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer">X</a>
              <a href={`https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            </div>
          </div>
        </div>
      )}

      {/* DAILY PLAN POPUP */}
      {popupOpen && plan && (
        <div className="sh-back" onClick={() => setPopupOpen(false)}>
          <div className="sh-modal" role="dialog" aria-modal="true" aria-label={t("Today’s study plan")} onClick={(e) => e.stopPropagation()}>
            <div className="sh-head"><b>{t("Today’s study plan")}</b><button className="sh-x" type="button" aria-label={t("Close")} onClick={() => setPopupOpen(false)}>✕</button></div>
            <div className="pp-title">{plan.title}</div>
            <div>
              {items.map((it, ii) => (
                <div key={ii} role="button" tabIndex={0} aria-pressed={!!it.done} className={"tp-it" + (it.done ? " done" : "")}
                  onClick={() => planToggle(ii)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); planToggle(ii); } }}>
                  <button className="chk" type="button" tabIndex={-1} aria-hidden title={t("Mark done")}>{it.done ? "✓" : ""}</button>
                  {it.time ? <span className="tm">{it.time}</span> : null}
                  <span className="act">{it.activity || ""}{it.detail ? " — " + it.detail : ""}</span>
                </div>
              ))}
            </div>
            <div className="pp-foot">
              <Link className="btn btn-primary" href="/planning">{t("Open planning")} <span className="ar">→</span></Link>
              <button className="btn btn-ghost" type="button" onClick={() => setPopupOpen(false)}>{t("Later")}</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default function Dashboard() { return <Inner />; }
