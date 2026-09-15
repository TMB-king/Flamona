"use client";
/* ============================================================
   Flamona — the loading moment.
   Big, quick and alive: the owl mark breathing inside a spinning
   ink ring, the wordmark counting in, three energetic dots.
   Monochrome, like everything else.
   ============================================================ */

export default function Loader({ label = "Loading" }: { label?: string }) {
  return (
    <div className="fl-loader" role="status" aria-label={label}>
      <div className="fl-ring">
        <svg viewBox="0 0 80 80" aria-hidden>
          <circle cx="40" cy="40" r="34" fill="none" stroke="var(--paper-3)" strokeWidth="3" />
          <circle className="fl-arc" cx="40" cy="40" r="34" fill="none" stroke="var(--ink)" strokeWidth="3"
            strokeLinecap="round" strokeDasharray="60 154" />
        </svg>
        <span className="fl-owl">
          <img src="/logo.png?v=3" alt="" className="block dark:hidden" />
          <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block" />
        </span>
      </div>
      <b className="fl-word">Flamona</b>
      <span className="fl-dots" aria-hidden><i /><i /><i /></span>
      <style>{`
        .fl-loader { min-height: 62vh; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px; animation: flLdIn .3s var(--ease) both; }
        @keyframes flLdIn { from { opacity: 0; transform: scale(.94); } to { opacity: 1; transform: none; } }
        .fl-ring { position: relative; width: 84px; height: 84px; }
        .fl-ring svg { position: absolute; inset: 0; width: 100%; height: 100%; animation: flSpin 1s linear infinite; }
        @keyframes flSpin { to { transform: rotate(360deg); } }
        .fl-owl { position: absolute; inset: 0; display: grid; place-items: center; animation: flBreath 1.6s var(--ease) infinite; }
        .fl-owl img { width: 40px; height: 40px; object-fit: contain; }
        @keyframes flBreath { 0%,100% { transform: scale(1); } 50% { transform: scale(1.12); } }
        .fl-word { font-family: var(--font-display), Georgia, serif; font-size: 21px; font-weight: 700; letter-spacing: -.02em; animation: flWordPulse 1.6s ease-in-out infinite; }
        @keyframes flWordPulse { 0%,100% { opacity: 1; } 50% { opacity: .55; } }
        .fl-dots { display: inline-flex; gap: 7px; }
        .fl-dots i { width: 7px; height: 7px; border-radius: 50%; background: var(--ink); animation: flHop .75s cubic-bezier(.3,1.6,.6,1) infinite; }
        .fl-dots i:nth-child(2) { animation-delay: .12s; opacity: .75; }
        .fl-dots i:nth-child(3) { animation-delay: .24s; opacity: .5; }
        @keyframes flHop { 0%,100% { transform: translateY(0); } 40% { transform: translateY(-9px); } }
        @media (prefers-reduced-motion: reduce) { .fl-ring svg, .fl-owl, .fl-word, .fl-dots i { animation: none !important; } }
      `}</style>
    </div>
  );
}
