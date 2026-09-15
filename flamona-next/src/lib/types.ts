export type Cefr = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface Word {
  id: string;
  word: string;
  pos: string;
  en: string;
  uz: string;
  simpleEn: string;
  simpleUz: string;
  exEn: string;
  exUz: string;
  cefr: Cefr;
  pron?: string;
}
export interface WordFull extends Word {
  unitId: string;
  unitName: string;
  unitN: number;
  bookId: string;
}
export interface Unit {
  id: string;
  n: number;
  name: string;
  subtitle?: string;
  words: Word[];
}
export interface Book {
  id: string;
  title: string;
  series?: string;
  edition?: string;
  level: string;
  units: Unit[];
  totalWords?: number;
}
export interface SeriesItem {
  id: string;
  n: number;
  title: string;
  level: string;
  words: number;
  available: boolean;
}

export interface SrsEntry { box: number; due: string }

export interface VocabState {
  xp: number;
  streak: number;
  lastActive: string | null;
  studied: Record<string, boolean>;
  bookmarks: Record<string, boolean>;
  srs: Record<string, SrsEntry>;
  quizzesTaken: number;
  bestQuiz: number;
  pro: boolean;
  banned: boolean;
  plan: string;
  theme: "light" | "dark";
  font: string;
  /** interface language — "en" (default) or "uz" */
  lang: "en" | "uz";
  name: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  created_at?: string;
}
