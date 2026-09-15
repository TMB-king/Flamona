"use client";
/* SEALED — 15 Sep 2026. This module is archived at the owner's request.
   Do not extend, redesign or open it to users unless the owner has said the
   unseal phrase recorded in the project (claude/MUHR-karaoke-arena.md). */
/* ============================================================
   Karaoke — out-of-copyright songs, sung line by line.

   OWNER ONLY. The shelf and the stage open for accounts marked
   as owners and for nobody else, the same gate the admin panel
   uses. The sidebar row is hidden from everyone else too, so a
   learner never sees a door they cannot open.

   Pressing play takes the song FULL SCREEN: the lyric on the
   left, the song's own picture filling the right, everything
   else out of the way. Escape (or ✕) drops back to the page
   without stopping the music.

   Pictures: every song has an original monochrome plate made
   for it — a chapel, a loch, a willow, a 1900s grandstand.
   They are drawn for Flamona and stored beside the audio; not
   one of them is an album cover.

   The line times came out of speech recognition, so they are
   close but not sample-perfect — hence the sync nudge.

   XP: finishing a song for the first time is worth 20 XP, once
   per song, kept in this browser under vw_karaoke_sung.
   ============================================================ */
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Guard from "@/components/Guard";
import { useT, useLang } from "@/lib/i18n";
import { useVocab } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import { Play, Pause, Star, ChevronLeft, Check, Refresh, X } from "@/components/Icons";
import KaraokeShell, { type KaraokeView } from "@/components/karaoke/KaraokeShell";
import {
  SONGS, songById, fmtTime, lineAt, LEVEL_UZ, PACE_UZ,
  readFavourites, readSung, toggleFavourite, markSung, type Song, type KLine,
} from "@/lib/karaoke";

const CSS = `
  .kk-head h1 { font-family: var(--font-display); font-size: clamp(30px, 4.5vw, 46px); font-weight: 600; letter-spacing: -.03em; line-height: 1; margin: 12px 0 0; }
  .kk-head p { margin: 12px 0 0; color: var(--ink-2); font-size: 15px; max-width: 62ch; line-height: 1.6; font-weight: 300; }
  .kk-chips { display: flex; gap: 8px; flex-wrap: wrap; }
  .kk-chip { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line-strong); border-radius: 100px;
    padding: 7px 14px; font-size: 12.5px; color: var(--ink-2); background: var(--paper); white-space: nowrap; }
  .kk-chip b { font-family: var(--font-display); font-size: 15px; color: var(--ink); }

  /* ---------------------------------------------------------------- the shelf */
  .kk-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 22px; }
  @media (max-width: 820px) { .kk-grid { grid-template-columns: 1fr; } }
  .kk-card { position: relative; display: grid; grid-template-columns: 96px minmax(0, 1fr); grid-template-rows: auto auto 1fr auto; gap: 2px 16px;
    text-align: left; border: 1px solid var(--line); border-radius: 18px; background: var(--paper);
    padding: 16px 17px 14px; min-width: 0; cursor: pointer; transition: border-color .16s, transform .16s, box-shadow .16s; }
  .kk-card:hover { border-color: var(--line-strong); transform: translateY(-2px); box-shadow: var(--shadow); }
  .kk-plate { grid-row: 1 / span 3; width: 96px; height: 128px; border-radius: 14px; border: 1px solid var(--line-strong);
    background: var(--paper-2); overflow: hidden; position: relative; flex: none;
    transition: transform .2s var(--ease), border-color .2s, box-shadow .2s; box-shadow: 0 6px 16px -10px rgba(0,0,0,.6); }
  .kk-card:hover .kk-plate { transform: rotate(-1.2deg) scale(1.03); border-color: var(--ink); box-shadow: 0 12px 26px -12px rgba(0,0,0,.7); }
  .kk-plate img { width: 100%; height: 100%; object-fit: cover; display: block; filter: grayscale(1) contrast(1.04); }
  .kk-plate .let { position: absolute; left: 0; right: 0; bottom: 0; padding: 26px 8px 7px; text-align: center;
    font-family: var(--font-display); font-size: 14.5px; font-weight: 600; color: #fff; line-height: 1;
    background: linear-gradient(transparent, rgba(0,0,0,.72)); text-shadow: 0 1px 3px rgba(0,0,0,.6);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .kk-top { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .kk-lv { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; border: 1px solid var(--line-strong); border-radius: 5px; padding: 2px 6px; color: var(--ink-3); }
  .kk-meta { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .kk-fav { margin-left: auto; border: none; background: none; cursor: pointer; color: var(--ink-4); padding: 3px; line-height: 0; flex: none;
    transition: color .15s, transform .15s var(--ease); }
  .kk-fav svg { transition: fill .18s; }
  .kk-fav:hover { color: var(--ink-2); transform: scale(1.12); }
  .kk-fav.on { color: var(--ink); animation: kkPop .28s var(--ease); }
  .kk-fav.on svg { fill: currentColor; }
  @keyframes kkPop { 0% { transform: scale(1) } 45% { transform: scale(1.3) } 100% { transform: scale(1) } }
  .kk-card b.t { margin-top: 3px; font-family: var(--font-display); font-size: 19px; font-weight: 700; letter-spacing: -.02em; display: block; }
  .kk-card p { margin-top: 5px; font-size: 13.5px; color: var(--ink-3); line-height: 1.55; }
  .kk-foot { grid-column: 1 / -1; margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--line);
    display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .kk-sing { display: inline-flex; align-items: center; gap: 8px; border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv);
    border-radius: 100px; padding: 8px 15px; font-size: 13px; font-weight: 600; cursor: pointer; transition: opacity .15s, transform .12s; }
  .kk-sing:hover { opacity: .85; } .kk-sing:active { transform: scale(.97); }
  .kk-done { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em;
    text-transform: uppercase; color: var(--ink-3); }
  .kk-lic { margin-left: auto; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }

  .kk-sec { display: flex; align-items: center; gap: 12px; margin: 30px 0 4px; }
  .kk-sec h2 { font-family: var(--font-display); font-size: 19px; font-weight: 700; letter-spacing: -.02em; white-space: nowrap; }
  .kk-sec .ln { flex: 1; height: 1px; background: var(--line); }
  .kk-sec .uz { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }

  .kk-empty { border: 1px dashed var(--line-strong); border-radius: 18px; padding: 34px 24px; text-align: center; margin-top: 22px; }
  .kk-empty b { display: block; font-family: var(--font-display); font-size: 20px; font-weight: 600; }
  .kk-empty p { margin-top: 8px; color: var(--ink-3); font-size: 14px; }

  .kk-note { margin-top: 30px; padding-top: 16px; border-top: 1px solid var(--line); color: var(--ink-4); font-size: 12.5px; line-height: 1.65; max-width: 72ch; }
  .kk-note a { color: var(--ink-2); text-decoration: underline; text-underline-offset: 2px; }

  /* ---------------------------------------------------------------- the stage */
  .kk-back { display: inline-flex; align-items: center; gap: 6px; border: none; background: none; cursor: pointer; padding: 0;
    font-family: var(--font-mono); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .kk-back:hover { color: var(--ink); }

  .kk-title { font-family: var(--font-display); font-size: clamp(26px, 4vw, 40px); font-weight: 600; letter-spacing: -.03em; line-height: 1.02; margin: 12px 0 0; }
  .kk-by { margin-top: 9px; display: flex; gap: 8px; flex-wrap: wrap; align-items: center; font-size: 13px; color: var(--ink-3); }
  .kk-by .dot { color: var(--ink-4); }
  @media (max-width: 640px) { .kk-by { flex-direction: column; align-items: flex-start; gap: 4px; } .kk-by .dot { display: none; } }
  .kk-by a { color: var(--ink-2); text-decoration: underline; text-underline-offset: 2px; }

  .kk-stagewrap { position: relative; margin-top: 20px; border: 1px solid var(--line); border-radius: 22px; background: var(--paper); overflow: hidden;
    display: grid; grid-template-columns: minmax(0, 1fr) 310px; }
  @media (max-width: 900px) { .kk-stagewrap { grid-template-columns: 1fr; } .kk-side { display: none; } }
  .kk-col { grid-column: 1; display: flex; flex-direction: column; min-width: 0; position: relative; }
  .kk-side { grid-column: 2; grid-row: 1; position: relative; overflow: hidden; background: var(--ink); border-left: 1px solid var(--line); }
  .kk-side img { width: 100%; height: 100%; object-fit: cover; display: block; filter: grayscale(1) contrast(1.05); }
  .kk-side .go { position: absolute; left: 0; right: 0; bottom: 0; padding: 40px 18px 18px; display: flex; justify-content: center;
    background: linear-gradient(transparent, rgba(0,0,0,.78)); }
  .kk-side .go button { display: inline-flex; align-items: center; gap: 8px; border: 1.5px solid #fff; background: rgba(0,0,0,.35);
    color: #fff; border-radius: 100px; padding: 9px 16px; font-size: 12.5px; font-weight: 600; cursor: pointer; backdrop-filter: blur(4px);
    transition: background .15s; }
  .kk-side .go button:hover { background: rgba(0,0,0,.6); }

  /* ------------------------------------------------------------ the lyric list */
  .kk-stage { position: relative; height: clamp(360px, 52vh, 520px); overflow-y: auto; overscroll-behavior: contain;
    padding: 34% 30px 40%; scrollbar-width: none; }
  .kk-stage::-webkit-scrollbar { display: none; }
  @media (max-width: 640px) { .kk-stage { padding-left: 18px; padding-right: 18px; } }
  .kk-fade { position: absolute; left: 0; right: 0; height: 90px; pointer-events: none; z-index: 3; }
  .kk-fade.t { top: 0; background: linear-gradient(var(--paper), transparent); }
  .kk-fade.b { bottom: 0; background: linear-gradient(transparent, var(--paper)); }

  /* Lines change slowly and gently: nothing snaps on. The one being sung is
     lit WORD BY WORD — each word warms up over half a second as it arrives,
     so the eye is carried along instead of jumped. */
  .kk-line { display: block; width: 100%; text-align: left; border: none; background: none; cursor: pointer; padding: 9px 0 9px 16px;
    font-family: var(--font-display); font-size: clamp(20px, 2.5vw, 29px); font-weight: 600; letter-spacing: -.02em; line-height: 1.24;
    color: var(--ink); opacity: .2; position: relative; transform-origin: left center;
    transition: opacity .7s cubic-bezier(.33,.9,.3,1), filter .7s cubic-bezier(.33,.9,.3,1); }
  .kk-line:hover { opacity: .62; }
  .kk-line.past { opacity: .24; }
  .kk-line.soon { opacity: .44; }
  .kk-line.later { opacity: .18; filter: blur(.5px); }
  .kk-line.on { opacity: 1; }
  .kk-line.on::before { content: ""; position: absolute; left: 0; top: 50%; transform: translateY(-50%); width: 4px; height: 62%;
    border-radius: 3px; background: currentColor; opacity: 0; animation: kkBar .7s cubic-bezier(.33,.9,.3,1) forwards; }
  @keyframes kkBar { from { opacity: 0; height: 0% } to { opacity: 1; height: 62% } }
  .kk-line .w { transition: opacity .55s cubic-bezier(.33,.9,.3,1), filter .55s cubic-bezier(.33,.9,.3,1); opacity: .3; filter: blur(.35px); }
  .kk-line .w.lit { opacity: 1; filter: none; }
  .kk-line .uzl { display: block; margin-top: 6px; font-family: var(--font-sans); font-size: 14px; font-weight: 400; opacity: 0; line-height: 1.45;
    animation: kkUz .8s .25s cubic-bezier(.33,.9,.3,1) forwards; }
  @keyframes kkUz { from { opacity: 0; transform: translateY(-3px) } to { opacity: .62; transform: none } }

  /* ------------------------------------------------------------- the controls */
  .kk-bar { border-top: 1px solid var(--line); background: var(--paper-2); padding: 13px 16px; display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
  .kk-play { width: 50px; height: 50px; flex: none; border-radius: 50%; border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv);
    display: grid; place-items: center; cursor: pointer; transition: transform .12s var(--ease), opacity .15s; }
  .kk-play:hover { opacity: .86; } .kk-play:active { transform: scale(.93); }
  .kk-play[disabled] { opacity: .4; cursor: default; }
  .kk-seekwrap { flex: 1; min-width: 200px; display: flex; align-items: center; gap: 11px; }
  .kk-t { font-family: var(--font-mono); font-size: 11.5px; opacity: .7; flex: none; font-variant-numeric: tabular-nums; }
  .kk-seek { flex: 1; min-width: 100px; appearance: none; -webkit-appearance: none; height: 4px; border-radius: 3px; background: var(--paper-3); cursor: pointer; }
  .kk-seek::-webkit-slider-thumb { -webkit-appearance: none; width: 15px; height: 15px; border-radius: 50%; background: var(--ink); border: 2px solid var(--paper); cursor: pointer; }
  .kk-seek::-moz-range-thumb { width: 13px; height: 13px; border-radius: 50%; background: var(--ink); border: 2px solid var(--paper); cursor: pointer; }

  .kk-tools { display: flex; align-items: center; gap: 7px; flex-wrap: wrap; padding: 0 16px 14px; }
  .kk-tool { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2);
    border-radius: 100px; padding: 6px 12px; font-size: 12px; cursor: pointer; white-space: nowrap; transition: border-color .15s, background .15s, color .15s; }
  .kk-tool:hover { border-color: var(--ink); color: var(--ink); }
  .kk-tool.on { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .kk-tool b { font-family: var(--font-mono); font-size: 11px; font-variant-numeric: tabular-nums; }
  .kk-group { display: inline-flex; align-items: center; border: 1px solid var(--line-strong); border-radius: 100px; overflow: hidden; background: var(--paper); }
  .kk-group button { border: none; background: none; color: var(--ink-2); padding: 6px 11px; font-size: 12px; cursor: pointer; transition: background .15s, color .15s; }
  .kk-group button:hover { background: var(--paper-3); color: var(--ink); }
  .kk-group span { font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-3); padding: 0 3px; font-variant-numeric: tabular-nums; min-width: 54px; text-align: center; }

  .kk-err { margin: 0 16px 14px; border: 1px solid var(--line-strong); border-radius: 12px; padding: 11px 14px; font-size: 13px; color: var(--ink-2); background: var(--paper); }

  /* ------------------------------------------------------------------ the foot */
  .kk-panes { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: 14px; margin-top: 16px; }
  @media (max-width: 900px) { .kk-panes { grid-template-columns: 1fr; } }
  .kk-pane { border: 1px solid var(--line); border-radius: 18px; background: var(--paper); padding: 17px 18px; }
  .kk-lb { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); }
  .kk-pane p { margin-top: 10px; font-size: 14px; line-height: 1.62; color: var(--ink-2); }
  .kk-pane p.uz { margin-top: 8px; font-size: 13px; color: var(--ink-3); }
  .kk-words { margin-top: 12px; display: flex; flex-direction: column; gap: 0; }
  .kk-word { display: flex; align-items: baseline; gap: 10px; padding: 9px 0; border-top: 1px solid var(--line); }
  .kk-word:first-child { border-top: none; padding-top: 2px; }
  .kk-word b { font-family: var(--font-display); font-size: 15.5px; font-weight: 600; flex: none; }
  .kk-word span { font-size: 13px; color: var(--ink-3); margin-left: auto; text-align: right; }
  .kk-facts { margin-top: 12px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .kk-fact { border: 1px solid var(--line); border-radius: 12px; padding: 9px 11px; min-width: 0; }
  .kk-fact span { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .kk-fact b { display: block; margin-top: 4px; font-size: 13.5px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; }

  .kk-earned { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 90; display: flex; align-items: center; gap: 10px;
    border: 1.5px solid var(--ink); border-radius: 100px; background: var(--surface); padding: 11px 18px; box-shadow: 0 5px 0 var(--ink), var(--shadow-md);
    font-size: 13.5px; font-weight: 600; animation: kkUp .3s var(--ease); }
  @keyframes kkUp { from { opacity: 0; transform: translate(-50%, 14px) } to { opacity: 1; transform: translate(-50%, 0) } }

  /* ============================================================ full screen */
  .kf { position: fixed; inset: 0; z-index: 80; background: var(--paper); color: var(--ink);
    display: grid; grid-template-columns: minmax(0, 1fr) clamp(320px, 42vw, 760px); grid-template-rows: minmax(0, 1fr) auto;
    animation: kfIn .34s var(--ease); }
  @keyframes kfIn { from { opacity: 0; transform: scale(.985) } to { opacity: 1; transform: none } }
  .kf .kf-l { grid-column: 1; grid-row: 1; position: relative; min-height: 0; }
  .kf .kk-stage { height: 100%; padding: 34vh 7vw 40vh; }
  .kf .kk-line { font-size: clamp(24px, 3.1vw, 46px); padding-left: 22px; }
  .kf .kk-line .uzl { font-size: clamp(14px, 1.1vw, 18px); margin-top: 9px; }
  .kf .kk-fade { height: 22vh; }

  .kf-art { grid-column: 2; grid-row: 1 / span 2; position: relative; overflow: hidden; background: #0b0b0d; }
  .kf-art img { width: 100%; height: 100%; object-fit: cover; display: block; filter: grayscale(1) contrast(1.06); }
  .kf-art::after { content: ""; position: absolute; inset: 0; background:
    radial-gradient(120% 90% at 50% 40%, rgba(0,0,0,0) 40%, rgba(0,0,0,.55) 100%); pointer-events: none; }
  .kf-cap { position: absolute; left: 0; right: 0; bottom: 0; z-index: 2; padding: 90px 34px 34px; color: #fff;
    background: linear-gradient(transparent, rgba(0,0,0,.82)); }
  .kf-cap b { display: block; font-family: var(--font-display); font-size: clamp(22px, 2vw, 34px); font-weight: 600; letter-spacing: -.02em; line-height: 1.05; }
  .kf-cap span { display: block; margin-top: 8px; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .13em; text-transform: uppercase; opacity: .78; }
  .kf-cap .pr { display: block; margin-top: 5px; font-size: 13px; opacity: .84; letter-spacing: 0; text-transform: none; font-family: var(--font-sans); }

  .kf-foot { grid-column: 1; grid-row: 2; border-top: 1px solid var(--line); background: var(--paper-2); }
  .kf-x { position: absolute; top: 18px; right: calc(clamp(320px, 42vw, 760px) + 18px); z-index: 5;
    width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2);
    display: grid; place-items: center; cursor: pointer; transition: border-color .15s, color .15s, transform .12s; }
  .kf-x:hover { border-color: var(--ink); color: var(--ink); }
  .kf-x:active { transform: scale(.92); }

  @media (max-width: 900px) {
    .kf { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) auto; }
    .kf-art { grid-column: 1; grid-row: 1 / span 2; position: absolute; inset: 0; z-index: 0; opacity: .16; }
    .kf-art::after { display: none; }
    .kf-cap { display: none; }
    .kf .kf-l { z-index: 1; }
    .kf .kk-stage { padding: 30vh 22px 36vh; }
    .kf-foot { z-index: 2; background: var(--paper); }
    .kf-x { right: 14px; top: 14px; }
  }
`;

/* One line. `lit` is how many of its words have been sung — it only changes
   when a word actually arrives, so this re-renders a few times a second
   rather than sixty, and the other lines do not re-render at all. */
const Line = memo(function Line({ ln, cls, showUz, lit, onPick, refCb }: {
  ln: KLine; cls: string; showUz: boolean; lit: number;
  onPick: () => void; refCb: (el: HTMLButtonElement | null) => void;
}) {
  const words = useMemo(() => ln.en.split(" "), [ln.en]);
  const on = cls === "on";
  return (
    <button type="button" className={`kk-line ${cls}`} ref={refCb} onClick={onPick}>
      {on
        ? words.map((w, i) => (
            <span key={i} className={`w ${i < lit ? "lit" : ""}`}>{w}{i < words.length - 1 ? " " : ""}</span>
          ))
        : ln.en}
      {showUz && on && <span className="uzl">{ln.uz}</span>}
    </button>
  );
});

/* One lyric column, used by the page and by the full screen alike: it keeps
   its own scroll box so both copies can follow the song independently. */
function Lyrics({ lines, act, lit, showUz, onPick }: {
  lines: KLine[]; act: number; lit: number; showUz: boolean; onPick: (i: number) => void;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const touched = useRef(0);

  useEffect(() => {
    if (Date.now() - touched.current < 4000) return;   // they are reading ahead — leave them alone
    const el = refs.current[act];
    const b = box.current;
    if (!el || !b) return;
    b.scrollTo({ top: el.offsetTop - b.clientHeight * 0.38 + el.clientHeight / 2, behavior: "smooth" });
  }, [act]);

  return (
    <>
      <div className="kk-fade t" aria-hidden />
      <div className="kk-stage" ref={box}
        onWheel={() => { touched.current = Date.now(); }}
        onTouchMove={() => { touched.current = Date.now(); }}>
        {lines.map((ln, i) => {
          const d = i - act;
          const cls = d === 0 ? "on" : d < 0 ? "past" : d <= 2 ? "soon" : "later";
          return (
            <Line key={i} ln={ln} cls={cls} showUz={showUz} lit={d === 0 ? lit : 0}
              refCb={(el) => { refs.current[i] = el; }}
              onPick={() => { touched.current = 0; onPick(i); }} />
          );
        })}
      </div>
      <div className="kk-fade b" aria-hidden />
    </>
  );
}

function KaraokePage() {
  const t = useT();
  const lang = useLang();
  const uz = lang === "uz";
  const { addXp } = useVocab();

  const [view, setView] = useState<KaraokeView>("all");
  const [openId, setOpenId] = useState<string | null>(null);
  const [favs, setFavs] = useState<string[]>([]);
  const [sung, setSung] = useState<string[]>([]);
  const [earned, setEarned] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => { setFavs(readFavourites()); setSung(readSung()); }, []);

  const song = openId ? songById(openId) : null;

  /* ------------------------------------------------------------ the recording */
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [rate, setRate] = useState(1);
  const [offset, setOffset] = useState(0);
  const [showUz, setShowUz] = useState(true);
  const [err, setErr] = useState(false);
  const [waiting, setWaiting] = useState(false);

  /* a fresh song is a fresh everything */
  useEffect(() => {
    setPlaying(false); setTime(0); setDur(song?.duration || 0);
    setOffset(0); setErr(false); setWaiting(!!song); setFull(false);
    const a = audioRef.current;
    if (a && song) { a.src = song.audio; a.playbackRate = rate; a.load(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId]);

  useEffect(() => { const a = audioRef.current; if (a) a.playbackRate = rate; }, [rate]);

  /* currentTime is read every frame while playing — `timeupdate` fires about
     four times a second, which the eye reads as a stutter on a sung line. */
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    const tick = () => {
      const a = audioRef.current;
      if (a) setTime(a.currentTime);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  /* the full screen belongs to the music: it opens on play and stays until
     it is dismissed, so pausing to repeat a line does not throw you out */
  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a || !song) return;
    if (a.paused) { setFull(true); void a.play().catch(() => setErr(true)); } else { a.pause(); }
    sfx.tap();
  }, [song]);

  const seek = useCallback((to: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = Math.max(0, Math.min(to, a.duration || dur || 0));
    setTime(a.currentTime);
  }, [dur]);

  const idx = song ? lineAt(song.lines, time, offset) : -1;
  /* before the singing starts there is no "current" line — light the first one,
     so the stage says where the song begins rather than sitting uniformly grey */
  const act = idx < 0 ? 0 : idx;

  /* how many words of the line being sung have arrived. An integer, so the
     line re-renders only when a word lights rather than on every frame. */
  const lit = useMemo(() => {
    const w = song?.lines[act]?.wt;
    if (!w || !w.length) return 0;
    const x = time - offset;
    let n = 0;
    while (n < w.length && x >= w[n]) n++;
    return n;
  }, [song, act, time, offset]);

  /* finishing a song is worth XP, once */
  const paid = useRef<string | null>(null);
  useEffect(() => { paid.current = null; }, [openId]);
  const finish = useCallback(() => {
    if (!song || paid.current === song.id) return;
    paid.current = song.id;
    if (!readSung().includes(song.id)) {
      setSung(markSung(song.id));
      addXp(20);
      setEarned(true);
      sfx.tap();
      window.setTimeout(() => setEarned(false), 3600);
    }
  }, [song, addXp]);

  useEffect(() => {
    if (!song || !dur) return;
    if (time > 0 && time >= dur - 2) finish();
  }, [time, dur, song, finish]);

  /* space plays, arrows scrub, escape leaves the full screen and then the song */
  useEffect(() => {
    if (!song) return;
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName)) return;
      if (e.key === " ") { e.preventDefault(); toggle(); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); seek((audioRef.current?.currentTime || 0) - 5); }
      else if (e.key === "ArrowRight") { e.preventDefault(); seek((audioRef.current?.currentTime || 0) + 5); }
      else if (e.key === "Escape") { if (full) setFull(false); else setOpenId(null); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [song, toggle, seek, full]);

  /* the page behind the full screen must not scroll under it */
  useEffect(() => {
    if (!full) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [full]);

  /* ---------------------------------------------------------------- the shelf */
  const fav = useCallback((id: string) => { setFavs(toggleFavourite(id)); sfx.tap(); }, []);

  const list = useMemo(() => {
    if (view === "favourites") return SONGS.filter((s) => favs.includes(s.id));
    if (view === "sung") return SONGS.filter((s) => sung.includes(s.id));
    return SONGS;
  }, [view, favs, sung]);

  const totalLines = useMemo(() => SONGS.reduce((n, s) => n + s.lines.length, 0), []);

  const open = useCallback((s: Song) => {
    setOpenId(s.id); sfx.tap();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const card = (s: Song) => {
    const done = sung.includes(s.id);
    return (
      <div className="kk-card" key={s.id} role="button" tabIndex={0} aria-label={s.title}
        onClick={() => open(s)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(s); } }}>
        <span className="kk-plate" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.art} alt="" loading="lazy" decoding="async" />
          <span className="let">{s.own ? "Flamona" : s.place.split(" · ")[0]}</span>
        </span>
        <div className="kk-top">
          <span className="kk-lv">{s.level}</span>
          <span className="kk-meta">{s.year} · {fmtTime(s.duration)}</span>
          <button type="button" className={`kk-fav ${favs.includes(s.id) ? "on" : ""}`} aria-label={t("Star")}
            onClick={(e) => { e.stopPropagation(); fav(s.id); }}>
            <Star size={16} />
          </button>
        </div>
        <b className="t">{s.title}</b>
        <p>{uz ? s.uz : s.en}</p>
        <div className="kk-foot">
          <button type="button" className="kk-sing" onClick={(e) => { e.stopPropagation(); open(s); }}>
            <Play size={14} />{t("Sing")}
          </button>
          {done && <span className="kk-done"><Check size={13} />{t("sung")}</span>}
          <span className="kk-lic">{s.licence}</span>
        </div>
      </div>
    );
  };

  const heads: Record<KaraokeView, { h: string; p: string }> = {
    all: {
      h: t("Sing it and you will remember it"),
      p: t("Songs Flamona wrote itself, and songs old enough that anyone may sing them. The line you are on is lit; tap any other line and the song jumps there."),
    },
    favourites: { h: t("Your songs"), p: t("The ones you starred. Kept in this browser.") },
    sung: { h: t("Songs you have sung"), p: t("Every song you have listened through to the end. The first time is worth 20 XP.") },
  };
  const H = heads[view];

  /* the transport is the same in both places */
  const transport = (song: Song) => (
    <>
      <div className="kk-bar">
        <button type="button" className="kk-play" onClick={toggle} disabled={err}
          aria-label={playing ? t("Pause") : t("Play")}>
          {playing ? <Pause size={19} /> : <Play size={19} />}
        </button>
        <div className="kk-seekwrap">
          <span className="kk-t">{fmtTime(time)}</span>
          <input className="kk-seek" type="range" min={0} max={Math.max(1, Math.round(dur))} step={1}
            value={Math.min(Math.round(time), Math.round(dur))} aria-label={t("Seek")}
            onChange={(e) => seek(Number(e.target.value))} />
          <span className="kk-t">{fmtTime(dur)}</span>
        </div>
      </div>

      <div className="kk-tools">
        <button type="button" className={`kk-tool ${showUz ? "on" : ""}`} onClick={() => { setShowUz((v) => !v); sfx.tap(); }}>
          {t("Uzbek line")}
        </button>
        <button type="button" className={`kk-tool ${rate !== 1 ? "on" : ""}`}
          onClick={() => { setRate((r) => (r === 1 ? 0.8 : 1)); sfx.tap(); }}>
          <b>{rate === 1 ? "1×" : "0.8×"}</b> {t("speed")}
        </button>
        <button type="button" className="kk-tool" title={t("Play this line again")}
          onClick={() => seek((song.lines[act]?.t || 0) + offset + 0.05)}>
          <Refresh size={13} />{t("this line")}
        </button>
        <span className="kk-group">
          <button type="button" aria-label={t("Lyrics earlier")} onClick={() => setOffset((o) => Math.round((o - 0.3) * 10) / 10)}>−</button>
          <span>{t("sync")} {offset > 0 ? "+" : ""}{offset.toFixed(1)}</span>
          <button type="button" aria-label={t("Lyrics later")} onClick={() => setOffset((o) => Math.round((o + 0.3) * 10) / 10)}>+</button>
        </span>
        <button type="button" className={`kk-tool ${favs.includes(song.id) ? "on" : ""}`} onClick={() => fav(song.id)}>
          <Star size={13} />{t("Star")}
        </button>
        {waiting && !err && <span className="kk-meta">{t("loading…")}</span>}
      </div>
    </>
  );

  /* =========================================================== the stage view */
  if (song) {
    return (
      <KaraokeShell active={view} counts={{ all: SONGS.length, favourites: favs.length, sung: sung.length }}
        onSelect={(v) => { setFull(false); setOpenId(null); setView(v); sfx.tap(); }}>
        <main className="wrap py-8 lg:py-10" style={{ ["--w" as string]: "1080px" }}>
          <style>{CSS}</style>
          {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
          <audio ref={audioRef} preload="metadata" playsInline
            onTimeUpdate={(e) => { if (e.currentTarget.paused) setTime(e.currentTarget.currentTime); }}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => { setPlaying(false); finish(); }}
            onWaiting={() => setWaiting(true)}
            onCanPlay={() => { setWaiting(false); setErr(false); }}
            onLoadedMetadata={(e) => setDur(e.currentTarget.duration || song.duration)}
            onError={() => { setErr(true); setWaiting(false); }}
          />

          <button type="button" className="kk-back" onClick={() => { setOpenId(null); sfx.tap(); }}>
            <ChevronLeft size={13} />{t("All songs")}
          </button>

          <h1 className="kk-title">{song.title}</h1>
          <div className="kk-by">
            <span>{song.wrote}, {song.year}</span>
            <span className="dot">·</span>
            <span>{t("sung by")} {song.performer}</span>
            <span className="dot">·</span>
            {song.own
              ? <span>{t("Flamona original")}</span>
              : <a href={song.source} target="_blank" rel="noopener noreferrer">{song.licence} ↗</a>}
          </div>

          <div className="kk-stagewrap">
            <div className="kk-col">
              <Lyrics lines={song.lines} act={act} lit={lit} showUz={showUz} onPick={(i) => seek(song.lines[i].t + offset + 0.05)} />
              {transport(song)}
              {err && (
                <div className="kk-err">
                  {t("This recording would not load. Check the connection and press play again.")}
                  {!song.own && <> <a href={song.source} target="_blank" rel="noopener noreferrer">{t("source")} ↗</a></>}
                </div>
              )}
            </div>
            <aside className="kk-side" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={song.art} alt="" />
              <span className="go">
                <button type="button" onClick={() => { setFull(true); sfx.tap(); }}>{t("Full screen")}</button>
              </span>
            </aside>
          </div>

          <div className="kk-panes">
            <div className="kk-pane">
              <div className="kk-lb">{t("About the song")}</div>
              <p>{song.en}</p>
              {uz && <p className="uz">{song.uz}</p>}
              <div className="kk-facts">
                <div className="kk-fact"><span>{t("Written")}</span><b>{song.wrote}</b></div>
                <div className="kk-fact"><span>{t("Year")}</span><b>{song.year}</b></div>
                <div className="kk-fact"><span>{t("Recording")}</span><b>{song.recorded}</b></div>
                <div className="kk-fact"><span>{t("Pace")}</span><b>{uz ? PACE_UZ[song.pace] : song.pace}</b></div>
                <div className="kk-fact"><span>{t("Level")}</span><b>{song.level}{uz ? ` · ${LEVEL_UZ[song.level]}` : ""}</b></div>
                <div className="kk-fact"><span>{t("Lines")}</span><b>{song.lines.length}</b></div>
              </div>
              <p className="uz" style={{ marginTop: 14 }}>
                {song.own
                  ? t("Words, music and recording are Flamona's own. Nothing here is licensed from anybody, and nobody can take it away.")
                  : <>{t("Recording by")} {song.performer} · <a href={song.licenceUrl} target="_blank" rel="noopener noreferrer">{song.licence}</a>
                      {" · "}<a href={song.source} target="_blank" rel="noopener noreferrer">{t("source")} ↗</a></>}
              </p>
            </div>
            <div className="kk-pane">
              <div className="kk-lb">{t("Words to take with you")}</div>
              <div className="kk-words">
                {song.words.map((w) => (
                  <div className="kk-word" key={w.w}><b>{w.w}</b><span>{w.uz}</span></div>
                ))}
              </div>
            </div>
          </div>

          {/* ------------------------------------------------------- full screen */}
          {full && (
            <div className="kf" role="dialog" aria-modal="true" aria-label={song.title}>
              <div className="kf-l">
                <Lyrics lines={song.lines} act={act} lit={lit} showUz={showUz} onPick={(i) => seek(song.lines[i].t + offset + 0.05)} />
              </div>
              <aside className="kf-art">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={song.art} alt="" />
                <div className="kf-cap">
                  <b>{song.title}</b>
                  <span>{song.wrote} · {song.year} · {song.place}</span>
                  <span className="pr">{t("sung by")} {song.performer} · {song.licence}</span>
                </div>
              </aside>
              <div className="kf-foot">{transport(song)}</div>
              <button type="button" className="kf-x" aria-label={t("Close")} onClick={() => { setFull(false); sfx.tap(); }}>
                <X size={17} />
              </button>
            </div>
          )}

          {earned && <div className="kk-earned"><Check size={16} />{t("Song finished · +20 XP")}</div>}
        </main>
      </KaraokeShell>
    );
  }

  /* =========================================================== the shelf view */
  return (
    <KaraokeShell active={view} counts={{ all: SONGS.length, favourites: favs.length, sung: sung.length }}
      onSelect={(v) => { setView(v); sfx.tap(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
      <main className="wrap py-8 lg:py-10" style={{ ["--w" as string]: "1080px" }}>
        <style>{CSS}</style>

        <header className="kk-head" style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 6 }}>
          <div style={{ minWidth: 0 }}>
            <div className="eyebrow"><span className="rule" />{t("Owner")} · {t("Karaoke")}</div>
            <h1>{H.h}</h1>
            <p>{H.p}</p>
          </div>
          <div className="kk-chips" style={{ marginLeft: "auto" }}>
            <span className="kk-chip"><b>{SONGS.length}</b> {t("songs")}</span>
            <span className="kk-chip"><b>{totalLines}</b> {t("lines")}</span>
            <span className="kk-chip"><b>{sung.length}</b> {t("sung")}</span>
          </div>
        </header>

        {list.length === 0 ? (
          <div className="kk-empty">
            <b>{view === "favourites" ? t("No starred songs yet") : t("No songs sung yet")}</b>
            <p>{view === "favourites"
              ? t("Tap the star on a song and it will wait for you here.")
              : t("Listen through to the end of a song and it lands here, with 20 XP.")}</p>
          </div>
        ) : (
          <>
            {view === "all" ? (
              <>
                <div className="kk-sec">
                  <h2>{t("Flamona's own")}</h2>
                  <span className="uz">{t("written here, ours to keep")}</span>
                  <span className="ln" />
                </div>
                <div className="kk-grid">{list.filter((s) => s.own).map((s) => card(s))}</div>
                <div className="kk-sec">
                  <h2>{t("Out of copyright")}</h2>
                  <span className="uz">{t("free for anyone to sing")}</span>
                  <span className="ln" />
                </div>
                <div className="kk-grid">{list.filter((s) => !s.own).map((s) => card(s))}</div>
              </>
            ) : (
              <div className="kk-grid">{list.map((s) => card(s))}</div>
            )}
          </>
        )}

        <p className="kk-note">
          {t("Two kinds of song sit here. Flamona's own, where the words, the melody and the master belong to us and the lyric was written to a level. And songs out of copyright — written before 1929, recorded by somebody who published that recording under a licence allowing this, credited on the song and linked back to its source. Nothing else goes in: a chart record without a licence would put the whole product at risk, however good it sounds.")}
        </p>

        {earned && <div className="kk-earned"><Check size={16} />{t("Song finished · +20 XP")}</div>}
      </main>
    </KaraokeShell>
  );
}

/* Owner only — the same gate the admin panel uses. */
export default function Page() {
  return <Guard><Gate /></Guard>;
}

function Gate() {
  const v = useVocab();
  const t = useT();
  if (!v.ready) {
    return <main className="wrap py-8 lg:py-10"><div className="min-h-[50vh] grid place-items-center label">{t("Loading")}…</div></main>;
  }
  if (!v.isOwner()) {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="min-h-[50vh] grid place-items-center text-center">
          <div>
            <div className="eyebrow justify-center"><span className="rule" />{t("Restricted")}</div>
            <h1 className="mt-3 font-display text-[clamp(26px,4vw,38px)] font-semibold tracking-tightest leading-none">{t("Owner only")}</h1>
            <p className="mt-3 text-sm text-ink-3 max-w-[40ch]">{t("Karaoke is still being put together. It opens only for accounts marked as owners.")}</p>
          </div>
        </div>
      </main>
    );
  }
  return <KaraokePage />;
}
