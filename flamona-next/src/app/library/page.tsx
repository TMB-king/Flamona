"use client";
import { useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { SERIES, BOOKS } from "@/lib/data";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { Lock, Check } from "@/components/Icons";

export default function Library() {
  const { isStudied } = useVocab();
  const [openId, setOpenId] = useState<string>("book6");
  const openBook = BOOKS[openId];

  return (
    <>
      <Nav />
      <main className="wrap py-10">
        <div className="eyebrow"><span className="rule" />The series · 4000 Essential English Words</div>
        <h1 className="mt-3 font-display text-[clamp(34px,5vw,52px)] font-semibold tracking-tightest leading-none">Library</h1>
        <p className="mt-3 text-ink-2 font-light max-w-[52ch] text-[15px] leading-relaxed">Six books from A1 to C1. Two are live now — Book 5 and Book 6 — with the rest arriving through 2026.</p>

        <div className="mt-9 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {SERIES.map((b) => {
            const active = b.available && openId === b.id;
            return (
              <button key={b.id} disabled={!b.available} onClick={() => b.available && setOpenId(b.id)}
                className={`card ${b.available ? "card-hover" : "opacity-60 cursor-not-allowed"} aspect-[3/4] p-4 flex flex-col justify-between relative text-left ${active ? "bg-ink text-inv border-ink" : ""}`}>
                <span className={`label ${active ? "text-inv opacity-60" : ""}`}>Book {b.n}</span>
                <div>
                  <div className={`font-display text-[22px] font-semibold leading-none ${active ? "text-inv" : ""}`}>№ {b.n}</div>
                  <div className={`font-mono text-[10px] mt-1.5 ${active ? "text-inv opacity-60" : "text-ink-4"}`}>{b.level} · {b.words}w</div>
                </div>
                {!b.available && <span className="absolute top-3.5 right-3.5 text-ink-4"><Lock size={13} /></span>}
              </button>
            );
          })}
        </div>

        {openBook && (
          <section className="mt-10">
            <div className="flex items-end justify-between gap-4 mb-5">
              <div>
                <div className="eyebrow"><span className="rule" />{openBook.level}</div>
                <h2 className="mt-3 font-display text-[28px] font-semibold tracking-tightest">{openBook.title} · {openBook.units.length} units</h2>
              </div>
              <Link href="/study" className="btn btn-ghost btn-sm">Open in study <span className="ar">→</span></Link>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {openBook.units.map((u) => {
                const studied = u.words.filter((w) => isStudied(w.id)).length;
                const pct = Math.round((studied / u.words.length) * 100);
                return (
                  <Link key={u.id} href="/study" className="card card-hover p-5">
                    <div className="flex items-center justify-between">
                      <span className="label">Unit {u.n}</span>
                      {pct === 100 && <span className="grid place-items-center w-5 h-5 rounded-full bg-ink text-inv"><Check size={12} /></span>}
                    </div>
                    <h3 className="mt-2 font-display text-[19px] font-semibold tracking-tight leading-snug">{u.subtitle || u.name}</h3>
                    <div className="meter mt-4"><i style={{ width: `${Math.max(2, pct)}%` }} /></div>
                    <div className="mt-2 font-mono text-[10.5px] text-ink-4">{studied}/{u.words.length} words</div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
