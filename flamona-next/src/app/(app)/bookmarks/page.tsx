"use client";
/* Saved words + spaced repetition — ported 1:1 from the legacy
   bookmarks.html + bookmarks.js (mini-stats, review banner, Leitner list,
   fullscreen review overlay). */
import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { wordById } from "@/lib/data";
import { bookOfWordId, useBooks } from "@/lib/content";
import type { WordFull } from "@/lib/types";
import { SpeakBtn, todayStr } from "@/components/study/helpers";

const CSS = `
  .page-head { padding: 48px 0 6px; }
  .page-head h1 { font-family: var(--font-display); font-size: clamp(38px, 6vw, 64px); font-weight: 700; letter-spacing: -.03em; line-height: 1; margin-top: 14px; }
  .page-head p { margin-top: 14px; color: var(--ink-2); font-weight: 300; font-size: 16px; max-width: 56ch; line-height: 1.6; }

  .mini-stats { display: flex; gap: 12px; margin: 28px 0 8px; flex-wrap: wrap; }
  .ms { flex: 1; min-width: 130px; border: 1px solid var(--line); border-radius: 14px; padding: 18px 20px; background: var(--paper); }
  .ms b { font-family: var(--font-display); font-size: 34px; font-weight: 700; display: block; line-height: 1; }
  .ms span { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); margin-top: 7px; display: block; }

  /* review banner */
  .review-banner { display: flex; align-items: center; justify-content: space-between; gap: 20px; flex-wrap: wrap; background: var(--ink); color: var(--inv); border-radius: 20px; padding: 26px 30px; margin: 22px 0 10px; }
  .review-banner h3 { font-family: var(--font-display); font-size: 26px; font-weight: 700; letter-spacing: -.02em; }
  .review-banner p { font-family: var(--font-mono); font-size: 11px; opacity: .7; margin-top: 4px; letter-spacing: .04em; }
  .review-banner .btn-primary { background: var(--paper); color: var(--ink); }
  .review-banner.calm { background: var(--paper-2); color: var(--ink); border: 1px solid var(--line); }
  .review-banner.calm p { opacity: .6; color: var(--ink-3); }

  .row-head { display: flex; align-items: baseline; justify-content: space-between; margin: 44px 0 16px; }
  .row-head h2 { font-family: var(--font-display); font-size: 28px; font-weight: 700; letter-spacing: -.02em; }

  /* saved list */
  .saved-list { display: flex; flex-direction: column; gap: 8px; }
  .sv { display: flex; align-items: center; gap: 14px; padding: 15px 18px; border: 1px solid var(--line); border-radius: 13px; background: var(--paper); transition: border-color .16s; }
  .sv:hover { border-color: var(--line-strong); }
  .sv .cefr { font-family: var(--font-mono); font-size: 9px; font-weight: 500; letter-spacing: .08em; padding: 2px 7px; border-radius: 5px; border: 1px solid var(--line-strong); color: var(--ink-2); background: var(--paper); flex-shrink: 0; }
  .sv .sw { font-family: var(--font-display); font-size: 21px; font-weight: 700; letter-spacing: -.01em; }
  .sv .sp { font-family: var(--font-mono); font-style: italic; font-size: 10px; color: var(--ink-4); }
  .sv .sd { flex: 1; font-size: 13px; color: var(--ink-2); font-weight: 300; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .box-dots { display: flex; gap: 3px; }
  .box-dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--paper-3); border: 1px solid var(--line-strong); }
  .box-dots i.on { background: var(--ink); border-color: var(--ink); }
  .sv .due { font-family: var(--font-mono); font-size: 9px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); white-space: nowrap; }
  .sv .due.now { color: var(--ink); font-weight: 600; }
  .rm { width: 28px; height: 28px; border: 1px solid var(--line-strong); border-radius: 50%; background: var(--paper); color: var(--ink-4); cursor: pointer; font-size: 12px; display: flex; align-items: center; justify-content: center; transition: all .16s; flex-shrink: 0; }
  .rm:hover { border-color: #a84a5e; color: #a84a5e; }
  @media (max-width: 640px) { .sv .sd { display: none; } }

  /* empty */
  .empty-state { text-align: center; padding: 64px 24px; border: 1px dashed var(--line-strong); border-radius: 20px; margin-top: 24px; }
  .empty-state .ei { font-size: 36px; opacity: .3; }
  .empty-state h3 { font-family: var(--font-display); font-size: 26px; font-weight: 700; margin: 14px 0 8px; }
  .empty-state p { color: var(--ink-2); font-weight: 300; font-size: 15px; margin-bottom: 20px; }

  /* review overlay */
  .rev-overlay { position: fixed; inset: 0; background: color-mix(in srgb, var(--paper) 92%, #000); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); z-index: 200; display: none; align-items: center; justify-content: center; padding: 24px; }
  .rev-overlay.open { display: flex; animation: bmFadeIn .2s ease; }
  @keyframes bmFadeIn { from { opacity: 0; } to { opacity: 1; } }
  .rev-box { width: 100%; max-width: 560px; }
  .rev-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 18px; }
  .rev-counter { font-family: var(--font-mono); font-size: 12px; color: var(--ink-3); }
  .icon-btn { width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); cursor: pointer; font-size: 15px; display: flex; align-items: center; justify-content: center; transition: all .16s; }
  .icon-btn:hover { border-color: var(--ink); color: var(--ink); }
  .rev-flash { perspective: 1700px; }
  .rev-inner { display: grid; transition: transform .5s cubic-bezier(.4,0,.2,1); transform-style: preserve-3d; cursor: pointer; }
  .rev-inner.flipped { transform: rotateY(180deg); }
  .rev-face { grid-area: 1/1; backface-visibility: hidden; -webkit-backface-visibility: hidden; border: 1px solid var(--line); border-radius: 22px; background: var(--paper); box-shadow: var(--shadow-lg); padding: 40px 32px; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 14px; min-height: 280px; }
  .rev-front .rfw { font-family: var(--font-display); font-size: 50px; font-weight: 700; letter-spacing: -.03em; line-height: 1.05; }
  .rev-front .rfp { font-family: var(--font-mono); font-style: italic; font-size: 13px; color: var(--ink-4); }
  .rev-hint { font-family: var(--font-mono); font-size: 9px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); margin-top: 6px; }
  .rev-back { transform: rotateY(180deg); gap: 12px; }
  .rev-back .rbw { font-family: var(--font-display); font-size: 26px; font-weight: 700; }
  .rev-back .def-block { display: flex; gap: 10px; align-items: flex-start; text-align: left; }
  .rev-back .def-text { font-size: 14px; line-height: 1.55; color: var(--ink-2); }
  .rev-grade { display: flex; gap: 10px; margin-top: 20px; }
  .rev-grade .btn { flex: 1; }
  .btn-forgot { background: var(--paper); border: 1px solid #a84a5e; color: #a84a5e; }
  .btn-got { background: #2a5c39; color: #fff; border-color: #2a5c39; }
  .rev-done { text-align: center; }
  .rev-done h2 { font-family: var(--font-display); font-size: 40px; font-weight: 700; letter-spacing: -.02em; }
`;

export default function Bookmarks() {
  const v = useVocab();
  const router = useRouter();

  const today = todayStr();
  const boxOf = (id: string) => v.state.srs[id]?.box || 1;
  const dueOf = (id: string) => v.state.srs[id]?.due || today;
  const isDue = (id: string) => dueOf(id) <= today;

  /* saved words may live in server-loaded books (book1–4 / satmath) — make
     sure the content loader has registered them so wordById resolves. */
  const savedIds = Object.keys(v.state.bookmarks);
  const savedKey = savedIds.join(",");
  const neededIds = useMemo(() => {
    const ids = new Set<string>();
    savedKey.split(",").forEach((id) => {
      const b = bookOfWordId(id);
      if (b) ids.add(b);
    });
    return Array.from(ids).sort();
  }, [savedKey]);
  useBooks(neededIds);

  const words: WordFull[] = savedIds
    .map((id) => wordById(id))
    .filter((w): w is WordFull => !!w);
  const due = words.filter((w) => isDue(w.id));
  const mastered = words.filter((w) => boxOf(w.id) >= 5).length;

  /* sort: due first, then by box ascending (legacy) */
  const sorted = words.slice().sort((a, b) =>
    (Number(isDue(b.id)) - Number(isDue(a.id))) || (boxOf(a.id) - boxOf(b.id))
  );

  /* ---------- review session (overlay) ---------- */
  const [open, setOpen] = useState(false);
  const [queue, setQueue] = useState<WordFull[]>([]);
  const [ri, setRi] = useState(0);
  const [flipped, setFlipped] = useState(false);

  function startReview() {
    setQueue(due.slice());
    setRi(0);
    setFlipped(false);
    setOpen(true);
  }
  function closeReview() { setOpen(false); }
  function gradeCard(ok: boolean, w: WordFull) {
    v.reviewSrs(w.id, ok);
    setRi((i) => i + 1);
    setFlipped(false);
  }

  const cur = ri < queue.length ? queue[ri] : undefined;

  return (
    <main className="wrap py-8 lg:py-10">
      <style>{CSS}</style>

      <header className="page-head">
        <div className="eyebrow"><span className="rule" />Saved &amp; spaced review</div>
        <h1>Your word bank.</h1>
        <p>
          Words you save are scheduled with the Leitner system — they resurface for review right before
          you&apos;d forget them. Master a word and it returns less and less often.
        </p>
      </header>

      <div className="mini-stats">
        <div className="ms"><b>{words.length}</b><span>Saved words</span></div>
        <div className="ms"><b>{due.length}</b><span>Due today</span></div>
        <div className="ms"><b>{mastered}</b><span>Mastered</span></div>
      </div>

      {/* banner */}
      {due.length > 0 ? (
        <div className="review-banner">
          <div>
            <h3>{due.length} word{due.length > 1 ? "s" : ""} ready for review</h3>
            <p>Spaced repetition · keep them in long-term memory</p>
          </div>
          <button className="btn btn-primary" onClick={startReview}>Start review →</button>
        </div>
      ) : words.length > 0 ? (
        <div className="review-banner calm">
          <div>
            <h3>All caught up ✦</h3>
            <p>Nothing due right now — come back tomorrow</p>
          </div>
        </div>
      ) : null}

      {/* body */}
      {!words.length ? (
        <div className="empty-state">
          <div className="ei">☆</div>
          <h3>No saved words yet</h3>
          <p>Tap the star on any word while studying to bank it here for spaced review.</p>
          <button className="btn btn-primary" onClick={() => router.push("/study")}>Go to study →</button>
        </div>
      ) : (
        <>
          <div className="row-head">
            <h2>Saved words</h2>
            <span className="label">{words.length} total · {mastered} mastered</span>
          </div>
          <div className="saved-list">
            {sorted.map((w) => {
              const box = boxOf(w.id);
              const isD = isDue(w.id);
              const dueLabel = isD ? "Due now" : "Due " + dueOf(w.id).slice(5);
              return (
                <div key={w.id} className="sv">
                  <span className="cefr">{w.cefr}</span>
                  <span className="sw">{w.word}</span>
                  <span className="sp">{w.pos}</span>
                  <span className="sd">{w.en}</span>
                  <span className="box-dots" title={`Leitner box ${box}/5`}>
                    {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= box ? "on" : ""} />)}
                  </span>
                  <span className={`due${isD ? " now" : ""}`}>{dueLabel}</span>
                  <SpeakBtn word={w.word} className="speak" size={11} />
                  <button className="rm" title="Remove" onClick={() => v.toggleBookmark(w.id)}>✕</button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* REVIEW OVERLAY */}
      <div className={`rev-overlay${open ? " open" : ""}`} onClick={(e) => { if (e.target === e.currentTarget) closeReview(); }}>
        <div className="rev-box">
          <div className="rev-top">
            <span className="rev-counter">{Math.min(ri + 1, Math.max(queue.length, 1))} / {queue.length}</span>
            <button className="icon-btn" aria-label="Close" onClick={closeReview}>✕</button>
          </div>
          {cur ? (
            <>
              <div className="rev-flash">
                <div
                  className={`rev-inner${flipped ? " flipped" : ""}`}
                  onClick={(e) => { if ((e.target as HTMLElement).closest("button")) return; setFlipped((f) => !f); }}
                >
                  <div className="rev-face rev-front">
                    <div className="rfw">{cur.word}</div>
                    <div className="rfp">{cur.pos}</div>
                    <SpeakBtn word={cur.word} className="speak" size={13} />
                    <div className="rev-hint">tap to reveal meaning</div>
                  </div>
                  <div className="rev-face rev-back">
                    <div className="rbw">{cur.word}</div>
                    <div className="def-block"><span className="lang-chip">EN</span><span className="def-text">{cur.en}</span></div>
                    <div className="def-block"><span className="lang-chip">UZ</span><span className="def-text">{cur.uz}</span></div>
                  </div>
                </div>
              </div>
              <div className="rev-grade">
                <button className="btn btn-forgot" onClick={() => gradeCard(false, cur)}>Forgot</button>
                <button className="btn btn-got" onClick={() => gradeCard(true, cur)}>Remembered</button>
              </div>
            </>
          ) : open ? (
            <div className="rev-face rev-done" style={{ minHeight: 280 }}>
              <div style={{ fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 30 }}>✦</div>
              <h2>Review complete</h2>
              <p style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--ink-3)", marginTop: 8 }}>
                {queue.length} words reviewed · +XP earned
              </p>
              <button className="btn btn-primary" style={{ marginTop: 22 }} onClick={closeReview}>Done</button>
            </div>
          ) : null}
        </div>
      </div>
    </main>
  );
}
