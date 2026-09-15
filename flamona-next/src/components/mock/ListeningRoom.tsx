"use client";
/* Sitting a Listening paper in IELTS mode.

   A sound check first. Then the recording plays itself, once; the
   candidate is given volume and nothing else. One wide column of
   questions, the part banner above it, the numbers along the bottom. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { IeltsBar, PartBanner, IeltsFoot, IeltsArrows, IeltsDialogs, VolLow, VolHigh, type IeltsDialog, type FootPart } from "./IeltsChrome";
import QuestionGroup, { type Group } from "./IeltsQuestions";
import { groupsFor, type Paper, type Question } from "@/lib/listening-mock";

export default function ListeningRoom({ paper, answers, setAnswers, left, onHand, handing, onExit, clip }: {
  paper: Paper;
  answers: Record<string, string>;
  setAnswers: (fn: (a: Record<string, string>) => Record<string, string>) => void;
  left: number;
  onHand: () => void;
  handing: boolean;
  onExit?: () => void;
  /** one part on its own: play only this slice of the recording (seconds) */
  clip?: { from: number; to: number } | null;
}) {
  const [ready, setReady] = useState(false);
  const [part, setPart] = useState(String(paper.sections[0]?.n || "1"));
  const [cur, setCur] = useState(paper.questions[0]?.n || 1);
  const [dialog, setDialog] = useState<IeltsDialog>(null);
  const [vol, setVol] = useState(0.7);
  const [ended, setEnded] = useState(false);
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const audio = useRef<HTMLAudioElement | null>(null);
  const col = useRef<HTMLDivElement | null>(null);
  /* set the instant a part-only clip reaches its end, before React re-renders */
  const stopped = useRef(false);

  const section = paper.sections.find((s) => String(s.n) === part);
  const groups = useMemo(() => groupsFor(paper.questions as Question[], part) as Group[], [paper, part]);
  const parts: FootPart[] = useMemo(() => paper.sections.map((s) => ({
    key: String(s.n), label: `Part ${s.n}`,
    numbers: paper.questions.filter((q) => String(q.passage) === String(s.n)).map((q) => q.n).sort((a, b) => a - b),
  })), [paper]);
  const all = useMemo(() => paper.questions.map((q) => q.n).sort((a, b) => a - b), [paper]);
  const nums = parts.find((p) => p.key === part)?.numbers || [];
  const range = nums.length ? `${nums[0]} - ${nums[nums.length - 1]}` : "";

  useEffect(() => { if (audio.current) audio.current.volume = vol; }, [vol, ready]);
  useEffect(() => { col.current?.scrollTo({ top: 0 }); }, [part]);

  const set = useCallback((n: number, v: string) => setAnswers((a) => ({ ...a, [String(n)]: v })), [setAnswers]);
  const go = useCallback((n: number) => {
    const q = paper.questions.find((x) => x.n === n);
    if (!q) return;
    if (String(q.passage) !== part) setPart(String(q.passage));
    setCur(n);
    setTimeout(() => document.querySelector(`.ix [data-q="${n}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 40);
  }, [paper, part]);

  const answered = (n: number) => String(answers[String(n)] || "").trim() !== "";
  const unanswered = all.filter((n) => !answered(n)).length;
  const i = all.indexOf(cur);

  const volume = (
    <div className="ix-vol">
      <VolLow />
      <input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => setVol(Number(e.target.value))} aria-label="Volume" />
      <VolHigh />
    </div>
  );

  if (!ready) {
    return (
      <div className="ix">
        <IeltsBar title="Listening" left={left} extra={volume} />
        <div className="ix-one">
          <div className="ix-wrap" style={{ maxWidth: 720 }}>
            <PartBanner n="0" text="Sound check — before the test starts." />
            <div className="ix-card" style={{ marginTop: 18 }}>
              <p style={{ marginTop: 0 }}>Put your headphones on and press <b>Play sound</b>. Adjust the volume with the slider at the top until it is comfortable.</p>
              <p>Once the test starts the recording plays <b>once, straight through</b>. You cannot pause it and you cannot go back. The clock and the recording begin together.</p>
              {clip && <p><b>Part {paper.sections[0]?.n} only.</b> The recording starts at this part and stops when it ends{paper.sections[0]?.title ? ` — ${paper.sections[0].title}` : ""}.</p>}
              <audio ref={audio} src={paper.audio_url} preload="auto" />
              <div className="ix-modal-acts" style={{ justifyContent: "flex-start" }}>
                <button onClick={() => { const el = audio.current; if (!el) return; if (el.paused) { el.currentTime = clip?.from ?? 0; void el.play().catch(() => {}); } else { el.pause(); el.currentTime = clip?.from ?? 0; } }}>Play sound</button>
                <button className="pri" onClick={() => { const el = audio.current; if (el) { el.pause(); el.currentTime = clip?.from ?? 0; } setReady(true); setTimeout(() => { const a = audio.current; if (!a) return; a.currentTime = clip?.from ?? 0; void a.play().catch(() => {}); }, 80); }}>Start the test</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="ix">
      <IeltsBar title="Listening" left={left} extra={volume} onFinish={() => setDialog("finish")} finishing={handing} />
      <audio ref={audio} src={paper.audio_url} autoPlay onEnded={() => setEnded(true)}
        onLoadedMetadata={(e) => { if (clip) e.currentTarget.currentTime = clip.from; }}
        onTimeUpdate={(e) => { const el = e.currentTarget; if (clip && !stopped.current && el.currentTime >= clip.to) { stopped.current = true; el.pause(); setEnded(true); } }}
        onPause={(e) => { const el = e.currentTarget; if (!ended && !stopped.current && !el.ended) void el.play().catch(() => {}); }} />

      <div className="ix-one" ref={col}>
        <div className="ix-wrap">
          <PartBanner n={part} text={`Listen and answer questions ${range}.${section?.title ? ` ${section.title}.` : ""}`} />
          <div style={{ height: 14 }} />
          {groups.map((g) => (
            <QuestionGroup key={g.key} g={g} answers={answers} set={set} current={cur} setCurrent={setCur}
              match="drag" onHelp={() => setDialog("help")}
                flags={flags} onFlag={(n) => setFlags((f) => ({ ...f, [String(n)]: !f[String(n)] }))} />
          ))}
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
        onLeave={onExit} unanswered={unanswered}
        helpText={<>
          <p><b>The recording</b> plays once and cannot be paused. Only the volume can be changed.</p>
          <p><b>Answering.</b> Type into the boxes, click an option, or drag a pill from the Options box into a dashed slot (tap the pill, then the slot, on a phone).</p>
          <p><b>Moving.</b> Click any number at the bottom or use the arrows. Answers are saved as you go.</p>
        </>} />
    </div>
  );
}
