"use client";
/* Sitting a Listening paper.

   The audio is the paper. It sits pinned at the top, the four sections are
   tabs beneath it, and the questions fill the room — there is no second pane
   to read from, so the whole width belongs to the answer sheet. The clock
   belongs to the server, as it does in Reading; nothing is marked here. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useParams } from "next/navigation";
import { sfx } from "@/lib/sfx";
import ReadingQuestion from "@/components/mock/ReadingQuestion";
import { TYPE_LABEL } from "@/lib/reading";
import {
  startTest, saveAnswers, submitTest, clockText, groupsFor,
  type Paper, type Result, type Question,
} from "@/lib/listening-mock";
import { bandTone, bandWord, BAND_CSS } from "@/lib/band";
import { EXAM_CSS } from "@/components/mock/examCss";
import { IELTS_SKIN } from "@/components/mock/ieltsSkin";
import ListeningRoom from "@/components/mock/ListeningRoom";

const CSS = BAND_CSS + EXAM_CSS + `
  /* ---- the audio bar: the one thing Reading does not have ---- */
  .ls-audio { flex: none; display: flex; align-items: center; gap: 14px;
    padding: 11px 20px; background: var(--paper-2); border-bottom: 1px solid var(--line); }
  .ls-play { width: 42px; height: 42px; flex: none; border-radius: 50%; border: 1.5px solid var(--ink);
    background: var(--ink); color: var(--inv); font-size: 15px; cursor: pointer; display: grid; place-items: center; }
  .ls-play:disabled { opacity: .45; cursor: default; }
  .ls-time { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); flex: none;
    font-variant-numeric: tabular-nums; }
  .ls-track { flex: 1; height: 6px; border-radius: 100px; background: color-mix(in srgb, var(--ink) 12%, transparent);
    overflow: hidden; min-width: 60px; }
  .ls-track i { display: block; height: 100%; background: var(--ink); }
  .ls-rate { display: flex; gap: 3px; flex: none; }
  .ls-rate button { border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-3);
    border-radius: 8px; padding: 5px 8px; font-family: var(--font-mono); font-size: 10.5px; cursor: pointer; }
  .ls-rate button.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ls-hint { font-family: var(--font-mono); font-size: 9px; letter-spacing: .08em; text-transform: uppercase;
    color: var(--ink-4); flex: none; }
  @media (max-width: 780px) { .ls-hint, .ls-rate { display: none; } }

  /* one column of questions rather than two panes */
  .ls-body { flex: 1; min-height: 0; overflow-y: auto; background: var(--paper); }
  .ls-inner { max-width: 780px; margin: 0 auto; padding: 26px 24px 40px; }
  .ls-sec { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase;
    color: var(--ink-4); }
  .ls-sec b { color: var(--ink); }
  .ls-secname { font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -.024em; margin-top: 5px; }
  .ls-blurb { margin-top: 6px; font-size: 13.5px; color: var(--ink-3); font-weight: 300; margin-bottom: 22px; }

  /* the transcript, released only once the paper is marked */
  .ls-tr { margin-top: 14px; }
  .ls-tr h4 { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase;
    color: var(--ink-4); margin-bottom: 10px; }
  .ls-tr p { font-size: 14px; line-height: 1.7; color: var(--ink-2); font-weight: 300; margin-bottom: 7px; }
`;

export default function ListeningPlayer() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || "");

  const [paper, setPaper] = useState<Paper | null>(null);
  /** one part on its own (?part=2): where the recording starts and stops */
  const [part, setPart] = useState<string | null>(null);
  const [clip, setClip] = useState<{ from: number; to: number } | null>(null);
  const [attempt, setAttempt] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [tab, setTab] = useState("1");
  const [left, setLeft] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [handing, setHanding] = useState(false);

  /* audio */
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const [dur, setDur] = useState(0);
  const [rate, setRate] = useState(1);

  const router = useRouter();
  const dirty = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  /* ---- open the paper ---- */
  useEffect(() => {
    if (!slug) return;
    let alive = true;
    void (async () => {
      const want = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("part") : null;
      const wantPart = want && /^[1-4]$/.test(want) ? want : null;
      const r = await startTest(slug, wantPart);
      if (!alive) return;
      if (!r.ok || !r.test) { setErr(r.error || "not_found"); return; }
      setPaper(r.test);
      setPart(r.part ?? wantPart);
      if (r.part && r.audio_from != null && r.audio_to != null) setClip({ from: Number(r.audio_from), to: Number(r.audio_to) });
      if (wantPart) setTab(wantPart);
      setAttempt(String(r.attempt || ""));
      setAnswers((r.answers as Record<string, string>) || {});
      const ends = Date.parse(String(r.deadline));
      const now = Date.parse(String(r.now));
      setLeft(Math.max(0, (ends - now) / 1000));
    })();
    return () => { alive = false; };
  }, [slug]);

  /* ---- the clock, counted down from the server's own reading ---- */
  useEffect(() => {
    if (!paper || result) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [paper, result]);

  /* ---- answers go up every few seconds, not on every keystroke ---- */
  useEffect(() => {
    if (!attempt || result) return;
    const id = setInterval(() => {
      if (!dirty.current) return;
      dirty.current = false;
      void saveAnswers(attempt, answersRef.current);
    }, 5000);
    return () => clearInterval(id);
  }, [attempt, result]);

  /* the exam room owns the window while a paper is being sat */
  useEffect(() => {
    if (result) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [result]);

  const hand = useCallback(async () => {
    if (!attempt || handing) return;
    setHanding(true);
    try { audio.current?.pause(); } catch { /* already stopped */ }
    const r = await submitTest(attempt, answersRef.current);
    setHanding(false);
    if (!r.ok) { setErr(r.error || "failed"); return; }
    setResult(r);
    setConfirming(false);
    sfx.pop();
    window.scrollTo({ top: 0 });
  }, [attempt, handing]);

  /* time runs out and the paper goes in as it stands */
  useEffect(() => {
    if (!paper || result || left > 0) return;
    void hand();
  }, [left, paper, result, hand]);

  const set = (n: number, v: string) => {
    setAnswers((a) => ({ ...a, [String(n)]: v }));
    dirty.current = true;
  };

  const shown = result?.questions || paper?.questions || [];
  const sections = result?.sections || paper?.sections || [];
  const section = sections.find((s) => String(s.n) === tab);
  const groups = useMemo(() => groupsFor(shown as Question[], tab), [shown, tab]);
  const done = useMemo(
    () => Object.entries(answers).filter(([, v]) => String(v || "").trim() !== "").length,
    [answers],
  );

  /* ---- audio wiring ---- */
  useEffect(() => {
    const el = audio.current;
    if (!el) return;
    const onT = () => setAt(el.currentTime);
    const onD = () => setDur(el.duration || 0);
    const onP = () => setPlaying(true);
    const onS = () => setPlaying(false);
    el.addEventListener("timeupdate", onT);
    el.addEventListener("loadedmetadata", onD);
    el.addEventListener("play", onP);
    el.addEventListener("pause", onS);
    el.addEventListener("ended", onS);
    return () => {
      el.removeEventListener("timeupdate", onT);
      el.removeEventListener("loadedmetadata", onD);
      el.removeEventListener("play", onP);
      el.removeEventListener("pause", onS);
      el.removeEventListener("ended", onS);
    };
  }, [paper]);

  useEffect(() => { if (audio.current) audio.current.playbackRate = rate; }, [rate]);

  if (err) {
    return (
      <div className="rd done">
        <style>{CSS}</style>
        <div className="rr-head">
          <Link href="/mock/listening" className="bk">← The papers</Link>
        </div>
        <div className="rr-wrap">
          <div className="rd-note">
            {err === "not_found" ? "That paper is not available." : "Something went wrong opening this paper."}
          </div>
        </div>
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="rd done">
        <style>{CSS}</style>
        <div className="rr-wrap"><div className="rd-note">Opening the paper…</div></div>
      </div>
    );
  }

  if (!result) {
    return (
      <>
        <style>{CSS}{IELTS_SKIN}</style>
        <ListeningRoom
          paper={paper}
          answers={answers}
          setAnswers={(fn) => { setAnswers(fn); dirty.current = true; }}
          left={left}
          onHand={() => void hand()}
          handing={handing}
          onExit={() => router.push("/mock")}
          clip={clip}
        />
      </>
    );
  }

  return <ListeningResult r={result} slug={slug} tab={tab} setTab={setTab} part={part} />;
}

/* ---------------- the marked paper ---------------- */

function ListeningResult({ r, slug, tab, setTab, part: sat }: {
  r: Result; slug: string; tab: string; setTab: (t: string) => void; part: string | null;
}) {
  const total = Number(r.total ?? 40);
  const partial = !!(r.part ?? sat);
  const partN = r.part ?? sat;
  const qs = (r.questions || []) as Question[];
  const groups = useMemo(() => groupsFor(qs, tab), [qs, tab]);
  const sections = r.sections || [];
  const part = (r.transcript || []).find((t) => String(t.n) === tab);

  const types = Object.entries(r.by_type || {}).sort((a, b) =>
    (a[1].right / a[1].total) - (b[1].right / b[1].total));

  const band = Number(r.band ?? 0);
  const verdict =
    band >= 8 ? "Very strong. You are hearing detail most candidates miss."
    : band >= 7 ? "A strong paper. What is left is the spelling and the plurals."
    : band >= 6 ? "Solid. Section 4 is usually where the next marks are."
    : band >= 5 ? "The shape is there. Work on the types below and this moves quickly."
    : "Early days. Section 1 and 2 are the ones to secure first.";

  return (
    <div className="rd done">
      <style>{CSS}</style>
      <div className="rr-head">
        <Link href="/mock/listening" className="bk">← The papers</Link>
        <span className="ttl">{r.title}</span>
      </div>
      <div className="rr-wrap">
        <div className="rr-top">
          <div className={`rr-band ${bandTone(band)}`}>
            <b>{band.toFixed(1)}</b>
            <span>{bandWord(band)}</span>
          </div>
          <div className="rr-r">
            <h2>{r.raw} out of {total} correct{partial ? ` · Part ${partN}` : ""}</h2>
            <p>{partial ? `One part only — the band is an estimate, as if the whole paper went this way. ${verdict}` : verdict}</p>
            <div className="rr-acts">
              <Link href="/mock" className="rr-btn">Another paper</Link>
              <Link href={partial ? `/mock/listening/${slug}?part=${partN}` : `/mock/listening/${slug}`} className="rr-btn ghost">{partial ? "Sit this part again" : "Sit this one again"}</Link>
              {partial && <Link href={`/mock/listening/${slug}`} className="rr-btn ghost">Sit the whole paper</Link>}
              <Link href="/mock/mistakes" className="rr-btn ghost">What keeps catching me</Link>
            </div>
          </div>
        </div>

        {types.length > 0 && (
          <>
            <div className="rr-sec"><h3>By question type</h3></div>
            <div className="rr-bars">
              {types.map(([t, b]) => (
                <div className="rr-bar" key={t}>
                  <span className="nm">{TYPE_LABEL[t as keyof typeof TYPE_LABEL] || t}</span>
                  <span className="tr"><i style={{ width: `${Math.round((b.right / b.total) * 100)}%` }} /></span>
                  <span className="vl">{b.right}/{b.total}</span>
                </div>
              ))}
            </div>
          </>
        )}

        <div className="rr-sec">
          <h3>Every answer</h3>
          <div className="rd-tabs">
            {sections.map((s) => (
              <button key={s.n} className={tab === String(s.n) ? "on" : ""} onClick={() => setTab(String(s.n))}>
                Section {s.n}
              </button>
            ))}
          </div>
        </div>

        <div className="ls-inner" style={{ padding: 0 }}>
          {groups.map((g) => (
            <div className="rd-grp" key={g.key}>
              <h3>{g.group}</h3>
              <div className="kind">{TYPE_LABEL[g.type]}</div>
              {g.items.map((q) => (
                <ReadingQuestion
                  key={q.n}
                  q={q}
                  value={r.answers?.[String(q.n)] || ""}
                  marked
                  correct={!!r.marks?.[String(q.n)]}
                  answer={q.answer}
                />
              ))}
            </div>
          ))}

          {part && (
            <div className="ls-tr">
              <h4>Transcript · Section {tab}</h4>
              {part.lines.map((ln, i) => <p key={i}>{ln}</p>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
