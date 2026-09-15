"use client";
/* In-app confirm / prompt dialogs (no browser confirm/prompt),
   ported from the legacy flDialog. One modal at a time, owned by
   the page via a small state object. */
import React, { useEffect, useRef, useState } from "react";

export interface ModalSpec {
  title: string;
  text?: string;
  /** when set, render an input prefilled with this value → prompt mode */
  input?: { value: string; placeholder?: string; maxLength?: number };
  okText?: string;
  cancelText?: string;
  danger?: boolean;
  /** prompt mode: string | null; confirm mode: value ignored, called only on OK */
  onClose: (value: string | null, ok: boolean) => void;
}

export default function Modal({ spec }: { spec: ModalSpec | null }) {
  const [val, setVal] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (spec) {
      setVal(spec.input?.value ?? "");
      setTimeout(() => inputRef.current?.select(), 30);
    }
  }, [spec]);

  if (!spec) return null;
  const done = (ok: boolean) => spec.onClose(ok ? val : null, ok);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 grid place-items-center p-5 animate-fade-in"
      onMouseDown={(e) => { if (e.target === e.currentTarget) done(false); }}
      role="presentation"
    >
      <div role="dialog" aria-modal="true" className="w-full max-w-[420px] bg-surface border border-line-strong rounded-2xl shadow-lift p-5">
        <h3 className="font-display text-[19px] font-bold m-0 mb-1.5">{spec.title}</h3>
        {spec.text && <p className="text-[14px] text-ink-3 leading-normal m-0 mb-4">{spec.text}</p>}
        {spec.input && (
          <input
            ref={inputRef}
            value={val}
            placeholder={spec.input.placeholder || ""}
            maxLength={spec.input.maxLength || 200}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setVal(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") { e.preventDefault(); done(true); }
              else if (e.key === "Escape") done(false);
            }}
            className="w-full border-[1.5px] border-line-strong focus:border-ink rounded-xl px-3.5 py-2.5 text-[14.5px] bg-paper outline-none mb-4 transition-colors"
          />
        )}
        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={() => done(false)}
            className="rounded-full px-[18px] py-2 text-[14px] font-semibold border-[1.5px] border-line-strong bg-surface text-ink hover:border-ink-3 transition-colors"
          >
            {spec.cancelText || "Cancel"}
          </button>
          <button
            type="button"
            onClick={() => done(true)}
            className={`rounded-full px-[18px] py-2 text-[14px] font-semibold border-[1.5px] transition-opacity hover:opacity-90 ${spec.danger ? "bg-bad border-bad text-white" : "bg-ink border-ink text-inv"}`}
          >
            {spec.okText || "OK"}
          </button>
        </div>
      </div>
    </div>
  );
}
