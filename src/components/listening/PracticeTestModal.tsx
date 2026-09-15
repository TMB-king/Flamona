"use client";
/* ============================================================
   PracticeTestModal — the "Done → practice & earn XP" test from
   legacy listening.html (listening_tasks_api). 18 questions in
   three parts: Part 1 — Multiple choice, Part 2 — True or False,
   Part 3 — Fill in the blank. Generated once per video by AI and
   shared; correct answers never leave the server until submit.
   XP is awarded by the server the first time; we mirror it into
   the local store exactly like legacy (VW.addXp).
   ============================================================ */
import React, { useEffect, useRef, useState } from "react";
import { ltApi, type PracticeQ } from "@/lib/listening";
import { useVocab } from "@/lib/store";

/* section labels — IDENTICAL wording to legacy PQ_SEC */
const PQ_SEC: Record<string, string> = {
  mcq: "Part 1 — Multiple choice",
  tf: "Part 2 — True or False",
  gap: "Part 3 — Fill in the blank",
};

interface Result { score: number; right: number; total: number; xp: number; awarded: boolean; correct: number[] }

export default function PracticeTestModal({ videoId, open, onClose }: { videoId: string; open: boolean; onClose: () => void }) {
  const { addXp } = useVocab();
  const [qs, setQs] = useState<PracticeQ[] | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadErr, setLoadErr] = useState("");
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [best, setBest] = useState<number | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitErr, setSubmitErr] = useState("");
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  /* load once per video when the modal first opens */
  useEffect(() => {
    if (!open || loading || (qs && loadedFor === videoId)) return;
    let dead = false;
    setLoading(true); setLoadErr(""); setQs(null); setAnswers({}); setResult(null); setSubmitErr("");
    (async () => {
      const [d, mine] = await Promise.all([
        ltApi("quiz_get", { videoId }),
        ltApi("get", { videoId }),
      ]);
      if (dead || !alive.current) return;
      setLoading(false);
      if (d.ok && Array.isArray(d.questions)) {
        setQs(d.questions as PracticeQ[]);
        setLoadedFor(videoId);
      } else {
        setLoadErr(String(d.message || d.detail || "Could not load the quiz. Close and try again."));
      }
      if (mine.ok && Array.isArray(mine.tasks)) {
        const t = (mine.tasks as { kind?: string; score?: number }[]).find((x) => x.kind === "quiz");
        if (t && t.score) setBest(t.score);
      }
    })();
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, videoId]);

  if (!open) return null;

  const allAnswered = !!qs && qs.every((_, i) => answers[i] !== undefined);

  const submit = async () => {
    if (!qs || !allAnswered || checking) return;
    setChecking(true); setSubmitErr("");
    const arr = qs.map((_, i) => answers[i] ?? -1);
    const d = await ltApi("quiz_submit", { videoId, answers: arr });
    if (!alive.current) return;
    setChecking(false);
    if (d.ok && Array.isArray(d.correct)) {
      const r: Result = {
        score: Number(d.score) || 0, right: Number(d.right) || 0, total: Number(d.total) || qs.length,
        xp: Number(d.xp) || 0, awarded: !!d.awarded, correct: (d.correct as number[]).map((n) => Math.round(Number(n))),
      };
      setResult(r);
      setBest((b) => (b === null ? r.score : Math.max(b, r.score)));
      if (r.awarded) { try { addXp(r.xp); } catch { /* ignore */ } }
    } else {
      setSubmitErr(String(d.message || d.detail || (d.error === "ai_locked" ? "This needs a paid plan." : "Could not check. Try again.")));
    }
  };

  const retry = () => { setAnswers({}); setResult(null); setSubmitErr(""); };

  let lastType = "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label="Practice test">
      <div className="absolute inset-0 bg-black/45" style={{ backdropFilter: "blur(4px)", WebkitBackdropFilter: "blur(4px)" }} onClick={onClose} />
      <div className="card relative max-h-[92vh] w-full max-w-[760px] overflow-y-auto p-6">
        <div className="mb-3.5 flex items-center gap-3">
          <span className="chip">Test</span>
          {best !== null && <span className="font-mono text-[11px] text-ink-3">Best: {best}%</span>}
          <button className="ml-auto grid h-8 w-8 place-items-center rounded-lg border border-line-strong text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink" onClick={onClose} aria-label="Close">✕</button>
        </div>
        <p className="mb-4 text-[13px] leading-relaxed text-ink-2 font-light">
          Answer the questions about the video. Everyone gets the same questions. 18 questions, 1 point each.
        </p>

        {loading && <div className="py-3 font-mono text-[12px] text-ink-3">Loading questions… (first time the AI creates all 18 from the transcript, ~20s)</div>}
        {loadErr && <div className="py-3 font-mono text-[12px] text-bad">{loadErr}</div>}

        {qs && (
          <div>
            {qs.map((x, i) => {
              const head = x.type !== lastType && PQ_SEC[x.type] ? (
                <div key={`h${i}`} className="mb-2.5 mt-4 border-t border-line pt-3 font-mono text-[11px] uppercase tracking-[.08em] text-ink-4 first:mt-0 first:border-0 first:pt-0">
                  {PQ_SEC[x.type]}
                </div>
              ) : null;
              lastType = x.type;
              return (
                <React.Fragment key={i}>
                  {head}
                  <div className="mb-4">
                    <div className="mb-2 text-[14px] font-semibold leading-relaxed">{i + 1}. {x.q}</div>
                    {x.options.map((o, j) => {
                      const sel = answers[i] === j;
                      const right = result && j === result.correct[i];
                      const wrong = result && sel && j !== result.correct[i];
                      return (
                        <label
                          key={j}
                          className={`mb-1.5 flex cursor-pointer items-start gap-2.5 rounded-xl border px-3 py-2 text-[13.5px] leading-snug transition-colors
                            ${right ? "border-good text-good" : wrong ? "border-bad text-bad" : sel ? "border-ink text-ink" : "border-line text-ink-2 hover:bg-paper-2"}`}
                          style={right ? { background: "color-mix(in srgb, var(--good) 8%, transparent)" } : wrong ? { background: "color-mix(in srgb, var(--bad) 8%, transparent)" } : undefined}
                        >
                          <input
                            type="radio"
                            name={`pq${i}`}
                            className="mt-0.5"
                            style={{ accentColor: "var(--ink)" }}
                            checked={sel}
                            disabled={!!result}
                            onChange={() => setAnswers((a) => ({ ...a, [i]: j }))}
                          />
                          <span>{o}</span>
                        </label>
                      );
                    })}
                  </div>
                </React.Fragment>
              );
            })}

            {!result && (
              <div className="mt-2.5 flex items-center gap-2.5">
                <button className="btn btn-primary ml-auto" disabled={!allAnswered || checking} onClick={submit}>
                  {checking ? "Checking…" : "Check answers"}
                </button>
              </div>
            )}
            {submitErr && <div className="mt-3 text-[13.5px] text-bad">{submitErr}</div>}
            {result && (
              <div className="mt-3 border-t border-dashed border-line-strong pt-3 text-[13.5px] leading-relaxed">
                <div className="font-bold">
                  Score: {result.right} / {result.total} points ({result.score}%) · +{result.xp} XP
                  {!result.awarded && <span className="font-normal text-ink-3"> (XP already earned before)</span>}
                </div>
                <button className="btn btn-ghost btn-sm mt-3" onClick={retry}>Try again</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
