"use client";
/* ============================================================
   Flamona — the module sidebar (legacy side.css, .vw-side).

   One column, used wherever a section runs its own shell instead
   of the app bar: Study, Listening, Articles and Chat each mount
   this with their own sections. A brand row at the top with the
   theme and close buttons beside it, sections that name
   themselves, rows that are all the same weight, and a foot that
   holds the way back and who you are.

   Closing it means closing it — the column slides out entirely
   and the page takes the width back, with a small tab left
   behind to bring it out again (legacy behaviour, same
   `vw_side` localStorage key family).
   ============================================================ */
import Link from "next/link";
import React, { useEffect, useState } from "react";
import { useVocab } from "@/lib/store";
import { Sun, Moon, PanelLeft, Menu, X } from "./Icons";

export interface ModuleSideItem {
  key: string;
  label: string;
  icon?: React.ReactNode;
  count?: number | string;
  href?: string;          // navigate…
  onClick?: () => void;   // …or act
  active?: boolean;
}
export interface ModuleSideSection {
  label?: string;
  items: ModuleSideItem[];
}

function RowInner({ it }: { it: ModuleSideItem }) {
  return (
    <>
      <span className="inline-flex items-center gap-[9px] min-w-0">
        {it.icon && <span className="flex-none opacity-[.85] inline-flex">{it.icon}</span>}
        <span className="truncate">{it.label}</span>
      </span>
      {it.count != null && (
        <span className={`ml-auto font-mono text-[11px] ${it.active ? "opacity-[.85]" : "opacity-60"}`}>{it.count}</span>
      )}
    </>
  );
}

function Row({ it, onNav }: { it: ModuleSideItem; onNav?: () => void }) {
  const cls = `flex items-center gap-[11px] w-full text-left rounded-[11px] text-[14.5px] font-medium
    px-3 py-[11px] transition-colors cursor-pointer
    ${it.active ? "bg-ink text-inv font-semibold" : "text-ink-2 hover:bg-paper-2 hover:text-ink"}`;
  if (it.href) {
    return (
      <Link href={it.href} className={cls} onClick={onNav} title={it.label}>
        <RowInner it={it} />
      </Link>
    );
  }
  return (
    <button className={cls} onClick={() => { it.onClick?.(); onNav?.(); }} title={it.label}>
      <RowInner it={it} />
    </button>
  );
}

function Body({ title, sections, head, foot, onClose, onNav }: {
  title: string;
  sections: ModuleSideSection[];
  head?: React.ReactNode;
  foot?: React.ReactNode;
  onClose?: () => void;
  onNav?: () => void;
}) {
  const { user, state, level, applyTheme } = useVocab();
  const initials = (user?.name || "Y").trim().charAt(0).toUpperCase();

  return (
    <div className="flex flex-col h-full min-h-0 px-4 pt-[22px] pb-4">
      {/* brand row */}
      <div className="flex items-center gap-2.5 flex-none px-1 pb-4">
        <span className="grid place-items-center w-8 h-8 flex-none">
          <img src="/logo.png?v=3" alt="" className="block dark:hidden w-full h-full object-contain" />
          <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-full h-full object-contain" />
        </span>
        <b className="font-display text-[17px] font-bold tracking-[-.02em] leading-none truncate min-w-0">{title}</b>
        <span className="ml-auto flex items-center gap-1.5 flex-none">
          <button
            onClick={() => applyTheme(state.theme === "dark" ? "light" : "dark")}
            title="Toggle theme" aria-label="Toggle theme"
            className="grid place-items-center w-8 h-8 rounded-[9px] border border-line-strong bg-paper text-ink-2 hover:bg-paper-2 hover:text-ink hover:border-ink transition-colors"
          >
            {state.theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          {onClose && (
            <button
              onClick={onClose}
              title="Hide sidebar" aria-label="Hide sidebar"
              className="grid place-items-center w-8 h-8 rounded-[9px] border border-line-strong bg-paper text-ink-2 hover:bg-paper-2 hover:text-ink hover:border-ink transition-colors"
            >
              <PanelLeft size={15} />
            </button>
          )}
        </span>
      </div>

      {head && <div className="flex-none pb-2">{head}</div>}

      {/* sections */}
      <nav className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1">
        {sections.map((s, i) => (
          <div key={i}>
            {s.label && (
              <div className="font-mono text-[9.5px] tracking-[.13em] uppercase text-ink-4 px-[10px] pt-3 pb-2">{s.label}</div>
            )}
            <div className="flex flex-col gap-0.5">
              {s.items.map((it) => <Row key={it.key} it={it} onNav={onNav} />)}
            </div>
          </div>
        ))}
      </nav>

      {/* foot */}
      <div className="flex-none mt-auto pt-4 border-t border-line flex flex-col gap-1">
        {foot}
        <Link href="/dashboard" onClick={onNav}
          className="flex items-center gap-[11px] text-ink-2 text-[14px] font-medium px-3 py-[11px] rounded-[11px] hover:bg-paper-2 hover:text-ink transition-colors">
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
          Dashboard
        </Link>
        <Link href="/profile" onClick={onNav} className="flex items-center gap-2.5 px-3 py-2 rounded-[10px] hover:bg-paper-3 transition-colors">
          <span className="w-[30px] h-[30px] rounded-full bg-paper-3 text-ink grid place-items-center font-bold text-[13px] overflow-hidden flex-none">
            {user?.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : initials}
          </span>
          <span className="flex flex-col gap-[1px] min-w-0 text-[13.5px] font-semibold text-ink leading-[1.25]">
            <span className="truncate">{user?.name || "You"}</span>
            <span className="font-mono text-[9.5px] tracking-[.1em] uppercase text-ink-4 font-medium">Level {level()} · {state.xp} XP</span>
          </span>
        </Link>
      </div>
    </div>
  );
}

/** Full module shell: fixed sidebar + content that takes the width back when it closes. */
export default function ModuleShell({ title, storageKey, sections, head, foot, children }: {
  title: string;
  /** per-module collapse key, e.g. "vw_side_listening" */
  storageKey?: string;
  sections: ModuleSideSection[];
  head?: React.ReactNode;
  foot?: React.ReactNode;
  children: React.ReactNode;
}) {
  const key = storageKey || "vw_side_module";
  const [closed, setClosed] = useState(false);
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    try { setClosed(localStorage.getItem(key) === "1"); } catch {}
  }, [key]);
  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [drawer]);

  const close = () => { setClosed(true); try { localStorage.setItem(key, "1"); } catch {} };
  const reopen = () => { setClosed(false); try { localStorage.setItem(key, "0"); } catch {} };

  return (
    <div className="min-h-screen">
      {/* desktop column */}
      <aside
        className="hidden lg:flex flex-col fixed inset-y-0 left-0 z-40 w-[268px] bg-surface border-r border-line transition-transform duration-300"
        style={{ transform: closed ? "translateX(-100%)" : "none" }}
      >
        <Body title={title} sections={sections} head={head} foot={foot} onClose={close} />
      </aside>

      {/* the tab that brings it back */}
      {closed && (
        <button
          onClick={reopen}
          aria-label="Show sidebar"
          className="hidden lg:inline-flex fixed top-[8px] left-3 z-[45] items-center justify-center w-9 h-9 rounded-[10px] border border-line bg-surface text-ink-2 hover:text-ink hover:border-line-strong transition-colors"
        >
          <Menu size={16} />
        </button>
      )}

      {/* mobile top bar */}
      <header className="lg:hidden sticky top-0 z-40 h-14 flex items-center gap-3 px-4 border-b border-line"
        style={{ background: "color-mix(in srgb, var(--paper) 88%, transparent)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
        <button onClick={() => setDrawer(true)} aria-label="Menu"
          className="grid place-items-center w-9 h-9 rounded-[10px] border border-line text-ink-2">
          <Menu size={16} />
        </button>
        <span className="flex items-center gap-2">
          <span className="grid place-items-center w-7 h-7">
            <img src="/logo.png?v=3" alt="" className="block dark:hidden w-full h-full object-contain" />
            <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-full h-full object-contain" />
          </span>
          <span className="font-display text-[16px] font-bold tracking-[-.02em]">{title}</span>
        </span>
      </header>

      {/* mobile drawer */}
      {drawer && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-black/40 animate-fade-in" onClick={() => setDrawer(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] bg-surface border-r border-line shadow-lift animate-fade-in flex flex-col">
            <button onClick={() => setDrawer(false)} aria-label="Close menu"
              className="absolute top-[22px] right-3 grid place-items-center w-8 h-8 rounded-[9px] text-ink-3 hover:text-ink z-10">
              <X size={16} />
            </button>
            <Body title={title} sections={sections} head={head} foot={foot} onNav={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      {/* content */}
      <div className="transition-[margin] duration-300" style={{ marginLeft: "var(--mside, 0px)" }}>
        <style>{`@media (min-width:1024px){ :root{ --mside:${closed ? 0 : 268}px; --mreopen:${closed ? 48 : 0}px; } }`}</style>
        {children}
      </div>
    </div>
  );
}
