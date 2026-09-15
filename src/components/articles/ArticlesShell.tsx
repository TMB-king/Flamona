"use client";
/* ============================================================
   Articles — the module shell. Mirrors the legacy articles.html
   .vw-side column: section "Browse" with All articles / Saved
   (both with counts).

   The library page passes `onSelect` so the rows drive its
   in-page view state; the reader leaves it out, so the same rows
   navigate back to the library (/articles?view=…), matching
   legacy where the reader kept the sidebar.
   ============================================================ */
import React from "react";
import ModuleShell, { type ModuleSideItem, type ModuleSideSection } from "@/components/ModuleSide";
import { Bookmark } from "@/components/Icons";

export type ArticlesView = "all" | "saved";

/* legacy sidebar list icon */
const ListIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 5h16M4 12h16M4 19h10" />
  </svg>
);

export default function ArticlesShell({ active, counts, onSelect, children }: {
  /** which sidebar row is marked; null/undefined marks none */
  active?: ArticlesView | null;
  /** counts for All articles / Saved (shown only when provided) */
  counts?: { all?: number; saved?: number };
  /** when set, rows act in place; otherwise they navigate to /articles?view=… */
  onSelect?: (v: ArticlesView) => void;
  children: React.ReactNode;
}) {
  const item = (key: ArticlesView, label: string, icon: React.ReactNode, count?: number): ModuleSideItem => ({
    key, label, icon, count,
    active: active === key,
    ...(onSelect
      ? { onClick: () => onSelect(key) }
      : { href: key === "all" ? "/articles" : "/articles?view=saved" }),
  });

  const sections: ModuleSideSection[] = [
    {
      label: "Browse",
      items: [
        item("all", "All articles", <ListIcon />, counts?.all),
        item("saved", "Saved", <Bookmark size={17} />, counts?.saved),
      ],
    },
  ];

  return (
    <ModuleShell title="Articles" storageKey="vw_side_articles" sections={sections}>
      {children}
    </ModuleShell>
  );
}
