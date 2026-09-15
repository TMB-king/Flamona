"use client";
/* Sitting a Writing paper, then reading the examiner's report. */
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { sfx } from "@/lib/sfx";
import { bandTone, bandWord, BAND_CSS } from "@/lib/band";
import { IELTS_SKIN } from "@/components/mock/ieltsSkin";
import WritingRoom from "@/components/mock/WritingRoom";
import {
  startTest, saveAnswers, submitTest, gradeAttempt, fetchResult, wordCount,
  type Paper, type Result, type TaskReport, type Criterion,
} from "@/lib/writing";

const CSS = BAND_CSS + `
  .wr { max-width: 1040px; margin: 0 auto; padding: 30px 24px 90px; }
  .wr-head { display: flex; align-items: center; gap: 14px; margin-bottom: 22px; }
  .wr-head a { color: var(--ink-3); font-size: 13px; }
  .wr-head a:hover { color: var(--ink); }
  .wr-head .ttl { font-family: var(--font-mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }
  .wr-top { display: flex; gap: 22px; align-items: center; border: 1px solid var(--line); border-radius: 18px; padding: 22px; background: var(--paper); }
  .wr-band { flex: none; width: 118px; height: 118px; border-radius: 50%; display: grid; place-items: center; text-align: center;
    border: 2px solid var(--bd, var(--ink)); color: var(--bd, var(--ink)); }
  .wr-band b { display: block; font-family: var(--font-display); font-size: 40px; font-weight: 700; line-height: 1; }
  .wr-band span { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; margin-top: 4px; }
  .wr-top h2 { font-family: var(--font-display); font-size: 24px; font-weight: 700; letter-spacing: -.02em; }
  .wr-top p { margin-top: 6px; color: var(--ink-2); font-size: 14px; line-height: 1.55; }
  .wr-acts { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 14px; }
  .wr-btn { border: 1px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px; padding: 8px 16px;
    font-size: 13px; font-weight: 600; cursor: pointer; }
  .wr-btn.ghost { background: transparent; color: var(--ink); }
  .wr-tabs { display: flex; gap: 6px; margin: 26px 0 14px; }
  .wr-tabs button { border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px;
    padding: 7px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
  .wr-tabs button.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .wr-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  @media (max-width: 720px) { .wr-grid { grid-template-columns: repeat(2, 1fr); } }
  .wr-crit { border: 1px solid var(--line); border-radius: 14px; padding: 14px; background: var(--paper-2); }
  .wr-crit span { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .wr-crit b { display: block; font-family: var(--font-display); font-size: 28px; font-weight: 700; margin-top: 4px; }
  .wr-crit p { margin-top: 6px; font-size: 12.5px; line-height: 1.5; color: var(--ink-2); }
  .wr-sec { margin-top: 26px; }
  .wr-sec h3 { font-family: var(--font-display); font-size: 19px; font-weight: 700; margin-bottom: 10px; }
  .wr-item { border-left: 3px solid var(--line-strong); padding: 6px 14px; margin-bottom: 10px; font-size: 14px; line-height: 1.55; }
  .wr-item .q { color: var(--ink-3); text-decoration: line-through; }
  .wr-item .b { color: var(--ink); font-weight: 600; }
  .wr-item .w { color: var(--ink-3); font-size: 13px; }
  .wr-model { white-space: pre-line; border: 1px solid var(--line); border-radius: 14px; padding: 18px; background: var(--paper-2);
    font-size: 15px; line-height: 1.7; }
  .wr-script { white-space: pre-wrap; border: 1px dashed var(--line-strong); border-radius: 14px; padding: 18px; font-size: 14.5px; line-height: 1.65; color: var(--ink-2); }
  .wr-wait { text-align: center; padding: 60px 20px; color: var(--ink-2); }
  .wr-wait b { display: block; font-family: var(--font-display); font-size: 26px; color: var(--ink); margin-bottom: 8px; }
  .wr-wait .dots::after { content: "…"; animation: wrDots 1.2s steps(3) infinite; }
  @keyframes wrDots { to { content: ""; } }
`;

export default function WritingPage() {
  return <Suspense fallback={null}><WritingPlayer /></Suspense>;
}

function WritingPlayer() {
  const params = useParams<{ slug: string }>();
  const search = useSearchParams();
  const slug = String(params?.slug || "");
  const router = useRouter();

  const [paper, setPaper] = useState<Paper | null>(null);
  const [attempt, setAttempt] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [grading, setGrading] = useState(false);
  const [err, setErr] = useState("");
  const [handing, setHanding] = useState(false);
  const dirty = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  /* a marked attempt opened from the list */
  const wanted = search?.get("attempt") || "";

  const grade = useCallback(async (id: string) => {
    setGrading(true);
    const g = await gradeAttempt(id);
    const r = await fetchResult(id);
    setGrading(false);
    if (!g.ok && r.status !== "graded") setErr(g.error || "The examiner could not mark this paper. Try again in a minute.");
    setResult(r.ok ? r : null);
  }, []);

  useEffect(() => {
    if (!slug) return;
    let alive = true;
    void (async () => {
      if (wanted) {
        const r = await fetchResult(wanted);
        if (!alive) return;
        if (r.ok && r.status === "graded") { setResult(r); return; }
        if (r.ok && r.attempt) { await grade(r.attempt); return; }
      }
      const r = await startTest(slug);
      if (!alive) return;
      if (!r.ok || !r.test) { setErr(r.error || "not_found"); return; }
      setPaper(r.test);
      setAttempt(String(r.attempt || ""));
      setAnswers((r.answers as Record<string, string>) || {});
      setLeft(Math.max(0, (Date.parse(String(r.deadline)) - Date.parse(String(r.now))) / 1000));
    })();
    return () => { alive = false; };
  }, [slug, wanted, grade]);

  useEffect(() => {
    if (!paper || result) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [paper, result]);

  useEffect(() => {
    if (!attempt || result) return;
    const id = setInterval(() => { if (!dirty.current) return; dirty.current = false; void saveAnswers(attempt, answersRef.current); }, 4000);
    return () => clearInterval(id);
  }, [attempt, result]);

  useEffect(() => {
    if (result || grading || !paper) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [result, grading, paper]);

  const hand = useCallback(async () => {
    if (!attempt || handing) return;
    setHanding(true);
    const r = await submitTest(attempt, answersRef.current);
    setHanding(false);
    if (!r.ok) { setErr(r.error || "failed"); return; }
    sfx.pop();
    setPaper(null);
    await grade(attempt);
    window.scrollTo({ top: 0 });
  }, [attempt, handing, grade]);

  useEffect(() => { if (paper && !result && left <= 0 && attempt) void hand(); }, [left, paper, result, attempt, hand]);

  if (err && !result) {
    return (
      <div className="wr"><style>{CSS}</style>
        <div className="wr-head"><Link href="/mock">← All tests</Link></div>
        <div className="wr-wait"><b>Not available</b>{err === "not_found" ? "That paper is not available." : err}</div>
      </div>
    );
  }
  if (grading || (!paper && !result)) {
    return (
      <div className="wr"><style>{CSS}</style>
        <div className="wr-wait">
          <b>{grading ? "The examiner is reading your scripts" : "Opening the paper"}<span className="dots" /></b>
          {grading ? "Both tasks, four criteria each. About a minute." : ""}
        </div>
      </div>
    );
  }
  if (paper && !result) {
    return (
      <>
        <style>{CSS}{IELTS_SKIN}</style>
        <WritingRoom paper={paper} answers={answers} setAnswers={(fn) => { setAnswers(fn); dirty.current = true; }}
          left={left} onHand={() => void hand()} handing={handing} onExit={() => router.push("/mock")} />
      </>
    );
  }
  return <WritingResult r={result!} slug={slug} css={CSS} />;
}

/* ---------------- the report ---------------- */

const CRIT: [keyof TaskReport["criteria"], string, string][] = [
  ["task", "Task", "Task achievement / response"],
  ["cohesion", "Coherence", "Coherence & cohesion"],
  ["lexical", "Lexical", "Lexical resource"],
  ["grammar", "Grammar", "Grammatical range & accuracy"],
];

function WritingResult({ r, slug, css }: { r: Result; slug: string; css: string }) {
  const [tab, setTab] = useState<"1" | "2">("2");
  const rep: TaskReport | null = (tab === "1" ? r.feedback?.task1 : r.feedback?.task2) || null;
  const band = Number(r.band ?? 0);
  const verdict =
    band >= 7.5 ? "A strong pair of scripts. What is left is precision, not range."
    : band >= 6.5 ? "Solid. Most universities ask for 6.5 — the next half band is in the details below."
    : band >= 5.5 ? "The shape is there. Fix the grammar patterns listed and the band moves quickly."
    : "Early days. Work through the mistakes and the model answers, then sit it again.";
  const script = r.answers?.[tab] || "";

  return (
    <div className="wr">
      <style>{css}</style>
      <div className="wr-head"><Link href="/mock">← All tests</Link><span className="ttl">{r.title}</span></div>
      <div className={`wr-top ${bandTone(band)}`}>
        <div className="wr-band"><b>{band.toFixed(1)}</b><span>{bandWord(band)}</span></div>
        <div>
          <h2>Writing band {band.toFixed(1)}</h2>
          <p>{verdict} Task 1: {r.scores?.task1?.band?.toFixed(1) ?? "—"} · Task 2: {r.scores?.task2?.band?.toFixed(1) ?? "—"} (Task 2 counts double).
            {r.feedback?.examiner && <> Marked by <b>{r.feedback.examiner}</b>{r.feedback.examiner === "Flamona Free" ? " — Pro accounts are marked by Flamona Fast." : "."}</>}</p>
          <div className="wr-acts">
            <Link href={`/mock/writing/${slug}`} className="wr-btn">Sit it again</Link>
            <Link href="/mock/progress" className="wr-btn ghost">All my reports</Link>
            <Link href="/mock" className="wr-btn ghost">Another test</Link>
          </div>
        </div>
      </div>

      <div className="wr-tabs">
        <button className={tab === "1" ? "on" : ""} onClick={() => setTab("1")}>Task 1 · {r.scores?.task1?.band?.toFixed(1) ?? "—"}</button>
        <button className={tab === "2" ? "on" : ""} onClick={() => setTab("2")}>Task 2 · {r.scores?.task2?.band?.toFixed(1) ?? "—"}</button>
      </div>

      {rep ? (
        <>
          <div className="wr-grid">
            {CRIT.map(([k, short, long]) => {
              const c = rep.criteria?.[k] as Criterion | undefined;
              return (
                <div className="wr-crit" key={k} title={long}>
                  <span>{short}</span>
                  <b>{c ? Number(c.band).toFixed(1) : "—"}</b>
                  <p>{c?.summary}</p>
                </div>
              );
            })}
          </div>

          <div className="wr-sec">
            <h3>Examiner&apos;s comment</h3>
            <p style={{ lineHeight: 1.6 }}>{rep.examiner_comment} <em style={{ color: "var(--ink-3)" }}>({rep.word_count || wordCount(script)} words)</em></p>
          </div>

          {rep.top_mistakes?.length > 0 && (
            <div className="wr-sec">
              <h3>The sentences that cost you</h3>
              {rep.top_mistakes.map((m, i) => (
                <div className="wr-item" key={i}>
                  <div className="q">{m.quote}</div>
                  <div className="b">{m.corrected}</div>
                  <div className="w">{m.rule}</div>
                </div>
              ))}
            </div>
          )}

          {rep.upgrades?.length > 0 && (
            <div className="wr-sec">
              <h3>How a band 8 would write it</h3>
              {rep.upgrades.map((u, i) => (
                <div className="wr-item" key={i}>
                  <div style={{ color: "var(--ink-3)" }}>{u.wrote}</div>
                  <div className="b">{u.better}</div>
                  <div className="w">{u.why}</div>
                </div>
              ))}
            </div>
          )}

          {rep.next_steps?.length > 0 && (
            <div className="wr-sec">
              <h3>Next steps</h3>
              {rep.next_steps.map((s, i) => <div className="wr-item" key={i}>{s}</div>)}
            </div>
          )}

          {rep.model_answer && (
            <div className="wr-sec">
              <h3>Model answer</h3>
              <div className="wr-model">{rep.model_answer}</div>
            </div>
          )}

          <div className="wr-sec">
            <h3>Your script</h3>
            <div className="wr-script">{script || "(empty)"}</div>
          </div>
        </>
      ) : (
        <div className="wr-wait"><b>No report for this task</b>The examiner could not mark it. Sit the paper again.</div>
      )}
    </div>
  );
}
