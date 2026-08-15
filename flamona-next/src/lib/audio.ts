"use client";
/* Browser speech with one pinned English voice — always audible, never switches. */
let voice: SpeechSynthesisVoice | null = null;

function pick(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  const prefer = [
    "Google US English",
    "Google UK English Female",
    "Microsoft Aria Online (Natural) - English (United States)",
    "Microsoft Zira - English (United States)",
    "Samantha",
  ];
  for (const name of prefer) {
    const v = voices.find((x) => x.name === name);
    if (v) return v;
  }
  return (
    voices.find((v) => /^en[-_]?US/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    voices[0]
  );
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  voice = pick();
  window.speechSynthesis.onvoiceschanged = () => { voice = pick() || voice; };
}

export function pronounce(word: string, onEnd?: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) { onEnd?.(); return; }
  try { window.speechSynthesis.cancel(); } catch {}
  const u = new SpeechSynthesisUtterance(word);
  const v = voice || (voice = pick());
  if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-US";
  u.rate = 0.92;
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  window.speechSynthesis.speak(u);
}
