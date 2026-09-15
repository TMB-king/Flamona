"use client";
/* One question, drawn the way its type wants to be drawn.
   Picked types get lettered buttons; typed types get a boxed input with the
   word limit showing, as the computer-delivered paper does. After marking,
   the same component shows what was put, what was right, and where in the
   passage it was. */
import { choicesFor, isTyped, type Question } from "@/lib/reading";

export default function ReadingQuestion({
  q, value, onChange, marked, correct, answer, paraLabels, flagged, onFlag,
}: {
  q: Question;
  value: string;
  onChange?: (v: string) => void;
  marked?: boolean;
  correct?: boolean;
  answer?: string;
  paraLabels?: string[];
  flagged?: boolean;
  onFlag?: () => void;
}) {
  const choices = q.type === "para" && paraLabels
    ? paraLabels.map((l) => [l, l] as [string, string])
    : choicesFor(q);

  const locked = !!marked;
  /* endings and features are letters from a box printed above the group, so
     the question itself only needs the letters, not the whole sentence again */
  const lettersOnly = q.type === "ending" || q.type === "feature" || q.type === "heading";

  return (
    <div className={`rq ${marked ? (correct ? "right" : "wrong") : ""} ${flagged ? "flag" : ""}`} data-q={q.n}>
      <div className="rq-h">
        <span className="rq-n">{q.n}</span>
        {q.prompt && <span className="rq-p">{q.type === "diagram" ? <em>Label {q.prompt}</em> : q.prompt}</span>}
        {!marked && onFlag && (
          <button type="button" className={`rq-flag ${flagged ? "on" : ""}`} onClick={onFlag}
            title="Mark for review" aria-pressed={!!flagged} aria-label="Mark for review">
            <span aria-hidden>⚑</span>
          </button>
        )}
        {marked && <span className="rq-v" aria-hidden>{correct ? "✓" : "✕"}</span>}
      </div>

      {choices.length > 0 ? (
        <div className={`rq-opts ${lettersOnly ? "letters" : ""} ${q.type === "para" || choices.length > 6 ? "grid" : ""}`}>
          {choices.map(([v, label]) => {
            const chosen = value === v;
            const isKey = marked && answer === v;
            return (
              <button
                key={v}
                type="button"
                disabled={locked}
                className={`rq-o ${chosen ? "on" : ""} ${isKey ? "key" : ""} ${marked && chosen && !correct ? "bad" : ""}`}
                onClick={() => !locked && onChange?.(chosen ? "" : v)}
              >
                <b>{v}</b>
                {!lettersOnly && label !== v && <span>{label}</span>}
              </button>
            );
          })}
        </div>
      ) : isTyped(q.type) || q.type === "para" ? (
        <div className="rq-in">
          <input
            type="text"
            value={value}
            disabled={locked}
            onChange={(e) => onChange?.(e.target.value)}
            placeholder={q.words ? `up to ${q.words} word${q.words > 1 ? "s" : ""}` : "your answer"}
            spellCheck={false}
            autoComplete="off"
          />
          {q.words && !marked && <span className="rq-lim">{q.words} max</span>}
        </div>
      ) : null}

      {marked && (
        <div className="rq-ans">
          {!correct && (
            <div className="rq-line">
              <i>You put</i><span>{value ? value : <em>nothing</em>}</span>
            </div>
          )}
          <div className="rq-line"><i>Answer</i><b>{answer}</b></div>
          {q.explain && <div className="rq-why">{q.explain}</div>}
        </div>
      )}
    </div>
  );
}
