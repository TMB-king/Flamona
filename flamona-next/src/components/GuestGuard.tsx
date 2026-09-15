"use client";
/* Most of the app needs an account. A few pages do not: a visitor should be
   able to look at the dashboard, the road, the plans and the coming-soon list
   before deciding to sign up. On those pages a guest sees the real thing with
   empty numbers and one quiet bar inviting them in; everywhere else they are
   sent to sign in, exactly as before. */
import { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import Loader from "./Loader";
import { useT } from "@/lib/i18n";

/** Pages a visitor may open without an account. */
const OPEN = ["/dashboard", "/lessons", "/soon", "/mock", "/destination"];
const isOpen = (p: string) => OPEN.some((o) => p === o || p.startsWith(o + "/"));

/** Shown when the network has not answered about the session for 12 s. */
export function SlowAuth() {
  const t = useT();
  return (
    <div style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: 24 }}>
      <div style={{ maxWidth: 420, textAlign: "center" }}>
        <div style={{ fontFamily: "var(--font-mono)", fontSize: 10.5, letterSpacing: ".14em", textTransform: "uppercase", color: "var(--ink-3)" }}>{t("Slow connection")}</div>
        <h2 style={{ fontFamily: "var(--font-display)", fontSize: 24, fontWeight: 600, margin: "10px 0 8px" }}>{t("Still checking your session…")}</h2>
        <p style={{ fontSize: 14, color: "var(--ink-2)", lineHeight: 1.6, margin: "0 0 18px" }}>{t("The network is taking longer than usual. You are not signed out — try again in a moment.")}</p>
        <button onClick={() => window.location.reload()} className="btn btn-primary" style={{ marginRight: 8 }}>{t("Try again")}</button>
        <Link href="/auth" className="btn">{t("Sign in")}</Link>
      </div>
    </div>
  );
}

export default function GuestGuard({ children }: { children: React.ReactNode }) {
  const { ready, authKnown, authSlow, user } = useVocab();
  const t = useT();
  const pathname = usePathname() || "";
  const router = useRouter();
  const open = isOpen(pathname);

  useEffect(() => {
    /* only once we truly know there is no session — never on a slow start */
    if (authKnown && !user && !open) router.replace("/auth?next=" + encodeURIComponent(pathname || "/dashboard"));
  }, [authKnown, user, open, router, pathname]);

  if (!ready) return <Loader />;
  /* the session is still unknown after a long silence: say so, never log out */
  if (!user && !open && !authKnown && authSlow) return <SlowAuth />;
  if (!user && !open) return <Loader />;

  return (
    <>
      {children}
      {!user && (
        <div className="gg" role="note">
          <span className="gg-k">{t("Preview")}</span>
          <p>{t("You are looking around without an account. Sign up free to keep your progress, XP and streak.")}</p>
          <Link href="/auth" className="gg-btn">{t("Start free")} →</Link>
          <style>{`
            .gg { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 55;
              display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: center;
              width: min(680px, calc(100vw - 24px)); padding: 12px 16px; border: 1.5px solid var(--ink); border-radius: 16px;
              background: var(--surface); box-shadow: 0 5px 0 var(--ink), var(--shadow-md); }
            .gg-k { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase;
              color: var(--inv); background: var(--ink); padding: 4px 9px; border-radius: 100px; }
            .gg p { flex: 1; min-width: 200px; margin: 0; font-size: 13px; line-height: 1.5; color: var(--ink-2); }
            .gg-btn { flex: none; padding: 9px 16px; border-radius: 100px; background: var(--ink); color: var(--inv);
              text-decoration: none; font-family: var(--font-sans); font-size: 13.5px; font-weight: 600; }
            @media (max-width: 560px) { .gg { bottom: 8px; padding: 10px 12px; } .gg p { font-size: 12.5px; } }
          `}</style>
        </div>
      )}
    </>
  );
}
