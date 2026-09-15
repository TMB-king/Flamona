/* Lessons arrive one at a time. Each unit file is its own chunk, so a learner
   downloads the lesson in front of them and nothing else — the road, the
   dashboard and the mock page never carry the course text at all. */
import type { Lesson } from "./lesson-core";
import { LESSON_INDEX } from "./lesson-index";

const LOADERS: Record<string, () => Promise<Record<string, Lesson>>> = {
  grammar: () => import("./grammar").then((m) => m.UNIT1),
  grammar2: () => import("./grammar2").then((m) => m.UNIT2_A),
  grammar3: () => import("./grammar3").then((m) => m.UNIT2_B),
  grammar4: () => import("./grammar4").then((m) => m.UNIT2_C),
  grammar5: () => import("./grammar5").then((m) => m.UNIT3_A),
  grammar6: () => import("./grammar6").then((m) => m.UNIT3_B),
  grammar7: () => import("./grammar7").then((m) => ({ ...m.UNIT3_C, ...m.UNIT4_A })),
  grammar8: () => import("./grammar8").then((m) => m.UNIT4_B),
  grammar9: () => import("./grammar9").then((m) => ({ ...m.UNIT4_C, ...m.UNIT5_A })),
  grammar10: () => import("./grammar10").then((m) => m.UNIT5_B),
  grammar11: () => import("./grammar11").then((m) => m.UNIT5_C),
  grammar12: () => import("./grammar12").then((m) => m.UNIT6_A),
  grammar13: () => import("./grammar13").then((m) => m.UNIT6_B),
  /* A2 */
  grammar14: () => import("./grammar14").then((m) => m.UNIT7_A),
  grammar15: () => import("./grammar15").then((m) => m.UNIT7_B),
  grammar16: () => import("./grammar16").then((m) => m.UNIT7_C),
  grammar17: () => import("./grammar17").then((m) => m.UNIT8_A),
  grammar18: () => import("./grammar18").then((m) => m.UNIT8_B),
  grammar19: () => import("./grammar19").then((m) => m.UNIT8_C),
  grammar20: () => import("./grammar20").then((m) => m.UNIT9_A),
  grammar21: () => import("./grammar21").then((m) => m.UNIT9_B),
  grammar22: () => import("./grammar22").then((m) => m.UNIT9_C),
  grammar23: () => import("./grammar23").then((m) => m.UNIT10_A),
  grammar24: () => import("./grammar24").then((m) => m.UNIT10_B),
  grammar25: () => import("./grammar25").then((m) => m.UNIT10_C),
};

const cache = new Map<string, Lesson>();

/** The lesson behind a slug, fetched once and then kept for this session. */
export async function getLessonAsync(slug: string | null | undefined): Promise<Lesson | null> {
  if (!slug) return null;
  const hit = cache.get(slug);
  if (hit) return hit;
  const ref = LESSON_INDEX[slug];
  if (!ref) return null;
  const load = LOADERS[ref.mod];
  if (!load) return null;
  try {
    const group = await load();
    const lesson = group[slug] ?? null;
    if (lesson) cache.set(slug, lesson);
    return lesson;
  } catch {
    return null;
  }
}
