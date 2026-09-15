"use client";
/* ============================================================
   In-chat proposal cards — monochrome port of the legacy
   .fl-prop family. Nothing here writes anything: the page owns
   the Save handlers, these components only draw the proposal
   and the "Saved" state that lives on the message.
   ============================================================ */
import React from "react";
import Link from "next/link";
import type { ChangeRow, PlanProposal, TodosProposal } from "@/lib/chat";

/* header strip shared by every card */
function CardHead({ left, right }: { left: string; right: string }) {
  return (
    <div className="flex justify-between gap-2.5 px-4 py-2.5 bg-paper-2 border-b border-line font-mono text-[9.5px] tracking-[0.14em] uppercase text-ink-3">
      <span>{left}</span>
      <span>{right}</span>
    </div>
  );
}

function SaveRow({
  saved, savedLabel, btnLabel, busy, onSave, href, linkLabel,
}: {
  saved: boolean; savedLabel: string; btnLabel: string; busy: boolean;
  onSave: () => void; href: string; linkLabel: string;
}) {
  return (
    <div className="flex items-center gap-3.5 px-4 py-3 border-t border-line">
      {saved ? (
        <span className="text-[13px] font-bold text-ink">{savedLabel}</span>
      ) : (
        <button
          type="button"
          onClick={onSave}
          disabled={busy}
          className="rounded-full bg-ink text-inv px-[18px] py-2 text-[13px] font-semibold hover:opacity-90 disabled:opacity-50 disabled:cursor-default transition-opacity"
        >
          {busy ? "Saving…" : btnLabel}
        </button>
      )}
      <Link href={href} className="ml-auto font-mono text-[10.5px] text-ink-3 hover:text-ink transition-colors">
        {linkLabel} →
      </Link>
    </div>
  );
}

/* ---------------- to-do proposal ---------------- */

export function TodosCard({ todos, saved, busy, onSave }: {
  todos: TodosProposal; saved: boolean; busy: boolean; onSave: () => void;
}) {
  const items = (todos.items || []).filter((t) => t && t.title);
  if (!items.length) return null;
  return (
    <div className="mt-3.5 border border-line-strong rounded-2xl bg-surface overflow-hidden shadow-soft">
      <CardHead left="To-do proposal" right={`${items.length} item${items.length > 1 ? "s" : ""}`} />
      <ul className="py-1">
        {items.map((t, i) => (
          <li key={i} className={`flex items-center gap-3 px-4 py-2.5 text-[14px] leading-snug ${i > 0 ? "border-t border-line" : ""}`}>
            <span className="w-[17px] h-[17px] rounded-md border-[1.5px] border-line-strong bg-surface flex-none" aria-hidden />
            <span className="min-w-0">{t.title}</span>
            {(t.priority === "high" || t.priority === "low") && (
              <span className="chip flex-none">{t.priority}</span>
            )}
            {t.due_date && <span className="ml-auto flex-none font-mono text-[10.5px] text-ink-3">{t.due_date}</span>}
          </li>
        ))}
      </ul>
      <SaveRow
        saved={saved} savedLabel="Saved to your list" btnLabel="Save to my list" busy={busy}
        onSave={onSave} href="/planning" linkLabel="Open Planning"
      />
    </div>
  );
}

/* ---------------- study plan proposal ---------------- */

export function PlanCard({ plan, saved, busy, onSave }: {
  plan: PlanProposal; saved: boolean; busy: boolean; onSave: () => void;
}) {
  const days = Array.isArray(plan.days) ? plan.days : [];
  if (!plan.title || !days.length) return null;
  return (
    <div className="mt-3.5 border border-line-strong rounded-2xl bg-surface overflow-hidden shadow-soft">
      <div className="px-4 pt-3.5 pb-3 bg-paper-2 border-b border-line">
        <div className="flex justify-between gap-2.5 font-mono text-[9.5px] tracking-[0.14em] uppercase text-ink-3">
          <span>Study plan proposal</span>
          <span>{days.length} days</span>
        </div>
        <div className="mt-1.5 font-display text-[18px] font-bold tracking-tight">{plan.title}</div>
        {plan.goal && <div className="mt-0.5 text-[13px] text-ink-3 leading-snug">{plan.goal}</div>}
      </div>
      <div>
        {days.map((d, di) => (
          <div key={di} className={`px-4 py-2.5 ${di > 0 ? "border-t border-line" : ""}`}>
            <b className="font-mono text-[10px] tracking-[0.1em] uppercase text-ink-2">
              {d.label || ""}{d.date ? ` · ${d.date}` : ""}
            </b>
            <ul className="mt-1.5 space-y-1">
              {(d.items || []).map((it, ii) => (
                <li key={ii} className="flex gap-2 text-[13px]">
                  {it.time && <span className="font-mono text-[10.5px] text-ink-2 min-w-[42px] flex-none pt-px">{it.time}</span>}
                  <span className="min-w-0">{it.activity || ""}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <SaveRow
        saved={saved} savedLabel="Plan saved" btnLabel="Save plan" busy={busy}
        onSave={onSave} href="/planning" linkLabel="Open Planning"
      />
    </div>
  );
}

/* ---------------- "now → proposed" settings change card ---------------- */

export function ChangeCard({ title, rows, saved, savedLabel, btnLabel, busy, onSave, href, linkLabel }: {
  title: string; rows: ChangeRow[]; saved: boolean; savedLabel: string; btnLabel: string;
  busy: boolean; onSave: () => void; href: string; linkLabel: string;
}) {
  if (!rows.length) return null;
  return (
    <div className="mt-3.5 border border-line-strong rounded-2xl bg-surface overflow-hidden shadow-soft">
      <CardHead left={title} right={saved ? "applied" : "needs your OK"} />
      <div className="px-4 py-1.5">
        {rows.map((r, i) => (
          <div key={i} className={`flex items-baseline gap-2.5 py-2 flex-wrap ${i > 0 ? "border-t border-line" : ""}`}>
            <span className="flex-1 basis-[120px] min-w-0 text-[13.5px] text-ink-2">{r.label}</span>
            <span className="text-[13.5px] text-ink-3 line-through decoration-1">{r.from}</span>
            <span className="text-[12px] text-ink-4">→</span>
            <span className="text-[14.5px] font-bold tabular-nums">{r.to}</span>
          </div>
        ))}
      </div>
      <SaveRow
        saved={saved} savedLabel={savedLabel} btnLabel={btnLabel} busy={busy}
        onSave={onSave} href={href} linkLabel={linkLabel}
      />
    </div>
  );
}

/* ---------------- transient cards ---------------- */

/** Shown under a streaming reply while a fenced block is still arriving. */
export function CreatingCard({ kind }: { kind: string }) {
  const label =
    kind === "plan" ? "Creating your study plan…"
    : kind === "target" || kind === "health" ? "Working out what would change…"
    : "Creating your to-do list…";
  return (
    <div className="mt-3.5 border-[1.5px] border-dashed border-line-strong rounded-2xl px-4 py-3.5 flex items-center gap-3 text-ink-3 text-[13.5px] bg-paper-2">
      <span className="w-[15px] h-[15px] rounded-full border-2 border-line-strong border-t-ink animate-spin flex-none" aria-hidden />
      <span>{label}</span>
    </div>
  );
}

/** The answer hit the output ceiling — offer to carry on where it stopped. */
export function CutCard({ kind, onContinue }: { kind: string | null; onContinue: () => void }) {
  const what =
    kind === "plan" ? "The study plan was too long to finish in one go."
    : kind === "todos" ? "The to-do list was too long to finish in one go."
    : kind ? "That block was too long to finish in one go."
    : "This answer stopped before it was finished.";
  return (
    <div className="mt-3.5 border border-line-strong rounded-2xl px-4 py-3 flex items-center gap-3 flex-wrap bg-paper-2">
      <div className="flex-1 basis-[200px] text-[13px] text-ink-2 leading-relaxed">{what}</div>
      <button
        type="button"
        onClick={onContinue}
        className="flex-none rounded-full bg-ink text-inv text-[12.5px] font-semibold px-4 py-2 hover:opacity-90 transition-opacity"
      >
        Continue the answer
      </button>
    </div>
  );
}

export function FinishingCard() {
  return (
    <div className="mt-3.5 border-[1.5px] border-dashed border-line-strong rounded-2xl px-4 py-3.5 flex items-center gap-3 text-ink-3 text-[13.5px] bg-paper-2">
      <span className="w-[15px] h-[15px] rounded-full border-2 border-line-strong border-t-ink animate-spin flex-none" aria-hidden />
      <span>Finishing the answer…</span>
    </div>
  );
}
