"use client";
import { useEffect, useMemo, useState } from "react";
import { useVocab } from "@/lib/store";
import { BOOKS, fold, exBoldParts } from "@/lib/data";
import type { WordFull } from "@/lib/types";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Guard from "@/components/Guard";
import WordCard from "@/components/WordCard";
import Speaker from "@/components/Speaker";
import { Search } from "@/components/Icons";

function flat(bookId: string): WordFull[] {
  const b = BOOKS[bookId];
  return b.units.flatMap((u) => u.words.map((w) => ({ ...w, unitId: u.id, unitName: u.name, unitN: u.n, bookId: b.id })));
}

function Inner() {
  const { markStudied } = useVocab();
  const [bookId, setBookId] = useState("book6");
  const [unitId, setUnitId] = useState<string>(BOOKS.book6.units[0].id);
  const [mode, setMode] = useState<"reader" | "cards">("reader");
  const [q, setQ] = useState("");
  const book = BOOKS[bookId];

  useEffect(() => { setUnitId(book.units[0].id); }, [bookId, book.units]);

  const unit = book.units.find((u) => u.id === unitId) || book.units[0];
  const words: WordFull[] = useMemo(() => {
    const base = q.trim()
      ? flat(bookId).filter((w) => fold(w.word).includes(fold(q)) || fold(w.en).includes(fold(q)) || fold(w.uz).includes(fold(q)))
      : unit.words.map((w) => ({ ...w, unitId: unit.id, unitName: unit.name, unitN: unit.n, bookId }));
    return base;
  }, [q, bookId, unit]);

  return (
    <>
      <Nav />
      <main className="wrap py-9">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow"><span className="rule" />{book.level} · {book.title}</div>
            <h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">
              {q.trim() ? `Search · “${q}”` : unit.name}
            </h1>
            {!q.trim() && unit.subtitle && <p className="mt-2 font-display italic text-ink-3 text-[17px]">{unit.subtitle}</p>}
          </div>
          <div className="inline-flex rounded-full border border-line-strong p-1">
            {(["reader", "cards"] as const).map((m) => (
              <button key={m} onClick={() => setMode(m)}
                className={`font-mono text-[11px] tracking-[.08em] uppercase px-4 py-2 rounded-full transition-colors ${mode === m ? "bg-ink text-inv" : "text-ink-3 hover:text-ink"}`}>
                {m === "reader" ? "Reader" : "Flashcards"}
              </button>
            ))}
          </div>
        </div>

        {/* controls */}
        <div className="mt-6 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[220px]">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-4"><Search size={16} /></span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search this book by word, meaning or Uzbek…"
              className="w-full h-11 pl-11 pr-4 rounded-full bg-surface border border-line-strong text-[14px] outline-none focus:border-ink transition-colors" />
          </div>
          <div className="flex rounded-full border border-line-strong p-1">
            {Object.values(BOOKS).map((b) => (
              <button key={b.id} onClick={() => { setBookId(b.id); setQ(""); }}
                className={`font-mono text-[11px] uppercase px-3.5 py-1.5 rounded-full transition-colors ${bookId === b.id ? "bg-ink text-inv" : "text-ink-3"}`}>
                Book {b.id === "book6" ? 6 : 5}
              </button>
            ))}
          </div>
        </div>

        {/* unit scroller */}
        {!q.trim() && (
          <div className="mt-5 -mx-1 flex gap-2 overflow-x-auto pb-2 scroll-x" style={{ scrollbarWidth: "none" }}>
            {book.units.map((u) => (
              <button key={u.id} onClick={() => setUnitId(u.id)}
                className={`shrink-0 font-mono text-[11px] tracking-[.06em] uppercase px-3.5 py-2 rounded-lg border transition-colors ${u.id === unitId ? "bg-ink text-inv border-ink" : "border-line text-ink-3 hover:border-line-strong"}`}>
                U{u.n}
              </button>
            ))}
          </div>
        )}

        <div className="mt-7">
          {words.length === 0 ? (
            <p className="text-ink-3 text-[15px] py-16 text-center">No words match “{q}”.</p>
          ) : mode === "reader" ? (
            <div className="grid md:grid-cols-2 gap-4">
              {words.map((w, i) => <WordCard key={w.id} word={w} index={i} />)}
            </div>
          ) : (
            <Flashcards words={words} onSeen={(id) => markStudied(id)} />
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function Flashcards({ words, onSeen }: { words: WordFull[]; onSeen: (id: string) => void }) {
  const { reviewSrs } = useVocab();
  const [i, setI] = useState(0);
  const [flip, setFlip] = useState(false);
  const w = words[Math.min(i, words.length - 1)];

  useEffect(() => { setFlip(false); if (w) onSeen(w.id); }, [i, w?.id]);

  function next(remembered?: boolean) {
    if (typeof remembered === "boolean" && w) reviewSrs(w.id, remembered);
    setI((x) => (x + 1) % words.length);
  }

  if (!w) return null;
  return (
    <div className="max-w-[640px] mx-auto">
      <div className="flex items-center justify-between mb-4">
        <span className="label">{i + 1} / {words.length}</span>
        <div className="meter w-40"><i style={{ width: `${((i + 1) / words.length) * 100}%` }} /></div>
      </div>
      <button onClick={() => setFlip((f) => !f)} className="w-full text-left">
        <div className="card shadow-soft min-h-[320px] p-9 flex flex-col justify-center items-center text-center relative">
          <span className="absolute top-5 right-5 chip">{w.cefr}</span>
          {!flip ? (
            <>
              <div className="font-display text-[clamp(44px,7vw,68px)] font-semibold tracking-tightest leading-none">{w.word}</div>
              <div className="mt-3 font-display italic text-ink-3 text-lg">{w.pos}{w.pron ? ` · ${w.pron}` : ""}</div>
              <div className="mt-6" onClick={(e) => e.stopPropagation()}><Speaker word={w.word} size={16} /></div>
              <div className="mt-8 label text-ink-4">Tap to flip</div>
            </>
          ) : (
            <div className="space-y-4 w-full max-w-md">
              <p className="text-[16px] leading-relaxed text-ink">{w.en}</p>
              <p className="text-[15px] leading-relaxed text-ink-3 font-light">{w.uz}</p>
              <div className="rounded-xl bg-paper-2 p-4 text-left">
                <p className="text-[13.5px] leading-relaxed text-ink-2 font-light">
                  {exBoldParts(w.exEn, w.word).map((p, k) => p.b ? <b key={k} className="text-ink font-semibold">{p.t}</b> : <span key={k}>{p.t}</span>)}
                </p>
              </div>
            </div>
          )}
        </div>
      </button>
      <div className="mt-5 flex gap-3 justify-center">
        <button onClick={() => next(false)} className="btn btn-ghost">Again</button>
        <button onClick={() => next(true)} className="btn btn-primary">Got it <span className="ar">→</span></button>
      </div>
    </div>
  );
}

export default function Study() { return <Guard><Inner /></Guard>; }
