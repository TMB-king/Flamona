"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useVocab, FONT_OPTIONS } from "@/lib/store";
import Brand from "./Brand";
import { Flame, Bolt, Sun, Moon, Settings, Logout, Menu, X, Check } from "./Icons";

const GUEST = [["/", "Home"], ["/library", "Library"], ["/pricing", "Pricing"]] as const;
const AUTHED = [["/dashboard", "Dashboard"], ["/study", "Study"], ["/quiz", "Quiz"], ["/review", "Review"], ["/library", "Library"]] as const;

export default function Nav() {
  const { ready, user, state, level, applyTheme, applyFont, logout } = useVocab();
  const path = usePathname();
  const router = useRouter();
  const [menu, setMenu] = useState(false);
  const [gear, setGear] = useState(false);
  const [mobile, setMobile] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const gearRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenu(false);
      if (gearRef.current && !gearRef.current.contains(e.target as Node)) setGear(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  useEffect(() => { setMobile(false); }, [path]);

  const links = user ? AUTHED : GUEST;
  const initials = (user?.name || "Y").trim().charAt(0).toUpperCase();

  return (
    <nav className="sticky top-0 z-50 border-b border-line" style={{ background: "color-mix(in srgb, var(--paper) 82%, transparent)", backdropFilter: "saturate(1.3) blur(16px)", WebkitBackdropFilter: "saturate(1.3) blur(16px)" }}>
      <div className="wrap flex items-center gap-6 h-16">
        <Brand href={user ? "/dashboard" : "/"} />

        <div className="hidden md:flex items-center gap-1 ml-2">
          {links.map(([href, label]) => {
            const active = href === "/" ? path === "/" : path.startsWith(href);
            return (
              <Link key={href} href={href}
                className={`font-mono text-[11px] tracking-[.07em] uppercase px-3.5 py-2 rounded-lg transition-colors ${active ? "text-ink bg-paper-3" : "text-ink-3 hover:text-ink"}`}>
                {label}
              </Link>
            );
          })}
        </div>

        <div className="ml-auto flex items-center gap-2.5">
          {/* theme toggle */}
          <button onClick={() => applyTheme(state.theme === "dark" ? "light" : "dark")}
            aria-label="Toggle theme"
            className="w-9 h-9 grid place-items-center rounded-full border border-line-strong text-ink-2 hover:text-ink hover:border-ink transition-colors">
            {state.theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          {/* font / settings */}
          <div className="relative" ref={gearRef}>
            <button onClick={() => setGear((v) => !v)} aria-label="Typography"
              className="w-9 h-9 grid place-items-center rounded-full border border-line-strong text-ink-2 hover:text-ink hover:border-ink transition-colors">
              <Settings size={15} />
            </button>
            {gear && (
              <div className="absolute right-0 top-12 w-52 card shadow-lift p-2 animate-fade-in">
                <div className="label px-2.5 py-2">Typeface</div>
                {FONT_OPTIONS.map(([val, name]) => (
                  <button key={val} onClick={() => applyFont(val)}
                    className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm text-ink-2 hover:bg-paper-2 transition-colors">
                    <span style={{ fontFamily: val === "serif" ? "var(--font-display)" : val === "mono" ? "var(--font-mono)" : undefined }}>{name}</span>
                    {state.font === val && <Check size={14} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!user && ready && (
            <div className="hidden sm:flex items-center gap-2.5">
              <Link href="/auth" className="btn btn-ghost btn-sm">Log in</Link>
              <Link href="/auth?mode=register" className="btn btn-primary btn-sm">Get started <span className="ar">→</span></Link>
            </div>
          )}

          {user && (
            <>
              <span className="pill hidden sm:inline-flex"><Flame size={13} className="text-ink-3" />{state.streak}</span>
              <div className="relative" ref={menuRef}>
                <button onClick={() => setMenu((v) => !v)}
                  className="flex items-center gap-2.5 border border-line-strong rounded-full pl-3.5 pr-1.5 py-1 hover:border-ink transition-colors">
                  <span className="hidden sm:block text-[13px] font-medium max-w-[110px] truncate">{user.name}</span>
                  <span className="w-7 h-7 rounded-full bg-ink text-inv grid place-items-center font-display font-semibold text-[13px] overflow-hidden">
                    {user.avatar ? <img src={user.avatar} alt="" className="w-full h-full object-cover" /> : initials}
                  </span>
                </button>
                {menu && (
                  <div className="absolute right-0 top-12 w-60 card shadow-lift p-2 animate-fade-in">
                    <div className="px-3 py-2.5 border-b border-line mb-1.5">
                      <b className="font-display text-[16px] block leading-tight">{user.name}</b>
                      <span className="font-mono text-[10px] text-ink-3">Level {level()} · {state.xp} XP</span>
                    </div>
                    <Link href="/profile" className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-ink-2 hover:bg-paper-2"><Settings size={15} /> Profile &amp; settings</Link>
                    <Link href="/achievements" className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-ink-2 hover:bg-paper-2"><Bolt size={15} /> Achievements</Link>
                    <button onClick={async () => { await logout(); router.replace("/"); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm text-ink-2 hover:bg-paper-2"><Logout size={15} /> Sign out</button>
                  </div>
                )}
              </div>
            </>
          )}

          <button onClick={() => setMobile((v) => !v)} aria-label="Menu"
            className="md:hidden w-9 h-9 grid place-items-center rounded-full border border-line-strong text-ink-2">
            {mobile ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {mobile && (
        <div className="md:hidden border-t border-line bg-paper px-5 py-4 animate-fade-in">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="block py-2.5 font-mono text-[12px] tracking-[.07em] uppercase text-ink-2">{label}</Link>
          ))}
          {!user && (
            <div className="flex gap-2.5 mt-3">
              <Link href="/auth" className="btn btn-ghost btn-sm flex-1">Log in</Link>
              <Link href="/auth?mode=register" className="btn btn-primary btn-sm flex-1">Get started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
