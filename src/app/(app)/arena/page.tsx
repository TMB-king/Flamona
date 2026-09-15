"use client";
/* SEALED — 15 Sep 2026. This module is archived at the owner's request.
   Do not extend, redesign or open it to users unless the owner has said the
   unseal phrase recorded in the project (claude/MUHR-karaoke-arena.md). */
/* ============================================================
   Arena — a lesson's three games, fought as three stages.

   Pick a lesson. Its three mini-games become three battles, each
   against a guardian standing in a real place: Tulki the fox at
   Registon, Bo'ri the wolf on a Chimgan bridge, Ilvirs the snow
   leopard beneath the walls of Khiva. A right answer is a hit;
   a wrong one costs the owl a heart; three lost hearts restart
   the stage. Clear all three and the lesson is done in the Arena.

   OWNER ONLY for now — the same gate as Karaoke and Admin, with
   a Coming-soon card for everybody else.

   The cast and the three backgrounds are original 3D renders
   made for Flamona; the game content is the lesson's own, so
   nothing is invented and nothing is repeated.
   ============================================================ */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Guard from "@/components/Guard";
import { useT, useLang } from "@/lib/i18n";
import { useVocab } from "@/lib/store";
import { sfx } from "@/lib/sfx";
import { Play, ChevronLeft, Check, Refresh, Lock } from "@/components/Icons";
import { LESSON_INDEX } from "@/lib/lesson-index";
import { getLessonAsync } from "@/lib/lessons-load";
import type { Lesson, Game } from "@/lib/lesson-core";
import { recordGame } from "@/lib/learn";
import { GUARDIANS, HERO, HEARTS, XP_STAGE, XP_CLEAR, readArena, recordClear, type HeroPose, type ArenaRec } from "@/lib/arena";
import { Battle, hitsIn } from "@/components/arena/Battle";

const CSS = `
  .ar-head h1 { font-family: var(--font-display); font-size: clamp(30px, 4.5vw, 46px); font-weight: 600; letter-spacing: -.03em; line-height: 1; margin: 12px 0 0; }
  .ar-head p { margin: 12px 0 0; color: var(--ink-2); font-size: 15px; max-width: 62ch; line-height: 1.6; font-weight: 300; }
  .ar-chips { display: flex; gap: 8px; flex-wrap: wrap; }
  .ar-chipx { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line-strong); border-radius: 100px; padding: 7px 14px; font-size: 12.5px; color: var(--ink-2); background: var(--paper); white-space: nowrap; }
  .ar-chipx b { font-family: var(--font-display); font-size: 15px; color: var(--ink); }

  /* ---------------------------------------------------------------- the road */
  .ar-cast { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; margin-top: 24px; }
  @media (max-width: 820px) { .ar-cast { grid-template-columns: 1fr; } }
  .ar-g { position: relative; border: 1px solid var(--line); border-radius: 20px; overflow: hidden; background: var(--ink); color: #fff; min-height: 250px; display: flex; flex-direction: column; justify-content: flex-end; }
  .ar-g .bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .ar-g .ch { position: absolute; right: 6%; bottom: 0; height: 88%; width: auto; filter: drop-shadow(0 10px 18px rgba(0,0,0,.45)); transition: transform .25s var(--ease); }
  .ar-g:hover .ch { transform: translateY(-4px) scale(1.03); }
  .ar-g .txt { position: relative; z-index: 2; padding: 90px 16px 16px; background: linear-gradient(transparent, rgba(0,0,0,.82)); }
  .ar-g .n { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; opacity: .8; }
  .ar-g b { display: block; margin-top: 4px; font-family: var(--font-display); font-size: 21px; font-weight: 600; letter-spacing: -.02em; }
  .ar-g .pl { margin-top: 3px; font-size: 12.5px; opacity: .8; }
  .ar-g .kind { position: absolute; top: 12px; left: 12px; z-index: 2; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; background: rgba(0,0,0,.55); backdrop-filter: blur(4px); padding: 5px 9px; border-radius: 100px; }

  .ar-sec { display: flex; align-items: center; gap: 12px; margin: 30px 0 10px; }
  .ar-sec h2 { font-family: var(--font-display); font-size: 19px; font-weight: 700; letter-spacing: -.02em; white-space: nowrap; }
  .ar-sec .ln { flex: 1; height: 1px; background: var(--line); }
  .ar-sec .uz { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .ar-lv { display: inline-flex; gap: 6px; margin-left: auto; }
  .ar-lv button { border: 1px solid var(--line-strong); background: var(--paper); border-radius: 100px; padding: 5px 12px; font-size: 12px; color: var(--ink-2); cursor: pointer; }
  .ar-lv button.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ar-lessons { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 8px; }
  .ar-les { display: flex; align-items: center; gap: 10px; text-align: left; border: 1px solid var(--line); background: var(--paper); border-radius: 14px; padding: 11px 13px; cursor: pointer; transition: border-color .15s, transform .15s; min-width: 0; }
  .ar-les:hover { border-color: var(--line-strong); transform: translateY(-1px); }
  .ar-les.on { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
  .ar-les .t { font-size: 13.5px; font-weight: 600; color: var(--ink); flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .ar-les .h { font-size: 12px; letter-spacing: 1px; color: var(--ink-3); flex: none; }
  .ar-les .h.full { color: var(--ink); }
  .ar-start { position: sticky; bottom: 16px; z-index: 20; margin-top: 18px; display: flex; align-items: center; gap: 14px; flex-wrap: wrap; border: 1.5px solid var(--ink); border-radius: 18px; background: var(--surface); padding: 12px 14px 12px 18px; box-shadow: 0 5px 0 var(--ink), var(--shadow-md); }
  .ar-start .who { flex: 1; min-width: 200px; }
  .ar-start .who b { display: block; font-family: var(--font-display); font-size: 17px; font-weight: 600; }
  .ar-start .who span { font-size: 12.5px; color: var(--ink-3); }
  .ar-go { display: inline-flex; align-items: center; gap: 9px; border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px; padding: 11px 20px; font-size: 14px; font-weight: 700; cursor: pointer; transition: opacity .15s, transform .12s; }
  .ar-go:hover { opacity: .86; } .ar-go:active { transform: scale(.97); } .ar-go[disabled] { opacity: .45; cursor: default; }

  /* ---------------------------------------------------------------- the fight */
  .ar-back { display: inline-flex; align-items: center; gap: 6px; border: none; background: none; cursor: pointer; padding: 0; font-family: var(--font-mono); font-size: 10px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); }
  .ar-back:hover { color: var(--ink); }
  .ar-strip { display: flex; align-items: center; gap: 10px; margin: 14px 0 12px; flex-wrap: wrap; }
  .ar-strip .st { display: flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--ink-3); }
  .ar-strip .st img { width: 30px; height: 30px; border-radius: 50%; object-fit: cover; object-position: top; border: 1.5px solid var(--line-strong); background: var(--paper-2); }
  .ar-strip .st.on { color: var(--ink); font-weight: 600; } .ar-strip .st.on img { border-color: var(--ink); }
  .ar-strip .st.done img { filter: grayscale(1); opacity: .6; }
  .ar-strip .sep { width: 22px; height: 1px; background: var(--line-strong); }
  .ar-strip .ttl { margin-left: auto; font-family: var(--font-display); font-size: 16px; font-weight: 600; }

  .ar-win { position: relative; border-radius: 22px; overflow: hidden; aspect-ratio: 16 / 8; background: var(--ink); border: 1px solid var(--line); box-shadow: var(--shadow-md); isolation: isolate; }
  @media (max-width: 640px) { .ar-win { aspect-ratio: 16 / 10; } }
  .ar-win .bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  .ar-win::after { content: ""; position: absolute; inset: 0; background: radial-gradient(120% 90% at 50% 30%, rgba(0,0,0,0) 45%, rgba(0,0,0,.42) 100%); pointer-events: none; }
  .ar-hero, .ar-guard { position: absolute; bottom: 0; height: 74%; width: auto; z-index: 2; filter: drop-shadow(0 14px 16px rgba(0,0,0,.45)); transform-origin: bottom center; }
  .ar-hero { left: 6%; animation: arBob 3.2s ease-in-out infinite; }
  .ar-guard { right: 6%; animation: arBob 3.8s ease-in-out infinite .6s; }
  @keyframes arBob { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-1.5%) } }
  .ar-hero.attack { animation: arLunge .55s cubic-bezier(.2,.9,.3,1); }
  @keyframes arLunge { 0% { transform: translateX(0) } 40% { transform: translateX(120%) scale(1.06) } 100% { transform: translateX(0) } }
  .ar-hero.hurt { animation: arRecoil .5s cubic-bezier(.2,.9,.3,1); }
  .ar-hero.win { animation: arJump .9s cubic-bezier(.2,.9,.3,1) infinite; z-index: 9; }
  @keyframes arJump { 0%,100% { transform: translateY(0) } 40% { transform: translateY(-12%) } }
  @keyframes arRecoil { 0% { transform: translateX(0) } 30% { transform: translateX(-9%) rotate(-6deg) } 60% { transform: translateX(4%) } 100% { transform: translateX(0) } }
  .ar-guard.hit { animation: arShake .5s; filter: drop-shadow(0 14px 16px rgba(0,0,0,.45)) brightness(1.6) saturate(.4); }
  @keyframes arShake { 0%,100% { transform: translateX(0) } 20% { transform: translateX(6%) rotate(3deg) } 40% { transform: translateX(-4%) } 60% { transform: translateX(3%) } 80% { transform: translateX(-2%) } }
  .ar-guard.strike { animation: arStrike .55s cubic-bezier(.2,.9,.3,1); }
  @keyframes arStrike { 0% { transform: translateX(0) } 40% { transform: translateX(-120%) scale(1.06) } 100% { transform: translateX(0) } }
  .ar-guard.down { animation: arDown 1.1s cubic-bezier(.4,0,.8,1) forwards; }
  @keyframes arDown { 0% { transform: none; opacity: 1 } 100% { transform: translateY(40%) rotate(14deg); opacity: 0 } }

  .ar-hud { position: absolute; top: 12px; z-index: 4; font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: #fff; text-shadow: 0 1px 2px rgba(0,0,0,.7); }
  .ar-hud.l { left: 14px; } .ar-hud.r { right: 14px; text-align: right; }
  .ar-hearts { display: flex; gap: 4px; margin-top: 5px; font-size: 18px; line-height: 1; }
  .ar-hearts i { font-style: normal; transition: opacity .3s, transform .3s; } .ar-hearts i.off { opacity: .25; transform: scale(.85); }
  .ar-hp { display: flex; gap: 3px; margin-top: 6px; justify-content: flex-end; }
  .ar-hp i { width: 16px; height: 8px; border-radius: 3px; background: #fff; box-shadow: 0 1px 2px rgba(0,0,0,.5); transition: opacity .35s, transform .35s; }
  .ar-hp i.off { opacity: .22; transform: scaleY(.6); }
  .ar-bubble { position: absolute; z-index: 4; right: 8%; top: 18%; max-width: 46%; background: #fff; color: #111; border-radius: 14px; padding: 9px 12px; font-size: 13px; line-height: 1.4; box-shadow: 0 6px 20px rgba(0,0,0,.35); animation: arPop .35s var(--ease); }
  .ar-bubble::after { content: ""; position: absolute; right: 22px; bottom: -8px; border: 8px solid transparent; border-top-color: #fff; border-bottom: 0; }
  @keyframes arPop { from { opacity: 0; transform: translateY(6px) scale(.96) } to { opacity: 1; transform: none } }
  .ar-float { position: absolute; z-index: 5; font-family: var(--font-display); font-weight: 700; font-size: clamp(22px, 3.4vw, 40px); color: #fff; text-shadow: 0 2px 0 #000, 0 0 16px rgba(0,0,0,.6); pointer-events: none; animation: arFloat 1s ease-out forwards; }
  .ar-float.bad { color: #ffd0d0; }
  @keyframes arFloat { 0% { opacity: 0; transform: translateY(10px) scale(.7) } 20% { opacity: 1; transform: translateY(0) scale(1.1) } 100% { opacity: 0; transform: translateY(-48px) scale(1) } }
  .ar-overlay { position: absolute; inset: 0; z-index: 8; display: grid; place-items: center; background: rgba(0,0,0,.55); backdrop-filter: blur(3px); animation: arFade .3s; }
  .ar-overlay.won { padding-left: 22%; }
  @media (max-width: 640px) { .ar-overlay.won { padding-left: 0; } .ar-hero.win { opacity: .35; } }
  @keyframes arFade { from { opacity: 0 } to { opacity: 1 } }
  .ar-card { background: var(--surface); color: var(--ink); border: 1.5px solid var(--ink); border-radius: 20px; padding: 22px 24px; text-align: center; max-width: 360px; box-shadow: 0 6px 0 var(--ink); animation: arPop .4s var(--ease); }
  .ar-card .k { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); }
  .ar-card b { display: block; margin-top: 8px; font-family: var(--font-display); font-size: 26px; font-weight: 600; letter-spacing: -.02em; line-height: 1.1; }
  .ar-card p { margin-top: 8px; font-size: 13.5px; color: var(--ink-2); line-height: 1.5; }
  .ar-card .row { display: flex; gap: 8px; justify-content: center; margin-top: 16px; flex-wrap: wrap; }
  .ar-card .xp { font-family: var(--font-display); font-size: 34px; font-weight: 700; margin-top: 4px; }

  /* ------------------------------------------------------------- the question */
  .ar-panel { margin-top: 12px; border: 1px solid var(--line); border-radius: 20px; background: var(--paper); padding: 16px 18px 18px; }
  .ar-kind { display: flex; align-items: center; gap: 10px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); }
  .ar-kind b { font-family: var(--font-display); font-size: 16px; letter-spacing: -.01em; text-transform: none; color: var(--ink); font-weight: 600; }
  .ar-q { margin-top: 10px; }
  .ar-hint { font-size: 14px; color: var(--ink-2); margin-bottom: 12px; }
  .ar-sub { margin-top: 12px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .ar-cols { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .ar-col { display: flex; flex-direction: column; gap: 8px; }
  .ar-wc { padding: 12px 14px; text-align: left; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--paper); color: var(--ink); font-size: 14.5px; font-weight: 500; cursor: pointer; transition: transform .15s, background .15s, border-color .15s; }
  .ar-wc:hover { border-color: var(--ink); }
  .ar-wc.sel { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ar-wc.lock { opacity: .35; text-decoration: line-through; cursor: default; }
  .ar-wc.flash { animation: arPulse .5s; } @keyframes arPulse { 50% { transform: scale(1.04); background: var(--paper-3) } }
  .ar-wc.wrong { animation: arWrong .4s; } @keyframes arWrong { 25% { transform: translateX(-6px) } 75% { transform: translateX(6px) } }
  .ar-chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .ar-chip { border: 1px solid var(--line-strong); background: var(--paper); border-radius: 100px; padding: 9px 15px; font-size: 14.5px; font-weight: 500; cursor: pointer; transition: transform .15s, background .15s; }
  .ar-chip:hover { border-color: var(--ink); } .ar-chip.sel { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ar-chip.bounce { animation: arWrong .4s; }
  .ar-buckets { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; margin-top: 12px; }
  .ar-bucket { border: 1.5px dashed var(--line-strong); border-radius: 14px; padding: 12px; min-height: 84px; cursor: pointer; transition: border-color .15s, background .15s; }
  .ar-bucket.open { border-color: var(--ink); } .ar-bucket.shake { animation: arWrong .4s; }
  .ar-bucket b { display: block; font-family: var(--font-display); font-size: 15px; font-weight: 600; }
  .ar-in { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; } .ar-in span { font-size: 12.5px; background: var(--paper-3); border-radius: 100px; padding: 3px 9px; }
  .ar-line { min-height: 54px; border-bottom: 2px solid var(--ink); display: flex; flex-wrap: wrap; align-items: flex-end; gap: 8px; padding: 6px 4px 10px; margin-bottom: 14px; font-family: var(--font-display); font-size: 21px; font-weight: 600; }
  .ar-line.won { color: var(--ink); animation: arPulse .5s; }
  .ar-caret { width: 2px; height: 26px; background: var(--ink); animation: arBlink 1s steps(2) infinite; } @keyframes arBlink { 50% { opacity: 0 } }
  .ar-clock { height: 6px; background: var(--paper-3); border-radius: 4px; overflow: hidden; margin-bottom: 14px; }
  .ar-clock i { display: block; height: 100%; background: var(--ink); transition: width .1s linear; } .ar-clock i.low { background: var(--bad); }
  .ar-qtext { font-family: var(--font-display); font-size: clamp(20px, 3vw, 28px); font-weight: 600; letter-spacing: -.02em; margin-bottom: 14px; }
  .ar-opts { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .ar-opt { border: 1.5px solid var(--line-strong); background: var(--paper); border-radius: 14px; padding: 16px 12px; font-size: 17px; font-weight: 600; cursor: pointer; transition: transform .12s, background .15s, border-color .15s; }
  .ar-opt:hover { border-color: var(--ink); } .ar-opt:active { transform: scale(.97); }
  .ar-opt.right { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ar-opt.wrong { border-color: var(--bad); color: var(--bad); animation: arWrong .4s; }
`;

type Phase = "road" | "loading" | "intro" | "fight" | "cleared" | "lost" | "won";
const KIND: Record<Game["type"], { en: string; uz: string }> = {
  match: { en: "Match", uz: "Juftlash" }, sort: { en: "Sort", uz: "Saralash" },
  build: { en: "Build", uz: "Jumla qurish" }, speed: { en: "Speed", uz: "Tezlik" },
};

function ArenaPage() {
  const t = useT();
  const lang = useLang();
  const uz = lang === "uz";
  const { addXp } = useVocab();

  const [rec, setRec] = useState<ArenaRec>({ cleared: {}, runs: 0 });
  useEffect(() => { setRec(readArena()); }, []);

  const [level, setLevel] = useState<"A1" | "A2">("A1");
  const lessons = useMemo(() => Object.entries(LESSON_INDEX).filter(([, r]) => r.level === level), [level]);
  const [slug, setSlug] = useState<string | null>(null);
  useEffect(() => {
    /* the first lesson not yet cleared is the natural next fight */
    if (slug) return;
    const nx = Object.entries(LESSON_INDEX).find(([s]) => !(readArena().cleared[s] >= 1));
    setSlug(nx ? nx[0] : Object.keys(LESSON_INDEX)[0]);
  }, [slug]);

  const [phase, setPhase] = useState<Phase>("road");
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [stage, setStage] = useState(0);
  const [hearts, setHearts] = useState(HEARTS);
  const [hp, setHp] = useState(0);
  const [round, setRound] = useState(0);
  const [pose, setPose] = useState<HeroPose>("idle");
  const [gState, setGState] = useState<"" | "hit" | "strike" | "down">("");
  const [floats, setFloats] = useState<{ id: number; x: number; y: number; txt: string; bad?: boolean }[]>([]);
  const [earned, setEarned] = useState(0);
  const fid = useRef(0);
  const timers = useRef<number[]>([]);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const games = useMemo(() => (lesson?.games || []).slice(0, 3), [lesson]);
  const game = games[stage];
  const guard = GUARDIANS[Math.min(stage, GUARDIANS.length - 1)];

  const start = useCallback(async () => {
    if (!slug) return;
    setPhase("loading"); sfx.tap();
    const l = await getLessonAsync(slug);
    if (!l || !l.games?.length) { setPhase("road"); return; }
    setLesson(l); setStage(0); setEarned(0);
    setHearts(HEARTS); setHp(hitsIn(l.games[0])); setPose("idle"); setGState(""); setRound((r) => r + 1);
    setPhase("intro");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  const beginStage = (n: number) => {
    if (!games[n]) return;
    setStage(n); setHearts(HEARTS); setHp(hitsIn(games[n])); setPose("idle"); setGState(""); setRound((r) => r + 1);
    setPhase("intro");
  };

  const float = (x: number, y: number, txt: string, bad?: boolean) => {
    const id = ++fid.current;
    setFloats((f) => [...f, { id, x, y, txt, bad }]);
    later(() => setFloats((f) => f.filter((z) => z.id !== id)), 1000);
  };

  const onHit = useCallback(() => {
    setPose("attack"); setGState("hit"); float(66, 26, "−1");
    later(() => { setPose("idle"); setGState(""); }, 560);
    setHp((h) => Math.max(0, h - 1));
  }, []);
  const onMiss = useCallback(() => {
    setGState("strike"); setPose("hurt"); float(22, 26, "♥", true);
    later(() => { setPose("idle"); setGState(""); }, 560);
    setHearts((h) => {
      const nh = h - 1;
      if (nh <= 0) later(() => { setPhase("lost"); sfx.bad(); }, 620);
      return Math.max(0, nh);
    });
  }, []);
  const onDone = useCallback(() => {
    setGState("down"); sfx.win(); recordGame();
    later(() => {
      if (stage + 1 >= games.length) {
        const first = !(readArena().cleared[slug || ""] >= 1);
        const xp = XP_STAGE + (first ? XP_CLEAR : 0);
        setEarned((e) => e + xp); addXp(xp);
        setRec(recordClear(slug || "", hearts));
        setPose("win");
        setPhase("won");
      } else {
        setEarned((e) => e + XP_STAGE); addXp(XP_STAGE);
        setPhase("cleared");
      }
    }, 1000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, games.length, slug, hearts, addXp]);

  const paused = phase !== "fight";
  const clearedCount = Object.keys(rec.cleared).length;
  const sel = slug ? LESSON_INDEX[slug] : null;

  /* ============================================================== the road */
  if (phase === "road" || phase === "loading") {
    return (
      <main className="wrap py-8 lg:py-10">
        <style>{CSS}</style>
        <header className="ar-head" style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 6 }}>
          <div style={{ minWidth: 0 }}>
            <div className="eyebrow"><span className="rule" />{t("Owner")} · {t("Arena")}</div>
            <h1>{t("Three stages, three guardians")}</h1>
            <p>{t("Pick a lesson. Its three games become three battles across Uzbekistan — a right answer is a hit, a wrong one costs a heart. Clear all three and the lesson is yours.")}</p>
          </div>
          <div className="ar-chips" style={{ marginLeft: "auto" }}>
            <span className="ar-chipx"><b>{clearedCount}</b> {t("cleared")}</span>
            <span className="ar-chipx"><b>{rec.runs}</b> {t("runs")}</span>
          </div>
        </header>

        <div className="ar-cast">
          {GUARDIANS.map((g, i) => (
            <div className="ar-g" key={g.id}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="bg" src={g.bg} alt="" loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="ch" src={g.img} alt="" loading="lazy" />
              <span className="kind">{t("Stage")} {i + 1}</span>
              <div className="txt">
                <div className="n">{uz ? g.place.uz : g.place.en}</div>
                <b>{uz ? g.name.uz : g.name.en}</b>
                <div className="pl">{uz ? g.taunt.uz : g.taunt.en}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="ar-sec">
          <h2>{t("Choose a lesson")}</h2>
          <span className="uz">{t("its three games are the three stages")}</span>
          <span className="ln" />
          <span className="ar-lv">
            {(["A1", "A2"] as const).map((lv) => (
              <button key={lv} type="button" className={level === lv ? "on" : ""} onClick={() => { setLevel(lv); sfx.tap(); }}>{lv}</button>
            ))}
          </span>
        </div>
        <div className="ar-lessons">
          {lessons.map(([s, r]) => {
            const h = rec.cleared[s];
            return (
              <button key={s} type="button" className={`ar-les ${slug === s ? "on" : ""}`} onClick={() => { setSlug(s); sfx.tap(); }}>
                <span className="t">{r.title}</span>
                <span className={`ar-les-h h ${h === HEARTS ? "full" : ""}`}>{h ? "♥".repeat(h) + "♡".repeat(HEARTS - h) : ""}</span>
              </button>
            );
          })}
        </div>

        <div className="ar-start">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={HERO.idle} alt="" style={{ height: 58, width: "auto" }} />
          <div className="who">
            <b>{sel?.title || "—"}</b>
            <span>{sel ? `${sel.level} · ${t("3 stages")} · ${rec.cleared[slug || ""] ? t("cleared before") : t("not cleared yet")}` : ""}</span>
          </div>
          <button type="button" className="ar-go" disabled={!slug || phase === "loading"} onClick={() => void start()}>
            <Play size={15} />{phase === "loading" ? t("Loading") + "…" : t("Enter the Arena")}
          </button>
        </div>
      </main>
    );
  }

  /* ============================================================= the fight */
  const maxHp = game ? hitsIn(game) : 1;
  return (
    <main className="wrap py-8 lg:py-10" style={{ ["--w" as string]: "1080px" }}>
      <style>{CSS}</style>
      <button type="button" className="ar-back" onClick={() => { setPhase("road"); sfx.tap(); }}><ChevronLeft size={13} />{t("Arena")}</button>

      <div className="ar-strip">
        {GUARDIANS.slice(0, games.length).map((g, i) => (
          <span key={g.id} style={{ display: "contents" }}>
            {i > 0 && <span className="sep" />}
            <span className={`st ${i === stage ? "on" : ""} ${i < stage ? "done" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.img} alt="" />{uz ? g.name.uz : g.name.en}
            </span>
          </span>
        ))}
        <span className="ttl">{lesson?.title}</span>
      </div>

      <div className="ar-win">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="bg" src={guard.bg} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={`ar-hero ${pose}`} src={HERO[pose]} alt="" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className={`ar-guard ${gState}`} src={guard.img} alt="" />

        <div className="ar-hud l">
          {t("Flamona")}
          <div className="ar-hearts">{Array.from({ length: HEARTS }).map((_, i) => <i key={i} className={i < hearts ? "" : "off"}>♥</i>)}</div>
        </div>
        <div className="ar-hud r">
          {uz ? guard.name.uz : guard.name.en}
          <div className="ar-hp">{Array.from({ length: maxHp }).map((_, i) => <i key={i} className={i < hp ? "" : "off"} />)}</div>
        </div>

        {phase === "intro" && <div className="ar-bubble">{uz ? guard.taunt.uz : guard.taunt.en}</div>}
        {floats.map((f) => <span key={f.id} className={`ar-float ${f.bad ? "bad" : ""}`} style={{ left: `${f.x}%`, top: `${f.y}%` }}>{f.txt}</span>)}

        {phase === "intro" && (
          <div className="ar-overlay">
            <div className="ar-card">
              <div className="k">{t("Stage")} {stage + 1} · {uz ? guard.place.uz : guard.place.en}</div>
              <b>{uz ? guard.name.uz : guard.name.en}</b>
              <p>{game ? (uz ? KIND[game.type].uz : KIND[game.type].en) + " — " + (uz ? game.hint.uz : game.hint.en) : ""}</p>
              <div className="row"><button type="button" className="ar-go" onClick={() => { setPhase("fight"); sfx.tap(); }}><Play size={14} />{t("Fight")}</button></div>
            </div>
          </div>
        )}
        {phase === "cleared" && (
          <div className="ar-overlay">
            <div className="ar-card">
              <div className="k">{t("Stage cleared")} · +{XP_STAGE} XP</div>
              <b>{uz ? `${guard.name.uz} yengildi` : `${guard.name.en} is down`}</b>
              <p>{t("Hearts left")}: {"♥".repeat(hearts)}{"♡".repeat(HEARTS - hearts)}</p>
              <div className="row"><button type="button" className="ar-go" onClick={() => { beginStage(stage + 1); sfx.tap(); }}>{t("Next stage")} →</button></div>
            </div>
          </div>
        )}
        {phase === "lost" && (
          <div className="ar-overlay">
            <div className="ar-card">
              <div className="k">{t("Out of hearts")}</div>
              <b>{uz ? `${guard.name.uz} g'olib` : `${guard.name.en} wins this one`}</b>
              <p>{t("Same stage, fresh hearts. The words do not change — you do.")}</p>
              <div className="row">
                <button type="button" className="ar-go" onClick={() => { beginStage(stage); sfx.tap(); }}><Refresh size={14} />{t("Try again")}</button>
                <button type="button" className="btn" onClick={() => { setPhase("road"); sfx.tap(); }}>{t("Leave")}</button>
              </div>
            </div>
          </div>
        )}
        {phase === "won" && (
          <div className="ar-overlay won">
            <div className="ar-card">
              <div className="k">{t("Lesson cleared")}</div>
              <b>{lesson?.title}</b>
              <div className="xp">+{earned} XP</div>
              <p>{t("Hearts left")}: {"♥".repeat(hearts)}{"♡".repeat(HEARTS - hearts)}{hearts === HEARTS ? " · " + t("flawless") : ""}</p>
              <div className="row">
                <button type="button" className="ar-go" onClick={() => { setPhase("road"); setSlug(null); sfx.tap(); }}><Check size={14} />{t("Another lesson")}</button>
                <button type="button" className="btn" onClick={() => { void start(); }}><Refresh size={14} />{t("Again")}</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {game && (
        <div className="ar-panel">
          <div className="ar-kind">
            <b>{uz ? game.title.uz : game.title.en}</b>
            <span>{uz ? KIND[game.type].uz : KIND[game.type].en} · {t("Stage")} {stage + 1}/{games.length}</span>
          </div>
          <Battle key={round} g={game} lang={lang} paused={paused} onHit={onHit} onMiss={onMiss} onDone={onDone} />
        </div>
      )}
    </main>
  );
}

/* Owner only — the same gate as Karaoke and the admin panel. */
export default function Page() { return <Guard><Gate /></Guard>; }

function Gate() {
  const v = useVocab();
  const t = useT();
  if (!v.ready) return <main className="wrap py-8 lg:py-10"><div className="min-h-[50vh] grid place-items-center label">{t("Loading")}…</div></main>;
  if (!v.isOwner()) {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="min-h-[50vh] grid place-items-center text-center">
          <div>
            <div className="eyebrow justify-center"><span className="rule" />{t("Restricted")}</div>
            <h1 className="mt-3 font-display text-[clamp(26px,4vw,38px)] font-semibold tracking-tightest leading-none">{t("Owner only")}</h1>
            <p className="mt-3 text-sm text-ink-3 max-w-[40ch]"><Lock size={14} className="inline mr-1" />{t("The Arena is still being built. It opens only for accounts marked as owners.")}</p>
          </div>
        </div>
      </main>
    );
  }
  return <ArenaPage />;
}
