"use client";
/* Radio — the module shell. Listen / Favourites / Your listening,
   in the same column as Listening and Writing. */
import React from "react";
import ModuleShell, { type ModuleSideItem, type ModuleSideSection } from "@/components/ModuleSide";
import { Speaker, Star, BarChart } from "@/components/Icons";
import { useT } from "@/lib/i18n";

export type RadioView = "listen" | "favourites" | "stats";

export default function RadioShell({ active, counts, onSelect, children }: {
  active?: RadioView;
  counts?: { stations?: number; favourites?: number; today?: string };
  onSelect?: (v: RadioView) => void;
  children: React.ReactNode;
}) {
  const t = useT();
  const item = (key: RadioView, label: string, icon: React.ReactNode, count?: number | string): ModuleSideItem => ({
    key, label, icon, count, active: active === key, onClick: () => onSelect?.(key),
  });
  const sections: ModuleSideSection[] = [
    { label: t("Radio"), items: [
      item("listen", t("All stations"), <Speaker size={17} />, counts?.stations),
      item("favourites", t("Favourites"), <Star size={17} />, counts?.favourites || undefined),
    ] },
    { label: t("Results"), items: [item("stats", t("Your listening"), <BarChart size={17} />, counts?.today)] },
  ];
  return <ModuleShell title={t("Radio")} storageKey="vw_side_radio" sections={sections}>{children}</ModuleShell>;
}
