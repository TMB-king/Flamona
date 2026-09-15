"use client";
/* Growth — is the band actually moving?
   A plain line of every paper in the order it was sat. Two points is not a
   trend and the page says so rather than drawing a confident slope. */
import { useEffect, useMemo, useState } from "react";
import Emoji3D from "@/components/mock/Emoji3D";
import Link from "next/link";
import { readingHistory, type HistoryRow } from "@/lib/reading";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { goalDetailLabel, type OnboardingRow } from "@/lib/dashboard";
import { bandTone, BAND_CSS } from "@/lib/band";

const CSS = BAND_CSS + `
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

  .gw-chart { border: 1px solid var(--line); border-radius: 18px; background: var(--paper); padding: 24px 26px; margin-top: 26px; }
  .gw-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
  .gw-legend { display: flex; gap: 18px; flex-wrap: wrap; margin-top: 16px; font-family: var(--font-mono);
    font-size: 10px; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-4); }
  .gw-legend span { display: flex; align-items: center; gap: 7px; }
  .gw-legend i { width: 16px; height: 2px; background: var(--ink); display: block; }
  .gw-legend i.goal { background: transparent; border-top: 2px dashed var(--goal); }
  .gw-chart { --goal: var(--ink-3); }
  .gw-strip { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 14px; }
  .gw-stat { flex: 1 1 140px; border: 1px solid var(--line); border-radius: 14px; padding: 16px 18px; background: var(--paper); }
  .gw-stat.tone { border-color: var(--bd); background: var(--bd-soft); }
  .gw-stat.tone b { color: var(--bd); }
  .gw-stat b { display: block; font-family: var(--font-display); font-size: 28px; font-weight: 700; line-height: 1; letter-spacing: -.02em; }
  .gw-stat span { display: block; margin-top: 7px; font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em;
    text-transform: uppercase; color: var(--ink-3); }
  .gw-say { margin-top: 22px; border-left: 2px solid var(--ink); padding-left: 15px; font-size: 15px; line-height: 1.65; color: var(--ink); }
  .gw-stat.goal { border-color: var(--goal); }
  .gw-stat.goal b { color: var(--goal); }
  .gw-goalic { position: absolute; top: 13px; right: 13px; opacity: .9; }
  .gw-stat.goal { position: relative; }
  .gw-say.goal { border-left-color: var(--goal); margin-top: 12px; }
  .gw-strip, .gw-say { --goal: var(--ink-3); }
  .gw-empty { border: 1px dashed var(--line-strong); border-radius: 15px; padding: 26px; color: var(--ink-3); font-size: 14px; margin-top: 26px; }
`;

export default function MockGrowth() {
  const [hist, setHist] = useState<HistoryRow[] | null>(null);
  /* the band the learner told us they are going for, if they set one */
  const [goal, setGoal] = useState<number | null>(null);
  useEffect(() => { void readingHistory(60).then(setHist); }, []);
  useEffect(() => {
    if (!hasSupabase) return;
    let alive = true;
    void (async () => {
      try {
        const { data } = await supabase().rpc("onboarding_get");
        if (!alive) return;
        const r = (data || {}) as OnboardingRow;
        if (r.goal !== "ielts") return;
        const label = goalDetailLabel("ielts", r.goal_detail);
        const n = parseFloat(String(label || "").replace("+", ""));
        if (Number.isFinite(n)) setGoal(n);
      } catch {}
    })();
    return () => { alive = false; };
  }, []);

  /* oldest first — a growth line reads left to right */
  const pts = useMemo(
    () => [...(hist || [])].reverse().map((h, i) => ({ i, band: Number(h.band), raw: h.raw, at: h.finished_at, test: h.test })),
    [hist],
  );

  const first = pts[0]?.band ?? null;
  const last = pts[pts.length - 1]?.band ?? null;
  const best = pts.length ? Math.max(...pts.map((p) => p.band)) : null;
  const move = first !== null && last !== null ? last - first : null;

  /* chart geometry — band 4 to 9, which is the range that matters */
  const W = 640, H = 240, PL = 34, PR = 12, PT = 14, PB = 26;
  const LO = 4, HI = 9;
  const x = (i: number) => PL + (pts.length <= 1 ? 0 : (i / (pts.length - 1)) * (W - PL - PR));
  const y = (b: number) => PT + (1 - (Math.min(HI, Math.max(LO, b)) - LO) / (HI - LO)) * (H - PT - PB);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"} ${x(i).toFixed(1)} ${y(p.band).toFixed(1)}`).join(" ");

  const gap = goal !== null && last !== null ? goal - last : null;
  const goalSay =
    gap === null ? null
    : gap <= 0 ? `You are at your goal band of ${goal!.toFixed(1)}. Sit one more paper to be sure it holds.`
    : gap <= 0.5 ? `Half a band from your goal of ${goal!.toFixed(1)} — that is three or four more right answers.`
    : gap <= 1 ? `One band from your goal of ${goal!.toFixed(1)}. Roughly seven more right answers out of forty.`
    : `Your goal is band ${goal!.toFixed(1)}, ${gap.toFixed(1)} above where you are. Start with the type you miss most.`;

  const say =
    pts.length === 0 ? null
    : pts.length === 1 ? "One paper is a starting point, not a trend. Sit a second and this line means something."
    : pts.length === 2 ? "Two papers. The direction is a hint, not yet a pattern — a single lucky passage moves a band by half a point."
    : move === null ? null
    : move >= 1 ? `Up ${move.toFixed(1)} of a band since your first paper. That is real movement, not noise.`
    : move >= 0.5 ? `Up ${move.toFixed(1)} since your first paper. Keep going — the next half point is the slowest.`
    : move > 0 ? "Barely moved, but moving. Bands step in halves, so a small rise is one right answer away from showing."
    : move === 0 ? "Level. Steady is not stuck — look at Mistakes and pick the one type dragging you down."
    : "Down on your first paper. That happens when the papers get harder or a sitting goes badly. Look at the per-type breakdown before reading anything into it.";

  return (
    <div className="mkw">
      <style>{CSS}</style>
      <header className="mkhead">
        <div className="k"><span className="rule" />Growth</div>
        <h1><Emoji3D name="rise" size={40} /> Is the band moving?</h1>
        <p>Every Reading paper in the order you sat it. No smoothing, no projection — just the marks.</p>
      </header>

      {hist === null ? (
        <div className="gw-empty">Loading…</div>
      ) : pts.length === 0 ? (
        <div className="gw-empty">
          Nothing to plot yet. <Link href="/mock/reading" style={{ textDecoration: "underline" }}>Sit a Reading paper</Link> to
          start the line.
        </div>
      ) : (
        <>
          <div className="gw-chart">
            <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Band by paper">
              {[4, 5, 6, 7, 8, 9].map((b) => (
                <g key={b}>
                  <line x1={PL} x2={W - PR} y1={y(b)} y2={y(b)}
                    stroke="currentColor" strokeOpacity={0.11} strokeWidth={1} />
                  <text x={PL - 9} y={y(b) + 4} textAnchor="end"
                    fontFamily="var(--font-mono)" fontSize="10" fill="currentColor" opacity=".45">{b}</text>
                </g>
              ))}
              {/* the band they are aiming at, drawn across the whole chart */}
              {goal !== null && (
                <g>
                  <line x1={PL} x2={W - PR} y1={y(goal)} y2={y(goal)}
                    stroke="var(--goal)" strokeWidth={1.8} strokeDasharray="5 4" />
                  <rect x={W - PR - 54} y={y(goal) - 9} width={54} height={17} rx={8} fill="var(--goal)" />
                  <text x={W - PR - 27} y={y(goal) + 3.5} textAnchor="middle"
                    fontFamily="var(--font-mono)" fontSize="9.5" fontWeight="600" fill="var(--paper)">
                    GOAL {goal.toFixed(1)}
                  </text>
                </g>
              )}
              {/* and the climb still to make */}
              {goal !== null && last !== null && last < goal && pts.length > 0 && (
                <line x1={x(pts.length - 1)} x2={x(pts.length - 1)} y1={y(last)} y2={y(goal)}
                  stroke="var(--goal)" strokeWidth={1.4} strokeDasharray="2 3" opacity=".75" />
              )}
              {pts.length > 1 && (
                <path d={line} fill="none" stroke="currentColor" strokeWidth={2}
                  strokeLinecap="round" strokeLinejoin="round" />
              )}
              {pts.map((p, i) => (
                <g key={i}>
                  <circle className={bandTone(p.band)} cx={x(i)} cy={y(p.band)} r={5}
                    fill="var(--bd)" stroke="var(--paper)" strokeWidth={2} />
                  <text className={bandTone(p.band)} x={x(i)} y={y(p.band) - 13} textAnchor="middle"
                    fontFamily="var(--font-display)" fontSize="13" fontWeight="700" fill="var(--bd)">
                    {p.band.toFixed(1)}
                  </text>
                  <text x={x(i)} y={H - 6} textAnchor="middle"
                    fontFamily="var(--font-mono)" fontSize="9" fill="currentColor" opacity=".45">
                    {new Date(p.at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                  </text>
                </g>
              ))}
            </svg>
            <div className="gw-legend">
              <span><i />Your band</span>
              {goal !== null
                ? <span><i className="goal" />Your goal · band {goal.toFixed(1)}</span>
                : <span><i className="goal" />Set a target band on your profile to see it here</span>}
            </div>
          </div>

          <div className="gw-strip">
            <div className={`gw-stat tone ${bandTone(first)}`}><b>{first?.toFixed(1)}</b><span>First paper</span></div>
            <div className={`gw-stat tone ${bandTone(last)}`}><b>{last?.toFixed(1)}</b><span>Most recent</span></div>
            <div className={`gw-stat tone ${bandTone(best)}`}><b>{best?.toFixed(1)}</b><span>Best</span></div>
            <div className="gw-stat">
              <b>{move === null ? "—" : `${move > 0 ? "+" : ""}${move.toFixed(1)}`}</b>
              <span>Movement</span>
            </div>
            {goal !== null && (
              <div className="gw-stat goal"><Emoji3D name="target" size={17} className="gw-goalic" />
                <b>{last !== null && last >= goal ? "reached" : `${(goal - (last ?? 0)).toFixed(1)}`}</b>
                <span>{last !== null && last >= goal ? "goal band" : "to your goal"}</span>
              </div>
            )}
          </div>

          {say && <div className="gw-say">{say}</div>}
          {goalSay && <div className="gw-say goal"><Emoji3D name="target" size={17} /> {goalSay}</div>}
        </>
      )}
    </div>
  );
}
