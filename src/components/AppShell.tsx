"use client";
/* ============================================================
   Flamona — the main app sidebar (legacy nav.js, stood on its end).

   Only the essentials sit alone: Library, Chat, Progress. Every
   other destination lives inside a folding group — Learn,
   Practice, My Life, People, Account — with a caret, exactly like
   the old side column. Hovering a group PEEKS its menu open
   (legacy .grp-peek); clicking pins it, and the pinned set is
   remembered under the legacy key `vw_side_groups`, so a group
   you closed STAYS closed. Every row keeps its own icon. In the
   collapsed rail, hovering a group icon opens a flyout beside it.
   Active rows are marked by INVERSION — the SIYOH signature.

   Module pages (/study /listening /articles /write /chat /speaking /mock)
   bring their own shell, so this component steps aside there.
   ============================================================ */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import React, { useCallback, useEffect, useState } from "react";
import { useVocab, FONT_OPTIONS } from "@/lib/store";
import FlamonaBubble from "./FlamonaBubble";
import MaintenanceRibbon from "./MaintenanceRibbon";
import VerifyRibbon from "./VerifyRibbon";
import Tour from "./Tour";
import { fetchUnread } from "@/lib/lamp";
import { useT } from "@/lib/i18n";
import {
  Book, Refresh, Mic, Headphones, FileText, MessageCircle, Speaker,
  Bookmark, BarChart, Trophy, Settings, Logout, Sun, Moon, PanelLeft,
  Menu, X, Flame, Layers, Lock, Check, ChevronDown, Users, Mail, Sparkle,
 Pen } from "./Icons";

/* pages that run their own shell instead of this bar */
const OWN_SHELL = ["/study", "/destination", "/listening", "/articles", "/write", "/chat", "/speaking", "/mock", "/prt", "/radio", "/karaoke"];
/* pages where the floating Flamona bubble would be redundant */
const NO_BUBBLE = ["/chat", "/speaking", "/mock", "/prt"];

type IconT = React.ComponentType<{ size?: number; className?: string }>;
type Item = { href: string; label: string; icon: IconT; badge?: "lamp" };
type Entry =
  | { kind: "sec"; label: string }
  | { kind: "link"; item: Item }
  | { kind: "group"; label: string; icon: IconT; items: Item[] };

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const MicStandIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="7" r="4" /><path d="M12 11v9" /><path d="M8 21h8" />
  </svg>
);
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const ArenaIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14.5 4 20 9.5 9.5 20 4 14.5z" /><path d="m4 20 3-3" /><path d="M17 3l4 4" /><path d="M3 17l4 4" />
  </svg>
);
const QuizIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="m9 11 3 3 10-10" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
);
const LearnIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M22 10L12 5 2 10l10 5 10-5z" /><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5" />
  </svg>
);
const PracticeIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
  </svg>
);
const LifeIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" />
  </svg>
);
const LampIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M8 20h8" /><path d="M12 16v4" />
    <path d="M4 11h11a4 4 0 0 1 0 8h-1" />
    <path d="M4 11a4 4 0 0 1 4-4h3" />
    <path d="M11 7c0-2 2-3 2-5 1.5 1.5 2 3 1 5" />
  </svg>
);
const HeartIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
const ClockIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" />
  </svg>
);
const MockIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 3v2h6V3M8.5 12l2 2 4-4M8.5 17h7" />
  </svg>
);
const FunIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="5" width="18" height="14" rx="3" /><path d="M3 9h18M8 5l2 4M13 5l2 4" /><polygon points="11 12 15 14.5 11 17 11 12" />
  </svg>
);
const PlayIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" />
  </svg>
);
const PlanIcon: IconT = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
);

const ENTRIES: Entry[] = [
  { kind: "sec", label: "Browse" },
  { kind: "link", item: { href: "/library", label: "Library", icon: Layers } },
  {
    kind: "group", label: "Learn", icon: LearnIcon,
    items: [
      { href: "/study", label: "Study", icon: Book },
      { href: "/lessons", label: "Lessons", icon: PlayIcon },
      { href: "/review", label: "Review", icon: Refresh },
      { href: "/quiz", label: "Quiz", icon: QuizIcon },
    ],
  },
  {
    kind: "group", label: "Practice", icon: PracticeIcon,
    items: [
      { href: "/speaking", label: "Speaking", icon: Mic },
      { href: "/write", label: "Writing", icon: Pen },
      { href: "/articles", label: "Articles", icon: FileText },
      { href: "/listening", label: "Listening", icon: Headphones },
    ],
  },
  { kind: "link", item: { href: "/mock", label: "Mock", icon: MockIcon } },
  {
    kind: "group", label: "Entertainment", icon: FunIcon,
    items: [
      { href: "/soon?f=karaoke", label: "Karaoke · soon", icon: Sparkle },
      { href: "/soon?f=arena", label: "Arena · soon", icon: Sparkle },
      { href: "/soon?f=duels", label: "Duels · soon", icon: Sparkle },
      { href: "/soon?f=video-lessons", label: "Video lessons · soon", icon: Sparkle },
      { href: "/soon?f=cartoon", label: "Flamona cartoon · soon", icon: Sparkle },
      { href: "/soon?f=anime", label: "Anime · soon", icon: Sparkle },
      { href: "/soon?f=podcasts", label: "Podcasts · soon", icon: Sparkle },
      { href: "/soon?f=history", label: "History · soon", icon: Sparkle },
    ],
  },
  {
    kind: "group", label: "My Life", icon: LifeIcon,
    items: [
      { href: "/lamp", label: "The Lamp", icon: LampIcon, badge: "lamp" },
      { href: "/radio", label: "Radio", icon: Speaker },
      { href: "/planning", label: "Planning", icon: PlanIcon },
      { href: "/health", label: "My health", icon: HeartIcon },
      { href: "/clock", label: "Clock", icon: ClockIcon },
      { href: "/bookmarks", label: "Bookmarks", icon: Bookmark },
      { href: "/people", label: "People", icon: Users },
      { href: "/messages", label: "Messages", icon: Mail },
    ],
  },
  { kind: "sec", label: "Flamona" },
  { kind: "link", item: { href: "/chat", label: "Chat", icon: MessageCircle } },
  { kind: "link", item: { href: "/soon", label: "Coming soon", icon: Sparkle } },
  { kind: "sec", label: "You" },
  { kind: "link", item: { href: "/dashboard", label: "Progress", icon: BarChart } },
  {
    kind: "group", label: "Account", icon: Settings,
    items: [
      { href: "/achievements", label: "Achievements", icon: Trophy },
      { href: "/profile", label: "Profile", icon: Settings },
    ],
  },
];

const COLLAPSE_KEY = "fl_side_collapsed";
const GROUPS_KEY = "vw_side_groups"; // legacy key — a saved choice wins completely

function readGroups(): string[] | null {
  try {
    const v = JSON.parse(localStorage.getItem(GROUPS_KEY) || "null");
    return Array.isArray(v) ? v : null;
  } catch { return null; }
}
function saveGroups(list: string[]) {
  try { localStorage.setItem(GROUPS_KEY, JSON.stringify(list)); } catch {}
}

/* How many mornings of The Lamp are still unopened. The sidebar asks once a
   page, and again whenever an issue is opened somewhere else in the app. */
function useLampUnread(): number {
  const { user } = useVocab();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!user?.id) { setN(0); return; }
    let alive = true;
    const load = () => { void fetchUnread().then((r) => { if (alive) setN(r.count || 0); }); };
    load();
    window.addEventListener("fl-lamp", load);
    return () => { alive = false; window.removeEventListener("fl-lamp", load); };
  }, [user?.id]);
  return n;
}

function Row({ item, active, indent, collapsed, onNav, lampN = 0 }: {
  item: Item; active: boolean; indent?: boolean; collapsed: boolean; onNav?: () => void; lampN?: number;
}) {
  const Icon = item.icon;
  const t = useT();
  const n = item.badge === "lamp" ? lampN : 0;
  return (
    <Link
      href={item.href}
      title={t(item.label)}
      data-tour={`link-${item.href}`}
      onClick={onNav}
      className={`group flex items-center gap-[9px] rounded-[11px] text-[14.5px] font-medium transition-colors duration-200
        ${collapsed ? "justify-center px-0 py-[11px]" : indent ? "pl-[26px] pr-3 py-[10px]" : "px-3 py-[11px]"}
        ${active ? "bg-ink text-inv font-semibold" : "text-ink-2 hover:bg-paper-2 hover:text-ink"}`}
    >
      <span className={`relative grid place-items-center flex-none opacity-[.85] ${active ? "text-inv" : ""}`}>
        <Icon size={indent ? 15 : 17} />
        {n > 0 && collapsed && (
          <i className="absolute -top-0.5 -right-0.5 w-[7px] h-[7px] rounded-full bg-ink ring-2 ring-paper" aria-hidden />
        )}
      </span>
      {!collapsed && <span className="truncate">{t(item.label)}</span>}
      {n > 0 && !collapsed && (
        <span
          aria-label={`${n} unopened`}
          className={`ml-auto flex-none min-w-[19px] h-[19px] px-1.5 grid place-items-center rounded-full font-mono text-[10px] font-semibold
            ${active ? "bg-inv text-ink" : "bg-ink text-inv"}`}
        >
          {n > 9 ? "9+" : n}
        </span>
      )}
    </Link>
  );
}

function SidebarBody({ collapsed, onToggle, onNav }: { collapsed: boolean; onToggle?: () => void; onNav?: () => void }) {
  /* asked once for the whole sidebar — it used to be asked by every single
     row, which fired ~27 identical requests on the way into the app */
  const lampN = useLampUnread();
  const t = useT();
  const { user, state, level, applyTheme, applyFont, logout, isOwner } = useVocab();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState<string[] | null>(null);
  const [fly, setFly] = useState<{ label: string; top: number; closing?: boolean } | null>(null); // collapsed-rail flyout
  const flyTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const flyCancel = () => { if (flyTimer.current) { clearTimeout(flyTimer.current); flyTimer.current = null; } };
  const flyClose = () => {
    flyCancel();
    flyTimer.current = setTimeout(() => {
      /* soft exit: play the leave animation, then unmount */
      setFly((f) => (f ? { ...f, closing: true } : null));
      flyTimer.current = setTimeout(() => setFly(null), 240);
    }, 260);
  };
  const [gear, setGear] = useState(false);
  /* the flyout timers must not outlive the sidebar */
  useEffect(() => () => { if (flyTimer.current) clearTimeout(flyTimer.current); }, []);
  const initials = (user?.name || "Y").trim().charAt(0).toUpperCase();

  useEffect(() => { setOpen(readGroups()); }, []);

  const isActive = useCallback(
    (href: string) => path === href || path.startsWith(href + "/"),
    [path]
  );

  const pinned = useCallback((g: Extract<Entry, { kind: "group" }>) => {
    if (open) return open.includes(g.label);
    return g.items.some((it) => isActive(it.href)); // no saved choice → open the group you are in
  }, [open, isActive]);

  const toggleGroup = (g: Extract<Entry, { kind: "group" }>) => {
    const cur = open ?? ENTRIES
      .filter((e): e is Extract<Entry, { kind: "group" }> => e.kind === "group")
      .filter((x) => x.items.some((it) => isActive(it.href)))
      .map((x) => x.label);
    const next = cur.includes(g.label) ? cur.filter((n) => n !== g.label) : [...cur, g.label];
    setOpen(next);
    saveGroups(next);
  };

  const entries: Entry[] = isOwner()
    /* SEALED (15 Sep 2026): /karaoke and /arena are archived. The routes stay,
       owner-gated, but no row points at them until the owner unseals them —
       see claude/MUHR-karaoke-arena.md in the project. */
    ? [...ENTRIES, { kind: "sec", label: "Owner" },
       { kind: "link", item: { href: "/admin", label: "Admin", icon: Lock } }]
    : ENTRIES;

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* brand row */}
      <div className={`flex items-center gap-2.5 flex-none ${collapsed ? "flex-col px-0 pt-5 pb-3" : "px-4 pt-5 pb-3"}`}>
        <Link href="/dashboard" aria-label="Flamona" className="grid place-items-center w-8 h-8 flex-none" onClick={onNav}>
          <img src="/logo.png?v=3" alt="" className="block dark:hidden w-full h-full object-contain" />
          <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-full h-full object-contain" />
        </Link>
        {!collapsed && (
          <Link href="/dashboard" onClick={onNav} className="font-display text-[17px] font-bold tracking-[-.02em] leading-none truncate">
            Flamona
          </Link>
        )}
        {onToggle && (
          <button
            onClick={onToggle}
            aria-label={collapsed ? t("Expand sidebar") : t("Collapse sidebar")}
            className={`grid place-items-center w-8 h-8 rounded-[9px] border border-line-strong bg-paper text-ink-2 hover:bg-paper-2 hover:text-ink hover:border-ink transition-colors flex-none ${collapsed ? "" : "ml-auto"}`}
          >
            <PanelLeft size={15} />
          </button>
        )}
      </div>

      {/* nav */}
      <nav className={`flex-1 min-h-0 overflow-y-auto pb-4 ${collapsed ? "px-2.5 overflow-x-visible" : "px-3"}`}>
        {entries.map((e, i) => {
          if (e.kind === "sec") {
            return collapsed
              ? <div key={i} className="mx-2 my-2 h-px bg-line" aria-hidden />
              : <div key={i} className="font-mono text-[9.5px] tracking-[.13em] uppercase text-ink-4 px-[10px] pt-3 pb-2">{t(e.label)}</div>;
          }
          if (e.kind === "link") {
            return <Row key={i} item={e.item} active={isActive(e.item.href)} collapsed={collapsed} onNav={onNav} lampN={lampN} />;
          }
          const GIcon = e.icon;
          const opened = pinned(e);
          const hasActive = e.items.some((it) => isActive(it.href));

          if (collapsed) {
            /* rail: one icon per group; hover opens a flyout beside it */
            const showFly = (el: HTMLElement) => {
              flyCancel();
              const r = el.getBoundingClientRect();
              setFly({ label: e.label, top: Math.min(r.top, window.innerHeight - 240) });
            };
            return (
              <div key={i} data-tour={`nav-${e.label}`}
                onMouseEnter={(ev) => showFly(ev.currentTarget)}
                onMouseLeave={flyClose}>
                <button
                  aria-label={t(e.label)} title={t(e.label)}
                  onClick={(ev) => showFly(ev.currentTarget.parentElement as HTMLElement)}
                  className={`w-full flex items-center justify-center rounded-[11px] py-[11px] transition-colors duration-200
                    ${hasActive ? "bg-ink text-inv" : "text-ink-2 hover:bg-paper-2 hover:text-ink"}`}
                >
                  <GIcon size={17} />
                </button>
                {fly && fly.label === e.label && (
                  <div className="fixed z-[80] pl-4" style={{ left: 62, top: fly.top }}
                    onMouseEnter={() => { if (!fly.closing) flyCancel(); }} onMouseLeave={flyClose}>
                    <div className={`w-48 card shadow-lift p-1.5 ${fly.closing ? "fly-out" : "fly-in"}`}>
                      <div className="font-mono text-[9px] tracking-[.13em] uppercase text-ink-4 px-2.5 pt-1.5 pb-1">{t(e.label)}</div>
                      {e.items.map((it) => {
                        const A = isActive(it.href); const II = it.icon;
                        return (
                          <Link key={it.href} href={it.href} onClick={() => { setFly(null); onNav?.(); }}
                            className={`flex items-center gap-2.5 px-2.5 py-2 rounded-[9px] text-[13.5px] font-medium transition-colors
                              ${A ? "bg-ink text-inv font-semibold" : "text-ink-2 hover:bg-paper-2 hover:text-ink"}`}>
                            <II size={14} />{t(it.label)}
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          }

          /* full column: the menu opens on CLICK only */
          return (
            <div key={i} className="mt-0.5" data-tour={`nav-${e.label}`}>
              <button
                onClick={() => toggleGroup(e)}
                aria-expanded={opened}
                className={`w-full flex items-center gap-[9px] rounded-[11px] px-3 py-[11px] text-[14.5px] font-medium transition-colors duration-200
                  ${hasActive ? "text-ink font-semibold" : "text-ink-2"} hover:bg-paper-2 hover:text-ink`}
              >
                <span className="grid place-items-center flex-none opacity-[.85]"><GIcon size={17} /></span>
                <span className="truncate">{t(e.label)}</span>
                <span className={`ml-auto text-ink-4 transition-transform duration-300 ${opened ? "-rotate-180" : ""}`}>
                  <ChevronDown size={14} />
                </span>
              </button>
              <div
                className="flex flex-col gap-0.5 overflow-hidden"
                style={{
                  maxHeight: opened ? 340 : 0,
                  opacity: opened ? 1 : 0,
                  transform: opened ? "none" : "translateY(-4px)",
                  pointerEvents: opened ? "auto" : "none",
                  transition: "max-height .34s var(--ease), opacity .26s var(--ease), transform .34s var(--ease)",
                }}
              >
                {e.items.map((it) => (
                  <Row key={it.href} item={it} active={isActive(it.href)} indent collapsed={false} onNav={onNav} lampN={lampN} />
                ))}
              </div>
            </div>
          );
        })}
      </nav>

      {/* foot: theme · typeface · you · out */}
      <div className={`flex-none border-t border-line ${collapsed ? "px-2.5 py-3" : "px-3 py-3"}`}>
        <div className={`flex items-center gap-1.5 ${collapsed ? "flex-col" : ""}`}>
          <button
            onClick={() => applyTheme(state.theme === "dark" ? "light" : "dark")}
            title={t("Toggle theme")} aria-label={t("Toggle theme")}
            className="grid place-items-center w-8 h-8 rounded-[9px] border border-line-strong bg-paper text-ink-2 hover:bg-paper-2 hover:text-ink hover:border-ink transition-colors"
          >
            {state.theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <div className="relative flex-none">
            <button
              onClick={() => setGear((v) => !v)}
              title={t("Typeface & settings")} aria-label={t("Typeface & settings")}
              className="grid place-items-center w-8 h-8 rounded-[9px] border border-line-strong bg-paper text-ink-2 hover:bg-paper-2 hover:text-ink hover:border-ink transition-colors"
            >
              <Settings size={14} />
            </button>
            {gear && (
              <>
                <div className="fixed inset-0 z-[59]" onClick={() => setGear(false)} />
                <div className="absolute bottom-10 left-0 z-[60] w-52 card shadow-lift p-2 animate-fade-in">
                  <div className="label px-2.5 py-2">{t("Typeface")}</div>
                  {FONT_OPTIONS.map(([val, name]) => (
                    <button key={val} onClick={() => { applyFont(val); }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-[13.5px] text-ink-2 hover:bg-paper-2 transition-colors">
                      <span style={{ fontFamily: val === "serif" ? "var(--font-display)" : val === "mono" ? "var(--font-mono)" : val === "system" ? "system-ui, sans-serif" : undefined }}>{name}</span>
                      {state.font === val && <Check size={13} />}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          {!collapsed && <span className="pill ml-auto !py-1 !px-2.5"><Flame size={11} className="text-ink-3" />{state.streak}</span>}
        </div>

        <div className={`mt-2 flex items-center gap-2.5 ${collapsed ? "flex-col px-0 py-1" : "px-1 py-1"}`}>
          <Link href="/profile" onClick={onNav} className="flex items-center gap-2.5 min-w-0 flex-1 group rounded-[10px] px-2 py-1.5 hover:bg-paper-2 transition-colors" title="Profile">
            <span className="w-[30px] h-[30px] rounded-full bg-paper-3 text-ink grid place-items-center font-bold text-[13px] overflow-hidden flex-none">
              {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : initials}
            </span>
            {!collapsed && (
              <span className="min-w-0">
                <b className="block text-[13.5px] font-semibold leading-[1.25] truncate">{user?.name || t("Guest")}</b>
                <span className="font-mono text-[9.5px] tracking-[.1em] uppercase text-ink-4 font-medium">
                  {user ? <>{t("Level")} {level()} · {state.xp} XP</> : <>{t("Sign in to save progress")}</>}
                </span>
              </span>
            )}
          </Link>
          {/* a visitor looking around has nothing to sign out of */}
          <button
            onClick={async () => { if (user) { await logout(); router.replace("/"); } else router.push("/auth"); }}
            aria-label={user ? t("Sign out") : t("Sign in")} title={user ? t("Sign out") : t("Sign in")}
            className="grid place-items-center w-8 h-8 rounded-[9px] text-ink-3 hover:text-ink hover:bg-paper-2 transition-colors flex-none"
          >
            <Logout size={15} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { state } = useVocab();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const path = usePathname();

  useEffect(() => {
    try { setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1"); } catch {}
  }, []);
  useEffect(() => { setDrawer(false); }, [path]);
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);

  const ownShell = OWN_SHELL.some((p) => path === p || path.startsWith(p + "/"));
  const bubble = !NO_BUBBLE.some((p) => path === p || path.startsWith(p + "/"));

  if (ownShell) {
    /* module pages carry their own sidebar (or none, for Speaking) */
    return (
      <>
        <div key={path} className="page-anim">{children}</div>
        {bubble && <FlamonaBubble />}
        {!path.startsWith("/prt") && <MaintenanceRibbon />}
      </>
    );
  }

  const toggle = () => {
    setCollapsed((v) => {
      try { localStorage.setItem(COLLAPSE_KEY, v ? "0" : "1"); } catch {}
      return !v;
    });
  };

  const w = collapsed ? 76 : 264;

  return (
    <div className="min-h-screen">
      {/* desktop sidebar */}
      <aside
        className="hidden lg:flex flex-col fixed inset-y-0 left-0 z-40 bg-surface border-r border-line transition-[width] duration-300"
        style={{ width: w, overflow: "visible" }}
      >
        <SidebarBody collapsed={collapsed} onToggle={toggle} />
      </aside>

      {/* mobile top bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 flex items-center gap-3 px-4 border-b border-line"
        style={{ background: "color-mix(in srgb, var(--paper) 88%, transparent)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
        <button onClick={() => setDrawer(true)} aria-label="Menu" data-tour="menu"
          className="grid place-items-center w-9 h-9 rounded-[10px] border border-line text-ink-2">
          <Menu size={16} />
        </button>
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="grid place-items-center w-7 h-7">
            <img src="/logo.png?v=3" alt="" className="block dark:hidden w-full h-full object-contain" />
            <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-full h-full object-contain" />
          </span>
          <span className="font-display text-[16px] font-bold tracking-[-.02em]">Flamona</span>
        </Link>
        <span className="pill ml-auto !py-1 !px-2.5"><Flame size={12} className="text-ink-3" />{state.streak}</span>
      </header>

      {/* mobile drawer */}
      {drawer && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-surface border-r border-line shadow-lift animate-fade-in flex flex-col">
            <button onClick={() => setDrawer(false)} aria-label="Close menu"
              className="absolute top-5 right-3 grid place-items-center w-8 h-8 rounded-[9px] text-ink-3 hover:text-ink z-10">
              <X size={16} />
            </button>
            <SidebarBody collapsed={false} onNav={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      {/* content */}
      <div className="transition-[padding] duration-300" style={{ paddingLeft: "var(--shell-pad, 0px)" }}>
        <style>{`@media (min-width:1024px){ :root{ --shell-pad:${w}px; } }`}</style>
        {/* the address is proved after the door, not at it — see VerifyRibbon */}
        <VerifyRibbon />
        <div key={path} className="page-anim">{children}</div>
      </div>

      {bubble && <FlamonaBubble />}
      <MaintenanceRibbon />
      <Tour />
    </div>
  );
}
