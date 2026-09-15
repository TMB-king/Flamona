"use client";
/* ============================================================
   Writing — the module shell. Same column as Listening and
   Articles (ModuleShell): section "Write" with Today / Topics /
   Random, section "Library" with the learner's own writings,
   section "Results" with mistakes and growth.

   The page passes `onSelect` so rows switch its in-page view;
   "Random topic" is an action, not a view, and calls
   `onRandom`. No emoji anywhere — icons only.
   ============================================================ */
import React from "react";
import ModuleShell, { type ModuleSideItem, type ModuleSideSection } from "@/components/ModuleSide";
import { Pen, Layers, BarChart, FileText, Book } from "@/components/Icons";
import { useT } from "@/lib/i18n";

export type WriteView = "today" | "topics" | "samples" | "history" | "progress";

/* two crossing arrows — "random" */
const ShuffleIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M16 3h5v5" /><path d="M4 20L21 3" /><path d="M21 16v5h-5" /><path d="M15 15l6 6" /><path d="M4 4l5 5" />
  </svg>
);

export default function WriteShell({ active, counts, onSelect, onRandom, children }: {
  active?: WriteView | null;
  counts?: { topics?: number; writings?: number; samples?: number; today?: string };
  onSelect?: (v: WriteView) => void;
  onRandom?: () => void;
  children: React.ReactNode;
}) {
  const t = useT();
  const item = (key: WriteView, label: string, icon: React.ReactNode, count?: number | string): ModuleSideItem => ({
    key, label, icon, count,
    active: active === key,
    ...(onSelect ? { onClick: () => onSelect(key) } : { href: key === "today" ? "/write" : `/write?view=${key}` }),
  });

  const sections: ModuleSideSection[] = [
    {
      label: t("Write"),
      items: [
        item("today", t("Today"), <Pen size={17} />, counts?.today),
        item("topics", t("Topics"), <Layers size={17} />, counts?.topics),
        { key: "random", label: t("Random topic"), icon: <ShuffleIcon />, onClick: () => onRandom?.() },
      ],
    },
    {
      label: t("Practice"),
      items: [item("samples", t("Samples"), <Book size={17} />, counts?.samples)],
    },
    {
      label: t("Library"),
      items: [item("history", t("My writings"), <FileText size={17} />, counts?.writings)],
    },
    {
      label: t("Results"),
      items: [item("progress", t("Mistakes & growth"), <BarChart size={17} />)],
    },
  ];

  return (
    <ModuleShell title={t("Writing")} storageKey="vw_side_write" sections={sections}>
      {children}
    </ModuleShell>
  );
}
