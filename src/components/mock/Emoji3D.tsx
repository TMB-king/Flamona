"use client";
/* The mock centre's icons, as Microsoft's Fluent 3D emoji rather than whatever
   flat glyph the reader's operating system happens to ship. The files are
   served from our own /emoji so the page never waits on a CDN, and the plain
   character stays as the alt text — a reader with images off still sees it.
   Drawn in greyscale: the mock centre is ink on paper, and so are its icons. */

export type EmojiName =
  | "mic" | "book" | "head" | "pen"
  | "chart" | "target" | "rise" | "bulb" | "hourglass" | "calendar" | "fire";

const CHAR: Record<EmojiName, string> = {
  mic: "🎙️", book: "📖", head: "🎧", pen: "✍️",
  chart: "📊", target: "🎯", rise: "📈", bulb: "💡", hourglass: "⏳",
  calendar: "📅", fire: "🔥",
};

export default function Emoji3D({ name, size = 26, className }: {
  name: EmojiName; size?: number; className?: string;
}) {
  return (
    <img
      src={`/emoji/${name}.webp`}
      alt={CHAR[name]}
      width={size}
      height={size}
      loading="eager"
      decoding="async"
      className={className}
      style={{ width: size, height: size, display: "inline-block", verticalAlign: "-0.18em", flex: "none", filter: "grayscale(1)" }}
    />
  );
}
