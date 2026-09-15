"use client";
/* ============================================================
   Writing · Samples — the rewriting drill.

   Tap Rewrite and the model answer fades to a ghost. You type
   over it, paragraph by paragraph, and the letters come back to
   full ink as you get them right; a wrong letter turns red and
   stays red until you delete it. Speed, accuracy and mistakes
   run live along the top, the way a typing test does.

   Why it works: copying a band 8 paragraph by hand is the oldest
   trick in language teaching. Your fingers slow you to the speed
   of the sentence, and you notice the comma, the article and the
   word order that your eye skated over when you only read it.

   Notes on the mechanics
   · A hidden textarea holds the real value, so phone keyboards,
     autocorrect-off and IME all behave; everything visible is
     drawn by us.
   · Accuracy counts KEYSTROKES, not final characters: fixing a
     mistake does not un-make it, which is what a typing test
     means by accuracy.
   · WPM is the standard one — five characters to a word, correct
     characters only, from the first keypress.
   ============================================================ */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";
import { useT } from "@/lib/i18n";
import { Check, X, Refresh } from "@/components/Icons";

const CSS = `
  .rw-wrap { border: 1px solid var(--line-strong); border-radius: 18px; background: var(--paper); overflow: hidden; }
  .rw-bar { display: flex; align-items: stretch; border-bottom: 1px solid var(--line); background: var(--paper-2); }
  .rw-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); flex: 1; min-width: 0; }
  .rw-stat { padding: 10px 14px; border-right: 1px solid var(--line); min-width: 0; }
  .rw-stat span { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); }
  .rw-stat b { display: block; font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -.02em; line-height: 1.15; margin-top: 2px;
    white-space: nowrap; }
  .rw-stat b u { font-family: var(--font-sans); font-size: 11.5px; font-weight: 400; color: var(--ink-3); text-decoration: none; margin-left: 3px; }
  .rw-stat.bad b { color: var(--bad); }
  .rw-acts { display: flex; align-items: center; gap: 8px; padding: 10px 12px; flex: none; }
  @media (max-width: 700px) {
    .rw-bar { flex-direction: column; }
    .rw-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); width: 100%; border-bottom: 1px solid var(--line); }
    .rw-stat { padding: 9px 10px; }
    .rw-stat b { font-size: 18px; }
    .rw-stat b u { font-size: 10px; }
    .rw-stat:last-child { border-right: none; }
    .rw-acts { width: 100%; justify-content: flex-end; padding: 9px 10px; }
  }
  .rw-act { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line-strong); background: var(--paper); border-radius: 100px;
    padding: 7px 13px; font-size: 12.5px; font-weight: 600; color: var(--ink-2); cursor: pointer; }
  .rw-act:hover { border-color: var(--ink); color: var(--ink); }
  .rw-act.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }

  .rw-prog { height: 3px; background: var(--paper-3); }
  .rw-prog i { display: block; height: 100%; background: var(--ink); transition: width .12s linear; }

  .rw-body { padding: 26px 28px 30px; position: relative; }
  @media (max-width: 640px) { .rw-body { padding: 20px 16px 24px; } }
  .rw-lap { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); margin-bottom: 12px;
    display: flex; align-items: center; gap: 8px; }
  .rw-lap i { flex: 1; height: 1px; background: var(--line); font-style: normal; }

  /* the paper itself */
  .rw-sheet { max-width: 66ch; font-size: 17px; line-height: 2.05; letter-spacing: .002em; white-space: pre-wrap; word-break: break-word;
    font-family: var(--font-sans); cursor: text; caret-color: transparent; min-height: 120px; }
  @media (max-width: 640px) { .rw-sheet { font-size: 15.5px; line-height: 1.95; } }
  .rw-sheet .ch { position: relative; }
  .rw-sheet .ghost { color: var(--ink-4); opacity: .5; }
  .rw-sheet .ok { color: var(--ink); }
  .rw-sheet .err { color: var(--bad); background: color-mix(in srgb, var(--bad) 12%, transparent); border-radius: 2px; }
  .rw-sheet .extra { color: var(--bad); opacity: .75; text-decoration: line-through; }
  .rw-sheet .cur::before { content: ""; position: absolute; left: -1px; top: -.12em; bottom: -.12em; width: 2px; background: var(--ink);
    animation: rwblink 1.05s steps(1) infinite; }
  @keyframes rwblink { 0%, 49% { opacity: 1 } 50%, 100% { opacity: 0 } }
  .rw-sheet.plain .ghost { color: var(--ink-2); opacity: 1; }

  .rw-hidden { position: absolute; opacity: 0; pointer-events: none; width: 1px; height: 1px; left: -9999px; }
  .rw-hint { margin-top: 18px; font-size: 12.5px; color: var(--ink-3); display: flex; gap: 14px; flex-wrap: wrap; align-items: center; }
  .rw-hint kbd { font-family: var(--font-mono); font-size: 10.5px; border: 1px solid var(--line-strong); border-bottom-width: 2px;
    border-radius: 5px; padding: 2px 6px; color: var(--ink-2); }

  /* the end-of-run panel */
  .rw-done { border-top: 1px solid var(--line); padding: 24px 28px 28px; background: var(--paper-2); }
  .rw-done h4 { font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: -.02em; }
  .rw-done p { margin-top: 7px; color: var(--ink-2); font-size: 14px; line-height: 1.65; max-width: 60ch; }
  .rw-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin-top: 18px; }
  @media (max-width: 620px) { .rw-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .rw-cell { border: 1px solid var(--line); border-radius: 12px; background: var(--paper); padding: 12px 14px; }
  .rw-cell span { font-family: var(--font-mono); font-size: 9px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); }
  .rw-cell b { display: block; font-family: var(--font-display); font-size: 25px; font-weight: 700; letter-spacing: -.02em; margin-top: 3px; }
  .rw-cell em { font-style: normal; font-size: 11.5px; color: var(--ink-3); }
  .rw-miss { margin-top: 16px; }
  .rw-miss h5 { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); }
  .rw-miss div { margin-top: 8px; display: flex; flex-wrap: wrap; gap: 6px; }
  .rw-miss code { font-family: var(--font-mono); font-size: 12px; border: 1px solid var(--line-strong); border-radius: 6px; padding: 3px 8px;
    background: var(--paper); color: var(--ink-2); }
  .rw-miss code b { color: var(--bad); }
`;

interface Props {
  paras: string[];
  /** the label of each paragraph, shown above it */
  labels: string[];
  onClose: () => void;
  onFinish: (wpm: number, acc: number, seconds: number) => void;
}

export default function Rewrite({ paras, labels, onClose, onFinish }: Props) {
  const t = useT();
  const [lap, setLap] = useState(0);
  const [val, setVal] = useState("");
  const [started, setStarted] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [strokes, setStrokes] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [missed, setMissed] = useState<Record<string, number>>({});
  const [reveal, setReveal] = useState(false);
  const [done, setDone] = useState<{ wpm: number; acc: number; sec: number } | null>(null);
  /* the correct characters banked from the paragraphs already finished */
  const bank = useRef({ chars: 0, strokes: 0, wrong: 0 });
  const box = useRef<HTMLTextAreaElement | null>(null);
  const prev = useRef("");

  const target = paras[lap] || "";
  const focus = useCallback(() => box.current?.focus({ preventScroll: true }), []);
  useEffect(() => { focus(); }, [focus, lap]);

  /* the clock only runs once something has been typed */
  useEffect(() => {
    if (started === null || done) return;
    const id = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(id);
  }, [started, done]);

  const correctNow = useMemo(() => {
    let n = 0;
    for (let i = 0; i < Math.min(val.length, target.length); i++) if (val[i] === target[i]) n++;
    return n;
  }, [val, target]);

  const elapsed = started === null ? 0 : Math.max(0.001, ((done ? started + done.sec * 1000 : Math.max(now, started)) - started) / 1000);
  const wpm = started === null ? 0 : ((bank.current.chars + correctNow) / 5) / (elapsed / 60);
  const totalStrokes = bank.current.strokes + strokes;
  const totalWrong = bank.current.wrong + wrong;
  const acc = totalStrokes === 0 ? 100 : ((totalStrokes - totalWrong) / totalStrokes) * 100;

  const finishRun = useCallback((chars: number, st: number, wr: number, secs: number) => {
    const w = (chars / 5) / (Math.max(secs, 1) / 60);
    const a = st === 0 ? 100 : ((st - wr) / st) * 100;
    setDone({ wpm: w, acc: a, sec: secs });
    sfx.win();
    onFinish(w, a, secs);
  }, [onFinish]);

  const change = (next: string) => {
    if (done) return;
    const was = prev.current;
    prev.current = next;
    let t0 = started;
    if (t0 === null && next.length > 0) { t0 = Date.now(); setStarted(t0); setNow(t0); }
    /* only growth counts as a keystroke — a correction is not a second chance */
    let st = 0, wr = 0;
    if (next.length > was.length && next.startsWith(was)) {
      const added = next.slice(was.length);
      const miss: Record<string, number> = {};
      for (let i = 0; i < added.length; i++) {
        const at = was.length + i;
        st++;
        const want = target[at];
        if (want === undefined || added[i] !== want) {
          wr++;
          if (want !== undefined) miss[want === " " ? "␣" : want] = (miss[want === " " ? "␣" : want] || 0) + 1;
        }
      }
      if (st) setStrokes((s) => s + st);
      if (wr) { setWrong((s) => s + wr); sfx.tap(); setMissed((m) => { const c = { ...m }; Object.entries(miss).forEach(([k, v]) => { c[k] = (c[k] || 0) + v; }); return c; }); }
    }
    setVal(next);

    /* the paragraph is over when the last character is in place */
    if (next.length >= target.length) {
      let ok = 0;
      for (let i = 0; i < target.length; i++) if (next[i] === target[i]) ok++;
      const nb = { chars: bank.current.chars + ok, strokes: bank.current.strokes + strokes + st, wrong: bank.current.wrong + wrong + wr };
      if (lap + 1 >= paras.length) {
        bank.current = nb;
        const secs = t0 === null ? 1 : (Date.now() - t0) / 1000;
        finishRun(nb.chars, nb.strokes, nb.wrong, secs);
      } else {
        bank.current = nb;
        setStrokes(0); setWrong(0);
        setVal(""); prev.current = "";
        setLap((l) => l + 1);
        sfx.pop();
      }
    }
  };

  const restart = () => {
    bank.current = { chars: 0, strokes: 0, wrong: 0 };
    setLap(0); setVal(""); prev.current = ""; setStarted(null); setNow(0);
    setStrokes(0); setWrong(0); setMissed({}); setDone(null);
    setTimeout(focus, 20);
  };

  /* --------------------------------------------------------- render */
  const chars: React.ReactNode[] = [];
  for (let i = 0; i < target.length; i++) {
    const typed = val[i];
    const cls = typed === undefined ? "ghost" : typed === target[i] ? "ok" : "err";
    chars.push(
      <span key={i} className={`ch ${cls} ${i === val.length ? "cur" : ""}`}>
        {typed !== undefined && typed !== target[i] && target[i] === " " ? " " : target[i]}
      </span>,
    );
  }
  if (val.length > target.length) {
    chars.push(<span key="x" className="ch extra">{val.slice(target.length, target.length + 12)}</span>);
  }

  const totalChars = paras.reduce((a, p) => a + p.length, 0);
  const doneChars = paras.slice(0, lap).reduce((a, p) => a + p.length, 0) + Math.min(val.length, target.length);
  const pct = done ? 100 : Math.round((doneChars / Math.max(1, totalChars)) * 100);
  const topMiss = Object.entries(missed).sort((a, b) => b[1] - a[1]).slice(0, 8);

  return (
    <div className="rw-wrap">
      <style>{CSS}</style>

      <div className="rw-bar">
        <div className="rw-stats">
          <div className="rw-stat"><span>{t("Speed")}</span><b>{Math.round(done ? done.wpm : wpm) || 0}<u>wpm</u></b></div>
          <div className={`rw-stat ${(done ? done.acc : acc) < 90 ? "bad" : ""}`}><span>{t("Accuracy")}</span><b>{Math.round(done ? done.acc : acc)}%</b></div>
          <div className="rw-stat"><span>{t("Mistakes")}</span><b>{totalWrong}</b></div>
          <div className="rw-stat"><span>{t("Time")}</span><b>{Math.floor((done ? done.sec : elapsed) / 60)}:{String(Math.floor((done ? done.sec : elapsed) % 60)).padStart(2, "0")}</b></div>
        </div>
        <div className="rw-acts">
          <button type="button" className={`rw-act ${reveal ? "on" : ""}`} onClick={() => { setReveal((r) => !r); focus(); }}
            title={t("Show the model answer at full strength")}>{reveal ? t("Dim it") : t("Show text")}</button>
          <button type="button" className="rw-act" onClick={restart}><Refresh size={13} />{t("Restart")}</button>
          <button type="button" className="rw-act" onClick={onClose}><X size={13} />{t("Close")}</button>
        </div>
      </div>
      <div className="rw-prog"><i style={{ width: `${pct}%` }} /></div>

      <div className="rw-body" onClick={focus}>
        <div className="rw-lap">{labels[lap] || `${t("Paragraph")} ${lap + 1}`}<i />{lap + 1} / {paras.length}</div>
        <div className={`rw-sheet ${reveal ? "plain" : ""}`}>{chars}</div>
        <textarea
          ref={box} className="rw-hidden" value={val} onChange={(e) => change(e.target.value)}
          autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
          aria-label={t("Type the paragraph")} disabled={!!done}
        />
        {!done && (
          <div className="rw-hint">
            <span>{t("Type over the faded text. Wrong letters turn red.")}</span>
            <span><kbd>Backspace</kbd> {t("fixes the letter, but the mistake still counts")}</span>
          </div>
        )}
      </div>

      {done && (
        <div className="rw-done">
          <h4>{done.acc >= 97 ? t("Clean run.") : done.acc >= 92 ? t("Well copied.") : t("Finished — now slow down.")}</h4>
          <p>{done.acc >= 92
            ? t("You have written a band-level answer out in full. Read it once more and notice the three or four choices you would not have made yourself.")
            : t("Speed is not the point here. Type slowly enough to be right: accuracy above 95% is worth more than twenty extra words a minute.")}</p>
          <div className="rw-grid">
            <div className="rw-cell"><span>{t("Speed")}</span><b>{Math.round(done.wpm)}</b><em>wpm</em></div>
            <div className="rw-cell"><span>{t("Accuracy")}</span><b>{Math.round(done.acc)}%</b><em>{totalStrokes} {t("keystrokes")}</em></div>
            <div className="rw-cell"><span>{t("Mistakes")}</span><b>{totalWrong}</b><em>{t("uncorrected at the time")}</em></div>
            <div className="rw-cell"><span>{t("Time")}</span><b>{Math.floor(done.sec / 60)}:{String(Math.floor(done.sec % 60)).padStart(2, "0")}</b><em>{paras.length} {t("paragraphs")}</em></div>
          </div>
          {topMiss.length > 0 && (
            <div className="rw-miss">
              <h5>{t("Letters you missed most")}</h5>
              <div>{topMiss.map(([c, n]) => <code key={c}><b>{c}</b> ×{n}</code>)}</div>
            </div>
          )}
          <div className="rw-acts" style={{ padding: "18px 0 0", justifyContent: "flex-start" }}>
            <button type="button" className="rw-act on" onClick={restart}><Refresh size={13} />{t("Again")}</button>
            <button type="button" className="rw-act" onClick={onClose}><Check size={13} />{t("Back to the sample")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
