"use client";
/* The mock centre (shared by /mock and the per-paper pages): every test on one shelf, with a search box and filters.

   Four shelves — Listening, Reading, Writing, Speaking — each a grid of
   small cards, three to a row, saying what the test is, how long it takes,
   your best band and whether one is still open. Filter by paper, by level,
   by what you have and have not sat; search by title. The Speaking shelf
   carries the month's predicted cards as named tests beside the random
   full mock. The three ways of looking back (Progress, Mistakes, Growth)
   live in the sidebar. */
import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { sfx } from "@/lib/sfx";
import { listTests as listReading, type TestCard as ReadCard } from "@/lib/reading";
import { listTests as listListening, type TestCard as ListenCard } from "@/lib/listening-mock";
import { listTests as listWriting, type TestCard as WriteCard } from "@/lib/writing";
import { mockList, type MockRow } from "@/lib/speaking";
import { PREDICTED_SETS, PREDICTED_SERIES } from "@/lib/mock-questions";
import { Mic, Headphones, FileText } from "@/components/Icons";

const CSS = `
  .mkw { max-width: 1120px; margin: 0 auto; padding: 34px 28px 90px; }
  @media (max-width: 900px) { .mkw { padding: 22px 16px 80px; } }
  .mkhead .k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .17em; text-transform: uppercase;
    color: var(--ink-3); display: flex; align-items: center; gap: 9px; }
  .mkhead .k .rule { width: 24px; height: 1px; background: var(--line-strong); }
  .mkhead h1 { font-family: var(--font-display); font-size: clamp(30px, 4.4vw, 46px); font-weight: 700;
    letter-spacing: -.032em; line-height: 1.03; margin-top: 10px; }
  .mkhead p { margin-top: 10px; color: var(--ink-2); font-weight: 300; font-size: 15px; line-height: 1.6; max-width: 62ch; }

  /* search + filters */
  .mk-tools { margin-top: 24px; display: flex; flex-direction: column; gap: 12px; }
  .mk-search { display: flex; align-items: center; gap: 10px; border: 1px solid var(--line-strong); border-radius: 14px;
    background: var(--paper); padding: 0 14px; height: 48px; }
  .mk-search:focus-within { border-color: var(--ink); box-shadow: var(--ring); }
  .mk-search svg { width: 18px; height: 18px; color: var(--ink-3); flex: none; }
  .mk-search input { flex: 1; border: none; background: none; outline: none; font: inherit; font-size: 15px; color: var(--ink); min-width: 0; }
  .mk-search button { border: none; background: none; color: var(--ink-3); cursor: pointer; font-size: 13px; }
  .mk-frow { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .mk-frow .lb { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); margin-right: 4px; width: 56px; }
  .mk-chip { border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px;
    padding: 7px 14px; font-size: 13px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 6px; }
  .mk-chip:hover { border-color: var(--ink); color: var(--ink); }
  .mk-chip.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .mk-chip i { font-style: normal; font-family: var(--font-mono); font-size: 10px; opacity: .7; }

  /* shelves */
  .mk-count { margin: 22px 0 4px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }
  .mk-shelf { margin-top: 22px; }
  .mk-sh { display: flex; align-items: baseline; gap: 12px; padding-bottom: 10px; border-bottom: 1px solid var(--line); margin-bottom: 12px; }
  .mk-sh h2 { font-family: var(--font-display); font-size: 21px; font-weight: 700; letter-spacing: -.02em; display: flex; align-items: center; gap: 9px; }
  .mk-sh h2 svg { width: 16px; height: 16px; color: var(--ink-3); }
  .mk-sh .n { font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }
  .mk-sh .more { margin-left: auto; font-size: 12.5px; color: var(--ink-3); text-decoration: none; }
  .mk-sh .more:hover { color: var(--ink); }
  .mk-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 860px) { .mk-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 540px) { .mk-grid { grid-template-columns: 1fr; } }

  /* one card */
  .mk-card { display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 13px; background: var(--paper);
    padding: 13px 14px 12px; color: inherit; min-width: 0; transition: border-color .14s; }
  .mk-card:hover { border-color: var(--ink); }
  .mk-card.open { border-color: var(--ink); box-shadow: inset 3px 0 0 var(--ink); }
  .mk-ct { display: flex; align-items: center; gap: 7px; }
  .mk-kind { display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em;
    text-transform: uppercase; color: var(--ink-3); }
  .mk-kind svg { width: 13px; height: 13px; }
  .mk-tag { margin-left: auto; font-family: var(--font-mono); font-size: 8.5px; letter-spacing: .1em; text-transform: uppercase;
    border: 1px solid var(--line-strong); border-radius: 100px; padding: 2px 7px; color: var(--ink-3); white-space: nowrap; }
  .mk-tag.live { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .mk-card b.t { margin-top: 8px; font-family: var(--font-display); font-size: 15.5px; font-weight: 700; letter-spacing: -.015em;
    line-height: 1.22; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; min-height: 2.44em; }
  .mk-meta { margin-top: 5px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-4);
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .mk-meta i { font-style: normal; margin: 0 5px; opacity: .6; }
  .mk-foot { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 10px; padding-top: 9px; border-top: 1px solid var(--line); }
  .mk-foot em { font-style: normal; font-size: 12px; font-weight: 600; color: var(--ink); border: 1px solid var(--ink);
    border-radius: 100px; padding: 4px 12px; transition: background .14s, color .14s; white-space: nowrap; }
  .mk-main { display: flex; flex-direction: column; color: inherit; text-decoration: none; min-width: 0; }
  .mk-main:hover .mk-foot em { background: var(--ink); color: var(--inv); }
  .mk-band { font-family: var(--font-mono); font-size: 9.5px; color: var(--ink-4); white-space: nowrap; }
  .mk-band b { font-family: var(--font-display); font-size: 15px; color: var(--ink); }
  /* sit one passage / part on its own */
  .mk-parts { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 9px; }
  .mk-parts span.l { font-family: var(--font-mono); font-size: 8.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4);
    align-self: center; margin-right: 2px; }
  .mk-part { display: inline-flex; align-items: center; gap: 5px; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px 9px;
    font-size: 11.5px; font-weight: 600; color: var(--ink-2); text-decoration: none; transition: border-color .14s, background .14s, color .14s; }
  .mk-part:hover { border-color: var(--ink); background: var(--ink); color: var(--inv); }
  .mk-part.open { border-color: var(--ink); box-shadow: inset 0 0 0 1px var(--ink); }
  .mk-part small { font-family: var(--font-mono); font-size: 9px; color: inherit; opacity: .7; }
  .mk-part:hover small { opacity: .9; }
  .mk-empty { border: 1px dashed var(--line-strong); border-radius: 14px; padding: 28px; text-align: center; color: var(--ink-3); font-size: 14px; }
  .mk-skel { height: 118px; border-radius: 13px; background: var(--paper-2); border: 1px solid var(--line); }
`;

type Kind = "listening" | "reading" | "writing" | "speaking";
type Status = "new" | "open" | "done";
interface Item {
  key: string; kind: Kind; title: string; blurb: string; level: string; series: string;
  minutes: number; count: string; best: number | null; attempts: number; open: boolean; href: string; status: Status;
  /** short line under the title; falls back to minutes · count */
  meta?: string;
  /** single passages / parts that can be sat on their own */
  parts?: { key: string; label: string; title?: string; href: string; best: number | null; attempts: number; open: boolean }[];
}

const ORDER: Kind[] = ["listening", "reading", "writing", "speaking"];
const KIND_LABEL: Record<Kind, string> = { listening: "Listening", reading: "Reading", writing: "Writing", speaking: "Speaking" };
const KIND_ICON: Record<Kind, React.ReactNode> = {
  listening: <Headphones size={14} />, reading: <FileText size={14} />,
  writing: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></svg>,
  speaking: <Mic size={14} />,
};

const status = (open: string | null, attempts: number): Status => open ? "open" : attempts > 0 ? "done" : "new";
const levelOf = (kind: string) => /general/i.test(kind) ? "General" : "Academic";

function shape(r: ReadCard[], l: ListenCard[], w: WriteCard[], s: MockRow[]): Item[] {
  const out: Item[] = [];
  l.forEach((t) => out.push({
    key: `l-${t.slug}`, kind: "listening", title: t.title, level: levelOf(t.kind), series: t.series,
    blurb: `${t.sections.length} parts · ${t.questions} questions · one recording, played once`,
    minutes: t.minutes, count: `${t.questions} questions`, best: t.best, attempts: t.attempts, open: !!t.open,
    href: `/mock/listening/${t.slug}`, status: status(t.open, t.attempts),
    parts: t.has_parts ? t.sections.map((s) => {
      const st = t.parts?.[String(s.n)];
      return { key: String(s.n), label: `Part ${s.n}`, title: s.title, href: `/mock/listening/${t.slug}?part=${s.n}`,
        best: st?.best ?? null, attempts: st?.attempts ?? 0, open: !!st?.open };
    }) : undefined,
  }));
  r.forEach((t) => out.push({
    key: `r-${t.slug}`, kind: "reading", title: t.title, level: levelOf(t.kind), series: t.series,
    blurb: t.passages.map((p) => p.title).join(" · "),
    minutes: t.minutes, count: `${t.questions} questions`, best: t.best, attempts: t.attempts, open: !!t.open,
    href: `/mock/reading/${t.slug}`, status: status(t.open, t.attempts),
    parts: t.passages.map((p) => {
      const st = t.parts?.[String(p.n)];
      return { key: String(p.n), label: `Passage ${p.n}`, title: p.title, href: `/mock/reading/${t.slug}?part=${p.n}`,
        best: st?.best ?? null, attempts: st?.attempts ?? 0, open: !!st?.open };
    }),
  }));
  w.forEach((t) => out.push({
    key: `w-${t.slug}`, kind: "writing", title: t.title, level: levelOf(t.kind), series: t.series,
    blurb: "Task 1 and Task 2 under exam time, marked on the four criteria",
    minutes: t.minutes, count: `${t.tasks.length} tasks`, best: t.best, attempts: t.attempts, open: !!t.open,
    href: `/mock/writing/${t.slug}`, status: status(t.open, t.attempts),
  }));

  /* speaking: predicted sets are matched to past sittings by their cue-card title */
  const bandOf = (m: MockRow) => { const b = Number(m.scores?.overall); return Number.isFinite(b) && b > 0 ? b : null; };
  const sat = (rows: MockRow[]) => {
    const bands = rows.map(bandOf).filter((b): b is number => b !== null);
    return { attempts: rows.length, best: bands.length ? Math.max(...bands) : null };
  };
  const predictedTitles = new Set(PREDICTED_SETS.map((p) => p.part2.title));
  PREDICTED_SETS.forEach((p, i) => {
    const mine = sat(s.filter((m) => m.part2_topic === p.part2.title));
    out.push({
      key: `s-${p.id}`, kind: "speaking", title: p.title, level: "Academic", series: p.series,
      blurb: `Part 1: ${p.topics.join(" & ")} · Part 2 card · Part 3 discussion`,
      meta: `Card ${i + 1} · ${p.topics.join(" · ")}`,
      minutes: 14, count: "3 parts", best: mine.best, attempts: mine.attempts, open: false,
      href: `/speaking?start=mock&set=${p.id}`, status: mine.attempts ? "done" : "new",
    });
  });
  const rnd = sat(s.filter((m) => !predictedTitles.has(String(m.part2_topic || ""))));
  out.push({
    key: "s-random", kind: "speaking", title: "Full mock · random card", level: "Academic", series: "Flamona",
    blurb: "A card drawn from the bank of 88 — no two sittings alike",
    minutes: 14, count: "3 parts", best: rnd.best, attempts: rnd.attempts, open: false, href: "/speaking?start=mock", status: rnd.attempts ? "done" : "new",
  });
  return out;
}

export default function MockLibrary({ initialKind = "all" }: { initialKind?: Kind | "all" }) {
  const [items, setItems] = useState<Item[] | null>(null);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<Kind | "all">(initialKind);
  const [level, setLevel] = useState<"all" | "Academic" | "General">("all");
  const [st, setSt] = useState<Status | "all">("all");

  useEffect(() => {
    let alive = true;
    /* a list that never answers (offline, blocked) must not leave the shelf on "Loading" */
    const soon = <T,>(p: Promise<T[]>): Promise<T[]> => Promise.race([p.catch(() => [] as T[]), new Promise<T[]>((res) => setTimeout(() => res([]), 9000))]);
    void Promise.all([soon(listReading()), soon(listListening()), soon(listWriting()), soon(mockList())])
      .then(([r, l, w, s]) => { if (alive) setItems(shape(r, l, w, s)); });
    return () => { alive = false; };
  }, []);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (items || []).filter((it) =>
      (kind === "all" || it.kind === kind) &&
      (level === "all" || it.level === level) &&
      (st === "all" || it.status === st) &&
      (!needle || `${it.title} ${it.blurb} ${it.series} ${KIND_LABEL[it.kind]}`.toLowerCase().includes(needle)));
  }, [items, q, kind, level, st]);

  const n = (k: Kind | "all") => (items || []).filter((i) => k === "all" || i.kind === k).length;
  const sat = (items || []).reduce((a, i) => a + i.attempts, 0);
  const shelves = ORDER.map((k) => ({ kind: k, items: shown.filter((i) => i.kind === k) })).filter((s) => s.items.length);

  return (
    <div className="mkw">
      <style>{CSS}</style>
      <header className="mkhead">
        <div className="k"><span className="rule" />Mock tests</div>
        <h1>IELTS mock tests.</h1>
        <p>The four papers, sat the way the computer-delivered test is sat: the same screen, the same clock, marked to a band. Pick a paper, or search.</p>
      </header>

      <div className="mk-tools">
        <label className="mk-search">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" aria-hidden><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></svg>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tests — e.g. reading, crowded place, task 2…" aria-label="Search tests" />
          {q && <button onClick={() => setQ("")}>Clear</button>}
        </label>
        <div className="mk-frow">
          <span className="lb">Paper</span>
          {(["all", "listening", "reading", "writing", "speaking"] as const).map((k) => (
            <button key={k} className={`mk-chip ${kind === k ? "on" : ""}`} onClick={() => { sfx.tap(); setKind(k); }}>
              {k === "all" ? "All" : KIND_LABEL[k]} <i>{n(k)}</i>
            </button>
          ))}
        </div>
        <div className="mk-frow">
          <span className="lb">Level</span>
          {(["all", "Academic", "General"] as const).map((l) => (
            <button key={l} className={`mk-chip ${level === l ? "on" : ""}`} onClick={() => setLevel(l)}>{l === "all" ? "All" : l}</button>
          ))}
          <span className="lb" style={{ marginLeft: 12 }}>Status</span>
          {(["all", "new", "open", "done"] as const).map((s) => (
            <button key={s} className={`mk-chip ${st === s ? "on" : ""}`} onClick={() => setSt(s)}>
              {s === "all" ? "All" : s === "new" ? "Not sat" : s === "open" ? "In progress" : "Sat"}
            </button>
          ))}
        </div>
      </div>

      <div className="mk-count">{items ? `${shown.length} test${shown.length === 1 ? "" : "s"} · ${sat} sat` : "Loading"}</div>

      {!items ? (
        <div className="mk-shelf"><div className="mk-grid">{[0, 1, 2, 3, 4, 5].map((i) => <div className="mk-skel" key={i} />)}</div></div>
      ) : shelves.length === 0 ? (
        <div className="mk-empty" style={{ marginTop: 14 }}>Nothing matches. Clear the search or pick another filter.</div>
      ) : shelves.map((sh) => (
        <section className="mk-shelf" key={sh.kind}>
          <div className="mk-sh">
            <h2>{KIND_ICON[sh.kind]}{KIND_LABEL[sh.kind]}</h2>
            <span className="n">{sh.items.length} test{sh.items.length === 1 ? "" : "s"}</span>
            {sh.kind === "speaking" && <Link href="/mock/speaking" className="more">How the paper works →</Link>}
          </div>
          <div className="mk-grid">
            {sh.items.map((it) => (
              <div key={it.key} className={`mk-card ${it.open ? "open" : ""}`} title={it.blurb}>
                <Link href={it.href} className="mk-main" onClick={() => sfx.tap()}>
                  <div className="mk-ct">
                    <span className="mk-kind">{KIND_ICON[it.kind]}{it.series === PREDICTED_SERIES ? "Predicted · 1–9 Sep" : it.level}</span>
                    <span className={`mk-tag ${it.open ? "live" : ""}`}>{it.open ? "In progress" : it.attempts ? `Sat ×${it.attempts}` : "New"}</span>
                  </div>
                  <b className="t">{it.title}</b>
                  <div className="mk-meta">{it.minutes} min<i>·</i>{it.meta || it.count}</div>
                  <div className="mk-foot">
                    <span className="mk-band">{it.best !== null ? <>Best <b>{Number(it.best).toFixed(1)}</b></> : "No band yet"}</span>
                    <em>{it.open ? "Resume" : it.attempts ? "Sit again" : "Full test"}</em>
                  </div>
                </Link>
                {it.parts && it.parts.length > 0 && (
                  <div className="mk-parts">
                    <span className="l">Or just</span>
                    {it.parts.map((p) => (
                      <Link href={p.href} key={p.key} className={`mk-part ${p.open ? "open" : ""}`} onClick={() => sfx.tap()}
                        title={`${p.label}${p.title ? ` — ${p.title}` : ""}${p.open ? " · in progress" : p.attempts ? ` · sat ×${p.attempts}` : ""}`}>
                        {p.label}{p.best !== null ? <small>{Number(p.best).toFixed(1)}</small> : p.open ? <small>…</small> : null}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
