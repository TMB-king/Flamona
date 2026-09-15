"use client";
/* ============================================================
   Flamona — 404, the SIYOH way.
   A giant serif 404 with the owl perched in the zero, one honest
   sentence, and the ways back. Ink on paper, a little life.
   ============================================================ */
import Link from "next/link";

export default function NotFound() {
  return (
    <main className="nf-wrap">
      <div className="nf-num" aria-hidden>
        <span>4</span>
        <span className="nf-zero">
          <img src="/logo.png?v=3" alt="" className="block dark:hidden" />
          <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block" />
        </span>
        <span>4</span>
      </div>
      <h1 className="nf-h">This page wandered off.</h1>
      <p className="nf-p">
        The owl looked everywhere — the address doesn&apos;t exist, or it moved while
        we were rebuilding. Your words, streaks and progress are all safe.
      </p>
      <div className="nf-btns">
        <Link href="/dashboard" className="btn btn-primary">Go to Dashboard <span className="ar">→</span></Link>
        <Link href="/" className="btn btn-ghost">Home</Link>
      </div>
      <div className="nf-mono">ERROR 404 · PAGE NOT FOUND</div>
      <style>{`
        .nf-wrap { min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 32px 20px; background: var(--paper); }
        .nf-num { display: flex; align-items: center; gap: 4px; font-family: var(--font-display), Georgia, serif; font-weight: 700; font-size: clamp(96px, 18vw, 180px); line-height: 1; letter-spacing: -.04em; animation: nfIn .5s var(--ease) both; }
        @keyframes nfIn { from { opacity: 0; transform: translateY(16px) scale(.96); } to { opacity: 1; transform: none; } }
        .nf-zero { position: relative; width: .82em; height: .82em; border: .045em solid var(--ink); border-radius: 50%; display: grid; place-items: center; margin: 0 .04em; animation: nfTilt 3.4s ease-in-out infinite; }
        .nf-zero img { width: 56%; height: 56%; object-fit: contain; animation: nfPeek 3.4s ease-in-out infinite; }
        @keyframes nfTilt { 0%,100% { transform: rotate(0); } 50% { transform: rotate(-7deg); } }
        @keyframes nfPeek { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-6%); } }
        .nf-h { margin-top: 22px; font-size: clamp(24px, 3.6vw, 34px); font-weight: 600; letter-spacing: -.02em; animation: nfIn .5s .08s var(--ease) both; }
        .nf-p { margin-top: 12px; max-width: 460px; font-size: 14.5px; line-height: 1.65; color: var(--ink-3); font-weight: 300; animation: nfIn .5s .14s var(--ease) both; }
        .nf-btns { margin-top: 26px; display: flex; flex-wrap: wrap; gap: 12px; justify-content: center; animation: nfIn .5s .2s var(--ease) both; }
        .nf-mono { margin-top: 34px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; color: var(--ink-4); animation: nfIn .5s .26s var(--ease) both; }
        @media (prefers-reduced-motion: reduce) { .nf-num, .nf-zero, .nf-zero img, .nf-h, .nf-p, .nf-btns, .nf-mono { animation: none !important; } }
      `}</style>
    </main>
  );
}
