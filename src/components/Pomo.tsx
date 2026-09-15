"use client";
/* Pomo — the system-wide Pomodoro runner. It has no pill any more: the timer
   itself lives on the /clock page. This component keeps a running session
   ticking on every other page, counts time online, and when a session ends
   it rings the bell and shows a small card for a while: "Focus done —
   Back to clock · Settings". */
import { useEffect, useRef, useState } from "react";
import { K } from "@/lib/keys";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useVocab } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import { usePomo, mmss } from "@/lib/pomo";

export default function Pomo() {
  const { user } = useVocab();
  const pathname = usePathname();
  const onClock = pathname === "/clock";
  const [toast, setToast] = useState<{ mode: "focus" | "break"; minutes: number } | null>(null);
  const hide = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { s, running } = usePomo(!onClock, (mode, minutes) => {
    setToast({ mode, minutes });
    if (hide.current) clearTimeout(hide.current);
    hide.current = setTimeout(() => setToast(null), 30000);
  });

  /* time online: every visible 15 seconds counted into fl_online[date] */
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      try {
        const o = JSON.parse(localStorage.getItem(K.online) || "{}") as Record<string, number>;
        const d = new Date().toISOString().slice(0, 10); o[d] = (o[d] || 0) + 15;
        localStorage.setItem(K.online, JSON.stringify(o));
        if ((o[d] || 0) % 300 === 0) void import("@/lib/progress").then((m) => m.queueSync());
      } catch {}
    }, 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => () => { if (hide.current) clearTimeout(hide.current); }, []);
  if (!user || onClock || !toast) return null;

  return (
    <div className="pmt" role="status">
      <div className="pmt-ring" aria-hidden>
        <svg viewBox="0 0 36 36" width={34} height={34}><circle cx={18} cy={18} r={15} fill="none" stroke="currentColor" strokeWidth={2.5} /><path d="M12 18l4 4 8-8" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" /></svg>
      </div>
      <div className="pmt-body">
        <b>{toast.mode === "focus" ? `Focus done · ${toast.minutes} min` : `Break over · ${toast.minutes} min`}</b>
        <span>{toast.mode === "focus" ? `Well done. A ${s?.brk ?? 5}-minute break is ready.` : `Back to it: ${s?.focus ?? 25} minutes of focus are ready.`}{running ? ` · ${mmss(s?.left ?? 0)}` : ""}</span>
        <div className="pmt-act">
          <Link href="/clock" className="pmt-btn solid" onClick={() => { sfx.tap(); setToast(null); }}>Back to clock</Link>
          <Link href="/clock#pomodoro" className="pmt-btn" onClick={() => { sfx.tap(); setToast(null); }}>Settings</Link>
          <button className="pmt-x" onClick={() => { sfx.tap(); setToast(null); }} aria-label="Dismiss">✕</button>
        </div>
      </div>
      <style>{`
        .pmt { position: fixed; left: 50%; top: 76px; transform: translateX(-50%); z-index: 45; display: flex; gap: 12px; align-items: flex-start;
          width: min(380px, calc(100vw - 24px)); padding: 14px 14px 12px; border: 1.5px solid var(--ink); border-radius: 18px; background: var(--surface); color: var(--ink);
          box-shadow: 0 6px 0 var(--ink), var(--shadow-lg); font-family: var(--font-sans); animation: pmtIn .5s var(--ease) both; }
        @keyframes pmtIn { from { opacity: 0; transform: translateX(-50%) translateY(-16px); } to { opacity: 1; transform: translateX(-50%); } }
        .pmt-ring { flex: none; width: 34px; height: 34px; color: var(--ink); animation: pmtPop .6s var(--ease) both .15s; }
        @keyframes pmtPop { from { transform: scale(.6); opacity: 0; } to { transform: none; opacity: 1; } }
        .pmt-body { flex: 1; min-width: 0; }
        .pmt-body b { display: block; font-family: var(--font-display); font-size: 16px; font-weight: 600; }
        .pmt-body span { display: block; margin-top: 2px; font-size: 12.5px; color: var(--ink-3); }
        .pmt-act { display: flex; align-items: center; gap: 6px; margin-top: 10px; }
        .pmt-btn { padding: 7px 12px; border-radius: 100px; border: 1.5px solid var(--line-strong); color: var(--ink); text-decoration: none; font-size: 12.5px; font-weight: 600; }
        .pmt-btn.solid { background: var(--ink); color: var(--inv); border-color: var(--ink); }
        .pmt-x { margin-left: auto; width: 28px; height: 28px; border-radius: 50%; border: 1px solid var(--line-strong); background: transparent; color: var(--ink); cursor: pointer; font-size: 11px; }
        @media (prefers-reduced-motion: reduce) { .pmt, .pmt-ring { animation: none; } }
      `}</style>
    </div>
  );
}
