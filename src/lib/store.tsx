"use client";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { supabase, hasSupabase } from "./supabase/client";
import { setProgressUser, pullProgress, pushProgress } from "./progress";
import type { AuthUser, SrsEntry, VocabState } from "./types";

const OWNERS = ["tmbdevtojiddinov@gmail.com"];

/** Is the Supabase auth cookie present in this browser? (sb-<ref>-auth-token, possibly chunked .0 .1 …) */
function hasAuthCookie(): boolean {
  try { return /(^|;\s*)sb-[a-z0-9]+-auth-token(\.\d+)?=/.test(document.cookie); } catch { return false; }
}
/** Auth trail in the console — `[auth 12.345s] …` — so a report from a phone can be read. */
const t0 = typeof performance !== "undefined" ? performance.now() : 0;
function log(...a: unknown[]) {
  try { console.info(`[auth ${((performance.now() - t0) / 1000).toFixed(2)}s]`, ...a); } catch {}
}
const TRIAL_DAYS = 3;
const BOX_DAYS: Record<number, number> = { 1: 0, 2: 1, 3: 3, 4: 7, 5: 16 };
const todayStr = () => new Date().toISOString().slice(0, 10);

export const FONTS: Record<string, string> = {
  default: "var(--font-sans)",
  inter: "'Montserrat', system-ui, sans-serif",
  system: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  serif: "var(--font-display), Georgia, serif",
  mono: "var(--font-mono), ui-monospace, monospace",
};
export const FONT_OPTIONS: [string, string][] = [
  ["default", "Montserrat"],
  ["serif", "Fraunces"],
  ["system", "System"],
  ["mono", "Mono"],
];

const defaults = (): VocabState => ({
  xp: 0, streak: 0, lastActive: null,
  studied: {}, bookmarks: {}, srs: {},
  quizzesTaken: 0, bestQuiz: 0, pro: false, banned: false, plan: "free",
  theme: "light", font: "default", lang: "en", name: "You",
});

function localLang(): "en" | "uz" {
  try { return (localStorage.getItem("vw_lang") || localStorage.getItem("fl_intro_lang")) === "uz" ? "uz" : "en"; } catch { return "en"; }
}
function rowToState(row: any, name?: string): VocabState {
  const d = defaults();
  if (!row) { d.name = name || d.name; d.lang = localLang(); return d; }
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
    /* null = never chosen on the account → what this device chose before (landing / tour) */
    lang: row.lang === "uz" ? "uz" : row.lang === "en" ? "en" : localLang(),
    name: name || "You",
  };
}
function stateToRow(s: VocabState) {
  return {
    xp: s.xp, streak: s.streak, last_active: s.lastActive,
    studied: s.studied, bookmarks: s.bookmarks, srs: s.srs,
    quizzes_taken: s.quizzesTaken, best_quiz: s.bestQuiz, pro: s.pro, banned: s.banned, plan: s.plan,
    theme: s.theme, font: s.font, lang: s.lang,
  };
}

export interface LeaderRow { rank?: number; name: string; xp: number; level?: number; you?: boolean; id?: string }
export interface Access { pro: boolean; expired: boolean; daysLeft: number; trial: boolean }

interface Ctx {
  ready: boolean;
  /* true once we actually know whether somebody is signed in. `ready` only
     says the app may paint; a guard must never send anyone to /auth before
     this is true, or a slow start logs a signed-in learner out. */
  authKnown: boolean;
  /* the network has not answered about the session for a long time */
  authSlow: boolean;
  user: AuthUser | null;
  state: VocabState;
  isGuest: boolean;
  /* auth */
  register: (a: { name: string; email: string; password: string }) => Promise<{ ok: boolean; error?: string; needsConfirm?: boolean }>;
  login: (a: { email: string; password: string }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => Promise<void>;
  resend: (email: string) => Promise<{ ok: boolean; error?: string }>;
  /* email verification, which now happens after the door rather than at it */
  verify: { verified: boolean; due: string | null; daysLeft: number; overdue: boolean };
  sendVerifyLink: (email?: string) => Promise<{ ok: boolean; error?: string }>;
  confirmEmail: () => Promise<boolean>;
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
  applyLang: (l: "en" | "uz") => void;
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
  const [authKnown, setAuthKnown] = useState(false);
  const [authSlow, setAuthSlow] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  /* the address is proved AFTER signing up now, so the account carries the
     date it was proved and the date the grace period runs out */
  const [verifyRow, setVerifyRow] = useState<{ at: string | null; due: string | null }>({ at: null, due: null });
  /* proof that has just been given but may not be in the profile row we are
     holding — a hydrate finishing late must not wipe it */
  const provedAt = useRef<string | null>(null);
  const [state, setState] = useState<VocabState>(defaults);
  const stateRef = useRef(state);
  const userRef = useRef(user);
  stateRef.current = state;
  userRef.current = user;
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---- apply theme + font to <html> ---- */
  const paint = useCallback((s: VocabState) => {
    if (typeof document === "undefined") return;
    const root = document.documentElement;
    const wasDark = root.classList.contains("dark");
    const willDark = s.theme === "dark";
    if (wasDark !== willDark) {
      /* slow-motion: every surface eases between ink and paper */
      root.classList.add("theme-anim");
      window.clearTimeout((window as any).__flThemeT);
      (window as any).__flThemeT = window.setTimeout(() => root.classList.remove("theme-anim"), 700);
    }
    root.classList.toggle("dark", willDark);
    root.lang = s.lang === "uz" ? "uz" : "en";
    const el = root.style;
    const stack = FONTS[s.font];
    if (!s.font || s.font === "default" || !stack) {
      el.removeProperty("--font-app");
      el.removeProperty("--font-heading");
      el.removeProperty("--font-display");
    } else {
      el.setProperty("--font-app", stack);
      /* the chosen typeface carries the titles too — default keeps Fraunces.
         --font-display itself is overridden so every heading, .font-display
         class and copied legacy CSS block follows the choice. */
      el.setProperty("--font-heading", stack);
      el.setProperty("--font-display", stack);
    }
    if (s.font && s.font !== "default" && stack) document.body.style.fontFamily = stack;
    else document.body.style.removeProperty("font-family");
  }, []);

  /* True only once this account's row has actually been read. Until then we
     never write: a failed or slow read leaves the state at its zeroed
     defaults, and an upsert would erase the learner's real XP and streak. */
  const loaded = useRef(false);

  /* ---- debounced cloud sync ---- */
  const flush = useCallback(async () => {
    const u = userRef.current;
    if (!u || !hasSupabase || !loaded.current) return;
    try {
      await supabase().from("user_state").upsert(
        { user_id: u.id, updated_at: new Date().toISOString(), ...stateToRow(stateRef.current) },
        { onConflict: "user_id" }
      );
    } catch (e) { console.error("save failed", e); }
  }, []);
  const save = useCallback((next: VocabState) => {
    try { localStorage.setItem("vw_theme", next.theme); localStorage.setItem("vw_font", next.font); localStorage.setItem("vw_lang", next.lang); localStorage.setItem("fl_intro_lang", next.lang); } catch {}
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

  /* the account already hydrated on this device, so a repeated auth event
     (a token refresh, a second tab, coming back to the page) never fetches
     the same profile twice */
  const hydratedFor = useRef<string | null>(null);
  const hydrating = useRef<string | null>(null);
  /* bumped by every hydrate, sign-out and guest reset: a fetch that started
     for the previous account must not install its data over the new one */
  const gen = useRef(0);

  /* ---- hydrate logged-in user ---- */
  const hydrate = useCallback(async (authUser: any) => {
    if (!authUser?.id) return;
    if (hydrating.current === authUser.id) return;   /* one fetch at a time */
    hydrating.current = authUser.id;
    const mine = ++gen.current;
    let prof: any = null, st: any = null, loadedOk = false;
    try {
      /* a slow or lost network must never leave the app on the spinner:
         after 8 s we go on with what the session itself already tells us */
      const rows = await Promise.race([
        Promise.all([
          supabase().from("profiles").select("*").eq("id", authUser.id).maybeSingle(),
          supabase().from("user_state").select("*").eq("user_id", authUser.id).maybeSingle(),
        ]),
        new Promise<null>((res) => setTimeout(() => res(null), 8000)),
      ]);
      if (rows) { prof = rows[0]?.data; st = rows[1]?.data; loadedOk = true; }
    } catch (e) { console.error("hydrate failed", e); }
    finally { hydrating.current = null; }
    /* somebody else signed in while this was in flight — drop everything */
    if (mine !== gen.current) return;
    const name = prof?.name || authUser.user_metadata?.name || "You";
    const u: AuthUser = { id: authUser.id, name, email: authUser.email, avatar: prof?.avatar_url || null, created_at: authUser.created_at };
    setVerifyRow({ at: prof?.email_verified_at ?? provedAt.current ?? null, due: prof?.verify_due ?? null });
    /* Google (or any provider) has already proved the address — such an
       account should never be asked to prove it a second time. */
    if (loadedOk && !prof?.email_verified_at && (authUser.app_metadata?.provider || "email") !== "email") {
      void supabase().rpc("mark_email_verified").then(({ data }: any) => {
        if (data && mine === gen.current) { provedAt.current = data; setVerifyRow((v) => ({ ...v, at: data })); }
      }, () => {});
    }
    const s = rowToState(st, name);
    setUser(u); userRef.current = u;
    hydratedFor.current = u.id;
    loaded.current = loadedOk;
    /* the road progress follows the account, not the device */
    setProgressUser(u.id); void pullProgress(u.id);
    setState(s); stateRef.current = s; paint(s);
  }, [paint]);

  const setGuest = useCallback(() => {
    hydratedFor.current = null;
    loaded.current = false;
    gen.current += 1;
    provedAt.current = null;
    setVerifyRow({ at: null, due: null });
    setProgressUser(null);
    let theme: "light" | "dark" = "light", font = "default", lang: "en" | "uz" = "en";
    try {
      theme = (localStorage.getItem("vw_theme") as any) || "light";
      font = localStorage.getItem("vw_font") || "default";
      /* the tour, placement and intro pages kept their own key before the app had one */
      lang = (localStorage.getItem("vw_lang") || localStorage.getItem("fl_intro_lang")) === "uz" ? "uz" : "en";
    } catch {}
    const s = { ...defaults(), theme, font, lang };
    setUser(null); userRef.current = null;
    setState(s); stateRef.current = s; paint(s);
  }, [paint]);

  /* ---- boot ---- */
  useEffect(() => {
    let alive = true;
    /* The guard shows a spinner until ready, so ready must be reached no
       matter what the network does — hence the timer as well as the calls. */
    const done = () => { if (alive) setReady(true); };
    /* `authKnown` is only ever set on a REAL answer: a guest (no session) or a
       signed-in learner whose profile has arrived. It used to be set before
       hydrate() finished — a window where authKnown was true and user still
       null — and the guards sent signed-in people to /auth in that window. */
    const settled = () => { if (alive) { setAuthKnown(true); setAuthSlow(false); setReady(true); } };
    /* the app must paint even if the network never answers */
    const guardT = setTimeout(done, 6000);
    /* …and after a long silence the guards may show a "slow connection"
       notice — but never log anyone out on a timeout */
    const authT = setTimeout(() => { if (alive) setAuthSlow(true); }, 12000);

    (async () => {
      if (!hasSupabase) { setGuest(); settled(); return; }
      /* getSession() answers `session: null` in two very different cases: no
         session at all (a guest), or a stored session whose access token has
         expired and whose refresh just failed on the network. auth-js keeps
         the session in storage in the second case and reports an `error` —
         the learner is still signed in, the phone simply lost the network
         for a moment. Treating that as "guest" sent people to /auth on every
         flaky reload. So: only a null session WITHOUT an error is a guest;
         with an error we keep waiting and ask again (auth-js caches a
         refresh failure for 60 s, hence the growing delays). */
      const waits = [4000, 15000, 30000, 45000, 65000];
      /* …and a null answer while the auth cookie is plainly sitting in the
         browser is not a guest either: the cookie store was read too early
         or mid-write. Ask again a few times before believing it. */
      let blind = 0;
      for (let i = 0; alive; i++) {
        if (userRef.current) { settled(); break; }   /* the listener got there first */
        try {
          const { data, error } = await supabase().auth.getSession();
          if (!alive) return;
          if (data?.session?.user) { await hydrate(data.session.user); settled(); break; }
          if (!error && hasAuthCookie() && blind < 4) {
            blind += 1; log("session null but the auth cookie exists — retry", blind);
            await new Promise((r) => setTimeout(r, 400 * blind)); i -= 1; continue;
          }
          if (!error || i >= waits.length) { setGuest(); settled(); break; }
          log("session check failed, will retry:", error.message);
        } catch (e) {
          console.error(e);
          if (!alive) return;
          if (i >= waits.length) { setGuest(); settled(); break; }
        }
        await new Promise((r) => setTimeout(r, waits[i]));
      }
      done();
    })();

    let sub: any;
    if (hasSupabase) {
      sub = supabase().auth.onAuthStateChange((event: string, session: any) => {
        /* Never call Supabase from inside this callback. The auth client holds
           a lock while the callback runs, and every query waits for that same
           lock — which is exactly how the app used to freeze on the way in.
           The work is handed to the next tick, outside the lock. */
        const uid: string | null = session?.user?.id ?? null;
        log("event", event, uid ? "user" : "no session", userRef.current ? "(signed in)" : "(nobody loaded)");
        /* a refresh while signed in is nothing new; a refresh that succeeds
           when nobody is loaded yet (a failed start that recovered) is the
           learner coming back — it falls through and hydrates like SIGNED_IN */
        if ((event === "TOKEN_REFRESHED" || event === "USER_UPDATED") && userRef.current) { settled(); return; }
        if (uid && uid === hydratedFor.current) { settled(); return; }
        setTimeout(() => {
          if (!alive) return;
          if (session?.user) { void hydrate(session.user).then(() => { settled(); done(); }); return; }
          /* Becoming a guest is the one move that must never be wrong.
             INITIAL_SESSION arrives with `null` on ANY read error inside
             auth-js (a network hiccup on refresh, a lock race) — it says
             "I could not read", not "there is nobody". So: a null answer
             while someone is already signed in changes nothing; and even a
             SIGNED_OUT is trusted only once the auth cookie is really gone —
             a real sign-out clears it, a spurious one does not. */
          if (event !== "SIGNED_OUT" && event !== "INITIAL_SESSION") return;
          if (event === "INITIAL_SESSION" && userRef.current) { settled(); return; }
          setTimeout(() => {
            if (!alive) return;
            if (hasAuthCookie()) {
              log(event, "with no session but the auth cookie is still here — ignored");
              /* the store may simply be mid-write: read it once more */
              supabase().auth.getSession().then(({ data }: any) => {
                if (!alive) return;
                if (data?.session?.user) { void hydrate(data.session.user).then(() => { settled(); done(); }); }
                else if (!userRef.current) { settled(); }
              });
              return;
            }
            setGuest(); settled();
          }, event === "SIGNED_OUT" ? 300 : 0);
        }, 0);
      });
    }
    return () => { alive = false; clearTimeout(guardT); clearTimeout(authT); sub?.data?.subscription?.unsubscribe?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    /* Anything still sitting in a debounce when the tab goes away must be
       sent: both the account state and the road. Phones often skip
       `pagehide`, so `visibilitychange` carries it too. */
    const onHide = () => {
      if (userRef.current && saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; void flush(); }
      void pushProgress();
    };
    const onVis = () => { if (document.visibilityState === "hidden") onHide(); };
    window.addEventListener("pagehide", onHide);
    document.addEventListener("visibilitychange", onVis);
    return () => { window.removeEventListener("pagehide", onHide); document.removeEventListener("visibilitychange", onVis); };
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
    /* The normal path: the account is open at once and the address is proved
       within the next five days. The second branch only happens while the
       project still demands confirmation before the first sign-in. */
    if (data.session && data.user) {
      await hydrate(data.user);
      void sendVerifyLink(email);
      return { ok: true };
    }
    return { ok: true, needsConfirm: true };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrate]);

  /* the letter that proves the address: a link that signs them in, which is
     all the proof the database asks for */
  const sendVerifyLink = useCallback(async (email?: string) => {
    const addr = (email || userRef.current?.email || "").trim().toLowerCase();
    if (!addr) return { ok: false, error: "No email on this account." };
    if (!hasSupabase) return { ok: false, error: "Auth is not configured." };
    const { error } = await supabase().auth.signInWithOtp({
      email: addr,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: typeof location !== "undefined" ? new URL("/auth?confirmed=1", location.href).href : undefined,
      },
    });
    if (error) {
      const m = /rate|seconds|too many/i.test(error.message)
        ? "A letter has just gone out — please wait a minute before asking for another."
        : error.message;
      return { ok: false, error: m };
    }
    return { ok: true };
  }, []);

  /* called when somebody comes back through the link in that letter */
  const confirmEmail = useCallback(async () => {
    if (!hasSupabase) return false;
    try {
      const { data, error } = await supabase().rpc("mark_email_verified");
      if (error) return false;
      provedAt.current = data || new Date().toISOString();
      setVerifyRow((v) => ({ ...v, at: provedAt.current }));
      return true;
    } catch { return false; }
  }, []);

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
    /* whatever is still waiting in the debounce belongs to this learner and
       must go up before the device forgets who they were */
    if (saveTimer.current) { clearTimeout(saveTimer.current); saveTimer.current = null; }
    try { await flush(); } catch {}
    try { await pushProgress(); } catch {}
    hydratedFor.current = null;
    /* THIS device only — the default scope is "global", which used to sign the
       learner out of every phone and laptop at once (and they only found out
       hours later, when the other device asked them to log in again) */
    try { if (hasSupabase) await supabase().auth.signOut({ scope: "local" }); } catch (e) { console.error(e); }
    /* nothing of this learner stays behind on a shared device */
    setProgressUser(null);
    setGuest();
  }, [setGuest, flush]);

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
  const applyLang: Ctx["applyLang"] = useCallback((l) => patch((s) => ({ ...s, lang: l === "uz" ? "uz" : "en" })), [patch]);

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

  const verify = useMemo(() => {
    const verified = !!verifyRow.at;
    const dueMs = verifyRow.due ? Date.parse(verifyRow.due) : NaN;
    const daysLeft = Number.isNaN(dueMs) ? 5 : Math.ceil((dueMs - Date.now()) / 86400000);
    return { verified, due: verifyRow.due, daysLeft: Math.max(0, daysLeft), overdue: !verified && !Number.isNaN(dueMs) && dueMs < Date.now() };
  }, [verifyRow]);

  const value = useMemo<Ctx>(() => ({
    ready, authKnown, authSlow, user, state, isGuest: !user,
    register, login, logout, resend, updateProfile, uploadAvatar,
    verify, sendVerifyLink, confirmEmail,
    markStudied, isStudied: (id) => !!stateRef.current.studied[id],
    toggleBookmark, isBookmarked: (id) => !!stateRef.current.bookmarks[id],
    reviewSrs, scheduleSrs,
    dueReviews: () => { const t = todayStr(); return Object.keys(stateRef.current.srs).filter((id) => stateRef.current.srs[id].due <= t); },
    recordQuiz, addXp,
    applyTheme, applyFont, applyLang,
    level, levelProgress,
    studiedCount: () => Object.keys(stateRef.current.studied).length,
    bookmarkCount: () => Object.keys(stateRef.current.bookmarks).length,
    access, isPro, isOwner, dailyGoal, setDailyGoal,
    leaderboard, myRank,
  }), [ready, authKnown, authSlow, user, state, verify, sendVerifyLink, confirmEmail, register, login, logout, resend, updateProfile, uploadAvatar, markStudied, toggleBookmark, reviewSrs, scheduleSrs, recordQuiz, addXp, applyTheme, applyFont, applyLang, level, levelProgress, access, isPro, isOwner, dailyGoal, setDailyGoal, leaderboard, myRank]);

  return <VocabCtx.Provider value={value}>{children}</VocabCtx.Provider>;
}
