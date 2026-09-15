"use client";
/* Speaking sits on its own page already — this is the way in, and what
   the paper asks of you. */
import Link from "next/link";
import Emoji3D from "@/components/mock/Emoji3D";
import { sfx } from "@/lib/sfx";

const CSS = `
  .mkw { --sp: var(--ink); --li: var(--ink); --rd: var(--ink); --wr: var(--ink);
    --good: var(--ink); --warn: var(--ink-3); --bad: var(--ink-3); }
  .mkw { max-width: 980px; margin: 0 auto; padding: 40px 30px 90px; }
  .mkhead { padding-bottom: 4px; }
  .mkhead .k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .17em; text-transform: uppercase;
    color: var(--ink-3); display: flex; align-items: center; gap: 9px; }
  .mkhead .k .rule { width: 24px; height: 1px; background: var(--line-strong); }
  .mkhead h1 { font-family: var(--font-display); font-size: clamp(32px, 4.6vw, 50px); font-weight: 700;
    letter-spacing: -.032em; line-height: 1.02; margin-top: 11px; }
  .mkhead p { margin-top: 12px; color: var(--ink-2); font-weight: 300; font-size: 15.5px; line-height: 1.6; max-width: 60ch; }
  @media (max-width: 900px) { .mkw { padding: 26px 18px 80px; } }

  .sp-parts { display: flex; flex-direction: column; gap: 11px; margin-top: 26px; }
  .sp-part { display: flex; gap: 18px; border: 1px solid var(--line); border-radius: 16px; background: var(--paper); padding: 20px 22px; }
  .sp-part { border-left: 3px solid var(--sp); }
  .sp-part i { font-family: var(--font-display); font-size: 27px; font-weight: 700; font-style: normal; color: var(--sp);
    width: 34px; flex: none; line-height: 1; }
  .sp-part b { display: block; font-family: var(--font-display); font-size: 18px; font-weight: 700; letter-spacing: -.015em; }
  .sp-part p { margin-top: 5px; font-size: 13.5px; line-height: 1.6; color: var(--ink-2); font-weight: 300; }
  .sp-part span { display: block; margin-top: 7px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .09em;
    text-transform: uppercase; color: var(--ink-4); }
  .sp-cta { display: flex; gap: 9px; flex-wrap: wrap; margin-top: 26px; }
  .sp-btn { border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px; padding: 12px 22px;
    font-family: var(--font-sans); font-size: 14.5px; font-weight: 600; text-decoration: none; }
  .sp-btn.ghost { background: transparent; color: var(--ink); border-color: var(--line-strong); }
`;

export default function MockSpeaking() {
  return (
    <div className="mkw">
      <style>{CSS}</style>
      <header className="mkhead">
        <div className="k"><span className="rule" />Speaking</div>
        <h1><Emoji3D name="mic" size={40} /> The examiner is ready.</h1>
        <p>
          All three parts, spoken aloud, in one sitting. Flamona listens, keeps the transcript,
          and gives you a band with the corrections underneath — what you said, and what a
          higher band would have said instead.
        </p>
      </header>

      <div className="sp-parts">
        <div className="sp-part">
          <i>1</i>
          <div>
            <b>Introduction and interview</b>
            <p>Familiar questions about you: where you live, what you study, what you do at the weekend. The examiner is warming you up.</p>
            <span>4–5 minutes</span>
          </div>
        </div>
        <div className="sp-part">
          <i>2</i>
          <div>
            <b>The long turn</b>
            <p>A card with a topic and four things to cover. One minute to think, then you speak alone for up to two minutes.</p>
            <span>3–4 minutes</span>
          </div>
        </div>
        <div className="sp-part">
          <i>3</i>
          <div>
            <b>Discussion</b>
            <p>Abstract questions growing out of Part 2. This is where the higher bands are won or lost.</p>
            <span>4–5 minutes</span>
          </div>
        </div>
      </div>

      <div className="sp-cta">
        <Link href="/speaking?start=mock" className="sp-btn" onClick={() => sfx.tap()}>Start the mock →</Link>
        <Link href="/mock/progress" className="sp-btn ghost">Past attempts</Link>
      </div>
    </div>
  );
}
