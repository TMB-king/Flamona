"use client";
/* Legacy top navigation — structure ported from nav.js (VW.mountNav).
   Guest bar: brand · Pricing · ⚙ settings · Log in · Get started.
   Authed bar: brand · nav-links (Library / Learn ▾ / Practice ▾ / Progress) ·
   ⚙ settings · user menu · ☰ toggle. Styles come from app.css sections
   "top navigation" with legacy var names translated to the SIYOH tokens. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useVocab, FONT_OPTIONS, FONTS } from "@/lib/store";

const NAV_CSS = `
.nav { position: fixed; top: 0; left: 0; right: 0; z-index: 80;
  background: color-mix(in srgb, var(--paper) 86%, transparent);
  backdrop-filter: saturate(1.2) blur(14px); -webkit-backdrop-filter: saturate(1.2) blur(14px);
  border-bottom: 1px solid var(--line); }
.nav-spacer { height: 64px; }
.nav-inner { max-width: 1120px; margin: 0 auto; display: flex; align-items: center; gap: 26px; padding: 0 28px; height: 64px; }
.brand { display: flex; align-items: center; gap: 10px; }
.brand .logo { width: 30px; height: 30px; display: grid; place-items: center; flex-shrink: 0; }
.brand .logo img { width: 100%; height: 100%; object-fit: contain; display: block; }
.brand .mark { font-family: var(--font-display), Georgia, serif; font-size: 23px; font-weight: 700; letter-spacing: -.02em; line-height: 1; }
.brand .mark em { font-family: var(--font-display), Georgia, serif; font-style: normal; font-weight: 700; font-size: 1em; line-height: 1; letter-spacing: -.02em; }
.nav-links { display: flex; align-items: center; gap: 2px; margin-left: 6px; }
.nav-link {
  font-family: var(--font-mono); font-size: 11px; letter-spacing: .07em; text-transform: uppercase;
  color: var(--ink-3); padding: 8px 13px; border-radius: 8px; transition: all .16s; white-space: nowrap; position: relative;
}
.nav-link::after { content: ''; position: absolute; left: 13px; right: 13px; bottom: 3px; height: 1.5px; background: var(--ink); transform: scaleX(0); transform-origin: left; transition: transform .3s cubic-bezier(.2,.7,.2,1); }
.nav-link:hover { color: var(--ink); }
.nav-link:hover::after { transform: scaleX(1); }
.nav-link.active { color: var(--ink); background: var(--paper-3); }
.nav-link.active::after { transform: scaleX(1); }
.nav-right { margin-left: auto; display: flex; align-items: center; gap: 10px; }
.icon-btn.nav-toggle { display: none; }
.nav-sec { display: none; }
.nav-icons { display: contents; }

/* nav dropdowns: Learn (Study/Review/Quiz) · Practice (Speaking/Articles/Listening) */
.nav-drop { position: relative; }
.nav-drop-btn { display: inline-flex; align-items: center; gap: 5px; border: none; background: none; cursor: pointer; }
.nav-drop-btn .caret { font-size: 8px; line-height: 1; transition: transform .18s; }
.nav-drop-btn[aria-expanded="true"] .caret { transform: rotate(180deg); }
.drop-menu { left: 0; right: auto; top: calc(100% + 4px); min-width: 168px; }
.drop-menu a.active { background: var(--paper-2); color: var(--ink); font-weight: 600; }
@media (hover: hover) and (min-width: 881px) {
  .nav-drop::after { content: ''; position: absolute; left: 0; right: 0; top: 100%; height: 8px; }
}

.icon-btn { width: 38px; height: 38px; border-radius: 50%; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); cursor: pointer; font-size: 15px; display: flex; align-items: center; justify-content: center; transition: all .16s; }
.icon-btn:hover { border-color: var(--ink); color: var(--ink); }
.icon-btn:active { transform: scale(.92); }

/* user menu */
.user-btn { display: flex; align-items: center; gap: 9px; border: 1px solid var(--line-strong); background: var(--paper); border-radius: 100px; padding: 4px 5px 4px 13px; cursor: pointer; transition: all .16s; }
.user-btn:hover { border-color: var(--ink); }
.user-btn .un { font-family: var(--font-sans); font-size: 13px; font-weight: 500; color: var(--ink); max-width: 120px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.avatar { width: 30px; height: 30px; border-radius: 50%; background: var(--ink); color: var(--inv); display: grid; place-items: center; font-family: var(--font-display), Georgia, serif; font-weight: 700; font-size: 15px; flex-shrink: 0; overflow: hidden; }
.avatar img { width: 100%; height: 100%; object-fit: cover; border-radius: 50%; display: block; }
.menu { position: absolute; top: 54px; right: 0; min-width: 222px; background: var(--paper); border: 1px solid var(--line); border-radius: 14px; box-shadow: var(--shadow-lg); padding: 8px; opacity: 0; transform: translateY(-8px); pointer-events: none; transition: all .18s; z-index: 90; }
.menu.open { opacity: 1; transform: translateY(0); pointer-events: auto; }
.menu .mhead { padding: 10px 12px 12px; border-bottom: 1px solid var(--line); margin-bottom: 6px; }
.menu .mhead b { font-family: var(--font-display), Georgia, serif; font-weight: 700; font-size: 17px; display: block; line-height: 1.1; }
.menu .mhead span { font-family: var(--font-mono); font-size: 10px; color: var(--ink-3); }
.menu a, .menu button { width: 100%; text-align: left; display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 9px; font-family: var(--font-sans); font-size: 14px; font-weight: 500; color: var(--ink-2); background: none; border: none; cursor: pointer; transition: all .14s; }
.menu a:hover, .menu button:hover { background: var(--paper-2); color: var(--ink); }
.menu .danger:hover { background: color-mix(in srgb, var(--bad) 16%, transparent); color: var(--bad); }

/* settings (gear) panel */
.set-wrap { position: relative; }
.settings-menu { min-width: 258px; padding: 10px; }
.settings-menu .set-head { font-family: var(--font-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); padding: 4px 6px 10px; }
.settings-menu .set-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 8px 6px; }
.settings-menu .set-row.col { flex-direction: column; align-items: stretch; gap: 9px; }
.settings-menu .set-lbl { font-family: var(--font-sans); font-size: 13px; font-weight: 500; color: var(--ink-2); }
.settings-menu .set-seg { display: flex; gap: 4px; background: var(--paper-2); border-radius: 10px; padding: 3px; width: auto; }
.settings-menu .set-seg button { width: auto; padding: 6px 14px; border: none; background: none; border-radius: 8px; font-family: var(--font-sans); font-size: 13px; font-weight: 500; color: var(--ink-3); cursor: pointer; transition: all .15s; }
.settings-menu .set-seg button.active { background: var(--surface); color: var(--ink); box-shadow: var(--shadow); }
.settings-menu .set-fonts { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.settings-menu .font-opt { width: auto; padding: 8px 10px; border: 1px solid var(--line); border-radius: 9px; background: var(--surface); font-size: 13px; color: var(--ink-2); cursor: pointer; text-align: center; transition: all .15s; }
.settings-menu .font-opt:hover { border-color: var(--ink-3); color: var(--ink); }
.settings-menu .font-opt.active { border-color: var(--ink); color: var(--ink); background: var(--paper-2); font-weight: 600; }

@media (max-width: 880px) {
  .nav-links { position: fixed; inset: 64px 0 auto 0; flex-direction: column; align-items: stretch; gap: 0; background: var(--paper); border-bottom: 1px solid var(--line); padding: 8px; margin: 0; transform: translateY(-8px); opacity: 0; pointer-events: none; transition: all .2s; box-shadow: var(--shadow); }
  .nav-links.open { transform: translateY(0); opacity: 1; pointer-events: auto; }
  .nav-link { padding: 13px 14px; font-size: 12px; border-radius: 10px; }
  .icon-btn.nav-toggle { display: flex; }
  .hide-sm, .user-btn .un { display: none; }
  .nav-drop { position: static; }
  .nav-drop-btn { display: none; }
  .drop-menu { position: static; opacity: 1; transform: none; pointer-events: auto; box-shadow: none; border: none; background: none; min-width: 0; padding: 0; border-radius: 0; }
  .drop-menu a { font-family: var(--font-mono); font-size: 12px; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-3); padding: 13px 14px; border-radius: 10px; font-weight: 500; }
  .drop-menu a.active { color: var(--ink); background: var(--paper-3); }
}
@media (max-width: 560px) {
  .nav-inner { gap: 8px; }
  .menu { position: fixed; top: 62px; left: 10px; right: 10px; min-width: 0; width: auto; max-height: calc(100vh - 84px); overflow-y: auto; -webkit-overflow-scrolling: touch; }
  .settings-menu { min-width: 0; }
  .settings-menu .set-row { flex-wrap: wrap; }
  .settings-menu .set-seg { flex: 1 1 auto; justify-content: center; }
  .settings-menu .set-seg button { flex: 1 1 auto; }
}
@media (max-width: 480px) {
  .nav-inner { gap: 10px; padding: 0 14px; }
  .nav-right { gap: 6px; }
  .nav-right .btn { padding: 8px 12px !important; font-size: 12.5px; }
  .brand .mark { font-size: 19px; }
  .brand .logo { width: 25px; height: 25px; font-size: 14px; }
}
`;

function BrandMark({ href }: { href: string }) {
  return (
    <Link className="brand" href={href} aria-label="Flamona">
      <span className="logo">
        <img className="brandlogo block dark:hidden" src="/logo.png?v=3" alt="Flamona" />
        <img className="brandlogo hidden dark:block" src="/logo-dark.png?v=3" alt="Flamona" />
      </span>
      <span className="mark"><em>Flamona</em></span>
    </Link>
  );
}

const GROUPS: [string, [string, string][]][] = [
  ["Learn", [["/study", "Study"], ["/review", "Review"], ["/quiz", "Quiz"]]],
  ["Practice", [["/speaking", "Speaking"], ["/articles", "Articles"], ["/listening", "Listening"]]],
];

export default function Nav() {
  const { ready, user, state, applyTheme, applyFont, logout } = useVocab();
  const path = usePathname();
  const router = useRouter();
  const [gear, setGear] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const [openDrop, setOpenDrop] = useState<string | null>(null);
  const [mobile, setMobile] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (!t.closest(".set-wrap")) setGear(false);
      if (!t.closest("[data-user-wrap]")) setUserMenu(false);
      if (!t.closest(".nav-drop")) setOpenDrop(null);
    };
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, []);
  useEffect(() => { setMobile(false); setOpenDrop(null); setGear(false); setUserMenu(false); }, [path]);

  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const initials = (user?.name || "Y").trim().slice(0, 1).toUpperCase();

  const settingsButton = (
    <div className="set-wrap">
      <button className="icon-btn" id="navSettings" title="Settings" aria-label="Settings" onClick={(e) => { e.stopPropagation(); setGear((v) => !v); }}>⚙</button>
      <div className={`menu settings-menu${gear ? " open" : ""}`} id="settingsMenu">
        <div className="set-head">Appearance</div>
        <div className="set-row"><span className="set-lbl">Theme</span>
          <div className="set-seg">
            <button className={state.theme !== "dark" ? "active" : ""} onClick={() => applyTheme("light")}>Light</button>
            <button className={state.theme === "dark" ? "active" : ""} onClick={() => applyTheme("dark")}>Dark</button>
          </div></div>
        <div className="set-row col"><span className="set-lbl">Font</span>
          <div className="set-fonts">
            {FONT_OPTIONS.map(([v, l]) => (
              <button key={v} className={`font-opt${state.font === v ? " active" : ""}`} style={{ fontFamily: FONTS[v] }} onClick={() => applyFont(v)}>{l}</button>
            ))}
          </div></div>
      </div>
    </div>
  );

  return (
    <>
      <style>{NAV_CSS}</style>
      <div className="nav" ref={rootRef}>
        {!user ? (
          <div className="nav-inner">
            <BrandMark href="/" />
            <div className="nav-right">
              <Link className="nav-link hide-sm" href="/pricing">Pricing</Link>
              {settingsButton}
              <Link className="btn btn-ghost" href="/auth" style={{ padding: "10px 18px" }}>Log in</Link>
              <Link className="btn btn-primary" href="/auth?mode=register" style={{ padding: "10px 18px" }}>Get started</Link>
            </div>
          </div>
        ) : (
          <div className="nav-inner">
            <BrandMark href="/dashboard" />
            <nav className={`nav-links${mobile ? " open" : ""}`} id="navLinks">
              <Link className={`nav-link${isActive("/library") ? " active" : ""}`} href="/library" title="Library">Library</Link>
              {GROUPS.map(([name, items]) => {
                const hasActive = items.some(([h]) => isActive(h));
                const open = openDrop === name;
                return (
                  <div className="nav-drop" key={name}>
                    <button
                      className={`nav-link nav-drop-btn${hasActive ? " active" : ""}`}
                      title={name} aria-haspopup="true" aria-expanded={open ? "true" : "false"}
                      onClick={(e) => { e.stopPropagation(); setOpenDrop(open ? null : name); }}
                    >{name} <span className="caret">▾</span></button>
                    <div className={`menu drop-menu${open ? " open" : ""}`}>
                      {items.map(([h, l]) => (
                        <Link key={h} className={isActive(h) ? "active" : undefined} href={h} title={l}>{l}</Link>
                      ))}
                    </div>
                  </div>
                );
              })}
              <Link className={`nav-link${isActive("/dashboard") ? " active" : ""}`} href="/dashboard" title="Progress">Progress</Link>
            </nav>
            <div className="nav-right">
              <div className="nav-icons">
                {settingsButton}
              </div>
              <div style={{ position: "relative" }} data-user-wrap="">
                <button className="user-btn" id="userBtn" onClick={(e) => { e.stopPropagation(); setUserMenu((v) => !v); }}>
                  <span className="un">{user.name || "You"}</span>
                  <span className="avatar">{user.avatar ? <img src={user.avatar} alt="" /> : initials}</span>
                </button>
                <div className={`menu${userMenu ? " open" : ""}`} id="userMenu">
                  <div className="mhead"><b>{user.name || "You"}</b><span>{user.email || ""}</span></div>
                  <Link href="/profile">◴ Profile</Link>
                  <Link href="/achievements">★ Achievements</Link>
                  <Link href="/dashboard">◷ Your progress</Link>
                  <Link href="/bookmarks">☆ Saved words</Link>
                  <Link href="/pricing">✦ Upgrade plan</Link>
                  <button className="danger" id="logoutBtn" onClick={async () => { await logout(); router.replace("/"); }}>→ Log out</button>
                </div>
              </div>
              <button className="icon-btn nav-toggle" id="navToggle" aria-label="Menu" onClick={() => setMobile((v) => !v)}>☰</button>
            </div>
          </div>
        )}
        {!ready && null}
      </div>
      <div className="nav-spacer" aria-hidden="true" />
    </>
  );
}
