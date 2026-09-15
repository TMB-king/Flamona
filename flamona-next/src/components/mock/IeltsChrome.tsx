"use client";
/* The furniture of the IELTS-mode room: the top bar, the part banner, the
   strip of chips along the bottom, the floating arrows and the dialogs.
   Shared by Reading, Listening and Writing so the three papers cannot drift. */
import { useEffect, useRef, useState } from "react";
import { useVocab } from "@/lib/store";

/* ---------------- icons (local, same stroke style as Icons.tsx) ---------------- */
const I = ({ d, size = 22 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const SunIcon = () => <I d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" />;
export const MoonIcon = () => <I d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />;
export const HelpIcon = () => <I size={20} d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01" />;
export const ArrowL = () => <I d="M19 12H5M11 6l-6 6 6 6" />;
export const ArrowR = () => <I d="M5 12h14M13 6l6 6-6 6" />;
export const VolLow = () => <I size={20} d="M4 10v4h3l4 4V6L7 10H4z" />;
export const VolHigh = () => <I size={20} d="M4 10v4h3l4 4V6L7 10H4zM15 9a4 4 0 0 1 0 6M17.5 6.5a8 8 0 0 1 0 11" />;

/* ---------------- top bar ---------------- */

export function IeltsBar({ title, left, extra, onFinish, finishing, finishLabel = "Finish" }: {
  title: string;
  /** seconds left on the server's clock */
  left: number;
  extra?: React.ReactNode;
  onFinish?: () => void;
  finishing?: boolean;
  finishLabel?: string;
}) {
  const { state, applyTheme } = useVocab();
  const [exact, setExact] = useState(false);
  const [flash, setFlash] = useState(false);
  const fired = useRef({ ten: false, five: false });

  useEffect(() => {
    const m = left / 60;
    if (m <= 10 && !fired.current.ten) { fired.current.ten = true; setFlash(true); setTimeout(() => setFlash(false), 3200); }
    if (m <= 5 && !fired.current.five) { fired.current.five = true; setFlash(true); setTimeout(() => setFlash(false), 3200); }
  }, [left]);

  const mins = Math.ceil(left / 60);
  const mmss = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, "0")}`;
  const dark = state.theme === "dark";

  return (
    <div className="ix-bar">
      <div className="ix-title">{title}</div>
      {extra}
      <button
        className={`ix-timer ${left <= 300 ? "late" : ""} ${flash ? "flash" : ""}`}
        onClick={() => setExact((x) => !x)}
        title="Click for the exact time"
      >
        {exact ? `${mmss} left` : `${mins} minute${mins === 1 ? "" : "s"} left`}
      </button>
      <button className="ix-ic" onClick={() => applyTheme(dark ? "light" : "dark")} aria-label="Switch theme" title="Light / dark">
        {dark ? <SunIcon /> : <MoonIcon />}
      </button>
      {onFinish && (
        <button className="ix-finish" onClick={onFinish} disabled={finishing}>
          {finishing ? "Marking…" : finishLabel}
        </button>
      )}
    </div>
  );
}

/* ---------------- the part banner ---------------- */

export function PartBanner({ n, text }: { n: string | number; text: string }) {
  return (
    <div className="ix-part">
      <b>Part {n}</b>
      <span>{text}</span>
    </div>
  );
}

/* ---------------- bottom strip ---------------- */

export interface FootPart { key: string; label: string; numbers: number[] }

export function IeltsFoot({ parts, active, current, answered, flagged, onGo, onPart, onFlag }: {
  parts: FootPart[];
  /** the part whose chips are expanded */
  active: string;
  current: number;
  answered: (n: number) => boolean;
  flagged?: (n: number) => boolean;
  onGo: (n: number) => void;
  onPart: (key: string) => void;
  /** mark the current question for review */
  onFlag?: () => void;
}) {
  const on = !!flagged?.(current);
  return (
    <div className="ix-foot">
      {onFlag && (
        <label className={`ix-rev ${on ? "on" : ""}`} title="Mark this question to come back to">
          <input type="checkbox" checked={on} onChange={onFlag} /> Review
        </label>
      )}
      {parts.map((p) => {
        const done = p.numbers.filter(answered).length;
        const on = p.key === active;
        return (
          <div className={`ix-fp ${on ? "on" : ""}`} key={p.key} onClick={() => !on && onPart(p.key)} role={on ? undefined : "button"}>
            <span className="lbl">{p.label}</span>
            {on ? p.numbers.map((n) => (
              <button
                key={n}
                className={`ix-chip ${answered(n) ? "done" : ""} ${current === n ? "cur" : ""} ${flagged?.(n) ? "rev" : ""}`}
                onClick={(e) => { e.stopPropagation(); onGo(n); }}
                aria-current={current === n ? "true" : undefined}
                aria-label={`Question ${n}`}
              >{n}</button>
            )) : (
              <span className="sum">{done} of {p.numbers.length}</span>
            )}
          </div>
        );
      })}
    </div>
  );
}

export function IeltsArrows({ onPrev, onNext, canPrev, canNext }: {
  onPrev: () => void; onNext: () => void; canPrev: boolean; canNext: boolean;
}) {
  return (
    <div className="ix-arrows">
      <button onClick={onPrev} disabled={!canPrev} aria-label="Previous"><ArrowL /></button>
      <button onClick={onNext} disabled={!canNext} aria-label="Next"><ArrowR /></button>
    </div>
  );
}

/* ---------------- dialogs ---------------- */

export type IeltsDialog = null | "help" | "finish" | "leave";

export function IeltsDialogs({ kind, onClose, onFinish, onLeave, unanswered, helpText }: {
  kind: IeltsDialog;
  onClose: () => void;
  onFinish?: () => void;
  onLeave?: () => void;
  unanswered?: number;
  helpText?: React.ReactNode;
}) {
  if (!kind) return null;
  return (
    <div className="ix-modal" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="ix-modal-in" onClick={(e) => e.stopPropagation()}>
        {kind === "help" && (
          <>
            <h3>Help</h3>
            {helpText || (
              <>
                <p><b>Answering.</b> Type into a box, pick from a dropdown, or click an option. Everything is saved as you go.</p>
                <p><b>Moving.</b> Click any number at the bottom, or use the arrows in the corner. Other parts show how many you have answered.</p>
                <p><b>The clock.</b> It counts whole minutes; click it for the exact time. It flashes at ten minutes and turns solid at five.</p>
                <p><b>Finish.</b> Hands the paper in and marks it. The clock does not stop if you leave the page.</p>
              </>
            )}
            <div className="ix-modal-acts"><button className="pri" onClick={onClose}>Close</button></div>
          </>
        )}
        {kind === "finish" && (
          <>
            <h3>Finish the test?</h3>
            {typeof unanswered === "number" && unanswered > 0
              ? <p>You still have <b>{unanswered}</b> unanswered question{unanswered === 1 ? "" : "s"}. Once you finish, the paper is marked and cannot be changed.</p>
              : <p>Every question has an answer. Once you finish, the paper is marked and cannot be changed.</p>}
            <div className="ix-modal-acts">
              <button onClick={onClose}>Keep going</button>
              <button className="pri" onClick={onFinish}>Finish</button>
            </div>
          </>
        )}
        {kind === "leave" && (
          <>
            <h3>Leave the test?</h3>
            <p>Your answers are stored. The clock keeps running — if you come back, you pick the paper up where the time has got to.</p>
            <div className="ix-modal-acts">
              <button onClick={onLeave}>Leave</button>
              <button className="pri" onClick={onClose}>Stay</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/** The instruction line: the limits and the letters in bold, the rest plain. */
export function boldLimits(s: string): string {
  const safe = s.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c] as string));
  return safe.replace(
    /\b(NO MORE THAN [A-Z]+ WORDS?(?: AND\/OR A NUMBER)?|ONE WORD ONLY|ONLY ONE WORD|ONE WORD AND\/OR A NUMBER|TWO WORDS|THREE WORDS|TWO|THREE|FIVE|SIX|TRUE|FALSE|NOT GIVEN|YES|NO|[A-Z](?:[–-][A-Z])?(?=,|\.|\s(?:or|and)\b|$))\b/g,
    "<b>$1</b>",
  );
}
