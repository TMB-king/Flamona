/* The shape of a lesson, and the one helper every page needs.
   Deliberately tiny: importing this must never pull in lesson content. */
export type Bi = { en: string; uz: string };

export interface FormRow { subject: string; aff: string; neg: string; q: string }
export interface UseCard { title: Bi; rule: Bi; ex: string; uzEx: string }
export interface SpellRule { rule: Bi; ex: string }
export interface Mistake { wrong: string; right: string; note: Bi }
export interface QuizItem { q: string; options: string[]; a: number; why: Bi }

/* mini-games that sit between the sections of a lesson */
export type Game =
  | { type: "match"; title: Bi; hint: Bi; pairs: [string, string][] }
  | { type: "sort"; title: Bi; hint: Bi; buckets: string[]; items: { w: string; b: number }[] }
  | { type: "build"; title: Bi; hint: Bi; sentences: { words: string[]; uz: string }[] }
  | { type: "speed"; title: Bi; hint: Bi; seconds: number; items: { q: string; options: [string, string]; a: number }[] };

export interface Lesson {
  slug: string;
  title: string;
  level: string;
  essence: Bi;
  /* optional heading overrides for topics that are not "forms/uses" shaped */
  labels?: { forms?: Bi; uses?: Bi; mistakes?: Bi };
  /* the 20-question checkpoint test for this topic */
  test?: QuizItem[];
  /* up to three games, placed after forms, after rules, after mistakes */
  games?: Game[];
  /* the words used in this lesson, with Uzbek meanings */
  vocab?: { w: string; uz: string; pos?: string }[];
  forms: { caption: Bi; head: [string, string, string, string]; rows: FormRow[] };
  uses: UseCard[];
  spelling: { title: Bi; rules: SpellRule[] };
  signals: { title: Bi; words: string[] };
  mistakes: Mistake[];
  quiz: QuizItem[];
}

export const slugify = (s: string) =>
  s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
