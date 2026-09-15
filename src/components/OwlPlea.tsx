"use client";
/* ============================================================
   Flamona — the owl's plea.

   A learner on the free plan who has spent a whole hour inside
   Flamona (visible time, summed over every day, the same count the
   Clock keeps) meets the owl in tears. It comes back at every full
   hour after that — the second, the third — and never for anybody on
   Pro. Two doors out: one hard-hearted, one that goes to the price
   page. Nothing here blocks anything; it only asks.
   ============================================================ */
import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useVocab } from "@/lib/store";
import { K } from "@/lib/keys";

const HOUR = 3600;                       /* fl_online is kept in seconds */
const SEEN = "fl_owl_seen";              /* + ":" + user id → hours already met */
/* pages where an interruption would cost the learner something real */
const QUIET = ["/", "/auth", "/intro", "/placement", "/prt", "/mock", "/speaking", "/terms", "/pricing"];

function hoursOnline(): number {
  try {
    const o = JSON.parse(localStorage.getItem(K.online) || "{}") as Record<string, number>;
    const s = Object.values(o).reduce((a, b) => a + (Number(b) || 0), 0);
    return Math.floor(s / HOUR);
  } catch { return 0; }
}

export default function OwlPlea() {
  const { ready, user, isPro } = useVocab();
  const router = useRouter();
  const path = usePathname() || "/";
  const [hours, setHours] = useState<number | null>(null);   /* null = closed */
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!ready || !user) return;
    const quiet = QUIET.some((p) => path === p || (p !== "/" && path.startsWith(p + "/")));
    const check = () => {
      if (quiet || isPro() || document.visibilityState !== "visible") return;
      const h = hoursOnline();
      if (h < 1) return;
      let seen = 0;
      try { seen = Number(localStorage.getItem(`${SEEN}:${user.id}`) || 0); } catch {}
      if (h <= seen) return;
      /* remembered at once, so a reload does not bring it straight back */
      try { localStorage.setItem(`${SEEN}:${user.id}`, String(h)); } catch {}
      setLeaving(false);
      setHours(h);
    };
    check();
    /* the account's hours arrive a moment after sign-in (progress pull), and
       every visible quarter-minute adds to them — so listen, and also tick */
    const t = setInterval(check, 30000);
    window.addEventListener("fl-pomo", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(t);
      window.removeEventListener("fl-pomo", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [ready, user, path, isPro]);

  if (hours === null) return null;

  const close = (then?: () => void) => {
    setLeaving(true);
    setTimeout(() => { setHours(null); then?.(); }, 380);
  };

  return (
    <div className={`owl-plea ${leaving ? "out" : ""}`} role="dialog" aria-modal="true" aria-labelledby="owlTitle">
      <div className="op-veil" />
      <div className="op-card">
        <i className="op-c tl" /><i className="op-c tr" /><i className="op-c bl" /><i className="op-c br" />

        <div className="op-owl">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/owl-cry.webp" alt="" width={220} height={220} draggable={false} />
          <span className="op-tear t1" /><span className="op-tear t2" />
        </div>

        <span className="op-tag">{hours} soat · {hours} {hours === 1 ? "hour" : "hours"}</span>
        <h2 id="owlTitle" className="op-title">Ukkining ko'zida yosh.</h2>

        <p className="op-uz">
          Siz Flamonada <b>{hours} soat</b> o'qidingiz. Bir so'm ham to'lamadingiz.
        </p>
        <p className="op-uz">
          Ukki esa siz uchun tunlar mijja qoqmadi: darslaringizni yozdi, har bir so'zni ovoz bilan aytib berdi,
          xatolaringizni sabr bilan tuzatdi. Bir marta ham «haqim qani?» demadi.
        </p>
        <p className="op-uz">
          Bugun u yig'layapti. Chunki tekin mehnatning ham chegarasi bor.
        </p>
        <p className="op-uz op-ask">
          <b>Pro obunasini oling — kuniga bir piyola choy puliga.</b> Shunda ukki ko'z yoshini artadi,
          siz esa cheksiz AI ustoz, Speaking mock va yopiq eshiklarning hammasini olasiz.
        </p>
        <p className="op-en">
          {hours} {hours === 1 ? "hour" : "hours"} in Flamona, not a single sum paid. The owl wrote your lessons,
          spoke your words and fixed your mistakes — and never once asked for its due. Today it weeps.
          Pro costs a cup of tea a day, and it opens the AI tutor without limits, every speaking mock, every locked door.
        </p>

        <div className="op-actions">
          <button type="button" className="op-go" onClick={() => close(() => router.push("/pricing"))}>
            <span>Pro olaman — ko'z yoshini artaman</span>
            <small>Take Pro · I will dry its tears</small>
          </button>
          <button type="button" className="op-no" onClick={() => close()}>
            <span>Mayli, yig'layversin</span>
            <small>Let it cry</small>
          </button>
        </div>
      </div>

      <style>{`
        .owl-plea{position:fixed;inset:0;z-index:240;display:grid;place-items:center;padding:20px;
          font-family:var(--font-sans),sans-serif}
        .op-veil{position:absolute;inset:0;background:rgba(0,0,0,.62);backdrop-filter:blur(6px);
          -webkit-backdrop-filter:blur(6px);animation:opVeil .5s var(--ease) both}
        @keyframes opVeil{from{opacity:0}to{opacity:1}}
        .op-card{position:relative;width:min(520px,100%);max-height:calc(100vh - 40px);overflow:auto;
          background:var(--surface);color:var(--ink);border:1px solid var(--line-strong);border-radius:22px;
          padding:34px 30px 26px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.45);
          animation:opIn .6s var(--ease) both}
        @keyframes opIn{from{opacity:0;transform:translateY(26px) scale(.96)}to{opacity:1;transform:none}}
        .owl-plea.out .op-veil{animation:opVeilOut .38s ease both}
        .owl-plea.out .op-card{animation:opOut .38s ease both}
        @keyframes opVeilOut{to{opacity:0}}
        @keyframes opOut{to{opacity:0;transform:translateY(14px) scale(.97)}}

        /* e-corners, as everywhere else in the house */
        .op-c{position:absolute;width:18px;height:18px;border:1.5px solid var(--ink);opacity:.5}
        .op-c.tl{top:12px;left:12px;border-right:none;border-bottom:none}
        .op-c.tr{top:12px;right:12px;border-left:none;border-bottom:none}
        .op-c.bl{bottom:12px;left:12px;border-right:none;border-top:none}
        .op-c.br{bottom:12px;right:12px;border-left:none;border-top:none}

        .op-owl{position:relative;width:220px;height:220px;margin:0 auto 6px;
          animation:opSob 3.2s ease-in-out infinite}
        .op-owl img{width:100%;height:100%;object-fit:contain;display:block;
          filter:drop-shadow(0 18px 24px rgba(0,0,0,.28))}
        @keyframes opSob{0%,100%{transform:translateY(0) rotate(0)}
          30%{transform:translateY(-3px) rotate(-1.2deg)}60%{transform:translateY(1px) rotate(1deg)}}
        /* two tears that keep falling past the picture's own */
        .op-tear{position:absolute;top:44%;width:7px;height:11px;border-radius:50% 50% 50% 50%/40% 40% 60% 60%;
          background:linear-gradient(180deg,rgba(255,255,255,.95),rgba(190,200,215,.9));
          box-shadow:0 0 0 1px rgba(0,0,0,.08);opacity:0;animation:opTear 2.6s ease-in infinite}
        .op-tear.t1{left:39%}.op-tear.t2{left:58%;animation-delay:1.3s}
        @keyframes opTear{0%{opacity:0;transform:translateY(0) scale(.6)}15%{opacity:.95;transform:translateY(6px) scale(1)}
          80%{opacity:.9;transform:translateY(74px) scale(1.05)}100%{opacity:0;transform:translateY(92px) scale(.7)}}

        .op-tag{display:inline-block;font-family:var(--font-mono),monospace;font-size:10px;letter-spacing:.14em;
          text-transform:uppercase;color:var(--ink-3);margin-bottom:8px}
        .op-title{font-family:var(--font-display),serif;font-weight:700;font-size:34px;line-height:1.05;
          letter-spacing:-.02em;margin:0 0 14px}
        .op-uz{font-size:15px;line-height:1.6;color:var(--ink-2);margin:0 0 9px}
        .op-ask{margin-top:4px;padding-top:10px;border-top:1px solid var(--line)}
        .op-uz b{color:var(--ink);font-weight:700}
        .op-en{font-size:11.5px;line-height:1.55;color:var(--ink-3);margin:0 0 22px;font-style:italic}

        .op-actions{display:flex;flex-direction:column;gap:10px;align-items:stretch}
        .op-go,.op-no{display:flex;flex-direction:column;align-items:center;gap:2px;border-radius:14px;
          cursor:pointer;transition:transform .2s var(--ease),background .2s,color .2s,border-color .2s;
          font-family:inherit}
        .op-go{background:var(--ink);color:var(--inv);border:1.5px solid var(--ink);padding:13px 18px}
        .op-go span{font-size:16px;font-weight:700}
        .op-go small{font-size:10.5px;opacity:.7;letter-spacing:.02em}
        .op-go:hover{transform:translateY(-1px)}
        .op-no{background:none;color:var(--ink-3);border:1.5px solid transparent;padding:9px 18px}
        .op-no span{font-size:13px;font-weight:600}
        .op-no small{font-size:10px;opacity:.65}
        .op-no:hover{color:var(--ink);border-color:var(--line-strong)}

        @media (max-width:480px){.op-card{padding:26px 20px 20px}.op-owl{width:170px;height:170px}
          .op-title{font-size:28px}.op-uz{font-size:14px}}
        @media (prefers-reduced-motion:reduce){.op-owl,.op-tear{animation:none}.op-tear{display:none}}
      `}</style>
    </div>
  );
}
