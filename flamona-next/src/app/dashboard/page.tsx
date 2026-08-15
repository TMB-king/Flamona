"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useVocab } from "@/lib/store";
import { wordOfDay } from "@/lib/data";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Guard from "@/components/Guard";
import Speaker from "@/components/Speaker";
import { Flame, Bolt, Bookmark, Refresh, Arrow, Trophy } from "@/components/Icons";

function Ring({ pct, size = 92 }: { pct: number; size?: number }) {
  const r = (size - 10) / 2, c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--paper-3)" strokeWidth="7" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--ink)" strokeWidth="7" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c - (c * Math.min(100, pct)) / 100} style={{ transition: "stroke-dashoffset .8s cubic-bezier(.2,.7,.2,1)" }} />
    </svg>
  );
}

function Inner() {
  const v = useVocab();
  const [board, setBoard] = useState<{ name: string; xp: number; level?: number }[]>([]);
  const lp = v.levelProgress();
  const goal = v.dailyGoal();
  const acc = v.access();
  const wod = wordOfDay();
  const due = v.dueReviews().length;
  const studied = v.studiedCount();

  useEffect(() => { v.leaderboard(6).then(setBoard); }, [v]);

  return (
    <>
      <Nav />
      <main className="wrap py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow"><span className="rule" />{new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}</div>
            <h1 className="mt-3 font-display text-[clamp(34px,5vw,52px)] font-semibold tracking-tightest leading-none">
              Welcome back, {v.user?.name.split(" ")[0]}.
            </h1>
          </div>
          <Link href="/study" className="btn btn-primary">Continue studying <span className="ar">→</span></Link>
        </div>

        {acc.trial && !acc.pro && (
          <div className="mt-6 rounded-lg border border-line-strong px-5 py-3.5 flex flex-wrap items-center justify-between gap-3" style={{ background: "var(--paper-2)" }}>
            <span className="text-[14px] text-ink-2">
              {acc.expired ? "Your free trial has ended." : `Free trial — ${acc.daysLeft} day${acc.daysLeft === 1 ? "" : "s"} left.`}
            </span>
            <Link href="/pricing" className="btn btn-ghost btn-sm">See plans <span className="ar">→</span></Link>
          </div>
        )}

        {/* top stat row */}
        <div className="mt-7 grid gap-4 md:grid-cols-[1.3fr_1fr_1fr]">
          {/* level card */}
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div className="label">Level {lp.lvl}</div>
              <div className="font-mono text-[11px] text-ink-3">{v.state.xp} XP</div>
            </div>
            <div className="mt-4 font-display text-[44px] font-semibold tracking-tightest leading-none">{v.state.xp.toLocaleString()} <span className="text-ink-3 text-[22px]">XP</span></div>
            <div className="meter mt-4"><i style={{ width: `${Math.max(4, lp.pct)}%` }} /></div>
            <div className="mt-2 font-mono text-[10.5px] text-ink-4">{lp.next - v.state.xp} XP to level {lp.lvl + 1}</div>
          </div>
          {/* streak */}
          <Tile icon={<Flame size={18} />} big={`${v.state.streak}`} label="Day streak" sub={v.state.streak > 0 ? "Keep it alive today" : "Study to start one"} />
          {/* daily goal ring */}
          <div className="card p-6 flex items-center gap-5">
            <div className="relative grid place-items-center">
              <Ring pct={goal.pct} />
              <span className="absolute font-display text-[18px] font-semibold">{goal.count}/{goal.goal}</span>
            </div>
            <div>
              <div className="label">Daily goal</div>
              <div className="mt-1.5 text-[14px] text-ink-2 font-light max-w-[18ch]">{goal.met ? "Done for today — nice work." : "Words studied today."}</div>
            </div>
          </div>
        </div>

        {/* mid grid */}
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr_1fr]">
          <QuickStat href="/study" icon={<Bolt size={16} />} n={studied} label="Words studied" />
          <QuickStat href="/bookmarks" icon={<Bookmark size={16} />} n={v.bookmarkCount()} label="Bookmarked" />
          <QuickStat href="/review" icon={<Refresh size={16} />} n={due} label="Due for review" cta={due > 0 ? "Review now" : "All caught up"} />
        </div>

        {/* word of day + leaderboard */}
        <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="eyebrow"><span className="rule" />Word of the day</div>
              <span className="chip">{wod.cefr}</span>
            </div>
            <div className="flex items-baseline gap-4 flex-wrap">
              <span className="font-display text-[clamp(36px,5vw,52px)] font-semibold tracking-tightest leading-none">{wod.word}</span>
              <Speaker word={wod.word} />
              <span className="font-display italic text-ink-3">{wod.pos}</span>
            </div>
            <p className="mt-3 text-[14.5px] leading-relaxed text-ink-2 font-light max-w-[60ch]">{wod.en}</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-ink-3 font-light max-w-[60ch]">{wod.uz}</p>
            <Link href="/study" className="mt-5 inline-flex btn btn-ghost btn-sm">Study this unit <span className="ar">→</span></Link>
          </div>

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="eyebrow"><span className="rule" />Leaderboard</div>
              <Trophy size={16} className="text-ink-3" />
            </div>
            <ol className="space-y-1">
              {(board.length ? board : [{ name: v.user?.name || "You", xp: v.state.xp }]).map((r, i) => (
                <li key={i} className="flex items-center gap-3 py-2 border-b border-line last:border-0">
                  <span className="font-mono text-[12px] text-ink-4 w-5">{i + 1}</span>
                  <span className="w-7 h-7 rounded-full bg-paper-3 grid place-items-center font-display text-[13px] font-semibold">{r.name.charAt(0).toUpperCase()}</span>
                  <span className="text-[14px] font-medium truncate flex-1">{r.name}</span>
                  <span className="font-mono text-[12px] text-ink-3">{r.xp} XP</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Tile({ icon, big, label, sub }: { icon: React.ReactNode; big: string; label: string; sub: string }) {
  return (
    <div className="card p-6">
      <div className="flex items-center gap-2.5 text-ink-3">{icon}<span className="label">{label}</span></div>
      <div className="mt-3 font-display text-[44px] font-semibold tracking-tightest leading-none">{big}</div>
      <div className="mt-2 text-[13px] text-ink-3 font-light">{sub}</div>
    </div>
  );
}
function QuickStat({ href, icon, n, label, cta }: { href: string; icon: React.ReactNode; n: number; label: string; cta?: string }) {
  return (
    <Link href={href} className="card card-hover p-6 flex items-center justify-between">
      <div>
        <div className="flex items-center gap-2.5 text-ink-3">{icon}<span className="label">{label}</span></div>
        <div className="mt-3 font-display text-[34px] font-semibold tracking-tightest leading-none">{n}</div>
        {cta && <div className="mt-1.5 font-mono text-[10.5px] text-ink-4">{cta}</div>}
      </div>
      <span className="text-ink-4"><Arrow size={18} /></span>
    </Link>
  );
}

export default function Dashboard() { return <Guard><Inner /></Guard>; }
