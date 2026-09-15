"use client";
/* Tour — the first-visit welcome and the guided walk through Flamona.
   A welcome card (English / O'zbek) and then a spotlight that moves from
   one part of the screen to the next while a small hand-drawn cursor glides
   to it and taps: "this is the road, this is your target, this is Flamona".
   Next · Back · Skip · Skip all. Runs once (fl_tour_done); can be started
   again with `window.dispatchEvent(new Event("fl-tour"))`. */
import { useCallback, useEffect, useRef, useState } from "react";
import { K } from "@/lib/keys";
import { track } from "@/lib/analytics";
import { markOnboarding } from "@/lib/progress";
import { usePathname, useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { sfx } from "@/lib/sfx";

type Lang = "en" | "uz";
interface Step { sel: string[]; title: Record<Lang, string>; body: Record<Lang, string>; place?: "auto" | "right" | "left" | "below" | "above" }

const STEPS: Step[] = [
  { sel: ['[data-tour="nav-Learn"]', '[data-tour="menu"]'],
    title: { en: "Learn", uz: "O'rganish" },
    body: { en: "Everything starts here: the Lifelong Learning road with lessons, games and checkpoints, plus vocabulary and quizzes.", uz: "Hammasi shu yerdan boshlanadi: darslar, o'yinlar va nazorat bekatlari bilan Lifelong Learning yo'li, lug'at va testlar." } },
  { sel: ['[data-tour="learn-card"]'],
    title: { en: "Your road", uz: "Sizning yo'lingiz" },
    body: { en: "This card shows how far you are on the road. Press Continue and the next stop opens.", uz: "Bu kartochka yo'lda qayerda turganingizni ko'rsatadi. Continue ni bosing, navbatdagi bekat ochiladi." } },
  { sel: ['[data-tour="target"]'],
    title: { en: "Your target", uz: "Sizning maqsadingiz" },
    body: { en: "Your goal and its deadline. Words, mocks, articles and streak all count toward it. Change it any time.", uz: "Maqsadingiz va muddati. So'zlar, moklar, maqolalar va streak hammasi shunga hisoblanadi. Istalgan vaqt o'zgartirishingiz mumkin." } },
  { sel: ['[data-tour="nav-Practice"]', '[data-tour="menu"]'],
    title: { en: "Practice", uz: "Mashq" },
    body: { en: "Speaking with an AI examiner, articles to read and highlight, and listening with real audio.", uz: "AI imtihonchi bilan Speaking, o'qib belgilash uchun maqolalar va haqiqiy audio bilan Listening." } },
  { sel: ['[data-tour="nav-My Life"]', '[data-tour="menu"]'],
    title: { en: "My Life", uz: "Mening hayotim" },
    body: { en: "Planning, health, the Clock with its Pomodoro timer, your bookmarks, and the people you learn with: friends and messages.", uz: "Rejalashtirish, salomatlik, Pomodoro taymerli Clock, saqlangan so'zlar va birga o'rganadigan odamlar: do'stlar va xabarlar." } },
  { sel: ['[data-tour="bubble"]'],
    title: { en: "Flamona is always here", uz: "Flamona doim shu yerda" },
    body: { en: "Tap the owl on any page to ask Flamona anything, in English or Uzbek. It already knows your progress.", uz: "Istalgan sahifada boyqushni bosing, Flamonadan inglizcha yoki o'zbekcha so'rang. U sizning progressingizni allaqachon biladi." } },
  { sel: ['[data-tour="nav-Account"]', '[data-tour="menu"]'],
    title: { en: "Profile", uz: "Profil" },
    body: { en: "Your name, birth date, goal and Pro plan live here. Theme and typeface are at the bottom of the menu.", uz: "Ismingiz, tug'ilgan sanangiz, maqsadingiz va Pro tarif shu yerda. Mavzu va shrift menyuning pastida." } },
];

const UI = {
  en: { hi: "Welcome to Flamona", sub: "A calm place to learn English, one stop at a time. Let us show you around in one minute.", start: "Show me around", skip: "Skip all", next: "Next", back: "Back", skipOne: "Skip", done: "Done", of: "of", ready: "You're ready", readySub: "The road is waiting. The first stop is an introduction, then Alphabet & sounds.", go: "Start learning →", stay: "Stay here" },
  uz: { hi: "Flamonaga xush kelibsiz", sub: "Ingliz tilini bekatma-bekat, xotirjam o'rganish joyi. Bir daqiqada hammasini ko'rsatamiz.", start: "Ko'rsating", skip: "Hammasini o'tkazish", next: "Keyingi", back: "Orqaga", skipOne: "O'tkazish", done: "Tayyor", of: "/", ready: "Siz tayyorsiz", readySub: "Yo'l kutmoqda. Birinchi bekat — kirish so'zi, keyin Alphabet & sounds.", go: "O'rganishni boshlash →", stay: "Shu yerda qolish" },
} as const;

interface Box { x: number; y: number; w: number; h: number }

export default function Tour() {
  const { user, state } = useVocab();
  const pathname = usePathname();
  const router = useRouter();
  const [phase, setPhase] = useState<"off" | "hello" | "steps" | "end">("off");
  const [lang, setLang] = useState<Lang>("en");
  const [i, setI] = useState(0);
  const [box, setBox] = useState<Box | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number; tap: boolean }>({ x: -80, y: -80, tap: false });
  const raf = useRef<number | null>(null);

  /* First visit: greet on the dashboard — but only once per account, never
     once per browser. The flag lives in the cloud too, so the greeting waits
     for that answer to arrive before deciding; a learner who already took the
     tour on another device (or cleared this one's site data) is not greeted
     again. If the network never answers we fall back to the local flag. */
  useEffect(() => {
    if (!user) return;
    try { const l = localStorage.getItem(K.introLang); if (l === "uz" || l === "en") setLang(l); } catch {}
    if (pathname !== "/dashboard") return;
    const greeted = () => { try { return localStorage.getItem(K.tourDone) === "1"; } catch { return true; } };
    if (greeted()) return;

    let alive = true;
    const open = () => { if (alive && !greeted()) { alive = false; setPhase("hello"); } };
    /* the cloud row has landed — re-read the flag and decide */
    const onSync = () => { if (!alive) return; if (greeted()) { alive = false; return; } open(); };
    window.addEventListener("fl-onboarding", onSync);
    /* and a ceiling, so an offline learner is still shown around */
    const t = setTimeout(open, 3500);
    return () => { alive = false; clearTimeout(t); window.removeEventListener("fl-onboarding", onSync); };
  }, [user, pathname]);
  useEffect(() => {
    const h = () => { setI(0); setPhase("hello"); };
    window.addEventListener("fl-tour", h); return () => window.removeEventListener("fl-tour", h);
  }, []);
  useEffect(() => {
    document.body.style.overflow = phase === "hello" || phase === "end" ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [phase]);

  const finish = useCallback((go?: boolean) => {
    try { track("tour_done"); } catch {}
    void markOnboarding("tour");
    setPhase("off"); setBox(null);
    if (go) router.push("/lessons");
  }, [router]);

  /* find the step's element, scroll to it, measure it, send the cursor */
  const locate = useCallback((n: number, scroll = true) => {
    const step = STEPS[n]; if (!step) return;
    let el: HTMLElement | null = null;
    for (const s of step.sel) {
      const c = document.querySelector<HTMLElement>(s);
      if (c && c.getClientRects().length > 0 && c.getBoundingClientRect().width > 0) { el = c; break; }
    }
    if (!el) { setBox(null); return; }
    if (scroll) el.scrollIntoView({ block: "center", behavior: "smooth" });
    const measure = () => {
      const r = el!.getBoundingClientRect(); const pad = 8;
      const b = { x: r.left - pad, y: r.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 };
      setBox(b);
      setCursor((c) => ({ x: b.x + b.w * .62, y: b.y + b.h * .6, tap: c.tap }));
      if (scroll) {
        setTimeout(() => setCursor((c) => ({ ...c, tap: true })), 1000);
        setTimeout(() => setCursor((c) => ({ ...c, tap: false })), 1500);
      }
    };
    if (scroll) setTimeout(measure, 450); else measure();
  }, []);

  useEffect(() => {
    if (phase !== "steps") return;
    locate(i);
    const onR = () => { if (raf.current) cancelAnimationFrame(raf.current); raf.current = requestAnimationFrame(() => locate(i, false)); };
    window.addEventListener("resize", onR); window.addEventListener("scroll", onR, true);
    return () => { window.removeEventListener("resize", onR); window.removeEventListener("scroll", onR, true); };
  }, [phase, i, locate]);

  const next = () => { sfx.tap(); if (i >= STEPS.length - 1) { setPhase("end"); setBox(null); } else setI(i + 1); };
  const back = () => { sfx.tap(); if (i > 0) setI(i - 1); };
  useEffect(() => {
    if (phase !== "steps") return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") finish(); if (e.key === "ArrowRight" || e.key === "Enter") next(); if (e.key === "ArrowLeft") back(); };
    window.addEventListener("keydown", k); return () => window.removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, i]);

  if (!user || phase === "off") return null;
  const u = UI[lang];
  const pick = (l: Lang) => { sfx.tap(); setLang(l); try { localStorage.setItem(K.introLang, l); } catch {} };
  const name = state.name ? `, ${state.name.split(" ")[0]}` : "";

  /* where the card goes: below the box if there is room, else above; clamped to the viewport */
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200, vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const cardW = Math.min(360, vw - 24);
  let cx = 12, cy = 12, arrow: "up" | "down" | "left" | "none" = "none";
  if (box) {
    const rightRoom = vw - (box.x + box.w) > cardW + 24;
    if (rightRoom && box.w < 320) { cx = box.x + box.w + 16; cy = Math.max(12, Math.min(vh - 260, box.y)); arrow = "left"; }
    else if (vh - (box.y + box.h) > 240) { cx = Math.max(12, Math.min(vw - cardW - 12, box.x)); cy = box.y + box.h + 16; arrow = "up"; }
    else { cx = Math.max(12, Math.min(vw - cardW - 12, box.x)); cy = Math.max(12, box.y - 16 - 220); arrow = "down"; }
  }

  return (
    <div className={`tr ${phase}`}>
      {phase === "hello" && (
        <div className="tr-dim center">
          <div className="tr-hello">
            <span className="tr-orn tl" aria-hidden /><span className="tr-orn tr-r" aria-hidden /><span className="tr-orn bl" aria-hidden /><span className="tr-orn br" aria-hidden />
            <img src="/favicon.png" alt="" className="tr-owl" />
            <div className="tr-lang" role="group" aria-label="Language">
              <button className={lang === "en" ? "on" : ""} onClick={() => pick("en")}>English</button>
              <button className={lang === "uz" ? "on" : ""} onClick={() => pick("uz")}>O&apos;zbek</button>
            </div>
            <h2>{u.hi}{name}</h2>
            <p>{u.sub}</p>
            <div className="tr-act">
              <button className="tr-btn solid" onClick={() => { sfx.pop(); setI(0); setPhase("steps"); }}>{u.start}</button>
              <button className="tr-btn" onClick={() => { sfx.tap(); finish(); }}>{u.skip}</button>
            </div>
          </div>
        </div>
      )}

      {phase === "steps" && (
        <>
          <div className="tr-spot" style={box ? { left: box.x, top: box.y, width: box.w, height: box.h } : { left: "50%", top: "50%", width: 0, height: 0 }} />
          <div className={`tr-cursor ${cursor.tap ? "tap" : ""}`} style={{ left: cursor.x, top: cursor.y }} aria-hidden>
            <svg width="30" height="34" viewBox="0 0 30 34"><path d="M6 3l19 15-8 1.5 5 9-4 2-5-9-6 6z" fill="#fff" stroke="#111" strokeWidth="2" strokeLinejoin="round" /></svg>
            <i />
          </div>
          <div className={`tr-card ar-${arrow}`} style={{ left: cx, top: cy, width: cardW }} role="dialog" aria-live="polite">
            <div className="tr-k">{i + 1} {u.of} {STEPS.length}</div>
            <b>{STEPS[i].title[lang]}</b>
            <p>{STEPS[i].body[lang]}</p>
            <div className="tr-dots" aria-hidden>{STEPS.map((_, k) => <i key={k} className={k === i ? "on" : k < i ? "done" : ""} />)}</div>
            <div className="tr-act">
              <button className="tr-btn solid" onClick={next}>{i >= STEPS.length - 1 ? u.done : u.next}</button>
              {i > 0 && <button className="tr-btn" onClick={back}>{u.back}</button>}
              <button className="tr-link" onClick={next}>{u.skipOne}</button>
              <button className="tr-link" onClick={() => { sfx.tap(); finish(); }}>{u.skip}</button>
            </div>
          </div>
        </>
      )}

      {phase === "end" && (
        <div className="tr-dim center">
          <div className="tr-hello">
            <span className="tr-orn tl" aria-hidden /><span className="tr-orn tr-r" aria-hidden /><span className="tr-orn bl" aria-hidden /><span className="tr-orn br" aria-hidden />
            <span className="tr-check" aria-hidden>✓</span>
            <h2>{u.ready}{name}</h2>
            <p>{u.readySub}</p>
            <div className="tr-act">
              <button className="tr-btn solid" onClick={() => { sfx.win(); finish(true); }}>{u.go}</button>
              <button className="tr-btn" onClick={() => { sfx.tap(); finish(); }}>{u.stay}</button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .tr { position: fixed; inset: 0; z-index: 90; font-family: var(--font-sans); color: var(--ink); pointer-events: none; }
        .tr.hello, .tr.end { pointer-events: auto; }
        .tr-dim { position: absolute; inset: 0; background: rgba(0,0,0,.55); backdrop-filter: blur(3px); animation: trFade .4s ease both; }
        .tr-dim.center { display: grid; place-items: center; padding: 16px; }
        @keyframes trFade { from { opacity: 0; } to { opacity: 1; } }
        .tr-hello { position: relative; width: min(520px, 100%); background: var(--surface); border: 1.5px solid var(--ink); border-radius: 26px; padding: 40px 32px 30px; text-align: center;
          box-shadow: 0 8px 0 var(--ink), var(--shadow-lg); animation: trPop .6s var(--ease) both; }
        @keyframes trPop { from { opacity: 0; transform: translateY(18px) scale(.96); } to { opacity: 1; transform: none; } }
        .tr-orn { position: absolute; width: 74px; height: 74px; background: url('/lessons/e-corner.webp') center / contain no-repeat; opacity: .75; pointer-events: none; }
        .tr-orn.tl { left: 6px; top: 6px; } .tr-orn.tr-r { right: 6px; top: 6px; transform: scaleX(-1); } .tr-orn.bl { left: 6px; bottom: 6px; transform: scaleY(-1); } .tr-orn.br { right: 6px; bottom: 6px; transform: scale(-1); }
        .dark .tr-orn { filter: invert(1); }
        .tr-owl { width: 76px; height: 76px; object-fit: contain; margin: 0 auto 8px; filter: invert(1); display: block; animation: trBob 3s ease-in-out infinite; }
        .dark .tr-owl { filter: none; }
        @keyframes trBob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
        .tr-check { display: grid; place-items: center; width: 64px; height: 64px; margin: 0 auto 8px; border-radius: 50%; background: var(--ink); color: var(--inv); font-size: 30px; font-weight: 700; }
        .tr-lang { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px; background: var(--paper); margin-bottom: 14px; }
        .tr-lang button { border: none; background: transparent; color: var(--ink-3); cursor: pointer; font-family: var(--font-sans); font-size: 13px; font-weight: 600; padding: 7px 14px; border-radius: 100px; transition: background .18s var(--ease), color .18s; }
        .tr-lang button.on { background: var(--ink); color: var(--inv); }
        .tr-hello h2 { margin: 0; font-family: var(--font-display); font-size: clamp(26px,4vw,36px); font-weight: 700; letter-spacing: -.02em; line-height: 1.1; }
        .tr-hello p { margin: 12px auto 0; max-width: 40ch; font-size: 15px; line-height: 1.6; color: var(--ink-2); }
        .tr-act { display: flex; align-items: center; justify-content: center; gap: 8px; flex-wrap: wrap; margin-top: 20px; }
        .tr-btn { padding: 11px 20px; border-radius: 100px; border: 1.5px solid var(--line-strong); background: transparent; color: var(--ink); font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; }
        .tr-btn.solid { background: var(--ink); color: var(--inv); border-color: var(--ink); box-shadow: 0 4px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); }
        .tr-btn.solid:active { transform: translateY(2px); box-shadow: none; }
        .tr-link { border: none; background: transparent; color: var(--ink-3); font-family: var(--font-sans); font-size: 13px; font-weight: 500; cursor: pointer; padding: 8px 6px; text-decoration: underline; text-underline-offset: 3px; }
        .tr-link:hover { color: var(--ink); }
        /* the spotlight: a hole in the dark */
        .tr-spot { position: fixed; border-radius: 16px; box-shadow: 0 0 0 9999px rgba(0,0,0,.58), 0 0 0 3px var(--surface), 0 0 30px 6px rgba(255,255,255,.25); pointer-events: none;
          transition: left .7s var(--ease), top .7s var(--ease), width .7s var(--ease), height .7s var(--ease); }
        .tr-cursor { position: fixed; z-index: 2; transform: translate(-6px, -3px); pointer-events: none; filter: drop-shadow(0 3px 4px rgba(0,0,0,.35));
          transition: left .9s cubic-bezier(.3,.8,.3,1), top .9s cubic-bezier(.3,.8,.3,1); }
        .tr-cursor i { position: absolute; left: 2px; top: 0; width: 14px; height: 14px; border-radius: 50%; border: 2px solid #fff; opacity: 0; transform: scale(.4); }
        .tr-cursor.tap svg { transform: scale(.85); }
        .tr-cursor.tap i { animation: trTap .5s ease-out both; }
        .tr-cursor svg { transition: transform .15s; }
        @keyframes trTap { from { opacity: .9; transform: scale(.4); } to { opacity: 0; transform: scale(2.6); } }
        .tr-card { position: fixed; z-index: 3; pointer-events: auto; background: var(--surface); border: 1.5px solid var(--ink); border-radius: 20px; padding: 18px 20px 16px;
          box-shadow: 0 6px 0 var(--ink), var(--shadow-lg); transition: left .6s var(--ease), top .6s var(--ease); animation: trPop .5s var(--ease) both; }
        .tr-card::before { content: ''; position: absolute; width: 14px; height: 14px; background: var(--surface); border-left: 1.5px solid var(--ink); border-top: 1.5px solid var(--ink); transform: rotate(45deg); display: none; }
        .tr-card.ar-up::before { display: block; top: -8px; left: 28px; }
        .tr-card.ar-left::before { display: block; left: -8px; top: 24px; transform: rotate(-45deg); }
        .tr-card.ar-down::before { display: block; bottom: -8px; left: 28px; transform: rotate(225deg); }
        .tr-k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-4); }
        .tr-card b { display: block; margin-top: 6px; font-family: var(--font-display); font-size: 20px; font-weight: 600; letter-spacing: -.01em; }
        .tr-card p { margin: 6px 0 0; font-size: 14px; line-height: 1.55; color: var(--ink-2); }
        .tr-dots { display: flex; gap: 5px; margin-top: 12px; }
        .tr-dots i { width: 18px; height: 4px; border-radius: 4px; background: var(--paper-3); }
        .tr-dots i.done { background: var(--ink-4); } .tr-dots i.on { background: var(--ink); }
        .tr-card .tr-act { justify-content: flex-start; margin-top: 14px; gap: 6px; }
        .tr-card .tr-btn { padding: 9px 16px; font-size: 13px; }
        @media (prefers-reduced-motion: reduce) { .tr-spot, .tr-cursor, .tr-card, .tr-hello, .tr-dim, .tr-owl { transition: none !important; animation: none !important; } }
      `}</style>
    </div>
  );
}
