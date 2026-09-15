"use client";
/* /product-video — a public page, no account needed: the Flamona product
   video (a YouTube id kept in the `product_video` table, row 1, readable by
   anyone through row-level security). Ported from the legacy
   product-video.html; same states: loading → video / not up yet / error. */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";

interface Row { youtube_id?: string | null; title?: string | null; description?: string | null; updated_at?: string | null }
const VALID_ID = /^[A-Za-z0-9_-]{11}$/;

export default function ProductVideoPage() {
  const { state, applyTheme, user } = useVocab();
  const [phase, setPhase] = useState<"loading" | "video" | "empty" | "error">("loading");
  const [row, setRow] = useState<Row | null>(null);

  const load = useCallback(async () => {
    setPhase("loading");
    if (!hasSupabase) { setPhase("error"); return; }
    try {
      const { data, error } = await supabase().from("product_video").select("youtube_id,title,description,updated_at").eq("id", 1).limit(1);
      if (error) throw error;
      const r = (data && data[0]) as Row | undefined;
      const id = r ? String(r.youtube_id || "") : "";
      if (!r || !id || !VALID_ID.test(id)) { setPhase("empty"); return; }
      setRow(r); setPhase("video");
      if (r.title) document.title = `${r.title} — Flamona`;
    } catch { setPhase("error"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const id = row?.youtube_id || "";
  const toggleTheme = () => applyTheme(state.theme === "dark" ? "light" : "dark");
  const start = user ? "/dashboard" : "/auth";

  return (
    <div className="pv">
      <header className="pv-head">
        <div className="pv-in">
          <Link className="pv-brand" href="/" aria-label="Flamona home">
            <span className="pv-mark">
              <img src="/logo.png?v=3" alt="" className="block dark:hidden" />
              <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block" />
            </span>
            <em>Flamona</em>
          </Link>
          <div className="pv-right">
            <Link className="pv-lnk" href="/">Home</Link>
            {!user && <Link className="pv-lnk" href="/auth">Log in</Link>}
            <button className="pv-tgl" onClick={toggleTheme} aria-label="Toggle dark and light theme">
              {state.theme === "dark"
                ? <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2.4M12 19.6V22M4.2 4.2 5.9 5.9M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8 5.9 18.1M18.1 5.9 19.8 4.2" /></svg>
                : <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>}
            </button>
            <Link className="pv-cta" href={start}>{user ? "Open Flamona" : "Start free"}</Link>
          </div>
        </div>
      </header>

      <main className="pv-main">
        <span className="pv-corner tl" aria-hidden /><span className="pv-corner tr" aria-hidden />
        <div className="pv-top">
          <span className="pv-eyebrow"><i />Product video</span>
          <h1>{row?.title || "See Flamona in motion"}</h1>
          <p className="pv-lede">{row?.description || "A short look at what happens inside — the Lifelong Learning road, the AI tutor, speaking mocks and the clock. No account needed to watch."}</p>
        </div>

        {phase === "loading" && <div className="pv-stage"><div className="pv-ratio loading" /></div>}

        {phase === "video" && (
          <div className="pv-stage">
            <div className="pv-ratio">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1&playsinline=1`}
                title={row?.title || "Flamona product video"} loading="lazy"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
            </div>
          </div>
        )}

        {phase === "empty" && (
          <div className="pv-stage"><div className="pv-state">
            <span className="pv-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="m10 8 6 4-6 4V8z" /><rect x="2" y="4" width="20" height="16" rx="3" /></svg></span>
            <b>The video is not up yet</b>
            <p>We are still cutting it. Come back in a little while — or start using Flamona now, it explains itself faster than a video does.</p>
            <Link className="pv-cta" href={start}>Start free</Link>
          </div></div>
        )}

        {phase === "error" && (
          <div className="pv-stage"><div className="pv-state">
            <span className="pv-ic"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5M12 16.4h.01" /></svg></span>
            <b>Could not load the video</b>
            <p>Something went wrong between here and our server. Your connection may be the reason.</p>
            <button className="pv-ghost" onClick={load}>Try again</button>
          </div></div>
        )}

        {phase === "video" && (
          <div className="pv-below">
            <span className="pv-meta">{row?.updated_at ? `Updated ${new Date(row.updated_at).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" })}` : ""}</span>
            <span className="pv-actions">
              <a className="pv-lnk" href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
              <Link className="pv-cta" href={start}>{user ? "Open Flamona" : "Start free"}</Link>
            </span>
          </div>
        )}
      </main>

      <footer className="pv-foot">
        <div className="pv-in">
          <span>© 2026 Flamona. As wise as an owl.</span>
          <nav aria-label="Footer"><Link href="/">Home</Link><Link href="/pricing">Pricing</Link><Link href="/soon">Coming soon</Link><Link href="/auth">Log in</Link></nav>
        </div>
      </footer>

      <style>{`
        .pv { min-height: 100dvh; background: var(--paper); color: var(--ink); font-family: var(--font-sans); display: flex; flex-direction: column; }
        .pv-head { position: sticky; top: 0; z-index: 60; background: color-mix(in srgb, var(--paper) 78%, transparent); backdrop-filter: blur(16px) saturate(1.4); -webkit-backdrop-filter: blur(16px) saturate(1.4); border-bottom: 1px solid var(--line); }
        .pv-in { max-width: 1120px; margin: 0 auto; padding: 14px clamp(20px,5vw,40px); display: flex; align-items: center; justify-content: space-between; gap: 16px; }
        .pv-brand { display: inline-flex; align-items: center; gap: 10px; color: var(--ink); text-decoration: none; }
        .pv-mark { width: 36px; height: 36px; display: grid; place-items: center; }
        .pv-mark img { width: 100%; height: 100%; object-fit: contain; }
        .pv-brand em { font-family: var(--font-display); font-style: normal; font-weight: 700; font-size: 21px; letter-spacing: -.01em; line-height: 1; transform: translateY(2px); }
        .pv-right { display: flex; align-items: center; gap: 12px; }
        .pv-lnk { font-size: 14.5px; font-weight: 500; color: var(--ink-3); white-space: nowrap; text-decoration: none; transition: color .2s; }
        .pv-lnk:hover { color: var(--ink); }
        .pv-tgl { width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--line-strong); background: transparent; color: var(--ink); cursor: pointer; display: grid; place-items: center; padding: 0; }
        .pv-tgl:hover { border-color: var(--ink); }
        .pv-cta { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; font-size: 14.5px; padding: 11px 22px; border-radius: 100px; background: var(--ink); color: var(--inv); border: 1.5px solid var(--ink); white-space: nowrap; text-decoration: none; box-shadow: 0 4px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); }
        .pv-cta:active { transform: translateY(2px); box-shadow: none; }
        .pv-main { position: relative; flex: 1; width: 100%; max-width: 1000px; margin: 0 auto; padding: 0 clamp(20px,5vw,40px) 90px; }
        .pv-corner { position: absolute; top: 10px; width: 110px; height: 110px; background: url('/lessons/e-corner.webp') center / contain no-repeat; opacity: .5; pointer-events: none; }
        .pv-corner.tl { left: -10px; } .pv-corner.tr { right: -10px; transform: scaleX(-1); }
        .dark .pv-corner { filter: invert(1); }
        .pv-top { padding-top: clamp(34px,6vw,60px); position: relative; }
        .pv-eyebrow { display: inline-flex; align-items: center; gap: 10px; font-family: var(--font-mono); font-size: 11px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-4); }
        .pv-eyebrow i { display: block; width: 26px; height: 1px; background: currentColor; }
        .pv-top h1 { font-family: var(--font-display); font-size: clamp(32px,5.4vw,56px); font-weight: 700; letter-spacing: -.025em; line-height: 1.06; margin: 16px 0 0; }
        .pv-lede { margin: 16px 0 0; font-size: clamp(15.5px,1.6vw,18px); color: var(--ink-2); max-width: 62ch; line-height: 1.6; }
        .pv-stage { margin-top: 38px; border: 1.5px solid var(--ink); border-radius: 22px; overflow: hidden; background: var(--surface); box-shadow: 0 6px 0 var(--ink); }
        .pv-ratio { position: relative; width: 100%; aspect-ratio: 16 / 9; background: var(--paper-2); }
        .pv-ratio > iframe { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; display: block; }
        .pv-ratio.loading { animation: pvPulse 1.5s ease-in-out infinite; }
        @keyframes pvPulse { 0%,100% { opacity: 1; } 50% { opacity: .45; } }
        .pv-state { display: grid; place-items: center; text-align: center; padding: clamp(48px,10vw,96px) 24px; gap: 12px; }
        .pv-ic { width: 46px; height: 46px; border-radius: 50%; border: 1px solid var(--line-strong); display: grid; place-items: center; color: var(--ink-3); }
        .pv-state b { font-family: var(--font-display); font-size: 20px; font-weight: 600; }
        .pv-state p { margin: 0; color: var(--ink-2); font-size: 14.5px; max-width: 44ch; line-height: 1.6; }
        .pv-ghost { margin-top: 6px; font-size: 14px; font-weight: 600; padding: 10px 20px; border-radius: 100px; border: 1px solid var(--line-strong); background: transparent; color: var(--ink); cursor: pointer; font-family: inherit; }
        .pv-ghost:hover { border-color: var(--ink); }
        .pv-below { margin-top: 22px; display: flex; flex-wrap: wrap; align-items: center; gap: 14px 20px; justify-content: space-between; }
        .pv-meta { font-size: 13px; color: var(--ink-4); }
        .pv-actions { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; }
        .pv-foot { border-top: 1px solid var(--line); }
        .pv-foot .pv-in { max-width: 1000px; padding: 28px clamp(20px,5vw,40px); flex-wrap: wrap; color: var(--ink-4); font-size: 13px; }
        .pv-foot nav { display: flex; flex-wrap: wrap; gap: 22px; font-size: 14px; }
        .pv-foot nav a { color: var(--ink-3); text-decoration: none; } .pv-foot nav a:hover { color: var(--ink); }
        @media (max-width: 560px) { .pv-right .pv-cta { display: none; } .pv-corner { width: 70px; height: 70px; } }
      `}</style>
    </div>
  );
}
