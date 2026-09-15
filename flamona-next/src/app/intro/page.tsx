"use client";
/* /intro — the Introduction behind stop 1 of the Lifelong Learning road.
   A full-screen manifesto page (no app shell), English by default with an
   English / O'zbek switch. "Start the road" marks stop 1 done back on /lessons. */
import { useEffect, useState } from "react";
import { K } from "@/lib/keys";
import { useRouter } from "next/navigation";
import Guard from "@/components/Guard";
import { sfx } from "@/lib/sfx";
import { setStopAtLeast, markOnboarding } from "@/lib/progress";

type Lang = "en" | "uz";

const T = {
  en: {
    kicker: "Introduction · Lifelong Learning",
    h1a: "Language is how you survive.",
    h1b: "Learning is how you change.",
    p1a: "Welcome, friend.",
    p1b: " Stop for one second and think: when Ulugh Beg counted the stars, when Ibn Sina wrote the Canon of Medicine, when Al-Khwarizmi laid the foundations of algebra, did they ask anyone for permission? No. They simply never stopped learning.",
    p2a: "Today the door to the world opens in English. Knowledge, work, travel, new friends, bigger chances: all of it waits on the other side of that door. But the door does not open once. It opens every day. And only one person opens it every day: ",
    p2b: "you",
    p3a: "Flamona will not make you memorise words. Flamona gives you a ",
    p3b: "habit",
    p3c: ". A few words a day, a little speaking, a page of reading. Not much. But never stopping. After a month you will feel it. After three months the people around you will notice. After a year your life will be different.",
    quote: "Money can leave. Titles can leave. Knowledge stays with you for life.",
    p4: "There are dozens of stops on this road. Each one is a small victory. If you fall, you stand up. If you tire, you rest and go on. Because this road is yours. This life is yours.",
    lastA: "Be a lifelong learner. ",
    lastB: "Be as wise as an owl.",
    cta: "Start the road · +20 XP",
    back: "Back to the road",
  },
  uz: {
    kicker: "Kirish · Lifelong Learning",
    h1a: "Til bilan omon qolasiz.",
    h1b: "O’rganish bilan o’zgarasiz.",
    p1a: "Assalomu alaykum, aziz o’zbek!",
    p1b: " Bir soniya to’xtang va o’ylab ko’ring: Ulug’bek yulduzlarni sanaganida, Ibn Sino tibbiyot qonunini yozganida, Al-Xorazmiy algebraga asos solganida ular kimdandir ruxsat so’raganmi? Yo’q. Ular shunchaki o’rganishdan to’xtamagan.",
    p2a: "Bugun dunyoning eshigi ingliz tilida ochiladi. Ilm, ish, sayohat, yangi do’stlar, katta imkoniyatlar: hammasi shu eshikning narigi tomonida. Lekin bu eshik bir marta ochilmaydi. U har kuni ochiladi. Va uni har kuni ochadigan odam bitta: ",
    p2b: "siz",
    p3a: "Flamona sizga so’z yodlatmaydi. Flamona sizga ",
    p3b: "odat",
    p3c: " beradi. Har kuni bir necha so’z, bir oz gapirish, bir sahifa o’qish. Ko’p emas. Lekin hech qachon to’xtamasdan. Bir oydan keyin o’zingiz sezasiz. Uch oydan keyin atrofingizdagilar sezadi. Bir yildan keyin hayotingiz o’zgaradi.",
    quote: "Boylik ketishi mumkin. Mansab ketishi mumkin. Bilim esa umr bo’yi siz bilan qoladi.",
    p4: "Bu yo’lda o’nlab bekat bor. Har biri kichkina g’alaba. Yiqilsangiz, turasiz. Charchasangiz, dam olib yana davom etasiz. Chunki bu yo’l sizniki. Bu hayot sizniki.",
    lastA: "Umr bo’yi o’rganuvchi bo’ling. ",
    lastB: "Boyqushdek dono bo’ling.",
    cta: "Yo’lni boshlayman · +20 XP",
    back: "Yo’lga qaytish",
  },
} as const;

function IntroBody() {
  const router = useRouter();
  const [lang, setLang] = useState<Lang>("en");
  const [done, setDone] = useState(false);
  const [opened, setOpened] = useState(false);

  /* the letter unfolds on arrival, then the page is "opened" */
  useEffect(() => {
    const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setOpened(true); return; }
    const t = setTimeout(() => setOpened(true), 1300);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    try {
      const l = localStorage.getItem(K.introLang);
      if (l === "uz" || l === "en") setLang(l);
      setDone(localStorage.getItem(K.introDone) === "1");
    } catch {}
  }, []);

  const pick = (l: Lang) => { setLang(l); try { localStorage.setItem(K.introLang, l); } catch {} };
  const start = () => {
    sfx.win();
    try { setStopAtLeast(1); } catch {}
    void markOnboarding("intro");
    router.push(done ? "/lessons" : "/lessons?intro=done");
  };

  const t = T[lang];

  return (
    <main className={`fi ${opened ? "opened" : "opening"}`}>
      <span className="fi-orn c1" aria-hidden />
      <span className="fi-orn c2" aria-hidden />
      <span className="fi-orn c3" aria-hidden />
      <span className="fi-orn c4" aria-hidden />

      <header className="fi-top">
        <button className="fi-back" onClick={() => router.push("/lessons")}>← {t.back}</button>
        <div className="fi-lang" role="group" aria-label="Language">
          <button className={lang === "en" ? "on" : ""} onClick={() => pick("en")}>English</button>
          <button className={lang === "uz" ? "on" : ""} onClick={() => pick("uz")}>O&apos;zbek</button>
        </div>
      </header>

      <article className="fi-wrap" key={opened ? lang : "letter"}>
        <span className="fi-k">{t.kicker}</span>
        <h1 className="fi-h">{t.h1a}<br /><em>{t.h1b}</em></h1>
        <div className="fi-body">
          <p><b>{t.p1a}</b>{t.p1b}</p>
          <p>{t.p2a}<b>{t.p2b}</b>.</p>
          <p>{t.p3a}<b>{t.p3b}</b>{t.p3c}</p>
          <blockquote>{t.quote}</blockquote>
          <p>{t.p4}</p>
          <p className="fi-last">{t.lastA}<em>{t.lastB}</em></p>
        </div>
        <div className="fi-cta">
          <button className="fi-go" onClick={start}>{done ? t.back : t.cta}</button>
        </div>
      </article>

      <style>{`
        .fi { position: relative; min-height: 100dvh; background: var(--paper); color: var(--ink);
          font-family: var(--font-sans); padding: 14px clamp(16px,5vw,48px) 96px; overflow: hidden; perspective: 1400px; }

        /* corner engravings: pinned to the PAGE corners, the bottom pair sits where the page ends */
        .fi-orn { position: absolute; width: clamp(120px,22vw,300px); aspect-ratio: 1; pointer-events: none; opacity: .38; z-index: 0;
          background: url('/lessons/e-corner.webp') center / contain no-repeat; }
        .dark .fi-orn { filter: invert(1); }
        .fi-orn.c1 { top: -12px; left: -12px; transform: scaleY(-1); }
        .fi-orn.c2 { top: -12px; right: -12px; transform: scale(-1,-1); }
        .fi-orn.c3 { bottom: -12px; left: -12px; }
        .fi-orn.c4 { bottom: -12px; right: -12px; transform: scaleX(-1); }

        /* top bar sits on the text column, not in the corners */
        .fi-top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 12px;
          max-width: 720px; margin: 0 auto; padding-top: 6px; }
        .fi-back { background: none; border: none; cursor: pointer; color: var(--ink-3); font-family: var(--font-sans);
          font-size: 14px; font-weight: 500; padding: 10px 0; }
        .fi-back:hover { color: var(--ink); }
        .fi-lang { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px; background: var(--surface); }
        .fi-lang button { border: none; background: transparent; color: var(--ink-3); cursor: pointer; font-family: var(--font-sans);
          font-size: 13px; font-weight: 600; padding: 8px 16px; border-radius: 100px; transition: background .18s var(--ease), color .18s; }
        .fi-lang button.on { background: var(--ink); color: var(--inv); }

        .fi-wrap { position: relative; z-index: 1; max-width: 720px; margin: clamp(28px,6vh,64px) auto 0; transform-origin: 50% 0; }
        .fi-k { display: block; text-align: center; font-family: var(--font-mono); font-size: 11px; letter-spacing: .22em;
          text-transform: uppercase; color: var(--ink-3); }
        .fi-h { margin: 18px 0 0; text-align: center; font-family: var(--font-display); font-weight: 700;
          font-size: clamp(32px,6.2vw,62px); line-height: 1.05; letter-spacing: -.025em; }
        .fi-h em { font-style: italic; font-weight: 500; }
        .fi-body { margin: 36px auto 0; max-width: 60ch; }
        .fi-body p { margin: 0 0 18px; font-size: clamp(16px,2vw,18.5px); line-height: 1.75; color: var(--ink-2); font-weight: 300; }
        .fi-body p b { color: var(--ink); font-weight: 600; }
        .fi-body blockquote { margin: 26px 0; padding: 6px 0 6px 20px; border-left: 2.5px solid var(--ink);
          font-family: var(--font-display); font-style: italic; font-size: clamp(19px,2.6vw,25px); line-height: 1.4; color: var(--ink); }
        .fi-last { font-family: var(--font-display); font-weight: 400; font-size: clamp(21px,2.9vw,27px) !important; color: var(--ink) !important; margin-top: 28px !important; }
        .fi-last em { font-style: italic; }
        .fi-cta { display: flex; justify-content: center; margin-top: 34px; }
        .fi-go { display: inline-flex; align-items: center; justify-content: center; min-width: 280px; padding: 16px 30px;
          background: var(--ink); color: var(--inv); border: none; border-radius: 100px; cursor: pointer;
          font-family: var(--font-sans); font-size: 15.5px; font-weight: 600;
          box-shadow: 0 5px 0 color-mix(in srgb, var(--ink) 55%, var(--paper));
          transition: transform .12s var(--ease), box-shadow .12s var(--ease); }
        .fi-go:hover { transform: translateY(-1px); }
        .fi-go:active { transform: translateY(3px); box-shadow: 0 1px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); }

        /* ---- the letter rises and unfolds on arrival ---- */
        .fi.opening .fi-wrap { animation: fiLetter 1.05s var(--ease) .1s both; }
        @keyframes fiLetter {
          0%   { opacity: 0; transform: translateY(46vh) scale(.6) rotateX(-75deg); }
          45%  { opacity: 1; transform: translateY(6vh) scale(.94) rotateX(-18deg); }
          100% { opacity: 1; transform: none; } }
        .fi.opening .fi-top { animation: fiTopIn .5s var(--ease) .9s both; }
        @keyframes fiTopIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }
        .fi.opened .fi-wrap { animation: fiSwap .32s var(--ease) both; }
        @keyframes fiSwap { from { opacity: 0; } to { opacity: 1; } }

        @media (max-width: 640px) { .fi-orn { width: 110px; opacity: .3; } .fi-go { width: 100%; } }
        @media (prefers-reduced-motion: reduce) { .fi-wrap, .fi-top { animation: none !important; } }
      `}</style>
    </main>
  );
}

export default function IntroPage() {
  return (
    <Guard>
      <IntroBody />
    </Guard>
  );
}
