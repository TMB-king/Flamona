"use client";
/* Flamona voice: ElevenLabs through the `pronounce` edge function, which
   caches every word in the word-audio bucket (first request generates, the
   rest replay from the database). Falls back to the browser voice.
   The cache key moves back to fl_tts3 so any browser still holding a URL
   from the short Gemini experiment asks once for the real voice. */
import { invokeEdge } from "./edge";
import { pronounce } from "./audio";

const mem = new Map<string, string>();
let current: HTMLAudioElement | null = null;

function cacheKey(w: string) { return "fl_tts3:" + w; }

export async function flamonaVoice(word: string, onState?: (s: "loading" | "playing" | "done" | "fallback") => void): Promise<void> {
  const clean = word.trim().toLowerCase().replace(/[^a-z0-9' -]/g, "");
  if (!clean) return;
  let url = mem.get(clean);
  if (!url) { try { url = localStorage.getItem(cacheKey(clean)) || undefined; } catch {} }
  if (!url) {
    onState?.("loading");
    const { data } = await invokeEdge<{ url?: string; error?: string }>("pronounce", { word: clean });
    url = data?.url;
    if (!url) { onState?.("fallback"); pronounce(word, () => onState?.("done")); return; }
    mem.set(clean, url);
    try { localStorage.setItem(cacheKey(clean), url); } catch {}
  }
  try {
    if (current) { current.pause(); current = null; }
    const a = new Audio(url);
    current = a;
    onState?.("playing");
    a.onended = () => { onState?.("done"); if (current === a) current = null; };
    a.onerror = () => { onState?.("fallback"); pronounce(word, () => onState?.("done")); };
    await a.play();
  } catch {
    onState?.("fallback"); pronounce(word, () => onState?.("done"));
  }
}

/** Drop-in replacement for the old browser-voice `pronounce(word, done)`:
    same signature, but it speaks in the Flamona voice and only falls back to
    the device voice if the edge function or the audio file fails. */
export function say(word: string, done?: () => void) {
  void flamonaVoice(word, (st) => { if (st === "done") done?.(); });
}
