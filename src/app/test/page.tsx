"use client";
/* /test?t=<slug>&stop=<n> — the 20-question checkpoint test for a topic,
   one question at a time. Same full-screen frame as the Lesson Table. */
import { Suspense, useEffect, useState } from "react";
import { K } from "@/lib/keys";
import { useRouter, useSearchParams } from "next/navigation";
import Guard from "@/components/Guard";
import StepQuiz from "@/components/StepQuiz";
import { type Lesson } from "@/lib/lesson-core";
import { getLessonAsync } from "@/lib/lessons-load";
import { LESSON_INDEX } from "@/lib/lesson-index";
import { useVocab } from "@/lib/store";
import { recordTest } from "@/lib/learn";

type Lang = "en" | "uz";
const UI = {
  en: { back: "Back to the lesson", road: "Back to the road", k: "Checkpoint test", q: "questions", none: "No test for this topic yet." },
  uz: { back: "Darsga qaytish", road: "Yo'lga qaytish", k: "Nazorat testi", q: "ta savol", none: "Bu mavzu uchun test hali yo'q." },
} as const;

function TestBody() {
  const router = useRouter();
  const sp = useSearchParams();
  const slug = sp.get("t") || "";
  const stop = Number(sp.get("stop") || 0);
  const [lesson, setLesson] = useState<Lesson | null>(null);
  useEffect(() => { let alive = true; getLessonAsync(slug).then((l) => { if (alive) setLesson(l); }); return () => { alive = false; }; }, [slug]);
  const [lang, setLang] = useState<Lang>("uz");
  const { state, applyTheme } = useVocab();
  useEffect(() => { try { const l = localStorage.getItem(K.introLang); if (l === "uz" || l === "en") setLang(l); } catch {} }, []);
  const pick = (l: Lang) => { setLang(l); try { localStorage.setItem(K.introLang, l); } catch {} };
  const u = UI[lang];
  const back = () => router.push(stop ? `/lesson?t=${slug}&stop=${stop}` : "/lessons");

  return (
    <main className="tt">
      <span className="tt-ikat" aria-hidden />
      <span className="tt-arch" aria-hidden />
      <header className="tt-top">
        <button className="tt-back" onClick={back}>← {u.back}</button>
        <div className="tt-tools">
          <div className="tt-lang" role="group" aria-label="Language">
            <button className={lang === "en" ? "on" : ""} onClick={() => pick("en")}>English</button>
            <button className={lang === "uz" ? "on" : ""} onClick={() => pick("uz")}>O&apos;zbek</button>
          </div>
          <button className="tt-theme" onClick={() => applyTheme(state.theme === "dark" ? "light" : "dark")} aria-label="Toggle theme">
            {state.theme === "dark"
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2.4M12 19.6V22M4.2 4.2 5.9 5.9M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8 5.9 18.1M18.1 5.9 19.8 4.2" /></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>}
          </button>
        </div>
      </header>

      <section className="tt-hero">
        <span className="tt-k">{u.k}{lesson?.test ? ` · ${lesson.test.length} ${u.q}` : LESSON_INDEX[slug] ? ` · ${LESSON_INDEX[slug].tests} ${u.q}` : ""}</span>
        <h1 className="tt-h">{lesson?.title ?? LESSON_INDEX[slug]?.title ?? slug.replace(/-/g, " ")}</h1>
      </section>

      <section className="tt-body">
        {lesson?.test ? (
          <StepQuiz items={lesson.test} lang={lang} onFinish={(sc, tot) => recordTest(lesson.slug, sc, tot)}>
            <button className="tt-go" onClick={() => router.push("/lessons")}>{u.road}</button>
          </StepQuiz>
        ) : LESSON_INDEX[slug] ? (
          <p className="tt-none">…</p>
        ) : (
          <p className="tt-none">{u.none}</p>
        )}
      </section>

      <style>{`
        .tt { position: relative; min-height: 100dvh; background: var(--paper); color: var(--ink); font-family: var(--font-sans);
          padding: 14px clamp(16px,5vw,48px) 120px; overflow: hidden; }
        .tt-ikat { position: absolute; left: 0; right: 0; top: 0; height: 14px; opacity: .55; pointer-events: none;
          background: url('/landing/ikat-band.webp') left top / auto 100% repeat-x; }
        .tt-arch { position: absolute; top: -20px; left: 50%; transform: translateX(-50%); width: min(420px, 80vw); aspect-ratio: 400 / 680; pointer-events: none;
          background: url('/lessons/n-mihrab.webp') center / contain no-repeat; opacity: .09;
          -webkit-mask-image: linear-gradient(to bottom, #000 45%, transparent 100%); mask-image: linear-gradient(to bottom, #000 45%, transparent 100%); }
        .dark .tt-ikat, .dark .tt-arch { filter: invert(1); }
        .tt-top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 12px; max-width: 760px; margin: 0 auto; padding-top: 10px; flex-wrap: wrap; }
        .tt-back { background: none; border: none; cursor: pointer; color: var(--ink-3); font-family: var(--font-sans); font-size: 14px; font-weight: 500; padding: 10px 0; }
        .tt-back:hover { color: var(--ink); }
        .tt-tools { display: flex; align-items: center; gap: 10px; }
        .tt-lang { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px; background: var(--surface); }
        .tt-lang button { border: none; background: transparent; color: var(--ink-3); cursor: pointer; font-family: var(--font-sans); font-size: 13px; font-weight: 600; padding: 8px 16px; border-radius: 100px; transition: background .18s var(--ease), color .18s; }
        .tt-lang button.on { background: var(--ink); color: var(--inv); }
        .tt-theme { width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink); display: grid; place-items: center; cursor: pointer; padding: 0; }
        .tt-hero { position: relative; z-index: 1; text-align: center; max-width: 760px; margin: clamp(36px,7vh,70px) auto 0; }
        .tt-k { display: block; font-family: var(--font-mono); font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--ink-3); }
        .tt-h { margin: 14px 0 0; font-family: var(--font-display); font-weight: 700; font-size: clamp(34px,6vw,64px); line-height: 1; letter-spacing: -.03em; }
        .tt-body { position: relative; z-index: 1; max-width: 760px; margin: 36px auto 0; }
        .tt-go { display: inline-flex; align-items: center; justify-content: center; min-width: 240px; padding: 15px 28px; background: var(--ink); color: var(--inv);
          border: 1.5px solid var(--ink); border-radius: 100px; cursor: pointer; font-family: var(--font-sans); font-size: 15px; font-weight: 600;
          box-shadow: 0 5px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); transition: transform .12s var(--ease); }
        .tt-go:hover { transform: translateY(-1px); }
        .tt-none { text-align: center; color: var(--ink-3); }
      `}</style>
    </main>
  );
}

export default function TestPage() {
  return (
    <Guard>
      <Suspense fallback={null}>
        <TestBody />
      </Suspense>
    </Guard>
  );
}
