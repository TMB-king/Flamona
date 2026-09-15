"use client";
/* Achievements — 1:1 structural port of legacy /root/flamona/achievements.html:
   page head (Milestones / Achievements. / intro) → ach-hero (conic ring +
   fraction + title/sub) → full badge grid. Badge definitions are the same 15
   as legacy vw-extra.js (via @/lib/dashboard), including the localStorage-backed
   stats (vw_stats, vw_testdone) and the cloud/local activity map (user_state
   .activity, fallback vw_activity). */
import { useEffect, useState } from "react";
import { useVocab } from "@/lib/store";
import { ALL_WORDS } from "@/lib/data";
import { achievements as buildAchievements, fetchActivityAndStats, localActivity, type ActivityMap } from "@/lib/dashboard";

const CSS = `
  @keyframes achUp { from { opacity: 0; transform: translateY(20px) scale(.985); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
  .fade-up { animation: achUp .75s cubic-bezier(.16,.84,.28,1) both; }
  .fade-up.d1 { animation-delay: .07s; } .fade-up.d2 { animation-delay: .14s; } .fade-up.d3 { animation-delay: .21s; }

  .page-head { padding: 48px 0 6px; }
  .page-head h1 { font-family: var(--font-display); font-size: clamp(38px, 6vw, 64px); font-weight: 700; letter-spacing: -.03em; line-height: 1; margin-top: 14px; }
  .page-head p { margin-top: 14px; color: var(--ink-2); font-weight: 300; font-size: 16px; max-width: 56ch; line-height: 1.6; }

  .ach-hero { display: flex; align-items: center; gap: 24px; background: var(--ink); color: var(--inv); border-radius: 22px; padding: 28px 32px; margin: 28px 0 32px; flex-wrap: wrap; }
  .ach-ring { --p: 0; width: 92px; height: 92px; border-radius: 50%; flex: none; display: grid; place-items: center; background: conic-gradient(var(--inv) calc(var(--p)*1%), rgba(255,255,255,.18) 0); }
  .ach-ring span { width: 74px; height: 74px; border-radius: 50%; background: var(--ink); display: grid; place-items: center; font-family: var(--font-display); font-size: 24px; font-weight: 700; }
  .ach-hero h2 { font-family: var(--font-display); font-size: 30px; font-weight: 700; letter-spacing: -.02em; }
  .ach-hero p { font-family: var(--font-mono); font-size: 12px; opacity: .7; margin-top: 6px; letter-spacing: .04em; }

  .badges { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 14px; }
  .badge { border: 1px solid var(--line); border-radius: 18px; padding: 20px; background: var(--surface); transition: transform .18s, border-color .18s; }
  .badge.earned:hover { transform: translateY(-3px); border-color: var(--ink); }
  .badge.locked { opacity: .55; }
  .badge-top { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
  .badge .bic { width: 48px; height: 48px; border-radius: 13px; display: grid; place-items: center; font-size: 22px; background: var(--ink); color: var(--inv); flex: none; }
  .badge.locked .bic { background: var(--paper-3); color: var(--ink-4); }
  .badge .bt { font-family: var(--font-display); font-size: 19px; font-weight: 700; }
  .badge .bd { font-size: 13px; color: var(--ink-2); line-height: 1.5; }
  .badge .bp { height: 6px; border-radius: 999px; background: var(--paper-3); overflow: hidden; margin-top: 14px; }
  .badge .bp i { display: block; height: 100%; background: var(--ink); border-radius: 999px; }
  .badge .bstat { font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); margin-top: 8px; display: block; }
  .badge.earned .bstat { color: var(--ink); }
`;

function Inner() {
  const v = useVocab();
  const [act, setAct] = useState<ActivityMap>(() => (typeof window === "undefined" ? {} : localActivity()));
  const uid = v.user?.id;

  useEffect(() => {
    if (!uid) return;
    let alive = true;
    fetchActivityAndStats(uid).then((r) => { if (alive) setAct(r.activity); });
    return () => { alive = false; };
  }, [uid]);

  const a = buildAchievements({
    learned: v.studiedCount(),
    totalWords: ALL_WORDS.length,
    activity: act,
    level: v.level(),
    saved: v.bookmarkCount(),
  });
  const earned = a.filter((x) => x.earned).length;
  const pct = a.length ? Math.round((earned / a.length) * 100) : 0;
  const all = earned === a.length;

  return (
    <main className="wrap py-8 lg:py-10">
      <style>{CSS}</style>

      <header className="page-head">
        <div className="eyebrow fade-up"><span className="rule" />Milestones</div>
        <h1 className="fade-up d1">Achievements.</h1>
        <p className="fade-up d2">Every badge marks real progress — words learned, streaks kept, accuracy earned. Keep studying and they unlock automatically.</p>
      </header>

      <div className="ach-hero fade-up d2">
        <div className="ach-ring" style={{ "--p": pct } as React.CSSProperties}><span>{earned}/{a.length}</span></div>
        <div>
          <h2>{all ? "All badges unlocked! ★" : `${earned} of ${a.length} unlocked`}</h2>
          <p>{all ? "You completed every milestone — incredible." : "Keep studying to unlock the rest."}</p>
        </div>
      </div>

      <div className="badges fade-up d3">
        {a.map((x) => (
          <div key={x.id} className={"badge " + (x.earned ? "earned" : "locked")}>
            <div className="badge-top"><span className="bic">{x.icon}</span><span className="bt">{x.name}</span></div>
            <div className="bd">{x.desc}</div>
            {!x.earned && <div className="bp"><i style={{ width: Math.round(x.progress * 100) + "%" }} /></div>}
            <span className="bstat">{x.earned ? "✓ Unlocked" : Math.round(x.progress * 100) + "% there"}</span>
          </div>
        ))}
      </div>
    </main>
  );
}

export default function Achievements() { return <Inner />; }
