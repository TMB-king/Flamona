"use client";
/* ============================================================
   Listening — the module shell. Mirrors the legacy listening.html
   .vw-side column: section "Library" with Videos / Saved (counts)
   and section "Practice" with Transcript (dictation).

   The library page passes `onSelect` so items drive its in-page
   view state; the watch and dictation rooms leave it out, so the
   same items become links back to /listening?view=… .
   ============================================================ */
import React from "react";
import ModuleShell, { type ModuleSideItem, type ModuleSideSection } from "@/components/ModuleSide";
import { Bookmark, FileText } from "@/components/Icons";

export type ListeningView = "videos" | "saved" | "transcript";

/* legacy sidebar video icon (monitor + play wedge) */
const VideoIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="5" width="15" height="14" rx="2" />
    <path d="M22 7l-5 4 5 4z" fill="currentColor" stroke="none" />
  </svg>
);

export default function ListeningShell({ active, counts, onSelect, children }: {
  /** which sidebar row is marked; null/undefined marks none */
  active?: ListeningView | null;
  /** cheap counts for Videos / Saved (shown only when provided) */
  counts?: { videos?: number; saved?: number };
  /** when set, rows act in place; otherwise they navigate to /listening?view=… */
  onSelect?: (v: ListeningView) => void;
  children: React.ReactNode;
}) {
  const item = (key: ListeningView, label: string, icon: React.ReactNode, count?: number): ModuleSideItem => ({
    key, label, icon, count,
    active: active === key,
    ...(onSelect
      ? { onClick: () => onSelect(key) }
      : { href: key === "videos" ? "/listening" : `/listening?view=${key}` }),
  });

  const sections: ModuleSideSection[] = [
    {
      label: "Library",
      items: [
        item("videos", "Videos", <VideoIcon />, counts?.videos),
        item("saved", "Saved", <Bookmark size={17} />, counts?.saved),
      ],
    },
    {
      label: "Practice",
      items: [item("transcript", "Transcript", <FileText size={17} />)],
    },
  ];

  return (
    <ModuleShell title="Listening" storageKey="vw_side_listening" sections={sections}>
      {children}
    </ModuleShell>
  );
}
