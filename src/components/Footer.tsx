/* Legacy footer — structure ported from nav.js (VW.mountFooter), styles from
   app.css "footer" section with legacy var names translated to SIYOH tokens. */
import Link from "next/link";

const FOOT_CSS = `
.foot { border-top: 1px solid var(--line); margin-top: 72px; padding: 40px 0 56px; color: var(--ink-3); }
.foot .fb { display: flex; align-items: center; gap: 10px; font-family: var(--font-display), Georgia, serif; font-size: 26px; font-weight: 700; color: var(--ink); letter-spacing: -.02em; }
.foot .fb em { font-family: var(--font-display), Georgia, serif; font-style: normal; font-weight: 700; font-size: 1em; line-height: 1; letter-spacing: -.02em; }
.foot small { font-family: var(--font-mono); font-size: 10px; display: block; margin-top: 6px; color: var(--ink-4); }
.foot .fb .logo { width: 34px; height: 34px; display: grid; place-items: center; flex-shrink: 0; }
.foot .fb .logo img { width: 100%; height: 100%; object-fit: contain; }
.foot-top { display: flex; flex-wrap: wrap; gap: 48px; justify-content: space-between; }
.foot-brand { max-width: 380px; }
.foot-desc { margin-top: 14px; font-size: 13.5px; line-height: 1.65; color: var(--ink-3); font-weight: 300; }
.foot-meta { margin-top: 16px; display: flex; gap: 22px; flex-wrap: wrap; }
.foot-meta .fm b { font-family: var(--font-display), Georgia, serif; font-size: 22px; font-weight: 700; color: var(--ink); display: block; line-height: 1; }
.foot-meta .fm span { font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); margin-top: 5px; display: block; }
.foot-cols { display: flex; gap: 54px; flex-wrap: wrap; }
.foot-col { display: flex; flex-direction: column; gap: 11px; }
.foot-col h4 { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); margin-bottom: 3px; font-weight: 600; }
.foot-col a { font-size: 14px; color: var(--ink-3); transition: color .15s; }
.foot-col a:hover { color: var(--ink); }
.foot-bottom { display: flex; flex-wrap: wrap; gap: 12px; justify-content: space-between; align-items: center; margin-top: 42px; padding-top: 22px; border-top: 1px solid var(--line); }
.foot-bottom small { font-family: var(--font-mono); font-size: 11px; color: var(--ink-4); letter-spacing: .03em; margin: 0; display: inline; }
`;

export default function Footer() {
  return (
    <footer className="foot">
      <style>{FOOT_CSS}</style>
      <div className="wrap foot-top">
        <div className="foot-brand">
          <div className="fb">
            <span className="logo">
              <img className="brandlogo block dark:hidden" src="/logo.png?v=3" alt="Flamona" />
              <img className="brandlogo hidden dark:block" src="/logo-dark.png?v=3" alt="Flamona" />
            </span>{" "}
            <em>Flamona</em>
          </div>
          <p className="foot-desc">Not a vocabulary app. Language is only how you survive — what you build here is knowledge, discipline and a steadier version of yourself. Give it a few unbroken days and you will feel it. This is your life; let Flamona be the lamp in your hand.</p>
          <div className="foot-meta">
            <div className="fm"><b>Free</b><span>Everything to learn</span></div>
            <div className="fm"><b>A1–C1</b><span>Every level</span></div>
            <div className="fm"><b>Daily</b><span>A few unbroken days</span></div>
          </div>
        </div>
        <div className="foot-cols">
          <div className="foot-col">
            <h4>Learn</h4>
            <Link href="/library">Library</Link>
            <Link href="/people">People</Link>
            <Link href="/messages">Messages</Link>
            <Link href="/study">Study</Link>
            <Link href="/review">Review</Link>
            <Link href="/quiz">Quiz</Link>
          </div>
          <div className="foot-col">
            <h4>Progress</h4>
            <Link href="/dashboard">Dashboard</Link>
            <Link href="/achievements">Achievements</Link>
            <Link href="/bookmarks">Saved words</Link>
            <Link href="/profile">Profile</Link>
          </div>
          <div className="foot-col">
            <h4>Account</h4>
            <Link href="/pricing">Pricing</Link>
            <Link href="/auth">Log in</Link>
            <Link href="/auth?mode=register">Get started</Link>
            <Link href="/">Home</Link>
          </div>
        </div>
      </div>
      <div className="wrap foot-bottom">
        <small>© 2026 Flamona · Learn English, word by word.</small>
        <small>Bilingual English ↔ Uzbek · Press <b style={{ background: "var(--paper-2)", padding: "1px 6px", borderRadius: 5 }}>/</b> to search</small>
      </div>
    </footer>
  );
}
