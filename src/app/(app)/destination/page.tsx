"use client";
/* Destination B1 — ported 1:1 from the legacy destination.html + destination.js.
   Two-panel study for the STAGED book: left = units + practice, right = the
   sections panel. Destination's vocabulary is structured differently from the
   Essential books — five stages per unit (topic vocabulary, phrasal verbs,
   prepositional phrases, word formation, word patterns adj/verb/noun), each
   with its own card layout.
   - The chosen MODE (Sections / Flashcards / Test) persists; a section tab only
     changes WHICH section you study.
   - Flashcards + Test are section-aware. English meaning first.
   - Test has 3 modules (Multiple choice / Typing / Listening) and runs
     fullscreen; leaving the page during a test = −5 points + restart.
   - Words become "learned" ONLY by getting them right in the test
     (localStorage vw_destlearned_<unit>_<stage>, same as legacy). */
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useVocab } from "@/lib/store";
import { say as pronounce } from "@/lib/tts";
import ModuleShell, { type ModuleSideSection } from "@/components/ModuleSide";
import { SpeakBtn, SpeakerSvg, shuffle, lsSet, recordAnswer, recordTestPass } from "@/components/study/helpers";
import {
  type DestBook, type DestUnit, type StageKey, type StageItem, type DestTestMode,
  DEST_STAGES, stageLabel, sectionItems, stageCount,
  isLearnedTerm, markLearned, learnedCount, isStageDone, unitDonePct,
  isDestModeDone, markDestModeDone, destModesDoneCount,
  cachedDestination, loadDestination,
} from "@/lib/destination";

/* ---------------- bespoke legacy CSS (vars translated to SIYOH) ---------------- */
const CSS = `
  /* grid (katakcha) background — destination page only */
  .dest-main { min-height: 100vh; background-color: var(--paper); background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px); background-size: 30px 30px; }

  /* ---------- unit progress card (module sidebar foot) ---------- */
  .sb-unit { padding: 14px 14px 16px; border: 1px solid var(--line); border-radius: 14px; margin-bottom: 6px; }
  .sb-unit-n { font-family: var(--font-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); }
  .sb-unit-name { font-family: var(--font-display); font-size: 20px; font-weight: 700; line-height: 1.15; margin-top: 4px; }
  .sb-prog { display: flex; align-items: center; gap: 9px; margin-top: 12px; }
  .sb-bar { flex: 1; height: 6px; border-radius: 999px; background: var(--paper-3); overflow: hidden; }
  .sb-bar i { display: block; height: 100%; background: var(--ink); border-radius: 999px; transition: width .4s; }
  .sb-prog span { font-family: var(--font-mono); font-size: 12px; font-weight: 600; color: var(--ink); }

  /* ---------- content ---------- */
  .content-inner { max-width: 860px; width: 100%; margin: 0 auto; padding: 26px 24px 80px; }
  .view { animation: fadeView .35s ease; }
  @keyframes fadeView { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  .hide { display: none !important; }

  /* ---------- section tabs ---------- */
  .dstabs { display: flex; gap: 6px; flex-wrap: wrap; background: var(--surface); border: 1px solid var(--line); border-radius: 13px; padding: 2px 8px 0; box-shadow: var(--shadow); margin-bottom: 18px; }
  .dstab { position: relative; border: none; background: none; cursor: pointer; padding: 11px 13px 15px; color: var(--ink-4);
    font-size: 13px; font-weight: 500; display: inline-flex; align-items: center; gap: 7px; transition: color .16s; white-space: nowrap; }
  .dstab:hover { color: var(--ink-2); }
  .dstab.active { color: var(--ink); font-weight: 700; }
  .dstab.active::after { content: ''; position: absolute; left: 9px; right: 9px; bottom: 0; height: 2px; background: var(--ink); border-radius: 2px; }
  .dstab .si { font-family: var(--font-mono); font-size: 11px; color: var(--ink-4); }
  .dstab.active .si { color: var(--ink); }
  .dstab .tk { display: none; width: 14px; height: 14px; border-radius: 50%; background: var(--ink); color: var(--inv); font-size: 8px; place-items: center; }
  .dstab.done .tk { display: grid; }

  .stage-bar { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; background: var(--surface); border: 1px solid var(--line); border-radius: 13px; padding: 14px 18px; margin: 4px 0 10px; box-shadow: var(--shadow); }
  .stage-bar h2 { font-family: var(--font-display); font-size: 24px; font-weight: 700; letter-spacing: -.02em; }
  .stage-bar .count { font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); }
  .learn-stat { font-family: var(--font-mono); font-size: 11px; letter-spacing: .04em; color: var(--ink-3); border: 1px solid var(--line-strong); border-radius: 100px; padding: 7px 13px; white-space: nowrap; }
  .learn-stat.full { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .learn-hint { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .02em; color: var(--ink-3); background: var(--paper-2); border: 1px solid var(--line); border-radius: 10px; padding: 10px 14px; margin: 2px 0 18px; line-height: 1.5; }
  .learn-tick { display: inline-grid; place-items: center; width: 17px; height: 17px; border-radius: 50%; background: var(--ink); color: var(--inv); font-size: 9px; flex: none; }
  .vcard.learned, .row2.learned, .fcard.learned, .pcard.learned { border-color: color-mix(in srgb, var(--ink) 34%, var(--line)); }

  /* vocab grid */
  .vgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 12px; }
  .vcard { border: 1px solid var(--line); border-radius: 16px; padding: 17px 18px 15px; background: var(--surface); transition: border-color .18s, transform .18s; }
  .vcard:hover { border-color: var(--line-strong); transform: translateY(-2px); }
  .vc-top { display: flex; align-items: center; gap: 10px; }
  .vc-word { font-family: var(--font-display); font-size: 19px; font-weight: 700; letter-spacing: -.01em; line-height: 1.1; }
  .vc-pos { font-family: var(--font-mono); font-style: italic; font-size: 11px; color: var(--ink-4); }
  .say { margin-left: auto; width: 32px; height: 32px; border-radius: 9px; border: 1px solid var(--line); background: var(--paper); color: var(--ink-2); cursor: pointer; display: grid; place-items: center; flex: none; transition: all .16s; }
  .say:hover { border-color: var(--ink); color: var(--ink); }
  .say.speaking { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .vc-en { font-size: 13.5px; font-weight: 600; color: var(--ink); margin-top: 10px; line-height: 1.45; }
  .vc-uz { font-size: 13px; font-weight: 400; color: var(--ink-2); margin-top: 4px; line-height: 1.45; }
  .vc-ex { font-size: 12.5px; color: var(--ink-4); font-style: italic; margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--line); line-height: 1.5; }
  .vc-ex b { color: var(--ink-2); font-style: normal; }
  .vc-ex .uz { display: block; font-style: normal; color: var(--ink-3); margin-top: 3px; }

  /* simple rows */
  .rows { display: grid; gap: 10px; }
  .row2 { border: 1px solid var(--line); border-radius: 14px; padding: 15px 18px; background: var(--surface); display: grid; grid-template-columns: 200px 1fr; gap: 8px 20px; align-items: start; }
  .row2 .lhs { display: flex; align-items: center; gap: 9px; }
  .row2 .term { font-family: var(--font-display); font-size: 17px; font-weight: 700; }
  .row2 .rhs .en { font-size: 14px; color: var(--ink); }
  .row2 .rhs .uz { font-size: 14px; color: var(--ink-2); font-weight: 600; margin-top: 2px; }
  .row2 .rhs .ex { font-size: 12.5px; color: var(--ink-4); font-style: italic; margin-top: 7px; line-height: 1.5; }
  .row2 .rhs .ex .uz { display: block; font-style: normal; font-weight: 400; color: var(--ink-3); margin-top: 2px; }
  .row2 .rhs .ex b { color: var(--ink-2); font-style: normal; }

  /* word formation */
  .fgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 12px; }
  .fcard { border: 1px solid var(--line); border-radius: 16px; padding: 17px 18px 16px; background: var(--surface); transition: border-color .18s, transform .18s; display: flex; flex-direction: column; }
  .fcard:hover { border-color: var(--line-strong); transform: translateY(-2px); }
  .fc-top2 { display: flex; align-items: center; gap: 9px; }
  .fc-root { font-family: var(--font-display); font-size: 19px; font-weight: 700; }
  .fc-uz2 { font-size: 13.5px; color: var(--ink-2); margin-top: 9px; line-height: 1.4; }
  .chips { display: flex; flex-wrap: wrap; gap: 7px; margin-top: auto; padding-top: 14px; }
  .fchip { font-family: var(--font-mono); font-size: 12px; padding: 6px 11px; border-radius: 8px; background: var(--paper-3); color: var(--ink); border: 1px solid var(--line); }

  /* word patterns */
  .pcat { margin-bottom: 22px; }
  .pcat h3 { font-family: var(--font-mono); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 10px; }
  .pgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(270px, 1fr)); gap: 10px; }
  .pcard { border: 1px solid var(--line); border-radius: 13px; padding: 14px 16px; background: var(--surface); }
  .pc-term { font-family: var(--font-display); font-size: 16px; font-weight: 700; }
  .pc-uz { font-size: 13px; color: var(--ink-2); margin-top: 3px; }
  .pc-ex { font-size: 12px; color: var(--ink-4); font-style: italic; margin-top: 8px; line-height: 1.5; }
  .pc-ex .uz { display: block; font-style: normal; color: var(--ink-3); margin-top: 2px; }
  .pc-ex b { color: var(--ink-2); font-style: normal; }

  /* ---------- flashcards ---------- */
  #viewFlash { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 220px); }
  .flash-stage { display: flex; flex-direction: column; align-items: center; gap: 20px; width: 100%; }
  .flash { width: 100%; max-width: 540px; height: 330px; perspective: 1400px; cursor: pointer; }
  .flash-inner { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform .55s cubic-bezier(.4,0,.2,1); }
  .flash-inner.flipped { transform: rotateY(180deg); }
  .flash-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; border: 1px solid var(--line); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow-md); display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 30px; }
  .flash-back { transform: rotateY(180deg); }
  .fc-word { font-family: var(--font-display); font-size: 42px; font-weight: 700; letter-spacing: -.02em; line-height: 1.05; overflow-wrap: anywhere; }
  .fc-pos2 { font-family: var(--font-mono); font-style: italic; font-size: 12px; color: var(--ink-4); margin-top: 8px; }
  .fc-hint { position: absolute; bottom: 16px; left: 0; right: 0; font-family: var(--font-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); }
  .fc-en2 { font-size: 21px; font-weight: 600; line-height: 1.4; color: var(--ink); }
  .fc-uz3 { font-size: 15px; font-weight: 400; line-height: 1.5; color: var(--ink-2); margin-top: 10px; }
  .fc-ex { font-style: italic; font-size: 13px; color: var(--ink-4); margin-top: 14px; line-height: 1.5; }
  .fc-speak { display: inline-flex; align-items: center; gap: 7px; margin-top: 16px; font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; background: none; border: 1px solid var(--line-strong); border-radius: 100px; padding: 8px 15px; color: var(--ink-2); cursor: pointer; }
  .fc-speak.speaking { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .flash-nav { display: flex; align-items: center; gap: 14px; }
  .flash-nav button { height: 46px; border-radius: 999px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink); font-size: 16px; cursor: pointer; transition: all .16s; padding: 0 16px; min-width: 46px; }
  .flash-nav button:hover { border-color: var(--ink); }
  .flash-nav button:active { transform: scale(.94); }
  .flash-nav .fc-flip { font-family: var(--font-sans); font-size: 14px; font-weight: 600; }
  .flash-nav .fc-counter { font-family: var(--font-mono); font-size: 13px; color: var(--ink-3); min-width: 64px; text-align: center; }
  .fc-keys { font-family: var(--font-mono); font-size: 10px; letter-spacing: .05em; color: var(--ink-4); text-align: center; }
  .fc-keys b { color: var(--ink-3); background: var(--paper-2); border: 1px solid var(--line); border-radius: 5px; padding: 1px 6px; }

  /* ---------- test ---------- */
  .test-card { border: 1px solid var(--line); border-radius: 20px; background: var(--surface); padding: 30px 28px; }
  .test-eyebrow { font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
  .test-card h2 { font-family: var(--font-display); font-size: 28px; font-weight: 700; letter-spacing: -.02em; margin: 8px 0 10px; }
  .test-card p { font-size: 14.5px; color: var(--ink-2); line-height: 1.6; max-width: 56ch; }
  .q-stage { font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); }
  .q-bar { height: 6px; border-radius: 999px; background: var(--paper-3); overflow: hidden; margin: 12px 0 26px; }
  .q-bar i { display: block; height: 100%; background: var(--ink); border-radius: 999px; transition: width .3s; }
  .q-prompt { font-family: var(--font-display); font-size: 28px; font-weight: 700; line-height: 1.2; margin-bottom: 4px; display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
  .q-prompt .vc-pos { font-family: var(--font-mono); font-size: 12px; }
  .q-sub { font-family: var(--font-mono); font-size: 11px; color: var(--ink-4); margin-bottom: 22px; }
  .q-opts { display: flex; flex-direction: column; gap: 10px; }
  .q-opt { border: 1px solid var(--line-strong); border-radius: 13px; padding: 15px 17px; background: var(--paper); font-size: 15.5px; cursor: pointer; text-align: left; transition: all .14s; }
  .q-opt:hover { border-color: var(--ink); }
  .q-opt.correct { background: #e8f3ec; border-color: #3c7a4e; color: #2a5c39; }
  .dark .q-opt.correct { background: #1c2a20; border-color: #3c7a4e; color: #8fd6a3; }
  .q-opt.wrong { background: #f6e9ec; border-color: #a84a5e; color: #8a2f4a; }
  .dark .q-opt.wrong { background: #2a1c20; border-color: #a84a5e; color: #e09aab; }
  .q-opt.dim { opacity: .45; }
  .q-foot { margin-top: 22px; display: flex; align-items: center; justify-content: space-between; gap: 14px; }
  .q-feedback { font-family: var(--font-mono); font-size: 12px; }
  .q-feedback.ok { color: #3c7a4e; } .q-feedback.no { color: #a84a5e; }
  .res-grade { font-family: var(--font-display); font-size: 54px; font-weight: 700; }
  .res-sub { font-size: 14px; color: var(--ink-2); margin-top: 6px; }

  /* ---------- test: 3 modules + rules ---------- */
  .test-modes { display: grid; gap: 10px; margin: 18px 0 10px; }
  .test-mode { display: flex; align-items: center; gap: 14px; text-align: left; border: 1px solid var(--line-strong); border-radius: 14px; padding: 14px 16px; background: var(--paper); cursor: pointer; transition: border-color .18s, background .18s, transform .18s; }
  .test-mode:hover { border-color: var(--ink); transform: translateY(-1px); }
  .test-mode.on { border-color: var(--ink); background: var(--paper-2); box-shadow: inset 0 0 0 1px var(--ink); }
  .test-mode .tm-ic { width: 40px; height: 40px; border-radius: 11px; background: var(--paper-2); display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; font-size: 16px; flex: none; transition: all .18s; }
  .test-mode.on .tm-ic, .test-mode.done .tm-ic { background: var(--ink); color: var(--inv); }
  .test-mode .tm-txt { display: flex; flex-direction: column; }
  .test-mode .tm-t { font-family: var(--font-display); font-size: 17px; font-weight: 700; }
  .test-mode .tm-s { font-family: var(--font-mono); font-size: 10px; color: var(--ink-3); margin-top: 2px; }
  .test-mode.done { border-color: color-mix(in srgb, var(--ink) 32%, var(--line-strong)); }
  .tm-check { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 50%; background: var(--ink); color: var(--inv); font-size: 10px; margin-left: 7px; vertical-align: middle; }
  .test-modes-done { font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); margin: 0 0 14px; }
  .test-warn { font-family: var(--font-mono); font-size: 11px; color: var(--bad); margin-top: 14px; line-height: 1.5; }
  .q-audio { display: inline-flex; align-items: center; gap: 9px; font-family: var(--font-sans); font-size: 16px; font-weight: 600; border: 1px solid var(--line-strong); border-radius: 100px; padding: 14px 26px; background: var(--paper); color: var(--ink); cursor: pointer; transition: all .15s; }
  .q-audio:hover { border-color: var(--ink); }
  .q-audio.speaking { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .q-prompt.audio { margin-bottom: 8px; }
  .q-prompt.def { font-family: var(--font-sans); font-size: 19px; font-weight: 400; color: var(--ink); line-height: 1.5; }
  .q-type { width: 100%; border: 1px solid var(--line-strong); border-radius: 13px; padding: 16px 18px; font-family: var(--font-display); font-size: 22px; background: var(--paper); color: var(--ink); outline: none; transition: border-color .15s; margin-bottom: 6px; }
  .q-type:focus { border-color: var(--ink); }
  .q-type.ok { border-color: #3c7a4e; }
  .q-type.no { border-color: #a84a5e; }
  .q-opt.def-opt { font-size: 14.5px; line-height: 1.5; }
  #viewTest.fs { position: fixed; inset: 0; z-index: 200; background: var(--paper); overflow-y: auto; padding: 40px 22px; }
  #viewTest.fs .test-card { max-width: 720px; margin: 0 auto; }
  .cheat { position: fixed; inset: 0; z-index: 300; background: color-mix(in srgb, var(--paper) 94%, transparent); backdrop-filter: blur(6px); display: none; place-items: center; text-align: center; padding: 24px; }
  .cheat.show { display: grid; animation: fadeView .25s ease; }
  .cheat .box { max-width: 380px; }
  .cheat h3 { font-family: var(--font-display); font-size: 26px; font-weight: 700; margin: 0 0 8px; color: var(--bad); }
  .cheat p { font-size: 14px; color: var(--ink-2); line-height: 1.6; }

  /* ---------- smooth entrance animations ---------- */
  @keyframes dzCardIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
  .vgrid > *, .rows > *, .fgrid > *, .pgrid > * { animation: dzCardIn .42s cubic-bezier(.2,.7,.2,1) both; }
  .vgrid > *:nth-child(2), .rows > *:nth-child(2), .fgrid > *:nth-child(2), .pgrid > *:nth-child(2) { animation-delay: .03s; }
  .vgrid > *:nth-child(3), .rows > *:nth-child(3), .fgrid > *:nth-child(3), .pgrid > *:nth-child(3) { animation-delay: .06s; }
  .vgrid > *:nth-child(4), .rows > *:nth-child(4), .fgrid > *:nth-child(4), .pgrid > *:nth-child(4) { animation-delay: .09s; }
  .vgrid > *:nth-child(5), .rows > *:nth-child(5), .fgrid > *:nth-child(5), .pgrid > *:nth-child(5) { animation-delay: .12s; }
  .vgrid > *:nth-child(6), .rows > *:nth-child(6), .fgrid > *:nth-child(6), .pgrid > *:nth-child(6) { animation-delay: .15s; }
  .stage-bar { animation: fadeView .35s ease; }
  .pcat { animation: dzCardIn .42s cubic-bezier(.2,.7,.2,1) both; }
  @media (prefers-reduced-motion: reduce) { .vgrid > *, .rows > *, .fgrid > *, .pgrid > *, .view, .stage-bar, .pcat { animation: none !important; } }

  @media (max-width: 860px) {
    .row2 { grid-template-columns: 1fr; }
    .dstabs { flex-wrap: nowrap; overflow-x: auto; -webkit-overflow-scrolling: touch; }
    .dstab .lbl { display: none; }
  }
`;

type Mode = "section" | "flash" | "test";

/* ---------------- helpers (legacy boldTerm / exBlock) ---------------- */

/** Bold every occurrence of the term inside its example — legacy boldTerm(). */
function BoldTerm({ text, term }: { text: string; term?: string }) {
  if (!term) return <>{text}</>;
  const safe = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const parts = text.split(new RegExp(`(${safe})`, "gi"));
  /* split with a capture group: odd indices are the matches */
  return (
    <>
      {parts.map((p, i) => (i % 2 === 1 ? <b key={i}>{p}</b> : <React.Fragment key={i}>{p}</React.Fragment>))}
    </>
  );
}

/** “example” + optional Uzbek line — legacy exBlock(). */
function Ex({ ex, exUz, term, cls = "ex" }: { ex?: string; exUz?: string; term?: string; cls?: string }) {
  if (!ex) return null;
  return (
    <div className={cls}>
      “<BoldTerm text={ex} term={term} />”
      {exUz ? <span className="uz">{exUz}</span> : null}
    </div>
  );
}

/** ✓ tick on a learned entry — legacy lmark(). */
function Tick({ on }: { on: boolean }) {
  if (!on) return null;
  return <span className="learn-tick" title="Learned in the test">✓</span>;
}

const norm = (s: string) => (s || "").trim().toLowerCase().replace(/[.,!?;:'"’()]/g, "");

/* =============================== sections =============================== */
function SectionView({ u, stage }: { u: DestUnit; stage: StageKey }) {
  const lc = learnedCount(u, stage);
  const tot = stageCount(u, stage);
  const full = lc === tot && tot > 0;
  const learned = (term: string) => isLearnedTerm(u.id, stage, term);

  let body: React.ReactNode = null;
  if (stage === "vocab") {
    body = (
      <div className="vgrid">
        {u.vocab.map((w) => (
          <div key={w.word} className={`vcard${learned(w.word) ? " learned" : ""}`}>
            <div className="vc-top">
              <span className="vc-word">{w.word}</span>
              <span className="vc-pos">{w.pos}</span>
              <Tick on={learned(w.word)} />
              <SpeakBtn word={w.word} className="say" size={13} title="Pronounce" />
            </div>
            {w.en ? <div className="vc-en">{w.en}</div> : null}
            <div className="vc-uz">{w.uz}</div>
            <Ex ex={w.ex} exUz={w.exUz} term={w.word} cls="vc-ex" />
          </div>
        ))}
      </div>
    );
  } else if (stage === "phrasal") {
    body = (
      <div className="rows">
        {u.phrasal.map((p) => (
          <div key={p.v} className={`row2${learned(p.v) ? " learned" : ""}`}>
            <div className="lhs">
              <span className="term">{p.v}</span>
              <Tick on={learned(p.v)} />
              <SpeakBtn word={p.v} className="say" size={13} title="Pronounce" />
            </div>
            <div className="rhs">
              <div className="en">{p.en}</div>
              <div className="uz">{p.uz}</div>
              <Ex ex={p.ex} exUz={p.exUz} term={p.v} />
            </div>
          </div>
        ))}
      </div>
    );
  } else if (stage === "prepositional") {
    body = (
      <div className="rows">
        {u.prepositional.map((p) => (
          <div key={p.p} className={`row2${learned(p.p) ? " learned" : ""}`}>
            <div className="lhs">
              <span className="term">{p.p}</span>
              <Tick on={learned(p.p)} />
            </div>
            <div className="rhs">
              <div className="uz">{p.uz}</div>
              <Ex ex={p.ex} exUz={p.exUz} term={p.p} />
            </div>
          </div>
        ))}
      </div>
    );
  } else if (stage === "formation") {
    body = (
      <div className="fgrid">
        {u.formation.map((f) => (
          <div key={f.root} className={`fcard${learned(f.root) ? " learned" : ""}`}>
            <div className="fc-top2">
              <span className="fc-root">{f.root}</span>
              <Tick on={learned(f.root)} />
              <SpeakBtn word={f.root} className="say" size={13} title="Pronounce" />
            </div>
            <div className="fc-uz2">{f.uz}</div>
            <div className="chips">
              {f.forms.map((x) => <span key={x} className="fchip">{x}</span>)}
            </div>
          </div>
        ))}
      </div>
    );
  } else {
    /* word patterns: adjectives / verbs / nouns, each its own category */
    const cat = (title: string, arr: DestUnit["patterns"]["adjectives"]) =>
      !arr.length ? null : (
        <div className="pcat" key={title}>
          <h3>{title}</h3>
          <div className="pgrid">
            {arr.map((p) => (
              <div key={p.p} className={`pcard${learned(p.p) ? " learned" : ""}`}>
                <div className="pc-term">{p.p}<Tick on={learned(p.p)} /></div>
                <div className="pc-uz">{p.uz}</div>
                {p.ex ? (
                  <div className="pc-ex">
                    “{p.ex}”
                    {p.exUz ? <span className="uz">{p.exUz}</span> : null}
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      );
    body = (
      <>
        {cat("Adjectives", u.patterns.adjectives)}
        {cat("Verbs", u.patterns.verbs)}
        {cat("Nouns", u.patterns.nouns)}
      </>
    );
  }

  return (
    <>
      <div className="stage-bar">
        <h2>{stageLabel(stage)}</h2>
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <span className="count">{tot} items</span>
          <span className={`learn-stat${full ? " full" : ""}`}>{lc} / {tot} learned</span>
        </div>
      </div>
      <div className="learn-hint">
        Words turn complete automatically when you get them right in the test — there is no manual marking.
      </div>
      {body}
    </>
  );
}

/* =============================== flashcards =============================== */
function FlashView({ items, stage, active }: { items: StageItem[]; stage: StageKey; active: boolean }) {
  const [deck, setDeck] = useState<StageItem[]>(() => shuffle(items));
  const [fi, setFi] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const flip = useCallback(() => setFlipped((f) => !f), []);
  const go = useCallback((d: number) => {
    setFi((i) => (i + d + deck.length) % deck.length);
    setFlipped(false);
  }, [deck.length]);
  const reshuffle = useCallback(() => { setDeck(shuffle(items)); setFi(0); setFlipped(false); }, [items]);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") { e.preventDefault(); flip(); }
      else if (e.code === "ArrowLeft") go(-1);
      else if (e.code === "ArrowRight") go(1);
      else if (e.key === "r" || e.key === "R") reshuffle();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, flip, go, reshuffle]);

  const c = deck[fi];
  if (!c) return null;
  return (
    <div className="flash-stage">
      <div className="flash" onClick={(e) => { if ((e.target as HTMLElement).closest(".fc-speak")) return; flip(); }}>
        <div className={`flash-inner${flipped ? " flipped" : ""}`}>
          <div className="flash-face">
            <div className="fc-word">{c.term}</div>
            <div className="fc-pos2">{c.pos}</div>
            <SpeakBtn word={c.term} className="fc-speak" size={12}> Pronounce</SpeakBtn>
            <div className="fc-hint">Tap or press Space to flip</div>
          </div>
          <div className="flash-face flash-back">
            {c.en ? <div className="fc-en2">{c.en}</div> : null}
            <div className="fc-uz3">{c.uz}</div>
            {c.ex ? (
              <div className="fc-ex">
                “{c.ex}”{c.exUz ? <><br />{c.exUz}</> : null}
              </div>
            ) : null}
            <div className="fc-hint">Tap to flip back</div>
          </div>
        </div>
      </div>
      <div className="flash-nav">
        <button onClick={() => go(-1)}>←</button>
        <button className="fc-flip" onClick={flip}>Flip</button>
        <span className="fc-counter">{fi + 1} / {deck.length}</span>
        <button onClick={() => go(1)}>→</button>
      </div>
      <div className="fc-keys">
        <b>Space</b> flip · <b>←</b> <b>→</b> move · <b>R</b> shuffle · {stageLabel(stage)}
      </div>
    </div>
  );
}

/* =============================== test =============================== */
interface TQ { w: StageItem; opts: string[] }

/** legacy buildStage(): the WHOLE section, 3 wrong meanings from the same pool */
function buildStage(pool: StageItem[]): TQ[] {
  return shuffle(pool).map((w) => {
    const wrong = shuffle(pool.filter((x) => x.uz !== w.uz)).slice(0, 3).map((x) => x.uz);
    return { w, opts: shuffle([w.uz, ...wrong]) };
  });
}

function TestView({ unit, stage, items, active, onLearned, onBackToSections, onFsChange }: {
  unit: DestUnit;
  stage: StageKey;
  items: StageItem[];
  active: boolean;
  onLearned: () => void;
  onBackToSections: () => void;
  onFsChange: (fs: boolean) => void;
}) {
  const { addXp, state } = useVocab();
  const xpRef = useRef(state.xp);
  xpRef.current = state.xp;

  const [phase, setPhase] = useState<"intro" | "q" | "results">("intro");
  useEffect(() => { onFsChange(phase === "q"); }, [phase, onFsChange]);
  const [testMode, setTestMode] = useState<DestTestMode>("choose");
  const [qs, setQs] = useState<TQ[]>([]);
  const [qi, setQi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [cheat, setCheat] = useState(false);
  const firstTimeRef = useRef(false);
  const activeRef = useRef(false);        /* testActive */
  const pendingRef = useRef(false);       /* pendingRestart */

  const enterFs = useCallback(() => {
    const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
    const r = el.requestFullscreen || el.webkitRequestFullscreen;
    if (r) { try { const p = r.call(el); if (p && typeof p.catch === "function") p.catch(() => {}); } catch {} }
  }, []);
  const exitFs = useCallback(() => {
    const d = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
    try { if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen || (() => {})).call(d); } catch {}
  }, []);

  /* legacy penalize(): xp = max(0, xp − 5) */
  const penalize = useCallback(() => {
    addXp(-Math.min(5, Math.max(0, xpRef.current)));
  }, [addXp]);

  const startTest = useCallback(() => {
    setQs(buildStage(items));
    setQi(0); setCorrect(0);
    activeRef.current = true; pendingRef.current = false;
    enterFs();
    setPhase("q");
  }, [items, enterFs]);

  /* leaving the page during the test = −5 and a restart */
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        if (activeRef.current) { activeRef.current = false; pendingRef.current = true; penalize(); }
      } else if (pendingRef.current) {
        pendingRef.current = false;
        setCheat(true);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [penalize]);

  /* switching sidebar mode away ends the test (legacy setMode) */
  useEffect(() => {
    if (!active && phase === "q") { activeRef.current = false; exitFs(); setPhase("intro"); }
  }, [active, phase, exitFs]);

  /* unit/stage change unmounts this view mid-test — leave fullscreen cleanly */
  useEffect(() => () => { if (activeRef.current) exitFs(); }, [exitFs]);

  function onAnswer(ok: boolean, w: StageItem) {
    if (ok) {
      setCorrect((c) => c + 1);
      markLearned(unit.id, stage, w.term);   /* learned only through the test */
      onLearned();
      recordAnswer(true);
    } else {
      recordAnswer(false);
    }
  }

  function nextQ() {
    if (qi + 1 >= qs.length) { results(); return; }
    setQi((i) => i + 1);
  }

  function results() {
    activeRef.current = false;
    exitFs();
    firstTimeRef.current = !isDestModeDone(unit.id, stage, testMode);
    markDestModeDone(unit.id, stage, testMode);
    recordTestPass();
    setPhase("results");
  }

  /* the first completion of each module pays out — legacy: xp += max(2, correct) */
  useEffect(() => {
    if (phase === "results" && firstTimeRef.current) {
      firstTimeRef.current = false;
      addXp(Math.max(2, correct));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  /* ---------- intro ---------- */
  if (phase === "intro") {
    const modeBtn = (v: DestTestMode, ic: React.ReactNode, t: string, s: string) => {
      const done = isDestModeDone(unit.id, stage, v);
      return (
        <button
          key={v}
          className={`test-mode${done ? " done" : ""}${testMode === v ? " on" : ""}`}
          onClick={() => setTestMode(v)}
        >
          <span className="tm-ic">{ic}</span>
          <span className="tm-txt">
            <span className="tm-t">{t}{done && <span className="tm-check">✓</span>}</span>
            <span className="tm-s">{s}</span>
          </span>
        </button>
      );
    };
    const n = items.length;
    return (
      <div className="test-card">
        <div className="test-eyebrow">Unit {unit.n} · {stageLabel(stage)}</div>
        <h2>Prove you know them</h2>
        <p>Pick a module and test this section — all {n} words.</p>
        <div className="test-modes">
          {modeBtn("choose", "A", "Multiple choice", "Read the word, pick the meaning")}
          {modeBtn("type", "T", "Typing", "See the meaning, spell the word")}
          {modeBtn("listen", <SpeakerSvg size={16} />, "Listening", "Hear it, then pick the meaning")}
        </div>
        <div className="test-modes-done">
          {destModesDoneCount(unit.id, stage)} / 3 modules complete · {stageLabel(stage)}
        </div>
        <div className="test-warn">
          Note: opens in full screen. Leaving the page during the test = −5 points and a restart.
        </div>
        <button className="btn btn-primary" style={{ marginTop: 22 }} onClick={startTest}>
          Start the test →
        </button>
      </div>
    );
  }

  /* ---------- results ---------- */
  if (phase === "results") {
    const total = qs.length;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    const pass = pct >= 60;
    return (
      <div className="test-card" style={{ textAlign: "center" }}>
        <div className="test-eyebrow">{pass ? "Well done" : "Keep practising"}</div>
        <div className="res-grade">
          {correct}<span style={{ fontSize: 24, color: "var(--ink-3)" }}>/{total}</span>
        </div>
        <div className="res-sub">{pct}% · {stageLabel(stage)}</div>
        <div className="res-sub" style={{ marginTop: 10 }}>
          {destModesDoneCount(unit.id, stage)} / 3 modules complete
        </div>
        <div style={{ marginTop: 24, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={() => setPhase("intro")}>Try another module</button>
          <button className="btn btn-ghost" onClick={onBackToSections}>Back to sections</button>
        </div>
      </div>
    );
  }

  /* ---------- question (fullscreen) ---------- */
  const q = qs[qi];
  if (!q) return null;
  return (
    <>
      {testMode === "type" ? (
        <TypeQ key={qi} q={q} qi={qi} total={qs.length} stage={stage} isLast={qi + 1 >= qs.length} onAnswer={onAnswer} onNext={nextQ} />
      ) : (
        <ChoiceQ key={qi} q={q} qi={qi} total={qs.length} stage={stage} listen={testMode === "listen"} isLast={qi + 1 >= qs.length} onAnswer={onAnswer} onNext={nextQ} />
      )}
      <div className={`cheat${cheat ? " show" : ""}`}>
        <div className="box">
          <h3>Don&apos;t leave the test</h3>
          <p>Leaving the page during a test isn&apos;t allowed. <b>−5 points</b> and the test restarts.</p>
          <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => { setCheat(false); startTest(); }}>
            Restart test
          </button>
        </div>
      </div>
    </>
  );
}

function ChoiceQ({ q, qi, total, stage, listen, isLast, onAnswer, onNext }: {
  q: TQ; qi: number; total: number; stage: StageKey; listen: boolean; isLast: boolean;
  onAnswer: (ok: boolean, w: StageItem) => void; onNext: () => void;
}) {
  const [chosen, setChosen] = useState<string | null>(null);
  const [speaking, setSpeaking] = useState(false);
  const ok = chosen === q.w.uz;

  const play = useCallback(() => {
    setSpeaking(true);
    pronounce(q.w.term, () => setSpeaking(false));
  }, [q.w.term]);

  /* the listening module plays the word by itself shortly after the question shows */
  useEffect(() => {
    if (!listen) return;
    const t = setTimeout(play, 320);
    return () => clearTimeout(t);
  }, [listen, play]);

  function pick(o: string) {
    if (chosen) return;
    setChosen(o);
    onAnswer(o === q.w.uz, q.w);
  }

  return (
    <div className="test-card">
      <div className="q-stage">Question {qi + 1} / {total} · {stageLabel(stage)}</div>
      <div className="q-bar"><i style={{ width: `${Math.round((qi / total) * 100)}%` }} /></div>
      {listen ? (
        <>
          <div className="q-prompt audio">
            <button className={`q-audio${speaking ? " speaking" : ""}`} type="button" onClick={play}>
              <SpeakerSvg size={20} /> Play word
            </button>
          </div>
          <div className="q-sub">Listen, then choose the meaning</div>
        </>
      ) : (
        <>
          <div className="q-prompt">{q.w.term} <span className="vc-pos">{q.w.pos}</span></div>
          <div className="q-sub">Choose the correct meaning</div>
        </>
      )}
      <div className="q-opts">
        {q.opts.map((o) => {
          let cls = "q-opt def-opt";
          if (chosen) {
            if (o === q.w.uz) cls += " correct";
            else if (o === chosen) cls += " wrong";
            else cls += " dim";
          }
          return (
            <button key={o} className={cls} onClick={() => pick(o)}>{o}</button>
          );
        })}
      </div>
      <div className="q-foot">
        <span className={`q-feedback${chosen ? (ok ? " ok" : " no") : ""}`}>
          {chosen ? (ok ? "Correct" : `Answer: ${q.w.uz}`) : ""}
        </span>
        {chosen && (
          <button className="btn btn-ghost" onClick={onNext}>
            {isLast ? "See results" : "Next"}
          </button>
        )}
      </div>
    </div>
  );
}

function TypeQ({ q, qi, total, stage, isLast, onAnswer, onNext }: {
  q: TQ; qi: number; total: number; stage: StageKey; isLast: boolean;
  onAnswer: (ok: boolean, w: StageItem) => void; onNext: () => void;
}) {
  const [val, setVal] = useState("");
  const [answered, setAnswered] = useState<null | { ok: boolean }>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { const t = setTimeout(() => inputRef.current?.focus(), 60); return () => clearTimeout(t); }, []);

  function finish(reveal: boolean) {
    if (answered) return;
    const ok = !reveal && norm(val) === norm(q.w.term);
    setAnswered({ ok });
    onAnswer(ok, q.w);
  }

  return (
    <div className="test-card">
      <div className="q-stage">Question {qi + 1} / {total} · {stageLabel(stage)}</div>
      <div className="q-bar"><i style={{ width: `${Math.round((qi / total) * 100)}%` }} /></div>
      <div className="q-prompt def">{q.w.uz}</div>
      <div className="q-sub">Type the word{q.w.pos ? ` · ${q.w.pos}` : ""}</div>
      <input
        ref={inputRef}
        className={`q-type${answered ? (answered.ok ? " ok" : " no") : ""}`}
        autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        placeholder="Type here…"
        value={val}
        disabled={!!answered}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (answered) onNext();
            else if (norm(val)) finish(false);
          }
        }}
      />
      <div className="q-foot">
        <span className={`q-feedback${answered ? (answered.ok ? " ok" : " no") : ""}`}>
          {answered ? (answered.ok ? "Correct" : `Answer: ${q.w.term}`) : ""}
        </span>
        <div style={{ display: "flex", gap: 8 }}>
          {!answered && <button className="btn btn-ghost" onClick={() => finish(true)}>Show</button>}
          <button
            className="btn btn-primary"
            onClick={() => {
              if (answered) { onNext(); return; }
              if (!norm(val)) { inputRef.current?.focus(); return; }
              finish(false);
            }}
          >
            {answered ? (isLast ? "See results" : "Next") : "Check"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* =============================== page shell =============================== */
function DestinationUnit({ book, unit }: { book: DestBook; unit: DestUnit }) {
  const router = useRouter();
  const [stage, setStage] = useState<StageKey>("vocab");
  const [mode, setMode] = useState<Mode>("section");
  const [testFs, setTestFs] = useState(false);
  /* bumped every time the test marks a term learned, so ticks/percentages
     recompute (legacy renderSidebar()/renderTabs() during the test) */
  const [, setTick] = useState(0);
  const bump = useCallback(() => setTick((t) => t + 1), []);

  const items = useMemo(() => sectionItems(unit, stage), [unit, stage]);
  const pct = unitDonePct(unit);

  function goUnit(uid: string) {
    if (uid === unit.id) return;
    router.replace(`/destination?unit=${uid}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* legacy sidebar → ModuleShell sections: Learn / Practice nav, then the
     unit switcher; the unit-progress card rides in the sidebar foot. */
  const ic = (g: React.ReactNode) => (
    <span className="inline-flex w-5 justify-center text-[15px] leading-none">{g}</span>
  );
  const sections: ModuleSideSection[] = [
    {
      label: "Learn",
      items: [{ key: "section", label: "Sections", icon: ic("▤"), active: mode === "section", onClick: () => setMode("section") }],
    },
    {
      label: "Practice",
      items: [
        { key: "flash", label: "Flashcards", icon: ic("❐"), active: mode === "flash", onClick: () => setMode("flash") },
        { key: "test", label: "Take the test", icon: ic("✓"), active: mode === "test", onClick: () => setMode("test") },
      ],
    },
    {
      label: "Units in this book",
      items: book.units.map((u) => {
        const p = unitDonePct(u);
        const cur = u.id === unit.id;
        return {
          key: u.id,
          label: u.name,
          icon: (
            <span className={`font-mono text-[10px] w-[22px] flex-none ${cur ? "" : p === 100 ? "text-ink" : "text-ink-4"}`}>
              {p === 100 ? "✓" : u.n}
            </span>
          ),
          count: `${p}%`,
          active: cur,
          onClick: () => goUnit(u.id),
        };
      }),
    },
  ];

  const foot = (
    <div className="sb-unit">
      <div className="sb-unit-n">{book.title}</div>
      <div className="sb-unit-name">Unit {unit.n} · {unit.name}</div>
      <div className="sb-prog">
        <div className="sb-bar"><i style={{ width: `${pct}%` }} /></div>
        <span>{pct}%</span>
      </div>
    </div>
  );

  return (
    <ModuleShell title="Destination" storageKey="vw_sb_dest" sections={sections} foot={foot}>
      <style>{CSS}</style>
      <main className="dest-main">
        <div className="content-inner">
          <div className="dstabs">
            {DEST_STAGES.map((s, i) => (
              <button
                key={s.key}
                className={`dstab${s.key === stage ? " active" : ""}${isStageDone(unit, s.key) ? " done" : ""}`}
                onClick={() => setStage(s.key)}
              >
                <span className="si">{i + 1}</span>
                <span className="lbl">{s.label}</span>
                <span className="tk">✓</span>
              </button>
            ))}
          </div>
          {mode === "section" && (
            <section className="view" id="viewSection">
              <SectionView u={unit} stage={stage} />
            </section>
          )}
          {mode === "flash" && (
            <section className="view" id="viewFlash">
              <FlashView key={`${unit.id}:${stage}`} items={items} stage={stage} active={mode === "flash"} />
            </section>
          )}
          {mode === "test" && (
            <section className={`view${testFs ? " fs" : ""}`} id="viewTest">
              <TestView
                key={`${unit.id}:${stage}`}
                unit={unit}
                stage={stage}
                items={items}
                active={mode === "test"}
                onLearned={bump}
                onBackToSections={() => setMode("section")}
                onFsChange={setTestFs}
              />
            </section>
          )}
        </div>
      </main>
    </ModuleShell>
  );
}

function DestinationInner() {
  const params = useSearchParams();
  const [book, setBook] = useState<DestBook | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "gated" | "empty">("loading");

  /* legacy: VW.setActive('dest-b1') — remember this is the last book opened */
  useEffect(() => { lsSet("vw_active", "dest-b1"); }, []);

  useEffect(() => {
    let alive = true;
    /* cache paints instantly; the network revalidates behind it (legacy boot) */
    const cached = cachedDestination();
    if (cached) { setBook(cached); setStatus("ok"); }
    loadDestination().then(({ book: b, gated }) => {
      if (!alive) return;
      if (gated) { setBook(null); setStatus("gated"); return; }
      if (b) { setBook(b); setStatus("ok"); }
      else setStatus((s) => (s === "ok" ? s : "empty"));
    });
    return () => { alive = false; };
  }, []);

  if (status === "loading" && !book) {
    return <main className="wrap py-8 lg:py-10"><div className="label animate-pulse">Loading…</div></main>;
  }
  if (!book) {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="label">{status === "gated" ? "This account can’t open the library." : "Couldn’t load Destination — check your connection and try again."}</div>
        <a className="btn btn-ghost" style={{ marginTop: 18 }} href="/library">← Back to Library</a>
      </main>
    );
  }

  const unitId = params.get("unit");
  const unit = book.units.find((u) => u.id === unitId) || book.units[0];
  if (!unit) {
    return <main className="wrap py-8 lg:py-10"><div className="label">No units yet.</div></main>;
  }

  /* NOT keyed by unit: the chosen mode and stage persist across unit changes
     (legacy destination.js — a unit or tab click only changes WHAT you study;
     the flash deck and test are keyed by unit+stage below, so they reset). */
  return <DestinationUnit book={book} unit={unit} />;
}

export default function DestinationPage() {
  return (
    <Suspense fallback={<main className="wrap py-8 lg:py-10"><div className="label animate-pulse">Loading…</div></main>}>
      <DestinationInner />
    </Suspense>
  );
}
