"use client";
/* Writing — the module. Runs its own shell (WriteShell), like Listening and
   Articles: Today / Topics / Random topic / My writings / Mistakes & growth.

   The heart of it is the sheet: a page of paper on a desk, the prompt as a
   heading, a wide margin, a toolbar with font, size, a clock, autosave and
   focus mode. Write 40–80 words, hand it to Flamona. Back comes the text with
   every slip marked in place (tap one for the rule in Uzbek), ONE focus rule
   for today with a two-gap drill, one sentence upgraded, and a kind word.
   Retype the corrected text and the XP is yours. No emoji anywhere. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useVocab } from "@/lib/store";
import { useT, useLang } from "@/lib/i18n";
import LevelAsk, { useLevel, type Band } from "@/components/LevelAsk";
import { sfx } from "@/lib/sfx";
import { Flame, Check, Refresh, ChevronRight, ChevronLeft, Clock, X, Star } from "@/components/Icons";
import WriteShell, { type WriteView } from "@/components/write/WriteShell";
import Samples from "@/components/write/Samples";
import { SAMPLES } from "@/lib/samples";
import {
  TOPICS, TYPE_LABEL, pickPrompts, daySeed, readInterests, saveInterests, readDraft, saveDraft, draftPrompt,
  promptPool, randomPrompt, customPrompt, topicOf,
  fetchStats, checkText, markRetyped, fetchEntry, wordCount, markUp, similarity,
  type Prompt, type Entry, type Stats, type ErrType,
} from "@/lib/write";

const CSS = `
  .wr-head { display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; margin-bottom: 18px; }
  .wr-head h1 { font-family: var(--font-display); font-size: clamp(30px, 4.5vw, 46px); font-weight: 600; letter-spacing: -.03em; line-height: 1; margin: 12px 0 0; }
  .wr-head p { margin: 12px 0 0; color: var(--ink-2); font-size: 15px; max-width: 56ch; line-height: 1.6; font-weight: 300; }
  .wr-grow { flex: 1; }
  .wr-chips { display: flex; gap: 8px; flex-wrap: wrap; }
  .wr-chip { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line-strong); border-radius: 100px; padding: 7px 12px; font-size: 12.5px; font-weight: 600; color: var(--ink-2); background: var(--paper); }
  .wr-chip b { font-family: var(--font-display); font-size: 16px; color: var(--ink); }
  .wr-chip.hot { border-color: var(--ink); color: var(--ink); }

  .wr-sec { font-family: var(--font-mono); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); margin: 24px 0 10px; display: flex; align-items: center; gap: 10px; }
  .wr-sec .ln { flex: 1; height: 1px; background: var(--line); }
  .wr-link { display: inline-flex; align-items: center; gap: 6px; border: none; background: none; color: var(--ink-3); font-size: 12px; cursor: pointer; font-family: inherit; padding: 4px 0; text-transform: none; letter-spacing: 0; }
  .wr-link:hover { color: var(--ink); }

  /* prompt cards */
  .wr-cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  @media (max-width: 860px) { .wr-cards { grid-template-columns: 1fr; } }
  .wr-card { text-align: left; border: 1px solid var(--line); border-radius: 18px; padding: 16px 16px 14px; background: var(--paper); cursor: pointer; font-family: inherit; color: inherit; display: flex; flex-direction: column; gap: 10px; transition: border-color .15s, transform .15s; }
  .wr-card:hover { border-color: var(--ink); transform: translateY(-2px); }
  .wr-card.on { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
  .wr-card .tp { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .wr-card .en { font-family: var(--font-display); font-size: 16.5px; font-weight: 600; letter-spacing: -.01em; line-height: 1.3; }
  .wr-card .uz { font-size: 12.5px; color: var(--ink-3); line-height: 1.5; }

  /* own topic */
  .wr-own { display: flex; gap: 8px; align-items: stretch; margin-top: 12px; }
  .wr-own input { flex: 1; min-width: 0; border: 1px solid var(--line-strong); border-radius: 14px; padding: 12px 16px; font: 15px var(--font-sans); background: var(--paper); color: var(--ink); outline: none; }
  .wr-own input:focus { border-color: var(--ink); }

  /* buttons */
  .wr-btn { display: inline-flex; align-items: center; gap: 8px; border: 1px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px; padding: 10px 18px; font-size: 13.5px; font-weight: 600; cursor: pointer; font-family: inherit; transition: opacity .15s, transform .15s; white-space: nowrap; }
  .wr-btn:disabled { opacity: .35; cursor: default; }
  .wr-btn.ghost { background: var(--paper); color: var(--ink); }
  .wr-btn:not(:disabled):hover { transform: translateY(-1px); }
  .wr-hint { font-size: 12.5px; color: var(--ink-3); }
  .wr-err { margin: 12px auto 0; max-width: 800px; border: 1px solid var(--bad); color: var(--bad); border-radius: 12px; padding: 10px 14px; font-size: 13px; }
  .wr-wait { display: flex; align-items: center; gap: 12px; padding: 22px 26px; border: 1px dashed var(--line-strong); border-radius: 18px; margin: 16px auto 0; max-width: 800px; color: var(--ink-2); font-size: 14px; background: var(--paper); }
  .wr-wait i { width: 18px; height: 18px; border: 2px solid var(--line-strong); border-top-color: var(--ink); border-radius: 50%; animation: wrspin .8s linear infinite; flex: none; }
  @keyframes wrspin { to { transform: rotate(360deg); } }

  /* ---------- the sheet ---------- */
  .ws-desk { margin-top: 0; background: var(--paper-2); border: 1px solid var(--line); border-radius: 24px; padding: 16px 16px 44px; }
  .ws-desk.focus { position: fixed; inset: 0; z-index: 70; border-radius: 0; margin: 0; overflow: auto; padding: 22px clamp(12px, 4vw, 48px) 70px; border: none; }
  .ws-top { max-width: 800px; margin: 0 auto 10px; display: flex; align-items: center; gap: 12px; padding: 0 4px; }
  .ws-bar { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; gap: 4px; flex-wrap: wrap; background: var(--paper); border: 1px solid var(--line-strong); border-radius: 14px; padding: 6px 8px; margin: 0 auto 20px; max-width: 800px; box-shadow: 0 8px 24px -18px rgba(0,0,0,.4); }
  .ws-desk.focus .ws-bar { top: 8px; }
  .ws-bar .grp { display: flex; align-items: center; gap: 2px; padding: 0 6px; border-right: 1px solid var(--line); }
  .ws-bar .grp:last-of-type { border-right: none; }
  .ws-bar .tb { border: none; background: none; color: var(--ink-2); font-family: inherit; font-size: 12.5px; font-weight: 600; padding: 6px 9px; border-radius: 8px; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
  .ws-bar .tb:hover { background: var(--paper-2); color: var(--ink); }
  .ws-bar .tb.on { background: var(--ink); color: var(--inv); }
  .ws-bar .tb.serif { font-family: var(--font-display); }
  .ws-bar .st { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .06em; color: var(--ink-3); padding: 0 8px; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
  .ws-bar .st b { color: var(--ink); font-weight: 600; }
  .ws-bar .st.ok b { color: var(--good); }
  .ws-bar .go { margin-left: auto; padding: 8px 16px; font-size: 13px; }
  .ws-page { width: min(100%, 800px); margin: 0 auto; background: var(--paper); border: 1px solid var(--line); border-radius: 3px; box-shadow: 0 1px 0 var(--line), 0 34px 70px -34px rgba(0,0,0,.5); padding: clamp(40px, 7vw, 76px) clamp(22px, 8vw, 84px) clamp(64px, 8vw, 92px); min-height: 1060px; position: relative; --ws-fs: 17px; --ws-ff: var(--font-sans); }
  .ws-page.serif { --ws-ff: var(--font-display); }
  .ws-page.s1 { --ws-fs: 15.5px; } .ws-page.s3 { --ws-fs: 19px; }
  .ws-page .kick { font-family: var(--font-mono); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); display: flex; gap: 10px; flex-wrap: wrap; }
  .ws-page .ttl { font-family: var(--font-display); font-size: clamp(22px, 3vw, 28px); font-weight: 600; letter-spacing: -.02em; line-height: 1.25; margin: 10px 0 0; }
  .ws-page .uz { margin-top: 8px; font-size: 13px; color: var(--ink-3); line-height: 1.55; }
  .ws-page .rule { height: 1px; background: var(--ink); opacity: .85; margin: 20px 0 26px; }
  .ws-page textarea { display: block; width: 100%; border: none; outline: none; resize: none; overflow: hidden; background: transparent; color: var(--ink); font-family: var(--ws-ff); font-size: var(--ws-fs); line-height: 1.9; min-height: 540px; padding: 0; }
  .ws-page textarea:focus, .ws-page textarea:focus-visible { outline: none; box-shadow: none; }
  .ws-page textarea::placeholder { color: var(--ink-4); }
  .ws-page .pfoot { position: absolute; left: 0; right: 0; bottom: 26px; text-align: center; font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; color: var(--ink-4); }
  .ws-page .corner { position: absolute; width: 14px; height: 14px; border-color: var(--line-strong); border-style: solid; border-width: 0; opacity: .9; }
  .ws-page .c1 { top: 18px; left: 18px; border-top-width: 1px; border-left-width: 1px; }
  .ws-page .c2 { top: 18px; right: 18px; border-top-width: 1px; border-right-width: 1px; }
  .ws-page .c3 { bottom: 18px; left: 18px; border-bottom-width: 1px; border-left-width: 1px; }
  .ws-page .c4 { bottom: 18px; right: 18px; border-bottom-width: 1px; border-right-width: 1px; }
  .ws-under { max-width: 800px; margin: 14px auto 0; display: flex; gap: 14px; flex-wrap: wrap; align-items: center; font-size: 12.5px; color: var(--ink-3); }

  /* random overlay */
  .wr-rand { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 24px; background: color-mix(in srgb, var(--paper) 92%, transparent); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
  .wr-rand .in { max-width: 760px; text-align: center; }
  .wr-rand .lab { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 22px; }
  .wr-rand .big { font-family: var(--font-display); font-size: clamp(26px, 5vw, 48px); font-weight: 600; letter-spacing: -.02em; line-height: 1.15; }
  .wr-rand .big.spin { opacity: .55; }
  .wr-rand .tp { margin-top: 16px; font-family: var(--font-mono); font-size: 11px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .wr-rand .uz { margin-top: 14px; font-size: 14.5px; color: var(--ink-2); }
  .wr-rand .acts { margin-top: 26px; display: flex; gap: 10px; justify-content: center; flex-wrap: wrap; }

  /* topics */
  .wr-int { display: flex; gap: 8px; flex-wrap: wrap; margin: 6px 0 6px; }
  .wr-int button { border: 1px solid var(--line); background: var(--paper); border-radius: 100px; padding: 7px 12px; font-size: 12.5px; cursor: pointer; font-family: inherit; color: var(--ink-2); transition: border-color .15s, background .15s; display: inline-flex; align-items: center; gap: 6px; }
  .wr-int button.on { border-color: var(--ink); background: var(--ink); color: var(--inv); }
  .wr-tgrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
  @media (max-width: 900px) { .wr-tgrid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 560px) { .wr-tgrid { grid-template-columns: 1fr; } }
  .wr-tcard { text-align: left; border: 1px solid var(--line); border-radius: 18px; padding: 16px 16px 14px; background: var(--paper); cursor: pointer; font-family: inherit; color: inherit; display: grid; gap: 6px; transition: border-color .15s, transform .15s; position: relative; }
  .wr-tcard:hover { border-color: var(--ink); transform: translateY(-2px); }
  .wr-tcard.on { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
  .wr-tcard .n { font-family: var(--font-display); font-size: 18px; font-weight: 600; letter-spacing: -.01em; }
  .wr-tcard .e { font-size: 12.5px; color: var(--ink-3); }
  .wr-tcard .c { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); margin-top: 6px; }
  .wr-tcard .fav { position: absolute; top: 12px; right: 12px; color: var(--ink-4); }
  .wr-tcard .fav.on { color: var(--ink); }
  .wr-plist { margin-top: 14px; border: 1px solid var(--line-strong); border-radius: 18px; background: var(--paper); overflow: hidden; }
  .wr-plist .h { display: flex; align-items: center; gap: 10px; padding: 12px 16px; border-bottom: 1px solid var(--line); font-family: var(--font-display); font-weight: 600; font-size: 16px; }
  .wr-plist .h .wr-link { margin-left: auto; }
  .wr-prow { display: grid; grid-template-columns: 1fr auto; gap: 12px; align-items: center; width: 100%; text-align: left; border: none; border-bottom: 1px solid var(--line); background: none; padding: 12px 16px; cursor: pointer; font-family: inherit; color: inherit; }
  .wr-prow:last-child { border-bottom: none; }
  .wr-prow:hover { background: var(--paper-2); }
  .wr-prow .en { font-size: 15px; font-weight: 600; line-height: 1.35; }
  .wr-prow .uz { font-size: 12.5px; color: var(--ink-3); margin-top: 3px; }
  .wr-prow .lv { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; color: var(--ink-4); }

  /* result */
  .wr-res { margin: 8px auto 0; display: grid; gap: 14px; max-width: 860px; width: 100%; }
  .wr-res .wr-crumb { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 0 4px 4px; }
  .wr-res .wr-crumb .k { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .13em; text-transform: uppercase; color: var(--ink-3); }
  .wr-score { display: grid; grid-template-columns: auto 1fr auto; gap: 18px; align-items: center; background: var(--ink); color: var(--inv); border-radius: 20px; padding: 18px 22px; }
  .wr-ring { position: relative; width: 84px; height: 84px; display: grid; place-items: center; }
  .wr-ring svg { position: absolute; inset: 0; transform: rotate(-90deg); }
  .wr-ring b { font-family: var(--font-display); font-size: 26px; font-weight: 700; letter-spacing: -.02em; }
  .wr-ring small { position: absolute; bottom: 12px; font-family: var(--font-mono); font-size: 8.5px; letter-spacing: .1em; opacity: .7; }
  .wr-score .t { font-family: var(--font-display); font-size: 19px; font-weight: 600; line-height: 1.3; }
  .wr-score .p { margin-top: 6px; font-size: 13.5px; opacity: .85; line-height: 1.55; }
  .wr-score .m { margin-top: 8px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; opacity: .6; }
  .wr-uz { align-self: start; border: 1px solid rgba(255,255,255,.35); background: transparent; color: var(--inv); border-radius: 100px; padding: 5px 11px; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .12em; cursor: pointer; opacity: .8; }
  .wr-uz:hover, .wr-uz.on { opacity: 1; background: var(--inv); color: var(--ink); border-color: var(--inv); }
  .wr-box { border: 1px solid var(--line); border-radius: 18px; padding: 16px 18px; background: var(--paper); }
  .wr-box h3 { margin: 0 0 10px; font-family: var(--font-display); font-size: 16px; font-weight: 700; letter-spacing: -.01em; display: flex; align-items: center; gap: 10px; }
  .wr-box h3 .n { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); font-weight: 500; }
  .wr-text { font-size: 15.5px; line-height: 1.8; }
  .wr-mark { position: relative; background: color-mix(in srgb, var(--bad) 12%, transparent); border-bottom: 2px solid var(--bad); border-radius: 3px; padding: 0 2px; cursor: pointer; }
  .wr-mark.open { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .wr-fix { margin-top: 12px; border: 1px solid var(--ink); border-radius: 14px; padding: 12px 14px; font-size: 13.5px; line-height: 1.55; display: grid; gap: 6px; }
  .wr-fix .row { display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap; }
  .wr-fix .bad { text-decoration: line-through; color: var(--ink-3); }
  .wr-fix .good { font-weight: 700; }
  .wr-fix .ty { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .wr-fix .rule { color: var(--ink-2); }
  .wr-list { display: grid; gap: 8px; margin-top: 6px; }
  .wr-item { display: grid; grid-template-columns: auto 1fr; gap: 10px 12px; align-items: baseline; padding: 10px 12px; border: 1px solid var(--line); border-radius: 12px; font-size: 13.5px; }
  .wr-item .ty { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); white-space: nowrap; padding-top: 3px; }
  .wr-item .bad { text-decoration: line-through; color: var(--ink-3); }
  .wr-item .good { font-weight: 700; }
  .wr-item .rule { grid-column: 2; color: var(--ink-2); font-size: 12.5px; line-height: 1.5; }
  .wr-corr { white-space: pre-wrap; font-size: 15.5px; line-height: 1.8; }
  .wr-focus { border: 2px solid var(--ink); border-radius: 20px; padding: 18px 20px; background: var(--paper); }
  .wr-focus .k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .wr-focus h3 { margin: 6px 0 8px; font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
  .wr-focus .rule { font-size: 14.5px; line-height: 1.65; color: var(--ink-2); }
  .wr-focus .ex { display: grid; gap: 6px; margin: 12px 0 0; }
  .wr-focus .ex div { display: flex; gap: 10px; align-items: baseline; font-size: 14px; }
  .wr-focus .ex .b { color: var(--bad); text-decoration: line-through; }
  .wr-focus .ex .g { font-weight: 600; }
  .wr-focus .ex i { font-style: normal; font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em; color: var(--ink-4); width: 34px; flex: none; }
  .wr-drill { margin-top: 14px; display: grid; gap: 12px; }
  .wr-drill .how { font-size: 13px; color: var(--ink-2); line-height: 1.55; border-left: 3px solid var(--ink); padding: 4px 12px; margin-bottom: 2px; }
  .wr-drill .how b { font-weight: 600; }
  .wr-drill .row { display: grid; gap: 6px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 12px; }
  .wr-drill .num { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .wr-drill .go { border: 1px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px; padding: 5px 12px; font: 600 12px var(--font-sans); cursor: pointer; }
  .wr-drill .go:disabled { opacity: .35; cursor: default; }
  .wr-drill .no-msg { font-size: 12.5px; color: var(--bad); width: 100%; }
  .wr-drill .q { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 14.5px; line-height: 1.6; }
  .wr-drill input { border: 1.5px dashed var(--line-strong); border-radius: 10px; padding: 6px 10px; font: 14px var(--font-sans); width: 150px; background: var(--paper); color: var(--ink); outline: none; }
  .wr-drill input:focus { border-style: solid; }
  .wr-drill input:focus { border-color: var(--ink); }
  .wr-drill input.ok { border-color: var(--good); color: var(--good); font-weight: 700; }
  .wr-drill input.no { border-color: var(--bad); }
  .wr-drill .hint { font-size: 12px; color: var(--ink-3); width: 100%; }
  .wr-drill .ans { font-size: 12px; color: var(--good); font-weight: 600; width: 100%; display: inline-flex; align-items: center; gap: 5px; }
  .wr-up .row { display: grid; gap: 6px; font-size: 14.5px; line-height: 1.6; }
  .wr-up .row .w { color: var(--ink-3); }
  .wr-up .row .b { font-weight: 600; }
  .wr-up .why { margin-top: 8px; font-size: 12.5px; color: var(--ink-2); }
  .wr-retype textarea { display: block; width: 100%; min-height: 130px; border: 1px solid var(--line-strong); border-radius: 14px; outline: none; resize: vertical; padding: 12px 14px; font: 15px/1.65 var(--font-sans); background: transparent; color: var(--ink); margin-top: 8px; }
  .wr-retype textarea:focus, .wr-retype textarea:focus-visible { border-color: var(--ink); box-shadow: none; }
  .wr-retype .meter { height: 6px; border-radius: 100px; background: var(--line); margin-top: 10px; overflow: hidden; }
  .wr-retype .meter i { display: block; height: 100%; background: var(--ink); transition: width .2s; }
  .wr-retype .meter i.done { background: var(--good); }
  .wr-retype .st { display: flex; justify-content: space-between; align-items: center; margin-top: 8px; font-size: 12.5px; color: var(--ink-3); gap: 10px; flex-wrap: wrap; }
  .wr-done { display: inline-flex; align-items: center; gap: 8px; color: var(--good); font-weight: 700; }
  .wr-next { border-left: 3px solid var(--ink); padding: 6px 14px; color: var(--ink-2); font-size: 14px; line-height: 1.6; }
  .wr-acts { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 4px; }

  /* history + progress */
  .wr-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-bottom: 18px; }
  @media (max-width: 720px) { .wr-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .wr-stat { border: 1px solid var(--line); border-radius: 16px; padding: 14px 16px; background: var(--paper); }
  .wr-stat b { display: block; font-family: var(--font-display); font-size: 28px; font-weight: 700; letter-spacing: -.02em; line-height: 1; }
  .wr-stat span { display: block; margin-top: 6px; font-size: 12px; color: var(--ink-3); }
  .wr-bars { display: grid; gap: 8px; }
  .wr-bar { display: grid; grid-template-columns: 150px 1fr 40px; gap: 10px; align-items: center; font-size: 13px; }
  @media (max-width: 520px) { .wr-bar { grid-template-columns: 110px 1fr 36px; } }
  .wr-bar .tr { height: 8px; border-radius: 100px; background: var(--line); overflow: hidden; }
  .wr-bar .tr i { display: block; height: 100%; background: var(--ink); }
  .wr-bar .v { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); text-align: right; }
  .wr-days { display: flex; gap: 4px; align-items: flex-end; height: 70px; margin-top: 6px; }
  .wr-days div { flex: 1; background: var(--ink); border-radius: 4px 4px 0 0; min-height: 3px; position: relative; }
  .wr-days div span { position: absolute; top: -18px; left: 50%; transform: translateX(-50%); font-family: var(--font-mono); font-size: 9.5px; color: var(--ink-3); white-space: nowrap; }
  .wr-rows { display: grid; gap: 8px; }
  .wr-row { display: grid; grid-template-columns: 82px 1fr auto auto; gap: 12px; align-items: center; border: 1px solid var(--line); border-radius: 14px; padding: 12px 14px; font-size: 13.5px; cursor: pointer; text-align: left; background: var(--paper); color: inherit; font-family: inherit; }
  .wr-row:hover { border-color: var(--ink); }
  .wr-row .d { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); }
  .wr-row .p { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .wr-row .s { font-family: var(--font-display); font-weight: 700; display: inline-flex; align-items: center; gap: 5px; }
  .wr-row .f { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }
  @media (max-width: 640px) { .wr-row { grid-template-columns: 70px 1fr auto; } .wr-row .f { display: none; } }
  .wr-empty { border: 1px dashed var(--line-strong); border-radius: 16px; padding: 24px; text-align: center; color: var(--ink-3); font-size: 14px; }
`;

/* --- small icons that Icons.tsx does not carry --- */
const Expand = ({ size = 15 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
  </svg>
);
const Shuffle = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 3h5v5" /><path d="M4 20L21 3" /><path d="M21 16v5h-5" /><path d="M15 15l6 6" /><path d="M4 4l5 5" />
  </svg>
);

const fmtClock = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const fmtTime = (t: number) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
const todayLabel = () => new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

const KEY_FONT = "fl_write_font"; const KEY_SIZE = "fl_write_size";

/* ============================ the sheet ============================ */
function Sheet({ prompt, level, text, onText, words, target, busy, left, onSubmit, onChange, onRandom, savedAt }: {
  prompt: Prompt; level: string; text: string; onText: (v: string) => void; words: number; target: number;
  busy: boolean; left: number | null; onSubmit: () => void; onChange: () => void; onRandom: () => void; savedAt: number | null;
}) {
  const t = useT();
  const lang = useLang();
  const [serif, setSerif] = useState(false);
  const [size, setSize] = useState(2);
  const [focus, setFocus] = useState(false);
  const [secs, setSecs] = useState(0);
  const started = useRef<number | null>(null);
  const ta = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    try { setSerif(localStorage.getItem(KEY_FONT) === "serif"); const s = Number(localStorage.getItem(KEY_SIZE) || 2); if (s >= 1 && s <= 3) setSize(s); } catch {}
  }, []);
  const setFont = (v: boolean) => { setSerif(v); try { localStorage.setItem(KEY_FONT, v ? "serif" : "sans"); } catch {} sfx.tap(); };
  const bump = (d: number) => { setSize((s) => { const n = Math.min(3, Math.max(1, s + d)); try { localStorage.setItem(KEY_SIZE, String(n)); } catch {} return n; }); sfx.tap(); };

  /* the page grows with the text */
  const grow = useCallback(() => { const el = ta.current; if (!el) return; el.style.height = "auto"; el.style.height = Math.max(540, el.scrollHeight) + "px"; }, []);
  useEffect(() => { grow(); }, [text, size, serif, grow]);

  /* the clock runs from the first keystroke */
  useEffect(() => {
    if (!text.trim()) { started.current = null; setSecs(0); return; }
    if (started.current === null) started.current = Date.now();
    const id = setInterval(() => setSecs(Math.floor((Date.now() - (started.current || Date.now())) / 1000)), 1000);
    return () => clearInterval(id);
  }, [text]);

  /* focus mode: Esc leaves, the page keeps the keyboard */
  useEffect(() => {
    if (!focus) return;
    document.body.style.overflow = "hidden";
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setFocus(false); };
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [focus]);

  const tp = topicOf(prompt.topic);
  const tpName = lang === "uz" ? tp.uz : tp.en;
  const canGo = !busy && words >= 12 && !(left !== null && left <= 0);

  return (
    <div className={`ws-desk ${focus ? "focus" : ""}`}>
      <div className="ws-top">
        <button className="wr-link" onClick={onChange}><ChevronLeft size={13} /> {t("Topics")}</button>
        <span className="wr-grow" />
        <span className="wr-hint">{tpName} · {level}</span>
      </div>
      <div className="ws-bar" role="toolbar" aria-label={t("Writing sheet")}>
        <div className="grp">
          <button className={`tb ${!serif ? "on" : ""}`} onClick={() => setFont(false)} title="Sans">Aa</button>
          <button className={`tb serif ${serif ? "on" : ""}`} onClick={() => setFont(true)} title="Serif">Aa</button>
        </div>
        <div className="grp">
          <button className="tb" onClick={() => bump(-1)} disabled={size === 1} title={t("Smaller")} aria-label={t("Smaller")}>A−</button>
          <button className="tb" onClick={() => bump(1)} disabled={size === 3} title={t("Larger")} aria-label={t("Larger")}>A+</button>
        </div>
        <div className="grp">
          <span className="st"><Clock size={13} /> {fmtClock(secs)}</span>
          <span className="st">{savedAt ? <>{t("saved")} <b>{fmtTime(savedAt)}</b></> : t("draft")}</span>
        </div>
        <div className="grp">
          <span className={`st ${words >= target ? "ok" : ""}`}><b>{words}</b> / {target} {t("words")}</span>
        </div>
        <div className="grp">
          <button className={`tb ${focus ? "on" : ""}`} onClick={() => { setFocus((f) => !f); sfx.tap(); }} title={focus ? t("Leave focus (Esc)") : t("Focus mode")}>
            {focus ? <X size={14} /> : <Expand />} {focus ? t("Exit") : t("Focus")}
          </button>
        </div>
        <button className="wr-btn go" disabled={!canGo} onClick={onSubmit} title="Ctrl + Enter">
          {busy ? t("Checking…") : t("Check")} <ChevronRight size={15} />
        </button>
      </div>

      <div className={`ws-page ${serif ? "serif" : ""} s${size}`}>
        <i className="corner c1" /><i className="corner c2" /><i className="corner c3" /><i className="corner c4" />
        <div className="kick"><span>{tpName}</span><span>·</span><span>{level}</span><span>·</span><span>{todayLabel()}</span></div>
        <h2 className="ttl">{prompt.en}</h2>
        <div className="uz">{t("{a}–{b} words are enough. It does not have to be perfect — the mistakes are the point.", { a: target, b: target * 2 })}</div>
        <div className="rule" />
        <textarea
          id="wr-ta" ref={ta} value={text} onChange={(e) => onText(e.target.value)} onInput={grow}
          onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && canGo) { e.preventDefault(); onSubmit(); } }}
          placeholder={t("Write here in English…")} spellCheck={false} autoComplete="off" aria-label={t("Text")}
        />
        <div className="pfoot">1 · {words} {t("words")}</div>
      </div>

      <div className="ws-under">
        <button className="wr-link" onClick={onChange}><ChevronLeft size={13} /> {t("Change topic")}</button>
        <button className="wr-link" onClick={onRandom}><Shuffle /> {t("Random topic")}</button>
        <span className="wr-grow" />
        {left !== null && left <= 0 ? <span className="wr-hint">{t("Today's limit is used up — we continue tomorrow.")}</span> : <span className="wr-hint">{t("Ctrl + Enter — check")}</span>}
      </div>
    </div>
  );
}

/* ============================ the page ============================ */
export default function WritePage() {
  const { user, ready, addXp } = useVocab();
  const t = useT();
  const lang = useLang();
  const lv = useLevel();
  const level = lv.level || "A2";

  const [view, setView] = useState<WriteView>("today");
  const [interests, setInterests] = useState<string[]>([]);
  const [pickSeed, setPickSeed] = useState(0);
  const [chosen, setChosen] = useState<Prompt | null>(null);
  const [text, setText] = useState("");
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [own, setOwn] = useState("");
  const [topicOpen, setTopicOpen] = useState<string | null>(null);
  const [rand, setRand] = useState<{ p: Prompt; spinning: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [entry, setEntry] = useState<Entry | null>(null);
  const [nextUz, setNextUz] = useState("");
  const [nextEn, setNextEn] = useState("");
  /* the review follows the interface language; one small switch flips the
     coach's explanations to the other language for this reading */
  const [uzTouched, setUzTouched] = useState(false);
  const [uzPick, setUzPick] = useState(false);
  const uz = uzTouched ? uzPick : lang === "uz";
  const [stats, setStats] = useState<Stats | null>(null);
  const [openErr, setOpenErr] = useState<number | null>(null);
  const [drill, setDrill] = useState<string[]>(["", ""]);
  const [drillShow, setDrillShow] = useState<boolean[]>([false, false]);
  const [lvOpen, setLvOpen] = useState(false);
  const [retype, setRetype] = useState("");
  const [awarded, setAwarded] = useState(false);
  const draftT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const randT = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* interests + draft come back from the browser; ?view= picks the row */
  useEffect(() => {
    setInterests(readInterests());
    const d = readDraft();
    if (d && d.text.trim()) { setChosen(draftPrompt(d)); setText(d.text); setSavedAt(d.at || null); }
    const v = new URLSearchParams(window.location.search).get("view");
    if (v === "topics" || v === "samples" || v === "history" || v === "progress") setView(v);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const reloadStats = useCallback(() => { void fetchStats().then((s) => { if (s) setStats(s); }); }, []);
  useEffect(() => { if (ready && user) reloadStats(); }, [ready, user, reloadStats]);

  const prompts = useMemo(() => pickPrompts(interests, level, daySeed() + pickSeed * 7919), [interests, level, pickSeed]);
  const words = wordCount(text);
  const target = level === "A1" ? 30 : level === "A2" ? 40 : 60;
  const left = stats ? Math.max(0, stats.limit - stats.today) : null;
  const pool = useMemo(() => promptPool(level), [level]);

  const go = (v: WriteView) => { if (v === "today" && chosen && !entry) setChosen(null); setView(v); sfx.tap(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const toggleInterest = (id: string) => {
    const next = interests.includes(id) ? interests.filter((x) => x !== id) : [...interests, id];
    setInterests(next); saveInterests(next); sfx.tap();
  };
  const choose = (p: Prompt) => {
    setChosen(p); setEntry(null); setView("today"); sfx.pop();
    saveDraft(text.trim() ? { prompt: p.en, text, topic: p.topic, uz: p.uz } : null);
    setTimeout(() => { document.getElementById("wr-ta")?.focus(); document.querySelector(".ws-desk")?.scrollIntoView({ behavior: "smooth", block: "start" }); }, 80);
  };
  const onText = (v: string) => {
    setText(v);
    if (draftT.current) clearTimeout(draftT.current);
    draftT.current = setTimeout(() => {
      if (chosen && v.trim()) { saveDraft({ prompt: chosen.en, text: v, topic: chosen.topic, uz: chosen.uz }); setSavedAt(Date.now()); }
      else { saveDraft(null); setSavedAt(null); }
    }, 500);
  };
  const changeTopic = () => { setChosen(null); go("topics"); };

  /* random: a short spin through the pool, then the pick lands on the sheet */
  const random = () => {
    if (rand?.spinning) return;
    sfx.swoosh();
    const first = randomPrompt(interests, level, chosen?.en);
    setRand({ p: first, spinning: true });
    const src = promptPool(level, interests).length >= 2 ? promptPool(level, interests) : pool;
    const spin = setInterval(() => setRand({ p: src[Math.floor(Math.random() * src.length)], spinning: true }), 90);
    randT.current = setTimeout(() => {
      clearInterval(spin);
      const pick = randomPrompt(interests, level, chosen?.en);
      setRand({ p: pick, spinning: false }); sfx.ok();
    }, 1900);
  };
  useEffect(() => () => { if (randT.current) clearTimeout(randT.current); }, []);
  const takeRandom = () => { if (!rand) return; const p = rand.p; setRand(null); choose(p); };

  const submit = async () => {
    if (!chosen || busy) return;
    setErr(""); setBusy(true); sfx.tap();
    const r = await checkText({ text, prompt: chosen.en, topic: chosen.topic, level });
    setBusy(false);
    if (!r.ok || !r.entry) {
      const e = r.error || "failed";
      setErr(e === "daily_limit" ? t("Today's limit is used up ({n}). We continue tomorrow — or 8 a day with Pro.", { n: stats?.limit ?? 2 })
        : e === "too_short" ? t("Write at least 12 words — anything shorter is not worth checking.")
        : e === "coach_failed" ? t("The coach did not answer. Try again in a minute.")
        : t("Could not check: {e}", { e }));
      sfx.bad(); return;
    }
    setEntry(r.entry); setNextUz(r.next_uz || ""); setNextEn(r.next_en || ""); setOpenErr(null); setDrill(["", ""]); setDrillShow([false, false]); setRetype(""); setAwarded(false);
    saveDraft(null); setSavedAt(null); setText(""); sfx.ok(); reloadStats();
    setTimeout(() => document.getElementById("wr-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };
  const startAgain = () => { setEntry(null); setText(""); setChosen(null); setPickSeed((s) => s + 1); window.scrollTo({ top: 0, behavior: "smooth" }); };

  /* retype: when close enough, the XP lands once */
  const sim = entry ? similarity(retype, entry.corrected || "") : 0;
  useEffect(() => {
    if (!entry || awarded || entry.retyped || sim < 0.95) return;
    setAwarded(true);
    void markRetyped(entry.id).then((got) => { if (got) { addXp(15); sfx.win(); reloadStats(); } });
  }, [sim, entry, awarded, addXp, reloadStats]);

  const openPast = async (id: string) => {
    const e = await fetchEntry(id);
    if (!e) return;
    setEntry(e); setNextUz(""); setNextEn(""); setOpenErr(null); setDrill(["", ""]); setDrillShow([false, false]); setRetype(""); setAwarded(e.retyped);
    setView("today"); setTimeout(() => document.getElementById("wr-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
  };

  const pieces = useMemo(() => (entry ? markUp(entry.text, entry.errors || []) : []), [entry]);
  /* the error-type name is interface chrome: it follows the interface language */
  const typeName = (k: string) => TYPE_LABEL[(k as ErrType) in TYPE_LABEL ? (k as ErrType) : "other"][lang === "uz" ? "uz" : "en"];
  const topicName = (id: string) => { const tp = topicOf(id); return lang === "uz" ? tp.uz : tp.en; };
  const countFor = (id: string) => pool.filter((p) => p.topic === id).length;

  const heads: Record<WriteView, { eye: string; h: string; p: string }> = {
    today: { eye: t("Writing · Today"), h: t("Daily writing"), p: t("One short text a day, on a topic close to you. Flamona marks every slip in place and picks one rule for today. Retype the corrected text and the XP is yours.") },
    topics: { eye: t("Writing · Topics"), h: t("What shall we write about?"), p: t("Mark your interests — the daily prompts and the random pick come from them. Or open a topic and take one from inside. You can also write your own.") },
    history: { eye: t("Writing · Library"), h: t("My writings"), p: t("Every checked text lives here: the score, that day's focus rule, whether it was retyped. Tap one to open the full review.") },
    samples: { eye: t("Writing · Practice"), h: t("Band 7 and band 8 samples"), p: t("Twenty answers written out in full — ten Task 1, ten Task 2 — with every sentence marked for the job it is doing. Read one, then rewrite it: the text fades and you type over it, with speed and mistakes counted as you go.") },
    progress: { eye: t("Writing · Results"), h: t("Mistakes & growth"), p: t("Which mistakes come up most, how many per hundred words — and whether that number is falling. The last 14 days.") },
  };
  const H = heads[view];
  /* the sheet is open: the page shows the paper and nothing above it */
  const writing = view === "today" && !entry && !!chosen;
  const reviewing = view === "today" && !!entry;

  return (
    <WriteShell
      active={view}
      counts={{ topics: TOPICS.length, samples: SAMPLES.length, writings: stats?.total || undefined, today: stats ? `${stats.today}/${stats.limit}` : undefined }}
      onSelect={go}
      onRandom={random}
    >
    <main className="wrap py-8 lg:py-10" style={{ ["--w" as string]: "1080px" }}>
      <style>{CSS}</style>

      {!writing && !reviewing && (
      <header className="wr-head">
        <div style={{ minWidth: 0 }}>
          <div className="eyebrow"><span className="rule" />{H.eye}</div>
          <h1>{H.h}</h1>
          <p>{H.p}</p>
        </div>
        <span className="wr-grow" />
        <div className="wr-chips">
          <span className={`wr-chip ${stats && stats.streak > 0 ? "hot" : ""}`}><Flame size={14} /><b>{stats?.streak ?? 0}</b> {t("days")}</span>
          <span className="wr-chip">{t("Today")} <b>{stats?.today ?? 0}</b>/{stats?.limit ?? 2}</span>
          <button type="button" className="wr-chip" onClick={() => { setLvOpen(true); sfx.tap(); }} title={t("Your level — from your placement test. Tap to change.")} style={{ cursor: "pointer", font: "inherit" }}>{level}</button>
        </div>
      </header>
      )}

      {/* ---------------- TODAY ---------------- */}
      {view === "today" && !entry && !writing && (
        <>
          {stats?.last_focus && (
            <div className="wr-next" style={{ marginBottom: 14 }}>
              {t("Last focus:")} <b>{uz ? stats.last_focus.title_uz || stats.last_focus.title_en : stats.last_focus.title_en || stats.last_focus.title_uz}</b>. {t("Give this rule special attention today.")}
            </div>
          )}
          <div className="wr-sec">{t("Today's three prompts")} <span className="ln" />
            <button className="wr-link" onClick={() => { setPickSeed((s) => s + 1); sfx.tap(); }}><Refresh size={13} /> {t("show others")}</button>
            <button className="wr-link" onClick={random}><Shuffle /> {t("random")}</button>
          </div>
          <div className="wr-cards">
            {prompts.map((p) => (
              <button key={p.en} className={`wr-card ${chosen?.en === p.en ? "on" : ""}`} onClick={() => choose(p)}>
                <span className="tp">{topicName(p.topic)}</span>
                <span className="en">{p.en}</span>
              </button>
            ))}
          </div>
          <div className="wr-own">
            <input value={own} onChange={(e) => setOwn(e.target.value)} placeholder={t("Or your own topic — for example: My first day at university")}
              onKeyDown={(e) => { if (e.key === "Enter" && own.trim().length >= 4) { choose(customPrompt(own)); setOwn(""); } }} aria-label={t("Your own topic")} />
            <button className="wr-btn ghost" disabled={own.trim().length < 4} onClick={() => { choose(customPrompt(own)); setOwn(""); }}>{t("Write")} <ChevronRight size={15} /></button>
          </div>

          {/* The page used to stop at the input, leaving half a screen of nothing —
              worst of all on the days when both texts were already written. What
              belongs under the prompts is the learner's own record, and somewhere
              to go next. */}
          {stats && stats.today >= stats.limit && (
            <div className="wr-next" style={{ marginTop: 24 }}>
              {t("Both of today's texts are done — that is the day's work. Come back tomorrow for a new prompt, or read a band 7 answer in the meantime.")}
            </div>
          )}

          <div className="wr-stats" style={{ marginTop: stats && stats.today >= stats.limit ? 14 : 26 }}>
            <div className="wr-stat"><b>{stats?.streak ?? 0}</b><span>{t("day streak")}</span></div>
            <div className="wr-stat"><b>{stats?.total ?? 0}</b><span>{t("texts written")}</span></div>
            <div className="wr-stat"><b>{stats?.avg != null ? `${stats.avg}%` : "—"}</b><span>{t("average clean score")}</span></div>
            <div className="wr-stat"><b>{pool.length}</b><span>{t("prompts for your level")}</span></div>
          </div>

          <div className="wr-sec" style={{ marginTop: 24 }}>{t("Your last writings")} <span className="ln" />
            {stats && stats.recent.length > 0 && <button className="wr-link" onClick={() => go("history")}>{t("see all")}</button>}
          </div>
          {!stats || stats.recent.length === 0 ? (
            <div className="wr-empty">{t("Nothing written yet. Pick a prompt above — forty words is enough for the first one.")}</div>
          ) : (
            <div className="wr-rows">
              {stats.recent.slice(0, 4).map((r) => (
                <button className="wr-row" key={r.id} onClick={() => void openPast(r.id)}>
                  <span className="d">{r.day.slice(5)}</span>
                  <span className="p">{r.prompt}</span>
                  <span className="f">{r.focus ? typeName(r.focus) : ""}</span>
                  <span className="s">{r.score ?? "—"}%{r.retyped && <Check size={13} />}</span>
                </button>
              ))}
            </div>
          )}

          <div className="wr-sec" style={{ marginTop: 24 }}>{t("While you are here")} <span className="ln" /></div>
          <div className="wr-cards">
            <button className="wr-card" onClick={() => go("samples")}>
              <span className="tp">{t("Practice")}</span>
              <span className="en">{t("Read a band 7 or band 8 answer, then rewrite it")}</span>
            </button>
            <button className="wr-card" onClick={() => go("topics")}>
              <span className="tp">{t("Topics")}</span>
              <span className="en">{t("Mark what you care about — the daily prompts follow it")}</span>
            </button>
            <button className="wr-card" onClick={() => go("progress")}>
              <span className="tp">{t("Results")}</span>
              <span className="en">{t("Which mistakes keep coming back, and whether they are falling")}</span>
            </button>
          </div>
        </>
      )}

      {/* ---------------- THE SHEET (nothing else on screen) ---------------- */}
      {writing && chosen && (
        <>
          <Sheet prompt={chosen} level={level} text={text} onText={onText} words={words} target={target} busy={busy} left={left}
            onSubmit={submit} onChange={changeTopic} onRandom={random} savedAt={savedAt} />
          {busy && <div className="wr-wait"><i /> {t("Flamona is reading: every sentence is checked, then one rule is chosen for today…")}</div>}
          {err && <div className="wr-err">{err}</div>}
        </>
      )}

      {/* ---------------- RESULT ---------------- */}
      {view === "today" && entry && (
        <div className="wr-res" id="wr-result">
          <div className="wr-crumb">
            <span className="k">{t("Writing")} · {t("Review")}</span>
            <button className="wr-link" onClick={startAgain}><ChevronLeft size={13} /> {t("Today")}</button>
          </div>
          <div className="wr-score">
            <div className="wr-ring">
              <svg viewBox="0 0 84 84" width="84" height="84">
                <circle cx="42" cy="42" r="36" fill="none" stroke="rgba(255,255,255,.18)" strokeWidth="6" />
                <circle cx="42" cy="42" r="36" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round"
                  strokeDasharray={`${(2 * Math.PI * 36 * (entry.score ?? 0)) / 100} ${2 * Math.PI * 36}`} />
              </svg>
              <b>{entry.score ?? 0}%</b>
              <small>{t("clean")}</small>
            </div>
            <div>
              <div className="t">{entry.errors.length === 0 ? t("No mistakes. Truly.") : entry.errors.length === 1 ? t("One mistake — almost clean.") : t("{w} words, {n} mistakes.", { w: entry.words, n: entry.errors.length })}</div>
              {(entry.praise || entry.upgrade?.praise_uz) && <div className="p">{uz ? entry.upgrade?.praise_uz || entry.praise : entry.praise}</div>}
              <div className="m">{entry.day} · {entry.level} · {entry.topic}</div>
            </div>
            <button className={`wr-uz ${uz ? "on" : ""}`} onClick={() => { setUzPick(!uz); setUzTouched(true); sfx.tap(); }} title={uz ? t("Explanations in English") : t("Explanations in Uzbek")} aria-pressed={uz}>{uz ? "UZ" : "EN"}</button>
          </div>

          <div className="wr-box">
            <h3>{t("Your text")} <span className="n">{t("tap a mistake")}</span></h3>
            <div className="wr-text">
              {pieces.map((p, i) => p.err
                ? <span key={i} className={`wr-mark ${openErr === i ? "open" : ""}`} onClick={() => { setOpenErr(openErr === i ? null : i); sfx.tap(); }}>{p.t}</span>
                : <span key={i}>{p.t}</span>)}
            </div>
            {openErr !== null && pieces[openErr]?.err && (() => { const e = pieces[openErr].err!; return (
              <div className="wr-fix">
                <div className="row"><span className="ty">{typeName(e.type)}</span><span className="bad">{e.quote}</span><span>→</span><span className="good">{e.fix}</span></div>
                <div className="rule">{uz ? e.rule_uz || e.rule_en : e.rule_en || e.rule_uz}</div>
              </div>
            ); })()}
          </div>

          {entry.focus && (
            <div className="wr-focus">
              <div className="k">{t("Today's focus")} · {typeName(entry.focus.type)}</div>
              <h3>{uz ? entry.focus.title_uz || entry.focus.title_en : entry.focus.title_en || entry.focus.title_uz}</h3>
              <div className="rule">{uz ? entry.focus.rule_uz || entry.focus.rule_en : entry.focus.rule_en || entry.focus.rule_uz}</div>
              <div className="ex">
                <div><i>{t("wrong")}</i><span className="b">{entry.focus.bad}</span></div>
                <div><i>{t("right")}</i><span className="g">{entry.focus.good}</span></div>
              </div>
              {entry.focus.drill?.length > 0 && (
                <div className="wr-drill">
                  <div className="k" style={{ marginTop: 6 }}>{t("Mini drill — fill the gap")}</div>
                  <div className="how">{t("How it works:")} <b>{t("type the missing word into the dashed box")}</b>, {t("then press Enter or Check. Green means correct; if not, the answer is shown so you can compare.")}</div>
                  {entry.focus.drill.slice(0, 2).map((d, i) => {
                    const parts = d.q.split("____");
                    const ok = drill[i].trim().toLowerCase() === d.a.trim().toLowerCase();
                    const reveal = () => { const s = [...drillShow]; s[i] = true; setDrillShow(s); if (!ok) sfx.bad(); };
                    return (
                      <div className="row" key={i}>
                        <span className="num">{t("Sentence {n}", { n: i + 1 })}</span>
                        <div className="q">
                          <span>{parts[0]}</span>
                          <input value={drill[i]} className={drill[i] ? (ok ? "ok" : drillShow[i] ? "no" : "") : ""}
                            onChange={(e) => { const n = [...drill]; n[i] = e.target.value; setDrill(n); const s = [...drillShow]; s[i] = false; setDrillShow(s); if (e.target.value.trim().toLowerCase() === d.a.trim().toLowerCase()) sfx.ok(); }}
                            onKeyDown={(e) => { if (e.key === "Enter") reveal(); }}
                            placeholder={t("type here")} aria-label={t("Drill {n}", { n: i + 1 })} autoComplete="off" spellCheck={false} />
                          <span>{parts[1]}</span>
                          {!ok && <button type="button" className="go" disabled={!drill[i].trim()} onClick={reveal}>{t("Check")}</button>}
                          {ok && <span className="ans"><Check size={13} /> {t("Correct")}</span>}
                          {!ok && drillShow[i] && drill[i].trim() && <span className="no-msg">{t("Not quite — the answer is")} <b>{d.a}</b>.</span>}
                        </div>
                        {!ok && <span className="hint">{t("Hint:")} {uz ? d.hint_uz || d.hint_en : d.hint_en || d.hint_uz}</span>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {entry.errors.length > 0 && (
            <div className="wr-box">
              <h3>{t("All mistakes")} <span className="n">{entry.errors.length}</span></h3>
              <div className="wr-list">
                {entry.errors.map((e, i) => (
                  <div className="wr-item" key={i}>
                    <span className="ty">{typeName(e.type)}</span>
                    <span><span className="bad">{e.quote}</span> → <span className="good">{e.fix}</span></span>
                    <span className="rule">{uz ? e.rule_uz || e.rule_en : e.rule_en || e.rule_uz}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {entry.upgrade?.better && (
            <div className="wr-box wr-up">
              <h3>{t("One step up")} <span className="n">{t("one sentence")}</span></h3>
              <div className="row">
                <span className="w">{entry.upgrade.wrote}</span>
                <span className="b">→ {entry.upgrade.better}</span>
              </div>
              <div className="why">{uz ? entry.upgrade.why_uz || entry.upgrade.why_en : entry.upgrade.why_en || entry.upgrade.why_uz}</div>
            </div>
          )}

          <div className="wr-box wr-retype">
            <h3>{t("Corrected text")} <span className="n">{t("retype it → +15 XP")}</span></h3>
            <div className="wr-corr">{entry.corrected}</div>
            {entry.retyped || awarded ? (
              <div className="st" style={{ marginTop: 12 }}><span className="wr-done"><Check size={16} /> {t("Retyped — XP earned.")}</span></div>
            ) : (
              <>
                <textarea value={retype} onChange={(e) => setRetype(e.target.value)} placeholder={t("Type the text above here yourself (no pasting — fingers remember)…")} spellCheck={false} autoComplete="off"
                  onPaste={(e) => { e.preventDefault(); sfx.bad(); }} />
                <div className="meter"><i className={sim >= 0.95 ? "done" : ""} style={{ width: `${Math.round(Math.min(1, sim) * 100)}%` }} /></div>
                <div className="st"><span>{t("{p}% match", { p: Math.round(sim * 100) })}</span><span>{t("XP lands at 95%")}</span></div>
              </>
            )}
          </div>

          {(nextEn || nextUz) && <div className="wr-next"><b>{t("Tomorrow:")}</b> {uz ? nextUz || nextEn : nextEn || nextUz}</div>}

          <div className="wr-acts">
            <button className="wr-btn" onClick={startAgain}>{t("Write another")} <ChevronRight size={15} /></button>
            <button className="wr-btn ghost" onClick={random}><Shuffle /> {t("Random topic")}</button>
            <button className="wr-btn ghost" onClick={() => go("history")}>{t("My writings")}</button>
          </div>
        </div>
      )}

      {/* ---------------- TOPICS ---------------- */}
      {view === "topics" && (
        <>
          <div className="wr-sec">{t("My interests")} <span className="ln" /><span className="wr-hint" style={{ textTransform: "none", letterSpacing: 0 }}>{interests.length ? t("{n} selected", { n: interests.length }) : t("nothing selected — from all topics")}</span></div>
          <div className="wr-int">
            {TOPICS.map((tp) => (
              <button key={tp.id} className={interests.includes(tp.id) ? "on" : ""} onClick={() => toggleInterest(tp.id)}>
                {interests.includes(tp.id) && <Check size={12} />}{lang === "uz" ? tp.uz : tp.en}
              </button>
            ))}
          </div>

          <div className="wr-sec">{t("Topics")} <span className="ln" /><button className="wr-link" onClick={random}><Shuffle /> {t("pick at random")}</button></div>
          <div className="wr-tgrid">
            {TOPICS.map((tp) => (
              <button key={tp.id} className={`wr-tcard ${topicOpen === tp.id ? "on" : ""}`} onClick={() => { setTopicOpen(topicOpen === tp.id ? null : tp.id); sfx.tap(); }}>
                <span className={`fav ${interests.includes(tp.id) ? "on" : ""}`} title={interests.includes(tp.id) ? t("In my interests") : ""}><Star size={14} /></span>
                <span className="n">{lang === "uz" ? tp.uz : tp.en}</span>
                <span className="c">{t("{n} prompts · up to {level}", { n: countFor(tp.id), level })}</span>
              </button>
            ))}
          </div>

          {topicOpen && (
            <div className="wr-plist">
              <div className="h">{topicName(topicOpen)}
                <button className="wr-link" onClick={() => setTopicOpen(null)}><X size={13} /> {t("close")}</button>
              </div>
              {pool.filter((p) => p.topic === topicOpen).map((p) => (
                <button key={p.en} className="wr-prow" onClick={() => choose(p)}>
                  <span className="en">{p.en}</span>
                  <span className="lv">{p.min || "A1"}+</span>
                </button>
              ))}
            </div>
          )}

          <div className="wr-sec">{t("My own topic")} <span className="ln" /></div>
          <div className="wr-own">
            <input value={own} onChange={(e) => setOwn(e.target.value)} placeholder={t("Write the topic in English — for example: Why I want to learn English")}
              onKeyDown={(e) => { if (e.key === "Enter" && own.trim().length >= 4) { choose(customPrompt(own)); setOwn(""); } }} aria-label={t("Your own topic")} />
            <button className="wr-btn" disabled={own.trim().length < 4} onClick={() => { choose(customPrompt(own)); setOwn(""); }}>{t("Write")} <ChevronRight size={15} /></button>
          </div>
        </>
      )}

      {/* ---------------- HISTORY ---------------- */}
      {view === "samples" && <Samples />}

      {view === "history" && (
        <>
          <div className="wr-stats">
            <div className="wr-stat"><b>{stats?.total ?? 0}</b><span>{t("texts written")}</span></div>
            <div className="wr-stat"><b>{stats?.streak ?? 0}</b><span>{t("day streak")}</span></div>
            <div className="wr-stat"><b>{stats?.avg != null ? `${stats.avg}%` : "—"}</b><span>{t("average clean score")}</span></div>
            <div className="wr-stat"><b>{stats?.recent.filter((r) => r.retyped).length ?? 0}</b><span>{t("retyped")}</span></div>
          </div>
          <div className="wr-sec">{t("Writings")} <span className="ln" /></div>
          {!stats || stats.recent.length === 0 ? (
            <div className="wr-empty">{t("Nothing written yet. Write today's first text — five minutes is enough.")}</div>
          ) : (
            <div className="wr-rows">
              {stats.recent.map((r) => (
                <button className="wr-row" key={r.id} onClick={() => void openPast(r.id)}>
                  <span className="d">{r.day.slice(5)}</span>
                  <span className="p">{r.prompt}</span>
                  <span className="f">{r.focus ? typeName(r.focus) : ""}</span>
                  <span className="s">{r.score ?? "—"}%{r.retyped && <Check size={13} />}</span>
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* ---------------- PROGRESS ---------------- */}
      {view === "progress" && (
        <>
          <div className="wr-stats">
            <div className="wr-stat"><b>{stats?.streak ?? 0}</b><span>{t("day streak")}</span></div>
            <div className="wr-stat"><b>{stats?.total ?? 0}</b><span>{t("texts written")}</span></div>
            <div className="wr-stat"><b>{stats?.avg != null ? `${stats.avg}%` : "—"}</b><span>{t("average clean score")}</span></div>
            <div className="wr-stat"><b>{stats ? Object.values(stats.types).reduce((a, b) => a + b, 0) : 0}</b><span>{t("mistakes in 14 days")}</span></div>
          </div>

          {stats && Object.keys(stats.types).length > 0 ? (
            <div className="wr-box" style={{ marginBottom: 14 }}>
              <h3>{t("Most common mistakes")} <span className="n">{t("last 14 days")}</span></h3>
              <div className="wr-bars">
                {Object.entries(stats.types).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([ty, n]) => {
                  const max = Math.max(...Object.values(stats.types));
                  return (
                    <div className="wr-bar" key={ty}>
                      <span>{typeName(ty)}</span>
                      <span className="tr"><i style={{ width: `${Math.round((n / max) * 100)}%` }} /></span>
                      <span className="v">{n}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="wr-empty" style={{ marginBottom: 14 }}>{t("No mistake statistics yet — they appear after your first text.")}</div>
          )}

          {stats && stats.days.length > 1 && (
            <div className="wr-box" style={{ marginBottom: 14 }}>
              <h3>{t("Mistakes per 100 words")} <span className="n">{t("should go down")}</span></h3>
              <div className="wr-days">
                {stats.days.map((d) => { const max = Math.max(...stats.days.map((x) => x.rate), 1); return (
                  <div key={d.day} style={{ height: `${Math.max(4, Math.round((d.rate / max) * 100))}%` }} title={`${d.day}: ${d.rate}`}><span>{d.rate}</span></div>
                ); })}
              </div>
            </div>
          )}
          {stats?.last_focus && (
            <div className="wr-next">{t("Last focus:")} <b>{uz ? stats.last_focus.title_uz || stats.last_focus.title_en : stats.last_focus.title_en || stats.last_focus.title_uz}</b> — {uz ? stats.last_focus.rule_uz || stats.last_focus.rule_en : stats.last_focus.rule_en || stats.last_focus.rule_uz}</div>
          )}
        </>
      )}

      {lvOpen && (
        <LevelAsk lang={lang} level={(lv.level as Band) || null} onClose={() => setLvOpen(false)}
          onPick={(b) => { void lv.save(b); setLvOpen(false); sfx.ok(); }} />
      )}

      {/* ---------------- RANDOM OVERLAY ---------------- */}
      {rand && (
        <div className="wr-rand" role="dialog" aria-label={t("Random topic")}>
          <div className="in">
            <div className="lab">{rand.spinning ? t("Picking a random topic…") : t("Your topic")}</div>
            <div className={`big ${rand.spinning ? "spin" : ""}`}>{rand.p.en}</div>
            <div className="tp">{topicName(rand.p.topic)}</div>
            {!rand.spinning && (
              <div className="acts">
                <button className="wr-btn" onClick={takeRandom}>{t("Write on this")} <ChevronRight size={15} /></button>
                <button className="wr-btn ghost" onClick={() => { setRand(null); random(); }}><Shuffle /> {t("Another")}</button>
                <button className="wr-btn ghost" onClick={() => setRand(null)}><X size={14} /> {t("Close")}</button>
              </div>
            )}
          </div>
        </div>
      )}
    </main>
    </WriteShell>
  );
}
