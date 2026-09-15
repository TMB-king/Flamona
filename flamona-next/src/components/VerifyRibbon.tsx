"use client";
/* ============================================================
   Flamona — the "prove your address" strip.

   Registering now opens the door at once: nobody is left standing
   outside an inbox before their first lesson. The address is still
   proved, only afterwards — inside five days — and this strip is
   what does the asking. It can be closed, but only for the day it
   was closed on: the next morning it is there again, and it keeps
   coming back until the address is proved. Once the five days are
   up the close button goes away and the strip simply stays.
   ============================================================ */
import { useEffect, useState } from "react";
import { useVocab } from "@/lib/store";
import { useT } from "@/lib/i18n";

const HID = "vw_verify_hid";
const today = () => new Date().toLocaleDateString("en-CA"); /* YYYY-MM-DD, local */

export default function VerifyRibbon() {
  const { user, ready, verify, sendVerifyLink } = useVocab();
  const t = useT();
  const [hidden, setHidden] = useState(true);   /* nothing flashes before we know */
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!ready || !user || verify.verified) { setHidden(true); return; }
    let off = false;
    try { off = localStorage.getItem(HID) === today(); } catch {}
    /* once the grace is over, closing it no longer holds */
    setHidden(off && !verify.overdue);
  }, [ready, user, verify.verified, verify.overdue]);

  if (!ready || !user || verify.verified || hidden) return null;

  const close = () => {
    setHidden(true);
    try { localStorage.setItem(HID, today()); } catch {}
  };

  const send = async () => {
    if (busy || sent) return;
    setBusy(true); setErr("");
    const r = await sendVerifyLink();
    setBusy(false);
    if (!r.ok) { setErr(t(r.error || "Something went wrong. Please try again.")); return; }
    setSent(true);
    setTimeout(() => setSent(false), 60000);   /* one letter a minute is plenty */
  };

  const n = verify.daysLeft;
  const strong = verify.overdue;

  return (
    <div
      role="status"
      className={`vrb flex items-center gap-3 flex-wrap px-4 sm:px-6 py-2.5 border-b text-[13px] ${strong ? "vrb-late" : ""}`}
    >
      <span className="vrb-tag font-mono text-[9.5px] tracking-[.13em] uppercase flex-none">
        {t("Email")}
      </span>

      <span className="min-w-0">
        <b className="font-semibold">
          {strong ? t("Please confirm your email address.") : t("Confirm your email address.")}
        </b>{" "}
        <span className="vrb-sub">
          {strong
            ? t("The five days are up — Flamona still works, but the reminder stays until it is done.")
            : (
              <>
                {/* the address itself is long, and on a phone it costs two lines for nothing */}
                <span className="hidden sm:inline">
                  {t("{n} days left. We sent a link to {email} — open it and this strip goes away.", { n, email: user.email })}
                </span>
                <span className="sm:hidden">{t("{n} days left — the link is in your inbox.", { n })}</span>
              </>
            )}
        </span>
      </span>

      <span className="flex items-center gap-2 ml-auto flex-none">
        {err && <span className="vrb-sub text-[12px]">{err}</span>}
        <button
          type="button" onClick={send} disabled={busy || sent}
          className="vrb-go px-3 py-1.5 rounded-[9px] text-[12.5px] font-semibold border transition-colors disabled:opacity-60"
        >
          {sent ? t("Sent — check your inbox") : busy ? t("Sending…") : t("Send the link again")}
        </button>
        {!strong && (
          <button
            type="button" onClick={close} aria-label={t("Hide until tomorrow")}
            title={t("Hide until tomorrow")}
            className="vrb-x grid place-items-center w-7 h-7 rounded-[8px]"
          >
            ✕
          </button>
        )}
      </span>

      {/* Flamona is monochrome everywhere else; this one strip is yellow on
         purpose, because it is the only thing in the app that asks the learner
         to go and do something outside it. The ink stays black on all four
         shades, which is what keeps it readable rather than loud. */}
      <style>{`
        .vrb{ background:#FBE08A; border-color:#E6C45B; color:#1A1710; }
        .vrb .vrb-tag{ color:#8A7328; }
        .vrb .vrb-sub{ color:#4A4028; }
        .vrb .vrb-go{ border-color:#C9A63A; color:#1A1710; }
        .vrb .vrb-go:hover:not(:disabled){ background:#1A1710; color:#FBE08A; border-color:#1A1710; }
        .vrb .vrb-x{ color:#6E5E2E; }
        .vrb .vrb-x:hover{ color:#1A1710; background:rgba(0,0,0,.08); }
        .vrb.vrb-late{ background:#F2C230; border-color:#D8A410; }
        .vrb.vrb-late .vrb-tag{ color:#6B5310; }
        .vrb.vrb-late .vrb-sub{ color:#3A3008; }
        .dark .vrb{ background:#E9CE6E; border-color:#C7A63F; }
        .dark .vrb.vrb-late{ background:#E8B92A; border-color:#C79A10; }
      `}</style>
    </div>
  );
}
