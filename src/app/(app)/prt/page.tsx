"use client";
/* ============================================================
   /prt — the owner's pitch deck, inside the app. Owner only.
   The deck itself is the owner's HTML template (deck.ts + deck.css,
   every selector scoped under #prtd so nothing leaks into the app);
   this file gates it, fills the traction numbers from prt_stats()
   and runs the template's own controls: ← → space, O overview,
   F fullscreen, swipe, click zones, #n in the URL.
   ============================================================ */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Space_Grotesk, Inter, Newsreader } from "next/font/google";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import Loader from "@/components/Loader";
import { LESSON_INDEX } from "@/lib/lesson-index";
import { DECK_HTML } from "./deck";
import "./deck.css";

type Stats = { users: number; attempts: number; ai_calls: number; paid: number };
const FALLBACK: Stats = { users: 72, attempts: 55, ai_calls: 82, paid: 0 };
/* counted from the lesson index, so the deck can never lag the Road again */
const LESSONS = Object.keys(LESSON_INDEX).length;
const LAUNCH_USERS = 52; // registered learners on launch day, 8 Sep 2026 (prt_stats snapshot)
/* the template's three faces, self-hosted by next/font (the CSP allows no font CDN) */
const grot = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--prt-disp", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--prt-sans", display: "swap" });
const news = Newsreader({ subsets: ["latin"], weight: "variable", style: ["italic"], axes: ["opsz"], variable: "--prt-serif", display: "swap" });

const TITLES = ["Title", "The Problem", "Measured", "The World", "AI System", "What we stand for", "Four sides",
  "Market", "Business Model", "Competition & Moat", "Go-to-Market", "Roadmap", "The Ask", "Team & Closing"];
/* honest pipeline · edit REACHED only when a stage truly ships */
const PIPELINE = ["The Road A1–A2 — 89 lessons", "The Lamp, Listening, Radio, Articles", "Flamona AI — 3 tiers",
  "IELTS mocks: reading, listening, speaking, writing", "Clock, Progress, community", "Paid tiers live",
  "Video lessons, Karaoke, the Arena — Oct 2026", "B2B teacher dashboard — late autumn", "Teachers marketplace — 2027", "Flamona anime — autumn 2027"];
const REACHED = 6;

function fill(html: string, s: Stats) {
  const m: Record<string, string> = {
    users: String(s.users), attempts: String(s.attempts), ai: String(s.ai_calls), lessons: String(LESSONS),
    since: (s.users - LAUNCH_USERS >= 0 ? "+" : "") + String(s.users - LAUNCH_USERS),
    paid: s.paid === 0 ? "Zero" : String(s.paid), paid_s: s.paid === 1 ? "" : "s",
  };
  return html.replace(/\{\{(\w+)\}\}/g, (_, k) => m[k] ?? "");
}

/* the template's script, as a function with a cleanup */
function boot(root: HTMLElement): () => void {
  const $ = (id: string) => root.querySelector<HTMLElement>("#" + id)!;
  const offs: (() => void)[] = [];
  const on = (t: EventTarget, ev: string, fn: any, opt?: any) => { t.addEventListener(ev, fn, opt); offs.push(() => t.removeEventListener(ev, fn, opt)); };

  /* the deck is light only — whatever the app's theme is */
  root.setAttribute("data-theme", "light");

  /* image placeholders: reveal a picture only once it loads */
  root.querySelectorAll<HTMLImageElement>(".frame img, .pfoto img, .hub img").forEach((im) => {
    const ok = () => im.parentElement?.classList.add("has");
    const fail = () => { im.parentElement?.classList.remove("has"); im.style.display = "none"; };
    if (im.complete) { if (im.naturalWidth > 0) ok(); else fail(); }
    on(im, "load", ok); on(im, "error", fail);
  });

  /* pipeline */
  const pw = $("pipeline");
  pw.innerHTML = "";
  PIPELINE.forEach((s, i) => {
    const done = i < REACHED, row = document.createElement("div");
    /* ten stages have to fit the card, so the rows are tight */
    row.className = "row"; row.style.cssText = "gap:8px;padding:0";
    row.innerHTML = '<span style="width:5px;height:5px;border-radius:50%;flex:none;' +
      (done ? "background:var(--fg)" : "border:1.5px solid var(--dim);opacity:.6") + '"></span>' +
      '<span style="font-size:11px;line-height:1.75;color:' + (done ? "var(--fg)" : "var(--dim)") + ";font-weight:" + (done ? "500" : "400") + '">' + s + "</span>";
    pw.appendChild(row);
  });

  /* fit the 1280×720 stage to any screen */
  const stage = $("stage");
  const fit = () => { stage.style.transform = "scale(" + Math.min(innerWidth / 1280, innerHeight / 720) + ")"; };
  on(window, "resize", fit); fit();

  const slides = Array.from(root.querySelectorAll<HTMLElement>(".slide"));
  let cur = -1;
  const rail = $("rail"), count = $("count");
  const pad = (n: number) => (n < 10 ? "0" + n : "" + n);

  const animate = (sl: HTMLElement) => {
    sl.querySelectorAll<HTMLElement>(".fill,.grow-l").forEach((f) => {
      f.style.width = "0";
      requestAnimationFrame(() => requestAnimationFrame(() => { f.style.width = f.dataset.w + "%"; }));
    });
    sl.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const end = parseFloat(el.dataset.count || "0"), dec = parseInt(el.dataset.dec || "0", 10);
      const pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
      let t0: number | null = null; const dur = 1000;
      const step = (t: number) => {
        if (!t0) t0 = t;
        const p = Math.min((t - t0) / dur, 1);
        el.textContent = pre + (end * (1 - Math.pow(1 - p, 3))).toFixed(dec) + suf;
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  };

  const go = (i: number, push?: boolean) => {
    i = Math.max(0, Math.min(slides.length - 1, i));
    if (i === cur) return;
    if (cur > -1) { slides[cur].classList.remove("active"); slides[cur].setAttribute("aria-hidden", "true"); slides[cur].removeAttribute("aria-current"); }
    cur = i;
    slides[cur].classList.add("active");
    slides[cur].setAttribute("aria-hidden", "false");
    slides[cur].setAttribute("aria-current", "true");
    rail.style.width = ((cur + 1) / slides.length) * 100 + "%";
    count.textContent = pad(cur + 1) + " / " + pad(slides.length);
    animate(slides[cur]);
    /* the template wrote "#n" into the URL here; inside the app that call
       reaches the Next.js router and remounts the page, so it is left out */
    void push;
  };
  slides.forEach((s) => s.setAttribute("aria-hidden", "true"));

  /* overview */
  const ov = $("ov");
  ov.innerHTML = "";
  TITLES.forEach((t, i) => {
    const d = document.createElement("div");
    d.className = "th"; d.tabIndex = 0;
    d.innerHTML = '<div class="n">' + pad(i + 1) + '</div><div class="t">' + t + "</div>";
    const pick = () => { ov.classList.remove("on"); go(i); };
    d.addEventListener("click", pick);
    d.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(); } });
    ov.appendChild(d);
  });

  on(window, "keydown", (e: KeyboardEvent) => {
    const k = e.key;
    if (k === "Escape") { ov.classList.remove("on"); return; }
    if (k === "o" || k === "O") { ov.classList.toggle("on"); return; }
    if (k === "f" || k === "F") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
      return;
    }
    if (ov.classList.contains("on")) return;
    if (k === "ArrowRight" || k === "PageDown" || k === " ") { e.preventDefault(); go(cur + 1); }
    else if (k === "ArrowLeft" || k === "PageUp") { e.preventDefault(); go(cur - 1); }
    else if (k === "Home") go(0);
    else if (k === "End") go(slides.length - 1);
  });
  on($("zR"), "click", () => go(cur + 1));
  on($("zL"), "click", () => go(cur - 1));

  let tx = 0, ty = 0;
  on(window, "touchstart", (e: TouchEvent) => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  on(window, "touchend", (e: TouchEvent) => {
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) go(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });

  const h = parseInt((location.hash || "").replace("#", ""), 10);
  go(isNaN(h) ? 0 : h - 1, false);

  return () => offs.forEach((f) => f());
}

export default function PrtPage() {
  const v = useVocab();
  const [stats, setStats] = useState<Stats>(FALLBACK);
  const [loaded, setLoaded] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const owner = v.authKnown && v.isOwner();

  /* live numbers first, then mount the deck once */
  useEffect(() => {
    if (!owner) return;
    if (!hasSupabase) { setLoaded(true); return; }
    let alive = true;
    const t = setTimeout(() => { if (alive) setLoaded(true); }, 4000);
    supabase().rpc("prt_stats").then(({ data }: { data: any }) => {
      if (!alive) return;
      if (data && typeof data === "object") setStats({ users: +data.users || 0, attempts: +data.attempts || 0, ai_calls: +data.ai_calls || 0, paid: +data.paid || 0 });
      setLoaded(true);
    }).catch(() => { if (alive) setLoaded(true); });
    return () => { alive = false; clearTimeout(t); };
  }, [owner]);

  const html = useMemo(() => fill(DECK_HTML, stats), [stats]);

  useEffect(() => {
    const root = rootRef.current;
    if (!owner || !loaded || !root) return;
    /* The deck is written into the div here, by hand, not through React:
       a re-render must never touch what boot() has done to the DOM. */
    root.innerHTML = html;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    let off = () => {};
    try { off = boot(root); } catch (e) { console.error("[prt] boot failed", e); }
    return () => { off(); root.innerHTML = ""; document.body.style.overflow = prevOverflow; };
  }, [owner, loaded, html]);

  if (!v.authKnown) return <Loader />;
  if (!owner) {
    return (
      <div style={{ minHeight: "70vh", display: "grid", placeItems: "center", textAlign: "center", padding: 24 }}>
        <div>
          <div className="label">404</div>
          <h2 style={{ marginTop: 10, fontSize: 24 }}>This page could not be found.</h2>
        </div>
      </div>
    );
  }
  if (!loaded) return <Loader />;
  return <div id="prtd" ref={rootRef} data-theme="light" className={`${grot.variable} ${inter.variable} ${news.variable}`} />;
}
