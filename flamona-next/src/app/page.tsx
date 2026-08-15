"use client";
import Link from "next/link";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { wordOfDay, SERIES, ALL_WORDS, BOOKS } from "@/lib/data";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import CountUp from "@/components/CountUp";
import Speaker from "@/components/Speaker";
import { Lock } from "@/components/Icons";

const FEATURES = [
  { gl: "Aa", h: "Reader & Flashcards", p: "Expandable cards with EN/UZ definitions, simple meanings and example sentences — or flip through flashcards." },
  { gl: "?", h: "Quiz & Test", p: "Multiple-choice, typing and listening quizzes that adapt to the unit you're studying and score you instantly." },
  { gl: "↻", h: "Spaced Review", p: "Bookmark tricky words and let the Leitner system resurface them exactly when you're about to forget." },
  { gl: "▲", h: "Streaks & XP", p: "Earn XP for every word, keep a daily streak, and climb the levels. Progress you can actually feel." },
  { gl: "❡", h: "Search Everything", p: "One search bar across the whole book — by word, definition, or Uzbek translation, in an instant." },
  { gl: "★", h: "Leaderboard", p: "See where you stand among fellow learners this week, and let a little friendly rivalry keep you going." },
];

export default function Home() {
  const { ready, user } = useVocab();
  const router = useRouter();
  const wod = wordOfDay();
  const totalWords = ALL_WORDS.length;
  const totalUnits = Object.values(BOOKS).reduce((a, b) => a + b.units.length, 0);

  useEffect(() => { if (ready && user) router.replace("/dashboard"); }, [ready, user, router]);

  return (
    <>
      <Nav />
      <main>
        {/* HERO */}
        <header className="relative overflow-hidden">
          <div className="absolute inset-0 grid-bg opacity-60 pointer-events-none" />
          <div className="wrap relative pt-16 pb-10 md:pt-24 md:pb-16 grid lg:grid-cols-[1.15fr_.85fr] gap-12 lg:gap-14 items-center">
            <div>
              <Reveal><div className="eyebrow"><span className="rule" />Master English vocabulary · 2026</div></Reveal>
              <Reveal delay={80}>
                <h1 className="mt-5 font-display font-semibold leading-[.95] tracking-tightest text-[clamp(46px,7.5vw,92px)] text-balance">
                  Learn English,<br /><em className="italic font-medium">word</em> by word.
                </h1>
              </Reveal>
              <Reveal delay={160}>
                <p className="mt-6 text-[18px] leading-relaxed text-ink-2 font-light max-w-[34ch]">
                  A quiet, beautiful place to master advanced vocabulary — with audio, flashcards, quizzes and spaced review.
                </p>
              </Reveal>
              <Reveal delay={240}>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link href="/auth?mode=register" className="btn btn-primary btn-lg">Get started — free <span className="ar">→</span></Link>
                  <Link href="/auth" className="btn btn-ghost btn-lg">Log in</Link>
                </div>
              </Reveal>
              <Reveal delay={320}>
                <div className="mt-9 pt-6 border-t border-line flex flex-wrap gap-8">
                  <Stat n={totalWords} label="Words" />
                  <Stat n={totalUnits} label="Units" />
                  <div><div className="font-display text-[30px] font-semibold leading-none">B2–C1</div><div className="label mt-1.5">Level</div></div>
                </div>
              </Reveal>
            </div>

            {/* WORD OF THE DAY */}
            <Reveal delay={200}>
              <aside className="card shadow-lift p-7 relative overflow-hidden">
                <span className="absolute top-0 inset-x-0 h-[3px] bg-ink" />
                <div className="flex items-center justify-between mb-5">
                  <div className="eyebrow"><span className="rule" />Word of the day</div>
                  <span className="chip">{wod.cefr}</span>
                </div>
                <div className="font-display text-[clamp(40px,6vw,54px)] font-semibold tracking-tightest leading-none">{wod.word}</div>
                <div className="mt-2 font-display italic text-[15px] text-ink-3">{wod.pos}{wod.pron ? ` · ${wod.pron}` : ""}</div>
                <div className="flex items-center gap-3 mt-4">
                  <Speaker word={wod.word} />
                  <span className="label">{wod.unitName} · Book {wod.bookId === "book6" ? "6" : "5"}</span>
                </div>
                <div className="mt-5 space-y-3">
                  <div className="flex gap-3"><span className="lang-chip">EN</span><span className="text-[14px] leading-relaxed text-ink-2 font-light">{wod.en}</span></div>
                  <div className="flex gap-3"><span className="lang-chip">UZ</span><span className="text-[14px] leading-relaxed text-ink-2 font-light">{wod.uz}</span></div>
                </div>
                <div className="mt-6 pt-5 border-t border-dashed border-line-strong flex items-center justify-between">
                  <span className="label">Refreshes daily</span>
                  <Link href="/auth?mode=register" className="btn btn-ghost btn-sm">Sign up to study <span className="ar">→</span></Link>
                </div>
              </aside>
            </Reveal>
          </div>
        </header>

        {/* CONTINUE STRIP */}
        <div className="wrap">
          <Reveal>
            <div className="rounded-xl bg-ink text-inv p-8 sm:p-9 flex flex-wrap items-center justify-between gap-6">
              <div>
                <h3 className="font-display text-[28px] font-semibold tracking-tightest">Your free account, your progress.</h3>
                <p className="mt-2 opacity-80 max-w-[40ch] text-[15px] leading-relaxed font-light">Create an account to save streaks, XP, bookmarks and spaced-review schedules — on any device.</p>
              </div>
              <Link href="/auth?mode=register" className="btn btn-lg" style={{ background: "var(--paper)", color: "var(--ink)" }}>Create free account <span className="ar">→</span></Link>
            </div>
          </Reveal>
        </div>

        {/* FEATURES */}
        <section className="wrap py-20 md:py-24">
          <Reveal>
            <div className="max-w-[640px] mb-10">
              <div className="eyebrow"><span className="rule" />Everything you need</div>
              <h2 className="mt-3.5 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-[1.05]">A complete vocabulary studio.</h2>
              <p className="mt-3.5 text-[16px] leading-relaxed text-ink-2 font-light">Built around one idea: deep, unhurried understanding. Every word comes with two languages, real example sentences, and native-quality audio.</p>
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f, i) => (
              <Reveal key={f.h} delay={i * 60}>
                <Link href="/auth?mode=register" className="card card-hover block p-7 h-full">
                  <div className="font-display italic text-[30px] leading-none text-ink">{f.gl}</div>
                  <h3 className="mt-4 font-display text-[22px] font-semibold tracking-tight">{f.h}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink-2 font-light">{f.p}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>

        {/* LIBRARY TEASER */}
        <section className="wrap pb-8">
          <Reveal>
            <div className="flex items-end justify-between gap-4 mb-8">
              <div>
                <div className="eyebrow"><span className="rule" />The series</div>
                <h2 className="mt-3.5 font-display text-[clamp(28px,4vw,42px)] font-semibold tracking-tightest">Essential words, book by book.</h2>
              </div>
              <Link href="/library" className="btn btn-ghost btn-sm hidden sm:inline-flex">Open library <span className="ar">→</span></Link>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {SERIES.map((b, i) => (
              <Reveal key={b.id} delay={i * 50}>
                <Link href={b.available ? "/auth?mode=register" : "#"}
                  className={`card card-hover aspect-[3/4] p-4 flex flex-col justify-between relative ${b.available ? "bg-ink text-inv border-ink" : ""}`}>
                  <span className={`label ${b.available ? "opacity-60 text-inv" : ""}`}>Book {b.n}</span>
                  <div>
                    <div className={`font-display text-[21px] font-semibold leading-none ${b.available ? "text-inv" : ""}`}>№ {b.n}</div>
                    <div className={`font-mono text-[10px] mt-1.5 ${b.available ? "text-inv opacity-60" : "text-ink-4"}`}>{b.level} · {b.words} words</div>
                  </div>
                  {!b.available && <span className="absolute top-3.5 right-3.5 text-ink-4"><Lock size={13} /></span>}
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Stat({ n, label }: { n: number; label: string }) {
  return (
    <div>
      <div className="font-display text-[34px] font-semibold leading-none"><CountUp to={n} /></div>
      <div className="label mt-1.5">{label}</div>
    </div>
  );
}
