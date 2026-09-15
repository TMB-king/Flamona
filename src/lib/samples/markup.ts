/* Samples — the little markup language, and the two things we do with it:
   render it (chips + coloured runs) and strip it (the clean text the
   rewriting drill types against). */
import type { Role } from "./types";

export type Token =
  | { t: "text"; s: string }
  | { t: "run"; k: Role; s: string }
  | { t: "chip"; k: Role; s: string };

const RX = /\[\[([a-z])\|([^\]]*)\]\]|\{([a-z])\|([^}]*)\}/g;
const KEYS = new Set(["p", "o", "d", "r", "e", "c", "v"]);

export function parseLine(src: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  RX.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = RX.exec(src))) {
    if (m.index > last) out.push({ t: "text", s: src.slice(last, m.index) });
    const chip = m[1] !== undefined;
    const k = (chip ? m[1] : m[3]) as Role;
    const body = chip ? m[2] : m[4];
    if (!KEYS.has(k)) out.push({ t: "text", s: body });
    else out.push(chip ? { t: "chip", k, s: body } : { t: "run", k, s: body });
    last = m.index + m[0].length;
  }
  if (last < src.length) out.push({ t: "text", s: src.slice(last) });
  return out;
}

/** The essay with every mark taken off: chips vanish, runs keep their words.
    Whitespace is tidied so the typing target never carries a double space. */
export function strip(src: string): string {
  return src
    .replace(/\[\[[a-z]\|[^\]]*\]\]/g, "")
    .replace(/\{[a-z]\|([^}]*)\}/g, "$1")
    .replace(/[ \t]+/g, " ")
    .replace(/ ([,.;:!?])/g, "$1")
    .trim();
}

export const countWords = (s: string) => (s.trim() ? s.trim().split(/\s+/).length : 0);
