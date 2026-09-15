"use client";
/* ============================================================
   Practice window — ported from the legacy task modal:
   Summary (AI-graded, free with a daily allowance) · Speaking retelling (same,
   with audio recording saved to the `retellings` bucket) ·
   Test (18 shared questions via article_tasks_api) ·
   Vocab test (over the words collected from this article).
   Split view docks the panel beside the article on desktop.
   ============================================================ */
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { say as pronounce } from "@/lib/tts";
import {
  Article, VocabEntry, EdgeResult, QuizQuestion, TaskKind, TaskScore, TaskRow,
  tasksApi, parseFb, wordCount,
} from "@/lib/articles";
import { Speaker as SpeakerI } from "@/components/Icons";

/* local icons (legacy tab icons) */
const PenI = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);
const MicI = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>
);
const QuizI = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
);
const BookI = ({ size = 13 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
);
const StopI = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
);
const SplitI = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><line x1="12" y1="4" x2="12" y2="20" /></svg>
);

const retFmt = (s: number) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");

function FbBlock({ good, improve }: { good?: string; improve?: string }) {
  if (!good && !improve) return null;
  return (
    <div>
      <div className="label mt-2.5 mb-1">AI feedback</div>
      {good && <div className="text-[13.5px] leading-relaxed" style={{ color: "var(--good)" }}>✓ {good}</div>}
      {improve && <div className="text-[13.5px] leading-relaxed text-ink-2 mt-1">→ {improve}</div>}
    </div>
  );
}
function resultNode(d: EdgeResult): React.ReactNode {
  if (d.cheated) {
    return (
      <div>
        <div className="font-semibold text-[14px]" style={{ color: "var(--bad)" }}>⚠ {d.reason || "AI-generated or copied content detected."} −{d.penalty} XP</div>
        <div className="text-[13.5px] text-ink-2 mt-1">Write it in your own words and try again — honest work earns XP.</div>
      </div>
    );
  }
  return (
    <div>
      <div className="font-semibold text-[14px]">
        Understanding: {d.understanding}% · +{d.xp} XP
        {d.awarded ? "" : <span className="text-ink-3 font-normal"> (XP already earned before)</span>}
      </div>
      <FbBlock good={d.good} improve={d.improve} />
    </div>
  );
}

type Tab = "sum" | "ret" | "quiz" | "vocab";

interface Props {
  article: Article;
  uid: string;
  /** kept for the caller's signature; the AI checks are open to everyone now */
  ai?: boolean;
  vocab: Record<string, VocabEntry>;
  open: boolean;
  split: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onSplitToggle: () => void;
  onTaskDone: (kind: TaskKind, score: number, xp: number) => void;
}

export default function PracticePanel({ article, uid, vocab, open, split, onClose, onMinimize, onSplitToggle, onTaskDone }: Props) {
  const v = useVocab();
  const [tab, setTab] = useState<Tab>("sum");
  const [upsell, setUpsell] = useState(false);
  const [limitMsg, setLimitMsg] = useState("");
  const [badges, setBadges] = useState<Partial<Record<TaskKind, TaskScore>>>({});

  /* --- summary --- */
  const [sumText, setSumText] = useState("");
  const [sumRes, setSumRes] = useState<React.ReactNode | null>(null);
  const [sumBusy, setSumBusy] = useState(false);

  /* --- retelling --- */
  const rec = useRef({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sr: null as any,
    on: false, secs: 0,
    int: null as ReturnType<typeof setInterval> | null,
    final: "",
    mediaRec: null as MediaRecorder | null,
    stream: null as MediaStream | null,
    chunks: [] as Blob[],
  });
  const [recOn, setRecOn] = useState(false);
  const [recSecs, setRecSecs] = useState(0);
  const [transcript, setTranscript] = useState("");
  const [retAudioUrl, setRetAudioUrl] = useState("");
  const [retRes, setRetRes] = useState<React.ReactNode | null>(null);
  const [retBusy, setRetBusy] = useState(false);

  /* --- quiz --- */
  const [quiz, setQuiz] = useState<QuizQuestion[] | null>(null);
  const quizForRef = useRef<string | null>(null);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizStatus, setQuizStatus] = useState("");
  const [answers, setAnswers] = useState<number[]>([]);
  const [quizDone, setQuizDone] = useState(false);
  const [correct, setCorrect] = useState<number[] | null>(null);
  const [quizRes, setQuizRes] = useState<React.ReactNode | null>(null);
  const [quizBusy, setQuizBusy] = useState(false);

  /* ---- prefill best results (article_tasks_api 'get') ---- */
  useEffect(() => {
    let alive = true;
    (async () => {
      const d = await tasksApi("get", { articleId: article.id });
      if (!alive || !d || !d.ok || !Array.isArray(d.tasks)) return;
      (d.tasks as TaskRow[]).forEach((t) => {
        const kind = t.kind as TaskKind;
        if (kind !== "summary" && kind !== "retelling" && kind !== "quiz") return;
        setBadges((b) => ({ ...b, [kind]: { score: t.score, xp: t.xp } }));
        if (kind === "quiz") return;
        const fb = parseFb(t.feedback || "");
        const best = (
          <div>
            <div className="font-semibold text-[14px]">Best: {t.score}% · +{t.xp} XP</div>
            <FbBlock good={fb.good} improve={fb.improve} />
          </div>
        );
        if (kind === "summary") {
          setSumText(t.text || "");
          if (t.feedback) setSumRes(best);
        } else {
          if (t.feedback) setRetRes(best);
          if (t.audio_path && hasSupabase) {
            supabase().storage.from("retellings").createSignedUrl(t.audio_path, 3600)
              .then((r: { data: { signedUrl: string } | null }) => {
                if (alive && r.data && r.data.signedUrl) setRetAudioUrl(r.data.signedUrl);
              })
              .catch(() => {});
          }
        }
      });
    })();
    return () => { alive = false; };
  }, [article.id]);

  /* stop recording on unmount */
  useEffect(() => () => { recStop(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* The AI checks are open to everyone now; a free learner has a day's allowance.
     'ai_locked' can still arrive from an older deployment — treat it the same way. */
  const lockedAi = (d: EdgeResult | null): boolean => {
    if (d && (d.error === "ai_daily_limit" || d.error === "ai_locked")) {
      setLimitMsg(String(d.message || "Bugungi bepul AI tekshiruvlari tugadi. Ertaga yana ochiladi."));
      setUpsell(true);
      return true;
    }
    return false;
  };

  const switchTab = (t: Tab) => {
    setTab(t);
    if (t === "quiz") void loadQuiz();
  };

  /* ---- summary submit ---- */
  const submitSummary = async () => {
    setSumBusy(true);
    const d = await tasksApi("submit_summary", { articleId: article.id, text: sumText });
    setSumBusy(false);
    if (lockedAi(d)) return;
    if (d && d.ok) {
      setSumRes(resultNode(d));
      if (d.cheated) {
        const cur = v.state.xp;
        v.addXp(-Math.min(20, cur));
      } else {
        setBadges((b) => ({ ...b, summary: { score: Number(d.understanding), xp: Number(d.xp) } }));
        onTaskDone("summary", Number(d.understanding), Number(d.xp));
        if (d.awarded) v.addXp(Number(d.xp));
      }
    } else {
      setSumRes(<div className="text-[13.5px] text-ink-2">{String((d && (d.message || d.detail)) || "Could not check. Try again.")}</div>);
    }
  };

  /* ---- retelling record / submit ---- */
  const recStop = () => {
    const r = rec.current;
    r.on = false;
    if (r.int) { clearInterval(r.int); r.int = null; }
    try { r.sr?.stop(); } catch {}
    try { if (r.mediaRec && r.mediaRec.state !== "inactive") r.mediaRec.stop(); } catch {}
    try { r.stream?.getTracks().forEach((t) => t.stop()); } catch {}
    r.mediaRec = null; r.stream = null;
    setRecOn(false);
    if (r.final.trim()) setTranscript(r.final.trim());
    if (r.chunks.length) {
      setRetAudioUrl((old) => {
        try { if (old.startsWith("blob:")) URL.revokeObjectURL(old); } catch {}
        return URL.createObjectURL(new Blob(r.chunks, { type: "audio/webm" }));
      });
    }
  };
  const recStart = async () => {
    const r = rec.current;
    if (r.on) { recStop(); return; }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { setRetRes(<div className="text-[13.5px] text-ink-2">Speech recognition is not supported in this browser — use Chrome.</div>); return; }
    const sr = new SR();
    sr.lang = "en-US"; sr.continuous = true; sr.interimResults = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sr.onresult = (e: any) => {
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) r.final += res[0].transcript + " ";
      }
    };
    sr.onend = () => { if (r.on) { try { sr.start(); } catch {} } };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    sr.onerror = (ev: any) => {
      if (ev.error === "not-allowed" || ev.error === "service-not-allowed") {
        recStop();
        setRetRes(<div className="text-[13.5px] text-ink-2">Microphone access was blocked. Allow the microphone and try again.</div>);
      }
    };
    try { sr.start(); } catch {}
    r.sr = sr;
    try {
      r.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      r.mediaRec = new MediaRecorder(r.stream, { audioBitsPerSecond: 32000 });
      r.mediaRec.ondataavailable = (e: BlobEvent) => { if (e.data && e.data.size) r.chunks.push(e.data); };
      r.mediaRec.start(1000);
    } catch { r.mediaRec = null; }
    r.on = true;
    setRecOn(true);
    setRetRes(null);
    setTranscript("");
    if (r.int) clearInterval(r.int);
    r.int = setInterval(() => { r.secs++; setRecSecs(r.secs); }, 1000);
  };
  const uploadAudio = async (): Promise<string> => {
    const r = rec.current;
    if (!r.chunks.length || !hasSupabase || !uid || uid === "anon") return "";
    try {
      const blob = new Blob(r.chunks, { type: "audio/webm" });
      const path = uid + "/" + article.id + "_" + Date.now() + ".webm";
      const { error } = await supabase().storage.from("retellings").upload(path, blob, { contentType: "audio/webm", upsert: true });
      if (error) { console.error("[retell audio]", error); return ""; }
      return path;
    } catch (e) { console.error("[retell audio]", e); return ""; }
  };
  const submitRetelling = async () => {
    recStop();
    setRetBusy(true);
    const audioPath = await uploadAudio();
    const d = await tasksApi("submit_retelling", {
      articleId: article.id,
      transcript: rec.current.final,
      seconds: rec.current.secs,
      audioPath,
    });
    setRetBusy(false);
    if (lockedAi(d)) return;
    if (d && d.ok) {
      setRetRes(resultNode(d));
      if (d.cheated) {
        const cur = v.state.xp;
        v.addXp(-Math.min(20, cur));
      } else {
        setBadges((b) => ({ ...b, retelling: { score: Number(d.understanding), xp: Number(d.xp) } }));
        onTaskDone("retelling", Number(d.understanding), Number(d.xp));
        if (d.awarded) v.addXp(Number(d.xp));
      }
    } else {
      setRetRes(<div className="text-[13.5px] text-ink-2">{String((d && (d.message || d.detail)) || "Could not check. Try again.")}</div>);
    }
  };

  /* ---- quiz ---- */
  const loadQuiz = async () => {
    if (quizLoading || (quiz && quizForRef.current === article.id)) return;
    setQuizLoading(true);
    setQuizDone(false); setCorrect(null); setQuizRes(null);
    setQuizStatus("Loading questions… (first time the AI creates all 18, ~20s)");
    const d = await tasksApi("quiz_get", { articleId: article.id });
    setQuizLoading(false);
    if (d && d.ok && Array.isArray(d.questions)) {
      const qs = d.questions as QuizQuestion[];
      setQuiz(qs);
      quizForRef.current = article.id;
      setAnswers(qs.map(() => -1));
      setQuizStatus("");
    } else {
      setQuiz(null);
      quizForRef.current = null;
      setQuizStatus(String((d && (d.message || d.detail)) || "Could not load the quiz. Close and try again."));
    }
  };
  const quizSubmit = async () => {
    if (!quiz || answers.some((a) => a < 0)) return;
    setQuizBusy(true);
    const d = await tasksApi("quiz_submit", { articleId: article.id, answers });
    setQuizBusy(false);
    if (d && d.ok && Array.isArray(d.correct)) {
      setQuizDone(true);
      setCorrect(d.correct as number[]);
      setQuizRes(
        <div className="font-semibold text-[14px]">
          Score: {d.right} / {d.total} points ({d.score}%) · +{d.xp} XP
          {d.awarded ? "" : <span className="text-ink-3 font-normal"> (XP already earned before)</span>}
        </div>
      );
      setBadges((b) => ({ ...b, quiz: { score: Number(d.score), xp: Number(d.xp) } }));
      onTaskDone("quiz", Number(d.score), Number(d.xp));
      if (d.awarded) v.addXp(Number(d.xp));
    } else {
      setQuizRes(<div className="text-[13.5px] text-ink-2">{String((d && (d.message || d.detail)) || "Could not check. Try again.")}</div>);
    }
  };
  const quizRetry = () => {
    setQuizDone(false);
    setCorrect(null);
    setQuizRes(null);
    if (quiz) setAnswers(quiz.map(() => -1));
  };

  if (!open) return null;

  const sumWords = wordCount(sumText);
  const QZ_SEC: Record<string, string> = { mcq: "Part 1 — Multiple choice", tf: "Part 2 — True or False", gap: "Part 3 — Fill in the blank" };
  let lastType = "";

  const tabs: { id: Tab; label: string; icon: React.ReactNode; kind?: TaskKind; dim?: boolean }[] = [
    { id: "sum", label: "Summary", icon: <PenI />, kind: "summary" },
    { id: "ret", label: "Speaking", icon: <MicI />, kind: "retelling" },
    { id: "quiz", label: "Test", icon: <QuizI />, kind: "quiz" },
    { id: "vocab", label: "Vocab test", icon: <BookI /> },
  ];

  return (
    <>
      <div
        className={split
          ? "fixed z-50 lg:z-30 inset-0 lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[min(460px,44vw)] flex items-center justify-center p-4 lg:p-0 bg-black/45 lg:bg-transparent"
          : "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"}
        style={{ backdropFilter: split ? undefined : "blur(4px)" }}
        onClick={(e) => { if (e.target === e.currentTarget) onMinimize(); }}
      >
        <div className={split
          ? "bg-surface w-[min(760px,96vw)] lg:w-full max-h-[92vh] lg:max-h-none lg:h-full overflow-y-auto rounded-2xl lg:rounded-none border border-line lg:border-0 lg:border-l p-5"
          : "bg-surface w-[min(760px,96vw)] max-h-[92vh] overflow-y-auto rounded-2xl border border-line p-5 shadow-lift"}>
          {/* head */}
          <div className="flex items-center gap-2 flex-wrap mb-4">
            <div className="flex gap-1.5 flex-wrap min-w-0">
              {tabs.map((t) => {
                const b = t.kind ? badges[t.kind] : undefined;
                return (
                  <button key={t.id} onClick={() => switchTab(t.id)}
                    title={t.dim ? `${t.label} is graded by AI` : undefined}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12.5px] font-semibold transition-colors ${tab === t.id ? "bg-ink text-inv border-ink" : "border-line-strong text-ink-2 hover:text-ink"} ${t.dim ? "opacity-60" : ""}`}>
                    {t.icon}{t.label}
                    {b && <span className="text-[10px] opacity-80 whitespace-nowrap">{b.score}% · +{b.xp} XP</span>}
                  </button>
                );
              })}
            </div>
            <div className="ml-auto flex gap-1.5 flex-none">
              <button onClick={onSplitToggle} aria-label="Split view" title="Split with article"
                className={`hidden lg:grid place-items-center w-8 h-8 rounded-lg border transition-colors ${split ? "bg-ink text-inv border-ink" : "border-line-strong text-ink-2 hover:text-ink"}`}>
                <SplitI />
              </button>
              <button onClick={onMinimize} aria-label="Minimize" title="Minimize"
                className="grid place-items-center w-8 h-8 rounded-lg border border-line-strong text-ink-2 hover:text-ink text-[18px] leading-none">−</button>
              <button onClick={onClose} aria-label="Close" title="Close"
                className="grid place-items-center w-8 h-8 rounded-lg border border-line-strong text-ink-2 hover:text-ink text-[13px]">✕</button>
            </div>
          </div>

          {/* ---- summary ---- */}
          {tab === "sum" && (
            <div>
              <p className="text-[13px] text-ink-2 leading-relaxed mb-2.5">Write what the article says in your own words. Aim for <b>100+ words</b>.</p>
              <textarea value={sumText} onChange={(e) => setSumText(e.target.value)} rows={7} placeholder="Write your summary here…"
                className="w-full rounded-xl border border-line-strong bg-paper p-3 text-[14px] outline-none focus:border-ink resize-y min-h-[130px]" />
              <div className="flex items-center gap-2.5 mt-2.5 flex-wrap">
                <span className="font-mono text-[12px] text-ink-3">{sumWords} words{sumWords < 100 ? " (aim for 100+)" : ""}</span>
                <button onClick={() => void submitSummary()} disabled={sumWords < 1 || sumBusy}
                  className="btn btn-primary btn-sm ml-auto disabled:opacity-45">{sumBusy ? "Checking…" : "Check with AI"}</button>
              </div>
              {sumRes && <div className="mt-3 pt-3 border-t border-dashed border-line-strong text-[13.5px] leading-relaxed">{sumRes}</div>}
            </div>
          )}

          {/* ---- speaking retelling ---- */}
          {tab === "ret" && (
            <div>
              <p className="text-[13px] text-ink-2 leading-relaxed mb-2.5">Retell the article aloud in English. Aim for <b>5 minutes</b>. Your voice is recorded and saved.</p>
              <div className="flex items-center gap-2.5 flex-wrap">
                <button onClick={() => void recStart()}
                  className={`btn btn-sm ${recOn ? "" : "btn-ghost"}`}
                  style={recOn ? { background: "var(--bad)", color: "#fff", borderColor: "var(--bad)" } : undefined}>
                  {recOn ? <><StopI /> Stop</> : <><MicI size={14} /> Start speaking</>}
                </button>
                <span className="font-mono text-[12px] text-ink-3">{retFmt(recSecs)} / 5:00</span>
              </div>
              {recOn && (
                <div className="flex items-center gap-2 mt-2.5 text-[12.5px] text-ink-2">
                  <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: "var(--bad)" }} />
                  Recording… speak freely, your transcript will appear when you stop.
                </div>
              )}
              {retAudioUrl && <audio className="w-full mt-2.5 h-10" src={retAudioUrl} controls preload="none" />}
              {transcript && (
                <div className="mt-2.5 text-[12.5px] text-ink-3 leading-relaxed max-h-[130px] overflow-y-auto border border-dashed border-line-strong rounded-lg px-3 py-2">
                  <b className="block label mb-1">Your transcript</b>{transcript}
                </div>
              )}
              <div className="flex mt-2.5">
                <button onClick={() => void submitRetelling()} disabled={wordCount(rec.current.final) < 1 || retBusy}
                  className="btn btn-primary btn-sm ml-auto disabled:opacity-45">{retBusy ? "Saving & checking…" : "Check with AI"}</button>
              </div>
              {retRes && <div className="mt-3 pt-3 border-t border-dashed border-line-strong text-[13.5px] leading-relaxed">{retRes}</div>}
            </div>
          )}

          {/* ---- quiz ---- */}
          {tab === "quiz" && (
            <div>
              <p className="text-[13px] text-ink-2 leading-relaxed mb-2.5">Answer the questions about the article. Everyone gets the same questions. 18 questions, 1 point each.</p>
              {quizStatus && <div className="font-mono text-[12px] text-ink-3 py-3">{quizStatus}</div>}
              {quiz && quiz.map((x, i) => {
                const head = x.type !== lastType && QZ_SEC[x.type] ? QZ_SEC[x.type] : null;
                lastType = x.type;
                return (
                  <div key={i}>
                    {head && <div className={`label pt-3 mb-2.5 ${i > 0 ? "mt-4 border-t border-line" : ""}`}>{head}</div>}
                    <div className="mb-4">
                      <div className="text-[14px] font-semibold leading-relaxed mb-2">{i + 1}. {x.q}</div>
                      {x.options.map((o, j) => {
                        const sel = answers[i] === j;
                        const isRight = quizDone && correct && correct[i] === j;
                        const isWrong = quizDone && correct && sel && correct[i] !== j;
                        return (
                          <label key={j}
                            className={`flex items-start gap-2.5 border rounded-xl px-3 py-2 mb-1.5 text-[13.5px] leading-relaxed cursor-pointer transition-colors
                              ${isRight ? "font-medium" : ""} ${sel && !quizDone ? "border-ink text-ink" : "border-line text-ink-2 hover:bg-paper-2"}`}
                            style={isRight ? { borderColor: "var(--good)", color: "var(--good)", background: "color-mix(in srgb, var(--good) 8%, transparent)" }
                              : isWrong ? { borderColor: "var(--bad)", color: "var(--bad)", background: "color-mix(in srgb, var(--bad) 8%, transparent)" } : undefined}>
                            <input type="radio" name={`qz${i}`} checked={sel} disabled={quizDone}
                              onChange={() => setAnswers((a) => a.map((av, ak) => (ak === i ? j : av)))}
                              className="mt-1" style={{ accentColor: "var(--ink)" }} />
                            <span>{o}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
              {quiz && !quizDone && (
                <div className="flex mt-1">
                  <button onClick={() => void quizSubmit()} disabled={quizBusy || answers.some((a) => a < 0)}
                    className="btn btn-primary btn-sm ml-auto disabled:opacity-45">{quizBusy ? "Checking…" : "Check answers"}</button>
                </div>
              )}
              {quizRes && (
                <div className="mt-3 pt-3 border-t border-dashed border-line-strong text-[13.5px] leading-relaxed">
                  {quizRes}
                  {quizDone && <div className="mt-2.5"><button onClick={quizRetry} className="btn btn-ghost btn-sm">Try again</button></div>}
                </div>
              )}
            </div>
          )}

          {/* ---- vocab test ---- */}
          {tab === "vocab" && (
            <VocabTest articleId={article.id} vocab={vocab} onXp={(n) => v.addXp(n)} />
          )}
        </div>
      </div>

      {/* the day's allowance is used up */}
      {upsell && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/45" style={{ backdropFilter: "blur(4px)" }}
          onClick={(e) => { if (e.target === e.currentTarget) setUpsell(false); }}>
          <div className="card max-w-[440px] w-full p-8 text-center shadow-lift">
            <div className="eyebrow justify-center"><span className="rule" />Flamona AI</div>
            <h2 className="font-display text-[24px] font-semibold mt-3">Bugungi tekshiruvlar tugadi</h2>
            <p className="text-[14px] text-ink-2 leading-relaxed mt-2.5 font-light">
              {limitMsg || "Bugungi bepul AI tekshiruvlari tugadi. Ertaga yana ochiladi."}
            </p>
            <p className="text-[12.5px] text-ink-3 leading-relaxed mt-3">
              Bepul qoladi: har bir maqola, audio, testlar, so'z ma'nolari — va har kuni yangi AI tekshiruvlari.
            </p>
            <div className="mt-5 flex gap-2.5 justify-center">
              <Link href="/pricing" className="btn btn-primary btn-sm">See the plans <span className="ar">→</span></Link>
              <button onClick={() => setUpsell(false)} className="btn btn-ghost btn-sm">Not now</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ============================================================
   Vocab test — Study-style test over the words collected from
   this article (ported; XP = correct count, once per mode,
   done-map kept under the legacy `vw_art_vt` key).
   ============================================================ */
interface VtWord { id: string; word: string; en: string; pos: string }
interface VtQ { w: VtWord; mode: "word" | "def" | "type"; opts?: VtWord[] }

const vtNorm = (x: string) => (x || "").trim().toLowerCase().replace(/[.,!?;:'"()]/g, "");
function vtShuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = b[i]; b[i] = b[j]; b[j] = t;
  }
  return b;
}
function vtDoneMap(): Record<string, Record<string, number>> {
  try { return JSON.parse(localStorage.getItem("vw_art_vt") || "{}"); } catch { return {}; }
}
function vtModeDone(articleId: string, m: string): boolean {
  return !!((vtDoneMap()[articleId] || {})[m]);
}
function vtMarkDone(articleId: string, m: string): void {
  const all = vtDoneMap();
  all[articleId] = all[articleId] || {};
  all[articleId][m] = 1;
  try { localStorage.setItem("vw_art_vt", JSON.stringify(all)); } catch {}
}
function vtBuildStage(mode: "word" | "def", words: VtWord[]): VtQ[] {
  const useEn = mode === "def";
  return vtShuffle(words).map((w) => {
    const seen: Record<string, number> = {};
    seen[useEn ? w.en : w.word] = 1;
    const distract: VtWord[] = [];
    const sh = vtShuffle(words);
    for (let k = 0; k < sh.length && distract.length < 3; k++) {
      const x = sh[k], key = useEn ? x.en : x.word;
      if (x.id === w.id || seen[key]) continue;
      seen[key] = 1;
      distract.push(x);
    }
    return { w, mode, opts: vtShuffle([w].concat(distract)) };
  });
}

function VocabTest({ articleId, vocab, onXp }: { articleId: string; vocab: Record<string, VocabEntry>; onXp: (n: number) => void }) {
  const [phase, setPhase] = useState<"intro" | "quiz" | "done">("intro");
  const [mode, setMode] = useState<"choose" | "type">("choose");
  const [stages, setStages] = useState<VtQ[][]>([]);
  const [si, setSi] = useState(0);
  const [qi, setQi] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [stageScore, setStageScore] = useState<number[]>([]);
  const [answered, setAnswered] = useState<{ chosen: string; ok: boolean } | null>(null);
  const [typeVal, setTypeVal] = useState("");
  const [typeDone, setTypeDone] = useState<{ ok: boolean } | null>(null);
  const [finalXp, setFinalXp] = useState(0);
  const [wasFirst, setWasFirst] = useState(true);

  const words: VtWord[] = Object.keys(vocab).map((k) => {
    const d = vocab[k];
    const sn = (Array.isArray(d.senses) && d.senses[0]) || { pos: d.pos, en: d.en, uz: d.uz };
    return { id: k, word: d.word, en: sn.en || sn.uz || "", pos: sn.pos || "" };
  }).filter((w) => w.word && w.en);

  const start = () => {
    let st: VtQ[][];
    if (mode === "choose") st = [vtBuildStage("word", words), vtBuildStage("def", words)];
    else st = [vtShuffle(words).map((w) => ({ w, mode: "type" as const }))];
    setStages(st);
    setSi(0); setQi(0); setCorrectCount(0); setStageScore(st.map(() => 0));
    setAnswered(null); setTypeVal(""); setTypeDone(null);
    setPhase("quiz");
  };

  const isLast = (total: number) => qi + 1 >= total && si + 1 >= stages.length;

  const finish = (finalCorrect: number) => {
    const first = !vtModeDone(articleId, mode);
    setWasFirst(first);
    let xp = 0;
    if (first && finalCorrect > 0) {
      xp = finalCorrect;
      vtMarkDone(articleId, mode);
      onXp(xp);
    }
    setFinalXp(xp);
    setPhase("done");
  };

  const nextQ = () => {
    let nsi = si, nqi = qi + 1;
    if (nqi >= stages[nsi].length) { nsi++; nqi = 0; }
    if (nsi >= stages.length) { finish(correctCount); return; }
    setSi(nsi); setQi(nqi);
    setAnswered(null); setTypeVal(""); setTypeDone(null);
  };

  /* ---- intro ---- */
  if (phase === "intro") {
    if (words.length < 3) {
      return (
        <div>
          <div className="label">Vocab test</div>
          <h2 className="font-display text-[22px] font-semibold mt-1.5 mb-2.5">Not enough words yet</h2>
          <p className="text-[13px] text-ink-2 leading-relaxed">
            Save at least <b>3 words</b> from this article (select a word and tap <b>Meaning</b>), then come back to test yourself.
            You have <b>{words.length}</b> so far.
          </p>
        </div>
      );
    }
    return (
      <div>
        <div className="label">Vocab test · {words.length} saved words</div>
        <h2 className="font-display text-[22px] font-semibold mt-1.5 mb-1.5">Prove you know them</h2>
        <p className="text-[13px] text-ink-2 leading-relaxed">Same rules as the Study test — choose a mode and answer every question.</p>
        <div className="grid gap-2.5 mt-4">
          {([
            { v: "choose" as const, ic: "◧", t: "Multiple choice", s: `Two stages · ${words.length * 2} questions` },
            { v: "type" as const, ic: "⌨", t: "Typing", s: `Spell each word · ${words.length} questions` },
          ]).map((m) => {
            const done = vtModeDone(articleId, m.v);
            return (
              <button key={m.v} onClick={() => setMode(m.v)}
                className={`flex items-center gap-3 text-left px-4 py-3 rounded-xl border transition-colors ${mode === m.v ? "border-ink shadow-[0_0_0_1px_var(--ink)]" : "border-line hover:border-line-strong"}`}>
                <span className="text-[19px] w-7 text-center flex-none">{m.ic}</span>
                <span>
                  <span className="block font-semibold text-[14px]">{m.t}{done && <span className="ml-1.5" style={{ color: "var(--good)" }}>✓</span>}</span>
                  <span className="block text-[12px] text-ink-3 mt-0.5">{m.s}</span>
                </span>
              </button>
            );
          })}
        </div>
        <button onClick={start} className="btn btn-primary mt-5">Start the test <span className="ar">→</span></button>
      </div>
    );
  }

  /* ---- results ---- */
  if (phase === "done") {
    const total = stages.reduce((a, st) => a + st.length, 0);
    const pct = total ? Math.round((correctCount / total) * 100) : 0;
    const n = words.length;
    const stageLine = stages.length > 1 ? `Stage 1: ${stageScore[0]}/${n} · Stage 2: ${stageScore[1]}/${n} · ` : "";
    return (
      <div className="text-center">
        <div className="label">Test complete</div>
        <div className="font-display text-[54px] font-semibold mt-2">{correctCount}<span className="text-[22px] text-ink-3">/{total}</span></div>
        <div className="text-[13.5px] text-ink-2 mt-1">{stageLine}{pct}%</div>
        <div className="text-[13.5px] text-ink-2 mt-1">
          {finalXp ? `+${finalXp} XP earned` : wasFirst ? "No XP this time" : "XP already earned for this mode"}
        </div>
        <button onClick={() => setPhase("intro")} className="btn btn-primary mt-5">Try another mode</button>
      </div>
    );
  }

  /* ---- question ---- */
  const stage = stages[si];
  const q = stage[qi];
  const total = stage.length;
  const hdr = (stages.length > 1 ? `Stage ${si + 1} / ${stages.length} · ` : "") + `Question ${qi + 1} / ${total}`;

  if (q.mode === "type") {
    const submitType = (reveal: boolean) => {
      if (typeDone) return;
      const ok = !reveal && vtNorm(typeVal) === vtNorm(q.w.word);
      if (ok) { setCorrectCount((c) => c + 1); setStageScore((s) => s.map((sv, k) => (k === si ? sv + 1 : sv))); }
      setTypeDone({ ok });
    };
    return (
      <div>
        <div className="font-mono text-[11px] text-ink-3 mb-2">{hdr}</div>
        <div className="meter mb-4"><i style={{ width: `${Math.round((qi / total) * 100)}%` }} /></div>
        <div className="font-display text-[21px] font-semibold leading-snug">{q.w.en}</div>
        <div className="text-[13px] text-ink-3 mt-1.5 mb-4">Type the word{q.w.pos ? ` · ${q.w.pos}` : ""}</div>
        <input value={typeVal} onChange={(e) => setTypeVal(e.target.value)} autoFocus disabled={!!typeDone}
          autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} placeholder="Type here…"
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (typeDone) nextQ(); else if (vtNorm(typeVal)) submitType(false); } }}
          className="w-full rounded-xl border px-4 py-3 text-[16px] outline-none bg-surface"
          style={{ borderColor: typeDone ? (typeDone.ok ? "var(--good)" : "var(--bad)") : "var(--line-strong)" }} />
        <div className="flex items-center justify-between gap-2.5 mt-4 min-h-[38px]">
          <span className="text-[13.5px] font-semibold" style={typeDone ? { color: typeDone.ok ? "var(--good)" : "var(--bad)" } : undefined}>
            {typeDone ? (typeDone.ok ? "Correct ✓" : `Answer: ${q.w.word}`) : ""}
          </span>
          <span className="flex gap-2">
            {!typeDone && <button onClick={() => submitType(true)} className="btn btn-ghost btn-sm">Show</button>}
            <button onClick={() => { if (typeDone) nextQ(); else if (vtNorm(typeVal)) submitType(false); }}
              className="btn btn-primary btn-sm">{typeDone ? (isLast(total) ? "See results" : "Next →") : "Check"}</button>
          </span>
        </div>
      </div>
    );
  }

  const isWordMode = q.mode === "word"; // prompt = meaning, options = words
  return (
    <div>
      <div className="font-mono text-[11px] text-ink-3 mb-2">{hdr}</div>
      <div className="meter mb-4"><i style={{ width: `${Math.round((qi / total) * 100)}%` }} /></div>
      {isWordMode ? (
        <>
          <div className="font-display text-[21px] font-semibold leading-snug">{q.w.en}</div>
          <div className="text-[13px] text-ink-3 mt-1.5 mb-4">Which word matches this meaning?</div>
        </>
      ) : (
        <>
          <div className="font-display text-[28px] font-semibold leading-snug flex items-center gap-2 flex-wrap">
            {q.w.word}
            <button className="speak" aria-label="Listen" onClick={() => pronounce(q.w.word)}><SpeakerI size={13} /></button>
          </div>
          <div className="text-[13px] text-ink-3 mt-1.5 mb-4">Choose the correct meaning</div>
        </>
      )}
      <div className="grid gap-2">
        {(q.opts || []).map((o) => {
          const isRight = answered && o.id === q.w.id;
          const isWrong = answered && o.id === answered.chosen && o.id !== q.w.id;
          const dim = answered && !isRight && !isWrong;
          return (
            <button key={o.id} disabled={!!answered}
              onClick={() => {
                if (answered) return;
                const ok = o.id === q.w.id;
                if (ok) { setCorrectCount((c) => c + 1); setStageScore((s) => s.map((sv, k) => (k === si ? sv + 1 : sv))); }
                setAnswered({ chosen: o.id, ok });
              }}
              className={`text-left px-4 py-3 rounded-xl border text-[14.5px] transition-colors ${isWordMode ? "font-semibold" : "font-medium text-[14px]"} ${dim ? "opacity-45" : ""} ${answered ? "" : "border-line hover:border-line-strong"}`}
              style={isRight ? { borderColor: "var(--good)", background: "color-mix(in srgb, var(--good) 8%, transparent)" }
                : isWrong ? { borderColor: "var(--bad)", background: "color-mix(in srgb, var(--bad) 7%, transparent)" } : undefined}>
              {isWordMode ? o.word : o.en}
            </button>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2.5 mt-4 min-h-[38px]">
        <span className="text-[13.5px] font-semibold" style={answered ? { color: answered.ok ? "var(--good)" : "var(--bad)" } : undefined}>
          {answered ? (answered.ok ? "Correct ✓" : `Answer: ${isWordMode ? q.w.word : q.w.en}`) : ""}
        </span>
        {answered && <button onClick={nextQ} className="btn btn-primary btn-sm">{isLast(total) ? "See results" : "Next →"}</button>}
      </div>
    </div>
  );
}
