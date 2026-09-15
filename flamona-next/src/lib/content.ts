"use client";
/* Typed port of the legacy data-loader.js (per-book content loader, v2).
   The vocabulary is served by the gated `content` Supabase edge function:

     { manifest: true }  → { gated?, limited, manifest: { v, series, books } }
     { book: 'book2' }   → { gated?, limited, book, v }

   Cache keys are IDENTICAL to the legacy site so caches carry over:
     vw_manifest = { v, m }   ·   vw_bk_<id> = { v, lim, b }   ·   vw_books = [ids]
   The old single-blob key vw_content_v2 is deleted on first run.

   Books 5 & 6 ship in the bundle (src/lib/data.ts) as the instant fallback;
   everything a page loads through here is registered into the same BOOKS
   registry so book()/unitById()/wordById() resolve server-loaded words too. */
import { useEffect, useMemo, useState } from "react";
import { invokeEdge } from "./edge";
import { BOOKS, registerBook } from "./data";
import type { Book, SeriesItem } from "./types";

export interface ManifestBookMeta {
  id: string;
  title: string;
  level: string;
  units: number;
  words: number;
  v: number;
}
export interface Manifest {
  v: number;
  series: SeriesItem[];
  books: Record<string, ManifestBookMeta>;
}

const MKEY = "vw_manifest";
const BKEY = (id: string) => `vw_bk_${id}`;
const HINT = "vw_books"; // which books this user has touched
const LEGACY = "vw_content_v2"; // the old single-blob cache

interface ManifestCache { v: number; m: Manifest }
interface BookCache { v: number; lim: boolean; b: Book }

/* ---------- module state ---------- */
let manifest: Manifest | null = null;
// The library is free for everyone now, so the server always answers
// limited:false. The flag is still cached per book and compared so a browser
// holding a trimmed 2-unit copy from the old gate re-fetches it once.
let limited = false;
let gated = false;
let booted = false;

/* pages re-render through this tiny subscription (legacy vw:content event) */
let version = 0;
const listeners = new Set<() => void>();
function bump() {
  version++;
  listeners.forEach((fn) => fn());
}

/* Destination is a book too, but it never joins the word registry — the
   Destination pages consume it separately. */
const isDest = (id: string) => id === "dest-b1";
const extra: Record<string, Book> = {}; // non-essential books (dest-b1)

/* ---------- localStorage helpers (legacy get/del/put) ---------- */
function lsGet<T>(k: string): T | null {
  try {
    const v = localStorage.getItem(k);
    return v ? (JSON.parse(v) as T) : null;
  } catch {
    return null;
  }
}
function lsDel(k: string) {
  try { localStorage.removeItem(k); } catch {}
}

/* Writing a book can hit the quota. Drop the books this user is not currently
   using and try once more, so the active book always wins the space. */
function put(k: string, val: unknown): boolean {
  let s: string;
  try { s = JSON.stringify(val); } catch { return false; }
  try { localStorage.setItem(k, s); return true; } catch {}
  try {
    const keep = [...Object.keys(BOOKS), ...Object.keys(extra)];
    for (let i = localStorage.length - 1; i >= 0; i--) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith("vw_bk_") || key === k) continue;
      if (!keep.includes(key.slice(6))) localStorage.removeItem(key);
    }
    localStorage.setItem(k, s);
    return true;
  } catch {
    return false;
  }
}

/* ---------- word id → book id (legacy VW.bookOfWordId) ---------- */
/** 'b5u1-12' → 'book5', 'satmu1-1' → 'satmath' */
export function bookOfWordId(id: string): string | null {
  if (typeof id !== "string") return null;
  if (id.startsWith("satmu")) return "satmath";
  const m = /^b(\d+)u/.exec(id);
  return m ? `book${m[1]}` : null;
}

/* ---------- synchronous boot from cache ---------- */
function boot() {
  if (booted || typeof window === "undefined") return;
  booted = true;
  lsDel(LEGACY); // reclaim up to ~1.5 MB from the old single-blob cache

  const mc = lsGet<ManifestCache>(MKEY);
  if (mc?.m) manifest = mc.m;

  const ids = new Set<string>(["book5", "book6"]); // bundled snapshots are partial — the cache/server copy wins
  const hint = lsGet<string[]>(HINT);
  if (Array.isArray(hint)) hint.forEach((id) => ids.add(id));
  try {
    const active = localStorage.getItem("vw_active") || localStorage.getItem("vw_book");
    if (active) ids.add(active);
  } catch {}

  ids.forEach((id) => {
    if (!id || extra[id]) return;
    const c = lsGet<BookCache>(BKEY(id));
    if (!c?.b) return;
    if (isDest(id)) extra[id] = c.b;
    else registerBook(c.b); // overwrites the bundled partial copy when a cached full copy exists
  });
  bump();
}

function rememberBooks() {
  const ids = Object.keys(BOOKS).filter((id) => !isDest(id));
  put(HINT, ids.slice(0, 8));
}

/* ---------- network ---------- */
const cachedVersion = (id: string): number => {
  const c = lsGet<BookCache>(BKEY(id));
  return c && typeof c.v === "number" ? c.v : -1;
};
const cachedLimited = (id: string): boolean | null => {
  const c = lsGet<BookCache>(BKEY(id));
  return c ? !!c.lim : null;
};

let manifestPromise: Promise<Manifest | null> | null = null;

/** Fetch the manifest (SERIES + per-book meta + versions), cache-first boot +
    one network refresh per app session (legacy VW.fetchContent). */
export function loadManifest(force = false): Promise<Manifest | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  boot();
  if (!manifestPromise || force) {
    /* a failed attempt clears the promise so the next page view retries
       (the legacy loader re-fetched on every page load) */
    let self: Promise<Manifest | null>;
    const retryLater = () => { if (manifestPromise === self) manifestPromise = null; };
    self = (async () => {
      try {
        const { data, error } = await invokeEdge<{
          gated?: boolean;
          limited?: boolean;
          manifest?: Manifest | null;
        }>("content", { manifest: true });
        if (error) { retryLater(); return manifest; }
        if (data?.gated) {
          /* banned account — drop the content caches (legacy fetchContent) */
          try {
            for (let i = localStorage.length - 1; i >= 0; i--) {
              const k = localStorage.key(i);
              if (k && (k.startsWith("vw_bk_") || k === MKEY)) lsDel(k);
            }
          } catch {}
          gated = true;
          manifest = null;
          bump();
          return null;
        }
        if (!data?.manifest) { retryLater(); return manifest; }
        gated = false;
        manifest = data.manifest;
        limited = !!data.limited;
        put(MKEY, { v: manifest.v, m: manifest });
        bump();
        return manifest;
      } catch {
        /* server unreachable — keep working from the cached copy */
        retryLater();
        return manifest;
      }
    })();
    manifestPromise = self;
  }
  return manifestPromise;
}

const inflight = new Map<string, Promise<Book | null>>();

/** Fetch one book unless the cached copy is already at the manifest's version
    (legacy loadBook: cache-first with version + limited-flag check). */
export function loadBook(id: string, force = false): Promise<Book | null> {
  if (!id || typeof window === "undefined") return Promise.resolve(null);
  boot();
  const inMem = isDest(id) ? extra[id] : BOOKS[id];
  const want = manifest?.books?.[id]?.v ?? null;
  const wantUnits = manifest?.books?.[id]?.units ?? null;
  const inMemComplete = !inMem || wantUnits === null || (inMem.units?.length ?? 0) >= wantUnits;
  if (!force && inMem && inMemComplete && want !== null && cachedVersion(id) === want && cachedLimited(id) === limited) {
    return Promise.resolve(inMem);
  }
  const running = inflight.get(id);
  if (running) return running;
  const p = (async (): Promise<Book | null> => {
    try {
      const { data } = await invokeEdge<{ book?: Book | null; v?: number; limited?: boolean }>(
        "content",
        { book: id }
      );
      if (!data?.book) return inMem ?? null;
      limited = !!data.limited;
      if (isDest(id)) extra[id] = data.book;
      else registerBook(data.book);
      put(BKEY(id), { v: typeof data.v === "number" ? data.v : want ?? 1, lim: limited, b: data.book });
      rememberBooks();
      bump();
      return data.book;
    } catch {
      return inMem ?? null;
    } finally {
      inflight.delete(id);
    }
  })();
  inflight.set(id, p);
  return p;
}

/** Manifest first, then the book — the usual "make sure it's here" call
    (legacy VW.ensureBook). */
export async function ensureBook(id: string): Promise<Book | null> {
  await loadManifest();
  return loadBook(id);
}


/* ---------- React hook ---------- */
export interface UseBooksResult {
  /** the live registry from data.ts — mutated in place as books arrive */
  books: Record<string, Book>;
  manifest: Manifest | null;
  gated: boolean;
  /** true until the manifest + every requested book has been attempted */
  pending: boolean;
  /** bumps whenever the registry/manifest changes — use as an effect dep */
  version: number;
}

/** Make sure `neededIds` are loaded (manifest → books), re-rendering the
    caller as content arrives. Cache-served books appear synchronously on the
    first client render pass. */
export function useBooks(neededIds: string[]): UseBooksResult {
  const key = useMemo(() => neededIds.filter(Boolean).join(","), [neededIds]);
  const [tick, setTick] = useState(0);
  const [pending, setPending] = useState(true);

  useEffect(() => {
    const fn = () => setTick((t) => t + 1);
    listeners.add(fn);
    /* boot from cache on mount so cached books paint immediately */
    boot();
    fn();
    return () => { listeners.delete(fn); };
  }, []);

  useEffect(() => {
    let alive = true;
    setPending(true);
    (async () => {
      await loadManifest();
      const ids = key ? key.split(",") : [];
      await Promise.all(ids.map((id) => loadBook(id)));
      if (alive) setPending(false);
    })();
    return () => { alive = false; };
  }, [key]);

  return { books: BOOKS, manifest, gated, pending, version: tick };
}
