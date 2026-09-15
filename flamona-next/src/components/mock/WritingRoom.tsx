"use client";
/* Sitting a Writing paper in IELTS mode.
   The task on the left (with its chart), the answer on the right, the
   word count under it, Task 1 and Task 2 as tabs. Sixty minutes for both. */
import { useEffect, useRef, useState } from "react";
import { IeltsBar, PartBanner, IeltsDialogs, type IeltsDialog } from "./IeltsChrome";
import { wordCount, type Paper } from "@/lib/writing";

export default function WritingRoom({ paper, answers, setAnswers, left, onHand, handing, onExit }: {
  paper: Paper;
  answers: Record<string, string>;
  setAnswers: (fn: (a: Record<string, string>) => Record<string, string>) => void;
  left: number;
  onHand: () => void;
  handing: boolean;
  onExit?: () => void;
}) {
  const [task, setTask] = useState(String(paper.tasks[0]?.n || "1"));
  const [dialog, setDialog] = useState<IeltsDialog>(null);
  const [split, setSplit] = useState(46);
  const dragging = useRef(false);
  const t = paper.tasks.find((x) => String(x.n) === task) || paper.tasks[0];
  const text = answers[task] || "";
  const words = wordCount(text);
  const min = t?.min_words || (task === "1" ? 150 : 250);

  useEffect(() => {
    const move = (e: MouseEvent) => { if (dragging.current) setSplit(Math.min(65, Math.max(30, (e.clientX / window.innerWidth) * 100))); };
    const up = () => { dragging.current = false; document.body.style.userSelect = ""; };
    window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  }, []);

  const short = paper.tasks.filter((x) => wordCount(answers[String(x.n)] || "") < (x.min_words || 150)).length;

  return (
    <div className="ix">
      <IeltsBar title="Writing" left={left} onFinish={() => setDialog("finish")} finishing={handing} />
      <div className="ix-body">
        <PartBanner n={task} text={`Writing Task ${task} — you should spend about ${t?.minutes || (task === "1" ? 20 : 40)} minutes on this task. Write at least ${min} words.`} />
        <div className="ix-wtabs">
          {paper.tasks.map((x) => {
            const w = wordCount(answers[String(x.n)] || "");
            return (
              <button key={x.n} className={`ix-wtab ${task === String(x.n) ? "on" : ""}`} onClick={() => setTask(String(x.n))}>
                {x.title || `Task ${x.n}`}<span className="wc">{w} words</span>
              </button>
            );
          })}
        </div>
        <div className="ix-split is-writing" style={{ "--split": `${split}%`, marginTop: 0 } as React.CSSProperties}>
          <div className="ix-pane">
            {t && (
              <div className="ix-wtask">
                <h3>Writing Task {t.n}</h3>
                <p>{t.prompt}</p>
                {t.figure?.svg && (
                  <figure className="ix-fig">
                    <div dangerouslySetInnerHTML={{ __html: t.figure.svg }} />
                    {t.figure.caption && <figcaption>{t.figure.caption}</figcaption>}
                  </figure>
                )}
              </div>
            )}
          </div>
          <div className="ix-handle" onMouseDown={() => { dragging.current = true; document.body.style.userSelect = "none"; }} />
          <div className="ix-pane">
            <div className="ix-write">
              <textarea
                value={text}
                onChange={(e) => setAnswers((a) => ({ ...a, [task]: e.target.value }))}
                placeholder={`Type your answer to Task ${task} here…`}
                spellCheck={false}
                aria-label={`Task ${task} answer`}
              />
              <div className="ix-wbar">
                <span>Words: <b>{words}</b></span>
                <span className={words >= min ? "ok" : "short"}>{words >= min ? `✓ at least ${min}` : `${min - words} more to reach ${min}`}</span>
                <span style={{ marginLeft: "auto" }}>Saved automatically</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <IeltsDialogs kind={dialog} onClose={() => setDialog(null)} onFinish={() => { setDialog(null); onHand(); }} onLeave={onExit}
        unanswered={short}
        helpText={<>
          <p><b>Two tasks, one clock.</b> Task 1 is worth a third of the band, Task 2 two thirds — spend about 20 and 40 minutes.</p>
          <p><b>Length.</b> At least 150 words for Task 1 and 250 for Task 2; shorter answers are penalised.</p>
          <p><b>Finish</b> hands both tasks to the examiner. Marking on the four criteria takes about a minute.</p>
        </>} />
    </div>
  );
}
