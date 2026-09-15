"use client";
/* Full reading-progress view (ported from the legacy prog-page overlay):
   hero tiles + avg ring, per-skill bars, insights, per-article rows and
   a drill-down detail with score history sparklines. */
import React, { useCallback, useEffect, useState } from "react";
import type { Article, TaskRow } from "@/lib/articles";
import { tasksApi } from "@/lib/articles";

const KIND_LBL: Record<string, string> = { summary: "Summary", retelling: "Speaking", quiz: "Test" };
const KINDS = ["summary", "retelling", "quiz"] as const;

const PenI = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);
const MicI = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>
);
const QuizI = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
);
const KindIcon = ({ k, size = 14 }: { k: string; size?: number }) =>
  k === "summary" ? <PenI size={size} /> : k === "retelling" ? <MicI size={size} /> : <QuizI size={size} />;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const histPts = (h: any): number[] =>
  (Array.isArray(h) ? h : []).map((x) => (typeof x === "object" && x ? x.s : x)).filter((v) => typeof v === "number");

function Sparkline({ hist }: { hist: unknown }) {
  const pts = histPts(hist);
  if (pts.length < 2) return null;
  const W = 200, H = 34;
  const x = (i: number) => (i / (pts.length - 1)) * (W - 4) + 2;
  const y = (v: number) => H - 3 - (v / 100) * (H - 6);
  const d = pts.map((v, i) => (i ? "L" : "M") + x(i).toFixed(1) + " " + y(v).toFixed(1)).join(" ");
  const up = pts[pts.length - 1] >= pts[0];
  const col = up ? "var(--good)" : "var(--bad)";
  const area = d + ` L ${x(pts.length - 1).toFixed(1)} ${H} L ${x(0).toFixed(1)} ${H} Z`;
  return (
    <svg className="block mt-2 w-full" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <path d={area} fill={col} opacity={0.1} />
      <path d={d} fill="none" stroke={col} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Ring({ pct, size = 118 }: { pct: number; size?: number }) {
  const r = (size - 14) / 2, c = 2 * Math.PI * r;
  const off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
  return (
    <div className="relative grid place-items-center flex-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--paper-3)" strokeWidth={9} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ink)" strokeWidth={9} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={off} style={{ transition: "stroke-dashoffset .7s cubic-bezier(.3,1,.4,1)" }} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <b className="font-display text-[26px] font-semibold leading-none">{pct}%</b>
          <div className="font-mono text-[9px] uppercase tracking-wider text-ink-4 mt-1">Avg score</div>
        </div>
      </div>
    </div>
  );
}

function kindAvg(tasks: TaskRow[], k: string): number | null {
  const v = tasks.filter((t) => t.kind === k).map((t) => t.score);
  return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null;
}

function insights(tasks: TaskRow[]): { t: "good" | "warn" | ""; h: React.ReactNode }[] {
  const out: { t: "good" | "warn" | ""; h: React.ReactNode }[] = [];
  const avgs: Record<string, number | null> = {
    summary: kindAvg(tasks, "summary"), retelling: kindAvg(tasks, "retelling"), quiz: kindAvg(tasks, "quiz"),
  };
  const have = Object.keys(avgs).filter((k) => avgs[k] !== null);
  if (have.length) {
    const best = have.reduce((a, b) => ((avgs[a] as number) >= (avgs[b] as number) ? a : b));
    out.push({ t: "good", h: <>Your strongest skill is <b>{KIND_LBL[best]}</b> — averaging {avgs[best]}%. Nice work.</> });
    if (have.length > 1) {
      const worst = have.reduce((a, b) => ((avgs[a] as number) <= (avgs[b] as number) ? a : b));
      if (worst !== best) out.push({ t: "warn", h: <><b>{KIND_LBL[worst]}</b> is your lowest so far ({avgs[worst]}%). Practising it will lift your scores the most.</> });
    }
  }
  let up = 0, down = 0;
  tasks.forEach((t) => {
    const p = histPts(t.history);
    if (p.length > 1) { if (p[p.length - 1] > p[0]) up++; else if (p[p.length - 1] < p[0]) down++; }
  });
  if (up > down && up > 0) out.push({ t: "good", h: <>Your understanding is trending <b>up</b> — you improved on {up} task{up === 1 ? "" : "s"} after retrying.</> });
  const missing = KINDS.filter((k) => avgs[k] === null);
  if (missing.length && have.length) out.push({ t: "warn", h: <>You haven&apos;t tried <b>{missing.map((k) => KIND_LBL[k]).join(" & ")}</b> yet — give it a go to round out your practice.</> });
  if (!out.length) out.push({ t: "", h: <>Complete a Summary, Speaking or Test to see personalised insights here.</> });
  return out;
}

export default function ProgressOverlay({ open, onClose, articles }: { open: boolean; onClose: () => void; articles: Article[] }) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [totalXp, setTotalXp] = useState(0);
  const [tasks, setTasks] = useState<TaskRow[]>([]);
  const [detail, setDetail] = useState<string | null>(null); // article id

  const load = useCallback(async () => {
    setLoading(true); setErr(""); setDetail(null);
    const d = await tasksApi("stats");
    setLoading(false);
    if (!d || !d.ok) { setErr("Could not load progress. Try again."); return; }
    setTotalXp(Number(d.totalXp) || 0);
    setTasks(Array.isArray(d.tasks) ? (d.tasks as TaskRow[]) : []);
  }, []);

  useEffect(() => {
    if (open) { void load(); document.body.style.overflow = "hidden"; }
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open, load]);

  if (!open) return null;

  const byArt: Record<string, Record<string, TaskRow>> = {};
  tasks.forEach((t) => { const id = t.article_id || ""; (byArt[id] = byArt[id] || {})[t.kind] = t; });
  const artIds = Object.keys(byArt).sort((a, b) => {
    const ia = articles.findIndex((x) => x.id === a), ib = articles.findIndex((x) => x.id === b);
    return (ia < 0 ? 999 : ia) - (ib < 0 ? 999 : ib);
  });
  const scores = tasks.map((t) => t.score).filter((v) => typeof v === "number");
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  const detailTasks = detail ? tasks.filter((t) => t.article_id === detail) : [];
  const detailArt = detail ? articles.find((x) => x.id === detail) : null;

  const fmtDate = (s?: string) => { try { return s ? new Date(s).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : ""; } catch { return ""; } };
  const fmtDur = (s?: number) => { const n = Math.round(s || 0); if (!n) return ""; const m = Math.floor(n / 60); return m ? m + "m " + (n % 60) + "s" : n + "s"; };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-paper">
      <div className="max-w-[900px] mx-auto px-5 pt-6 pb-14">
        {/* head */}
        <div className="sticky top-0 z-10 flex items-center gap-3 py-3 mb-5"
          style={{ background: "color-mix(in srgb, var(--paper) 90%, transparent)", backdropFilter: "blur(8px)" }}>
          {detail && (
            <button onClick={() => setDetail(null)} className="btn btn-ghost btn-sm">← Overview</button>
          )}
          <b className="font-display text-[22px] font-semibold">{detail ? "Article progress" : "Your progress"}</b>
          <button onClick={onClose} aria-label="Close" className="ml-auto grid place-items-center w-9 h-9 rounded-lg border border-line text-ink-3 hover:text-ink hover:border-line-strong transition-colors">✕</button>
        </div>

        {loading && <div className="text-center text-ink-3 py-14 text-[14px]">Loading your progress…</div>}
        {!loading && err && (
          <div className="text-center py-14">
            <p className="text-ink-3 text-[14px]">{err}</p>
            <button onClick={() => void load()} className="btn btn-ghost btn-sm mt-4">Retry</button>
          </div>
        )}

        {!loading && !err && !detail && (
          <>
            <div className="card p-6 mb-4 grid gap-5 sm:grid-cols-[1fr_auto] items-center">
              <div className="grid grid-cols-3 gap-4">
                <div><div className="font-display text-[30px] font-semibold leading-none">{totalXp}</div><div className="label mt-2">Total XP</div></div>
                <div><div className="font-display text-[30px] font-semibold leading-none">{artIds.length}</div><div className="label mt-2">Articles</div></div>
                <div><div className="font-display text-[30px] font-semibold leading-none">{tasks.length}</div><div className="label mt-2">Tasks done</div></div>
              </div>
              <Ring pct={avg} />
            </div>

            {!artIds.length ? (
              <p className="text-center text-ink-3 py-10 text-[14px]">No practice yet. Read an article and tap <b>Done</b> to start earning XP.</p>
            ) : (
              <>
                <div className="grid gap-4 md:grid-cols-2 mb-5">
                  <div className="card p-5">
                    <h4 className="label mb-4">Average score by skill</h4>
                    {KINDS.map((k) => {
                      const a = kindAvg(tasks, k);
                      return (
                        <div key={k} className="flex items-center gap-3 mb-4 last:mb-0">
                          <span className="flex items-center gap-2 w-[96px] flex-none text-[13px] font-medium">
                            <span className="text-ink-3"><KindIcon k={k} /></span>{KIND_LBL[k]}
                          </span>
                          <span className="meter flex-1"><i style={{ width: `${a ?? 0}%` }} /></span>
                          <span className={`font-mono text-[12px] font-semibold w-9 text-right flex-none ${a === null ? "text-ink-4" : ""}`}>{a === null ? "—" : a + "%"}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="card p-5">
                    <h4 className="label mb-4">Insights</h4>
                    {insights(tasks).map((i, k) => (
                      <div key={k}
                        className="flex gap-2.5 items-start text-[13.5px] leading-relaxed text-ink-2 px-3 py-2.5 rounded-xl bg-paper-2 mb-2 last:mb-0 border-l-2"
                        style={{ borderLeftColor: i.t === "good" ? "var(--good)" : i.t === "warn" ? "var(--ink-3)" : "var(--line-strong)" }}>
                        <span>{i.h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="label mb-3">By article — tap for details</div>
                {artIds.map((id) => {
                  const art = articles.find((x) => x.id === id);
                  return (
                    <button key={id} onClick={() => setDetail(id)} className="card card-hover w-full text-left p-4 mb-2.5 flex items-center gap-3">
                      <span className="font-display text-[15px] font-semibold leading-snug min-w-0 truncate flex-1">{art ? art.title : id}</span>
                      <span className="flex gap-3 font-mono text-[11px] font-semibold flex-none">
                        {KINDS.map((k) => {
                          const t = byArt[id][k];
                          return (
                            <span key={k} className={`inline-flex items-center gap-1 ${t ? "" : "text-ink-4"}`} style={t ? { color: "var(--good)" } : undefined}>
                              <KindIcon k={k} size={12} />{t ? t.score + "%" : "—"}
                            </span>
                          );
                        })}
                      </span>
                      <span className="text-ink-4 flex-none">
                        <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                      </span>
                    </button>
                  );
                })}
              </>
            )}
          </>
        )}

        {!loading && !err && detail && (
          <>
            <div className="font-display text-[21px] font-semibold mb-4">{detailArt ? detailArt.title : detail}</div>
            <div className="card p-6 mb-4 grid gap-5 sm:grid-cols-[1fr_auto] items-center">
              <div className="grid grid-cols-2 gap-4">
                <div><div className="font-display text-[30px] font-semibold leading-none">{detailTasks.reduce((a, t) => a + (t.xp || 0), 0)}</div><div className="label mt-2">XP earned here</div></div>
                <div><div className="font-display text-[30px] font-semibold leading-none">{detailTasks.length}/3</div><div className="label mt-2">Tasks done</div></div>
              </div>
              <Ring pct={detailTasks.length ? Math.round(detailTasks.reduce((a, t) => a + t.score, 0) / detailTasks.length) : 0} />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {KINDS.map((k) => {
                const t = detailTasks.find((x) => x.kind === k);
                if (!t) return (
                  <div key={k} className="card p-4 opacity-60">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-ink-2"><KindIcon k={k} />{KIND_LBL[k]}</div>
                    <div className="mt-2 text-[14px] font-medium text-ink-4">Not done yet</div>
                    <div className="font-mono text-[10.5px] text-ink-4 mt-1 leading-relaxed">Open the article and tap Done to try it.</div>
                  </div>
                );
                const pts = histPts(t.history);
                const first = pts.length ? pts[0] : t.score;
                const delta = t.score - first;
                const deltaTxt = pts.length > 1 ? (delta >= 0 ? "▲ +" + delta : "▼ " + delta) + " since first" : "";
                const rows: string[] = [`${t.attempts || 1} attempt${(t.attempts || 1) === 1 ? "" : "s"}${deltaTxt ? " · " + deltaTxt : ""}`];
                if (k === "retelling" && t.seconds) rows.push("Spoke for " + fmtDur(t.seconds));
                if (t.updated_at) rows.push("Last: " + fmtDate(t.updated_at));
                return (
                  <div key={k} className="card p-4">
                    <div className="flex items-center gap-2 text-[13px] font-medium text-ink-2"><KindIcon k={k} />{KIND_LBL[k]}</div>
                    <div className="mt-2 font-display text-[24px] font-semibold">{t.score}%<small className="font-mono text-[11px] font-semibold ml-2" style={{ color: "var(--good)" }}>+{t.xp} XP</small></div>
                    <div className="font-mono text-[10.5px] text-ink-4 mt-1 leading-relaxed">{rows.join(" · ")}</div>
                    <Sparkline hist={t.history} />
                    {pts.length > 1 && <div className="font-mono text-[10.5px] text-ink-4 mt-1.5 leading-relaxed">Scores: {pts.map((v) => v + "%").join(" → ")}</div>}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
