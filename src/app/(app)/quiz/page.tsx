"use client";
/* Quiz — ported 1:1 from the legacy quiz.html + quiz.js:
   setup (unit / mode / length) → question stage → result with review list.
   XP: +1 per correct answer, plus a bonus only for IMPROVING a unit's best. */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { allWords, book, unitById } from "@/lib/data";
import { useBooks } from "@/lib/content";
import type { Word } from "@/lib/types";
import { say as pronounce } from "@/lib/tts";
import { recordMistake } from "@/components/study/helpers";
import { SpeakBtn, SpeakerSvg, shuffle, pad2, lsGet, qbestMap, setQbest } from "@/components/study/helpers";

const CSS = `
  .page-head { padding: 44px 0 6px; text-align: center; }
  .page-head h1 { font-family: var(--font-display); font-size: clamp(38px, 6vw, 60px); font-weight: 700; letter-spacing: -.03em; line-height: 1; margin-top: 12px; }
  .page-head p { margin-top: 14px; color: var(--ink-2); font-weight: 300; font-size: 16px; }
  .eyebrow.center { justify-content: center; }

  .setup { margin-top: 38px; }
  .setup .group { margin-bottom: 26px; }
  .setup .glabel { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 12px; }
  .opt-grid { display: flex; gap: 8px; flex-wrap: wrap; }
  .opt { appearance: none; width: 100%; text-align: left; font: inherit; color: inherit;
    border: 1px solid var(--line-strong); border-radius: 12px; padding: 13px 18px; background: var(--paper);
    font-size: 14px; font-weight: 500; cursor: pointer; transition: all .16s; flex: 1; min-width: 130px; text-align: center;
  }
  .opt:hover { border-color: var(--ink); }
  .opt.sel { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .opt small { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .06em; text-transform: uppercase; opacity: .6; margin-top: 4px; font-weight: 400; }
  .unit-select { display: flex; gap: 7px; overflow-x: auto; padding-bottom: 4px; }
  .unit-select .opt { flex: 0 0 auto; min-width: 0; padding: 10px 15px; font-size: 13px; }
  .start-row { margin-top: 32px; text-align: center; }

  /* question */
  .quiz-stage { padding-top: 30px; }
  .q-bar { height: 5px; background: var(--paper-3); border-radius: 5px; overflow: hidden; margin-bottom: 8px; }
  .q-bar > i { display: block; height: 100%; background: var(--ink); border-radius: 5px; transition: width .35s; }
  .q-meta { display: flex; justify-content: space-between; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); margin-bottom: 28px; }
  .q-card { border: 1px solid var(--line); border-radius: 22px; background: var(--paper); box-shadow: var(--shadow); padding: 36px 32px; text-align: center; }
  .q-prompt-label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .q-prompt { font-family: var(--font-display); font-weight: 700; letter-spacing: -.02em; line-height: 1.15; margin: 16px 0 8px; }
  .q-prompt.word { font-size: 48px; }
  .q-prompt.def { font-size: 26px; font-weight: 600; font-style: italic; color: var(--ink); }
  .q-sub { font-family: var(--font-mono); font-style: italic; font-size: 12px; color: var(--ink-4); }
  .def-block { display: flex; }
  .q-audio { margin: 6px auto 4px; }
  .q-audio .speak { width: 64px; height: 64px; }
  .q-audio .speak svg { width: 22px; height: 22px; }

  .answers { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 28px; }
  @media (max-width: 540px) { .answers { grid-template-columns: 1fr; } }
  .ans { border: 1px solid var(--line-strong); border-radius: 13px; padding: 16px 18px; background: var(--paper); font-weight: 500; cursor: pointer; transition: all .16s; text-align: left; font-family: var(--font-display); font-size: 19px; }
  .ans:hover { border-color: var(--ink); }
  .ans.correct { background: #e8f3ec; border-color: #3c7a4e; color: #2a5c39; }
  .ans.wrong { background: #f6e9ec; border-color: #a84a5e; color: #8a2f4a; }
  .dark .ans.correct { background: #1c2a20; border-color: #3c7a4e; color: #8fd6a3; }
  .dark .ans.wrong { background: #2a1c20; border-color: #a84a5e; color: #e09aab; }
  .ans.dim { opacity: .4; }

  .type-input { width: 100%; margin-top: 26px; background: var(--paper-2); border: 1px solid var(--line-strong); border-radius: 13px; padding: 16px 18px; font-family: var(--font-display); font-size: 24px; font-weight: 600; text-align: center; color: var(--ink); outline: none; }
  .type-input:focus { border-color: var(--ink); background: var(--paper); }
  .type-input.correct { border-color: #3c7a4e; color: #2a5c39; }
  .type-input.wrong { border-color: #a84a5e; color: #8a2f4a; }
  .dark .type-input.correct { color: #8fd6a3; }
  .dark .type-input.wrong { color: #e09aab; }
  .q-foot { margin-top: 22px; display: flex; justify-content: center; min-height: 48px; align-items: center; }
  .feedback { font-family: var(--font-mono); font-size: 12px; letter-spacing: .04em; }
  .feedback.ok { color: #3c7a4e; } .feedback.no { color: #a84a5e; }

  /* result */
  .result { padding-top: 30px; text-align: center; }
  .result-score { font-family: var(--font-display); font-size: 72px; font-weight: 700; line-height: 1; letter-spacing: -.02em; }
  .result-grade { font-family: var(--font-display); font-style: italic; font-size: 28px; color: var(--ink); margin-top: 4px; }
  .result-meta { font-family: var(--font-mono); font-size: 12px; color: var(--ink-3); margin-top: 14px; letter-spacing: .04em; }
  .result-actions { display: flex; gap: 10px; justify-content: center; margin-top: 28px; flex-wrap: wrap; }
  .review { margin-top: 36px; text-align: left; }
  .review h3 { font-family: var(--font-display); font-size: 22px; font-weight: 700; margin-bottom: 14px; }
  .rev-item { display: flex; align-items: center; gap: 14px; padding: 13px 16px; border: 1px solid var(--line); border-radius: 12px; margin-bottom: 8px; background: var(--paper); }
  .rev-item .rw { font-family: var(--font-display); font-size: 19px; font-weight: 700; }
  .rev-item .rd { flex: 1; font-size: 13px; color: var(--ink-2); font-weight: 300; }
  .rev-x { color: #a84a5e; font-size: 14px; }
`;

type QuizMode = "mc-word" | "mc-def" | "type" | "listen";
type Phase = "setup" | "stage" | "result";

/* auto-playing speaker for the listening question (legacy qPlay) */
function ListenPlay({ word }: { word: string }) {
  const [on, setOn] = useState(false);
  const play = () => { setOn(true); pronounce(word, () => setOn(false)); };
  useEffect(() => {
    const t = setTimeout(play, 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word]);
  return (
    <button className={`speak${on ? " speaking" : ""}`} title="Play" onClick={play}>
      <SpeakerSvg size={22} />
    </button>
  );
}

function Question({ w, mode, pool, onGrade }: { w: Word; mode: QuizMode; pool: Word[]; onGrade: (correct: boolean) => void }) {
  const [opts] = useState<Word[]>(() =>
    mode === "type" ? [] : shuffle([w, ...shuffle(pool.filter((x) => x.id !== w.id)).slice(0, 3)])
  );
  const [picked, setPicked] = useState<string | null>(null);
  const [typedDone, setTypedDone] = useState(false);
  const [typedOk, setTypedOk] = useState(false);
  const [val, setVal] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (mode === "type") inputRef.current?.focus(); }, [mode]);

  function pick(id: string) {
    if (picked) return;
    setPicked(id);
    onGrade(id === w.id);
  }
  function checkType() {
    if (typedDone) return;
    setTypedDone(true);
    const correct = val.trim().toLowerCase() === w.word.toLowerCase();
    setTypedOk(correct);
    if (!correct) setVal(val + "  →  " + w.word);
    onGrade(correct);
  }

  if (mode === "type") {
    return (
      <>
        <div className="q-prompt-label">Spell the word</div>
        <div className="q-prompt def">{w.en}</div>
        {w.uz && (
          <div className="def-block" style={{ justifyContent: "center", gap: 10, marginTop: 6 }}>
            <span className="lang-chip">UZ</span>
            <span className="q-sub" style={{ fontStyle: "normal" }}>{w.uz}</span>
          </div>
        )}
        <input
          ref={inputRef}
          className={`type-input${typedDone ? (typedOk ? " correct" : " wrong") : ""}`}
          autoComplete="off" spellCheck={false} placeholder="type here…"
          value={val} disabled={typedDone}
          onChange={(e) => setVal(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") checkType(); }}
        />
        {!typedDone && (
          <div className="q-foot"><button className="btn btn-primary" onClick={checkType}>Check</button></div>
        )}
      </>
    );
  }

  const answers = (labelOf: (o: Word) => string, style?: React.CSSProperties) => (
    <div className="answers">
      {opts.map((o) => {
        let cls = "ans";
        if (picked) {
          if (o.id === w.id) cls += " correct";
          else if (o.id === picked) cls += " wrong";
          else cls += " dim";
        }
        return (
          <button key={o.id} className={cls} style={style} onClick={() => pick(o.id)}>
            {labelOf(o)}
          </button>
        );
      })}
    </div>
  );

  if (mode === "listen") {
    return (
      <>
        <div className="q-prompt-label">Listen, then choose</div>
        <div className="q-audio"><ListenPlay word={w.word} /></div>
        <div className="q-sub">tap to replay</div>
        {answers((o) => o.word)}
      </>
    );
  }
  if (mode === "mc-word") {
    return (
      <>
        <div className="q-prompt-label">Which word means…</div>
        <div className="q-prompt def">{w.en}</div>
        {w.uz && (
          <div className="def-block" style={{ justifyContent: "center", gap: 10, marginTop: 4 }}>
            <span className="lang-chip">UZ</span>
            <span className="q-sub" style={{ fontStyle: "normal" }}>{w.uz}</span>
          </div>
        )}
        {answers((o) => o.word)}
      </>
    );
  }
  return (
    <>
      <div className="q-prompt-label">What does this word mean?</div>
      <div className="q-prompt word">{w.word}</div>
      <div className="q-sub">{w.pos}</div>
      {answers((o) => o.en, { fontSize: 14, fontFamily: "var(--font-sans)", fontWeight: 400, lineHeight: 1.5 })}
    </>
  );
}

export default function Quiz() {
  const { isStudied, markStudied, addXp, recordQuiz } = useVocab();
  const router = useRouter();

  /* the active book may be a server-loaded one (book1–4 / satmath) */
  const [savedId, setSavedId] = useState<string | null>(null);
  useEffect(() => {
    const saved = lsGet("vw_book");
    setSavedId(saved && /^[a-z0-9-]+$/.test(saved) && saved !== "dest-b1" ? saved : "book6");
  }, []);
  const neededIds = useMemo(() => (savedId ? [savedId] : []), [savedId]);
  const { books, version } = useBooks(neededIds);
  const bk = (savedId && books[savedId]) || book();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const all = useMemo(() => allWords(), [version]);

  const [unitId, setUnitId] = useState<string>("all");
  const [mode, setMode] = useState<QuizMode>("mc-word");
  const [len, setLen] = useState(10);

  const [phase, setPhase] = useState<Phase>("setup");
  const [pool, setPool] = useState<Word[]>([]);
  const [questions, setQuestions] = useState<Word[]>([]);
  const [qi, setQi] = useState(0);
  const [score, setScore] = useState(0);
  const wrongRef = useRef<Word[]>([]);
  const [graded, setGraded] = useState<{ correct: boolean } | null>(null);
  const [finalMeta, setFinalMeta] = useState({ pct: 0, xpGain: 0, prev: 0 });

  function start() {
    const p = unitId === "all" ? all.slice() : (unitById(unitId)?.words ?? []).slice();
    const qs = shuffle(p);
    const n = len === 0 ? qs.length : Math.min(len, qs.length);
    setPool(p);
    setQuestions(qs.slice(0, n));
    setQi(0); setScore(0); wrongRef.current = []; setGraded(null);
    /* with no words there is nothing to show — stay on the setup screen */
    if (!qs.slice(0, n).length) { setPhase("setup"); return; }
    /* legacy: VW.touchStreak() — the Next store touches the streak inside its
       own progress calls (markStudied / reviewSrs), so nothing extra here. */
    setPhase("stage");
  }

  function grade(w: Word, correct: boolean) {
    if (correct) {
      setScore((s) => s + 1);
      /* legacy: VW.markKnown (learned, NO study XP) + VW.addXp(1).
         The store's markStudied awards +5, so compensate to stay at net +1. */
      if (!isStudied(w.id)) { markStudied(w.id); addXp(-5); }
      addXp(1);
    } else {
      wrongRef.current.push(w);
      /* Review is built from the missed words — a quiz miss belongs there too */
      try { recordMistake(w.id); } catch {}
    }
    setGraded({ correct });
  }

  function next() {
    if (qi + 1 >= questions.length) { finish(); return; }
    setQi((i) => i + 1);
    setGraded(null);
  }

  function finish() {
    const pct = Math.round((score / questions.length) * 100);
    /* XP only for IMPROVING this unit's best score — no points for repeating a
       mastered unit (legacy). recordQuiz keeps quizzesTaken/bestQuiz in sync
       but awards round(pct/5); compensate so net XP equals the legacy bonus. */
    const prev = qbestMap()[unitId] || 0;
    let xpGain = 0;
    if (pct > prev) { xpGain = Math.round((pct - prev) / 2); setQbest(unitId, pct); }
    recordQuiz(pct);
    addXp(xpGain - Math.round(pct / 5));
    setFinalMeta({ pct, xpGain, prev });
    setPhase("result");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const w = questions[qi];

  return (
    <main className="wrap py-8 lg:py-10" style={{ "--w": "880px" } as React.CSSProperties}>
      <style>{CSS}</style>

      <header className="page-head">
        <div className="eyebrow center"><span className="rule" />Test yourself<span className="rule" /></div>
        <h1>Quiz</h1>
        <p>Three modes, instant scoring, XP on every correct answer.</p>
      </header>

      {/* SETUP */}
      {phase === "setup" && (
        <section className="setup">
          <div className="group">
            <div className="glabel">Choose a unit</div>
            <div className="unit-select">
              <button type="button" aria-pressed={unitId === "all"} className={`opt${unitId === "all" ? " sel" : ""}`} onClick={() => setUnitId("all")}>
                All units<small>{all.length} words</small>
              </button>
              {bk.units.map((u) => (
                <button type="button" key={u.id} aria-pressed={unitId === u.id} className={`opt${unitId === u.id ? " sel" : ""}`} onClick={() => setUnitId(u.id)}>
                  Unit {pad2(u.n)}<small>{u.subtitle}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="group">
            <div className="glabel">Quiz mode</div>
            <div className="opt-grid">
              {([
                ["mc-word", "Multiple choice", "Definition → word"],
                ["mc-def", "Reverse", "Word → definition"],
                ["type", "Typing", "Spell the word"],
                ["listen", "Listening", "Hear → choose"],
              ] as [QuizMode, string, string][]).map(([m, t, s]) => (
                <button type="button" key={m} aria-pressed={mode === m} className={`opt${mode === m ? " sel" : ""}`} onClick={() => setMode(m)}>
                  {t}<small>{s}</small>
                </button>
              ))}
            </div>
          </div>
          <div className="group">
            <div className="glabel">Length</div>
            <div className="opt-grid">
              {([[10, "10 questions"], [20, "20 questions"], [0, "Whole unit"]] as [number, string][]).map(([n, t]) => (
                <button type="button" key={n} aria-pressed={len === n} className={`opt${len === n ? " sel" : ""}`} onClick={() => setLen(n)}>{t}</button>
              ))}
            </div>
          </div>
          <div className="start-row">
            <button className="btn btn-primary btn-lg" onClick={start}>Start quiz <span className="ar">→</span></button>
          </div>
        </section>
      )}

      {/* QUESTION */}
      {phase === "stage" && w && (
        <section className="quiz-stage">
          <div className="q-bar"><i style={{ width: `${(qi / questions.length) * 100}%` }} /></div>
          <div className="q-meta">
            <span>Question {qi + 1} / {questions.length}</span>
            <span>Score {score}</span>
          </div>
          <div className="q-card">
            <Question key={w.id} w={w} mode={mode} pool={pool} onGrade={(ok) => grade(w, ok)} />
          </div>
          <div className="q-foot">
            {graded && (
              <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
                <span className={`feedback ${graded.correct ? "ok" : "no"}`}>
                  {graded.correct ? "✓ Correct" : `✕ ${w.word}`}
                </span>
                <button className="btn btn-primary" onClick={next}>
                  {qi + 1 < questions.length ? "Next →" : "See results"}
                </button>
              </div>
            )}
          </div>
        </section>
      )}

      {/* RESULT */}
      {phase === "result" && (
        <section className="result">
          <div className="eyebrow center"><span className="rule" />Complete<span className="rule" /></div>
          <div className="result-score">{finalMeta.pct}%</div>
          <div className="result-grade">
            {finalMeta.pct >= 90 ? "Masterful" : finalMeta.pct >= 75 ? "Strong" : finalMeta.pct >= 50 ? "Getting there" : "Keep going"}
          </div>
          <div className="result-meta">
            {finalMeta.xpGain > 0
              ? `${score} of ${questions.length} correct · +${finalMeta.xpGain} XP`
              : finalMeta.prev >= 100
                ? `${score} of ${questions.length} correct · unit already mastered — no new XP`
                : `${score} of ${questions.length} correct · no new XP (your best here is ${finalMeta.prev}%)`}
          </div>
          <div className="result-actions">
            <button className="btn btn-primary" onClick={() => { setPhase("setup"); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              Try again
            </button>
            <button className="btn btn-ghost" onClick={() => router.push("/study")}>Review in study</button>
          </div>
          <div className="review">
            {wrongRef.current.length ? (
              <>
                <h3>Words to revisit</h3>
                {wrongRef.current.map((x) => (
                  <div key={x.id} className="rev-item">
                    <span className="rev-x">✕</span>
                    <span className="rw">{x.word}</span>
                    <span className="rd">{x.en}</span>
                    <SpeakBtn word={x.word} className="speak" size={11} />
                  </div>
                ))}
                <p style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink-3)", marginTop: 12 }}>
                  Tip · save these in Study, then review them in Saved.
                </p>
              </>
            ) : (
              <h3>Perfect — nothing to revisit. ✦</h3>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
