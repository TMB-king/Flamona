"use client";
/* ============================================================
   Dictation room — Transcript practice, ported from legacy
   listening.html. Audio only: the video engine (YouTube iframe
   or <video>) is hidden off-screen. A contiguous piece of up to
   5 minutes is cut from the transcript; the learner picks the
   number of listens (with 5s breaks), types what they hear — or
   fills the gaps — and after the final listen a 2-minute check
   timer starts (with a spoken coach instruction via listen_tts,
   cached). The check is a word-level LCS diff against the real
   transcript. XP (+1) only for a NEW BEST ≥60% per audio —
   stored in localStorage under the SAME key as legacy
   (vw_dict_<id>) so bests carry over.
   ============================================================ */
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  buildGaps, chunkText, DC_GAP_INSTR, DC_INSTR_TEXT, dictBest, fmtT, imageToB64,
  loadYTApi, lsApi, pickChunk, setDictBest, shDiff, shEq, shNorm, ttsUrl, wordMarks,
  type Chunk, type Gaps, type LVideo, type Seg,
} from "@/lib/listening";
import { useVocab } from "@/lib/store";
import { ChevronLeft, Image as ImageIc, Star } from "@/components/Icons";

type Phase = "setup" | "listen" | "check" | "result";
type Mode = "dict" | "gap";

interface DcResult {
  pct: number;
  hit?: boolean[];
  user?: string;
  right?: number;
  best: number; // previous best, before this attempt
  xp: number; // 1 when a new best ≥60% was just earned
}

const eqBars = [16, 60, 90, 40, 75, 25, 95, 55, 70, 35, 85, 45, 65, 30];

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors
        ${on ? "border-ink bg-ink text-inv" : "border-line-strong bg-paper text-ink-2 hover:border-ink hover:text-ink"}`}
    >
      {children}
    </button>
  );
}

function Eq({ playing }: { playing: boolean }) {
  return (
    <div className="mb-3 flex h-[34px] items-end gap-1">
      {eqBars.map((h, i) => (
        <i
          key={i}
          className={`w-[5px] rounded-[3px] bg-ink opacity-85 ${playing ? "animate-pulse" : ""}`}
          style={{ height: `${playing ? h : 18}%`, animationDelay: `${(i % 5) * 0.12}s` }}
        />
      ))}
    </div>
  );
}

/* the dictation room is immersive: no sidebar, just the way back */
export default function DictationRoom() {
  return <DictationRoomInner />;
}

function DictationRoomInner() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : String(params.id ?? "");
  const router = useRouter();
  const { addXp } = useVocab();

  const [v, setV] = useState<LVideo | null>(null);
  const [segs, setSegs] = useState<Seg[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [chunk, setChunk] = useState<Chunk | null>(null);
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<Mode>("dict");
  const [targetLen, setTargetLen] = useState(5);
  const [listens, setListens] = useState(3);
  const [rate, setRate] = useState(1);
  const [doneCt, setDoneCt] = useState(0);
  const [paused, setPaused] = useState(false);
  const [breakLeft, setBreakLeft] = useState(0);
  const [chkLeft, setChkLeft] = useState(120);
  const [gaps, setGaps] = useState<Gaps | null>(null);
  const [gapVals, setGapVals] = useState<Record<number, string>>({});
  const [text, setText] = useState("");
  const [result, setResult] = useState<DcResult | null>(null);
  const [split, setSplit] = useState(true);
  const [imgStatus, setImgStatus] = useState("");
  const [advice, setAdvice] = useState<{ state: "idle" | "loading" | "done" | "error"; text: string }>({ state: "idle", text: "" });
  const [engineReady, setEngineReady] = useState(false);

  /* refs for the imperative listen loop */
  const ytHostRef = useRef<HTMLDivElement | null>(null);
  const vidElRef = useRef<HTMLVideoElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ytRef = useRef<any>(null);
  const loopT = useRef<ReturnType<typeof setInterval> | null>(null);
  const chkT = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const D = useRef({ done: 0, paused: false, breakUntil: 0, ocr: false, pendingCheck: false });
  const phRef = useRef<Phase>("setup");
  const chunkRef = useRef<Chunk | null>(null);
  const segsRef = useRef<Seg[]>([]);
  const vRef = useRef<LVideo | null>(null);
  const modeRef = useRef<Mode>("dict");
  const rateRef = useRef(1);
  const listensRef = useRef(3);
  const gapsRef = useRef<Gaps | null>(null);
  const gapValsRef = useRef<Record<number, string>>({});
  const textRef = useRef("");
  const chkLeftRef = useRef(120);
  const resultRef = useRef<DcResult | null>(null);
  segsRef.current = segs; vRef.current = v; modeRef.current = mode; rateRef.current = rate;
  listensRef.current = listens; gapsRef.current = gaps; gapValsRef.current = gapVals;
  textRef.current = text; resultRef.current = result;

  /* ---------- hidden audio engine ---------- */
  const dcCur = useCallback((): number => {
    if (vidElRef.current) return vidElRef.current.currentTime || 0;
    const p = ytRef.current;
    if (p && p.getCurrentTime) { try { return p.getCurrentTime() || 0; } catch { return 0; } }
    return 0;
  }, []);
  const dcSeek = useCallback((t: number) => {
    if (vidElRef.current) { try { vidElRef.current.currentTime = t; } catch { /* ignore */ } }
    else if (ytRef.current && ytRef.current.seekTo) { try { ytRef.current.seekTo(t, true); } catch { /* ignore */ } }
  }, []);
  const dcPlay = useCallback(() => {
    if (vidElRef.current) vidElRef.current.play().catch(() => {});
    else if (ytRef.current && ytRef.current.playVideo) { try { ytRef.current.playVideo(); } catch { /* ignore */ } }
  }, []);
  const dcPause = useCallback(() => {
    if (vidElRef.current) { try { vidElRef.current.pause(); } catch { /* ignore */ } }
    else if (ytRef.current && ytRef.current.pauseVideo) { try { ytRef.current.pauseVideo(); } catch { /* ignore */ } }
  }, []);
  const dcSetRate = useCallback((r: number) => {
    if (vidElRef.current) { try { vidElRef.current.playbackRate = r; } catch { /* ignore */ } }
    else if (ytRef.current && ytRef.current.setPlaybackRate) { try { ytRef.current.setPlaybackRate(r); } catch { /* ignore */ } }
  }, []);
  const stopTimers = useCallback(() => {
    if (loopT.current) { clearInterval(loopT.current); loopT.current = null; }
    if (chkT.current) { clearInterval(chkT.current); chkT.current = null; }
  }, []);
  const stopAudio = useCallback(() => {
    if (audioRef.current) { try { audioRef.current.pause(); } catch { /* ignore */ } audioRef.current = null; }
  }, []);

  /* ---------- load ---------- */
  useEffect(() => {
    let dead = false;
    (async () => {
      const d = await lsApi("get", { id });
      if (dead) return;
      if (!d.ok || !d.video || d.video.transcript_status !== "ready" || !Array.isArray(d.video.transcript) || !d.video.transcript.length) {
        setLoadState("error");
        return;
      }
      const vv = d.video as LVideo;
      const ss = (vv.transcript as Seg[]).slice().sort((a, b) => (a.t || 0) - (b.t || 0));
      setV(vv);
      setSegs(ss);
      const c = pickChunk(ss, vv.duration_secs, 5);
      setChunk(c); chunkRef.current = c;
      setLoadState("ready");
    })();
    return () => { dead = true; };
  }, [id]);

  /* split layout pref — same key as legacy */
  useEffect(() => {
    try { setSplit(localStorage.getItem("vw_dict_split") !== "0"); } catch { /* ignore */ }
  }, []);
  const toggleSplit = () => {
    setSplit((s) => {
      try { localStorage.setItem("vw_dict_split", s ? "0" : "1"); } catch { /* ignore */ }
      return !s;
    });
  };

  /* ---------- build the hidden engine ---------- */
  useEffect(() => {
    if (loadState !== "ready" || !vRef.current) return;
    const vv = vRef.current;
    let dead = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let player: any = null;
    const host = ytHostRef.current;
    if (vv.source === "youtube" && vv.video_id) {
      loadYTApi().then(() => {
        if (dead || !host || !window.YT) return;
        const div = document.createElement("div");
        host.appendChild(div);
        player = new window.YT.Player(div, {
          width: "100%", height: "100%",
          videoId: vv.video_id,
          playerVars: { rel: 0, playsinline: 1, controls: 0, disablekb: 1, fs: 0, iv_load_policy: 3 },
          events: { onReady: () => { if (!dead) { ytRef.current = player; setEngineReady(true); } } },
        });
      });
    } else {
      setEngineReady(true);
    }
    return () => {
      dead = true;
      ytRef.current = null;
      if (player) { try { player.destroy(); } catch { /* ignore */ } }
      if (host) host.innerHTML = "";
    };
  }, [loadState]);

  /* full cleanup on leave */
  useEffect(() => () => { stopTimers(); stopAudio(); }, [stopTimers, stopAudio]);

  /* ---------- flow ---------- */
  const makeGaps = useCallback(() => {
    const c = chunkRef.current;
    if (!c) return;
    const g = buildGaps(chunkText(segsRef.current, c));
    gapsRef.current = g;
    setGaps(g);
    setGapVals({}); gapValsRef.current = {};
  }, []);

  const doCheck = useCallback(() => {
    const v0 = vRef.current, c = chunkRef.current;
    if (!v0 || !c || phRef.current === "result") return;
    if (modeRef.current === "gap") {
      stopTimers(); stopAudio();
      const g = gapsRef.current;
      if (!g) return;
      let right = 0;
      const ans = gapValsRef.current;
      Object.keys(g.set).forEach((k) => {
        const i = +k;
        const u = String(ans[i] || "");
        if (shNorm(u) && shEq(u, g.words[i])) right++;
      });
      const pct = g.n ? Math.round((right / g.n) * 100) : 0;
      const prevBest = dictBest(v0.id);
      const xp = pct >= 60 && pct > prevBest ? 1 : 0;
      if (xp) { try { addXp(1); } catch { /* ignore */ } }
      if (pct > prevBest) setDictBest(v0.id, pct);
      setResult({ pct, right, best: prevBest, xp });
      phRef.current = "result"; setPhase("result");
      setAdvice({ state: "idle", text: "" });
      return;
    }
    if (D.current.ocr) { /* a photo is still being read: check the moment it lands */
      D.current.pendingCheck = true;
      setImgStatus("Reading your photo — checking right after…");
      return;
    }
    stopTimers(); stopAudio();
    const target = chunkText(segsRef.current, c);
    const user = textRef.current;
    const r = shDiff(target, user);
    const prevBest = dictBest(v0.id);
    const xp = r.pct >= 60 && r.pct > prevBest ? 1 : 0;
    if (xp) { try { addXp(1); } catch { /* ignore */ } }
    if (r.pct > prevBest) setDictBest(v0.id, r.pct);
    setResult({ pct: r.pct, hit: r.hit, user: user.trim(), best: prevBest, xp });
    phRef.current = "result"; setPhase("result");
    setAdvice({ state: "idle", text: "" });
  }, [addXp, stopTimers, stopAudio]);

  const startCheck = useCallback(() => {
    stopTimers(); dcPause();
    phRef.current = "check"; setPhase("check");
    D.current.pendingCheck = false;
    let left = 120;
    if (modeRef.current === "gap") {
      if (!gapsRef.current) makeGaps();
      left = Math.min(180, 120 + (gapsRef.current?.n || 0) * 2);
    }
    chkLeftRef.current = left;
    setChkLeft(left);
    /* the coach SPEAKS the instruction (pre-generated audio, instant cache hit) */
    ttsUrl(modeRef.current === "gap" ? DC_GAP_INSTR : DC_INSTR_TEXT).then((url) => {
      if (phRef.current !== "check" || !url) return;
      try { audioRef.current = new Audio(url); audioRef.current.play().catch(() => {}); } catch { /* ignore */ }
    });
    chkT.current = setInterval(() => {
      if (phRef.current !== "check") return;
      chkLeftRef.current--;
      setChkLeft(Math.max(0, chkLeftRef.current));
      if (chkLeftRef.current <= 0) doCheck();
    }, 1000);
  }, [dcPause, doCheck, makeGaps, stopTimers]);

  const startListening = useCallback(() => {
    const c = chunkRef.current;
    if (!c) return;
    phRef.current = "listen"; setPhase("listen");
    D.current.done = 0; setDoneCt(0);
    D.current.paused = false; setPaused(false);
    D.current.breakUntil = 0; setBreakLeft(0);
    setResult(null);
    if (modeRef.current === "gap") makeGaps(); /* the gap text is open from the very first listen */
    dcSetRate(rateRef.current);
    dcSeek(c.t0); dcPlay();
    stopTimers();
    loopT.current = setInterval(() => {
      if (phRef.current !== "listen" || D.current.paused) return;
      const cc = chunkRef.current;
      if (!cc) return;
      if (D.current.breakUntil) { /* the 5-second breather between listens */
        const left = Math.ceil((D.current.breakUntil - Date.now()) / 1000);
        if (left > 0) { setBreakLeft(left); return; }
        D.current.breakUntil = 0; setBreakLeft(0);
        dcSeek(cc.t0); dcPlay();
        return;
      }
      if (dcCur() >= cc.t1) {
        D.current.done++;
        setDoneCt(D.current.done);
        if (D.current.done >= listensRef.current) { startCheck(); return; }
        dcPause();
        D.current.breakUntil = Date.now() + 5000;
        setBreakLeft(5);
      }
    }, 300);
  }, [dcCur, dcPause, dcPlay, dcSeek, dcSetRate, makeGaps, startCheck, stopTimers]);

  const repick = useCallback((len?: number) => {
    const l = len ?? targetLen;
    const c = pickChunk(segsRef.current, vRef.current?.duration_secs, l);
    chunkRef.current = c;
    setChunk(c);
  }, [targetLen]);

  const backToSetup = (newPiece: boolean) => {
    stopTimers(); stopAudio(); dcPause();
    setText(""); textRef.current = "";
    setGaps(null); gapsRef.current = null;
    setGapVals({}); gapValsRef.current = {};
    setResult(null);
    setAdvice({ state: "idle", text: "" });
    if (newPiece) repick();
    phRef.current = "setup"; setPhase("setup");
  };

  /* photo of a handwritten transcript -> Claude OCR -> into the text box */
  const onPhoto = async (f: File) => {
    if (!vRef.current) return;
    D.current.ocr = true;
    setImgStatus("Reading your photo…");
    try {
      const im = await imageToB64(f);
      const d = await lsApi("image_note", { id: vRef.current.id, image: im.b64, mime: im.mime });
      if (!d.ok || !d.text) throw new Error("failed");
      const merged = (textRef.current.trim() ? textRef.current.replace(/\s+$/, "") + "\n" : "") + String(d.text).trim();
      setText(merged); textRef.current = merged;
      setImgStatus("Photo added ✓");
    } catch {
      setImgStatus("Could not read that photo — try a clearer one.");
    }
    D.current.ocr = false;
    if (D.current.pendingCheck) { D.current.pendingCheck = false; doCheck(); }
  };

  const getAdvice = async () => {
    const c = chunkRef.current, r = resultRef.current;
    if (!c || !r || advice.state === "loading" || advice.state === "done") return;
    setAdvice({ state: "loading", text: "" });
    const target = chunkText(segsRef.current, c);
    const g = gapsRef.current;
    const attempt = modeRef.current === "gap" && g
      ? g.words.map((w, i) => (g.set[i] ? `[${String(gapValsRef.current[i] || "").trim() || "—"} | correct: ${w}]` : w)).join(" ")
      : (r.user || "(nothing was written)");
    const d = await lsApi("dict_advice", { target, attempt, pct: r.pct, mode: modeRef.current });
    if (d.ok && d.advice) setAdvice({ state: "done", text: String(d.advice) });
    else setAdvice({ state: "error", text: String(d.message || "Could not get advice — try again.") });
  };

  /* ---------- render ---------- */
  if (loadState === "error") {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="card mx-auto max-w-[560px] p-8 text-center">
          <h1 className="font-display text-[24px] font-semibold tracking-tightest">Could not load this audio</h1>
          <p className="mt-2 text-[14px] text-ink-3 font-light">Its transcript must be ready. Go back and pick another one.</p>
          <Link href="/listening?view=transcript" className="btn btn-primary mt-5">Back to Listening</Link>
        </div>
      </main>
    );
  }

  const secs = chunk ? Math.round(chunk.t1 - chunk.t0) : 0;
  const writeOn = phase !== "setup" && phase !== "result" && mode === "dict";
  const pillText =
    phase === "setup" ? "Dictation"
      : phase === "listen" ? (breakLeft > 0 ? `Break · ${breakLeft}s` : `Listen ${Math.min(doneCt + 1, listens)} / ${listens}`)
        : phase === "check" ? `Check · ${fmtT(Math.max(0, chkLeft))}`
          : result ? `Result · ${result.pct}%` : "Result";

  const gapInputs = (checkNow: false | (() => void)) => gaps && (
    <div className="text-[15.5px] leading-[2.15] text-ink">
      {gaps.words.map((w, i) => {
        if (!gaps.set[i]) return <React.Fragment key={i}>{w} </React.Fragment>;
        const size = Math.max(4, Math.min(14, shNorm(w).length + 1));
        return (
          <React.Fragment key={i}>
            <input
              className="mx-0.5 inline-block rounded-t-md border-0 border-b-2 border-line-strong bg-paper-2 px-1.5 py-0.5 text-center text-[14.5px] text-ink outline-none transition-colors focus:border-ink"
              style={{ width: `${size + 2}ch` }}
              autoComplete="off"
              spellCheck={false}
              aria-label="Missing word"
              value={gapVals[i] || ""}
              onChange={(e) => {
                const val = e.target.value;
                setGapVals((m) => { const c = { ...m, [i]: val }; gapValsRef.current = c; return c; });
              }}
            />{" "}
          </React.Fragment>
        );
      })}
      {checkNow && (
        <div className="mt-3"><button className="btn btn-primary btn-sm" onClick={checkNow}>Check now</button></div>
      )}
    </div>
  );

  return (
    <main className="wrap py-6 lg:py-8" style={{ "--w": "1280px" } as React.CSSProperties}>
      {/* top bar */}
      <div className="sticky top-0 z-30 -mt-6 lg:-mt-8 mx-[calc(50%-50vw)] flex flex-wrap items-center gap-3 border-b border-line px-4 lg:px-8 py-2.5 mb-1"
        style={{ background: "color-mix(in srgb, var(--paper) 88%, transparent)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
        <Link
          href="/listening?view=transcript"
          onClick={() => { stopTimers(); stopAudio(); dcPause(); }}
          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[14px] font-medium text-ink transition-colors hover:bg-paper-2"
        >
          <ChevronLeft size={16} /> Back to Listening
        </Link>
        <span className="hidden h-[22px] w-px flex-none bg-line sm:block" />
        <span className="hidden font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-3 sm:block">Dictation practice</span>
        <span className="ml-auto flex items-center gap-2">
          <button
            onClick={toggleSplit}
            title="Audio & writing side by side"
            aria-label="Side-by-side layout"
            className={`grid h-[34px] w-[34px] place-items-center rounded-[10px] border transition-colors ${split ? "border-ink bg-ink text-inv" : "border-line text-ink-2 hover:bg-paper-2 hover:text-ink"}`}
          >
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M12 4v16" /></svg>
          </button>
          <span className="pill">{pillText}</span>
        </span>
      </div>

      <div className="mt-2 truncate text-[13px] text-ink-3">{v?.title || "Loading…"}</div>

      {loadState === "loading" ? (
        <div className="card mt-6 p-7">
          <div className="flex items-center gap-2.5 text-[14px] text-ink-2">
            <span className="h-2 w-2 flex-none animate-pulse rounded-full bg-ink" />Preparing your audio…
          </div>
        </div>
      ) : (
        <div className={`mx-auto mt-6 ${phase === "result" ? "flex max-w-[1240px] flex-col gap-4" : split && writeOn ? "grid max-w-[1240px] items-start gap-[18px] lg:grid-cols-[minmax(330px,5fr)_6fr]" : "flex max-w-[780px] flex-col gap-4"}`}>
          <div className="flex flex-col gap-4">
            {/* ============ SETUP ============ */}
            {phase === "setup" && chunk && (
              <div className="card p-7">
                <Eq playing={false} />
                <div className="font-display text-[32px] font-semibold tracking-tightest">Your audio is ready</div>
                <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full border border-line-strong px-3 py-1 font-mono text-[11.5px] font-semibold text-ink-2">
                    {fmtT(Math.round(chunk.t0))} → {fmtT(Math.round(chunk.t1))} · {fmtT(secs)}
                  </span>
                  <Chip on={false} onClick={() => repick()}>↻ Different piece</Chip>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {([["dict", "Full dictation", "Write everything you hear."], ["gap", "Fill the gaps", "Fill in the missing words."]] as const).map(([m, t, s]) => (
                    <button
                      key={m}
                      onClick={() => setMode(m)}
                      className={`rounded-[14px] border-[1.5px] px-4 py-3 text-left transition-colors ${mode === m ? "border-ink bg-paper-2" : "border-line-strong bg-paper hover:bg-paper-2"}`}
                    >
                      <b className="block text-[14.5px] font-bold text-ink">{t}</b>
                      <span className="mt-0.5 block truncate text-[12.5px] text-ink-3">{s}</span>
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <span className="label min-w-[62px]">Length</span>
                  {[1, 2, 3, 5].map((m) => (
                    <Chip key={m} on={targetLen === m} onClick={() => { setTargetLen(m); repick(m); }}>{m} min</Chip>
                  ))}
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <span className="label min-w-[62px]">Listens</span>
                  {[3, 5, 10, 15].map((m) => <Chip key={m} on={listens === m} onClick={() => setListens(m)}>{m}×</Chip>)}
                  <span className="label ml-3.5">Speed</span>
                  <Chip on={rate === 0.75} onClick={() => { setRate(0.75); dcSetRate(0.75); }}>0.75×</Chip>
                  <Chip on={rate === 1} onClick={() => { setRate(1); dcSetRate(1); }}>1×</Chip>
                </div>
                <div className="mt-7 flex flex-wrap items-center gap-3.5">
                  <button className="btn btn-primary" disabled={!engineReady} onClick={startListening}>
                    {engineReady ? "Start listening" : "Loading audio…"}
                  </button>
                  <span className="text-[13.5px] text-ink-3 font-light">5s break between listens · auto-check at the end.</span>
                </div>
              </div>
            )}

            {/* ============ LISTEN ============ */}
            {phase === "listen" && chunk && (
              <>
                <div className="card p-5">
                  <Eq playing={!paused && breakLeft === 0} />
                  <div className="flex flex-wrap items-center justify-between gap-3.5">
                    <div>
                      <div className="font-display text-[24px] font-semibold tracking-tightest">
                        {breakLeft > 0 ? `Break — next listen in ${breakLeft}s` : `Listen ${Math.min(doneCt + 1, listens)} / ${listens}`}
                      </div>
                      <div className="mt-1 text-[13.5px] text-ink-3 font-light">
                        {mode === "gap"
                          ? "Fill the gaps while you listen · check starts after the last listen."
                          : "Write while you listen · check starts after the last listen."}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          const p = !D.current.paused;
                          D.current.paused = p; setPaused(p);
                          if (p) dcPause(); else if (!D.current.breakUntil) dcPlay();
                        }}
                      >
                        {paused ? "Resume" : "Pause"}
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          D.current.breakUntil = 0; setBreakLeft(0);
                          dcSeek(chunk.t0);
                          if (!D.current.paused) dcPlay();
                        }}
                      >
                        Restart
                      </button>
                      <button className="btn btn-primary btn-sm" onClick={startCheck}>Check now</button>
                    </div>
                  </div>
                  <div className="meter mt-3.5"><i style={{ width: `${Math.round((doneCt / listens) * 100)}%` }} /></div>
                </div>
                {mode === "gap" && gaps && (
                  <div className="card p-5">
                    <div className="label mb-2.5">Fill the gaps ({gaps.n} words missing)</div>
                    {gapInputs(startCheck)}
                  </div>
                )}
              </>
            )}

            {/* ============ CHECK ============ */}
            {phase === "check" && (
              <div className="card p-7">
                <Eq playing={false} />
                <div className="font-display text-[32px] font-semibold tracking-tightest">{fmtT(Math.max(0, chkLeft))}</div>
                <div className="mt-1.5 text-[13.5px] text-ink-3 font-light">
                  {mode === "gap"
                    ? "Fill every box before the timer ends — the check runs automatically."
                    : "Two minutes — review and fix what you wrote. The check runs automatically at the end."}
                </div>
                <div className="mt-3.5 rounded-xl border-[1.5px] border-line-strong bg-paper-2 px-4 py-3 text-[14px] leading-relaxed text-ink">
                  <b className="font-mono text-[12px]">Coach:</b> {mode === "gap" ? DC_GAP_INSTR : DC_INSTR_TEXT}
                </div>
                {mode === "gap" && gaps && (
                  <>
                    <div className="label mb-2 mt-4">Fill the gaps ({gaps.n} words missing)</div>
                    {gapInputs(false)}
                  </>
                )}
                <div className="mt-4"><button className="btn btn-primary" onClick={doCheck}>Check now</button></div>
              </div>
            )}

            {/* ============ RESULT ============ */}
            {phase === "result" && result && chunk && (
              <div className="card p-6">
                <div className="flex flex-wrap items-baseline gap-3.5">
                  <span className={`font-display text-[42px] font-semibold leading-none tracking-tightest ${result.pct >= 60 ? "text-good" : "text-bad"}`}>
                    {result.pct}%
                  </span>
                  {result.pct >= 60 && (
                    <span className="inline-flex items-center gap-0.5 text-ink" aria-label="stars">
                      {Array.from({ length: result.pct >= 90 ? 3 : result.pct >= 75 ? 2 : 1 }).map((_, i) => <Star key={i} size={17} />)}
                    </span>
                  )}
                  <span className="text-[13.5px] text-ink-3 font-light">
                    {mode === "gap"
                      ? `${result.right ?? 0} of ${gaps?.n ?? 0} gaps correct after ${listens} listens`
                      : `word accuracy after ${listens} listens`}
                    {result.xp
                      ? <> · <b className="text-ink">+1 XP</b></>
                      : result.best ? <> · beat your best ({result.best}%) to earn XP</> : null}
                  </span>
                </div>

                {mode === "gap" && gaps ? (
                  <div className="mt-5 grid items-start gap-5 lg:grid-cols-[230px_1fr]">
                    <GapMistakes gaps={gaps} vals={gapVals} />
                    <div>
                      <div className="label mb-2">Your answers — wrong ones show the correct word</div>
                      <div className="text-[15.5px] leading-[2.15] text-ink">
                        {gaps.words.map((w, i) => {
                          if (!gaps.set[i]) return <React.Fragment key={i}>{w} </React.Fragment>;
                          const u = String(gapVals[i] || "").trim();
                          const ok = !!shNorm(u) && shEq(u, w);
                          return (
                            <React.Fragment key={i}>
                              {ok ? (
                                <span className="mx-0.5 rounded-t-md border-b-2 border-good px-1.5" style={{ background: "color-mix(in srgb, var(--good) 10%, transparent)" }}>{u}</span>
                              ) : (
                                <>
                                  <span className="mx-0.5 rounded-t-md border-b-2 border-bad px-1.5 line-through" style={{ background: "color-mix(in srgb, var(--bad) 9%, transparent)" }}>{u || "—"}</span>
                                  <span className="mx-0.5 text-[13px] font-bold text-good">{w}</span>
                                </>
                              )}{" "}
                            </React.Fragment>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 grid items-start gap-5 lg:grid-cols-[230px_1fr_1fr]">
                    <DictMistakes target={chunkText(segs, chunk)} hit={result.hit || []} />
                    <div>
                      <div className="label mb-2">What you wrote</div>
                      <div className="whitespace-pre-wrap rounded-xl bg-paper-2 px-4 py-3 text-[14px] leading-[1.75] text-ink-2">
                        {result.user || "(nothing was written)"}
                      </div>
                    </div>
                    <div>
                      <div className="label mb-2">The real transcript — words you missed are marked</div>
                      <div className="text-[15px] leading-[1.9] text-ink-2">
                        {wordMarks(chunkText(segs, chunk), result.hit || []).map((m, i) => (
                          <React.Fragment key={i}>
                            <span className={m.ok === false ? "font-semibold text-bad underline decoration-dotted underline-offset-4" : m.ok ? "text-ink" : ""}>{m.w}</span>{" "}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* AI advice */}
                {advice.state === "loading" && (
                  <div className="mt-4 flex items-center gap-2.5 text-[14px] text-ink-2">
                    <span className="h-2 w-2 flex-none animate-pulse rounded-full bg-ink" />Claude is reading your work…
                  </div>
                )}
                {advice.state === "done" && (
                  <div className="mt-4 whitespace-pre-wrap rounded-xl border-[1.5px] border-line-strong bg-paper-2 px-4 py-3 text-[14px] leading-relaxed text-ink">
                    <b>Claude:</b><br />{advice.text}
                  </div>
                )}
                {advice.state === "error" && <div className="mt-3 text-[13.5px] text-bad">{advice.text}</div>}

                <div className="mt-5 flex flex-wrap items-center gap-2.5">
                  <button className="btn btn-primary" onClick={() => backToSetup(false)}>Try the same audio again</button>
                  <button className="btn btn-ghost" onClick={() => backToSetup(true)}>New audio piece</button>
                  {advice.state !== "done" && (
                    <button className="btn btn-ghost" disabled={advice.state === "loading"} onClick={getAdvice}>✦ Advice from AI</button>
                  )}
                  <button className="btn btn-ghost" onClick={() => router.push("/listening?view=transcript")}>Done</button>
                </div>
              </div>
            )}
          </div>

          {/* ============ WRITING PAD (full dictation) ============ */}
          {writeOn && (
            <div>
              <textarea
                value={text}
                onChange={(e) => { setText(e.target.value); textRef.current = e.target.value; }}
                placeholder="Type what you hear…"
                className={`w-full resize-y rounded-xl border border-line-strong bg-surface p-4 text-[14.5px] leading-[1.7] text-ink outline-none transition-colors focus:border-ink ${split ? "min-h-[320px]" : "min-h-[190px]"}`}
              />
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                <span className="mr-auto font-mono text-[11px] text-ink-3">
                  {text.trim().split(/\s+/).filter(Boolean).length} words
                </span>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3.5 py-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-2">
                  <ImageIc size={14} /> Upload a photo
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(e) => {
                      const f = e.target.files && e.target.files[0];
                      e.target.value = "";
                      if (f) onPhoto(f);
                    }}
                  />
                </label>
                {imgStatus && <span className="text-[12px] text-ink-3">{imgStatus}</span>}
              </div>
            </div>
          )}
        </div>
      )}

      {/* hidden audio engine (YT iframe or <video>) */}
      <div style={{ position: "absolute", left: 0, top: 0, width: 2, height: 2, opacity: 0.01, pointerEvents: "none", overflow: "hidden" }} aria-hidden>
        {v && v.source !== "youtube" && v.video_url ? (
          <video ref={vidElRef} src={v.video_url} preload="auto" playsInline />
        ) : (
          <div ref={ytHostRef} />
        )}
      </div>
    </main>
  );
}

/* ---- result side panels ---- */
function GapMistakes({ gaps, vals }: { gaps: Gaps; vals: Record<number, string> }) {
  const wrongs: { u: string; w: string }[] = [];
  gaps.words.forEach((w, i) => {
    if (!gaps.set[i]) return;
    const u = String(vals[i] || "").trim();
    if (!(shNorm(u) && shEq(u, w))) wrongs.push({ u, w });
  });
  return (
    <div className="rounded-[14px] border border-line bg-paper-2 px-4 py-3.5 lg:sticky lg:top-4">
      <div className="label">Mistakes · {wrongs.length}</div>
      {wrongs.length ? (
        <ul className="mt-2 flex max-h-[420px] flex-col gap-1.5 overflow-y-auto">
          {wrongs.map((m, i) => (
            <li key={i} className="text-[13.5px] leading-snug text-ink">
              <span className="font-bold text-bad">{m.u || "—"}</span> → <span className="font-bold text-good">{m.w}</span>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-2 text-[13.5px] text-ink-3">No mistakes — perfect!</div>
      )}
    </div>
  );
}

function DictMistakes({ target, hit }: { target: string; hit: boolean[] }) {
  const missed: string[] = [];
  let cur: string[] = [];
  wordMarks(target, hit).forEach((m) => {
    if (m.ok === null) return;
    if (m.ok) { if (cur.length) { missed.push(cur.join(" ")); cur = []; } }
    else cur.push(m.w);
  });
  if (cur.length) missed.push(cur.join(" "));
  return (
    <div className="rounded-[14px] border border-line bg-paper-2 px-4 py-3.5 lg:sticky lg:top-4">
      <div className="label">Missed · {missed.length}</div>
      {missed.length ? (
        <ul className="mt-2 flex max-h-[420px] flex-col gap-1.5 overflow-y-auto">
          {missed.map((p, i) => (
            <li key={i} className="text-[13.5px] leading-snug text-ink">
              <span className="font-bold text-bad">✕</span> {p}
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-2 text-[13.5px] text-ink-3">Nothing missed — perfect!</div>
      )}
    </div>
  );
}
