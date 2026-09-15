"use client";
/* ============================================================
   Small, safe markdown → React renderer for Flamona AI replies.
   No dangerouslySetInnerHTML anywhere — everything is emitted as
   React elements, so model output can never inject markup.

   Supports what the assistant actually writes (parity with the
   legacy mdToHtml, plus links): fenced code blocks, GitHub-style
   tables, #headings, ---/___ rules, bullet & numbered lists,
   `code`, **bold**, *italic*, [text](https://…) links.
   ============================================================ */
import React from "react";

/* ---------------- inline rules ---------------- */

const INLINE_SRC =
  "(`[^`\\n]+`)|(\\*\\*[^*\\n]+\\*\\*)|((?:^|(?<=[^*]))\\*[^*\\n]+\\*(?!\\*))|(\\[[^\\]\\n]+\\]\\(https?:\\/\\/[^)\\s]+\\))";

function renderInline(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let i = 0;
  let m: RegExpExecArray | null;
  /* a fresh regex per call — renderInline recurses (bold/italic contents),
     and a shared global regex's lastIndex would be clobbered mid-loop */
  const re = new RegExp(INLINE_SRC, "g");
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const tok = m[0];
    const k = `${keyBase}-i${i++}`;
    if (tok.startsWith("`")) {
      out.push(
        <code key={k} className="font-mono text-[0.86em] bg-paper-3 rounded px-1.5 py-px">
          {tok.slice(1, -1)}
        </code>
      );
    } else if (tok.startsWith("**")) {
      out.push(<strong key={k} className="font-bold">{renderInline(tok.slice(2, -2), k)}</strong>);
    } else if (tok.startsWith("*")) {
      out.push(<em key={k} className="italic">{renderInline(tok.slice(1, -1), k)}</em>);
    } else {
      // [label](https://url)
      const close = tok.indexOf("](");
      const label = tok.slice(1, close);
      const url = tok.slice(close + 2, -1);
      out.push(
        <a key={k} href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 decoration-line-strong hover:decoration-current">
          {label}
        </a>
      );
    }
    last = m.index + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/* ---------------- block parsing ---------------- */

type Block =
  | { kind: "code"; code: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "heading"; text: string }
  | { kind: "hr" }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "para"; lines: string[] };

const isTableRow = (l: string) => /^\s*\|/.test(l) && l.indexOf("|", l.indexOf("|") + 1) >= 0;
const isTableSep = (l: string) =>
  /^\s*\|?(?:\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?\s*$/.test(l) || /^\s*\|(?:\s*:?-{2,}:?\s*\|)+\s*$/.test(l);
const tableCells = (l: string) =>
  l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());

function parseBlocks(src: string): Block[] {
  const blocks: Block[] = [];
  // fenced code first, so nothing inside is parsed as markdown
  const parts = src.split(/```/);
  const segs: { code: boolean; text: string }[] = [];
  for (let i = 0; i < parts.length; i++) segs.push({ code: i % 2 === 1, text: parts[i] });

  for (const seg of segs) {
    if (seg.code) {
      blocks.push({ kind: "code", code: seg.text.replace(/^[^\n]*\n/, (m0) => (/^[\w-]*\s*$/.test(m0.trim()) ? "" : m0)).replace(/\n$/, "") });
      continue;
    }
    const lines = seg.text.split("\n");
    let i = 0;
    let para: string[] = [];
    const flushPara = () => {
      // trim leading/trailing empty lines of the paragraph run
      while (para.length && !para[0].trim()) para.shift();
      while (para.length && !para[para.length - 1].trim()) para.pop();
      if (para.length) blocks.push({ kind: "para", lines: para });
      para = [];
    };
    while (i < lines.length) {
      const line = lines[i];
      /* table */
      if (isTableRow(line) && i + 1 < lines.length && isTableSep(lines[i + 1])) {
        flushPara();
        const head = tableCells(line);
        i += 2;
        const rows: string[][] = [];
        while (i < lines.length && isTableRow(lines[i])) { rows.push(tableCells(lines[i])); i++; }
        blocks.push({ kind: "table", head, rows });
        continue;
      }
      /* heading */
      const h = line.match(/^\s*#{1,6}\s+(.+)/);
      if (h) { flushPara(); blocks.push({ kind: "heading", text: h[1] }); i++; continue; }
      /* horizontal rule */
      if (/^\s*(?:-{3,}|_{3,}|\*\*\*+)\s*$/.test(line)) { flushPara(); blocks.push({ kind: "hr" }); i++; continue; }
      /* bullet / numbered list runs */
      const bullet = line.match(/^\s*[-*]\s+(.+)/);
      const numbered = line.match(/^\s*\d{1,3}[.)]\s+(.+)/);
      if (bullet || numbered) {
        flushPara();
        const ordered = !!numbered;
        const items: string[] = [];
        while (i < lines.length) {
          const b = lines[i].match(/^\s*[-*]\s+(.+)/);
          const n = lines[i].match(/^\s*\d{1,3}[.)]\s+(.+)/);
          if (ordered && n) items.push(n[1]);
          else if (!ordered && b) items.push(b[1]);
          else break;
          i++;
        }
        blocks.push({ kind: "list", ordered, items });
        continue;
      }
      para.push(line);
      i++;
    }
    flushPara();
  }
  return blocks;
}

/* ---------------- render ---------------- */

function BlockView({ b, k }: { b: Block; k: string }) {
  switch (b.kind) {
    case "code":
      return (
        <pre className="bg-paper-2 border border-line rounded-lg px-3.5 py-3 overflow-x-auto my-2.5">
          <code className="font-mono text-[13px] leading-[1.55] whitespace-pre">{b.code}</code>
        </pre>
      );
    case "table":
      return (
        <div className="overflow-x-auto my-2.5 border border-line rounded-lg">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr>
                {b.head.map((c, i) => (
                  <th key={i} className="text-left px-3 py-2 border-b border-line bg-paper-3 font-semibold text-[12.5px] whitespace-nowrap">
                    {renderInline(c, `${k}-h${i}`)}
                  </th>
                ))}
              </tr>
            </thead>
            {b.rows.length > 0 && (
              <tbody>
                {b.rows.map((r, ri) => (
                  <tr key={ri}>
                    {b.head.map((_c, ci) => (
                      <td key={ci} className={`text-left px-3 py-2 align-top ${ri === b.rows.length - 1 ? "" : "border-b border-line"}`}>
                        {renderInline(r[ci] || "", `${k}-r${ri}c${ci}`)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            )}
          </table>
        </div>
      );
    case "heading":
      return <div className="font-bold text-[1.05em] mt-3 mb-1 first:mt-0">{renderInline(b.text, k)}</div>;
    case "hr":
      return <hr className="border-0 border-t border-line-strong my-3" />;
    case "list":
      return b.ordered ? (
        <ol className="my-1.5 pl-5 list-decimal space-y-0.5">
          {b.items.map((it, i) => <li key={i}>{renderInline(it, `${k}-l${i}`)}</li>)}
        </ol>
      ) : (
        <ul className="my-1.5 pl-5 list-disc space-y-0.5">
          {b.items.map((it, i) => <li key={i}>{renderInline(it, `${k}-l${i}`)}</li>)}
        </ul>
      );
    case "para":
      return (
        <p className="my-1.5 first:mt-0 last:mb-0">
          {b.lines.map((l, i) => (
            <React.Fragment key={i}>
              {i > 0 && <br />}
              {renderInline(l, `${k}-p${i}`)}
            </React.Fragment>
          ))}
        </p>
      );
  }
}

function MarkdownInner({ text }: { text: string }) {
  const blocks = parseBlocks(text || "");
  return (
    <div className="md-body break-words [overflow-wrap:anywhere]">
      {blocks.map((b, i) => <BlockView key={i} b={b} k={`b${i}`} />)}
    </div>
  );
}

/** Memoised so only the streaming bubble re-parses while text arrives. */
const Markdown = React.memo(MarkdownInner);
export default Markdown;
