"use client";
/* Model picker — Fast / Wise / Genius, with the remaining token
   balance per tier and a locked state when a tier is empty. */
import React, { useEffect, useRef, useState } from "react";
import { MODELS, modelsForPlan, tierOf, tokensLeft, fmtTok, type TokenBalance } from "@/lib/chat";
import { ChevronDown, Check } from "@/components/Icons";

export default function ModelPicker({ modelId, balance, isOwner, plan, onPick, onOpen }: {
  modelId: string;
  balance: TokenBalance | null;
  /** the owner account is never metered — show balances but never lock */
  isOwner: boolean;
  /** the learner's plan decides which models appear at all */
  plan?: string | null;
  onPick: (id: string) => void;
  onOpen?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const cur = MODELS.find((m) => m.id === modelId) || MODELS[0];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onEsc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onEsc);
    return () => { document.removeEventListener("mousedown", onDoc); document.removeEventListener("keydown", onEsc); };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => { if (!open && onOpen) onOpen(); setOpen(!open); }}
        title="Choose model"
        className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface text-ink-2 hover:text-ink hover:border-ink pl-3 pr-2 py-1.5 text-[12.5px] font-semibold transition-colors"
      >
        <span className="w-[7px] h-[7px] rounded-full bg-ink" aria-hidden />
        <span>{cur.name}</span>
        <ChevronDown size={12} className="text-ink-4" />
      </button>

      {open && (
        <div className="absolute bottom-full left-0 mb-2 z-30 min-w-[250px] rounded-xl border border-line-strong bg-surface shadow-lift p-1.5">
          {modelsForPlan(plan, isOwner).map((m) => {
            const tier = tierOf(m.id);
            const left = tokensLeft(balance, tier);
            /* the everyday model refills weekly, the deeper two monthly */
            const every = tier === "fast" ? "week" : "month";
            const locked = !isOwner && left != null && left <= 0;
            return (
              <button
                key={m.id}
                type="button"
                disabled={locked}
                aria-disabled={locked}
                onClick={() => { if (!locked) { onPick(m.id); setOpen(false); } }}
                className={`block w-full text-left rounded-lg px-3 py-2.5 transition-colors ${locked ? "opacity-45 cursor-not-allowed" : "hover:bg-paper-2 cursor-pointer"}`}
              >
                <span className="flex items-center gap-2 text-[13.5px] font-semibold text-ink">
                  {m.name}
                  {m.id === modelId && <Check size={13} className="ml-auto text-ink" />}
                </span>
                <span className="block text-[11.5px] text-ink-3 mt-0.5">{m.desc}</span>
                {left != null && (
                  left > 0 ? (
                    <span className="inline-block mt-1.5 font-mono text-[10px] tracking-wide text-ink-2 border border-line-strong rounded-full px-2 py-0.5">
                      {fmtTok(left)} left this {every}
                    </span>
                  ) : (
                    <span className="inline-block mt-1.5 font-mono text-[10px] tracking-wide text-bad border border-bad rounded-full px-2 py-0.5">
                      Out — back next {every}
                    </span>
                  )
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
