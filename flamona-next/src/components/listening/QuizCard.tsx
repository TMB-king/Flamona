"use client";
/* ============================================================
   QuizCard — the in-player comprehension quiz (listening_api
   quiz_get). 10–30 questions across six types, built once per
   video from the transcript and shared by everyone. While a
   question is on screen the parent locks (blurs + pauses) the
   video and transcript via onLock.
   ============================================================ */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { lsApi, type QuizQ } from "@/lib/listening";

const QZ_LBL: Record<QuizQ["type"], string> = {
  mcq: "Multiple choice", tf: "True or false", gap: "Fill the gap",
  vocab: "Vocabulary", order: "Put in order", short: "Type the answer",
};

const nrm = (s: unknown) =>
  String(s || "").toLowerCase().trim().replace(/[^a-z0-9' -]/g, "").replace(/\s+/g, " ");

const goodBg = { background: "color-mix(in srgb, var(--good) 10%, transparent)" };
const badBg = { background: "color-mix(in srgb, var(--bad) 9%, transparent)" };

interface Props {
  videoId: string;
  onLock: (on: boolean) => void;
}

type Phase = "intro" | "loading" | "quiz" | "error";

export default function QuizCard({ videoId, onLock }: Props) {
  const [phase, setPhase] = useState<Phase>("intro");
  const [err, setErr] = useState("");
  const [qs, setQs] = useState<QuizQ[]>([]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [fb, setFb] = useState<{ ok: boolean; correctText: string } | null>(null);
  const alive = useRef(true);
  const onLockRef = useRef(onLock);
  onLockRef.current = onLock;

  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; onLockRef.current(false); };
  }, []);

  /* question on screen -> locked; intro / result / error -> unlocked */
  const inQuestion = phase === "quiz" && idx < qs.length;
  useEffect(() => { onLockRef.current(inQuestion); }, [inQuestion]);

  const load = useCallback(async () => {
    setPhase("loading");
    let tries = 0;
    const attempt = async (): Promise<void> => {
      const d = await lsApi("quiz_get", { id: videoId });
      if (!alive.current) return;
      if (d.ok && Array.isArray(d.questions) && d.questions.length) {
        setQs(d.questions as QuizQ[]);
        setIdx(0); setScore(0); setFb(null);
        setPhase("quiz");
        return;
      }
      if (d.ok && d.pending && tries++ < 24) { setTimeout(attempt, 5000); return; }
      setErr(String(d.message || d.detail || "Could not build the quiz. Try again."));
      setPhase("error");
    };
    attempt();
  }, [videoId]);

  const answered = useCallback((correct: boolean, correctText?: string) => {
    if (correct) setScore((s) => s + 1);
    setFb({ ok: correct, correctText: correct ? "" : (correctText || "") });
  }, []);

  const next = () => { setFb(null); setIdx((i) => i + 1); };

  if (phase === "intro") {
    return (
      <div className="card mt-6 max-w-[720px] p-6">
        <h3 className="font-display text-[19px] font-semibold tracking-tightest">Check your understanding</h3>
        <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-3 font-light">
          A quiz built from this exact video — six question types, from quick true/false to ordering the events.
          Generated once, then instant for everyone.
        </p>
        <button className="btn btn-primary mt-4" onClick={load}>Start quiz</button>
      </div>
    );
  }
  if (phase === "loading") {
    return (
      <div className="card mt-6 max-w-[720px] p-6">
        <div className="flex items-center gap-2.5 text-[14px] text-ink-2">
          <span className="h-2 w-2 flex-none animate-pulse rounded-full bg-ink" />
          Building the quiz from the transcript… (first time only)
        </div>
      </div>
    );
  }
  if (phase === "error") {
    return (
      <div className="card mt-6 max-w-[720px] p-6">
        <p className="text-[14px] text-bad">{err}</p>
        <button className="btn btn-ghost btn-sm mt-3" onClick={load}>Try again</button>
      </div>
    );
  }

  /* result screen */
  if (idx >= qs.length) {
    const pct = qs.length ? Math.round((score / qs.length) * 100) : 0;
    return (
      <div className="card mt-6 max-w-[720px] p-6 text-center">
        <b className="block font-display text-[40px] font-semibold tracking-tightest">{score} / {qs.length}</b>
        <p className="mt-1 text-[14px] text-ink-2 font-light">
          {pct >= 80 ? "Excellent listening — you caught nearly everything."
            : pct >= 50 ? "Good work. Rewatch the parts you missed and retry."
              : "Watch the video once more, then try again."}
        </p>
        <button className="btn btn-primary mt-4" onClick={() => { setIdx(0); setScore(0); setFb(null); }}>Try again</button>
      </div>
    );
  }

  const Q = qs[idx];
  return (
    <div className="card mt-6 max-w-[720px] p-6">
      <div className="mb-3 flex items-center justify-between">
        <span className="chip">{QZ_LBL[Q.type]}</span>
        <span className="font-mono text-[11.5px] text-ink-3">{idx + 1} / {qs.length}</span>
      </div>
      <div className="mb-3.5 text-[16px] font-semibold leading-relaxed">{Q.q}</div>
      <Question key={idx} q={Q} done={!!fb} onAnswered={answered} />
      <div className="mt-3.5 flex min-h-[24px] flex-wrap items-center gap-3.5 text-[14px] font-semibold">
        {fb && (
          <>
            {fb.ok
              ? <span className="text-good">✓ Correct</span>
              : <span className="text-bad">✗ {fb.correctText ? `Answer: ${fb.correctText}` : "Not quite"}</span>}
            <button className="btn btn-primary btn-sm" onClick={next}>
              {idx + 1 >= qs.length ? "See result" : "Next question"}
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* one question — own state, remounted per index via key */
function Question({ q, done, onAnswered }: { q: QuizQ; done: boolean; onAnswered: (ok: boolean, correctText?: string) => void }) {
  const [picked, setPicked] = useState<string | null>(null); // option index / 'true' / 'false'
  const [input, setInput] = useState("");
  const [order, setOrder] = useState<number[]>([]);
  const [shuffled] = useState<{ o: string; i: number }[]>(() =>
    q.type === "order" && q.options
      ? q.options.map((o, i) => ({ o, i })).sort(() => Math.random() - 0.5)
      : []);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if ((q.type === "gap" || q.type === "short") && inputRef.current) {
      const t = setTimeout(() => inputRef.current?.focus(), 60);
      return () => clearTimeout(t);
    }
  }, [q.type]);

  const optBase = "relative w-full cursor-pointer rounded-xl border border-line-strong bg-paper px-4 py-2.5 text-left text-[14px] text-ink transition-colors disabled:cursor-default";

  if (q.type === "mcq" || q.type === "vocab") {
    const ans = Number(q.answer);
    return (
      <div className="flex flex-col gap-2">
        {(q.options || []).map((o, i) => {
          const right = done && i === ans;
          const wrong = done && picked !== null && +picked === i && i !== ans;
          return (
            <button key={i} disabled={done} className={`${optBase} ${right ? "!border-good" : wrong ? "!border-bad" : "hover:border-ink"} ${done && !right && !wrong ? "opacity-70" : ""}`}
              style={right ? goodBg : wrong ? badBg : undefined}
              onClick={() => { setPicked(String(i)); onAnswered(i === ans); }}>
              {o}
            </button>
          );
        })}
      </div>
    );
  }

  if (q.type === "tf") {
    const ans = q.answer === true || q.answer === "true";
    return (
      <div className="flex gap-2">
        {(["true", "false"] as const).map((v) => {
          const isRight = done && (v === "true") === ans;
          const isWrong = done && picked === v && (v === "true") !== ans;
          return (
            <button key={v} disabled={done} className={`${optBase} flex-1 text-center ${isRight ? "!border-good" : isWrong ? "!border-bad" : "hover:border-ink"}`}
              style={isRight ? goodBg : isWrong ? badBg : undefined}
              onClick={() => { setPicked(v); onAnswered((v === "true") === ans); }}>
              {v === "true" ? "True" : "False"}
            </button>
          );
        })}
      </div>
    );
  }

  if (q.type === "gap" || q.type === "short") {
    const check = () => {
      if (done) return;
      const ok = nrm(input) === nrm(q.answer);
      onAnswered(ok, ok ? "" : String(q.answer ?? ""));
    };
    return (
      <div className="mt-1 flex gap-2.5">
        <input
          ref={inputRef}
          className="h-11 flex-1 rounded-full border border-line-strong bg-paper px-4 text-[14px] text-ink outline-none transition-colors focus:border-ink"
          placeholder="Type your answer…"
          autoComplete="off"
          disabled={done}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); check(); } }}
        />
        <button className="btn btn-primary" disabled={done} onClick={check}>Check</button>
      </div>
    );
  }

  /* order */
  const opts = q.options || [];
  const pick = (i: number) => {
    if (done || order.includes(i)) return;
    setOrder((o) => [...o, i]);
  };
  const check = () => {
    if (done || order.length !== opts.length) return;
    const ok = order.every((v, i) => v === i);
    onAnswered(ok, ok ? "" : opts.join(" → "));
  };
  return (
    <div>
      <p className="mb-2.5 text-[12.5px] text-ink-3">Click the events in the order they happen:</p>
      <div className="flex flex-col gap-2">
        {shuffled.map((x) => {
          const pos = order.indexOf(x.i);
          return (
            <button key={x.i} disabled={done} className={`${optBase} pr-10 hover:border-ink`} onClick={() => pick(x.i)}>
              {x.o}
              {pos >= 0 && (
                <span className="absolute right-2.5 top-1/2 grid h-[22px] w-[22px] -translate-y-1/2 place-items-center rounded-full bg-ink font-mono text-[11px] font-bold text-inv">
                  {pos + 1}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-2.5 flex gap-2.5">
        <button className="btn btn-ghost btn-sm" disabled={done} onClick={() => setOrder([])}>Reset</button>
        <button className="btn btn-primary btn-sm" disabled={done || order.length !== opts.length} onClick={check}>Check</button>
      </div>
    </div>
  );
}
