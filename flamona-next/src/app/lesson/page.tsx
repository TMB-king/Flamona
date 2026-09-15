"use client";
/* /lesson?t=<slug>&stop=<n> — the Lesson Table.
   A full-screen, single-topic grammar page: essence → forms table → uses →
   sound/spelling rules → signal words → mistakes → try-it quiz → finish.
   Explanations switch English / O'zbek; examples stay English.
   Ornaments here are deliberately different from the road and the intro:
   a mihrab lantern arch, an ikat band, turunj dividers, an arabesque foot. */
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { K } from "@/lib/keys";
import { useRouter, useSearchParams } from "next/navigation";
import Guard from "@/components/Guard";
import StepQuiz from "@/components/StepQuiz";
import MiniGame from "@/components/MiniGame";
import LessonAI from "@/components/LessonAI";
import dynamic from "next/dynamic";
const Exercises = dynamic(() => import("@/components/Exercises"), { ssr: false });
import { flamonaVoice } from "@/lib/tts";
import { recordWord } from "@/lib/learn";
import { sfx, sfxMuted, setSfxMuted } from "@/lib/sfx";
import { recordLesson, recordQuiz } from "@/lib/learn";
import { setStopAtLeast, readStop, type RoadKey } from "@/lib/progress";
import { track } from "@/lib/analytics";
import { useVocab } from "@/lib/store";
import { type Bi, type Lesson } from "@/lib/lesson-core";
import { getLessonAsync } from "@/lib/lessons-load";
import { LESSON_INDEX } from "@/lib/lesson-index";

type Lang = "en" | "uz";
const UI = {
  en: { back: "Back to the road", stop: "Stop", lesson: "Lesson Table", essence: "In one breath", forms: "Forms", uses: "When to use", spelling: "Rules of sound", signals: "Signal words", mistakes: "Common mistakes", wrong: "wrong", right: "right", quiz: "Try it", start: "Start →", startSub: "5 questions, one at a time. Read the table first, then go.", toLesson: "Back to the lesson", check: "Check", score: "correct", finish: "Finish lesson · +20 XP", finished: "Back to the road", test: "20-question test →", video: "Video lesson", vsoon: "coming soon", vocab: "Words in this lesson", tapHint: "Tap a word in the vocabulary to hear Flamona's voice.", soon: "This lesson is being written.", soonSub: "The table for this topic will appear here soon. You can still mark the stop as done.", next: "Next question" },
  uz: { back: "Yo'lga qaytish", stop: "Bekat", lesson: "Dars jadvali", essence: "Bir og'iz so'z bilan", forms: "Shakllar", uses: "Qachon ishlatiladi", spelling: "Tovush qoidalari", signals: "Belgi so'zlar", mistakes: "Ko'p uchraydigan xatolar", wrong: "xato", right: "to'g'ri", quiz: "Sinab ko'ring", start: "Boshlash →", startSub: "5 ta savol, bittadan. Avval jadvalni o'qing, keyin boshlang.", toLesson: "Darsga qaytish", check: "Tekshirish", score: "to'g'ri", finish: "Darsni yakunlash · +20 XP", finished: "Yo'lga qaytish", test: "20 savollik test →", video: "Video dars", vsoon: "tez orada", vocab: "Bu darsdagi so'zlar", tapHint: "Lug'atdagi so'zni bosing, Flamona ovozida eshitasiz.", soon: "Bu dars hozir yozilmoqda.", soonSub: "Ushbu mavzu jadvali tez orada shu yerda paydo bo'ladi. Bekatni hozircha bajarilgan deb belgilashingiz mumkin.", next: "Keyingi savol" },
} as const;

function LessonBody() {
  const router = useRouter();
  const sp = useSearchParams();
  const slug = sp.get("t");
  const stop = Number(sp.get("stop") || 0);
  const road: RoadKey = sp.get("road") === "a2" ? "a2" : "a1";
  /* the lesson arrives as its own chunk — no page carries the whole course */
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let alive = true;
    setLoading(true);
    getLessonAsync(slug).then((l) => { if (alive) { setLesson(l); setLoading(false); } });
    return () => { alive = false; };
  }, [slug]);
  const [lang, setLang] = useState<Lang>("uz");
  const [already, setAlready] = useState(false);
  const { state, applyTheme } = useVocab();
  const toggleTheme = () => { sfx.tap(); applyTheme(state.theme === "dark" ? "light" : "dark"); };
  const [muted, setMuted] = useState(false);
  useEffect(() => { setMuted(sfxMuted()); }, []);
  const toggleSound = () => { const m = !muted; setSfxMuted(m); setMuted(m); if (!m) sfx.ok(); };

  /* two screens: the table, then the exercises. The table swooshes out to the
     left and the exercises slide in from the right (and back the other way). */
  const [view, setView] = useState<"lesson" | "quiz">("lesson");
  const [leaving, setLeaving] = useState(false);
  const go = (to: "lesson" | "quiz") => {
    if (leaving || to === view) return;
    sfx.swoosh(); setLeaving(true);
    setTimeout(() => { setView(to); setLeaving(false); window.scrollTo({ top: 0, behavior: "auto" }); }, 380);
  };

  /* sections rise softly as they scroll into view */
  const rootRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const els = Array.from(root.querySelectorAll<HTMLElement>(".lt-sec"));
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .12 });
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [lesson, lang, view]);

  useEffect(() => {
    try {
      const l = localStorage.getItem(K.introLang); if (l === "uz" || l === "en") setLang(l);
      const saved = readStop(road);
      setAlready(stop > 0 && stop <= saved);
    } catch {}
  }, [stop, road]);
  const pick = (l: Lang) => { sfx.tap(); setLang(l); try { localStorage.setItem(K.introLang, l); } catch {} };
  const b = (x: Bi) => x[lang];
  const u = UI[lang];

  /* vocabulary → Flamona voice (ElevenLabs, cached in the database) */
  const [voice, setVoice] = useState<number | null>(null);
  const [vstate, setVstate] = useState<"loading" | "playing" | "">("");
  const say = (w: string, i: number) => {
    sfx.tap(); recordWord(); setVoice(i);
    flamonaVoice(w, (st) => {
      if (st === "loading") setVstate("loading");
      else if (st === "playing") setVstate("playing");
      else { setVstate(""); setVoice(null); }
    });
  };

  /* The stop is credited the moment the work is actually done — when the last
     question of the try-it quiz is answered — and not when a button is pressed
     afterwards. A learner who answers the fifth question and closes the tab has
     finished the lesson; before this, that work left `done: 0` in the record and
     the road stayed where it was, so the next stop never opened. */
  const credited = useRef(false);
  const award = useCallback(() => {
    if (credited.current) return;
    credited.current = true;
    if (lesson) recordLesson(lesson.slug);
    if (stop) setStopAtLeast(stop, road);
    if (slug) track("lesson_done", { slug });
  }, [lesson, stop, road, slug]);

  const finish = () => {
    sfx.win();
    award();
    router.push(stop && !already ? `/lessons?done=${stop}&road=${road}` : "/lessons");
  };


  const title = lesson?.title ?? (slug ? LESSON_INDEX[slug]?.title ?? slug.replace(/-/g, " ") : "Lesson");

  return (
    <main className="lt" ref={rootRef}>
      <span className="lt-arch" aria-hidden />
      <span className="lt-ikat" aria-hidden />

      <header className="lt-top">
        <button className="lt-back" onClick={() => (view === "quiz" ? go("lesson") : router.push("/lessons"))}>← {view === "quiz" ? u.toLesson : u.back}</button>
        <div className="lt-tools">
          <span className="lt-video" title={u.vsoon}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="3" y="6" width="13" height="12" rx="2" /><path d="m16 10 5-3v10l-5-3z" /></svg>
            {u.video}<em>{u.vsoon}</em>
          </span>
          <div className="lt-lang" role="group" aria-label="Language">
            <button className={lang === "en" ? "on" : ""} onClick={() => pick("en")}>English</button>
            <button className={lang === "uz" ? "on" : ""} onClick={() => pick("uz")}>O&apos;zbek</button>
          </div>
          <button className="lt-theme" onClick={toggleSound} aria-label="Toggle sound" title={muted ? "Sound off" : "Sound on"}>
            {muted
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 5 6 9H2v6h4l5 4z" /><path d="m23 9-6 6M17 9l6 6" /></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 5 6 9H2v6h4l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" /></svg>}
          </button>
          <button className="lt-theme" onClick={toggleTheme} aria-label="Toggle dark and light theme">
            {state.theme === "dark"
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2.4M12 19.6V22M4.2 4.2 5.9 5.9M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8 5.9 18.1M18.1 5.9 19.8 4.2" /></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>}
          </button>
        </div>
      </header>

      {view === "lesson" && (<div className={`lt-view ${leaving ? "out-l" : "in-l"}`}>
      <section className="lt-hero">
        <span className="lt-k">{u.lesson}{stop ? ` · ${u.stop} ${stop}` : ""}{lesson ? ` · ${lesson.level}` : ""}{already ? " · ✓" : ""}</span>
        <h1 className="lt-h" aria-label={title}>{(() => { let n = 0; return title.split(" ").map((w, wi) => <span key={wi} className="lt-wd" aria-hidden>{w.split("").map((ch, i) => { n++; return <span key={i} className="lt-ch" style={{ animationDelay: `${60 + n * 28}ms` }}>{ch}</span>; })}</span>).flatMap((el, i, arr) => i < arr.length - 1 ? [el, " "] : [el]); })()}</h1>
        {lesson && <p className="lt-ess"><span className="lt-ess-k">{u.essence}</span>{b(lesson.essence)}</p>}
        {lesson && <p className="lt-taphint"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M11 5 6 9H2v6h4l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>{u.tapHint}</p>}
      </section>

      {loading && <section className="lt-soon"><h2 className="lt-load">Opening the lesson…</h2></section>}

      {!loading && !lesson && (
        <section className="lt-soon">
          <h2>{u.soon}</h2>
          <p>{u.soonSub}</p>
          <button className="lt-go" onClick={finish}>{stop && !already ? u.finish : u.finished}</button>
        </section>
      )}

      {lesson && (
        <>
          {/* ---- forms table ---- */}
          <section className="lt-sec">
            <h2 className="lt-h2"><i className="lt-tur" aria-hidden />{lesson.labels?.forms ? b(lesson.labels.forms) : u.forms}</h2>
            <p className="lt-cap">{b(lesson.forms.caption)}</p>
            <div className="lt-tablewrap">
              <table className="lt-table">
                <thead><tr>{lesson.forms.head.map((h, i) => <th key={i}>{h}</th>)}</tr></thead>
                <tbody>
                  {lesson.forms.rows.map((r, ri) => (
                    <tr key={r.subject} style={{ "--i": ri } as React.CSSProperties}><th>{r.subject}</th><td>{r.aff}</td><td>{r.neg}</td><td>{r.q}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {lesson.games?.[0] && (
            <section className="lt-sec lt-game">
              <MiniGame game={lesson.games[0]} lang={lang} />
            </section>
          )}

          {/* ---- uses ---- */}
          <section className="lt-sec">
            <h2 className="lt-h2"><i className="lt-tur" aria-hidden />{lesson.labels?.uses ? b(lesson.labels.uses) : u.uses}</h2>
            <div className="lt-uses">
              {lesson.uses.map((c, i) => (
                <article className="lt-use" key={i}>
                  <span className="lt-use-n">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{b(c.title)}</h3>
                  <p>{b(c.rule)}</p>
                  <div className="lt-ex"><b>{c.ex}</b><span>{c.uzEx}</span></div>
                </article>
              ))}
            </div>
          </section>

          {/* ---- spelling / sound ---- */}
          <section className="lt-sec lt-two">
            <div>
              <h2 className="lt-h2"><i className="lt-tur" aria-hidden />{b(lesson.spelling.title)}</h2>
              <ul className="lt-rules">
                {lesson.spelling.rules.map((r, i) => (
                  <li key={i}><span>{b(r.rule)}</span><b>{r.ex}</b></li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="lt-h2"><i className="lt-tur" aria-hidden />{b(lesson.signals.title)}</h2>
              <div className="lt-pills">{lesson.signals.words.map((w) => <span key={w} className="lt-pill">{w}</span>)}</div>
            </div>
          </section>

          {lesson.games?.[1] && (
            <section className="lt-sec lt-game">
              <MiniGame game={lesson.games[1]} lang={lang} />
            </section>
          )}

          {/* ---- mistakes ---- */}
          <section className="lt-sec">
            <h2 className="lt-h2"><i className="lt-tur" aria-hidden />{lesson.labels?.mistakes ? b(lesson.labels.mistakes) : u.mistakes}</h2>
            <div className="lt-mist">
              {lesson.mistakes.map((m, i) => (
                <div className="lt-m" key={i}>
                  <div className="lt-m-row bad"><span className="lt-m-tag">{u.wrong}</span><s>{m.wrong}</s></div>
                  <div className="lt-m-row good"><span className="lt-m-tag">{u.right}</span><b>{m.right}</b></div>
                  <p>{b(m.note)}</p>
                </div>
              ))}
            </div>
          </section>

          {lesson.games?.[2] && (
            <section className="lt-sec lt-game">
              <MiniGame game={lesson.games[2]} lang={lang} />
            </section>
          )}

          {/* ---- words in this lesson ---- */}
          {lesson.vocab && (
            <section className="lt-sec">
              <h2 className="lt-h2"><i className="lt-tur" aria-hidden />{u.vocab}</h2>
              <div className="lt-vocab">
                {lesson.vocab.map((v, i) => (
                  <button key={i} className={`lt-word ${voice === i ? vstate : ""}`} style={{ "--i": i } as React.CSSProperties} onClick={() => say(v.w, i)}>
                    <b>{v.w}</b>{v.pos && <em>{v.pos}</em>}<span>{v.uz}</span>
                    <i className="lt-word-ic" aria-hidden>
                      {voice === i && vstate === "loading" ? <i className="lt-spin" />
                        : voice === i && vstate === "playing" ? <i className="lt-bars"><b /><b /><b /></i>
                        : <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 5 6 9H2v6h4l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>}
                    </i>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* ---- exercises live on the next screen ---- */}
          <section className="lt-sec">
            <div className="lt-startcard">
              <i className="lt-tur big" aria-hidden />
              <h2 className="lt-h2">{u.quiz}</h2>
              <p>{u.startSub}</p>
              <button className="lt-go" onClick={() => go("quiz")}>{u.start}</button>
            </div>
          </section>
        </>
      )}
      </div>)}

      {lesson && slug && <Exercises key={slug} lesson={lesson} slug={slug} lang={lang} />}
      {lesson && <LessonAI lesson={lesson} lang={lang} />}


      {view === "quiz" && lesson && (
        <div className={`lt-view lt-qv ${leaving ? "out-r" : "in-r"}`}>
          <section className="lt-hero small">
            <span className="lt-k">{u.quiz} · {lesson.title}</span>
            <h1 className="lt-h">{u.quiz}</h1>
          </section>
          <section className="lt-sec in">
            <StepQuiz items={lesson.quiz} lang={lang} onFinish={(sc, tot) => { recordQuiz(lesson.slug, sc, tot); award(); }}>
              <button className="lt-go" onClick={finish}>{stop && !already ? u.finish : u.finished}</button>
              {lesson.test && (
                <button className="lt-go ghost" onClick={() => router.push(`/test?t=${lesson.slug}&stop=${stop}`)}>{u.test}</button>
              )}
            </StepQuiz>
          </section>
        </div>
      )}

      <span className="lt-foot" aria-hidden />

      <style>{`
        .lt { position: relative; min-height: 100dvh; background: var(--paper); color: var(--ink); font-family: var(--font-sans);
          padding: 14px clamp(16px,5vw,48px) clamp(120px,14vw,170px); overflow: hidden; }
        .lt-orn, .lt-arch, .lt-ikat, .lt-foot, .lt-tur { pointer-events: none; background-position: center; background-repeat: no-repeat; background-size: contain; }
        .dark .lt-arch, .dark .lt-ikat, .dark .lt-foot, .dark .lt-tur { filter: invert(1); }
        /* the lantern arch glows behind the title */
        .lt-arch { position: absolute; top: 64px; left: 50%; transform: translateX(-50%); width: min(420px, 80vw); aspect-ratio: 400 / 680;
          background-image: url('/lessons/n-mihrab.webp'); opacity: .11; z-index: 0;
          -webkit-mask-image: linear-gradient(to bottom, #000 55%, transparent 100%); mask-image: linear-gradient(to bottom, #000 55%, transparent 100%); }
        /* a woven ikat band under the header */
        .lt-ikat { position: absolute; left: 0; right: 0; top: 0; height: 14px; opacity: .55;
          background-image: url('/landing/ikat-band.webp'); background-size: auto 100%; background-position: left top; background-repeat: repeat-x; }
        /* arabesque foot where the page ends */
        .lt-foot { position: absolute; left: 50%; bottom: 0; transform: translate(-50%, 50%); width: min(680px, 92vw); aspect-ratio: 680 / 290;
          background-image: url('/lessons/n-arabesque.webp'); opacity: .28; }
        .lt-tur { display: inline-block; width: 26px; height: 26px; margin-right: 10px; vertical-align: -6px; opacity: .8;
          background-image: url('/lessons/m-turunj.webp'); }

        .lt-top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 12px;
          max-width: 860px; margin: 0 auto; padding-top: 10px; }
        .lt-back { background: none; border: none; cursor: pointer; color: var(--ink-3); font-family: var(--font-sans); font-size: 14px; font-weight: 500; padding: 10px 0; }
        .lt-back:hover { color: var(--ink); }
        .lt-tools { display: flex; align-items: center; gap: 10px; }
        .lt-video { display: inline-flex; align-items: center; gap: 7px; padding: 8px 12px 8px 10px; border: 1px dashed var(--line-strong); border-radius: 100px;
          font-size: 12.5px; font-weight: 600; color: var(--ink-2); background: color-mix(in srgb, var(--surface) 70%, transparent); white-space: nowrap; }
        .lt-video em { font-style: normal; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); }
        .lt-theme { width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink);
          display: grid; place-items: center; cursor: pointer; padding: 0; transition: border-color .15s, transform .15s var(--ease); }
        .lt-theme:hover { border-color: var(--ink); transform: rotate(-12deg); }
        .lt-lang { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px; background: var(--surface); }
        .lt-lang button { border: none; background: transparent; color: var(--ink-3); cursor: pointer; font-family: var(--font-sans);
          font-size: 13px; font-weight: 600; padding: 8px 16px; border-radius: 100px; transition: background .18s var(--ease), color .18s; }
        .lt-lang button.on { background: var(--ink); color: var(--inv); }

        .lt-hero { position: relative; z-index: 1; text-align: center; max-width: 760px; margin: clamp(40px,8vh,90px) auto 0; }
        .lt-k { display: block; font-family: var(--font-mono); font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--ink-3); }
        .lt-h { margin: 16px 0 0; font-family: var(--font-display); font-weight: 700; font-size: clamp(40px,7.5vw,84px); line-height: 1; letter-spacing: -.03em; }
        .lt-ess { margin: 26px auto 0; max-width: 56ch; font-size: clamp(16px,2vw,19px); line-height: 1.65; color: var(--ink-2); font-weight: 300; }
        .lt-ess-k { display: block; font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-4); margin-bottom: 8px; }

        .lt-sec { position: relative; z-index: 1; max-width: 860px; margin: clamp(44px,7vh,72px) auto 0;
          opacity: 0; transform: translateY(22px); transition: opacity .8s var(--ease), transform .8s var(--ease); }
        .lt-sec.in { opacity: 1; transform: none; }
        .lt-wd { display: inline-block; white-space: nowrap; }
        .lt-ch { display: inline-block; opacity: 0; transform: translateY(.45em) rotate(4deg); animation: ltCh .7s var(--ease) both; }
        @keyframes ltCh { to { opacity: 1; transform: none; } }
        .lt-sec.in .lt-table tbody tr { animation: ltRow .6s var(--ease) both; animation-delay: calc(var(--i) * 70ms); }
        @keyframes ltRow { from { opacity: 0; transform: translateX(-10px); } to { opacity: 1; transform: none; } }
        .lt-use, .lt-m { transition: transform .35s var(--ease), box-shadow .35s var(--ease), border-color .3s; }
        .lt-use:hover, .lt-m:hover { transform: translateY(-4px); border-color: var(--ink); box-shadow: 0 18px 40px -24px rgba(0,0,0,.35); }
        .lt-sec.in .lt-tur { animation: ltTur .9s var(--ease) both; }
        @keyframes ltTur { from { transform: rotate(-90deg) scale(.6); opacity: 0; } to { transform: none; opacity: .8; } }
        .lt-game { max-width: 860px; }
        .lt-taphint { display: inline-flex; align-items: center; gap: 6px; margin: 14px auto 0; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .08em; color: var(--ink-4); }
        .lt-pill { display: inline-block; font-family: var(--font-mono); font-size: 12.5px; border: 1px solid var(--line-strong); background: transparent; color: var(--ink); border-radius: 100px; padding: 7px 13px; }
        .lt-vocab { display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 200px), 1fr)); gap: 10px; margin-top: 16px; }
        .lt-word { position: relative; text-align: left; display: flex; flex-direction: column; gap: 2px; padding: 12px 34px 12px 14px; border-radius: 14px; border: 1px solid var(--line);
          background: var(--surface); color: var(--ink); cursor: pointer; font-family: var(--font-sans); transition: transform .25s var(--ease), border-color .2s, box-shadow .25s; }
        .lt-sec.in .lt-word { animation: ltRow .5s var(--ease) both; animation-delay: calc(var(--i) * 35ms); }
        .lt-word:hover { transform: translateY(-3px); border-color: var(--ink); box-shadow: 0 14px 30px -20px rgba(0,0,0,.35); }
        .lt-word:active { transform: scale(.97); }
        .lt-word b { font-family: var(--font-display); font-size: 18px; font-weight: 600; letter-spacing: -.01em; }
        .lt-word em { position: absolute; top: 12px; right: 12px; font-style: normal; font-family: var(--font-mono); font-size: 9.5px; color: var(--ink-4); }
        .lt-word span { font-size: 13px; color: var(--ink-3); }
        .lt-word-ic { position: absolute; right: 12px; bottom: 12px; color: var(--ink-4); display: grid; place-items: center; width: 14px; height: 14px; font-style: normal; }
        .lt-word.loading, .lt-word.playing { border-color: var(--ink); }
        .lt-word.playing { box-shadow: 0 0 0 3px color-mix(in srgb, var(--ink) 12%, transparent); }
        .lt-spin { width: 11px; height: 11px; border-radius: 50%; border: 2px solid var(--line-strong); border-top-color: var(--ink); animation: ltSpin .7s linear infinite; }
        @keyframes ltSpin { to { transform: rotate(360deg); } }
        .lt-bars { display: inline-flex; align-items: flex-end; gap: 2px; height: 12px; }
        .lt-bars b { width: 3px; background: var(--ink); border-radius: 2px; animation: ltBar .7s ease-in-out infinite alternate; }
        .lt-bars b:nth-child(1) { height: 6px; } .lt-bars b:nth-child(2) { height: 12px; animation-delay: .15s; } .lt-bars b:nth-child(3) { height: 8px; animation-delay: .3s; }
        @keyframes ltBar { from { transform: scaleY(.4); } to { transform: scaleY(1); } }
        .lt-view { position: relative; }
        .lt-view.in-l { animation: ltInL .5s var(--ease) both; }
        .lt-view.in-r { animation: ltInR .5s var(--ease) both; }
        .lt-view.out-l { animation: ltOutL .38s var(--ease) both; pointer-events: none; }
        .lt-view.out-r { animation: ltOutR .38s var(--ease) both; pointer-events: none; }
        @keyframes ltInL { from { opacity: 0; transform: translateX(-56px); } to { opacity: 1; transform: none; } }
        @keyframes ltInR { from { opacity: 0; transform: translateX(72px); } to { opacity: 1; transform: none; } }
        @keyframes ltOutL { to { opacity: 0; transform: translateX(-90px); } }
        @keyframes ltOutR { to { opacity: 0; transform: translateX(90px); } }
        .lt-qv .lt-hero.small { margin-top: clamp(24px,5vh,56px); }
        .lt-qv .lt-hero.small .lt-h { font-size: clamp(34px,6vw,60px); }
        .lt-startcard { text-align: center; border: 1.5px solid var(--ink); border-radius: 24px; background: var(--surface);
          padding: clamp(28px,4vw,44px) clamp(20px,4vw,40px); box-shadow: 0 6px 0 var(--ink); }
        .lt-startcard .lt-tur.big { display: block; width: 44px; height: 44px; margin: 0 auto 10px; }
        .lt-startcard .lt-h2 { display: block; }
        .lt-startcard p { margin: 8px auto 20px; max-width: 46ch; color: var(--ink-2); font-size: 15px; line-height: 1.6; }
        .lt-startcard .lt-go { min-width: 220px; }
        .lt-h2 { margin: 0; font-family: var(--font-display); font-weight: 600; font-size: clamp(22px,3vw,30px); letter-spacing: -.015em; }
        .lt-cap { margin: 8px 0 18px; font-size: 14.5px; color: var(--ink-3); }

        .lt-tablewrap { overflow-x: auto; border: 1.5px solid var(--ink); border-radius: 18px; background: var(--surface); box-shadow: 0 6px 0 var(--ink); }
        .lt-table { width: 100%; border-collapse: collapse; min-width: 560px; font-size: 14.5px; }
        .lt-table th, .lt-table td { padding: 14px 16px; text-align: left; border-bottom: 1px solid var(--line); vertical-align: top; }
        .lt-table thead th { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); background: var(--paper-2); }
        .lt-table tbody th { font-family: var(--font-mono); font-size: 11.5px; color: var(--ink-3); white-space: nowrap; font-weight: 500; }
        .lt-table tbody tr:last-child th, .lt-table tbody tr:last-child td { border-bottom: none; }
        .lt-table td { font-weight: 500; } .lt-table td .say-w, .lt-rules .say-w { border-bottom-color: transparent; } .lt-table td .say-w:hover, .lt-rules .say-w:hover { border-bottom-color: currentColor; }

        .lt-uses { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr)); gap: 14px; margin-top: 18px; }
        .lt-use { position: relative; border: 1px solid var(--line); border-radius: 18px; padding: 22px 22px 20px; background: var(--surface); }
        .lt-use-n { position: absolute; top: 18px; right: 18px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-4); letter-spacing: .1em; }
        .lt-use h3 { margin: 0 40px 8px 0; font-family: var(--font-display); font-size: 21px; font-weight: 600; letter-spacing: -.01em; }
        .lt-use p { margin: 0; font-size: 14.5px; line-height: 1.6; color: var(--ink-2); }
        .lt-ex { margin-top: 14px; padding: 12px 14px; border-radius: 12px; background: var(--paper-2); border-left: 3px solid var(--ink); }
        .lt-ex b { display: block; font-size: 15px; font-weight: 600; }
        .lt-ex span { display: block; margin-top: 4px; font-size: 13px; color: var(--ink-3); }

        .lt-two { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
        .lt-rules { list-style: none; margin: 16px 0 0; padding: 0; display: flex; flex-direction: column; }
        .lt-rules li { display: flex; justify-content: space-between; gap: 14px; padding: 12px 0; border-top: 1px solid var(--line); font-size: 14.5px; }
        .lt-rules li span { color: var(--ink-2); }
        .lt-rules li b { font-weight: 600; text-align: right; white-space: nowrap; }
        .lt-pills { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 16px; }
        .lt-pills span { font-family: var(--font-mono); font-size: 12.5px; border: 1px solid var(--line-strong); border-radius: 100px; padding: 7px 13px; }

        .lt-mist { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr)); gap: 14px; margin-top: 18px; }
        .lt-m { border: 1px solid var(--line); border-radius: 16px; padding: 16px 18px; background: var(--surface); }
        .lt-m-row { display: flex; align-items: baseline; gap: 10px; font-size: 15px; }
        .lt-m-row + .lt-m-row { margin-top: 6px; }
        .lt-m-tag { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase; min-width: 46px; color: var(--ink-4); }
        .lt-m-row.bad s { color: var(--ink-3); }
        .lt-m-row.good b { font-weight: 600; }
        .lt-m p { margin: 10px 0 0; font-size: 13px; color: var(--ink-3); }

        .lt-go { display: inline-flex; align-items: center; justify-content: center; min-width: 240px; padding: 15px 28px;
          background: var(--ink); color: var(--inv); border: 1.5px solid var(--ink); border-radius: 100px; cursor: pointer;
          font-family: var(--font-sans); font-size: 15px; font-weight: 600; box-shadow: 0 5px 0 color-mix(in srgb, var(--ink) 55%, var(--paper));
          transition: transform .12s var(--ease), box-shadow .12s var(--ease), opacity .2s; }
        .lt-go.ghost { background: transparent; color: var(--ink); box-shadow: none; }
        .lt-go:disabled { opacity: .4; cursor: not-allowed; }
        .lt-go:not(:disabled):hover { transform: translateY(-1px); }
        .lt-go:not(:disabled):active { transform: translateY(3px); box-shadow: 0 1px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); }

        .lt-soon { position: relative; z-index: 1; max-width: 560px; margin: 56px auto 0; text-align: center; }
        .lt-soon h2 { margin: 0; font-family: var(--font-display); font-size: 26px; font-weight: 600; }
        .lt-soon p { margin: 10px 0 24px; color: var(--ink-3); font-size: 15px; }

        @media (max-width: 720px) { .lt-two { grid-template-columns: 1fr; } .lt-go { width: 100%; } .lt-foot { opacity: .2; } .lt-video { display: none; } .lt-top { flex-wrap: wrap; } }
        @media (prefers-reduced-motion: reduce) { .lt-sec { opacity: 1; transform: none; transition: none; } .lt-view, .lt-ch, .lt-table tbody tr, .lt-tur { animation: none !important; opacity: 1; } }
      `}</style>

    </main>
  );
}

export default function LessonPage() {
  return (
    <Guard>
      <Suspense fallback={null}>
        <LessonBody />
      </Suspense>
    </Guard>
  );
}
