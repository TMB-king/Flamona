"use client";
/* Flamona · Speaking — mock exam overlays (consent, results, history) and the
   full mock REPORT view, ported 1:1 from legacy mock-report.html (structure,
   order and CSS). Band severity keeps the legacy red / amber / green tones via
   local --band-* tokens; everything else is the SIYOH monochrome system
   (legacy vars translated: --bg→--paper, --border→--line, --ink-mid→--ink-2 …). */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  CRIT_ORDER, CRIT_NAMES, bandFmt, bandNum, bandTone,
  type MockRow, type MockIssue, type MockVocabWord, type CritKey,
} from "@/lib/speaking";
import type { MockParts } from "./prompts";

/* band colour: red (<5) via --bad, green (6+) via --good, mid stays ink
   (kept for the history overlay rows) */
export function bandStyle(b: unknown): React.CSSProperties {
  const t = bandTone(b);
  if (t === "lo") return { color: "var(--ink-3)" };
  if (t === "hi") return { color: "var(--ink)" };
  return {};
}

/* legacy band-lo / band-mid / band-hi class (red <5 / amber 5–5.5 / green 6+) */
function bandCls(b: unknown): string {
  const t = bandTone(b);
  return t ? `band-${t}` : "";
}

/* ---------- tiny local icons (same SVG style as components/Icons.tsx) ---------- */
export const RegenIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12a9 9 0 1 1-2.64-6.36" /><path d="M21 3v6h-6" />
  </svg>
);
const EyeIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" /><circle cx="12" cy="12" r="3" />
  </svg>
);
const PlayIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none"><polygon points="6 4 20 12 6 20 6 4" /></svg>
);
const DownloadIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);
const TrashIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
);
const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
const SpeakerIcon = () => (
  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" />
  </svg>
);
const MicIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z" /><path d="M19 10v1a7 7 0 0 1-14 0v-1" /><path d="M12 18v4" />
  </svg>
);

/* ---------- shared overlay shell ---------- */
export function Overlay({
  open, onBackdrop, children, wide,
}: {
  open: boolean;
  onBackdrop?: () => void;
  children: React.ReactNode;
  wide?: boolean;
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
      style={{ background: "color-mix(in srgb, var(--paper) 76%, transparent)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
      onClick={(e) => { if (e.target === e.currentTarget && onBackdrop) onBackdrop(); }}
    >
      <div
        className="card w-full overflow-y-auto p-7 animate-fade-up"
        style={{ maxWidth: wide ? 640 : 600, maxHeight: "88vh", boxShadow: "var(--tw-shadow, 0 24px 60px -24px rgba(20,20,25,.35))" }}
      >
        {children}
      </div>
    </div>
  );
}

/* =================== consent / setup modal =================== */
export function MockConsent({
  open, parts, onParts, rec, onRec, onCancel, onAgree, busy,
}: {
  open: boolean;
  parts: MockParts;
  onParts: (p: MockParts) => void;
  rec: boolean;
  onRec: () => void;
  onCancel: () => void;
  onAgree: () => void;
  busy: boolean;
}) {
  return (
    <Overlay open={open}>
      <h2 className="font-display text-[21px] font-semibold tracking-tightest">IELTS Speaking Mock Test</h2>
      <div className="label mt-1.5 mb-3.5">Full 3-part exam · up to 20 minutes · graded report</div>
      <p className="text-[14px] leading-relaxed text-ink-2">
        Before we begin, please make sure you&apos;re in a <b className="text-ink">quiet, comfortable place</b> where you can speak
        freely without interruptions. Use headphones if you can — the audio will be much clearer.
      </p>
      <div className="mt-3 flex gap-2.5 items-start rounded-lg border border-line bg-paper-2 px-3.5 py-3 text-[13px] text-ink-2 leading-relaxed">
        <span>📅</span>
        <span>You can take <b className="text-ink">one mock per day</b>. Once you start and speak for more than 2 minutes, today&apos;s attempt is used.</span>
      </div>
      <div className="mt-2 flex gap-2.5 items-start rounded-lg border border-line bg-paper-2 px-3.5 py-3 text-[13px] text-ink-2 leading-relaxed">
        <span>📝</span>
        <span>After the test, your performance is scored on the <b className="text-ink">4 official IELTS criteria</b> and a detailed written report appears on screen.</span>
      </div>
      <div className="mt-3.5 rounded-lg border border-line p-3.5">
        <div className="text-[14px] font-semibold">Test parts</div>
        <div className="text-[12px] text-ink-3 mt-0.5">Choose how much of the exam to take today.</div>
        <div className="mt-2.5 flex gap-2 max-[420px]:flex-col">
          {([["1", "Part 1 only"], ["2", "Parts 1–2"], ["full", "Full test"]] as [MockParts, string][]).map(([p, l]) => (
            <button
              key={p}
              type="button"
              onClick={() => onParts(p)}
              className={
                "flex-1 rounded-[10px] border px-2 py-2.5 text-[13px] font-medium transition-colors " +
                (parts === p ? "bg-ink text-inv border-ink font-semibold" : "border-line text-ink-2 hover:bg-paper-2 hover:text-ink")
              }
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3.5 flex items-center justify-between gap-3 rounded-lg border border-line p-3.5">
        <div>
          <div className="text-[14px] font-semibold">Record this conversation</div>
          <div className="text-[12px] text-ink-3 mt-0.5">
            Kept for 3 days in your Mock history — download or delete it any time.{" "}
            <b className="text-ink-2">Turn this on if you want an accurate, AI-graded Pronunciation score.</b>
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={rec}
          aria-label="Record this conversation"
          onClick={onRec}
          className="relative w-[46px] h-[26px] flex-none rounded-full transition-colors"
          style={{ background: rec ? "var(--ink)" : "var(--paper-3)" }}
        >
          <span
            className="absolute top-[3px] left-[3px] w-5 h-5 rounded-full bg-surface shadow transition-transform"
            style={{ transform: rec ? "translateX(20px)" : "none" }}
          />
        </button>
      </div>
      <div className="mt-4 flex gap-2.5 pt-4">
        <button className="btn btn-ghost flex-1" onClick={onCancel}>Cancel</button>
        <button className="btn btn-primary flex-1" onClick={onAgree} disabled={busy} style={busy ? { opacity: 0.5, pointerEvents: "none" } : undefined}>
          I agree — start the mock
        </button>
      </div>
    </Overlay>
  );
}

/* ======================================================================
   FULL REPORT — 1:1 port of legacy mock-report.html
   ====================================================================== */

const DIAL_C = 2 * Math.PI * 88; /* dial circle r=88 */
const GAUGE_L = Math.PI * 52; /* gauge arc r=52 */

const CRIT_COLOR: Record<CritKey, string> = {
  fluency: "var(--c-fluency)",
  lexical: "var(--c-lexical)",
  grammar: "var(--c-grammar)",
  pronunciation: "var(--c-pronunciation)",
};

/* the legacy report CSS, verbatim where possible; vars translated to SIYOH:
   --bg→--paper --bg2→--paper-2 --bg3→--paper-3 --border→--line
   --border-dark→--line-strong --ink-mid→--ink-2 --ink-muted→--ink-3
   --ink-faint→--ink-4 --accent-inv→--inv --serif/--sans/--mono→--font-*
   --r-xl→10px --r-lg→8px; html.dark → .dark */
export function ReportCss() {
  return (
    <style>{`
  /* scope tokens (band severity + one identity colour per skill, from legacy) */
  .rp-scope {
    --band-lo:var(--ink-3); --band-mid:var(--ink-2); --band-hi:var(--ink);
    --c-fluency:var(--ink); --c-lexical:var(--ink-2); --c-grammar:var(--ink-3); --c-pronunciation:var(--ink-4);
    --rp-serif:var(--font-display), 'Iowan Old Style', Georgia, serif;
    --rp-sans:var(--font-sans), 'Helvetica Neue', Arial, sans-serif;
    --rp-mono:var(--font-mono), ui-monospace, 'SF Mono', Menlo, monospace;
    --nav-h:0px; --top-h:0px;
    font-family:var(--rp-sans); color:var(--ink);
  }
  .rp-scope .band-lo { color:var(--band-lo); }
  .rp-scope .band-mid { color:var(--band-mid); }
  .rp-scope .band-hi { color:var(--band-hi); }
  .rp-scope button { cursor:pointer; }

  /* ============================= TOP BAR ============================= */
  .rp-page { --top-h:48px; background:var(--paper); min-height:100vh; }
  .rp-top { position:sticky; top:var(--nav-h); z-index:60; border-bottom:1px solid var(--line);
    background:color-mix(in srgb, var(--paper) 84%, transparent); backdrop-filter:blur(16px); -webkit-backdrop-filter:blur(16px); }
  .rp-top-in { max-width:none; margin:0; height:var(--top-h); display:flex; align-items:center; gap:12px; padding:0 16px; }
  .rp-back { display:inline-flex; align-items:center; gap:6px; font-weight:500; font-size:14px; color:var(--ink);
    padding:8px 10px 8px 4px; border-radius:10px; transition:color .15s, background .15s, transform .12s; text-decoration:none; }
  .rp-back:hover { background:var(--paper-2); }
  .rp-back:hover { color:var(--ink); transform:translateX(-3px); }
  .rp-crumb { font-family:var(--font-mono); font-weight:500; font-size:10.5px; letter-spacing:.16em; text-transform:uppercase; color:var(--ink-3); padding-left:12px; border-left:1px solid var(--line); height:22px; display:inline-flex; align-items:center; }
  .rp-top-spring { flex:1; }

  /* ================== HERO: score dial + summary ==================== */
  /* shrink the whole report a little (uniform, keeps sticky header/tabs aligned) */
  .rp-shell { zoom:0.9; }
  .rp-wrap { max-width:1280px; margin:0 auto; padding:56px 36px 140px; }
  .rp-hero { display:grid; grid-template-columns:288px minmax(0,1fr); gap:24px 64px; align-items:center; margin-bottom:26px; }

  .rp-dial { position:relative; width:288px; height:288px; }
  .rp-dial svg { position:relative; width:100%; height:100%; display:block; transform:rotate(-90deg); }
  .rp-dial .track { fill:none; stroke:var(--paper-3); stroke-width:13; }
  .rp-dial .arc { fill:none; stroke:currentColor; stroke-width:13; stroke-linecap:round;
    transition:stroke-dashoffset 1.2s cubic-bezier(.25,.9,.3,1); }
  .rp-dial-in { position:absolute; inset:0; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:2px; }
  .rp-dial-num { font-family:var(--rp-serif); font-size:76px; font-weight:700; letter-spacing:-.04em; line-height:1; font-variant-numeric:tabular-nums; }
  .rp-dial-of { font-family:var(--rp-mono); font-size:14.5px; color:var(--ink-3); }
  .rp-dial-lbl { font-family:var(--rp-mono); font-size:11px; font-weight:600; letter-spacing:.16em; text-transform:uppercase; color:var(--ink-3); margin-top:7px; }

  .rp-h1 { font-family:var(--rp-serif); font-size:46px; font-weight:700; letter-spacing:-.03em; line-height:1.05; margin:0 0 16px; }
  .rp-meta { display:flex; flex-wrap:wrap; gap:9px; margin-bottom:20px; }
  .rp-chip { display:inline-flex; align-items:center; gap:7px; font-size:14px; font-weight:500; color:var(--ink-2);
    border:1px solid var(--line); background:var(--surface); border-radius:100px; padding:8px 16px; }
  .rp-chip.goal { border-style:dashed; border-color:var(--line-strong); color:var(--ink); font-weight:600; }
  .rp-chip.goal b { font-variant-numeric:tabular-nums; }
  .rp-quote { position:relative; border:1px solid var(--line); background:var(--surface); border-radius:10px; padding:22px 26px; }
  .rp-quote p { margin:0; font-size:17px; line-height:1.66; color:var(--ink); }
  .rp-quote footer { margin-top:12px; font-family:var(--rp-mono); font-size:11.5px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--ink-3); }

  /* recording strip */
  .rp-rec { display:flex; align-items:center; gap:14px; flex-wrap:wrap; border:1px solid var(--line); border-radius:10px;
    padding:16px 22px; margin:6px 0 8px; font-size:15px; color:var(--ink-2); background:var(--surface); }
  .rp-rec .grow { flex:1; min-width:150px; line-height:1.5; }
  .rp-rec .grow b { color:var(--ink); font-weight:600; }
  .rp-btn { font-weight:600; font-size:14.5px; padding:9px 17px; border-radius:100px; border:1px solid var(--line-strong);
    background:var(--surface); color:var(--ink); font-family:inherit; transition:background .15s, transform .1s, border-color .15s; }
  .rp-btn:hover { background:var(--paper-2); border-color:var(--ink); } .rp-btn:active { transform:scale(.96); }
  .rp-btn:disabled { opacity:.55; cursor:default; }
  .rp-btn.danger { color:var(--band-lo); }
  .rp-rec audio { width:100%; margin-top:10px; height:44px; border-radius:10px; }
  .dark .rp-rec audio { color-scheme:dark; }

  /* ============================== TABS ============================== */
  .rp-tabs { position:sticky; top:calc(var(--nav-h) + var(--top-h)); z-index:50; padding:16px 0 20px; display:flex; justify-content:center;
    background:color-mix(in srgb, var(--paper) 90%, transparent); backdrop-filter:blur(12px); -webkit-backdrop-filter:blur(12px); }
  .rp-tabbar { position:relative; display:inline-flex; gap:4px; padding:6px; border:1px solid var(--line); border-radius:100px; background:var(--paper-2);
    max-width:100%; overflow-x:auto; scrollbar-width:none; }
  .rp-tabbar::-webkit-scrollbar { display:none; }
  .rp-tab { position:relative; z-index:1; flex:none; font-size:15.5px; font-weight:600; color:var(--ink-3);
    padding:11px 26px; border-radius:100px; border:none; background:none; font-family:inherit; transition:color .18s; white-space:nowrap; }
  .rp-tab:hover { color:var(--ink); }
  .rp-tab[aria-selected="true"] { color:var(--ink); }
  .rp-tab-ind { position:absolute; z-index:0; top:6px; bottom:6px; left:0; width:0; border-radius:100px;
    background:var(--surface); border:1px solid var(--line-strong);
    transition:transform .3s cubic-bezier(.3,.9,.3,1), width .3s cubic-bezier(.3,.9,.3,1); }

  .rp-panel { display:none; }
  .rp-panel.on { display:block; animation:rpIn .35s cubic-bezier(.2,.8,.2,1); }
  @keyframes rpIn { from { opacity:0; transform:translateY(10px); } to { opacity:1; transform:none; } }

  .rp-sec-h { display:flex; align-items:baseline; justify-content:space-between; gap:14px; margin:40px 0 18px; }
  .rp-sec-h:first-child { margin-top:8px; }
  .rp-sec-h h2 { font-family:var(--rp-serif); font-size:25px; font-weight:700; letter-spacing:-.02em; margin:0; }
  .rp-sec-note { font-size:13.5px; color:var(--ink-3); }
  .rp-sec-link { font-size:13.5px; font-weight:600; color:var(--ink-2); border:1px solid var(--line); border-radius:100px; padding:7px 14px;
    background:var(--surface); font-family:inherit; transition:border-color .15s, background .15s; }
  .rp-sec-link:hover { border-color:var(--line-strong); background:var(--paper-2); }

  /* ==================== CRITERIA CARDS (gauges) ===================== */
  .rp-grid { display:grid; grid-template-columns:1fr 1fr; gap:18px; }
  @media (max-width:760px){ .rp-grid { grid-template-columns:1fr; } }
  .rp-crit { border:1px solid var(--line); border-radius:10px; background:var(--surface); padding:24px 26px;
    opacity:0; transform:translateY(14px);
    transition:opacity .5s ease, transform .5s cubic-bezier(.2,.8,.2,1), border-color .18s; }
  .rp-crit.in { opacity:1; transform:none; }
  .rp-crit.in:hover { border-color:var(--line-strong); }
  .rp-crit-top { display:flex; align-items:flex-start; justify-content:space-between; gap:16px; }
  .rp-crit-name { display:inline-flex; align-items:center; gap:9px; font-size:17.5px; font-weight:600; letter-spacing:-.005em; padding-top:8px; }
  .rp-crit-dot { width:9px; height:9px; border-radius:50%; flex:none; }
  .rp-gauge { position:relative; width:104px; flex:none; }
  .rp-gauge svg { display:block; width:100%; height:auto; overflow:visible; }
  .rp-gauge .g-track { fill:none; stroke:var(--paper-3); stroke-width:9; stroke-linecap:round; }
  .rp-gauge .g-arc { fill:none; stroke:currentColor; stroke-width:9; stroke-linecap:round;
    transition:stroke-dashoffset 1s cubic-bezier(.25,.9,.3,1); }
  .rp-gauge-num { position:absolute; left:0; right:0; bottom:0; text-align:center; font-family:var(--rp-serif);
    font-size:21px; font-weight:700; letter-spacing:-.02em; font-variant-numeric:tabular-nums; }
  .rp-crit-sum { font-size:16.5px; color:var(--ink-2); line-height:1.64; margin:12px 0 0; }
  .rp-crit-note { font-size:14px; color:var(--ink-3); font-style:italic; line-height:1.55; margin-top:12px; }
  .mk-tags { display:flex; flex-wrap:wrap; gap:10px; margin-top:14px; }
  .mk-tag { font-size:14.5px; line-height:1.55; padding:10px 17px; border-radius:16px; border:1px solid var(--line);
    color:var(--ink-2); background:var(--paper-2); max-width:100%; }
  .mk-tag.good { color:var(--ink-2); }
  .mk-tag.bad  { color:var(--ink-2); }

  .rp-issue { border-top:1px solid var(--line); padding-top:13px; margin-top:14px; }
  .rp-issue .said { display:inline-block; font-size:15.5px; color:var(--band-lo); text-decoration:line-through; text-decoration-thickness:1px; }
  .rp-issue .fix { position:relative; font-size:16.5px; color:var(--ink); font-weight:600; margin-top:8px; padding-left:22px; line-height:1.52; }
  .rp-issue .fix::before { content:'→'; position:absolute; left:0; top:0; color:var(--band-hi); font-weight:700; }
  .rp-issue .why { font-size:15px; color:var(--ink-3); margin-top:6px; line-height:1.58; }

  /* ===== PRACTICE: vocab chips, reveal-the-fix mistakes, action plan ===== */
  .rp-words { display:flex; flex-direction:column; gap:12px; margin-bottom:18px; }
  #tab-practice { max-width:960px; margin-left:auto; margin-right:auto; }
  .rp-word { border:1px solid var(--line); border-radius:16px; background:var(--surface); overflow:hidden; transition:border-color .2s, box-shadow .2s; }
  .rp-word:hover { border-color:var(--line-strong); }
  .rp-word-top { display:flex; align-items:center; gap:14px; padding:16px 20px; cursor:pointer; user-select:none; }
  .rp-word-num { flex-shrink:0; width:32px; height:32px; border-radius:9px; background:var(--paper-2); display:grid; place-items:center; font-family:var(--rp-mono); font-size:10px; color:var(--ink-4); transition:all .2s; }
  .rp-word.open .rp-word-num { background:var(--ink); color:var(--inv); }
  .rp-word-main { flex:1; min-width:0; }
  .rp-word-w { font-family:var(--rp-serif); font-size:22px; font-weight:700; letter-spacing:-.02em; line-height:1.1; overflow-wrap:anywhere; }
  .rp-word-pos { font-family:var(--rp-mono); font-style:italic; font-size:10px; color:var(--ink-4); margin-top:2px; }
  .rp-word-cefr { font-family:var(--rp-mono); font-size:9px; letter-spacing:.05em; border:1px solid var(--line-strong); border-radius:100px; padding:3px 8px; color:var(--ink-3); flex:none; }
  .rp-word-chev { color:var(--ink-4); font-size:12px; transition:transform .3s; flex:none; }
  .rp-word.open .rp-word-chev { transform:rotate(180deg); }
  .rp-word-collapse { display:grid; grid-template-rows:0fr; transition:grid-template-rows .32s cubic-bezier(.4,0,.2,1); }
  .rp-word.open .rp-word-collapse { grid-template-rows:1fr; }
  .rp-word-collapse > div { overflow:hidden; }
  .rp-word-inner { padding:4px 20px 18px; }
  .rp-word-tools { display:flex; align-items:center; gap:9px; margin-bottom:14px; }
  .rp-word-speak { width:36px; height:36px; border-radius:50%; border:1px solid var(--line-strong); background:var(--paper); color:var(--ink-2); cursor:pointer; display:grid; place-items:center; transition:all .16s; flex:none; }
  .rp-word-speak:hover { border-color:var(--ink); color:var(--ink); transform:scale(1.06); }
  .rp-word-speak.speaking { background:var(--ink); border-color:var(--ink); color:var(--inv); animation:rpPulseRing 1.1s ease-out infinite; }
  @keyframes rpPulseRing { 0%{ box-shadow:0 0 0 0 color-mix(in srgb,var(--ink) 40%, transparent); } 70%{ box-shadow:0 0 0 8px transparent; } 100%{ box-shadow:0 0 0 0 transparent; } }
  .rp-word-ipatag { font-family:var(--rp-mono); font-size:12px; color:var(--ink-3); border:1px solid var(--line-strong); border-radius:100px; padding:7px 14px; }
  .rp-word-lbl { font-family:var(--rp-mono); font-size:10px; font-weight:600; letter-spacing:.09em; text-transform:uppercase; color:var(--ink-3); margin:15px 0 6px; }
  .rp-word-def { font-size:15.5px; line-height:1.55; color:var(--ink); }
  .rp-word-uz { font-size:14px; line-height:1.55; color:var(--ink-3); margin-top:5px; }
  .rp-word-ex { margin-top:6px; padding-left:14px; border-left:2px solid var(--line-strong); }
  .rp-word-ex .ex { display:block; margin-top:13px; }
  .rp-word-ex .ex:first-child { margin-top:0; }
  .rp-word-ex .ex-en { display:block; font-style:italic; font-size:14px; line-height:1.55; color:var(--ink-2); }
  .rp-word-ex .ex-en b { font-style:normal; font-weight:700; color:var(--ink); }
  .rp-word-ex .ex-uz { display:block; font-size:12.5px; line-height:1.5; color:var(--ink-4); margin-top:5px; }
  .rp-word-tip { margin-top:6px; padding:12px 15px; background:var(--paper-2); border-radius:11px; font-size:13.5px; line-height:1.55; color:var(--ink-2); }
  .rp-word-tip b { color:var(--ink); font-weight:600; }

  /* "Practice with Flamona" call-to-action at the top of the Practice tab */
  .rp-coach { display:flex; align-items:center; gap:18px; margin-bottom:28px; padding:20px 24px;
    border:1px solid var(--line-strong); border-radius:10px; background:var(--paper-2);
    text-decoration:none; color:inherit; transition:border-color .18s, transform .12s, background .18s; }
  .rp-coach:hover { border-color:var(--ink); background:var(--surface); }
  .rp-coach:active { transform:scale(.992); }
  .rp-coach-ic { flex:none; width:52px; height:52px; border-radius:15px; display:grid; place-items:center;
    background:var(--ink); color:var(--inv); }
  .rp-coach-ic svg { width:24px; height:24px; }
  .rp-coach-txt { flex:1; min-width:0; }
  .rp-coach-txt h3 { font-family:var(--rp-serif); font-size:20px; font-weight:700; letter-spacing:-.01em; margin:0 0 4px; }
  .rp-coach-txt p { font-size:14.5px; line-height:1.5; color:var(--ink-2); margin:0; }
  .rp-coach-go { flex:none; display:inline-flex; align-items:center; gap:7px; font-weight:600; font-size:15px;
    background:var(--ink); color:var(--inv); padding:11px 20px; border-radius:100px; }
  .rp-coach-go svg { width:16px; height:16px; }
  @media (max-width:640px){ .rp-coach { flex-wrap:wrap; } .rp-coach-go { width:100%; justify-content:center; } }

  /* the exam questions the candidate was asked */
  .rp-qgroup { border:1px solid var(--line); border-radius:16px; background:var(--surface); padding:18px 22px; margin-bottom:12px; }
  .rp-qtopic { font-family:var(--rp-serif); font-size:19px; font-weight:700; letter-spacing:-.01em; margin-bottom:10px; }
  .rp-qlist { margin:0 0 6px; padding:0; list-style:none; display:flex; flex-direction:column; gap:9px; }
  .rp-qlist li { position:relative; padding-left:20px; font-size:15.5px; line-height:1.5; color:var(--ink); }
  .rp-qlist li::before { content:''; position:absolute; left:2px; top:9px; width:6px; height:6px; border-radius:50%; background:var(--ink-4); }
  .rp-qcue { border:1px solid var(--line); border-radius:16px; background:var(--surface); padding:20px 24px; margin-bottom:6px; }
  .rp-qcue-lead { font-family:var(--rp-serif); font-size:21px; font-weight:700; letter-spacing:-.01em; line-height:1.2; }
  .rp-qcue-say { font-family:var(--rp-mono); font-size:10px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:var(--ink-3); margin:14px 0 8px; }

  .rp-fixchips { display:flex; flex-wrap:wrap; gap:10px; margin-top:14px; }
  .rp-fixchip { display:inline-flex; align-items:center; gap:8px; border:1px solid var(--line); border-radius:100px; padding:8px 9px 8px 15px; background:var(--surface); font-size:15px; }
  .rp-fixchip .a { color:var(--ink-3); text-decoration:line-through; text-decoration-thickness:1px; }
  .rp-fixchip svg { width:13px; height:13px; color:var(--ink-4); flex:none; }
  .rp-fixchip .b { font-weight:600; color:var(--ink); background:var(--paper-2); padding:4px 12px; border-radius:100px; }

  /* mistakes shown in two columns so a long list stays compact */
  .rp-mis-grid { display:grid; grid-template-columns:repeat(2, minmax(0,1fr)); align-items:stretch; gap:14px; }
  .rp-mis-grid .rp-mis { height:100%; }
  @media (max-width:720px){ .rp-mis-grid { grid-template-columns:1fr; } }
  .rp-mis { border:1px solid var(--line); border-radius:10px; background:var(--surface); padding:22px 26px; margin-bottom:0;
    opacity:0; transform:translateY(14px); transition:opacity .5s ease, transform .5s cubic-bezier(.2,.8,.2,1); }
  .rp-mis.in { opacity:1; transform:none; }
  /* thin rule that separates the practice sections */
  .rp-divider { height:1px; background:var(--line); margin:36px 0; border:0; }
  .rp-mis-lbl { display:block; font-family:var(--rp-mono); font-size:11px; font-weight:600; letter-spacing:.12em; text-transform:uppercase; color:var(--ink-3); margin-bottom:7px; }
  .rp-mis-said { margin:0; font-size:16px; line-height:1.55; color:var(--band-lo); text-decoration:line-through; text-decoration-thickness:1px; }
  .rp-mis-body { position:relative; margin-top:16px; padding-top:14px; border-top:1px solid var(--line); }
  .rp-mis-fix { margin:0; font-size:16px; font-weight:600; line-height:1.55; color:var(--ink); transition:filter .4s ease; }
  .rp-mis-why { margin:8px 0 0; font-size:14px; color:var(--ink-3); line-height:1.55; transition:filter .4s ease; }
  .rp-mis.veiled .rp-mis-fix, .rp-mis.veiled .rp-mis-why { filter:blur(7px); user-select:none; pointer-events:none; }
  .rp-reveal { position:absolute; left:50%; top:50%; transform:translate(-50%,-46%); font-weight:600; font-size:13.5px;
    background:var(--ink); color:var(--inv); border:none; font-family:inherit; border-radius:100px; padding:8px 16px;
    transition:transform .12s, opacity .25s; }
  .rp-reveal:hover { transform:translate(-50%,-46%) scale(1.04); }
  .rp-mis:not(.veiled) .rp-reveal { opacity:0; pointer-events:none; }

  .rp-plan-head { display:flex; align-items:center; gap:14px; margin-bottom:14px; }
  .rp-plan-track { flex:1; height:7px; border-radius:100px; background:var(--paper-3); overflow:hidden; }
  .rp-plan-fill { height:100%; width:0; border-radius:100px; background:var(--band-hi); transition:width .5s cubic-bezier(.2,.8,.2,1); }
  .rp-plan-count { font-family:var(--rp-mono); font-size:13px; font-weight:600; color:var(--ink-2); font-variant-numeric:tabular-nums; white-space:nowrap; }
  .rp-step { display:flex; gap:14px; align-items:flex-start; border:1px solid var(--line); border-radius:10px; padding:16px 20px; margin-bottom:10px;
    background:var(--surface); transition:border-color .18s; }
  .rp-step:hover { border-color:var(--line-strong); }
  .rp-step-check { width:25px; height:25px; border-radius:50%; border:1.5px solid var(--line-strong); background:none; flex:none; margin-top:1px; display:grid; place-items:center; transition:background .18s, border-color .18s, transform .12s; }
  .rp-step-check:active { transform:scale(.85); }
  .rp-step-check svg { width:13px; height:13px; opacity:0; transform:scale(.5); transition:opacity .15s, transform .15s; color:var(--inv); }
  .rp-step.done .rp-step-check { background:var(--band-hi); border-color:var(--band-hi); }
  .rp-step.done .rp-step-check svg { opacity:1; transform:none; }
  .rp-step-txt { font-size:16px; color:var(--ink-2); line-height:1.58; transition:color .18s; }
  .rp-step.done .rp-step-txt { color:var(--ink-4); text-decoration:line-through; text-decoration-thickness:1px; }

  /* ======================= TRANSCRIPT: chat ========================= */
  #tab-transcript .rp-sec-h { max-width:760px; margin-left:auto; margin-right:auto; }
  .rp-chat { display:flex; flex-direction:column; gap:14px; max-width:760px; margin:0 auto; }
  .rp-msg { max-width:82%; opacity:0; transform:translateY(10px); transition:opacity .45s ease, transform .45s cubic-bezier(.2,.8,.2,1); }
  .rp-msg.in { opacity:1; transform:none; }
  .rp-msg .who { display:block; font-family:var(--rp-mono); font-size:11px; font-weight:600; letter-spacing:.1em; text-transform:uppercase; color:var(--ink-3); margin:0 6px 5px; }
  .rp-msg p { margin:0; font-size:15.5px; line-height:1.6; padding:12px 16px; border-radius:18px; }
  .rp-msg.ai { align-self:flex-start; }
  .rp-msg.ai p { background:var(--surface); border:1px solid var(--line); border-bottom-left-radius:6px; color:var(--ink); }
  .rp-msg.me { align-self:flex-end; text-align:right; }
  .rp-msg.me p { background:var(--ink); color:var(--inv); border-bottom-right-radius:6px; text-align:left; }

  /* ============================ STATES ============================== */
  .rp-skel { max-width:1020px; margin:0 auto; padding:52px 20px; }
  .rp-skel-b { border-radius:8px; background:var(--paper-2); position:relative; overflow:hidden; margin-bottom:14px; }
  .rp-skel-b::after { content:''; position:absolute; inset:0; transform:translateX(-100%);
    background:linear-gradient(90deg, transparent, color-mix(in srgb, var(--ink) 6%, transparent), transparent);
    animation:rpShimmer 1.5s infinite; }
  @keyframes rpShimmer { to { transform:translateX(100%); } }
  .rp-state { text-align:center; padding:110px 24px; max-width:440px; margin:0 auto; }
  .rp-state-ic { width:60px; height:60px; margin:0 auto 20px; border-radius:50%; background:var(--paper-2); border:1px solid var(--line); display:grid; place-items:center; color:var(--ink-3); }
  .rp-state-ic svg { width:26px; height:26px; }
  .rp-state h2 { font-family:var(--rp-serif); font-size:22px; font-weight:700; margin:0 0 8px; letter-spacing:-.02em; }
  .rp-state p { font-size:15px; color:var(--ink-3); line-height:1.6; margin:0 0 22px; }
  .rp-state a.rp-btn { display:inline-block; text-decoration:none; }

  /* =================== overlay wrapper (in-call) ==================== */
  .rp-ovl { position:fixed; inset:0; z-index:50; display:flex; align-items:center; justify-content:center; padding:20px;
    background:color-mix(in srgb, var(--paper) 76%, transparent); backdrop-filter:blur(14px); -webkit-backdrop-filter:blur(14px); }
  .rp-ovl-card { width:100%; max-width:1080px; max-height:90vh; overflow-y:auto; background:var(--paper);
    border:1px solid var(--line); border-radius:20px; padding:26px 30px 30px; box-shadow:var(--shadow-lg); }
  .rp-ovl-card .rp-hero { grid-template-columns:222px minmax(0,1fr); gap:20px 40px; }
  .rp-ovl-card .rp-dial { width:222px; height:222px; }
  .rp-ovl-card .rp-dial-num { font-size:58px; }
  .rp-ovl-card .rp-h1 { font-size:34px; }
  .rp-ovl-foot { display:flex; gap:10px; margin-top:26px; }

  /* mobile */
  @media (max-width:1023.98px){ .rp-page { --nav-h:56px; } }
  @media (max-width:760px){
    .rp-page { --top-h:48px; }
    .rp-top-in { padding:0 16px; gap:8px; }
    .rp-crumb { display:none; }
    .rp-wrap { padding:30px 16px 100px; }
    .rp-hero, .rp-ovl-card .rp-hero { grid-template-columns:1fr; justify-items:center; text-align:center; gap:18px; }
    .rp-dial { width:222px; height:222px; }
    .rp-dial-num { font-size:58px; }
    .rp-h1 { font-size:31px; }
    .rp-meta { justify-content:center; }
    .rp-quote { text-align:left; }
    .rp-msg { max-width:92%; }
    .rp-tab { padding:10px 18px; font-size:14.5px; }
    /* green strength/feedback chips: give long text room to breathe on phones */
    .mk-tags { gap:9px; }
    .mk-tag { display:block; width:100%; font-size:15px; line-height:1.6; padding:12px 16px; border-radius:15px; }
    /* correction chips wrap instead of squeezing */
    .rp-fixchips { gap:9px; }
    .rp-fixchip { width:100%; flex-wrap:wrap; align-items:flex-start; border-radius:15px; padding:11px 14px; line-height:1.55; }
    .rp-fixchip .b { white-space:normal; }
  }

  @media (prefers-reduced-motion:reduce){
    .rp-crit, .rp-mis, .rp-msg { opacity:1 !important; transform:none !important; transition:none !important; }
    .rp-dial .arc, .rp-gauge .g-arc, .rp-plan-fill, .rp-tab-ind { transition:none !important; }
    .rp-panel.on { animation:none; }
    .rp-skel-b::after { animation:none; display:none; }
  }

  @media print {
    .rp-top, .rp-tabs, .rp-rec, .rp-sec-link, .rp-step-check, .rp-reveal { display:none !important; }
    .rp-panel { display:block !important; animation:none !important; }
    .rp-mis.veiled .rp-mis-fix, .rp-mis.veiled .rp-mis-why { filter:none !important; }
    .rp-crit, .rp-mis, .rp-msg { opacity:1 !important; transform:none !important; }
    .rp-hero { grid-template-columns:200px 1fr; }
  }
`}</style>
  );
}

/* ---------- small legacy helpers ---------- */

/* split a Part 2 cue-card string into its lead sentence and "You should say" bullets */
function parseCue(card: string): { lead: string; bullets: string[] } {
  const halves = String(card || "").split(/you should say\s*:?/i);
  const lead = (halves[0] || "").trim().replace(/[.;\s]+$/, "");
  let bullets: string[] = [];
  if (halves[1]) {
    bullets = halves[1]
      .split(/;|\band\b(?=\s+explain)/i)
      .map((s) => s.trim().replace(/^and\s+/i, "").replace(/[.;\s]+$/, ""))
      .filter(Boolean)
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1));
  }
  return { lead: lead || String(card || ""), bullets };
}

interface WordParts {
  w: string; def: string; uz: string; ipa: string; tip: string; pos: string; cefr: string;
  ex: { en: string; uz: string }[];
}
function wordParts(g: MockVocabWord | string): WordParts {
  if (typeof g === "string") return { w: g, def: "", uz: "", ipa: "", tip: "", pos: "", cefr: "", ex: [] };
  const w = g || {};
  const ex = (Array.isArray(w.examples) ? w.examples : [])
    .map((e) => ({ en: (e && e.en) || "", uz: (e && e.uz) || "" }))
    .filter((e) => e.en);
  return {
    w: w.word || "",
    def: w.meaning || "",
    uz: w.uz || "",
    ipa: w.ipa || "",
    tip: w.tip || "",
    pos: w.pos || "",
    cefr: (w.cefr || "").toString().toUpperCase(),
    ex,
  };
}

/* bold the target word inside an example sentence (legacy VW.exBold) */
function ExEn({ text, word }: { text: string; word: string }) {
  if (!word) return <>{text}</>;
  const re = new RegExp(`(${word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "ig");
  const parts = text.split(re);
  return (
    <>
      {parts.map((s, i) => (i % 2 === 1 ? <b key={i}>{s}</b> : <span key={i}>{s}</span>))}
    </>
  );
}

/* count a band value up from 0.0, like the legacy countUp() */
function CountUp({ value, className }: { value: number | null; className?: string }) {
  const [txt, setTxt] = useState(value == null ? "-" : "0.0");
  useEffect(() => {
    if (value == null) { setTxt("-"); return; }
    const reduce = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches;
    if (reduce) { setTxt(value.toFixed(1)); return; }
    let raf = 0;
    const dur = 950, t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      setTxt((value * e).toFixed(1));
      if (p < 1) raf = requestAnimationFrame(step);
      else setTxt(value.toFixed(1));
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <span className={className}>{txt}</span>;
}

/* mount flag with a tiny delay, to let entrance transitions run */
function useEntered(delayMs = 40): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setOk(true), delayMs);
    return () => clearTimeout(t);
  }, [delayMs]);
  return ok;
}

/* half-circle gauge for one criterion (legacy .rp-gauge) */
function Gauge({ band }: { band: number | null }) {
  const go = useEntered(60);
  const target = band == null ? GAUGE_L : GAUGE_L * (1 - Math.max(0.03, Math.min(1, band / 9)));
  return (
    <div className={"rp-gauge band-" + (bandTone(band) || "hi")}>
      <svg viewBox="0 0 120 66" aria-hidden="true">
        <path className="g-track" d="M8 60 A52 52 0 0 1 112 60" />
        <path
          className="g-arc"
          d="M8 60 A52 52 0 0 1 112 60"
          strokeDasharray={GAUGE_L.toFixed(1)}
          strokeDashoffset={(go ? target : GAUGE_L).toFixed(1)}
        />
      </svg>
      <CountUp value={band} className={"rp-gauge-num " + bandCls(band)} />
    </div>
  );
}

function IssueList({ list }: { list?: MockIssue[] }) {
  if (!list || !list.length) return null;
  return (
    <>
      {list.map((i, k) => {
        const said = i.quote || i.said || "";
        const fix = i.better || i.corrected || "";
        const why = i.why || i.rule || "";
        if (!said && !fix && !why) return null;
        return (
          <div key={k} className="rp-issue">
            {said && <div className="said">{said}</div>}
            {fix && <div className="fix">{fix}</div>}
            {why && <div className="why">{why}</div>}
          </div>
        );
      })}
    </>
  );
}

function RegenBtn({ show, label, onRegen, busy }: { show: boolean; label: string; onRegen: () => void; busy: boolean }) {
  if (!show) return null;
  return (
    <button
      className="w-[26px] h-[26px] inline-flex items-center justify-center flex-none rounded-full border border-line text-ink-2 hover:bg-paper-2 hover:text-ink transition-colors"
      title={`Regenerate ${label}`}
      aria-label={`Regenerate ${label}`}
      onClick={onRegen}
      disabled={busy}
      style={busy ? { opacity: 0.6, pointerEvents: "none" } : undefined}
    >
      <RegenIcon />
    </button>
  );
}

/* one vocabulary accordion card (legacy .rp-word) */
function WordCard({ p, i }: { p: WordParts; i: number }) {
  const [open, setOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const num = String(i + 1).padStart(2, "0");
  const toggle = () => setOpen((o) => !o);
  const speak = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(p.w);
      u.lang = "en-GB";
      u.rate = 0.92;
      setSpeaking(true);
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      window.speechSynthesis.speak(u);
    } catch {
      setSpeaking(false);
    }
  };
  return (
    <div className={"rp-word" + (open ? " open" : "")} data-word={p.w}>
      <div
        className="rp-word-top"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        onClick={toggle}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); } }}
      >
        <div className="rp-word-num">{num}</div>
        <div className="rp-word-main">
          <div className="rp-word-w">{p.w}</div>
          {p.pos && <div className="rp-word-pos">{p.pos}</div>}
        </div>
        {p.cefr && <span className="rp-word-cefr">{p.cefr}</span>}
        <span className="rp-word-chev">▼</span>
      </div>
      <div className="rp-word-collapse">
        <div>
          <div className="rp-word-inner">
            <div className="rp-word-tools">
              <button
                className={"rp-word-speak" + (speaking ? " speaking" : "")}
                type="button"
                title="Pronounce"
                aria-label="Pronounce this word"
                onClick={speak}
              >
                <SpeakerIcon />
              </button>
              {p.ipa && <span className="rp-word-ipatag">{p.ipa}</span>}
            </div>
            {(p.def || p.uz) && (
              <>
                <div className="rp-word-lbl">Meaning</div>
                {p.def && <div className="rp-word-def">{p.def}</div>}
                {p.uz && <div className="rp-word-uz">{p.uz}</div>}
              </>
            )}
            {!!p.ex.length && (
              <>
                <div className="rp-word-lbl">Examples</div>
                <div className="rp-word-ex">
                  {p.ex.map((e, k) => (
                    <span className="ex" key={k}>
                      <span className="ex-en"><ExEn text={e.en} word={p.w} /></span>
                      {e.uz && <span className="ex-uz">{e.uz}</span>}
                    </span>
                  ))}
                </div>
              </>
            )}
            {p.tip && (
              <>
                <div className="rp-word-lbl">When to use it</div>
                <div className="rp-word-tip">{p.tip}</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function WordList({ list }: { list?: (MockVocabWord | string)[] }) {
  const arr = (list || []).map(wordParts).filter((p) => p.w);
  if (!arr.length) return null;
  return (
    <div className="rp-words">
      {arr.map((p, i) => <WordCard key={i} p={p} i={i} />)}
    </div>
  );
}

/* reveal-the-fix mistake card (legacy .rp-mis) */
function MistakeCard({ mi, index }: { mi: MockIssue; index: number }) {
  const [veiled, setVeiled] = useState(true);
  const entered = useEntered(60);
  const said = mi.quote || mi.said || "";
  const fix = mi.better || mi.corrected || "";
  const why = mi.why || mi.rule || "";
  return (
    <div
      className={"rp-mis" + (veiled ? " veiled" : "") + (entered ? " in" : "")}
      style={{ transitionDelay: entered ? `${Math.min(index, 6) * 70}ms` : undefined }}
    >
      <span className="rp-mis-lbl">You said</span>
      <p className="rp-mis-said">{said}</p>
      <div className="rp-mis-body">
        <span className="rp-mis-lbl">Better</span>
        <p className="rp-mis-fix">{fix}</p>
        {why && <p className="rp-mis-why">{why}</p>}
        <button className="rp-reveal" aria-expanded={!veiled} onClick={() => setVeiled(false)}>
          Reveal the fix
        </button>
      </div>
    </div>
  );
}

/* action plan with progress, persisted per mock (legacy key kept) */
function ActionPlan({ steps, mockId }: { steps: string[]; mockId: string }) {
  const key = "vw_mock_steps_" + mockId;
  const [done, setDone] = useState<Set<string>>(() => new Set());
  useEffect(() => {
    try {
      setDone(new Set(JSON.parse(localStorage.getItem(key) || "[]") as string[]));
    } catch { /* ignore */ }
  }, [key]);
  const toggle = (i: number) => {
    setDone((prev) => {
      const n = new Set(prev);
      const s = String(i);
      if (n.has(s)) n.delete(s); else n.add(s);
      try { localStorage.setItem(key, JSON.stringify(Array.from(n))); } catch { /* ignore */ }
      return n;
    });
  };
  const doneN = steps.reduce((a, _s, i) => a + (done.has(String(i)) ? 1 : 0), 0);
  return (
    <>
      <div className="rp-plan-head">
        <div className="rp-plan-track">
          <div className="rp-plan-fill" style={{ width: `${steps.length ? (doneN / steps.length) * 100 : 0}%` }} />
        </div>
        <span className="rp-plan-count">{doneN} of {steps.length}</span>
      </div>
      {steps.map((x, i) => {
        const isDone = done.has(String(i));
        return (
          <div key={i} className={"rp-step" + (isDone ? " done" : "")}>
            <button className="rp-step-check" aria-pressed={isDone} aria-label="Mark step done" onClick={() => toggle(i)}>
              <CheckIcon />
            </button>
            <span className="rp-step-txt">{x}</span>
          </div>
        );
      })}
    </>
  );
}

/* ---------- the report body: hero + tabs + panels, exact legacy order ---------- */
export function MockReportBody({
  m, canRegen, onRegen, onPlayRecording, onDownloadRecording, onDeleteRecording,
}: {
  m: MockRow;
  canRegen: boolean;
  onRegen: () => void;
  onPlayRecording: (path: string) => Promise<string | null>;
  onDownloadRecording: (path: string) => Promise<void>;
  onDeleteRecording: (id: string, path: string) => Promise<void>;
}) {
  const f = m.feedback || {};
  const s = m.scores || {};
  const c = f.criteria || {};
  const dt = new Date(m.created_at);
  const ov = s.overall != null ? s.overall : f.overall;
  const bn = bandNum(ov);
  const key = bandTone(ov) || "hi";

  const hasTr = !!(m.transcript || []).length;
  const mq = m.questions || null;
  const hasQuestions = !!(mq && ((mq.part1 && mq.part1.length) || mq.part2 || (mq.part3 && mq.part3.length)));
  const vn = f.vocab_notes || {};
  const hasVocab = !!((vn.good || []).length || (vn.overused || []).length || (vn.unnatural || []).length);
  const hasSuggested = !!(vn.suggested || []).length;
  const hasMistakes = !!(f.top_mistakes || []).length;
  const hasSteps = !!(f.next_steps || []).length;
  const hasPractice = hasVocab || hasSuggested || hasMistakes || hasSteps;
  const cmtEmpty = !(f.examiner_comment || "").trim();

  /* dial + criteria entrance */
  const entered = useEntered(50);
  const dialTarget = bn == null ? DIAL_C : DIAL_C * (1 - Math.max(0.02, Math.min(1, bn / 9)));

  /* goal chip (legacy) */
  let goalChip: React.ReactNode = null;
  if (bn != null) {
    if (bn >= 8.5) goalChip = <span className="rp-chip goal">Top of the scale</span>;
    else {
      const next = Math.min(9, Math.ceil((bn + 0.01) * 2) / 2);
      const gap = next - bn;
      goalChip = (
        <span className="rp-chip goal"><b>{gap.toFixed(1)} band</b>&nbsp;to reach {next.toFixed(1)}</span>
      );
    }
  }

  /* recording strip */
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [recBusy, setRecBusy] = useState(false);
  const [recGone, setRecGone] = useState(false);
  useEffect(() => { setAudioUrl(null); setRecGone(false); }, [m.id]);
  const exp = m.recording_expires_at ? new Date(m.recording_expires_at) : null;
  const recAlive = !recGone && !!m.recording_path && (!exp || exp.getTime() > Date.now());

  /* tabs */
  const tabs: [string, string][] = [["tab-results", "Results"]];
  if (hasPractice) tabs.push(["tab-practice", "Practice"]);
  if (hasQuestions) tabs.push(["tab-questions", "Questions"]);
  if (hasTr) tabs.push(["tab-transcript", "Transcript"]);
  const [tab, setTab] = useState("tab-results");
  const barRef = useRef<HTMLDivElement>(null);
  const [ind, setInd] = useState<{ w: number; x: number } | null>(null);
  useEffect(() => {
    const measure = () => {
      const bar = barRef.current;
      if (!bar) return;
      const on = bar.querySelector<HTMLButtonElement>('.rp-tab[aria-selected="true"]');
      if (on) setInd({ w: on.offsetWidth, x: on.offsetLeft });
    };
    const raf = requestAnimationFrame(measure);
    window.addEventListener("resize", measure);
    let fontDone = false;
    if (typeof document !== "undefined" && document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => { if (!fontDone) measure(); }).catch(() => {});
    }
    return () => {
      fontDone = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", measure);
    };
  }, [tab, m.id]);

  /* transcript copy */
  const [copied, setCopied] = useState(false);
  const copyTranscript = async () => {
    const txt = (m.transcript || [])
      .map((t) => (t.role === "ai" ? "Examiner: " : "You: ") + (t.text || ""))
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      alert("Could not copy. Select the text manually.");
    }
  };

  const cue = mq && mq.part2 ? parseCue(mq.part2.card || "") : null;

  return (
    <div className="rp-report">
      {/* ---- hero ---- */}
      <section className="rp-hero">
        <div className={"rp-dial band-" + key}>
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle className="track" cx="100" cy="100" r="88" />
            <circle
              className="arc" cx="100" cy="100" r="88"
              strokeDasharray={DIAL_C.toFixed(1)}
              strokeDashoffset={(entered ? dialTarget : DIAL_C).toFixed(1)}
            />
          </svg>
          <div className="rp-dial-in">
            <CountUp value={bn} className={"rp-dial-num " + bandCls(ov)} />
            <span className="rp-dial-of">out of 9</span>
            <span className="rp-dial-lbl">Overall band</span>
          </div>
        </div>
        <div>
          <h1 className="rp-h1">Your speaking result</h1>
          <div className="rp-meta">
            <span className="rp-chip">{dt.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })}</span>
            <span className="rp-chip">{dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
            <span className="rp-chip">{Math.max(1, Math.round((m.duration_secs || 0) / 60))} min mock</span>
            {goalChip}
          </div>
          <div className="rp-quote">
            {cmtEmpty ? (
              <p style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "var(--ink-3)", fontStyle: "italic" }}>No summary comment provided.</span>
                <RegenBtn show={canRegen} label="Examiner comment" onRegen={onRegen} busy={false} />
              </p>
            ) : (
              <p>{f.examiner_comment}</p>
            )}
            <footer>Examiner summary</footer>
          </div>
        </div>
      </section>

      {/* ---- recording strip ---- */}
      {recAlive && m.recording_path && (
        <div className="rp-rec">
          <span className="grow">
            Recording saved{exp ? <> · available until <b>{exp.toLocaleDateString()}</b></> : null}
          </span>
          {!audioUrl && (
            <button
              className="rp-btn"
              disabled={recBusy}
              onClick={async () => {
                setRecBusy(true);
                const url = await onPlayRecording(m.recording_path!);
                setRecBusy(false);
                if (url) setAudioUrl(url);
                else alert("The recording is no longer available.");
              }}
            >
              {recBusy ? "Loading…" : "▶ Play"}
            </button>
          )}
          <button className="rp-btn" disabled={recBusy} onClick={() => onDownloadRecording(m.recording_path!)}>
            Download
          </button>
          <button
            className="rp-btn danger"
            disabled={recBusy}
            onClick={async () => {
              if (!confirm("Delete this recording permanently?")) return;
              setRecBusy(true);
              await onDeleteRecording(m.id, m.recording_path!);
              setRecBusy(false);
              setRecGone(true);
              setAudioUrl(null);
            }}
          >
            Delete
          </button>
          {audioUrl && (
            <div style={{ flexBasis: "100%" }}>
              <audio controls autoPlay src={audioUrl} />
            </div>
          )}
        </div>
      )}

      {/* ---- tabs ---- */}
      <nav className="rp-tabs">
        <div className="rp-tabbar" role="tablist" aria-label="Report sections" ref={barRef}>
          <span
            className="rp-tab-ind"
            aria-hidden="true"
            style={ind ? { width: ind.w, transform: `translateX(${ind.x}px)` } : undefined}
          />
          {tabs.map(([id, label]) => (
            <button
              key={id}
              className="rp-tab"
              role="tab"
              id={`${id}-btn`}
              aria-controls={id}
              aria-selected={tab === id}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
      </nav>

      {/* ---- panel: results ---- */}
      <section className={"rp-panel" + (tab === "tab-results" ? " on" : "")} id="tab-results" role="tabpanel" aria-labelledby="tab-results-btn">
        <div className="rp-sec-h"><h2>Performance by criterion</h2></div>
        <div className="rp-grid">
          {CRIT_ORDER.map((k: CritKey, i) => {
            const cr = c[k] || {};
            const cb = cr.band != null ? cr.band : s[k];
            const v = bandNum(cb);
            const hasStr = !!(cr.strengths && cr.strengths.length);
            const hasIss = !!(cr.issues && cr.issues.length);
            const empty = !(cr.summary || "").trim() && !hasStr && !hasIss;
            return (
              <article
                key={k}
                className={"rp-crit" + (entered ? " in" : "")}
                style={{ transitionDelay: entered ? `${i * 80}ms` : undefined }}
              >
                <div className="rp-crit-top">
                  <span className="rp-crit-name">
                    <i className="rp-crit-dot" style={{ background: CRIT_COLOR[k] }} />
                    {CRIT_NAMES[k]}
                    {empty && <RegenBtn show={canRegen} label={CRIT_NAMES[k]} onRegen={onRegen} busy={false} />}
                  </span>
                  <Gauge band={v} />
                </div>
                {empty ? (
                  <p className="rp-crit-note">This section wasn&apos;t generated.</p>
                ) : (
                  <>
                    {!!(cr.summary || "").trim() && <p className="rp-crit-sum">{cr.summary}</p>}
                    {hasStr && (
                      <div className="mk-tags">
                        {cr.strengths!.map((x, j) => <span key={j} className="mk-tag good">{x}</span>)}
                      </div>
                    )}
                    <IssueList list={cr.issues} />
                  </>
                )}
                {k === "pronunciation" && !m.recording_path && (
                  <p className="rp-crit-note">
                    🎙 Estimated from the transcript only — turn on <b>Record this conversation</b> next time for a real,
                    AI-graded score based on your actual voice.
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </section>

      {/* ---- panel: practice ---- */}
      {hasPractice && (
        <section className={"rp-panel" + (tab === "tab-practice" ? " on" : "")} id="tab-practice" role="tabpanel" aria-labelledby="tab-practice-btn">
          <Link className="rp-coach" href={`/speaking?coach=${encodeURIComponent(m.id)}`}>
            <div className="rp-coach-ic"><MicIcon /></div>
            <div className="rp-coach-txt">
              <h3>Practice with Flamona</h3>
              <p>Talk this result through with your AI speaking coach — she&apos;ll use these scores to show you exactly how to raise your band.</p>
            </div>
            <span className="rp-coach-go">Start<ArrowIcon /></span>
          </Link>
          {(() => {
            const blocks: React.ReactNode[] = [];
            if (hasVocab) {
              blocks.push(
                <div key="vocab">
                  <div className="rp-sec-h"><h2>Vocabulary notes</h2></div>
                  <WordList list={vn.good} />
                  {!!(vn.overused || []).length && (
                    <div className="mk-tags" style={{ marginTop: 0 }}>
                      {(vn.overused || []).map((w, i) => <span key={i} className="mk-tag bad">overused: {w}</span>)}
                    </div>
                  )}
                  {!!(vn.unnatural || []).length && (
                    <div className="rp-fixchips">
                      {(vn.unnatural || []).map((u, i) => (
                        <div key={i} className="rp-fixchip">
                          <span className="a">{u.said || ""}</span>
                          <ArrowIcon />
                          <span className="b">{u.better || ""}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            if (hasSuggested) {
              blocks.push(
                <div key="suggested">
                  <div className="rp-sec-h">
                    <h2>Words to use next time</h2>
                    <span className="rp-sec-note">Fresh vocabulary for these topics</span>
                  </div>
                  <WordList list={vn.suggested} />
                </div>
              );
            }
            if (hasMistakes) {
              blocks.push(
                <div key="mistakes">
                  <div className="rp-sec-h">
                    <h2>Biggest mistakes</h2>
                    <span className="rp-sec-note">Try to correct each one before revealing</span>
                  </div>
                  <div className="rp-mis-grid">
                    {(f.top_mistakes || []).map((mi, i) => <MistakeCard key={i} mi={mi} index={i} />)}
                  </div>
                </div>
              );
            }
            if (hasSteps) {
              blocks.push(
                <div key="plan">
                  <div className="rp-sec-h"><h2>Your action plan</h2></div>
                  <ActionPlan steps={f.next_steps || []} mockId={m.id} />
                </div>
              );
            }
            return blocks.map((b, i) => (
              <div key={i}>
                {i > 0 && <hr className="rp-divider" />}
                {b}
              </div>
            ));
          })()}
        </section>
      )}

      {/* ---- panel: questions ---- */}
      {hasQuestions && mq && (
        <section className={"rp-panel" + (tab === "tab-questions" ? " on" : "")} id="tab-questions" role="tabpanel" aria-labelledby="tab-questions-btn">
          {!!(mq.part1 && mq.part1.length) && (
            <>
              <div className="rp-sec-h">
                <h2>Part 1</h2>
                <span className="rp-sec-note">Everyday topics</span>
              </div>
              {mq.part1.map((tp, i) => (
                <div key={i} className="rp-qgroup">
                  <div className="rp-qtopic">{tp.topic || ""}</div>
                  <ul className="rp-qlist">
                    {(tp.questions || []).map((q, j) => <li key={j}>{q}</li>)}
                  </ul>
                </div>
              ))}
            </>
          )}
          {mq.part2 && (
            <>
              <div className="rp-sec-h">
                <h2>Part 2</h2>
                <span className="rp-sec-note">Cue card</span>
              </div>
              <div className="rp-qcue">
                <div className="rp-qcue-lead">{(cue && cue.lead) || mq.part2.title || ""}</div>
                {cue && !!cue.bullets.length && (
                  <>
                    <div className="rp-qcue-say">You should say</div>
                    <ul className="rp-qlist">
                      {cue.bullets.map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  </>
                )}
              </div>
            </>
          )}
          {!!(mq.part3 && mq.part3.length) && (
            <>
              <div className="rp-sec-h">
                <h2>Part 3</h2>
                <span className="rp-sec-note">Discussion</span>
              </div>
              <ul className="rp-qlist rp-qlist-wide">
                {mq.part3.map((q, i) => <li key={i}>{q}</li>)}
              </ul>
            </>
          )}
        </section>
      )}

      {/* ---- panel: transcript ---- */}
      {hasTr && (
        <section className={"rp-panel" + (tab === "tab-transcript" ? " on" : "")} id="tab-transcript" role="tabpanel" aria-labelledby="tab-transcript-btn">
          <div className="rp-sec-h">
            <h2>Transcript</h2>
            <button className="rp-sec-link" onClick={copyTranscript}>{copied ? "Copied" : "Copy transcript"}</button>
          </div>
          <div className="rp-chat">
            {(m.transcript || []).map((t, i) => {
              const isAi = t.role === "ai";
              return (
                <div
                  key={i}
                  className={"rp-msg " + (isAi ? "ai" : "me") + (entered ? " in" : "")}
                  style={{ transitionDelay: entered ? `${Math.min(i, 10) * 45}ms` : undefined }}
                >
                  <span className="who">{isAi ? "Examiner" : "You"}</span>
                  <p>{t.text || ""}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

/* =================== results overlay =================== */
export type ResultsView =
  | { kind: "closed" }
  | { kind: "loading"; regen?: boolean }
  | { kind: "error"; error?: string | null; canRetry: boolean }
  | { kind: "report"; m: MockRow };

export function MockResults({
  view, canRegen, onRetry, onRegen, onClose, onPlayRecording, onDownloadRecording, onDeleteRecording,
}: {
  view: ResultsView;
  /** the shown report still has its gradeable context (transcript) in memory */
  canRegen: boolean;
  onRetry: () => void;
  onRegen: () => void;
  onClose: () => void;
  onPlayRecording: (path: string) => Promise<string | null>;
  onDownloadRecording: (path: string) => Promise<void>;
  onDeleteRecording: (id: string, path: string) => Promise<void>;
}) {
  if (view.kind === "closed") return null;

  if (view.kind === "loading") {
    return (
      <Overlay open>
        <div className="text-center py-8 px-2.5">
          <div className="mx-auto mb-4 w-[38px] h-[38px] rounded-full border-[3px] border-line animate-spin" style={{ borderTopColor: "var(--ink)" }} />
          <p className="text-[14px] text-ink-2 leading-relaxed">
            <b className="text-ink">{view.regen ? "Regenerating your report…" : "Your results are being prepared…"}</b>
            <br />
            Your {view.regen ? "mock is being re-graded" : "whole mock is being graded"} on the four official IELTS criteria. This
            takes a few seconds — don&apos;t close the page.
          </p>
        </div>
      </Overlay>
    );
  }

  if (view.kind === "error") {
    const msg =
      view.error === "too_short"
        ? "You spoke too little for a fair assessment — try a longer mock tomorrow."
        : view.error === "no_anthropic_key"
        ? "The grading service isn't configured yet (missing API key). Your mock was saved — the report can be generated later."
        : "Grading failed — your mock was saved, please check your Mock history later.";
    return (
      <Overlay open onBackdrop={onClose}>
        <h2 className="font-display text-[21px] font-semibold tracking-tightest">Mock results</h2>
        <p className="my-3.5 text-[14px] text-ink-2">{msg}</p>
        <div className="flex gap-2.5">
          {view.canRetry && (
            <button className="btn btn-primary flex-1" onClick={onRetry}><RegenIcon /> Try again</button>
          )}
          <button className={"btn flex-1 " + (view.canRetry ? "btn-ghost" : "btn-primary")} onClick={onClose}>Close</button>
        </div>
      </Overlay>
    );
  }

  const m = view.m;
  return (
    <div className="rp-ovl" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <ReportCss />
      <div className="rp-ovl-card rp-scope animate-fade-up">
        <MockReportBody
          m={m}
          canRegen={canRegen}
          onRegen={onRegen}
          onPlayRecording={onPlayRecording}
          onDownloadRecording={onDownloadRecording}
          onDeleteRecording={onDeleteRecording}
        />
        <div className="rp-ovl-foot">
          {m.id && (
            <Link href={`/speaking/report/${encodeURIComponent(m.id)}`} className="btn btn-ghost flex-1">
              View full report ↗
            </Link>
          )}
          <button className="btn btn-primary flex-1" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}

/* =================== history overlay =================== */
export function MockHistory({
  open, rows, loading, onClose, onRegen, onDeleteMock, onPlayRecording, onDownloadRecording, onDeleteRecording,
}: {
  open: boolean;
  rows: MockRow[];
  loading: boolean;
  onClose: () => void;
  onRegen: (r: MockRow) => void;
  onDeleteMock: (id: string) => void;
  onPlayRecording: (path: string) => Promise<string | null>;
  onDownloadRecording: (path: string) => Promise<void>;
  onDeleteRecording: (id: string, path: string) => Promise<void>;
}) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [audio, setAudio] = useState<{ id: string; url: string } | null>(null);
  useEffect(() => { if (!open) { setOpenMenu(null); setAudio(null); } }, [open]);

  return (
    <Overlay open={open} onBackdrop={onClose}>
      <h2 className="font-display text-[21px] font-semibold tracking-tightest">Mock history</h2>
      <div className="label mt-1.5 mb-3.5">Your past mock tests · recordings live for 3 days</div>

      {loading ? (
        <div className="text-center py-8">
          <div className="mx-auto w-[38px] h-[38px] rounded-full border-[3px] border-line animate-spin" style={{ borderTopColor: "var(--ink)" }} />
        </div>
      ) : !rows.length ? (
        <div className="text-center text-ink-3 text-[13.5px] py-6 leading-relaxed">
          No mocks yet.
          <br />
          Turn on <b className="text-ink-2">Mock</b> mode at the top and tap the call button to take today&apos;s test.
        </div>
      ) : (
        rows.map((r) => {
          const d = new Date(r.created_at);
          const band = bandFmt(r.scores && r.scores.overall);
          const recAlive = !!r.recording_path && (!r.recording_expires_at || new Date(r.recording_expires_at).getTime() > Date.now());
          const canReport = !r.feedback && r.transcript && r.transcript.length; // grading failed but we still have the transcript
          const menuOpen = openMenu === r.id;
          return (
            <div key={r.id} className="rounded-lg border border-line px-4 py-4 my-2.5">
              <div className="flex items-center gap-3.5">
                <div className="font-display text-[27px] font-bold min-w-[56px]" style={bandStyle(r.scores && r.scores.overall)}>{band}</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-semibold">
                    {d.toLocaleDateString()} · {d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </div>
                  <div className="text-[12px] text-ink-3 mt-0.5 truncate">
                    {r.part2_topic || "IELTS Speaking mock"} · {Math.max(1, Math.round((r.duration_secs || 0) / 60))} min
                  </div>
                </div>
                <button
                  className={
                    "w-[38px] h-[38px] flex-none rounded-[11px] border border-line inline-flex items-center justify-center text-[20px] leading-none transition-all " +
                    (menuOpen ? "bg-ink text-inv rotate-90" : "text-ink-2 hover:bg-paper-2 hover:text-ink")
                  }
                  aria-label="Actions"
                  onClick={() => setOpenMenu(menuOpen ? null : r.id)}
                >
                  ⋯
                </button>
              </div>
              {menuOpen && (
                <div className="mt-3 grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(158px, 1fr))" }}>
                  {r.feedback ? (
                    <>
                      <Link href={`/speaking/report/${encodeURIComponent(r.id)}`} className="flex items-center gap-2.5 rounded-[11px] border border-line bg-paper-2 px-3.5 py-3 text-[13.5px] font-medium hover:bg-paper-3 transition-colors">
                        <EyeIcon /> View report
                      </Link>
                      <button className="flex items-center gap-2.5 rounded-[11px] border border-line bg-paper-2 px-3.5 py-3 text-[13.5px] font-medium text-left hover:bg-paper-3 transition-colors" onClick={() => onRegen(r)}>
                        <RegenIcon size={16} /> Regenerate report
                      </button>
                    </>
                  ) : canReport ? (
                    <button className="flex items-center gap-2.5 rounded-[11px] border border-line bg-paper-2 px-3.5 py-3 text-[13.5px] font-medium text-left hover:bg-paper-3 transition-colors" onClick={() => onRegen(r)}>
                      <RegenIcon size={16} /> Generate report
                    </button>
                  ) : null}
                  {recAlive && r.recording_path && (
                    <>
                      <button
                        className="flex items-center gap-2.5 rounded-[11px] border border-line bg-paper-2 px-3.5 py-3 text-[13.5px] font-medium text-left hover:bg-paper-3 transition-colors"
                        onClick={async () => {
                          const url = await onPlayRecording(r.recording_path!);
                          if (url) setAudio({ id: r.id, url });
                          else alert("The recording is no longer available (recordings are kept for 3 days).");
                        }}
                      >
                        <PlayIcon /> Play recording
                      </button>
                      <button className="flex items-center gap-2.5 rounded-[11px] border border-line bg-paper-2 px-3.5 py-3 text-[13.5px] font-medium text-left hover:bg-paper-3 transition-colors" onClick={() => onDownloadRecording(r.recording_path!)}>
                        <DownloadIcon /> Download
                      </button>
                      <button
                        className="flex items-center gap-2.5 rounded-[11px] border border-line bg-paper-2 px-3.5 py-3 text-[13.5px] font-medium text-left transition-colors"
                        style={{ color: "var(--ink-3)" }}
                        onClick={async () => {
                          if (!confirm("Delete this recording permanently?")) return;
                          await onDeleteRecording(r.id, r.recording_path!);
                        }}
                      >
                        <TrashIcon /> Delete recording
                      </button>
                    </>
                  )}
                  <button
                    className="flex items-center gap-2.5 rounded-[11px] border border-line bg-paper-2 px-3.5 py-3 text-[13.5px] font-medium text-left transition-colors"
                    style={{ color: "var(--ink-3)" }}
                    onClick={() => {
                      if (!confirm("Delete this mock (report + recording) permanently?")) return;
                      onDeleteMock(r.id);
                    }}
                  >
                    <TrashIcon /> Delete mock
                  </button>
                </div>
              )}
              {audio && audio.id === r.id && <audio className="w-full mt-2.5 h-[38px]" controls autoPlay src={audio.url} />}
            </div>
          );
        })
      )}

      <div className="mt-4 flex gap-2.5 pt-4">
        <button className="btn btn-ghost flex-1" onClick={onClose}>Close</button>
      </div>
    </Overlay>
  );
}
