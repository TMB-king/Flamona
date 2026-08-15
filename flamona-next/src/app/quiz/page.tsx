"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { BOOKS } from "@/lib/data";
import type { WordFull } from "@/lib/types";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Guard from "@/components/Guard";
import Speaker from "@/components/Speaker";
import { Check, X, Refresh } from "@/components/Icons";

function shuffle<T>(a: T[]): T[] { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x; }

interface Q { word: WordFull; options: string[]; answer: number; }

function buildQuiz(pool: WordFull[], n = 10): Q[] {
  const picks = shuffle(pool).slice(0, Math.min(n, pool.length));
  return picks.map((word) => {
    const distractors = shuffle(pool.filter((w) => w.id !== word.id)).slice(0, 3).map((w) => w.simpleEn);
    const options = shuffle([word.simpleEn, ...distractors]);
    return { word, options, answer: options.indexOf(word.simpleEn) };
  });
}

function Inner() {
  const { recordQuiz } = useVocab();
  const [bookId, setBookId] = useState("book6");
  const [started, setStarted] = useState(false);
  const [quiz, setQuiz] = useState<Q[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const pool = useMemo(() => BOOKS[bookId].units.flatMap((u) => u.words.map((w) => ({ ...w, unitId: u.id, unitName: u.name, unitN: u.n, bookId }))), [bookId]);

  function begin() { setQuiz(buildQuiz(pool, 10)); setI(0); setScore(0); setPicked(null); setDone(false); setStarted(true); }
  function choose(idx: number) {
    if (picked !== null) return;
    setPicked(idx);
    const correct = idx === quiz[i].answer;
    if (correct) setScore((s) => s + 1);
    setTimeout(() => {
      if (i + 1 >= quiz.length) {
        const pct = Math.round(((correct ? score + 1 : score) / quiz.length) * 100);
        recordQuiz(pct); setDone(true);
      } else { setI((x) => x + 1); setPicked(null); }
    }, 850);
  }

  return (
    <>
      <Nav />
      <main className="wrap py-10 max-w-tight" style={{ "--w": "760px" }}>
        {!started && (
          <div className="text-center py-10">
            <div className="eyebrow justify-center"><span className="rule" />Quiz</div>
            <h1 className="mt-3 font-display text-[clamp(34px,5vw,52px)] font-semibold tracking-tightest leading-none">Test what you know.</h1>
            <p className="mt-4 text-ink-2 font-light max-w-[44ch] mx-auto text-[15px] leading-relaxed">Ten multiple-choice questions drawn from your book. Match each word to its meaning — you're scored instantly.</p>
            <div className="mt-7 inline-flex rounded-full border border-line-strong p-1">
              {Object.values(BOOKS).map((b) => (
                <button key={b.id} onClick={() => setBookId(b.id)} className={`font-mono text-[11px] uppercase px-4 py-2 rounded-full ${bookId === b.id ? "bg-ink text-inv" : "text-ink-3"}`}>Book {b.id === "book6" ? 6 : 5}</button>
              ))}
            </div>
            <div className="mt-7"><button onClick={begin} className="btn btn-primary btn-lg">Start quiz <span className="ar">→</span></button></div>
          </div>
        )}

        {started && !done && quiz[i] && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <span className="label">Question {i + 1} / {quiz.length}</span>
              <span className="label">Score {score}</span>
            </div>
            <div className="meter mb-8"><i style={{ width: `${(i / quiz.length) * 100}%` }} /></div>
            <div className="text-center">
              <span className="chip">{quiz[i].word.cefr} · {quiz[i].word.pos}</span>
              <div className="mt-4 flex items-center justify-center gap-3">
                <h2 className="font-display text-[clamp(40px,6vw,60px)] font-semibold tracking-tightest leading-none">{quiz[i].word.word}</h2>
                <Speaker word={quiz[i].word.word} size={16} />
              </div>
            </div>
            <div className="mt-8 grid gap-3">
              {quiz[i].options.map((opt, idx) => {
                const isAns = idx === quiz[i].answer;
                const show = picked !== null;
                const state = show && isAns ? "good" : show && idx === picked ? "bad" : "idle";
                return (
                  <button key={idx} onClick={() => choose(idx)} disabled={picked !== null}
                    className="card text-left px-5 py-4 flex items-center gap-4 transition-all"
                    style={{ borderColor: state === "good" ? "var(--good)" : state === "bad" ? "var(--bad)" : undefined }}>
                    <span className="w-7 h-7 rounded-full border border-line-strong grid place-items-center font-mono text-[12px] shrink-0">{String.fromCharCode(65 + idx)}</span>
                    <span className="text-[15px] flex-1">{opt}</span>
                    {state === "good" && <Check size={18} className="text-good" />}
                    {state === "bad" && <X size={18} className="text-bad" />}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {done && (
          <div className="text-center py-10">
            <div className="eyebrow justify-center"><span className="rule" />Result</div>
            <div className="mt-5 font-display text-[clamp(64px,12vw,120px)] font-semibold tracking-tightest leading-none">{Math.round((score / quiz.length) * 100)}<span className="text-ink-3 text-[40px]">%</span></div>
            <p className="mt-3 text-ink-2 text-[16px]">{score} of {quiz.length} correct{score / quiz.length >= 0.8 ? " — excellent." : score / quiz.length >= 0.5 ? " — solid work." : " — keep going."}</p>
            <div className="mt-8 flex gap-3 justify-center">
              <button onClick={begin} className="btn btn-ghost"><Refresh size={15} /> Try again</button>
              <Link href="/study" className="btn btn-primary">Back to study <span className="ar">→</span></Link>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
export default function Quiz() { return <Guard><Inner /></Guard>; }
