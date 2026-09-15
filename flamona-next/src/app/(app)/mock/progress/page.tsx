"use client";
/* Progress — every paper you have sat, and what the bands are doing.

   One page, four parts: the numbers that matter today (papers sat, best,
   recent average, distance to the target), the band over time as one line
   you can hover, the four skills side by side against the target, and the
   full ledger of attempts — filterable by paper, each row opening its
   report where one exists. Monochrome throughout: one series, ink on paper. */
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { readingHistory, type HistoryRow } from "@/lib/reading";
import { listeningHistory, type HistoryRow as ListenRow } from "@/lib/listening-mock";
import { writingHistory, type HistoryRow as WriteRow } from "@/lib/writing";
import { mockList, type MockRow } from "@/lib/speaking";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { goalDetailLabel, type OnboardingRow } from "@/lib/dashboard";
import { bandTone, bandWord, BAND_CSS } from "@/lib/band";
import { Mic, Headphones, FileText } from "@/components/Icons";

const CSS = BAND_CSS + `
  .pg { max-width: 1120px; margin: 0 auto; padding: 34px 28px 90px; }
  @media (max-width: 900px) { .pg { padding: 22px 16px 80px; } }
  .pg-k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .17em; text-transform: uppercase; color: var(--ink-3);
    display: flex; align-items: center; gap: 9px; }
  .pg-k .rule { width: 24px; height: 1px; background: var(--line-strong); }
  .pg h1 { font-family: var(--font-display); font-size: clamp(30px, 4.4vw, 46px); font-weight: 700; letter-spacing: -.032em; line-height: 1.03; margin-top: 10px; }
  .pg-sub { margin-top: 10px; color: var(--ink-2); font-weight: 300; font-size: 15px; line-height: 1.6; max-width: 62ch; }

  /* ---- stat tiles ---- */
  .pg-stats { display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; margin-top: 26px; }
  @media (max-width: 900px) { .pg-stats { grid-template-columns: repeat(3, 1fr); } }
  @media (max-width: 560px) { .pg-stats { grid-template-columns: repeat(2, 1fr); } }
  .pg-stat { border: 1px solid var(--line); border-radius: 16px; padding: 16px 18px; background: var(--paper); min-height: 96px;
    display: flex; flex-direction: column; justify-content: space-between; }
  .pg-stat span { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .pg-stat b { display: block; font-family: var(--font-display); font-size: 32px; font-weight: 700; line-height: 1; letter-spacing: -.025em; margin-top: 8px; }
  .pg-stat i { display: block; font-style: normal; font-size: 12px; color: var(--ink-3); margin-top: 6px; }
  .pg-stat.tone b { color: var(--bd); }
  .pg-stat.hero { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .pg-stat.hero span, .pg-stat.hero i { color: var(--inv); opacity: .7; }
  .pg-stat.hero b { color: var(--inv); }

  /* ---- section ---- */
  .pg-sec { margin: 34px 0 12px; display: flex; align-items: baseline; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
  .pg-sec h3 { font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
  .pg-sec p { font-size: 13px; color: var(--ink-3); }
  .pg-card { border: 1px solid var(--line); border-radius: 18px; background: var(--paper); padding: 20px 22px; }

  /* ---- filters ---- */
  .pg-chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .pg-chip { border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px; padding: 7px 14px;
    font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 7px; }
  .pg-chip svg { width: 14px; height: 14px; }
  .pg-chip i { font-style: normal; font-family: var(--font-mono); font-size: 10px; opacity: .7; }
  .pg-chip:hover { border-color: var(--ink); color: var(--ink); }
  .pg-chip.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }

  /* ---- the band line ---- */
  .pg-chart { position: relative; margin-top: 6px; }
  .pg-chart svg { display: block; width: 100%; height: auto; overflow: visible; }
  .pg-chart .grid { stroke: var(--line); stroke-width: 1; }
  .pg-chart .axis { fill: var(--ink-4); font-family: var(--font-mono); font-size: 9px; letter-spacing: .06em; }
  .pg-chart .goal { stroke: var(--ink-3); stroke-width: 1; stroke-dasharray: 4 4; }
  .pg-chart .goal-lbl { fill: var(--ink-3); font-family: var(--font-mono); font-size: 9px; letter-spacing: .08em; }
  .pg-chart .line { fill: none; stroke: var(--ink); stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
  .pg-chart .area { fill: var(--ink); opacity: .06; }
  .pg-chart .dot { fill: var(--paper); stroke: var(--ink); stroke-width: 2; }
  .pg-chart .dot.hot { fill: var(--ink); }
  .pg-chart .hit { fill: transparent; cursor: pointer; }
  .pg-chart .lbl { fill: var(--ink); font-family: var(--font-sans); font-size: 11px; font-weight: 600; }
  .pg-tip { position: absolute; transform: translate(-50%, calc(-100% - 12px)); pointer-events: none; z-index: 3;
    background: var(--ink); color: var(--inv); border-radius: 10px; padding: 8px 11px; font-size: 12px; line-height: 1.4; white-space: nowrap; box-shadow: var(--shadow-md); }
  .pg-tip b { font-family: var(--font-display); font-size: 16px; }
  .pg-tip::after { content: ""; position: absolute; left: 50%; bottom: -5px; width: 10px; height: 10px; background: var(--ink); transform: translateX(-50%) rotate(45deg); }
  .pg-empty { border: 1px dashed var(--line-strong); border-radius: 16px; padding: 26px; color: var(--ink-3); font-size: 14px; text-align: center; }
  .pg-empty a { text-decoration: underline; color: var(--ink); }

  /* ---- skills ---- */
  .pg-skills { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; }
  @media (max-width: 760px) { .pg-skills { grid-template-columns: repeat(2, 1fr); } }
  .pg-skill { border: 1px solid var(--line); border-radius: 16px; padding: 16px 18px; background: var(--paper); }
  .pg-skill .h { display: flex; align-items: center; gap: 8px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .pg-skill .h svg { width: 14px; height: 14px; }
  .pg-skill .v { display: flex; align-items: baseline; gap: 8px; margin-top: 10px; }
  .pg-skill .v b { font-family: var(--font-display); font-size: 30px; font-weight: 700; line-height: 1; letter-spacing: -.025em; }
  .pg-skill .v span { font-size: 12px; color: var(--ink-3); }
  .pg-skill .bar { position: relative; height: 8px; border-radius: 6px; background: var(--paper-3); margin-top: 12px; overflow: visible; }
  .pg-skill .bar i { display: block; height: 100%; border-radius: 6px; background: var(--ink); }
  .pg-skill .bar em { position: absolute; top: -4px; width: 2px; height: 16px; background: var(--ink-3); }
  .pg-skill .n { margin-top: 8px; font-size: 12px; color: var(--ink-3); }
  .pg-skill.none .v b { color: var(--ink-4); }

  /* ---- the ledger ---- */
  .pg-table { width: 100%; border-collapse: collapse; }
  .pg-table th { text-align: left; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4);
    font-weight: 500; padding: 0 12px 10px; border-bottom: 1px solid var(--line); }
  .pg-table td { padding: 12px; border-bottom: 1px solid var(--line); vertical-align: middle; font-size: 14px; }
  .pg-table tr:last-child td { border-bottom: none; }
  .pg-table tr.link { cursor: pointer; }
  .pg-table tr.link:hover td { background: var(--paper-2); }
  .pg-table td:first-child, .pg-table th:first-child { padding-left: 4px; }
  .pg-table td:last-child, .pg-table th:last-child { padding-right: 4px; text-align: right; }
  .pg-kind { display: inline-flex; align-items: center; gap: 7px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); white-space: nowrap; }
  .pg-kind svg { width: 14px; height: 14px; }
  .pg-test { font-weight: 600; }
  .pg-test small { display: block; font-weight: 400; font-size: 12px; color: var(--ink-3); margin-top: 2px; }
  .pg-band { display: inline-flex; align-items: center; gap: 8px; }
  .pg-band b { font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -.02em; color: var(--bd, var(--ink)); line-height: 1; }
  .pg-mini { display: inline-block; width: 64px; height: 5px; border-radius: 4px; background: var(--paper-3); vertical-align: middle; overflow: hidden; }
  .pg-mini i { display: block; height: 100%; background: var(--bd, var(--ink)); }
  .pg-detail { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); white-space: nowrap; }
  .pg-date { color: var(--ink-3); font-size: 13px; white-space: nowrap; }
  .pg-open { font-size: 12.5px; font-weight: 600; color: var(--ink); border: 1px solid var(--line-strong); border-radius: 100px; padding: 5px 12px; white-space: nowrap; }
  tr.link:hover .pg-open { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .pg-tag { font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px 8px; color: var(--ink-3); }
  @media (max-width: 760px) {
    .pg-table thead { display: none; }
    .pg-table tr { display: grid; grid-template-columns: 1fr auto; gap: 4px 12px; padding: 12px 0; border-bottom: 1px solid var(--line); }
    .pg-table td { display: block; padding: 0; border: none; }
    .pg-table td.c-kind { grid-column: 1; } .pg-table td.c-band { grid-column: 2; grid-row: 1 / span 3; align-self: center; }
    .pg-table td.c-open { grid-column: 1 / -1; text-align: left; padding-top: 6px; }
    .pg-table td.c-date { font-size: 12px; }
  }
`;

type Kind = "reading" | "listening" | "writing" | "speaking";
interface Attempt {
  id: string; kind: Kind; test: string; sub?: string; when: string; band: number | null; pending?: string;
  detail: string; minutes?: number | null; href?: string;
}
const KIND_LABEL: Record<Kind, string> = { reading: "Reading", listening: "Listening", writing: "Writing", speaking: "Speaking" };
const PenIcon = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>
);
const ICON: Record<Kind, React.ReactNode> = { reading: <FileText size={14} />, listening: <Headphones size={14} />, writing: <PenIcon />, speaking: <Mic size={14} /> };

const fmt = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const fmtY = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const half = (n: number) => Math.round(n * 2) / 2;

function shape(r: HistoryRow[], l: ListenRow[], w: WriteRow[], s: MockRow[]): Attempt[] {
  const out: Attempt[] = [];
  /* a single passage / part carries its own total and an estimated band */
  const tot = (b: Record<string, { total: number }> | undefined) => Object.values(b || {}).reduce((n, v) => n + (v?.total || 0), 0) || 40;
  r.forEach((x) => out.push({ id: `r${x.id}`, kind: "reading", test: x.test, sub: x.part ? `Passage ${x.part} only` : undefined, when: x.finished_at, band: Number(x.band), detail: `${x.raw}/${x.part ? tot(x.by_passage) : 40} correct${x.part ? " · est." : ""}`, minutes: x.minutes }));
  l.forEach((x) => out.push({ id: `l${x.id}`, kind: "listening", test: x.test, sub: x.part ? `Part ${x.part} only` : undefined, when: x.finished_at, band: Number(x.band), detail: `${x.raw}/${x.part ? tot(x.by_section) : 40} correct${x.part ? " · est." : ""}`, minutes: x.minutes }));
  w.forEach((x) => out.push({
    id: `w${x.id}`, kind: "writing", test: x.test, when: x.finished_at,
    band: x.status === "graded" && x.band != null ? Number(x.band) : null,
    pending: x.status === "graded" ? undefined : x.status === "failed" ? "Marking failed" : "Being marked",
    detail: x.scores?.task1?.band != null ? `T1 ${Number(x.scores.task1.band).toFixed(1)} · T2 ${Number(x.scores?.task2?.band ?? 0).toFixed(1)}` : "",
    minutes: x.minutes, href: `/mock/writing/${x.slug}?attempt=${x.id}`,
  }));
  s.filter((m) => m.scores?.overall != null).forEach((m) => out.push({
    id: `s${m.id}`, kind: "speaking", test: "Speaking mock", sub: m.part2_topic || undefined, when: m.created_at, band: Number(m.scores!.overall),
    detail: m.scores?.fluency != null ? `F ${m.scores.fluency} · L ${m.scores.lexical} · G ${m.scores.grammar} · P ${m.scores.pronunciation}` : "",
    minutes: m.duration_secs ? Math.round(m.duration_secs / 60) : null, href: `/speaking?mock=${m.id}`,
  }));
  return out.sort((a, b) => Date.parse(b.when) - Date.parse(a.when));
}

/* ---------------- the band line ---------------- */

function BandLine({ rows, goal }: { rows: Attempt[]; goal: number | null }) {
  const [hot, setHot] = useState<number | null>(null);
  const pts = [...rows].filter((a) => a.band != null).sort((a, b) => Date.parse(a.when) - Date.parse(b.when));
  const W = 900, H = 240, L = 34, R = 18, T = 18, B = 30;
  const n = pts.length;
  const x = (i: number) => n <= 1 ? L + (W - L - R) / 2 : L + ((W - L - R) * i) / (n - 1);
  const y = (b: number) => T + (H - T - B) * (1 - b / 9);
  const path = pts.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.band!).toFixed(1)}`).join(" ");
  const area = n > 1 ? `${path} L${x(n - 1).toFixed(1)},${y(0)} L${x(0).toFixed(1)},${y(0)} Z` : "";
  const best = pts.reduce((m, p, i) => (p.band! > (pts[m]?.band ?? -1) ? i : m), 0);
  const h = hot != null ? pts[hot] : null;
  const step = n > 1 ? (W - L - R) / (n - 1) : 80;
  return (
    <div className="pg-chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Band over time">
        {[3, 4, 5, 6, 7, 8, 9].map((b) => (
          <g key={b}>
            <line className="grid" x1={L} x2={W - R} y1={y(b)} y2={y(b)} />
            <text className="axis" x={L - 8} y={y(b) + 3} textAnchor="end">{b.toFixed(1)}</text>
          </g>
        ))}
        {goal != null && (
          <g>
            <line className="goal" x1={L} x2={W - R} y1={y(goal)} y2={y(goal)} />
            <text className="goal-lbl" x={W - R} y={y(goal) - 5} textAnchor="end">TARGET {goal.toFixed(1)}</text>
          </g>
        )}
        {area && <path className="area" d={area} />}
        {n > 1 && <path className="line" d={path} />}
        {pts.map((p, i) => (
          <g key={p.id}>
            <circle className={`dot ${hot === i || i === best ? "hot" : ""}`} cx={x(i)} cy={y(p.band!)} r={5} />
            {(i === best || i === n - 1) && n > 1 && (
              <text className="lbl" x={x(i)} y={y(p.band!) - 12} textAnchor="middle">{p.band!.toFixed(1)}</text>
            )}
            <rect className="hit" x={x(i) - step / 2} y={T} width={step} height={H - T - B}
              onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)} />
          </g>
        ))}
        {pts.map((p, i) => (n <= 12 || i % Math.ceil(n / 12) === 0 || i === n - 1) && (
          <text key={"d" + p.id} className="axis" x={x(i)} y={H - 8} textAnchor="middle">{fmt(p.when)}</text>
        ))}
      </svg>
      {h && hot != null && (
        <div className="pg-tip" style={{ left: `${(x(hot) / W) * 100}%`, top: `${(y(h.band!) / H) * 100}%` }}>
          <b>{h.band!.toFixed(1)}</b> · {KIND_LABEL[h.kind]}<br />{h.test}{h.sub ? ` — ${h.sub}` : ""}<br />{fmtY(h.when)}
        </div>
      )}
    </div>
  );
}

/* ---------------- the page ---------------- */

export default function MockProgress() {
  const [rows, setRows] = useState<Attempt[] | null>(null);
  const [goal, setGoal] = useState<number | null>(null);
  const [kind, setKind] = useState<Kind | "all">("all");

  useEffect(() => {
    let alive = true;
    void Promise.all([
      readingHistory(100), listeningHistory(100), writingHistory(100), mockList().catch(() => [] as MockRow[]),
    ]).then(([r, l, w, s]) => { if (alive) setRows(shape(r, l, w, s)); });
    if (hasSupabase) {
      void (async () => {
        try {
          const { data } = await supabase().rpc("onboarding_get");
          const o = (data || {}) as OnboardingRow;
          if (o.goal !== "ielts") return;
          const n = parseFloat(String(goalDetailLabel("ielts", o.goal_detail) || "").replace("+", ""));
          if (alive && Number.isFinite(n)) setGoal(n);
        } catch { /* no target set */ }
      })();
    }
    return () => { alive = false; };
  }, []);

  const all = useMemo(() => rows || [], [rows]);
  const shown = useMemo(() => all.filter((a) => kind === "all" || a.kind === kind), [all, kind]);
  const graded = shown.filter((a) => a.band != null);
  const best = graded.length ? Math.max(...graded.map((a) => a.band!)) : null;
  const recent = graded.slice(0, 5);
  const avg = recent.length ? half(recent.reduce((s, a) => s + a.band!, 0) / recent.length) : null;
  const minutes = shown.reduce((s, a) => s + (a.minutes || 0), 0);
  const gap = goal != null && avg != null ? goal - avg : null;
  const bestOf = (k: Kind) => { const g = all.filter((a) => a.kind === k && a.band != null); return g.length ? Math.max(...g.map((a) => a.band!)) : null; };
  const countOf = (k: Kind | "all") => all.filter((a) => k === "all" || a.kind === k).length;

  return (
    <div className="pg">
      <style>{CSS}</style>
      <div className="pg-k"><span className="rule" />Progress</div>
      <h1>Every paper you have sat.</h1>
      <p className="pg-sub">Nothing here is an estimate — these are papers you actually sat, in the order you sat them. Hover the line, filter by paper, open any report.</p>

      <div className="pg-stats">
        <div className="pg-stat hero"><span>Papers sat</span><b>{rows ? shown.length : "…"}</b><i>{kind === "all" ? "all four papers" : KIND_LABEL[kind]}</i></div>
        <div className={`pg-stat ${best != null ? "tone " + bandTone(best) : ""}`}><span>Best band</span><b>{best?.toFixed(1) ?? "—"}</b><i>{best != null ? bandWord(best) : "sit a paper"}</i></div>
        <div className={`pg-stat ${avg != null ? "tone " + bandTone(avg) : ""}`}><span>Recent average</span><b>{avg?.toFixed(1) ?? "—"}</b><i>last {Math.min(5, recent.length) || 5} papers</i></div>
        <div className="pg-stat"><span>Target</span><b>{goal?.toFixed(1) ?? "—"}</b><i>{goal == null ? <Link href="/profile" style={{ textDecoration: "underline" }}>set on profile</Link> : gap == null ? "sit a paper" : gap <= 0 ? "you are there" : `${gap.toFixed(1)} to close`}</i></div>
        <div className="pg-stat"><span>Time in the room</span><b>{minutes >= 60 ? `${(minutes / 60).toFixed(1)}h` : `${minutes}m`}</b><i>under exam clock</i></div>
      </div>

      <div className="pg-sec">
        <h3>Band over time</h3>
        <div className="pg-chips">
          {(["all", "reading", "listening", "writing", "speaking"] as const).map((k) => (
            <button key={k} className={`pg-chip ${kind === k ? "on" : ""}`} onClick={() => setKind(k)}>
              {k !== "all" && ICON[k]}{k === "all" ? "All papers" : KIND_LABEL[k]} <i>{countOf(k)}</i>
            </button>
          ))}
        </div>
      </div>
      <div className="pg-card">
        {rows === null ? <div className="pg-empty">Loading…</div>
          : graded.length === 0 ? <div className="pg-empty">No marked papers yet. <Link href="/mock">Sit one</Link> and the line starts here.</div>
          : <BandLine rows={graded} goal={goal} />}
      </div>

      <div className="pg-sec"><h3>The four skills</h3><p>Best band per paper{goal != null ? " · the tick is your target" : ""}</p></div>
      <div className="pg-skills">
        {(["listening", "reading", "writing", "speaking"] as Kind[]).map((k) => {
          const b = bestOf(k);
          return (
            <div className={`pg-skill ${b == null ? "none" : ""}`} key={k}>
              <div className="h">{ICON[k]}{KIND_LABEL[k]}</div>
              <div className="v"><b>{b?.toFixed(1) ?? "—"}</b><span>{b != null ? bandWord(b) : "not sat"}</span></div>
              <div className="bar">
                <i style={{ width: `${b != null ? (b / 9) * 100 : 0}%` }} />
                {goal != null && <em style={{ left: `${(goal / 9) * 100}%` }} />}
              </div>
              <div className="n">{countOf(k)} sat{b != null && goal != null ? (b >= goal ? " · at target" : ` · ${(goal - b).toFixed(1)} below target`) : ""}</div>
            </div>
          );
        })}
      </div>

      <div className="pg-sec"><h3>All attempts</h3><p>{shown.length} shown · newest first</p></div>
      <div className="pg-card" style={{ padding: "8px 18px 4px" }}>
        {rows === null ? <div className="pg-empty" style={{ margin: "12px 0" }}>Loading…</div>
          : shown.length === 0 ? <div className="pg-empty" style={{ margin: "12px 0" }}>Nothing sat yet in this paper. <Link href="/mock">Pick a test</Link>.</div>
          : (
          <table className="pg-table">
            <thead><tr><th>Paper</th><th>Test</th><th>Band</th><th>Detail</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {shown.map((a) => {
                const tone = a.band != null ? bandTone(a.band) : "";
                const open = a.href ? () => { window.location.href = a.href!; } : undefined;
                return (
                  <tr key={a.id} className={`${tone} ${a.href ? "link" : ""}`} onClick={open}>
                    <td className="c-kind"><span className="pg-kind">{ICON[a.kind]}{KIND_LABEL[a.kind]}</span></td>
                    <td className="c-test"><span className="pg-test">{a.test}{a.sub && <small>{a.sub}</small>}</span></td>
                    <td className="c-band">
                      {a.band != null
                        ? <span className="pg-band"><b>{a.band.toFixed(1)}</b><span className="pg-mini"><i style={{ width: `${(a.band / 9) * 100}%` }} /></span></span>
                        : <span className="pg-tag">{a.pending}</span>}
                    </td>
                    <td className="c-detail"><span className="pg-detail">{a.detail}{a.minutes ? ` · ${a.minutes} min` : ""}</span></td>
                    <td className="c-date"><span className="pg-date">{fmtY(a.when)}</span></td>
                    <td className="c-open">{a.href ? <Link href={a.href} className="pg-open" onClick={(e) => e.stopPropagation()}>{a.band != null ? "Open report" : "Open"}</Link> : <span className="pg-detail">marked</span>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
