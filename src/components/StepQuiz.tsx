"use client";
/* StepQuiz — one question at a time. Progress bar, sliding question cards,
   instant feedback (pulse on right, shake on wrong), a summary with a
   counting score ring and a small confetti burst. Used by the Lesson Table
   (5 questions) and the checkpoint test (20 questions). */
import { useEffect, useRef, useState } from "react";
import type { QuizItem } from "@/lib/lesson-core";
import { sfx } from "@/lib/sfx";

type Lang = "en" | "uz";
const UI = {
  en: { of: "of", next: "Next", see: "See result", correct: "Correct", wrong: "Not quite", score: "correct answers", perfect: "Perfect. Every single one.", great: "Strong. You know this.", good: "Good start. Read the table once more.", again: "Try again" },
  uz: { of: "/", next: "Keyingi", see: "Natijani ko'rish", correct: "To'g'ri", wrong: "Unchalik emas", score: "to'g'ri javob", perfect: "Mukammal. Hammasi to'g'ri.", great: "Zo'r. Siz buni bilasiz.", good: "Yaxshi boshlanish. Jadvalni yana bir o'qing.", again: "Qayta urinish" },
} as const;

export default function StepQuiz({ items, lang, children, onFinish }: { items: QuizItem[]; lang: Lang; children?: React.ReactNode; onFinish?: (score: number, total: number) => void }) {
  const u = UI[lang];
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [dir, setDir] = useState(1);
  /* a lesson authored with an empty quiz must not white-screen the page */
  const q = items[i];
  const answered = pick !== null;
  const right = answered && !!q && pick === q.a;

  const choose = (j: number) => { if (answered || !q) return; setPick(j); if (j === q.a) { sfx.ok(); setScore((s) => s + 1); } else sfx.bad(); };
  const next = () => {
    if (i + 1 >= items.length) { setDone(true); sfx.win(); onFinish?.(score, items.length); return; }
    sfx.tap(); setDir(1); setI(i + 1); setPick(null);
  };
  const restart = () => { sfx.tap(); setI(0); setPick(null); setScore(0); setDone(false); setDir(-1); };

  /* count-up for the final score */
  const [shown, setShown] = useState(0);
  const raf = useRef<number | null>(null);
  useEffect(() => {
    if (!done) return;
    const start = performance.now(), dur = 900;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      setShown(Math.round(score * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current) cancelAnimationFrame(raf.current); };
  }, [done, score]);

  const pct = Math.round(((done ? items.length : i + (answered ? 1 : 0)) / items.length) * 100);
  const ratio = score / items.length;
  const verdict = ratio === 1 ? u.perfect : ratio >= 0.7 ? u.great : u.good;
  const R = 54, C = 2 * Math.PI * R;

  if (!items.length || !q) return null;

  return (
    <div className="sq">
      <div className="sq-bar" aria-hidden><i style={{ width: `${pct}%` }} /></div>

      {!done ? (
        <div className={`sq-card ${dir > 0 ? "in-r" : "in-l"}`} key={i}>
          <span className="sq-n">{i + 1} {u.of} {items.length}</span>
          <p className="sq-q">{q.q}</p>
          <div className="sq-opts">
            {q.options.map((o, j) => {
              const cls = ["sq-opt"];
              if (answered && j === q.a) cls.push("ok");
              if (answered && pick === j && j !== q.a) cls.push("bad");
              if (!answered && pick === j) cls.push("sel");
              return (
                <button key={j} className={cls.join(" ")} disabled={answered} onClick={() => choose(j)}>
                  <span className="sq-letter">{String.fromCharCode(65 + j)}</span>{o}
                </button>
              );
            })}
          </div>
          {answered && (
            <div className={`sq-fb ${right ? "ok" : "bad"}`}>
              <b>{right ? u.correct : u.wrong}</b>
              <span>{q.why[lang]}</span>
            </div>
          )}
          <div className="sq-actions">
            <button className="sq-next" disabled={!answered} onClick={next}>{i + 1 >= items.length ? u.see : u.next} →</button>
          </div>
        </div>
      ) : (
        <div className="sq-sum">
          <div className="sq-conf" aria-hidden>{Array.from({ length: 18 }).map((_, k) => <i key={k} style={{ "--k": k } as React.CSSProperties} />)}</div>
          <div className="sq-ring">
            <svg viewBox="0 0 128 128" width={128} height={128}>
              <circle cx={64} cy={64} r={R} fill="none" stroke="var(--paper-3)" strokeWidth={8} />
              <circle cx={64} cy={64} r={R} fill="none" stroke="var(--ink)" strokeWidth={8} strokeLinecap="round"
                strokeDasharray={C} strokeDashoffset={C * (1 - ratio)} transform="rotate(-90 64 64)" className="sq-arc" />
            </svg>
            <b>{shown}<small>/{items.length}</small></b>
          </div>
          <p className="sq-verdict">{verdict}</p>
          <p className="sq-sub">{score} {u.score}</p>
          <div className="sq-end">
            {ratio < 0.7 && <button className="sq-ghost" onClick={restart}>{u.again}</button>}
            {children}
          </div>
        </div>
      )}

      <style>{`
        .sq { position: relative; }
        .sq-bar { height: 4px; border-radius: 4px; background: var(--paper-3); overflow: hidden; margin-bottom: 18px; }
        .sq-bar i { display: block; height: 100%; background: var(--ink); border-radius: 4px; transition: width .5s var(--ease); }
        .sq-card { border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); padding: clamp(20px,3vw,30px);
          box-shadow: 0 6px 0 var(--ink); }
        .sq-card.in-r { animation: sqInR .45s var(--ease) both; }
        .sq-card.in-l { animation: sqInL .45s var(--ease) both; }
        @keyframes sqInR { from { opacity: 0; transform: translateX(40px) scale(.98); } to { opacity: 1; transform: none; } }
        @keyframes sqInL { from { opacity: 0; transform: translateX(-40px) scale(.98); } to { opacity: 1; transform: none; } }
        .sq-n { font-family: var(--font-mono); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-4); }
        .sq-q { margin: 10px 0 18px; font-family: var(--font-display); font-size: clamp(20px,2.8vw,27px); font-weight: 600; letter-spacing: -.01em; line-height: 1.25; }
        .sq-opts { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 220px), 1fr)); gap: 10px; }
        .sq-opt { display: flex; align-items: center; gap: 12px; text-align: left; padding: 13px 16px; border-radius: 14px;
          border: 1.5px solid var(--line-strong); background: transparent; color: var(--ink); cursor: pointer;
          font-family: var(--font-sans); font-size: 15.5px; font-weight: 500; transition: transform .15s var(--ease), border-color .15s, background .2s; }
        .sq-opt:hover:not(:disabled) { border-color: var(--ink); transform: translateY(-1px); }
        .sq-opt:active:not(:disabled) { transform: scale(.985); }
        .sq-letter { flex: none; width: 26px; height: 26px; border-radius: 50%; border: 1px solid var(--line-strong); display: grid; place-items: center;
          font-family: var(--font-mono); font-size: 11.5px; color: var(--ink-3); }
        .sq-opt.ok { border-color: var(--good); background: color-mix(in srgb, var(--good) 12%, transparent); animation: sqPulse .55s var(--ease); }
        .sq-opt.ok .sq-letter { background: var(--good); border-color: var(--good); color: #fff; }
        .sq-opt.bad { border-color: var(--bad); background: color-mix(in srgb, var(--bad) 10%, transparent); animation: sqShake .45s var(--ease); }
        .sq-opt.bad .sq-letter { background: var(--bad); border-color: var(--bad); color: #fff; }
        .sq-opt:disabled { cursor: default; }
        @keyframes sqPulse { 0% { transform: scale(1); } 35% { transform: scale(1.035); } 100% { transform: scale(1); } }
        @keyframes sqShake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 45% { transform: translateX(6px); } 70% { transform: translateX(-4px); } }
        .sq-fb { margin-top: 16px; padding: 12px 16px; border-radius: 14px; background: var(--paper-2); display: flex; flex-direction: column; gap: 3px;
          animation: sqFb .4s var(--ease) both; border-left: 3px solid var(--good); }
        .sq-fb.bad { border-left-color: var(--bad); }
        .sq-fb b { font-size: 14px; font-weight: 600; }
        .sq-fb span { font-size: 14px; color: var(--ink-2); }
        @keyframes sqFb { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .sq-actions { display: flex; justify-content: flex-end; margin-top: 18px; }
        .sq-next { padding: 12px 22px; border-radius: 100px; border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv);
          font-family: var(--font-sans); font-size: 14.5px; font-weight: 600; cursor: pointer; transition: opacity .2s, transform .12s var(--ease); }
        .sq-next:disabled { opacity: .35; cursor: not-allowed; }
        .sq-next:not(:disabled):hover { transform: translateY(-1px); }

        .sq-sum { position: relative; text-align: center; padding: 28px 16px 8px; animation: sqSum .6s var(--ease) both; overflow: hidden; }
        @keyframes sqSum { from { opacity: 0; transform: translateY(14px) scale(.97); } to { opacity: 1; transform: none; } }
        .sq-ring { position: relative; width: 128px; height: 128px; margin: 0 auto; }
        .sq-arc { animation: sqArc 1.1s var(--ease) both; }
        @keyframes sqArc { from { stroke-dashoffset: ${C}; } }
        .sq-ring b { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-display); font-size: 38px; font-weight: 700; letter-spacing: -.02em; }
        .sq-ring small { font-size: 15px; color: var(--ink-3); font-weight: 500; margin-left: 2px; }
        .sq-verdict { margin: 18px 0 0; font-family: var(--font-display); font-size: clamp(20px,2.6vw,26px); font-weight: 600; letter-spacing: -.01em; }
        .sq-sub { margin: 6px 0 0; font-family: var(--font-mono); font-size: 12px; letter-spacing: .1em; color: var(--ink-3); }
        .sq-end { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; margin-top: 24px; }
        .sq-ghost { padding: 14px 24px; border-radius: 100px; border: 1.5px solid var(--line-strong); background: transparent; color: var(--ink);
          font-family: var(--font-sans); font-size: 15px; font-weight: 600; cursor: pointer; }
        .sq-ghost:hover { border-color: var(--ink); }
        /* confetti */
        .sq-conf { position: absolute; left: 50%; top: 70px; width: 0; height: 0; pointer-events: none; }
        .sq-conf i { position: absolute; width: 8px; height: 12px; border-radius: 2px; background: var(--ink); opacity: 0;
          animation: sqConf 1.3s var(--ease) both; animation-delay: calc(var(--k) * 28ms);
          --a: calc(var(--k) * 20deg); }
        .sq-conf i:nth-child(odd) { background: var(--ink-4); width: 6px; height: 6px; border-radius: 50%; }
        @keyframes sqConf {
          0% { opacity: 1; transform: rotate(var(--a)) translateY(0) rotate(0); }
          100% { opacity: 0; transform: rotate(var(--a)) translateY(-170px) rotate(540deg); } }
        @media (prefers-reduced-motion: reduce) {
          .sq-card, .sq-opt, .sq-fb, .sq-sum, .sq-arc, .sq-conf i { animation: none !important; } }
      `}</style>
    </div>
  );
}
