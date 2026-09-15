"use client";
/* ============================================================
   Flamona — the maintenance ribbon (port of legacy notice.js).
   A thin strip along the bottom saying that work is going on, so
   a hesitation or a moved button reads as expected rather than
   broken. Dismissing it lasts for the session (vw_mnt_off).
   ============================================================ */
import { useEffect, useState } from "react";

const ON = false;
const TEXT =
  "Tizimda ta’mirlash ishlari olib borilmoqda — shu sababdan qotishlar va " +
  "o‘zgarishlar bo‘lishi mumkin. Noqulaylik uchun uzr, tez orada hammasi joyida bo‘ladi.";

export default function MaintenanceRibbon() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (!ON) return;
    try { if (sessionStorage.getItem("vw_mnt_off")) return; } catch {}
    setShow(true);
  }, []);

  if (!show) return null;

  return (
    <div className="mnt-bar" role="status">
      <span className="mnt-tag"><i className="mnt-dot" />Ta’mirlash</span>
      <span className="mnt-track">
        <span className="mnt-run"><span>{TEXT}</span><span>{TEXT}</span></span>
      </span>
      <button
        className="mnt-x" type="button" aria-label="Yopish"
        onClick={() => { setShow(false); try { sessionStorage.setItem("vw_mnt_off", "1"); } catch {} }}
      >
        ✕
      </button>
      <style>{`
        .mnt-bar{position:fixed;left:0;right:0;bottom:0;z-index:190;display:flex;align-items:center;
          gap:10px;height:34px;overflow:hidden;background:var(--ink);color:var(--inv);
          font-family:var(--font-sans),sans-serif;font-size:12.5px;box-shadow:0 -6px 24px rgba(0,0,0,.18);
          animation:mntIn .5s var(--ease) both}
        @keyframes mntIn{from{transform:translateY(100%)}to{transform:none}}
        .mnt-bar .mnt-tag{flex:none;display:flex;align-items:center;gap:7px;padding:0 12px;height:100%;
          font-size:10px;letter-spacing:.1em;text-transform:uppercase;font-weight:600;opacity:.72}
        .mnt-bar .mnt-dot{width:7px;height:7px;border-radius:50%;background:currentColor;
          animation:mntPulse 1.6s ease-in-out infinite}
        @keyframes mntPulse{0%,100%{opacity:.35}50%{opacity:1}}
        .mnt-track{flex:1;min-width:0;overflow:hidden;position:relative;height:100%}
        .mnt-run{position:absolute;top:0;left:0;height:100%;display:flex;align-items:center;
          white-space:nowrap;will-change:transform;animation:mntRun 34s linear infinite}
        .mnt-run span{padding-right:60px}
        @keyframes mntRun{from{transform:translateX(0)}to{transform:translateX(-50%)}}
        .mnt-bar .mnt-x{flex:none;width:34px;height:34px;border:none;background:none;color:inherit;
          opacity:.6;cursor:pointer;font-size:15px;line-height:1}
        .mnt-bar .mnt-x:hover{opacity:1}
        @media (prefers-reduced-motion: reduce){.mnt-run{animation:none}.mnt-dot{animation:none}}
        @media (max-width:640px){.mnt-bar .mnt-tag{display:none}.mnt-bar{font-size:12px}}
      `}</style>
    </div>
  );
}
