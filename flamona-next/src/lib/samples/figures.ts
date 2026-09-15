/* ============================================================
   Writing · Samples — the Task 1 figures, drawn from the data.

   Every chart here is built from the same numbers the sample
   text quotes, so the two can never drift apart. The drawing is
   monochrome on purpose: series are told apart by FILL PATTERN
   and by marker shape, never by colour alone, which also means
   the figures read the same on paper, in dark mode and to a
   colour-blind candidate. Strokes use currentColor, so the host
   only has to set `color: var(--ink)`.

   Ids are namespaced per figure (`p-<id>-2`) because several
   figures can sit in one document and SVG pattern ids are global.
   ============================================================ */

const N = (v: number) => (Math.round(v * 100) / 100).toString();
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const FONT = `font-family="var(--font-mono), ui-monospace, monospace"`;
const SANS = `font-family="var(--font-sans), system-ui, sans-serif"`;

/* Four fills that survive a photocopier: solid, 45° hatch, dots, open. */
function defs(id: string) {
  return `<defs>
  <pattern id="p-${id}-1" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect width="6" height="6" fill="none"/><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="2.6"/>
  </pattern>
  <pattern id="p-${id}-2" width="5" height="5" patternUnits="userSpaceOnUse">
    <circle cx="2.5" cy="2.5" r="1.15" fill="currentColor"/>
  </pattern>
  <pattern id="p-${id}-3" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
    <line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1.4"/>
  </pattern>
</defs>`;
}
const fillOf = (id: string, i: number) =>
  i === 0 ? `fill="currentColor" fill-opacity=".9"`
  : i === 1 ? `fill="url(#p-${id}-1)" fill-opacity=".75"`
  : i === 2 ? `fill="url(#p-${id}-2)" fill-opacity=".8"`
  : `fill="url(#p-${id}-3)" fill-opacity=".7"`;

const swatch = (id: string, i: number, x: number, y: number) =>
  `<rect x="${x}" y="${y}" width="13" height="13" ${fillOf(id, i)} stroke="currentColor" stroke-width="1" stroke-opacity=".55"/>`;

function legend(id: string, names: string[], y: number, W: number, marker?: (i: number, x: number, y: number) => string) {
  if (names.length < 2) return "";
  const pad = 16, wOf = (s: string) => 13 + 7 + s.length * 6.4 + pad;
  const total = names.reduce((a, s) => a + wOf(s), 0) - pad;
  let x = Math.max(12, (W - total) / 2);
  return names.map((s, i) => {
    const g = `<g>${marker ? marker(i, x + 6, y + 6) : swatch(id, i, x, y)}<text x="${x + 20}" y="${y + 10.5}" ${SANS} font-size="11.5" fill="var(--ink-2)">${esc(s)}</text></g>`;
    x += wOf(s);
    return g;
  }).join("");
}

const SHELL = (W: number, H: number, body: string, title: string) =>
  `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(title)}" style="color:var(--ink);display:block">${body}</svg>`;

const heading = (title: string, sub: string | undefined, W: number) =>
  `<text x="${W / 2}" y="20" text-anchor="middle" ${SANS} font-size="13.5" font-weight="700" fill="var(--ink)">${esc(title)}</text>` +
  (sub ? `<text x="${W / 2}" y="37" text-anchor="middle" ${FONT} font-size="10" letter-spacing="1.2" fill="var(--ink-3)">${esc(sub.toUpperCase())}</text>` : "");

/* ---------------------------------------------------------- bars */
export interface BarSpec {
  id: string; title: string; sub?: string; unit?: string;
  cats: string[]; series: { name: string; vals: number[] }[];
  max: number; step: number;
}
export function barChart(s: BarSpec): string {
  const W = 760, H = 440, L = 64, R = 20, T = s.sub ? 74 : 62, B = 92;
  const x0 = L, x1 = W - R, y1 = H - B, y0 = T;
  const ph = y1 - y0, pw = x1 - x0;
  const y = (v: number) => y1 - (v / s.max) * ph;
  const band = pw / s.cats.length;
  const n = s.series.length;
  const bw = Math.min(34, (band * 0.7) / n);
  let g = "";
  for (let v = 0; v <= s.max + 1e-9; v += s.step) {
    g += `<line x1="${x0}" y1="${N(y(v))}" x2="${x1}" y2="${N(y(v))}" stroke="var(--line)" stroke-width="1"/>`;
    g += `<text x="${x0 - 9}" y="${N(y(v) + 3.5)}" text-anchor="end" ${FONT} font-size="10" fill="var(--ink-3)">${N(v)}</text>`;
  }
  let bars = "";
  s.cats.forEach((c, ci) => {
    const cx = x0 + band * ci + band / 2;
    const startX = cx - (n * bw + (n - 1) * 4) / 2;
    s.series.forEach((se, si) => {
      const v = se.vals[ci];
      const bx = startX + si * (bw + 4);
      const by = y(v), bh = y1 - by;
      bars += `<rect x="${N(bx)}" y="${N(by)}" width="${N(bw)}" height="${N(Math.max(bh, 0))}" ${fillOf(s.id, si)} stroke="currentColor" stroke-width="1" stroke-opacity=".55" rx="1.5"/>`;
      bars += `<text x="${N(bx + bw / 2)}" y="${N(by - 5)}" text-anchor="middle" ${FONT} font-size="9.5" fill="var(--ink-2)">${N(v)}</text>`;
    });
    bars += `<text x="${N(cx)}" y="${y1 + 18}" text-anchor="middle" ${SANS} font-size="11.5" fill="var(--ink-2)">${esc(c)}</text>`;
  });
  const axis = `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="currentColor" stroke-width="1.6"/>`
    + `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="currentColor" stroke-width="1.6"/>`
    + (s.unit ? `<text x="${x0 - 9}" y="${y0 - 10}" text-anchor="end" ${FONT} font-size="9.5" letter-spacing="1" fill="var(--ink-3)">${esc(s.unit.toUpperCase())}</text>` : "");
  return SHELL(W, H, defs(s.id) + heading(s.title, s.sub, W) + g + axis + bars + legend(s.id, s.series.map((x) => x.name), y1 + 34, W), s.title);
}

/* ---------------------------------------------------------- lines */
export interface LineSpec {
  id: string; title: string; sub?: string; unit?: string;
  xs: string[]; series: { name: string; vals: (number | null)[] }[];
  max: number; step: number; min?: number;
}
const MARK = (i: number, x: number, y: number) =>
  i === 0 ? `<circle cx="${N(x)}" cy="${N(y)}" r="4" fill="var(--paper)" stroke="currentColor" stroke-width="2"/>`
  : i === 1 ? `<rect x="${N(x - 3.6)}" y="${N(y - 3.6)}" width="7.2" height="7.2" fill="currentColor"/>`
  : i === 2 ? `<path d="M${N(x)} ${N(y - 4.4)}L${N(x + 4.2)} ${N(y + 3.4)}L${N(x - 4.2)} ${N(y + 3.4)}Z" fill="var(--paper)" stroke="currentColor" stroke-width="1.8"/>`
  : `<path d="M${N(x)} ${N(y - 4.6)}L${N(x + 4.6)} ${N(y)}L${N(x)} ${N(y + 4.6)}L${N(x - 4.6)} ${N(y)}Z" fill="currentColor"/>`;
const DASH = ["", "6 4", "2 3", "9 3 2 3"];

export function lineChart(s: LineSpec): string {
  const W = 760, H = 440, L = 64, R = 22, T = s.sub ? 74 : 62, B = 92;
  const lo = s.min ?? 0;
  const x0 = L, x1 = W - R, y1 = H - B, y0 = T;
  const ph = y1 - y0, pw = x1 - x0;
  const y = (v: number) => y1 - ((v - lo) / (s.max - lo)) * ph;
  const x = (i: number) => x0 + (pw / Math.max(1, s.xs.length - 1)) * i;
  let g = "";
  for (let v = lo; v <= s.max + 1e-9; v += s.step) {
    g += `<line x1="${x0}" y1="${N(y(v))}" x2="${x1}" y2="${N(y(v))}" stroke="var(--line)" stroke-width="1"/>`;
    g += `<text x="${x0 - 9}" y="${N(y(v) + 3.5)}" text-anchor="end" ${FONT} font-size="10" fill="var(--ink-3)">${N(v)}</text>`;
  }
  s.xs.forEach((c, i) => {
    g += `<line x1="${N(x(i))}" y1="${y1}" x2="${N(x(i))}" y2="${y1 + 5}" stroke="currentColor" stroke-width="1.2"/>`;
    g += `<text x="${N(x(i))}" y="${y1 + 19}" text-anchor="middle" ${SANS} font-size="11.5" fill="var(--ink-2)">${esc(c)}</text>`;
  });
  let plot = "";
  s.series.forEach((se, si) => {
    const pts = se.vals.map((v, i) => (v === null ? null : [x(i), y(v)] as const));
    let d = "", pen = false;
    pts.forEach((p) => { if (!p) { pen = false; return; } d += `${pen ? "L" : "M"}${N(p[0])} ${N(p[1])}`; pen = true; });
    plot += `<path d="${d}" fill="none" stroke="currentColor" stroke-width="2.1" ${DASH[si % 4] ? `stroke-dasharray="${DASH[si % 4]}"` : ""} stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach((p) => { if (p) plot += MARK(si, p[0], p[1]); });
  });
  const axis = `<line x1="${x0}" y1="${y1}" x2="${x1}" y2="${y1}" stroke="currentColor" stroke-width="1.6"/>`
    + `<line x1="${x0}" y1="${y0}" x2="${x0}" y2="${y1}" stroke="currentColor" stroke-width="1.6"/>`
    + (s.unit ? `<text x="${x0 - 9}" y="${y0 - 10}" text-anchor="end" ${FONT} font-size="9.5" letter-spacing="1" fill="var(--ink-3)">${esc(s.unit.toUpperCase())}</text>` : "");
  return SHELL(W, H, heading(s.title, s.sub, W) + g + axis + plot + legend(s.id, s.series.map((v) => v.name), y1 + 34, W, MARK), s.title);
}

/* ---------------------------------------------------------- table */
export interface TableSpec { id: string; title: string; sub?: string; cols: string[]; rows: (string | number)[][]; note?: string }
export function tableFig(s: TableSpec): string {
  const W = 760, rowH = 34, T = s.sub ? 62 : 50;
  const H = T + rowH * (s.rows.length + 1) + (s.note ? 38 : 20);
  const L = 22, R = 22, pw = W - L - R;
  const first = Math.min(0.34, 0.9 / s.cols.length + 0.12);
  const wFirst = pw * first, wRest = (pw - wFirst) / (s.cols.length - 1);
  const cx = (i: number) => (i === 0 ? L : L + wFirst + wRest * (i - 1));
  const cw = (i: number) => (i === 0 ? wFirst : wRest);
  let body = "";
  s.cols.forEach((c, i) => {
    body += `<text x="${N(i === 0 ? cx(0) + 10 : cx(i) + cw(i) / 2)}" y="${T + 22}" text-anchor="${i === 0 ? "start" : "middle"}" ${FONT} font-size="10" letter-spacing="1" fill="var(--ink-3)">${esc(c.toUpperCase())}</text>`;
  });
  body += `<line x1="${L}" y1="${T + rowH - 1}" x2="${W - R}" y2="${T + rowH - 1}" stroke="currentColor" stroke-width="1.6"/>`;
  s.rows.forEach((r, ri) => {
    const yy = T + rowH * (ri + 1);
    if (ri % 2 === 1) body += `<rect x="${L}" y="${yy}" width="${N(pw)}" height="${rowH}" fill="var(--paper-2)"/>`;
    r.forEach((cell, i) => {
      body += `<text x="${N(i === 0 ? cx(0) + 10 : cx(i) + cw(i) / 2)}" y="${yy + 22}" text-anchor="${i === 0 ? "start" : "middle"}" ${SANS} font-size="12.5" font-weight="${i === 0 ? 600 : 400}" fill="var(--ink)">${esc(String(cell))}</text>`;
    });
    body += `<line x1="${L}" y1="${yy + rowH}" x2="${W - R}" y2="${yy + rowH}" stroke="var(--line)" stroke-width="1"/>`;
  });
  if (s.note) body += `<text x="${L}" y="${H - 12}" ${FONT} font-size="10" fill="var(--ink-3)">${esc(s.note)}</text>`;
  return SHELL(W, H, heading(s.title, s.sub, W) + body, s.title);
}

/* ---------------------------------------------------------- pies */
export interface PieSpec { id: string; title: string; sub?: string; pies: { name: string; slices: { label: string; v: number }[] }[] }
export function pieFig(s: PieSpec): string {
  const n = s.pies.length, W = 760, H = 430, T = s.sub ? 74 : 62;
  const cw = W / n, r = Math.min(96, cw / 2 - 74);
  let body = "";
  const names = s.pies[0].slices.map((x) => x.label);
  s.pies.forEach((p, pi) => {
    const cxx = cw * pi + cw / 2, cyy = T + 112;
    const total = p.slices.reduce((a, x) => a + x.v, 0);
    let a0 = -Math.PI / 2;
    p.slices.forEach((sl, si) => {
      const a1 = a0 + (sl.v / total) * Math.PI * 2;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      const P = (a: number) => [cxx + r * Math.cos(a), cyy + r * Math.sin(a)];
      const [ax, ay] = P(a0), [bx, byy] = P(a1);
      body += `<path d="M${N(cxx)} ${N(cyy)}L${N(ax)} ${N(ay)}A${r} ${r} 0 ${big} 1 ${N(bx)} ${N(byy)}Z" ${fillOf(s.id, si)} stroke="currentColor" stroke-width="1.4" stroke-opacity=".65"/>`;
      const am = (a0 + a1) / 2, lr = r + 22;
      const lx = cxx + lr * Math.cos(am), ly = cyy + lr * Math.sin(am);
      const anchor = Math.cos(am) > 0.25 ? "start" : Math.cos(am) < -0.25 ? "end" : "middle";
      body += `<text x="${N(lx)}" y="${N(ly + 3.5)}" text-anchor="${anchor}" ${FONT} font-size="10.5" fill="var(--ink-2)">${N(sl.v)}%</text>`;
      a0 = a1;
    });
    body += `<text x="${N(cxx)}" y="${T + 112 + r + 56}" text-anchor="middle" ${SANS} font-size="12.5" font-weight="700" fill="var(--ink)">${esc(p.name)}</text>`;
  });
  return SHELL(W, H, defs(s.id) + heading(s.title, s.sub, W) + body + legend(s.id, names, H - 30, W), s.title);
}

/* ---------------------------------------------------------- process */
export interface ProcSpec { id: string; title: string; sub?: string; steps: { n: number; label: string }[] }
export function processFig(s: ProcSpec): string {
  const per = 4, W = 760, bw = 158, bh = 82, gapX = 34, gapY = 58;
  const rows = Math.ceil(s.steps.length / per);
  const T = s.sub ? 74 : 60;
  const H = T + rows * bh + (rows - 1) * gapY + 26;
  const L = (W - (per * bw + (per - 1) * gapX)) / 2;
  let body = "";
  s.steps.forEach((st, i) => {
    const row = Math.floor(i / per), col = i % per;
    const rev = row % 2 === 1;
    const c = rev ? per - 1 - col : col;
    const x = L + c * (bw + gapX), y = T + row * (bh + gapY);
    body += `<rect x="${N(x)}" y="${N(y)}" width="${bw}" height="${bh}" rx="10" fill="var(--paper)" stroke="currentColor" stroke-width="1.5"/>`;
    body += `<circle cx="${N(x + 17)}" cy="${N(y + 17)}" r="11" fill="currentColor"/>`;
    body += `<text x="${N(x + 17)}" y="${N(y + 21)}" text-anchor="middle" ${FONT} font-size="11" font-weight="700" fill="var(--paper)">${st.n}</text>`;
    const words = st.label.split(" ");
    const lines: string[] = []; let cur = "";
    words.forEach((w) => { if ((cur + " " + w).trim().length > 20) { lines.push(cur.trim()); cur = w; } else cur += " " + w; });
    if (cur.trim()) lines.push(cur.trim());
    lines.forEach((ln, li) => {
      body += `<text x="${N(x + bw / 2)}" y="${N(y + 46 + li * 15 - (lines.length - 1) * 7)}" text-anchor="middle" ${SANS} font-size="11.5" fill="var(--ink)">${esc(ln)}</text>`;
    });
    /* the arrow out of this box */
    const last = i === s.steps.length - 1;
    if (last) return;
    const endOfRow = col === per - 1;
    if (!endOfRow) {
      const ax = rev ? x - gapX : x + bw, dir = rev ? -1 : 1;
      body += `<path d="M${N(ax + (rev ? gapX - 6 : 6))} ${N(y + bh / 2)}h${N(dir * (gapX - 18))}" stroke="currentColor" stroke-width="1.5" fill="none"/>`;
      const tipX = rev ? ax + 4 : ax + gapX - 4;
      body += `<path d="M${N(tipX)} ${N(y + bh / 2)}l${N(-dir * 7)} ${-4.6}l0 ${9.2}Z" fill="currentColor"/>`;
    } else {
      body += `<path d="M${N(x + bw / 2)} ${N(y + bh + 6)}v${N(gapY - 18)}" stroke="currentColor" stroke-width="1.5" fill="none"/>`;
      body += `<path d="M${N(x + bw / 2)} ${N(y + bh + gapY - 4)}l${-4.6} ${-7}l9.2 0Z" fill="currentColor"/>`;
    }
  });
  return SHELL(W, H, heading(s.title, s.sub, W) + body, s.title);
}
