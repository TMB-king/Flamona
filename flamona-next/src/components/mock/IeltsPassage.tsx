"use client";
/* The passage, with the marking tools the real screen gives you.

   Select any words and a small toolbar appears (or right-click):
   Highlight · Note · Clear · Clear all. A highlight is a wash of ink; a
   note hangs off its highlight and comes back when you click it.
   Highlights are stored as character offsets into each paragraph, so they
   survive re-renders, text-size changes and moving between parts. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Passage } from "@/lib/reading";

export interface Mark { id: string; para: string; start: number; end: number; note?: string }

export default function IeltsPassage({ passage, marks, onMarks, range }: {
  passage: Passage; marks: Mark[]; onMarks: (m: Mark[]) => void; range: string;
}) {
  const [menu, setMenu] = useState<{ x: number; y: number; para?: string; start?: number; end?: number; hit?: Mark } | null>(null);
  const [note, setNote] = useState<{ mark: Mark; x: number; y: number } | null>(null);
  const [draft, setDraft] = useState("");
  const box = useRef<HTMLDivElement | null>(null);

  useEffect(() => { setMenu(null); setNote(null); }, [passage.n]);
  useEffect(() => {
    const close = (e: Event) => { if ((e.target as HTMLElement)?.closest?.(".ix-tools, .ix-notebox")) return; setMenu(null); };
    window.addEventListener("mousedown", close);
    window.addEventListener("scroll", () => setMenu(null), true);
    return () => window.removeEventListener("mousedown", close);
  }, []);

  const offsets = (root: HTMLElement, r: Range) => {
    const pre = document.createRange();
    pre.selectNodeContents(root);
    pre.setEnd(r.startContainer, r.startOffset);
    const start = pre.toString().length;
    return { start, end: start + r.toString().length };
  };

  /* after a selection is made, or on right-click: work out what it covers */
  const open = useCallback((x: number, y: number, target: HTMLElement | null) => {
    const hitEl = target?.closest?.("[data-mark]") as HTMLElement | null;
    const sel = window.getSelection();
    const has = !!sel && !sel.isCollapsed && sel.rangeCount > 0 && box.current?.contains(sel.anchorNode);
    if (!has && !hitEl) { if (marks.length) setMenu({ x, y }); else setMenu(null); return; }
    if (has) {
      const r = sel!.getRangeAt(0);
      const p = (r.startContainer.parentElement as HTMLElement)?.closest("[data-text]") as HTMLElement | null;
      if (p) {
        const { start, end } = offsets(p, r);
        if (end > start) { setMenu({ x, y, para: p.dataset.para, start, end, hit: hitEl ? marks.find((m) => m.id === hitEl.dataset.mark) : undefined }); return; }
      }
    }
    setMenu({ x, y, hit: hitEl ? marks.find((m) => m.id === hitEl.dataset.mark) : undefined });
  }, [marks]);

  const onMouseUp = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    setTimeout(() => open(e.clientX, e.clientY, e.target as HTMLElement), 10);
  };
  const onContext = (e: React.MouseEvent) => { e.preventDefault(); open(e.clientX, e.clientY, e.target as HTMLElement); };

  const highlight = (withNote: boolean) => {
    if (!menu?.para || menu.start == null || menu.end == null) return;
    const m: Mark = { id: `m${Date.now()}`, para: menu.para, start: menu.start, end: menu.end };
    /* a new highlight swallows any it overlaps in the same paragraph */
    const kept = marks.filter((k) => k.para !== m.para || k.end <= m.start || k.start >= m.end);
    onMarks([...kept, m]);
    window.getSelection()?.removeAllRanges();
    setMenu(null);
    if (withNote) { setDraft(""); setNote({ mark: m, x: menu.x, y: menu.y }); }
  };

  const paint = (label: string, text: string) => {
    const mine = marks.filter((m) => m.para === label).sort((a, b) => a.start - b.start);
    if (!mine.length) return text;
    const out: React.ReactNode[] = [];
    let at = 0;
    mine.forEach((m) => {
      if (m.start > at) out.push(text.slice(at, m.start));
      out.push(
        <mark key={m.id} data-mark={m.id} className={`ix-hl ${m.note ? "noted" : ""}`} title={m.note || undefined}
          onClick={(e) => { if (m.note) { setDraft(m.note); setNote({ mark: m, x: e.clientX, y: e.clientY }); } }}>
          {text.slice(m.start, Math.min(m.end, text.length))}
        </mark>,
      );
      at = Math.max(at, m.end);
    });
    if (at < text.length) out.push(text.slice(at));
    return out;
  };

  const mx = Math.min(menu?.x || 0, (typeof window !== "undefined" ? window.innerWidth : 1200) - 330);

  return (
    <div ref={box} onMouseUp={onMouseUp} onContextMenu={onContext}>
      <div className="ix-pt">Reading Passage {passage.n}</div>
      <div className="ix-pi">You should spend about <b>20</b> minutes on Questions {range}, which are based on Reading Passage {passage.n} below.</div>
      <div className="ix-ptitle">{passage.title}</div>
      {passage.subtitle && <div className="ix-psub">{passage.subtitle}</div>}
      {passage.paras.map((p) => (
        <p className="ix-para" key={p.label}>
          {/^[A-Z]$/.test(p.label) && <i>{p.label}</i>}
          <span data-para={p.label} data-text>{paint(p.label, p.text)}</span>
        </p>
      ))}
      {passage.figure && (
        <figure className="ix-fig">
          <div dangerouslySetInnerHTML={{ __html: passage.figure.svg }} />
          {passage.figure.caption && <figcaption>{passage.figure.caption}</figcaption>}
        </figure>
      )}

      {menu && (
        <div className="ix-tools" style={{ left: mx, top: Math.max(8, menu.y - 52) }} onMouseDown={(e) => e.preventDefault()}>
          <button disabled={menu.start == null} onClick={() => highlight(false)}>Highlight</button>
          <button disabled={menu.start == null} onClick={() => highlight(true)}>Note</button>
          <button disabled={!menu.hit} onClick={() => { onMarks(marks.filter((m) => m.id !== menu.hit?.id)); setMenu(null); }}>Clear</button>
          <button disabled={!marks.length} onClick={() => { onMarks([]); setMenu(null); }}>Clear all</button>
        </div>
      )}

      {note && (
        <div className="ix-notebox" style={{ left: Math.min(note.x, (typeof window !== "undefined" ? window.innerWidth : 1200) - 320), top: note.y + 8 }}>
          <div className="hd">Note
            <button onClick={() => { onMarks(marks.map((m) => (m.id === note.mark.id ? { ...m, note: draft.trim() || undefined } : m))); setNote(null); }} aria-label="Save note">Save</button>
          </div>
          <textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Your note…" />
        </div>
      )}
    </div>
  );
}
