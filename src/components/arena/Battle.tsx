"use client";
/* The four mechanics of the Arena, one per stage. They are the lesson's own
   games — match, sort, build, speed — re-cut so that every answer is an
   event: onHit() when it lands, onMiss() when it does not, onDone() when the
   round is over. What those events do to the owl and the guardian is the
   page's business; here there is only the question in front of the learner. */
import { useEffect, useMemo, useRef, useState } from "react";
import type { Game } from "@/lib/lesson-core";
import { sfx } from "@/lib/sfx";
import { shuffle } from "@/lib/arena";

type Lang = "en" | "uz";
export interface Hooks { lang: Lang; onHit: () => void; onMiss: () => void; onDone: () => void; paused: boolean }

const T = {
  en: { pair: "Now tap its partner", first: "Tap a word on the left", basket: "Now tap the right basket", chip: "Tap a word", next: "Next sentence", check: "Check", tapIn: "Tap the words in order", left: "left" },
  uz: { pair: "Endi juftini bosing", first: "Chapdagi so'zni bosing", basket: "Endi to'g'ri savatni bosing", chip: "So'zni bosing", next: "Keyingi jumla", check: "Tekshirish", tapIn: "So'zlarni tartib bilan bosing", left: "qoldi" },
} as const;

/** How many hits a game can land — this is the guardian's HP. */
export function hitsIn(g: Game): number {
  switch (g.type) {
    case "match": return g.pairs.length;
    case "sort": return g.items.length;
    case "build": return g.sentences.length;
    case "speed": return Math.min(g.items.length, 8);
  }
}

/* ------------------------------------------------------------------ MATCH */
export function MatchBattle({ g, lang, onHit, onMiss, onDone, paused }: Hooks & { g: Extract<Game, { type: "match" }> }) {
  const u = T[lang];
  const [left] = useState(() => shuffle(g.pairs.map((p, i) => ({ t: p[0], i }))));
  const [right] = useState(() => shuffle(g.pairs.map((p, i) => ({ t: p[1], i }))));
  const [sel, setSel] = useState<number | null>(null);
  const [locked, setLocked] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const done = locked.length === g.pairs.length;
  useEffect(() => { if (done) { const id = setTimeout(onDone, 500); return () => clearTimeout(id); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [done]);
  const tapRight = (i: number) => {
    if (paused || sel === null || locked.includes(i)) return;
    if (i === sel) { sfx.ok(); setLocked((l) => [...l, i]); setFlash(i); setTimeout(() => setFlash(null), 600); setSel(null); onHit(); }
    else { sfx.bad(); setWrong(i); setTimeout(() => setWrong(null), 450); onMiss(); }
  };
  return (
    <div className="ar-q">
      <p className="ar-hint">{sel === null ? u.first : u.pair}</p>
      <div className="ar-cols">
        <div className="ar-col">
          {left.map((c) => (
            <button key={c.i} type="button" className={`ar-wc ${sel === c.i ? "sel" : ""} ${locked.includes(c.i) ? "lock" : ""} ${flash === c.i ? "flash" : ""}`}
              disabled={paused || locked.includes(c.i)} onClick={() => { sfx.tap(); setSel(sel === c.i ? null : c.i); }}>{c.t}</button>
          ))}
        </div>
        <div className="ar-col">
          {right.map((c) => (
            <button key={c.i} type="button" className={`ar-wc r ${locked.includes(c.i) ? "lock" : ""} ${wrong === c.i ? "wrong" : ""} ${flash === c.i ? "flash" : ""}`}
              disabled={paused || locked.includes(c.i) || sel === null} onClick={() => tapRight(c.i)}>{c.t}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------- SORT */
export function SortBattle({ g, lang, onHit, onMiss, onDone, paused }: Hooks & { g: Extract<Game, { type: "sort" }> }) {
  const u = T[lang];
  const [pool, setPool] = useState(() => shuffle(g.items.map((it, i) => ({ ...it, i }))));
  const [placed, setPlaced] = useState<Record<number, string[]>>({});
  const [sel, setSel] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const done = pool.length === 0;
  useEffect(() => { if (done) { const id = setTimeout(onDone, 500); return () => clearTimeout(id); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [done]);
  const drop = (b: number) => {
    if (paused || sel === null) return;
    const it = pool.find((p) => p.i === sel); if (!it) return;
    if (it.b !== b) { sfx.bad(); setShake(b); setTimeout(() => setShake(null), 450); onMiss(); return; }
    sfx.ok();
    setPlaced((p) => ({ ...p, [b]: [...(p[b] || []), it.w] }));
    setPool((p) => p.filter((x) => x.i !== sel));
    setSel(null);
    onHit();
  };
  return (
    <div className="ar-q">
      <p className="ar-hint">{sel === null ? u.chip : u.basket}</p>
      <div className="ar-chips">
        {pool.map((it) => (
          <button key={it.i} type="button" className={`ar-chip ${sel === it.i ? "sel" : ""}`} disabled={paused}
            onClick={() => { sfx.tap(); setSel(sel === it.i ? null : it.i); }}>{it.w}</button>
        ))}
      </div>
      <div className="ar-buckets">
        {g.buckets.map((b, bi) => (
          <div key={bi} role="button" tabIndex={0} className={`ar-bucket ${shake === bi ? "shake" : ""} ${sel !== null ? "open" : ""}`}
            onClick={() => drop(bi)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); drop(bi); } }}>
            <b>{b}</b>
            <div className="ar-in">{(placed[bi] || []).map((w, k) => <span key={k}>{w}</span>)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ BUILD */
export function BuildBattle({ g, lang, onHit, onMiss, onDone, paused }: Hooks & { g: Extract<Game, { type: "build" }> }) {
  const u = T[lang];
  const [n, setN] = useState(0);
  const s = g.sentences[n];
  const [pool, setPool] = useState<{ w: string; i: number }[]>(() => shuffle(s.words.map((w, i) => ({ w, i }))));
  const [line, setLine] = useState<{ w: string; i: number }[]>([]);
  const [bounce, setBounce] = useState<number | null>(null);
  const [won, setWon] = useState(false);
  const complete = line.length === s.words.length;

  useEffect(() => {
    if (!complete || won) return;
    setWon(true); sfx.ok(); onHit();
    const id = setTimeout(() => {
      if (n + 1 >= g.sentences.length) { onDone(); return; }
      const nx = g.sentences[n + 1];
      setN(n + 1); setPool(shuffle(nx.words.map((w, i) => ({ w, i })))); setLine([]); setWon(false);
    }, 900);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complete]);

  const tap = (it: { w: string; i: number }) => {
    if (paused || won) return;
    /* the next word is the one whose index equals how many are already placed */
    if (it.i === line.length) { sfx.tap(); setLine((l) => [...l, it]); setPool((p) => p.filter((x) => x.i !== it.i)); }
    else { sfx.bad(); setBounce(it.i); setTimeout(() => setBounce(null), 420); onMiss(); }
  };
  return (
    <div className="ar-q">
      <p className="ar-hint">{s.uz}</p>
      <div className={`ar-line ${won ? "won" : ""}`}>
        {line.map((it) => <span key={it.i}>{it.w}</span>)}
        {!complete && <i className="ar-caret" />}
      </div>
      <div className="ar-chips">
        {pool.map((it) => (
          <button key={it.i} type="button" className={`ar-chip ${bounce === it.i ? "bounce" : ""}`} disabled={paused || won} onClick={() => tap(it)}>{it.w}</button>
        ))}
      </div>
      <p className="ar-sub">{n + 1} / {g.sentences.length} · {u.tapIn}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ SPEED */
const PER = 6; // seconds per question
export function SpeedBattle({ g, lang, onHit, onMiss, onDone, paused }: Hooks & { g: Extract<Game, { type: "speed" }> }) {
  const items = useMemo(() => shuffle(g.items).slice(0, hitsIn(g)), [g]);
  const [n, setN] = useState(0);
  const [left, setLeft] = useState(PER);
  const [picked, setPicked] = useState<number | null>(null);
  const ticking = useRef<number | null>(null);
  const it = items[n];

  /* the clock runs per question and stops while the owl is being hit */
  useEffect(() => {
    if (paused || picked !== null || !it) return;
    ticking.current = window.setInterval(() => setLeft((x) => Math.max(0, x - 0.1)), 100);
    return () => { if (ticking.current) window.clearInterval(ticking.current); };
  }, [paused, picked, n, it]);

  const advance = () => {
    if (n + 1 >= items.length) { onDone(); return; }
    setN(n + 1); setLeft(PER); setPicked(null);
  };
  useEffect(() => {
    if (left > 0 || picked !== null) return;
    setPicked(-1); sfx.bad(); onMiss();
    const id = setTimeout(advance, 700); return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  const pick = (k: number) => {
    if (paused || picked !== null) return;
    setPicked(k);
    if (k === it.a) { sfx.ok(); onHit(); } else { sfx.bad(); onMiss(); }
    setTimeout(advance, 650);
  };
  if (!it) return null;
  const pct = (left / PER) * 100;
  return (
    <div className="ar-q">
      <div className="ar-clock" aria-hidden><i style={{ width: `${pct}%` }} className={pct < 30 ? "low" : ""} /></div>
      <p className="ar-qtext">{it.q}</p>
      <div className="ar-opts">
        {it.options.map((o, k) => (
          <button key={k} type="button" disabled={paused || picked !== null}
            className={`ar-opt ${picked !== null && k === it.a ? "right" : ""} ${picked === k && k !== it.a ? "wrong" : ""}`}
            onClick={() => pick(k)}>{o}</button>
        ))}
      </div>
      <p className="ar-sub">{n + 1} / {items.length}</p>
    </div>
  );
}

export function Battle(props: Hooks & { g: Game }) {
  const { g } = props;
  switch (g.type) {
    case "match": return <MatchBattle {...props} g={g} />;
    case "sort": return <SortBattle {...props} g={g} />;
    case "build": return <BuildBattle {...props} g={g} />;
    case "speed": return <SpeedBattle {...props} g={g} />;
  }
}
