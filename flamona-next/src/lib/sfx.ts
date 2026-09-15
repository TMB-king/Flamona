"use client";
/* Tiny synthesised sound effects (no audio files): tap, ok, bad, pop, win,
   tick, bell. Everything is built on one AudioContext, unlocked on the first
   gesture, and respects a global mute stored in localStorage ("fl_sfx"). */

let ctx: AudioContext | null = null;
let muted: boolean | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  } catch { return null; }
}

export function sfxMuted(): boolean {
  if (muted === null) { try { muted = localStorage.getItem("fl_sfx") === "0"; } catch { muted = false; } }
  return muted;
}
export function setSfxMuted(m: boolean) {
  muted = m;
  try { localStorage.setItem("fl_sfx", m ? "0" : "1"); } catch {}
  try { window.dispatchEvent(new CustomEvent("fl-sfx", { detail: m })); } catch {}
}

type Wave = OscillatorType;
function tone(freq: number, dur: number, opts: { type?: Wave; gain?: number; at?: number; slide?: number; decay?: number } = {}) {
  const c = ac(); if (!c || sfxMuted()) return;
  const t0 = c.currentTime + (opts.at ?? 0);
  const o = c.createOscillator(); const g = c.createGain();
  o.type = opts.type ?? "sine";
  o.frequency.setValueAtTime(freq, t0);
  if (opts.slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, opts.slide), t0 + dur);
  const peak = opts.gain ?? 0.08;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * (opts.decay ?? 1));
  o.connect(g); g.connect(c.destination);
  o.start(t0); o.stop(t0 + dur + 0.02);
}

export const sfx = {
  /* soft click for any tap */
  tap() { tone(1400, 0.045, { type: "sine", gain: 0.05 }); },
  /* chip lands / something appears */
  pop() { tone(520, 0.09, { type: "sine", gain: 0.09, slide: 980 }); },
  /* correct answer: a bright rising pair */
  ok() { tone(660, 0.11, { type: "triangle", gain: 0.09 }); tone(880, 0.16, { type: "triangle", gain: 0.09, at: 0.09 }); },
  /* wrong answer: a low, short buzz */
  bad() { tone(190, 0.16, { type: "square", gain: 0.05, slide: 140 }); },
  /* a small fanfare: C E G C */
  win() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, { type: "sine", gain: 0.1, at: i * 0.085 })); tone(1047, 0.5, { type: "sine", gain: 0.06, at: 0.42 }); },
  /* countdown tick */
  tick() { tone(2100, 0.02, { type: "sine", gain: 0.035 }); },
  /* page swoosh */
  swoosh() { tone(300, 0.28, { type: "sine", gain: 0.05, slide: 1200 }); },
  /* pomodoro bell: three soft chimes */
  bell() { [0, 0.35, 0.7].forEach((at) => { tone(880, 0.6, { type: "sine", gain: 0.12, at }); tone(1320, 0.5, { type: "sine", gain: 0.05, at: at + 0.02 }); }); },
  /* chest opens */
  chest() { tone(392, 0.12, { type: "triangle", gain: 0.08 }); tone(523, 0.12, { type: "triangle", gain: 0.08, at: 0.1 }); tone(784, 0.3, { type: "triangle", gain: 0.08, at: 0.2 }); },
};
