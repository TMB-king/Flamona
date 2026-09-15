"use client";
/* Study — ported 1:1 from the legacy study.html + study.js:
   sidebar study with Word list / Flashcards / Writing / Test and a unit
   switcher. A word is "learned" only when answered correctly in the test.
   Test runs fullscreen; leaving the page during a test = −5 points + restart. */
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useVocab } from "@/lib/store";
import { book } from "@/lib/data";
import { useBooks } from "@/lib/content";
import ModuleShell, { type ModuleSideSection } from "@/components/ModuleSide";
import type { Book, Unit, Word } from "@/lib/types";
import {
  ExBold, SpeakBtn, shuffle, pad2, lsGet, lsSet,
  isModeDone, markModeDone, modesDoneCount,
  recordAnswer, recordTestPass, recordMistake,
  wrReps, setWrReps, clampReps, MAX_REPS, isWriteDone, markWriteDone,
  MIN_SENTENCES, MAX_SENTENCES, sentDrafts, setSentDrafts, isSentDone, markSentDone,
  sentReport, setSentReport,
} from "@/components/study/helpers";
import { invokeEdge } from "@/lib/edge";

/* ---------------- bespoke legacy CSS (vars translated to SIYOH) ---------------- */
const CSS = `
  /* grid (katakcha) background — study page only */
  .study-main { min-height: 100vh; background-color: var(--paper); background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px); background-size: 30px 30px; }

  /* ---------- unit progress card (module sidebar foot) ---------- */
  .sb-unit { padding: 14px 14px 16px; border: 1px solid var(--line); border-radius: 14px; margin-bottom: 6px; }
  .sb-unit-n { font-family: var(--font-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); }
  .sb-unit-name { font-family: var(--font-display); font-size: 20px; font-weight: 700; line-height: 1.15; margin-top: 4px; }
  .sb-prog { display: flex; align-items: center; gap: 9px; margin-top: 12px; }
  .sb-bar { flex: 1; height: 6px; border-radius: 999px; background: var(--paper-3); overflow: hidden; }
  .sb-bar i { display: block; height: 100%; background: var(--ink); border-radius: 999px; transition: width .4s; }
  .sb-prog span { font-family: var(--font-mono); font-size: 12px; font-weight: 600; color: var(--ink); }

  /* ---------- content ---------- */
  .content-inner { max-width: 720px; width: 100%; margin: 0 auto; padding: 30px 24px 80px; }
  .view { animation: fadeView .35s ease; }
  @keyframes fadeView { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
  .hide { display: none !important; }

  /* ---------- word list (accordion) ---------- */
  .su-words { display: flex; flex-direction: column; gap: 12px; }
  .w { border: 1px solid var(--line); border-radius: 16px; background: var(--surface); overflow: hidden; transition: border-color .2s, box-shadow .2s; }
  .w.known { border-color: color-mix(in srgb, var(--ink) 35%, var(--line)); }
  .w-top { display: flex; align-items: center; gap: 14px; padding: 16px 20px; cursor: pointer; }
  .w-num { flex-shrink: 0; width: 32px; height: 32px; border-radius: 9px; background: var(--paper-2); display: grid; place-items: center; font-family: var(--font-mono); font-size: 10px; color: var(--ink-4); transition: all .2s; }
  .w.known .w-num { background: var(--ink); color: var(--inv); }
  .w-main { flex: 1; min-width: 0; }
  .w-word { font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -.02em; line-height: 1.1; overflow-wrap: anywhere; }
  .w-pos { font-family: var(--font-mono); font-style: italic; font-size: 10px; color: var(--ink-4); margin-top: 2px; }
  .w-cefr { font-family: var(--font-mono); font-size: 9px; letter-spacing: .05em; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px 8px; color: var(--ink-3); }
  .w-chev { color: var(--ink-4); font-size: 12px; transition: transform .3s; }
  .w.open .w-chev { transform: rotate(180deg); }
  .w-collapse { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .32s cubic-bezier(.4,0,.2,1); }
  .w.open .w-collapse { grid-template-rows: 1fr; }
  .w-collapse > div { overflow: hidden; }
  .w-inner { padding: 4px 20px 18px; }
  .w-tools { display: flex; align-items: center; gap: 9px; margin-bottom: 14px; }
  .w-speak { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); cursor: pointer; display: grid; place-items: center; transition: all .16s; }
  .w-speak:hover { border-color: var(--ink); color: var(--ink); transform: scale(1.06); }
  .w-speak.speaking { background: var(--ink); border-color: var(--ink); color: var(--inv); animation: pulseRing 1.1s ease-out infinite; }
  .w-simple-btn { font-family: var(--font-mono); font-size: 10px; letter-spacing: .07em; text-transform: uppercase; background: none; border: 1px solid var(--line-strong); border-radius: 100px; padding: 8px 15px; color: var(--ink-3); cursor: pointer; transition: all .15s; }
  .w-simple-btn:hover { border-color: var(--ink); color: var(--ink); }
  .w-simple-btn.on { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .w-en { font-size: 15.5px; line-height: 1.55; color: var(--ink); }
  .w-uz { font-size: 14px; line-height: 1.55; color: var(--ink-3); margin-top: 5px; }
  .w-ex { margin-top: 14px; padding-left: 14px; border-left: 2px solid var(--line-strong); }
  .w-ex .ex-en { display: block; font-style: italic; font-size: 14px; line-height: 1.55; color: var(--ink-2); }
  .w-ex .ex-en b { font-style: normal; font-weight: 700; color: var(--ink); }
  .w-ex .ex-uz { display: block; font-size: 12.5px; line-height: 1.5; color: var(--ink-4); margin-top: 5px; }
  .w-simple { margin-top: 13px; padding: 12px 15px; background: var(--paper-2); border-radius: 11px; display: none; }
  .w-simple.show { display: block; }
  .w-simple .s-en { font-size: 13.5px; color: var(--ink); line-height: 1.5; }
  .w-simple .s-uz { font-size: 13px; color: var(--ink-3); line-height: 1.5; margin-top: 4px; }

  /* ---------- flashcards ---------- */
  #viewFlash { display: flex; align-items: center; justify-content: center; min-height: calc(100vh - 130px); }
  .flash-stage { display: flex; flex-direction: column; align-items: center; gap: 20px; width: 100%; }
  .flash { width: 100%; max-width: 540px; height: 330px; perspective: 1400px; cursor: pointer; }
  .flash-inner { position: relative; width: 100%; height: 100%; transform-style: preserve-3d; transition: transform .55s cubic-bezier(.4,0,.2,1); }
  .flash-inner.flipped { transform: rotateY(180deg); }
  .flash-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; border: 1px solid var(--line); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow-md); display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 30px; }
  .flash-back { transform: rotateY(180deg); }
  .fc-word { font-family: var(--font-display); font-size: 44px; font-weight: 700; letter-spacing: -.02em; line-height: 1.05; overflow-wrap: anywhere; }
  .fc-pos { font-family: var(--font-mono); font-style: italic; font-size: 12px; color: var(--ink-4); margin-top: 8px; }
  .fc-hint { position: absolute; bottom: 16px; left: 0; right: 0; font-family: var(--font-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); }
  .fc-en { font-size: 18px; line-height: 1.5; color: var(--ink); }
  .fc-uz { font-size: 15px; line-height: 1.5; color: var(--ink-3); margin-top: 8px; }
  .fc-ex { font-style: italic; font-size: 13px; color: var(--ink-4); margin-top: 16px; line-height: 1.5; }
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
  .test-card { border: 1px solid var(--line); border-radius: 20px; background: var(--surface); padding: 32px 30px; }
  .test-eyebrow { font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
  .test-card h2 { font-family: var(--font-display); font-size: 30px; font-weight: 700; letter-spacing: -.02em; margin: 8px 0 10px; }
  .test-card p { font-size: 14.5px; color: var(--ink-2); line-height: 1.6; max-width: 56ch; }
  .test-warn { font-family: var(--font-mono); font-size: 11px; color: var(--bad); margin-top: 14px; }
  .test-modes { display: grid; gap: 10px; margin: 18px 0 22px; }
  .test-mode { display: flex; align-items: center; gap: 14px; text-align: left; border: 1px solid var(--line-strong); border-radius: 14px; padding: 14px 16px; background: var(--paper); cursor: pointer; transition: all .15s; }
  .test-mode:hover { border-color: var(--ink); }
  .test-mode.on { border-color: var(--ink); background: var(--paper-2); box-shadow: inset 0 0 0 1px var(--ink); }
  .test-mode .tm-ic { width: 40px; height: 40px; border-radius: 11px; background: var(--paper-2); display: grid; place-items: center; font-size: 18px; flex: none; }
  .test-mode.on .tm-ic { background: var(--ink); color: var(--inv); }
  .test-mode .tm-txt { display: flex; flex-direction: column; }
  .test-mode .tm-t { font-family: var(--font-display); font-size: 17px; font-weight: 700; }
  .test-mode .tm-s { font-family: var(--font-mono); font-size: 10px; color: var(--ink-3); margin-top: 2px; }
  .test-mode.done { border-color: color-mix(in srgb, var(--ink) 32%, var(--line-strong)); }
  .test-mode.done .tm-ic { background: var(--ink); color: var(--inv); }
  .test-mode .tm-check { display: inline-flex; align-items: center; justify-content: center; width: 18px; height: 18px; border-radius: 50%; background: var(--ink); color: var(--inv); font-size: 10px; margin-left: 7px; vertical-align: middle; }
  .test-modes-done { font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); margin: -8px 0 16px; }
  .q-audio { display: inline-flex; align-items: center; gap: 9px; font-family: var(--font-sans); font-size: 16px; font-weight: 600; border: 1px solid var(--line-strong); border-radius: 100px; padding: 14px 26px; background: var(--paper); color: var(--ink); cursor: pointer; transition: all .15s; }
  .q-audio:hover { border-color: var(--ink); }
  .q-audio.speaking { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .q-prompt.audio { margin-bottom: 8px; }
  .q-type { width: 100%; border: 1px solid var(--line-strong); border-radius: 13px; padding: 16px 18px; font-family: var(--font-display); font-size: 22px; background: var(--paper); color: var(--ink); outline: none; transition: border-color .15s; margin-bottom: 6px; }
  .q-type:focus { border-color: var(--ink); }
  .q-type.ok { border-color: #3c7a4e; }
  .q-type.no { border-color: #a84a5e; }
  .q-stage { font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); }
  .q-bar { height: 6px; border-radius: 999px; background: var(--paper-3); overflow: hidden; margin: 12px 0 26px; }
  .q-bar i { display: block; height: 100%; background: var(--ink); border-radius: 999px; transition: width .3s; }
  .q-prompt { font-family: var(--font-display); font-size: 28px; font-weight: 700; line-height: 1.2; margin-bottom: 6px; }
  .q-prompt.def { font-size: 19px; font-weight: 400; font-family: var(--font-sans); color: var(--ink); line-height: 1.5; }
  .q-sub { font-family: var(--font-mono); font-size: 11px; color: var(--ink-4); margin-bottom: 22px; }
  .q-opts { display: flex; flex-direction: column; gap: 10px; }
  .q-opt { border: 1px solid var(--line-strong); border-radius: 13px; padding: 15px 17px; background: var(--paper); font-family: var(--font-display); font-size: 18px; cursor: pointer; text-align: left; transition: all .14s; }
  .q-opt:hover { border-color: var(--ink); }
  .q-opt.def-opt { font-family: var(--font-sans); font-size: 14.5px; line-height: 1.5; }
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

  #viewTest.fs { position: fixed; inset: 0; z-index: 200; background: var(--paper); overflow-y: auto; padding: 40px 22px; }
  #viewTest.fs .test-card { max-width: 720px; margin: 0 auto; }
  .cheat { position: fixed; inset: 0; z-index: 300; background: color-mix(in srgb, var(--paper) 94%, transparent); backdrop-filter: blur(6px); display: none; place-items: center; text-align: center; padding: 24px; }
  .cheat.show { display: grid; }
  .cheat .box { max-width: 380px; }
  .cheat .x { font-size: 44px; }
  .cheat h3 { font-family: var(--font-display); font-size: 26px; font-weight: 700; margin: 10px 0 8px; color: var(--bad); }
  .cheat p { font-size: 14px; color: var(--ink-2); line-height: 1.6; }

  /* ---------- writing practice ---------- */
  #viewWrite { display: flex; justify-content: center; padding-top: 8px; }
  .wr-card { width: 100%; max-width: 620px; background: var(--paper-2); border: 1px solid var(--line); border-radius: 18px; padding: 26px 26px 24px; }
  .wr-eyebrow { font-family: var(--font-mono); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .wr-card h2 { font-family: var(--font-display); font-size: 27px; font-weight: 700; margin: 8px 0 8px; }
  .wr-card p { font-size: 14.5px; color: var(--ink-2); line-height: 1.65; }
  .wr-reps { display: flex; gap: 10px; margin: 20px 0 4px; flex-wrap: wrap; }
  .wr-rep { flex: 1 1 90px; padding: 14px 10px; border: 1.5px solid var(--line); background: var(--paper); border-radius: 13px; cursor: pointer; font-family: var(--font-sans); text-align: center; transition: all .15s; }
  .wr-rep:hover { border-color: var(--ink-3); }
  .wr-rep.on { border-color: var(--ink); background: var(--ink); color: var(--inv); }
  .wr-rep b { display: block; font-family: var(--font-display); font-size: 24px; font-weight: 700; }
  .wr-rep span { font-size: 11.5px; opacity: .75; }
  .wr-note { font-size: 12.5px; color: var(--ink-3); margin-top: 14px; line-height: 1.6; }

  .wr-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-family: var(--font-mono); font-size: 11.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
  .wr-bar { height: 4px; border-radius: 4px; background: var(--paper-3); overflow: hidden; margin: 12px 0 22px; }
  .wr-bar i { display: block; height: 100%; background: var(--ink); border-radius: 4px; transition: width .25s; }
  .wr-prompt { font-family: var(--font-display); font-size: 25px; font-weight: 600; line-height: 1.35; }
  .wr-uz { font-size: 15px; color: var(--ink-2); margin-top: 8px; line-height: 1.55; }
  .wr-meta { font-family: var(--font-mono); font-size: 11.5px; color: var(--ink-3); margin-top: 10px; letter-spacing: .06em; }
  .wr-input { width: 100%; margin-top: 20px; padding: 15px 16px; border: 1.5px solid var(--line); border-radius: 13px; background: var(--paper); font-family: var(--font-sans); font-size: 19px; color: var(--ink); outline: none; transition: border-color .15s; -webkit-user-select: text; user-select: text; }
  .wr-input:focus { border-color: var(--ink); }
  .wr-input.ok { border-color: var(--good); }
  .wr-input.no { border-color: var(--bad); box-shadow: 0 0 0 3px color-mix(in srgb, var(--bad) 14%, transparent); }
  .wr-dots { display: flex; gap: 7px; margin-top: 16px; flex-wrap: wrap; }
  .wr-dot { width: 11px; height: 11px; border-radius: 50%; background: var(--paper-3); border: 1.5px solid var(--line); }
  .wr-dot.fill { background: var(--ink); border-color: var(--ink); }
  .wr-dot.bad { background: var(--bad); border-color: var(--bad); }
  .wr-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 18px; flex-wrap: wrap; }
  .wr-fb { font-size: 13.5px; min-height: 20px; }
  .wr-fb.ok { color: var(--good); }
  .wr-fb.no { color: var(--bad); }
  .wr-keys { font-size: 12px; color: var(--ink-3); margin-top: 14px; }
  .wr-keys b { font-family: var(--font-mono); }
  .wr-redo { display: inline-block; margin-top: 4px; padding: 3px 9px; border-radius: 20px; background: var(--bad); color: #fff; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; }
  .wr-list { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 12px; }
  .wr-chip { padding: 5px 11px; border-radius: 20px; background: var(--paper-3); font-size: 12.5px; }

  /* the learner's own repetition count */
  .wr-rep-custom { display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 10px 8px; }
  .wr-rep-custom input { width: 100%; max-width: 74px; border: none; background: none; text-align: center;
    font-family: var(--font-display); font-size: 24px; font-weight: 700; color: inherit; outline: none; -moz-appearance: textfield; }
  .wr-rep-custom input::-webkit-outer-spin-button, .wr-rep-custom input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .wr-rep-custom input::placeholder { color: var(--ink-3); font-weight: 600; }

  /* first repetition: the word is on screen to copy, then it goes away */
  .wr-reveal { margin-top: 18px; padding: 13px 16px; border: 1.5px dashed var(--line); border-radius: 13px; background: var(--paper); }
  .wr-reveal.gone { display: none; }
  .wr-reveal-lbl { display: block; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .wr-reveal b { font-family: var(--font-display); font-size: 27px; font-weight: 700; letter-spacing: .01em; -webkit-user-select: none; user-select: none; }
  .wr-exit { border: none; background: none; font-family: var(--font-mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); cursor: pointer; padding: 2px 6px; border-radius: 7px; }
  .wr-exit:hover { background: var(--paper-3); color: var(--ink); }

  /* fullscreen writing: nothing on screen but the drill */
  #viewWrite.fs { position: fixed; inset: 0; z-index: 200; background: var(--paper); overflow-y: auto; padding: 40px 22px; align-items: flex-start; }
  #viewWrite.fs .wr-card { max-width: 620px; margin: 0 auto; }

  /* ---------- write your own sentences ---------- */
  #viewSentence { display: flex; justify-content: center; padding-top: 8px; }
  .sn-card { width: 100%; max-width: 660px; background: var(--paper-2); border: 1px solid var(--line); border-radius: 18px; padding: 26px; }
  .sn-eyebrow { font-family: var(--font-mono); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .sn-card h2 { font-family: var(--font-display); font-size: 27px; font-weight: 700; margin: 8px 0; }
  .sn-card p { font-size: 14.5px; color: var(--ink-2); line-height: 1.65; }
  .sn-top { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; font-family: var(--font-mono); font-size: 11.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
  .sn-bar { height: 4px; border-radius: 4px; background: var(--paper-3); overflow: hidden; margin: 12px 0 20px; }
  .sn-bar i { display: block; height: 100%; background: var(--ink); border-radius: 4px; transition: width .25s; }
  .sn-word { font-family: var(--font-display); font-size: 34px; font-weight: 700; letter-spacing: -.02em; line-height: 1.1; overflow-wrap: anywhere; }
  .sn-pos { font-family: var(--font-mono); font-style: italic; font-size: 11px; color: var(--ink-4); margin-top: 3px; }
  .sn-mean { font-size: 15px; color: var(--ink-2); margin-top: 10px; line-height: 1.55; }
  .sn-mean b { color: var(--ink); font-weight: 600; }
  .sn-ex { margin-top: 14px; padding: 11px 14px; border: 1px dashed var(--line-strong); border-radius: 12px; background: var(--paper); }
  .sn-ex-lbl { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .sn-ex p { font-size: 14px; margin-top: 4px; color: var(--ink-2); }
  .sn-slots { display: flex; flex-direction: column; gap: 10px; margin-top: 20px; }
  .sn-slot { display: flex; align-items: flex-start; gap: 10px; }
  .sn-n { flex: none; width: 24px; height: 24px; margin-top: 11px; border-radius: 7px; background: var(--paper-3); display: grid; place-items: center; font-family: var(--font-mono); font-size: 10px; color: var(--ink-4); }
  .sn-slot.done .sn-n { background: var(--ink); color: var(--inv); }
  .sn-in { flex: 1; min-width: 0; padding: 12px 14px; border: 1.5px solid var(--line); border-radius: 13px; background: var(--paper); font-family: var(--font-sans); font-size: 16px; line-height: 1.5; color: var(--ink); outline: none; resize: vertical; min-height: 48px; transition: border-color .15s; }
  .sn-in:focus { border-color: var(--ink); }
  .sn-add { align-self: flex-start; border: 1px dashed var(--line-strong); background: none; border-radius: 20px; padding: 7px 14px; font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); cursor: pointer; transition: all .15s; }
  .sn-add:hover { border-color: var(--ink); color: var(--ink); }
  .sn-hint { font-size: 12.5px; color: var(--ink-3); margin-top: 13px; line-height: 1.6; }
  .sn-hint.warn { color: var(--bad); }
  .sn-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-top: 20px; flex-wrap: wrap; }
  .sn-exit { border: none; background: none; font-family: var(--font-mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); cursor: pointer; padding: 4px 8px; border-radius: 7px; }
  .sn-exit:hover { background: var(--paper-3); color: var(--ink); }
  .sn-dots { display: flex; gap: 6px; flex-wrap: wrap; margin-top: 16px; }
  .sn-dot { width: 10px; height: 10px; border-radius: 50%; background: var(--paper-3); border: 1.5px solid var(--line); cursor: pointer; }
  .sn-dot.fill { background: var(--ink); border-color: var(--ink); }
  .sn-dot.here { box-shadow: 0 0 0 3px color-mix(in srgb, var(--ink) 18%, transparent); }

  /* the report */
  .sn-score { display: flex; align-items: center; gap: 16px; margin-top: 4px; }
  .sn-score b { font-family: var(--font-display); font-size: 52px; font-weight: 700; line-height: 1; }
  .sn-score span { font-size: 14px; color: var(--ink-2); line-height: 1.5; }
  .sn-note { padding: 12px 15px; border-radius: 13px; border: 1px solid var(--line); background: var(--paper); margin-top: 12px; }
  .sn-note .lbl { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .sn-note p { font-size: 14px; margin-top: 5px; }
  .sn-note .uz { font-size: 13px; color: var(--ink-3); margin-top: 3px; line-height: 1.55; }
  .sn-res { margin-top: 22px; display: flex; flex-direction: column; gap: 14px; }
  .sn-res-w { border: 1px solid var(--line); border-radius: 15px; background: var(--paper); padding: 15px 17px; }
  .sn-res-w h4 { font-family: var(--font-display); font-size: 19px; font-weight: 700; display: flex; align-items: baseline; gap: 9px; }
  .sn-res-w h4 i { font-family: var(--font-mono); font-style: normal; font-size: 11px; color: var(--ink-4); }
  .sn-s { margin-top: 12px; padding-left: 24px; position: relative; font-size: 14.5px; line-height: 1.6; }
  .sn-s .mark { position: absolute; left: 0; top: 0; font-family: var(--font-mono); font-size: 13px; }
  .sn-s.ok .mark { color: var(--good); }
  .sn-s.no .mark { color: var(--bad); }
  .sn-s.no .txt { color: var(--ink-3); }
  .sn-fix { margin-top: 5px; padding: 8px 12px; border-radius: 10px; background: var(--paper-2); font-size: 14.5px; }
  .sn-why { font-size: 12.5px; color: var(--ink-3); margin-top: 5px; line-height: 1.55; }
  .sn-why .uz { display: block; opacity: .85; }
  .sn-btn-row { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 22px; }

  #viewSentence.fs { position: fixed; inset: 0; z-index: 200; background: var(--paper); overflow-y: auto; padding: 40px 22px; align-items: flex-start; }
  #viewSentence.fs .sn-card { max-width: 660px; margin: 0 auto; }
`;

type ViewName = "list" | "flash" | "write" | "sentence" | "test";

/* =============================== word list =============================== */
function WCard({ w, i, known }: { w: Word; i: number; known: boolean }) {
  const [open, setOpen] = useState(false);
  const [simple, setSimple] = useState(false);
  return (
    <div className={`w${known ? " known" : ""}${open ? " open" : ""}`}>
      <div className="w-top" onClick={() => setOpen((o) => !o)}>
        <div className="w-num">{pad2(i + 1)}</div>
        <div className="w-main">
          <div className="w-word">{w.word}</div>
          <div className="w-pos">{w.pos || ""}</div>
        </div>
        {w.cefr && <span className="w-cefr">{w.cefr}</span>}
        <span className="w-chev">▼</span>
      </div>
      <div className="w-collapse"><div>
        <div className="w-inner">
          <div className="w-tools">
            <SpeakBtn word={w.word} className="w-speak" size={14} title="Pronounce" />
            {w.simpleEn && (
              <button className={`w-simple-btn${simple ? " on" : ""}`} onClick={() => setSimple((s) => !s)}>
                Simple meaning
              </button>
            )}
          </div>
          <div className="w-en">{w.en}</div>
          {w.uz && <div className="w-uz">{w.uz}</div>}
          <div className="w-ex">
            <span className="ex-en"><ExBold text={w.exEn} word={w.word} /></span>
            {w.exUz && <span className="ex-uz">{w.exUz}</span>}
          </div>
          {w.simpleEn && (
            <div className={`w-simple${simple ? " show" : ""}`}>
              <div className="s-en">{w.simpleEn}</div>
              {w.simpleUz && <div className="s-uz">{w.simpleUz}</div>}
            </div>
          )}
        </div>
      </div></div>
    </div>
  );
}

/* =============================== flashcards =============================== */
function FlashView({ words, active }: { words: Word[]; active: boolean }) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const w = words[idx];

  const prev = useCallback(() => { setIdx((i) => (i - 1 + words.length) % words.length); setFlipped(false); }, [words.length]);
  const next = useCallback(() => { setIdx((i) => (i + 1) % words.length); setFlipped(false); }, [words.length]);
  const flip = useCallback(() => setFlipped((f) => !f), []);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { e.preventDefault(); prev(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === " " || e.key === "Enter") { e.preventDefault(); flip(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, prev, next, flip]);

  return (
    <div className="flash-stage">
      <div className="flash" onClick={(e) => { if ((e.target as HTMLElement).closest(".fc-speak")) return; flip(); }}>
        <div className={`flash-inner${flipped ? " flipped" : ""}`}>
          <div className="flash-face flash-front">
            <div className="fc-word">{w.word}</div>
            <div className="fc-pos">{w.pos || ""}</div>
            <SpeakBtn word={w.word} className="fc-speak" size={12}> Pronounce</SpeakBtn>
            <div className="fc-hint">Tap or press Space to flip</div>
          </div>
          <div className="flash-face flash-back">
            <div className="fc-en">{w.en}</div>
            {w.uz && <div className="fc-uz">{w.uz}</div>}
            <div className="fc-ex"><ExBold text={w.exEn} word={w.word} /></div>
            <div className="fc-hint">Tap to flip back</div>
          </div>
        </div>
      </div>
      <div className="flash-nav">
        <button onClick={prev}>←</button>
        <button className="fc-flip" onClick={flip}>Flip</button>
        <span className="fc-counter">{idx + 1} / {words.length}</span>
        <button onClick={next}>→</button>
      </div>
      <div className="fc-keys"><b>←</b> <b>→</b> navigate · <b>Space</b> flip</div>
    </div>
  );
}

/* =============================== writing =============================== */
const REPS = [3, 5, 10];
const wnorm = (s: string) => (s || "").trim().toLowerCase().replace(/\s+/g, " ");

function WriteView({ words, unitId, active, onFsChange }: { words: Word[]; unitId: string; active: boolean; onFsChange: (fs: boolean) => void }) {
  const { addXp } = useVocab();
  const [phase, setPhase] = useState<"intro" | "drill" | "done">("intro");
  /* legacy body.write-fs — the drill takes over the screen */
  useEffect(() => { onFsChange(phase === "drill"); }, [phase, onFsChange]);
  const [reps, setReps] = useState(5);
  const [customVal, setCustomVal] = useState("");
  const [customOn, setCustomOn] = useState(false);
  const [doneBadge, setDoneBadge] = useState(false);

  /* drill state */
  const [queue, setQueue] = useState<Word[]>([]);
  const [idx, setIdx] = useState(0);
  const [hits, setHits] = useState(0);
  const [round, setRound] = useState(1);
  const dirtyRef = useRef(false);
  const redoRef = useRef<Word[]>([]);
  const statsRef = useRef({ written: 0, typos: 0, redone: 0 });
  const [val, setVal] = useState("");
  const [busy, setBusy] = useState(false);
  const [fb, setFb] = useState<{ t: string; cls: "" | "ok" | "no" }>({ t: "", cls: "" });
  const [inputCls, setInputCls] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  useEffect(() => {
    setReps(wrReps());
    setCustomOn(REPS.indexOf(wrReps()) < 0);
    if (REPS.indexOf(wrReps()) < 0) setCustomVal(String(wrReps()));
    setDoneBadge(isWriteDone(unitId));
  }, [unitId]);

  useEffect(() => () => { timers.current.forEach(clearTimeout); }, []);

  const quit = useCallback(() => {
    timers.current.forEach(clearTimeout); timers.current = [];
    setPhase("intro"); setBusy(false); setVal(""); setFb({ t: "", cls: "" }); setInputCls("");
  }, []);

  /* leaving mid-drill ends it cleanly (legacy setView → wrQuit) */
  useEffect(() => { if (!active && phase === "drill") quit(); }, [active, phase, quit]);

  /* Esc exits the drill */
  useEffect(() => {
    if (phase !== "drill") return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); quit(); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [phase, quit]);

  function pickReps(r: number, fromCustom: boolean) {
    setWrReps(r); setReps(r); setCustomOn(fromCustom);
    if (!fromCustom) setCustomVal("");
  }

  function start() {
    setQueue(shuffle(words)); setIdx(0); setHits(0); setRound(1);
    dirtyRef.current = false; redoRef.current = [];
    statsRef.current = { written: 0, typos: 0, redone: 0 };
    setVal(""); setFb({ t: "", cls: "" }); setInputCls(""); setBusy(false);
    setPhase("drill");
    window.scrollTo(0, 0);
    setTimeout(() => inputRef.current?.focus(), 60);
  }

  function nextWord(fromIdx: number, curQueue: Word[]) {
    if (dirtyRef.current) { redoRef.current.push(curQueue[fromIdx]); dirtyRef.current = false; }
    const ni = fromIdx + 1;
    setHits(0); setVal(""); setFb({ t: "", cls: "" }); setInputCls(""); setBusy(false);
    if (ni < curQueue.length) { setIdx(ni); setTimeout(() => inputRef.current?.focus(), 50); return; }
    if (redoRef.current.length) {
      statsRef.current.redone += redoRef.current.length;
      setQueue(shuffle(redoRef.current)); redoRef.current = [];
      setIdx(0); setRound((r) => r + 1);
      setTimeout(() => inputRef.current?.focus(), 50);
      return;
    }
    finish();
  }

  function finish() {
    markWriteDone(unitId);
    setDoneBadge(true);
    /* legacy: VW.addXp(12) + bumpActivity + touchStreak on completion.
       TODO(port): bumpActivity/touchStreak live server-side in the legacy build;
       the Next store touches the streak through its own progress calls. */
    addXp(12);
    setPhase("done");
  }

  function blockedMsg() { setFb({ t: "Copy and paste are off here — type it out.", cls: "no" }); }

  function submit() {
    if (busy) return;
    const w = queue[idx];
    if (!wnorm(val)) { inputRef.current?.focus(); return; }
    if (wnorm(val) === wnorm(w.word)) {
      statsRef.current.written++;
      const nh = hits + 1;
      setHits(nh);
      setVal("");
      if (nh >= reps) {
        setBusy(true);
        setFb({ t: "Done ✓", cls: "ok" });
        timers.current.push(setTimeout(() => nextWord(idx, queue), 320));
        return;
      }
      setFb({ t: `${nh} / ${reps}`, cls: "ok" });
      inputRef.current?.focus();
      return;
    }
    /* wrong: this repetition does not count, and the word is re-queued */
    setBusy(true);
    dirtyRef.current = true;
    statsRef.current.typos++;
    setInputCls("no");
    setFb({ t: `✗ ${val.trim()} — it is “${w.word}”. Write it again.`, cls: "no" });
    timers.current.push(setTimeout(() => {
      setVal(""); setInputCls("");
      setFb({ t: "This word comes back at the end.", cls: "no" });
      setBusy(false);
      inputRef.current?.focus();
    }, 1800));
  }

  /* ---------- intro ---------- */
  if (phase === "intro") {
    const r = customOn ? clampReps(customVal) : reps;
    return (
      <div className="wr-card">
        <div className="wr-eyebrow">Writing practice{doneBadge ? " · completed ✓" : ""}</div>
        <h2>Write them out</h2>
        <p>
          You get the meaning, you type the word — no multiple choice, no copy and paste.
          Spell one wrong and it comes back for a full re-write at the end.
        </p>
        <div className="wr-reps">
          {REPS.map((n) => (
            <button key={n} className={`wr-rep${!customOn && n === reps ? " on" : ""}`} onClick={() => pickReps(n, false)}>
              <b>{n}×</b><span>{words.length * n} in total</span>
            </button>
          ))}
          <label className={`wr-rep wr-rep-custom${customOn ? " on" : ""}`}>
            <input
              type="number" min={1} max={MAX_REPS} inputMode="numeric" placeholder="?"
              value={customVal}
              onChange={(e) => {
                const raw = e.target.value;
                const cr = clampReps(raw);
                setCustomVal(raw !== "" && String(cr) !== raw ? (cr ? String(cr) : "") : raw);
                if (cr) pickReps(cr, true);
                else setCustomOn(true);
              }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (clampReps(customVal)) start(); } }}
            />
            <span>your own</span>
          </label>
        </div>
        <div className="wr-note">
          {r
            ? <>{words.length} words × <b>{r}</b> = <b>{words.length * r}</b> to write, in full screen.</>
            : <>Pick how many times each word gets written (1–{MAX_REPS}).</>}
        </div>
        <div className="wr-note">
          The first time you write a word it stays on screen — after that you do it from memory.{" "}
          Nothing here counts a word as <b>learned</b>; only the test does that.
        </div>
        <button className="btn btn-primary btn-lg" style={{ marginTop: 22 }} onClick={start}>
          Start writing <span className="ar">→</span>
        </button>
      </div>
    );
  }

  /* ---------- done ---------- */
  if (phase === "done") {
    const st = statsRef.current;
    const clean = st.typos === 0;
    return (
      <div className="wr-card" style={{ textAlign: "center" }}>
        <div className="wr-eyebrow">Writing complete</div>
        <div className="res-grade">{st.written}</div>
        <div className="res-sub">
          words written · {st.typos} {st.typos === 1 ? "typo" : "typos"}
          {st.redone ? ` · ${st.redone} re-written` : ""}
        </div>
        <div className="res-sub" style={{ marginTop: 14 }}>
          {clean ? "Not one mistake. Spelling is solid." : "Every mistyped word was written out again."}
        </div>
        <div style={{ marginTop: 24, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={() => setPhase("intro")}>Practise again</button>
          <a className="btn btn-ghost" href="/library">Back to Library</a>
        </div>
      </div>
    );
  }

  /* ---------- drill (fullscreen) ---------- */
  const w = queue[idx];
  if (!w) return null;
  const pct = Math.round(((idx + hits / reps) / queue.length) * 100);
  const block = (e: React.SyntheticEvent) => { e.preventDefault(); blockedMsg(); };
  return (
    <div className="wr-card">
      <div className="wr-top">
        <span>{round === 1 ? "Writing" : `Re-write · round ${round}`}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {idx + 1} / {queue.length}
          <button className="wr-exit" onClick={quit}>Esc · exit</button>
        </span>
      </div>
      <div className="wr-bar"><i style={{ width: `${pct}%` }} /></div>
      {round > 1 && <div className="wr-redo">mistyped earlier</div>}
      <div className="wr-prompt">{w.en}</div>
      {w.uz && <div className="wr-uz">{w.uz}</div>}
      <div className="wr-meta">
        {w.pos ? `${w.pos} · ` : ""}{w.word.replace(/\s/g, "").length} letters · write it {reps}×
      </div>
      {hits === 0 && (
        <div className="wr-reveal">
          <span className="wr-reveal-lbl">Write this one — it disappears after</span>
          <b>{w.word}</b>
        </div>
      )}
      <input
        ref={inputRef}
        className={`wr-input${inputCls ? ` ${inputCls}` : ""}`}
        autoComplete="new-password" autoCapitalize="off" autoCorrect="off" spellCheck={false}
        placeholder="Type the word…"
        value={val}
        disabled={busy}
        onChange={(e) => setVal(e.target.value)}
        onPaste={block} onCopy={block} onCut={block} onDrop={block} onDragStart={block} onContextMenu={block}
        onKeyDown={(e) => {
          if ((e.ctrlKey || e.metaKey) && ["v", "x", "c", "a"].indexOf((e.key || "").toLowerCase()) >= 0) { e.preventDefault(); blockedMsg(); return; }
          if (e.shiftKey && e.key === "Insert") { e.preventDefault(); blockedMsg(); return; }
          if (e.key === "Enter") { e.preventDefault(); submit(); }
        }}
      />
      <div className="wr-dots">
        {Array.from({ length: reps }, (_, i) => <span key={i} className={`wr-dot${i < hits ? " fill" : ""}`} />)}
      </div>
      <div className="wr-foot">
        <span className={`wr-fb${fb.cls ? ` ${fb.cls}` : ""}`}>{fb.t}</span>
        <div style={{ display: "flex", gap: 8 }}>
          <SpeakBtn word={w.word} className="btn btn-ghost" size={12}> Hear it</SpeakBtn>
          <button className="btn btn-primary" onClick={submit}>Check</button>
        </div>
      </div>
      <div className="wr-keys"><b>Enter</b> to check · copy and paste are disabled</div>
    </div>
  );
}

/* =============================== test =============================== */
type QMode = "word" | "def" | "listen" | "type";
interface TQ { w: Word; mode: QMode; opts: Word[] }

const norm = (s: string) => (s || "").trim().toLowerCase().replace(/[.,!?;:'"()]/g, "");

function TestView({ words, pool, unitId, active, onFsChange }: { words: Word[]; pool: Word[]; unitId: string; active: boolean; onFsChange: (fs: boolean) => void }) {
  const { markStudied, addXp, state } = useVocab();
  const xpRef = useRef(state.xp);
  xpRef.current = state.xp;

  const [phase, setPhase] = useState<"intro" | "q" | "results">("intro");
  /* legacy body.test-fs — the test takes over the screen while running */
  useEffect(() => { onFsChange(phase === "q"); }, [phase, onFsChange]);
  const [testMode, setTestMode] = useState<"choose" | "type" | "listen">("choose");
  const [stages, setStages] = useState<TQ[][]>([]);
  const [si, setSi] = useState(0);
  const [qi, setQi] = useState(0);
  const [correct, setCorrect] = useState(0);
  const stageScoreRef = useRef<number[]>([]);
  const [cheat, setCheat] = useState(false);
  const activeRef = useRef(false);          /* testActive */
  const pendingRef = useRef(false);         /* pendingRestart */
  const { isStudied } = useVocab();

  const enterFs = useCallback(() => {
    const el = document.documentElement as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
    const r = el.requestFullscreen || el.webkitRequestFullscreen;
    if (r) { try { const p = r.call(el); if (p && typeof p.catch === "function") p.catch(() => {}); } catch {} }
  }, []);
  const exitFs = useCallback(() => {
    const d = document as Document & { webkitFullscreenElement?: Element; webkitExitFullscreen?: () => void };
    try { if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen || (() => {})).call(d); } catch {}
  }, []);

  const penalize = useCallback(() => {
    /* legacy: xp = max(0, xp − 5) */
    addXp(-Math.min(5, Math.max(0, xpRef.current)));
  }, [addXp]);

  function buildStage(mode: QMode): TQ[] {
    const useEn = mode === "def" || mode === "listen";
    return shuffle(words).map((w) => {
      const seen: Record<string, number> = {};
      seen[useEn ? w.en : w.word] = 1;
      const distract: Word[] = [];
      const sh = shuffle(pool);
      for (let k = 0; k < sh.length && distract.length < 3; k++) {
        const x = sh[k];
        const key = useEn ? x.en : x.word;
        if (x.id === w.id || seen[key]) continue;
        seen[key] = 1;
        distract.push(x);
      }
      return { w, mode, opts: shuffle([w, ...distract]) };
    });
  }

  const startTest = useCallback(() => {
    let st: TQ[][];
    if (testMode === "choose") st = [buildStage("word"), buildStage("def")];
    else if (testMode === "listen") st = [buildStage("listen")];
    else st = [shuffle(words).map((w) => ({ w, mode: "type" as QMode, opts: [] }))];
    setStages(st); setSi(0); setQi(0); setCorrect(0);
    stageScoreRef.current = st.map(() => 0);
    activeRef.current = true; pendingRef.current = false;
    enterFs();
    setPhase("q");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testMode, words, pool, enterFs]);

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

  /* switching sidebar view away ends the test (legacy setView) */
  useEffect(() => {
    if (!active && phase === "q") {
      activeRef.current = false;
      exitFs();
      setPhase("intro");
    }
  }, [active, phase, exitFs]);

  /* navigating to another unit mid-test unmounts the view — leave browser
     fullscreen cleanly (the legacy build reloaded the page, which did this). */
  useEffect(() => () => { if (activeRef.current) exitFs(); }, [exitFs]);

  /* legacy setView('test') always re-runs intro() — coming BACK to this view
     from the results screen starts at the mode picker again. It must fire only
     on RE-ENTRY: the old version also fired the moment results() set the phase,
     while the view was still active, so the score screen was replaced by the
     mode picker in the same tick and the learner never saw their result. */
  const wasActive = useRef(active);
  useEffect(() => {
    const reentered = active && !wasActive.current;
    wasActive.current = active;
    if (reentered) setPhase((p) => (p === "results" ? "intro" : p));
  }, [active]);

  const totalThis = stages[si]?.length ?? 0;
  const isLastQ = qi + 1 >= totalThis && si + 1 >= stages.length;
  const stageHdr = (stages.length > 1 ? `Stage ${si + 1} / ${stages.length} · ` : "") + `Question ${qi + 1} / ${totalThis}`;

  function onAnswer(ok: boolean, w: Word) {
    if (ok) {
      stageScoreRef.current[si]++;
      setCorrect((c) => c + 1);
      markStudied(w.id);            /* learned only through the test (legacy) */
      recordAnswer(true);
    } else {
      recordMistake(w.id);
      recordAnswer(false);
    }
  }

  function nextQ() {
    let nsi = si, nqi = qi + 1;
    if (nqi >= stages[si].length) { nsi = si + 1; nqi = 0; }
    if (nsi >= stages.length) { results(); return; }
    setSi(nsi); setQi(nqi);
  }

  function results() {
    activeRef.current = false;
    exitFs();
    markModeDone(unitId, testMode);
    recordTestPass();
    setPhase("results");
  }

  /* ---------- intro ---------- */
  if (phase === "intro") {
    const modeBtn = (v: "choose" | "type", ic: string, t: string, s: string) => {
      const done = isModeDone(unitId, v);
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
    return (
      <div className="test-card">
        <div className="test-eyebrow">Unit test · required to learn</div>
        <h2>Prove you know them</h2>
        <p>Choose a mode. A word counts as <b>learned</b> only when you answer it correctly here.</p>
        <div className="test-modes">
          {modeBtn("choose", "◧", "Multiple choice", `Two stages · ${words.length * 2} questions`)}
          {modeBtn("type", "⌨", "Typing", `Spell each word · ${words.length} questions`)}
        </div>
        <div className="test-modes-done">{modesDoneCount(unitId)} / 2 modes complete for this unit</div>
        <div className="test-warn">⚠ Opens in full screen. Leaving the page during the test = −5 points and a restart.</div>
        <button className="btn btn-primary btn-lg" style={{ marginTop: 22 }} onClick={startTest}>
          Start the test <span className="ar">→</span>
        </button>
      </div>
    );
  }

  /* ---------- results ---------- */
  if (phase === "results") {
    const learned = words.filter((w) => isStudied(w.id)).length;
    const total = stages.reduce((a, s) => a + s.length, 0);
    const pct = Math.round((correct / total) * 100);
    const stageLine = stages.length > 1
      ? `Stage 1: ${stageScoreRef.current[0]}/${words.length} · Stage 2: ${stageScoreRef.current[1]}/${words.length} · `
      : "";
    return (
      <div className="test-card" style={{ textAlign: "center" }}>
        <div className="test-eyebrow">Test complete</div>
        <div className="res-grade">
          {correct}<span style={{ fontSize: 24, color: "var(--ink-3)" }}>/{total}</span>
        </div>
        <div className="res-sub">{stageLine}{pct}%</div>
        <div className="res-sub" style={{ marginTop: 14 }}>
          <b>{learned} / {words.length}</b> words learned in this unit.
        </div>
        <div style={{ marginTop: 24, display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
          <button className="btn btn-primary" onClick={() => { activeRef.current = false; setPhase("intro"); }}>Try another mode</button>
          <a className="btn btn-ghost" href="/library">Back to Library</a>
        </div>
      </div>
    );
  }

  /* ---------- question (fullscreen) ---------- */
  const q = stages[si][qi];
  return (
    <>
      {q.mode === "type" ? (
        <TypeQ key={`${si}-${qi}`} q={q} hdr={stageHdr} pct={Math.round((qi / totalThis) * 100)} isLast={isLastQ} onAnswer={onAnswer} onNext={nextQ} />
      ) : (
        <ChoiceQ key={`${si}-${qi}`} q={q} hdr={stageHdr} pct={Math.round((qi / totalThis) * 100)} isLast={isLastQ} onAnswer={onAnswer} onNext={nextQ} />
      )}
      <div className={`cheat${cheat ? " show" : ""}`}>
        <div className="box">
          <div className="x">⚠️</div>
          <h3>Don&apos;t leave the test</h3>
          <p>Leaving the page during a test isn&apos;t allowed. <b>−5 points</b> and the test will restart.</p>
          <button className="btn btn-primary" style={{ marginTop: 18 }} onClick={() => { setCheat(false); startTest(); }}>
            Restart test
          </button>
        </div>
      </div>
    </>
  );
}

function ChoiceQ({ q, hdr, pct, isLast, onAnswer, onNext }: {
  q: TQ; hdr: string; pct: number; isLast: boolean;
  onAnswer: (ok: boolean, w: Word) => void; onNext: () => void;
}) {
  const [chosen, setChosen] = useState<string | null>(null);
  const isWord = q.mode === "word";
  const isListen = q.mode === "listen";
  const ok = chosen === q.w.id;

  function pick(id: string) {
    if (chosen) return;
    setChosen(id);
    onAnswer(id === q.w.id, q.w);
  }

  return (
    <div className="test-card">
      <div className="q-stage">{hdr}</div>
      <div className="q-bar"><i style={{ width: `${pct}%` }} /></div>
      {isListen ? (
        <>
          <div className="q-prompt audio">
            <SpeakBtn word={q.w.word} className="q-audio" size={20}> Play word</SpeakBtn>
          </div>
          <div className="q-sub">Listen, then choose the meaning</div>
        </>
      ) : isWord ? (
        <>
          <div className="q-prompt def">{q.w.en}</div>
          <div className="q-sub">Which word matches this meaning?</div>
        </>
      ) : (
        <>
          <div className="q-prompt">{q.w.word}</div>
          <div className="q-sub">Choose the correct meaning</div>
        </>
      )}
      <div className="q-opts">
        {q.opts.map((o) => {
          let cls = `q-opt${isWord ? "" : " def-opt"}`;
          if (chosen) {
            if (o.id === q.w.id) cls += " correct";
            else if (o.id === chosen) cls += " wrong";
            else cls += " dim";
          }
          return (
            <button key={o.id} className={cls} onClick={() => pick(o.id)}>
              {isWord ? o.word : o.en}
            </button>
          );
        })}
      </div>
      <div className="q-foot">
        <span className={`q-feedback${chosen ? (ok ? " ok" : " no") : ""}`}>
          {chosen ? (ok ? "Correct ✓" : `Answer: ${isWord ? q.w.word : q.w.en}`) : ""}
        </span>
        {chosen && (
          <button className="btn btn-ghost" onClick={onNext}>
            {isLast ? "See results" : "Next"} <span className="ar">→</span>
          </button>
        )}
      </div>
    </div>
  );
}

function TypeQ({ q, hdr, pct, isLast, onAnswer, onNext }: {
  q: TQ; hdr: string; pct: number; isLast: boolean;
  onAnswer: (ok: boolean, w: Word) => void; onNext: () => void;
}) {
  const [val, setVal] = useState("");
  const [answered, setAnswered] = useState<null | { ok: boolean }>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { const t = setTimeout(() => inputRef.current?.focus(), 60); return () => clearTimeout(t); }, []);

  function finish(reveal: boolean) {
    if (answered) return;
    const ok = !reveal && norm(val) === norm(q.w.word);
    setAnswered({ ok });
    onAnswer(ok, q.w);
  }

  return (
    <div className="test-card">
      <div className="q-stage">{hdr}</div>
      <div className="q-bar"><i style={{ width: `${pct}%` }} /></div>
      <div className="q-prompt def">{q.w.en}</div>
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
          {answered ? (answered.ok ? "Correct ✓" : `Answer: ${q.w.word}`) : ""}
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

/* ===================== write your own sentences ===================== */
type SnSentence = {
  i: number; text: string; ok: boolean; uses_word: boolean; right_sense: boolean;
  corrected: string; note_en: string; note_uz: string;
};
type SnWord = { word: string; sentences: SnSentence[] };
type SnReport = {
  score: number; results: SnWord[];
  focus_en: string; focus_uz: string; praise_en: string; praise_uz: string;
  at?: number;
};

/* does the sentence contain the word, allowing the endings a learner adds?
   This is only a nudge on screen — Gemini is the one that actually decides. */
function looksLikeUse(sentence: string, word: string): boolean {
  const s = " " + sentence.toLowerCase().replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ") + " ";
  const w = word.toLowerCase().trim();
  if (!w) return true;
  if (s.includes(" " + w + " ")) return true;
  /* a phrasal entry counts if its first word is there */
  const head = w.split(/\s+/)[0];
  const stem = head.length > 4 ? head.slice(0, head.length - 1) : head;
  return new RegExp("\\s" + stem.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "[a-z']{0,4}\\s").test(s);
}

const ERRS: Record<string, string> = {
  daily_limit: "Today's checks are used up. Come back tomorrow, or go Pro for more.",
  too_few: "Every word needs at least two sentences.",
  auth: "Sign in again and your sentences will still be here.",
  no_key: "The tutor is offline right now. Your sentences are saved.",
  check_failed: "The tutor could not answer. Your sentences are saved — try again in a minute.",
};

function SentenceView({
  words, unitId, bookId, level, active, onFsChange,
}: {
  words: Word[]; unitId: string; bookId: string; level: string;
  active: boolean; onFsChange: (fs: boolean) => void;
}) {
  const { addXp } = useVocab();
  const [phase, setPhase] = useState<"intro" | "write" | "result">("intro");
  const [drafts, setDrafts] = useState<Record<string, string[]>>({});
  const [idx, setIdx] = useState(0);
  const [report, setReport] = useState<SnReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [doneBadge, setDoneBadge] = useState(false);
  const boxRef = useRef<HTMLTextAreaElement | null>(null);

  /* the box grows with the sentence, so nothing the learner wrote is hidden */
  const grow = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.min(200, Math.max(48, el.scrollHeight)) + "px";
  };

  useEffect(() => { onFsChange(phase === "write"); }, [phase, onFsChange]);

  /* drafts and the last report survive a reload, and a switch of unit */
  useEffect(() => {
    setDrafts(sentDrafts(unitId));
    setReport(sentReport<SnReport>(unitId));
    setDoneBadge(isSentDone(unitId));
    setPhase("intro"); setIdx(0); setErr("");
  }, [unitId]);

  const save = useCallback((next: Record<string, string[]>) => {
    setDrafts(next); setSentDrafts(unitId, next);
  }, [unitId]);

  const slotsOf = useCallback((id: string) => {
    const d = drafts[id];
    if (d && d.length >= MIN_SENTENCES) return d;
    const out = (d || []).slice();
    while (out.length < MIN_SENTENCES) out.push("");
    return out;
  }, [drafts]);

  const filled = useCallback((id: string) =>
    (drafts[id] || []).filter((s) => s.trim().length > 1).length, [drafts]);
  const wordReady = useCallback((id: string) => filled(id) >= MIN_SENTENCES, [filled]);

  const readyCount = words.filter((w) => wordReady(w.id)).length;
  const allReady = readyCount === words.length;

  /* leaving the view mid-way keeps the drafts but drops the full screen */
  useEffect(() => { if (!active && phase === "write") setPhase("intro"); }, [active, phase]);
  useEffect(() => {
    if (phase !== "write") return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); setPhase("intro"); } };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [phase]);

  function start(at = 0) {
    setErr(""); setIdx(at); setPhase("write");
    window.scrollTo(0, 0);
    setTimeout(() => boxRef.current?.focus(), 60);
  }

  function setSlot(id: string, si: number, v: string) {
    const cur = slotsOf(id).slice();
    cur[si] = v;
    save({ ...drafts, [id]: cur });
  }
  function addSlot(id: string) {
    const cur = slotsOf(id).slice();
    if (cur.length >= MAX_SENTENCES) return;
    cur.push("");
    save({ ...drafts, [id]: cur });
  }

  async function check() {
    if (busy) return;
    setBusy(true); setErr("");
    const items = words.map((w) => ({
      word: w.word, pos: w.pos, en: w.en, uz: w.uz,
      sentences: (drafts[w.id] || []).map((s) => s.trim()).filter((s) => s.length > 1),
    }));
    const { data, error } = await invokeEdge<SnReport & { ok?: boolean; error?: string }>(
      "sentence_check", { bookId, unitId, level, items },
    );
    setBusy(false);
    if (error || !data || !Array.isArray((data as SnReport).results)) {
      const key = String(error || (data as { error?: string })?.error || "");
      setErr(ERRS[key] || ERRS[key.replace(/\s.*$/, "")] || "Something went wrong. Your sentences are saved — try again.");
      return;
    }
    const rep: SnReport = { ...(data as SnReport), at: Date.now() };
    setReport(rep); setSentReport(unitId, rep);
    if (!isSentDone(unitId)) { markSentDone(unitId); addXp(15); }
    setDoneBadge(true);
    setPhase("result");
    window.scrollTo(0, 0);
  }

  /* ---------- intro ---------- */
  if (phase === "intro") {
    const started = readyCount > 0;
    return (
      <div className="sn-card">
        <div className="sn-eyebrow">Your own sentences{doneBadge ? " · checked ✓" : ""}</div>
        <h2>Write your own sentences</h2>
        <p>
          A word is yours only when you can use it. For every new word in this unit you write{" "}
          <b>at least {MIN_SENTENCES} sentences of your own</b> — not the example from the book.
          When the whole unit is written, Flamona AI reads all of them and answers with what
          works, the smallest fix for what doesn&rsquo;t, and one thing to practise next.
        </p>
        <div className="sn-bar" style={{ marginTop: 20 }}>
          <i style={{ width: `${Math.round((readyCount / Math.max(1, words.length)) * 100)}%` }} />
        </div>
        <div className="sn-top">
          <span>{readyCount} / {words.length} words written</span>
          <span>{words.length * MIN_SENTENCES} sentences minimum</span>
        </div>
        <div className="sn-dots">
          {words.map((w, i) => (
            <span
              key={w.id}
              className={`sn-dot${wordReady(w.id) ? " fill" : ""}`}
              title={w.word}
              onClick={() => start(i)}
            />
          ))}
        </div>
        <div className="sn-hint">
          Nothing is lost if you stop: every sentence is kept on this device until you check it.
        </div>
        {err && <div className="sn-hint warn">{err}</div>}
        <div className="sn-btn-row">
          <button className="btn btn-primary btn-lg" onClick={() => start(words.findIndex((w) => !wordReady(w.id)) >= 0 ? words.findIndex((w) => !wordReady(w.id)) : 0)}>
            {started ? "Continue writing" : "Start writing"} <span className="ar">→</span>
          </button>
          {allReady && (
            <button className="btn btn-ghost btn-lg" onClick={check} disabled={busy}>
              {busy ? "Flamona AI is reading…" : "Check with Flamona AI"}
            </button>
          )}
          {report && !busy && (
            <button className="btn btn-ghost btn-lg" onClick={() => setPhase("result")}>See the last report</button>
          )}
        </div>
      </div>
    );
  }

  /* ---------- the report ---------- */
  if (phase === "result" && report) {
    const total = report.results.reduce((n, r) => n + r.sentences.length, 0);
    const good = report.results.reduce((n, r) => n + r.sentences.filter((s) => s.ok).length, 0);
    const firstBad = words.findIndex((w) => {
      const r = report.results.find((x) => x.word.toLowerCase() === w.word.toLowerCase());
      return !!r && r.sentences.some((s) => !s.ok);
    });
    return (
      <div className="sn-card">
        <div className="sn-eyebrow">Flamona AI · your sentences</div>
        <div className="sn-score">
          <b>{report.score}%</b>
          <span>{good} of {total} sentences work<br />{report.results.length} words</span>
        </div>
        {(report.praise_en || report.praise_uz) && (
          <div className="sn-note">
            <span className="lbl">What you did well</span>
            {report.praise_en && <p>{report.praise_en}</p>}
            {report.praise_uz && <div className="uz">{report.praise_uz}</div>}
          </div>
        )}
        {(report.focus_en || report.focus_uz) && (
          <div className="sn-note">
            <span className="lbl">Practise next</span>
            {report.focus_en && <p>{report.focus_en}</p>}
            {report.focus_uz && <div className="uz">{report.focus_uz}</div>}
          </div>
        )}
        <div className="sn-res">
          {report.results.map((r) => {
            const bad = r.sentences.filter((s) => !s.ok).length;
            return (
              <div className="sn-res-w" key={r.word}>
                <h4>{r.word}<i>{bad ? `${bad} to fix` : "all good"}</i></h4>
                {r.sentences.map((s) => (
                  <div className={`sn-s ${s.ok ? "ok" : "no"}`} key={s.i}>
                    <span className="mark">{s.ok ? "✓" : "✗"}</span>
                    <span className="txt">{s.text}</span>
                    {!s.ok && s.corrected && s.corrected !== s.text && <div className="sn-fix">{s.corrected}</div>}
                    {(s.note_en || s.note_uz) && (
                      <div className="sn-why">
                        {s.note_en}
                        {s.note_uz && <span className="uz">{s.note_uz}</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
        {err && <div className="sn-hint warn">{err}</div>}
        <div className="sn-btn-row">
          {firstBad >= 0 && (
            <button className="btn btn-primary" onClick={() => start(firstBad)}>Fix them</button>
          )}
          <button className="btn btn-ghost" onClick={check} disabled={busy}>
            {busy ? "Reading…" : "Check again"}
          </button>
          <button className="btn btn-ghost" onClick={() => setPhase("intro")}>Done</button>
        </div>
      </div>
    );
  }

  /* ---------- writing (fullscreen) ---------- */
  const w = words[idx];
  if (!w) return null;
  const slots = slotsOf(w.id);
  const missing = slots.some((s) => s.trim().length > 1 && !looksLikeUse(s, w.word));
  const last = idx === words.length - 1;
  const ready = wordReady(w.id);

  return (
    <div className="sn-card">
      <div className="sn-top">
        <span>Your own sentences</span>
        <span style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {idx + 1} / {words.length}
          <button className="sn-exit" onClick={() => setPhase("intro")}>Esc · exit</button>
        </span>
      </div>
      <div className="sn-bar"><i style={{ width: `${Math.round(((idx + (ready ? 1 : 0)) / words.length) * 100)}%` }} /></div>

      <div className="sn-word">{w.word}</div>
      {w.pos && <div className="sn-pos">{w.pos}</div>}
      <div className="sn-mean"><b>{w.en}</b>{w.uz ? ` — ${w.uz}` : ""}</div>
      {w.exEn && (
        <div className="sn-ex">
          <span className="sn-ex-lbl">The book&rsquo;s example — yours must be different</span>
          <p><ExBold text={w.exEn} word={w.word} /></p>
        </div>
      )}

      <div className="sn-slots">
        {slots.map((s, si) => (
          <div className={`sn-slot${s.trim().length > 1 ? " done" : ""}`} key={si}>
            <span className="sn-n">{si + 1}</span>
            <textarea
              ref={(el) => { if (si === 0) boxRef.current = el; grow(el); }}
              className="sn-in"
              rows={1}
              value={s}
              placeholder={si === 0 ? `Write a sentence with “${w.word}”…` : "One more of your own…"}
              onChange={(e) => { grow(e.currentTarget); setSlot(w.id, si, e.target.value); }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  if (si + 1 < slots.length) {
                    const nx = e.currentTarget.closest(".sn-slots")?.querySelectorAll("textarea")[si + 1] as HTMLTextAreaElement | undefined;
                    nx?.focus();
                  } else if (slots.length < MAX_SENTENCES) addSlot(w.id);
                }
              }}
            />
          </div>
        ))}
        {slots.length < MAX_SENTENCES && (
          <button className="sn-add" onClick={() => addSlot(w.id)}>+ one more sentence</button>
        )}
      </div>

      <div className={`sn-hint${missing ? " warn" : ""}`}>
        {missing
          ? `One of your sentences does not seem to use “${w.word}”. Use the word itself.`
          : `At least ${MIN_SENTENCES} sentences, in your own words. Short and true beats long and copied.`}
      </div>
      {err && <div className="sn-hint warn">{err}</div>}

      <div className="sn-foot">
        <button className="btn btn-ghost" disabled={idx === 0} onClick={() => { setIdx(idx - 1); window.scrollTo(0, 0); }}>
          ← Back
        </button>
        {last ? (
          <button className="btn btn-primary" disabled={!allReady || busy} onClick={check}>
            {busy ? "Flamona AI is reading…" : allReady ? "Check all with Flamona AI" : `${words.length - readyCount} words left`}
          </button>
        ) : (
          <button className="btn btn-primary" disabled={!ready} onClick={() => { setIdx(idx + 1); window.scrollTo(0, 0); setTimeout(() => boxRef.current?.focus(), 50); }}>
            {ready ? "Next word →" : `${MIN_SENTENCES - filled(w.id)} more to go`}
          </button>
        )}
      </div>
      <div className="sn-dots">
        {words.map((x, i) => (
          <span
            key={x.id}
            className={`sn-dot${wordReady(x.id) ? " fill" : ""}${i === idx ? " here" : ""}`}
            title={x.word}
            onClick={() => { setIdx(i); window.scrollTo(0, 0); }}
          />
        ))}
      </div>
    </div>
  );
}

/* =============================== page shell =============================== */
function StudyUnit({ bk, unit }: { bk: Book; unit: Unit }) {
  const router = useRouter();
  const { isStudied } = useVocab();
  const words = unit.words;

  const [view, setView] = useState<ViewName>("list");
  /* fullscreen states owned by the children; the shell only tracks which view
     is active — legacy body.test-fs / write-fs hid the sidebar, and here the
     child views render fixed overlays that cover it. */
  const [writeFs, setWriteFs] = useState(false);
  const [sentFs, setSentFs] = useState(false);
  const [testFs, setTestFs] = useState(false);

  useEffect(() => { lsSet("vw_last_unit", unit.id); }, [unit.id]);

  const learned = words.filter((w) => isStudied(w.id)).length;
  const pct = Math.round((learned / words.length) * 100);

  function goUnit(uid: string) {
    if (uid !== unit.id) router.push(`/study?book=${bk.id}&unit=${uid}`);
  }

  /* legacy sidebar → ModuleShell sections: Learn / Practice nav, then the
     unit switcher with ✓ for finished units and done/total counts. The rich
     unit-progress card (bar + %) rides in the sidebar foot, where ModuleShell
     accepts free markup. */
  const ic = (g: React.ReactNode) => (
    <span className="inline-flex w-5 justify-center text-[15px] leading-none">{g}</span>
  );
  const navItems: { nav: ViewName; label: string; icon: React.ReactNode; group: "learn" | "practice" }[] = [
    { nav: "list", label: "Word list", icon: ic("▤"), group: "learn" },
    { nav: "flash", label: "Flashcards", icon: ic("❐"), group: "learn" },
    {
      nav: "write", label: "Writing", group: "practice",
      icon: ic(
        <svg viewBox="0 0 24 24" width={15} height={15} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 20h9" /><path d="M16.6 3.4a2.1 2.1 0 0 1 3 3L7.2 18.8 3 20l1.2-4.2Z" />
        </svg>
      ),
    },
    {
      nav: "sentence", label: "Your own sentences", group: "practice",
      icon: ic(
        <svg viewBox="0 0 24 24" width={15} height={15} fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 6h16" /><path d="M4 11h16" /><path d="M4 16h9" /><path d="M17.5 15.5v5" /><path d="M15 18h5" />
        </svg>
      ),
    },
    { nav: "test", label: "Take the test", icon: ic("✓"), group: "practice" },
  ];
  const navSection = (group: "learn" | "practice") =>
    navItems.filter((n) => n.group === group).map((n) => ({
      key: n.nav, label: n.label, icon: n.icon,
      active: view === n.nav,
      onClick: () => setView(n.nav),
    }));
  const sections: ModuleSideSection[] = [
    { label: "Learn", items: navSection("learn") },
    { label: "Practice", items: navSection("practice") },
    {
      label: "Units in this book",
      items: bk.units.map((u) => {
        const done = u.words.filter((w) => isStudied(w.id)).length;
        const full = done === u.words.length;
        const cur = u.id === unit.id;
        return {
          key: u.id,
          label: u.subtitle || `Unit ${u.n}`,
          icon: (
            <span className={`font-mono text-[10px] w-[22px] flex-none ${cur ? "" : full ? "text-ink" : "text-ink-4"}`}>
              {full ? "✓" : pad2(u.n)}
            </span>
          ),
          count: `${done}/${u.words.length}`,
          active: cur,
          onClick: () => goUnit(u.id),
        };
      }),
    },
  ];

  const foot = (
    <>
      <div className="sb-unit">
        <div className="sb-unit-n">Unit {pad2(unit.n)}</div>
        <div className="sb-unit-name">{unit.subtitle || "—"}</div>
        <div className="sb-prog">
          <div className="sb-bar"><i style={{ width: `${pct}%` }} /></div>
          <span>{pct}%</span>
        </div>
      </div>
    </>
  );

  const pool = useMemo(() => bk.units.reduce<Word[]>((a, u) => a.concat(u.words), []), [bk]);

  return (
    <ModuleShell title="Study" storageKey="vw_sb" sections={sections} foot={foot}>
      <style>{CSS}</style>
      <main className="study-main">
        <div className="content-inner">
          <section className={`view${view !== "list" ? " hide" : ""}`} id="viewList">
            <div className="su-words">
              {words.map((w, i) => <WCard key={w.id} w={w} i={i} known={isStudied(w.id)} />)}
            </div>
          </section>
          <section className={`view${view !== "flash" ? " hide" : ""}`} id="viewFlash">
            <FlashView words={words} active={view === "flash"} />
          </section>
          <section className={`view${view !== "write" ? " hide" : ""}${writeFs ? " fs" : ""}`} id="viewWrite">
            <WriteView words={words} unitId={unit.id} active={view === "write"} onFsChange={setWriteFs} />
          </section>
          <section className={`view${view !== "sentence" ? " hide" : ""}${sentFs ? " fs" : ""}`} id="viewSentence">
            <SentenceView
              words={words} unitId={unit.id} bookId={bk.id} level={bk.level || ""}
              active={view === "sentence"} onFsChange={setSentFs}
            />
          </section>
          <section className={`view${view !== "test" ? " hide" : ""}${testFs ? " fs" : ""}`} id="viewTest">
            <TestView words={words} pool={pool} unitId={unit.id} active={view === "test"} onFsChange={setTestFs} />
          </section>
        </div>
      </main>
    </ModuleShell>
  );
}

function StudyInner() {
  const params = useSearchParams();
  const [ready, setReady] = useState(false);
  const [unitId, setUnitId] = useState<string | null>(null);
  const [wantBook, setWantBook] = useState<string | null>(null);

  const bookParam = params.get("book");
  const unitParam = params.get("unit");

  /* ?book= wins (legacy activeId()); otherwise the last book opened. Any book
     id is allowed — book1..book4 and satmath load from the `content` edge
     function through useBooks below. */
  useEffect(() => {
    const q = bookParam && /^[a-z0-9-]+$/.test(bookParam) && bookParam !== "dest-b1" ? bookParam : null;
    setWantBook(q || lsGet("vw_book") || "book6");
  }, [bookParam]);

  const neededIds = useMemo(() => (wantBook ? [wantBook] : []), [wantBook]);
  const { books, pending, version } = useBooks(neededIds);
  const loaded = wantBook ? books[wantBook] : undefined;

  /* legacy: ?book= in the URL sticks (VW.setBook persisted 'vw_book') —
     only once the book actually resolves. */
  useEffect(() => {
    if (bookParam && books[bookParam]) { lsSet("vw_book", bookParam); lsSet("vw_active", bookParam); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookParam, version, pending]);

  useEffect(() => {
    let req = unitParam;
    if (!req) req = lsGet("vw_last_unit");
    setUnitId(req);
    setReady(true);
  }, [unitParam]);

  /* wait for the requested book while the loader works (server books) */
  if (!ready || !wantBook || (!loaded && pending))
    return <main className="wrap py-8 lg:py-10"><div className="label animate-pulse">Loading…</div></main>;

  /* loader finished and the book still isn't there → default book (legacy) */
  const bk = loaded || book();

  let idx = bk.units.findIndex((u) => u.id === unitId);
  if (idx < 0) idx = 0;
  const unit = bk.units[idx];

  return <StudyUnit key={`${bk.id}:${unit.id}`} bk={bk} unit={unit} />;
}

export default function StudyPage() {
  return (
    <Suspense fallback={<main className="wrap py-8 lg:py-10"><div className="label animate-pulse">Loading…</div></main>}>
      <StudyInner />
    </Suspense>
  );
}
