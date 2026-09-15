"use client";
/* ============================================================
   Flamona — the error screen.
   Almost every page here is a client component, so one bad render
   used to drop the learner on Next.js's blank production error page
   with no way back. This is that page instead: what happened, that
   nothing was lost, and two ways onward. Ink on paper, like the 404.
   ============================================================ */
import Link from "next/link";
import { useEffect } from "react";

export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { try { console.error("[render]", error); } catch {} }, [error]);

  return (
    <main className="er-wrap">
      <div className="er-mark" aria-hidden>
        <img src="/logo.png?v=3" alt="" className="block dark:hidden" />
        <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block" />
      </div>
      <h1 className="er-h">Bir narsa buzildi.</h1>
      <p className="er-p">
        Sahifa ochilmadi — lekin so'zlaringiz, XP va streak joyida.
        Qayta urinib ko'ring; takrorlansa, boshqa sahifadan davom eting.
      </p>
      <p className="er-en">
        Something broke while drawing this page. Nothing you have done is lost.
      </p>
      <div className="er-btns">
        <button className="btn btn-primary" onClick={() => reset()}>Qayta urinish <span className="ar">→</span></button>
        <Link href="/dashboard" className="btn btn-ghost">Dashboard</Link>
      </div>
      {error?.digest && <div className="er-mono">REF · {error.digest}</div>}
      <style>{`
        .er-wrap { min-height: 70vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 40px 20px; background: var(--paper); }
        .er-mark { width: 62px; height: 62px; display: grid; place-items: center; border: 1.5px solid var(--line-strong); border-radius: 50%; }
        .er-mark img { width: 56%; height: 56%; object-fit: contain; }
        .er-h { margin-top: 20px; font-family: var(--font-display), Georgia, serif; font-size: clamp(24px, 3.6vw, 32px); font-weight: 700; letter-spacing: -.02em; }
        .er-p { margin-top: 12px; max-width: 440px; font-size: 14.5px; line-height: 1.65; color: var(--ink-2); }
        .er-en { margin-top: 8px; max-width: 440px; font-size: 13px; line-height: 1.6; color: var(--ink-4); }
        .er-btns { margin-top: 24px; display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; }
        .er-mono { margin-top: 28px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .16em; color: var(--ink-4); }
      `}</style>
    </main>
  );
}
