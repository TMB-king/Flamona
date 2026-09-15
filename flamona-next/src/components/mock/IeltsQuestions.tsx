"use client";
/* One group of questions, drawn the way IELTS mode draws it.

   · True/False/Not Given and matching are a statement with a dropdown at
     its end ("Select ▾"), and the list being matched against sits in a box
     under the group.
   · Multiple choice is a numbered stem with bold radio rows.
   · Completion is the sentence with the box inside it, the number as the
     placeholder.
   · Listening's matching is drag and drop: pills in an Options box, dashed
     slots next to the items. Tap works too — pick a pill, then a slot.
   Answers are letters, numerals or typed words — the same values the server
   marks, so nothing here changes what a paper means. */
import { useState } from "react";
import { choicesFor, isTyped, type Question, type QType } from "@/lib/reading";
import { HelpIcon, boldLimits } from "./IeltsChrome";

const GAP = /_{3,}|\[\[\s*gap\s*\]\]/i;

export interface Group { key: string; group: string; instruction: string; type: QType; items: Question[]; options?: string[] }

export interface GroupProps {
  g: Group;
  answers: Record<string, string>;
  set: (n: number, v: string) => void;
  current: number;
  setCurrent: (n: number) => void;
  /** paragraph letters, for "which paragraph" */
  paraLabels?: string[];
  /** how matching is answered: a dropdown (Reading) or drag and drop (Listening) */
  match?: "select" | "drag";
  /** after marking */
  marked?: boolean;
  marks?: Record<string, boolean>;
  onHelp?: (g: Group) => void;
  /** questions marked "come back to this" */
  flags?: Record<string, boolean>;
  onFlag?: (n: number) => void;
}

const range = (g: Group) => {
  const ns = g.items.map((q) => q.n);
  const a = Math.min(...ns), b = Math.max(...ns);
  return a === b ? `Question ${a}` : `Questions ${a} - ${b}`;
};

/** "Form title — line" prompts share their title; it is shown once. */
const splitPrompt = (p: string) => {
  const i = p.indexOf(" — ");
  return i > 0 && i < 80 ? { head: p.slice(0, i), line: p.slice(i + 3) } : { head: "", line: p };
};

export default function QuestionGroup(props: GroupProps) {
  const { g, onHelp } = props;
  return (
    <div className="ix-grp" data-group={g.key}>
      <div className="ix-gh">
        <h2>{range(g)}</h2>
        {onHelp && <button className="ix-help" onClick={() => onHelp(g)}><HelpIcon /> Help</button>}
      </div>
      <div className="ix-ins" dangerouslySetInnerHTML={{ __html: boldLimits(g.instruction) }} />
      <Body {...props} />
    </div>
  );
}

function Body(p: GroupProps) {
  const { g } = p;
  if (g.type === "tfng" || g.type === "ynng") return <Statements {...p} />;
  if (g.type === "mc") return <Multi {...p} />;
  if (g.type === "mcm") return <MultiMany {...p} />;
  if (g.type === "para" || g.type === "feature" || g.type === "ending" || g.type === "heading") {
    return p.match === "drag" ? <DragMatch {...p} /> : <SelectMatch {...p} />;
  }
  if (isTyped(g.type)) return <Completion {...p} />;
  return <Multi {...p} />;
}

/* ---------------- helpers ---------------- */

function Answer({ q, value, marks, marked }: { q: Question; value: string; marks?: Record<string, boolean>; marked?: boolean }) {
  if (!marked) return null;
  const ok = !!marks?.[String(q.n)];
  return (
    <div className={`ix-ans ${ok ? "ok" : "no"}`}>
      {ok ? <>Correct — <b>{q.answer}</b></> : <>You put <em>{value || "nothing"}</em> · answer <b>{q.answer}</b></>}
      {q.explain && <div>{q.explain}</div>}
    </div>
  );
}

/* the little flag on every question: "this one was hard, come back to it" */
function Flag({ n, p }: { n: number; p: GroupProps }) {
  if (!p.onFlag || p.marked) return null;
  const on = !!p.flags?.[String(n)];
  return (
    <button type="button" className={`ix-flag ${on ? "on" : ""}`} title={on ? "Unmark" : "Mark this question"}
      aria-pressed={on} onClick={(e) => { e.stopPropagation(); p.onFlag?.(n); }}>
      <svg viewBox="0 0 24 24" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M5 21V4a1 1 0 0 1 1-1h11l-2 4 2 4H6" /></svg>
      <span>{on ? "Marked" : "Mark"}</span>
    </button>
  );
}
const flagged = (n: number, p: GroupProps) => (p.flags?.[String(n)] ? "flagged" : "");

function state(q: Question, p: GroupProps) {
  if (!p.marked) return "";
  return p.marks?.[String(q.n)] ? "right" : "wrong";
}

/* ---------------- T/F/NG · Y/N/NG ---------------- */

function Statements(p: GroupProps) {
  const { g, answers, set, current, setCurrent } = p;
  const yn = g.type === "ynng";
  const opts = choicesFor(g.items[0]);
  return (
    <>
      <div className="ix-legend">
        <div><b>{yn ? "YES" : "TRUE"}</b> if the statement {yn ? "agrees with the claims of the writer" : "agrees with the information"}</div>
        <div><b>{yn ? "NO" : "FALSE"}</b> if the statement {yn ? "contradicts the claims of the writer" : "contradicts the information"}</div>
        <div><b>NOT GIVEN</b> if {yn ? "it is impossible to say what the writer thinks about this" : "there is no information on this"}</div>
      </div>
      <div className="ix-card">
        {g.items.map((q) => {
          const v = answers[String(q.n)] || "";
          return (
            <div key={q.n}>
              <div className={`ix-row ${current === q.n ? "cur" : ""} ${flagged(q.n, p)}`} data-q={q.n} onClick={() => setCurrent(q.n)}>
                <span className="ix-stem"><span className="ix-n">{q.n}.</span>{q.prompt}</span>
                <select className={`ix-sel ${v ? "on" : ""} ${state(q, p)}`} value={v} disabled={p.marked}
                  onChange={(e) => { set(q.n, e.target.value); setCurrent(q.n); }} onFocus={() => setCurrent(q.n)}>
                  <option value="">Select</option>
                  {opts.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
                </select>
                <Flag n={q.n} p={p} />
              </div>
              <Answer q={q} value={v} marks={p.marks} marked={p.marked} />
            </div>
          );
        })}
      </div>
    </>
  );
}

/* ---------------- multiple choice ---------------- */

function Multi(p: GroupProps) {
  const { g, answers, set, current, setCurrent } = p;
  return (
    <div className="ix-card">
      {g.items.map((q) => {
        const v = answers[String(q.n)] || "";
        const choices = choicesFor(q);
        return (
          <div key={q.n} className={`ix-mc ${current === q.n ? "cur" : ""} ${flagged(q.n, p)}`} data-q={q.n} onClick={() => setCurrent(q.n)}>
            <div className="ix-stem"><span className="ix-n">{q.n}.</span>{q.prompt}<Flag n={q.n} p={p} /></div>
            <ul className="ix-opts">
              {choices.map(([val, label]) => {
                const on = v === val;
                const key = p.marked && String(q.answer || "").toUpperCase() === val.toUpperCase();
                return (
                  <li key={val} className={`${key ? "key" : ""} ${p.marked && on && !key ? "bad" : ""}`}>
                    <label>
                      <input type="radio" name={`q${q.n}`} checked={on} disabled={p.marked}
                        onChange={() => { set(q.n, on ? "" : val); setCurrent(q.n); }} />
                      <span>{label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <Answer q={q} value={v} marks={p.marks} marked={p.marked} />
          </div>
        );
      })}
    </div>
  );
}

/* "Choose THREE letters": one checkbox list, the ticks handed to the
   group's numbers in alphabetical order. */
function MultiMany(p: GroupProps) {
  const { g, answers, set, setCurrent, current } = p;
  const choices = choicesFor(g.items[0]);
  const chosen = g.items.map((q) => answers[String(q.n)] || "").filter(Boolean);
  const max = g.items.length;
  const toggle = (val: string) => {
    const next = chosen.includes(val) ? chosen.filter((x) => x !== val) : [...chosen, val].slice(-max);
    next.sort();
    g.items.forEach((q, i) => set(q.n, next[i] || ""));
    setCurrent(g.items[0].n);
  };
  const first = g.items[0];
  const stem = first.prompt && !/^choice \d/i.test(first.prompt) ? first.prompt : "";
  return (
    <div className={`ix-card ix-mc ${g.items.some((q) => q.n === current) ? "cur" : ""} ${flagged(first.n, p)}`} data-q={first.n}>
      <div className="ix-stem"><span className="ix-n">{first.n}–{g.items[g.items.length - 1].n}.</span>{stem || `Choose ${max}.`}<Flag n={first.n} p={p} /></div>
      <ul className="ix-opts">
        {choices.map(([val, label]) => {
          const on = chosen.includes(val);
          const keys = g.items.map((q) => String(q.answer || "").toUpperCase());
          const key = p.marked && keys.includes(val.toUpperCase());
          return (
            <li key={val} className={`${key ? "key" : ""} ${p.marked && on && !key ? "bad" : ""}`}>
              <label>
                <input type="checkbox" checked={on} disabled={p.marked} onChange={() => toggle(val)} />
                <span>{label}</span>
              </label>
            </li>
          );
        })}
      </ul>
      {p.marked && g.items.map((q) => <Answer key={q.n} q={q} value={answers[String(q.n)] || ""} marks={p.marks} marked />)}
    </div>
  );
}

/* ---------------- matching by dropdown ---------------- */

function refTitle(t: QType) {
  return t === "heading" ? "List of Headings" : t === "feature" ? "List of People" : t === "ending" ? "Sentence endings" : "Options";
}

function SelectMatch(p: GroupProps) {
  const { g, answers, set, current, setCurrent, paraLabels } = p;
  const list = g.type === "para"
    ? (paraLabels || []).map((l) => [l, ""] as [string, string])
    : choicesFor(g.items[0]);
  return (
    <>
      <div className="ix-card">
        {g.items.map((q) => {
          const v = answers[String(q.n)] || "";
          return (
            <div key={q.n}>
              <div className={`ix-row ${current === q.n ? "cur" : ""} ${flagged(q.n, p)}`} data-q={q.n} onClick={() => setCurrent(q.n)}>
                <span className="ix-stem"><span className="ix-n">{q.n}.</span>{q.prompt}</span>
                <select className={`ix-sel ${v ? "on" : ""} ${state(q, p)}`} value={v} disabled={p.marked}
                  onChange={(e) => { set(q.n, e.target.value); setCurrent(q.n); }} onFocus={() => setCurrent(q.n)}>
                  <option value="">Select</option>
                  {list.map(([val]) => <option key={val} value={val}>{val}</option>)}
                </select>
                <Flag n={q.n} p={p} />
              </div>
              <Answer q={q} value={v} marks={p.marks} marked={p.marked} />
            </div>
          );
        })}
      </div>
      {g.type !== "para" && list.length > 0 && (
        <div className="ix-ref">
          <h4>{refTitle(g.type)}</h4>
          {list.map(([val, label]) => <div key={val}><b>{val}</b> {label}</div>)}
        </div>
      )}
    </>
  );
}

/* ---------------- matching by drag and drop ---------------- */

function DragMatch(p: GroupProps) {
  const { g, answers, set, current, setCurrent } = p;
  const list = choicesFor(g.items[0]);
  const text = (v: string) => list.find(([val]) => val.toUpperCase() === v.toUpperCase())?.[1] || v;
  const [carry, setCarry] = useState<string | null>(null);
  const used = new Set(g.items.map((q) => (answers[String(q.n)] || "").toUpperCase()).filter(Boolean));
  const reuse = /more than once/i.test(g.instruction);

  const drop = (q: Question, val: string) => {
    if (p.marked) return;
    if (!reuse) g.items.forEach((x) => { if ((answers[String(x.n)] || "").toUpperCase() === val.toUpperCase() && x.n !== q.n) set(x.n, ""); });
    set(q.n, val);
    setCurrent(q.n);
    setCarry(null);
  };

  return (
    <div className="ix-card">
      <div className="ix-dnd">
        <div>
          {g.items.map((q) => {
            const v = answers[String(q.n)] || "";
            const { line } = splitPrompt(q.prompt || "");
            const m = GAP.exec(line);
            const slot = (
              <span
                className={`ix-slot ${v ? "full" : ""} ${carry && !v ? "live" : ""} ${current === q.n ? "cur" : ""} ${state(q, p)}`}
                data-q={q.n}
                onDragOver={(e) => { if (!p.marked) e.preventDefault(); }}
                onDrop={(e) => { e.preventDefault(); const val = e.dataTransfer.getData("text/ix"); if (val) drop(q, val); }}
                onClick={() => { if (carry) drop(q, carry); else if (v && !p.marked) { set(q.n, ""); setCurrent(q.n); } else setCurrent(q.n); }}
                title={v ? "Click to clear" : "Drop an option here"}
              >
                {v ? <>{text(v)}<i>×</i></> : q.n}
              </span>
            );
            return (
              <div key={q.n} className={`ix-line ${flagged(q.n, p)}`}>
                {m ? <>{line.slice(0, m.index)}{slot}{line.slice(m.index + m[0].length)}</> : <>{line} {slot}</>}
                <Flag n={q.n} p={p} />
                <Answer q={q} value={v} marks={p.marks} marked={p.marked} />
              </div>
            );
          })}
        </div>
        <div className="ix-pool">
          <h4>Options</h4>
          {list.map(([val, label]) => {
            const isUsed = !reuse && used.has(val.toUpperCase());
            return (
              <span
                key={val}
                className={`ix-pill ${carry === val ? "up" : ""} ${isUsed ? "used" : ""}`}
                draggable={!p.marked && !isUsed}
                onDragStart={(e) => { e.dataTransfer.setData("text/ix", val); e.dataTransfer.effectAllowed = "move"; }}
                onClick={() => { if (p.marked || isUsed) return; setCarry(carry === val ? null : val); }}
              >{label}</span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ---------------- completion ---------------- */

function Completion(p: GroupProps) {
  const { g, answers, set, current, setCurrent } = p;
  let lastHead = "";
  const heads = g.items.map((q) => splitPrompt(q.prompt || "").head);
  const shared = heads.length > 1 && heads.every((h) => h && h === heads[0]) ? heads[0] : "";
  return (
    <div className="ix-card">
      {shared && <div className="ix-note-title">{shared}</div>}
      {g.items.map((q) => {
        const v = answers[String(q.n)] || "";
        const { head, line } = splitPrompt(q.prompt || "");
        const showHead = !shared && head && head !== lastHead;
        lastHead = head;
        const m = GAP.exec(line);
        const box = (
          <span className={`ix-gap ${current === q.n ? "cur" : ""} ${state(q, p)}`} data-q={q.n}>
            <input type="text" value={v} placeholder={String(q.n)} disabled={p.marked} spellCheck={false} autoComplete="off"
              aria-label={`Question ${q.n}`}
              style={{ width: Math.max(140, Math.min(320, 40 + v.length * 10)) }}
              onChange={(e) => set(q.n, e.target.value)} onFocus={() => setCurrent(q.n)} />
          </span>
        );
        return (
          <div key={q.n}>
            {showHead && <div className="ix-note-h">{head}</div>}
            <div className={`ix-line ${flagged(q.n, p)}`}>
              {m ? <>{line.slice(0, m.index)}{box}{line.slice(m.index + m[0].length)}</> : <>{line} {box}</>}
              <Flag n={q.n} p={p} />
            </div>
            <Answer q={q} value={v} marks={p.marks} marked={p.marked} />
          </div>
        );
      })}
    </div>
  );
}
