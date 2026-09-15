"use client";
/* MiniGame — the four little games that sit between lesson sections.
   match: tap a left card, tap its partner, the pair locks with a pulse.
   sort:  tap a chip, tap a basket, the chip flies into it (FLIP motion).
   build: tap words in order; they snap onto the line, wrong ones bounce back.
   speed: a timed round, streak counter, flames, and a final score.
   All four end with a small confetti burst and a "done" state. */
import { useEffect, useMemo, useRef, useState } from "react";
import type { Game } from "@/lib/lesson-core";
import { sfx } from "@/lib/sfx";
import { recordGame } from "@/lib/learn";

type Lang = "en" | "uz";
const UI = {
  en: { done: "Done!", again: "Play again", left: "left", streak: "streak", best: "best", go: "Start", time: "s", score: "score", tapWord: "Tap the first word", pair: "Pick a partner", basket: "Now tap a basket", perfect: "Flawless.", nice: "Nice work.", ok: "Good. Once more?" },
  uz: { done: "Bo'ldi!", again: "Yana o'ynash", left: "qoldi", streak: "ketma-ket", best: "eng yaxshi", go: "Boshlash", time: "s", score: "ball", tapWord: "Birinchi so'zni bosing", pair: "Juftini tanlang", basket: "Endi savatni bosing", perfect: "Benuqson.", nice: "Zo'r ish.", ok: "Yaxshi. Yana bir?" },
} as const;

function shuffle<T>(a: T[]): T[] { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }

function Confetti() {
  return <div className="mg-conf" aria-hidden>{Array.from({ length: 16 }).map((_, k) => <i key={k} style={{ "--k": k } as React.CSSProperties} />)}</div>;
}

/* ---------- MATCH ---------- */
function MatchGame({ g, lang, onDone }: { g: Extract<Game, { type: "match" }>; lang: Lang; onDone: () => void }) {
  const u = UI[lang];
  const [left] = useState(() => shuffle(g.pairs.map((p, i) => ({ t: p[0], i }))));
  const [right] = useState(() => shuffle(g.pairs.map((p, i) => ({ t: p[1], i }))));
  const [sel, setSel] = useState<number | null>(null);
  const [locked, setLocked] = useState<number[]>([]);
  const [wrong, setWrong] = useState<number | null>(null);
  const [flash, setFlash] = useState<number | null>(null);
  const done = locked.length === g.pairs.length;
  useEffect(() => { if (done) onDone(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [done]);
  const tapRight = (i: number) => {
    if (sel === null || locked.includes(i)) return;
    if (i === sel) { sfx.ok(); setLocked((l) => [...l, i]); setFlash(i); setTimeout(() => setFlash(null), 600); setSel(null); }
    else { sfx.bad(); setWrong(i); setTimeout(() => setWrong(null), 450); }
  };
  return (
    <div className="mg-match">
      <p className="mg-hint">{sel === null ? g.hint[lang] : u.pair}</p>
      <div className="mg-cols">
        <div className="mg-col">
          {left.map((c) => (
            <button key={c.i} className={`mg-card ${sel === c.i ? "sel" : ""} ${locked.includes(c.i) ? "lock" : ""} ${flash === c.i ? "flash" : ""}`}
              disabled={locked.includes(c.i)} onClick={() => { sfx.tap(); setSel(sel === c.i ? null : c.i); }}>{c.t}</button>
          ))}
        </div>
        <div className="mg-col">
          {right.map((c) => (
            <button key={c.i} className={`mg-card r ${locked.includes(c.i) ? "lock" : ""} ${wrong === c.i ? "wrong" : ""} ${flash === c.i ? "flash" : ""}`}
              disabled={locked.includes(c.i) || sel === null} onClick={() => tapRight(c.i)}>{c.t}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- SORT ---------- */
function SortGame({ g, lang, onDone }: { g: Extract<Game, { type: "sort" }>; lang: Lang; onDone: () => void }) {
  const u = UI[lang];
  const [pool, setPool] = useState(() => shuffle(g.items.map((it, i) => ({ ...it, i }))));
  const [placed, setPlaced] = useState<Record<number, number[]>>({});
  const [sel, setSel] = useState<number | null>(null);
  const [shake, setShake] = useState<number | null>(null);
  const [pop, setPop] = useState<number | null>(null);
  const chipRefs = useRef<Record<number, HTMLButtonElement | null>>({});
  const bucketRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const [flyer, setFlyer] = useState<{ w: string; from: DOMRect; to: DOMRect } | null>(null);
  const done = pool.length === 0;
  useEffect(() => { if (done) onDone(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [done]);

  const drop = (b: number) => {
    if (sel === null) return;
    const it = pool.find((p) => p.i === sel); if (!it) return;
    if (it.b !== b) { sfx.bad(); setShake(b); setTimeout(() => setShake(null), 450); return; }
    const from = chipRefs.current[sel]?.getBoundingClientRect();
    const to = bucketRefs.current[b]?.getBoundingClientRect();
    if (from && to) { setFlyer({ w: it.w, from, to }); setTimeout(() => setFlyer(null), 520); }
    sfx.pop(); setPool((p) => p.filter((x) => x.i !== sel));
    setTimeout(() => { sfx.ok(); setPlaced((pl) => ({ ...pl, [b]: [...(pl[b] || []), sel] })); setPop(b); setTimeout(() => setPop(null), 500); }, 380);
    setSel(null);
  };
  return (
    <div className="mg-sort">
      <p className="mg-hint">{sel === null ? g.hint[lang] : u.basket}</p>
      <div className="mg-pool">
        {pool.map((it) => (
          <button key={it.i} ref={(el) => { chipRefs.current[it.i] = el; }} className={`mg-chip ${sel === it.i ? "sel" : ""}`} onClick={() => { sfx.tap(); setSel(sel === it.i ? null : it.i); }}>{it.w}</button>
        ))}
        {pool.length === 0 && <span className="mg-empty">{u.done}</span>}
      </div>
      <div className="mg-buckets" style={{ gridTemplateColumns: `repeat(${g.buckets.length}, 1fr)` }}>
        {g.buckets.map((b, bi) => (
          <div key={bi} ref={(el) => { bucketRefs.current[bi] = el; }} className={`mg-bucket ${sel !== null ? "open" : ""} ${shake === bi ? "shake" : ""} ${pop === bi ? "pop" : ""}`} onClick={() => drop(bi)} role="button" tabIndex={0}>
            <b>{b}</b>
            <div className="mg-in">{(placed[bi] || []).map((i) => <span key={i} className="mg-chip small">{g.items[i].w}</span>)}</div>
          </div>
        ))}
      </div>
      {flyer && (
        <span className="mg-flyer" style={{
          left: flyer.from.left, top: flyer.from.top, width: flyer.from.width, height: flyer.from.height,
          "--dx": `${flyer.to.left + flyer.to.width / 2 - (flyer.from.left + flyer.from.width / 2)}px`,
          "--dy": `${flyer.to.top + flyer.to.height * 0.7 - (flyer.from.top + flyer.from.height / 2)}px` } as React.CSSProperties}>{flyer.w}</span>
      )}
    </div>
  );
}

/* ---------- BUILD ---------- */
function BuildGame({ g, lang, onDone }: { g: Extract<Game, { type: "build" }>; lang: Lang; onDone: () => void }) {
  const u = UI[lang];
  const [si, setSi] = useState(0);
  const sentence = g.sentences[si];
  const [bank, setBank] = useState(() => shuffle(sentence.words.map((w, i) => ({ w, i }))));
  const [line, setLine] = useState<number[]>([]);
  const [bounce, setBounce] = useState<number | null>(null);
  const [celebrate, setCelebrate] = useState(false);
  const finished = si >= g.sentences.length;
  useEffect(() => { if (finished) onDone(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [finished]);
  const tap = (i: number) => {
    if (i === line.length) {
      sfx.pop(); setLine((l) => [...l, i]); setBank((b) => b.filter((x) => x.i !== i));
      if (line.length + 1 === sentence.words.length) {
        sfx.ok(); setCelebrate(true);
        setTimeout(() => {
          setCelebrate(false);
          const n = si + 1; setSi(n);
          if (n < g.sentences.length) { setBank(shuffle(g.sentences[n].words.map((w, k) => ({ w, i: k })))); setLine([]); }
        }, 1100);
      }
    } else { sfx.bad(); setBounce(i); setTimeout(() => setBounce(null), 450); }
  };
  if (finished) return <p className="mg-hint">{u.done}</p>;
  return (
    <div className="mg-build">
      <p className="mg-hint">{g.hint[lang]} · {si + 1}/{g.sentences.length}</p>
      <div className={`mg-line ${celebrate ? "ok" : ""}`}>
        {line.map((i, k) => <span key={i} className="mg-chip on" style={{ animationDelay: `${k * 40}ms` }}>{sentence.words[i]}</span>)}
        {line.length === 0 && <span className="mg-ghost">{u.tapWord}</span>}
      </div>
      <p className="mg-uz">{sentence.uz}</p>
      <div className="mg-pool">
        {bank.map((b) => <button key={b.i} className={`mg-chip ${bounce === b.i ? "bounce" : ""}`} onClick={() => tap(b.i)}>{b.w}</button>)}
      </div>
    </div>
  );
}

/* ---------- SPEED ---------- */
function SpeedGame({ g, lang, onDone }: { g: Extract<Game, { type: "speed" }>; lang: Lang; onDone: () => void }) {
  const u = UI[lang];
  const [phase, setPhase] = useState<"idle" | "run" | "end">("idle");
  const [t, setT] = useState(g.seconds);
  const [order, setOrder] = useState<number[]>([]);
  const [k, setK] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [best, setBest] = useState(0);
  const [hit, setHit] = useState<"ok" | "bad" | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const start = () => { sfx.tap(); setOrder(shuffle(g.items.map((_, i) => i))); setK(0); setScore(0); setStreak(0); setBest(0); setT(g.seconds); setPhase("run"); };
  useEffect(() => {
    if (phase !== "run") return;
    timer.current = setInterval(() => setT((x) => Math.max(0, x - 1)), 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [phase]);
  /* the countdown ticks from an effect: a sound inside a state updater fires
     twice whenever React re-runs the updater */
  useEffect(() => { if (phase === "run" && t <= 6 && t > 0) sfx.tick(); }, [t, phase]);
  useEffect(() => { if (phase === "run" && t <= 0) { setPhase("end"); onDone(); } /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [t, phase]);
  const item = g.items[order[k % Math.max(order.length, 1)] ?? 0];
  const answer = (j: number) => {
    if (phase !== "run") return;
    const ok = j === item.a;
    if (ok) sfx.ok(); else sfx.bad();
    setHit(ok ? "ok" : "bad"); setTimeout(() => setHit(null), 260);
    if (ok) { setScore((s) => s + 1); setStreak((s) => { const n = s + 1; setBest((b) => Math.max(b, n)); return n; }); }
    else setStreak(0);
    setK((x) => x + 1);
  };
  if (phase === "idle") return (
    <div className="mg-speed idle">
      <p className="mg-hint">{g.hint[lang]}</p>
      <button className="mg-go" onClick={start}>{u.go} · {g.seconds}{u.time}</button>
    </div>
  );
  if (phase === "end") return (
    <div className="mg-speed end">
      <div className="mg-score"><b>{score}</b><span>{u.score}</span></div>
      <p className="mg-hint">{u.best} {u.streak}: {best}</p>
      <button className="mg-go ghost" onClick={start}>{u.again}</button>
    </div>
  );
  return (
    <div className={`mg-speed run ${hit ?? ""}`}>
      <div className="mg-hud">
        <span className="mg-time"><i style={{ width: `${(t / g.seconds) * 100}%` }} /><b>{t}{u.time}</b></span>
        <span className={`mg-streak ${streak >= 3 ? "hot" : ""}`}>{streak >= 3 ? "🔥 " : ""}{streak} {u.streak}</span>
        <span className="mg-pts">{score}</span>
      </div>
      <p className="mg-q" key={k}>{item.q}</p>
      <div className="mg-two">
        {item.options.map((o, j) => <button key={j} className="mg-big" onClick={() => answer(j)}>{o}</button>)}
      </div>
    </div>
  );
}

export default function MiniGame({ game, lang }: { game: Game; lang: Lang }) {
  const u = UI[lang];
  const [done, setDone] = useState(false);
  const [round, setRound] = useState(0);
  /* the games counter follows games played, not replays of the same one */
  const counted = useRef(false);
  const body = useMemo(() => {
    const onDone = () => { setDone(true); sfx.win(); if (!counted.current) { counted.current = true; recordGame(); } };
    switch (game.type) {
      case "match": return <MatchGame key={round} g={game} lang={lang} onDone={onDone} />;
      case "sort": return <SortGame key={round} g={game} lang={lang} onDone={onDone} />;
      case "build": return <BuildGame key={round} g={game} lang={lang} onDone={onDone} />;
      case "speed": return <SpeedGame key={round} g={game} lang={lang} onDone={onDone} />;
    }
  }, [game, lang, round]);
  return (
    <div className={`mg ${done ? "done" : ""}`}>
      <div className="mg-head">
        <span className="mg-tag">{game.type === "match" ? "◫" : game.type === "sort" ? "▤" : game.type === "build" ? "▭" : "⚡"} {lang === "en" ? "game" : "o'yin"}</span>
        <h3>{game.title[lang]}</h3>
        {done && <span className="mg-done">✓ {u.done}</span>}
      </div>
      {done && <Confetti />}
      {body}
      {done && game.type !== "speed" && <button className="mg-go ghost small" onClick={() => { setDone(false); setRound((r) => r + 1); }}>{u.again}</button>}

      <style>{`
        .mg { position: relative; border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); padding: clamp(18px,3vw,28px);
          box-shadow: 0 6px 0 var(--ink); overflow: hidden; transition: box-shadow .3s; }
        .mg.done { box-shadow: 0 6px 0 var(--good); border-color: var(--good); }
        .mg-head { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; margin-bottom: 8px; }
        .mg-tag { font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-4); }
        .mg-head h3 { margin: 0; font-family: var(--font-display); font-size: clamp(19px,2.4vw,24px); font-weight: 600; letter-spacing: -.01em; flex: 1; }
        .mg-done { font-family: var(--font-mono); font-size: 11px; letter-spacing: .12em; color: var(--good); animation: mgPop .5s var(--ease); }
        .mg-hint { margin: 0 0 14px; font-size: 14px; color: var(--ink-3); }
        .mg-uz { margin: 8px 0 12px; font-size: 13px; color: var(--ink-4); font-style: italic; }
        .mg-empty { font-family: var(--font-mono); font-size: 12px; color: var(--good); letter-spacing: .1em; }

        .mg-chip { display: inline-flex; align-items: center; padding: 10px 16px; border-radius: 100px; border: 1.5px solid var(--line-strong);
          background: var(--paper); color: var(--ink); font-family: var(--font-sans); font-size: 15px; font-weight: 500; cursor: pointer;
          transition: transform .18s var(--ease), border-color .18s, background .18s, box-shadow .18s; }
        .mg-chip:hover { border-color: var(--ink); transform: translateY(-2px); }
        .mg-chip.sel { background: var(--ink); color: var(--inv); border-color: var(--ink); transform: translateY(-3px) scale(1.04); box-shadow: 0 8px 18px -8px rgba(0,0,0,.4); }
        .mg-chip.small { padding: 5px 11px; font-size: 12.5px; animation: mgPop .45s var(--ease) both; }
        .mg-chip.on { border-color: var(--ink); animation: mgSnap .4s var(--ease) both; }
        .mg-chip.bounce { animation: mgShake .45s var(--ease); border-color: var(--bad); }
        .mg-pool { display: flex; flex-wrap: wrap; gap: 8px; min-height: 46px; align-items: center; }

        /* match */
        .mg-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .mg-col { display: flex; flex-direction: column; gap: 8px; }
        .mg-card { text-align: left; padding: 12px 14px; border-radius: 14px; border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--ink);
          font-family: var(--font-sans); font-size: 14.5px; font-weight: 500; cursor: pointer; transition: transform .18s var(--ease), border-color .18s, background .2s, opacity .3s; }
        .mg-card.r { text-align: right; }
        .mg-card:hover:not(:disabled) { border-color: var(--ink); transform: translateX(3px); }
        .mg-card.r:hover:not(:disabled) { transform: translateX(-3px); }
        .mg-card.sel { background: var(--ink); color: var(--inv); border-color: var(--ink); }
        .mg-card.lock { border-color: var(--good); background: color-mix(in srgb, var(--good) 10%, transparent); opacity: .75; cursor: default; }
        .mg-card.flash { animation: mgPulse .6s var(--ease); }
        .mg-card.wrong { animation: mgShake .45s var(--ease); border-color: var(--bad); }

        /* sort */
        .mg-buckets { display: grid; gap: 10px; margin-top: 16px; }
        .mg-bucket { min-height: 92px; border: 1.5px dashed var(--line-strong); border-radius: 16px; padding: 10px 12px; cursor: pointer;
          transition: border-color .2s, background .2s, transform .2s var(--ease); }
        .mg-bucket b { display: block; font-family: var(--font-mono); font-size: 12px; letter-spacing: .1em; margin-bottom: 8px; }
        .mg-bucket.open { border-color: var(--ink); background: color-mix(in srgb, var(--ink) 4%, transparent); }
        .mg-bucket.open:hover { transform: translateY(-2px); }
        .mg-bucket.shake { animation: mgShake .45s var(--ease); border-color: var(--bad); }
        .mg-bucket.pop { animation: mgPulse .5s var(--ease); border-style: solid; border-color: var(--good); }
        .mg-in { display: flex; flex-wrap: wrap; gap: 6px; }
        .mg-flyer { position: fixed; z-index: 90; pointer-events: none; display: inline-flex; align-items: center; justify-content: center;
          border-radius: 100px; background: var(--ink); color: var(--inv); font-size: 15px; font-weight: 500;
          animation: mgFly .5s cubic-bezier(.3,.9,.3,1) both; }
        @keyframes mgFly { to { transform: translate(var(--dx), var(--dy)) scale(.7); opacity: .2; } }

        /* build */
        .mg-line { min-height: 54px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 8px 10px; border-bottom: 2px solid var(--ink);
          transition: border-color .3s, background .3s; border-radius: 10px 10px 0 0; }
        .mg-line.ok { border-color: var(--good); background: color-mix(in srgb, var(--good) 8%, transparent); animation: mgPulse .6s var(--ease); }
        .mg-ghost { font-size: 13px; color: var(--ink-4); }

        /* speed */
        .mg-speed.idle, .mg-speed.end { text-align: center; padding: 10px 0 4px; }
        .mg-go { padding: 14px 26px; border-radius: 100px; border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); font-family: var(--font-sans);
          font-size: 15px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); transition: transform .12s var(--ease); }
        .mg-go:hover { transform: translateY(-1px); }
        .mg-go.ghost { background: transparent; color: var(--ink); box-shadow: none; }
        .mg-go.small { margin-top: 14px; padding: 10px 18px; font-size: 13.5px; }
        .mg-hud { display: flex; align-items: center; gap: 14px; margin-bottom: 14px; }
        .mg-time { position: relative; flex: 1; height: 28px; border-radius: 100px; background: var(--paper-3); overflow: hidden; }
        .mg-time i { position: absolute; inset: 0 auto 0 0; background: var(--ink); transition: width 1s linear; }
        .mg-time b { position: absolute; inset: 0; display: grid; place-items: center; font-family: var(--font-mono); font-size: 12px; color: var(--ink); mix-blend-mode: difference; filter: invert(1); }
        .dark .mg-time b { filter: none; }
        .mg-streak { font-family: var(--font-mono); font-size: 12px; letter-spacing: .08em; color: var(--ink-3); transition: transform .2s var(--ease); }
        .mg-streak.hot { color: var(--ink); animation: mgHot .8s ease-in-out infinite alternate; }
        @keyframes mgHot { from { transform: scale(1); } to { transform: scale(1.12); } }
        .mg-pts { font-family: var(--font-display); font-size: 24px; font-weight: 700; min-width: 32px; text-align: right; }
        .mg-q { margin: 6px 0 14px; text-align: center; font-family: var(--font-display); font-size: clamp(24px,3.4vw,34px); font-weight: 600; letter-spacing: -.02em; animation: mgQ .3s var(--ease) both; }
        @keyframes mgQ { from { opacity: 0; transform: translateY(10px) scale(.96); } to { opacity: 1; transform: none; } }
        .mg-two { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
        .mg-big { padding: 20px 10px; border-radius: 18px; border: 1.5px solid var(--ink); background: var(--paper); color: var(--ink); font-family: var(--font-display);
          font-size: clamp(20px,3vw,28px); font-weight: 600; cursor: pointer; transition: transform .1s var(--ease), background .15s; }
        .mg-big:hover { transform: translateY(-2px); }
        .mg-big:active { transform: scale(.96); }
        .mg-speed.ok .mg-q { color: var(--good); }
        .mg-speed.bad .mg-q { color: var(--bad); animation: mgShake .3s var(--ease); }
        .mg-score { display: inline-grid; place-items: center; width: 118px; height: 118px; border-radius: 50%; border: 2px solid var(--ink); margin-bottom: 10px; animation: mgPop .6s var(--ease) both; }
        .mg-score b { font-family: var(--font-display); font-size: 40px; font-weight: 700; line-height: 1; }
        .mg-score span { font-family: var(--font-mono); font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); }

        .mg-conf { position: absolute; left: 50%; top: 40px; width: 0; height: 0; pointer-events: none; z-index: 3; }
        .mg-conf i { position: absolute; width: 7px; height: 11px; border-radius: 2px; background: var(--ink); opacity: 0; animation: mgConf 1.2s var(--ease) both;
          animation-delay: calc(var(--k) * 25ms); --a: calc(var(--k) * 22.5deg); }
        .mg-conf i:nth-child(odd) { background: var(--good); width: 6px; height: 6px; border-radius: 50%; }
        @keyframes mgConf { 0% { opacity: 1; transform: rotate(var(--a)) translateY(0); } 100% { opacity: 0; transform: rotate(var(--a)) translateY(-150px) rotate(400deg); } }
        @keyframes mgPop { 0% { transform: scale(.6); opacity: 0; } 60% { transform: scale(1.08); opacity: 1; } 100% { transform: scale(1); } }
        @keyframes mgPulse { 0% { transform: scale(1); } 40% { transform: scale(1.04); } 100% { transform: scale(1); } }
        @keyframes mgSnap { 0% { transform: translateY(14px) scale(.8); opacity: 0; } 70% { transform: translateY(-3px) scale(1.04); opacity: 1; } 100% { transform: none; } }
        @keyframes mgShake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-7px); } 45% { transform: translateX(6px); } 70% { transform: translateX(-4px); } }
        @media (max-width: 560px) { .mg-cols { grid-template-columns: 1fr; } .mg-buckets { grid-template-columns: 1fr 1fr !important; } }
        @media (prefers-reduced-motion: reduce) { .mg *, .mg-flyer { animation: none !important; transition: none !important; } }
      `}</style>
    </div>
  );
}
