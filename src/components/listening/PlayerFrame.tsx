"use client";
/* ============================================================
   PlayerFrame — the video frame from legacy listening.html.
   Two engines behind one custom control bar:
     - YouTube (IFrame API, native UI hidden behind a shield + our
       own cover so YouTube chrome never shows)
     - uploaded files (<video> with the same bar)
   Includes the caption overlay (CC toggle + Aa size, persisted in
   the SAME localStorage keys as legacy: vw_listen_cap /
   vw_listen_capsize) and the quiz-lock blur overlay.
   ============================================================ */
import React, {
  forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState,
} from "react";
import { fmtLong, loadYTApi } from "@/lib/listening";

export interface PlayerHandle {
  time(): number;
  duration(): number;
  seek(t: number, play?: boolean): void;
  pause(): void;
  toggle(): void;
  isPlaying(): boolean;
  setRate(r: number): void;
}

interface Props {
  source: string; // 'youtube' | 'upload'
  ytId?: string;
  videoUrl?: string;
  fallbackDuration?: number;
  resume?: number;
  caption?: React.ReactNode; // active caption content; null/undefined hides the box
  locked?: boolean; // quiz lock: blur + block everything
  onPlayingChange?: (p: boolean) => void;
  onEnded?: () => void;
  onLineNav?: (dir: -1 | 0 | 1) => void; // -1 prev line, 0 replay, 1 next
}

const RATES = [1, 1.25, 1.5, 1.75, 2, 2.5, 3, 0.75];
const CAP_SIZES = [14, 16, 19, 23, 28];

const I = {
  play: <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><polygon points="8 5 19 12 8 19 8 5" /></svg>,
  pause: <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></svg>,
  back5: (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 6.5A7 7 0 1 0 15.5 7.44" /><path d="M12.6 3.4 9.3 6.5l3.3 3.1" />
      <text x="12" y="16" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="currentColor" stroke="none">5</text>
    </svg>
  ),
  fwd5: (
    <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 6.5A7 7 0 1 1 8.5 7.44" /><path d="M11.4 3.4l3.3 3.1-3.3 3.1" />
      <text x="12" y="16" textAnchor="middle" fontSize="6.8" fontWeight="700" fill="currentColor" stroke="none">5</text>
    </svg>
  ),
  prevLn: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="19 20 9 12 19 4" fill="currentColor" stroke="none" /><line x1="5" y1="5" x2="5" y2="19" /></svg>,
  nextLn: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 4 15 12 5 20" fill="currentColor" stroke="none" /><line x1="19" y1="5" x2="19" y2="19" /></svg>,
  repLn: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" /></svg>,
  fs: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3" /></svg>,
  lock: <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>,
};

const PlayerFrame = forwardRef<PlayerHandle, Props>(function PlayerFrame(props, ref) {
  const { source, ytId, videoUrl, fallbackDuration = 0, resume = 0 } = props;
  const propsRef = useRef(props);
  propsRef.current = props;

  const frameRef = useRef<HTMLDivElement | null>(null);
  const hostRef = useRef<HTMLDivElement | null>(null);
  const vidRef = useRef<HTMLVideoElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ytRef = useRef<any>(null);

  const [playing, setPlaying] = useState(false);
  const playingRef = useRef(false);
  /* The YouTube player is not usable the moment `new YT.Player` returns — it is
     usable when onReady fires. A tap before that used to be dropped silently,
     which is what "the play button does nothing" looked like. Now the tap is
     remembered and replayed the instant the player is ready. */
  const [ready, setReady] = useState(false);
  const wantPlay = useRef(false);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(fallbackDuration);
  const [dragVal, setDragVal] = useState<number | null>(null);
  const dragRef = useRef<number | null>(null);
  dragRef.current = dragVal;
  const [rateIdx, setRateIdx] = useState(0);
  const [capOn, setCapOn] = useState(true);
  const [capSize, setCapSize] = useState(16);
  const [showUi, setShowUi] = useState(true);
  const uiT = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* persisted caption prefs — same keys as legacy */
  useEffect(() => {
    try {
      setCapOn(localStorage.getItem("vw_listen_cap") !== "0");
      const s = parseInt(localStorage.getItem("vw_listen_capsize") || "16", 10) || 16;
      setCapSize(CAP_SIZES.indexOf(s) >= 0 ? s : 16);
    } catch { /* ignore */ }
  }, []);

  const getTime = useCallback((): number => {
    if (vidRef.current) return vidRef.current.currentTime || 0;
    const p = ytRef.current;
    if (p && p.getCurrentTime) { try { return p.getCurrentTime() || 0; } catch { return 0; } }
    return 0;
  }, []);
  const getDur = useCallback((): number => {
    const v = vidRef.current;
    if (v && v.duration && isFinite(v.duration)) return v.duration;
    const p = ytRef.current;
    if (p && p.getDuration) { try { const d = p.getDuration(); if (d) return d; } catch { /* ignore */ } }
    return fallbackDuration || 0;
  }, [fallbackDuration]);

  const doSeek = useCallback((t: number, play?: boolean) => {
    if (vidRef.current) {
      vidRef.current.currentTime = t;
      if (play) vidRef.current.play().catch(() => {});
    } else if (ytRef.current && ytRef.current.seekTo) {
      try {
        ytRef.current.seekTo(t, true);
        if (play && ytRef.current.playVideo) ytRef.current.playVideo();
      } catch { /* ignore */ }
    }
  }, []);
  const doPause = useCallback(() => {
    if (vidRef.current) { try { vidRef.current.pause(); } catch { /* ignore */ } }
    else if (ytRef.current && ytRef.current.pauseVideo) { try { ytRef.current.pauseVideo(); } catch { /* ignore */ } }
  }, []);
  const doToggle = useCallback(() => {
    if (propsRef.current.locked) return;
    const v = vidRef.current;
    if (v) { if (v.paused) v.play().catch(() => {}); else v.pause(); return; }
    const p = ytRef.current;
    if (!p || !p.getPlayerState || !window.YT) { wantPlay.current = !wantPlay.current; return; }
    try {
      if (p.getPlayerState() === window.YT.PlayerState.PLAYING) p.pauseVideo();
      else p.playVideo();
    } catch { /* ignore */ }
  }, []);
  const applyRate = useCallback((r: number) => {
    if (vidRef.current) { try { vidRef.current.playbackRate = r; } catch { /* ignore */ } }
    else if (ytRef.current && ytRef.current.setPlaybackRate) { try { ytRef.current.setPlaybackRate(r); } catch { /* ignore */ } }
  }, []);

  useImperativeHandle(ref, (): PlayerHandle => ({
    time: getTime,
    duration: getDur,
    seek: doSeek,
    pause: doPause,
    toggle: doToggle,
    isPlaying: () => playingRef.current,
    setRate: applyRate,
  }), [getTime, getDur, doSeek, doPause, doToggle, applyRate]);

  const setPlayingBoth = useCallback((p: boolean) => {
    playingRef.current = p;
    setPlaying(p);
    propsRef.current.onPlayingChange?.(p);
  }, []);

  useEffect(() => { if (source !== "youtube") setReady(true); }, [source]);

  /* ---------- YouTube engine ---------- */
  useEffect(() => {
    if (source !== "youtube" || !ytId) return;
    setReady(false);
    wantPlay.current = false;
    let dead = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let player: any = null;
    const host = hostRef.current;
    loadYTApi().then(() => {
      if (dead || !host || !window.YT) return;
      const div = document.createElement("div");
      host.appendChild(div);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const kill = (p: any) => {
        try { p.unloadModule("captions"); } catch { /* ignore */ }
        try { p.unloadModule("cc"); } catch { /* ignore */ }
      };
      player = new window.YT.Player(div, {
        width: "100%",
        height: "100%",
        videoId: ytId,
        host: "https://www.youtube-nocookie.com",
        playerVars: {
          rel: 0, modestbranding: 1, playsinline: 1, start: Math.floor(resume) || 0,
          controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3,
          /* enablejsapi + origin: without them the API's postMessage handshake
             is slower and, on some browsers, never completes at all */
          enablejsapi: 1,
          origin: typeof window !== "undefined" ? window.location.origin : undefined,
        },
        events: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onReady: (e: any) => {
            if (dead) return;
            try {
              /* crop trick: render the iframe taller than the frame so YouTube's
                 title bar (top) and watermark (bottom) fall outside the view */
              const ifr = e.target.getIframe() as HTMLElement;
              ifr.style.position = "absolute";
              ifr.style.left = "0";
              ifr.style.width = "100%";
              ifr.style.border = "0";
              ifr.style.top = "-80px";
              ifr.style.height = "calc(100% + 160px)";
              ifr.style.background = "#0c0c0d";
            } catch { /* ignore */ }
            kill(e.target);
            setReady(true);
            if (wantPlay.current) { wantPlay.current = false; try { e.target.playVideo(); } catch { /* ignore */ } }
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onStateChange: (e: any) => {
            if (dead || !window.YT) return;
            const p = e.data === window.YT.PlayerState.PLAYING;
            if (p) kill(e.target);
            setPlayingBoth(p);
            if (e.data === window.YT.PlayerState.ENDED) propsRef.current.onEnded?.();
          },
        },
      });
      if (!dead) ytRef.current = player;
    });
    return () => {
      dead = true;
      ytRef.current = null;
      if (player) { try { player.destroy(); } catch { /* ignore */ } }
      if (host) host.innerHTML = "";
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source, ytId]);

  /* ---------- shared UI ticker (seek bar + clock) ---------- */
  useEffect(() => {
    const t = setInterval(() => {
      if (dragRef.current !== null) return;
      setCur(getTime());
      const d = getDur();
      if (d) setDur(d);
    }, 300);
    return () => clearInterval(t);
  }, [getTime, getDur]);

  /* ---------- fade the bar while playing ---------- */
  const poke = useCallback(() => {
    setShowUi(true);
    if (uiT.current) clearTimeout(uiT.current);
    uiT.current = setTimeout(() => setShowUi(false), 3000);
  }, []);
  useEffect(() => () => { if (uiT.current) clearTimeout(uiT.current); }, []);

  const skipBy = useCallback((sec: number) => {
    const d = getDur();
    let t = getTime() + sec;
    if (d) t = Math.min(t, Math.max(0, d - 0.5));
    doSeek(Math.max(0, t), playingRef.current);
  }, [getTime, getDur, doSeek]);

  const cycleRate = () => {
    const ri = (rateIdx + 1) % RATES.length;
    setRateIdx(ri);
    applyRate(RATES[ri]);
  };
  const cycleCapSize = () => {
    const s = CAP_SIZES[(CAP_SIZES.indexOf(capSize) + 1) % CAP_SIZES.length];
    setCapSize(s);
    try { localStorage.setItem("vw_listen_capsize", String(s)); } catch { /* ignore */ }
  };
  const toggleCap = () => {
    const on = !capOn;
    setCapOn(on);
    try { localStorage.setItem("vw_listen_cap", on ? "1" : "0"); } catch { /* ignore */ }
  };
  const goFs = () => {
    const el = frameRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  };

  const seekVal = dragVal ?? (dur ? Math.min(1000, Math.round((cur / dur) * 1000)) : 0);
  const shownTime = dragVal !== null && dur ? (dragVal / 1000) * dur : cur;
  const commitSeek = () => {
    if (dragRef.current === null) return;
    if (dur) doSeek((dragRef.current / 1000) * dur, playingRef.current);
    setDragVal(null);
  };

  const barVisible = !playing || showUi;
  const btn = "grid place-items-center rounded-lg p-1.5 text-white transition-colors hover:bg-white/15 cursor-pointer";
  const pillBtn = "rounded-full border border-white/40 px-2.5 py-0.5 font-mono text-[11.5px] font-semibold text-white transition-colors hover:bg-white/15 cursor-pointer";

  return (
    <div
      ref={frameRef}
      className="group relative w-full flex-none overflow-hidden rounded-lg bg-[#0c0c0d] shadow-lift"
      style={{ aspectRatio: "16 / 9", maxHeight: "calc(100vh - 220px)" }}
      onMouseMove={poke}
      onTouchStart={poke}
    >
      {source === "youtube" ? (
        <>
          <div ref={hostRef} className="absolute inset-0" />
          {/* full-frame shield: blocks every native YouTube control */}
          <div className="absolute inset-0 z-[2] cursor-pointer" onClick={doToggle} aria-label="Play or pause" role="button">
            <div
              className="absolute inset-0 bg-cover bg-center transition-opacity duration-300"
              style={{
                backgroundColor: "#0c0c0d",
                backgroundImage: ytId ? `url(https://img.youtube.com/vi/${ytId}/hqdefault.jpg)` : undefined,
                opacity: playing ? 0 : 1,
                pointerEvents: "none",
              }}
            />
            {!playing && (
              <span className="absolute inset-0 grid place-items-center">
                {/* while the player is still coming up the button spins instead of
                    looking clickable-but-dead; a tap here is still remembered */}
                <span className={`grid h-[74px] w-[74px] place-items-center rounded-full bg-white/95 text-[#0c0c0d] shadow-[0_10px_40px_rgba(0,0,0,.4)] transition-transform ${ready ? "group-hover:scale-105" : ""}`}>
                  {ready
                    ? <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><polygon points="8 5 19 12 8 19 8 5" /></svg>
                    : <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" style={{ animation: "pfspin 900ms linear infinite" }}><path d="M12 3a9 9 0 1 0 9 9" /></svg>}
                </span>
                <style>{"@keyframes pfspin{to{transform:rotate(360deg)}}"}</style>
              </span>
            )}
          </div>
        </>
      ) : videoUrl ? (
        <>
          <video
            ref={vidRef}
            src={videoUrl}
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full bg-[#0c0c0d]"
            onClick={doToggle}
            onPlay={() => setPlayingBoth(true)}
            onPause={() => setPlayingBoth(false)}
            onEnded={() => propsRef.current.onEnded?.()}
            onLoadedMetadata={() => {
              const v = vidRef.current;
              if (v && resume && resume < v.duration - 5) v.currentTime = resume;
            }}
          />
          {!playing && (
            <span className="absolute inset-0 grid cursor-pointer place-items-center" onClick={doToggle}>
              <span className="grid h-[74px] w-[74px] place-items-center rounded-full bg-white/95 text-[#0c0c0d] shadow-[0_10px_40px_rgba(0,0,0,.4)]">
                <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><polygon points="8 5 19 12 8 19 8 5" /></svg>
              </span>
            </span>
          )}
        </>
      ) : (
        <div className="absolute inset-0 grid place-items-center text-[14px] text-[#8a8a90]">Video file unavailable</div>
      )}

      {/* caption overlay */}
      {capOn && props.caption ? (
        <div className="pointer-events-none absolute inset-x-0 z-[3] flex justify-center px-10" style={{ bottom: 62 }}>
          <span
            data-listen-cap
            className="pointer-events-auto max-w-[82%] cursor-text select-text rounded-[11px] px-4 py-1.5 text-center font-medium leading-[1.45] text-white shadow-[0_4px_18px_rgba(0,0,0,.3)] backdrop-blur-[5px]"
            style={{ fontSize: capSize, background: "rgba(12,12,13,.78)" }}
          >
            {props.caption}
          </span>
        </div>
      ) : null}

      {/* control bar */}
      <div
        className={`absolute inset-x-0 bottom-0 z-[3] flex flex-col gap-2 px-4 pb-3 pt-9 transition-opacity duration-500 ${barVisible ? "opacity-100" : "pointer-events-none opacity-0"}`}
        style={{ background: "linear-gradient(transparent, rgba(0,0,0,.72))" }}
      >
        <input
          type="range"
          min={0}
          max={1000}
          value={seekVal}
          aria-label="Seek"
          className="h-1 w-full cursor-pointer"
          style={{ accentColor: "#fff" }}
          onChange={(e) => setDragVal(+e.target.value)}
          onPointerUp={commitSeek}
          onKeyUp={commitSeek}
          onTouchEnd={commitSeek}
        />
        <div className="flex flex-wrap items-center gap-2.5">
          <button className={btn} onClick={() => skipBy(-5)} aria-label="Back 5 seconds">{I.back5}</button>
          <button className={btn} onClick={doToggle} aria-label="Play or pause">{playing ? I.pause : I.play}</button>
          <button className={btn} onClick={() => skipBy(5)} aria-label="Forward 5 seconds">{I.fwd5}</button>
          {props.onLineNav && (
            <>
              <span className="mx-0.5 h-[18px] w-px flex-none bg-white/30" />
              <button className={btn} title="Previous line (,)" onClick={() => props.onLineNav?.(-1)} aria-label="Previous line">{I.prevLn}</button>
              <button className={btn} title="Replay line (R)" onClick={() => props.onLineNav?.(0)} aria-label="Replay line">{I.repLn}</button>
              <button className={btn} title="Next line (.)" onClick={() => props.onLineNav?.(1)} aria-label="Next line">{I.nextLn}</button>
            </>
          )}
          <span className="whitespace-nowrap font-mono text-[12px] text-white/90">
            {fmtLong(shownTime)} / {fmtLong(dur)}
          </span>
          <span className="flex-1" />
          <button className={`${pillBtn} ${capOn ? "!bg-white !text-[#0c0c0d]" : ""}`} onClick={toggleCap} aria-label="Captions">CC</button>
          <button className={pillBtn} onClick={cycleCapSize} aria-label="Caption size" title="Caption size">Aa</button>
          <button className={pillBtn} onClick={cycleRate} aria-label="Playback speed">{RATES[rateIdx]}×</button>
          <input
            type="range"
            min={0}
            max={100}
            defaultValue={100}
            aria-label="Volume"
            className="h-1 w-[74px] cursor-pointer"
            style={{ accentColor: "#fff" }}
            onChange={(e) => {
              const v = +e.target.value;
              if (vidRef.current) vidRef.current.volume = v / 100;
              else if (ytRef.current && ytRef.current.setVolume) { try { ytRef.current.setVolume(v); } catch { /* ignore */ } }
            }}
          />
          <button className={btn} onClick={goFs} aria-label="Fullscreen">{I.fs}</button>
        </div>
      </div>

      {/* quiz lock: frosted sheet over everything while a question is on screen */}
      {props.locked && (
        <div
          className="absolute inset-0 z-[8] grid place-items-center"
          style={{ background: "rgba(12,12,13,.45)", backdropFilter: "blur(16px) saturate(.75)", WebkitBackdropFilter: "blur(16px) saturate(.75)" }}
        >
          <div className="flex flex-col items-center gap-3 text-white">
            {I.lock}
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[.14em]">Locked during the quiz</span>
          </div>
        </div>
      )}
    </div>
  );
});

export default PlayerFrame;
