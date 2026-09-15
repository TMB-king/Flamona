"use client";
/* The road asks once, kindly: what level are you? Pick it, or find it with
   the test. Nothing is locked — a learner who wants to start reading straight
   away can. Afterwards the answer lives as a small chip at the top of the
   road, and tapping the chip opens this again. */
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { sfx } from "@/lib/sfx";
import { K } from "@/lib/keys";

export type Band = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
const BANDS: Band[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
const NOTE: Record<Band, { en: string; uz: string }> = {
  A1: { en: "Just starting — a few words", uz: "Endi boshlayapman — bir necha so'z" },
  A2: { en: "Basics — simple sentences", uz: "Asoslar — oddiy gaplar" },
  B1: { en: "Getting by — everyday talk", uz: "O'rtacha — kundalik suhbat" },
  B2: { en: "Comfortable in most talk", uz: "Suhbatlarning ko'pida erkinman" },
  C1: { en: "Advanced — fluent and precise", uz: "Yuqori — erkin va aniq" },
  C2: { en: "Near-native", uz: "Ona tilisiga yaqin" },
};


export function useLevel() {
  const { user, ready } = useVocab();
  const [level, setLevel] = useState<Band | null>(null);
  const [known, setKnown] = useState<boolean | null>(null);

  const load = useCallback(async () => {
    if (!ready) return;
    if (!user?.id || !hasSupabase) { setKnown(true); return; }
    try {
      const me = user.id;
      const { data } = await supabase().rpc("placement_get");
      /* the account may have changed while the network was busy */
      if (me !== user?.id) return;
      const r = (data || {}) as { level?: Band; known?: boolean };
      setLevel(r.level ?? null);
      setKnown(!!r.known);
      try { if (r.level) localStorage.setItem(K.level, r.level); } catch {}
    } catch { setKnown(true); }
  }, [ready, user?.id]);

  useEffect(() => {
    try { const l = localStorage.getItem(K.level) as Band | null; if (l) setLevel(l); } catch {}
    void load();
  }, [load]);

  const save = useCallback(async (b: Band) => {
    setLevel(b); setKnown(true);
    try { localStorage.setItem(K.level, b); } catch {}
    if (!user?.id || !hasSupabase) return;
    try { await supabase().rpc("placement_set_level", { p_level: b }); } catch {}
  }, [user?.id]);

  return { level, known, save, reload: load };
}

export default function LevelAsk({ lang, level, onPick, onClose, forced }: {
  lang: "en" | "uz"; level: Band | null; onPick: (b: Band) => void; onClose: () => void; forced?: boolean;
}) {
  const uz = lang === "uz";
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  useEffect(() => { try { localStorage.setItem(K.levelAsked, "1"); } catch {} }, []);

  return (
    <div className="lv-wrap" role="dialog" aria-modal="true" aria-labelledby="lv-title">
      <div className="lv-dim" onClick={onClose} />
      <div className="lv">
        <span className="lv-orn" aria-hidden />
        <span className="lv-k">{uz ? "Sizning darajangiz" : "Your level"}</span>
        <h2 id="lv-title">{uz ? "Ingliz tilingiz qaysi darajada?" : "What level is your English?"}</h2>
        <p>
          {uz
            ? "Bilsangiz, tanlang. Bilmasangiz — 60 savollik test aniqlab beradi. Xohlagan payt o'zgartirasiz, xohlagancha topshirasiz. Vijdon o'zingizda."
            : "If you know it, pick it. If you don't, the 60-question test will find it. You can change it any time and retake the test as often as you like."}
        </p>
        <div className="lv-grid">
          {BANDS.map((b) => (
            <button key={b} className={`lv-b ${level === b ? "on" : ""}`} onClick={() => { sfx.pop(); onPick(b); }}>
              <b>{b}</b>
              <span>{uz ? NOTE[b].uz : NOTE[b].en}</span>
            </button>
          ))}
        </div>
        <div className="lv-acts">
          <Link href="/placement" className="lv-btn solid" onClick={() => sfx.tap()}>
            {uz ? "Test bilan aniqlash →" : "Find it with the test →"}
          </Link>
          <button className="lv-btn" onClick={() => { sfx.tap(); onClose(); }}>
            {forced ? (uz ? "Keyinroq" : "Later") : (uz ? "Yopish" : "Close")}
          </button>
        </div>
      </div>
      <style>{`
        .lv-wrap { position: fixed; inset: 0; z-index: 90; display: grid; place-items: center; padding: 18px; }
        .lv-dim { position: absolute; inset: 0; background: rgba(0,0,0,.42); }
        .lv { position: relative; overflow: hidden; width: min(560px, 100%); max-height: 92vh; overflow-y: auto;
          border: 1.5px solid var(--ink); border-radius: 24px; background: var(--surface); padding: 28px 28px 24px;
          box-shadow: 0 8px 0 var(--ink), var(--shadow-lg); animation: lvIn .32s var(--ease) both; }
        @keyframes lvIn { from { opacity: 0; transform: translateY(14px) scale(.98); } to { opacity: 1; transform: none; } }
        .lv-orn { position: absolute; right: -60px; bottom: -70px; width: 240px; height: 240px; opacity: .08; pointer-events: none;
          background: url('/lessons/n-rosette.webp') center / contain no-repeat; }
        .dark .lv-orn { filter: invert(1); }
        .lv-k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-3); }
        .lv h2 { font-family: var(--font-display); font-size: clamp(24px, 4vw, 34px); font-weight: 700; letter-spacing: -.025em; line-height: 1.1; margin: 8px 0 0; }
        .lv p { margin: 12px 0 0; font-size: 14.5px; line-height: 1.6; color: var(--ink-2); }
        .lv-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px; margin-top: 20px; }
        .lv-b { text-align: left; padding: 12px 14px; border: 1px solid var(--line-strong); border-radius: 14px; background: var(--paper-2);
          color: var(--ink); cursor: pointer; transition: border-color .15s, transform .15s var(--ease); }
        .lv-b:hover { border-color: var(--ink); transform: translateY(-2px); }
        .lv-b.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
        .lv-b b { display: block; font-family: var(--font-display); font-size: 20px; font-weight: 700; }
        .lv-b span { display: block; margin-top: 2px; font-size: 12px; opacity: .8; }
        .lv-acts { display: flex; gap: 9px; align-items: center; flex-wrap: wrap; margin-top: 20px; }
        .lv-btn { padding: 11px 18px; border-radius: 100px; border: 1.5px solid var(--line-strong); background: transparent; color: var(--ink);
          text-decoration: none; font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; }
        .lv-btn.solid { background: var(--ink); color: var(--inv); border-color: var(--ink); }
        @media (max-width: 480px) { .lv { padding: 22px 18px 20px; border-radius: 18px; } .lv-grid { grid-template-columns: 1fr; } }
      `}</style>
    </div>
  );
}
