"use client";
/* The passage as the computer-delivered paper shows it.

   Two things make this the real screen rather than a page of text. The first
   is highlighting and notes on a selection, which is what candidates actually
   do. The second is matching headings: in the real interface the headings are
   dragged out of the list and dropped into a numbered box above the paragraph
   they belong to — they are not picked from a row of letters. Dragging works
   with a mouse; on a touch screen you tap a heading to pick it up and tap the
   box to put it down, because HTML5 drag events never fire on a phone. */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Passage } from "@/lib/reading";

export interface Mark { id: string; para: string; start: number; end: number; note?: string }

export interface HeadingSlot {
  /** the paragraph this box sits above */
  para: string;
  /** the question number printed in the box */
  n: number;
  /** the numeral placed there, or "" */
  value: string;
  /** the heading's words, for showing in the box */
  text: string;
  /** after marking */
  marked?: boolean;
  correct?: boolean;
  answer?: string;
  answerText?: string;
}

export default function PassagePane({
  passage, marks, onMarks, font, locked,
  slots = [], picked = "", onPlace, onClear,
}: {
  passage: Passage | undefined;
  marks: Mark[];
  onMarks: (m: Mark[]) => void;
  font: number;
  locked?: boolean;
  slots?: HeadingSlot[];
  picked?: string;
  onPlace?: (n: number, value: string) => void;
  onClear?: (n: number) => void;
}) {
  const [menu, setMenu] = useState<{ x: number; y: number; para: string; start: number; end: number } | null>(null);
  const [noting, setNoting] = useState<Mark | null>(null);
  const [noteText, setNoteText] = useState("");
  const [over, setOver] = useState<number | null>(null);
  const box = useRef<HTMLDivElement | null>(null);

  useEffect(() => { setMenu(null); setNoting(null); }, [passage?.n]);

  const offsetsIn = (root: HTMLElement, range: Range) => {
    const pre = document.createRange();
    pre.selectNodeContents(root);
    pre.setEnd(range.startContainer, range.startOffset);
    const start = pre.toString().length;
    return { start, end: start + range.toString().length };
  };

  const onUp = useCallback((e: React.MouseEvent) => {
    if (locked) return;
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount) { setMenu(null); return; }
    const range = sel.getRangeAt(0);
    let node: Node | null = range.commonAncestorContainer;
    while (node && !(node instanceof HTMLElement && node.dataset.para)) node = node.parentNode;
    if (!(node instanceof HTMLElement)) { setMenu(null); return; }
    const { start, end } = offsetsIn(node, range);
    if (end - start < 2) { setMenu(null); return; }
    const r = box.current?.getBoundingClientRect();
    setMenu({
      x: e.clientX - (r?.left || 0),
      y: e.clientY - (r?.top || 0) + (box.current?.scrollTop || 0),
      para: node.dataset.para!, start, end,
    });
  }, [locked]);

  const add = (note?: string) => {
    if (!menu) return;
    const m: Mark = { id: `${menu.para}-${menu.start}-${menu.end}`, para: menu.para, start: menu.start, end: menu.end, note };
    onMarks([...marks.filter((x) => x.id !== m.id), m]);
    setMenu(null);
    window.getSelection()?.removeAllRanges();
    if (note !== undefined) { setNoting(m); setNoteText(note); }
  };

  const clearAt = () => {
    if (!menu) return;
    onMarks(marks.filter((m) => !(m.para === menu.para && m.start < menu.end && m.end > menu.start)));
    setMenu(null);
    window.getSelection()?.removeAllRanges();
  };

  const paint = (label: string, text: string) => {
    const mine = marks.filter((m) => m.para === label).sort((a, b) => a.start - b.start);
    if (!mine.length) return text;
    const out: React.ReactNode[] = [];
    let at = 0;
    mine.forEach((m, i) => {
      if (m.start > at) out.push(text.slice(at, m.start));
      out.push(
        <mark key={m.id + i} className={m.note ? "hl noted" : "hl"} title={m.note || undefined}
          onClick={() => { if (m.note !== undefined) { setNoting(m); setNoteText(m.note || ""); } }}>
          {text.slice(m.start, m.end)}
          {m.note ? <sup aria-hidden>note</sup> : null}
        </mark>,
      );
      at = Math.max(at, m.end);
    });
    if (at < text.length) out.push(text.slice(at));
    return out;
  };

  const slotFor = (label: string) => slots.find((s) => s.para === label);

  const drop = (s: HeadingSlot, value: string) => {
    setOver(null);
    if (locked || !value) return;
    onPlace?.(s.n, value);
  };

  if (!passage) return null;

  return (
    <div className="rd-pane passage" ref={box} onMouseUp={onUp} style={{ fontSize: font }}>
      <div className="rd-ph">Reading Passage {passage.n}</div>
      <h2>{passage.title}</h2>
      {passage.subtitle && <p className="rd-sub">{passage.subtitle}</p>}

      {passage.paras.map((p) => {
        const s = slotFor(p.label);
        return (
          <div key={p.label}>
            {s && (
              <div
                className={`rd-slot ${s.value ? "full" : ""} ${over === s.n ? "over" : ""} ${picked && !s.value ? "ready" : ""}
                  ${s.marked ? (s.correct ? "right" : "wrong") : ""}`}
                onDragOver={(e) => { if (!locked) { e.preventDefault(); setOver(s.n); } }}
                onDragLeave={() => setOver(null)}
                onDrop={(e) => { e.preventDefault(); drop(s, e.dataTransfer.getData("text/plain")); }}
                onClick={() => {
                  if (locked) return;
                  if (picked) drop(s, picked);
                  else if (s.value) onClear?.(s.n);
                }}
                role="button"
                tabIndex={0}
                aria-label={`Question ${s.n}, heading for paragraph ${p.label}`}
              >
                <span className="n">{s.n}</span>
                {s.value ? (
                  <span className="txt"><b>{s.value}</b> {s.text}</span>
                ) : (
                  <span className="ph">{picked ? "Tap to put it here" : "Drop heading here"}</span>
                )}
                {s.marked && (
                  <span className="key">
                    {s.correct ? "✓" : <>✕ <b>{s.answer}</b> {s.answerText}</>}
                  </span>
                )}
                {!s.marked && s.value && <span className="x" aria-hidden>✕</span>}
              </div>
            )}
            <div className="rd-para">
              <i>{p.label}</i>
              <p data-para={p.label}>{paint(p.label, p.text)}</p>
            </div>
          </div>
        );
      })}

      {passage.figure && (
        <figure className="rd-fig">
          <div className="rd-fig-svg" dangerouslySetInnerHTML={{ __html: passage.figure.svg }} />
          {passage.figure.caption && <figcaption>{passage.figure.caption}</figcaption>}
        </figure>
      )}


      {menu && (
        <div className="rd-menu" style={{ left: menu.x, top: menu.y }} onMouseDown={(e) => e.preventDefault()}>
          <button onClick={() => add()}>Highlight</button>
          <button onClick={() => add("")}>Note</button>
          <button onClick={clearAt}>Clear</button>
        </div>
      )}

      {noting && (
        <div className="rd-note-pop" onMouseDown={(e) => e.stopPropagation()}>
          <textarea value={noteText} autoFocus placeholder="your note…"
            onChange={(e) => setNoteText(e.target.value)} />
          <div className="row">
            <button className="on" onClick={() => {
              onMarks(marks.map((m) => (m.id === noting.id ? { ...m, note: noteText } : m)));
              setNoting(null);
            }}>Save</button>
            <button onClick={() => {
              onMarks(marks.filter((m) => m.id !== noting.id));
              setNoting(null);
            }}>Delete</button>
            <button onClick={() => setNoting(null)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}
