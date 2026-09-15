"use client";
/* ============================================================
   Flamona — interface language (EN / UZ).

   The dictionary is keyed by the ENGLISH string itself, so a page
   reads `t("Today")` and the English stays visible in the code.
   When the learner's language is Uzbek and the key is known, the
   Uzbek comes back; when it is not known yet, the English does —
   so a module that has not been translated simply stays English.

   Placeholders: `t("Hello, {name}", { name })`. Per-module
   dictionaries live in ./i18n/*.ts and are merged here.
   ============================================================ */
import { useCallback } from "react";
import { useVocab } from "@/lib/store";
import { CORE } from "./i18n/core";
import { DASHBOARD } from "./i18n/dashboard";
import { AUTH } from "./i18n/auth";
import { LANDING } from "./i18n/landing";
import { PROFILE } from "./i18n/profile";
import { WRITE } from "./i18n/write";
import { KARAOKE } from "./i18n/karaoke";
import { VERIFY } from "./i18n/verify";

export type Lang = "en" | "uz";
export type Dict = Record<string, string>;

const DICT: Dict = { ...CORE, ...DASHBOARD, ...AUTH, ...LANDING, ...PROFILE, ...WRITE, ...KARAOKE, ...VERIFY };

export function translate(lang: Lang, key: string, vars?: Record<string, string | number>): string {
  let s = lang === "uz" ? (DICT[key] ?? key) : key;
  if (vars) for (const k of Object.keys(vars)) s = s.split(`{${k}}`).join(String(vars[k]));
  return s;
}

/** `const t = useT();  t("Today")` — re-renders when the language changes. */
export function useT() {
  const { state } = useVocab();
  const lang: Lang = state.lang === "uz" ? "uz" : "en";
  const t = useCallback((key: string, vars?: Record<string, string | number>) => translate(lang, key, vars), [lang]);
  return t;
}

export function useLang(): Lang {
  const { state } = useVocab();
  return state.lang === "uz" ? "uz" : "en";
}
