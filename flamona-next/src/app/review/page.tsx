"use client";
import { useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { wordById } from "@/lib/data";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Guard from "@/components/Guard";
import Speaker from "@/components/Speaker";
import { Refresh } from "@/components/Icons";

function Inner() {
  const v = useVocab();
  const [queue] = useState<string[]>(() => v.dueReviews());
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const [done, setDone] = useState(queue.length === 0);
  const id = queue[i];
  const w = id ? wordById(id) : undefined;

  function grade(remembered: boolean) {
    if (id) v.reviewSrs(id, remembered);
    setFlip(false);
    if (i + 1 >= queue.length) setDone(true);
    else setI((x) => x + 1);
  }

  return (
    <>
      <Nav />
      <main className="wrap py-10 max-w-tight" style={{ "--w": "720px" }}>
        <div className="text-center">
          <div className="eyebrow justify-center"><span className="rule" />Spaced review · Leitner</div>
          <h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">Review due words.</h1>
        </div>

        {done ? (
          <div className="text-center py-16">
            <div className="font-display text-[64px] leading-none">✦</div>
            <h2 className="mt-5 font-display text-[28px] font-semibold tracking-tightest">{queue.length ? "Review complete." : "Nothing due — you're all caught up."}</h2>
            <p className="mt-3 text-ink-3 font-light">Bookmark words while studying and they'll resurface here, right before you'd forget them.</p>
            <div className="mt-8 flex gap-3 justify-center">
              <Link href="/study" className="btn btn-ghost">Study more</Link>
              <Link href="/bookmarks" className="btn btn-primary">View bookmarks <span className="ar">→</span></Link>
            </div>
          </div>
        ) : w ? (
          <div className="mt-8 max-w-[600px] mx-auto">
            <div className="flex items-center justify-between mb-4">
              <span className="label">{i + 1} / {queue.length} due</span>
              <div className="meter w-40"><i style={{ width: `${(i / queue.length) * 100}%` }} /></div>
            </div>
            <button onClick={() => setFlip((f) => !f)} className="w-full text-left">
              <div className="card shadow-soft min-h-[300px] p-9 flex flex-col justify-center items-center text-center">
                <span className="chip mb-4">{w.cefr}</span>
                <div className="font-display text-[clamp(40px,7vw,64px)] font-semibold tracking-tightest leading-none">{w.word}</div>
                {!flip ? (
                  <div className="mt-6 label text-ink-4">Tap to reveal meaning</div>
                ) : (
                  <div className="mt-5 space-y-3 max-w-md">
                    <p className="text-[15px] leading-relaxed text-ink">{w.en}</p>
                    <p className="text-[14px] leading-relaxed text-ink-3 font-light">{w.uz}</p>
                    <div onClick={(e) => e.stopPropagation()}><Speaker word={w.word} /></div>
                  </div>
                )}
              </div>
            </button>
            <div className="mt-5 flex gap-3 justify-center">
              <button onClick={() => grade(false)} className="btn btn-ghost"><Refresh size={15} /> Forgot</button>
              <button onClick={() => grade(true)} className="btn btn-primary">Remembered <span className="ar">→</span></button>
            </div>
          </div>
        ) : null}
      </main>
      <Footer />
    </>
  );
}
export default function Review() { return <Guard><Inner /></Guard>; }
