"use client";
/* ============================================================
   Article reader — ported from legacy articles.html reading mode.
   Select text → Highlight / Meaning; tap a highlight → Remove;
   looked-up words get underlined and collect into the vocab panel;
   Listen = server audio (article_tts) with browser-TTS fallback;
   reading timer, text-size/font settings, reading-position resume,
   copy protection with account strikes, Done → practice window.
   ============================================================ */
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useVocab } from "@/lib/store";
import { say as pronounce } from "@/lib/tts";
import {
  Article, VocabEntry, TaskKind, ReadPos,
  loadHL, saveHL, normHL, loadPosStore, savePosStore,
  buildBodyHtml, nlow, fmtClock, toast, artApi, vocApi,
  fetchArticleAudio, loadCloudReading, doCloudSave, markReadToday,
  K, HL_COLORS, FS_STEPS, R_FONTS, TIMER_PRESETS,
} from "@/lib/articles";
import { Speaker as SpeakerI, Settings as SettingsI } from "@/components/Icons";
import PracticePanel from "./PracticePanel";

const lsGet = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k: string, v: string): void => { try { localStorage.setItem(k, v); } catch {} };

/* body content styles (the body is rendered imperatively, so its inner
   elements are styled here rather than with Tailwind classes) */
const READER_CSS = `
.art-rbody { font-family: var(--r-font, inherit); }
.art-rbody p { font-size: var(--r-fs, 17.5px); line-height: 1.78; color: var(--ink); margin: 0 0 20px; text-align: justify; text-justify: inter-word; overflow-wrap: break-word; }
.art-rbody h2 { font-family: var(--font-display), Georgia, serif; font-size: 25px; font-weight: 600; margin: 34px 0 12px; letter-spacing: -.02em; }
.art-rbody .r-tip { border-left: 3px solid var(--ink); background: var(--paper-2); border-radius: 0 12px 12px 0; padding: 16px 20px; margin: 24px 0; font-size: 15px; line-height: 1.65; color: var(--ink-2); }
.art-rbody .r-img { display: block; width: 100%; height: auto; border-radius: 14px; margin: 24px 0; border: 1px solid var(--line); }
.art-rbody mark.hl { color: #2a2417; border-radius: 3px; padding: 0 2px; cursor: pointer; box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.art-rbody .vocab-word { border-bottom: 2px solid var(--ink-3); cursor: pointer; transition: background .12s; }
.art-rbody .vocab-word:hover { background: var(--paper-3); }
.art-flbtn { position: absolute; z-index: 30; display: inline-flex; align-items: center; gap: 6px; background: var(--ink); color: var(--inv); border: none; border-radius: 100px; padding: 8px 14px; font-size: 12.5px; font-weight: 600; cursor: pointer; box-shadow: 0 18px 40px -18px rgba(0,0,0,.45); }
@media (min-width: 1024px) { .art-split-pad { padding-right: min(460px, 44vw); } }
@media (max-width: 720px) { .art-rbody p { text-align: left; text-justify: auto; hyphens: auto; } }
.art-tools::-webkit-scrollbar { display: none; }
.art-fab { position: fixed; left: 16px; bottom: 22px; z-index: 46; }
.art-fab-btn { width: 50px; height: 50px; border-radius: 50%; border: 1.5px solid var(--ink); background: var(--surface); color: var(--ink); display: grid; place-items: center; cursor: pointer; box-shadow: 0 4px 0 var(--ink); }
.art-fab-btn:active { transform: translateY(2px); box-shadow: 0 2px 0 var(--ink); }
.art-fab-btn.live { background: var(--ink); color: var(--inv); }
.art-fab-dim { position: fixed; inset: 0; background: rgba(0,0,0,.35); z-index: -1; }
.art-fab-panel { position: absolute; left: 0; bottom: 62px; width: min(300px, calc(100vw - 32px)); max-height: min(70vh, 480px); overflow-y: auto; animation: fabIn .25s var(--ease) both; }
@keyframes fabIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
`;

interface Rect { left: number; top: number; bottom: number; width: number }
const rectOf = (r: DOMRect | Rect | null): Rect | null =>
  r ? { left: r.left, top: r.top, bottom: r.bottom, width: r.width } : null;

interface MeaningState { entry: VocabEntry; sticky: boolean; rect: Rect | null; loading?: boolean }

/* ---- DOM helpers ported from legacy ---- */
function highlightInEl(el: Element, text: string, color: string): boolean {
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
  let node: Node | null;
  while ((node = walker.nextNode())) {
    const val = node.nodeValue || "";
    const idx = val.indexOf(text);
    if (idx >= 0) {
      try {
        const range = document.createRange();
        range.setStart(node, idx);
        range.setEnd(node, idx + text.length);
        const mark = document.createElement("mark");
        mark.className = "hl";
        mark.style.background = color;
        range.surroundContents(mark);
        return true;
      } catch { return false; }
    }
  }
  return false;
}
function wrapVocab(root: HTMLElement, term: string, key: string): void {
  const t = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const src = "(^|[^A-Za-z])(" + t + ")(?![A-Za-z])";
  root.querySelectorAll("p, h2, .r-tip").forEach((bl) => {
    const walker = document.createTreeWalker(bl, NodeFilter.SHOW_TEXT, null);
    const nodes: Text[] = [];
    let n: Node | null;
    while ((n = walker.nextNode())) {
      const p = n.parentNode as HTMLElement | null;
      if (p && p.closest && p.closest(".vocab-word")) continue;
      nodes.push(n as Text);
    }
    for (const node of nodes) {
      const rx = new RegExp(src, "gi");
      const hits: [number, number][] = [];
      let m: RegExpExecArray | null;
      const val = node.nodeValue || "";
      while ((m = rx.exec(val)) !== null) {
        const start = m.index + m[1].length;
        hits.push([start, start + m[2].length]);
        if (rx.lastIndex === m.index) rx.lastIndex++;
      }
      for (let i = hits.length - 1; i >= 0; i--) {
        try {
          const range = document.createRange();
          range.setStart(node, hits[i][0]);
          range.setEnd(node, hits[i][1]);
          const span = document.createElement("span");
          span.className = "vocab-word";
          span.dataset.vk = key;
          span.style.borderBottomColor = vividColor(key);
          range.surroundContents(span);
        } catch {}
      }
    }
  });
}

/* every looked-up word gets its own bright underline — deterministic per word */
const VIVID = ["#E11D48","#F59E0B","#10B981","#3B82F6","#8B5CF6","#EC4899","#14B8A6","#F97316","#84CC16","#06B6D4"];
function vividColor(k: string): string {
  let h = 0;
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0;
  return VIVID[h % VIVID.length];
}

const sensesOf = (d: VocabEntry): { pos?: string; en?: string; uz?: string }[] =>
  Array.isArray(d.senses) && d.senses.length ? d.senses : [{ pos: d.pos, en: d.en, uz: d.uz }];

interface ReaderProps {
  article: Article;
  articles: Article[];
  uid: string;
  ai: boolean;
  liked0: boolean;
  saved0: boolean;
  likeCount0: number;
  banned0: boolean;
  resume: boolean;
}

export default function Reader({ article, articles, uid, ai, liked0, saved0, likeCount0, banned0, resume }: ReaderProps) {
  const router = useRouter();
  const v = useVocab();

  const contRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const progRef = useRef<HTMLDivElement | null>(null);
  const meanRef = useRef<HTMLDivElement | null>(null);
  const setWrapRef = useRef<HTMLDivElement | null>(null);
  const timerWrapRef = useRef<HTMLDivElement | null>(null);
  const [fabOpen, setFabOpen] = useState(false);

  /* social */
  const [liked, setLiked] = useState(liked0);
  const [saved, setSaved] = useState(saved0);
  const [likeCount, setLikeCount] = useState(likeCount0);
  useEffect(() => { setLiked(liked0); setSaved(saved0); setLikeCount(likeCount0); }, [liked0, saved0, likeCount0]);

  /* vocab + meaning */
  const [vocab, setVocab] = useState<Record<string, VocabEntry>>({});
  const vocabRef = useRef(vocab);
  vocabRef.current = vocab;
  const [vocabOpen, setVocabOpen] = useState(false);
  const [meaning, setMeaning] = useState<MeaningState | null>(null);
  const meaningStickyRef = useRef(false);
  const meaningTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* selection + highlights */
  const [selBtns, setSelBtns] = useState<{ text: string; x: number; y: number; canMean: boolean; rect: Rect } | null>(null);
  const [delBtn, setDelBtn] = useState<{ text: string; x: number; y: number } | null>(null);
  const [hlColor, setHlColor] = useState(HL_COLORS[0]);
  const [hlVersion, setHlVersion] = useState(0);

  /* reader prefs */
  const [fsIdx, setFsIdx] = useState(2);
  const [fontKey, setFontKey] = useState("serif");
  const [settingsOpen, setSettingsOpen] = useState(false);

  /* tts */
  const [ttsState, setTtsStateS] = useState<"off" | "loading" | "play" | "pause">("off");
  const [ttsRate, setTtsRateS] = useState(1);
  const tts = useRef({ state: "off", gen: 0, queue: [] as string[], idx: 0, audio: null as HTMLAudioElement | null, url: "", rate: 1 });

  /* timer */
  const timer = useRef({ mode: "up" as "up" | "down", min: 10, run: false, elapsed: 0, remain: 0, done: false, int: null as ReturnType<typeof setInterval> | null });
  const [timerView, setTimerView] = useState({ txt: "0:00", done: false, run: true, mode: "up" as "up" | "down", min: 10 });
  const [timerOpen, setTimerOpen] = useState(false);
  const [customMin, setCustomMin] = useState("");

  /* practice */
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [practiceMin, setPracticeMin] = useState(false);
  const [split, setSplit] = useState(false);

  /* protection */
  const [banOver, setBanOver] = useState(banned0);
  useEffect(() => { setBanOver(banned0); }, [banned0]);
  const [copyWarn, setCopyWarn] = useState<{ s: number; lim: number } | null>(null);
  const [shield, setShield] = useState(false);
  const strikesRef = useRef(0);

  /* fullscreen */
  const [fs, setFs] = useState(false);

  /* reading position */
  const posRef = useRef<Record<string, ReadPos>>({});
  const posDirty = useRef(false);
  const posTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savePosNow = () => { if (!posDirty.current) return; posDirty.current = false; savePosStore(uid, posRef.current); };
  const trackReadPos = (pct: number) => {
    const r = posRef.current[article.id] || (posRef.current[article.id] = { p: 0, y: 0, t: 0 });
    if (pct > r.p) r.p = pct;
    r.y = window.scrollY;
    r.t = Date.now();
    posDirty.current = true;
    if (!posTimer.current) posTimer.current = setTimeout(() => { posTimer.current = null; savePosNow(); }, 1200);
  };

  /* ================= meaning popover helpers ================= */
  const showMeaning = (entry: VocabEntry, sticky: boolean, rect: Rect | null, loading = false) => {
    if (meaningTimer.current) clearTimeout(meaningTimer.current);
    meaningStickyRef.current = sticky;
    setMeaning({ entry, sticky, rect, loading });
  };
  const hideMeaning = () => { meaningStickyRef.current = false; setMeaning(null); };
  const hideMeaningSoon = () => {
    if (meaningTimer.current) clearTimeout(meaningTimer.current);
    meaningTimer.current = setTimeout(() => { if (!meaningStickyRef.current) setMeaning(null); }, 250);
  };

  const lookupWord = async (word: string, rect: Rect | null) => {
    const w = nlow(word);
    if (!w) return;
    if (w.split(" ").length > 2) { showMeaning({ word, en: "Please select at most two words." }, true, rect); return; }
    const cached = vocabRef.current[w];
    if (cached) { showMeaning(cached, true, rect); pronounce(cached.word); return; }
    showMeaning({ word }, true, rect, true);
    const d = await vocApi("lookup", { word, articleId: article.id });
    if (d && d.ok && d.data) {
      const entry: VocabEntry = { ...(d.data as VocabEntry), word: String(d.word || word) };
      setVocab((vv) => ({ ...vv, [w]: entry }));
      showMeaning(entry, true, rect);
      setVocabOpen(true);
      pronounce(entry.word);
    } else {
      const msg = String((d && (d.message || d.detail)) || "Could not fetch the meaning. Try again.");
      showMeaning({ word, en: msg }, true, rect);
    }
  };

  const deleteVocab = (key: string) => {
    if (!vocabRef.current[key]) return;
    setVocab((vv) => { const n = { ...vv }; delete n[key]; return n; });
    hideMeaning();
    void vocApi("unlink", { word: key, articleId: article.id });
  };

  /* ================= body render + highlights + underlines ================= */
  const renderBodyDom = () => {
    const el = bodyRef.current;
    if (!el) return;
    el.innerHTML = buildBodyHtml(article);
    (loadHL(uid)[article.id] || []).forEach((item) => {
      const h = normHL(item);
      const blocks = el.children;
      for (let i = 0; i < blocks.length; i++) { if (highlightInEl(blocks[i], h.t, h.c)) break; }
    });
    Object.keys(vocabRef.current).forEach((k) => wrapVocab(el, vocabRef.current[k].word || k, k));
  };
  useEffect(() => {
    renderBodyDom();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article.id, hlVersion, vocab]);

  /* ================= boot: prefs, vocab, cloud, resume, timer ================= */
  useEffect(() => {
    /* prefs */
    const s = parseInt(lsGet(K(uid, "vw_art_fs")) || "", 10);
    if (s >= 0 && s < FS_STEPS.length) setFsIdx(s);
    const f = lsGet(K(uid, "vw_art_font"));
    if (f && R_FONTS.some((x) => x.k === f)) setFontKey(f);
    const c = lsGet(K(uid, "vw_art_hl_color"));
    if (c) setHlColor(c);
    const r = parseFloat(lsGet("vw_art_tts_rate") || "");
    if (r >= 0.5 && r <= 2) { tts.current.rate = r; setTtsRateS(r); }
    /* reading position + resume */
    posRef.current = loadPosStore(uid);
    const rp = posRef.current[article.id];
    if (resume && rp && rp.p > 3 && rp.p < 96 && rp.y > 120) {
      window.scrollTo({ top: 0 });
      setTimeout(() => { window.scrollTo({ top: rp.y }); toast("Resumed where you left off — " + Math.round(rp.p) + "%"); }, 120);
    } else {
      window.scrollTo({ top: 0 });
    }
    /* timer prefs + start */
    const m = lsGet("vw_art_tmode");
    if (m === "up" || m === "down") timer.current.mode = m;
    const mn = parseInt(lsGet("vw_art_tmin") || "", 10);
    if (mn >= 1 && mn <= 180) timer.current.min = mn;
    startTimer();
    /* warm speech voices */
    try { window.speechSynthesis?.getVoices(); } catch {}
    return () => {
      savePosNow();
      void doCloudSave(uid);
      ttsStop();
      const t = timer.current;
      if (t.int) clearInterval(t.int);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      const d = await vocApi("list", { articleId: article.id });
      if (!alive || !d || !d.ok || !Array.isArray(d.words)) return;
      const map: Record<string, VocabEntry> = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (d.words as any[]).forEach((w) => { map[nlow(w.word)] = { ...(w.data || {}), word: String(w.word) }; });
      setVocab(map);
    })();
    (async () => {
      const r = await loadCloudReading(uid);
      if (alive && r.hlChanged) setHlVersion((n) => n + 1);
    })();
    return () => { alive = false; };
  }, [article.id, uid]);

  /* ================= scroll progress ================= */
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      const pct = h > 60 ? Math.min(100, (window.scrollY / h) * 100) : 100;
      if (progRef.current) progRef.current.style.width = (h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0) + "%";
      trackReadPos(pct);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    const onHide = () => { if (document.hidden) { savePosNow(); void doCloudSave(uid); } };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("beforeunload", savePosNow);
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("beforeunload", savePosNow);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [article.id]);

  /* ================= selection → Highlight / Meaning buttons ================= */
  useEffect(() => {
    const onSelect = () => {
      const sel = window.getSelection();
      const body = bodyRef.current, cont = contRef.current;
      if (!sel || sel.isCollapsed || !sel.rangeCount || !body || !cont) { setSelBtns(null); return; }
      const text = sel.toString().replace(/\s+/g, " ").trim();
      const anchor = sel.anchorNode;
      const host = anchor && (anchor.nodeType === 3 ? anchor.parentNode : anchor);
      if (text.length < 2 || !host || !body.contains(host as Node)) { setSelBtns(null); return; }
      const hostEl = host as HTMLElement;
      if (hostEl.closest && hostEl.closest("mark.hl")) { setSelBtns(null); return; }
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      const cr = cont.getBoundingClientRect();
      setDelBtn(null);
      setSelBtns({
        text,
        x: rect.left - cr.left + rect.width / 2,
        y: rect.top - cr.top - 46,
        canMean: text.split(" ").length <= 2,
        rect: rectOf(rect) as Rect,
      });
    };
    const h = () => setTimeout(onSelect, 10);
    document.addEventListener("mouseup", h);
    document.addEventListener("touchend", h);
    const onDown = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest || (!t.closest(".art-delbtn") && !t.closest("mark.hl"))) setDelBtn(null);
    };
    document.addEventListener("mousedown", onDown);
    return () => {
      document.removeEventListener("mouseup", h);
      document.removeEventListener("touchend", h);
      document.removeEventListener("mousedown", onDown);
    };
  }, []);

  const doHighlight = () => {
    if (!selBtns) return;
    const store = loadHL(uid);
    const arr = (store[article.id] = store[article.id] || []);
    if (!arr.some((x) => normHL(x).t === selBtns.text)) arr.push({ t: selBtns.text, c: hlColor });
    saveHL(uid, store, article.id);
    try { window.getSelection()?.removeAllRanges(); } catch {}
    setSelBtns(null);
    setHlVersion((n) => n + 1);
  };
  const doMeaning = () => {
    const s = selBtns;
    setSelBtns(null);
    try { window.getSelection()?.removeAllRanges(); } catch {}
    if (s) void lookupWord(s.text, s.rect);
  };
  const doDelete = () => {
    if (!delBtn) { setDelBtn(null); return; }
    const store = loadHL(uid);
    const arr = store[article.id] || [];
    const i = arr.findIndex((x) => normHL(x).t === delBtn.text);
    if (i >= 0) arr.splice(i, 1);
    if (!arr.length) delete store[article.id];
    saveHL(uid, store, article.id);
    setDelBtn(null);
    setHlVersion((n) => n + 1);
  };

  /* body click / hover delegation (vocab words + highlight marks) */
  const onBodyClick = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    if (!t.closest) return;
    const vw = t.closest(".vocab-word") as HTMLElement | null;
    if (vw) {
      e.stopPropagation();
      const d = vocabRef.current[vw.dataset.vk || ""];
      if (d) { showMeaning(d, true, rectOf(vw.getBoundingClientRect())); pronounce(d.word); }
      return;
    }
    const m = t.closest("mark.hl") as HTMLElement | null;
    if (m && contRef.current) {
      e.stopPropagation();
      setSelBtns(null);
      const rect = m.getBoundingClientRect();
      const cr = contRef.current.getBoundingClientRect();
      setDelBtn({ text: m.textContent || "", x: rect.left - cr.left + rect.width / 2 - 66, y: rect.top - cr.top - 46 });
    }
  };
  const onBodyOver = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    const vw = t.closest && (t.closest(".vocab-word") as HTMLElement | null);
    if (!vw) return;
    const d = vocabRef.current[vw.dataset.vk || ""];
    if (d && !meaningStickyRef.current) showMeaning(d, false, rectOf(vw.getBoundingClientRect()));
  };
  const onBodyOut = (e: React.MouseEvent) => {
    const t = e.target as HTMLElement;
    if (!(t.closest && t.closest(".vocab-word"))) return;
    if (!meaningStickyRef.current) hideMeaningSoon();
  };

  /* meaning popover position (inside the article container, above/below the word) */
  useLayoutEffect(() => {
    const el = meanRef.current, cont = contRef.current;
    if (!el || !cont || !meaning) return;
    const w = el.offsetWidth || 340, h = el.offsetHeight || 120;
    const cr = cont.getBoundingClientRect();
    let left: number, top: number;
    const r = meaning.rect;
    if (r) {
      left = r.left - cr.left + r.width / 2 - w / 2;
      top = r.top - cr.top - h - 12;
      if (r.top - h - 12 < 70) top = r.bottom - cr.top + 12;
    } else {
      left = (cr.width - w) / 2;
      top = -cr.top + 80;
    }
    el.style.left = Math.max(0, Math.min(cr.width - w, left)) + "px";
    el.style.top = Math.max(0, top) + "px";
  }, [meaning]);

  /* ================= TTS (server audio → browser fallback) ================= */
  function setTtsState(s: "off" | "loading" | "play" | "pause") { tts.current.state = s; setTtsStateS(s); }
  function stopAudioEl() {
    const t = tts.current;
    if (t.audio) { try { t.audio.pause(); t.audio.removeAttribute("src"); t.audio.load(); } catch {} t.audio = null; }
  }
  function ttsStop() {
    const t = tts.current;
    t.idx = 0; t.queue = []; t.gen++;
    stopAudioEl();
    try { window.speechSynthesis?.cancel(); } catch {}
    setTtsState("off");
  }
  function ttsBuildQueue(): string[] {
    const q: string[] = [];
    const body = bodyRef.current;
    if (!body) return q;
    Array.from(body.children).forEach((el) => {
      if (el.tagName === "IMG") return;
      const txt = (el.textContent || "").replace(/\s+/g, " ").trim();
      if (!txt) return;
      (txt.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [txt]).forEach((sn) => { const t = sn.trim(); if (t) q.push(t); });
    });
    return q;
  }
  function ttsSpeakNext() {
    const t = tts.current;
    if (t.state !== "play") return;
    if (t.idx >= t.queue.length) { ttsStop(); return; }
    const gen = t.gen;
    const u = new SpeechSynthesisUtterance(t.queue[t.idx]);
    try {
      const vs = window.speechSynthesis.getVoices();
      const voice = vs.find((x) => /en[-_]US/i.test(x.lang)) || vs.find((x) => /^en/i.test(x.lang)) || null;
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = "en-US";
    } catch { u.lang = "en-US"; }
    u.rate = t.rate;
    u.onend = () => { if (gen === t.gen && t.state === "play") { t.idx++; ttsSpeakNext(); } };
    u.onerror = () => { if (gen === t.gen && t.state === "play") { t.idx++; ttsSpeakNext(); } };
    try { window.speechSynthesis.speak(u); } catch { ttsStop(); }
  }
  function startBrowserTts() {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) { setTtsState("off"); toast("Audio is unavailable right now"); return; }
    const t = tts.current;
    t.queue = ttsBuildQueue();
    if (!t.queue.length) { setTtsState("off"); return; }
    t.idx = 0;
    setTtsState("play");
    ttsSpeakNext();
  }
  async function ttsToggle() {
    const t = tts.current;
    if (t.state === "loading") return;
    if (t.state === "play") {
      setTtsState("pause");
      if (t.audio) { try { t.audio.pause(); } catch {} }
      else { t.gen++; try { window.speechSynthesis.cancel(); } catch {} }
      return;
    }
    if (t.state === "pause") {
      setTtsState("play");
      if (t.audio) t.audio.play().catch(() => {});
      else ttsSpeakNext();
      return;
    }
    /* fresh start: prefer the pre-generated server audio */
    setTtsState("loading");
    if (!t.url) toast("Preparing audio — the first time can take a few minutes");
    const a = new Audio(); /* created inside the tap so mobile allows playback after the async fetch */
    a.preload = "auto";
    const url = t.url || (await fetchArticleAudio(
      article.id,
      () => tts.current.state !== "loading",
      () => toast("Audio is being prepared — it will start automatically"),
    )) || "";
    if (tts.current.state !== "loading") return;
    if (url) {
      t.url = url;
      a.src = url;
      a.playbackRate = t.rate;
      t.audio = a;
      a.addEventListener("ended", () => ttsStop());
      a.addEventListener("error", () => { if (tts.current.state !== "off") { tts.current.url = ""; stopAudioEl(); startBrowserTts(); } });
      setTtsState("play");
      a.play().catch(() => { stopAudioEl(); startBrowserTts(); });
    } else {
      startBrowserTts();
    }
  }
  function ttsRestart() {
    const t = tts.current;
    if (t.state === "loading") return;
    if (t.audio) { try { t.audio.currentTime = 0; } catch {} setTtsState("play"); t.audio.play().catch(() => {}); return; }
    if (t.queue.length) { t.gen++; try { window.speechSynthesis.cancel(); } catch {} t.idx = 0; setTtsState("play"); ttsSpeakNext(); return; }
    void ttsToggle();
  }
  function setRate(r: number) {
    const t = tts.current;
    t.rate = r || 1;
    setTtsRateS(t.rate);
    lsSet("vw_art_tts_rate", String(t.rate));
    if (t.audio) { try { t.audio.playbackRate = t.rate; } catch {} }
    else if (t.state === "play") { t.gen++; try { window.speechSynthesis.cancel(); } catch {} ttsSpeakNext(); }
  }
  const ttsLabel = ttsState === "play" ? "Pause" : ttsState === "pause" ? "Resume" : ttsState === "loading" ? "Loading…" : "Listen";

  /* ================= timer ================= */
  function syncTimer() {
    const t = timer.current;
    setTimerView({ txt: t.done ? "Done" : fmtClock(t.mode === "down" ? t.remain : t.elapsed), done: t.done, run: t.run, mode: t.mode, min: t.min });
  }
  function beep() {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const AC = window.AudioContext || (window as any).webkitAudioContext;
      if (!AC) return;
      const ctx = new AC();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o.frequency.value = 660;
      o.connect(g); g.connect(ctx.destination);
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.7);
      o.start(); o.stop(ctx.currentTime + 0.72);
    } catch {}
  }
  function tick() {
    const t = timer.current;
    if (!t.run) return;
    if (t.mode === "down") {
      t.remain--;
      if (t.remain <= 0) { t.remain = 0; t.run = false; t.done = true; if (t.int) clearInterval(t.int); beep(); }
    } else t.elapsed++;
    syncTimer();
  }
  function startTimer() {
    const t = timer.current;
    if (t.int) clearInterval(t.int);
    t.done = false; t.run = true;
    if (t.mode === "down") t.remain = t.min * 60; else t.elapsed = 0;
    t.int = setInterval(tick, 1000);
    syncTimer();
  }
  function setCountdown(min: number) {
    const t = timer.current;
    t.mode = "down"; t.min = min;
    lsSet("vw_art_tmode", "down"); lsSet("vw_art_tmin", String(min));
    startTimer();
  }
  function setStopwatch() {
    timer.current.mode = "up";
    lsSet("vw_art_tmode", "up");
    startTimer();
  }
  function toggleRun() {
    const t = timer.current;
    if (t.done) { startTimer(); return; }
    if (t.run) { t.run = false; if (t.int) clearInterval(t.int); }
    else { t.run = true; if (t.int) clearInterval(t.int); t.int = setInterval(tick, 1000); }
    syncTimer();
  }

  /* ================= fullscreen ================= */
  useEffect(() => {
    const f = () => setFs(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  const toggleFs = () => {
    try {
      if (document.fullscreenElement) { const p = document.exitFullscreen?.(); if (p) p.catch(() => {}); }
      else { const p = document.documentElement.requestFullscreen?.(); if (p) p.catch(() => {}); }
    } catch {}
  };

  /* ================= copy protection + strikes (owner exempt) ================= */
  useEffect(() => {
    const exempt = () => v.isOwner();
    let busy = false;
    const penalize = async () => {
      if (exempt() || busy) return;
      busy = true;
      const d = await artApi("copy_strike");
      busy = false;
      if (d && d.ok) {
        strikesRef.current = Number(d.strikes) || 0;
        if (d.banned) { setBanOver(true); return; }
        setCopyWarn({ s: strikesRef.current, lim: Number(d.limit) || 3 });
      } else {
        strikesRef.current++;
        setCopyWarn({ s: strikesRef.current, lim: 3 });
      }
    };
    const clearClip = () => { try { navigator.clipboard?.writeText(""); } catch {} };
    let shieldTimer: ReturnType<typeof setTimeout> | null = null;
    const showShieldNow = () => { if (!exempt()) setShield(true); };
    const hideShieldNow = () => setShield(false);
    const blankScreen = () => { showShieldNow(); if (shieldTimer) clearTimeout(shieldTimer); shieldTimer = setTimeout(hideShieldNow, 1400); };
    const onCopy = (e: ClipboardEvent) => { if (exempt()) return; e.preventDefault(); void penalize(); };
    const onDrag = (e: DragEvent) => { if (!exempt()) e.preventDefault(); };
    const onKeyUp = (e: KeyboardEvent) => {
      if (exempt()) return;
      if (e.key === "PrintScreen" || e.code === "PrintScreen") { clearClip(); void penalize(); }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (exempt()) return;
      const k = (e.key || "").toLowerCase();
      if (((e.metaKey || e.ctrlKey) && e.shiftKey && k === "s") || (e.metaKey && e.shiftKey && ["3", "4", "5"].indexOf(e.key) >= 0)) {
        e.preventDefault(); clearClip(); blankScreen(); void penalize();
      }
      if (e.key === "PrintScreen" || e.code === "PrintScreen") blankScreen();
    };
    const onVis = () => { if (document.hidden) showShieldNow(); else hideShieldNow(); };
    document.addEventListener("copy", onCopy);
    document.addEventListener("cut", onCopy);
    document.addEventListener("dragstart", onDrag);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("blur", showShieldNow);
    window.addEventListener("focus", hideShieldNow);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      document.removeEventListener("copy", onCopy);
      document.removeEventListener("cut", onCopy);
      document.removeEventListener("dragstart", onDrag);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("blur", showShieldNow);
      window.removeEventListener("focus", hideShieldNow);
      document.removeEventListener("visibilitychange", onVis);
      if (shieldTimer) clearTimeout(shieldTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!copyWarn) return;
    const t = setTimeout(() => setCopyWarn(null), 4500);
    return () => clearTimeout(t);
  }, [copyWarn]);

  /* Escape closes the practice window, then leaves the reader */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (practiceOpen) { setPracticeOpen(false); setPracticeMin(false); return; }
      router.push("/articles");
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [practiceOpen, router]);

  /* close toolbar popovers on outside click */
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      const t = e.target as Node;
      if (setWrapRef.current && !setWrapRef.current.contains(t)) setSettingsOpen(false);
      if (timerWrapRef.current && !timerWrapRef.current.contains(t)) setTimerOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  /* ================= social ================= */
  const toggleLike = () => {
    if (banOver) return;
    const on = !liked;
    setLiked(on);
    setLikeCount((n) => Math.max(0, n + (on ? 1 : -1)));
    void artApi("like", { id: article.id, on }).then((d) => { if (d && d.ok) setLikeCount(Number(d.count) || 0); });
  };
  const toggleSave = () => {
    if (banOver) return;
    const on = !saved;
    setSaved(on);
    void artApi("save", { id: article.id, on });
  };

  const onTaskDone = (_kind: TaskKind, _score: number, _xp: number) => { markReadToday(uid, article.id); };

  const idx = articles.findIndex((x) => x.id === article.id);
  const prev = idx > 0 ? articles[idx - 1] : null;
  const next = idx >= 0 && idx < articles.length - 1 ? articles[idx + 1] : null;
  const fontStack = (R_FONTS.find((x) => x.k === fontKey) || R_FONTS[0]).stack;

  const bumpFs = (d: number) => {
    setFsIdx((i) => {
      const n = Math.max(0, Math.min(FS_STEPS.length - 1, i + d));
      lsSet(K(uid, "vw_art_fs"), String(n));
      return n;
    });
  };
  const setFont = (k: string) => { setFontKey(k); lsSet(K(uid, "vw_art_font"), k); };
  const pickHlColor = (c: string) => { setHlColor(c); lsSet(K(uid, "vw_art_hl_color"), c); };

  const vocabList = Object.keys(vocab).map((k) => ({ key: k, d: vocab[k] }));

  /* the reading settings, shared by the desktop dropdown and the phone sheet */
  const settingsBody = (
    <>
                  <div className="flex items-center justify-between gap-3 py-2">
                    <span className="label flex-none">Text size</span>
                    <span className="inline-flex rounded-full border border-line-strong overflow-hidden">
                      <button onClick={() => bumpFs(-1)} title="Smaller text" className="px-3.5 py-1.5 font-mono text-[12px] font-semibold hover:bg-paper-2 border-r border-line">A−</button>
                      <button onClick={() => bumpFs(1)} title="Larger text" className="px-3.5 py-1.5 font-mono text-[12px] font-semibold hover:bg-paper-2">A+</button>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2 border-t border-line">
                    <span className="label flex-none">Highlight</span>
                    <span className="inline-flex gap-1.5">
                      {HL_COLORS.map((c) => (
                        <button key={c} onClick={() => pickHlColor(c)} aria-label="Highlight colour"
                          className="w-5 h-5 rounded-full transition-transform hover:scale-110"
                          style={{ background: c, boxShadow: c === hlColor ? "0 0 0 2px var(--ink)" : "0 0 0 1px var(--line-strong)" }} />
                      ))}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2 border-t border-line">
                    <span className="label flex-none">Font</span>
                    <select value={fontKey} onChange={(e) => setFont(e.target.value)} aria-label="Reading font"
                      className="h-8 rounded-full border border-line-strong bg-surface px-3 text-[12.5px] font-medium outline-none">
                      {R_FONTS.map((f) => <option key={f.k} value={f.k}>{f.label}</option>)}
                    </select>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2 border-t border-line">
                    <span className="label flex-none">Listen</span>
                    <span className="inline-flex gap-1.5">
                      <button onClick={() => void ttsToggle()} className="btn btn-ghost btn-sm !h-8">{ttsLabel}</button>
                      <button onClick={ttsRestart} title="Start the audio over" className="btn btn-ghost btn-sm !h-8">↺</button>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 py-2 border-t border-line">
                    <span className="label flex-none">Speed</span>
                    <span className="inline-flex rounded-full border border-line-strong overflow-hidden">
                      {[0.85, 1, 1.15].map((r) => (
                        <button key={r} onClick={() => setRate(r)}
                          className={`px-2.5 py-1.5 font-mono text-[10.5px] font-semibold ${ttsRate === r ? "bg-ink text-inv" : "hover:bg-paper-2"}`}>{r}×</button>
                      ))}
                    </span>
                  </div>
    </>
  );

  return (
    <main className={split && practiceOpen && !practiceMin ? "art-split-pad transition-[padding]" : "transition-[padding]"}>
      <style>{READER_CSS}</style>

      {/* reading progress bar */}
      <div ref={progRef} className="fixed top-0 right-0 h-[3px] bg-ink z-30" style={{ left: "var(--mside, var(--shell-pad, 0px))", width: 0 }} />

      {/* phone: settings live in a round button at the bottom, like the old reader */}
      <div className="art-fab sm:hidden">
        {fabOpen && <div className="art-fab-dim" onClick={() => setFabOpen(false)} aria-hidden />}
        {fabOpen && (
          <div className="art-fab-panel card p-3.5 shadow-lift">
            <div className="flex items-center justify-between gap-3 pb-1">
              <span className="font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-3">Reading settings</span>
              <button onClick={() => setFabOpen(false)} aria-label="Close" className="w-7 h-7 rounded-full border border-line-strong grid place-items-center text-[11px]">✕</button>
            </div>
            {settingsBody}
            <div className="flex items-center justify-between gap-3 py-2 border-t border-line">
              <span className="label flex-none">Screen</span>
              <button onClick={toggleFs} className="btn btn-ghost btn-sm !h-8">{fs ? "Exit fullscreen" : "Fullscreen"}</button>
            </div>
          </div>
        )}
        <button onClick={() => setFabOpen((o) => !o)} aria-label="Reading settings" title="Reading settings"
          className={`art-fab-btn ${ttsState === "play" || ttsState === "loading" ? "live" : ""}`}>
          {ttsState === "play" || ttsState === "loading" ? <SpeakerI size={18} /> : <SettingsI size={18} />}
        </button>
      </div>

      {/* toolbar */}
      <div className="sticky top-0 z-30 border-b border-line"
        style={{ background: "color-mix(in srgb, var(--paper) 86%, transparent)", backdropFilter: "blur(12px)", WebkitBackdropFilter: "blur(12px)" }}>
        <div className="art-tools flex items-center gap-2 px-4 lg:px-8 py-2.5 overflow-x-auto lg:overflow-visible" style={{ scrollbarWidth: "none", msOverflowStyle: "none" } as React.CSSProperties}>
          <Link href="/articles" className="inline-flex flex-none items-center gap-1.5 rounded-lg px-2.5 py-2 text-[14px] font-medium text-ink transition-colors hover:bg-paper-2" aria-label="Back to Articles">
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
            <span className="hidden sm:inline">Back to Articles</span><span className="sm:hidden">Back</span>
          </Link>
          <span className="hidden h-[22px] w-px flex-none bg-line sm:block" />
          <span className="hidden font-mono text-[10.5px] uppercase tracking-[.16em] text-ink-3 sm:block">Article reader</span>
          <div className="ml-auto flex items-center gap-2 flex-none">
            {/* listen */}
            <button onClick={() => void ttsToggle()} title="Listen to the article"
              className={`btn btn-sm flex-none hidden sm:inline-flex ${ttsState === "play" || ttsState === "loading" ? "btn-primary" : "btn-ghost"}`}>
              <SpeakerI size={14} /> {ttsLabel}
            </button>
            {/* vocab */}
            <button onClick={() => setVocabOpen((o) => !o)} className={`btn btn-sm flex-none ${vocabOpen ? "btn-primary" : "btn-ghost"}`}>Vocab</button>
            {/* settings */}
            <div className="relative flex-none hidden sm:block" ref={setWrapRef}>
              <button onClick={() => setSettingsOpen((o) => !o)} title="Reading settings" className="btn btn-ghost btn-sm">
                <SettingsI size={14} /> <span className="hidden sm:inline">Settings</span>
              </button>
              {settingsOpen && (
                <div className="absolute top-[calc(100%+8px)] right-0 z-30 w-[min(260px,calc(100vw-28px))] card p-3.5 shadow-lift">
                  {settingsBody}
                </div>
              )}
            </div>
            {/* fullscreen */}
            <button onClick={toggleFs} className="btn btn-ghost btn-sm flex-none hidden sm:inline-flex">{fs ? "Exit" : "Fullscreen"}</button>
            {/* timer */}
            <div className="relative flex-none" ref={timerWrapRef}>
              <button onClick={() => setTimerOpen((o) => !o)} title="Reading timer"
                className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-4 py-1.5 font-mono text-[13px] font-semibold hover:border-ink transition-colors"
                style={timerView.done ? { color: "var(--good)", borderColor: "var(--good)" } : undefined}>
                {timerView.txt}
              </button>
              {timerOpen && (
                <div className="absolute top-[calc(100%+8px)] right-0 z-30 w-[268px] max-w-[calc(100vw-44px)] card p-3.5 shadow-lift">
                  <div className="label mb-2">Countdown (minutes)</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {TIMER_PRESETS.map((m) => (
                      <button key={m} onClick={() => setCountdown(m)}
                        className={`rounded-lg border py-2 font-mono text-[12.5px] font-semibold transition-colors ${timerView.mode === "down" && timerView.min === m ? "bg-ink text-inv border-ink" : "border-line-strong hover:bg-paper-2"}`}>
                        {m}m
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5 mt-2">
                    <input value={customMin} onChange={(e) => setCustomMin(e.target.value)} type="number" min={1} max={180} placeholder="Custom min"
                      onKeyDown={(e) => { if (e.key === "Enter") { const n = parseInt(customMin, 10); if (n >= 1 && n <= 180) { setCountdown(n); setCustomMin(""); } } }}
                      className="flex-1 min-w-0 rounded-lg border border-line-strong bg-paper px-2.5 py-2 font-mono text-[12.5px] outline-none focus:border-ink" />
                    <button onClick={() => { const n = parseInt(customMin, 10); if (n >= 1 && n <= 180) { setCountdown(n); setCustomMin(""); } }}
                      className="btn btn-ghost btn-sm">Set</button>
                  </div>
                  <div className="flex gap-1.5 mt-2.5">
                    <button onClick={setStopwatch} className="btn btn-ghost btn-sm flex-1 !px-2">Stopwatch</button>
                    <button onClick={toggleRun} className="btn btn-primary btn-sm flex-1 !px-2">{timerView.done ? "Restart" : timerView.run ? "Pause" : "Resume"}</button>
                    <button onClick={() => startTimer()} className="btn btn-ghost btn-sm flex-1 !px-2">Reset</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* article */}
      <div className="wrap py-8 lg:py-10">
        <div ref={contRef} className="relative max-w-[760px] mx-auto">
          <div className="label">{article.cat}</div>
          <h1 className="mt-3 mb-3 font-display text-[clamp(30px,5vw,46px)] font-semibold tracking-tightest leading-[1.08]">{article.title}</h1>
          <div className="font-mono text-[11px] uppercase tracking-wide text-ink-4 mb-3">{article.level} · {article.mins} min read</div>

          {/* like / save */}
          <div className="flex gap-2.5 mb-5">
            <button onClick={toggleLike}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[12px] font-semibold transition-colors ${liked ? "border-ink text-ink" : "border-line-strong text-ink-3 hover:text-ink"}`}>
              <svg width={14} height={14} viewBox="0 0 24 24" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
              {likeCount}
            </button>
            <button onClick={toggleSave}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 font-mono text-[12px] font-semibold transition-colors ${saved ? "border-ink text-ink" : "border-line-strong text-ink-3 hover:text-ink"}`}>
              <svg width={14} height={14} viewBox="0 0 24 24" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
              {saved ? "Saved" : "Save"}
            </button>
          </div>

          <p className="text-[12.5px] text-ink-4 italic mb-6">
            Select any text to highlight it — highlights are saved automatically. Tap a highlight to remove it. Select a word and tap <b>Meaning</b> to translate it.
          </p>

          {/* body (rendered imperatively so highlights + underlines can walk the DOM) */}
          <div
            ref={bodyRef}
            className="art-rbody"
            style={{ "--r-fs": FS_STEPS[fsIdx] + "px", "--r-font": fontStack } as React.CSSProperties}
            onClick={onBodyClick}
            onMouseOver={onBodyOver}
            onMouseOut={onBodyOut}
          />

          {/* floating selection buttons */}
          {selBtns && (
            <>
              <button className="art-flbtn" onMouseDown={(e) => e.preventDefault()} onClick={doHighlight}
                style={{ left: selBtns.x - (selBtns.canMean ? 92 : 42), top: selBtns.y }}>Highlight</button>
              {selBtns.canMean && (
                <button className="art-flbtn" onMouseDown={(e) => e.preventDefault()} onClick={doMeaning}
                  style={{ left: selBtns.x + 6, top: selBtns.y }}>Meaning</button>
              )}
            </>
          )}
          {delBtn && (
            <button className="art-flbtn art-delbtn" onMouseDown={(e) => e.preventDefault()} onClick={doDelete}
              style={{ left: delBtn.x, top: delBtn.y, background: "var(--bad)", color: "#fff" }}>Remove</button>
          )}

          {/* meaning popover */}
          {meaning && (
            <div ref={meanRef} className="absolute z-30 w-[min(360px,92vw)] card p-4 shadow-lift"
              onMouseEnter={() => { if (meaningTimer.current) clearTimeout(meaningTimer.current); }}
              onMouseLeave={() => { if (!meaningStickyRef.current) hideMeaningSoon(); }}>
              <div className="flex items-center gap-2.5 flex-wrap">
                <span className="font-display text-[20px] font-semibold">{meaning.entry.word}</span>
                {meaning.entry.pron && <span className="font-mono text-[12px] text-ink-3">{meaning.entry.pron}</span>}
                <button className="speak" aria-label="Listen" onClick={() => pronounce(meaning.entry.word)}><SpeakerI size={13} /></button>
                <button className="ml-auto text-ink-3 hover:text-ink text-[16px] leading-none" aria-label="Close" onClick={hideMeaning}>✕</button>
              </div>
              {meaning.loading ? (
                <div className="text-[14px] text-ink-2 mt-2">Looking it up…</div>
              ) : (
                <>
                  {meaning.entry.base && nlow(meaning.entry.base) !== nlow(meaning.entry.word) && (
                    <div className="inline-flex items-center gap-1.5 text-[12.5px] text-ink-2 mt-2 bg-paper-2 rounded-full px-2.5 py-0.5">
                      Base form: <b className="text-ink">{meaning.entry.base}</b>
                      <button className="speak !w-[22px] !h-[22px]" aria-label="Listen" onClick={() => pronounce(meaning.entry.base || "")}><SpeakerI size={11} /></button>
                    </div>
                  )}
                  <div className="mt-2.5 flex flex-col gap-2">
                    {sensesOf(meaning.entry).map((s, i, arr) => (
                      <div key={i} className="flex gap-2.5">
                        {arr.length > 1 && <span className="flex-none w-5 h-5 rounded-full bg-ink text-inv font-mono text-[11px] font-semibold grid place-items-center mt-0.5">{i + 1}</span>}
                        <div className="min-w-0">
                          {s.pos && <span className="pill !py-0 !px-2 mr-1.5 font-mono !text-[10px] uppercase">{s.pos}</span>}
                          {s.en && <span className="text-[14.5px] leading-relaxed">{s.en}</span>}
                          {s.uz && <div className="text-[13.5px] text-ink-2 mt-0.5 leading-relaxed">{s.uz}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                  {(meaning.entry.examples || []).filter(Boolean).length > 0 && (
                    <div className="mt-2.5 pt-2.5 border-t border-line text-[13.5px] text-ink-2 leading-relaxed">
                      {(meaning.entry.examples || []).filter(Boolean).map((ex, i) => <div key={i}>• {ex}</div>)}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* done -> practice */}
          <div className="mt-11 pt-6 border-t border-line text-center">
            <button className="btn btn-primary" onClick={() => { setPracticeOpen(true); setPracticeMin(false); }}>
              ✓ Done — practice &amp; earn XP
            </button>
          </div>

          {/* prev / next */}
          <nav className="flex gap-3 mt-10 pt-5 border-t border-line">
            <button disabled={!prev} onClick={() => prev && router.push(`/articles/${encodeURIComponent(prev.id)}`)}
              className="flex-1 min-w-0 text-left card card-hover p-4 disabled:opacity-40 disabled:pointer-events-none">
              <span className="label block">← Previous</span>
              <span className="font-display text-[15px] font-semibold block mt-1 truncate">{prev ? prev.title : "—"}</span>
            </button>
            <button disabled={!next} onClick={() => next && router.push(`/articles/${encodeURIComponent(next.id)}`)}
              className="flex-1 min-w-0 text-right card card-hover p-4 disabled:opacity-40 disabled:pointer-events-none">
              <span className="label block">Next →</span>
              <span className="font-display text-[15px] font-semibold block mt-1 truncate">{next ? next.title : "—"}</span>
            </button>
          </nav>
        </div>
      </div>

      {/* vocab panel (right) */}
      <aside className={`fixed top-0 right-0 bottom-0 w-[322px] max-w-[88vw] bg-surface border-l border-line z-30 flex flex-col shadow-lift transition-transform duration-300 ${vocabOpen ? "translate-x-0" : "translate-x-full"}`}>
        <div className="flex items-center justify-between px-4 py-4 border-b border-line">
          <b className="font-display text-[17px] font-semibold">Vocabulary</b>
          <button onClick={() => setVocabOpen(false)} aria-label="Close" className="text-ink-3 hover:text-ink">✕</button>
        </div>
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-2.5">
          {!vocabList.length ? (
            <div className="text-ink-3 text-[13.5px] text-center px-4 py-9 leading-relaxed">
              No words yet. Select a word in the article and tap <b>Meaning</b> to add it here.
            </div>
          ) : vocabList.map(({ key, d }) => (
            <div key={key} className="relative card p-3.5 cursor-pointer card-hover" onClick={() => showMeaning(d, true, null)}>
              <button onClick={(e) => { e.stopPropagation(); deleteVocab(key); }} aria-label="Remove"
                className="absolute top-2 right-2 text-ink-4 hover:text-ink text-[12px] px-1.5 py-0.5">✕</button>
              <div className="font-display text-[16px] font-semibold flex items-center gap-2 pr-6">
                <span style={{ borderBottom: "2px solid var(--ink-3)" }}>{d.word}</span>
                {d.pron && <span className="font-mono text-[11px] text-ink-3 font-normal">{d.pron}</span>}
                <button className="speak !w-6 !h-6 ml-auto" aria-label="Listen" onClick={(e) => { e.stopPropagation(); pronounce(d.word); }}><SpeakerI size={11} /></button>
              </div>
              {d.base && nlow(d.base) !== nlow(d.word) && <div className="font-mono text-[11px] text-ink-3 mt-1">→ {d.base}</div>}
              {sensesOf(d).map((s, i, arr) => (
                <div key={i} className="text-[12.5px] mt-1.5 leading-relaxed">
                  {arr.length > 1 && <b className="text-ink-2">{i + 1}. </b>}
                  {s.pos && <i className="not-italic font-mono text-[10px] uppercase text-ink-3 mr-1">{s.pos}</i>}
                  {s.en || ""}{s.uz ? <span className="text-ink-2"> — {s.uz}</span> : null}
                </div>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {/* practice window (kept mounted so its state survives minimize) */}
      <PracticePanel
        article={article}
        uid={uid}
        ai={ai}
        vocab={vocab}
        open={practiceOpen && !practiceMin}
        split={split}
        onClose={() => { setPracticeOpen(false); setPracticeMin(false); setSplit(false); }}
        onMinimize={() => setPracticeMin(true)}
        onSplitToggle={() => setSplit((s) => !s)}
        onTaskDone={onTaskDone}
      />
      {practiceOpen && practiceMin && (
        <button onClick={() => setPracticeMin(false)} aria-label="Reopen practice"
          className="fixed bottom-24 right-5 z-30 w-[52px] h-[52px] rounded-full bg-ink text-inv grid place-items-center shadow-lift">
          <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" /></svg>
        </button>
      )}

      {/* copy warning */}
      {copyWarn && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-[540px] w-[calc(100%-32px)] card p-4 text-[14px] leading-relaxed border-l-4"
          style={{ borderLeftColor: "var(--bad)" }}>
          Copying &amp; screenshots are blocked here. Warning <b>{copyWarn.s}/{copyWarn.lim}</b> — after {copyWarn.lim} times your account will be blocked.
        </div>
      )}

      {/* black shield (best-effort screenshot deterrence) */}
      {shield && <div className="fixed inset-0 z-50 bg-black" />}

      {/* ban overlay */}
      {banOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: "color-mix(in srgb, var(--paper) 80%, transparent)", backdropFilter: "blur(10px)" }}>
          <div className="max-w-[420px] w-full text-center card p-9" style={{ borderColor: "var(--bad)" }}>
            <h2 className="font-display text-[26px] font-semibold" style={{ color: "var(--bad)" }}>Account blocked</h2>
            <p className="text-ink-2 text-[14.5px] leading-relaxed mt-3 mb-6 font-light">Your account has been blocked for repeatedly trying to copy protected content. If you believe this is a mistake, please contact support.</p>
            <Link href="/dashboard" className="btn btn-primary">Back to app</Link>
          </div>
        </div>
      )}
    </main>
  );
}
