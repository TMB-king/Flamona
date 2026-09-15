"use client";
/* Destination B1 — data contract + loader, ported 1:1 from the legacy
   data-loader.js. Destination is the STAGED book: its vocabulary is written
   differently from the Essential books — every unit carries five stages
   (topic vocabulary, phrasal verbs, prepositional phrases, word formation,
   word patterns adj/verb/noun) instead of a flat word list.

   The book travels through the same `content` edge function as everything
   else and is cached under the SAME keys the legacy build used:
     vw_manifest       = { v, m }          (SERIES + per-book meta + versions)
     vw_bk_dest-b1     = { v, lim, b }     (the book itself)
   so a browser coming from the old HTML build keeps its cache. Progress keys
   are also identical:
     vw_destlearned_<unitId>_<stage>  = [terms]   (learned via the test)
     vw_destmodes_<unitId>_<stage>    = { choose?:1, type?:1, listen?:1 }   */
import { invokeEdge } from "@/lib/edge";

/* ---------------- the shapes the edge function serves ---------------- */
export interface DestVocabWord { word: string; pos: string; en: string; uz: string; ex?: string; exUz?: string }
export interface DestPhrasal { v: string; en: string; uz: string; ex?: string; exUz?: string }
export interface DestPrep { p: string; uz: string; ex?: string; exUz?: string }
export interface DestFormation { root: string; uz: string; forms: string[] }
export interface DestPattern { p: string; uz: string; ex?: string; exUz?: string }
export interface DestUnit {
  id: string;
  n: number;
  name: string;
  vocab: DestVocabWord[];
  phrasal: DestPhrasal[];
  prepositional: DestPrep[];
  formation: DestFormation[];
  patterns: { adjectives: DestPattern[]; verbs: DestPattern[]; nouns: DestPattern[] };
}
export interface DestBook {
  id: string;
  title: string;
  subtitle?: string;
  level: string;
  units: DestUnit[];
}

/* the five stages, exactly as data-loader.js declared them */
export type StageKey = "vocab" | "phrasal" | "prepositional" | "formation" | "patterns";
export const DEST_STAGES: { key: StageKey; label: string }[] = [
  { key: "vocab", label: "Topic vocabulary" },
  { key: "phrasal", label: "Phrasal verbs" },
  { key: "prepositional", label: "Prepositional phrases" },
  { key: "formation", label: "Word formation" },
  { key: "patterns", label: "Word patterns" },
];
export const stageLabel = (key: StageKey) =>
  DEST_STAGES.find((s) => s.key === key)?.label ?? key;

/* every section normalised into one item shape — legacy sectionItems() */
export interface StageItem { term: string; pos: string; en: string; uz: string; ex: string; exUz: string }

export function sectionItems(u: DestUnit, key: StageKey): StageItem[] {
  if (key === "vocab")
    return u.vocab.map((w) => ({ term: w.word, pos: w.pos, en: w.en, uz: w.uz, ex: w.ex || "", exUz: w.exUz || "" }));
  if (key === "phrasal")
    return u.phrasal.map((w) => ({ term: w.v, pos: "phrasal verb", en: w.en, uz: w.uz, ex: w.ex || "", exUz: w.exUz || "" }));
  if (key === "prepositional")
    return u.prepositional.map((w) => ({ term: w.p, pos: "phrase", en: "", uz: w.uz, ex: w.ex || "", exUz: w.exUz || "" }));
  if (key === "formation")
    return u.formation.map((w) => ({ term: w.root, pos: "word family", en: w.forms.join(", "), uz: w.uz, ex: "", exUz: "" }));
  if (key === "patterns") {
    const p = u.patterns;
    const all = p.adjectives.map((x) => ({ x, c: "adjective" }))
      .concat(p.verbs.map((x) => ({ x, c: "verb" })), p.nouns.map((x) => ({ x, c: "noun" })));
    return all.map((o) => ({ term: o.x.p, pos: o.c, en: "", uz: o.x.uz, ex: o.x.ex || "", exUz: o.x.exUz || "" }));
  }
  return [];
}
export const stageCount = (u: DestUnit, key: StageKey) => sectionItems(u, key).length;

/* ---------------- progress: learned terms (same keys as legacy) ------- */
const lkey = (uId: string, s: StageKey) => `vw_destlearned_${uId}_${s}`;

function lsGetJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function lsSetJSON(key: string, v: unknown) {
  try { localStorage.setItem(key, JSON.stringify(v)); } catch {}
}

export const getLearned = (uId: string, s: StageKey): string[] => lsGetJSON<string[]>(lkey(uId, s), []);
export function markLearned(uId: string, s: StageKey, term: string) {
  const a = getLearned(uId, s);
  if (a.indexOf(term) < 0) { a.push(term); lsSetJSON(lkey(uId, s), a); }
}
export const isLearnedTerm = (uId: string, s: StageKey, term: string) => getLearned(uId, s).indexOf(term) >= 0;
export function learnedCount(u: DestUnit, s: StageKey): number {
  const set = getLearned(u.id, s);
  return sectionItems(u, s).filter((it) => set.indexOf(it.term) >= 0).length;
}
export const isStageDone = (u: DestUnit, s: StageKey) =>
  stageCount(u, s) > 0 && learnedCount(u, s) === stageCount(u, s);
export function unitDonePct(u: DestUnit): number {
  let done = 0, tot = 0;
  DEST_STAGES.forEach((s) => { done += learnedCount(u, s.key); tot += stageCount(u, s.key); });
  return tot ? Math.round((done / tot) * 100) : 0;
}

/* test modules done per unit+stage — legacy 'vw_destmodes_<unit>_<stage>' */
export type DestTestMode = "choose" | "type" | "listen";
const mkey = (uId: string, s: StageKey) => `vw_destmodes_${uId}_${s}`;
export const destModesMap = (uId: string, s: StageKey) => lsGetJSON<Partial<Record<DestTestMode, number>>>(mkey(uId, s), {});
export const isDestModeDone = (uId: string, s: StageKey, m: DestTestMode) => !!destModesMap(uId, s)[m];
export function markDestModeDone(uId: string, s: StageKey, m: DestTestMode) {
  const d = destModesMap(uId, s);
  d[m] = 1;
  lsSetJSON(mkey(uId, s), d);
}
export const destModesDoneCount = (uId: string, s: StageKey) => {
  const d = destModesMap(uId, s);
  return (["choose", "type", "listen"] as DestTestMode[]).filter((m) => d[m]).length;
};

/* ---------------- loading (legacy per-book contract) ------------------ */
const BOOK_ID = "dest-b1";
const MKEY = "vw_manifest";
const BKEY = `vw_bk_${BOOK_ID}`;

interface CachedBook { v: number; lim: boolean; b: DestBook }
interface ManifestResp { gated?: boolean; limited?: boolean; manifest?: { v: number; books?: Record<string, { v?: number }> } | null }
interface BookResp { gated?: boolean; limited?: boolean; book?: DestBook | null; v?: number }

/* Writing a book can hit the quota. Drop the other cached books and try once
   more, so the book being read always wins the space (legacy put()). */
function putBook(val: CachedBook) {
  let s: string;
  try { s = JSON.stringify(val); } catch { return; }
  try { localStorage.setItem(BKEY, s); return; } catch {}
  try {
    const keep = [BOOK_ID, localStorage.getItem("vw_active") || "", localStorage.getItem("vw_book") || ""];
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key || key.indexOf("vw_bk_") !== 0 || key === BKEY) continue;
      if (keep.indexOf(key.slice(6)) < 0) localStorage.removeItem(key);
    }
    localStorage.setItem(BKEY, s);
  } catch {}
}

/** The cached copy, synchronously — paints instantly while the network runs. */
export function cachedDestination(): DestBook | null {
  const c = lsGetJSON<CachedBook | null>(BKEY, null);
  return c && c.b ? c.b : null;
}

/** Fetch Destination via the `content` edge function, legacy style:
    manifest first, then the book only when the cached version is stale. */
export async function loadDestination(): Promise<{ book: DestBook | null; gated: boolean }> {
  const cached = lsGetJSON<CachedBook | null>(BKEY, null);

  const man = await invokeEdge<ManifestResp>("content", { manifest: true });
  if (man.error || !man.data) {
    /* server unreachable — keep working from the cached copy (legacy) */
    return { book: cached?.b ?? null, gated: false };
  }
  if (man.data.gated) {
    /* a banned account loses the cache, exactly like the legacy loader */
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && (k.indexOf("vw_bk_") === 0 || k === MKEY)) localStorage.removeItem(k);
      }
    } catch {}
    return { book: null, gated: true };
  }

  const manifest = man.data.manifest;
  const limited = !!man.data.limited;
  let want: number | null = null;
  if (manifest) {
    lsSetJSON(MKEY, { v: manifest.v, m: manifest });
    const meta = manifest.books?.[BOOK_ID];
    want = typeof meta?.v === "number" ? meta.v : null;
  }

  /* cached copy still current? (version AND the limited flag must match) */
  if (cached?.b && want !== null && cached.v === want && !!cached.lim === limited) {
    return { book: cached.b, gated: false };
  }

  const res = await invokeEdge<BookResp>("content", { book: BOOK_ID });
  if (res.error || !res.data) return { book: cached?.b ?? null, gated: false };
  if (res.data.gated) return { book: null, gated: true };
  const bk = res.data.book;
  if (!bk) return { book: cached?.b ?? null, gated: false };
  putBook({
    v: typeof res.data.v === "number" ? res.data.v : (want ?? 1),
    lim: !!res.data.limited,
    b: bk,
  });
  return { book: bk, gated: false };
}
