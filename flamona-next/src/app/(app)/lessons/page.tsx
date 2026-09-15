"use client";
/* ============================================================
   Flamona — Lessons (v5 — Lifelong Learning, gamified).
   Ported from the approved .dc.html design: sticky unit header
   with streak / XP / progress, interactive road (popup start,
   confetti bursts, XP floaters, locked shake, done stamp),
   base + "done" flowing dashed path, ornamented squircle tiles,
   decorative line-art (mountains, domes, sun, birds, bushes)
   filling the open field, more clouds up top, and a big
   ornamented START arch at the bottom.
   ============================================================ */
import React, { useEffect, useMemo, useRef, useState } from "react";
import { K } from "@/lib/keys";
import { useRouter } from "next/navigation";
import { slugify } from "@/lib/lesson-core";
import { sfx } from "@/lib/sfx";
import LevelAsk, { useLevel, type Band } from "@/components/LevelAsk";
import { pullProgress, readStop, setStopAtLeast, clampStop, queueSync, roadForLevel, type RoadKey } from "@/lib/progress";
import { LESSON_INDEX } from "@/lib/lesson-index";
import { readLearn } from "@/lib/learn";
import { useVocab } from "@/lib/store";

type NodeKind = "lesson" | "chest" | "trophy";
interface RoadNode { id: number; kind: NodeKind; label: string; fx: number; y: number }

const ROAD: RoadNode[] = [
  { id: 1,  kind: "lesson", label: "Introduction",   fx:  0.10, y: 0    },
  { id: 2,  kind: "lesson", label: "Articles",       fx: -0.60, y: 195  },
  { id: 3,  kind: "lesson", label: "Plurals",        fx: -0.78, y: 390  },
  { id: 4,  kind: "chest",  label: "Reward",         fx:  0.05, y: 590  },
  { id: 5,  kind: "lesson", label: "Pronouns",       fx:  0.75, y: 780  },
  { id: 6,  kind: "lesson", label: "Past Simple",    fx:  0.15, y: 975  },
  { id: 7,  kind: "trophy", label: "Checkpoint",     fx: -0.55, y: 1180 },
  { id: 8,  kind: "lesson", label: "Questions",      fx: -0.18, y: 1375 },
  { id: 9,  kind: "lesson", label: "Prepositions",   fx:  0.62, y: 1565 },
  { id: 10, kind: "chest",  label: "Reward",         fx: -0.65, y: 1770 },
  { id: 11, kind: "lesson", label: "Future Simple",  fx:  0.05, y: 1960 },
  { id: 12, kind: "trophy", label: "Grammar Cup",    fx:  0.48, y: 2155 },
];

/* AI-drawn transparent decor images filling the open field
   (never clipped: fx kept inside ±0.78) */
/* extra clouds widening the sky to BOTH sides, corner to corner
   (rendered in code — never touches the saved layout) */
const SKY: { l: number; t: number; s: number; o: number; d: number }[] = [
  { l: 2,  t: 210, s: 150, o: .85, d: 2 },
  { l: 8,  t: 120, s: 110, o: .7,  d: 9 },
  { l: 13, t: 300, s: 95,  o: .6,  d: 17 },
  { l: 18, t: 170, s: 130, o: .75, d: 5 },
  { l: 26, t: 250, s: 100, o: .55, d: 13 },
  { l: 74, t: 240, s: 104, o: .55, d: 15 },
  { l: 82, t: 160, s: 128, o: .75, d: 7 },
  { l: 87, t: 290, s: 98,  o: .6,  d: 17 },
  { l: 92, t: 110, s: 112, o: .7,  d: 3 },
  { l: 98, t: 190, s: 150, o: .85, d: 11 },
];

/* ONLY the approved set, placed BIG in the open white areas — one per
   region, nowhere near the buttons */
const DECS: { src: string; fx: number; y: number; s: number; o?: number; r?: number }[] = [
  /* Flamona boyqushi — yo'l cho'qqisida duo qilib kutib turadi */
  { src: "owl-bless.webp",     fx: -0.30, y: 2440, s: 280 },
  { src: "dec-tovoq.webp",     fx:  0.60, y: 270,  s: 300 },
  { src: "dec-garland.webp",   fx: -0.65, y: 720,  s: 280 },
  { src: "dec-mountains.webp", fx:  0.65, y: 1270, s: 330, o: .55 }, /* backdrop behind the camels */
  { src: "dec-camels.webp",    fx:  0.65, y: 1150, s: 310 },
  { src: "dec-birds.webp",     fx:  0.22, y: 1470, s: 160, o: .85 },
  { src: "dec-cotton.webp",    fx: -0.66, y: 1500, s: 240 },
  { src: "dec-tulips2.webp",   fx:  0.65, y: 1880, s: 250 },
  { src: "dec-garland.webp",   fx: -0.66, y: 2120, s: 260 },
];

/* small 1:1 ornament motifs sprinkled near the road — may sit beside or
   under buttons, never on the big pictures */
const MINI_SRC = ["m-qalampir.webp", "m-feruza.webp", "m-star.webp", "m-tulip.webp", "m-anor.webp", "m-paxta.webp", "m-islimi.webp", "m-turunj.webp"];
const MINIS: { i: number; fx: number; y: number; s: number; r?: number }[] = [
  { i: 0, fx:  0.38, y: 30,   s: 54, r: -8  },
  { i: 1, fx: -0.32, y: 230,  s: 48, r: 10  },
  { i: 2, fx: -0.50, y: 300,  s: 44 },
  { i: 3, fx: -0.06, y: 320,  s: 44, r: 14  },
  { i: 4, fx:  0.30, y: 620,  s: 52, r: -12 },
  { i: 5, fx:  0.48, y: 830,  s: 46 },
  { i: 6, fx: -0.12, y: 1010, s: 50, r: 8   },
  { i: 7, fx: -0.28, y: 1140, s: 46, r: -6  },
  { i: 0, fx:  0.08, y: 1250, s: 44, r: 12  },
  { i: 1, fx:  0.06, y: 1425, s: 50 },
  { i: 2, fx:  0.35, y: 1600, s: 46, r: -10 },
  { i: 3, fx: -0.38, y: 1810, s: 50, r: 6   },
  { i: 4, fx:  0.30, y: 2000, s: 46 },
  { i: 5, fx:  0.20, y: 2195, s: 50, r: -8  },
];

const PAD_TOP = 560; /* room for the clouds and the blessing owl at the summit */
const PAD_BOT = 130;
const VBW = 1000;
const SPREAD = 430;
const W1 = [85, -110, 60, -70, 120, -90];
const W2 = [-60, 70, -95, 45, -80, 100];
const GAP = 100;

const MAXY = Math.max(...ROAD.map((n) => n.y));
const H = MAXY + PAD_TOP + PAD_BOT;

interface NodePos { fx: number; y: number }
/* a saved node carries its kind and label too */
interface SavedNode extends NodePos { kind?: NodeKind; label?: string }
const cloneRoad = (): RoadNode[] => ROAD.map((n) => ({ ...n }));
/* normalize any saved node list into full RoadNode[] with sequential ids */
function toRoad(nodes: SavedNode[]): RoadNode[] {
  return nodes.map((n, i) => ({
    id: i + 1,
    kind: n.kind ?? ROAD[i]?.kind ?? "lesson",
    label: n.label ?? ROAD[i]?.label ?? `Lesson ${i + 1}`,
    fx: n.fx,
    y: n.y,
  }));
}

function computePts(pos: NodePos[], h: number) {
  return pos.map((n) => ({
    vx: VBW / 2 + n.fx * SPREAD,
    top: h - PAD_BOT - n.y,
    leftPct: 50 + n.fx * 43,
  }));
}

function computeSegs(pts: { vx: number; top: number }[]) {
  const out: string[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dx = b.vx - a.vx, dy = b.top - a.top;
    const len = Math.hypot(dx, dy) || 1;
    const t = Math.min(GAP / len, 0.32);
    const ax = a.vx + dx * t, ay = a.top + dy * t;
    const bx = b.vx - dx * t, by = b.top - dy * t;
    const sdx = bx - ax, sdy = by - ay;
    const px = -sdy / len, py = sdx / len;
    const w1 = W1[i % 6], w2 = W2[i % 6];
    out.push(`M ${ax.toFixed(1)} ${ay.toFixed(1)} C ${(ax + sdx * 0.3 + px * w1).toFixed(1)} ${(ay + sdy * 0.3 + py * w1).toFixed(1)}, ${(ax + sdx * 0.72 + px * w2).toFixed(1)} ${(ay + sdy * 0.72 + py * w2).toFixed(1)}, ${bx.toFixed(1)} ${by.toFixed(1)}`);
  }
  return out;
}

const swBase = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
function nodeIcon(n: RoadNode, st: string) {
  if (n.kind === "chest") return <svg width={30} height={30} {...swBase}><rect x="3" y="8" width="18" height="12" rx="2" /><path d="M3 12h18" /><path d="M12 10v4" /><path d="M7 8V6a5 5 0 0 1 10 0v2" /></svg>;
  if (n.kind === "trophy") return <svg width={30} height={30} {...swBase}><path d="M8 21h8" /><path d="M12 17v4" /><path d="M7 4h10v5a5 5 0 0 1-10 0z" /><path d="M17 5h3v2a4 4 0 0 1-4 4" /><path d="M7 5H4v2a4 4 0 0 0 4 4" /></svg>;
  if (st === "done") return <svg width={30} height={30} {...swBase} strokeWidth={2.6}><path d="M20 6 9 17l-5-5" /></svg>;
  if (st === "locked") return <svg width={25} height={25} {...swBase} strokeWidth={2}><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>;
  return <svg width={32} height={32} viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></svg>;
}

interface Particle { id: string; cls: string; st: React.CSSProperties; text?: string }

export default function LessonsPage() {
  /* the road follows the learner's level: A1 is the original road, A2 (and
     above, until B1 exists) is the second one. Switching level remounts the
     road, so layout, stops and progress are all read afresh for that road. */
  const lv = useLevel();
  /* the editor can open either road on purpose: /lessons?editor=1&road=a2 */
  const [forced, setForced] = useState<RoadKey | null>(null);
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search);
      if (q.get("editor") === "1") setForced(q.get("road") === "a2" ? "a2" : "a1");
    } catch {}
  }, []);
  if (lv.known === null) return <main className="ls-page wrap py-6 lg:py-8" style={{ "--w": "1020px" } as React.CSSProperties} />;
  const roadKey = forced ?? roadForLevel(lv.level);
  return <LessonsRoad key={roadKey} roadKey={roadKey} lv={lv} />;
}

function LessonsRoad({ roadKey, lv }: { roadKey: RoadKey; lv: ReturnType<typeof useLevel> }) {
  const roadSfx = roadKey === "a2" ? "-a2" : "";
  const { user, state, addXp, ready, isOwner } = useVocab();
  /* the road starts at the Introduction: nothing is done yet, stop 1 is active */
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  /* the real account XP — the chip counts up to it, and finishing a stop
     awards it for good through the store (so Progress sees it too) */
  const [shownXp, setShownXp] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const [popupFor, setPopupFor] = useState<number | null>(null);
  const [parts, setParts] = useState<Particle[]>([]);
  const [shakeId, setShakeId] = useState(0);
  const [lastDone, setLastDone] = useState(0);
  const [pulse, setPulse] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const xpTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  /* node (button) positions — editable in the editor, saved with the layout */
  const [roadNodes, setRoadNodes] = useState<RoadNode[]>(cloneRoad);

  /* ---- saved decor layout: the LIVE page reads it from Supabase storage,
     the editor writes it there ("Saqlash" = publish to the real site) ---- */
  interface LayoutItem { src: string; fx: number; y: number; s: number; r?: number }
  type ViewMode = "desktop" | "mobile";
  const SB_URL = "https://semarhsupmrtsxnckdfp.supabase.co";
  const SB_KEY = "sb_publishable_tmd6LXme2MfL4OcCePB-2g_wpwywFnV";
  const layoutUrl = (m: ViewMode) =>
    `${SB_URL}/storage/v1/object/public/build/lessons-layout${roadSfx}${m === "mobile" ? "-m" : ""}.json`;
  const [layout, setLayout] = useState<LayoutItem[] | null>(null);
  const [layoutReady, setLayoutReady] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>("desktop");

  /* placement editor (/lessons?editor=1): drag, add, delete, replace,
     resize and rotate elements, then save/publish or download JSON */
  interface EdItem { id: number; src: string; leftPct: number; top: number; s: number; r: number }
  const [editor, setEditor] = useState(false);

  /* the editor canvas: the built-in height, or taller if the saved road is longer */
  const [canvasH, setCanvasH] = useState(H);
  /* how tall the canvas has to be for these stops and elements. It is worked
     out first and handed around: converting a saved y into a pixel top with a
     stale height is what used to pile every picture at the very top. */
  const calcCanvas = (nodes: { y: number }[], items?: { y: number; s: number }[]) => {
    let top = Math.max(0, ...nodes.map((n) => n.y)) + 150;
    (items ?? []).forEach((o) => { top = Math.max(top, o.y + o.s / 2); });
    return Math.max(H, Math.round(top + PAD_TOP));
  };
  const fitCanvas = (nodes: { y: number }[], items?: { y: number; s: number }[]) => {
    const h = calcCanvas(nodes, items);
    setCanvasH(h);
    return h;
  };

  /* the LIVE track is only as tall as the content actually placed on it —
     no empty band above the topmost button/decor (phone and desktop differ);
     the editor keeps the full canvas so anything can still be placed high */
  const HV = useMemo(() => {
    if (editor) return canvasH;
    let topY = Math.max(...roadNodes.map((n) => n.y)) + 150;
    (layout ?? []).forEach((o) => { topY = Math.max(topY, o.y + o.s / 2); });
    return Math.round(topY + 40 + PAD_BOT);
  }, [editor, roadNodes, layout, canvasH]);
  const PTS = useMemo(() => computePts(roadNodes, HV), [roadNodes, HV]);
  const SEGS = useMemo(() => computeSegs(PTS), [PTS]);
  const [edItems, setEdItems] = useState<EdItem[]>([]);
  const [selId, setSelId] = useState<number | null>(null);
  const [replaceMode, setReplaceMode] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{ id: number; sx: number; sy: number; oL: number; oT: number; w: number } | null>(null);
  const edIdRef = useRef(0);

  /* every element saved in our base (public/lessons) */
  const ED_ASSETS = [
    "dec-tovoq.webp", "dec-camels.webp", "dec-mountains.webp", "dec-garland.webp",
    "dec-cotton.webp", "dec-tulips2.webp", "dec-birds.webp", "owl-bless.webp",
    "cloud-orn.webp", "grass.webp", "arch.webp",
    "m-qalampir.webp", "m-feruza.webp", "m-star.webp", "m-tulip.webp",
    "m-anor.webp", "m-paxta.webp", "m-islimi.webp", "m-turunj.webp",
    /* 25 new elements */
    "e-temur1.webp", "e-temur2.webp", "e-registan.webp", "e-sherdor.webp", "e-khiva.webp",
    "e-street1.webp", "e-street2.webp", "e-desert1.webp", "e-desert2.webp",
    "e-river.webp", "e-stream.webp", "e-fountain.webp", "e-bridge.webp",
    "e-tol1.webp", "e-tol2.webp", "e-terak.webp", "e-blossom.webp",
    "e-frame1.webp", "e-frame2.webp", "e-corner.webp",
    "e-girih.webp", "e-suzani.webp", "e-border.webp",
    "e-horse.webp", "e-eagle.webp",
    /* 10 picture frames */
    "fr-1.webp", "fr-2.webp", "fr-3.webp", "fr-4.webp", "fr-5.webp",
    "fr-6.webp", "fr-7.webp", "fr-8.webp", "fr-9.webp", "fr-10.webp",
    /* night owl VIDEO + its 3 special frames */
    "owl-night.mp4", "fr-n1.webp", "fr-n2.webp", "fr-n3.webp",
    /* 20 history elements: battles, heroes, scholars */
    "h-battle1.webp", "h-archers.webp", "h-siege.webp", "h-duel.webp", "h-drums.webp",
    "h-army.webp", "h-warrior.webp", "h-banner.webp", "h-jaloliddin.webp", "h-ark.webp",
    "h-armor.webp", "h-bow.webp", "h-khwarizmi.webp", "h-ibnsina.webp", "h-ulugbek.webp",
    "h-bobur.webp", "h-navoiy.webp", "h-throne.webp", "h-coins.webp", "h-armies.webp",
    /* 6 ornament panels */
    "n-girih.webp", "n-rosette.webp", "n-mihrab.webp", "n-arabesque.webp", "n-ikat.webp", "n-bodom.webp",
    /* 10 flower ornaments */
    "g-rose.webp", "g-chinni.webp", "g-iris.webp", "g-qizgaldoq.webp", "g-jasmine.webp",
    "g-peony.webp", "g-daisy.webp", "g-uzum.webp", "g-bugdoy.webp", "g-bodomgul.webp",
    /* 10 atlas fabrics */
    "a-atlas.webp", "a-ikat.webp", "a-suzani.webp", "a-adras.webp", "a-bant.webp",
    "a-parda.webp", "a-dasturxon.webp", "a-taxlam.webp", "a-sharf.webp", "a-qurama.webp",
    /* 20 cultural heritage items */
    "k-beshik.webp", "k-dutor.webp", "k-rubob.webp", "k-doira.webp", "k-gilam.webp",
    "k-xontaxta.webp", "k-sandiq.webp", "k-kumgan.webp", "k-samovar.webp", "k-non.webp",
    "k-tandir.webp", "k-kurpacha.webp", "k-charx.webp", "k-temirchi.webp", "k-chigir.webp",
    "k-chiroq.webp", "k-eshik.webp", "k-panjara.webp", "k-arava.webp", "k-tegirmon.webp",
  ];

  const edStore = useRef<Record<ViewMode, EdItem[] | null>>({ desktop: null, mobile: null });
  const nodeStore = useRef<Record<ViewMode, RoadNode[] | null>>({ desktop: null, mobile: null });
  const nodeDragRef = useRef<{ i: number; sx: number; sy: number; o: NodePos; w: number } | null>(null);
  const [selNode, setSelNode] = useState<number | null>(null); /* index into roadNodes */

  const toEd = (xs: LayoutItem[], h: number): EdItem[] =>
    xs.map((o) => ({ id: edIdRef.current++, src: o.src, leftPct: 50 + o.fx * 43, top: h - PAD_BOT - o.y, s: o.s, r: o.r ?? 0 }));

  /* saved file is either an items array (old) or { nodes, items } */
  const parseSaved = (raw: unknown): { nodes: RoadNode[] | null; items: LayoutItem[] | null } => {
    if (Array.isArray(raw)) return { nodes: null, items: raw.length ? (raw as LayoutItem[]) : null };
    if (raw && typeof raw === "object") {
      const o = raw as { nodes?: unknown; items?: unknown };
      const ok = Array.isArray(o.nodes) && o.nodes.length > 0 &&
        (o.nodes as SavedNode[]).every((n) => typeof n?.fx === "number" && typeof n?.y === "number");
      return {
        nodes: ok ? toRoad(o.nodes as SavedNode[]) : null,
        items: Array.isArray(o.items) && o.items.length ? (o.items as LayoutItem[]) : null,
      };
    }
    return { nodes: null, items: null };
  };

  useEffect(() => {
    /* the layout editor publishes to the live site — owner only */
    const isEd = new URLSearchParams(window.location.search).get("editor") === "1" && isOwner();
    const get = (m: ViewMode) =>
      fetch(`${layoutUrl(m)}?ts=${Date.now()}`, { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : null)).catch(() => null);
    Promise.all([get("desktop"), get("mobile")]).then(([dkRaw, mbRaw]) => {
      const dk = parseSaved(dkRaw), mb = parseSaved(mbRaw);
      if (!isEd) {
        /* LIVE page: phone gets the mobile layout (falls back to desktop) */
        const isPhone = window.innerWidth <= 640;
        const pick = isPhone && (mb.items || mb.nodes) ? mb : dk;
        if (pick.items) setLayout(pick.items);
        if (pick.nodes) setRoadNodes(pick.nodes);
        fitCanvas(pick.nodes ?? cloneRoad(), pick.items ?? undefined);
        setLayoutReady(true);
        return;
      }
      setEditor(true);
      const dkNodes = dk.nodes ?? cloneRoad();
      const mbNodes = mb.nodes ?? dkNodes;
      /* one height for both views, so switching phone/desktop never shifts
         anything, and it is computed before a single item is converted */
      const hEd = Math.max(calcCanvas(dkNodes, dk.items ?? undefined), calcCanvas(mbNodes, mb.items ?? undefined));
      setCanvasH(hEd);
      const defaults = (): EdItem[] => {
        const base: EdItem[] = [];
        DECS.forEach((o) => base.push({ id: edIdRef.current++, src: o.src, leftPct: 50 + o.fx * 43, top: hEd - PAD_BOT - o.y, s: o.s, r: o.r ?? 0 }));
        MINIS.forEach((m2) => base.push({ id: edIdRef.current++, src: MINI_SRC[m2.i], leftPct: 50 + m2.fx * 43, top: hEd - PAD_BOT - m2.y, s: m2.s, r: m2.r ?? 0 }));
        return base;
      };
      edStore.current.desktop = dk.items ? toEd(dk.items, hEd) : defaults();
      edStore.current.mobile = mb.items ? toEd(mb.items, hEd) : null;
      nodeStore.current.desktop = dkNodes;
      nodeStore.current.mobile = mb.nodes;
      setEdItems(edStore.current.desktop);
      setRoadNodes(dkNodes);
      setLayoutReady(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const edSwitchMode = (m: ViewMode) => {
    if (m === viewMode) return;
    edStore.current[viewMode] = edItems;
    nodeStore.current[viewMode] = roadNodes;
    let next = edStore.current[m];
    if (!next) next = edItems.map((it) => ({ ...it, id: edIdRef.current++ })); /* start mobile from desktop copy */
    edStore.current[m] = next;
    const nextNodes = nodeStore.current[m] ?? roadNodes.map((p) => ({ ...p }));
    nodeStore.current[m] = nextNodes;
    setEdItems(next); setRoadNodes(nextNodes);
    setSelId(null); setSelNode(null); setReplaceMode(false); setViewMode(m);
  };

  const nodesToSave = () => roadNodes.map((n) => ({
    kind: n.kind, label: n.label,
    fx: Number(n.fx.toFixed(2)), y: Math.round(n.y),
  }));

  /* add / edit / delete nodes (buttons) in the editor */
  const nodeAdd = (kind: NodeKind) => {
    const tr = trackRef.current; if (!tr) return;
    const rect = tr.getBoundingClientRect();
    const top = Math.max(60, Math.min(canvasH - 60, window.innerHeight / 2 - rect.top));
    const label = kind === "lesson" ? "New lesson" : kind === "chest" ? "Reward" : "Checkpoint";
    setRoadNodes((ns) => {
      const next = ns.concat({ id: ns.length + 1, kind, label, fx: 0, y: canvasH - PAD_BOT - top });
      setSelNode(next.length - 1);
      return next;
    });
  };
  const nodeDelete = (i: number) => {
    setRoadNodes((ns) => ns.filter((_, j) => j !== i).map((n, j) => ({ ...n, id: j + 1 })));
    setSelNode(null);
    setProgress((p) => Math.max(1, Math.min(p, roadNodes.length - 1)));
    setPopupFor(null);
  };
  const nodePatch = (i: number, p: Partial<RoadNode>) =>
    setRoadNodes((ns) => ns.map((n, j) => (j === i ? { ...n, ...p } : n)));

  const edToLayout = (): LayoutItem[] => edItems.map((it) => ({
    src: it.src,
    fx: Number((((it.leftPct - 50) / 43)).toFixed(2)),
    y: Math.round(canvasH - PAD_BOT - it.top),
    s: it.s,
    ...(it.r ? { r: it.r } : {}),
  }));

  const edPublish = async () => {
    try {
      const file = `lessons-layout${roadSfx}${viewMode === "mobile" ? "-m" : ""}.json`;
      const res = await fetch(`${SB_URL}/storage/v1/object/build/${file}`, {
        method: "POST",
        headers: { Authorization: `Bearer ${SB_KEY}`, apikey: SB_KEY, "x-upsert": "true", "Content-Type": "application/json" },
        body: JSON.stringify({ nodes: nodesToSave(), items: edToLayout() }),
      });
      say(res.ok
        ? (viewMode === "mobile" ? "Telefon joylashuvi saqlandi — saytga chiqdi!" : "Kompyuter joylashuvi saqlandi — saytga chiqdi!")
        : "Saqlashda xato — qayta urinib ko'ring.");
    } catch { say("Saqlashda xato — internetni tekshiring."); }
  };

  const edDownload = () => {
    const file = `lessons-layout${roadSfx}${viewMode === "mobile" ? "-m" : ""}.json`;
    const blob = new Blob([JSON.stringify({ nodes: nodesToSave(), items: edToLayout() }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = file;
    a.click();
    URL.revokeObjectURL(a.href);
    say(`${file} yuklab olindi — menga yuboring!`);
  };

  const edAdd = (src: string) => {
    const tr = trackRef.current; if (!tr) return;
    const rect = tr.getBoundingClientRect();
    const top = Math.max(60, Math.min(canvasH - 60, window.innerHeight / 2 - rect.top));
    const it: EdItem = { id: edIdRef.current++, src, leftPct: 50, top, s: src.startsWith("m-") ? 60 : 200, r: 0 };
    setEdItems((xs) => xs.concat(it)); setSelId(it.id);
  };
  const edPatch = (id: number, p: Partial<EdItem>) =>
    setEdItems((xs) => xs.map((x) => (x.id === id ? { ...x, ...p } : x)));
  const edSel = edItems.find((x) => x.id === selId) ?? null;

  /* soft slow-motion reveal on scroll — tracked in React state so re-renders
     never wipe the revealed flag */
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const obRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const ob = new IntersectionObserver((es) => {
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          const rid = (e.target as HTMLElement).dataset.rid;
          if (rid) setRevealed((s) => (s[rid] ? s : { ...s, [rid]: true }));
          ob.unobserve(e.target);
        });
      }, { threshold: 0.12 });
      obRef.current = ob;
      document.querySelectorAll("[data-rid]").forEach((el) => ob.observe(el));
    }, 80);
    return () => { clearTimeout(t); obRef.current?.disconnect(); timers.current.forEach(clearTimeout); if (xpTimer.current) clearInterval(xpTimer.current); };
  }, []);

  /* the saved layout arrives after mount — observe its elements too */
  useEffect(() => {
    if (!layout) return;
    const t = setTimeout(() => {
      const ob = obRef.current;
      if (ob) document.querySelectorAll("[data-rid]:not(.in)").forEach((el) => ob.observe(el));
    }, 120);
    return () => clearTimeout(t);
  }, [layout]);

  const later = (fn: () => void, ms: number) => { const t = setTimeout(fn, ms); timers.current.push(t); };

  const say = (t: string) => { setToast(t); later(() => setToast(null), 2400); };

  const bumpXp = (a: number) => {
    const target = (state.xp || 0) + a; setPulse((p) => p + 1);
    if (xpTimer.current) clearInterval(xpTimer.current);
    xpTimer.current = setInterval(() => {
      setShownXp((s) => {
        if (s >= target) { if (xpTimer.current) clearInterval(xpTimer.current); return target; }
        return Math.min(target, s + Math.max(1, Math.round(a / 14)));
      });
    }, 36);
  };

  const burst = (idx: number) => {
    const p = PTS[idx], t = Date.now(), out: Particle[] = [];
    out.push({ id: `${t}-r`, cls: "ls-ring", st: { left: `${p.leftPct}%`, top: p.top } });
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.5;
      const dist = 62 + Math.random() * 76;
      const dx = Math.cos(ang) * dist, dy = Math.sin(ang) * dist - 34;
      const s = 6 + Math.random() * 5;
      out.push({
        id: `${t}-${i}`, cls: "ls-piece",
        st: {
          left: `${p.leftPct}%`, top: p.top,
          width: s, height: i % 4 === 0 ? s * 2 : s,
          background: ["var(--ink)", "var(--ink-2)", "var(--ink-4)"][i % 3],
          borderRadius: i % 3 === 1 ? "50%" : 2,
          "--dx": `${dx.toFixed(0)}px`, "--dy": `${dy.toFixed(0)}px`,
          "--rot": `${(Math.random() * 520 - 260).toFixed(0)}deg`,
        } as React.CSSProperties,
      });
    }
    setParts((ps) => ps.concat(out));
    later(() => setParts((ps) => ps.filter((c) => !c.id.startsWith(String(t)))), 1050);
  };

  const floatXp = (idx: number, text: string) => {
    const p = PTS[idx], id = `f${Date.now()}`;
    setParts((ps) => ps.concat({ id, cls: "ls-float", text, st: { left: `${p.leftPct}%`, top: p.top - 78 } }));
    later(() => setParts((ps) => ps.filter((f) => f.id !== id)), 1350);
  };

  const complete = (n: RoadNode) => {
    const reward = n.kind === "lesson" ? 20 : n.kind === "chest" ? 40 : 60;
    if (n.kind === "chest") sfx.chest(); else sfx.win();
    setProgress((p) => Math.max(p, n.id)); setLastDone(n.id); setPopupFor(null);
    burst(n.id - 1); addXp(reward); bumpXp(reward); floatXp(n.id - 1, `+${reward} XP`);
    later(() => setLastDone(0), 650);
    if (n.id === roadNodes.length) later(() => say(roadKey === "a2" ? "A2 road complete — B1 opens soon." : "A1 road complete — switch your level to A2 to go on."), 700);
  };

  const tap = (n: RoadNode, st: string) => {
    if (st === "locked") {
      sfx.bad(); setShakeId(n.id); later(() => setShakeId(0), 520);
      say("Complete the previous step to unlock this one.");
      return;
    }
    /* stop 1 of the A1 road is the Introduction: always readable, opens the manifesto */
    if (n.id === 1 && roadKey === "a1") { sfx.tap(); setPopupFor(null); router.push("/intro"); return; }
    /* a finished lesson can always be opened again */
    if (n.kind === "lesson") { sfx.pop(); setPopupFor((v) => (v === n.id ? null : n.id)); return; }
    if (st === "done") { say("Completed — nicely done."); return; }
    complete(n);
  };

  /* progress survives navigation: saved locally, restored on load;
     coming back with "?done=<stop>" (from /intro or /lesson) celebrates that stop once */
  const celebrated = useRef(false);
  /* the stop this device remembers, plus whatever the database has saved */
  /* the road asks the level once, and keeps it as a chip you can tap */
  /* the same level instance the page picked the road with — changing the
     chip changes the road */
  const { level, known, save: saveLevel } = lv;
  const [lang, setLang] = useState<"en" | "uz">("uz");
  useEffect(() => {
    try { const l = localStorage.getItem(K.introLang); if (l === "uz" || l === "en") setLang(l); } catch {}
  }, []);
  const [askLevel, setAskLevel] = useState(false);
  useEffect(() => {
    if (editor || known === null) return;
    if (known) return;
    try { if (localStorage.getItem(K.levelAsked) === "1") return; } catch {}
    const t = setTimeout(() => setAskLevel(true), 700);
    return () => clearTimeout(t);
  }, [known, editor]);

  const [progressReady, setProgressReady] = useState(false);
  useEffect(() => {
    try {
      const saved = readStop(roadKey);
      const intro = roadKey === "a1" && localStorage.getItem(K.introDone) === "1" ? 1 : 0;
      setProgress((p) => Math.max(p, saved, intro));
    } catch {}
    if (user?.id) {
      let alive = true;
      void pullProgress(user.id, roadKey)
        .then((stop) => { if (alive) setProgress((p) => Math.max(p, stop)); })
        .finally(() => { if (alive) setProgressReady(true); });
      return () => { alive = false; };
    }
    if (ready) setProgressReady(true);
  }, [user?.id, ready]);
  /* self-healing: any lesson finished counts, even if the road missed the
     celebration on the way back. The road can never fall behind the work. */
  useEffect(() => {
    if (!roadNodes.length) return;
    try {
      const done = readLearn().lessons;
      let derived = 0;
      roadNodes.forEach((n) => { if (n.kind === "lesson" && done[slugify(n.label)]?.done) derived = Math.max(derived, n.id); });
      if (derived > 0) setProgress((p) => Math.max(p, derived));
    } catch {}
  }, [roadNodes]);
  useEffect(() => {
    if (progress > 0) setStopAtLeast(progress, roadKey);
  }, [progress]);
  /* the A2 road cannot run ahead of the lessons actually finished: the stop
     may sit at most just before the first lesson that is not done yet */
  useEffect(() => {
    if (roadKey !== "a2" || editor || !roadNodes.length || !progressReady || !layoutReady) return;
    try {
      /* only ever against the published road: with the built-in placeholder
         nodes the labels do not resolve and we would wrongly wind the learner
         back to the first stop — and push that zero to the cloud */
      const lessons = roadNodes.filter((n) => n.kind === "lesson");
      if (lessons.length < 20 || !lessons.every((n) => LESSON_INDEX[slugify(n.label)])) return;
      const done = readLearn().lessons;
      const firstUndone = lessons.find((n) => !done[slugify(n.label)]?.done);
      const allowed = firstUndone ? firstUndone.id - 1 : roadNodes.length;
      const fixed = clampStop(allowed, "a2");
      setProgress((p) => Math.min(p, fixed));
    } catch {}
  }, [roadKey, roadNodes, progressReady, layoutReady, editor]);
  /* the XP chip mirrors the account */
  useEffect(() => {
    const real = state.xp || 0;
    /* the chip follows the account: it counts up to a freshly awarded reward,
       but never sits on a number the account does not actually hold */
    setShownXp((v) => (v > real || v === 0 || real - v > 200 ? real : v));
  }, [state.xp]);

  /* the dashboard card reads these two */
  useEffect(() => {
    if (!roadNodes.length) return;
    try {
      localStorage.setItem(K.roadTotal, String(roadNodes.length));
      localStorage.setItem(K.roadNext, roadNodes[progress]?.label ?? "");
      window.dispatchEvent(new CustomEvent("fl-learn"));
    } catch {}
    queueSync();
  }, [roadNodes, progress]);

  /* "/lessons?go=1" — the dashboard's Jump back in. Instead of showing the
     road, it walks straight into the stop the learner is standing on: the
     next unfinished lesson opens at once. A chest or a checkpoint (or a
     road not yet begun) still shows the road itself, scrolled to the stop,
     because those are tapped on the road. */
  const jumped = useRef(false);
  useEffect(() => {
    if (jumped.current || editor || !roadNodes.length || !progressReady || !layoutReady) return;
    let go = false;
    try { go = new URLSearchParams(window.location.search).get("go") === "1"; } catch {}
    if (!go) return;
    jumped.current = true;
    const n = roadNodes[progress];
    if (!n || progress < 1 || n.kind !== "lesson") return;
    router.replace(`/lesson?t=${slugify(n.label)}&stop=${n.id}&road=${roadKey}`);
  }, [roadNodes, progress, progressReady, layoutReady, editor, roadKey, router]);

  /* Open the road where the learner actually stands: the current stop is
     brought into view instead of the very first one at the bottom. It waits
     for the saved progress so a fresh phone lands in the right place too. */
  const homed = useRef(false);
  useEffect(() => {
    if (editor || homed.current || !roadNodes.length || !progressReady || !layoutReady) return;
    /* jump, then jump again once the images have settled the page height —
       one pass alone lands short when the decor is still loading */
    const goTo = () => {
      const tr = trackRef.current;
      const n = roadNodes[Math.min(Math.max(progress, 1), roadNodes.length) - 1];
      if (!tr || !n) return;
      const abs = tr.getBoundingClientRect().top + window.scrollY + (HV - PAD_BOT - n.y);
      const to = Math.max(0, Math.min(document.documentElement.scrollHeight - window.innerHeight,
        abs - window.innerHeight * 0.58));
      window.scrollTo({ top: to, behavior: "auto" });
    };
    const t1 = setTimeout(() => { goTo(); homed.current = true; }, 120);
    const t2 = setTimeout(goTo, 700);
    const t3 = setTimeout(goTo, 1600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [roadNodes, progress, progressReady, layoutReady, editor, HV]);
  /* what the lesson page asked us to celebrate, read once and kept: the URL
     is cleaned straight away so a refresh cannot award it twice */
  const pendingDone = useRef<{ id: number; road: string } | null>(null);
  useEffect(() => {
    if (typeof window === "undefined" || pendingDone.current) return;
    const m = window.location.search.match(/(?:intro=done|done=(\d+))/);
    if (!m) return;
    const road = new URLSearchParams(window.location.search).get("road") || "a1";
    pendingDone.current = { id: m[1] ? Number(m[1]) : 1, road };
    window.history.replaceState(null, "", "/lessons");
  }, []);
  useEffect(() => {
    /* wait for the published road: with the 12 placeholder nodes every stop
       above 12 was missing, so the reward was silently dropped */
    if (celebrated.current || editor || !layoutReady || !roadNodes.length) return;
    const p = pendingDone.current;
    if (!p) return;
    if (p.road !== roadKey) { celebrated.current = true; return; } /* the other road */
    const n = roadNodes[p.id - 1];
    if (!n) { celebrated.current = true; return; }
    celebrated.current = true;
    const t = setTimeout(() => complete(n), 900);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roadNodes, layoutReady, editor]);

  const doneLessons = roadNodes.filter((n) => n.kind === "lesson" && n.id <= progress).length;
  const nextNode = roadNodes[progress] ?? null;
  const doneD = useMemo(() => SEGS.filter((_, i) => i + 2 <= progress).join(" "), [progress, SEGS]);
  const baseD = useMemo(() => SEGS.join(" "), [SEGS]);
  const popupNode = popupFor ? roadNodes[popupFor - 1] ?? null : null;
  const popupPt = popupFor ? PTS[popupFor - 1] : null;
  let lessonNo = 0;
  const lessonNums = roadNodes.map((n) => (n.kind === "lesson" ? ++lessonNo : 0));

  return (
    <main className={`ls-page wrap py-6 lg:py-8 ${editor && viewMode === "mobile" ? "ls-m-preview" : ""}`}
      style={{ "--w": "1020px" } as React.CSSProperties}>
      {/* sticky unit header */}
      <div className="sticky top-[66px] lg:top-[14px] z-40">
        <div className="ls-head">
          <div className="min-w-0">
            <b>Lifelong Learning</b>
            <span className="ls-head-sub">
              {doneLessons} {doneLessons === 1 ? "lesson" : "lessons"} done
              {nextNode ? <> · next: <i>{nextNode.label}</i></> : " · road complete"}
            </span>
          </div>
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <button className="ls-chip ls-lvl" onClick={() => { sfx.tap(); setAskLevel(true); }}
              title={lang === "uz" ? "Darajani o'zgartirish" : "Change your level"}>
              <b>{level || "?"}</b><i>{lang === "uz" ? "daraja" : "level"}</i>
            </button>
            <span className="ls-chip">
              <svg width={13} height={13} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" /></svg>
              <b>{state.streak || 0}</b>
            </span>
            <span className="ls-chip" key={pulse} style={{ animation: pulse ? "lsChip .5s var(--ease)" : undefined }}>
              <svg width={13} height={13} viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" /></svg>
              <b>{shownXp}</b>&nbsp;XP
            </span>
            <span className="flex items-center gap-2 pl-1">
              <span className="ls-meter"><span style={{ width: `${Math.round((progress / roadNodes.length) * 100)}%` }} /></span>
              <span className="ls-meter-n">{progress}/{roadNodes.length}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-[1]">
        <div className="ls-track" ref={trackRef} style={{ height: HV }}>
          <svg className="ls-road" viewBox={`0 0 ${VBW} ${HV}`} preserveAspectRatio="none" aria-hidden>
            <path d={baseD} fill="none" stroke="var(--line-strong)" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 18" />
            {doneD && <path d={doneD} fill="none" stroke="var(--ink)" strokeWidth="5.5" strokeLinecap="round" strokeDasharray="1 18" className="ls-flow" />}
          </svg>

          {/* LIVE decor: whatever was saved from the editor */}
          {!editor && layout?.map((o, i) => o.src.endsWith(".mp4") ? (
            <video key={`L${i}`} data-rid={`L${i}`}
              className={`ls-img ls-vid ls-reveal ${revealed[`L${i}`] ? "in" : ""}`}
              src={`/lessons/${o.src}`} autoPlay muted loop playsInline aria-hidden
              style={{ left: `${50 + o.fx * 43}%`, top: HV - PAD_BOT - o.y, width: o.s,
                "--op": "1",
                transform: `translate(-50%,-50%) rotate(${o.r ?? 0}deg)` } as React.CSSProperties} />
          ) : (
            <span key={`L${i}`} data-rid={`L${i}`}
              className={`ls-img ls-reveal ${revealed[`L${i}`] ? "in" : ""} ${o.src.includes("cloud") ? "ls-driftimg" : ""}`} aria-hidden
              style={{ left: `${50 + o.fx * 43}%`, top: HV - PAD_BOT - o.y, width: o.s, height: o.s,
                "--op": ".9",
                animationDelay: o.src.includes("cloud") ? `-${(i * 11) % 80}s` : undefined,
                transform: `translate(-50%,-50%) rotate(${o.r ?? 0}deg)`,
                backgroundImage: `url('/lessons/${o.src}')` } as React.CSSProperties} />
          ))}

          {/* editor items (/lessons?editor=1) */}
          {editor && edItems.map((it) => (
            <div key={it.id} className={`ls-ed ${selId === it.id ? "sel" : ""}`}
              style={{ left: `${it.leftPct}%`, top: it.top, width: it.s, height: it.s }}
              onPointerDown={(e) => {
                e.preventDefault();
                setSelId(it.id); setSelNode(null);
                const tr = trackRef.current; if (!tr) return;
                dragRef.current = { id: it.id, sx: e.clientX, sy: e.clientY, oL: it.leftPct, oT: it.top, w: tr.getBoundingClientRect().width };
                (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              }}
              onPointerMove={(e) => {
                const d = dragRef.current; if (!d || d.id !== it.id) return;
                const dl = ((e.clientX - d.sx) / d.w) * 100;
                const dt = e.clientY - d.sy;
                setEdItems((xs) => xs.map((x) => x.id === it.id ? { ...x, leftPct: d.oL + dl, top: d.oT + dt } : x));
              }}
              onPointerUp={() => { dragRef.current = null; }}>
              {it.src.endsWith(".mp4") ? (
                <video className="ls-ed-img" src={`/lessons/${it.src}`} autoPlay muted loop playsInline
                  style={{ transform: `rotate(${it.r}deg)` }} />
              ) : (
                <span className="ls-ed-img" style={{ backgroundImage: `url('/lessons/${it.src}')`, transform: `rotate(${it.r}deg)` }} />
              )}
              <b>{it.src.replace(".webp", "")} · fx {(((it.leftPct - 50) / 43)).toFixed(2)} · y {Math.round(canvasH - PAD_BOT - it.top)} · {it.s}px{it.r ? ` · ${it.r}°` : ""}</b>
            </div>
          ))}
          {roadNodes.map((n, i) => {
            const st = n.id <= progress ? "done" : n.id === progress + 1 ? "active" : "locked";
            const big = n.kind !== "lesson";
            const cls = [
              "ls-node", `ls-${st}`, big ? "ls-big" : "",
              lastDone === n.id ? "ls-stamp" : "",
              shakeId === n.id ? "ls-shake" : "",
            ].join(" ");
            return (
              <div key={n.id} data-rid={editor ? undefined : `n${n.id}`}
                className={editor
                  ? `ls-stop ls-ed-node ${selNode === i ? "sel" : ""}`
                  : `ls-stop ls-reveal ${revealed[`n${n.id}`] ? "in" : ""}`}
                style={{ left: `${PTS[i].leftPct}%`, top: PTS[i].top, zIndex: st === "active" ? 7 : 4 }}
                onPointerDown={editor ? (e) => {
                  e.preventDefault();
                  const tr = trackRef.current; if (!tr) return;
                  setSelNode(i); setSelId(null);
                  nodeDragRef.current = { i, sx: e.clientX, sy: e.clientY, o: { fx: roadNodes[i].fx, y: roadNodes[i].y }, w: tr.getBoundingClientRect().width };
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                } : undefined}
                onPointerMove={editor ? (e) => {
                  const d = nodeDragRef.current; if (!d || d.i !== i) return;
                  const dfx = (((e.clientX - d.sx) / d.w) * 100) / 43;
                  const dy = -(e.clientY - d.sy);
                  setRoadNodes((ps) => ps.map((p, j) => (j === i ? { ...p, fx: d.o.fx + dfx, y: d.o.y + dy } : p)));
                } : undefined}
                onPointerUp={editor ? () => { nodeDragRef.current = null; } : undefined}>
                {st === "active" && popupFor !== n.id && (
                  <span className="ls-start">{n.kind === "lesson" ? "START" : n.kind === "chest" ? "OPEN" : "CLAIM"}</span>
                )}
                <button className={cls} onClick={() => { if (!editor) tap(n, st); }} aria-label={n.label}>
                  <span className="ls-art" aria-hidden />
                  <span className="ls-face">{nodeIcon(n, st)}</span>
                </button>
                <span className={`ls-lbl ${st === "locked" ? "dim" : ""}`}>{n.label}</span>
              </div>
            );
          })}

          {/* confetti / rings / xp floaters */}
          {parts.map((p) => (
            p.cls === "ls-float"
              ? <span key={p.id} className="ls-float" style={p.st}>{p.text}</span>
              : <span key={p.id} className={p.cls} style={p.st} aria-hidden />
          ))}

          {/* start-lesson popup */}
          {popupNode && popupPt && (
            <div className="ls-pop" style={(() => {
              /* keep the card fully on screen: clamp by real track width in px */
              const tw = trackRef.current?.clientWidth ?? 900;
              const half = Math.min(46, ((236 / 2 + 14) / tw) * 100);
              return { left: `${Math.min(100 - half, Math.max(half, popupPt.leftPct))}%`, top: popupPt.top - 66 };
            })()}>
              <div className="ls-pop-card">
                <span className="ls-pop-k">Lesson {lessonNums[popupNode.id - 1]} · Grammar{popupNode.id <= progress ? " · ✓ done" : " · +20 XP"}</span>
                <b>{popupNode.label}</b>
                {!LESSON_INDEX[slugify(popupNode.label)] ? (
                  <button className="ls-pop-go" disabled style={{ opacity: .55, cursor: "default" }}>{lang === "uz" ? "Tez orada · dars yozilmoqda" : "Coming soon · being written"}</button>
                ) : (
                <button className="ls-pop-go" onClick={() => { setPopupFor(null); router.push(`/lesson?t=${slugify(popupNode.label)}&stop=${popupNode.id}&road=${roadKey}`); }}>{popupNode.id <= progress ? "Open again" : "Start · +20 XP"}</button>
                )}
                <span className="ls-pop-tail" />
              </div>
            </div>
          )}

          {/* sky fade — starts at the very top of the page, corner to corner */}
          <div className="ls-fog" aria-hidden />

          {/* clouds widened to both sides */}
          <div className="ls-sky" aria-hidden>
            {SKY.map((c, i) => (
              <span key={i} className="ls-bcloud"
                style={{ left: `${c.l}%`, top: c.t, width: c.s, height: c.s * 0.62,
                  opacity: c.o, animationDelay: `-${c.d}s` } as React.CSSProperties} />
            ))}
          </div>
        </div>

        {/* flower meadow at the very bottom — edge to edge */}
        <div className="ls-grass" aria-hidden />
      </div>

      {editor && (
        <>
          {/* top control bar — clean single row under the header */}
          <div className="ls-ed-top">
            <button className={roadKey === "a1" ? "on" : ""} onClick={() => { window.location.href = "/lessons?editor=1&road=a1"; }}>A1 yo'li</button>
            <button className={roadKey === "a2" ? "on" : ""} onClick={() => { window.location.href = "/lessons?editor=1&road=a2"; }}>A2 yo'li</button>
            <span className="ls-ed-sep" />
            <button className={viewMode === "desktop" ? "on" : ""} onClick={() => edSwitchMode("desktop")}>🖥 Kompyuter</button>
            <button className={viewMode === "mobile" ? "on" : ""} onClick={() => edSwitchMode("mobile")}>📱 Telefon</button>
            <span className="ls-ed-sep" />
            <button onClick={() => nodeAdd("lesson")}>+ Dars</button>
            <button onClick={() => nodeAdd("chest")}>+ Sovg'a</button>
            <button onClick={() => nodeAdd("trophy")}>+ Kubok</button>
            <span className="ls-ed-sep" />
            <button className="primary" onClick={edPublish}>💾 Saqlash</button>
            <button onClick={edDownload}>JSON</button>
            <button onClick={() => navigator.clipboard.writeText(JSON.stringify({ nodes: nodesToSave(), items: edToLayout() }, null, 2)).then(() => say("Joylashuv nusxalandi!"))}>Nusxalash</button>
          </div>

          {/* element palette (right side) */}
          <div className="ls-ed-pal">
            <span className="ls-ed-pal-t">{replaceMode ? "Almashtirish: yangi rasmni tanlang" : "Element qo'shish"}</span>
            <div className="ls-ed-pal-g">
              {ED_ASSETS.map((a) => (
                <button key={a} className="ls-ed-th" title={a}
                  onClick={() => {
                    if (replaceMode && selId != null) { edPatch(selId, { src: a }); setReplaceMode(false); }
                    else edAdd(a);
                  }}>
                  <span style={{ backgroundImage: `url('/lessons/${a.endsWith(".mp4") ? a.replace(".mp4", ".webp") : a}')` }} />
                </button>
              ))}
            </div>
          </div>

          {/* selected element toolbar */}
          {/* selected NODE toolbar: rename, change kind, delete */}
          {selNode != null && roadNodes[selNode] && !edSel && (
            <div className="ls-ed-bar">
              <input className="ls-ed-inp" value={roadNodes[selNode].label}
                onChange={(e) => nodePatch(selNode, { label: e.target.value })} />
              {(["lesson", "chest", "trophy"] as NodeKind[]).map((k) => (
                <button key={k} className={roadNodes[selNode].kind === k ? "on" : ""}
                  onClick={() => nodePatch(selNode, { kind: k })}>
                  {k === "lesson" ? "Dars" : k === "chest" ? "Sovg'a" : "Kubok"}
                </button>
              ))}
              <button className="danger" onClick={() => nodeDelete(selNode)}>O'chirish</button>
              <button onClick={() => setSelNode(null)}>✕</button>
            </div>
          )}

          {edSel && (
            <div className="ls-ed-bar">
              <button onClick={() => edPatch(edSel.id, { s: Math.round(edSel.s * 1.1) })}>Katta +</button>
              <button onClick={() => edPatch(edSel.id, { s: Math.max(24, Math.round(edSel.s * 0.9)) })}>Kichik −</button>
              <button onClick={() => edPatch(edSel.id, { r: edSel.r - 15 })}>⟲ 15°</button>
              <button onClick={() => edPatch(edSel.id, { r: edSel.r + 15 })}>⟳ 15°</button>
              <button onClick={() => setReplaceMode((v) => !v)} className={replaceMode ? "on" : ""}>Almashtirish</button>
              <button className="danger" onClick={() => { setEdItems((xs) => xs.filter((x) => x.id !== edSel.id)); setSelId(null); setReplaceMode(false); }}>O'chirish</button>
              <button onClick={() => { setSelId(null); setReplaceMode(false); }}>✕</button>
            </div>
          )}

        </>
      )}

      {toast && <div className="ls-toast">{toast}</div>}

      <style>{`
        .ls-page { position: relative; }

        /* placement editor */
        .ls-ed { position: absolute; transform: translate(-50%,-50%); z-index: 30; cursor: grab;
          touch-action: none; border: 1.5px dashed var(--ink-4); border-radius: 10px; }
        .ls-ed:active { cursor: grabbing; border-color: var(--ink); }
        .ls-ed-img { position: absolute; inset: 0; pointer-events: none;
          background-size: contain; background-position: center; background-repeat: no-repeat; opacity: .9; }
        video.ls-ed-img { width: 100%; height: 100%; object-fit: contain; }
        .ls-vid { height: auto !important; }
        .dark video.ls-img.in, .dark video.ls-ed-img { filter: none; opacity: 1 !important; }
        .ls-ed-node .ls-node { outline: 2px dashed var(--ink-4); outline-offset: 6px; cursor: grab; }
        .ls-ed-node:active .ls-node { cursor: grabbing; }
        .ls-ed-node.sel .ls-node { outline: 2.5px solid var(--ink); }
        .ls-ed-inp { border: 1.5px solid var(--line); background: var(--paper); color: var(--ink);
          border-radius: 9px; padding: 8px 11px; font-family: var(--font-sans); font-size: 12.5px;
          font-weight: 600; width: 150px; }
        .ls-ed-inp:focus { border-color: var(--ink); outline: none; }
        .ls-ed b { position: absolute; left: 50%; bottom: -22px; transform: translateX(-50%);
          white-space: nowrap; font-family: var(--font-mono); font-size: 9.5px; font-weight: 600;
          background: var(--ink); color: var(--inv); border-radius: 6px; padding: 2px 7px; pointer-events: none; }
        .ls-ed.sel { border: 2px solid var(--ink); z-index: 32; }
        /* top control bar: one tidy centered row under the sticky header */
        .ls-ed-top { position: fixed; top: 86px; left: 50%; transform: translateX(-50%); z-index: 75;
          display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: center;
          max-width: min(94vw, 860px);
          background: var(--surface); border: 1.5px solid var(--line-strong); border-radius: 14px;
          padding: 7px 9px; box-shadow: var(--shadow-lg); }
        .ls-ed-top button { border: 1.5px solid var(--line); background: var(--paper); color: var(--ink-2);
          border-radius: 9px; padding: 7px 11px; font-family: var(--font-sans); font-size: 12.5px;
          font-weight: 600; cursor: pointer; transition: all .15s; white-space: nowrap; }
        .ls-ed-top button:hover { border-color: var(--ink); color: var(--ink); }
        .ls-ed-top button.on, .ls-ed-top button.primary { background: var(--ink); color: var(--inv); border-color: var(--ink); }
        .ls-ed-sep { width: 1.5px; height: 22px; background: var(--line-strong); border-radius: 2px; }

        /* phone preview: the field narrows to a 390px phone frame and the
           buttons take their real mobile sizes */
        .ls-m-preview .ls-track { max-width: 390px; outline: 2px dashed var(--line-strong);
          outline-offset: 14px; border-radius: 10px; }
        .ls-m-preview .ls-node { width: 106px; height: 106px; border-radius: 26px; }
        .ls-m-preview .ls-node .ls-art { border-radius: 23px; }
        .ls-m-preview .ls-big { width: 114px; height: 114px; border-radius: 28px; }
        .ls-m-preview .ls-big .ls-art { border-radius: 25px; }

        .ls-ed-pal { position: fixed; right: 18px; top: 150px; bottom: 24px; width: 196px; z-index: 70;
          background: var(--surface); border: 1.5px solid var(--line-strong); border-radius: 14px;
          padding: 10px; display: flex; flex-direction: column; gap: 8px; box-shadow: var(--shadow-lg); }
        .ls-ed-pal-t { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em;
          text-transform: uppercase; color: var(--ink-3); font-weight: 600; padding: 2px 2px 0; }
        .ls-ed-pal-g { flex: 1; overflow-y: auto; display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }
        .ls-ed-th { position: relative; aspect-ratio: 1; border: 1.5px solid var(--line);
          border-radius: 10px; background: var(--paper); cursor: pointer; padding: 0;
          transition: border-color .15s, transform .15s; }
        .ls-ed-th:hover { border-color: var(--ink); transform: translateY(-1px); }
        .ls-ed-th span { position: absolute; inset: 6px; background-size: contain;
          background-position: center; background-repeat: no-repeat; pointer-events: none; }

        .ls-ed-bar { position: fixed; bottom: 24px; left: 50%; transform: translateX(-50%); z-index: 70;
          display: flex; gap: 6px; background: var(--surface); border: 1.5px solid var(--line-strong);
          border-radius: 14px; padding: 8px; box-shadow: var(--shadow-lg); flex-wrap: wrap; justify-content: center; }
        .ls-ed-bar button { border: 1.5px solid var(--line); background: var(--paper); color: var(--ink-2);
          border-radius: 9px; padding: 8px 11px; font-family: var(--font-sans); font-size: 12.5px;
          font-weight: 600; cursor: pointer; transition: all .15s; white-space: nowrap; }
        .ls-ed-bar button:hover { border-color: var(--ink); color: var(--ink); }
        .ls-ed-bar button.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
        .ls-ed-bar button.danger { color: var(--bad, #b3261e); }

        .ls-grass { position: relative; z-index: 2; height: 140px;
          margin: 6px calc(50% - 50vw) -32px; width: 100vw;
          background: url('/lessons/grass.webp') bottom center / auto 100% repeat-x; }
        .dark .ls-grass { filter: invert(1); opacity: .55; }

        .ls-head { display:flex; align-items:center; justify-content:space-between; gap:14px;
          background: var(--ink); color: var(--inv); border-radius: 18px; padding: 14px 20px;
          box-shadow: 0 6px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)), var(--shadow-md); }
        .ls-head-k { display:block; font-family: var(--font-mono); font-size: 9.5px;
          letter-spacing: .16em; text-transform: uppercase; opacity: .7; margin-bottom: 3px; }
        .ls-head b { font-family: var(--font-display); font-size: 20px; font-weight: 700; letter-spacing: -.02em; display: block; }
        .ls-head-sub { display: block; margin-top: 3px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .04em; opacity: .72;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .ls-head-sub i { font-style: normal; text-decoration: underline; text-underline-offset: 2px; }
        /* drawn from the header's own text colour, so it reads in both themes */
        .ls-lvl { cursor: pointer; gap: 5px; color: currentColor; background: transparent; border: 1.5px solid currentColor; }
        .ls-lvl b, .ls-lvl i { color: currentColor; opacity: 1; }
        .ls-lvl i { opacity: .72; }
        .ls-lvl:hover { background: color-mix(in srgb, currentColor 14%, transparent); }
        .ls-lvl b { font-family: var(--font-display); font-weight: 700; }
        .ls-lvl i { font-style: normal; font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; opacity: .7; }
        .ls-chip { display:inline-flex; align-items:center; gap:6px; font-family: var(--font-mono); font-size: 11px;
          padding: 6px 11px; border-radius: 100px; border: 1px solid color-mix(in srgb, var(--inv) 28%, transparent);
          background: color-mix(in srgb, var(--inv) 10%, transparent); }
        .ls-chip b { font-weight: 500; }
        @keyframes lsChip { 0% { transform: scale(1); } 40% { transform: scale(1.12); } 100% { transform: scale(1); } }
        .ls-meter { width: 86px; height: 6px; border-radius: 100px; overflow: hidden; display:block;
          background: color-mix(in srgb, var(--inv) 18%, transparent); }
        .ls-meter span { display:block; height: 100%; background: var(--inv); border-radius: 100px; transition: width .6s var(--ease); }
        .ls-meter-n { font-family: var(--font-mono); font-size: 11px; opacity: .85; }

        .ls-track { position: relative; margin: 24px auto 0; max-width: 900px; }
        .ls-road { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .88; }
        .ls-flow { animation: lsFlow 2.2s linear infinite; }
        @keyframes lsFlow { to { stroke-dashoffset: -19; } }

        .ls-img { position: absolute; z-index: 0; pointer-events: none;
          background-size: contain; background-position: center; background-repeat: no-repeat;
          opacity: 0; translate: 0 30px;
          transition: opacity 1.5s var(--ease), translate 1.5s var(--ease); }
        .ls-img.in { opacity: var(--op, .9); translate: 0 0; }
        .dark .ls-img.in { filter: invert(1); opacity: calc(var(--op, .9) * .5); }
        /* saved clouds glide slowly from one side of the page to the other */
        .ls-img.in.ls-driftimg { animation: lsTravel 90s ease-in-out infinite alternate; will-change: translate; }
        @keyframes lsTravel { from { translate: -34vw 0; } to { translate: 34vw 0; } }
        .ls-mini { z-index: 1; }

        .ls-fog { position: absolute; top: -160px; left: calc(50% - 50vw); width: 100vw; height: 460px; z-index: 5; pointer-events: none;
          background: linear-gradient(to bottom, var(--paper) 0%, var(--paper) 38%,
            color-mix(in srgb, var(--paper) 62%, transparent) 69%, transparent 100%); }
        /* side clouds: full viewport width, same layer as the saved decor */
        .ls-sky { position: absolute; top: -160px; left: calc(50% - 50vw); width: 100vw; height: 560px;
          z-index: 1; pointer-events: none; overflow: hidden; }
        .ls-bcloud { position: absolute; transform: translate(-50%,-50%);
          background: url('/lessons/cloud-orn.webp') center / contain no-repeat;
          animation: lsSway 55s ease-in-out infinite alternate; will-change: translate; }
        .dark .ls-bcloud { filter: invert(1); }
        @keyframes lsSway { from { translate: -9vw 0; } to { translate: 9vw 0; } }
        .ls-cloud { position: absolute; animation: lsDrift 10s ease-in-out infinite;
          background: url('/lessons/cloud-orn.webp') center / contain no-repeat; }
        .dark .ls-cloud { filter: invert(1); }
        @keyframes lsDrift { 0%,100% { transform: translateX(0); } 50% { transform: translateX(18px); } }

        .ls-stop { position: absolute; transform: translate(-50%, -50%); display: flex; flex-direction: column;
          align-items: center; gap: 8px; }
        .ls-stop.ls-reveal { opacity: 0; transform: translate(-50%,-50%) translateY(34px) scale(.9);
          transition: opacity .85s var(--ease), transform .85s var(--ease); }
        .ls-stop.ls-reveal.in { opacity: 1; transform: translate(-50%,-50%); }

        .ls-node { position: relative; width: 132px; height: 132px; border-radius: 32px;
          border: 2.5px solid var(--line-strong); cursor: pointer; padding: 0;
          display: grid; place-items: center; transition: transform .15s var(--ease), box-shadow .15s var(--ease);
          overflow: visible; }
        .ls-big { width: 142px; height: 142px; border-radius: 36px; }
        .ls-face { position: relative; z-index: 3; display: grid; place-items: center;
          width: 58px; height: 58px; border-radius: 50%; }
        .ls-art { position: absolute; inset: 0; border-radius: 29px; z-index: 1; pointer-events: none;
          background-size: cover; background-position: center; }
        .ls-big .ls-art { border-radius: 33px; }

        .ls-active { background: var(--ink); color: var(--inv);
          border-color: color-mix(in srgb, var(--ink) 62%, var(--inv));
          --aura: color-mix(in srgb, var(--ink) 60%, var(--paper));
          box-shadow: 0 9px 0 var(--aura), 0 12px 26px rgba(0,0,0,.22);
          animation: lsPop .55s var(--ease) both, lsAura 2.4s var(--ease) .55s infinite; }
        .ls-active .ls-art { background-image: url('/lessons/tile-dark.webp'); opacity: .95; }
        .ls-active .ls-face { background: radial-gradient(circle, var(--ink) 58%, transparent 74%); }
        .ls-active:hover { transform: translateY(-3px); }
        .ls-active:active { transform: translateY(6px);
          box-shadow: 0 3px 0 var(--aura), 0 4px 10px rgba(0,0,0,.16); animation: none; }
        @keyframes lsPop { 0% { opacity: 0; transform: scale(.5); } 60% { opacity: 1; transform: scale(1.09); } 100% { opacity: 1; transform: scale(1); } }
        @keyframes lsAura {
          0%   { box-shadow: 0 9px 0 var(--aura), 0 12px 26px rgba(0,0,0,.22), 0 0 0 0 color-mix(in srgb, var(--ink) 26%, transparent), 0 0 0 0 color-mix(in srgb, var(--inv) 55%, transparent); }
          55%  { box-shadow: 0 9px 0 var(--aura), 0 12px 26px rgba(0,0,0,.22), 0 0 0 13px color-mix(in srgb, var(--ink) 9%, transparent), 0 0 0 6px color-mix(in srgb, var(--inv) 38%, transparent); }
          100% { box-shadow: 0 9px 0 var(--aura), 0 12px 26px rgba(0,0,0,.22), 0 0 0 24px transparent, 0 0 0 12px transparent; }
        }

        .ls-done { background: var(--surface); color: var(--ink); border-color: var(--ink);
          box-shadow: 0 8px 0 var(--ink); }
        .ls-done .ls-art { background-image: url('/lessons/tile-light.webp'); opacity: .9; }
        .ls-done .ls-face { background: radial-gradient(circle, var(--surface) 58%, transparent 74%); }
        .ls-done:hover { transform: translateY(-3px); }
        .ls-done:active { transform: translateY(5px); box-shadow: 0 3px 0 var(--ink); }
        .ls-stamp { animation: lsStamp .55s var(--ease); }
        @keyframes lsStamp { 0% { transform: scale(1); } 35% { transform: scale(1.15) rotate(-2deg); } 70% { transform: scale(.96); } 100% { transform: scale(1); } }

        .ls-locked { background: var(--paper-3); color: var(--ink-4);
          box-shadow: 0 8px 0 var(--line-strong); cursor: not-allowed; }
        .ls-locked .ls-art { background-image: url('/lessons/tile-light.webp'); opacity: .25; filter: grayscale(1); }
        .ls-locked:active { transform: translateY(4px); box-shadow: 0 4px 0 var(--line-strong); }
        .ls-shake { animation: lsShake .45s var(--ease); }
        @keyframes lsShake { 0%,100% { transform: translateX(0); } 20% { transform: translateX(-7px) rotate(-2deg); } 40% { transform: translateX(6px) rotate(2deg); } 60% { transform: translateX(-4px); } 80% { transform: translateX(3px); } }

        .ls-lbl { position: relative; z-index: 2; font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em;
          text-transform: uppercase; color: var(--ink-2); font-weight: 600;
          background: color-mix(in srgb, var(--paper) 82%, transparent); padding: 2px 8px; border-radius: 7px; }
        .ls-lbl.dim { color: var(--ink-4); }

        .ls-start { position: absolute; top: -40px; left: 50%; transform: translateX(-50%); z-index: 8;
          background: var(--surface); color: var(--ink); border: 2px solid var(--ink); border-radius: 10px;
          font-family: var(--font-mono); font-size: 10.5px; font-weight: 700; letter-spacing: .14em;
          padding: 5px 12px; white-space: nowrap; animation: lsBob 1.4s ease-in-out infinite; }
        .ls-start::after { content:''; position:absolute; left:50%; bottom:-6px; transform: translateX(-50%) rotate(45deg);
          width: 9px; height: 9px; background: var(--surface); border-right: 2px solid var(--ink); border-bottom: 2px solid var(--ink); }
        @keyframes lsBob { 0%,100% { transform: translateX(-50%) translateY(0); } 50% { transform: translateX(-50%) translateY(-6px); } }

        .ls-ring { position: absolute; width: 130px; height: 130px; border: 3px solid var(--ink); border-radius: 50%;
          z-index: 25; pointer-events: none; animation: lsRing .65s var(--ease) forwards; }
        @keyframes lsRing { 0% { opacity: .85; transform: translate(-50%,-50%) scale(.12); } 100% { opacity: 0; transform: translate(-50%,-50%) scale(1.15); } }
        .ls-piece { position: absolute; z-index: 25; pointer-events: none;
          animation: lsBurst .9s cubic-bezier(.2,.7,.3,1) forwards; }
        @keyframes lsBurst { 0% { opacity: 1; transform: translate(-50%,-50%) rotate(0deg) scale(1); } 70% { opacity: 1; }
          100% { opacity: 0; transform: translate(calc(-50% + var(--dx, 0px)), calc(-50% + var(--dy, -60px))) rotate(var(--rot, 180deg)) scale(.4); } }
        .ls-float { position: absolute; transform: translate(-50%,-50%); z-index: 26; pointer-events: none;
          font-family: var(--font-mono); font-size: 13px; font-weight: 500; letter-spacing: .08em;
          background: var(--ink); color: var(--inv); padding: 5px 12px; border-radius: 100px;
          box-shadow: var(--shadow-md); animation: lsFloatUp 1.25s var(--ease) forwards; }
        @keyframes lsFloatUp { 0% { opacity: 0; transform: translate(-50%,-30%) scale(.7); }
          18% { opacity: 1; transform: translate(-50%,-50%) scale(1); }
          100% { opacity: 0; transform: translate(-50%,-50%) translateY(-80px); } }

        .ls-pop { position: absolute; transform: translate(-50%,-100%); z-index: 30; }
        .ls-pop-card { position: relative; background: var(--surface); border: 2px solid var(--ink); border-radius: 16px;
          padding: 16px 16px 14px; width: 236px; box-shadow: 0 6px 0 var(--ink), var(--shadow-lg);
          animation: lsCard .32s var(--ease) both; transform-origin: 50% 100%; }
        @keyframes lsCard { from { opacity: 0; transform: scale(.82) translateY(10px); } to { opacity: 1; transform: none; } }
        .ls-pop-k { display:block; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .15em;
          text-transform: uppercase; color: var(--ink-3); margin-bottom: 5px; }
        .ls-pop-card b { display:block; font-family: var(--font-display); font-size: 20px; font-weight: 700;
          letter-spacing: -.02em; margin-bottom: 12px; }
        .ls-pop-go { display:flex; width: 100%; align-items:center; justify-content:center; gap:8px;
          background: var(--ink); color: var(--inv); border: none; border-radius: 12px; padding: 12px 16px;
          font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer;
          box-shadow: 0 4px 0 color-mix(in srgb, var(--ink) 55%, var(--paper));
          transition: transform .12s var(--ease), box-shadow .12s var(--ease); }
        .ls-pop-go:hover { transform: translateY(-1px); }
        .ls-pop-go:active { transform: translateY(3px); box-shadow: 0 1px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); }
        .ls-pop-tail { position: absolute; left: 50%; bottom: -8px; transform: translateX(-50%) rotate(45deg);
          width: 12px; height: 12px; background: var(--surface);
          border-right: 2px solid var(--ink); border-bottom: 2px solid var(--ink); }

        .ls-arch { position: relative; margin: 34px auto 26px; width: min(460px, 86%); height: 132px;
          border-radius: 260px 260px 30px 30px; background: #101012; color: #FAFAFB; overflow: hidden;
          border: 2px solid rgba(255,255,255,.30);
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 3px; cursor: pointer;
          box-shadow: 0 10px 0 rgba(255,255,255,.10), 0 18px 44px rgba(11,11,12,.28);
          transition: transform .2s var(--ease), box-shadow .2s var(--ease); }
        .ls-arch:hover { transform: translateY(-5px);
          box-shadow: 0 14px 0 rgba(255,255,255,.10), 0 26px 54px rgba(11,11,12,.34); }
        .ls-arch:active { transform: translateY(0) scale(.985); }
        .dark .ls-arch { border-color: rgba(255,255,255,.42);
          box-shadow: 0 10px 0 rgba(255,255,255,.14), 0 0 44px rgba(255,255,255,.10); }
        .ls-arch-art { position: absolute; inset: 0; z-index: 0; pointer-events: none;
          background: url('/lessons/arch.webp') center top / cover no-repeat; opacity: .96; }
        /* the image's edge curls into the button's rounded frame; bottom closes with a soft vignette */
        .ls-arch-fade { position: absolute; inset: 0; z-index: 0; pointer-events: none;
          border-radius: inherit;
          background: linear-gradient(to bottom, transparent 46%, rgba(0,0,0,.62) 96%),
            radial-gradient(120% 90% at 50% 0%, transparent 62%, rgba(0,0,0,.38));
          box-shadow: inset 0 0 0 6px rgba(255,255,255,.06), inset 0 -10px 26px rgba(0,0,0,.55); }
        .ls-arch-bar { position: relative; z-index: 1; width: 34px; height: 4px; border-radius: 100px;
          background: rgba(255,255,255,.36); margin-bottom: 6px; }
        .ls-arch-k { position: relative; z-index: 1; font-family: var(--font-mono); font-size: 9.5px;
          letter-spacing: .2em; text-transform: uppercase; opacity: .8; }
        .ls-arch b { position: relative; z-index: 1; font-family: var(--font-display); font-size: 31px;
          font-weight: 700; letter-spacing: .05em; line-height: 1; color: #FFFFFF;
          text-shadow: 0 2px 14px rgba(0,0,0,.65); }

        .ls-toast { position: fixed; bottom: 26px; left: 50%; transform: translateX(-50%); z-index: 60;
          background: var(--ink); color: var(--inv); border-radius: 12px; padding: 11px 18px;
          font-size: 13.5px; font-weight: 500; box-shadow: var(--shadow-lg); animation: lsToast .3s var(--ease) both;
          white-space: nowrap; }
        @keyframes lsToast { from { opacity: 0; transform: translateX(-50%) translateY(12px); } to { opacity: 1; transform: translateX(-50%); } }

        @media (max-width: 640px) {
          .ls-node { width: 106px; height: 106px; border-radius: 26px; }
          .ls-node .ls-art { border-radius: 23px; }
          .ls-big { width: 114px; height: 114px; border-radius: 28px; }
          .ls-big .ls-art { border-radius: 25px; }
          .ls-img { transform: translate(-50%,-50%) scale(.72) !important; }
          .ls-mini { transform: translate(-50%,-50%) !important; }
          .ls-cloud { width: 110px !important; }
          /* on a phone the chips take a line of their own, so the level,
             the streak and the XP are all visible instead of being squeezed */
          .ls-head { flex-wrap: wrap; padding: 10px 12px; gap: 6px; border-radius: 14px; box-shadow: 0 4px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)), var(--shadow); }
          .ls-head b { font-size: 15px; }
          .ls-head > div:first-child { flex: 1 1 100%; min-width: 0; }
          .ls-head > div:last-child { width: 100%; gap: 6px; flex-wrap: wrap; justify-content: flex-start; }
          .ls-head-sub { white-space: normal; }
          .ls-chip { font-size: 10.5px; padding: 5px 9px; gap: 4px; }
          .ls-chip svg { width: 11px; height: 11px; }
          .ls-meter { width: 46px; height: 5px; }
          .ls-meter-n { font-size: 10px; }
        }
        @media (prefers-reduced-motion: reduce) {
          .ls-active, .ls-start, .ls-cloud, .ls-bcloud, .ls-driftimg, .ls-flow, .ls-stop { animation: none !important; }
          .ls-stop.ls-reveal, .ls-img { opacity: 1 !important; transition: none !important; translate: 0 0 !important; }
          .ls-stop.ls-reveal { transform: translate(-50%,-50%) !important; }
        }
      `}</style>
      {askLevel && (
        <LevelAsk lang={lang} level={(level as Band) || null} forced={!known}
          onPick={(b) => { void saveLevel(b); setAskLevel(false); }}
          onClose={() => setAskLevel(false)} />
      )}
    </main>
  );
}
