"use client";
/* ============================================================
   Flamona — the last resort.
   A global-error replaces the root layout, so globals.css and every
   design token are gone by the time it renders. Everything here is
   therefore written out by hand: paper, ink, one serif line, and a
   button that tries again. It should almost never be seen.
   ============================================================ */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="uz">
      <body style={{ margin: 0, background: "#FAFAFB", color: "#111113", fontFamily: "system-ui, -apple-system, Segoe UI, Roboto, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "40px 20px" }}>
          <div style={{ width: 62, height: 62, borderRadius: "50%", border: "1.5px solid #D9D9DE", display: "grid", placeItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.png?v=3" alt="" style={{ width: "56%", height: "56%", objectFit: "contain" }} />
          </div>
          <h1 style={{ marginTop: 20, fontFamily: "Georgia, serif", fontSize: 30, fontWeight: 700, letterSpacing: "-.02em" }}>
            Flamona to‘xtab qoldi.
          </h1>
          <p style={{ marginTop: 12, maxWidth: 430, fontSize: 14.5, lineHeight: 1.65, color: "#44444C" }}>
            Kutilmagan xatolik. Ma’lumotlaringiz — so‘zlar, XP, streak — hammasi joyida.
            Qayta yuklang; muammo takrorlansa, birozdan keyin qaytib keling.
          </p>
          <p style={{ marginTop: 8, maxWidth: 430, fontSize: 13, lineHeight: 1.6, color: "#8A8A93" }}>
            Something went badly wrong. Nothing you have done is lost.
          </p>
          <button
            onClick={() => reset()}
            style={{ marginTop: 24, padding: "11px 22px", borderRadius: 100, border: "1.5px solid #111113", background: "#111113", color: "#FAFAFB", fontSize: 14.5, fontWeight: 600, cursor: "pointer" }}
          >
            Qayta urinish →
          </button>
          {error?.digest && (
            <div style={{ marginTop: 28, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: 10, letterSpacing: ".16em", color: "#8A8A93" }}>
              REF · {error.digest}
            </div>
          )}
        </main>
      </body>
    </html>
  );
}
