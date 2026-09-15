"use client";
/* Sitting a Reading paper.
   The passage on the left, its questions on the right, a clock that belongs
   to the server, and a palette showing which numbers are still blank. Nothing
   is marked here: the answers go up, the marks come back. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useParams } from "next/navigation";
import { sfx } from "@/lib/sfx";
import ReadingQuestion from "@/components/mock/ReadingQuestion";
import PassagePane, { type Mark, type HeadingSlot } from "@/components/mock/PassagePane";
import {
  startTest, saveAnswers, submitTest, clockText, groupsFor, TYPE_LABEL,
  headingPara, headingList,
  type Paper, type Result, type Question,
} from "@/lib/reading";
import { bandTone, bandWord, BAND_CSS } from "@/lib/band";
import { EXAM_CSS } from "@/components/mock/examCss";
import { IELTS_SKIN } from "@/components/mock/ieltsSkin";
import ReadingRoom from "@/components/mock/ReadingRoom";

const CSS = BAND_CSS + EXAM_CSS;

export default function ReadingPlayer() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || "");

  const [paper, setPaper] = useState<Paper | null>(null);
  /** one passage on its own (?part=2), or null for the whole paper */
  const [part, setPart] = useState<string | null>(null);
  const [attempt, setAttempt] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [left, setLeft] = useState<number | null>(null);
  const [tab, setTab] = useState("1");
  const [result, setResult] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [confirming, setConfirming] = useState(false);
  /* the three things a candidate actually uses on the real screen */
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [marks, setMarks] = useState<Record<string, Mark[]>>({});
  /* the heading picked up by tapping, for touch screens where drag never fires */
  const [picked, setPicked] = useState("");
  const [font, setFont] = useState(16);
  const [split, setSplit] = useState(50);
  const router = useRouter();
  const dragging = useRef(false);

  const dirty = useRef(false);
  const submitted = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  /* sit down */
  useEffect(() => {
    let alive = true;
    const want = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("part") : null;
    const wantPart = want && /^[1-4]$/.test(want) ? want : null;
    void startTest(slug, wantPart).then((r) => {
      if (!alive) return;
      if (!r.ok || !r.test) { setErr(r.error === "bad_part" ? "That passage does not exist in this paper." : (r.error || "Could not open this paper.")); return; }
      setPaper(r.test);
      setPart(r.part ?? wantPart);
      if (wantPart) setTab(wantPart);
      setAttempt(r.attempt || "");
      setAnswers(r.answers || {});
      const secs = (new Date(r.deadline || "").getTime() - new Date(r.now || "").getTime()) / 1000;
      setLeft(Math.max(0, Math.round(secs)));
    });
    return () => { alive = false; };
  }, [slug]);

  /* the clock counts down from what the server said, so a slow device or a
     reloaded tab cannot gain time */
  useEffect(() => {
    if (left === null || result) return;
    if (left <= 0) return;
    const t = setInterval(() => setLeft((x) => (x === null ? null : Math.max(0, x - 1))), 1000);
    return () => clearInterval(t);
  }, [left === null, result]);   // eslint-disable-line react-hooks/exhaustive-deps

  const hand = useCallback(async () => {
    if (!attempt || submitted.current) return;
    submitted.current = true;
    setBusy(true);
    const r = await submitTest(attempt, answersRef.current);
    setBusy(false);
    if (!r.ok) { setErr(r.error || "Could not hand this in."); submitted.current = false; return; }
    sfx.win();
    setResult(r);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [attempt]);

  /* time up hands the paper in by itself */
  useEffect(() => {
    if (left === 0 && paper && !result && !submitted.current) void hand();
  }, [left, paper, result, hand]);

  /* autosave every few seconds, and once more on the way out */
  useEffect(() => {
    if (!attempt || result) return;
    const t = setInterval(() => {
      if (!dirty.current) return;
      dirty.current = false;
      void saveAnswers(attempt, answersRef.current);
    }, 4000);
    return () => clearInterval(t);
  }, [attempt, result]);

  useEffect(() => {
    if (!attempt || result) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [attempt, result]);

  /* while the overlay is up, nothing behind it should scroll */
  useEffect(() => {
    if (result) return;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, [result]);

  /* the divider between passage and questions, dragged with the mouse */
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (!dragging.current) return;
      const pct = (e.clientX / window.innerWidth) * 100;
      setSplit(Math.min(72, Math.max(28, pct)));
    };
    const up = () => { dragging.current = false; document.body.style.userSelect = ""; };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  }, []);

  const set = (n: number, v: string) => {
    setAnswers((a) => ({ ...a, [String(n)]: v }));
    dirty.current = true;
  };

  const done = useMemo(
    () => Object.entries(answers).filter(([, v]) => String(v || "").trim() !== "").length,
    [answers],
  );

  const shown = result?.questions || paper?.questions || [];
  const passages = result?.passages || paper?.passages || [];
  const passage = passages.find((p) => String(p.n) === tab);
  const groups = useMemo(() => groupsFor(shown as Question[], tab), [shown, tab]);
  const paraLabels = passage?.paras.map((p) => p.label) || [];

  /* Matching headings is not a multiple choice: on the real paper the headings
     are dragged out of the list and dropped into a numbered box above the
     paragraph. Everything that box needs is worked out here, so the passage
     pane only has to draw it. */
  const headGroup = useMemo(() => groups.find((g) => g.type === "heading"), [groups]);
  const headings = useMemo(() => headingList(headGroup?.options), [headGroup]);
  const headText = useCallback(
    (v: string) => headings.find(([num]) => num === v)?.[1] || "",
    [headings],
  );
  const slots: HeadingSlot[] = useMemo(() => {
    if (!headGroup) return [];
    return headGroup.items
      .map((q) => {
        const para = headingPara(q);
        if (!para) return null;
        const v = String(answers[String(q.n)] || "").trim().toLowerCase();
        return { para, n: q.n, value: v, text: headText(v) } as HeadingSlot;
      })
      .filter(Boolean) as HeadingSlot[];
  }, [headGroup, answers, headText]);
  /* a heading already placed cannot be placed twice */
  const usedHeads = useMemo(() => new Set(slots.map((s) => s.value).filter(Boolean)), [slots]);
  const place = useCallback((n: number, v: string) => {
    setAnswers((a) => {
      const next = { ...a };
      /* dropping a heading takes it away from wherever it was */
      for (const k of Object.keys(next)) {
        if (String(next[k] || "").toLowerCase() === v.toLowerCase()) next[k] = "";
      }
      next[String(n)] = v.toLowerCase();
      return next;
    });
    dirty.current = true;
    setPicked("");
    sfx.tap();
  }, []);
  const clearSlot = useCallback((n: number) => {
    setAnswers((a) => ({ ...a, [String(n)]: "" }));
    dirty.current = true;
  }, []);

  if (err) {
    return (
      <div className="rd done">
        <style>{CSS}</style>
        <div className="rr-head">
          <Link href="/mock/reading" className="bk">← The papers</Link>
        </div>
        <div className="rr-wrap">
          <header className="mkhead"><div className="k"><span className="rule" />Reading</div><h1>Not available</h1><p>{err}</p></header>
          <div className="rr-acts"><Link href="/mock/reading" className="rr-btn ghost">Back to the papers</Link></div>
        </div>
      </div>
    );
  }

  if (!paper) {
    return (
      <div className="rd done">
        <style>{CSS}</style>
        <div className="rr-head"><Link href="/mock/reading" className="bk">← The papers</Link></div>
        <div className="rr-wrap"><div className="rd-note">Opening the paper…</div></div>
      </div>
    );
  }

  /* While a paper is being sat the room takes the whole window and wears the
     exam's own skin. Afterwards the marked paper comes back to Flamona. */
  if (!result) {
    return (
      <>
        <style>{CSS}{IELTS_SKIN}</style>
        <ReadingRoom
          paper={paper}
          answers={answers}
          setAnswers={(fn) => { setAnswers(fn); dirty.current = true; }}
          left={left ?? 0}
          onHand={() => void hand()}
          handing={busy}
          onExit={() => router.push("/mock")}
        />
      </>
    );
  }

  return (
    <div className="rd done">
      <style>{CSS}</style>
      <ReadingResult r={result} slug={slug} tab={tab} setTab={setTab} part={part} />
    </div>
  );
}

/* ---------------- the marked paper ---------------- */

function ReadingResult({ r, slug, tab, setTab, part }: {
  r: Result; slug: string; tab: string; setTab: (t: string) => void; part: string | null;
}) {
  const total = Number(r.total ?? 40);
  const partial = !!(r.part ?? part);
  const qs = (r.questions || []) as Question[];
  const groups = useMemo(() => groupsFor(qs, tab), [qs, tab]);
  const passage = (r.passages || []).find((p) => String(p.n) === tab);
  const paraLabels = passage?.paras.map((p) => p.label) || [];

  /* the marked paper keeps the headings where they were dropped, with the
     right answer written beside any that went in the wrong box */
  const slots: HeadingSlot[] = useMemo(() => {
    const g = groups.find((x) => x.type === "heading");
    if (!g) return [];
    const list = headingList(g.options);
    const txt = (v: string) => list.find(([num]) => num === v)?.[1] || "";
    return g.items
      .map((q) => {
        const para = headingPara(q);
        if (!para) return null;
        const v = String(r.answers?.[String(q.n)] || "").trim().toLowerCase();
        const key = String(q.answer || "").trim().toLowerCase();
        return {
          para, n: q.n, value: v, text: txt(v),
          marked: true, correct: !!r.marks?.[String(q.n)],
          answer: key, answerText: txt(key),
        } as HeadingSlot;
      })
      .filter(Boolean) as HeadingSlot[];
  }, [groups, r]);

  const types = Object.entries(r.by_type || {}).sort((a, b) =>
    (a[1].right / a[1].total) - (b[1].right / b[1].total));

  const band = Number(r.band ?? 0);
  const verdict =
    band >= 8 ? "Very strong. You are reading at the top of the scale."
    : band >= 7 ? "A strong paper. The gap now is in the details, not the gist."
    : band >= 6 ? "Solid. Most universities ask for 6.0 to 6.5, so you are close."
    : band >= 5 ? "The shape is there. Work on the types below and this moves quickly."
    : "Early days. Start with the passage-one types and build from there.";

  return (
    <>
      <div className="rr-head">
        <Link href="/mock/reading" className="bk">← The papers</Link>
        <span className="ttl">{r.title}</span>
      </div>
      <div className="rr-wrap">
      <div className="rr-top">
        <div className={`rr-band ${bandTone(band)}`}>
          <b>{band.toFixed(1)}</b>
          <span>{bandWord(band)}</span>
        </div>
        <div className="rr-r">
          <h2>{r.raw} out of {total} correct{partial ? ` · Passage ${r.part ?? part}` : ""}</h2>
          <p>{partial ? `One passage only — the band is an estimate, as if the whole paper went this way. ${verdict}` : verdict}</p>
          <div className="rr-acts">
            <Link href="/mock" className="rr-btn">Another paper</Link>
            <Link href={partial ? `/mock/reading/${slug}?part=${r.part ?? part}` : `/mock/reading/${slug}`} className="rr-btn ghost">{partial ? "Sit this passage again" : "Sit this one again"}</Link>
            {partial && <Link href={`/mock/reading/${slug}`} className="rr-btn ghost">Sit the whole paper</Link>}
            <Link href="/mock/mistakes" className="rr-btn ghost">What keeps catching me</Link>
          </div>
        </div>
      </div>

      <div className="rr-sec"><h3>By passage</h3></div>
      <div className="rr-bars">
        {Object.entries(r.by_passage || {}).sort().map(([n, b]) => (
          <div className="rr-bar" key={n}>
            <span className="nm">Passage {n}</span>
            <span className="tr"><i style={{ width: `${Math.round((b.right / b.total) * 100)}%` }} /></span>
            <span className="vl">{b.right}/{b.total}</span>
          </div>
        ))}
      </div>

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

      <div className="rr-sec">
        <h3>Every answer</h3>
        <div className="rd-tabs">
          {(r.passages || []).map((p) => (
            <button key={p.n} className={tab === p.n ? "on" : ""} onClick={() => { sfx.tap(); setTab(p.n); }}>
              Passage {p.n}
            </button>
          ))}
        </div>
      </div>

      <div className="rd-split">
        <PassagePane passage={passage} marks={[]} onMarks={() => {}} font={16} locked slots={slots} />
        <section className="rd-pane">
          {groups.map((g) => (
            <div className="rd-grp" key={g.key}>
              <h3>{g.group}</h3>
              <div className="kind">{TYPE_LABEL[g.type]}</div>
              {g.type === "heading" ? (
                <div className="rd-heads-tip" style={{ marginTop: 10 }}>
                  Your headings are shown in the passage, above the paragraph you put them on.
                </div>
              ) : g.items.map((q) => (
                <ReadingQuestion
                  key={q.n}
                  q={q}
                  value={r.answers?.[String(q.n)] || ""}
                  marked
                  correct={!!r.marks?.[String(q.n)]}
                  answer={q.answer}
                  paraLabels={paraLabels}
                />
              ))}
            </div>
          ))}
        </section>
      </div>
      </div>
    </>
  );
}
