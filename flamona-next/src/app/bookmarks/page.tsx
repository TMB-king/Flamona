"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { ALL_WORDS } from "@/lib/data";
import type { WordFull } from "@/lib/types";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Guard from "@/components/Guard";
import WordCard from "@/components/WordCard";
import { Bookmark } from "@/components/Icons";

function Inner() {
  const v = useVocab();
  const [words, setWords] = useState<WordFull[]>([]);
  useEffect(() => { setWords(ALL_WORDS.filter((w) => v.isBookmarked(w.id))); }, [v]);

  return (
    <>
      <Nav />
      <main className="wrap py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="eyebrow"><span className="rule" />Saved for review</div>
            <h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">Bookmarks</h1>
          </div>
          <span className="pill"><Bookmark size={13} />{words.length}</span>
        </div>

        {words.length === 0 ? (
          <div className="text-center py-20">
            <Bookmark size={28} className="mx-auto text-ink-4" />
            <h2 className="mt-4 font-display text-[24px] font-semibold tracking-tight">No bookmarks yet.</h2>
            <p className="mt-2 text-ink-3 font-light">Tap the bookmark icon on any word while studying to save it here for spaced review.</p>
            <Link href="/study" className="btn btn-primary mt-6">Start studying <span className="ar">→</span></Link>
          </div>
        ) : (
          <div className="mt-8 grid md:grid-cols-2 gap-4">
            {words.map((w, i) => <WordCard key={w.id} word={w} index={i} />)}
          </div>
        )}
      </main>
      <Footer />
    </>
  );
}
export default function Bookmarks() { return <Guard><Inner /></Guard>; }
