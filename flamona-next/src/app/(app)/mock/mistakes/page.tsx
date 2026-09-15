"use client";
/* What keeps catching you.
   Every question type you have met, ordered worst first, with what the type
   actually asks and the one habit that fixes it. */
import { useEffect, useMemo, useState } from "react";
import Emoji3D from "@/components/mock/Emoji3D";
import Link from "next/link";
import { readingHistory, TYPE_LABEL, type HistoryRow, type QType } from "@/lib/reading";
import { listeningHistory, type HistoryRow as ListenRow } from "@/lib/listening-mock";

/* One honest sentence per type — what it tests, and the habit that helps. */
const ADVICE: Record<string, { asks: string; fix: string }> = {
  tfng: {
    asks: "Whether the passage states something, contradicts it, or is silent.",
    fix: "NOT GIVEN is not the same as 'I could not find it'. Before choosing FALSE, find the sentence that actually contradicts the statement. If you cannot point at it, the answer is NOT GIVEN.",
  },
  ynng: {
    asks: "Whether the writer holds a view, rejects it, or never says.",
    fix: "Look for the writer's own hedges — 'surely', 'it is hard to see how', 'unconvincing'. The facts in the passage are not the writer's opinion.",
  },
  mc: {
    asks: "Careful reading of one place in the passage.",
    fix: "Three of the four options usually contain real words from the passage arranged into something the passage never claims. Find the sentence first, then pick.",
  },
  mcm: {
    asks: "Several separate facts from one region of the passage.",
    fix: "Answer these last. Read the whole listed region once, tick everything that matches, and only then reduce to the number asked for.",
  },
  heading: {
    asks: "The main idea of a paragraph, not its details.",
    fix: "Read the paragraph's first and last sentences, then say it to yourself in five words before you look at the headings. Otherwise a heading containing a detail will pull you in.",
  },
  para: {
    asks: "Where a specific piece of information sits.",
    fix: "These are not in passage order, which is what makes them slow. Do them last, and scan for the concrete noun in the question rather than reading again.",
  },
  feature: {
    asks: "Which person, place or thing a statement belongs to.",
    fix: "Underline every name in the passage first. The letters often repeat, so do not assume each one is used once.",
  },
  sentence: {
    asks: "Exact words from the passage, in a limited number.",
    fix: "The words must be lifted from the passage unchanged. If your answer needs a word you invented, it is wrong. Check the grammar of the finished sentence.",
  },
  summary: {
    asks: "Following an argument through a paraphrase of it.",
    fix: "Read the whole summary before filling anything in — later gaps tell you where in the passage you are. Then check each answer's part of speech fits.",
  },
  table: {
    asks: "Locating facts arranged in a structure.",
    fix: "The table's columns follow the passage's own order. Use the row you can already answer to find where the others must be.",
  },
  short: {
    asks: "A direct answer, in the passage's own words.",
    fix: "Answer only what is asked, in as few words as allowed. Extra words that are not in the passage make a correct answer wrong.",
  },
};

const CSS = `
  .mkw { --sp: var(--ink); --li: var(--ink); --rd: var(--ink); --wr: var(--ink);
    --good: var(--ink-4); --warn: var(--ink-2); --bad: var(--ink); }
  .mkw { max-width: 980px; margin: 0 auto; padding: 40px 30px 90px; }
  .mkhead { padding-bottom: 4px; }
  .mkhead .k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .17em; text-transform: uppercase;
    color: var(--ink-3); display: flex; align-items: center; gap: 9px; }
  .mkhead .k .rule { width: 24px; height: 1px; background: var(--line-strong); }
  .mkhead h1 { font-family: var(--font-display); font-size: clamp(32px, 4.6vw, 50px); font-weight: 700;
    letter-spacing: -.032em; line-height: 1.02; margin-top: 11px; }
  .mkhead p { margin-top: 12px; color: var(--ink-2); font-weight: 300; font-size: 15.5px; line-height: 1.6; max-width: 60ch; }
  @media (max-width: 900px) { .mkw { padding: 26px 18px 80px; } }

  .ms-list { display: flex; flex-direction: column; gap: 10px; margin-top: 26px; }
  .ms-card { border: 1px solid var(--line); border-radius: 16px; background: var(--paper); padding: 20px 22px; }
  .ms-card { border-left: 3px solid var(--good); }
  .ms-card.mid { border-left-color: var(--warn); }
  .ms-card.weak { border-color: var(--bad); border-left-color: var(--bad); }
  .ms-top { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
  .ms-top b { font-family: var(--font-display); font-size: 19px; font-weight: 700; letter-spacing: -.018em; }
  .ms-pct { margin-left: auto; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); flex: none; }
  .ms-pct b { font-family: var(--font-display); font-size: 20px; color: var(--ink); letter-spacing: -.01em; }
  .ms-card.weak .ms-pct b { color: var(--bad); }
  .ms-tr { height: 7px; border-radius: 100px; background: color-mix(in srgb, var(--ink) 12%, transparent); overflow: hidden; margin-top: 13px; }
  .ms-tr i { display: block; height: 100%; background: var(--ink); border-radius: 100px; }
  .ms-card .ms-tr i { background: var(--good); }
  .ms-card.mid .ms-tr i { background: var(--warn); }
  .ms-card.weak .ms-tr i { background: var(--bad); }
  .ms-card .ms-pct b { color: var(--good); }
  .ms-card.mid .ms-pct b { color: var(--warn); }
  .ms-asks { margin-top: 13px; font-size: 13.5px; line-height: 1.6; color: var(--ink-2); font-weight: 300; }
  .ms-fix { margin-top: 11px; border-left: 2px solid var(--ink); padding-left: 14px; font-size: 14px; line-height: 1.65; color: var(--ink); }
  .ms-fix i { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase;
    color: var(--ink-4); font-style: normal; margin-bottom: 5px; }
  .ms-empty { border: 1px dashed var(--line-strong); border-radius: 15px; padding: 26px; color: var(--ink-3); font-size: 14px; }
  .ms-note { margin-top: 26px; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .05em; color: var(--ink-4); }
`;

export default function MockMistakes() {
  const [hist, setHist] = useState<HistoryRow[] | null>(null);
  const [lHist, setLHist] = useState<ListenRow[] | null>(null);
  useEffect(() => { void readingHistory(60).then(setHist);
    void listeningHistory(60).then(setLHist); }, []);

  /* every attempt folded into one running tally per type */
  const rows = useMemo(() => {
    const acc: Record<string, { right: number; total: number }> = {};
    /* a question type is a question type — losing marks on gap fill is the same
       weakness whether the words were read or heard */
    for (const h of [...(hist || []), ...(lHist || [])]) {
      for (const [t, b] of Object.entries(h.by_type || {})) {
        const cur = acc[t] || { right: 0, total: 0 };
        acc[t] = { right: cur.right + b.right, total: cur.total + b.total };
      }
    }
    return Object.entries(acc)
      .map(([t, b]) => ({ t, ...b, pct: b.total ? b.right / b.total : 0 }))
      .sort((a, b) => a.pct - b.pct);
  }, [hist, lHist]);

  const sat = (hist || []).length + (lHist || []).length;

  return (
    <div className="mkw">
      <style>{CSS}</style>
      <header className="mkhead">
        <div className="k"><span className="rule" />Mistakes</div>
        <h1><Emoji3D name="target" size={40} /> What keeps catching you.</h1>
        <p>
          Every question type you have met, worst first, counted across all {sat || "your"} paper{sat === 1 ? "" : "s"}.
          One type fixed is worth more than another paper sat.
        </p>
      </header>

      {hist === null ? (
        <div className="ms-empty" style={{ marginTop: 26 }}>Loading…</div>
      ) : rows.length === 0 ? (
        <div className="ms-empty" style={{ marginTop: 26 }}>
          Nothing to show yet. <Link href="/mock/reading" style={{ textDecoration: "underline" }}>Sit a Reading paper</Link> and
          this fills in with the types that actually catch you.
        </div>
      ) : (
        <>
          <div className="ms-list">
            {rows.map((r) => {
              const a = ADVICE[r.t];
              const pct = Math.round(r.pct * 100);
              return (
                <div className={`ms-card ${r.pct < 0.6 ? "weak" : r.pct < 0.8 ? "mid" : ""}`} key={r.t}>
                  <div className="ms-top">
                    <b>{TYPE_LABEL[r.t as QType] || r.t}</b>
                    <span className="ms-pct"><b>{pct}%</b> · {r.right}/{r.total}</span>
                  </div>
                  <div className="ms-tr"><i style={{ width: `${Math.max(2, pct)}%` }} /></div>
                  {a && (
                    <>
                      <div className="ms-asks">{a.asks}</div>
                      <div className="ms-fix"><i><Emoji3D name="bulb" size={13} /> The habit that fixes it</i>{a.fix}</div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
          <div className="ms-note">Counted across {sat} paper{sat === 1 ? "" : "s"} · reading only, for now</div>
        </>
      )}
    </div>
  );
}
