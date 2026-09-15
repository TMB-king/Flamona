"use client";
/* Flamona · Speaking — audio-reactive visualiser (bars / blob / ring / orb),
   ported from legacy speaking.html. Reads live frequency data straight from the
   engine's analysers inside a rAF loop — no React re-renders per frame. */
import { useEffect, useRef } from "react";
import type { SpeakingEngine } from "./engine";

export const VIZ_STYLES = ["bars", "blob", "ring", "orb"] as const;
export type VizStyle = (typeof VIZ_STYLES)[number];

const BAR_COUNT = 56;
const VIZ_PAL = ["#22d3ee", "#60a5fa", "#a78bfa", "#e879f9"]; // legacy orb particle palette

interface Part { x: number; y: number; z: number; c: string; s: number }

export default function Visualizer({
  engineRef,
  style,
  callState,
  mode,
}: {
  engineRef: React.MutableRefObject<SpeakingEngine | null>;
  style: VizStyle;
  callState: "idle" | "connecting" | "live";
  mode: "listening" | "speaking" | null;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barsRef = useRef<HTMLElement[]>([]);
  const heightsRef = useRef<number[]>([]);
  const modeRef = useRef(mode);
  const stateRef = useRef(callState);
  const styleRef = useRef<VizStyle>(style);
  modeRef.current = mode;
  stateRef.current = callState;
  styleRef.current = style;

  /* build bars once */
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap || barsRef.current.length) return;
    const frag = document.createDocumentFragment();
    const els: HTMLElement[] = [];
    for (let i = 0; i < BAR_COUNT; i++) {
      const b = document.createElement("i");
      b.className = "sp-bar";
      b.style.animationDelay = (-(Math.random() * 1.8)).toFixed(2) + "s";
      frag.appendChild(b);
      els.push(b);
    }
    wrap.insertBefore(frag, wrap.firstChild);
    barsRef.current = els;
    heightsRef.current = new Array(BAR_COUNT).fill(8);
  }, []);

  /* one rAF loop for everything */
  useEffect(() => {
    let raf = 0;
    let rot = 0;
    let en = 0;
    let ripples: { r: number; a: number }[] = [];
    let ink: [number, number, number] = [17, 17, 17];
    let frame = 0;
    let cleared = false;
    const parts: Part[] = [];
    {
      const N = 150;
      for (let i = 0; i < N; i++) {
        const y = 1 - (2 * (i + 0.5)) / N;
        const r = Math.sqrt(Math.max(0, 1 - y * y));
        const th = i * 2.399963229728653;
        parts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, c: VIZ_PAL[i % VIZ_PAL.length], s: 0.6 + Math.random() * 0.9 });
      }
    }
    const inkA = (a: number) => `rgba(${ink[0]},${ink[1]},${ink[2]},${a})`;
    const refreshInk = () => {
      try {
        const el = wrapRef.current;
        if (!el) return;
        const c = getComputedStyle(el).color.match(/\d+/g);
        if (c && c.length >= 3) ink = [Number(c[0]), Number(c[1]), Number(c[2])];
      } catch {}
    };

    const audioData = (): Uint8Array | null => {
      const eng = engineRef.current;
      if (!eng || !eng.active) return null;
      try {
        const speaking = modeRef.current === "speaking";
        const d = speaking ? eng.getOutputFrequencyData() : eng.getInputFrequencyData();
        return d && d.length ? d : null;
      } catch {
        return null;
      }
    };

    const setBars = (getVal: (i: number, dist: number) => number) => {
      const bars = barsRef.current;
      const hs = heightsRef.current;
      const n = bars.length;
      if (!n) return;
      const mid = (n - 1) / 2;
      for (let i = 0; i < n; i++) {
        const dist = Math.abs(i - mid) / mid;
        const target = getVal(i, dist);
        const prev = hs[i] || 8;
        const nh = prev + (target - prev) * 0.4;
        hs[i] = nh;
        bars[i].style.height = nh.toFixed(1) + "%";
      }
    };
    const resetBars = () => {
      barsRef.current.forEach((b) => { b.style.height = ""; });
      heightsRef.current = new Array(BAR_COUNT).fill(8);
    };

    const drawBlob = (cx: CanvasRenderingContext2D, w: number, h: number, d: Uint8Array | null, ts: number, dpr: number) => {
      cx.clearRect(0, 0, w, h);
      const cxp = w / 2, cyp = h / 2;
      const R = Math.min(w, h) * 0.3 * (1 + en * 0.22);
      const N = 140;
      const pts: [number, number][] = [];
      for (let i = 0; i < N; i++) {
        const p = i / N, a = p * Math.PI * 2;
        const m = p < 0.5 ? p * 2 : (1 - p) * 2;
        const bin = d ? (d[Math.floor(m * d.length * 0.4)] || 0) / 255 : 0;
        const wob = Math.sin(a * 3 + ts / 900) * 0.055 + Math.sin(a * 5 - ts / 1300) * 0.04 + Math.sin(a * 8 + ts / 700) * 0.022;
        const rr = R * (1 + wob + bin * 0.34 * (0.35 + en));
        pts.push([cxp + Math.cos(a) * rr, cyp + Math.sin(a) * rr]);
      }
      const path = () => {
        cx.beginPath();
        for (let i = 0; i < N; i++) {
          const p0 = pts[i], p1 = pts[(i + 1) % N];
          const mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
          if (i === 0) cx.moveTo(mx, my);
          else cx.quadraticCurveTo(p0[0], p0[1], mx, my);
        }
        cx.closePath();
      };
      const g = cx.createRadialGradient(cxp, cyp, R * 0.1, cxp, cyp, R * 1.25);
      g.addColorStop(0, inkA(0.16)); g.addColorStop(0.75, inkA(0.05)); g.addColorStop(1, inkA(0));
      path(); cx.fillStyle = g; cx.fill();
      path(); cx.strokeStyle = inkA(0.22); cx.lineWidth = 7 * dpr;
      cx.shadowColor = inkA(0.85); cx.shadowBlur = 34; cx.stroke();
      path(); cx.strokeStyle = inkA(0.9); cx.lineWidth = 2 * dpr;
      cx.shadowBlur = 14; cx.stroke();
      cx.shadowBlur = 0;
    };

    const drawRing = (cx: CanvasRenderingContext2D, w: number, h: number, d: Uint8Array | null, ts: number, dpr: number) => {
      cx.globalCompositeOperation = "destination-out";
      cx.fillStyle = "rgba(0,0,0,0.30)"; cx.fillRect(0, 0, w, h);
      cx.globalCompositeOperation = "source-over";
      const cxp = w / 2, cyp = h / 2;
      const R = Math.min(w, h) * 0.24;
      const maxLen = Math.min(w, h) / 2 - R - 6 * dpr;
      rot += 0.0032 + en * 0.016;
      const spokes = 96;
      for (let i = 0; i < spokes; i++) {
        const p = i / spokes;
        const mirror = (i % (spokes / 2)) / (spokes / 2);
        const bin = d ? (d[Math.floor(mirror * d.length * 0.5)] || 0) / 255 : 0.3 + 0.25 * Math.sin(p * 12 + ts / 600);
        const len = Math.min(maxLen, maxLen * (0.08 + 0.92 * bin * (0.35 + en * 0.85)));
        const a = p * Math.PI * 2 + rot;
        cx.strokeStyle = inkA(0.3 + bin * 0.6);
        cx.shadowColor = inkA(0.7); cx.shadowBlur = 10;
        cx.lineWidth = 2.6 * dpr; cx.lineCap = "round";
        cx.beginPath();
        cx.moveTo(cxp + Math.cos(a) * (R - len * 0.3), cyp + Math.sin(a) * (R - len * 0.3));
        cx.lineTo(cxp + Math.cos(a) * (R + len), cyp + Math.sin(a) * (R + len));
        cx.stroke();
      }
      const coreR = R * 0.5 * (0.8 + en * 0.5);
      const g = cx.createRadialGradient(cxp, cyp, 0, cxp, cyp, coreR);
      g.addColorStop(0, inkA(0.5)); g.addColorStop(1, inkA(0));
      cx.fillStyle = g; cx.shadowBlur = 0;
      cx.beginPath(); cx.arc(cxp, cyp, coreR, 0, 7); cx.fill();
      if (en > 0.5 && Math.random() < 0.2) ripples.push({ r: R, a: 0.4 });
      ripples = ripples.filter((rp) => {
        rp.r += 3 * dpr; rp.a *= 0.94;
        cx.globalAlpha = rp.a; cx.strokeStyle = inkA(0.8);
        cx.lineWidth = 1.3 * dpr;
        cx.beginPath(); cx.arc(cxp, cyp, rp.r, 0, 7); cx.stroke();
        return rp.a > 0.03 && rp.r < Math.min(w, h) / 2 - 2;
      });
      cx.globalAlpha = 1; cx.shadowBlur = 0;
    };

    const drawOrb = (cx: CanvasRenderingContext2D, w: number, h: number, d: Uint8Array | null, ts: number, dpr: number) => {
      cx.globalCompositeOperation = "destination-out";
      cx.fillStyle = "rgba(0,0,0,0.3)"; cx.fillRect(0, 0, w, h);
      cx.globalCompositeOperation = "lighter";
      const cxp = w / 2, cyp = h / 2;
      const lim = Math.min(w, h) * 0.46;
      const R = lim * (0.68 + en * 0.14);
      rot += 0.004 + en * 0.018;
      const cosY = Math.cos(rot), sinY = Math.sin(rot);
      const tilt = 0.5, cosX = Math.cos(tilt), sinX = Math.sin(tilt);
      const g = cx.createRadialGradient(cxp, cyp, 0, cxp, cyp, R);
      g.addColorStop(0, "rgba(96,165,250,.5)"); g.addColorStop(0.55, "rgba(167,139,250,.16)"); g.addColorStop(1, "rgba(167,139,250,0)");
      cx.fillStyle = g; cx.beginPath(); cx.arc(cxp, cyp, R, 0, 7); cx.fill();
      for (let i = 0; i < parts.length; i++) {
        const p = parts[i];
        const x = p.x * cosY + p.z * sinY, z = -p.x * sinY + p.z * cosY;
        const y2 = p.y * cosX - z * sinX, z2 = p.y * sinX + z * cosX;
        const jitter = d ? 1 + ((d[(i * 7) % d.length] || 0) / 255) * 0.2 * en : 1 + 0.04 * Math.sin(ts / 500 + p.s * 9);
        const px = cxp + x * R * jitter, py = cyp + y2 * R * jitter;
        const depth = (z2 + 1) / 2;
        cx.globalAlpha = 0.25 + depth * 0.7;
        cx.fillStyle = p.c; cx.shadowColor = p.c; cx.shadowBlur = 12;
        cx.beginPath(); cx.arc(px, py, (1.5 + depth * 3.4) * p.s * dpr, 0, 7); cx.fill();
      }
      cx.globalAlpha = 1; cx.shadowBlur = 0; cx.globalCompositeOperation = "source-over";
    };

    refreshInk();
    const loop = (ts: number) => {
      raf = requestAnimationFrame(loop);
      const st = styleRef.current;
      const canvas = canvasRef.current;
      const wrap = wrapRef.current;
      const d = audioData();

      /* bars style: DOM bars driven directly */
      if (st === "bars") {
        if (canvas && !cleared) {
          const cx = canvas.getContext("2d");
          if (cx) cx.clearRect(0, 0, canvas.width, canvas.height);
          cleared = true;
        }
        if (stateRef.current === "live") {
          if (d) {
            const usable = Math.max(8, Math.floor(d.length * 0.62));
            setBars((_i, dist) => {
              const idx = Math.floor(dist * usable);
              const v = (d[idx] || 0) / 255;
              return 8 + Math.pow(v, 0.85) * 92 * (1 - dist * 0.35);
            });
          } else {
            const t = performance.now() / 230;
            setBars((i, dist) => 8 + ((Math.sin(t + i * 0.5) + 1) / 2) * (1 - dist * 0.55) * 20);
          }
        } else if (heightsRef.current.some((h) => h !== 8)) {
          resetBars();
        }
        return;
      }

      /* canvas styles */
      cleared = false;
      if (!canvas || !wrap) return;
      if (frame++ % 40 === 0) refreshInk(); // follow dark/light theme changes quickly
      const r = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const W = Math.max(2, Math.round(r.width * dpr));
      const H = Math.max(2, Math.round(r.height * dpr));
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
      const cx = canvas.getContext("2d");
      if (!cx) return;
      let target: number;
      if (d) {
        let s = 0;
        const n = Math.max(8, d.length >> 1);
        for (let i = 0; i < n; i++) s += d[i];
        target = Math.min(1, s / n / 140);
      } else {
        target = 0.12 + 0.08 * Math.sin(ts / 900); // idle: slow ambient breathing
      }
      en += (target - en) * 0.14;
      if (st === "blob") drawBlob(cx, W, H, d, ts, dpr);
      else if (st === "ring") drawRing(cx, W, H, d, ts, dpr);
      else drawOrb(cx, W, H, d, ts, dpr);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [engineRef]);

  const canvasStyle = style !== "bars";
  return (
    <div
      ref={wrapRef}
      data-viz={style}
      data-live={callState === "live" ? "1" : undefined}
      data-mode={mode || undefined}
      className="sp-viz relative flex items-center justify-center gap-1 w-full text-ink"
      style={{
        height: canvasStyle ? "min(48vh, 360px)" : "min(30vh, 232px)",
        WebkitMaskImage: canvasStyle ? undefined : "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)",
        maskImage: canvasStyle ? undefined : "linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent)",
      }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="absolute inset-0 w-full h-full pointer-events-none"
        style={{ display: canvasStyle ? "block" : "none" }}
      />
      <style>{`
        .sp-viz .sp-bar {
          flex: 1 1 0;
          min-width: 2px;
          max-width: 7px;
          height: 9%;
          border-radius: 100px;
          background: var(--ink);
          opacity: 0.3;
          transform-origin: center;
          transition: height 0.09s linear, opacity 0.35s;
          animation: sp-bar-idle 1.9s ease-in-out infinite;
        }
        .sp-viz[data-mode="listening"] .sp-bar { opacity: 0.6; }
        .sp-viz[data-mode="speaking"] .sp-bar { opacity: 0.88; }
        .sp-viz[data-live] .sp-bar { animation: none; }
        .sp-viz[data-viz="blob"] .sp-bar,
        .sp-viz[data-viz="ring"] .sp-bar,
        .sp-viz[data-viz="orb"] .sp-bar { display: none; }
        @keyframes sp-bar-idle {
          0%, 100% { height: 8%; }
          50% { height: 22%; }
        }
      `}</style>
    </div>
  );
}
