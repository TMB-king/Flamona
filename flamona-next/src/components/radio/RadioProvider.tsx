"use client";
/* ============================================================
   Radio — the player itself, mounted once for the whole app.

   It lives in the (app) layout, which Next keeps mounted across
   route changes, so the audio element is never torn down: press
   play on the Radio page, walk to Lessons, Clock or the Chat,
   and the station keeps playing.

   While something is on, a small floating bar rides at the top
   of every page — collapsed it is a pill (play, a live meter,
   the station, the clock); tap it and it opens out to volume,
   a sleep timer and the way back to Radio. Nothing is drawn at
   all when nothing is playing.

   Everything about counting the minutes lives here too, so the
   clock keeps running whatever page the learner is on.
   ============================================================ */
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useVocab } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { sfx } from "@/lib/sfx";
import { Play, Pause, Speaker, Clock, X, ChevronRight } from "@/components/Icons";
import {
  fetchRadioState, tickRadio, setFavourite, STATIONS, type Station, type RadioState,
} from "@/lib/radio";

const SLEEP = [0, 15, 30, 60];

interface Ctx {
  station: Station | null;
  playing: boolean;
  loading: boolean;
  err: string;
  elapsed: number;
  vol: number;
  sleep: number;
  state: RadioState | null;
  play: (s: Station) => void;
  toggle: () => void;
  stop: () => void;
  setVol: (v: number) => void;
  cycleSleep: () => void;
  fav: (id: string) => void;
  isFav: (id: string) => boolean;
}
const RadioCtx = createContext<Ctx | null>(null);
export const useRadio = () => useContext(RadioCtx);

const CSS = `
  /* ---------- the floating bar ---------- */
  .rb {
    position: fixed; z-index: 78; left: 50%; transform: translateX(-50%);
    top: calc(10px + env(safe-area-inset-top, 0px));
    width: min(560px, calc(100vw - 24px));
    animation: rbIn .34s cubic-bezier(.16,1,.3,1);
  }
  @media (max-width: 1023px) { .rb { top: calc(66px + env(safe-area-inset-top, 0px)); } }
  @keyframes rbIn { from { opacity: 0; transform: translate(-50%, -14px) scale(.96) } to { opacity: 1; transform: translate(-50%, 0) scale(1) } }

  .rb-shell {
    display: flex; align-items: center; gap: 11px; padding: 7px 8px 7px 7px;
    border: 1px solid var(--line-strong); border-radius: 100px;
    background: color-mix(in srgb, var(--surface) 84%, transparent);
    -webkit-backdrop-filter: blur(18px) saturate(1.5); backdrop-filter: blur(18px) saturate(1.5);
    box-shadow: 0 1px 2px rgba(0,0,0,.06), 0 14px 40px -12px rgba(0,0,0,.28);
    transition: border-radius .3s var(--ease), padding .3s var(--ease);
  }
  .rb.open .rb-shell { border-radius: 22px; flex-wrap: wrap; padding: 9px 12px 11px 9px; }

  .rb-btn { width: 38px; height: 38px; border-radius: 50%; border: none; background: var(--ink); color: var(--inv);
    display: grid; place-items: center; cursor: pointer; flex: none; transition: transform .16s var(--ease); }
  .rb-btn:hover { transform: scale(1.06); }
  .rb-btn:active { transform: scale(.94); }

  /* the live meter — four bars that only move while audio is actually flowing */
  .rb-mark { width: 30px; height: 30px; border-radius: 9px; border: 1px solid var(--line); background: var(--paper-2);
    flex: none; overflow: hidden; box-shadow: 0 3px 9px -5px rgba(0,0,0,.5); }
  .rb-mark img { width: 100%; height: 100%; object-fit: cover; display: block; }
  @media (max-width: 420px) { .rb-mark { display: none; } }
  .rb-eq { display: flex; align-items: flex-end; gap: 2.5px; height: 16px; flex: none; width: 18px; }
  .rb-eq i { width: 3px; border-radius: 2px; background: var(--ink); height: 4px; opacity: .85;
    animation: rbEq .95s ease-in-out infinite; animation-play-state: paused; }
  .rb.live .rb-eq i { animation-play-state: running; }
  .rb-eq i:nth-child(1) { animation-delay: 0s }
  .rb-eq i:nth-child(2) { animation-delay: .18s }
  .rb-eq i:nth-child(3) { animation-delay: .36s }
  .rb-eq i:nth-child(4) { animation-delay: .09s }
  @keyframes rbEq { 0%,100% { height: 4px } 50% { height: 16px } }

  .rb-txt { min-width: 0; flex: 1; text-align: left; background: none; border: none; padding: 0; cursor: pointer; color: inherit; font: inherit; }
  .rb-txt b { display: block; font-family: var(--font-display); font-size: 14.5px; font-weight: 700; letter-spacing: -.015em;
    overflow: hidden; text-overflow: ellipsis; white-space: nowrap; line-height: 1.2; }
  .rb-txt span { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase;
    color: var(--ink-3); margin-top: 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rb-txt span em { font-style: normal; color: var(--bad); }

  .rb-x { width: 30px; height: 30px; border-radius: 50%; border: 1px solid var(--line-strong); background: transparent; color: var(--ink-3);
    display: grid; place-items: center; cursor: pointer; flex: none; }
  .rb-x:hover { border-color: var(--ink); color: var(--ink); }

  /* the drawer */
  .rb-more { flex-basis: 100%; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
    border-top: 1px solid var(--line); margin-top: 9px; padding-top: 10px; }
  .rb-vol { display: flex; align-items: center; gap: 8px; flex: 1; min-width: 150px; color: var(--ink-3); }
  .rb-vol input { flex: 1; accent-color: var(--ink); min-width: 0; }
  .rb-tag { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line-strong); background: var(--paper);
    border-radius: 100px; padding: 6px 12px; font-size: 12px; font-weight: 600; color: var(--ink-2); cursor: pointer; text-decoration: none; flex: none; }
  .rb-tag:hover { border-color: var(--ink); color: var(--ink); }
  .rb-tag.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .rb-err { flex-basis: 100%; font-size: 12px; color: var(--bad); margin-top: 8px; line-height: 1.5; }

  /* switch station without leaving the page you are on */
  /* The strip WRAPS. It used to scroll sideways, which clipped the last tile
     against the panel edge and looked broken; twelve stations fit in two
     tidy rows instead. */
  /* an even grid rather than a scrolling row, so no tile is ever orphaned or
     clipped against the panel edge however many stations the list grows to.
     It is capped in height and scrolls once the list outgrows four rows. */
  .rb-strip { flex-basis: 100%; display: grid; grid-template-columns: repeat(7, 1fr); gap: 7px; padding: 2px 0; justify-items: center;
    max-height: 232px; overflow-y: auto; overscroll-behavior: contain; }
  @media (max-width: 560px) { .rb-strip { grid-template-columns: repeat(5, 1fr); max-height: 200px; } }
  .rb-st { width: 100%; max-width: 44px; aspect-ratio: 1; border-radius: 12px; border: 1px solid var(--line); background: var(--paper-2);
    cursor: pointer; padding: 0; overflow: hidden;
    transition: border-color .14s, transform .14s, box-shadow .14s, filter .14s; }
  .rb-st img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .rb-st:hover { border-color: var(--ink); transform: translateY(-2px); box-shadow: 0 6px 14px -7px rgba(0,0,0,.55); }
  .rb-st.on { border-color: var(--ink); box-shadow: 0 0 0 2px var(--ink); }
  .rb-st:not(.on) img { filter: saturate(.72) brightness(.94); }
  .rb-st:hover img { filter: none; }
  .rb-strip-lb { flex-basis: 100%; font-family: var(--font-mono); font-size: 9px; letter-spacing: .13em; text-transform: uppercase;
    color: var(--ink-4); margin-top: 2px; }
`;

export default function RadioProvider({ children }: { children: React.ReactNode }) {
  const t = useT();
  const path = usePathname();
  const { user, ready, addXp } = useVocab();

  const [station, setStation] = useState<Station | null>(null);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [elapsed, setElapsed] = useState(0);
  const [vol, setVolS] = useState(0.8);
  const [sleep, setSleep] = useState(0);
  const [state, setState] = useState<RadioState | null>(null);
  const [open, setOpen] = useState(false);

  /* The audio element is created ONCE, imperatively, and deliberately kept out
     of the React tree. Rendered as JSX it was being re-created when the page
     under it changed — which is why walking into the Clock killed the sound
     even though the bar survived. A node React never owns cannot be replaced. */
  const audio = useRef<HTMLAudioElement | null>(null);
  if (typeof window !== "undefined" && !audio.current) {
    audio.current = new Audio();
    audio.current.preload = "none";
  }
  const hls = useRef<{ destroy: () => void } | null>(null);
  const joinT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bank = useRef(0);
  const paid = useRef(0);

  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const wait = () => setLoading(true);
    const playing_ = () => {
      setLoading(false); setErr(""); setPlaying(true);
      if (joinT.current) { clearTimeout(joinT.current); joinT.current = null; }
    };
    const paused = () => setPlaying(false);
    const failed = () => { setErr(t("The station dropped. Press play to try it again, or pick another.")); setPlaying(false); setLoading(false); };
    a.addEventListener("waiting", wait);
    a.addEventListener("stalled", wait);
    a.addEventListener("playing", playing_);
    a.addEventListener("pause", paused);
    a.addEventListener("error", failed);
    return () => {
      a.removeEventListener("waiting", wait);
      a.removeEventListener("stalled", wait);
      a.removeEventListener("playing", playing_);
      a.removeEventListener("pause", paused);
      a.removeEventListener("error", failed);
    };
  }, [t]);

  useEffect(() => { if (ready && user) void fetchRadioState().then(setState); }, [ready, user]);
  useEffect(() => { paid.current = Math.floor((state?.today || 0) / 600); }, [state?.today]);
  /* the volume the learner chose is a preference, not progress — the browser keeps it */
  useEffect(() => { try { const v = localStorage.getItem("fl_radio_vol"); if (v) setVolS(Math.min(1, Math.max(0, Number(v)))); } catch { /* private mode */ } }, []);
  const setVol = useCallback((v: number) => { setVolS(v); try { localStorage.setItem("fl_radio_vol", String(v)); } catch { /* private mode */ } }, []);
  useEffect(() => { if (audio.current) audio.current.volume = vol; }, [vol]);

  const stop = useCallback(() => {
    const a = audio.current;
    if (a) { try { a.pause(); a.removeAttribute("src"); a.load(); } catch { /* already gone */ } }
    if (hls.current) { try { hls.current.destroy(); } catch { /* already gone */ } hls.current = null; }
    if (joinT.current) { clearTimeout(joinT.current); joinT.current = null; }
    setPlaying(false); setLoading(false); setStation(null); setOpen(false); setElapsed(0);
  }, []);

  const play = useCallback((s: Station) => {
    setErr("");
    const a = audio.current;
    if (!a) return;
    if (hls.current) { try { hls.current.destroy(); } catch { /* already gone */ } hls.current = null; }
    if (joinT.current) clearTimeout(joinT.current);
    try { a.pause(); } catch { /* nothing playing */ }
    setStation(s); setLoading(true); setElapsed(0); setPlaying(false);
    a.volume = vol;
    joinT.current = setTimeout(() => {
      if (!a.paused && a.currentTime > 0) return;
      setErr(t("That station is not answering. It may be off air, or blocked where you are — try another."));
      setLoading(false);
    }, s.hls ? 22000 : 14000);

    const dead = () => {
      setErr(t("That station is not answering. It may be off air, or blocked where you are — try another."));
      setLoading(false); setPlaying(false);
    };

    const start = async () => {
      try {
        if (s.hls) {
          /* hls.js first wherever it works. Sniffing canPlayType instead is the
             classic trap: Android Chrome answers "maybe" to the HLS mime type
             and then cannot actually play the playlist. Only Safari, where
             hls.js is unsupported, gets the native path. */
          const Hls = (await import("hls.js")).default;
          if (!Hls.isSupported()) {
            if (!a.canPlayType("application/vnd.apple.mpegurl")) { setErr(t("This browser cannot play that station.")); setLoading(false); return; }
            a.src = s.url;
            await a.play();
            setPlaying(true); setLoading(false); sfx.pop();
            return;
          }
          /* A worker is faster but is the one part a strict page can refuse;
             if it ever is, the second attempt runs on the main thread. */
          const build = (worker: boolean) => {
            const h = new Hls({ enableWorker: worker, lowLatencyMode: false, backBufferLength: 30 });
            let fatals = 0;
            /* The manifest has to be parsed BEFORE play() — calling it the
               moment attachMedia returns rejects, because nothing is buffered
               yet, and that rejection is what made this station look dead. */
            h.on(Hls.Events.MANIFEST_PARSED, () => {
              void a.play().then(() => { setPlaying(true); setLoading(false); sfx.pop(); }).catch(() => dead());
            });
            h.on(Hls.Events.ERROR, (_e, d) => {
              if (!d?.fatal) return;
              fatals++;
              if (d.type === Hls.ErrorTypes.NETWORK_ERROR && fatals < 4) { h.startLoad(); return; }
              if (d.type === Hls.ErrorTypes.MEDIA_ERROR && fatals < 4) { h.recoverMediaError(); return; }
              if (worker && fatals === 1) { try { h.destroy(); } catch { /* already gone */ } hls.current = build(false); return; }
              try { h.destroy(); } catch { /* already gone */ }
              hls.current = null;
              dead();
            });
            h.loadSource(s.url);
            h.attachMedia(a);
            return h as unknown as { destroy: () => void };
          };
          hls.current = build(true);
          return;
        }
        a.src = s.url;
        await a.play();
        setPlaying(true); setLoading(false);
        sfx.pop();
      } catch { dead(); }
    };
    void start();
  }, [vol, t]);

  const toggle = useCallback(() => {
    const a = audio.current;
    if (!a || !station) return;
    if (playing) { a.pause(); setPlaying(false); }
    else if (a.getAttribute("src") || hls.current) { void a.play().then(() => setPlaying(true)).catch(() => play(station)); }
    else play(station);
  }, [playing, station, play]);

  const cycleSleep = useCallback(() => { setSleep((s) => SLEEP[(SLEEP.indexOf(s) + 1) % SLEEP.length]); sfx.tap(); }, []);

  /* ---------------------------------------- the clock, the bank, the XP */
  useEffect(() => {
    if (!playing || !station) return;
    const id = setInterval(() => {
      setElapsed((e) => { const n = e + 1; if (sleep > 0 && n >= sleep * 60) stop(); return n; });
      bank.current += 1;
      if (bank.current >= 30 && user) {
        const s = bank.current; bank.current = 0;
        void tickRadio(station.id, s).then((r) => {
          if (!r) return;
          setState((p) => (p ? { ...p, today: r.today, total: r.total } : p));
          const due = Math.min(Math.floor(r.today / 600), 6);
          if (due > paid.current) { addXp((due - paid.current) * 4); paid.current = due; }
        });
      }
    }, 1000);
    return () => clearInterval(id);
  }, [playing, station, sleep, stop, user, addXp]);

  useEffect(() => {
    const flush = () => { if (bank.current > 0 && station && user) { const s = bank.current; bank.current = 0; void tickRadio(station.id, s); } };
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", flush);
    return () => { flush(); document.removeEventListener("visibilitychange", flush); window.removeEventListener("pagehide", flush); };
  }, [station, user]);

  /* Show the star filled the moment it is tapped, then let the server confirm.
     Waiting for the round-trip made a tap on a slow connection look ignored,
     and a failed call used to leave no trace at all. */
  const fav = useCallback((id: string) => {
    const before = state?.favourites || [];
    const on = !before.includes(id);
    const guess = on ? [...before, id] : before.filter((x) => x !== id);
    setState((p) => (p ? { ...p, favourites: guess } : p));
    void setFavourite(id, on).then((next) => {
      setState((p) => (p ? { ...p, favourites: next || before } : p));
    });
  }, [state?.favourites]);
  const isFav = useCallback((id: string) => (state?.favourites || []).includes(id), [state?.favourites]);

  const clock = `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, "0")}`;
  const ctx: Ctx = { station, playing, loading, err, elapsed, vol, sleep, state, play, toggle, stop, setVol, cycleSleep, fav, isFav };

  return (
    <RadioCtx.Provider value={ctx}>
      <style>{CSS}</style>
      {children}

      {/* Nothing is drawn until a station has been chosen. */}
      {station && (
        <div className={`rb ${open ? "open" : ""} ${playing ? "live" : ""}`} role="region" aria-label={t("Radio player")}>
          <div className="rb-shell">
            <button type="button" className="rb-btn" onClick={toggle} aria-label={playing ? t("Pause") : t("Play")}>
              {playing ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <span className="rb-mark" aria-hidden title={station.name}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={station.art} alt="" decoding="async" />
            </span>
            <span className="rb-eq" aria-hidden><i /><i /><i /><i /></span>
            <button type="button" className="rb-txt" onClick={() => { setOpen((o) => !o); sfx.tap(); }}
              aria-expanded={open} title={t("Player controls")}>
              <b>{station.name}</b>
              <span>
                {loading ? t("connecting…") : playing ? <><em>●</em> {t("live")} · {clock}{sleep > 0 ? ` · ${sleep}m` : ""}</> : t("paused")}
              </span>
            </button>
            <button type="button" className="rb-x" onClick={stop} aria-label={t("Stop the radio")}><X size={14} /></button>

            {open && (
              <div className="rb-more">
                <label className="rb-vol">
                  <Speaker size={15} />
                  <input type="range" min={0} max={1} step={0.02} value={vol}
                    onChange={(e) => setVol(Number(e.target.value))} aria-label={t("Volume")} />
                </label>
                <button type="button" className={`rb-tag ${sleep > 0 ? "on" : ""}`} onClick={cycleSleep}>
                  <Clock size={13} />{sleep === 0 ? t("no timer") : `${sleep} min`}
                </button>
                {path !== "/radio" && (
                  <Link href="/radio" className="rb-tag" onClick={() => setOpen(false)}>
                    {t("All stations")} <ChevronRight size={13} />
                  </Link>
                )}
                <div className="rb-strip-lb">{t("Switch station")}</div>
                <div className="rb-strip">
                  {STATIONS.map((x) => (
                    <button key={x.id} type="button" className={`rb-st ${x.id === station.id ? "on" : ""}`}
                      title={x.name} aria-label={x.name} onClick={() => play(x)}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={x.art} alt="" loading="lazy" decoding="async" />
                    </button>
                  ))}
                </div>
              </div>
            )}
            {err && <div className="rb-err">{err}</div>}
          </div>
        </div>
      )}

    </RadioCtx.Provider>
  );
}
