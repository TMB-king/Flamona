"use client";
import { useEffect, useState } from "react";
import { useVocab } from "@/lib/store";
import { exBoldParts } from "@/lib/data";
import type { WordFull } from "@/lib/types";
import Speaker from "./Speaker";
import { Bookmark, Check } from "./Icons";

function Example({ text, word }: { text: string; word: string }) {
  return (
    <p className="text-[13.5px] leading-relaxed text-ink-2 font-light">
      {exBoldParts(text, word).map((p, i) => (p.b ? <b key={i} className="font-semibold text-ink">{p.t}</b> : <span key={i}>{p.t}</span>))}
    </p>
  );
}

export default function WordCard({ word, defaultOpen = false, index = 0 }: { word: WordFull; defaultOpen?: boolean; index?: number }) {
  const { isBookmarked, toggleBookmark, isStudied, markStudied } = useVocab();
  const [open, setOpen] = useState(defaultOpen);
  const [marked, setMarked] = useState(false);
  const [studied, setStudied] = useState(false);
  const [bm, setBm] = useState(false);

  useEffect(() => { setBm(isBookmarked(word.id)); setStudied(isStudied(word.id)); }, [word.id, isBookmarked, isStudied]);

  function expand() {
    const next = !open;
    setOpen(next);
    if (next && !marked) { markStudied(word.id); setMarked(true); setStudied(true); }
  }

  return (
    <article className="card card-hover overflow-hidden">
      <button onClick={expand} className="w-full text-left p-5 sm:p-6 flex items-start gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="font-display text-[26px] sm:text-[30px] font-semibold tracking-tightest leading-none">{word.word}</h3>
            {studied && <span className="grid place-items-center w-4 h-4 rounded-full bg-ink text-inv"><Check size={11} /></span>}
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-ink-3">
            <span className="font-display italic text-[14px]">{word.pos}</span>
            {word.pron && <span className="font-mono text-[11px]">{word.pron}</span>}
          </div>
          <p className="mt-2.5 text-[14px] leading-relaxed text-ink-2 font-light">{word.simpleEn}</p>
        </div>
        <div className="flex flex-col items-end gap-2.5 shrink-0">
          <span className="chip">{word.cefr}</span>
          <span className="font-mono text-[10px] text-ink-4">U{word.unitN}</span>
        </div>
      </button>

      <div className="px-5 sm:px-6 pb-5 flex items-center gap-2.5">
        <Speaker word={word.word} />
        <button onClick={(e) => { e.stopPropagation(); setBm(toggleBookmark(word.id)); }}
          className={`speak ${bm ? "speaking" : ""}`} aria-label="Bookmark" title="Bookmark for review">
          <Bookmark size={14} />
        </button>
        <button onClick={expand} className="ml-auto font-mono text-[11px] tracking-[.06em] uppercase text-ink-3 hover:text-ink transition-colors">
          {open ? "Less −" : "Details +"}
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateRows: open ? "1fr" : "0fr", transition: "grid-template-rows .35s cubic-bezier(.2,.7,.2,1)" }}>
        <div className="overflow-hidden">
          <div className="px-5 sm:px-6 pb-6 pt-1 border-t border-line space-y-4">
            <div className="flex gap-3 pt-4">
              <span className="lang-chip">EN</span>
              <p className="text-[14px] leading-relaxed text-ink-2 font-light">{word.en}</p>
            </div>
            <div className="flex gap-3">
              <span className="lang-chip">UZ</span>
              <p className="text-[14px] leading-relaxed text-ink-2 font-light">{word.uz}</p>
            </div>
            <div className="rounded-xl bg-paper-2 p-4 space-y-2.5">
              <div className="label">Example</div>
              <Example text={word.exEn} word={word.word} />
              <p className="text-[13px] leading-relaxed text-ink-3 font-light italic">{word.exUz}</p>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
