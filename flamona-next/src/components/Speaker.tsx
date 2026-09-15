"use client";
import { useState } from "react";
import { flamonaVoice } from "@/lib/tts";
import { Speaker as SpeakerIcon } from "./Icons";
export default function Speaker({ word, size = 14, className = "" }: { word: string; size?: number; className?: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      className={`speak ${on ? "speaking" : ""} ${className}`}
      title={`Pronounce “${word}”`}
      aria-label={`Pronounce ${word}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); void flamonaVoice(word, (st) => setOn(st === "loading" || st === "playing")); }}
    >
      <SpeakerIcon size={size} />
    </button>
  );
}
