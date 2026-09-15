"use client";
/* Library — ported 1:1 from the legacy library.html (structure, sections,
   card geometry). Search covers the whole loaded library; the series shelf,
   Destination shelf and SAT shelf keep the legacy order. Books outside the
   bundle (Essential 1–4, every SAT book) load through the `content` edge function
   via src/lib/content.ts, exactly like the legacy data-loader.js. */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { SERIES, allWords, fold } from "@/lib/data";
import { useBooks } from "@/lib/content";
import type { SeriesItem, Unit } from "@/lib/types";
import { Highlight, lsGet, lsSet, pad2 } from "@/components/study/helpers";

const CSS = `
  .page-head { padding: 48px 0 8px; }
  .page-head h1 { font-family: var(--font-display); font-size: clamp(40px, 6vw, 68px); font-weight: 700; letter-spacing: -.03em; line-height: 1; margin-top: 16px; }
  .page-head p { margin-top: 14px; color: var(--ink-2); font-weight: 300; font-size: 16px; max-width: 56ch; line-height: 1.6; }

  /* search */
  .lib-search { position: relative; display: flex; align-items: center; margin: 30px 0 8px; }
  .lib-search .ic { position: absolute; left: 18px; color: var(--ink-4); font-size: 18px; pointer-events: none; }
  .lib-search input {
    width: 100%; background: var(--paper-2); border: 1px solid var(--line); border-radius: 14px;
    padding: 16px 18px 16px 48px; font-family: var(--font-sans); font-size: 16px; color: var(--ink); outline: none;
    transition: all .2s; -webkit-appearance: none;
  }
  .lib-search input::placeholder { color: var(--ink-4); }
  .lib-search input:focus { background: var(--paper); border-color: var(--ink); }
  .lib-search .cnt { position: absolute; right: 18px; font-family: var(--font-mono); font-size: 12px; color: var(--ink-3); }

  /* section label row */
  .row-head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 4px 18px; margin: 46px 0 18px; }
  .row-head h2 { font-family: var(--font-display); font-size: 30px; font-weight: 700; letter-spacing: -.02em; }
  .row-head .label { min-width: 0; text-align: right; }
  @media (max-width: 560px) {
    .row-head { align-items: flex-start; gap: 6px; margin: 34px 0 14px; }
    .row-head h2 { font-size: 25px; line-height: 1.15; }
    .row-head .label { flex: 1 0 100%; text-align: left; }
  }

  /* series shelf */
  .shelf { display: grid; grid-template-columns: repeat(6, 1fr); gap: 14px; }
  .book {
    position: relative; aspect-ratio: 3/4.1; border-radius: 14px; border: 1px solid var(--line);
    background: var(--paper-2); padding: 18px 16px; display: flex; flex-direction: column; justify-content: space-between;
    transition: all .2s; overflow: hidden; cursor: pointer; text-align: left;
  }
  .book::after { content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px; background: var(--line-strong); }
  .book:hover { transform: translateY(-5px); box-shadow: var(--shadow); border-color: var(--line-strong); }
  .book.live { background: var(--ink); border-color: var(--ink); }
  .book.live::after { background: var(--ink); }
  .book .bn { font-family: var(--font-mono); font-size: 9px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .book.live .bn { color: var(--inv); opacity: .55; }
  .book .bnum { font-family: var(--font-display); font-size: 40px; font-weight: 700; line-height: .9; letter-spacing: -.02em; }
  .book.live .bnum { color: var(--inv); }
  .book .bmeta { font-family: var(--font-mono); font-size: 9.5px; color: var(--ink-4); line-height: 1.6; }
  .book.live .bmeta { color: var(--inv); opacity: .6; }
  .book .lock { position: absolute; top: 16px; right: 14px; font-size: 12px; opacity: .5; }
  .book.live .lock { color: var(--inv); }
  .book .badge-live { display: inline-block; font-family: var(--font-mono); font-size: 8px; letter-spacing: .12em; text-transform: uppercase; color: var(--paper); background: var(--ink); border: 1px solid var(--inv); border-radius: 100px; padding: 3px 8px; }

  /* ornamental cover engraving — a separate look for each theme */
  .book .orn { position: absolute; inset: 0; pointer-events: none; }
  .book .orn::before, .book .orn::after { content: ''; position: absolute;
    background: center / contain no-repeat; }
  /* vine corner hugging the bottom-right of every cover */
  .book .orn::after { width: 124px; height: 124px; right: -10px; bottom: -10px;
    transform: scaleX(-1); background-image: url('/lessons/e-corner.webp'); }
  /* light theme: a rosette sun peeking over the top-right corner */
  .book .orn::before { width: 88px; height: 88px; top: -28px; right: -28px;
    background-image: url('/lessons/n-rosette.webp'); }
  /* dark theme: an eight-point star motif instead of the rosette */
  .dark .book .orn::before { width: 60px; height: 60px; top: 12px; right: 12px;
    background-image: url('/lessons/m-star.webp'); }
  /* line art is dark ink — invert it wherever the cover is dark */
  .book .orn::before, .book .orn::after { opacity: .2; }
  .book.live .orn::before, .book.live .orn::after { filter: invert(1); opacity: .32; }
  .dark .book .orn::before, .dark .book .orn::after { filter: invert(1); opacity: .24; }
  .dark .book.live .orn::before, .dark .book.live .orn::after { filter: none; opacity: .28; }

  /* units grid */
  .units { display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; }
  .unit {
    border: 1px solid var(--line); border-radius: 16px; background: var(--paper); padding: 22px 22px 20px;
    display: flex; flex-direction: column; gap: 14px; transition: all .2s; cursor: pointer;
  }
  .unit:hover { border-color: var(--ink); transform: translateY(-3px); box-shadow: var(--shadow); }
  .unit-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; }
  .unit-n { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .unit-name { font-family: var(--font-display); font-size: 27px; font-weight: 700; letter-spacing: -.02em; line-height: 1; margin-top: 5px; }
  .unit-sub { font-family: var(--font-mono); font-size: 10px; color: var(--ink-4); margin-top: 7px; letter-spacing: .04em; }
  .unit-ring { flex-shrink: 0; }
  .unit-foot { display: flex; align-items: center; justify-content: space-between; padding-top: 14px; border-top: 1px solid var(--line); }
  .unit-words { display: flex; gap: 7px; align-items: center; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); }
  .mini-prog { height: 4px; border-radius: 4px; background: var(--paper-3); overflow: hidden; flex: 1; max-width: 90px; }
  .mini-prog > i { display: block; height: 100%; background: var(--ink); border-radius: 4px; }
  .unit-go { font-family: var(--font-mono); font-size: 11px; color: var(--ink); display: flex; align-items: center; gap: 6px; }
  .unit-go .ar { transition: transform .2s; }
  .unit:hover .unit-go .ar { transform: translateX(3px); }

  /* search results */
  .results { display: none; flex-direction: column; gap: 8px; margin-top: 8px; }
  .results.show { display: flex; }
  .res {
    display: flex; align-items: center; gap: 14px; padding: 14px 18px; border: 1px solid var(--line);
    border-radius: 13px; background: var(--paper); transition: all .16s; cursor: pointer;
  }
  .res:hover { border-color: var(--ink); }
  .res .rw { font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: -.01em; min-width: 0; }
  .res .rp { font-family: var(--font-mono); font-style: italic; font-size: 11px; color: var(--ink-4); }
  .res .rd { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .res .rd-en { font-size: 13px; color: var(--ink-2); font-weight: 300; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .res .rd-uz { font-size: 12px; color: var(--ink-4); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .res .ru { font-family: var(--font-mono); font-size: 9px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); white-space: nowrap; }
  .res .cefr { font-family: var(--font-mono); font-size: 9px; font-weight: 500; letter-spacing: .08em; padding: 2px 7px; border-radius: 5px; border: 1px solid var(--line-strong); color: var(--ink-2); background: var(--paper); flex-shrink: 0; }
  .lib-hide { display: none !important; }

  @media (max-width: 760px) {
    .shelf { grid-template-columns: repeat(3, 1fr); }
    .units { grid-template-columns: 1fr; }
    .res .rd { display: none; }
  }
`;

/* SAT books live on their own shelf; every book id starting with "sat" belongs there. */
const isSat = (id: string) => id.startsWith("sat");

function LockSvg({ size = 13 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/* progress ring — legacy library.html ring(pct) */
function Ring({ pct }: { pct: number }) {
  const r = 17, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  return (
    <svg className="unit-ring" width={44} height={44} viewBox="0 0 44 44">
      <circle cx={22} cy={22} r={r} fill="none" stroke="var(--paper-3)" strokeWidth={3.5} />
      <circle cx={22} cy={22} r={r} fill="none" stroke="var(--ink)" strokeWidth={3.5} strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={off} transform="rotate(-90 22 22)" />
      <text x={22} y={22} textAnchor="middle" dominantBaseline="central" fontFamily="var(--font-mono)" fontSize={9} fill="var(--ink-2)">{pct}%</text>
    </svg>
  );
}

export default function Library() {
  const { isStudied } = useVocab();
  const router = useRouter();
  const [bookId, setBookId] = useState<string>("book6");
  const [q, setQ] = useState("");
  const unitsRef = useRef<HTMLDivElement>(null);
  const [shake, setShake] = useState<string | null>(null);

  /* manifest + the selected book arrive through the content loader */
  const neededIds = useMemo(() => [bookId], [bookId]);
  const { books, manifest, pending, version } = useBooks(neededIds);

  /* default to the last book opened — legacy vw_book */
  useEffect(() => {
    const saved = lsGet("vw_book");
    if (saved && /^[a-z0-9-]+$/.test(saved) && saved !== "dest-b1") setBookId(saved);
  }, []);

  /* a book is openable once it's in memory or the server manifest lists it */
  const openable = (id: string) => !!(books[id] || manifest?.books?.[id]);

  /* series shelf — the server manifest wins (it unlocks Essential 1–4);
     the bundled SERIES is the first-paint fallback. */
  const series: SeriesItem[] = useMemo(() => {
    const src = manifest?.series?.length ? manifest.series : SERIES;
    return src.map((s) => ({ ...s, available: s.available || openable(s.id) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest, version]);

  const satBooks = useMemo(
    () => series.filter((b) => isSat(b.id)).sort((a, b) => a.n - b.n),
    [series]
  );
  const satWords = useMemo(() => satBooks.reduce((n, b) => n + (b.words || 0), 0), [satBooks]);

  const bk = books[bookId];
  const lvl = ((bk?.level || "").split(" ")[0] || "");
  const bkMeta = manifest?.books?.[bookId];

  /* series label — how many books are live + the level range (legacy) */
  const seriesLabel = useMemo(() => {
    const live = series.filter((s) => s.available && !isSat(s.id));
    const lo = live.length ? (live[0].level || "").split(/[–-]/)[0].trim() : "";
    const hi = live.length ? (live[live.length - 1].level || "").split(/[–-]/).pop()!.trim() : "";
    return (lo && hi ? `${lo} → ${hi} · ` : "") + `${live.length} book${live.length === 1 ? "" : "s"} live`;
  }, [series]);

  function openBook(id: string, available: boolean) {
    if (!available) {
      setShake(id);
      setTimeout(() => setShake(null), 300);
      return;
    }
    setBookId(id);
    lsSet("vw_book", id);
    lsSet("vw_active", id);
    unitsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function unitProgress(u: Unit) {
    const done = u.words.filter((w) => isStudied(w.id)).length;
    return { done, pct: Math.round((done / u.words.length) * 100) };
  }

  const qf = fold(q.trim());
  const matches = useMemo(() => {
    if (!qf) return [];
    return allWords().filter((w) => fold(w.word).includes(qf) || fold(w.en).includes(qf) || fold(w.uz).includes(qf));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qf, version]);

  return (
    <main className="wrap py-8 lg:py-10">
      <style>{CSS}</style>

      <header className="page-head">
        <div className="eyebrow"><span className="rule" />The Library</div>
        <h1>Browse the collection.</h1>
        <p>
          Thousands of words across every unit — each with bilingual definitions, real example sentences and audio.
          Learn them and you can survive anywhere; the discipline you build getting through them is the part that
          changes you. Search the whole library below.
        </p>

        <div className="lib-search">
          <span className="ic">⌕</span>
          <input
            type="search"
            placeholder="Search any word, definition, or Uzbek translation…"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <span className="cnt">{qf ? matches.length : ""}</span>
        </div>

        <div className={`results${qf ? " show" : ""}`}>
          {qf && matches.length === 0 && (
            <div style={{ padding: 40, textAlign: "center", fontFamily: "var(--font-display)", fontStyle: "italic", fontSize: 20, color: "var(--ink-4)" }}>
              No words found.
            </div>
          )}
          {matches.slice(0, 60).map((w) => (
            <a
              key={w.id}
              className="res"
              onClick={() => router.push(`/study?book=${w.bookId}&unit=${w.unitId}&word=${w.id}`)}
            >
              <span className="cefr">{w.cefr}</span>
              <span className="rw"><Highlight text={w.word} q={q.trim()} /></span>
              <span className="rp">{w.pos}</span>
              <span className="rd">
                <span className="rd-en"><Highlight text={w.en} q={q.trim()} /></span>
                {w.uz ? <span className="rd-uz"><Highlight text={w.uz} q={q.trim()} /></span> : null}
              </span>
              <span className="ru">{w.unitName} · {w.unitN}</span>
            </a>
          ))}
        </div>
      </header>

      <div className={qf ? "lib-hide" : undefined}>
        {/* ---- series shelf (Essential only — SAT has its own shelf below) ---- */}
        <div className="row-head"><h2>The series</h2><span className="label">{seriesLabel}</span></div>
        <div className="shelf">
          {series.filter((b) => !isSat(b.id)).map((b) => (
            <button
              key={b.id}
              className={`book${b.available ? " live" : ""}`}
              style={shake === b.id ? { animation: "libShake .26s" } : undefined}
              onClick={() => openBook(b.id, b.available)}
            >
              <span className="orn" aria-hidden />
              <div className="bn">Essential 4000 Words</div>
              <div>
                <div className="bnum">{b.n}</div>
                {b.available && <div className="badge-live">Available</div>}
              </div>
              <div className="bmeta">{b.level}<br />{b.words} words</div>
              {!b.available && <span className="lock"><LockSvg /></span>}
            </button>
          ))}
        </div>
        <style>{`@keyframes libShake{0%{transform:translateX(0)}33%{transform:translateX(-5px)}66%{transform:translateX(5px)}100%{transform:translateX(0)}}`}</style>

        {/* ---- Destination shelf — the staged book lives on /destination ---- */}
        <div className="row-head" style={{ marginTop: 46 }}><h2>Destination</h2><span className="label">B1 · staged grammar &amp; vocabulary</span></div>
        <div className="shelf">
          <button
            className="book live"
            onClick={() => { lsSet("vw_active", "dest-b1"); router.push("/destination"); }}
          >
            <span className="orn" aria-hidden />
            <div className="bn">Destination</div>
            <div>
              <div className="bnum">B1</div>
              <div className="badge-live">Available</div>
            </div>
            <div className="bmeta">B1 · staged<br />5 stages per unit</div>
          </button>
        </div>

        {/* ---- SAT shelf: every SAT book the manifest lists (Math, Reading & Writing, …) ---- */}
        <div className="row-head" style={{ marginTop: 46 }}>
          <h2>SAT</h2>
          <span className="label">{satBooks.length} book{satBooks.length === 1 ? "" : "s"} · {satWords} terms</span>
        </div>
        <div className="shelf">
          {satBooks.map((b) => {
            /* "SAT Math" → "Math"; the card already says SAT */
            const part = b.title.replace(/^SAT\s*/, "") || b.title;
            return (
              <button
                key={b.id}
                className={`book${openable(b.id) ? " live" : ""}`}
                onClick={() => openBook(b.id, openable(b.id))}
                style={shake === b.id ? { animation: "libShake .26s" } : undefined}
              >
                <span className="orn" aria-hidden />
                <div className="bn">SAT Vocabulary</div>
                <div>
                  <div className="bnum" style={{ fontSize: 28, letterSpacing: ".01em" }}>SAT</div>
                  {openable(b.id) && <div className="badge-live">Available</div>}
                </div>
                <div className="bmeta">({part})<br />{b.words} words</div>
                {!openable(b.id) && <span className="lock"><LockSvg /></span>}
              </button>
            );
          })}
        </div>

        {/* ---- units ---- */}
        <div className="row-head" style={{ marginTop: 54 }} ref={unitsRef}>
          <h2>{(bk?.title || bkMeta?.title || "Book")} · Units</h2>
          <span className="label">
            {bk ? `${bk.level} · ${bk.units.length} units` : bkMeta ? `${bkMeta.level} · loading…` : ""}
          </span>
        </div>
        {!bk && (
          <div style={{ padding: 48, textAlign: "center", fontFamily: "var(--font-mono)", fontSize: 12, letterSpacing: ".08em", textTransform: "uppercase", color: "var(--ink-3)", border: "1px dashed var(--line-strong)", borderRadius: 16 }}>
            {pending || bkMeta ? "Loading units…" : "This book isn't available yet."}
          </div>
        )}
        <div className="units">
          {bk && bk.units.map((u) => {
            const p = unitProgress(u);
            return (
              <a key={u.id} className="unit" onClick={() => router.push(`/study?book=${bk.id}&unit=${u.id}`)}>
                <div className="unit-top">
                  <div>
                    <div className="unit-n">Unit {pad2(u.n)}</div>
                    <div className="unit-name">{u.subtitle}</div>
                    <div className="unit-sub">{u.words.length} words · {lvl}</div>
                  </div>
                  <Ring pct={p.pct} />
                </div>
                <div className="unit-foot">
                  <div className="unit-words">
                    <span className="mini-prog"><i style={{ width: `${p.pct}%` }} /></span>
                    {p.done}/{u.words.length}
                  </div>
                  <span className="unit-go">Study <span className="ar">→</span></span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </main>
  );
}
