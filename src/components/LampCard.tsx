"use client";
/* The morning card on the dashboard.
   It appears only while there is an issue the learner has not opened —
   a magazine that nags every day stops being a pleasure. Once today's
   piece is read, the card steps aside. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { sfx } from "@/lib/sfx";
import { fetchUnread, readLampLevel, issueDate, CAT_LABEL, type LampUnread, type LampLevel } from "@/lib/lamp";

export default function LampCard() {
  const t = useT();
  const { user } = useVocab();
  const [u, setU] = useState<LampUnread | null>(null);
  const [lv, setLv] = useState<LampLevel>("b1");

  useEffect(() => { setLv(readLampLevel()); }, []);
  useEffect(() => {
    if (!user?.id) { setU(null); return; }
    let alive = true;
    const load = () => { void fetchUnread().then((r) => { if (alive) setU(r); }); };
    load();
    window.addEventListener("fl-lamp", load);
    return () => { alive = false; window.removeEventListener("fl-lamp", load); };
  }, [user?.id]);

  const l = u?.latest;
  if (!u || !l || l.seen) return null;

  const more = Math.max(0, (u.count || 1) - 1);

  return (
    <section className="lamp-card fade-up" aria-label="The Lamp">
      <style>{`
        .lamp-card { position: relative; overflow: hidden; display: flex; align-items: center; justify-content: space-between;
          gap: 22px; flex-wrap: wrap; margin: 18px 0 26px; padding: 24px 28px; border: 1.5px solid var(--ink); border-radius: 22px;
          background: var(--surface); box-shadow: 0 5px 0 var(--ink); }
        .lamp-card .orn { position: absolute; right: -60px; top: -70px; width: 210px; height: 210px; opacity: .07; pointer-events: none;
          background: url('/lessons/n-rosette.webp') center / contain no-repeat; }
        .dark .lamp-card .orn { filter: invert(1); }
        .lamp-card .lc-l { min-width: 0; flex: 1 1 300px; }
        .lamp-card .lc-k { display: flex; align-items: center; gap: 9px; flex-wrap: wrap;
          font-family: var(--font-mono); font-size: 10px; letter-spacing: .13em; text-transform: uppercase; color: var(--ink-3); }
        .lamp-card .lc-new { background: var(--ink); color: var(--inv); border-radius: 100px; padding: 3px 9px; letter-spacing: .1em; }
        .lamp-card .lc-dot { width: 3px; height: 3px; border-radius: 50%; background: var(--ink-4); }
        .lamp-card h3 { font-family: var(--font-display); font-size: clamp(21px, 2.6vw, 28px); font-weight: 700;
          letter-spacing: -.025em; line-height: 1.14; margin-top: 10px; }
        .lamp-card .lamp-more { font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-3); margin-top: 8px; }
        .lamp-card .lc-btn { flex: none; display: inline-flex; align-items: center; gap: 8px; border: 1.5px solid var(--ink);
          background: var(--ink); color: var(--inv); border-radius: 100px; padding: 12px 22px;
          font-family: var(--font-sans); font-size: 14.5px; font-weight: 600; text-decoration: none; white-space: nowrap; }
        .lamp-card .lc-btn .ar { transition: transform .18s var(--ease); }
        .lamp-card .lc-btn:hover .ar { transform: translateX(4px); }
        @media (max-width: 560px) {
          .lamp-card { padding: 20px; border-radius: 17px; box-shadow: 0 4px 0 var(--ink); }
          .lamp-card .lc-btn { width: 100%; justify-content: center; }
        }
      `}</style>
      <span className="orn" aria-hidden />
      <div className="lc-l">
        <div className="lc-k">
          <span className="lc-new">The Lamp</span>
          <span>{issueDate(l.publish_at)}</span>
          <i className="lc-dot" aria-hidden />
          <span>{CAT_LABEL[l.cat] || l.cat}</span>
          {l.kicker && <><i className="lc-dot" aria-hidden /><span>{l.kicker}</span></>}
        </div>
        <h3>{l.title?.[lv] || l.title?.b1}</h3>
        {more > 0 && <div className="lamp-more">{more === 1 ? t("1 earlier morning is still unopened") : t("{n} earlier mornings are still unopened", { n: more })}</div>}
      </div>
      <Link href={`/lamp/${l.slug}`} className="lc-btn" onClick={() => sfx.tap()}>
        {t("Read it")} <span className="ar" aria-hidden>→</span>
      </Link>
    </section>
  );
}
