"use client";
/* Review — ported 1:1 from the legacy review.html + review.js:
   drill weak words (test mistakes) + due SRS reviews as a flashcard session.
   "Got it" clears the word, "Still learning" keeps it. */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { wordById } from "@/lib/data";
import { bookOfWordId, useBooks } from "@/lib/content";
import type { WordFull } from "@/lib/types";
import { ExBold, SpeakBtn, mistakeIds, mistakeCount, recordMistake, clearMistake } from "@/components/study/helpers";

const CSS = `
  .page-head { padding: 48px 0 6px; }
  .page-head h1 { font-family: var(--font-display); font-size: clamp(38px, 6vw, 64px); font-weight: 700; letter-spacing: -.03em; line-height: 1; margin-top: 14px; }
  .page-head p { margin-top: 14px; color: var(--ink-2); font-weight: 300; font-size: 16px; max-width: 56ch; line-height: 1.6; }
  .mini-stats { display: flex; gap: 12px; margin: 28px 0 8px; flex-wrap: wrap; }
  .ms { flex: 1; min-width: 130px; border: 1px solid var(--line); border-radius: 14px; padding: 18px 20px; background: var(--paper); }
  .ms b { font-family: var(--font-display); font-size: 34px; font-weight: 700; display: block; line-height: 1; }
  .ms span { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); margin-top: 7px; display: block; }

  .rv-area { margin-top: 26px; }
  .rv-card { border: 1px solid var(--line); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow-md); padding: 14px; }
  .rv-bar { height: 6px; border-radius: 999px; background: var(--paper-3); overflow: hidden; margin: 4px 6px 16px; }
  .rv-bar i { display: block; height: 100%; background: var(--ink); border-radius: 999px; transition: width .3s; }
  .rv-flash { perspective: 1600px; cursor: pointer; }
  .rv-inner { position: relative; min-height: 300px; transition: transform .55s cubic-bezier(.4,0,.2,1); transform-style: preserve-3d; }
  .rv-inner.flipped { transform: rotateY(180deg); }
  .rv-face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 12px; padding: 36px 26px; }
  .rv-back { transform: rotateY(180deg); }
  .rfw { font-family: var(--font-display); font-size: clamp(40px,9vw,56px); font-weight: 700; letter-spacing: -.03em; line-height: 1.04; overflow-wrap: anywhere; }
  .rfp { font-family: var(--font-mono); font-style: italic; font-size: 12px; color: var(--ink-4); }
  .rfen { font-size: 19px; line-height: 1.5; color: var(--ink); max-width: 42ch; }
  .rfuz { font-size: 15px; color: var(--ink-3); }
  .rfex { font-style: italic; font-size: 13px; color: var(--ink-4); margin-top: 6px; line-height: 1.5; max-width: 44ch; }
  .rfex b { font-style: normal; font-weight: 700; color: var(--ink-2); }
  .rv-hint { font-family: var(--font-mono); font-size: 9px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); margin-top: 4px; }
  .rv-speak { display: inline-flex; align-items: center; gap: 7px; font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; background: none; border: 1px solid var(--line-strong); border-radius: 100px; padding: 8px 15px; color: var(--ink-2); cursor: pointer; }
  .rv-speak.speaking { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .rv-grade { display: flex; gap: 10px; margin: 16px 6px 6px; }
  .rv-grade .btn { flex: 1; padding: 14px; }
  .btn-forgot { background: var(--paper); border: 1px solid #a84a5e; color: #a84a5e; }
  .btn-got { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .rv-flipbtn { display: block; margin: 16px 6px 6px; width: calc(100% - 12px); padding: 14px; }

  .empty-state { text-align: center; padding: 64px 24px; border: 1px dashed var(--line-strong); border-radius: 20px; margin-top: 24px; }
  .empty-state .ei { font-size: 40px; }
  .empty-state h3 { font-family: var(--font-display); font-size: 28px; font-weight: 700; margin: 14px 0 8px; }
  .empty-state p { color: var(--ink-2); font-weight: 300; font-size: 15px; margin-bottom: 20px; max-width: 46ch; margin-left: auto; margin-right: auto; }
`;

export default function Review() {
  const v = useVocab();
  const router = useRouter();

  const buildQueue = useCallback((): WordFull[] => {
    const ids: Record<string, 1> = {};
    mistakeIds().forEach((id) => { ids[id] = 1; });
    v.dueReviews().forEach((id) => { ids[id] = 1; });
    return Object.keys(ids).map((id) => wordById(id)).filter((w): w is WordFull => !!w);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [queue, setQueue] = useState<WordFull[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [clearedToday, setClearedToday] = useState(0);
  const [stats, setStats] = useState({ weak: 0, due: 0 });

  /* words from server-loaded books (book1–4 / satmath) resolve only after the
     content loader registers them — pull in every book the progress references
     (legacy vw:hydrated → progressIds → loadBook). */
  const [needKey, setNeedKey] = useState("");
  useEffect(() => {
    const ids = new Set<string>();
    [...mistakeIds(), ...v.dueReviews()].forEach((id) => {
      const b = bookOfWordId(id);
      if (b) ids.add(b);
    });
    setNeedKey(Array.from(ids).sort().join(","));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.state]);
  const neededIds = useMemo(() => (needKey ? needKey.split(",") : []), [needKey]);
  const { version } = useBooks(neededIds);

  const refreshStats = useCallback(() => {
    setStats({ weak: mistakeCount(), due: v.dueReviews().length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const restart = useCallback(() => {
    setQueue(buildQueue());
    setIdx(0);
    setClearedToday(0);
    setFlipped(false);
    refreshStats();
  }, [buildQueue, refreshStats]);

  useEffect(() => { restart(); }, [restart]);

  /* Progress arrives after boot — and server books register after fetch —
     rebuild only while the queue is still empty, so a session already under
     way is never reset (legacy vw:hydrated / vw:content). */
  useEffect(() => {
    if (!queue.length) {
      const q = buildQueue();
      if (q.length) { setQueue(q); setIdx(0); setFlipped(false); }
      refreshStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.state, version]);

  const w = idx < queue.length ? queue[idx] : undefined;

  function flip() {
    if (flipped) return;
    setFlipped(true);
  }
  function grade(ok: boolean, word: WordFull) {
    v.reviewSrs(word.id, ok);
    if (ok) { clearMistake(word.id); setClearedToday((c) => c + 1); }
    else recordMistake(word.id);
    setIdx((i) => i + 1);
    setFlipped(false);
    refreshStats();
  }

  /* keyboard: Space/Enter reveal · 1/f forgot · 2/g got (legacy) */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === " " || e.key === "Enter") {
        if (!flipped && w) { e.preventDefault(); flip(); }
      } else if (flipped && w && (e.key === "1" || e.key.toLowerCase() === "f")) grade(false, w);
      else if (flipped && w && (e.key === "2" || e.key.toLowerCase() === "g")) grade(true, w);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flipped, w?.id]);

  const pct = queue.length ? Math.round((idx / queue.length) * 100) : 0;

  return (
    <main className="wrap py-8 lg:py-10">
      <style>{CSS}</style>

      <header className="page-head">
        <div className="eyebrow"><span className="rule" />Targeted practice</div>
        <h1>Review weak words.</h1>
        <p>
          Every word you miss in a unit test lands here, alongside saved words that are due for spaced review.
          Drill them until they stick — they leave the list once you&apos;ve got them.
        </p>
      </header>

      <div className="mini-stats">
        <div className="ms"><b>{stats.weak}</b><span>Weak words</span></div>
        <div className="ms"><b>{stats.due}</b><span>Due reviews</span></div>
        <div className="ms"><b>{clearedToday}</b><span>Cleared today</span></div>
      </div>

      <div className="rv-area">
        {!queue.length ? (
          <div className="empty-state">
            <div className="ei">✦</div>
            <h3>Nothing to review.</h3>
            <p>
              You have no weak words right now. Take a unit test or save words you want to revisit,
              and anything you miss will appear here.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn btn-primary" onClick={() => router.push("/study")}>Go study</button>
              <button className="btn btn-ghost" onClick={() => router.push("/library")}>Browse library</button>
            </div>
          </div>
        ) : !w ? (
          <div className="empty-state">
            <div className="ei">★</div>
            <h3>Session complete.</h3>
            <p>
              You cleared {clearedToday} word{clearedToday === 1 ? "" : "s"} this session.
              Come back tomorrow to keep them fresh.
            </p>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn btn-primary" onClick={restart}>Review again</button>
              <button className="btn btn-ghost" onClick={() => router.push("/dashboard")}>See progress</button>
            </div>
          </div>
        ) : (
          <div className="rv-card">
            <div className="rv-bar"><i style={{ width: `${pct}%` }} /></div>
            <div className="rv-flash" onClick={(e) => { if ((e.target as HTMLElement).closest("button")) return; flip(); }}>
              <div className={`rv-inner${flipped ? " flipped" : ""}`}>
                <div className="rv-face rv-front">
                  <div className="rfw">{w.word}</div>
                  <div className="rfp">{w.pos || ""}</div>
                  <SpeakBtn word={w.word} className="rv-speak" size={12}> Pronounce</SpeakBtn>
                  <div className="rv-hint">Tap or press Space to reveal</div>
                </div>
                <div className="rv-face rv-back">
                  <div className="rfen">{w.en}</div>
                  {w.uz && <div className="rfuz">{w.uz}</div>}
                  {w.exEn && <div className="rfex"><ExBold text={w.exEn} word={w.word} /></div>}
                  <div className="rv-hint">How did you do?</div>
                </div>
              </div>
            </div>
            {flipped ? (
              <div className="rv-grade">
                <button className="btn btn-forgot" onClick={() => grade(false, w)}>Still learning</button>
                <button className="btn btn-got" onClick={() => grade(true, w)}>Got it ✓</button>
              </div>
            ) : (
              <button className="btn btn-primary rv-flipbtn" onClick={flip}>Reveal answer</button>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
