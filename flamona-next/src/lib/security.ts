/* Client-side security helpers for the sign-in flow.
   The real locks live on the server (Supabase Auth hook + RLS); these only
   slow a careless attacker down at the form and give the owner a log. */
import { hasSupabase, supabase } from "./supabase/client";

/** Best-effort security log — never throws, never blocks the UI. */
export function secLog(kind: string, detail?: Record<string, unknown>) {
  if (!hasSupabase) return;
  try {
    void supabase()
      .rpc("sec_log", { p_kind: kind, p_path: typeof location !== "undefined" ? location.pathname : null, p_ua: typeof navigator !== "undefined" ? navigator.userAgent.slice(0, 200) : null, p_detail: detail ?? null })
      .then(() => {}, () => {});
  } catch { /* logging must never break the page */ }
}

/* ---------- local lockout (per browser) ---------- */
const LOCK_KEY = "fl_auth_lock";
type Lock = { fails: number; until: number };

function readLock(): Lock {
  try { const raw = localStorage.getItem(LOCK_KEY); if (raw) return JSON.parse(raw); } catch {}
  return { fails: 0, until: 0 };
}
function writeLock(l: Lock) { try { localStorage.setItem(LOCK_KEY, JSON.stringify(l)); } catch {} }

/** Seconds the form must wait before another attempt; 0 = free. */
export function lockedFor(): number {
  const l = readLock();
  return l.until > Date.now() ? Math.ceil((l.until - Date.now()) / 1000) : 0;
}
/** Register a failed attempt. From the 5th failure on, wait 30 s, then 60, 120… (max 15 min). */
export function noteFailure(): number {
  const l = readLock();
  const fails = l.fails + 1;
  let wait = 0;
  if (fails >= 5) wait = Math.min(15 * 60, 30 * 2 ** (fails - 5));
  writeLock({ fails, until: wait ? Date.now() + wait * 1000 : 0 });
  if (wait) secLog("client_lock", { fails, wait });
  return wait;
}
export function clearFailures() { try { localStorage.removeItem(LOCK_KEY); } catch {} }

/* ---------- password policy ---------- */
const COMMON = new Set([
  "password", "password1", "12345678", "123456789", "1234567890", "qwerty123", "qwertyui", "11111111", "00000000",
  "iloveyou", "abcd1234", "admin123", "letmein1", "welcome1", "football", "baseball", "sunshine", "princess",
  "flamona1", "flamona123", "uzbekistan", "tashkent", "samarkand", "1q2w3e4r", "qwer1234", "asdfghjk", "passw0rd",
]);

/** Returns a human message when the password is too weak, otherwise null. */
export function weakPassword(pw: string, email?: string): string | null {
  const p = pw || "";
  if (p.length < 8) return "At least 8 characters for the password.";
  if (p.length > 72) return "That password is too long (72 characters max).";
  const low = p.toLowerCase();
  if (COMMON.has(low)) return "That password is on every attacker's list — pick another.";
  if (/^(.)\1+$/.test(p)) return "One repeated character is not a password.";
  if (/^(?:0123|1234|2345|3456|4567|5678|6789|7890)+\d*$/.test(p)) return "Sequences like 12345678 are guessed first — pick another.";
  if (email) {
    const local = email.split("@")[0]?.toLowerCase() || "";
    if (local.length >= 4 && low.includes(local)) return "The password must not contain your email.";
  }
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(p)).length;
  if (classes < 2) return "Mix letters with numbers or symbols.";
  return null;
}

/* ---------- honeypot ---------- */
/** Bots fill every field; humans never see this one. */
export function honeypotTripped(form: HTMLElement | null): boolean {
  if (!form) return false;
  const el = form.querySelector<HTMLInputElement>('input[name="website"]');
  return !!el && el.value.trim().length > 0;
}
