import raw from "@data/words.json";
import type { Book, SeriesItem, Unit, WordFull } from "./types";

const DATA = raw as unknown as { SERIES: SeriesItem[]; BOOK5: Book; BOOK6: Book };

export const SERIES: SeriesItem[] = DATA.SERIES;
export const BOOK5: Book = DATA.BOOK5;
export const BOOK6: Book = DATA.BOOK6;

/* Live book registry. Books 5 & 6 travel in the bundle for instant first paint;
   every other book (book1–4, satmath) is fetched from the gated `content` edge
   function by src/lib/content.ts and registered here, so book()/unitById()/
   wordById() resolve words from server-loaded books exactly like bundled ones. */
export const BOOKS: Record<string, Book> = { book5: BOOK5, book6: BOOK6 };

const flatten = (b: Book): WordFull[] =>
  b.units.flatMap((u) =>
    u.words.map((w) => ({ ...w, unitId: u.id, unitName: u.name, unitN: u.n, bookId: b.id }))
  );

/** The bundled words (book5 + book6) — kept for first-paint consumers. */
export const ALL_WORDS: WordFull[] = [BOOK5, BOOK6].flatMap(flatten);

const byId = new Map(ALL_WORDS.map((w) => [w.id, w]));
/** Resolves any word — bundled or from a registered server-loaded book. */
export const wordById = (id: string): WordFull | undefined => byId.get(id);

/** content.ts feeds server-loaded books in here (legacy rebuild()). */
export function registerBook(b: Book) {
  BOOKS[b.id] = b;
  for (const w of flatten(b)) byId.set(w.id, w);
}

/** Every word across all registered books (legacy VW.ALL_WORDS). */
export function allWords(): WordFull[] {
  return Object.values(BOOKS).flatMap(flatten);
}

export function book(id?: string): Book {
  return (id && BOOKS[id]) || BOOK6;
}
export function unitById(id: string): Unit | undefined {
  for (const b of Object.values(BOOKS)) {
    const u = b.units.find((u) => u.id === id);
    if (u) return u;
  }
  return undefined;
}

const todayStr = () => new Date().toISOString().slice(0, 10);

/** fold for search: lowercase + strip every apostrophe variant. */
export const fold = (s?: string) =>
  (s == null ? "" : String(s)).toLowerCase().replace(/['`´ʻʼ‘’]/g, "");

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
