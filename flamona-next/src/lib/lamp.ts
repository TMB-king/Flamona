"use client";
/* ============================================================
   The Lamp — Flamona's daily magazine.

   One prepared piece every morning at 08:00 Tashkent, written three
   times over (A2 · B1 · B2) so the same story meets every learner
   where they are. Nothing here is news: the pieces are written ahead,
   sit in a queue, and become visible the moment their publish_at
   passes — which is why no scheduler is needed to "release" one.

   Backed by:
     - rpc lamp_feed(limit, offset)  the covers, newest first
     - rpc lamp_issue(slug)          one issue in full
     - rpc lamp_unread()             badge count + the newest issue
     - rpc lamp_mark(...)            opened / kept / finished
   ============================================================ */
import { supabase, hasSupabase } from "./supabase/client";
import { K } from "./keys";

export type LampLevel = "a2" | "b1" | "b2";
export const LAMP_LEVELS: LampLevel[] = ["a2", "b1", "b2"];
export const LEVEL_LABEL: Record<LampLevel, string> = { a2: "Easy", b1: "Steady", b2: "Full" };
export const LEVEL_NOTE: Record<LampLevel, { en: string; uz: string }> = {
  a2: { en: "Short sentences, plain words", uz: "Qisqa gaplar, oddiy so'zlar" },
  b1: { en: "The everyday version", uz: "Kundalik variant" },
  b2: { en: "Longer, with more shade to it", uz: "Uzunroq, nozik ma'nolar bilan" },
};

export type Block = [kind: string, text: string];
export interface LampWord { w: string; uz: string; en: string }

export interface LampCover {
  id: number;
  slug: string;
  publish_at: string;
  cat: string;
  kicker: string | null;
  /** an ink drawing for this morning, or nothing */
  hero: string | null;
  title: Record<LampLevel, string>;
  excerpt: Record<LampLevel, string>;
  mins: Record<LampLevel, number>;
  uz_note: string | null;
  read: boolean;
  saved: boolean;
  done: boolean;
}
export interface LampIssue extends LampCover {
  body: Record<LampLevel, Block[]>;
  words: LampWord[];
}

/* ---------------- the reader's chosen level ---------------- */

/* The Lamp follows the level the placement test found, but a learner who
   wants an easier morning may say so, and that choice sticks. */
export function bandToLamp(band?: string | null): LampLevel {
  const b = (band || "").toUpperCase();
  if (b === "A1" || b === "A2") return "a2";
  if (b === "B1") return "b1";
  return b ? "b2" : "b1";
}
export function readLampLevel(band?: string | null): LampLevel {
  try {
    const v = localStorage.getItem(K.lampLevel);
    if (v === "a2" || v === "b1" || v === "b2") return v;
    /* not chosen yet: follow the band the placement test found */
    return bandToLamp(band || localStorage.getItem(K.level));
  } catch {}
  return bandToLamp(band);
}
export function writeLampLevel(l: LampLevel): void {
  try { localStorage.setItem(K.lampLevel, l); } catch {}
}

/* ---------------- reading the magazine ---------------- */

export async function fetchFeed(limit = 40, offset = 0): Promise<LampCover[]> {
  if (!hasSupabase) return [];
  try {
    const { data, error } = await supabase().rpc("lamp_feed", { p_limit: limit, p_offset: offset });
    if (error || !Array.isArray(data)) return [];
    return data as LampCover[];
  } catch { return []; }
}

export async function fetchIssue(slug: string): Promise<LampIssue | null> {
  if (!hasSupabase) return null;
  try {
    const { data, error } = await supabase().rpc("lamp_issue", { p_slug: slug });
    if (error || !data) return null;
    return data as LampIssue;
  } catch { return null; }
}

export interface LampUnread {
  /** unopened mornings from the last week — what the badge shows */
  count: number;
  /** every issue out so far, badge or not */
  archive?: number;
  latest: { slug: string; title: Record<LampLevel, string>; kicker: string | null;
            cat: string; publish_at: string; seen: boolean } | null;
}
export async function fetchUnread(): Promise<LampUnread> {
  if (!hasSupabase) return { count: 0, latest: null };
  try {
    const { data, error } = await supabase().rpc("lamp_unread");
    if (error || !data) return { count: 0, latest: null };
    return data as LampUnread;
  } catch { return { count: 0, latest: null }; }
}

export async function markIssue(
  slug: string,
  m: { read?: boolean; saved?: boolean; done?: boolean; level?: LampLevel },
): Promise<void> {
  if (!hasSupabase) return;
  try {
    await supabase().rpc("lamp_mark", {
      p_slug: slug,
      p_read: m.read ?? null,
      p_saved: m.saved ?? null,
      p_done: m.done ?? null,
      p_level: m.level ?? null,
    });
    /* the badge in the sidebar is listening */
    window.dispatchEvent(new CustomEvent("fl-lamp"));
  } catch { /* the page still shows what it has */ }
}

/* ---------------- small helpers the pages share ---------------- */

/** "Today", "Yesterday", or "3 September" — issues are dated, not timestamped. */
export function issueDate(iso: string, uz = false): string {
  const d = new Date(iso);
  const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
  const diff = Math.round((day(new Date()) - day(d)) / 86400000);
  if (diff === 0) return uz ? "Bugun" : "Today";
  if (diff === 1) return uz ? "Kecha" : "Yesterday";
  return d.toLocaleDateString(uz ? "uz-UZ" : "en-GB", { day: "numeric", month: "long" });
}

export const CAT_LABEL: Record<string, string> = {
  history: "History", culture: "Culture", science: "Science", portrait: "Portrait",
  language: "Language", nature: "Nature", craft: "Craft",
};

/** Words in the piece, so a cover can say how long the morning will take. */
export function bodyWords(body: Block[]): number {
  return body.reduce((n, b) => n + (b[1] || "").split(/\s+/).filter(Boolean).length, 0);
}
