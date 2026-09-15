"use client";
/* Sitting a Reading paper in IELTS mode.

   The passage on the left, the questions on the right, a divider you can
   drag, and the part's numbers along the bottom. Nothing is marked here —
   the answers go up, the marks come back. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IeltsBar, PartBanner, IeltsFoot, IeltsArrows, IeltsDialogs, type IeltsDialog, type FootPart } from "./IeltsChrome";
import QuestionGroup, { type Group } from "./IeltsQuestions";
import IeltsPassage, { type Mark } from "./IeltsPassage";
import { groupsFor, type Paper, type Question } from "@/lib/reading";

export default function ReadingRoom({ paper, answers, setAnswers, left, onHand, handing, onExit }: {
  paper: Paper;
  answers: Record<string, string>;
  setAnswers: (fn: (a: Record<string, string>) => Record<string, string>) => void;
  left: number;
  onHand: () => void;
  handing: boolean;
  onExit?: () => void;
}) {
  const [part, setPart] = useState(String(paper.passages[0]?.n || "1"));
  const [cur, setCur] = useState(paper.questions[0]?.n || 1);
  const [dialog, setDialog] = useState<IeltsDialog>(null);
  const [split, setSplit] = useState(50);
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [marks, setMarks] = useState<Record<string, Mark[]>>({});
  const dragging = useRef(false);
  const right = useRef<HTMLDivElement | null>(null);
  const leftCol = useRef<HTMLDivElement | null>(null);

  const passage = paper.passages.find((p) => String(p.n) === part);
  const groups = useMemo(() => groupsFor(paper.questions as Question[], part) as Group[], [paper, part]);
  const paraLabels = passage?.paras.map((p) => p.label) || [];

  const parts: FootPart[] = useMemo(() => paper.passages.map((p) => ({
    key: String(p.n), label: `Part ${p.n}`,
    numbers: paper.questions.filter((q) => String(q.passage) === String(p.n)).map((q) => q.n).sort((a, b) => a - b),
  })), [paper]);
  const all = useMemo(() => paper.questions.map((q) => q.n).sort((a, b) => a - b), [paper]);
  const first = parts.find((p) => p.key === part)?.numbers[0];
  const lastN = parts.find((p) => p.key === part)?.numbers.slice(-1)[0];

  const set = useCallback((n: number, v: string) => setAnswers((a) => ({ ...a, [String(n)]: v })), [setAnswers]);

  const go = useCallback((n: number) => {
    const q = paper.questions.find((x) => x.n === n);
    if (!q) return;
    if (String(q.passage) !== part) setPart(String(q.passage));
    setCur(n);
    setTimeout(() => {
      document.querySelector(`.ix [data-q="${n}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 40);
  }, [paper, part]);

  useEffect(() => { right.current?.scrollTo({ top: 0 }); leftCol.current?.scrollTo({ top: 0 }); }, [part]);

  /* the divider */
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (!dragging.current) return;
      const pct = (e.clientX / window.innerWidth) * 100;
      setSplit(Math.min(70, Math.max(30, pct)));
    };
    const up = () => { dragging.current = false; document.body.style.userSelect = ""; };
    window.addEventListener("mousemove", move); window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  }, []);

  const answered = (n: number) => String(answers[String(n)] || "").trim() !== "";
  const unanswered = all.filter((n) => !answered(n)).length;
  const i = all.indexOf(cur);
  const range = first && lastN ? `${first} - ${lastN}` : "";

  return (
    <div className="ix">
      <IeltsBar title="Reading" left={left} onFinish={() => setDialog("finish")} finishing={handing} />

      <div className="ix-body">
        <PartBanner n={part} text={`Read the text and answer questions ${range}.`} />
        <div className="ix-split" style={{ "--split": `${split}%` } as React.CSSProperties}>
          <div className="ix-pane" ref={leftCol}>
            {passage && (
              <IeltsPassage passage={passage} range={range} marks={marks[part] || []}
                onMarks={(m) => setMarks((all) => ({ ...all, [part]: m }))} />
            )}
          </div>
          <div className="ix-handle" onMouseDown={() => { dragging.current = true; document.body.style.userSelect = "none"; }} />
          <div className="ix-pane" ref={right}>
            {groups.map((g) => (
              <QuestionGroup key={g.key} g={g} answers={answers} set={set} current={cur} setCurrent={setCur}
                paraLabels={paraLabels} match="select" onHelp={() => setDialog("help")}
                flags={flags} onFlag={(n) => setFlags((f) => ({ ...f, [String(n)]: !f[String(n)] }))} />
            ))}
          </div>
        </div>
      </div>

      <IeltsArrows
        onPrev={() => go(all[Math.max(0, i - 1)])}
        onNext={() => go(all[Math.min(all.length - 1, i + 1)])}
        canPrev={i > 0} canNext={i < all.length - 1}
      />
      <IeltsFoot parts={parts} active={part} current={cur} answered={answered} onGo={go}
        flagged={(n) => !!flags[String(n)]} onFlag={() => setFlags((f) => ({ ...f, [String(cur)]: !f[String(cur)] }))}
        onPart={(k) => { setPart(k); const n = parts.find((p) => p.key === k)?.numbers[0]; if (n) setCur(n); }} />

      <IeltsDialogs kind={dialog} onClose={() => setDialog(null)} onFinish={() => { setDialog(null); onHand(); }}
        onLeave={onExit} unanswered={unanswered} />
    </div>
  );
}
