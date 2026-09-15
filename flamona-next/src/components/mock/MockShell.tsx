"use client";
/* Mock — the module shell.
   The same column Listening and Articles use, with the four papers in one
   section and the three ways of looking back in another. A paper actually
   being sat covers all of it: the player lays itself over the window while
   the clock runs, so there is no menu in the exam room, and the column is
   simply there again once the paper is marked. */
import React from "react";
import { usePathname } from "next/navigation";
import ModuleShell, { type ModuleSideItem, type ModuleSideSection } from "@/components/ModuleSide";
import { Mic, Headphones, FileText, Sparkle, BarChart } from "@/components/Icons";

const PenIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
  </svg>
);
const GridIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" />
    <rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" />
  </svg>
);
const RiseIcon = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 17l6-6 4 4 7-7" /><path d="M14 8h6v6" />
  </svg>
);

export default function MockShell({ children }: { children: React.ReactNode }) {
  const path = usePathname() || "";
  const on = (h: string) => h === "/mock" ? path === h : path === h || path.startsWith(h + "/");

  const item = (href: string, label: string, icon: React.ReactNode, count?: string): ModuleSideItem =>
    ({ key: href, label, icon, count, href, active: on(href) });

  const sections: ModuleSideSection[] = [
    {
      label: "The four papers",
      items: [
        item("/mock", "All tests", <GridIcon />),
        item("/mock/speaking", "Speaking", <Mic size={17} />),
        item("/mock/listening", "Listening", <Headphones size={17} />),
        item("/mock/reading", "Reading", <FileText size={17} />),
        item("/mock/writing", "Writing", <PenIcon />),
      ],
    },
    {
      label: "Looking back",
      items: [
        item("/mock/progress", "Progress", <GridIcon />),
        item("/mock/mistakes", "Mistakes", <Sparkle size={17} />),
        item("/mock/growth", "Growth", <RiseIcon />),
      ],
    },
  ];

  return (
    <ModuleShell title="Mock" storageKey="vw_side_mock" sections={sections}>
      {children}
    </ModuleShell>
  );
}
