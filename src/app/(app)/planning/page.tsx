"use client";
/* Planning — 1:1 structural port of legacy /root/flamona/planning.html
   (its inline <style> + inline VW.boot script). Same sections in the same
   order: head toolbar (section toggles + Ask Flamona AI) → hero (copy +
   momentum card with two donuts, on-plan week strip, message) → stat band →
   To-do section (progress bar, add form, grouped list with inline edit) →
   Study plan section (timeline display / full editor, archive + delete).
   Data contracts identical to legacy VW.todos / VW.studyPlan (and to
   src/lib/chat.ts savePlan/saveTodos): tables `todos` and `study_plans`,
   session done-state stored inside study_plans.days (cloud-backed, debounced),
   one active plan at a time. localStorage key kept: `vw_pl_secs`. */
import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";

/* ---------- bespoke CSS from planning.html <style>, legacy vars translated
   (--bg→--paper, --bg2→--paper-2, --bg3→--paper-3, --border→--line,
   --border-dark→--line-strong, --ink-mid→--ink-2, --ink-muted→--ink-3,
   --ink-faint→--ink-4, --accent-inv→--inv, --serif→var(--font-display),
   --sans→var(--font-sans), --danger→--bad) ---------- */
const CSS = `
  @keyframes plUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  @keyframes plPop { from { opacity: 0; transform: scale(.96); } to { opacity: 1; transform: none; } }

  /* ---- head toolbar (legacy top-nav controls, sans the nav chrome) ---- */
  .pl-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; padding: 26px 0 0; }
  .pl-seg { display: flex; gap: 6px; }
  .pl-seg button { display: inline-flex; align-items: center; gap: 7px; border-radius: 100px; padding: 7px 13px; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap; flex: none; font-family: var(--font-sans); background: var(--paper); color: var(--ink-2); border: 1px solid var(--line-strong); transition: opacity .2s; }
  .pl-seg button:hover { opacity: .9; }
  .pl-seg button.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .pl-seg button .sd { width: 6px; height: 6px; border-radius: 50%; background: currentColor; opacity: .4; }
  .pl-seg button.on .sd { opacity: 1; }
  .pl-ai { display: inline-flex; align-items: center; gap: 8px; text-decoration: none; background: var(--ink); color: var(--inv); font-size: 13px; font-weight: 600; border-radius: 100px; padding: 10px 17px; flex: none; transition: opacity .2s; }
  .pl-ai:hover { opacity: .88; }

  /* ---- hero ---- */
  .pl-hero { display: grid; grid-template-columns: 1.4fr 1fr; gap: 34px; align-items: center; margin: 26px 0 32px; animation: plUp .5s both ease; }
  @media (max-width: 820px) { .pl-hero { grid-template-columns: 1fr; gap: 24px; } }
  .pl-eyebrow { display: inline-flex; align-items: center; gap: 9px; font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 16px; }
  .pl-eyebrow .rule { width: 22px; height: 1px; background: var(--ink-4); }
  .pl-hero h1 { font-family: var(--font-display); font-size: clamp(38px, 5vw, 58px); font-weight: 700; letter-spacing: -.03em; line-height: 1.02; margin: 0; }
  .pl-hero p { color: var(--ink-2); font-size: 15px; line-height: 1.6; margin: 18px 0 0; max-width: 44ch; }
  .pl-hero p b { font-weight: 600; color: var(--ink); }

  .mom { border: 1px solid var(--line); border-radius: 20px; padding: 22px 24px; background: var(--surface); box-shadow: 0 1px 2px rgba(0,0,0,.04); }
  .mom .cap { font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .mom-donuts { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 16px 0 18px; }
  .donut { display: flex; flex-direction: column; align-items: center; gap: 9px; }
  .donut .dring { position: relative; width: 88px; height: 88px; }
  .donut .dring svg { transform: rotate(-90deg); }
  .donut .dring .val { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: var(--font-display); font-size: 22px; font-weight: 700; }
  .donut .dring .val small { font-size: 11px; color: var(--ink-4); margin-left: 1px; }
  .donut .dl { font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); text-align: center; }
  .mom-onrow { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; padding-top: 16px; border-top: 1px solid var(--line); }
  .mom-onrow .l { font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .mom-onrow .v { font-family: var(--font-display); font-size: 15px; font-weight: 600; }
  .mom-onrow .v small { color: var(--ink-4); }
  .mom-week { display: flex; gap: 7px; margin: 14px 0 12px; }
  .mom-week .cell { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 7px; }
  .mom-week .box { width: 100%; aspect-ratio: 1; border-radius: 9px; display: grid; place-items: center; background: var(--paper); border: 1.5px solid var(--line); color: var(--ink-4); font-size: 11px; }
  .mom-week .cell.on .box { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .mom-week .cell.today .box { border-color: var(--ink); }
  .mom-week .dl { font-size: 8px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); }
  .mom-msg { font-size: 11.5px; color: var(--ink-3); line-height: 1.5; }

  /* ---- stat band ---- */
  .pl-band { display: grid; grid-template-columns: repeat(3, 1fr); border: 1px solid var(--line); border-radius: 18px; overflow: hidden; background: var(--surface); margin-bottom: 26px; animation: plUp .5s .06s both ease; }
  @media (max-width: 560px) { .pl-band { grid-template-columns: 1fr; } }
  .pl-band .cell { padding: 22px 24px; border-right: 1px solid var(--line); }
  .pl-band .cell:last-child { border-right: none; }
  .pl-band .n { font-family: var(--font-display); font-size: 38px; font-weight: 700; line-height: 1; }
  .pl-band .n .pc { font-size: 19px; font-weight: 600; color: var(--ink-4); margin-left: 2px; }
  .pl-band .lb { font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); margin-top: 10px; }

  /* ---- grid ---- */
  .pl-grid { display: grid; grid-template-columns: 1fr 1.14fr; gap: 20px; align-items: start; }
  .pl-grid.single { display: flex; justify-content: center; }
  @media (max-width: 880px) { .pl-grid { grid-template-columns: 1fr; } }
  .pl-sec { border: 1px solid var(--line); border-radius: 20px; background: var(--surface); animation: plUp .45s .1s both ease; }
  .pl-grid.single .pl-sec { width: min(720px, 100%); }

  /* ---- to-do ---- */
  .todo-body { padding: 24px; }
  .sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
  .sec-head h2 { font-family: var(--font-display); font-size: 23px; font-weight: 700; letter-spacing: -.02em; margin: 0; }
  .sec-ai { display: inline-flex; align-items: center; gap: 6px; text-decoration: none; font-size: 10.5px; letter-spacing: .04em; color: var(--ink-3); border: 1px solid var(--line); border-radius: 100px; padding: 6px 12px; transition: color .2s, border-color .2s; }
  .sec-ai:hover { color: var(--ink); border-color: var(--ink-3); }
  .todo-prog { margin: 16px 0 18px; }
  .todo-prog .row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 8px; }
  .todo-prog .row .a { font-size: 12px; color: var(--ink-2); }
  .todo-prog .row .b { font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
  .barline { height: 6px; border-radius: 100px; background: var(--paper-3); overflow: hidden; }
  .barline > i { display: block; height: 100%; border-radius: 100px; background: var(--ink); transition: width .55s cubic-bezier(.2,.7,.2,1); }
  .td-form { display: flex; flex-direction: column; gap: 8px; margin-bottom: 6px; }
  .td-form .r1 { display: flex; gap: 8px; }
  .td-form input[type="text"] { flex: 1; min-width: 0; border: 1.5px solid var(--line-strong); border-radius: 12px; padding: 11px 14px; font-family: var(--font-sans); font-size: 14px; background: var(--paper); color: var(--ink); outline: none; transition: border-color .16s; }
  .td-form input[type="text"]:focus { border-color: var(--ink); box-shadow: none; }
  .td-form button.add { border: none; background: var(--ink); color: var(--inv); border-radius: 12px; padding: 0 20px; font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; transition: opacity .2s; }
  .td-form button.add:hover { opacity: .9; }
  .td-form .r2 { display: flex; gap: 8px; }
  .td-form input[type="date"], .td-form select { border: 1.5px solid var(--line-strong); border-radius: 12px; padding: 9px 12px; font-family: var(--font-sans); font-size: 13px; background: var(--paper); color: var(--ink-2); outline: none; transition: border-color .16s; }
  .td-form input[type="date"]:focus, .td-form select:focus { border-color: var(--ink); box-shadow: none; }
  .td-err { font-size: 11.5px; color: var(--bad); margin-top: 2px; }

  .td-groups { margin-top: 14px; }
  .td-group { margin-top: 18px; }
  .td-group .gh { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
  .td-group .gh .lbl { font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; font-weight: 600; color: var(--ink-3); }
  .td-group .gh .lbl.hot { color: var(--ink); }
  .td-group .gh .cnt { font-size: 9.5px; color: var(--ink-4); }
  .td-group .gh .rule { flex: 1; height: 1px; background: var(--line); }
  .td-list { display: flex; flex-direction: column; gap: 2px; }
  .td-it { display: flex; align-items: flex-start; gap: 12px; padding: 9px 10px; border-radius: 12px; }
  .td-it:hover { background: var(--paper-2); }
  .td-it .chk { width: 20px; height: 20px; border-radius: 7px; border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--inv); cursor: pointer; flex: none; margin-top: 1px; display: grid; place-items: center; font-size: 12px; padding: 0; }
  .td-it.done .chk { background: var(--ink); border-color: var(--ink); }
  .td-it .body { flex: 1; min-width: 0; }
  .td-it .body .ttl { font-size: 14.5px; line-height: 1.4; color: var(--ink); }
  .td-it.done .body .ttl { color: var(--ink-3); text-decoration: line-through; }
  .td-it .meta { display: flex; gap: 8px; align-items: center; margin-top: 5px; flex-wrap: wrap; }
  .td-it .meta .due { display: inline-flex; align-items: center; gap: 4px; font-size: 10px; letter-spacing: .03em; color: var(--ink-3); }
  .td-it .meta .due.over { color: var(--ink); font-weight: 600; }
  .td-it .meta .hi { display: inline-flex; align-items: center; gap: 4px; font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink); font-weight: 600; }
  .td-it .meta .hi .d { width: 5px; height: 5px; border-radius: 50%; background: var(--ink); }
  .td-it .meta .lo { font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }
  .td-it .meta .ai { font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); border: 1px solid var(--line); border-radius: 100px; padding: 1px 7px; }
  .td-it .iconbtn { border: none; background: none; color: var(--ink-4); cursor: pointer; padding: 3px; flex: none; display: grid; place-items: center; font-size: 14px; transition: color .16s; opacity: 0; }
  .td-it:hover .iconbtn, .td-it .iconbtn:focus-visible { opacity: 1; }
  .td-it .iconbtn:hover { color: var(--ink); }
  .td-edit { flex: 1; display: flex; gap: 6px; align-items: center; }
  .td-edit input { flex: 1; min-width: 0; border: 1.5px solid var(--ink); border-radius: 9px; padding: 7px 10px; font-family: var(--font-sans); font-size: 14px; background: var(--paper); color: var(--ink); outline: none; box-shadow: none; }
  .td-edit .ok { border: none; background: var(--ink); color: var(--inv); border-radius: 8px; width: 28px; height: 28px; cursor: pointer; flex: none; font-size: 13px; }
  .td-edit .no { border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 8px; width: 28px; height: 28px; cursor: pointer; flex: none; font-size: 12px; }
  .td-edit .no:hover { border-color: var(--ink); color: var(--ink); }
  .pl-empty { color: var(--ink-3); font-size: 14px; line-height: 1.6; padding: 14px 2px; }
  .pl-empty a { color: var(--ink); }
  .pl-retry { margin-top: 10px; border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px; padding: 7px 15px; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; cursor: pointer; }
  .pl-retry:hover { border-color: var(--ink); color: var(--ink); }

  /* ---- study plan ---- */
  .pl-sec.plan { overflow: hidden; animation-delay: .14s; }
  .plan-disp .top { padding: 22px 24px 20px; border-bottom: 1px solid var(--line); }
  .plan-disp .top .r { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
  .plan-disp .top .r .cap { font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .plan-disp .top .r .editbtn { font-size: 10.5px; letter-spacing: .04em; color: var(--ink-3); border: 1px solid var(--line); border-radius: 100px; padding: 5px 11px; cursor: pointer; background: var(--paper); font-family: var(--font-sans); transition: color .2s, border-color .2s; }
  .plan-disp .top .r .editbtn:hover { color: var(--ink); border-color: var(--ink-3); }
  .plan-disp .top h2 { font-family: var(--font-display); font-size: 24px; font-weight: 700; letter-spacing: -.02em; margin: 9px 0 0; }
  .plan-disp .top .goal { color: var(--ink-2); font-size: 13.5px; line-height: 1.55; margin: 8px 0 0; }
  .plan-disp .top .prog { margin-top: 16px; }
  .plan-disp .top .prog .row { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 7px; }
  .plan-disp .top .prog .row .a { font-size: 11.5px; color: var(--ink-2); }
  .plan-disp .top .prog .row .b { font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
  .plan-tl { padding: 8px 24px 4px; }
  .tl-day { display: flex; gap: 16px; }
  .tl-rail { display: flex; flex-direction: column; align-items: center; flex: none; width: 14px; }
  .tl-rail .dot { width: 14px; height: 14px; border-radius: 50%; margin-top: 20px; background: var(--paper); border: 2px solid var(--line-strong); flex: none; }
  .tl-rail .dot.done { background: var(--ink); border-color: var(--ink); }
  .tl-rail .dot.today { border-color: var(--ink); box-shadow: 0 0 0 4px var(--paper-3); }
  .tl-rail .line { flex: 1; width: 2px; background: var(--line); margin: 4px 0; min-height: 8px; }
  .tl-day:last-child .tl-rail .line { display: none; }
  .tl-main { flex: 1; min-width: 0; padding: 14px 0 18px; }
  .tl-head { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
  .tl-head .lft { display: flex; align-items: baseline; gap: 9px; }
  .tl-head .lft .lbl { font-family: var(--font-display); font-size: 15px; font-weight: 700; color: var(--ink-2); }
  .tl-head .lft .lbl.hot { color: var(--ink); }
  .tl-head .lft .dt { font-size: 10px; letter-spacing: .06em; color: var(--ink-3); }
  .tl-head .tdy { font-size: 9px; letter-spacing: .12em; text-transform: uppercase; font-weight: 700; color: var(--inv); background: var(--ink); border-radius: 100px; padding: 3px 9px; }
  .tl-head .cnt { font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); }
  .tl-items { display: flex; flex-direction: column; gap: 3px; margin-top: 9px; }
  .tl-it { display: flex; align-items: flex-start; gap: 11px; padding: 6px 8px; border-radius: 10px; cursor: pointer; }
  .tl-it:hover { background: var(--paper-2); }
  .tl-it .chk { width: 17px; height: 17px; border-radius: 6px; border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--inv); cursor: pointer; flex: none; margin-top: 2px; display: grid; place-items: center; font-size: 10px; padding: 0; }
  .tl-it.done .chk { background: var(--ink); border-color: var(--ink); }
  .tl-it .tm { font-size: 11px; color: var(--ink-2); flex: none; min-width: 42px; padding-top: 2px; font-variant-numeric: tabular-nums; }
  .tl-it .act { font-size: 13.5px; line-height: 1.45; color: var(--ink); }
  .tl-it.done .act { color: var(--ink-3); text-decoration: line-through; }
  .plan-foot { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; padding: 14px 24px 22px; border-top: 1px solid var(--line); }
  .plan-foot button { border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px; padding: 8px 16px; font-family: var(--font-sans); font-size: 13px; font-weight: 600; cursor: pointer; transition: color .2s, border-color .2s; }
  .plan-foot button:hover { border-color: var(--ink); color: var(--ink); }
  .plan-foot button.danger:hover { border-color: var(--bad); color: var(--bad); }
  .plan-foot .meta { margin-left: auto; font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); }

  /* plan edit */
  .plan-edit { padding: 22px 24px 24px; animation: plPop .3s both ease; }
  .plan-edit .eh { display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
  .plan-edit .eh span { font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .pe-in { width: 100%; box-sizing: border-box; border: 1.5px solid var(--line-strong); border-radius: 11px; padding: 11px 13px; font-family: var(--font-sans); background: var(--paper); color: var(--ink); outline: none; transition: border-color .16s; }
  .pe-in:focus { border-color: var(--ink); box-shadow: none; }
  .pe-title { font-size: 16px; font-weight: 600; margin-bottom: 9px; }
  .pe-goal { resize: vertical; min-height: 58px; font-size: 13.5px; line-height: 1.5; margin-bottom: 14px; }
  .pe-days { display: flex; flex-direction: column; gap: 10px; }
  .pe-day { border: 1.5px dashed var(--line-strong); border-radius: 13px; padding: 12px; }
  .pe-day .dh { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-bottom: 9px; }
  .pe-day .dh .lft { display: flex; align-items: baseline; gap: 8px; }
  .pe-day .dh .lft .lbl { font-family: var(--font-display); font-size: 14px; font-weight: 700; }
  .pe-day .dh .lft .dt { font-size: 10px; color: var(--ink-3); }
  .pe-day .dh .rm { border: none; background: none; color: var(--ink-4); cursor: pointer; font-size: 13px; padding: 3px; font-family: var(--font-sans); }
  .pe-day .dh .rm:hover { color: var(--ink); }
  .pe-items { display: flex; flex-direction: column; gap: 6px; }
  .pe-it { display: flex; gap: 6px; align-items: center; }
  .pe-it .time { width: 74px; flex: none; }
  .pe-it .act { flex: 1; min-width: 0; }
  .pe-it .x { border: none; background: none; color: var(--ink-4); cursor: pointer; font-size: 13px; padding: 4px; flex: none; }
  .pe-it .x:hover { color: var(--ink); }
  .pe-add { border: 1.5px dashed var(--line-strong); background: none; color: var(--ink-3); border-radius: 100px; padding: 6px 14px; font-family: var(--font-sans); font-size: 12px; cursor: pointer; transition: color .2s, border-color .2s; }
  .pe-add:hover { color: var(--ink); border-color: var(--ink-3); }
  .pe-day .pe-add { margin-top: 9px; }
  .pe-addday { margin-top: 12px; padding: 8px 16px; font-size: 12.5px; }
  .pe-foot { display: flex; gap: 10px; margin-top: 18px; }
  .pe-foot .save { border: none; background: var(--ink); color: var(--inv); border-radius: 100px; padding: 11px 22px; font-family: var(--font-sans); font-weight: 600; font-size: 14px; cursor: pointer; transition: opacity .2s; }
  .pe-foot .save:hover { opacity: .9; }
  .pe-foot .save:disabled { opacity: .6; cursor: default; }
  .pe-foot .cancel { border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px; padding: 10px 18px; font-family: var(--font-sans); font-size: 13.5px; cursor: pointer; }
  .pe-foot .cancel:hover { border-color: var(--ink); color: var(--ink); }

  /* ---- pl2: sticky in-page section nav ---- */
  .pl2-nav { position: sticky; top: 0; z-index: 30; display: flex; gap: 2px; margin: 20px 0 0; padding: 8px 0 0; background: color-mix(in srgb, var(--paper) 88%, transparent); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
  @media (max-width: 1023.98px) { .pl2-nav { top: 56px; } }
  .pl2-nav button { position: relative; border: none; background: none; font-family: var(--font-sans); font-size: 10.5px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); padding: 8px 12px 12px; cursor: pointer; transition: color .25s var(--ease); }
  .pl2-nav button:hover { color: var(--ink); }
  .pl2-nav button::after { content: ""; position: absolute; left: 12px; right: 12px; bottom: -1px; height: 2px; border-radius: 2px; background: var(--ink); transform: scaleX(0); transform-origin: left; transition: transform .3s var(--ease); }
  .pl2-nav button.on { color: var(--ink); }
  .pl2-nav button.on::after { transform: scaleX(1); }
  #pl2-overview, #pl2-todos, #pl2-plan { scroll-margin-top: 66px; }
  @media (max-width: 1023.98px) { #pl2-overview, #pl2-todos, #pl2-plan { scroll-margin-top: 124px; } }

  /* ---- pl2: focus strip (single most urgent open task) ---- */
  .pl2-focus { display: flex; align-items: center; gap: 14px; background: var(--ink); color: var(--inv); border-radius: 16px; padding: 14px 16px; margin-top: 16px; animation: plPop .35s var(--ease) both; }
  .pl2-focus .fchk { width: 30px; height: 30px; flex: none; border: 2px solid color-mix(in srgb, var(--inv) 55%, transparent); border-radius: 10px; background: none; color: var(--ink); cursor: pointer; display: grid; place-items: center; font-size: 15px; padding: 0; transition: border-color .25s var(--ease), background .25s var(--ease); }
  .pl2-focus .fchk:hover { border-color: var(--inv); }
  .pl2-focus .fbody { flex: 1; min-width: 0; }
  .pl2-focus .fcap { font-size: 9px; letter-spacing: .16em; text-transform: uppercase; opacity: .55; margin-bottom: 3px; }
  .pl2-focus .fttl { font-size: 14.5px; font-weight: 600; line-height: 1.35; transition: opacity .3s var(--ease); overflow-wrap: anywhere; }
  .pl2-focus .fmeta { font-size: 10px; letter-spacing: .05em; opacity: .6; margin-top: 3px; }
  .pl2-focus.donefx .fchk { background: var(--inv); border-color: var(--inv); }
  .pl2-focus.donefx .fttl { text-decoration: line-through; opacity: .45; }
  .pl2-focus.donefx { animation: pl2FocusOut .5s var(--ease) .4s both; }
  @keyframes pl2FocusOut { to { opacity: 0; transform: translateY(-6px) scale(.98); } }

  /* ---- pl2: filter chip row ---- */
  .pl2-filters { display: flex; flex-wrap: wrap; gap: 6px; margin: 16px 0 0; }
  .pl2-fc { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px; padding: 5px 11px; font-family: var(--font-sans); font-size: 11px; font-weight: 600; cursor: pointer; transition: color .2s var(--ease), border-color .2s var(--ease), background .2s var(--ease); }
  .pl2-fc:hover { border-color: var(--ink-3); color: var(--ink); }
  .pl2-fc .n { font-size: 9.5px; color: var(--ink-4); font-variant-numeric: tabular-nums; }
  .pl2-fc.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .pl2-fc.on .n { color: var(--inv); opacity: .65; }

  /* ---- pl2: quick-add polish ---- */
  .td-form .r2 { flex-wrap: wrap; align-items: center; }
  .pl2-quick { display: inline-flex; gap: 5px; }
  .pl2-qc { border: 1px dashed var(--line-strong); background: none; color: var(--ink-3); border-radius: 100px; padding: 6px 11px; font-family: var(--font-sans); font-size: 11px; font-weight: 600; cursor: pointer; transition: color .2s var(--ease), border-color .2s var(--ease), background .2s var(--ease); }
  .pl2-qc:hover { color: var(--ink); border-color: var(--ink-3); }
  .pl2-qc.on { background: var(--ink); border: 1px solid var(--ink); color: var(--inv); }
  .pl2-prio { display: inline-flex; margin-left: auto; border: 1.5px solid var(--line-strong); border-radius: 12px; overflow: hidden; }
  .pl2-prio button { border: none; background: var(--paper); color: var(--ink-3); border-right: 1px solid var(--line); padding: 7px 12px; font-family: var(--font-sans); font-size: 11.5px; font-weight: 600; cursor: pointer; transition: color .2s var(--ease), background .2s var(--ease); }
  .pl2-prio button:last-child { border-right: none; }
  .pl2-prio button:hover { color: var(--ink); }
  .pl2-prio button.on { background: var(--ink); color: var(--inv); }

  /* ---- pl2: soft completion + stat tick ---- */
  .td-it.pl2-fin { animation: pl2Fin .45s var(--ease) both; pointer-events: none; }
  @keyframes pl2Fin { to { opacity: .3; } }
  .pl2-tickn { animation: pl2Tick .45s var(--ease); }
  @keyframes pl2Tick { from { opacity: 0; transform: translateY(7px); } }
`;

/* ---------- types (same shapes chat.ts writes) ---------- */
interface Todo {
  id: string;
  title: string;
  note?: string | null;
  due_date?: string | null;
  priority?: string | null;
  status?: string | null;
  source?: string | null;
  done_at?: string | null;
  created_at?: string;
}
interface PlanItem { time?: string | null; activity?: string; detail?: string | null; done?: boolean }
interface PlanDay { label?: string; date?: string | null; items?: PlanItem[] }
interface StudyPlan {
  id: string | number;
  title: string;
  goal?: string | null;
  start_date?: string | null;
  days: PlanDay[];
  source?: string | null;
  status?: string | null;
}

/* ---------- date helpers (ported 1:1) ---------- */
const todayKey = () => new Date().toISOString().slice(0, 10);
function parseOff(dstr?: string | null): number | null {
  if (!dstr || !/^\d{4}-\d{2}-\d{2}$/.test(dstr)) return null;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const d = new Date(dstr + "T00:00:00");
  return Math.round((d.getTime() - t.getTime()) / 864e5);
}
function relLabel(off: number): string {
  if (off === 0) return "Today";
  if (off === 1) return "Tomorrow";
  if (off === -1) return "Yesterday";
  if (off < -1) return (-off) + " days ago";
  if (off < 7) { const d = new Date(); d.setDate(d.getDate() + off); return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()]; }
  return "in " + off + " days";
}
function dateShort(dstr?: string | null): string {
  if (!dstr) return "";
  const d = new Date(dstr + "T00:00:00");
  if (isNaN(d.getTime())) return dstr;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
function wdLetter(dstr?: string | null): string {
  if (!dstr) return "·";
  const d = new Date(dstr + "T00:00:00");
  if (isNaN(d.getTime())) return "·";
  return ["S", "M", "T", "W", "T", "F", "S"][d.getDay()];
}

const CIRC = 2 * Math.PI * 32; // donut circumference

/* the section toggle is a setting, not a mood — remembered per device
   under the same key the legacy page used */
const SEC_KEY = "vw_pl_secs";
function readSections(): { todo: boolean; plan: boolean } {
  if (typeof window === "undefined") return { todo: true, plan: true };
  try {
    const v = localStorage.getItem(SEC_KEY);
    if (v === "plan") return { todo: false, plan: true };
    if (v === "todo") return { todo: true, plan: false };
  } catch { /* default */ }
  return { todo: true, plan: true };
}

/* the to-do filter is a setting too — remembered per device */
type TodoFilter = "all" | "open" | "today" | "overdue" | "high" | "done";
const FILTER_KEY = "vw_pl_todo_filter";
const FILTERS: TodoFilter[] = ["all", "open", "today", "overdue", "high", "done"];
function readFilter(): TodoFilter {
  if (typeof window === "undefined") return "all";
  try {
    const v = localStorage.getItem(FILTER_KEY);
    if (v && (FILTERS as string[]).includes(v)) return v as TodoFilter;
  } catch { /* default */ }
  return "all";
}
/* local (not UTC) yyyy-mm-dd, n days from today — for the quick due-date chips */
function localISO(n: number): string {
  const d = new Date(); d.setDate(d.getDate() + n);
  const p = (x: number) => String(x).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- inline icons (legacy SVGs) ---------- */
const SparkIcon = ({ size = 15, sw = 1.7 }: { size?: number; sw?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"><path d="M12 3l1.8 4.6L18 9l-4.2 1.4L12 15l-1.8-4.6L6 9l4.2-1.4z" /></svg>
);
const EditIcon = ({ size = 14 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
);
const CalIcon = () => (
  <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="3" /><path d="M16 2v4M8 2v4M3 10h18" /></svg>
);

function Inner() {
  const v = useVocab();
  const uid = v.user?.id;

  const [todos, setTodos] = useState<Todo[] | null>(null); // null = loading
  const [todosErr, setTodosErr] = useState(false);
  const [addErr, setAddErr] = useState(false);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [planReady, setPlanReady] = useState(false);
  const [planErr, setPlanErr] = useState(false);

  const [secs, setSecs] = useState(readSections); // read before first paint — no flash
  const showTodo = secs.todo, showPlan = secs.plan;

  const [filter, setFilterState] = useState<TodoFilter>(readFilter); // remembered per device
  const setFilter = (f: TodoFilter) => {
    setFilterState(f);
    try { localStorage.setItem(FILTER_KEY, f); } catch { /* private mode */ }
  };
  const [addDue, setAddDue] = useState("");
  const [addPrio, setAddPrio] = useState<"low" | "normal" | "high">("normal");
  const [activeSec, setActiveSec] = useState("pl2-overview");
  const [focusFx, setFocusFx] = useState<string | null>(null); // focus card completing
  const [finishing, setFinishing] = useState<Record<string, boolean>>({}); // rows completing

  const [editingTodo, setEditingTodo] = useState<string | null>(null);
  const [editVal, setEditVal] = useState("");
  const [E, setE] = useState<StudyPlan | null>(null); // deep copy while editing; null = display
  const [peSaving, setPeSaving] = useState(false);
  const [, force] = useState(0); // re-render after in-place day/item mutation (mirrors legacy)

  const titleRef = useRef<HTMLInputElement>(null);
  const saveDaysT = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- load (same two reads as legacy: VW.todos.list + VW.studyPlan.active) ---- */
  const load = useCallback(async () => {
    if (!uid || !hasSupabase) { setTodos([]); setPlanReady(true); return; }
    setTodosErr(false); setPlanErr(false);
    const sb = supabase();
    const [tr, pr] = await Promise.all([
      sb.from("todos").select("*").order("created_at", { ascending: false }).limit(100),
      sb.from("study_plans").select("*").eq("status", "active").order("created_at", { ascending: false }).limit(1),
    ]);
    if (tr.error) { setTodos([]); setTodosErr(true); }
    else setTodos((tr.data || []) as Todo[]);
    if (pr.error) { setPlan(null); setPlanErr(true); }
    else setPlan(((pr.data && pr.data[0]) || null) as StudyPlan | null);
    setPlanReady(true);
  }, [uid]);
  useEffect(() => {
    load();
    return () => { if (saveDaysT.current) clearTimeout(saveDaysT.current); };
  }, [load]);

  /* ---- sticky section nav: active-section highlight ---- */
  useEffect(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;
    const els = ["pl2-overview", "pl2-todos", "pl2-plan"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);
    if (!els.length) return;
    const compute = () => {
      // active = last section whose top sits above the reading line
      const line = window.innerHeight * 0.32;
      let cur = els[0]?.id || "pl2-overview";
      for (const el of els) if (el.getBoundingClientRect().top <= line) cur = el.id;
      setActiveSec(cur);
    };
    const io = new IntersectionObserver(compute, { threshold: [0, 0.05, 0.15, 0.3, 0.5, 0.75, 1] });
    els.forEach((el) => io.observe(el));
    window.addEventListener("scroll", compute, { passive: true });
    compute();
    return () => { io.disconnect(); window.removeEventListener("scroll", compute); };
  }, [showTodo, showPlan]);

  const navTo = (id: string) => {
    // a hidden section is switched on first, then scrolled to
    if (id === "pl2-todos" && !showTodo) setSections(true, showPlan);
    if (id === "pl2-plan" && !showPlan) setSections(showTodo, true);
    window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "start" });
    }, 40);
  };

  /* ---- plan session done-state — stored inside study_plans.days (cloud-backed) ---- */
  const planItem = (p: StudyPlan | null, di: number, ii: number): PlanItem | null => {
    const d = p && p.days && p.days[di];
    return (d && d.items && d.items[ii]) || null;
  };
  const persistPlanDays = useCallback(() => {
    if (!plan || !plan.id || !hasSupabase) return;
    if (saveDaysT.current) clearTimeout(saveDaysT.current);
    saveDaysT.current = setTimeout(() => {
      supabase().from("study_plans")
        .update({ days: plan.days, updated_at: new Date().toISOString() })
        .eq("id", plan.id)
        .then(() => {}, () => {});
    }, 400); // debounced cloud save
  }, [plan]);
  const toggleSession = (di: number, ii: number) => {
    const it = planItem(plan, di, ii); if (!it) return;
    it.done = !it.done;
    force((x) => x + 1);
    persistPlanDays();
  };

  /* ---- derived: totals, momentum, stat band (mirrors renderStats) ---- */
  const list = todos || [];
  const total = list.length;
  const done = list.filter((t) => t.status === "done").length;
  const open = total - done;
  const doneToday = list.filter((t) => t.status === "done" && t.done_at && String(t.done_at).slice(0, 10) === todayKey()).length;
  const tPct = total ? Math.round((done / total) * 100) : 0;

  const planDays: PlanDay[] = plan && Array.isArray(plan.days) ? plan.days : [];
  let pTotal = 0, pDone = 0;
  planDays.forEach((d) => { (d.items || []).forEach((it) => { pTotal++; if (it.done) pDone++; }); });
  const pPct = pTotal ? Math.round((pDone / pTotal) * 100) : 0;

  const tk = todayKey();
  let onCount = 0;
  const momCells = planDays.map((d) => {
    const items = d.items || [];
    const allDone = items.length > 0 && items.every((it) => !!it.done);
    const isToday = d.date === tk;
    if (allDone) onCount++;
    return { allDone, isToday, dl: wdLetter(d.date) };
  });
  const momMsg = onCount >= 5 ? "Strong week — you’re staying on plan."
    : (pTotal ? "Keep going — finish today’s sessions to stay on track." : "Build a plan to start tracking your week.");

  /* ---- todo grouping (mirrors renderTodos) ---- */
  const openTodos = list.filter((t) => t.status !== "done");
  const overdue = openTodos.filter((t) => { const o = parseOff(t.due_date); return o !== null && o < 0; });
  const todayG = openTodos.filter((t) => parseOff(t.due_date) === 0);
  const upcoming = openTodos.filter((t) => { const o = parseOff(t.due_date); return o !== null && o > 0; });
  const someday = openTodos.filter((t) => parseOff(t.due_date) === null);
  const doneG = list.filter((t) => t.status === "done").slice(0, filter === "done" ? 30 : 8);
  const highCount = openTodos.filter((t) => t.priority === "high").length;
  const groups: [string, boolean, Todo[]][] = [
    ["Overdue", true, overdue], ["Today", true, todayG],
    ["Upcoming", false, upcoming], ["No date", false, someday], ["Done", false, doneG],
  ];

  /* ---- filter chips narrow the grouped list; "All" keeps it whole ---- */
  const matchesFilter = (t: Todo): boolean => {
    const isDone = t.status === "done";
    const off = parseOff(t.due_date);
    switch (filter) {
      case "open": return !isDone;
      case "today": return !isDone && off === 0;
      case "overdue": return !isDone && off !== null && off < 0;
      case "high": return !isDone && t.priority === "high";
      case "done": return isDone;
      default: return true;
    }
  };
  const fGroups: [string, boolean, Todo[]][] = filter === "all"
    ? groups
    : groups.map(([l, h, items]) => [l, h, items.filter(matchesFilter)] as [string, boolean, Todo[]]);
  const anyGroup = fGroups.some((g) => g[2].length > 0);
  const filterChips: { k: TodoFilter; l: string; n: number }[] = [
    { k: "all", l: "All", n: total },
    { k: "open", l: "Open", n: open },
    { k: "today", l: "Today", n: todayG.length },
    { k: "overdue", l: "Overdue", n: overdue.length },
    { k: "high", l: "High priority", n: highCount },
    { k: "done", l: "Done", n: done },
  ];

  /* ---- focus: the single most urgent open task ----
     overdue (most overdue first) → today (high priority first) → nearest due
     → newest high-priority → newest open */
  const byOff = (a: Todo, b: Todo) => (parseOff(a.due_date) ?? 0) - (parseOff(b.due_date) ?? 0);
  const focusTask: Todo | null = (() => {
    if (!openTodos.length) return null;
    const od = [...overdue].sort(byOff);
    if (od.length) return od[0] || null;
    if (todayG.length) return todayG.find((t) => t.priority === "high") || todayG[0] || null;
    const up = [...upcoming].sort(byOff);
    if (up.length) return up[0] || null;
    const hi = openTodos.filter((t) => t.priority === "high"); // list is newest-first
    return hi[0] || openTodos[0] || null;
  })();
  const focusOff = focusTask ? parseOff(focusTask.due_date) : null;
  const focusCap = focusOff !== null && focusOff < 0 ? "Focus · Overdue"
    : focusOff === 0 ? "Focus · Due today" : "Focus · Next up";

  /* ---- todo actions (same contracts as VW.todos) ---- */
  const addTodo = async () => {
    const inp = titleRef.current;
    const title = (inp?.value || "").trim();
    if (!title || !uid || !hasSupabase) return;
    const dueVal = addDue;
    const prioVal = addPrio;
    if (inp) inp.value = "";
    setAddDue("");
    setAddPrio("normal");
    setAddErr(false);
    const row = {
      user_id: uid,
      title: title.slice(0, 300),
      note: null,
      due_date: /^\d{4}-\d{2}-\d{2}$/.test(dueVal) ? dueVal : null,
      priority: ["low", "normal", "high"].indexOf(prioVal) >= 0 ? prioVal : "normal",
      source: "user",
    };
    const r = await supabase().from("todos").insert(row).select("*").maybeSingle();
    if (!r.error && r.data) setTodos((cur) => [r.data as Todo, ...(cur || [])]);
    else setAddErr(true);
  };
  /* soft completion: strike-through + fade first, then the real toggle */
  const completeSoft = (t: Todo) => {
    if (t.status === "done") { toggleTodo(t); return; } // un-checking is instant
    if (finishing[t.id]) return;
    if (reducedMotion()) { toggleTodo(t); return; }
    setFinishing((f) => ({ ...f, [t.id]: true }));
    window.setTimeout(() => {
      setFinishing((f) => { const n = { ...f }; delete n[t.id]; return n; });
      toggleTodo(t);
    }, 430);
  };
  const completeFocus = (t: Todo) => {
    if (focusFx) return;
    if (reducedMotion()) { toggleTodo(t); return; }
    setFocusFx(t.id);
    window.setTimeout(() => { setFocusFx(null); toggleTodo(t); }, 820);
  };
  const toggleTodo = (t: Todo) => {
    const d = t.status !== "done";
    setTodos((cur) => (cur || []).map((x) => (x.id === t.id ? { ...x, status: d ? "done" : "open", done_at: d ? new Date().toISOString() : null } : x)));
    const patch = d ? { status: "done", done_at: new Date().toISOString() } : { status: "open", done_at: null };
    supabase().from("todos").update(patch).eq("id", t.id).then(() => {}, () => {});
  };
  const removeTodo = (id: string) => {
    setTodos((cur) => (cur || []).filter((x) => x.id !== id));
    supabase().from("todos").delete().eq("id", id).then(() => {}, () => {});
  };
  const startEdit = (t: Todo) => { setEditingTodo(t.id); setEditVal(t.title); };
  const saveEdit = (id: string) => {
    const val = editVal.trim();
    setEditingTodo(null);
    if (!val) return;
    setTodos((cur) => (cur || []).map((x) => (x.id === id ? { ...x, title: val } : x)));
    supabase().from("todos").update({ title: val.slice(0, 300) }).eq("id", id).then(() => {}, () => {});
  };

  /* ---- plan actions (same contracts as VW.studyPlan) ---- */
  const startPlanEdit = () => {
    if (!plan) return;
    const copy = JSON.parse(JSON.stringify(plan)) as StudyPlan;
    copy.days = Array.isArray(copy.days) ? copy.days : [];
    setE(copy);
  };
  const archivePlan = () => {
    if (!plan) return;
    if (!confirm("Archive this plan? You can build a new one any time.")) return;
    const aid = plan.id;
    setPlan(null);
    supabase().from("study_plans").update({ status: "archived", updated_at: new Date().toISOString() }).eq("id", aid).then(() => {}, () => {});
  };
  const deletePlan = () => {
    if (!plan) return;
    if (!confirm("Delete this plan permanently? This cannot be undone.")) return;
    const did = plan.id;
    setPlan(null);
    supabase().from("study_plans").delete().eq("id", did).then(() => {}, () => {});
  };
  const savePlanEdit = async () => {
    if (!E || !plan) return;
    const days = (E.days || []).map((d) => ({
      label: (d.label || "").trim() || "Day",
      date: /^\d{4}-\d{2}-\d{2}$/.test(d.date || "") ? d.date : null,
      items: (d.items || [])
        .filter((x) => (x.activity || "").trim())
        .map((x) => ({ time: (x.time || "").trim() || null, activity: (x.activity || "").trim(), detail: x.detail || null, done: !!x.done })),
    })).filter((d) => d.items.length);
    if (!(E.title || "").trim() || !days.length) { alert("Give the plan a title and at least one activity."); return; }
    setPeSaving(true);
    const row = {
      updated_at: new Date().toISOString(),
      title: String(E.title).trim().slice(0, 200),
      goal: (E.goal || "").trim() ? String(E.goal).trim().slice(0, 1000) : null,
      days,
    };
    const r = await supabase().from("study_plans").update(row).eq("id", plan.id).select("*").maybeSingle();
    setPeSaving(false);
    if (!r.error && r.data) { setPlan(r.data as StudyPlan); setE(null); }
    else alert("Could not save — please try again.");
  };
  const mutE = (fn: (e: StudyPlan) => void) => { if (!E) return; fn(E); force((x) => x + 1); };

  /* ---- section toggles (one of the two always stays) ---- */
  const setSections = (todo: boolean, planOn: boolean) => {
    setSecs({ todo, plan: planOn });
    try { localStorage.setItem(SEC_KEY, todo && planOn ? "both" : todo ? "todo" : "plan"); } catch { /* private mode */ }
  };
  const segTodoClick = () => { if (showTodo && !showPlan) return; setSections(!showTodo, showPlan); };
  const segPlanClick = () => { if (showPlan && !showTodo) return; setSections(showTodo, !showPlan); };

  /* ---- renderers ---- */
  const todoRow = (t: Todo) => {
    if (editingTodo === t.id) {
      return (
        <div className="td-it" key={t.id}>
          <button className="chk" type="button" title="Toggle" onClick={() => toggleTodo(t)}>{t.status === "done" ? "✓" : ""}</button>
          <div className="td-edit">
            <input
              type="text" maxLength={300} value={editVal} autoFocus
              onChange={(e) => setEditVal(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveEdit(t.id);
                if (e.key === "Escape") setEditingTodo(null);
              }}
            />
            <button className="ok" type="button" title="Save" onClick={() => saveEdit(t.id)}>✓</button>
            <button className="no" type="button" title="Cancel" onClick={() => setEditingTodo(null)}>✕</button>
          </div>
        </div>
      );
    }
    const off = parseOff(t.due_date);
    const isDone = t.status === "done";
    const fin = !!finishing[t.id]; // mid completion animation
    return (
      <div className={"td-it" + (isDone || fin ? " done" : "") + (fin ? " pl2-fin" : "")} key={t.id}>
        <button className="chk" type="button" title="Toggle" onClick={() => completeSoft(t)}>{isDone || fin ? "✓" : ""}</button>
        <div className="body">
          <div className="ttl">{t.title}</div>
          {(off !== null || t.priority === "high" || t.priority === "low" || t.source === "ai") && !isDone ? (
            <div className="meta">
              {off !== null && <span className={"due" + (off < 0 ? " over" : "")}><CalIcon />{relLabel(off)}</span>}
              {t.priority === "high" && <span className="hi"><span className="d" />High</span>}
              {t.priority === "low" && <span className="lo">Low</span>}
              {t.source === "ai" && <span className="ai">AI</span>}
            </div>
          ) : null}
        </div>
        <button className="iconbtn" type="button" title="Edit" onClick={() => startEdit(t)}><EditIcon /></button>
        <button className="iconbtn" type="button" title="Delete" onClick={() => removeTodo(t.id)}>✕</button>
      </div>
    );
  };

  return (
    <main className="wrap py-8 lg:py-10">
      <style>{CSS}</style>

      {/* head toolbar — legacy top-nav controls without the nav chrome */}
      <div className="pl-head">
        <div className="pl-seg" role="group" aria-label="Sections">
          <button type="button" className={showTodo ? "on" : ""} aria-pressed={showTodo} onClick={segTodoClick}><span className="sd" />To-do</button>
          <button type="button" className={showPlan ? "on" : ""} aria-pressed={showPlan} onClick={segPlanClick}><span className="sd" />Study plan</button>
        </div>
        <Link className="pl-ai" href="/chat?q=plan"><SparkIcon />Ask Flamona AI</Link>
      </div>

      {/* sticky in-page section nav */}
      <nav className="pl2-nav" aria-label="Page sections">
        {([["pl2-overview", "Overview"], ["pl2-todos", "To-dos"], ["pl2-plan", "Study plan"]] as [string, string][]).map(([id, label]) => (
          <button key={id} type="button" className={activeSec === id ? "on" : ""}
            aria-current={activeSec === id ? "true" : undefined} onClick={() => navTo(id)}>{label}</button>
        ))}
      </nav>

      <div id="pl2-overview">
      {/* hero */}
      <div className="pl-hero">
        <div>
          <div className="pl-eyebrow"><span className="rule" />Your week, planned</div>
          <h1>Plan your<br />learning.</h1>
          <p>Your to-do list and study plan in one calm place. Build them yourself, or let <b>Flamona AI</b> draft them from your real progress.</p>
        </div>
        <div className="mom">
          <span className="cap">Your progress</span>
          <div className="mom-donuts">
            <div className="donut">
              <div className="dring">
                <svg viewBox="0 0 80 80" width="88" height="88">
                  <circle cx="40" cy="40" r="32" fill="none" stroke="var(--paper-3)" strokeWidth="8" />
                  <circle cx="40" cy="40" r="32" fill="none" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={CIRC.toFixed(1)} strokeDashoffset={(CIRC * (1 - tPct / 100)).toFixed(1)}
                    style={{ transition: "stroke-dashoffset .6s cubic-bezier(.2,.7,.2,1)" }} />
                </svg>
                <div className="val"><span>{tPct}</span><small>%</small></div>
              </div>
              <span className="dl">Tasks done</span>
            </div>
            <div className="donut">
              <div className="dring">
                <svg viewBox="0 0 80 80" width="88" height="88">
                  <circle cx="40" cy="40" r="32" fill="none" stroke="var(--paper-3)" strokeWidth="8" />
                  <circle cx="40" cy="40" r="32" fill="none" stroke="var(--ink)" strokeWidth="8" strokeLinecap="round"
                    strokeDasharray={CIRC.toFixed(1)} strokeDashoffset={(CIRC * (1 - pPct / 100)).toFixed(1)}
                    style={{ transition: "stroke-dashoffset .6s cubic-bezier(.2,.7,.2,1)" }} />
                </svg>
                <div className="val"><span>{pPct}</span><small>%</small></div>
              </div>
              <span className="dl">Plan done</span>
            </div>
          </div>
          <div className="mom-onrow">
            <span className="l">On-plan this week</span>
            <span className="v"><span>{onCount}</span><small>/{momCells.length || 7}</small></span>
          </div>
          <div className="mom-week">
            {momCells.map((c, i) => (
              <div key={i} className={"cell" + (c.allDone ? " on" : "") + (c.isToday ? " today" : "")}>
                <div className="box">{c.allDone ? "✓" : c.isToday ? "·" : ""}</div>
                <div className="dl">{c.dl}</div>
              </div>
            ))}
          </div>
          <div className="mom-msg">{momMsg}</div>
        </div>
      </div>

      {/* stat band */}
      <div className="pl-band">
        <div className="cell"><div className="n">{open}</div><div className="lb">Open tasks</div></div>
        <div className="cell"><div className="n pl2-tickn" key={doneToday}>{doneToday}</div><div className="lb">Done today</div></div>
        <div className="cell"><div className="n"><span>{pPct}</span><span className="pc">%</span></div><div className="lb">Study plan complete</div></div>
      </div>
      </div>

      {/* grid */}
      <div className={"pl-grid" + (showTodo && showPlan ? "" : " single")}>
        {showTodo && (
          <section className="pl-sec todo" id="pl2-todos">
            <div className="todo-body">
              <div className="sec-head">
                <h2>To-do</h2>
                <Link className="sec-ai" href="/chat?q=todo"><SparkIcon size={12} sw={1.8} />Build with AI</Link>
              </div>
              {focusTask && (
                <div className={"pl2-focus" + (focusFx === focusTask.id ? " donefx" : "")} key={focusTask.id}>
                  <button className="fchk" type="button" title="Mark done"
                    onClick={() => completeFocus(focusTask)}>{focusFx === focusTask.id ? "✓" : ""}</button>
                  <div className="fbody">
                    <div className="fcap">{focusCap}</div>
                    <div className="fttl">{focusTask.title}</div>
                    {(focusOff !== null || focusTask.priority === "high") && (
                      <div className="fmeta">
                        {focusOff !== null ? relLabel(focusOff) : ""}
                        {focusOff !== null && focusTask.priority === "high" ? " · " : ""}
                        {focusTask.priority === "high" ? "High priority" : ""}
                      </div>
                    )}
                  </div>
                </div>
              )}
              <div className="todo-prog">
                <div className="row">
                  <span className="a">{done} of {total} done</span>
                  <span className="b">{tPct}%</span>
                </div>
                <div className="barline"><i style={{ width: tPct + "%" }} /></div>
              </div>
              <div className="td-form">
                <div className="r1">
                  <input type="text" ref={titleRef} maxLength={300} placeholder="Add a task…" autoComplete="off"
                    onKeyDown={(e) => { if (e.key === "Enter") addTodo(); }} />
                  <button className="add" type="button" onClick={addTodo}>Add</button>
                </div>
                <div className="r2">
                  <input type="date" value={addDue} title="Due date (optional)"
                    onChange={(e) => setAddDue(e.target.value)} />
                  <div className="pl2-quick" role="group" aria-label="Quick due date">
                    {([["Today", 0], ["Tomorrow", 1], ["Next week", 7]] as [string, number][]).map(([lbl, n]) => {
                      const iso = localISO(n);
                      const on = addDue === iso;
                      return (
                        <button key={lbl} type="button" className={"pl2-qc" + (on ? " on" : "")} aria-pressed={on}
                          onClick={() => setAddDue(on ? "" : iso)}>{lbl}</button>
                      );
                    })}
                  </div>
                  <div className="pl2-prio" role="group" aria-label="Priority">
                    {(["low", "normal", "high"] as const).map((p) => (
                      <button key={p} type="button" className={addPrio === p ? "on" : ""} aria-pressed={addPrio === p}
                        onClick={() => setAddPrio(p)}>{p === "low" ? "Low" : p === "normal" ? "Normal" : "High"}</button>
                    ))}
                  </div>
                </div>
                {addErr && <div className="td-err">Could not add that task — please try again.</div>}
              </div>
              {list.length > 0 && (
                <div className="pl2-filters" role="group" aria-label="Filter tasks">
                  {filterChips.map((c) => (
                    <button key={c.k} type="button" className={"pl2-fc" + (filter === c.k ? " on" : "")}
                      aria-pressed={filter === c.k} onClick={() => setFilter(c.k)}>
                      {c.l}<span className="n">{c.n}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="td-groups">
                {todos === null ? (
                  <div className="pl-empty">Loading…</div>
                ) : todosErr ? (
                  <div className="pl-empty">
                    Could not load your tasks.
                    <br /><button className="pl-retry" type="button" onClick={load}>Try again</button>
                  </div>
                ) : !list.length ? (
                  <div className="pl-empty">No tasks yet. Add your first one above, or let Flamona AI draft a list for you.</div>
                ) : !anyGroup ? (
                  filter !== "all" ? (
                    <div className="pl-empty">
                      Nothing matches this filter.
                      <br /><button className="pl-retry" type="button" onClick={() => setFilter("all")}>Show all</button>
                    </div>
                  ) : (
                    <div className="pl-empty">All clear — nothing open right now.</div>
                  )
                ) : (
                  fGroups.map(([label, hot, items]) =>
                    items.length ? (
                      <div className="td-group" key={label}>
                        <div className="gh">
                          <span className={"lbl" + (hot ? " hot" : "")}>{label}</span>
                          <span className="cnt">{items.length}</span>
                          <span className="rule" />
                        </div>
                        <div className="td-list">{items.map(todoRow)}</div>
                      </div>
                    ) : null
                  )
                )}
              </div>
            </div>
          </section>
        )}

        {showPlan && (
          <section className="pl-sec plan" id="pl2-plan">
            {!planReady ? (
              <div className="pl-empty" style={{ padding: 24 }}>Loading…</div>
            ) : planErr ? (
              <div className="pl-empty" style={{ padding: 24 }}>
                Could not load your study plan.
                <br /><button className="pl-retry" type="button" onClick={load}>Try again</button>
              </div>
            ) : E ? (
              /* ---- edit mode ---- */
              <div className="plan-edit">
                <div className="eh"><EditIcon size={15} /><span>Editing study plan</span></div>
                <input className="pe-in pe-title" maxLength={200} value={E.title || ""} placeholder="Plan title"
                  onChange={(e) => mutE((x) => { x.title = e.target.value; })} />
                <textarea className="pe-in pe-goal" maxLength={1000} value={E.goal || ""} placeholder="Goal (optional)"
                  onChange={(e) => mutE((x) => { x.goal = e.target.value; })} />
                <div className="pe-days">
                  {(E.days || []).map((d, di) => (
                    <div className="pe-day" key={di}>
                      <div className="dh">
                        <div className="lft">
                          <span className="lbl">{d.label || "Day " + String(di + 1).padStart(2, "0")}</span>
                          {d.date ? <span className="dt">{dateShort(d.date)}</span> : null}
                        </div>
                        {(E.days || []).length > 1 && (
                          <button className="rm" type="button" title="Remove day"
                            onClick={() => mutE((x) => {
                              if (x.days.length <= 1) { alert("A plan needs at least one day."); return; }
                              x.days.splice(di, 1);
                            })}>Remove day ✕</button>
                        )}
                      </div>
                      <div className="pe-items">
                        {(d.items || []).map((it, ii) => (
                          <div className="pe-it" key={ii}>
                            <input className="pe-in time" maxLength={30} value={it.time || ""} placeholder="19:00"
                              onChange={(e) => mutE((x) => { const item = x.days[di]?.items?.[ii]; if (item) item.time = e.target.value; })} />
                            <input className="pe-in act" maxLength={200} value={it.activity || ""} placeholder="Activity"
                              onChange={(e) => mutE((x) => { const item = x.days[di]?.items?.[ii]; if (item) item.activity = e.target.value; })} />
                            <button className="x" type="button" title="Remove"
                              onClick={() => mutE((x) => { x.days[di]?.items?.splice(ii, 1); })}>✕</button>
                          </div>
                        ))}
                      </div>
                      <button className="pe-add" type="button"
                        onClick={() => mutE((x) => { const day = x.days[di]; if (day) { day.items = day.items || []; day.items.push({ time: "", activity: "" }); } })}>+ activity</button>
                    </div>
                  ))}
                </div>
                <button className="pe-add pe-addday" type="button"
                  onClick={() => mutE((x) => { x.days.push({ label: "Day " + (x.days.length + 1), date: "", items: [{ time: "", activity: "" }] }); })}>+ day</button>
                <div className="pe-foot">
                  <button className="save" type="button" disabled={peSaving} onClick={savePlanEdit}>{peSaving ? "Saving…" : "Save changes"}</button>
                  <button className="cancel" type="button" onClick={() => setE(null)}>Cancel</button>
                </div>
              </div>
            ) : !plan ? (
              <div className="pl-empty" style={{ padding: 24 }}>
                No active study plan.<br />
                Press <b><Link href="/chat?q=plan">Ask Flamona AI</Link></b> and say: <em>“Build me a 7-day study plan”</em> — Flamona drafts one from your level, streak and words, and you confirm before it is saved.
              </div>
            ) : (
              /* ---- display mode ---- */
              <div className="plan-disp">
                <div className="top">
                  <div className="r">
                    <span className="cap">Active plan · started {plan.start_date || "—"}{plan.source === "ai" ? " · drafted by AI" : ""}</span>
                    <button className="editbtn" type="button" onClick={startPlanEdit}>Edit</button>
                  </div>
                  <h2>{plan.title}</h2>
                  {plan.goal ? <p className="goal">{plan.goal}</p> : null}
                  <div className="prog">
                    <div className="row">
                      <span className="a">{pDone} of {pTotal} sessions done</span>
                      <span className="b">{pPct}%</span>
                    </div>
                    <div className="barline"><i style={{ width: pPct + "%" }} /></div>
                  </div>
                </div>
                <div className="plan-tl">
                  {planDays.map((d, di) => {
                    const items = d.items || [];
                    const dDone = items.filter((it) => !!it.done).length;
                    const allDone = items.length > 0 && dDone === items.length;
                    const isToday = d.date === tk;
                    const lbl = d.label || "Day " + String(di + 1).padStart(2, "0");
                    return (
                      <div className="tl-day" key={di}>
                        <div className="tl-rail">
                          <div className={"dot" + (allDone ? " done" : "") + (isToday ? " today" : "")} />
                          <div className="line" />
                        </div>
                        <div className="tl-main">
                          <div className="tl-head">
                            <div className="lft">
                              <span className={"lbl" + (isToday || allDone ? " hot" : "")}>{lbl}</span>
                              {d.date ? <span className="dt">{dateShort(d.date)}</span> : null}
                            </div>
                            {isToday ? <span className="tdy">Today</span>
                              : items.length ? <span className="cnt">{dDone}/{items.length}</span> : null}
                          </div>
                          <div className="tl-items">
                            {items.map((it, ii) => (
                              <div className={"tl-it" + (it.done ? " done" : "")} key={ii} role="button" tabIndex={0} aria-pressed={!!it.done}
                                onClick={() => toggleSession(di, ii)}
                                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleSession(di, ii); } }}>
                                <button className="chk" type="button" tabIndex={-1} aria-hidden title="Mark done">{it.done ? "✓" : ""}</button>
                                {it.time ? <span className="tm">{it.time}</span> : <span className="tm" />}
                                <span className="act">{it.activity || ""}{it.detail ? " — " + it.detail : ""}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="plan-foot">
                  <button type="button" onClick={startPlanEdit}>Edit plan</button>
                  <button type="button" onClick={archivePlan}>Archive</button>
                  <button className="danger" type="button" onClick={deletePlan}>Delete</button>
                  <span className="meta">{pTotal} sessions · {planDays.length} days</span>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default function Planning() { return <Inner />; }
