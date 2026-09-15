"use client";
/* Sign in — structure ported 1:1 from the legacy /auth.html:
   background grid+orbs → owl panel (left) + card (right) with tabs,
   Google button, or-line, message, login form, forgot / new-password forms,
   and the step-by-step registration wizard (one question per screen).
   Auth logic stays on useVocab (register / login / resend). */
import { Suspense, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useVocab } from "@/lib/store";
import Loader from "@/components/Loader";
import { useT } from "@/lib/i18n";
import { track } from "@/lib/analytics";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { secLog, lockedFor, noteFailure, clearFailures, weakPassword, honeypotTripped } from "@/lib/security";

const CSS = `
.authpg { --bg: var(--paper); --surface: var(--paper-2); --text: var(--ink); --muted: var(--ink-3); --faint: var(--ink-4);
  --line-2: var(--line-strong); --inv-bg: var(--ink); --inv-text: var(--inv);
  --gridc: var(--grid); --orb: rgba(0,0,0,.05); --danger: var(--bad); --ok: var(--good);
  --font-body: var(--font-sans), system-ui, -apple-system, sans-serif; --ease: cubic-bezier(.22,.61,.36,1); }
.dark .authpg { --orb: rgba(255,255,255,.06); }

html { scrollbar-gutter: stable; }
.authpg {
  font-family: var(--font-body); background: var(--bg); color: var(--text); line-height: 1.6;
  -webkit-font-smoothing: antialiased; min-height: 100vh; display: flex; flex-direction: column;
  transition: background-color .4s var(--ease), color .4s var(--ease);
}
.authpg a { color: inherit; text-decoration: none; }
.authpg svg { display: block; }
.authpg :focus-visible { outline: 2px solid var(--text); outline-offset: 3px; border-radius: 4px; }

/* background grid + orbs (matches landing) */
@keyframes gridmove { to { transform: translate(54px,54px); } }
@keyframes drift1 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(8vw,6vh) scale(1.12)} }
@keyframes drift2 { 0%,100%{transform:translate(0,0) scale(1)} 50%{transform:translate(-7vw,-6vh) scale(1.08)} }
@keyframes up { from{opacity:0; transform:translateY(22px)} to{opacity:1; transform:none} }
.bgfx { position: fixed; inset: 0; z-index: -1; pointer-events: none; overflow: hidden; }
.bgfx .grid { position: absolute; inset: -54px; background-image: linear-gradient(var(--gridc) 1px, transparent 1px),linear-gradient(90deg, var(--gridc) 1px, transparent 1px); background-size: 54px 54px; animation: gridmove 40s linear infinite; }
.bgfx .orb1 { position: absolute; top: -14%; left: -10%; width: 54vw; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, var(--orb) 0%, transparent 68%); animation: drift1 30s ease-in-out infinite; }
.bgfx .orb2 { position: absolute; bottom: -18%; right: -12%; width: 60vw; aspect-ratio: 1; border-radius: 50%; background: radial-gradient(circle, var(--orb) 0%, transparent 68%); animation: drift2 38s ease-in-out infinite; }

/* layout: owl image left (big), card right */
.authpg main { flex: 1; display: flex; align-items: center; justify-content: center; padding: 24px clamp(20px,5vw,40px) 60px; }
.authpg .wrap { width: 100%; max-width: 1100px; display: flex; align-items: center; justify-content: center; gap: clamp(28px,5vw,64px); padding: 0; }
.authpg .owl-panel {
  flex: 1 1 0; min-width: 0; max-width: 600px; overflow: hidden;
  background: #ffffff; border: 1px solid rgba(0,0,0,.1); border-radius: 26px;
  padding: clamp(18px,3vw,30px);
  box-shadow: 0 24px 60px -30px rgba(0,0,0,.35);
  display: grid; place-items: center;
  animation: up .8s var(--ease) backwards;
}
.authpg .owl-panel img { display: block; width: 100%; max-width: 560px; height: auto; }

/* signing up: the owl bows out and the card takes the whole stage */
.authpg .wrap, .authpg .owl-panel, .authpg .owl-panel img, .authpg .card { transition-duration: .9s; transition-timing-function: var(--ease); }
.authpg .wrap { transition-property: gap, max-width; }
.authpg .owl-panel { transition-property: opacity, max-width, transform, padding, border-width; }
.authpg .owl-panel img { transition-property: opacity, transform; }
@media (min-width: 921px) {
  .authpg.reg .wrap { gap: 0; max-width: 780px; }
  .authpg.reg .owl-panel { max-width: 0; opacity: 0; transform: scale(.9); padding: 0; border-width: 0; pointer-events: none; }
  .authpg.reg .owl-panel img { opacity: 0; }
  .authpg.reg .card { flex-basis: 780px; max-width: 780px; }
  .authpg.reg .opts { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .authpg.reg .opts.two { grid-template-columns: repeat(3,minmax(0,1fr)); }
  .authpg.reg #roleOpts { grid-template-columns: repeat(2,minmax(0,1fr)); }
  .authpg.reg .step h2 { font-size: 26px; }
  .authpg.reg .wiz { --step-h: 476px; }
  .authpg.reg .card { padding: 32px; }
  .authpg.reg .opt { padding: 12px 15px; }
  .authpg.reg .legal { display: none; }
}
@media (max-width: 920px) {
  .authpg .wrap { flex-direction: column; }
  .authpg .owl-panel { display: none; }
}

/* card — always white, even in dark mode */
.authpg .card {
  --bg: #ffffff; --surface: #fafafa; --text: #0a0a0a; --muted: #5f5f63; --faint: #9a9a9f;
  --line: rgba(0,0,0,.12); --line-2: rgba(0,0,0,.24); --inv-bg: #0a0a0a; --inv-text: #ffffff;
  --danger: #b42318; --ok: #0a7d3c;
  --pick: #2f6fd0; --pick-soft: #f1f6fd; --pick-line: #b6d0f0;
  flex: 0 1 448px; width: 100%; max-width: 448px;
  background: #ffffff; color: var(--text);
  border: 1px solid var(--line); border-radius: 26px;
  padding: clamp(26px,4.5vw,38px);
  box-shadow: 0 24px 60px -30px rgba(0,0,0,.35);
  animation: up .8s var(--ease) .05s backwards;
  transition-property: flex-basis, max-width;
}
.authpg .card h1 { font-family: var(--font-display), Georgia, serif; font-weight: 700; font-size: clamp(28px,5.5vw,36px); letter-spacing: -.03em; line-height: 1.05; }
.authpg .card .sub { color: var(--muted); margin-top: 10px; font-size: 15px; }

/* tabs */
.authpg .tabs { display: flex; gap: 4px; background: var(--surface); border: 1px solid var(--line); border-radius: 100px; padding: 5px; margin: 28px 0 22px; }
.authpg .tab { flex: 1; text-align: center; padding: 10px; border: none; background: transparent; color: var(--muted); font-family: var(--font-body); font-weight: 600; font-size: 14px; border-radius: 100px; cursor: pointer; transition: all .2s var(--ease); }
.authpg .tab.active { background: var(--inv-bg); color: var(--inv-text); }

/* fields */
.authpg form { display: none; }
.authpg form.show { display: block; animation: fade .3s var(--ease); }
@keyframes fade { from{opacity:0; transform:translateY(6px)} to{opacity:1; transform:none} }
.authpg .field { margin-bottom: 14px; }
.authpg .field label { display: block; font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-bottom: 7px; }
.authpg .pw-wrap { position: relative; }
.authpg input { width: 100%; background: var(--surface); border: 1px solid var(--line-2); border-radius: 12px; padding: 14px 15px; font-family: var(--font-body); font-size: 15px; color: var(--text); outline: none; transition: border-color .18s var(--ease), background .18s var(--ease); }
.authpg input::placeholder { color: var(--faint); }
.authpg input:focus { border-color: var(--text); }
.authpg .hp { position: absolute; left: -10000px; top: auto; width: 1px; height: 1px; overflow: hidden; opacity: 0; pointer-events: none; }
.authpg .pw-toggle { position: absolute; right: 8px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--muted); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; cursor: pointer; padding: 6px 9px; }
.authpg .pw-toggle:hover { color: var(--text); }

.authpg .gbtn { width: 100%; display: inline-flex; align-items: center; justify-content: center; gap: 11px; padding: 13px; border: 1px solid var(--line-2); border-radius: 100px; background: var(--bg); color: var(--text); font-family: var(--font-body); font-weight: 600; font-size: 15px; cursor: pointer; transition: border-color .18s var(--ease), transform .18s var(--ease); }
.authpg .gbtn:hover { border-color: var(--text); transform: translateY(-1px); }
.authpg .gbtn:disabled { opacity: .55; cursor: default; transform: none; }
.authpg .orline { display: flex; align-items: center; gap: 12px; margin: 18px 0; color: var(--faint); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; }
.authpg .orline::before, .authpg .orline::after { content: ''; flex: 1; height: 1px; background: var(--line); }

.authpg .submit { width: 100%; margin-top: 8px; padding: 15px; border: none; border-radius: 100px; background: var(--inv-bg); color: var(--inv-text); font-family: var(--font-body); font-weight: 600; font-size: 15px; cursor: pointer; display: inline-flex; align-items: center; justify-content: center; gap: 8px; transition: opacity .2s var(--ease), transform .2s var(--ease); }
.authpg .submit:hover { opacity: .9; transform: translateY(-1px); }
.authpg .submit:disabled { opacity: .55; cursor: default; transform: none; }

/* ============ step-by-step sign-up ============ */
.authpg .wiz { display: none; }
.authpg .wiz.show { display: block; }
.authpg .wiz-top { display: flex; align-items: center; gap: 12px; margin: 22px 0 6px; }
.authpg .wiz-back { background: none; border: none; color: var(--muted); font-family: var(--font-body); font-size: 13px; cursor: pointer; padding: 6px 8px; border-radius: 8px; opacity: 0; pointer-events: none; transition: opacity .2s var(--ease), color .18s; }
.authpg .wiz-back.on { opacity: 1; pointer-events: auto; }
.authpg .wiz-back:hover { color: var(--text); }
.authpg .wiz-count { margin-left: auto; font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--faint); font-variant-numeric: tabular-nums; }
.authpg .wiz-bar { height: 3px; border-radius: 3px; background: var(--line); overflow: hidden; margin-bottom: 26px; }
.authpg .wiz-bar i { display: block; height: 100%; width: 0; border-radius: 3px; background: var(--pick, #2f6fd0); transition: width .45s var(--ease); }

.authpg .step { display: none; }
.authpg .wiz { --step-h: 400px; }
.authpg .step.on { display: flex; flex-direction: column; min-height: var(--step-h); }
.authpg .wiz-actions { margin-top: auto; padding-top: 22px; }
.authpg .step.in-next { animation: stepNext .42s var(--ease) both; }
.authpg .step.in-prev { animation: stepPrev .42s var(--ease) both; }
@keyframes stepNext { from { opacity: 0; transform: translateX(26px) } to { opacity: 1; transform: none } }
@keyframes stepPrev { from { opacity: 0; transform: translateX(-26px) } to { opacity: 1; transform: none } }

.authpg .step h2 { font-family: var(--font-display), Georgia, serif; font-size: clamp(22px,4.6vw,27px); font-weight: 700; letter-spacing: -.02em; line-height: 1.22; margin: 0 0 8px; }
.authpg .step .hint { color: var(--muted); font-size: 14px; line-height: 1.6; margin: 0 0 20px; }
.authpg .step .hint b { color: var(--text); font-weight: 600; }

/* the choice buttons */
.authpg .opts { display: grid; gap: 10px; }
.authpg .gd-sep { height: 1px; background: var(--line); margin: 22px 0 18px; }
.authpg .gd-q { margin: 0 0 12px; }
.authpg .gd-when { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-top: 14px; }
.authpg .gd-when label { font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin: 0; }
.authpg .gd-when input { flex: 0 1 190px; }
.authpg .opts.two { grid-template-columns: repeat(2,1fr); }
.authpg .opt {
  display: flex; align-items: center; gap: 13px; min-width: 0; width: 100%; text-align: left;
  padding: 13px 15px; border: 1.5px solid var(--line); border-radius: 15px;
  background: var(--surface); color: var(--text);
  font-family: var(--font-display), Georgia, serif; font-size: 15px; font-weight: 600; letter-spacing: -.01em; line-height: 1.25;
  cursor: pointer;
  transition: border-color .22s var(--ease), transform .22s var(--ease), background .22s var(--ease), box-shadow .22s var(--ease), color .22s var(--ease);
}
.authpg .opt .oi {
  flex: none; display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px;
  background: var(--bg); border: 1px solid var(--line);
  font-family: var(--font-display), Georgia, serif; font-size: 14px; font-weight: 600; letter-spacing: 0; line-height: 1;
  transition: background .22s var(--ease), border-color .22s var(--ease), color .22s var(--ease), transform .32s var(--ease);
}
.authpg .opt .os { display: block; font-family: var(--font-body); font-size: 12.5px; font-weight: 400; letter-spacing: 0; line-height: 1.5; color: var(--muted); margin-top: 2px; transition: color .22s var(--ease); }
.authpg .opt:hover { border-color: var(--pick-line); transform: translateY(-2px); box-shadow: 0 12px 26px -20px rgba(47,111,208,.5); }
.authpg .opt:hover .oi { border-color: var(--pick-line); }
.authpg .opt:active { transform: translateY(0); }
.authpg .opt:focus-visible { outline: none; border-color: var(--pick); box-shadow: 0 0 0 3px var(--pick-soft); }
.authpg .opt.on { border-color: var(--pick); background: var(--pick-soft); color: var(--text); transform: translateY(-2px); box-shadow: 0 14px 30px -22px rgba(47,111,208,.7); }
.authpg .opt.on .os { color: var(--muted); }
.authpg .opt.on .oi { background: var(--pick); border-color: var(--pick); color: #fff; transform: rotate(-7deg) scale(1.06); box-shadow: 0 6px 14px -8px rgba(47,111,208,.85); }
.authpg .opt.tall { align-items: flex-start; padding: 15px 16px; }
.authpg .opt.tall .oi { margin-top: 1px; }
.authpg .opt.tall .os { margin-top: 4px; }
.authpg .opt-soon { opacity: .62; }
.authpg .opt-soon:hover { transform: none; box-shadow: none; }

@keyframes optIn { from { opacity: 0; transform: translateY(9px); } to { opacity: 1; transform: none; } }
.authpg .step.on .opt { animation: optIn .4s var(--ease) backwards; }
.authpg .step.on .opt:nth-child(1) { animation-delay: .05s; }
.authpg .step.on .opt:nth-child(2) { animation-delay: .10s; }
.authpg .step.on .opt:nth-child(3) { animation-delay: .15s; }
.authpg .step.on .opt:nth-child(4) { animation-delay: .20s; }
.authpg .step.on .opt:nth-child(5) { animation-delay: .25s; }
.authpg .step.on .opt:nth-child(6) { animation-delay: .30s; }
.authpg .step.on .opt:nth-child(7) { animation-delay: .35s; }
.authpg .two-up { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
@media (max-width: 460px) { .authpg .two-up { grid-template-columns: 1fr; } }

/* birthday: three boxes */
.authpg .dob { display: grid; grid-template-columns: 1fr 1.4fr 1fr; gap: 9px; }
.authpg .dob input, .authpg .dob select { width: 100%; background: var(--surface); border: 1px solid var(--line-2); border-radius: 12px; padding: 14px 12px; font-family: var(--font-body); font-size: 15px; color: var(--text); outline: none; text-align: center; -moz-appearance: textfield; }
.authpg .dob input::-webkit-outer-spin-button, .authpg .dob input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
.authpg .dob input:focus, .authpg .dob select:focus { border-color: var(--text); }
.authpg .dob-age { margin-top: 12px; font-size: 13.5px; color: var(--muted); min-height: 20px; }

.authpg textarea.ta { width: 100%; min-height: 120px; resize: vertical; background: var(--surface); border: 1px solid var(--line-2); border-radius: 12px; padding: 14px 15px; font-family: var(--font-body); font-size: 15px; line-height: 1.6; color: var(--text); outline: none; }
.authpg textarea.ta:focus { border-color: var(--text); }
.authpg .ta-count { margin-top: 7px; font-size: 11.5px; color: var(--faint); text-align: right; font-variant-numeric: tabular-nums; }

/* the room gets a line worth reading */
.authpg .wq { display: none; }
@keyframes wqIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@media (min-width: 921px) {
  .authpg.reg .wq {
    display: block; margin: auto 0; max-width: 46ch;
    padding-left: 20px; border-left: 2px solid var(--line);
    font-family: var(--font-display), Georgia, serif; font-style: italic; font-weight: 400;
    font-size: 19.5px; line-height: 1.5; letter-spacing: .005em; color: var(--muted);
    animation: wqIn .6s var(--ease) .2s backwards;
  }
}

.authpg .wiz-actions { display: flex; gap: 9px; }
.authpg .wiz-actions .submit { margin-top: 0; }
.authpg .wiz-skip { flex: none; padding: 15px 20px; border: 1px solid var(--line-2); border-radius: 100px; background: transparent; color: var(--muted); font-family: var(--font-body); font-weight: 600; font-size: 15px; cursor: pointer; transition: border-color .16s, color .16s; }
.authpg .wiz-skip:hover { border-color: var(--text); color: var(--text); }

.authpg .step-err { color: var(--danger); font-size: 13px; margin-top: 10px; min-height: 18px; }

/* the last screen */
.authpg .done-wrap { text-align: center; padding: 14px 0 4px; }
.authpg .done-ring { width: 74px; height: 74px; margin: 0 auto 18px; border-radius: 50%; border: 2px solid var(--pick, #2f6fd0); color: var(--pick, #2f6fd0); display: grid; place-items: center; animation: pop .5s var(--ease) both; }
.authpg .done-ring svg { width: 32px; height: 32px; }
.authpg .done-ring path { stroke-dasharray: 30; stroke-dashoffset: 30; animation: draw .5s var(--ease) .22s forwards; }
@keyframes pop { from { opacity: 0; transform: scale(.7) } to { opacity: 1; transform: none } }
@keyframes draw { to { stroke-dashoffset: 0 } }
.authpg .done-list { text-align: left; margin: 20px 0 0; display: flex; flex-direction: column; gap: 10px; }
.authpg .done-row { display: flex; align-items: baseline; gap: 14px; font-size: 14px; color: var(--muted); opacity: 0; animation: up .5s var(--ease) both; }
.authpg .done-row span { flex: none; width: 96px; font-size: 11.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--faint); }
.authpg .done-row b { color: var(--text); font-weight: 600; line-height: 1.45; }

@media (prefers-reduced-motion: reduce) {
  .authpg .step.on .opt, .authpg .step.in-next, .authpg .step.in-prev, .authpg .done-ring, .authpg .done-row, .authpg .done-ring path { animation: none !important; opacity: 1 !important; transform: none !important; stroke-dashoffset: 0 !important; }
  .authpg .wrap, .authpg .card, .authpg .owl-panel, .authpg .owl-panel img, .authpg .gbtn, .authpg .orline, .authpg #subtitle { transition: none !important; }
  .authpg .wq { animation: none !important; transform: none !important; }
  .authpg .wiz-bar i { transition: none; }
}
/* past question one the Google button, divider and subtitle collapse */
.authpg #subtitle, .authpg .card > .gbtn, .authpg .card > .orline { max-height: 70px; overflow: hidden; transition: opacity .9s var(--ease), max-height .9s var(--ease), margin .9s var(--ease), padding .9s var(--ease), border-width .9s var(--ease); }
.authpg.reg #subtitle, .authpg.reg .card > .gbtn, .authpg.reg .card > .orline {
  opacity: 0; max-height: 0; margin-top: 0; margin-bottom: 0; padding-top: 0; padding-bottom: 0; border-width: 0; pointer-events: none;
}
.authpg.reg .tabs { margin: 22px 0 0; }

/* fireworks canvas */
.authpg #fx { position: fixed; inset: 0; z-index: 60; pointer-events: none; display: none; }
.authpg #fx.on { display: block; }

/* the account exists now */
.authpg.wiz-done .tabs, .authpg.wiz-done .gbtn, .authpg.wiz-done .orline,
.authpg.wiz-done #footNote, .authpg.wiz-done .legal, .authpg.wiz-done .wiz-top, .authpg.wiz-done .wiz-bar { display: none; }
.authpg.wiz-done #subtitle { display: none; }

@media (max-width: 420px) { .authpg .opts.two { grid-template-columns: 1fr; } }

/* login extras */
.authpg .li-extra { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; margin-top: 16px; }
.authpg .linkish { background: none; border: none; padding: 0; color: var(--muted); font-family: var(--font-body); font-size: 13.5px; cursor: pointer; text-decoration: underline; text-underline-offset: 3px; transition: color .16s; }
.authpg .linkish:hover { color: var(--text); }
.authpg .hint2 { color: var(--muted); font-size: 14px; line-height: 1.6; margin: 0 0 18px; }
.authpg .form-head { font-family: var(--font-display), Georgia, serif; font-size: 20px; font-weight: 700; letter-spacing: -.02em; margin: 0 0 8px; }
@media (max-width: 400px) { .authpg .li-extra { flex-direction: column; align-items: flex-start; } }

.authpg .msg { font-size: 13.5px; line-height: 1.5; border-radius: 11px; padding: 12px 14px; margin-bottom: 18px; display: none; }
.authpg .msg.show { display: block; }
.authpg .msg.err { background: color-mix(in srgb, var(--danger) 12%, transparent); color: var(--danger); }
.authpg .msg.ok { background: color-mix(in srgb, var(--ok) 14%, transparent); color: var(--ok); }
.authpg .msg button.linkish { color: inherit; }

.authpg .foot-note { text-align: center; color: var(--muted); font-size: 14px; margin-top: 22px; }
.authpg .foot-note a, .authpg .foot-note button { font-weight: 600; color: var(--text); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; background: none; border: none; padding: 0; font-family: var(--font-body); font-size: 14px; }
.authpg .legal { text-align: center; color: var(--faint); font-size: 12px; margin-top: 24px; line-height: 1.6; }
`;

function GoogleSvg() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.64-.06-1.25-.16-1.84H9v3.48h4.84a4.14 4.14 0 0 1-1.8 2.72v2.26h2.92c1.7-1.57 2.68-3.88 2.68-6.62z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.54-1.84.86-3.04.86-2.34 0-4.32-1.58-5.03-3.71H.96v2.33A9 9 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.97 10.71a5.4 5.4 0 0 1 0-3.42V4.96H.96a9 9 0 0 0 0 8.08l3.01-2.33z" />
      <path fill="#EA4335" d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.59A9 9 0 0 0 .96 4.96l3.01 2.33C4.67 5.17 6.66 3.58 9 3.58z" />
    </svg>
  );
}

type StepId = "name" | "role" | "dob" | "focus" | "tlevel" | "twhere" | "goal" | "level" | "mins" | "about" | "teacher" | "account" | "done";
/* TEMPORARILY ARCHIVED: the "teacher code" step is out of the student flow for now —
   restore by putting "teacher" back between "about" and "account". The step's markup
   below stays intact and simply never activates. */
const STUDENT_FLOW: StepId[] = ["name", "role", "dob", "goal", "level", "mins", "about", "account", "done"];
const TEACHER_FLOW: StepId[] = ["name", "role", "dob", "focus", "tlevel", "twhere", "about", "account", "done"];

type Opt = { v: string; oi: string; t: string; os: string };
const FOCUS_OPTS: Opt[] = [
  { v: "exams", oi: "🎓", t: "Exam preparation", os: "IELTS, TOEFL, SAT" },
  { v: "school", oi: "🏫", t: "School or college", os: "A syllabus to keep to" },
  { v: "general", oi: "🗣️", t: "General English", os: "Conversation and confidence" },
  { v: "business", oi: "💼", t: "Business and work", os: "Professional English" },
  { v: "young", oi: "🧒", t: "Young learners", os: "Children and beginners" },
  { v: "other", oi: "✨", t: "Something else", os: "Tell us later" },
];
const LEVEL_OPTS: Opt[] = [
  { v: "A1", oi: "A1", t: "Just starting", os: "A few words" },
  { v: "A2", oi: "A2", t: "Basics", os: "Simple sentences" },
  { v: "B1", oi: "B1", t: "Getting by", os: "Everyday talk" },
  { v: "B2", oi: "B2", t: "Comfortable", os: "Most conversations" },
  { v: "C1", oi: "C1", t: "Advanced", os: "Fluent, want precision" },
  { v: "C2", oi: "C2", t: "Near-native", os: "Polishing the edges" },
];
const TLEVEL_OPTS: Opt[] = [...LEVEL_OPTS.slice(0, 5), { v: "MIXED", oi: "🌗", t: "All sorts", os: "Mixed groups" }];
const TWHERE_OPTS: Opt[] = [
  { v: "school", oi: "🏫", t: "A school or college", os: "Classes on a timetable" },
  { v: "centre", oi: "🏢", t: "A language centre", os: "Groups and courses" },
  { v: "private", oi: "🏠", t: "Privately", os: "One to one, or small groups" },
  { v: "online", oi: "💻", t: "Online", os: "Wherever they are" },
];
const GOAL_OPTS: Opt[] = [
  { v: "ielts", oi: "🎯", t: "A band score", os: "IELTS, TOEFL or another exam" },
  { v: "study_abroad", oi: "🎓", t: "Study abroad", os: "University, scholarship, visa" },
  { v: "career", oi: "💼", t: "Work and career", os: "A better job, clients, promotion" },
  { v: "school", oi: "📚", t: "School and lessons", os: "Keeping up, getting ahead" },
  { v: "travel", oi: "✈️", t: "Travel and people", os: "Talking to anyone, anywhere" },
  { v: "self_growth", oi: "🔥", t: "To become someone else", os: "Discipline, knowledge, self-respect" },
  { v: "other", oi: "✨", t: "Something of my own", os: "Tell us in your words" },
];
const MIN_OPTS: Opt[] = [
  { v: "10", oi: "10", t: "Ten minutes", os: "A word list before bed" },
  { v: "20", oi: "20", t: "Twenty minutes", os: "A unit and a test" },
  { v: "30", oi: "30", t: "Half an hour", os: "Words, reading, writing" },
  { v: "60", oi: "60", t: "A full hour", os: "I am serious about this" },
];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function AuthInner() {
  const { ready, authKnown, authSlow, user, login, register, resend, confirmEmail } = useVocab();
  const t = useT();
  const router = useRouter();
  const params = useSearchParams();

  const [mode, setModeRaw] = useState<"login" | "register">(params.get("mode") === "register" ? "register" : "login");
  const [view, setView] = useState<"login" | "forgot" | "newpass">("login");
  const [msg, setMsgState] = useState<{ kind: "err" | "ok"; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [showPw, setShowPw] = useState<Record<string, boolean>>({});

  /* login / recovery fields */
  const [liEmail, setLiEmail] = useState("");
  const [liPass, setLiPass] = useState("");
  const [fgEmail, setFgEmail] = useState("");
  const [npPass, setNpPass] = useState("");
  const [npPass2, setNpPass2] = useState("");

  /* wizard state */
  const [stepIdx, setStepIdx] = useState(0);
  const [dir, setDir] = useState<"next" | "prev">("next");
  const [stepErr, setStepErr] = useState<Partial<Record<StepId, string>>>({});
  const [finished, setFinished] = useState(false);
  const [needsConfirm, setNeedsConfirm] = useState(false);
  const [a, setA] = useState({
    name: "", surname: "", role: "student", dd: "", mm: "", yy: "",
    focus: "", tlevel: "", twhere: "",
    goal: "", goalOther: "", deadline: "", level: "", mins: "", about: "",
    teacher: "", email: "", pass: "", agree: false,
  });
  const patchA = (p: Partial<typeof a>) => setA((s) => ({ ...s, ...p }));

  const flow = a.role === "teacher" ? TEACHER_FLOW : STUDENT_FLOW;
  const active: StepId = finished ? "done" : flow[Math.min(stepIdx, flow.length - 1)];
  const reg = mode === "register";

  /* where to go once signed in: the page that sent us here (an internal
     path only), otherwise the dashboard */
  const goTo = (() => { const n = params.get("next") || ""; return /^\/[a-z0-9][a-z0-9/_-]*$/i.test(n) && !n.startsWith("/auth") ? n : "/dashboard"; })();
  useEffect(() => { if (ready && user && !finished) router.replace(goTo); }, [ready, user, finished, router, goTo]);
  /* Coming back through the link in the letter. If it carried a session, the
     address has just been proved — the database is told, and the learner goes
     on to the dashboard rather than back to a login form. */
  useEffect(() => {
    if (!params.get("confirmed") || !ready) return;
    if (user) {
      void confirmEmail().then((ok) => {
        setMsgState({ kind: "ok", text: t(ok ? "Email confirmed — thank you." : "You are signed in.") });
      });
    } else {
      setMsgState({ kind: "ok", text: t("Email confirmed — you can log in now.") });
    }
  }, [params, t, ready, user, confirmEmail]);
  /* a password-recovery link arrives with type=recovery in the hash or query */
  useEffect(() => {
    try {
      const h = new URLSearchParams(window.location.hash.slice(1));
      const q = new URLSearchParams(window.location.search);
      if (h.get("type") === "recovery" || q.get("type") === "recovery") { setModeRaw("login"); setView("newpass"); }
      const errd = h.get("error_description");
      if (errd) setMsgState({ kind: "err", text: decodeURIComponent(errd.replace(/\+/g, " ")) });
    } catch { /* noop */ }
  }, []);

  const showMsg = (text: string, kind: "err" | "ok" = "err") => setMsgState({ kind, text });
  const clearMsg = () => setMsgState(null);
  const setMode = (m: "login" | "register") => { setModeRaw(m); setView("login"); clearMsg(); if (m === "login") setFinished(false); };

  const title = view === "newpass" ? t("One more step")
    : view === "forgot" ? t("No harm done")
    : reg ? t("Create your account") : t("Welcome back");
  const subtitle = view === "newpass" ? t("Choose a password and you are back in.")
    : view === "forgot" ? t("Everybody forgets one. Here is the way back.")
    : reg ? t("Free to start — no card. Language is only the door; what you build inside is yours.")
    : t("Log in and pick up where you left off.");

  /* ---------- handlers ---------- */
  async function google() {
    clearMsg();
    if (!hasSupabase) { showMsg(t("Google sign-in is not available right now.")); return; }
    try {
      const { error } = await supabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${window.location.origin}/auth` } });
      if (error) showMsg(error.message || t("Google sign-in is not available right now."));
    } catch { showMsg(t("Google sign-in is not available right now.")); }
  }

  /* No sign-in may leave the button spinning: after 20 s we hand the form
     back with a plain message instead of a frozen screen. */
  function withTimeout<T>(p: Promise<T>, fallback: T, ms = 20000): Promise<T> {
    return Promise.race([p, new Promise<T>((res) => setTimeout(() => res(fallback), ms))]);
  }

  async function submitLogin(e: React.FormEvent) {
    e.preventDefault(); clearMsg();
    /* trap: a hidden field only bots fill in */
    if (honeypotTripped(e.currentTarget as HTMLElement)) {
      secLog("honeypot", { form: "login" });
      setBusy(true); await new Promise((r) => setTimeout(r, 4000)); setBusy(false);
      showMsg(t("Email or password is incorrect.")); return;
    }
    const wait = lockedFor();
    if (wait) { showMsg(t("Too many attempts. Try again in {n} s.", { n: wait })); return; }
    setBusy(true);
    const r = await withTimeout(
      login({ email: liEmail, password: liPass }),
      { ok: false as const, error: t("The network is slow — please try again.") },
    );
    setBusy(false);
    if (!r.ok) {
      const w = noteFailure();
      secLog("login_fail_ui");
      showMsg(w ? t("Too many attempts. Try again in {n} s.", { n: w }) : (r.error || t("Email or password is incorrect.")));
      return;
    }
    clearFailures();
    router.replace(goTo);
  }

  async function submitForgot(e: React.FormEvent) {
    e.preventDefault(); clearMsg();
    const email = fgEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { showMsg(t("That email does not look right.")); return; }
    setBusy(true);
    try {
      if (hasSupabase) await supabase().auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth?type=recovery` });
    } catch { /* same words either way */ }
    setBusy(false);
    showMsg(t("If that address has an account, the link is on its way. Check the spam folder too."), "ok");
  }

  async function submitNewPass(e: React.FormEvent) {
    e.preventDefault(); clearMsg();
    { const weak = weakPassword(npPass); if (weak) { showMsg(t(weak)); return; } }
    if (npPass !== npPass2) { showMsg(t("Those two do not match.")); return; }
    setBusy(true);
    try {
      const r = await supabase().auth.updateUser({ password: npPass });
      setBusy(false);
      if (r.error) { showMsg(r.error.message || t("That link has expired — ask for a new one.")); return; }
      showMsg(t("Done. Taking you in…"), "ok");
      setTimeout(() => router.replace("/dashboard"), 700);
    } catch { setBusy(false); showMsg(t("Something went wrong. Ask for a fresh link.")); }
  }

  function setErr(id: StepId, text: string) { setStepErr((s) => ({ ...s, [id]: text })); }

  function next(skip = false) {
    setErr(active, "");
    if (!skip && active === "name" && !a.name.trim()) { setErr("name", t("Please tell us your name.")); return; }
    setDir("next");
    setStepIdx((i) => Math.min(i + 1, flow.length - 2));
  }
  function back() { if (stepIdx > 0) { setDir("prev"); setStepIdx((i) => i - 1); setErr(active, ""); } }

  async function createAccount() {
    setErr("account", "");
    const email = a.email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { setErr("account", t("That email does not look right.")); return; }
    { const weak = weakPassword(a.pass, email); if (weak) { setErr("account", t(weak)); return; } }
    if (honeypotTripped(document.getElementById("regForm"))) {
      secLog("honeypot", { form: "register" });
      setBusy(true); await new Promise((r) => setTimeout(r, 4000)); setBusy(false);
      setErr("account", t("Something went wrong. Please wait a minute and try again.")); return;
    }
    if (!a.agree) { setErr("account", t("Please read and accept the terms first.")); return; }
    setBusy(true);
    const fullName = `${a.name.trim()}${a.surname.trim() ? " " + a.surname.trim() : ""}` || "You";
    const r = await withTimeout(
      register({ name: fullName, email, password: a.pass }),
      { ok: false as const, error: t("The network is slow — please try again.") },
    );
    setBusy(false);
    if (!r.ok) { setErr("account", r.error || t("Something went wrong. Please wait a minute and try again.")); return; }
    track("signup");
    setNeedsConfirm(!!r.needsConfirm);
    setFinished(true);
  }

  const age = useMemo(() => {
    const dd = parseInt(a.dd, 10), mm = parseInt(a.mm, 10), yy = parseInt(a.yy, 10);
    if (!dd || !mm || !yy || yy < 1900) return null;
    const now = new Date();
    let n = now.getFullYear() - yy;
    if (now.getMonth() + 1 < mm || (now.getMonth() + 1 === mm && now.getDate() < dd)) n--;
    return n > 0 && n < 120 ? n : null;
  }, [a.dd, a.mm, a.yy]);

  const doneRows: [string, string][] = useMemo(() => {
    const rows: [string, string][] = [];
    if (a.name.trim()) rows.push([t("Name"), `${a.name.trim()}${a.surname.trim() ? " " + a.surname.trim() : ""}`]);
    const g = GOAL_OPTS.find((o) => o.v === a.goal);
    if (g) rows.push([t("Goal"), a.goal === "other" && a.goalOther.trim() ? a.goalOther.trim() : t(g.t)]);
    if (a.level) rows.push([t("Level"), a.level]);
    if (a.mins) rows.push([t("Daily"), t("{n} minutes", { n: a.mins })]);
    if (a.teacher.trim()) rows.push([t("Class code"), a.teacher.trim().toUpperCase()]);
    return rows;
  }, [a, t]);

  const pwToggle = (id: string) => (
    <button type="button" className="pw-toggle" data-pw={id} aria-label={t("Show password")}
      onClick={() => setShowPw((s) => ({ ...s, [id]: !s[id] }))}>
      {showPw[id] ? t("Hide") : t("Show")}
    </button>
  );

  const stepCls = (id: StepId) => `step${active === id ? ` on in-${dir}` : ""}`;
  const optBtn = (sel: string, o: Opt, onPick: (v: string) => void, tall = false) => (
    <button type="button" key={o.v} className={`opt${tall ? " tall" : ""}${sel === o.v ? " on" : ""}`} data-v={o.v} onClick={() => onPick(o.v)}>
      <span className="oi">{o.oi}</span>
      <span>{t(o.t)}<span className="os">{t(o.os)}</span></span>
    </button>
  );

  const actions = (opts?: { skipLabel?: string }) => (
    <div className="wiz-actions">
      <button type="button" className="submit" onClick={() => next(false)}>{t("Continue")} <span aria-hidden="true">→</span></button>
      {opts && <button type="button" className="wiz-skip" onClick={() => next(true)}>{t(opts.skipLabel || "Skip")}</button>}
    </div>
  );

  /* a signed-in learner who lands here (the Back button, an old link) must not
     see the login form flash before being sent on — wait for the real answer */
  if (!authKnown && !authSlow && !finished) return <Loader />;

  return (
    <div className={`authpg${reg ? " reg" : ""}${finished ? " wiz-done" : ""}`}>
      <style>{CSS}</style>
      <div className="bgfx" aria-hidden="true"><div className="grid" /><div className="orb1" /><div className="orb2" /></div>
      <main>
        <div className="wrap">
          <div className="owl-panel" aria-hidden="true">
            <img src="/assets/owl-hi.jpg" alt="" onError={(e) => { const p = (e.target as HTMLElement).closest(".owl-panel") as HTMLElement | null; if (p) p.style.display = "none"; }} />
          </div>
          <div className="card">
            <h1 id="title">{title}</h1>
            <p className="sub" id="subtitle">{subtitle}</p>

            <div className="tabs" role="tablist" aria-label={t("Sign in or create account")}>
              <button className={`tab${!reg ? " active" : ""}`} id="tabLogin" role="tab" aria-selected={!reg} onClick={() => setMode("login")}>{t("Log in")}</button>
              <button className={`tab${reg ? " active" : ""}`} id="tabRegister" role="tab" aria-selected={reg} onClick={() => setMode("register")}>{t("Create account")}</button>
            </div>

            <button type="button" className="gbtn" id="googleBtn" onClick={google}>
              <GoogleSvg /> {t("Continue with Google")}
            </button>
            <div className="orline">{t("or with email")}</div>

            <div className={`msg${msg ? ` show ${msg.kind}` : ""}`} id="msg" role="status" aria-live="polite">
              {msg?.text}
              {msg?.kind === "err" && /confirm/i.test(msg.text) && (
                <>{" "}<button type="button" className="linkish" onClick={async () => { const r = await resend(liEmail || a.email); showMsg(r.ok ? t("Confirmation email sent — check your inbox.") : (r.error || t("Could not send it.")), r.ok ? "ok" : "err"); }}>{t("Resend email")}</button></>
              )}
            </div>

            {/* LOGIN */}
            <form id="loginForm" className={!reg && view === "login" ? "show" : ""} noValidate onSubmit={submitLogin}>
              <div className="hp" aria-hidden="true"><label htmlFor="li_website">Website</label><input id="li_website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" /></div>
              <div className="field"><label htmlFor="li_email">{t("Email")}</label><input id="li_email" type="email" autoComplete="email" placeholder="you@email.com" required value={liEmail} onChange={(e) => setLiEmail(e.target.value)} /></div>
              <div className="field"><label htmlFor="li_pass">{t("Password")}</label><div className="pw-wrap"><input id="li_pass" type={showPw.li_pass ? "text" : "password"} autoComplete="current-password" placeholder="••••••••" required value={liPass} onChange={(e) => setLiPass(e.target.value)} />{pwToggle("li_pass")}</div></div>
              <button type="submit" className="submit" disabled={busy}>{t("Log in")} <span aria-hidden="true">→</span></button>
              <div className="li-extra">
                <button type="button" className="linkish" id="forgotBtn" onClick={() => { clearMsg(); setFgEmail(liEmail); setView("forgot"); }}>{t("Forgot your password?")}</button>
              </div>
            </form>

            {/* the way back in */}
            <form id="forgotForm" className={!reg && view === "forgot" ? "show" : ""} noValidate onSubmit={submitForgot}>
              <h2 className="form-head">{t("Set a new password")}</h2>
              <p className="hint2">{t("Type the email you signed up with. We send you one link; opening it lets you choose a new password. The link is good for an hour.")}</p>
              <div className="field"><label htmlFor="fg_email">{t("Email")}</label><input id="fg_email" type="email" autoComplete="email" placeholder="you@email.com" required value={fgEmail} onChange={(e) => setFgEmail(e.target.value)} /></div>
              <button type="submit" className="submit" disabled={busy}>{t("Send me the link")} <span aria-hidden="true">→</span></button>
              <div className="li-extra"><button type="button" className="linkish" id="forgotBack" onClick={() => { clearMsg(); setView("login"); }}>← {t("Back to log in")}</button></div>
            </form>

            {/* arrived from that link */}
            <form id="newPassForm" className={!reg && view === "newpass" ? "show" : ""} noValidate onSubmit={submitNewPass}>
              <h2 className="form-head">{t("Choose a new password")}</h2>
              <p className="hint2">{t("Make it at least six characters, and something you will not have to reset again next month.")}</p>
              <div className="field"><label htmlFor="np_pass">{t("New password")}</label><div className="pw-wrap"><input id="np_pass" type={showPw.np_pass ? "text" : "password"} autoComplete="new-password" placeholder="••••••••" required value={npPass} onChange={(e) => setNpPass(e.target.value)} />{pwToggle("np_pass")}</div></div>
              <div className="field"><label htmlFor="np_pass2">{t("Again, to be sure")}</label><input id="np_pass2" type="password" autoComplete="new-password" placeholder="••••••••" required value={npPass2} onChange={(e) => setNpPass2(e.target.value)} /></div>
              <button type="submit" className="submit" disabled={busy}>{t("Save it and go in")} <span aria-hidden="true">→</span></button>
            </form>

            {/* REGISTER — a wizard, one question per screen */}
            <div className={`wiz${reg ? " show" : ""}`} id="wiz">
              <div className="wiz-top">
                <button type="button" className={`wiz-back${stepIdx > 0 && !finished ? " on" : ""}`} id="wizBack" onClick={back}>← {t("Back")}</button>
                <span className="wiz-count" id="wizCount">{Math.min(stepIdx + 1, flow.length)} / {flow.length}</span>
              </div>
              <div className="wiz-bar"><i id="wizBar" style={{ width: `${Math.round(((stepIdx + 1) / flow.length) * 100)}%` }} /></div>

              {/* 1 · name */}
              <section className={stepCls("name")} data-step="name">
                <h2>{t("First — what should we call you?")}</h2>
                <p className="hint">{t("This is the name Flamona will greet you with every morning.")}</p>
                <div className="two-up">
                  <div className="field"><input id="rg_name" type="text" autoComplete="given-name" placeholder={t("Your name")} maxLength={40} value={a.name} onChange={(e) => patchA({ name: e.target.value })} /></div>
                  <div className="field"><input id="rg_surname" type="text" autoComplete="family-name" placeholder={t("Surname (optional)")} maxLength={40} value={a.surname} onChange={(e) => patchA({ surname: e.target.value })} /></div>
                </div>
                <div className="step-err" id="e_name">{stepErr.name}</div>
                <p className="wq">{t("A name is the first thing you own. Everything after it, you build.")}</p>
                <div className="wiz-actions"><button type="button" className="submit" onClick={() => next(false)}>{t("Continue")} <span aria-hidden="true">→</span></button></div>
                <div className="orline">{t("or")}</div>
                <button type="button" className="gbtn" id="googleBtnW" onClick={google}><GoogleSvg /> {t("Continue with Google")}</button>
              </section>

              {/* 2 · role */}
              <section className={stepCls("role")} data-step="role">
                <h2>{t("Your role")}</h2>
                <p className="hint">{t("Flamona works differently on each side of the desk. Pick the one that is you — you can change it later in your profile.")}</p>
                <div className="opts two" id="roleOpts">
                  <button type="button" className={`opt tall${a.role === "student" ? " on" : ""}`} data-v="student" onClick={() => patchA({ role: "student" })}><span className="oi">📖</span><span>{t("I am learning")}<span className="os">{t("Books, articles, listening and tests — the whole library is yours.")}</span></span></button>
                  <button type="button" className="opt tall opt-soon" data-v="teacher"><span className="oi">🧑‍🏫</span><span>{t("I teach")}<span className="os">{t("Coming soon — the teacher side is being rebuilt.")}</span></span></button>
                </div>
                <div className="step-err" id="e_role">{stepErr.role}</div>
                <p className="wq">{t("The one who teaches and the one who learns are both still learning.")}</p>
                {actions({})}
              </section>

              {/* 4 · birthday */}
              <section className={stepCls("dob")} data-step="dob">
                <h2>{t("When were you born?")}</h2>
                <p className="hint">{t("It sets the pace and the examples you get — a fifteen-year-old and a working adult do not need the same lessons.")}</p>
                <div className="dob">
                  <input id="rg_dd" type="number" inputMode="numeric" placeholder="DD" min={1} max={31} aria-label={t("Day")} value={a.dd} onChange={(e) => patchA({ dd: e.target.value })} />
                  <select id="rg_mm" aria-label={t("Month")} value={a.mm} onChange={(e) => patchA({ mm: e.target.value })}>
                    <option value="">{t("Month")}</option>
                    {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{t(m)}</option>)}
                  </select>
                  <input id="rg_yy" type="number" inputMode="numeric" placeholder="YYYY" min={1900} max={2026} aria-label={t("Year")} value={a.yy} onChange={(e) => patchA({ yy: e.target.value })} />
                </div>
                <div className="dob-age" id="dobAge">{age !== null ? t("{n} years old — noted.", { n: age }) : ""}</div>
                <div className="step-err" id="e_dob">{stepErr.dob}</div>
                <p className="wq">{t("Nobody is ever too late. Some people are only early.")}</p>
                {actions({})}
              </section>

              {/* teacher · what they teach */}
              <section className={stepCls("focus")} data-step="focus" data-role="teacher">
                <h2>{t("What do you teach?")}</h2>
                <p className="hint">{t("So Flamona shows you the right shelves first, and suggests the right words when you make a book.")}</p>
                <div className="opts" id="focusOpts">{FOCUS_OPTS.map((o) => optBtn(a.focus, o, (v) => patchA({ focus: v })))}</div>
                <div className="step-err" id="e_focus">{stepErr.focus}</div>
                {actions({})}
              </section>

              {/* teacher · levels */}
              <section className={stepCls("tlevel")} data-step="tlevel" data-role="teacher">
                <h2>{t("Which levels do you teach most?")}</h2>
                <p className="hint">{t("A rough answer is fine. It only decides what Flamona reaches for first.")}</p>
                <div className="opts two" id="tlevelOpts">{TLEVEL_OPTS.map((o) => optBtn(a.tlevel, o, (v) => patchA({ tlevel: v })))}</div>
                <div className="step-err" id="e_tlevel">{stepErr.tlevel}</div>
                {actions({})}
              </section>

              {/* teacher · where */}
              <section className={stepCls("twhere")} data-step="twhere" data-role="teacher">
                <h2>{t("Where do you teach?")}</h2>
                <p className="hint">{t("Nobody sees this but you. It helps us build the right tools next.")}</p>
                <div className="opts two" id="twhereOpts">{TWHERE_OPTS.map((o) => optBtn(a.twhere, o, (v) => patchA({ twhere: v })))}</div>
                <div className="step-err" id="e_twhere">{stepErr.twhere}</div>
                {actions({})}
              </section>

              {/* 5 · goal */}
              <section className={stepCls("goal")} data-step="goal" data-role="student">
                <h2>{t("What are you really here for?")}</h2>
                <p className="hint">{t("Language is the door. Tell us what is on the other side of it.")}</p>
                <div className="opts" id="goalOpts">{GOAL_OPTS.map((o) => optBtn(a.goal, o, (v) => patchA({ goal: v })))}</div>
                <div className="field" id="goalOtherWrap" style={{ display: a.goal === "other" ? undefined : "none", marginTop: 12 }}><input id="rg_goal_other" type="text" maxLength={120} placeholder={t("In one line — what is it?")} value={a.goalOther} onChange={(e) => patchA({ goalOther: e.target.value })} /></div>
                <div id="goalDetailWrap" style={{ display: "none" }}>
                  <div className="gd-sep" />
                  <p className="hint gd-q" id="goalDetailQ" />
                  <div className="opts two" id="goalDetailOpts" />
                  <div className="gd-when">
                    <label htmlFor="rg_deadline">{t("By when?")} <span>{t("optional")}</span></label>
                    <input id="rg_deadline" type="date" value={a.deadline} onChange={(e) => patchA({ deadline: e.target.value })} />
                  </div>
                </div>
                <div className="step-err" id="e_goal">{stepErr.goal}</div>
                {actions({})}
              </section>

              {/* 6 · level */}
              <section className={stepCls("level")} data-step="level" data-role="student">
                <h2>{t("Where are you standing today?")}</h2>
                <p className="hint">{t("Be honest — nobody sees this, and it decides which book opens first.")}</p>
                <div className="opts two" id="lvlOpts">{LEVEL_OPTS.map((o) => optBtn(a.level, o, (v) => patchA({ level: v })))}</div>
                <div className="step-err" id="e_level">{stepErr.level}</div>
                <p className="wq">{t("Where you start decides nothing. How often you come back decides everything.")}</p>
                {actions({ skipLabel: "Not sure yet" })}
              </section>

              {/* 7 · daily commitment */}
              <section className={stepCls("mins")} data-step="mins" data-role="student">
                <h2>{t("How many minutes a day?")}</h2>
                <p className="hint">{t("Pick the number you will still do on a bad day.")} <b>{t("A few unbroken days")}</b> {t("beat one long one.")}</p>
                <div className="opts two" id="minOpts">{MIN_OPTS.map((o) => optBtn(a.mins, o, (v) => patchA({ mins: v })))}</div>
                <div className="step-err" id="e_mins">{stepErr.mins}</div>
                <p className="wq">{t("Ten minutes every day will pass three hours once a month.")}</p>
                {actions({})}
              </section>

              {/* 8 · about */}
              <section className={stepCls("about")} data-step="about">
                <h2>{t("Tell Flamona a little about you.")}</h2>
                <p className="hint">{t("Who you are, what you do, what you are fighting for. Flamona reads this and remembers it — the more real it is, the better it teaches you.")}</p>
                <textarea className="ta" id="rg_about" maxLength={600} placeholder={t("I am a second-year student in Samarkand. I want to move abroad for my master's, and English is the last thing standing between me and that.")} value={a.about} onChange={(e) => patchA({ about: e.target.value })} />
                <div className="ta-count"><span id="aboutCount">{a.about.length}</span> / 600</div>
                <p className="wq">{t("Flamona can only teach the person it knows.")}</p>
                {actions({})}
              </section>

              {/* 9 · the class code */}
              <section className={stepCls("teacher")} data-step="teacher" data-role="student">
                <h2>{t("Has a teacher given you a code?")}</h2>
                <p className="hint">{t("Six characters from your teacher. It puts you on their roll, so the work they set and the material they share arrive here.")} <b>{t("No code? Skip it")}</b> {t("— you can join any time from My class.")}</p>
                <div className="field"><input id="rg_teacher" type="text" maxLength={12} autoCapitalize="characters" spellCheck={false} placeholder={t("e.g. N4MJVU")} value={a.teacher} onChange={(e) => patchA({ teacher: e.target.value })} /></div>
                <div className="step-err" id="e_teacher">{stepErr.teacher}</div>
                <p className="wq">{t("A good teacher shortens the road. Nobody walks it for you.")}</p>
                {actions({ skipLabel: "I don't have one" })}
              </section>

              {/* 10 · the account itself */}
              <section className={stepCls("account")} data-step="account">
                <h2>{t("Last step — your account.")}</h2>
                <p className="hint">{t("Everything you just told us is saved the moment this is created.")}</p>
                <div className="hp" id="regForm" aria-hidden="true"><label htmlFor="rg_website">Website</label><input id="rg_website" name="website" type="text" tabIndex={-1} autoComplete="off" defaultValue="" /></div>
                <div className="field"><label htmlFor="rg_email">{t("Email")}</label><input id="rg_email" type="email" autoComplete="email" placeholder="you@email.com" value={a.email} onChange={(e) => patchA({ email: e.target.value })} /></div>
                <div className="field"><label htmlFor="rg_pass">{t("Password")}</label><div className="pw-wrap"><input id="rg_pass" type={showPw.rg_pass ? "text" : "password"} autoComplete="new-password" placeholder={t("At least 8 characters")} value={a.pass} onChange={(e) => patchA({ pass: e.target.value })} />{pwToggle("rg_pass")}</div></div>
                <label style={{ display: "flex", alignItems: "flex-start", gap: 10, margin: "2px 0 4px", fontSize: 13, lineHeight: 1.5, cursor: "pointer", color: "var(--muted)" }}>
                  <input type="checkbox" id="rg_agree" style={{ marginTop: 3, flex: "none", width: 16, height: 16 }} checked={a.agree} onChange={(e) => patchA({ agree: e.target.checked })} />{" "}
                  <span>{t("I have read and accept the")} <a href="/terms" target="_blank" rel="noopener" style={{ color: "var(--text)", textDecoration: "underline" }}>{t("Public Offer & Terms of Use")}</a>.</span>
                </label>
                <div className="step-err" id="e_account">{stepErr.account}</div>
                <p className="wq">{t("Everything from here on is yours to keep.")}</p>
                <div className="wiz-actions"><button type="button" className="submit" id="wizCreate" disabled={busy} onClick={createAccount}>{busy ? t("Creating…") : t("Create my account")} <span aria-hidden="true">→</span></button></div>
              </section>

              {/* 11 · done */}
              <section className={stepCls("done")} data-step="done">
                <div className="done-wrap">
                  <div className="done-ring"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5 5L20 6.5" /></svg></div>
                  <h2 id="doneTitle">{t("You're in.")}</h2>
                  <p className="hint" id="doneHint">{needsConfirm ? t("One more thing — confirm your email from your inbox, then log in.") : t("Flamona is open. Confirm your email within five days — we have sent the link.")}</p>
                </div>
                <div className="done-list" id="doneList">
                  {doneRows.map(([l, v], i) => (
                    <div className="done-row" key={l} style={{ animationDelay: `${0.12 + i * 0.08}s` }}><span>{l}</span><b>{v}</b></div>
                  ))}
                </div>
                <div className="wiz-actions"><Link className="submit" id="doneGo" href={needsConfirm ? "/auth" : "/dashboard"} style={{ textDecoration: "none" }} onClick={() => { if (needsConfirm) { setFinished(false); setMode("login"); } }}>{t("Open Flamona")} <span aria-hidden="true">→</span></Link></div>
              </section>
            </div>

            <p className="foot-note" id="footNote">
              {reg ? <>{t("Already have an account?")} <button type="button" onClick={() => setMode("login")}>{t("Log in")}</button></>
                : <>{t("New to Flamona?")} <button type="button" onClick={() => setMode("register")}>{t("Create an account")}</button></>}
            </p>
            <p className="legal">{t("Free to start · no card needed · upgrade anytime.")}</p>
          </div>
        </div>
        <canvas id="fx" aria-hidden="true" />
      </main>
    </div>
  );
}

export default function AuthPage() {
  const t = useT();
  return <Suspense fallback={<div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }} className="label">{t("Loading…")}</div>}><AuthInner /></Suspense>;
}
