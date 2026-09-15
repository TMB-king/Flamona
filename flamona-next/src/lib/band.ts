/* One tone for every band printed anywhere in the Mock centre.

   The centre is monochrome: a band is ink, whatever its size, and the number
   itself does the telling. The tone classes are kept so a page can still
   reach the colour through --bd / --bd-soft, and the one-word label under a
   score (Starting … Very good) says what the number means. */

export type BandTone = "b1" | "b2" | "b3" | "b4" | "b5" | "b6";

export function bandTone(n: number | string | null | undefined): BandTone {
  const v = Number(n);
  if (!Number.isFinite(v)) return "b1";
  if (v >= 8) return "b6";
  if (v >= 7) return "b5";
  if (v >= 6) return "b4";
  if (v >= 5) return "b3";
  if (v >= 4) return "b2";
  return "b1";
}

/* what that band means in one word, for the small label under a score */
export const BAND_WORD: Record<BandTone, string> = {
  b1: "Starting",
  b2: "Limited",
  b3: "Modest",
  b4: "Competent",
  b5: "Good",
  b6: "Very good",
};

export const bandWord = (n: number | string | null | undefined) => BAND_WORD[bandTone(n)];

/* Drop this into a page's <style> once, then use className={bandTone(x)} on
   anything that should take the colour. `--bd` is the colour itself, so a
   border, a bar or a dot can all reach it without another lookup. */
export const BAND_CSS = `
  .b1, .b2, .b3, .b4, .b5, .b6 { --bd: var(--ink); --bd-soft: color-mix(in srgb, var(--ink) 7%, transparent); }
`;
