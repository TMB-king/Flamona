"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { supabase, hasSupabase } from "./supabase/client";
import type { AuthUser, SrsEntry, VocabState } from "./types";

const OWNERS = ["tmbdevtojiddinov@gmail.com"];
const TRIAL_DAYS = 3;
const BOX_DAYS: Record<number, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 16 };
const todayStr = () => new Date().toISOString().slice(0, 10);

export const FONTS: Record<string, string> = {
  default: "var(--font-sans)",
  inter: "'Inter', system-ui, sans-serif",
  system: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "var(--font-display), Georgia, serif",
  mono: "var(--font-mono), ui-monospace, monospace",
};
export const FONT_OPTIONS: [string, string][] = [
  ["default", "Inter"],
  ["serif", "Fraunces"],
  ["system", "System"],
  ["mono", "Mono"],
];

const defaults = (): VocabState => ({
  xp: 0, streak: 0, lastActive: null,
  studied: {}, bookmarks: {}, srs: {},
  quizzesTaken: 0, bestQuiz: 0, pro: false, banned: false, plan: "free",
  theme: "light", font: "default", name: "You",
});

function rowToState(row: any, name?: string): VocabState {
  const d = defaults();
  if (!row) { d.name = name || d.name; return d; }
  return {
    xp: row.xp || 0,
    streak: row.streak || 0,
    lastActive: row.last_active || null,
    studied: row.studied || {},
    bookmarks: row.bookmarks || {},
    srs: row.srs || {},
    quizzesTaken: row.quizzes_taken || 0,
    bestQuiz: row.best_quiz || 0,
    pro: row.pro || false,
    banned: row.banned || false,
    plan: row.plan || "free",
    theme: row.theme || "light",
    font: row.font || "default",
    name: name || "You",
  };
}
function stateToRow(s: VocabState) {
  return {
    xp: s.xp, streak: s.streak, last_active: s.lastActive,
    studied: s.studied, bookmarks: s.bookmarks, srs: s.srs,
    quizzes_taken: s.quizzesTaken, best_quiz: s.bestQuiz, pro: s.pro, banned: s.banned, plan: s.plan,
    theme: s.theme, font: s.font,
  };
}

export interface LeaderRow { rank?: number; name: string; xp: number; level?: number; you?: boolean; id?: string }
export interface Access { pro: boolean; expired: boolean; daysLeft: number; trial: boolean }

interface Ctx {
  ready: boolean;
  user: AuthUser | null;
  state: VocabState;
  isGuest: boolean;
  /* auth */
  register: (a: { name: string; email: string; password: string }) => Promise<{ ok: boolean; error?: string; needsConfirm?: boolean }>;
  login: (a: { email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  resend: (email: string) => Promise<{ ok: boolean; error?: string }>;
  updateProfile: (f: { name?: string; avatar_url?: string }) => Promise<{ ok: boolean; error?: string }>;
  uploadAvatar: (file: File) => Promise<{ ok: boolean; error?: string; url?: string }>;
  /* progress */
  markStudied: (id: string) => void;
  isStudied: (id: string) => boolean;
  toggleBookmark: (id: string) => boolean;
  isBookmarked: (id: string) => boolean;
  reviewSrs: (id: string, remembered: boolean) => void;
  scheduleSrs: (id: string, box?: number) => void;
  dueReviews: () => string[];
  recordQuiz: (scorePct: number) => void;
  addXp: (n: number) => void;
  /* prefs */
  applyTheme: (t: "light" | "dark") => void;
  applyFont: (f: string) => void;
  /* derived */
  level: () => number;
  levelProgress: () => { lvl: number; cur: number; next: number; pct: number };
  studiedCount: () => number;
  bookmarkCount: () => number;
  access: () => Access;
  isPro: () => boolean;
  isOwner: () => boolean;
  dailyGoal: () => { count: number; goal: number; pct: number; met: boolean };
  setDailyGoal: (n: number) => void;
  /* server */
  leaderboard: (n?: number) => Promise<LeaderRow[]>;
  myRank: () => Promise<any>;
}

const VocabCtx = createContext<Ctx | null>(null);
export const useVocab = () => {
  const c = useContext(VocabCtx);
  if (!c) throw new Error("useVocab must be used within <VocabProvider>");
  return c;
};

export function VocabProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [state, setState] = useState<VocabState>(defaults);
  const stateRef = useRef(state);
  const userRef = useRef(user);
  stateRef.current = state;
  userRef.current = user;
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- apply theme + font to <html> ---- */
  const paint = useCallback((s: VocabState) => {
    if (typeof document === "undefined") return;
    document.documentElement.classList.toggle("dark", s.theme === "dark");
    const el = document.documentElement.style;
    const stack = FONTS[s.font];
    if (!s.font || s.font === "default" || !stack) el.removeProperty("--font-app");
    else el.setProperty("--font-app", stack);
    if (s.font && s.font !== "default" && stack) document.body.style.fontFamily = stack;
    else document.body.style.removeProperty("font-family");
  }, []);

  /* ---- debounced cloud sync ---- */
  const flush = useCallback(async () => {
    const u = userRef.current;
    if (!u || !hasSupabase) return;
    try {
      await supabase().from("user_state").upsert(
        { user_id: u.id, updated_at: new Date().toISOString(), ...stateToRow(stateRef.current) },
        { onConflict: "user_id" }
      );
    } catch (e) { console.error("save failed", e); }
  }, []);
  const save = useCallback((next: VocabState) => {
    try { localStorage.setItem("vw_theme", next.theme); localStorage.setItem("vw_font", next.font); } catch {}
    if (!userRef.current) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flush, 500);
  }, [flush]);

  const patch = useCallback((fn: (s: VocabState) => VocabState) => {
    setState((prev) => {
      const next = fn(prev);
      stateRef.current = next;
      paint(next);
      save(next);
      return next;
    });
  }, [paint, save]);

  /* ---- hydrate logged-in user ---- */
  const hydrate = useCallback(async (authUser: any) => {
    let prof: any = null, st: any = null;
    try {
      const [p, s] = await Promise.all([
        supabase().from("profiles").select("*").eq("id", authUser.id).maybeSingle(),
        supabase().from("user_state").select("*").eq("user_id", authUser.id).maybeSingle(),
      ]);
      prof = p.data; st = s.data;
    } catch (e) { console.error("hydrate failed", e); }
    const name = prof?.name || authUser.user_metadata?.name || "You";
    const u: AuthUser = { id: authUser.id, name, email: authUser.email, avatar: prof?.avatar_url || null, created_at: authUser.created_at };
    const s = rowToState(st, name);
    setUser(u); userRef.current = u;
    setState(s); stateRef.current = s; paint(s);
  }, [paint]);

  const setGuest = useCallback(() => {
    let theme: "light" | "dark" = "light", font = "default";
    try {
      theme = (localStorage.getItem("vw_theme") as any) || "light";
      font = localStorage.getItem("vw_font") || "default";
    } catch {}
    const s = { ...defaults(), theme, font };
    setUser(null); userRef.current = null;
    setState(s); stateRef.current = s; paint(s);
  }, [paint]);

  /* ---- boot ---- */
  useEffect(() => {
    let alive = true;
    (async () => {
      if (!hasSupabase) { setGuest(); setReady(true); return; }
      try {
        const { data } = await supabase().auth.getSession();
        if (!alive) return;
        if (data?.session?.user) await hydrate(data.session.user);
        else setGuest();
      } catch (e) { console.error(e); setGuest(); }
      setReady(true);
    })();
    let sub: any;
    if (hasSupabase) {
      sub = supabase().auth.onAuthStateChange((_e, session) => {
        if (session?.user) hydrate(session.user); else setGuest();
      });
    }
    return () => { alive = false; sub?.data?.subscription?.unsubscribe?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onHide = () => { if (userRef.current && saveTimer.current) { clearTimeout(saveTimer.current); flush(); } };
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [flush]);

  /* ============ AUTH ============ */
  const register: Ctx["register"] = useCallback(async ({ name, email, password }) => {
    name = (name || "").trim(); email = (email || "").trim().toLowerCase();
    if (name.length < 2) return { ok: false, error: "Please enter your name." };
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
    if ((password || "").length < 6) return { ok: false, error: "Password must be at least 6 characters." };
    if (!hasSupabase) return { ok: false, error: "Auth is not configured. Add your Supabase keys to .env.local." };
    const { data, error } = await supabase().auth.signUp({
      email, password,
      options: { data: { name }, emailRedirectTo: typeof location !== "undefined" ? new URL("/auth?confirmed=1", location.href).href : undefined },
    });
    if (error) {
      const m = /already registered|already exists/i.test(error.message) ? "An account with this email already exists." : error.message;
      return { ok: false, error: m };
    }
    if (data.session && data.user) { await hydrate(data.user); return { ok: true }; }
    return { ok: true, needsConfirm: true };
  }, [hydrate]);

  const login: Ctx["login"] = useCallback(async ({ email, password }) => {
    email = (email || "").trim().toLowerCase();
    if (!hasSupabase) return { ok: false, error: "Auth is not configured. Add your Supabase keys to .env.local." };
    const { data, error } = await supabase().auth.signInWithPassword({ email, password });
    if (error) {
      const m = /Email not confirmed/i.test(error.message) ? "Please confirm your email first — check your inbox." : "Email or password is incorrect.";
      return { ok: false, error: m };
    }
    await hydrate(data.user);
    return { ok: true };
  }, [hydrate]);

  const logout: Ctx["logout"] = useCallback(async () => {
    try { if (hasSupabase) await supabase().auth.signOut(); } catch (e) { console.error(e); }
    setGuest();
  }, [setGuest]);

  const resend: Ctx["resend"] = useCallback(async (email) => {
    email = (email || "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { ok: false, error: "Enter a valid email address." };
    if (!hasSupabase) return { ok: false, error: "Auth is not configured." };
    const { error } = await supabase().auth.resend({ type: "signup", email });
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }, []);

  const updateProfile: Ctx["updateProfile"] = useCallback(async (fields) => {
    const u = userRef.current;
    if (!u) return { ok: false, error: "Not signed in" };
    const p: any = {};
    if (typeof fields.name === "string") {
      const nm = fields.name.trim();
      if (nm.length < 2) return { ok: false, error: "Name must be at least 2 characters." };
      p.name = nm;
    }
    if (typeof fields.avatar_url === "string") p.avatar_url = fields.avatar_url;
    if (!Object.keys(p).length) return { ok: true };
    try {
      const { error } = await supabase().from("profiles").update(p).eq("id", u.id);
      if (error) return { ok: false, error: error.message };
    } catch (e) { return { ok: false, error: String(e) }; }
    const nu = { ...u, name: p.name ?? u.name, avatar: "avatar_url" in p ? p.avatar_url : u.avatar };
    setUser(nu); userRef.current = nu;
    if (p.name) patch((s) => ({ ...s, name: p.name }));
    return { ok: true };
  }, [patch]);

  const uploadAvatar: Ctx["uploadAvatar"] = useCallback(async (file) => {
    const u = userRef.current;
    if (!u) return { ok: false, error: "Not signed in" };
    if (!file || !/^image\//.test(file.type)) return { ok: false, error: "Please choose an image file." };
    if (file.size > 4 * 1024 * 1024) return { ok: false, error: "Image is too large (max 4 MB)." };
    const ext = (file.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${u.id}/avatar_${Date.now()}.${ext}`;
    try {
      const up = await supabase().storage.from("avatars").upload(path, file, { upsert: true, contentType: file.type });
      if (up.error) return { ok: false, error: up.error.message };
      const { data: pub } = supabase().storage.from("avatars").getPublicUrl(path);
      const url = `${pub.publicUrl}?t=${Date.now()}`;
      const r = await updateProfile({ avatar_url: url });
      if (!r.ok) return r;
      return { ok: true, url };
    } catch (e) { return { ok: false, error: String(e) }; }
  }, [updateProfile]);

  /* ============ PROGRESS ============ */
  const touchStreak = (s: VocabState): VocabState => {
    const t = todayStr();
    if (s.lastActive === t) return s;
    const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    return { ...s, streak: s.lastActive === yest ? s.streak + 1 : 1, lastActive: t };
  };
  const bumpDaily = () => {
    try {
      const t = todayStr();
      let gc = localStorage.getItem("vw_goal_date") === t ? parseInt(localStorage.getItem("vw_goal_count") || "0", 10) || 0 : 0;
      gc++;
      localStorage.setItem("vw_goal_date", t);
      localStorage.setItem("vw_goal_count", String(gc));
    } catch {}
  };

  const addXp: Ctx["addXp"] = useCallback((n) => patch((s) => ({ ...s, xp: s.xp + n })), [patch]);

  const markStudied: Ctx["markStudied"] = useCallback((id) => patch((s) => {
    let next = { ...s };
    if (!next.studied[id]) { next.studied = { ...next.studied, [id]: true }; next.xp += 5; bumpDaily(); }
    next = touchStreak(next);
    return next;
  }), [patch]);

  const scheduleSrs: Ctx["scheduleSrs"] = useCallback((id, box = 1) => patch((s) => {
    const e: SrsEntry = { box, due: new Date(Date.now() + BOX_DAYS[box] * 864e5).toISOString().slice(0, 10) };
    return { ...s, srs: { ...s.srs, [id]: e } };
  }), [patch]);

  const toggleBookmark: Ctx["toggleBookmark"] = useCallback((id) => {
    const has = !!stateRef.current.bookmarks[id];
    patch((s) => {
      const bm = { ...s.bookmarks };
      const srs = { ...s.srs };
      if (has) delete bm[id];
      else { bm[id] = true; srs[id] = { box: 1, due: todayStr() }; }
      return { ...s, bookmarks: bm, srs };
    });
    return !has;
  }, [patch]);

  const reviewSrs: Ctx["reviewSrs"] = useCallback((id, remembered) => patch((s) => {
    const cur = s.srs[id] || { box: 1, due: todayStr() };
    const box = remembered ? Math.min(5, cur.box + 1) : 1;
    const srs = { ...s.srs, [id]: { box, due: new Date(Date.now() + BOX_DAYS[box] * 864e5).toISOString().slice(0, 10) } };
    let next = { ...s, srs, xp: s.xp + (remembered ? 8 : 3) };
    next = touchStreak(next);
    return next;
  }), [patch]);

  const recordQuiz: Ctx["recordQuiz"] = useCallback((scorePct) => patch((s) => {
    let next = { ...s, quizzesTaken: s.quizzesTaken + 1, bestQuiz: Math.max(s.bestQuiz, scorePct), xp: s.xp + Math.round(scorePct / 5) };
    next = touchStreak(next);
    return next;
  }), [patch]);

  /* ============ PREFS ============ */
  const applyTheme: Ctx["applyTheme"] = useCallback((t) => patch((s) => ({ ...s, theme: t === "dark" ? "dark" : "light" })), [patch]);
  const applyFont: Ctx["applyFont"] = useCallback((f) => patch((s) => ({ ...s, font: FONTS[f] ? f : "default" })), [patch]);

  /* ============ DERIVED ============ */
  const level = useCallback(() => Math.floor(Math.sqrt(stateRef.current.xp / 50)) + 1, []);
  const levelProgress = useCallback(() => {
    const lvl = Math.floor(Math.sqrt(stateRef.current.xp / 50)) + 1;
    const cur = 50 * (lvl - 1) * (lvl - 1), next = 50 * lvl * lvl;
    return { lvl, cur, next, pct: Math.round(((stateRef.current.xp - cur) / (next - cur)) * 100) };
  }, []);
  const isOwner = useCallback(() => !!(userRef.current && OWNERS.includes((userRef.current.email || "").toLowerCase())), []);
  const isPro = useCallback(() => !!((stateRef.current.pro || (stateRef.current.plan && stateRef.current.plan !== "free")) || isOwner()), [isOwner]);
  const access: Ctx["access"] = useCallback(() => {
    const u = userRef.current;
    if (!u) return { pro: false, expired: false, daysLeft: TRIAL_DAYS, trial: true };
    if (isPro()) return { pro: true, expired: false, daysLeft: 0, trial: false };
    const start = u.created_at ? new Date(u.created_at).getTime() : Date.now();
    const msLeft = start + TRIAL_DAYS * 864e5 - Date.now();
    return { pro: false, expired: msLeft <= 0, daysLeft: Math.max(0, Math.ceil(msLeft / 864e5)), trial: true };
  }, [isPro]);

  const dailyGoal: Ctx["dailyGoal"] = useCallback(() => {
    let goal = 10, count = 0;
    try {
      goal = parseInt(localStorage.getItem("vw_daily_goal") || "10", 10) || 10;
      if (localStorage.getItem("vw_goal_date") === todayStr()) count = parseInt(localStorage.getItem("vw_goal_count") || "0", 10) || 0;
    } catch {}
    return { count, goal, pct: Math.min(100, Math.round((count / goal) * 100)), met: count >= goal };
  }, []);
  const setDailyGoal: Ctx["setDailyGoal"] = useCallback((n) => { try { localStorage.setItem("vw_daily_goal", String(n)); } catch {} }, []);

  const leaderboard: Ctx["leaderboard"] = useCallback(async (n = 10) => {
    if (!hasSupabase) return [];
    try {
      const { data, error } = await supabase().rpc("get_leaderboard", { limit_n: n });
      if (error) throw error;
      return (data || []) as LeaderRow[];
    } catch (e) { console.error("leaderboard failed", e); return []; }
  }, []);
  const myRank: Ctx["myRank"] = useCallback(async () => {
    if (!hasSupabase) return null;
    try {
      const { data, error } = await supabase().rpc("my_leaderboard_rank");
      if (error) throw error;
      return data;
    } catch { return null; }
  }, []);

  const value = useMemo<Ctx>(() => ({
    ready, user, state, isGuest: !user,
    register, login, logout, resend, updateProfile, uploadAvatar,
    markStudied, isStudied: (id) => !!stateRef.current.studied[id],
    toggleBookmark, isBookmarked: (id) => !!stateRef.current.bookmarks[id],
    reviewSrs, scheduleSrs,
    dueReviews: () => { const t = todayStr(); return Object.keys(stateRef.current.srs).filter((id) => stateRef.current.srs[id].due <= t); },
    recordQuiz, addXp,
    applyTheme, applyFont,
    level, levelProgress,
    studiedCount: () => Object.keys(stateRef.current.studied).length,
    bookmarkCount: () => Object.keys(stateRef.current.bookmarks).length,
    access, isPro, isOwner, dailyGoal, setDailyGoal,
    leaderboard, myRank,
  }), [ready, user, state, register, login, logout, resend, updateProfile, uploadAvatar, markStudied, toggleBookmark, reviewSrs, scheduleSrs, recordQuiz, addXp, applyTheme, applyFont, level, levelProgress, access, isPro, isOwner, dailyGoal, setDailyGoal, leaderboard, myRank]);

  return <VocabCtx.Provider value={value}>{children}</VocabCtx.Provider>;
}
