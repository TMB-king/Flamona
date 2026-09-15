"use client";
/* ============================================================
   Listening module — shared types, edge-function wrappers and the
   word-diff engine ported from legacy listening.html + vw.js.
   Contracts (action names, payloads, localStorage keys) are kept
   IDENTICAL to legacy so user progress carries over.
   ============================================================ */
import { invokeEdge } from "./edge";

/* ---------------- types ---------------- */
export interface Seg { t: number; d?: number; text: string }
export interface LProgress { seconds_watched?: number; last_pos?: number; completed?: boolean }

export interface LVideo {
  id: string;
  source: "youtube" | "upload" | string;
  kind?: "video" | "audio" | string;
  title: string;
  description?: string;
  summary?: string;
  summary_status?: string;
  level?: string;
  video_id?: string;
  video_url?: string;
  file_path?: string;
  duration_secs?: number;
  transcript_status?: string; // 'none' | 'pending' | 'ready' | 'failed'
  transcript?: Seg[];
  transcript_error?: string;
  questions?: unknown;
  created_at?: string;
  created_by?: string | null;
  material_id?: string | null;
  /* list decorations */
  progress?: LProgress | null;
  saved?: boolean;
  likes?: number;
}

/* in-player comprehension quiz (listening_api quiz_get — 6 types) */
export interface QuizQ {
  type: "mcq" | "vocab" | "tf" | "gap" | "short" | "order";
  q: string;
  options?: string[];
  answer?: number | boolean | string;
}

/* practice test (listening_tasks_api quiz_get — mcq / tf / gap, 18 Qs) */
export interface PracticeQ { type: "mcq" | "tf" | "gap"; q: string; options: string[] }

export interface VocabSense { pos?: string; en?: string; uz?: string }
export interface VocabData {
  word?: string;
  base?: string;
  pron?: string;
  pos?: string;
  en?: string;
  uz?: string;
  senses?: VocabSense[];
  examples?: string[];
}
export interface SavedVocabEntry { display: string; data: VocabData }

/* ---------------- edge-function wrappers ----------------
   Same request shapes as legacy: { action, ...extra } with the user's JWT. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ApiResp = Record<string, any>;

async function callFn(name: string, body: Record<string, unknown>): Promise<ApiResp> {
  const { data, error } = await invokeEdge<unknown>(name, body);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let d: any = data;
  if (typeof d === "string") { try { d = JSON.parse(d); } catch { /* keep */ } }
  if (d && typeof d === "object") return d as ApiResp;
  return { ok: false, error: error || "network" };
}

/** listening_api — the main module backend. */
export function lsApi(action: string, extra?: Record<string, unknown>): Promise<ApiResp> {
  return callFn("listening_api", { action, ...(extra || {}) });
}

/** listening_tasks_api — the practice test (Part 1 / 2 / 3). */
export function ltApi(action: string, extra?: Record<string, unknown>): Promise<ApiResp> {
  return callFn("listening_tasks_api", { action, ...(extra || {}) });
}

/** vocab_api — word meanings, scoped to a listening clip via clipId. */
export function vocabApi(action: string, extra?: Record<string, unknown>): Promise<ApiResp> {
  return callFn("vocab_api", { action, ...(extra || {}) });
}

/* ---------------- listen_tts (coach voice) ----------------
   Same localStorage cache key format as legacy: vw_tts_<len>_<slug>. */
export const DC_INSTR_TEXT =
  "Time to check! You have two minutes. Read through what you wrote and fix any mistakes, or upload a clear photo of your handwritten transcript. When the timer ends, I will check your work automatically. Good luck!";
export const DC_GAP_INSTR =
  "Time to fill the gaps! Type the missing word into every box — exactly what you heard. When the timer ends, I will check your answers automatically. Good luck!";

const ttsMem: Record<string, string> = {};
export async function ttsUrl(text: string): Promise<string> {
  if (ttsMem[text]) return ttsMem[text];
  const lsKey = "vw_tts_" + text.length + "_" + text.slice(0, 20).replace(/\W+/g, "");
  try {
    const saved = JSON.parse(localStorage.getItem(lsKey) || "null");
    if (saved && saved.url && saved.exp > Date.now()) { ttsMem[text] = saved.url; return saved.url; }
  } catch { /* ignore */ }
  const d = await callFn("listen_tts", { text, voice: "Kore" });
  const url = d.ok && d.url ? String(d.url) : "";
  if (url) {
    ttsMem[text] = url;
    try { localStorage.setItem(lsKey, JSON.stringify({ url, exp: Date.now() + 6 * 24 * 3600 * 1000 })); } catch { /* ignore */ }
  }
  return url;
}

/* ---------------- formatting ---------------- */
export const fmtT = (s: number): string => {
  s = Math.max(0, Math.round(s || 0));
  const m = Math.floor(s / 60), ss = s % 60;
  return m + ":" + String(ss).padStart(2, "0");
};
export const fmtLong = (s: number): string => {
  s = Math.max(0, Math.round(s || 0));
  const h = Math.floor(s / 3600);
  return h
    ? h + ":" + String(Math.floor((s % 3600) / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0")
    : fmtT(s);
};

/* ---------------- library helpers ---------------- */
export function vidStatus(v: LVideo): "done" | "progress" | "new" {
  const pr = v.progress;
  if (pr && pr.completed) return "done";
  if (pr && ((pr.last_pos || 0) > 5 || (pr.seconds_watched || 0) > 10)) return "progress";
  return "new";
}

/** Dictation levels: audio rows carry Easy/Middle/Hard natively; video rows are mapped. */
export function dcLevel(v: LVideo): "Easy" | "Middle" | "Hard" {
  if (v.kind === "audio") return v.level === "Easy" || v.level === "Hard" ? v.level : "Middle";
  return v.level === "Beginner" ? "Easy" : v.level === "Advanced" ? "Hard" : "Middle";
}

/* dictation best score — SAME key as legacy so bests carry over */
export function dictBest(id: string): number {
  try { return +(localStorage.getItem("vw_dict_" + id) || 0) || 0; } catch { return 0; }
}
export function setDictBest(id: string, pct: number): void {
  try { localStorage.setItem("vw_dict_" + id, String(pct)); } catch { /* ignore */ }
}

/* ================================================================
   WORD DIFF ENGINE — ported verbatim from legacy (shNorm / shExpand /
   shLev1 / shEq / shDiff). Punctuation, apostrophes and symbols are
   ignored; contractions count as their full forms; long words forgive
   a one-letter spelling variant; hyphen joins/splits are repaired.
   ================================================================ */
export const shNorm = (s: unknown): string =>
  String(s ?? "")
    .toLowerCase()
    .replace(/[‘’']/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const SH_CONTR: Record<string, string> = {
  dont: "do not", doesnt: "does not", didnt: "did not", isnt: "is not", arent: "are not",
  wasnt: "was not", werent: "were not", wont: "will not", cant: "can not", cannot: "can not",
  couldnt: "could not", shouldnt: "should not", wouldnt: "would not", hasnt: "has not",
  havent: "have not", hadnt: "had not", mustnt: "must not", neednt: "need not",
  gonna: "going to", wanna: "want to", gotta: "got to", im: "i am", ive: "i have",
  youre: "you are", youve: "you have", youll: "you will", theyre: "they are",
  theyve: "they have", theyll: "they will", weve: "we have", hes: "he is", shes: "she is",
  thats: "that is", whats: "what is", heres: "here is", theres: "there is", lets: "let us",
};

function shExpand(tokens: string[]): { out: string[]; src: number[] } {
  const out: string[] = [], src: number[] = [];
  const canon = (w: string) => w.replace(/ss$/, "s");
  tokens.forEach((w, i) => {
    const e = SH_CONTR[w];
    if (e) e.split(" ").forEach((p) => { out.push(canon(p)); src.push(i); });
    else { out.push(canon(w)); src.push(i); }
  });
  return { out, src };
}

function shLev1(a: string, b: string): boolean {
  if (a === b) return true;
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1) return false;
  let i = 0, j = 0, edits = 0;
  while (i < la && j < lb) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++edits > 1) return false;
    if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
  }
  return edits + (la - i) + (lb - j) <= 1;
}

/** Single-answer equality with the same contraction / spelling forgiveness (gap boxes). */
export function shEq(a: string, b: string): boolean {
  const A = shExpand(shNorm(a).split(" ").filter(Boolean)).out.join(" ");
  const B = shExpand(shNorm(b).split(" ").filter(Boolean)).out.join(" ");
  return A === B || (A.length >= 7 && B.length >= 7 && shLev1(A, B)) || A.replace(/ /g, "") === B.replace(/ /g, "");
}

export interface DiffResult { pct: number; hit: boolean[] }

/** LCS word alignment: which target words the learner actually wrote/said, in order. */
export function shDiff(target: string, heard: string): DiffResult {
  const rawT = shNorm(target).split(" ").filter(Boolean);
  const eT = shExpand(rawT);
  const T = eT.out;
  const H = shExpand(shNorm(heard).split(" ").filter(Boolean)).out;
  const n = T.length, m = H.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = 1; i <= n; i++)
    for (let j = 1; j <= m; j++)
      dp[i][j] = T[i - 1] === H[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const hitE = new Array<boolean>(n).fill(false);
  const hitH = new Array<boolean>(m).fill(false);
  let i = n, j = m;
  while (i > 0 && j > 0) {
    if (T[i - 1] === H[j - 1]) { hitE[i - 1] = true; hitH[j - 1] = true; i--; j--; }
    else if (dp[i - 1][j] >= dp[i][j - 1]) i--; else j--;
  }
  /* repair pass inside each mismatch gap: hyphen joins/splits + 1-letter variants */
  let ti = 0, hj = 0, mT = 0, mH = 0;
  while (ti < n && hj < m) {
    if (hitE[ti]) { ti++; mT++; continue; }
    if (hitH[hj]) { hj++; mH++; continue; }
    if (mT < mH) { ti++; continue; }
    if (mH < mT) { hj++; continue; }
    if (ti + 1 < n && !hitE[ti + 1] && T[ti] + T[ti + 1] === H[hj]) { hitE[ti] = hitE[ti + 1] = true; hitH[hj] = true; ti += 2; hj++; continue; }
    if (hj + 1 < m && !hitH[hj + 1] && T[ti] === H[hj] + H[hj + 1]) { hitE[ti] = true; hitH[hj] = hitH[hj + 1] = true; ti++; hj += 2; continue; }
    if (T[ti].length >= 7 && shLev1(T[ti], H[hj])) { hitE[ti] = true; hitH[hj] = true; ti++; hj++; continue; }
    ti++; hj++;
  }
  const hit = new Array<boolean>(rawT.length).fill(true);
  for (let k = 0; k < n; k++) if (!hitE[k]) hit[eT.src[k]] = false;
  if (!rawT.length) return { pct: 0, hit: [] };
  const good = hit.filter(Boolean).length;
  return { pct: Math.round((good / rawT.length) * 100), hit };
}

/** Map score-normalised word positions back onto DISPLAY words (one display word can
    normalise to several tokens — "non-stop" → "non stop" — so consume all of them). */
export interface WordMark { w: string; ok: boolean | null }
export function wordMarks(text: string, hit: boolean[] | null): WordMark[] {
  let k = 0;
  return String(text)
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => {
      const tn = shNorm(w).split(" ").filter(Boolean).length;
      if (!tn) return { w, ok: null };
      let ok: boolean | null = null;
      if (hit) {
        ok = true;
        for (let t = 0; t < tn; t++) if (!hit[k + t]) ok = false;
      }
      k += tn;
      return { w, ok };
    });
}

/* ================================================================
   DICTATION helpers — chunk picking + gap building (legacy dcPickChunk /
   dcBuildGaps, identical numbers).
   ================================================================ */
export interface Chunk { start: number; end: number; t0: number; t1: number }

export function pickChunk(segs: Seg[], durationSecs: number | undefined, targetMin: number): Chunk {
  const total = durationSecs || (segs[segs.length - 1].t + (segs[segs.length - 1].d || 4));
  const target = Math.min((targetMin || 5) * 60, total);
  if (total <= target + 10) {
    return { start: 0, end: segs.length - 1, t0: Math.max(0, segs[0].t - 0.2), t1: total };
  }
  const cand: number[] = [];
  for (let i = 0; i < segs.length; i++) if (segs[i].t <= total - target) cand.push(i);
  const start = cand.length ? cand[Math.floor(Math.random() * cand.length)] : 0;
  const t0 = segs[start].t;
  let end = start;
  while (end + 1 < segs.length && segs[end + 1].t + (segs[end + 1].d || 4) - t0 <= target) end++;
  return { start, end, t0: Math.max(0, t0 - 0.2), t1: segs[end].t + (segs[end].d || 4) + 0.1 };
}

export function chunkText(segs: Seg[], chunk: Chunk): string {
  let t = "";
  for (let i = chunk.start; i <= chunk.end; i++) t += segs[i].text + " ";
  return t.trim();
}

const DC_STOP: Record<string, 1> = {};
("the,a,an,and,or,but,of,to,in,on,at,is,are,was,were,be,been,being,it,its,this,that,these,those,with,as,for,from,by,we,you,they,he,she,i,so,do,does,did,have,has,had,not,no,yes,if,then,than,there,here,what,which,who,whom,when,how,why,will,would,can,could,should,just,about,into,over,under,after,before,them,their,your,our,my,me,him,her,us,all,also,very,more,most,some,any,one,two,now,out,up,down,like,get,got,going,know,think,really,thing,things")
  .split(",")
  .forEach((w) => { DC_STOP[w] = 1; });

export interface Gaps { words: string[]; set: Record<number, 1>; n: number }

/** Hide ~content words (4+ letters, no stopwords), evenly spread, max 30. */
export function buildGaps(text: string): Gaps {
  const words = text.split(/\s+/);
  const idxs: number[] = [];
  words.forEach((w, i) => { const nrm = shNorm(w); if (nrm.length >= 4 && !DC_STOP[nrm]) idxs.push(i); });
  const maxG = Math.max(5, Math.min(30, idxs.length));
  const step = Math.max(1, Math.floor(idxs.length / maxG));
  const set: Record<number, 1> = {};
  let count = 0;
  for (let i = Math.floor(step / 2); i < idxs.length && count < maxG; i += step) { set[idxs[i]] = 1; count++; }
  return { words, set, n: count };
}

/* ---------------- YouTube IFrame API loader (shared by player + dictation) ---------------- */
declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    YT?: any;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;
export function loadYTApi(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise<void>((res) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prev) { try { prev(); } catch { /* ignore */ } }
      res();
    };
    const s = document.createElement("script");
    s.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(s);
  });
  return ytApiPromise;
}

/* ---------------- image → notes helper (Claude vision on the server) ---------------- */
export function imageToB64(file: File): Promise<{ b64: string; mime: string }> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      try {
        const MAX = 1600;
        const sc = Math.min(1, MAX / Math.max(img.width, img.height));
        const c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(img.width * sc));
        c.height = Math.max(1, Math.round(img.height * sc));
        const ctx = c.getContext("2d");
        if (!ctx) throw new Error("no_canvas");
        ctx.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(img.src);
        res({ b64: c.toDataURL("image/jpeg", 0.88).split(",")[1], mime: "image/jpeg" });
      } catch (e) { rej(e); }
    };
    img.onerror = () => { URL.revokeObjectURL(img.src); rej(new Error("bad_image")); };
    img.src = URL.createObjectURL(file);
  });
}

/* ---------------- misc ---------------- */
export function prettyTrError(err: unknown): string {
  const e = String(err || "");
  if (e.includes("no_captions")) return "This video has no caption track to build a transcript from.";
  if (e.includes("file_too_large")) return "This file is too large for automatic transcription.";
  return "Something went wrong while building the transcript.";
}

export function lineIdxAt(segs: Seg[], t: number): number {
  let i = -1;
  for (let k = 0; k < segs.length; k++) { if (segs[k].t <= t + 0.05) i = k; else break; }
  return i;
}
