"use client";
/* /soon?f=<slug> — what is coming to Flamona. With ?f= one feature stands
   at the top as a big card; below it, everything else on the way. */
import { Suspense, useEffect, useState } from "react";
import { K } from "@/lib/keys";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SOON, soonBySlug } from "@/lib/soon";
import { sfx } from "@/lib/sfx";
import { useT, useLang } from "@/lib/i18n";

function SoonBody() {
  const t = useT();
  const lang = useLang();
  const sp = useSearchParams();
  const f = soonBySlug(sp.get("f") || "");
  const [notified, setNotified] = useState<Record<string, boolean>>({});
  useEffect(() => {
    try { setNotified(JSON.parse(localStorage.getItem(K.notify) || "{}")); } catch {}
  }, []);
  const notify = (slug: string) => {
    sfx.pop();
    const n = { ...notified, [slug]: !notified[slug] }; setNotified(n);
    try { localStorage.setItem(K.notify, JSON.stringify(n)); } catch {}
    void import("@/lib/progress").then((m) => m.queueSync());
  };
  const groups: { k: "entertainment" | "mock" | "feature"; label: string }[] = [
    { k: "entertainment", label: t("Entertainment") }, { k: "mock", label: t("Mock tests") }, { k: "feature", label: t("Features") },
  ];

  return (
    <main className="wrap py-8 lg:py-10 sn">
      <span className="sn-orn" aria-hidden />
      <div className="page-head">
        <div className="sn-k">{t("Coming soon")}</div>
        <h1>{f ? t(f.title) : t("What's next")}</h1>
        <p>{f ? (lang === "uz" ? f.uz : f.sub) : t("Flamona grows every month. Here is what is being built right now, roughly in order. Tap Notify me — the choice is saved to your account and the owl will tell you the day it opens.")}</p>
      </div>

      {f && (
        <section className="sn-hero">
          <span className="sn-big-ic" aria-hidden>{f.icon}</span>
          <div>
            <span className="sn-eta">{t("Coming")} · {t(f.eta)}</span>
            <h2>{t(f.title)}</h2>
            <p>{lang === "uz" ? f.uz : f.sub}</p>
            <button className={`sn-btn ${notified[f.slug] ? "on" : ""}`} onClick={() => notify(f.slug)}>{notified[f.slug] ? t("✓ You'll be told") : t("Notify me")}</button>
          </div>
        </section>
      )}

      {groups.map((g) => (
        <section key={g.k}>
          <div className="sect"><span className="no">{g.label}</span><span className="rule" /></div>
          <div className="sn-grid">
            {SOON.filter((s) => s.kind === g.k).map((s) => (
              <div key={s.slug} className={`sn-card ${f?.slug === s.slug ? "cur" : ""}`}>
                <span className="sn-ic" aria-hidden>{s.icon}</span>
                <b>{t(s.title)}</b>
                <p>{lang === "uz" ? s.uz : s.sub}</p>
                <div className="sn-foot">
                  <span className="sn-eta">{t(s.eta)}</span>
                  <button className={`sn-mini ${notified[s.slug] ? "on" : ""}`} onClick={() => notify(s.slug)}>{notified[s.slug] ? "✓" : t("Notify me")}</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <p className="sn-fine">{(() => {
        const parts = t("Have an idea? Tell Flamona in the {chat}, it keeps a list.").split("{chat}");
        return <>{parts[0]}<Link href="/chat">{t("chat")}</Link>{parts[1]}</>;
      })()}</p>

      <style>{`
        .sn { position: relative; }
        .sn-orn { position: absolute; right: -60px; top: -10px; width: 300px; aspect-ratio: 1; opacity: .12; pointer-events: none; background: url('/lessons/n-rosette.webp') center / contain no-repeat;
          -webkit-mask-image: radial-gradient(circle at 60% 40%, #000 35%, transparent 72%); mask-image: radial-gradient(circle at 60% 40%, #000 35%, transparent 72%); }
        .dark .sn-orn { filter: invert(1); }
        .page-head { padding: 40px 0 6px; position: relative; }
        .sn-k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-3); }
        .page-head h1 { font-family: var(--font-display); font-size: clamp(38px, 6vw, 64px); font-weight: 700; letter-spacing: -.03em; line-height: 1; margin-top: 12px; }
        .page-head p { margin-top: 14px; color: var(--ink-2); font-size: 16px; max-width: 58ch; line-height: 1.6; }
        .sn-hero { display: flex; gap: 22px; align-items: center; margin-top: 26px; border: 1.5px solid var(--ink); border-radius: 24px; background: var(--ink); color: var(--inv); padding: 28px 30px; box-shadow: 0 6px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); position: relative; overflow: hidden; }
        .sn-hero::after { content: ''; position: absolute; right: -30px; bottom: -40px; width: 240px; height: 240px; background: url('/lessons/n-girih.webp') center / contain no-repeat; filter: invert(1); opacity: .1; pointer-events: none; }
        .dark .sn-hero::after { filter: none; }
        .sn-big-ic { font-size: 64px; line-height: 1; flex: none; }
        .sn-hero h2 { margin: 4px 0 0; font-family: var(--font-display); font-size: clamp(26px,4vw,38px); font-weight: 700; letter-spacing: -.02em; }
        .sn-hero p { margin: 8px 0 0; max-width: 60ch; font-size: 15px; line-height: 1.6; opacity: .85; }
        .sn-eta { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .14em; text-transform: uppercase; opacity: .7; }
        .sn-btn { margin-top: 14px; padding: 10px 18px; border-radius: 100px; border: 1.5px solid var(--inv); background: var(--inv); color: var(--ink); font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; }
        .sn-btn.on { background: transparent; color: var(--inv); }
        .sect { display: flex; align-items: center; gap: 14px; margin: 34px 0 14px; }
        .sect .no { font-family: var(--font-mono); font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); white-space: nowrap; }
        .sect .rule { flex: 1; height: 1px; background: var(--line); }
        .sn-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 14px; }
        .sn-card { display: flex; flex-direction: column; gap: 8px; border: 1px solid var(--line-strong); border-radius: 20px; background: var(--paper-2); padding: 20px 20px 16px; transition: border-color .18s, transform .18s var(--ease); }
        .sn-card:hover { border-color: var(--ink); transform: translateY(-2px); }
        .sn-card.cur { border: 1.5px solid var(--ink); background: var(--surface); box-shadow: 0 5px 0 var(--ink); }
        .sn-ic { font-size: 26px; line-height: 1; }
        .sn-card b { font-family: var(--font-display); font-size: 20px; font-weight: 600; letter-spacing: -.01em; }
        .sn-card p { margin: 0; font-size: 13.5px; line-height: 1.55; color: var(--ink-2); }
        .sn-foot { display: flex; justify-content: space-between; align-items: center; margin-top: auto; padding-top: 10px; }
        .sn-card .sn-eta { color: var(--ink-3); opacity: 1; }
        .sn-mini { padding: 6px 12px; border-radius: 100px; border: 1px solid var(--line-strong); background: transparent; color: var(--ink); font-family: var(--font-sans); font-size: 12px; font-weight: 600; cursor: pointer; }
        .sn-mini.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
        .sn-fine { margin: 30px 0 0; font-size: 13px; color: var(--ink-3); }
        .sn-fine a { color: var(--ink); }
        @media (max-width: 640px) { .sn-hero { flex-direction: column; align-items: flex-start; } }
      `}</style>
    </main>
  );
}

export default function SoonPage() {
  return <Suspense fallback={null}><SoonBody /></Suspense>;
}
