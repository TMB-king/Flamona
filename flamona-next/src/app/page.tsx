"use client";
/* Landing (v3.75) — rewritten around what Flamona actually is today:
   nav (EN/UZ switch) → hero → real numbers → word marquee → the Lifelong
   Learning road → Flamona AI (Fast/Wise/Genius) → IELTS Speaking mock →
   Clock → Welcome tour → toolkit (16 tools) → live leaderboard (real
   learners, no sample rows) → coming soon (from src/lib/soon.ts, with
   dates) → pricing (Free / Standard / Pro) → FAQ → final CTA → footer.
   The copy is written in English and translated through the shared
   dictionary (src/lib/i18n/landing.ts); the choice lives in the store
   (applyLang) and is mirrored into localStorage "fl_intro_lang", the key
   the Welcome tour and the Coming-soon page read. */
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { useT, useLang, type Lang } from "@/lib/i18n";
import { supabase } from "@/lib/supabase/client";
import { SOON } from "@/lib/soon";
import { track } from "@/lib/analytics";

const CSS = `
.lp { --card: var(--paper-2); --text: var(--ink); --muted: var(--ink-3); --faint: var(--ink-4); --accent: var(--ink);
  --orb: rgba(0,0,0,.05); --disp-sun: none; --disp-moon: block; --disp-logo-l: block; --disp-logo-d: none;
  background: var(--paper); color: var(--ink); font-family: var(--font-sans), system-ui, sans-serif; line-height: 1.6; overflow-x: clip; }
.dark .lp { --orb: rgba(255,255,255,.06); --disp-sun: block; --disp-moon: none; --disp-logo-l: none; --disp-logo-d: block; }
.lp a { color: inherit; text-decoration: none; }
.lp a:hover { color: var(--accent); }
.lp summary { list-style: none; }
.lp summary::-webkit-details-marker { display: none; }
.lp details[open] summary span[data-pm] { transform: rotate(45deg); }
@keyframes up { from { opacity: 0; transform: translateY(22px) } to { opacity: 1; transform: none } }
@keyframes ring { 0% { transform: scale(1); opacity: .8 } 100% { transform: scale(1.55); opacity: 0 } }
@keyframes scrollx { to { transform: translateX(-50%) } }
@keyframes spin { to { transform: rotate(360deg) } }
@keyframes float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
@keyframes gridmove { to { transform: translate(54px,54px) } }
@keyframes drift1 { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(8vw,6vh) scale(1.12) } }
@keyframes drift2 { 0%,100% { transform: translate(0,0) scale(1) } 50% { transform: translate(-7vw,-6vh) scale(1.08) } }
@keyframes dashmove { to { stroke-dashoffset: -290 } }
@keyframes faqopen { from { opacity: 0; transform: translateY(-10px) } to { opacity: 1; transform: none } }
.lp details[open] > p { animation: faqopen .5s cubic-bezier(.22,.61,.36,1) both; }
@media (max-width: 880px) { [data-tools-stage] { grid-template-columns: 1fr !important } [data-tools-stage] [data-hub] { order: -1; margin: 0 auto 8px; } }

/* animated entrances (hero) */
.lp .u0 { animation: up .8s cubic-bezier(.22,.61,.36,1) both; }
.lp .u1 { animation: up .8s cubic-bezier(.22,.61,.36,1) .08s both; }
.lp .u2 { animation: up .8s cubic-bezier(.22,.61,.36,1) .16s both; }
.lp .u3 { animation: up .8s cubic-bezier(.22,.61,.36,1) .2s both; }
.lp .u4 { animation: up .8s cubic-bezier(.22,.61,.36,1) .24s both; }
.lp [data-reveal] { opacity: 0; transform: translateY(24px); transition: opacity .8s cubic-bezier(.22,.61,.36,1), transform .8s cubic-bezier(.22,.61,.36,1); }
.lp [data-reveal].in { opacity: 1; transform: none; }

/* The long version is still here — folded away behind one button. */
.lp-more summary { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; list-style: none;
  padding: 10px 20px; border: 1px solid var(--line); border-radius: 100px;
  font-size: 14px; font-weight: 600; color: var(--muted);
  transition: border-color .18s, color .18s; }
.lp-more summary::-webkit-details-marker { display: none; }
.lp-more summary:hover { border-color: var(--text); color: var(--text); }
.lp-more summary svg { width: 15px; height: 15px; transition: transform .25s cubic-bezier(.22,.61,.36,1); }
.lp-more[open] summary svg { transform: rotate(180deg); }
.lp-more[open] summary { color: var(--text); border-color: var(--text); }
.lp-more-body { overflow: hidden; }
.lp-more-body p { margin: 18px 0 0; font-size: clamp(15px,1.9vw,17px); line-height: 1.7; color: var(--muted); }

/* ---- background grid ---- */
.lp-bg { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
.lp-bg .g { position: absolute; inset: -54px; background-image: linear-gradient(var(--grid) 1px, transparent 1px), linear-gradient(90deg, var(--grid) 1px, transparent 1px); background-size: 54px 54px; animation: gridmove 40s linear infinite; }
.lp-bg .o1 { position: absolute; top: -14%; left: -10%; width: 54vw; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, var(--orb) 0%, transparent 68%); animation: drift1 30s ease-in-out infinite; }
.lp-bg .o2 { position: absolute; bottom: -18%; right: -12%; width: 60vw; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, var(--orb) 0%, transparent 68%); animation: drift2 38s ease-in-out infinite; }

/* ---- nav ---- */
.lp-header { position: fixed; top: 0; left: 0; right: 0; z-index: 60; background: color-mix(in srgb, var(--paper) 72%, transparent); backdrop-filter: blur(16px) saturate(1.5); -webkit-backdrop-filter: blur(16px) saturate(1.5); border-bottom: 1px solid var(--line); }
.lp-header-in { max-width: 1120px; margin: 0 auto; padding: 15px clamp(20px,5vw,40px); display: flex; align-items: center; justify-content: space-between; gap: 16px; }
.lp-brand { display: inline-flex; align-items: center; gap: 10px; }
.lp-logo { width: 36px; height: 36px; display: grid; place-items: center; }
.lp-logo img { width: 100%; height: 100%; object-fit: contain; }
.lp img.logo-l { display: var(--disp-logo-l); }
.lp img.logo-d { display: var(--disp-logo-d); }
.lp-brand em, .lp-wordmark { font-family: var(--font-display), serif; font-style: normal; font-weight: 700; font-size: 21px; letter-spacing: -.01em; line-height: 1; transform: translateY(2px); }
.lp-nav { display: flex; align-items: center; gap: 26px; font-size: 14.5px; font-weight: 500; color: var(--muted); }
.lp-navright { display: flex; align-items: center; gap: 12px; }
.lp-login { font-size: 14.5px; font-weight: 500; color: var(--muted); white-space: nowrap; }
.lp-theme { width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--line); background: transparent; color: var(--text); cursor: pointer; display: grid; place-items: center; padding: 0; }
.lp-theme:hover { border-color: var(--text); }
.lp-theme .moon { display: var(--disp-moon); grid-area: 1/1; }
.lp-theme .sun { display: var(--disp-sun); grid-area: 1/1; }
.lp-pill { display: inline-flex; align-items: center; gap: 9px; font-weight: 600; font-size: 15px; padding: 14px 28px; border-radius: 100px; }
.lp-pill.solid { background: var(--text); color: var(--paper); border: 1px solid var(--text); }
.lp-pill.solid:hover { opacity: .85; color: var(--paper); }
.lp-pill.ghost { background: transparent; color: var(--text); border: 1px solid var(--line); }
.lp-pill.ghost:hover { border-color: var(--text); color: var(--text); }
.lp-navcta { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; font-size: 14.5px; padding: 12px 22px; border-radius: 100px; background: var(--text); color: var(--paper); border: 1px solid var(--text); white-space: nowrap; }
.lp-navcta:hover { opacity: .85; color: var(--paper); }

/* ---- hero ---- */
.lp-hero { max-width: 1120px; margin: 0 auto; padding: clamp(60px,9vw,110px) clamp(20px,5vw,40px) clamp(56px,8vw,96px); text-align: center; }
.lp-kicker { margin: 0; font-size: 12px; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: var(--accent); }
.lp-h1 { margin: 22px 0 0; font-family: var(--font-display), serif; font-weight: 600; font-size: clamp(37px,9vw,96px); line-height: 1.04; letter-spacing: -.03em; text-wrap: balance; }
.lp-h1 em { font-family: var(--font-display), serif; font-style: italic; font-weight: 500; }
.lp-lead { margin: 24px auto 0; max-width: 34ch; font-size: clamp(17px,2.2vw,20px); line-height: 1.55; color: var(--muted); }
.lp-lead b { color: var(--text); font-weight: 600; }
.lp-cta { display: flex; justify-content: center; flex-wrap: wrap; gap: 12px; margin-top: 34px; }

/* ---- word marquee ---- */
.lp-mq { border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: clamp(28px,4vw,40px) 0; overflow: hidden; }
.lp-mq-mask { display: flex; flex-direction: column; gap: clamp(22px,3vw,34px); -webkit-mask-image: linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent); mask-image: linear-gradient(90deg,transparent,#000 7%,#000 93%,transparent); }
.lp-mq-row { display: flex; width: max-content; align-items: center; animation: scrollx 44s linear infinite; }
.lp-mq-row.rev { animation: scrollx 52s linear infinite reverse; }
.lp-mq-item { display: inline-flex; align-items: center; gap: 22px; padding-right: 22px; }
.lp-mq-item .w { font-weight: 700; font-size: clamp(20px,2.6vw,28px); letter-spacing: -.01em; white-space: nowrap; }
.lp-mq-item .w em { font-weight: 400; font-size: 12.5px; color: var(--faint); margin-left: 6px; }
.lp-mq-item i { width: 6px; height: 6px; transform: rotate(45deg); background: var(--faint); opacity: .6; }
.lp-mq-note { margin: clamp(24px,3vw,32px) 0 0; text-align: center; font-size: 11px; font-weight: 500; letter-spacing: .14em; text-transform: uppercase; color: var(--faint); }

/* ---- sections ---- */
.lp-sec { max-width: 1120px; margin: 0 auto; padding: clamp(88px,12vw,150px) clamp(20px,5vw,40px); scroll-margin-top: 96px; }
.lp-sec.tail { padding-top: 0; padding-bottom: clamp(88px,12vw,150px); }
.lp-2col { display: grid; grid-template-columns: repeat(auto-fit,minmax(320px,1fr)); gap: clamp(40px,6vw,88px); align-items: center; }
.lp-h2 { margin: 16px 0 0; font-family: var(--font-display), serif; font-weight: 600; font-size: clamp(30px,4.4vw,48px); line-height: 1.05; letter-spacing: -.02em; text-wrap: balance; }
.lp-sub { margin: 18px 0 0; font-size: 15.5px; color: var(--muted); max-width: 52ch; }
.lp-ctarow { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 32px; }
.lp-list { list-style: none; margin: 28px 0 0; padding: 0; display: flex; flex-direction: column; gap: 14px; }
.lp-list li { display: flex; gap: 14px; align-items: flex-start; font-size: 14.5px; color: var(--muted); line-height: 1.55; }
.lp-list .dot { flex: none; width: 5px; height: 5px; border-radius: 50%; background: var(--accent); margin-top: 9px; }
.lp-list b { color: var(--text); font-weight: 600; }

/* ---- AI speaking visual ---- */
.lp-call { border: 1px solid var(--line); border-radius: 26px; background: color-mix(in srgb, var(--card) 55%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); padding: clamp(44px,6vw,68px) 32px; display: flex; flex-direction: column; align-items: center; text-align: center; }
.lp-callring { position: relative; width: 140px; height: 140px; display: grid; place-items: center; }
.lp-callring .r1, .lp-callring .r2, .lp-callring .r3 { position: absolute; inset: 0; border-radius: 50%; border: 1px solid var(--line); }
.lp-callring .r1 { animation: ring 3s cubic-bezier(.22,.61,.36,1) infinite; }
.lp-callring .r2 { animation: ring 3s cubic-bezier(.22,.61,.36,1) 1.5s infinite; }
.lp-callring .r3 { border-color: var(--text); opacity: .5; }
.lp-callring b { font-family: var(--font-display), serif; font-weight: 600; font-size: 56px; }
.lp-call p { margin: 30px 0 0; font-size: 13.5px; color: var(--muted); max-width: 26ch; }
.lp-call .tags { display: flex; gap: 8px; margin-top: 22px; flex-wrap: wrap; justify-content: center; }
.lp-tag { font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; border: 1px solid var(--line); border-radius: 100px; padding: 5px 12px; color: var(--muted); }

/* ---- toolkit stage ---- */
.lp-secintro { max-width: 620px; margin-bottom: clamp(40px,6vw,64px); }
.lp-secintro p.tsub { margin: 16px 0 0; font-size: 15.5px; color: var(--muted); }
.lp-stage { position: relative; display: grid; grid-template-columns: 1fr clamp(150px,17vw,210px) 1fr; gap: clamp(18px,3vw,34px); align-items: center; }
.lp-stage svg[data-lines] { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; overflow: visible; }
.lp-col { position: relative; display: flex; flex-direction: column; gap: clamp(18px,3vw,34px); }
.lp-node { position: relative; background: color-mix(in srgb, var(--card) 55%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border: 1px solid var(--line); border-radius: 20px; padding: 22px 24px 12px; will-change: transform; transition: transform .5s cubic-bezier(.22,.61,.36,1), border-color .3s ease, box-shadow .5s ease; }
.lp-node:hover { border-color: var(--faint); box-shadow: 0 34px 64px -20px rgba(0,0,0,.28); }
.lp-node-hd { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
.lp-node h3 { margin: 0; font-family: var(--font-display), serif; font-weight: 600; font-size: 22px; letter-spacing: -.01em; }
.lp-node .ct { font-size: 10px; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--faint); }
.lp-node ul { list-style: none; margin: 14px 0 0; padding: 0; display: flex; flex-direction: column; }
.lp-node li { display: flex; gap: 12px; align-items: baseline; padding: 10px 0; border-top: 1px solid var(--line); }
.lp-node li .no { flex: none; font-size: 10px; color: var(--faint); letter-spacing: .08em; min-width: 18px; }
.lp-node li b { flex: none; font-weight: 600; font-size: 13.5px; min-width: 92px; }
.lp-node li .ds { font-size: 12.5px; color: var(--muted); line-height: 1.55; }
.lp-hub { position: relative; place-self: center; width: clamp(128px,15vw,176px); aspect-ratio: 1; }
.lp-hub .dash { position: absolute; inset: -14px; border-radius: 50%; border: 1px dashed var(--line); animation: spin 36s linear infinite; }
.lp-hub .core { position: absolute; inset: 0; border-radius: 50%; border: 1px solid var(--line); background: color-mix(in srgb, var(--card) 60%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); box-shadow: 0 20px 48px -12px rgba(0,0,0,.18); display: grid; place-items: center; text-align: center; }
.lp-hub .core > div { display: grid; place-items: center; gap: 5px; }
.lp-hub .hlogo { width: 34px; height: 34px; display: grid; place-items: center; }
.lp-hub .hlogo img { width: 100%; height: 100%; object-fit: contain; }
.lp-hub em { font-family: var(--font-display), serif; font-style: normal; font-weight: 700; font-size: 15px; }
.lp-hub .one { font-size: 8.5px; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: var(--faint); }

/* ---- leaderboard ---- */
.lp-lbcard { background: color-mix(in srgb, var(--card) 30%, transparent); backdrop-filter: blur(22px) saturate(1.3); -webkit-backdrop-filter: blur(22px) saturate(1.3); border: 1px solid var(--line); border-radius: 26px; padding: clamp(24px,3.4vw,36px); box-shadow: 0 24px 60px -30px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.35); }
.lp-lbhd { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; margin-bottom: 14px; }
.lp-lbhd span { font-size: 10px; font-weight: 600; letter-spacing: .18em; text-transform: uppercase; color: var(--faint); }
.lp-lb { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; }
.lb-row { display: flex; align-items: center; gap: 14px; padding: 12px 0; border-top: 1px solid var(--line); }
.lb-row.me { padding: 12px 14px; margin: 0 -14px; border-radius: 14px; background: var(--text); color: var(--paper); border-top: none; }
.lb-rank { flex: none; width: 20px; font-size: 11px; color: var(--faint); letter-spacing: .08em; }
.lb-row.me .lb-rank { color: inherit; opacity: .6; }
.lb-av { flex: none; width: 32px; height: 32px; border-radius: 50%; border: 1px solid var(--line); display: grid; place-items: center; font-family: var(--font-display), serif; font-weight: 600; font-size: 14px; }
.lb-av.top { border-color: var(--text); }
.lb-row.me .lb-av { border-color: var(--paper); }
.lb-name { flex: 1; font-size: 14px; font-weight: 600; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lb-lv { flex: none; font-size: 10px; letter-spacing: .1em; text-transform: uppercase; border: 1px solid var(--line); border-radius: 100px; padding: 3px 9px; color: var(--muted); }
.lb-row.me .lb-lv { border-color: color-mix(in srgb, var(--paper) 40%, transparent); color: inherit; opacity: .85; }
.lb-xp { flex: none; font-size: 12.5px; color: var(--muted); font-variant-numeric: tabular-nums; }
.lb-row.me .lb-xp { color: inherit; opacity: .85; }
.lp-lbnote { margin: 16px 0 0; font-size: 11px; letter-spacing: .06em; color: var(--faint); }

/* ---- pricing ---- */
.lp-phead { text-align: center; max-width: 620px; margin: 0 auto clamp(40px,6vw,64px); }
.lp-phead p.psub { margin: 16px 0 0; font-size: 15.5px; color: var(--muted); }
.lp-plans { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(280px,100%),1fr)); gap: 14px; }
.lp-plan { background: color-mix(in srgb, var(--card) 55%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border: 1px solid var(--line); border-radius: 22px; padding: clamp(30px,4vw,42px) clamp(24px,3vw,36px); display: flex; flex-direction: column; }
.lp-plan h3 { margin: 0; font-family: var(--font-display), serif; font-weight: 600; font-size: 24px; }
.lp-plan .psb { margin: 4px 0 0; font-size: 13px; color: var(--faint); }
.lp-plan .phd { display: flex; align-items: baseline; justify-content: space-between; gap: 10px; }
.lp-plan .pop { font-size: 10px; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); }
.lp-price { display: flex; align-items: baseline; gap: 8px; margin: 24px 0 0; }
.lp-price b { font-family: var(--font-display), serif; font-weight: 600; font-size: 40px; line-height: 1; }
.lp-price span { font-size: 13px; color: var(--muted); }
.lp-feats { list-style: none; margin: 24px 0; padding: 0; display: flex; flex-direction: column; gap: 11px; flex: 1; }
.lp-feats li { display: flex; gap: 10px; font-size: 14px; color: var(--muted); line-height: 1.5; }
.lp-feats li .dash { color: var(--accent); }
.lp-plancta { display: inline-flex; justify-content: center; font-weight: 600; font-size: 14.5px; padding: 13px 24px; border-radius: 100px; border: 1px solid var(--line); color: var(--text); }
.lp-plancta:hover { border-color: var(--text); color: var(--text); }
.lp-plancta.solid { background: var(--text); color: var(--paper); border-color: var(--text); }
.lp-plancta.solid:hover { opacity: .85; color: var(--paper); }
.lp-pnote { text-align: center; font-size: 14px; color: var(--muted); margin: 26px auto 0; max-width: 66ch; }
.lp-pnote b { color: var(--text); font-weight: 600; }
.lp-pnote a { font-weight: 600; color: var(--text); text-decoration: underline; text-underline-offset: 3px; }
.lp-pfine { text-align: center; color: var(--faint); font-size: 12.5px; margin: 14px 0 0; }

/* ---- FAQ ---- */
.lp-faqsec { max-width: 760px; }
.lp-faq { background: color-mix(in srgb, var(--card) 30%, transparent); backdrop-filter: blur(22px) saturate(1.3); -webkit-backdrop-filter: blur(22px) saturate(1.3); border: 1px solid var(--line); border-radius: 26px; padding: clamp(26px,4vw,48px); box-shadow: 0 24px 60px -30px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.35); }
.lp-faq h2 { margin: 0 0 20px; font-family: var(--font-display), serif; font-weight: 600; font-size: clamp(30px,4.4vw,48px); line-height: 1.05; letter-spacing: -.02em; text-align: center; }
.lp-faq details { border-bottom: 1px solid var(--line); }
.lp-faq summary { cursor: pointer; padding: 22px 0; font-family: var(--font-display), serif; font-weight: 600; font-size: clamp(17px,2.2vw,20px); display: flex; justify-content: space-between; align-items: center; gap: 18px; }
.lp-faq summary [data-pm] { color: var(--faint); transition: transform .3s ease; flex: none; font-weight: 400; }
.lp-faq details p { margin: 0; color: var(--muted); font-size: 15px; line-height: 1.7; padding: 0 0 22px; }

/* ---- final CTA ---- */
.lp-final { border-top: 1px solid var(--line); padding: clamp(96px,14vw,180px) clamp(20px,5vw,40px); text-align: center; }
.lp-finalcard { position: relative; overflow: hidden; background: color-mix(in srgb, var(--card) 30%, transparent); backdrop-filter: blur(22px) saturate(1.3); -webkit-backdrop-filter: blur(22px) saturate(1.3); border: 1px solid var(--line); border-radius: 30px; box-shadow: 0 24px 60px -30px rgba(0,0,0,.2), inset 0 1px 0 rgba(255,255,255,.35); max-width: 820px; margin: 0 auto; padding: clamp(48px,7vw,84px) clamp(24px,5vw,64px); }
.lp-finalcard .fin-tl, .lp-finalcard .fin-tr, .lp-finalcard .fin-bl, .lp-finalcard .fin-br {
  width: clamp(110px,16vw,180px); aspect-ratio: 1;
  background-image: url('/lessons/e-corner.webp'); opacity: .35; }
.lp-finalcard .fin-tl { top: -10px; left: -10px; transform: scaleY(-1); }
.lp-finalcard .fin-tr { top: -10px; right: -10px; transform: scale(-1,-1); }
.lp-finalcard .fin-bl { bottom: -10px; left: -10px; }
.lp-finalcard .fin-br { bottom: -10px; right: -10px; transform: scaleX(-1); }
.lp-finalcard > * { position: relative; }
.lp-finalcard .lp-orn { position: absolute; }
.lp-finalcard .flogo { width: 44px; height: 44px; display: inline-grid; place-items: center; margin-bottom: 26px; }
.lp-finalcard .flogo img { width: 100%; height: 100%; object-fit: contain; }
.lp-finalcard h2 { margin: 0; font-family: var(--font-display), serif; font-weight: 600; font-size: clamp(42px,7.5vw,88px); line-height: 1.04; letter-spacing: -.02em; text-wrap: balance; }
.lp-finalcard h2 span { color: var(--accent); }
.lp-finalcard p { margin: 24px auto 0; max-width: 46ch; font-size: clamp(15px,2vw,17.5px); color: var(--muted); }
.lp-finalcard .lp-pill { margin-top: 36px; }

/* ---- footer ---- */
.lp-foot { border-top: 1px solid var(--line); }
.lp-foot-in { max-width: 1120px; margin: 0 auto; padding: 44px clamp(20px,5vw,40px) 36px; }
.lp-foot-row { display: flex; flex-wrap: wrap; gap: 24px; align-items: center; justify-content: space-between; }
.lp-foot-brand { display: inline-flex; align-items: center; gap: 9px; }
.lp-foot-brand .fl { width: 24px; height: 24px; display: grid; place-items: center; }
.lp-foot-brand .fl img { width: 100%; height: 100%; object-fit: contain; }
.lp-foot-brand em { font-family: var(--font-display), serif; font-style: normal; font-weight: 700; font-size: 18px; }
.lp-foot nav { display: flex; flex-wrap: wrap; gap: 22px; font-size: 14px; color: var(--muted); }
.lp-foot-bot { margin-top: 26px; padding-top: 20px; border-top: 1px solid var(--line); display: flex; flex-wrap: wrap; gap: 10px; justify-content: space-between; color: var(--faint); font-size: 13px; }

/* ---- ornament layer: engraved corners, flowers, atlas ribbons ---- */
.lp-orn { position: absolute; pointer-events: none; background: center / contain no-repeat; }
.dark .lp-orn { filter: invert(1); }
.lp-hero { position: relative; }
.lp-hero .orn-tl { top: -8px; left: -14px; width: clamp(110px,16vw,210px); aspect-ratio: 1;
  background-image: url('/lessons/e-corner.webp'); transform: scaleY(-1); opacity: .5; }
.lp-hero .orn-tr { top: -8px; right: -14px; width: clamp(110px,16vw,210px); aspect-ratio: 1;
  background-image: url('/lessons/e-corner.webp'); transform: scale(-1,-1); opacity: .5; }
.lp-hero .orn-fl { bottom: 8px; left: 2%; width: clamp(80px,11vw,150px); aspect-ratio: .8;
  background-image: url('/lessons/g-qizgaldoq.webp'); opacity: .5; animation: float 7s ease-in-out infinite; }
.lp-hero .orn-fr { bottom: 8px; right: 2%; width: clamp(80px,11vw,150px); aspect-ratio: .8;
  background-image: url('/lessons/g-rose.webp'); opacity: .5; animation: float 8s ease-in-out 1.2s infinite; }
.lp-hero .orn-cl { top: 34%; left: -1%; width: clamp(64px,8vw,120px); aspect-ratio: 1;
  background-image: url('/lessons/e-girih.webp'); opacity: .5; animation: float 11s ease-in-out infinite; }
.lp-hero .orn-cr { top: 34%; right: -1%; width: clamp(64px,8vw,120px); aspect-ratio: 1;
  background-image: url('/lessons/e-girih.webp'); opacity: .5; transform: scaleX(-1); animation: float 13s ease-in-out 1.5s infinite; }
@media (max-width: 720px) { .lp-hero .orn-cl, .lp-hero .orn-cr { display: none; } }
@media (max-width: 720px) { .lp-hero .orn-fl, .lp-hero .orn-fr { display: none; } }

/* a quiet row of small qalampir motifs between chapters */
.lp-atlas { height: 26px; margin: 0 auto; max-width: 860px; opacity: .5;
  background-image: url('/lessons/m-qalampir.webp');
  background-size: auto 100%; background-repeat: space; background-position: center;
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); }
.dark .lp-atlas { filter: invert(1); opacity: .35; }

/* hero headline: each line rises out of a clipped window */
.lp-h1 .hl { display: block; overflow: hidden; padding-bottom: .08em; }
.lp-h1 .hl > span { display: inline-block; transform: translateY(110%); animation: hline 1s var(--ease, cubic-bezier(.22,.61,.36,1)) both; }
.lp-h1 .hl:nth-child(2) > span { animation-delay: .14s; }
@keyframes hline { to { transform: none; } }

/* ---- road screenshot ---- */
.lp-shot { position: relative; border: 1px solid var(--line); border-radius: 26px; overflow: hidden;
  background: var(--card); box-shadow: 0 24px 60px -30px rgba(0,0,0,.25); }
.lp-shot img { display: block; width: 100%; height: auto; }
.lp-shot img.shot-l { display: var(--disp-logo-l); }
.lp-shot img.shot-d { display: var(--disp-logo-d); }
.lp-shot::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 90px;
  background: linear-gradient(to bottom, transparent, var(--paper)); }
.lp-shot .orn-c { right: -8px; bottom: -8px; width: 130px; aspect-ratio: 1;
  background-image: url('/lessons/e-corner.webp'); transform: scaleX(-1); opacity: .4; z-index: 2; }

/* ---- coming soon bento ---- */
.lp-soon { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; }
.lp-scard { position: relative; overflow: hidden; border: 1px solid var(--line); border-radius: 22px;
  background: color-mix(in srgb, var(--card) 55%, transparent); padding: 26px 24px 24px;
  min-height: 190px; display: flex; flex-direction: column; justify-content: flex-end;
  transition: transform .5s cubic-bezier(.22,.61,.36,1), border-color .3s; }
.lp-scard:hover { transform: translateY(-4px); border-color: var(--faint); }
.lp-scard.s-duel { grid-column: span 4; min-height: 250px; }
.lp-scard.s-video { grid-column: span 2; }
.lp-scard.s-film { grid-column: span 2; }
.lp-scard.s-anime { grid-column: span 2; }
.lp-scard.s-pod { grid-column: span 2; }
.lp-scard.s-hist { grid-column: span 6; min-height: 220px; }
.lp-scard.s-hist p { max-width: 58ch; }
.lp-scard h3 { margin: 0; font-family: var(--font-display), serif; font-weight: 600; font-size: 21px; letter-spacing: -.01em; }
.lp-scard p { margin: 7px 0 0; font-size: 13.5px; color: var(--muted); line-height: 1.55; max-width: 42ch; }
.lp-scard .soon { position: absolute; top: 16px; right: 16px; font-family: var(--font-mono); font-size: 9.5px;
  letter-spacing: .16em; text-transform: uppercase; border: 1px solid var(--line-strong, var(--line));
  border-radius: 100px; padding: 4px 10px; color: var(--muted); background: color-mix(in srgb, var(--paper) 70%, transparent); }
.lp-scard .art { position: absolute; top: 12px; left: 14px; right: 14px; bottom: 78px;
  background: right top / contain no-repeat; opacity: .5; pointer-events: none; }
.dark .lp-scard .art { filter: invert(1); opacity: .4; }
.lp-scard.s-duel .art { background-image: url('/lessons/h-duel.webp'); background-position: right center; }
.lp-scard.s-video .art { background-image: url('/lessons/k-chiroq.webp'); opacity: .35; }
.lp-scard.s-film .art { background-image: url('/lessons/owl-bless.webp'); opacity: .55; }
.lp-scard.s-anime .art { background-image: url('/lessons/e-horse.webp'); opacity: .35; }
.lp-scard.s-pod .art { background-image: url('/lessons/k-dutor.webp'); opacity: .4; }
.lp-scard.s-hist .art { background-image: url('/lessons/e-temur1.webp'); background-position: right center; bottom: 12px; opacity: .45; }
.lp-scard.s-hist { background-image: radial-gradient(120% 120% at 100% 100%, color-mix(in srgb, var(--text) 6%, transparent), transparent 55%); }
.lp-scard.s-duel { background-image: radial-gradient(120% 120% at 100% 0%, color-mix(in srgb, var(--text) 6%, transparent), transparent 55%); }
.lp-scard.s-film { background-image: radial-gradient(120% 120% at 0% 100%, color-mix(in srgb, var(--text) 5%, transparent), transparent 55%); }
@media (max-width: 860px) {
  .lp-soon { grid-template-columns: 1fr 1fr; }
  .lp-scard.s-duel, .lp-scard.s-hist { grid-column: span 2; }
  .lp-scard.s-video, .lp-scard.s-film, .lp-scard.s-anime, .lp-scard.s-pod { grid-column: span 1; }
}
@media (max-width: 540px) { .lp-scard { grid-column: span 2 !important; } }

@media (prefers-reduced-motion: reduce) {
  .lp-atlas, .lp-hero .orn-fl, .lp-hero .orn-fr { animation: none !important; }
  .lp-h1 .hl > span { animation: none !important; transform: none; }
}

/* ---- phones ---- */
@media (max-width: 860px) { .lp-nav { display: none !important; } }
@media (max-width: 560px) {
  .lp-navcta { padding: 11px 16px !important; font-size: 13.5px !important; }
  .lp-login { font-size: 13.5px !important; }
  .lp-more > p { font-size: 15px; line-height: 1.68; }
  .lp-cta { flex-direction: column; align-items: stretch; gap: 10px !important; }
  .lp-cta a { justify-content: center; }
}
@media (max-width: 400px) { .lp-login { display: none !important; } }


/* ---- v3.75 additions: language toggle, stats strip, road stops, clock, tour, soon eta ---- */
.lp-lang { display: inline-flex; border: 1px solid var(--line); border-radius: 100px; padding: 3px; gap: 2px; }
.lp-lang button { border: 0; background: transparent; color: var(--muted); font-family: var(--font-mono), monospace; font-size: 11.5px; font-weight: 700; letter-spacing: .08em; padding: 6px 10px; border-radius: 100px; cursor: pointer; }
.lp-lang.bare { border: 0; padding: 0; gap: 8px; }
.lp-lang.bare button { padding: 0; color: var(--faint); }
.lp-lang.bare button:hover { color: var(--text); }
.lp-lang.bare button.on { background: transparent; color: var(--text); text-decoration: underline; text-underline-offset: 3px; }
.lp-lang button.on { background: var(--text); color: var(--paper); }
.lp-stats { max-width: 1120px; margin: 0 auto; padding: 0 clamp(20px,5vw,40px) clamp(40px,6vw,64px); display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 12px; }
.lp-stat { border: 1px solid var(--line); border-radius: 18px; padding: 18px 20px; background: color-mix(in srgb, var(--card) 55%, transparent); }
.lp-stat b { display: block; font-family: var(--font-display), serif; font-weight: 600; font-size: 30px; line-height: 1; letter-spacing: -.02em; }
.lp-stat span { display: block; margin-top: 8px; font-size: 12.5px; color: var(--muted); line-height: 1.4; }
.lp-stops { list-style: none; margin: 26px 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.lp-stops li { font-family: var(--font-mono), monospace; font-size: 11.5px; letter-spacing: .04em; border: 1px solid var(--line); border-radius: 100px; padding: 6px 12px; color: var(--muted); }
.lp-stops li.k { border-style: dashed; }
.lp-recipe { display: grid; grid-template-columns: repeat(auto-fit, minmax(100px, 1fr)); gap: 10px; margin-top: 26px; }
.lp-recipe div { border: 1px solid var(--line); border-radius: 16px; padding: 14px; }
.lp-recipe b { display: block; font-family: var(--font-display), serif; font-size: 20px; font-weight: 600; }
.lp-recipe span { display: block; margin-top: 4px; font-size: 12px; color: var(--muted); line-height: 1.4; }
.lp-gears { display: flex; flex-direction: column; gap: 10px; }
.lp-gear { border: 1px solid var(--line); border-radius: 18px; padding: 16px 18px; background: color-mix(in srgb, var(--card) 55%, transparent); display: flex; gap: 14px; align-items: baseline; }
.lp-gear b { flex: none; font-family: var(--font-display), serif; font-size: 20px; font-weight: 600; min-width: 84px; }
.lp-gear span { font-size: 13.5px; color: var(--muted); line-height: 1.5; }
.lp-chat { border: 1px solid var(--line); border-radius: 22px; padding: 18px; margin-top: 12px; background: color-mix(in srgb, var(--card) 55%, transparent); display: flex; flex-direction: column; gap: 10px; }
.lp-msg { max-width: 88%; padding: 10px 14px; border-radius: 16px; font-size: 13.5px; line-height: 1.5; border: 1px solid var(--line); }
.lp-msg.me { align-self: flex-end; background: var(--text); color: var(--paper); border-color: var(--text); }
.lp-msg.ai { align-self: flex-start; }
.lp-msg .who { display: block; font-family: var(--font-mono), monospace; font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; opacity: .6; margin-bottom: 4px; }
.lp-weeks { display: grid; grid-template-columns: repeat(52, 1fr); gap: 2px; margin-top: 18px; }
.lp-weeks i { aspect-ratio: 1; border-radius: 1px; background: var(--line); display: block; }
.lp-weeks i.on { background: var(--text); }
.lp-clockcard { border: 1px solid var(--line); border-radius: 26px; padding: clamp(24px,3.4vw,36px); background: color-mix(in srgb, var(--card) 40%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); }
.lp-clockcard .big { font-family: var(--font-display), serif; font-weight: 600; font-size: clamp(40px,6vw,64px); line-height: 1; letter-spacing: -.03em; }
.lp-clockcard .lbl { font-family: var(--font-mono), monospace; font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: var(--faint); margin-top: 8px; }
.lp-clockrow { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; margin-top: 22px; }
.lp-clockrow div { border: 1px solid var(--line); border-radius: 16px; padding: 14px 16px; }
.lp-clockrow b { font-family: var(--font-display), serif; font-size: 26px; font-weight: 600; display: block; }
.lp-clockrow span { font-size: 12px; color: var(--muted); }
.lp-tour { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 10px; margin-top: 28px; }
.lp-tour div { border: 1px solid var(--line); border-radius: 16px; padding: 14px; }
.lp-tour i { font-family: var(--font-mono), monospace; font-style: normal; font-size: 10px; letter-spacing: .14em; color: var(--faint); }
.lp-tour b { display: block; margin-top: 6px; font-size: 14px; font-weight: 600; }
.lp-scard .eta { font-family: var(--font-mono), monospace; font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--faint); margin-top: 10px; }
.lp-lb-empty { padding: 26px 0; text-align: center; font-size: 13px; color: var(--faint); }
.lp-price small { font-size: 12.5px; color: var(--faint); margin-left: 4px; }
.lp-feats li.off { opacity: .5; }
.lp-shot-note { margin: 10px 0 0; font-size: 11.5px; color: var(--faint); text-align: center; }
@media (max-width: 560px) { .lp-lang button { padding: 5px 8px; } .lp-clockrow { grid-template-columns: 1fr; } }
/* ================= COLLAGE + 3D (v7.50) =================
   Cut-out photographs on transparent ground, torn-paper blocks, and a
   wireframe globe built out of nothing but rotated rings. Everything here
   is ink and paper — the only colour on the page lives inside the images. */
.lp-cg { position: absolute; pointer-events: none; z-index: 0;
  filter: drop-shadow(0 18px 26px rgba(0,0,0,.16)); will-change: transform; }
.dark .lp-cg { filter: drop-shadow(0 18px 26px rgba(0,0,0,.55)) brightness(1.06); }
.lp-cg img { display: block; width: 100%; height: auto; }

.cg-owl { top: 4%; right: -2%; width: clamp(120px,16vw,230px); transform: rotate(3deg); }
.cg-clock { top: 46%; left: -3%; width: clamp(70px,9vw,132px); transform: rotate(-11deg); }
.cg-mic { bottom: -6%; right: 6%; width: clamp(64px,8vw,120px); transform: rotate(9deg); }
.cg-chest { bottom: -4%; left: 8%; width: clamp(78px,10vw,146px); transform: rotate(-6deg); }
.cg-girih { top: 2%; left: 4%; width: clamp(90px,12vw,168px); opacity: .5; transform: rotate(-4deg); }
@media (max-width: 860px) { .cg-mic, .cg-chest, .cg-girih { display: none; } .cg-owl { width: 108px; top: 1%; right: -4%; } .cg-clock { width: 62px; } }

/* torn strip, the one shape the collage borrows from paper */
.lp-torn { display: inline-block; background: var(--ink); color: var(--paper);
  padding: 4px 16px 6px; font-weight: 700;
  clip-path: polygon(0 8%,4% 2%,10% 7%,18% 1%,27% 6%,36% 0,46% 6%,56% 1%,66% 7%,76% 2%,85% 7%,93% 2%,100% 8%,100% 92%,94% 98%,86% 93%,77% 99%,67% 93%,57% 99%,47% 93%,37% 99%,28% 94%,19% 99%,10% 93%,4% 98%,0 92%); }

/* ---- the sticker rail ---- */
.lp-rail { border-top: 1px solid var(--line); border-bottom: 1px solid var(--line);
  padding: 26px 0; overflow: hidden; }
.lp-rail .row { display: flex; gap: clamp(38px,6vw,86px); width: max-content; align-items: center;
  animation: scrollx 34s linear infinite; }
.lp-rail .row img { height: clamp(52px,7vw,96px); width: auto; display: block;
  filter: drop-shadow(0 8px 12px rgba(0,0,0,.14)); }
.dark .lp-rail .row img { filter: drop-shadow(0 8px 12px rgba(0,0,0,.5)) brightness(1.08); }
.lp-rail .row b { font-family: var(--font-display), serif; font-size: clamp(22px,3.4vw,44px);
  white-space: nowrap; font-weight: 700; }
.lp-rail .row i { font-style: normal; color: var(--faint); font-size: 26px; }

/* ---- the globe: a real wireframe sphere, built from rotated rings ---- */
.lp-globe-sec { max-width: 1120px; margin: 0 auto; padding: clamp(56px,8vw,104px) clamp(20px,5vw,40px);
  display: grid; grid-template-columns: 1fr 1fr; gap: clamp(30px,5vw,64px); align-items: center; }
@media (max-width: 860px) { .lp-globe-sec { grid-template-columns: 1fr; } }
.lp-globe { --size: min(430px, 82vw); --r: calc(var(--size) / 2);
  position: relative; width: var(--size); height: var(--size); margin: 0 auto;
  perspective: 1400px; }
.lp-globe .ball { position: absolute; inset: 0; transform-style: preserve-3d;
  transform: rotateX(16deg); animation: globespin 30s linear infinite; }
@keyframes globespin { from { transform: rotateX(16deg) rotateY(0) } to { transform: rotateX(16deg) rotateY(360deg) } }
.lp-globe .mer, .lp-globe .lat {
  position: absolute; left: 50%; top: 50%; width: 100%; height: 100%;
  border: 1px solid color-mix(in srgb, var(--text) 55%, transparent);
  border-radius: 50%; backface-visibility: visible; }
.lp-globe .lat { border-color: color-mix(in srgb, var(--text) 34%, transparent); }
.lp-globe .lat.eq { border-width: 1.5px; border-color: color-mix(in srgb, var(--text) 78%, transparent); }
.lp-globe .pin { position: absolute; left: 50%; top: 50%; width: 11px; height: 11px;
  border-radius: 50%; background: var(--text); }
.lp-globe .pin::after { content: ""; position: absolute; inset: -8px; border-radius: 50%;
  border: 1.5px solid var(--text); animation: ring 2.8s ease-out infinite; }
.lp-globe .halo { position: absolute; inset: -7%; border-radius: 50%;
  border: 1px dashed color-mix(in srgb, var(--text) 30%, transparent);
  animation: spin 60s linear infinite; pointer-events: none; }
.lp-globe .shadow { position: absolute; left: 8%; right: 8%; bottom: -7%; height: 26px;
  border-radius: 50%; background: radial-gradient(ellipse, rgba(0,0,0,.20), transparent 70%);
  filter: blur(5px); }
.dark .lp-globe .shadow { background: radial-gradient(ellipse, rgba(0,0,0,.6), transparent 70%); }
@media (prefers-reduced-motion: reduce) {
  .lp-globe .ball, .lp-globe .halo, .lp-rail .row { animation: none !important; }
}

/* ---- scroll-driven entrances, a little richer than a fade ---- */
.lp [data-rise] { opacity: 0; transform: translateY(38px) scale(.985); filter: blur(6px);
  transition: opacity .9s cubic-bezier(.22,.61,.36,1), transform .9s cubic-bezier(.22,.61,.36,1), filter .9s; }
.lp [data-rise].in { opacity: 1; transform: none; filter: none; }
.lp [data-tilt] { transition: transform .5s cubic-bezier(.22,.61,.36,1); transform-style: preserve-3d; }
.lp [data-tilt]:hover { transform: perspective(900px) rotateX(3deg) rotateY(-4deg) translateY(-4px); }

`;

/* ---- the copy, in English; the Uzbek lives in src/lib/i18n/landing.ts ----
   Strings kept in these module-level arrays stay English here and are
   wrapped with t() at the render site. */
const LANG_KEY = "fl_intro_lang"; // the key the Welcome tour and Coming-soon page read

const STATS: [string, string][] = [
  ["16", "stops on the Lifelong Learning road"],
  ["3,600", "words · 180 units · A1–C1, with live pronunciation"],
  ["3", "AI gears: Fast · Wise · Genius"],
  ["17 + 15", "articles and listening videos, with transcripts"],
];

const ROAD_RECIPE: [string, string][] = [
  ["1", "table — the rule in one breath"],
  ["3", "mini-games: match, sort, speed"],
  ["5", "questions — checked at once"],
  ["20", "question checkpoint test"],
];
/* Unit 1 — the lesson titles stay English, because that is the lesson's name
   ("Articles" here is the grammar topic, not the reading section). Only the
   chest is an interface word, so it alone is marked for translation. */
const ROAD_STOPS: [string, boolean][] = [
  ["Introduction", false], ["Alphabet & sounds", false], ["Personal pronouns", false],
  ["Verb to be", false], ["To be: negative & questions", false], ["Articles", false],
  ["Singular & plural nouns", false], ["Reward chest", true], ["Checkpoint 1", false],
];

const AI_GEARS: [string, string][] = [
  ["Fast", "Quick answers for everyday questions."],
  ["Wise", "Explains the rule more deeply, with examples."],
  ["Genius", "The strongest model: hard questions, checking your own sentences."],
];

const SPEAKING_LIST: [string, string][] = [
  ["Band score with reasons.", "Fluency, lexis, grammar and pronunciation, each marked on its own."],
  ["Transcript.", "Read what you said and see where you paused."],
  ["Corrections.", "Wrong sentence → right sentence, side by side."],
];

const CLOCK_LIST: [string, string][] = [
  ["Pomodoro.", "25 minutes of focus, 5 of rest. Every session lands in your report."],
  ["Target.", "Your IELTS date or your own — see how many days are left, every day."],
  ["Life in weeks.", "A grid of the weeks you have lived since your birthday. Quiet, but it wakes you up."],
];
const CLOCK_ROW: [string, string][] = [["25:00", "Pomodoro"], ["112 days", "to your target"]];

const TOUR_STEPS: string[] = [
  "Learn", "Your road", "Your target", "Practice", "My Life", "Flamona is always here", "Profile",
];

const FREE_FEATS: string[] = [
  "The Lifelong Learning road: lessons, games, checkpoints",
  "Clock: Pomodoro, target, life in weeks",
  "3,600 words with Flamona's voice",
  "Articles and listening videos",
  "AI Speaking — 8 minutes a week",
  "Flamona Free AI — 25K tokens every week",
];
const STD_FEATS: string[] = [
  "Everything in Free",
  "Flamona Fast — 90K tokens a week, three and a half times the free allowance",
  "AI grading of your summaries and retellings",
  "Transcript check — every word you type verified",
  "AI Speaking — 15 minutes a week",
  "\"Learn more with AI\" in a lesson, on Fast",
];
const PRO_FEATS: string[] = [
  "Everything in Standard",
  "Flamona Wise — 40K tokens a month of the deeper model",
  "Flamona Fast — 250K tokens a week",
  "AI Speaking — 35 minutes a week, with IELTS mock feedback",
  "Talk one-to-one with Flamona, your coach",
  "Extra speaking minutes 3 000 so'm each",
];

const FAQ: [string, string][] = [
  ["What is Flamona?", "A place to learn English one stop at a time. Lessons sit along a road: at every stop a table, three mini-games, five questions, then a chest. Beside you: Flamona AI, an IELTS Speaking mock and the Clock. All of it in an Uzbek setting, in two languages."],
  ["What is free?", "The whole road: lessons, games, checkpoint tests. The Clock, 3,600 words with live pronunciation, articles and listening videos, 8 minutes of AI Speaking a week and Flamona Free AI — 25K tokens every week. No card needed."],
  ["Which plan should I take?", "Standard (39 000) gives you Flamona Fast — 90K tokens a week — and has the AI read your writing. Pro (99 000) adds the Wise model, 250K Fast a week and 35 minutes with the speaking coach. Ultra (129 000) adds Genius, the biggest allowances and 50 minutes. Free still gives you the whole course."],
  ["Who is Flamona AI?", "A tutor in three gears: Fast for quick answers, Wise for deeper explanations, Genius for the strongest model. It knows your profile: the stop you are on, the question you missed. It answers in Uzbek or English."],
  ["Is it made for Uzbek learners?", "Yes. The interface is bilingual, every lesson table has Uzbek notes, and the ornament is ours: girih, islimi, ikat. This is not a foreign app."],
  ["How do I pay?", "By Click, Payme or Humo card. Choose a plan, send the payment screenshot through Telegram, and the plan is activated, usually within a few hours."],
  ["Do I need to install anything?", "No. Flamona runs in your browser on phone, tablet and desktop. Your progress is saved to your account automatically."],
];

/* ---- content data ---- */
const MQ1: [string, string][] = [
  ["get the hang of", "idiom"], ["coherent", "adj"], ["prevalent", "adj"], ["eloquent", "adj"],
  ["resilient", "adj"], ["meticulous", "adj"], ["profound", "adj"], ["vivid", "adj"],
];
const MQ2: [string, string][] = [
  ["pick up", "phrasal v"], ["candid", "adj"], ["intricate", "adj"], ["pragmatic", "adj"],
  ["versatile", "adj"], ["nuance", "noun"], ["ambiguous", "adj"], ["subtle", "adj"],
];

type ToolNode = { node: string; title: string; count: string; items: [string, string, string][] };
const TOOLS_LEFT: ToolNode[] = [
  { node: "learn", title: "Learn", count: "4", items: [
    ["01", "Road", "The Lifelong Learning road: 55 stops, lessons and chests."],
    ["02", "Study", "180 units, 3,600 words, flashcards with audio."],
    ["03", "Review", "Spaced repetition brings words back just in time."],
    ["04", "Quiz", "Multiple choice, typing and listening modes."],
  ] },
  { node: "track", title: "Track", count: "4", items: [
    ["05", "Progress", "XP, levels, streaks and a journey heatmap."],
    ["06", "Clock", "Pomodoro, target countdown, life in weeks."],
    ["07", "Achievements", "Badges from first words to long streaks."],
    ["08", "Bookmarks", "Save any word anywhere, drill it later."],
  ] },
  { node: "together", title: "Together", count: "2", items: [
    ["09", "People & Chat", "Profiles, followers, real-time messages."],
    ["10", "Leaderboard", "The community board, updated live."],
  ] },
];
const TOOLS_RIGHT: ToolNode[] = [
  { node: "practice", title: "Practice", count: "3", items: [
    ["11", "Speaking", "IELTS Speaking mock: AI examiner, band, transcript."],
    ["12", "Listening", "Videos and dictation, with transcripts."],
    ["13", "Articles", "Graded reading with tap-to-translate."],
  ] },
  { node: "ai", title: "AI", count: "3", items: [
    ["14", "Lesson AI", "Inside the lesson: explain again, more examples, check my sentence."],
    ["15", "Flamona Chat", "One assistant in three gears: Fast, Wise, Genius."],
    ["16", "Planning", "To-dos and study plans, drafted with AI."],
  ] },
];

type LbRow = { name: string; lvl: number; xp: string; me?: boolean };

function Logos({ size }: { size?: number }) {
  const s = size ? { width: size, height: size } : undefined;
  return (
    <>
      <img src="/logo.png" alt="" className="logo-l" style={s} />
      <img src="/logo-dark.png" alt="" className="logo-d" style={s} />
    </>
  );
}

function MqRow({ words, rev }: { words: [string, string][]; rev?: boolean }) {
  const doubled = [...words, ...words];
  return (
    <div className={`lp-mq-row${rev ? " rev" : ""}`}>
      {doubled.map(([w, pos], i) => (
        <span className="lp-mq-item" key={`${w}-${i}`}>
          <span className="w">{w} <em>{pos}</em></span>
          <i />
        </span>
      ))}
    </div>
  );
}

function ToolCard({ card }: { card: ToolNode }) {
  const t = useT();
  return (
    <article className="lp-node" data-node={card.node}>
      <div className="lp-node-hd">
        <h3>{t(card.title)}</h3>
        <span className="ct">{card.count} {t("tools")}</span>
      </div>
      <ul>
        {card.items.map(([no, name, desc]) => (
          <li key={no}>
            <span className="no">{no}</span>
            <b>{name}</b>
            <span className="ds">{t(desc)}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}

/* 52 × 16 week grid — a small taste of the "life in weeks" page */
function Weeks({ on }: { on: number }) {
  const cells = 52 * 16;
  return (
    <div className="lp-weeks" aria-hidden="true">
      {Array.from({ length: cells }, (_, i) => <i key={i} className={i < on ? "on" : ""} />)}
    </div>
  );
}

export default function Home() {
  const { ready, user, state, applyTheme, applyLang } = useVocab();
  const router = useRouter();
  const t = useT();
  const lang = useLang();
  const [rows, setRows] = useState<LbRow[] | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sniffed = useRef(false);

  useEffect(() => { if (ready && user) router.replace("/dashboard"); }, [ready, user, router]);

  /* language: the store's saved choice → the tour's older key → the browser
     (uz / ru visitors get Uzbek) → English. Only ever runs for a visitor who
     has never chosen, so a learner's setting is never overwritten. */
  useEffect(() => {
    if (!ready || user || sniffed.current) return;
    sniffed.current = true;
    try {
      if (localStorage.getItem("vw_lang")) return;
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === "uz" || saved === "en") { applyLang(saved); return; }
      const nav = (navigator.language || "").toLowerCase();
      if (nav.startsWith("uz") || nav.startsWith("ru")) applyLang("uz");
    } catch {}
  }, [ready, user, applyLang]);

  /* the switch: the store keeps it, and "fl_intro_lang" keeps the Welcome
     tour and the Coming-soon page in step */
  const setLang = (l: Lang) => {
    applyLang(l);
    track("lang", { lang: l });
    try { localStorage.setItem(LANG_KEY, l); } catch {}
  };

  /* live leaderboard — real learners via the public, anonymous-safe RPC
     (first name + initial, XP only); no sample names, ever */
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase().rpc("public_leaderboard", { limit_n: 6 });
        if (!alive) return;
        if (error) throw error;
        const fmt = (n: number) => String(n || 0).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
        const lvl = (xp: number) => Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
        const list = (data || []) as { name: string; xp: number }[];
        setRows(list.slice(0, 6).map((p) => ({ name: p.name || "Learner", lvl: lvl(p.xp), xp: fmt(p.xp) })));
      } catch { if (alive) setRows([]); }
    })();
    return () => { alive = false; };
  }, []);

  /* scroll reveals */
  useEffect(() => {
    const reveals = Array.from(document.querySelectorAll<HTMLElement>(".lp [data-reveal], .lp [data-rise]"));
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) { reveals.forEach((el) => el.classList.add("in")); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { (e.target as HTMLElement).classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    reveals.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  /* the collage drifts as the page moves — a few pixels, never a jolt */
  useEffect(() => {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bits = Array.from(document.querySelectorAll<HTMLElement>(".lp [data-par]"));
    if (!bits.length) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const y = window.scrollY;
      bits.forEach((el) => {
        const k = Number(el.dataset.par || 0);
        el.style.setProperty("--dy", `${(y * k).toFixed(1)}px`);
        el.style.translate = `0 ${(y * k).toFixed(1)}px`;
      });
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) cancelAnimationFrame(frame); };
  }, []);

  /* tools stage: connector lines from the hub to each card */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const svg = stage.querySelector<SVGSVGElement>("[data-lines]");
    const hub = stage.querySelector<HTMLElement>("[data-hub]");
    const cards = Array.from(stage.querySelectorAll<HTMLElement>("[data-node]"));
    if (!svg || !hub) return;
    const pulse = !(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    function drawLines() {
      if (!stage || !svg || !hub) return;
      const sr = stage.getBoundingClientRect();
      if (!sr.width) return;
      svg.setAttribute("viewBox", `0 0 ${sr.width} ${sr.height}`);
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      const hr = hub.getBoundingClientRect();
      const hx = hr.left - sr.left + hr.width / 2, hy = hr.top - sr.top + hr.height / 2;
      const ns = "http://www.w3.org/2000/svg";
      cards.forEach((c, i) => {
        const cr = c.getBoundingClientRect();
        const cx = cr.left - sr.left + cr.width / 2, cy = cr.top - sr.top + cr.height / 2;
        const dx = cx - hx, dy = cy - hy;
        let d: string;
        if (Math.abs(dx) > Math.abs(dy)) d = `M ${hx} ${hy} C ${hx + dx / 2} ${hy}, ${hx + dx / 2} ${cy}, ${cx} ${cy}`;
        else d = `M ${hx} ${hy} C ${hx} ${hy + dy / 2}, ${cx} ${hy + dy / 2}, ${cx} ${cy}`;
        const base = document.createElementNS(ns, "path");
        base.setAttribute("d", d); base.setAttribute("fill", "none");
        base.setAttribute("stroke", "var(--line)"); base.setAttribute("stroke-width", "1.5");
        svg.appendChild(base);
        if (pulse) {
          const p = document.createElementNS(ns, "path");
          p.setAttribute("d", d); p.setAttribute("fill", "none");
          p.setAttribute("stroke", "var(--text)"); p.setAttribute("stroke-width", "1.5");
          p.setAttribute("stroke-linecap", "round"); p.setAttribute("stroke-dasharray", "6 139");
          p.style.opacity = ".65";
          p.style.animation = "dashmove 5.2s linear infinite";
          p.style.animationDelay = `${i * -1.05}s`;
          svg.appendChild(p);
        }
      });
    }

    drawLines();
    let ro: ResizeObserver | null = null;
    if ("ResizeObserver" in window) { ro = new ResizeObserver(drawLines); ro.observe(stage); }
    window.addEventListener("resize", drawLines);
    const tm = setTimeout(drawLines, 500);
    return () => { ro?.disconnect(); window.removeEventListener("resize", drawLines); clearTimeout(tm); };
  }, [lang]);

  const toggleTheme = () => applyTheme(state.theme === "dark" ? "light" : "dark");
  const soonCards = SOON.filter((s) => ["duels", "video-lessons", "cartoon", "anime", "podcasts", "history"].includes(s.slug));
  const soonClass: Record<string, string> = { duels: "s-duel", "video-lessons": "s-video", cartoon: "s-film", anime: "s-anime", podcasts: "s-pod", history: "s-hist" };

  /* EN / UZ — two plain mono words, in the header and again in the footer */
  const langSwitch = (bare?: boolean) => (
    <div className={`lp-lang${bare ? " bare" : ""}`} role="group" aria-label={t("Language")}>
      <button type="button" className={lang === "en" ? "on" : ""} onClick={() => setLang("en")} aria-pressed={lang === "en"}>EN</button>
      <button type="button" className={lang === "uz" ? "on" : ""} onClick={() => setLang("uz")} aria-pressed={lang === "uz"}>UZ</button>
    </div>
  );

  return (
    <div className="lp">
      <style>{CSS}</style>

      {/* ============ BACKGROUND GRID ============ */}
      <div className="lp-bg" data-bg="" aria-hidden="true">
        <div className="g" />
        <div className="o1" />
        <div className="o2" />
      </div>

      {/* ============ NAV ============ */}
      <header className="lp-header" data-screen-label="Nav">
        <div className="lp-header-in">
          <a href="#" className="lp-brand" aria-label={t("Flamona home")}>
            <span className="lp-logo"><Logos /></span>
            <em>Flamona</em>
          </a>
          <nav className="lp-nav" aria-label={t("Primary")}>
            <a href="#road">{t("Road")}</a>
            <a href="#ai">{t("Tutor")}</a>
            <a href="#speaking">Speaking</a>
            <a href="#clock">Clock</a>
            <a href="#pricing">{t("Pricing")}</a>
            <a href="#faq">{t("FAQ")}</a>
          </nav>
          <div className="lp-navright">
            {langSwitch()}
            <Link className="lp-login" href="/auth">{t("Log in")}</Link>
            <button className="lp-theme" onClick={toggleTheme} aria-label={t("Toggle dark and light theme")}>
              <svg className="moon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
              <svg className="sun" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2.4M12 19.6V22M4.2 4.2 5.9 5.9M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8 5.9 18.1M18.1 5.9 19.8 4.2" /></svg>
            </button>
          </div>
        </div>
      </header>
      <div aria-hidden="true" style={{ height: 70 }} />

      <main>
        {/* ============ HERO ============ */}
        <section className="lp-hero" data-screen-label="Hero">
          <span className="lp-orn orn-tl" aria-hidden="true" />
          <span className="lp-orn orn-tr" aria-hidden="true" />
          <span className="lp-orn orn-fl" aria-hidden="true" />
          <span className="lp-orn orn-fr" aria-hidden="true" />
          <span className="lp-orn orn-cl" aria-hidden="true" />
          <span className="lp-orn orn-cr" aria-hidden="true" />
          <p className="lp-kicker u0">Flamona · Lifelong Learning</p>
          <h1 className="lp-h1 u1" key={lang}>
            <span className="hl"><span>{t("English is a road.")}</span></span>
            <span className="hl"><span><em>{t("Walk it one stop at a time.")}</em></span></span>
          </h1>
          <p className="lp-lead u2"><b>{t("25 minutes a day. One stop.")}</b> {t("Flamona remembers the rest.")}</p>
          <details className="lp-more u3" style={{ margin: "18px auto 0", maxWidth: "56ch", textAlign: "center" }}>
            <summary>{t("Read more")}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg></summary>
            <div className="lp-more-body"><p>{t("Flamona is a calm place to learn English, made in Uzbekistan. Lessons sit along a road, stop by stop: a table, three games, five questions, then a chest. Flamona AI is beside you inside every lesson and in the main chat, in Uzbek or English. Take the IELTS Speaking mock with an AI examiner as often as you like. And the Clock quietly reminds you that time obeys no one.")}</p></div>
          </details>
          <div className="lp-cta u4">
            <Link className="lp-pill solid" href="/auth?mode=register">{t("Start free →")}</Link>
            <a className="lp-pill ghost" href="#road">{t("See the road")}</a>
          </div>
        </section>

        {/* ============ REAL NUMBERS ============ */}
        <section className="lp-stats" aria-label={t("Flamona in numbers")} data-reveal="">
          {STATS.map(([n, l]) => (
            <div className="lp-stat" key={l}><b>{t(n)}</b><span>{t(l)}</span></div>
          ))}
        </section>

        {/* ============ STICKER RAIL ============ */}
        <section className="lp-rail" aria-hidden="true" data-screen-label="Rail">
          <div className="row">
            {[0, 1].map((k) => (
              <span key={k} style={{ display: "flex", gap: "inherit", alignItems: "center" }}>
                <img src="/collage/owl.webp" alt="" />
                <b>one stop a day</b><i>✳</i>
                <img src="/collage/clock.webp" alt="" />
                <b>25 minutes</b><i>✳</i>
                <img src="/collage/mic.webp" alt="" />
                <b>speak it out loud</b><i>✳</i>
                <img src="/collage/chest.webp" alt="" />
                <b>open the chest</b><i>✳</i>
                <img src="/collage/book.webp" alt="" />
                <b>read the real thing</b><i>✳</i>
                <img src="/collage/match.webp" alt="" />
                <b>keep the streak</b><i>✳</i>
              </span>
            ))}
          </div>
        </section>

        {/* ============ THE GLOBE ============ */}
        <section className="lp-globe-sec" data-screen-label="Globe" data-rise="">
          <div>
            <p className="lp-kicker">{t("One language, one road")}</p>
            <h2 className="lp-h2" style={{ marginTop: 10 }}>
              {t("The world already speaks English.")}
              <br />
              <em>{t("You just need the road.")}</em>
            </h2>
            <p className="lp-lead" style={{ margin: "16px 0 0", maxWidth: "46ch" }}>
              {t("More than 1.5 billion people speak English, and most of them learned it — they were not born to it. The difference is not talent. It is order.")}
            </p>
            <div className="lp-cta" style={{ justifyContent: "flex-start", marginTop: 26 }}>
              <Link className="lp-pill solid" href="/auth?mode=register">{t("Start free →")}</Link>
            </div>
          </div>
          <div className="lp-globe" aria-hidden="true">
            <span className="shadow" />
            <div className="ball">
              {/* meridians: full circles turned about the pole */}
              {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5].map((d) => (
                <span key={`m${d}`} className="mer" style={{ transform: `translate(-50%,-50%) rotateY(${d}deg)` }} />
              ))}
              {/* parallels: each one a smaller circle, laid flat and lifted */}
              {[-60, -40, -20, 0, 20, 40, 60].map((la) => {
                const r = Math.cos((la * Math.PI) / 180);
                const y = -Math.sin((la * Math.PI) / 180);
                return (
                  <span
                    key={`l${la}`}
                    className={`lat ${la === 0 ? "eq" : ""}`}
                    style={{
                      width: `${r * 100}%`,
                      height: `${r * 100}%`,
                      transform: `translate(-50%,-50%) translateY(${y * 50}%) rotateX(90deg)`,
                    }}
                  />
                );
              })}
              {/* three stops on the surface, turning with it */}
              {[[18, 34], [-40, 12], [96, -20]].map(([lon, lat]) => (
                <span
                  key={`p${lon}`}
                  className="pin"
                  style={{ transform: `translate(-50%,-50%) rotateY(${lon}deg) rotateX(${-lat}deg) translateZ(calc(var(--r) + 1px))` }}
                />
              ))}
            </div>
            <span className="halo" />
          </div>
        </section>

        {/* ============ WORD MARQUEE ============ */}
        <section className="lp-mq" data-screen-label="Word marquee" aria-label={t("A sample of the vocabulary")}>
          <div className="lp-mq-mask" aria-hidden="true">
            <MqRow words={MQ1} />
            <MqRow words={MQ2} rev />
          </div>
          <p className="lp-mq-note">{t("From the library — 3,600 words · 180 units · A1–C1 · with audio")}</p>
        </section>

        <div className="lp-atlas" aria-hidden="true" />

        {/* ============ THE ROAD ============ */}
        <section id="road" className="lp-sec" data-screen-label="Lifelong Learning road">
          <div className="lp-2col" data-reveal="">
            <div>
              <p className="lp-kicker">{t("The Lifelong Learning road")}</p>
              <h2 className="lp-h2">{t("Every lesson is a stop.")}<br /><em style={{ fontStyle: "italic", fontWeight: 500 }}>{t("Every stop pays you back.")}</em></h2>
              <p className="lp-sub">{t("Grammar lives on a road drawn in Uzbek ornament: girih tiles, ikat, caravans and gardens. You always see where you stand.")}</p>
              <div className="lp-recipe">
                {ROAD_RECIPE.map(([n, l]) => <div key={l}><b>{n}</b><span>{t(l)}</span></div>)}
              </div>
              <p className="lp-kicker" style={{ marginTop: 26, fontSize: 10.5 }}>{t("Unit 1 stops")}</p>
              <ul className="lp-stops">
                {ROAD_STOPS.map(([s, tr], i) => <li key={s} className={i >= 7 ? "k" : ""}>{tr ? t(s) : s}</li>)}
              </ul>
              <div className="lp-ctarow">
                <Link className="lp-pill solid" href="/auth?mode=register">{t("Walk the road →")}</Link>
              </div>
            </div>
            <div>
              <div className="lp-shot" aria-label={t("A real screenshot of the Lifelong Learning road inside Flamona")}>
                <img className="shot-l" src="/landing/road-light.webp" alt={t("A real screenshot of the Lifelong Learning road inside Flamona")} loading="lazy" />
                <img className="shot-d" src="/landing/road-dark.webp" alt="" loading="lazy" />
                <span className="lp-orn orn-c" aria-hidden="true" />
              </div>
              <p className="lp-shot-note">{t("Screenshot taken from the app itself.")}</p>
            </div>
          </div>
        </section>

        {/* ============ FLAMONA AI ============ */}
        <section id="ai" className="lp-sec tail" data-screen-label="Flamona AI">
          <div className="lp-2col" data-reveal="">
            <div>
              <div className="lp-gears">
                {AI_GEARS.map(([g, d]) => <div className="lp-gear" key={g}><b>{g}</b><span>{t(d)}</span></div>)}
              </div>
              <div className="lp-chat" aria-hidden="true">
                <div className="lp-msg me"><span className="who">{t("You")}</span>{t("Is \"I am agree\" correct?")}</div>
                <div className="lp-msg ai"><span className="who">Flamona · Wise</span>{t("No. \"Agree\" is a verb, so it needs no \"am\": I agree ✓. \"I am agreed\" is wrong too. Try: \"I agree with you.\"")}</div>
              </div>
            </div>
            <div>
              <p className="lp-kicker">Flamona AI</p>
              <h2 className="lp-h2">{t("A tutor always beside you.")}<br />{t("Inside the lesson and in the chat.")}</h2>
              <p className="lp-sub">{t("Flamona knows your profile: which stop you are on, which question you missed. So the answer is not generic — it is yours.")}</p>
              <p className="lp-sub" style={{ fontSize: 13.5 }}>{t("\"Learn more with AI\" inside a lesson starts with Standard. The main chat is for everyone, with a weekly limit.")}</p>
              <div className="lp-ctarow">
                <Link className="lp-pill solid" href="/auth?mode=register">{t("Start free →")}</Link>
              </div>
            </div>
          </div>
        </section>

        {/* ============ SPEAKING MOCK ============ */}
        <section id="speaking" className="lp-sec tail" data-screen-label="Speaking mock">
          <div className="lp-2col" data-reveal="">
            <div>
              <p className="lp-kicker">IELTS Speaking mock</p>
              <h2 className="lp-h2">{t("Take the Speaking test")}<br />{t("with an AI examiner, as often as you like.")}</h2>
              <p className="lp-sub">{t("Parts 1, 2 and 3, like the real exam. At the end: a band score, the full transcript and a correction for every mistake. No partner needed.")}</p>
              <ul className="lp-list">
                {SPEAKING_LIST.map(([b, d]) => <li key={b}><span className="dot" aria-hidden="true" /><span><b>{t(b)}</b> {t(d)}</span></li>)}
              </ul>
              <div className="lp-ctarow">
                <Link className="lp-pill solid" href="/auth?mode=register">{t("Try it free →")}</Link>
              </div>
            </div>
            <div className="lp-call" aria-hidden="true">
              <div className="lp-callring">
                <span className="r1" />
                <span className="r2" />
                <span className="r3" />
                <b>6.5</b>
              </div>
              <p>{t("Live voice. Question — answer — score. One session up to 8 minutes.")}</p>
              <div className="tags">
                <span className="lp-tag">{t("Free · 8 min / week")}</span>
                <span className="lp-tag">{t("Pro · 35 min / week")}</span>
              </div>
            </div>
          </div>
        </section>

        {/* ============ CLOCK ============ */}
        <section id="clock" className="lp-sec tail" data-screen-label="Clock">
          <div className="lp-2col" data-reveal="">
            <div className="lp-clockcard" aria-hidden="true">
              <div className="big">{t("1,743")}</div>
              <div className="lbl">{t("weeks lived")}</div>
              <Weeks on={1743 - 52 * 17} />
              <div className="lp-clockrow">
                {CLOCK_ROW.map(([n, l]) => <div key={l}><b>{t(n)}</b><span>{t(l)}</span></div>)}
              </div>
            </div>
            <div>
              <p className="lp-kicker">Clock</p>
              <h2 className="lp-h2">{t("Time obeys")}<br /><em style={{ fontStyle: "italic", fontWeight: 500 }}>{t("no one.")}</em></h2>
              <p className="lp-sub">{t("A 25/5 Pomodoro, a countdown to your target and your life in weeks, on one page. No other language app has this.")}</p>
              <ul className="lp-list">
                {CLOCK_LIST.map(([b, d]) => <li key={b}><span className="dot" aria-hidden="true" /><span><b>{t(b)}</b> {t(d)}</span></li>)}
              </ul>
              <div className="lp-ctarow">
                <Link className="lp-pill ghost" href="/clock">{t("Open the Clock →")}</Link>
              </div>
            </div>
          </div>
        </section>

        {/* ============ WELCOME TOUR ============ */}
        <section id="tour" className="lp-sec tail" data-screen-label="Welcome tour">
          <div className="lp-secintro" data-reveal="">
            <p className="lp-kicker">{t("Welcome")}</p>
            <h2 className="lp-h2">{t("You know what to do from the first minute.")}</h2>
            <p className="tsub">{t("After signing up, Flamona walks you through the app in 7 steps, in Uzbek or English. Then the first stop.")}</p>
          </div>
          <div className="lp-tour" data-reveal="">
            {TOUR_STEPS.map((s, i) => <div key={s}><i>{String(i + 1).padStart(2, "0")} / 07</i><b>{t(s)}</b></div>)}
          </div>
        </section>

        {/* ============ TOOLKIT ============ */}
        <section id="tools" className="lp-sec tail" data-screen-label="Toolkit">
          <div className="lp-secintro" data-reveal="">
            <p className="lp-kicker">{t("The toolkit")}</p>
            <h2 className="lp-h2">{t("More than memorising.")}<br />{t("A whole life in English.")}</h2>
            <p className="tsub">{t("Sixteen quiet tools, one calm system. All of them serve one goal: that you come back every day.")}</p>
          </div>
          <div data-reveal="">
            <div className="lp-stage" data-tools-stage="" ref={stageRef}>
              <svg data-lines="" aria-hidden="true" preserveAspectRatio="none" />
              <div className="lp-col">
                {TOOLS_LEFT.map((tn) => <ToolCard key={tn.node} card={tn} />)}
              </div>
              <div className="lp-hub" data-hub="">
                <span className="dash" aria-hidden="true" />
                <div className="core">
                  <div>
                    <span className="hlogo"><Logos /></span>
                    <em>Flamona</em>
                    <span className="one">{t("One system")}</span>
                  </div>
                </div>
              </div>
              <div className="lp-col">
                {TOOLS_RIGHT.map((tn) => <ToolCard key={tn.node} card={tn} />)}
              </div>
            </div>
          </div>
        </section>

        {/* ============ LEADERBOARD (real) ============ */}
        <section id="leaderboard" className="lp-sec tail" data-screen-label="Leaderboard">
          <div className="lp-2col" data-reveal="">
            <div>
              <p className="lp-kicker">{t("Leaderboard")}</p>
              <h2 className="lp-h2">{t("Every XP counts.")}<br />{t("See where you stand.")}</h2>
              <p className="lp-sub">{t("Every studied word, every test and every speaking session earns XP, and the board updates live for the whole community. These are real learners, right now.")}</p>
              <div className="lp-ctarow">
                <Link className="lp-pill solid" href="/auth?mode=register">{t("Join the board →")}</Link>
              </div>
            </div>
            <div className="lp-lbcard">
              <div className="lp-lbhd">
                <span>{t("All time")}</span>
                <span>XP</span>
              </div>
              {rows === null ? (
                <p className="lp-lb-empty">{t("Loading the board…")}</p>
              ) : rows.length === 0 ? (
                <p className="lp-lb-empty">{t("The board is empty for now.")}</p>
              ) : (
                <ol id="lb-list" className="lp-lb">
                  {rows.map((r, i) => (
                    <li className={`lb-row${r.me ? " me" : ""}`} key={`${r.name}-${i}`}>
                      <span className="lb-rank">{(i < 9 ? "0" : "") + (i + 1)}</span>
                      <span className={`lb-av${i === 0 && !r.me ? " top" : ""}`}>{r.name.charAt(0).toUpperCase()}</span>
                      <span className="lb-name">{r.name}</span>
                      <span className="lb-lv">Lv {r.lvl}</span>
                      <span className="lb-xp">{r.xp}</span>
                    </li>
                  ))}
                </ol>
              )}
              <p className="lp-lbnote">{t("Live from the community — updates as you earn XP.")}</p>
            </div>
          </div>
        </section>

        {/* ============ COMING SOON (from src/lib/soon.ts, with dates) ============ */}
        <section id="soon" className="lp-sec tail" data-screen-label="Coming soon">
          <div className="lp-secintro" data-reveal="">
            <h2 className="lp-h2">{t("Coming next.")}</h2>
            <p className="tsub">{t("Flamona grows every month. These are being built right now, with dates. They are not in the app yet.")}</p>
          </div>
          <div className="lp-soon" data-reveal="">
            {soonCards.map((s) => (
              <article className={`lp-scard ${soonClass[s.slug] || ""}`} key={s.slug}>
                <span className="soon">{t("Soon")}</span>
                <span className="art" aria-hidden="true" />
                <h3>{s.title}</h3>
                <p>{lang === "uz" ? s.uz : s.sub}</p>
                <span className="eta">{s.eta.replace(/Autumn|Winter|Spring|Summer/, (m) => t(m))}</span>
              </article>
            ))}
          </div>
        </section>

        <div className="lp-atlas" aria-hidden="true" />

        {/* ============ PRICING ============ */}
        <section id="pricing" className="lp-sec tail" data-screen-label="Pricing">
          <div className="lp-phead" data-reveal="">
            <p className="lp-kicker">{t("Pricing")}</p>
            <h2 className="lp-h2">{t("Start free, then three steps up.")}</h2>
            <p className="psub">{t("Everything you learn from is free. You only pay for the AI that reads your own work.")}</p>
          </div>
          <div className="lp-plans" data-reveal="" style={{ maxWidth: 1060, margin: "0 auto" }}>
            <article className="lp-plan">
              <h3>Free</h3>
              <p className="psb">{t("The whole road · no card needed")}</p>
              <div className="lp-price"><b>0</b><span>{t("so'm · forever")}</span></div>
              <ul className="lp-feats">
                {FREE_FEATS.map((f) => <li key={f}><span className="dash" aria-hidden="true">—</span>{t(f)}</li>)}
                <li className="off"><span className="dash" aria-hidden="true">✕</span>{t("AI tutor inside lessons")}</li>
              </ul>
              <Link className="lp-plancta" href="/auth?mode=register">{t("Start free")}</Link>
            </article>
            <article className="lp-plan">
              <h3>Standard</h3>
              <p className="psb">{t("+ Flamona Fast, and your writing read")}</p>
              <div className="lp-price"><b>39 000</b><span>{t("so'm / month")}</span></div>
              <p className="psb" style={{ marginTop: 6 }}>{t("about 1 300 so'm a day")}</p>
              <ul className="lp-feats">
                {STD_FEATS.map((f) => <li key={f}><span className="dash" aria-hidden="true">—</span>{t(f)}</li>)}
              </ul>
              <Link className="lp-plancta" href="/pricing">{t("Choose Standard")}</Link>
            </article>
            <article className="lp-plan">
              <div className="phd">
                <h3>Pro</h3>
                <span className="pop">{t("Most popular")}</span>
              </div>
              <p className="psb">{t("+ the full tutor and a speaking coach")}</p>
              <div className="lp-price"><b>99 000</b><span>{t("so'm / month")}</span></div>
              <p className="psb" style={{ marginTop: 6 }}>{t("about 3 300 so'm a day — the price of a cup of tea")}</p>
              <ul className="lp-feats">
                {PRO_FEATS.map((f) => <li key={f}><span className="dash" aria-hidden="true">—</span>{t(f)}</li>)}
              </ul>
              <Link className="lp-plancta solid" href="/pricing">{t("Choose Pro")}</Link>
            </article>
          </div>
          <p className="lp-pfine" data-reveal="">{t("Prices in Uzbek so'm. Cancel anytime. Pay by Click, Payme or Humo card. Want every model and the most time? Ultra is 129 000 so'm a month.")} <Link href="/pricing" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>{t("Details →")}</Link></p>
        </section>

        {/* ============ FAQ ============ */}
        <section id="faq" className="lp-sec tail lp-faqsec" data-screen-label="FAQ">
          <div className="lp-faq" data-reveal="">
            <h2>{t("Questions, answered.")}</h2>
            {FAQ.map(([q, a]) => (
              <details key={q}>
                <summary>{t(q)} <span data-pm="" aria-hidden="true">+</span></summary>
                <p>{t(a)}</p>
              </details>
            ))}
          </div>
        </section>

        {/* ============ FINAL CTA ============ */}
        <section className="lp-final" data-screen-label="Final CTA">
          <div className="lp-finalcard" data-reveal="">
            <span className="lp-orn fin-tl" aria-hidden="true" />
            <span className="lp-orn fin-tr" aria-hidden="true" />
            <span className="lp-orn fin-bl" aria-hidden="true" />
            <span className="lp-orn fin-br" aria-hidden="true" />
            <span className="flogo"><Logos /></span>
            <h2>{t("As wise as an owl")}<span>.</span></h2>
            <p>{t("Wisdom is not crammed the night before. One stop, a little speaking, a page of reading, every single day. That is how the owl gets wise.")}</p>
            <Link className="lp-pill solid" href="/auth?mode=register">{t("Start free →")}</Link>
          </div>
        </section>
      </main>

      {/* ============ FOOTER ============ */}
      <footer className="lp-foot" data-screen-label="Footer">
        <div className="lp-foot-in">
          <div className="lp-foot-row">
            <a href="#" className="lp-foot-brand" aria-label={t("Flamona home")}>
              <span className="fl"><Logos /></span>
              <em>Flamona</em>
            </a>
            <nav aria-label={t("Footer")}>
              <a href="#road">{t("Road")}</a>
              <a href="#speaking">Speaking</a>
              <a href="#clock">Clock</a>
              <a href="#pricing">{t("Pricing")}</a>
              <a href="#faq">{t("FAQ")}</a>
              <Link href="/terms">{t("Terms")}</Link>
              <Link href="/terms">{t("Privacy")}</Link>
              <Link href="/auth">{t("Log in")}</Link>
            </nav>
          </div>
          <div className="lp-foot-bot">
            <span>{t("© 2026 Flamona · Lifelong Learning. Made in Tashkent.")}</span>
            {langSwitch(true)}
            <span>Flamona · Lifelong Learning</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
