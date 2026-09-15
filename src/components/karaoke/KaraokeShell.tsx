"use client";
/* Karaoke — the module shell. All songs / Starred / Sung, in the
   same column as Radio, Listening and Writing. */
import React from "react";
import ModuleShell, { type ModuleSideItem, type ModuleSideSection } from "@/components/ModuleSide";
import { Star, Check } from "@/components/Icons";
import { useT } from "@/lib/i18n";

export type KaraokeView = "all" | "favourites" | "sung";

const MicStand = ({ size = 17 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="7" r="4" /><path d="M12 11v9" /><path d="M8 21h8" />
  </svg>
);

export default function KaraokeShell({ active, counts, onSelect, children }: {
  active?: KaraokeView;
  counts?: { all?: number; favourites?: number; sung?: number };
  onSelect?: (v: KaraokeView) => void;
  children: React.ReactNode;
}) {
  const t = useT();
  const item = (key: KaraokeView, label: string, icon: React.ReactNode, count?: number): ModuleSideItem => ({
    key, label, icon, count: count || undefined, active: active === key, onClick: () => onSelect?.(key),
  });
  const sections: ModuleSideSection[] = [
    { label: t("Karaoke"), items: [
      item("all", t("All songs"), <MicStand />, counts?.all),
      item("favourites", t("Starred"), <Star size={17} />, counts?.favourites),
    ] },
    { label: t("Results"), items: [item("sung", t("Songs you have sung"), <Check size={17} />, counts?.sung)] },
  ];
  return <ModuleShell title={t("Karaoke")} storageKey="vw_side_karaoke" sections={sections}>{children}</ModuleShell>;
}
