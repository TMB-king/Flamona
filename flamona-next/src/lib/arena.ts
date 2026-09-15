"use client";
/* ============================================================
   Arena — three stages, three games, one road across Uzbekistan.

   A lesson's three mini-games (the same match / sort / build /
   speed games that sit between its sections) become three
   BATTLES. Every right answer is a hit on the stage's guardian;
   every wrong one costs the owl a heart. Beat all three and the
   lesson is cleared in the Arena.

   The cast is drawn for Flamona — a stylised 3D owl (the brand
   mark, stood up and given feet) against three guardians from
   Uzbek nature: a desert fox at Registon, a mountain wolf on a
   Chimgan bridge, a snow leopard under the walls of Khiva.
   Pictures live beside the karaoke audio, in storage.

   Nothing here touches the server: cleared lessons and best
   runs are kept in this browser, XP goes through the store.
   ============================================================ */

const BASE = "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/arena/";

export type HeroPose = "idle" | "attack" | "hurt" | "win";

export interface Guardian {
  id: "tulki" | "bori" | "ilvirs";
  name: { en: string; uz: string };
  /** where the fight happens */
  place: { en: string; uz: string };
  /** one line the guardian says when you arrive */
  taunt: { en: string; uz: string };
  /** how many hits it takes */
  hp: number;
  img: string;
  bg: string;
}

export const GUARDIANS: Guardian[] = [
  {
    id: "tulki",
    name: { en: "Tulki the Fox", uz: "Tulki" },
    place: { en: "Registon, Samarkand", uz: "Registon, Samarqand" },
    taunt: { en: "Every word you miss is mine.", uz: "Har xato so'zing — meniki." },
    hp: 5, img: BASE + "tulki.webp", bg: BASE + "bg-registon.webp",
  },
  {
    id: "bori",
    name: { en: "Bo'ri the Wolf", uz: "Bo'ri" },
    place: { en: "Chimgan bridge", uz: "Chimyon ko'prigi" },
    taunt: { en: "Nobody crosses without the right order.", uz: "To'g'ri tartibsiz hech kim o'tmaydi." },
    hp: 5, img: BASE + "bori.webp", bg: BASE + "bg-chimgan.webp",
  },
  {
    id: "ilvirs",
    name: { en: "Ilvirs the Snow Leopard", uz: "Ilvirs" },
    place: { en: "Walls of Khiva", uz: "Xiva devorlari" },
    taunt: { en: "Fast — or not at all.", uz: "Tez — yoki umuman yo'q." },
    hp: 6, img: BASE + "ilvirs.webp", bg: BASE + "bg-khiva.webp",
  },
];

export const HERO: Record<HeroPose, string> = {
  idle: BASE + "owl-idle.webp",
  attack: BASE + "owl-attack.webp",
  hurt: BASE + "owl-hurt.webp",
  win: BASE + "owl-win.webp",
};

export const HEARTS = 3;
export const XP_STAGE = 10;
export const XP_CLEAR = 30;

/* ---------------------------------------------------------- what the learner did */
const KEY = "vw_arena";
export interface ArenaRec {
  /** lesson slug → best hearts left at the end (3 = flawless) */
  cleared: Record<string, number>;
  runs: number;
}
export function readArena(): ArenaRec {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    if (v && typeof v === "object") return { cleared: v.cleared || {}, runs: +v.runs || 0 };
  } catch {}
  return { cleared: {}, runs: 0 };
}
export function recordClear(slug: string, hearts: number): ArenaRec {
  const r = readArena();
  r.cleared[slug] = Math.max(r.cleared[slug] || 0, hearts);
  r.runs += 1;
  try { localStorage.setItem(KEY, JSON.stringify(r)); } catch {}
  return r;
}

export function shuffle<T>(a: T[]): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
