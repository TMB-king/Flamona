import raw from "@data/words.json";
import type { Book, SeriesItem, Unit, WordFull } from "./types";

const DATA = raw as unknown as { SERIES: SeriesItem[]; BOOK5: Book; BOOK6: Book };

export const SERIES: SeriesItem[] = DATA.SERIES;
export const BOOK5: Book = DATA.BOOK5;
export const BOOK6: Book = DATA.BOOK6;
export const BOOKS: Record<string, Book> = { book5: BOOK5, book6: BOOK6 };

export const ALL_WORDS: WordFull[] = [BOOK5, BOOK6].flatMap((b) =>
  b.units.flatMap((u) =>
    u.words.map((w) => ({ ...w, unitId: u.id, unitName: u.name, unitN: u.n, bookId: b.id }))
  )
);

const byId = new Map(ALL_WORDS.map((w) => [w.id, w]));
export const wordById = (id: string): WordFull | undefined => byId.get(id);

export function book(id?: string): Book {
  return (id && BOOKS[id]) || BOOK6;
}
export function unitById(id: string): Unit | undefined {
  for (const b of [BOOK5, BOOK6]) {
    const u = b.units.find((u) => u.id === id);
    if (u) return u;
  }
  return undefined;
}

const todayStr = () => new Date().toISOString().slice(0, 10);

/** Deterministic word of the day, seeded by the date (Book 6 pool). */
export function wordOfDay(): WordFull {
  const seed = parseInt(todayStr().replace(/-/g, ""), 10);
  const pool = ALL_WORDS.filter((w) => w.bookId === "book6");
  const list = pool.length ? pool : ALL_WORDS;
  return list[seed % list.length];
}

/* ---------- text helpers (ported from the original VW build) ---------- */
export const esc = (s?: string) =>
  (s == null ? "" : String(s)).replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c] as string));

/** fold for search: lowercase + strip every apostrophe variant. */
export const fold = (s?: string) =>
  (s == null ? "" : String(s)).toLowerCase().replace(/['`´ʻʼ‘’]/g, "");

export function posGroup(pos?: string): "noun" | "verb" | "adjective" | "adverb" | "phrase" {
  if (!pos) return "phrase";
  const p = pos.toLowerCase();
  if (p.includes("noun")) return "noun";
  if (p.includes("adj")) return "adjective";
  if (p.includes("adverb")) return "adverb";
  if (p.includes("verb")) return "verb";
  return "phrase";
}

/** Bold the headword (and simple inflections) inside an example sentence. */
export function exBoldParts(text: string, word: string): { t: string; b: boolean }[] {
  const base = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp("\\b(" + base + "(?:s|es|ed|d|ing|ises|ised)?)\\b", "gi");
  const out: { t: string; b: boolean }[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ t: text.slice(last, m.index), b: false });
    out.push({ t: m[0], b: true });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ t: text.slice(last), b: false });
  return out;
}

export function searchWords(q: string, limit = 60): WordFull[] {
  const f = fold(q.trim());
  if (!f) return [];
  return ALL_WORDS.filter(
    (w) => fold(w.word).includes(f) || fold(w.en).includes(f) || fold(w.uz).includes(f)
  ).slice(0, limit);
}
