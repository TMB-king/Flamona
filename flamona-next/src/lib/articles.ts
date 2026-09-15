"use client";
/* ============================================================
   Articles module — shared data layer.
   Ported from legacy /root/flamona/articles.html (inline JS).
   Edge functions used (contracts identical to legacy):
     - articles_api      list / like / save / copy_strike
     - article_tasks_api progress / stats / get / quiz_get /
                         quiz_submit / submit_summary / submit_retelling
     - article_tts       get / gen / enc / finish  (driver protocol)
     - vocab_api         lookup / list / unlink
   localStorage keys are kept IDENTICAL to legacy (per-user keys
   are suffixed with `_<uid>` exactly like legacy `K(base)`).
   ============================================================ */
import { supabase, hasSupabase } from "./supabase/client";
import { invokeEdge } from "./edge";

/* ---------------- types ---------------- */
export type BodyBlock = [kind: string, text: string]; // 'p' | 'h2' | 'tip' | 'img'
export interface Article {
  id: string;
  cat: string;
  level: string;
  mins: number;
  title: string;
  excerpt: string;
  body: BodyBlock[];
  locked?: boolean;
}
export interface VocabSense { pos?: string; en?: string; uz?: string }
export interface VocabEntry {
  word: string;
  base?: string;
  pron?: string;
  pos?: string;
  en?: string;
  uz?: string;
  senses?: VocabSense[];
  examples?: string[];
}
export type TaskKind = "summary" | "retelling" | "quiz";
export interface TaskScore { score: number; xp: number }
export interface TaskRow {
  article_id?: string;
  kind: string;
  score: number;
  xp: number;
  text?: string;
  feedback?: string;
  seconds?: number;
  attempts?: number;
  audio_path?: string;
  updated_at?: string;
  history?: unknown;
}
export interface QuizQuestion { type: "mcq" | "tf" | "gap"; q: string; options: string[] }
export interface HlItem { t: string; c: string }
export interface ReadPos { p: number; y: number; t: number }
export interface ReadDay { n: number; ids: string[] }
/* server payloads are loose; keep an indexed shape for edge results */
export interface EdgeResult {
  ok?: boolean;
  error?: string;
  message?: string;
  detail?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [k: string]: any;
}

/* ---------------- localStorage plumbing (keys identical to legacy) ---------------- */
const lsGet = (k: string): string | null => { try { return localStorage.getItem(k); } catch { return null; } };
const lsSet = (k: string, v: string): void => { try { localStorage.setItem(k, v); } catch {} };
const lsDel = (k: string): void => { try { localStorage.removeItem(k); } catch {} };
const parse = <T,>(s: string | null, fallback: T): T => { try { return s ? (JSON.parse(s) as T) : fallback; } catch { return fallback; } };

/** Per-user key, exactly like legacy `K(base)` = base + '_' + UID. */
export const K = (uid: string, base: string): string => `${base}_${uid || "anon"}`;
export function uidOf(user: { id?: string } | null | undefined): string {
  if (user && user.id) return user.id;
  return lsGet("vw_uid") || "anon";
}

/** One-time migrations, ported verbatim from legacy so a user coming
    from the old page keeps (or correctly resets) their data. */
export function runMigrations(uid: string): void {
  try {
    lsDel("vw_art_hl");
    lsDel("vw_art_cache");
    if (!lsGet(K(uid, "vw_hl_reset1"))) {
      lsDel(K(uid, "vw_art_hl"));
      lsDel(K(uid, "vw_art_hl_at"));
      lsSet(K(uid, "vw_hl_reset1"), "1");
    }
    if (!lsGet(K(uid, "vw_reader_pref_mig1"))) {
      ["vw_art_font", "vw_art_fs", "vw_art_hl_color"].forEach((base) => {
        const g = lsGet(base);
        if (g !== null && lsGet(K(uid, base)) === null) lsSet(K(uid, base), g);
        lsDel(base);
      });
      lsSet(K(uid, "vw_reader_pref_mig1"), "1");
    }
    if (!lsGet(K(uid, "vw_art_theme_mig2"))) {
      const oldT = lsGet(K(uid, "vw_art_theme"));
      if (oldT === "yellow" && lsGet(K(uid, "vw_art_sepia")) === null) lsSet(K(uid, "vw_art_sepia"), "1");
      lsDel(K(uid, "vw_art_theme"));
      lsDel("vw_art_theme");
      lsSet(K(uid, "vw_art_theme_mig2"), "1");
    }
  } catch {}
}

/* ---------------- fallback article set (used when the server is unreachable) ---------------- */
export const FALLBACK_ARTICLES: Article[] = [
  { id: "habits", cat: "Self-growth", level: "Intermediate", mins: 4,
    title: "How small habits change everything",
    excerpt: "Big results rarely come from big moments. They come from tiny actions repeated every single day.",
    body: [
      ["p", "When people want to change their lives, they often look for one huge, dramatic step. They imagine a single decision that will fix everything overnight. But real change almost never works that way."],
      ["p", "Instead, lasting change is built from small habits — actions so small they feel almost too easy. Reading one page. Learning five new words. Walking for ten minutes. On their own, these moments seem meaningless. Repeated for months, they become powerful."],
      ["h2", "The power of one percent"],
      ["p", "Imagine improving at something by just one percent each day. In a single day, the difference is invisible. But over a year, those tiny gains add up and compound into something remarkable. This is why consistency beats intensity."],
      ["tip", "Tip for learners: instead of studying English for three hours once a week, study for fifteen minutes every day. Your brain remembers far more when learning is spread out."],
      ["p", "The lesson is simple but hard to accept: you do not need to be extraordinary today. You only need to show up, do a little, and come back tomorrow. The results will take care of themselves."],
    ] },
  { id: "sleep", cat: "Science", level: "Intermediate", mins: 5,
    title: "Why your brain needs sleep to learn",
    excerpt: "You do not truly learn something while studying it. You learn it while you sleep.",
    body: [
      ["p", "Most of us treat sleep as wasted time — hours we could spend working, studying, or scrolling on our phones. But scientists now believe sleep is one of the most important tools for learning anything, including a new language."],
      ["h2", "Memory moves at night"],
      ["p", "During the day, your brain collects new information and stores it in a temporary place. While you sleep, especially during deep sleep, your brain replays what you learned and moves it into long-term memory. Without enough sleep, much of what you studied simply fades away."],
      ["tip", "Tip: reviewing new vocabulary shortly before bed can help your brain lock it in overnight. A short review in the morning strengthens it again."],
      ["p", "Sleep also clears out mental \"waste\" that builds up during the day, leaving your mind fresh and ready to focus. This is why a tired brain struggles to concentrate and forgets things quickly."],
      ["p", "So the next time you feel guilty about resting, remember: sleep is not the opposite of hard work. It is part of it."],
    ] },
  { id: "reading", cat: "Language", level: "Beginner", mins: 3,
    title: "The quiet superpower of reading",
    excerpt: "Reading is the easiest way to meet thousands of words in their natural home.",
    body: [
      ["p", "If you want to speak a language well, there is one habit that helps more than almost any other: reading. Not studying grammar rules for hours, but simply reading things you enjoy."],
      ["p", "When you read, you meet words again and again in different sentences. Slowly, without even trying, you begin to feel what each word means and how it is used. This is how children learn their first language, and it works for adults too."],
      ["tip", "Tip: choose texts that are slightly easier than you think you need. If you understand most of the words, your brain can guess the rest — and that guessing is where learning happens."],
      ["p", "You do not need to understand every word. Keep moving, enjoy the story or idea, and trust that your vocabulary is growing with every page. The words you meet often will stay with you the longest."],
    ] },
  { id: "mistakes", cat: "Mindset", level: "Beginner", mins: 3,
    title: "Why mistakes are a good sign",
    excerpt: "The learners who improve fastest are usually the ones brave enough to be wrong.",
    body: [
      ["p", "Many people stay silent when learning a language because they are afraid of making mistakes. They wait until their sentence is perfect — and so they never speak at all."],
      ["p", "But mistakes are not failures. They are proof that you are trying something slightly beyond your current level, which is exactly where growth happens. Every mistake shows your brain what to fix next."],
      ["tip", "Tip: set a goal to make at least five mistakes every day. It sounds strange, but it frees you to speak, experiment, and improve without fear."],
      ["p", "The most fluent speakers were once beginners who spoke badly, laughed at themselves, and kept going. Give yourself permission to be imperfect. That is the fastest road to getting better."],
    ] },
  { id: "focus", cat: "Productivity", level: "Advanced", mins: 5,
    title: "Deep focus in a distracted world",
    excerpt: "Attention is becoming rare — and that makes the ability to focus more valuable than ever.",
    body: [
      ["p", "We live in a world designed to interrupt us. Notifications, messages, and endless feeds compete for every second of our attention. In this environment, the ability to focus deeply on one task has become a rare and valuable skill."],
      ["h2", "What deep focus really means"],
      ["p", "Deep focus is the state of working on something difficult without distraction for a meaningful stretch of time. In this state, we learn faster, think more clearly, and produce our best work. Yet most people rarely experience it, because they check their phone every few minutes."],
      ["tip", "Tip: try studying in blocks of twenty-five minutes with your phone in another room. Even a short block of true focus is worth more than an hour of divided attention."],
      ["p", "The good news is that focus is a skill, not a gift. Like a muscle, it grows stronger the more you train it. Start small, protect your attention, and you will be able to do work that distracted minds cannot."],
    ] },
];

export const SECTION_DESC: Record<string, string> = {
  "All articles": "Short, readable English articles to grow your vocabulary in context. Read at your level, meet new words naturally, then take them into your studies.",
  "Self-growth": "Ideas and habits to help you become a little better every day.",
  "Science": "Curious, easy-to-read pieces about how the world and the mind work.",
  "Language": "Practical thoughts on learning English and languages faster.",
  "Mindset": "Short reads on confidence, courage and how you think about yourself.",
  "Productivity": "Focus, attention and getting meaningful work done.",
};

/* ---------------- edge function wrappers ---------------- */
async function callEdge(name: string, body: Record<string, unknown>): Promise<EdgeResult | null> {
  const { data, error } = await invokeEdge(name, body);
  if (error) return { ok: false, message: error };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let d: any = data;
  if (typeof d === "string") { try { d = JSON.parse(d); } catch {} }
  return (d as EdgeResult) ?? null;
}
export const artApi = (action: string, extra?: Record<string, unknown>): Promise<EdgeResult | null> =>
  callEdge("articles_api", { action, ...(extra || {}) });
export const tasksApi = (action: string, extra?: Record<string, unknown>): Promise<EdgeResult | null> =>
  callEdge("article_tasks_api", { action, ...(extra || {}) });
export const vocApi = (action: string, extra?: Record<string, unknown>): Promise<EdgeResult | null> =>
  callEdge("vocab_api", { action, ...(extra || {}) });
export const ttsApi = (payload: Record<string, unknown>): Promise<EdgeResult | null> =>
  callEdge("article_tts", payload);

/* ---------------- article cache (same slot the legacy page used) ---------------- */
export interface CachedList {
  articles: Article[];
  counts: Record<string, number>;
  liked: string[];
  saved: string[];
  ai: boolean;
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function mapArticles(rows: any[]): Article[] {
  return (rows || []).map((a) => ({
    id: String(a.id),
    cat: String(a.cat || ""),
    level: String(a.level || ""),
    mins: Number(a.mins) || 0,
    title: String(a.title || ""),
    excerpt: String(a.excerpt || ""),
    body: Array.isArray(a.body) ? (a.body as BodyBlock[]) : [],
    locked: !!a.locked,
  }));
}
export function loadCache(uid: string): CachedList | null {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const c = parse<any>(lsGet(K(uid, "vw_art_cache")), null);
  if (!c || c.access === false) return null; // don't reveal cached articles to a locked user
  if (!Array.isArray(c.articles) || !c.articles.length) return null;
  return {
    articles: mapArticles(c.articles),
    counts: c.counts || {},
    liked: Array.isArray(c.liked) ? c.liked : [],
    saved: Array.isArray(c.saved) ? c.saved : [],
    ai: c.ai !== undefined ? !!c.ai : true,
  };
}
export function saveCache(uid: string, d: EdgeResult): void {
  lsSet(K(uid, "vw_art_cache"), JSON.stringify({
    access: true,
    limited: !!d.limited,
    freeCount: d.freeCount || 2,
    articles: d.articles,
    counts: d.counts,
    liked: d.liked,
    saved: d.saved,
  }));
}
export function clearCache(uid: string): void { lsDel(K(uid, "vw_art_cache")); }

/* ---------------- highlights (per-user, cloud-synced last-write-wins) ---------------- */
export const normHL = (item: HlItem | string): HlItem =>
  typeof item === "string" ? { t: item, c: "#fde68a" } : { t: String(item.t || ""), c: item.c || "#fde68a" };

export function loadHL(uid: string): Record<string, (HlItem | string)[]> {
  return parse<Record<string, (HlItem | string)[]>>(lsGet(K(uid, "vw_art_hl")), {}) || {};
}
export function loadHLAt(uid: string): Record<string, number> {
  return parse<Record<string, number>>(lsGet(K(uid, "vw_art_hl_at")), {}) || {};
}
export function saveHLAt(uid: string, o: Record<string, number>): void {
  lsSet(K(uid, "vw_art_hl_at"), JSON.stringify(o));
}
export function saveHL(uid: string, store: Record<string, (HlItem | string)[]>, changedId?: string): void {
  lsSet(K(uid, "vw_art_hl"), JSON.stringify(store));
  if (changedId) { const at = loadHLAt(uid); at[changedId] = Date.now(); saveHLAt(uid, at); }
  queueCloudSave(uid);
}

/* ---------------- reading position (continue reading) ---------------- */
export const READ_DONE_PCT = 96;
export function loadPosStore(uid: string): Record<string, ReadPos> {
  return parse<Record<string, ReadPos>>(lsGet(K(uid, "vw_art_pos")), {}) || {};
}
export function savePosStore(uid: string, pos: Record<string, ReadPos>): void {
  lsSet(K(uid, "vw_art_pos"), JSON.stringify(pos));
  queueCloudSave(uid);
}

/* ---------------- reading days / streak ---------------- */
export function loadDays(uid: string): Record<string, ReadDay> {
  return parse<Record<string, ReadDay>>(lsGet(K(uid, "vw_art_days")), {}) || {};
}
function dkeyOf(d: Date): string {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
export const dkey = (): string => dkeyOf(new Date());
export function streakLen(readDays: Record<string, ReadDay>): number {
  let n = 0;
  const d = new Date();
  if (!readDays[dkey()]) d.setDate(d.getDate() - 1);
  for (;;) {
    const k = dkeyOf(d);
    if (readDays[k] && readDays[k].n > 0) { n++; d.setDate(d.getDate() - 1); } else break;
  }
  return n;
}
/** Mark an article's practice finished today. Returns true if this was
    the first article of the day (legacy showed a streak toast then). */
export function markReadToday(uid: string, id: string): boolean {
  const readDays = loadDays(uid);
  const k = dkey();
  const day = readDays[k] || (readDays[k] = { n: 0, ids: [] });
  if (day.ids.indexOf(id) >= 0) return false;
  day.ids.push(id);
  day.n = day.ids.length;
  lsSet(K(uid, "vw_art_days"), JSON.stringify(readDays));
  queueCloudSave(uid);
  if (day.n === 1) {
    toast("🔥 Daily reading goal done — " + streakLen(readDays) + "-day streak!");
    return true;
  }
  return false;
}

/* ---------------- cloud sync: pos + days + highlights (article_reading table) ---------------- */
let cloudTimer: ReturnType<typeof setTimeout> | null = null;
let cloudDirty = false;
export function queueCloudSave(uid: string): void {
  cloudDirty = true;
  if (!cloudTimer) cloudTimer = setTimeout(() => { void doCloudSave(uid); }, 5000);
}
export async function doCloudSave(uid: string): Promise<void> {
  if (cloudTimer) { clearTimeout(cloudTimer); cloudTimer = null; }
  if (!cloudDirty || !hasSupabase || !uid || uid === "anon") return;
  cloudDirty = false;
  try {
    const hl = loadHL(uid);
    const at = loadHLAt(uid);
    const hlCloud: Record<string, { ts: number; items: (HlItem | string)[] }> = {};
    Object.keys({ ...hl, ...at }).forEach((id) => { hlCloud[id] = { ts: at[id] || 0, items: hl[id] || [] }; });
    await supabase().from("article_reading").upsert(
      { user_id: uid, pos: loadPosStore(uid), days: loadDays(uid), hl: hlCloud, updated_at: new Date().toISOString() },
      { onConflict: "user_id" }
    );
  } catch { cloudDirty = true; }
}
/** Pull the cloud copy and merge (newer wins). Returns which stores changed. */
export async function loadCloudReading(uid: string): Promise<{ changed: boolean; hlChanged: boolean }> {
  if (!hasSupabase || !uid || uid === "anon") return { changed: false, hlChanged: false };
  try {
    const { data: row } = await supabase().from("article_reading").select("pos, days, hl").eq("user_id", uid).maybeSingle();
    if (!row) { queueCloudSave(uid); return { changed: false, hlChanged: false }; }
    let changed = false;
    const readPos = loadPosStore(uid);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cp: Record<string, any> = (row as any).pos || {};
    Object.keys(cp).forEach((id) => {
      const c = cp[id], l = readPos[id];
      if (c && (!l || (c.t || 0) > (l.t || 0))) {
        readPos[id] = { p: Math.max(c.p || 0, l ? (l.p || 0) : 0), y: c.y || 0, t: c.t || 0 };
        changed = true;
      }
    });
    const readDays = loadDays(uid);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const cd: Record<string, any> = (row as any).days || {};
    Object.keys(cd).forEach((k) => {
      const c = cd[k];
      if (!c) return;
      const l = readDays[k];
      const ids: string[] = Array.from(new Set(((l && l.ids) || []).concat(c.ids || [])));
      if (!l || ids.length !== (l.ids || []).length) { readDays[k] = { n: ids.length, ids }; changed = true; }
    });
    if (changed) {
      lsSet(K(uid, "vw_art_pos"), JSON.stringify(readPos));
      lsSet(K(uid, "vw_art_days"), JSON.stringify(readDays));
    }
    // highlights: per-article last-write-wins
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const chl: Record<string, any> = (row as any).hl || {};
    const lhl = loadHL(uid);
    const lat = loadHLAt(uid);
    let hlChanged = false;
    Object.keys(chl).forEach((id) => {
      const c = chl[id];
      if (!c) return;
      const cts = c.ts || 0, lts = lat[id] || 0;
      const citems: (HlItem | string)[] = Array.isArray(c.items) ? c.items : Array.isArray(c) ? c : [];
      if (cts > lts || (!lts && citems.length && !(lhl[id] || []).length)) {
        if (citems.length) lhl[id] = citems; else delete lhl[id];
        lat[id] = cts;
        hlChanged = true;
      }
    });
    if (hlChanged) {
      lsSet(K(uid, "vw_art_hl"), JSON.stringify(lhl));
      saveHLAt(uid, lat);
    }
    queueCloudSave(uid); // push the merged state (covers local-only data too)
    return { changed, hlChanged };
  } catch { return { changed: false, hlChanged: false }; }
}

/* ---------------- server article audio (article_tts driver protocol) ---------------- */
const ttsSleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** One user "drives" generation; others poll {busy:true} until ready.
    Returns the signed audio URL or null. `cancelled()` lets the caller
    abort (user navigated away / pressed stop). */
export async function fetchArticleAudio(
  articleId: string,
  cancelled: () => boolean,
  onBusy?: () => void
): Promise<string | null> {
  if (!hasSupabase) return null;
  try {
    const deadline = Date.now() + 15 * 60 * 1000;
    let toldBusy = false;
    while (Date.now() < deadline) {
      if (cancelled()) return null;
      let d = await ttsApi({ action: "get", articleId });
      if (!d || !d.ok) { console.error("[article_tts]", d); return null; }
      if (d.url) return String(d.url);
      if (d.busy) {
        if (!toldBusy) { toldBusy = true; onBusy?.(); }
        await ttsSleep(4000);
        continue;
      }
      if (!d.pending) { console.error("[article_tts]", d); return null; }
      const n = Number(d.chunks) || 1;
      let lostLock = false;
      for (let i = 0; i < n && !lostLock; i++) {
        if (cancelled()) return null;
        const g = await ttsApi({ action: "gen", articleId, i });
        if (g && g.ok && g.busy) { lostLock = true; break; }
        if (!g || !g.ok) { console.error("[article_tts gen]", g); return null; }
        const slices = Number(g.slices) || 1;
        for (let jj = 0; jj < slices; jj++) {
          if (cancelled()) return null;
          const e = await ttsApi({ action: "enc", articleId, i, j: jj });
          if (e && e.ok && e.busy) { lostLock = true; break; }
          if (!e || !e.ok) { console.error("[article_tts enc]", e); return null; }
        }
      }
      if (lostLock) { await ttsSleep(4000); continue; }
      d = await ttsApi({ action: "finish", articleId });
      if (d && d.ok && d.url) return String(d.url);
      if (d && d.ok && d.busy) { await ttsSleep(4000); continue; }
      console.error("[article_tts finish]", d);
      return null;
    }
    return null;
  } catch (e) { console.error("[article_tts]", e); return null; }
}

/* ---------------- rendering helpers ---------------- */
export function escHtml(s: unknown): string {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
export function inlineMd(t: string): string {
  return escHtml(t)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}
export function buildBodyHtml(a: Article): string {
  return a.body.map(([t, txt]) =>
    t === "h2" ? `<h2>${inlineMd(txt)}</h2>` :
    t === "tip" ? `<div class="r-tip">${inlineMd(txt)}</div>` :
    t === "img" ? `<img class="r-img" src="${escHtml(txt)}" alt="" loading="lazy">` :
    `<p>${inlineMd(txt)}</p>`
  ).join("");
}
export const nlow = (s: unknown): string => String(s || "").toLowerCase().trim().replace(/\s+/g, " ");
export const wordCount = (s: string): number => String(s || "").trim().split(/\s+/).filter(Boolean).length;
export const fmtClock = (s: number): string => { s = Math.max(0, s); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

export function parseFb(s: string): { good: string; improve: string } {
  try { const o = JSON.parse(s); return { good: o.good || "", improve: o.improve || "" }; }
  catch { return { good: "", improve: s || "" }; }
}

/* ---------------- toast (shared, DOM-level like legacy) ---------------- */
let toastTimer: ReturnType<typeof setTimeout> | null = null;
export function toast(msg: string): void {
  if (typeof document === "undefined") return;
  let el = document.getElementById("vwToast") as HTMLDivElement | null;
  if (!el) {
    el = document.createElement("div");
    el.id = "vwToast";
    el.style.cssText =
      "position:fixed;left:50%;bottom:26px;transform:translate(-50%,20px);z-index:50;background:var(--ink);color:var(--inv);" +
      "font-size:13.5px;font-weight:600;padding:11px 18px;border-radius:100px;box-shadow:0 18px 40px -18px rgba(0,0,0,.4);" +
      "opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;max-width:90vw;text-align:center;";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.style.opacity = "1";
  el.style.transform = "translate(-50%,0)";
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    if (el) { el.style.opacity = "0"; el.style.transform = "translate(-50%,20px)"; }
  }, 2600);
}

/* ---------------- shared constants (values identical to legacy) ---------------- */
export const HL_COLORS = ["#fde68a", "#bbf7d0", "#bfdbfe", "#fbcfe8", "#fed7aa"];
export const FS_STEPS = [15.5, 16.5, 17.5, 19, 21];
/* Reading fonts: same keys/values as legacy so the stored pref survives;
   stacks adapted to the fonts this app actually ships. */
export const R_FONTS: { k: string; label: string; stack: string }[] = [
  { k: "serif", label: "Serif", stack: "var(--font-display), Georgia, 'Times New Roman', serif" },
  { k: "sans", label: "Sans", stack: "var(--font-sans), 'Inter', system-ui, sans-serif" },
  { k: "rounded", label: "Rounded", stack: "'Nunito', 'Segoe UI', system-ui, sans-serif" },
  { k: "mont", label: "Montserrat", stack: "'Montserrat', system-ui, sans-serif" },
  { k: "system", label: "System", stack: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
];
export const LEVEL_ORDER = ["Beginner", "Intermediate", "Advanced"];
export const PAGE_SIZE = 12;
export const TIMER_PRESETS = [5, 10, 15, 20, 25, 30];
