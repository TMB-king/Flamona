/* ============================================================
   Writing · Samples — the shape of one worked answer.

   A sample is not just a model text. It is a text with the
   examiner's reading of it laid on top: which sentence does
   which job, where the data goes, which words are worth
   stealing. The essay itself is stored with a light markup so
   the annotation lives inside the sentence it belongs to and
   cannot drift away from it.

   Markup (parsed by `parseLine` in ./markup):
     [[k|Label]]   a bracket chip  — names the job of what follows
     {k|text}      a coloured run  — the text doing that job
   where k is one of the seven roles below. Everything else is
   plain text. Strip the markup and you have the clean essay,
   which is exactly what the rewriting drill types against.
   ============================================================ */

/** The seven jobs a stretch of an IELTS answer can be doing. */
export type Role = "p" | "o" | "d" | "r" | "e" | "c" | "v";

export const ROLE_EN: Record<Role, string> = {
  p: "Paraphrase",
  o: "Position / overview",
  d: "Data & comparison",
  r: "Reason",
  e: "Example / result",
  c: "Linking",
  v: "Topic vocabulary",
};
export const ROLE_UZ: Record<Role, string> = {
  p: "Savolni qayta yozish",
  o: "Fikr / umumiy manzara",
  d: "Raqam va taqqoslash",
  r: "Sabab",
  e: "Misol / natija",
  c: "Bogʻlovchi",
  v: "Mavzu lugʻati",
};
export const ROLES: Role[] = ["p", "o", "d", "r", "e", "c", "v"];

export interface Figure {
  /** inline SVG, drawn from the data so the numbers always match the text */
  svg?: string;
  /** or a hosted picture — the maps */
  img?: string;
  caption: string;
  alt?: string;
}

export interface Para {
  /** what this paragraph is for — shown in the left margin */
  role: string;
  /** the annotated text */
  text: string;
}

/** A dashed structure box: the plan the writer worked from. */
export interface PlanBox { box: string; lines: string[] }

/** One column of the topic-vocabulary slide. */
export interface VocabCol { head: string; k: Role; items: { en: string; uz: string }[] }

/** Version I → Version II: the same idea written twice. */
export interface Lift { from: string; to: string; why: string }

export interface Sample {
  id: string;
  task: 1 | 2;
  band: 7 | 8;
  /** Task 1: Bar chart, Line graph, Table, Pie chart, Mixed, Process, Map.
      Task 2: Opinion, Discussion, Advantages & disadvantages, Problem & solution, Two-part question. */
  kind: string;
  level: "Academic" | "General";
  title: string;
  /** the question exactly as it would appear on the paper */
  prompt: string;
  figure?: Figure;
  /** filled by the index from the stripped text */
  words?: number;
  minutes: number;
  paras: Para[];
  plan: PlanBox[];
  vocab: VocabCol[];
  /** why the examiner lands on this band — one line per criterion */
  why: { crit: string; note: string }[];
  /** the same sentence at a lower and a higher band */
  lift: Lift[];
  /** what stops this script going higher (band 7) or what holds it at 8 */
  ceiling: string;
}
