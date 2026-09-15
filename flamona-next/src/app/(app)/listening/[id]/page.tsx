"use client";
/* ============================================================
   Listening — watch view. Ported from the legacy full-screen
   player: video (YouTube / upload) + custom controls + caption
   overlay, synced transcript with auto-scroll, notes (with
   image → notes), per-clip saved vocab (vocab_api, clipId scope),
   like / save / share, AI summary, in-player comprehension quiz,
   the Part 1/2/3 practice test, watch-progress persistence and
   the Discuss hand-off to /speaking?discuss=<id>.
   ============================================================ */
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  imageToB64, lineIdxAt, lsApi, prettyTrError, vocabApi, fmtT, fmtLong,
  type LVideo, type Seg, type SavedVocabEntry, type VocabData,
} from "@/lib/listening";
import { say as pronounce } from "@/lib/tts";
import { useVocab } from "@/lib/store";
import PlayerFrame, { type PlayerHandle } from "@/components/listening/PlayerFrame";
import QuizCard from "@/components/listening/QuizCard";
import PracticeTestModal from "@/components/listening/PracticeTestModal";
import {
  ChevronLeft, Bookmark, Check, FileText, MessageCircle, Speaker as SpeakerIc, X, Image as ImageIc, PanelLeft,
} from "@/components/Icons";

interface RectLike { left: number; top: number; width: number; bottom: number }
interface MeaningState { data: VocabData; loading?: boolean; x: number; y: number }

const nlow = (s: unknown) => String(s || "").toLowerCase().trim().replace(/\s+/g, " ");

function popupPos(rect: RectLike | null): { x: number; y: number } {
  const w = 340, h = 190;
  let left = rect ? rect.left + rect.width / 2 - w / 2 : (window.innerWidth - w) / 2;
  let top = rect ? rect.top - h - 12 : 90;
  if (rect && top < 70) top = rect.bottom + 12;
  left = Math.max(8, Math.min(window.innerWidth - w - 8, left));
  top = Math.max(8, Math.min(window.innerHeight - h - 8, top));
  return { x: left, y: top };
}

/* the watch room is immersive: no sidebar, just the way back */
export default function ListeningWatch() {
  return <WatchRoom />;
}

function WatchRoom() {
  const params = useParams<{ id: string }>();
  const id = typeof params.id === "string" ? params.id : String(params.id ?? "");
  const router = useRouter();
  const { isPro, isOwner } = useVocab();

  /* ---------- core state ---------- */
  const [vid, setVid] = useState<LVideo | null>(null);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [resume, setResume] = useState(0);
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [savedFlag, setSavedFlag] = useState(false);
  const [shareTx, setShareTx] = useState("Share");
  const [note, setNote] = useState("");
  const [noteSaved, setNoteSaved] = useState(false);
  const [imgStatus, setImgStatus] = useState("");
  const [tab, setTab] = useState<"transcript" | "notes" | "vocab">("transcript");
  const [panelOff, setPanelOff] = useState(false);
  const [follow, setFollow] = useState(true);
  const [activeIdx, setActiveIdx] = useState(-1);
  const [capLive, setCapLive] = useState(false);
  const [trBusy, setTrBusy] = useState(false);
  const [summary, setSummary] = useState<string | null>(null);
  const [sumLoading, setSumLoading] = useState(false);
  const [quizLocked, setQuizLocked] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [upsell, setUpsell] = useState("");
  const [savedVocab, setSavedVocab] = useState<Record<string, SavedVocabEntry>>({});
  const [meanBtn, setMeanBtn] = useState<{ word: string; x: number; y: number; rect: RectLike } | null>(null);
  const [meaning, setMeaning] = useState<MeaningState | null>(null);

  /* ---------- refs (imperative playback machinery) ---------- */
  const playerRef = useRef<PlayerHandle | null>(null);
  const playingRef = useRef(false);
  const watchedDelta = useRef(0);
  const completedSent = useRef(false);
  const loadedRef = useRef(false);
  const lastPos = useRef(0);
  const lastDur = useRef(0);
  const activeRef = useRef(-1);
  const capLiveRef = useRef(false);
  const scrollHold = useRef(0);
  const listRef = useRef<HTMLDivElement | null>(null);
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const genStarted = useRef(false);
  const vocabCache = useRef<Record<string, VocabData>>({});
  const noteRef = useRef("");
  noteRef.current = note;
  const savedVocabRef = useRef(savedVocab);
  savedVocabRef.current = savedVocab;
  const quizLockedRef = useRef(false);
  quizLockedRef.current = quizLocked;
  const busyRef = useRef({ like: false, save: false });

  const segs = useMemo<Seg[]>(() => {
    if (vid && vid.transcript_status === "ready" && Array.isArray(vid.transcript) && vid.transcript.length) {
      return vid.transcript.slice().sort((a, b) => (a.t || 0) - (b.t || 0));
    }
    return [];
  }, [vid]);
  const segsRef = useRef<Seg[]>([]);
  segsRef.current = segs;

  const entitled = isPro() || isOwner();

  /* ---------- load ---------- */
  useEffect(() => {
    let dead = false;
    setLoadState("loading");
    (async () => {
      const d = await lsApi("get", { id });
      if (dead) return;
      if (!d.ok || !d.video) { setLoadState("error"); return; }
      const v = d.video as LVideo;
      setVid(v);
      setNote(String(d.note || ""));
      setLikes(Number(d.likes) || 0);
      setLiked(!!d.liked);
      setSavedFlag(!!d.saved);
      completedSent.current = !!(d.progress && d.progress.completed);
      setResume(d.progress && !d.progress.completed && (d.progress.last_pos || 0) > 5 ? Math.floor(d.progress.last_pos) : 0);
      setTrBusy(v.transcript_status === "pending");
      loadedRef.current = true;
      setLoadState("ready");
    })();
    return () => { dead = true; };
  }, [id]);

  /* prefs */
  useEffect(() => {
    try { if (localStorage.getItem("vw_listen_panel") === "0") setPanelOff(true); } catch { /* ignore */ }
  }, []);
  const togglePanel = () => {
    setPanelOff((off) => {
      try { localStorage.setItem("vw_listen_panel", off ? "1" : "0"); } catch { /* ignore */ }
      return !off;
    });
  };

  /* ---------- transcript generate + poll ---------- */
  const generateTranscript = useCallback(async () => {
    setTrBusy(false);
    setVid((v) => (v ? { ...v, transcript_status: "pending" } : v));
    const d = await lsApi("transcribe", { id });
    if (d.ok && d.item) setVid((v) => (v ? { ...v, ...(d.item as LVideo) } : v));
    else if (d.ok && d.pending) { if (d.busy) setTrBusy(true); }
    else setVid((v) => (v ? { ...v, transcript_status: "failed", transcript_error: String(d.detail || d.error || "") } : v));
  }, [id]);

  /* auto-generate on first open (legacy behaviour) */
  const trStatus = vid?.transcript_status;
  useEffect(() => {
    if (loadState === "ready" && trStatus === "none" && !genStarted.current) {
      genStarted.current = true;
      generateTranscript();
    }
  }, [loadState, trStatus, generateTranscript]);

  useEffect(() => {
    if (trStatus !== "pending") return;
    let tries = 0;
    const t = setInterval(async () => {
      if (++tries > 40) { clearInterval(t); return; }
      const d = await lsApi("get", { id });
      if (d.ok && d.video && d.video.transcript_status !== "pending") {
        setVid((old) => (old ? { ...old, ...(d.video as LVideo) } : old));
      }
    }, 5000);
    return () => clearInterval(t);
  }, [trStatus, id]);

  /* ---------- sync (active line + live caption) ---------- */
  useEffect(() => {
    const t = setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      /* remember the live position so the final flush survives player teardown */
      const raw = p.time();
      if (raw > 0) lastPos.current = raw;
      const d0 = p.duration();
      if (d0 > 0) lastDur.current = d0;
      const ss = segsRef.current;
      if (!ss.length) return;
      const time = raw + 0.25;
      let idx = -1;
      for (let i = 0; i < ss.length; i++) { if (ss[i].t <= time) idx = i; else break; }
      const s = idx >= 0 ? ss[idx] : null;
      const live = !!s && time <= s.t + (s.d || 6) + 1.0;
      if (idx === activeRef.current && live === capLiveRef.current) return;
      activeRef.current = idx;
      capLiveRef.current = live;
      setActiveIdx(idx);
      setCapLive(live);
    }, 400);
    return () => clearInterval(t);
  }, []);

  /* auto-scroll the transcript to the active line */
  useEffect(() => {
    if (!follow || tab !== "transcript" || activeIdx < 0) return;
    if (Date.now() < scrollHold.current) return;
    const list = listRef.current;
    if (!list) return;
    const el = list.querySelector<HTMLElement>(`[data-i="${activeIdx}"]`);
    if (!el) return;
    const target = Math.max(0, el.offsetTop - list.clientHeight / 2 + el.clientHeight / 2);
    try { list.scrollTo({ top: target, behavior: "smooth" }); } catch { list.scrollTop = target; }
  }, [activeIdx, follow, tab]);

  /* ---------- watch-progress persistence ---------- */
  const flushProgress = useCallback((final: boolean) => {
    if (!loadedRef.current) return;
    const p = playerRef.current;
    const pos = (p && p.time()) || lastPos.current;
    const dur = (p && p.duration()) || lastDur.current;
    const completed = !completedSent.current && dur > 30 && pos / dur >= 0.9;
    if (completed) completedSent.current = true;
    if (watchedDelta.current > 0 || completed || final) {
      const delta = watchedDelta.current;
      watchedDelta.current = 0;
      lsApi("progress_save", { id, pos: Math.round(pos * 10) / 10, watched_delta: delta, completed });
    }
  }, [id]);

  useEffect(() => {
    const w = setInterval(() => { if (playingRef.current) watchedDelta.current++; }, 1000);
    const f = setInterval(() => flushProgress(false), 20000);
    const onUnload = () => flushProgress(true);
    window.addEventListener("beforeunload", onUnload);
    return () => {
      clearInterval(w); clearInterval(f);
      window.removeEventListener("beforeunload", onUnload);
      flushProgress(true);
    };
  }, [flushProgress]);

  /* ---------- line navigation + keyboard shortcuts ---------- */
  const goLine = useCallback((off: number) => {
    const ss = segsRef.current, p = playerRef.current;
    if (!ss.length || !p) return;
    const i = Math.max(0, Math.min(ss.length - 1, lineIdxAt(ss, p.time()) + off));
    p.seek(Math.max(0, ss[i].t - 0.2), true);
  }, []);
  const replayLine = useCallback(() => {
    const ss = segsRef.current, p = playerRef.current;
    if (!ss.length || !p) return;
    const i = Math.max(0, lineIdxAt(ss, p.time()));
    p.seek(Math.max(0, ss[i].t - 0.2), true);
  }, []);
  const onLineNav = useCallback((dir: -1 | 0 | 1) => {
    if (dir === 0) replayLine(); else goLine(dir);
  }, [goLine, replayLine]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const p = playerRef.current;
      if (!p || quizLockedRef.current) return;
      const typing = /TEXTAREA|INPUT/.test(((e.target as HTMLElement | null)?.tagName) || "");
      if (e.key === " " && !typing) { e.preventDefault(); p.toggle(); }
      if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !typing) {
        e.preventDefault();
        const d = p.duration();
        let t = p.time() + (e.key === "ArrowLeft" ? -5 : 5);
        if (d) t = Math.min(t, Math.max(0, d - 0.5));
        p.seek(Math.max(0, t), p.isPlaying());
      }
      if (!typing && e.key === ",") { e.preventDefault(); goLine(-1); }
      if (!typing && e.key === ".") { e.preventDefault(); goLine(1); }
      if (!typing && (e.key || "").toLowerCase() === "r") { e.preventDefault(); replayLine(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [goLine, replayLine]);

  /* ---------- AI summary (built once per video, polled) ---------- */
  useEffect(() => {
    if (loadState !== "ready" || !vid) return;
    if (vid.summary_status === "ready" && (vid.summary || "").trim()) { setSummary(vid.summary || ""); return; }
    if (summary !== null || sumLoading) return;
    let dead = false, tries = 0;
    let t: ReturnType<typeof setTimeout> | null = null;
    setSumLoading(true);
    const attempt = async () => {
      const d = await lsApi("summary_get", { id });
      if (dead) return;
      if (d.ok && d.summary) { setSummary(String(d.summary)); setSumLoading(false); return; }
      if (((d.ok && d.pending) || d.error === "no_transcript") && tries++ < 30) { t = setTimeout(attempt, 5000); return; }
      setSumLoading(false); /* failed: hide quietly, the video still works */
    };
    attempt();
    return () => { dead = true; if (t) clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadState, id]);

  /* ---------- saved vocab for this clip ---------- */
  useEffect(() => {
    if (loadState !== "ready") return;
    let dead = false;
    (async () => {
      const d = await vocabApi("list", { clipId: id });
      if (dead) return;
      if (d.ok && Array.isArray(d.words)) {
        const map: Record<string, SavedVocabEntry> = {};
        (d.words as { word?: string; key?: string; data?: VocabData }[]).forEach((w) => {
          const k = w.key || nlow(w.word);
          if (!k) return;
          map[k] = { display: String(w.word || k), data: w.data || {} };
          vocabCache.current[k] = { word: String(w.word || k), ...(w.data || {}) };
        });
        setSavedVocab(map);
      }
    })();
    return () => { dead = true; };
  }, [loadState, id]);

  /* ---------- highlight saved words ---------- */
  const hlRegex = useMemo(() => {
    const keys = Object.keys(savedVocab);
    if (!keys.length) return null;
    const pat = keys
      .slice()
      .sort((a, b) => b.length - a.length)
      .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/ /g, "\\s+"))
      .join("|");
    try { return new RegExp(`\\b(${pat})\\b`, "gi"); } catch { return null; }
  }, [savedVocab]);

  const showEntry = useCallback((data: VocabData, rect: RectLike | null) => {
    const pos = popupPos(rect);
    setMeaning({ data, x: pos.x, y: pos.y });
  }, []);

  const renderHl = useCallback((text: string): React.ReactNode => {
    if (!hlRegex) return text;
    const parts = text.split(hlRegex);
    if (parts.length === 1) return text;
    return parts.map((p, i) =>
      i % 2 === 1 ? (
        <span
          key={i}
          className="cursor-pointer rounded-[3px] border-b border-ink-4 bg-paper-3 px-0.5 text-ink transition-colors hover:bg-paper-2"
          onClick={(e) => {
            e.stopPropagation();
            const k = nlow(p);
            const entry = savedVocabRef.current[k] || (vocabCache.current[k] ? { display: vocabCache.current[k].word || p, data: vocabCache.current[k] } : null);
            if (entry) showEntry({ word: entry.display, ...entry.data }, (e.target as HTMLElement).getBoundingClientRect());
          }}
        >
          {p}
        </span>
      ) : (
        <React.Fragment key={i}>{p}</React.Fragment>
      ));
  }, [hlRegex, showEntry]);

  /* ---------- word lookup (Meaning button) ---------- */
  const lookupWord = useCallback(async (word: string, rect: RectLike | null) => {
    const k = nlow(word);
    if (!k) return;
    const cache = vocabCache.current;
    if (cache[k]) {
      showEntry(cache[k], rect);
      pronounce(cache[k].word || word);
      if (!savedVocabRef.current[k]) {
        /* re-link a previously removed word to THIS clip (pure cache hit server-side) */
        setSavedVocab((m) => ({ ...m, [k]: { display: cache[k].word || word, data: cache[k] } }));
        const r = await vocabApi("lookup", { word, clipId: id });
        if (!r.ok) setSavedVocab((m) => { const c = { ...m }; delete c[k]; return c; });
      }
      return;
    }
    const pos = popupPos(rect);
    setMeaning({ data: { word }, loading: true, x: pos.x, y: pos.y });
    const d = await vocabApi("lookup", { word, clipId: id });
    if (d.ok && d.data) {
      const entry: VocabData = { word: String(d.word || word), ...(d.data as VocabData) };
      cache[k] = entry;
      const key = String(d.key || k);
      setSavedVocab((m) => ({ ...m, [key]: { display: String(d.word || word), data: d.data as VocabData } }));
      showEntry(entry, rect);
      pronounce(entry.word || word);
    } else {
      showEntry({ word, en: String(d.message || d.detail || "Could not fetch the meaning. Try again.") }, rect);
    }
  }, [id, showEntry]);

  /* selection in caption / transcript -> floating Meaning button */
  useEffect(() => {
    const maybe = () => {
      const sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) return;
      const n = sel.anchorNode;
      const el = n ? (n.nodeType === 1 ? (n as Element) : n.parentElement) : null;
      if (!el || !el.closest) return;
      const inCap = el.closest("[data-listen-cap]");
      const inTr = el.closest("[data-trline]");
      if (!inCap && !inTr) return;
      const text = sel.toString().replace(/\s+/g, " ").trim().replace(/^[^A-Za-z'’-]+|[^A-Za-z'’-]+$/g, "");
      if (!text || text.split(" ").length > 2) return;
      if (inCap) playerRef.current?.pause(); /* don't let the caption move on mid-read */
      const r = sel.getRangeAt(0).getBoundingClientRect();
      setMeanBtn({
        word: text,
        x: Math.max(8, Math.min(window.innerWidth - 100, r.left + r.width / 2 - 44)),
        y: Math.max(8, r.top - 44),
        rect: { left: r.left, top: r.top, width: r.width, bottom: r.bottom },
      });
    };
    const onUp = () => setTimeout(maybe, 0);
    const onDown = (e: MouseEvent) => {
      const t = e.target as Element | null;
      if (!t || !t.closest) return;
      if (!t.closest("[data-meanbtn]") && !t.closest("[data-listen-cap]") && !t.closest("[data-trline]")) setMeanBtn(null);
      if (!t.closest("[data-meaning]") && !t.closest("[data-meanbtn]") && !t.closest("[data-hlword]")) setMeaning(null);
    };
    document.addEventListener("dblclick", maybe);
    document.addEventListener("mouseup", onUp);
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("dblclick", maybe);
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  /* ---------- notes ---------- */
  const queueNoteSave = useCallback((val: string) => {
    if (noteTimer.current) clearTimeout(noteTimer.current);
    noteTimer.current = setTimeout(async () => {
      const d = await lsApi("notes_save", { id, content: val });
      if (d.ok) { setNoteSaved(true); setTimeout(() => setNoteSaved(false), 1600); }
    }, 900);
  }, [id]);
  const onNoteChange = (val: string) => { setNote(val); queueNoteSave(val); };

  const typeIntoNotes = useCallback((text: string) => {
    if (typeTimer.current) clearTimeout(typeTimer.current);
    const base = noteRef.current.trim() ? noteRef.current.replace(/\s+$/, "") + "\n\n" : "";
    let i = 0;
    const step = () => {
      i = Math.min(text.length, i + 3 + Math.floor(Math.random() * 5));
      setNote(base + text.slice(0, i));
      if (i < text.length) typeTimer.current = setTimeout(step, 12);
      else { typeTimer.current = null; queueNoteSave(base + text); }
    };
    step();
  }, [queueNoteSave]);
  useEffect(() => () => { if (typeTimer.current) clearTimeout(typeTimer.current); if (noteTimer.current) clearTimeout(noteTimer.current); }, []);

  const onNoteImage = async (f: File) => {
    setImgStatus("Reading the image…");
    try {
      const im = await imageToB64(f);
      setImgStatus("AI is writing your notes…");
      const d = await lsApi("image_note", { id, image: im.b64, mime: im.mime });
      if (d.error === "ai_locked") {
        setImgStatus("");
        setUpsell("Turning a photo into notes runs AI vision — available on a paid plan.");
        return;
      }
      if (!d.ok || !d.text) throw new Error(String(d.message || d.detail || d.error || "failed"));
      setImgStatus("");
      typeIntoNotes(String(d.text).trim());
    } catch {
      setImgStatus("Could not read that image. Try a clearer photo.");
      setTimeout(() => setImgStatus((s) => (s.startsWith("Could not") ? "" : s)), 4500);
    }
  };

  /* ---------- actions ---------- */
  const toggleLike = async () => {
    if (busyRef.current.like) return;
    busyRef.current.like = true;
    const was = liked, ct = likes;
    setLiked(!was); setLikes(was ? ct - 1 : ct + 1); /* optimistic */
    const d = await lsApi("like_toggle", { id });
    if (d.ok) { setLiked(!!d.liked); setLikes(Number(d.likes) || 0); }
    else { setLiked(was); setLikes(ct); }
    busyRef.current.like = false;
  };
  const toggleSave = async () => {
    if (busyRef.current.save) return;
    busyRef.current.save = true;
    const was = savedFlag;
    setSavedFlag(!was); /* optimistic */
    const d = await lsApi("save_toggle", { id });
    setSavedFlag(d.ok ? !!d.saved : was);
    busyRef.current.save = false;
  };
  const share = async () => {
    const url = `${location.origin}/listening/${id}`;
    const done = () => { setShareTx("Link copied"); setTimeout(() => setShareTx("Share"), 1800); };
    if (navigator.share) {
      try { await navigator.share({ title: vid?.title || "Flamona video", url }); return; }
      catch (e) { if ((e as Error)?.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); done(); } catch { /* ignore */ }
  };
  const openDictation = () => {
    if (!entitled) { setUpsell("Dictation practice with AI checking is available on a paid plan."); return; }
    playerRef.current?.pause();
    flushProgress(true);
    router.push(`/listening/dictation/${id}`);
  };
  const openDiscuss = () => {
    flushProgress(true); /* save the watch position before leaving */
    router.push(`/speaking?discuss=${encodeURIComponent(id)}`);
  };

  const removeVocab = (k: string) => {
    setSavedVocab((m) => { const c = { ...m }; delete c[k]; return c; });
    vocabApi("unlink", { clipId: id, word: k });
  };

  /* ---------- caption content ---------- */
  const capText = capLive && activeIdx >= 0 && segs[activeIdx] ? segs[activeIdx].text : "";
  useEffect(() => { setMeanBtn(null); }, [capText]); /* caption moved on: selection is stale */

  /* ================================================================ render */
  if (loadState === "error") {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="card mx-auto max-w-[560px] p-8 text-center">
          <h1 className="font-display text-[24px] font-semibold tracking-tightest">Could not load this video</h1>
          <p className="mt-2 text-[14px] text-ink-3 font-light">Please go back and try again.</p>
          <Link href="/listening" className="btn btn-primary mt-5">Back to Listening</Link>
        </div>
      </main>
    );
  }

  const vocabKeys = Object.keys(savedVocab);

  return (
    <main className="wrap py-6 lg:py-8" style={{ "--w": "1400px" } as React.CSSProperties}>
      {/* top bar — pinned while the page scrolls */}
      <div className="sticky top-0 z-30 -mt-6 lg:-mt-8 mx-[calc(50%-50vw)] flex flex-wrap items-center gap-3 border-b border-line px-4 lg:px-8 py-2.5 mb-1"
        style={{ background: "color-mix(in srgb, var(--paper) 88%, transparent)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
        <Link href="/listening" className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[14px] font-medium text-ink transition-colors hover:bg-paper-2">
          <ChevronLeft size={16} /> Back to Listening
        </Link>
        <span className="hidden h-[22px] w-px flex-none bg-line sm:block" />
        <span className="hidden font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-3 sm:block">Listening practice</span>
        <span className="ml-auto flex items-center gap-2">
          <span className="pill">{vid?.level || "Intermediate"}</span>
          {!!vid?.duration_secs && <span className="pill">{fmtLong(vid.duration_secs)}</span>}
          <button
            onClick={togglePanel}
            title="Show / hide panel"
            aria-label="Show or hide the side panel"
            className={`grid h-[34px] w-[34px] place-items-center rounded-[10px] border transition-colors ${panelOff ? "border-ink bg-ink text-inv" : "border-line text-ink-2 hover:bg-paper-2 hover:text-ink"}`}
          >
            <PanelLeft size={16} />
          </button>
        </span>
      </div>

      <div className={`mt-5 grid gap-6 ${panelOff ? "" : "lg:grid-cols-[minmax(0,1fr)_380px]"}`}>
        {/* ============ STAGE ============ */}
        <div className="min-w-0">
          {loadState === "loading" || !vid ? (
            <div className="w-full animate-pulse rounded-lg bg-paper-2" style={{ aspectRatio: "16 / 9" }} />
          ) : (
            <PlayerFrame
              ref={playerRef}
              source={vid.source}
              ytId={vid.video_id}
              videoUrl={vid.video_url}
              fallbackDuration={vid.duration_secs || 0}
              resume={resume}
              caption={capText ? renderHl(capText) : null}
              locked={quizLocked}
              onPlayingChange={(p) => { playingRef.current = p; }}
              onEnded={() => flushProgress(true)}
              onLineNav={segs.length ? onLineNav : undefined}
            />
          )}

          <div className="pt-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-[21px] font-semibold tracking-tightest">{vid?.title || "Loading…"}</h2>
              {vid?.source === "youtube" && vid.video_id && (
                <a
                  href={`https://www.youtube.com/watch?v=${vid.video_id}`}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex flex-none items-center gap-1.5 rounded-full border border-line-strong px-3 py-1 text-[12px] font-semibold text-ink-2 transition-colors hover:border-ink hover:bg-paper-2 hover:text-ink"
                >
                  Source ↗
                </a>
              )}
            </div>

            {/* actions */}
            <div className="mt-3 flex flex-nowrap items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
              <ActBtn on={liked} onClick={toggleLike} label="Like this video">
                ♥ <span>Like</span>{likes > 0 && <span className="font-mono text-[12px]">{likes}</span>}
              </ActBtn>
              <ActBtn on={savedFlag} onClick={toggleSave} label="Save this video">
                <Bookmark size={14} /> <span>{savedFlag ? "Saved" : "Save"}</span>
              </ActBtn>
              <ActBtn onClick={share} label="Share this video">
                <span>{shareTx}</span>
              </ActBtn>
              <ActBtn onClick={openDictation} label="Transcript practice — dictation with this video's audio">
                <FileText size={14} /> <span>Transcript</span>
              </ActBtn>
              <ActBtn onClick={openDiscuss} label="Discuss this video with AI">
                <MessageCircle size={14} /> <span>Discuss</span>
              </ActBtn>
              <button
                onClick={() => setPracticeOpen(true)}
                className="inline-flex flex-none items-center gap-1.5 rounded-full border border-ink bg-ink px-4 py-2 text-[13px] font-semibold text-inv transition-transform active:scale-95"
                aria-label="Practice this video"
              >
                <Check size={14} /> <span className="hidden sm:inline">Done — practice &amp; earn XP</span><span className="sm:hidden">Practice</span>
              </button>
            </div>

            {vid?.description && <p className="mt-3 max-w-[70ch] text-[13.5px] leading-relaxed text-ink-3 font-light">{vid.description}</p>}

            {/* AI description built from the transcript */}
            {(sumLoading || summary) && (
              <div className="card mt-4 max-w-[720px] p-5">
                <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[.14em] text-ink-3">
                  <FileText size={12} /> Description
                </div>
                {summary ? (
                  <p className="max-w-[75ch] text-[14px] leading-[1.75] text-ink-2 font-light">{summary}</p>
                ) : (
                  <span className="inline-flex items-center gap-2 text-[13.5px] text-ink-3">
                    <span className="h-[7px] w-[7px] flex-none animate-pulse rounded-full bg-ink" />Writing the description…
                  </span>
                )}
              </div>
            )}

            {/* comprehension quiz */}
            {loadState === "ready" && (
              <QuizCard
                videoId={id}
                onLock={(on) => {
                  setQuizLocked(on);
                  if (on) playerRef.current?.pause();
                }}
              />
            )}
          </div>
        </div>

        {/* ============ RIGHT PANEL ============ */}
        {!panelOff && (
          <aside className="relative flex min-h-[420px] flex-col overflow-hidden rounded-lg border border-line bg-surface lg:sticky lg:top-6 lg:h-[calc(100vh-90px)]">
            <div className="flex flex-none gap-1 border-b border-line p-3">
              {(["transcript", "notes", "vocab"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 rounded-[10px] py-2 text-[13.5px] font-semibold transition-colors ${tab === t ? "bg-ink text-inv" : "text-ink-2 hover:bg-paper-2 hover:text-ink"}`}
                >
                  {t === "transcript" ? "Transcript" : t === "notes" ? "Notes" : `Vocab${vocabKeys.length ? ` (${vocabKeys.length})` : ""}`}
                </button>
              ))}
            </div>

            {/* --- transcript --- */}
            {tab === "transcript" && (
              <>
                <div
                  ref={listRef}
                  className="relative min-h-0 flex-1 overflow-y-auto px-3 py-3.5 pb-6"
                  onWheel={() => { scrollHold.current = Date.now() + 3500; }}
                  onTouchMove={() => { scrollHold.current = Date.now() + 3500; }}
                >
                  {segs.length ? (
                    segs.map((s, i) => (
                      <div
                        key={i}
                        data-i={i}
                        data-trline
                        onClick={() => {
                          const sel = window.getSelection();
                          if (sel && !sel.isCollapsed) return; /* selecting a word, not seeking */
                          playerRef.current?.seek(Math.max(0, s.t - 0.2), true);
                        }}
                        className={`grid cursor-pointer grid-cols-[46px_1fr] gap-2.5 rounded-[11px] px-2.5 py-2 transition-colors ${i === activeIdx ? "bg-paper-2" : "hover:bg-paper-2"}`}
                      >
                        <span className={`pt-[3px] font-mono text-[10.5px] ${i === activeIdx ? "text-ink" : "text-ink-4"}`}>{fmtT(s.t)}</span>
                        <span className={`text-[14px] leading-relaxed ${i === activeIdx ? "font-medium text-ink" : "text-ink-2"}`}>{renderHl(s.text)}</span>
                      </div>
                    ))
                  ) : trStatus === "pending" ? (
                    <div className="px-4 py-8 text-center text-[13.5px] leading-relaxed text-ink-3">
                      <h4 className="mb-1.5 font-display text-[16.5px] text-ink">
                        {trBusy ? "Please wait, it is already being generated" : "Generating transcript…"}
                      </h4>
                      {trBusy
                        ? "Another learner started this transcript just now. It is built once and shared with everyone — it will appear here automatically."
                        : "This runs once per video and is saved for everyone. It can take a minute for long videos."}
                      <div className="mt-5 flex flex-col gap-3.5">
                        {Array.from({ length: 8 }).map((_, i) => (
                          <i key={i} className="block h-3 animate-pulse rounded-md bg-paper-2" style={{ width: `${[100, 82, 64, 90, 76, 100, 82, 64][i]}%` }} />
                        ))}
                      </div>
                    </div>
                  ) : trStatus === "failed" ? (
                    <div className="px-4 py-10 text-center text-[13.5px] leading-relaxed text-ink-3">
                      <h4 className="mb-1.5 font-display text-[16.5px] text-ink">Transcript unavailable</h4>
                      {prettyTrError(vid?.transcript_error)}
                      <div className="mt-4"><button className="btn btn-primary btn-sm" onClick={generateTranscript}>Try again</button></div>
                    </div>
                  ) : (
                    <div className="px-4 py-10 text-center text-[13.5px] leading-relaxed text-ink-3">
                      <h4 className="mb-1.5 font-display text-[16.5px] text-ink">No transcript yet</h4>
                      It will be generated automatically{vid?.source === "upload" ? " with speech-to-text" : " from the video's captions"} and time-synced to the video.
                      <div className="mt-4"><button className="btn btn-primary btn-sm" onClick={generateTranscript}>Generate transcript</button></div>
                    </div>
                  )}
                </div>
                <div className="flex flex-none items-center gap-2.5 border-t border-line px-3.5 py-2.5">
                  <button
                    onClick={() => setFollow((f) => !f)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${follow ? "border-ink bg-ink text-inv" : "border-line-strong bg-paper text-ink-2"}`}
                  >
                    ↓ Auto-scroll
                  </button>
                </div>
              </>
            )}

            {/* --- notes --- */}
            {tab === "notes" && (
              <>
                <div className="flex flex-none items-center gap-2.5 px-4 pt-3">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line-strong bg-paper px-3.5 py-1.5 text-[12.5px] font-semibold text-ink transition-colors hover:border-ink hover:bg-paper-2">
                    <ImageIc size={14} /> Image → notes
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => {
                        const f = e.target.files && e.target.files[0];
                        e.target.value = "";
                        if (f) onNoteImage(f);
                      }}
                    />
                  </label>
                  {imgStatus && (
                    <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-3">
                      {!imgStatus.startsWith("Could not") && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ink" />}
                      {imgStatus}
                    </span>
                  )}
                </div>
                <div className="flex min-h-0 flex-1 p-4">
                  <textarea
                    value={note}
                    onChange={(e) => onNoteChange(e.target.value)}
                    placeholder="Take notes while you watch. Key words, new phrases, anything worth keeping. Saved automatically."
                    className="w-full flex-1 resize-none rounded-xl border border-line bg-paper p-4 text-[14px] leading-relaxed text-ink outline-none transition-colors focus:border-ink"
                  />
                </div>
                <div className="flex flex-none items-center justify-between border-t border-line px-4 py-2.5 font-mono text-[10.5px] tracking-wide text-ink-4">
                  <span>Notes are private to you</span>
                  <span className={`inline-flex items-center gap-1.5 transition-opacity ${noteSaved ? "opacity-100" : "opacity-0"}`}><Check size={12} />Saved</span>
                </div>
              </>
            )}

            {/* --- vocab --- */}
            {tab === "vocab" && (
              <div className="min-h-0 flex-1 overflow-y-auto p-3">
                {!vocabKeys.length ? (
                  <div className="px-4 py-10 text-center text-[13.5px] leading-relaxed text-ink-3">
                    <h4 className="mb-1.5 font-display text-[16.5px] text-ink">No words yet</h4>
                    Double-click or select a word in the caption or transcript, then press <b className="text-ink">Meaning</b>.
                    Every word you look up is saved here and stays highlighted in this video — only for you.
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {vocabKeys.map((k) => {
                      const e2 = savedVocab[k];
                      const d = e2.data || {};
                      const sense = (Array.isArray(d.senses) && d.senses[0]) || { en: d.en, uz: d.uz };
                      return (
                        <div
                          key={k}
                          data-hlword
                          className="cursor-pointer rounded-xl border-l-4 border border-line border-l-ink-4 px-3 py-2.5 transition-colors hover:border-line-strong hover:bg-paper-2"
                          onClick={(e) => {
                            if ((e.target as Element).closest("button")) return;
                            showEntry({ word: e2.display, ...d }, (e.currentTarget as HTMLElement).getBoundingClientRect());
                          }}
                        >
                          <div className="flex items-center gap-2">
                            <b className="font-display text-[15.5px] tracking-tight">{e2.display || k}</b>
                            {d.pron && <span className="font-mono text-[11.5px] text-ink-3">{d.pron}</span>}
                            <button
                              className="speak !h-[22px] !w-[22px]"
                              aria-label="Listen"
                              onClick={(e) => { e.stopPropagation(); pronounce(e2.display || k); }}
                            >
                              <SpeakerIc size={11} />
                            </button>
                            <button
                              className="ml-auto rounded-md px-1.5 py-0.5 text-[13px] text-ink-4 transition-colors hover:bg-paper-2 hover:text-bad"
                              title="Remove"
                              aria-label="Remove"
                              onClick={(e) => { e.stopPropagation(); removeVocab(k); }}
                            >
                              ✕
                            </button>
                          </div>
                          {sense?.uz && <div className="mt-1 text-[13.5px] leading-snug text-ink">{sense.uz}</div>}
                          {sense?.en && <div className="mt-0.5 text-[12.5px] leading-snug text-ink-3">{sense.en}</div>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* quiz lock over the transcript pane */}
            {quizLocked && (
              <div
                className="absolute inset-0 z-[8] grid place-items-center"
                style={{ background: "color-mix(in srgb, var(--paper) 45%, transparent)", backdropFilter: "blur(16px) saturate(.75)", WebkitBackdropFilter: "blur(16px) saturate(.75)" }}
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-[.14em] text-ink">Locked during the quiz</span>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* floating Meaning button */}
      {meanBtn && (
        <button
          data-meanbtn
          className="fixed z-30 inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-[12.5px] font-semibold text-inv shadow-lift"
          style={{ left: meanBtn.x, top: meanBtn.y }}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            const w = meanBtn.word, rc = meanBtn.rect;
            setMeanBtn(null);
            try { window.getSelection()?.removeAllRanges(); } catch { /* ignore */ }
            lookupWord(w, rc);
          }}
        >
          Meaning
        </button>
      )}

      {/* meaning popup */}
      {meaning && (
        <div
          data-meaning
          className="card fixed z-30 w-[min(360px,92vw)] p-4 shadow-lift"
          style={{ left: meaning.x, top: meaning.y }}
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="font-display text-[22px] font-semibold tracking-tight">{meaning.data.word || ""}</span>
            {meaning.data.pron && <span className="font-mono text-[13px] text-ink-3">{meaning.data.pron}</span>}
            {!meaning.loading && (
              <button className="speak !h-[30px] !w-[30px]" aria-label="Listen" onClick={() => pronounce(meaning.data.word || "")}>
                <SpeakerIc size={13} />
              </button>
            )}
            <button className="ml-auto text-[18px] leading-none text-ink-2 hover:text-ink" aria-label="Close" onClick={() => setMeaning(null)}>
              <X size={16} />
            </button>
          </div>
          {meaning.loading ? (
            <div className="mt-2 text-[14px] text-ink-2">Looking it up…</div>
          ) : (
            <>
              {meaning.data.base && nlow(meaning.data.base) !== nlow(meaning.data.word) && (
                <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-paper-2 px-2.5 py-1 text-[12.5px] text-ink-2">
                  Base form: <b className="text-ink">{meaning.data.base}</b>
                  <button className="speak !h-[22px] !w-[22px]" aria-label="Listen" onClick={() => pronounce(meaning.data.base || "")}>
                    <SpeakerIc size={11} />
                  </button>
                </div>
              )}
              <div className="mt-2.5 flex flex-col gap-2">
                {((Array.isArray(meaning.data.senses) && meaning.data.senses.length
                  ? meaning.data.senses
                  : [{ pos: meaning.data.pos, en: meaning.data.en, uz: meaning.data.uz }])).map((s, i, arr) => (
                  <div key={i} className="flex gap-2.5">
                    {arr.length > 1 && (
                      <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-ink font-mono text-[11px] font-bold text-inv">{i + 1}</span>
                    )}
                    <div className="min-w-0">
                      {s.pos && <span className="chip mr-1.5">{s.pos}</span>}
                      {s.en && <span className="text-[14.5px] leading-snug text-ink">{s.en}</span>}
                      {s.uz && <div className="mt-0.5 text-[13.5px] leading-snug text-ink-2">{s.uz}</div>}
                    </div>
                  </div>
                ))}
              </div>
              {Array.isArray(meaning.data.examples) && meaning.data.examples.filter(Boolean).length > 0 && (
                <div className="mt-2.5 border-t border-line pt-2.5 text-[13.5px] leading-relaxed text-ink-2">
                  {meaning.data.examples.filter(Boolean).map((ex, i) => <div key={i}>• {ex}</div>)}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* practice test (Part 1 / 2 / 3) */}
      <PracticeTestModal videoId={id} open={practiceOpen} onClose={() => setPracticeOpen(false)} />

      {/* pro upsell */}
      {upsell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-6" onClick={() => setUpsell("")}>
          <div className="card w-full max-w-[380px] p-7 text-center" onClick={(e) => e.stopPropagation()}>
            <h2 className="font-display text-[22px] font-semibold tracking-tightest">Pro feature</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2 font-light">{upsell}</p>
            <div className="mt-5 flex justify-center gap-2.5">
              <Link href="/pricing" className="btn btn-primary">Upgrade</Link>
              <button className="btn btn-ghost" onClick={() => setUpsell("")}>Close</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function ActBtn({ on, onClick, label, children }: { on?: boolean; onClick: () => void; label: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex flex-none items-center gap-1.5 rounded-full border px-4 py-2 text-[13px] font-semibold transition-all active:scale-95
        ${on ? "border-ink bg-ink text-inv" : "border-line-strong bg-paper text-ink-2 hover:border-ink hover:bg-paper-2 hover:text-ink"}`}
    >
      {children}
    </button>
  );
}
