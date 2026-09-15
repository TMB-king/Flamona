"use client";
/* ============================================================
   Writing · Practice · Samples.

   Twenty answers written at band 7 and band 8, shown the way a
   teacher shows them on a board: the question at the top, the
   figure beside it, then the answer itself with every sentence
   marked for the job it is doing — paraphrase, position, data,
   reason, example, link, topic word. Under it, the plan the
   writer worked from, the vocabulary worth stealing, two
   sentences rewritten from a lower band, and the examiner's
   reading of why the script sits where it sits.

   Then the part that matters most: Rewrite. The text fades and
   you type it out yourself.

   The annotation colours are the ONLY colour in Flamona. They
   are a teaching instrument, not brand, and each one always
   arrives with its name written next to it, so the meaning never
   depends on seeing the colour.
   ============================================================ */
import React, { useEffect, useMemo, useState } from "react";
import { sfx } from "@/lib/sfx";
import { useT, useLang } from "@/lib/i18n";
import { useVocab } from "@/lib/store";
import { Check, ChevronLeft, Pen, Search, Star } from "@/components/Icons";
import Rewrite from "@/components/write/Rewrite";
import {
  SAMPLES, ROLES, ROLE_EN, ROLE_UZ, parseLine, plainParas, recordOf, saveRun, claimXp,
  type Sample, type Role, type TypeRecord,
} from "@/lib/samples";

const CSS = `
  /* ---- the annotation palette. Seven jobs, seven inks. ---- */
  .sm { --a-p:#A8481A; --a-o:#17458F; --a-d:#0C6060; --a-r:#5E3492; --a-e:#1A5F34; --a-c:#98223A; --a-v:#7A5806; }
  .dark .sm { --a-p:#E8A46A; --a-o:#8FB6F5; --a-d:#5FC7C0; --a-r:#C0A0EA; --a-e:#79C98E; --a-c:#EE8D9C; --a-v:#D9BA63; }

  /* ---------------------------------------------------- shelf */
  .sm-tools { display: flex; flex-direction: column; gap: 11px; margin-bottom: 20px; }
  .sm-search { display: flex; align-items: center; gap: 10px; border: 1px solid var(--line-strong); border-radius: 14px;
    background: var(--paper); padding: 0 14px; height: 46px; }
  .sm-search:focus-within { border-color: var(--ink); box-shadow: var(--ring); }
  .sm-search svg { color: var(--ink-3); flex: none; }
  .sm-search input { flex: 1; border: none; background: none; outline: none; font: inherit; font-size: 15px; color: var(--ink); min-width: 0; }
  .sm-frow { display: flex; flex-wrap: wrap; gap: 7px; align-items: center; }
  .sm-frow .lb { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4); width: 54px; }
  .sm-chip { border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2); border-radius: 100px;
    padding: 6px 13px; font-size: 12.5px; font-weight: 600; cursor: pointer; }
  .sm-chip:hover { border-color: var(--ink); color: var(--ink); }
  .sm-chip.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }

  .sm-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
  @media (max-width: 760px) { .sm-grid { grid-template-columns: 1fr; } }
  .sm-card { text-align: left; border: 1px solid var(--line); border-radius: 15px; background: var(--paper); padding: 15px 16px 13px;
    cursor: pointer; display: flex; flex-direction: column; min-width: 0; transition: border-color .14s, transform .14s; font: inherit; color: inherit; }
  .sm-card:hover { border-color: var(--ink); transform: translateY(-1px); }
  .sm-top { display: flex; align-items: center; gap: 8px; }
  .sm-kind { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .sm-band { margin-left: auto; font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase;
    border: 1px solid var(--ink); border-radius: 100px; padding: 2px 8px; background: var(--ink); color: var(--inv); white-space: nowrap; }
  .sm-band.b7 { background: var(--paper); color: var(--ink); }
  .sm-card b.t { margin-top: 9px; padding-bottom: 1px; font-family: var(--font-display); font-size: 16.5px; font-weight: 700; letter-spacing: -.018em; line-height: 1.25; }
  .sm-card p { margin-top: 6px; font-size: 13px; color: var(--ink-3); line-height: 1.55; display: -webkit-box; -webkit-line-clamp: 2;
    -webkit-box-orient: vertical; overflow: hidden; min-height: 2.9em; }
  .sm-foot { margin-top: auto; padding-top: 10px; border-top: 1px solid var(--line); display: flex; align-items: center; gap: 10px;
    font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .07em; text-transform: uppercase; color: var(--ink-4); }
  .sm-foot em { font-style: normal; margin-left: auto; color: var(--ink-2); display: inline-flex; align-items: center; gap: 5px; }

  /* ---------------------------------------------------- reader */
  .sm-back { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line-strong); background: var(--paper);
    cursor: pointer; padding: 7px 14px 7px 11px; border-radius: 100px; font-size: 12.5px; font-weight: 600; color: var(--ink-2); }
  .sm-back:hover { border-color: var(--ink); color: var(--ink); }
  .sm-endnav { margin-top: 30px; padding-top: 20px; border-top: 1px solid var(--line); display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .sm-endnav .nx { margin-left: auto; display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--ink); background: var(--ink);
    color: var(--inv); border-radius: 100px; padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
  .sm-endnav .nx:hover { opacity: .88; }
  @media (max-width: 520px) { .sm-endnav .nx { margin-left: 0; width: 100%; justify-content: center; } .sm-back { width: 100%; justify-content: center; } }
  .sm-h { margin-top: 14px; display: flex; align-items: flex-end; gap: 16px; flex-wrap: wrap; }
  .sm-h h2 { font-family: var(--font-display); font-size: clamp(25px, 3.6vw, 36px); font-weight: 700; letter-spacing: -.03em; line-height: 1.08; }
  .sm-h .meta { font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); margin-bottom: 5px; }

  /* the question — a plain sheet. The graph paper that used to sit behind it
     fought with the text and made the card look cheap. */
  .sm-q { margin-top: 18px; border: 1px solid var(--line); border-left: 2px solid var(--ink); border-radius: 4px 14px 14px 4px;
    padding: 16px 20px 18px; background: var(--paper-2); }
  .sm-q h3 { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-4); }
  .sm-q .qp { margin-top: 7px; max-width: 72ch; }
  .sm-q .qp p { font-size: 15.5px; line-height: 1.6; color: var(--ink); text-align: justify; text-justify: inter-word; }
  @media (max-width: 720px) { .sm-q .qp p { text-align: left; } }
  .sm-q .qp p + p { margin-top: 7px; color: var(--ink-2); font-size: 14.5px; }
  .sm-fig { margin-top: 14px; border: 1px solid var(--line); border-radius: 12px; background: var(--paper); padding: 14px; }
  /* the figure is a figure, not a billboard — it stops growing once it is legible */
  .sm-fig > div, .sm-fig img { max-width: 720px; margin-inline: auto; }
  .sm-fig img { width: 100%; height: auto; display: block; border-radius: 6px; }
  .dark .sm-fig img { filter: invert(1) hue-rotate(180deg); }
  .sm-fig figcaption { margin-top: 9px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }

  /* the legend */
  .sm-key { margin-top: 22px; display: flex; align-items: center; gap: 7px 8px; flex-wrap: wrap; }
  .sm-key .lb { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-4);
    margin-right: 3px; flex: none; }
  .sm-kc { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line); border-radius: 100px; padding: 4px 11px 4px 8px;
    font-size: 12px; font-weight: 600; background: var(--paper); cursor: pointer; color: var(--ink-2); }
  .sm-kc:hover { border-color: var(--line-strong); }
  .sm-kc i { width: 9px; height: 9px; border-radius: 2px; display: inline-block; flex: none; }
  .sm-kc.off { opacity: .38; }
  .sm-kc.off i { background: var(--ink-4) !important; }

  /* Analysis ↔ Plain, as one control in the answer's header */
  .sm-seg { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 100px; overflow: hidden; background: var(--paper); }
  .sm-seg button { border: none; background: none; cursor: pointer; font: inherit; font-size: 12px; font-weight: 600; color: var(--ink-3);
    padding: 6px 13px; }
  .sm-seg button.on { background: var(--ink); color: var(--inv); }

  /* the answer */
  .sm-ans { margin-top: 22px; border: 1px solid var(--line-strong); border-radius: 18px; background: var(--paper); overflow: hidden; }
  .sm-ans header { display: flex; align-items: center; gap: 10px 12px; padding: 12px 20px; border-bottom: 1px solid var(--line);
    background: var(--paper-2); flex-wrap: wrap; }
  .sm-ans header b { font-family: var(--font-display); font-size: 16px; font-weight: 700; letter-spacing: -.02em; }
  .sm-ans header span { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .sm-ans .go { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--ink); background: var(--ink); color: var(--inv);
    border-radius: 100px; padding: 8px 16px; font-size: 13px; font-weight: 600; cursor: pointer; }
  .sm-ans .go:hover { opacity: .88; }
  .sm-para { display: grid; grid-template-columns: 116px minmax(0, 66ch); gap: 24px; justify-content: start;
    padding: 22px 26px; border-bottom: 1px dashed var(--line); }
  .sm-para:last-child { border-bottom: none; }
  @media (max-width: 780px) { .sm-para { grid-template-columns: minmax(0, 1fr); gap: 9px; padding: 17px 16px; } }
  .sm-role { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4);
    line-height: 1.65; padding-top: 6px; hyphens: none; user-select: none; -webkit-user-select: none; }
  /* Justified, the way the article reader sets its body — and on a narrow
     screen it falls back to ragged right, where justification opens rivers. */
  .sm-text { font-size: 16.5px; line-height: 1.85; color: var(--ink); text-align: justify; text-justify: inter-word; hyphens: auto; }
  @media (max-width: 720px) { .sm-text { text-align: left; hyphens: none; } }
  @media (max-width: 640px) { .sm-text { font-size: 15.5px; line-height: 1.8; } }
  /* The model answer cannot be selected. The point of this page is that you
     write the sentence out yourself; a copy-paste into the drill teaches nothing. */
  .sm-ans .sm-text, .sm-ans .sm-role { user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; }
  /* A run is marked by the COLOUR OF THE TEXT and nothing else. Underlining every
     clause turned the page into ruled paper and cut through every descender. */
  .sm-run { font-weight: 500; }
  .sm-chipm { display: inline-block; user-select: none; -webkit-user-select: none; font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase;
    border: 1px solid currentColor; border-radius: 5px; padding: 1px 6px 2px; margin: 0 7px 0 0; white-space: nowrap;
    line-height: 1.35; transform: translateY(-1px); }
  .sm-ans.bare .sm-run { color: inherit !important; font-weight: inherit; }
  .sm-ans.bare .sm-chipm { display: none; }

  /* plan · vocabulary · versions · notes */
  .sm-sec { margin-top: 26px; }
  .sm-sec > h3 { font-family: var(--font-mono); font-size: 10px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3);
    display: flex; align-items: center; gap: 10px; }
  .sm-sec > h3 i { flex: 1; height: 1px; background: var(--line); font-style: normal; }
  .sm-plan { margin-top: 13px; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 900px) { .sm-plan { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  @media (max-width: 520px) { .sm-plan { grid-template-columns: 1fr; } }
  .sm-box { border: 1.5px dashed var(--line-strong); border-radius: 13px; padding: 13px 14px; background: var(--paper); }
  .sm-box b { font-family: var(--font-display); font-size: 14px; font-weight: 700; letter-spacing: -.01em; }
  .sm-box ul { margin-top: 8px; display: flex; flex-direction: column; gap: 6px; }
  .sm-box li { list-style: none; font-size: 13px; line-height: 1.5; color: var(--ink-2); padding-left: 14px; position: relative; }
  .sm-box li::before { content: "·"; position: absolute; left: 3px; color: var(--ink-4); }

  .sm-vocab { margin-top: 13px; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 820px) { .sm-vocab { grid-template-columns: 1fr; } }
  .sm-vc { border: 1px solid var(--line); border-radius: 13px; overflow: hidden; background: var(--paper); }
  .sm-vc h4 { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em; text-transform: uppercase; padding: 10px 14px;
    border-bottom: 1px solid var(--line); display: flex; align-items: center; gap: 7px; }
  .sm-vc h4 i { width: 9px; height: 9px; border-radius: 2px; display: inline-block; }
  .sm-vc dl { padding: 4px 14px 12px; }
  .sm-vc dt { margin-top: 9px; font-size: 14px; font-weight: 600; color: var(--ink); }
  .sm-vc dd { font-size: 12.5px; color: var(--ink-3); margin-top: 1px; }

  .sm-lift { margin-top: 13px; display: flex; flex-direction: column; gap: 10px; }
  .sm-lp { border: 1px solid var(--line); border-radius: 13px; overflow: hidden; }
  .sm-lp .two { display: grid; grid-template-columns: 1fr 1fr; }
  @media (max-width: 700px) { .sm-lp .two { grid-template-columns: 1fr; } }
  .sm-lp .side { padding: 14px 16px; font-size: 14.5px; line-height: 1.6; }
  .sm-lp .side:first-child { border-right: 1px solid var(--line); color: var(--ink-3); }
  @media (max-width: 700px) { .sm-lp .side:first-child { border-right: none; border-bottom: 1px solid var(--line); } }
  .sm-lp .side span { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .14em; text-transform: uppercase;
    color: var(--ink-4); margin-bottom: 6px; }
  .sm-lp .why { border-top: 1px dashed var(--line); padding: 11px 16px; font-size: 13px; color: var(--ink-2); background: var(--paper-2); line-height: 1.55; }

  .sm-why { margin-top: 13px; border: 1px solid var(--line); border-radius: 14px; overflow: hidden; }
  .sm-wr { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 16px; padding: 13px 16px; border-bottom: 1px solid var(--line); }
  .sm-wr:last-child { border-bottom: none; }
  @media (max-width: 640px) { .sm-wr { grid-template-columns: 1fr; gap: 4px; } }
  .sm-wr b { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); padding-top: 3px; }
  .sm-wr p { font-size: 14px; line-height: 1.65; color: var(--ink-2); }
  .sm-ceil { margin-top: 12px; border-left: 2px solid var(--ink); padding: 4px 0 4px 16px; font-size: 14.5px; line-height: 1.68; color: var(--ink-2); }
  .sm-rec { display: inline-flex; align-items: center; gap: 7px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em;
    text-transform: uppercase; color: var(--ink-3); border: 1px solid var(--line-strong); border-radius: 100px; padding: 5px 12px; }
`;

const roleColor = (k: Role) => `var(--a-${k})`;

/* one annotated paragraph */
function Line({ src, on, name }: { src: string; on: Set<Role>; name: (k: Role) => string }) {
  return (
    <>{parseLine(src).map((tk, i) => {
      if (tk.t === "text") return <React.Fragment key={i}>{tk.s}</React.Fragment>;
      if (!on.has(tk.k)) return tk.t === "chip" ? null : <React.Fragment key={i}>{tk.s}</React.Fragment>;
      if (tk.t === "chip") return <span key={i} className="sm-chipm" style={{ color: roleColor(tk.k) }}>{tk.s}</span>;
      return <span key={i} className="sm-run" style={{ color: roleColor(tk.k) }} title={name(tk.k)}>{tk.s}</span>;
    })}</>
  );
}

export default function Samples() {
  const t = useT();
  const lang = useLang();
  const { addXp } = useVocab();
  const [open, setOpen] = useState<Sample | null>(null);
  const [q, setQ] = useState("");
  const [task, setTask] = useState<"all" | 1 | 2>("all");
  const [band, setBand] = useState<"all" | 7 | 8>("all");
  const [on, setOn] = useState<Set<Role>>(new Set(ROLES));
  const [typing, setTyping] = useState(false);
  const [recs, setRecs] = useState<Record<string, TypeRecord | null>>({});
  const [won, setWon] = useState(0);

  const roleName = (k: Role) => (lang === "uz" ? ROLE_UZ : ROLE_EN)[k];

  useEffect(() => {
    const m: Record<string, TypeRecord | null> = {};
    SAMPLES.forEach((s) => { m[s.id] = recordOf(s.id); });
    setRecs(m);
  }, []);

  const shown = useMemo(() => {
    const n = q.trim().toLowerCase();
    return SAMPLES.filter((s) =>
      (task === "all" || s.task === task) &&
      (band === "all" || s.band === band) &&
      (!n || `${s.title} ${s.kind} ${s.prompt}`.toLowerCase().includes(n)));
  }, [q, task, band]);

  const flip = (k: Role) => setOn((p) => { const c = new Set(p); if (c.has(k)) c.delete(k); else c.add(k); return c; });

  /* ------------------------------------------------------- shelf */
  if (!open) return (
    <div className="sm">
      <style>{CSS}</style>
      <div className="sm-tools">
        <label className="sm-search">
          <Search size={17} />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("Search samples — bar chart, opinion, traffic…")} aria-label={t("Search samples")} />
        </label>
        <div className="sm-frow">
          <span className="lb">{t("Task")}</span>
          {([["all", t("All")], [1, "Task 1"], [2, "Task 2"]] as const).map(([k, l]) => (
            <button key={String(k)} type="button" className={`sm-chip ${task === k ? "on" : ""}`} onClick={() => { setTask(k as typeof task); sfx.tap(); }}>{l}</button>
          ))}
          <span className="lb" style={{ marginLeft: 10, width: "auto", marginRight: 4 }}>{t("Band")}</span>
          {([["all", t("All")], [7, "Band 7"], [8, "Band 8"]] as const).map(([k, l]) => (
            <button key={String(k)} type="button" className={`sm-chip ${band === k ? "on" : ""}`} onClick={() => { setBand(k as typeof band); sfx.tap(); }}>{l}</button>
          ))}
        </div>
      </div>

      <div className="sm-grid">
        {shown.map((s) => {
          const r = recs[s.id];
          return (
            <button key={s.id} type="button" className="sm-card" onClick={() => { setOpen(s); setTyping(false); sfx.pop(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              <div className="sm-top">
                <span className="sm-kind">Task {s.task} · {s.kind}</span>
                <span className={`sm-band ${s.band === 7 ? "b7" : ""}`}>Band {s.band}</span>
              </div>
              <b className="t">{s.title}</b>
              <p>{s.prompt.split("\n")[0]}</p>
              <div className="sm-foot">
                {s.words} {t("words")} · {s.minutes} min
                {r ? <em><Check size={12} />{r.wpm} wpm · {r.acc}%</em> : <em>{t("Read & rewrite")}</em>}
              </div>
            </button>
          );
        })}
      </div>
      {shown.length === 0 && <div style={{ border: "1px dashed var(--line-strong)", borderRadius: 14, padding: 28, textAlign: "center", color: "var(--ink-3)" }}>{t("Nothing matches. Clear the search.")}</div>}
    </div>
  );

  /* ------------------------------------------------------ reader */
  const s = open;
  const rec = recs[s.id];
  const paras = plainParas(s);
  const back = () => { setOpen(null); setTyping(false); setWon(0); sfx.tap(); window.scrollTo({ top: 0, behavior: "smooth" }); };
  /* the next one along the shelf, so a reader is never a dead end */
  const idx = SAMPLES.findIndex((x) => x.id === s.id);
  const next = idx >= 0 && idx + 1 < SAMPLES.length ? SAMPLES[idx + 1] : null;

  return (
    <div className="sm">
      <style>{CSS}</style>
      <button type="button" className="sm-back" onClick={back}>
        <ChevronLeft size={14} />{t("Back to all samples")}
      </button>

      <div className="sm-h">
        <div style={{ minWidth: 0 }}>
          <div className="meta">Task {s.task} · {s.kind} · Band {s.band} · {s.words} {t("words")}</div>
          <h2>{s.title}</h2>
        </div>
        <span style={{ flex: 1 }} />
        {rec && <span className="sm-rec"><Star size={12} />{t("Your best")} {rec.wpm} wpm · {rec.acc}%</span>}
      </div>

      <div className="sm-q">
        <h3>{t("The question")}</h3>
        <div className="qp">{s.prompt.split(/\n{2,}/).map((line, i) => <p key={i}>{line}</p>)}</div>
        {s.figure && (
          <figure className="sm-fig">
            {s.figure.svg
              ? <div dangerouslySetInnerHTML={{ __html: s.figure.svg }} />
              : <img src={s.figure.img} alt={s.figure.alt || s.figure.caption} loading="lazy" />}
            {!s.figure.svg && <figcaption>{s.figure.caption}</figcaption>}
          </figure>
        )}
      </div>

      {!typing && (
        <div className="sm-key">
          <span className="lb">{t("Colour key")}</span>
          {ROLES.map((k) => (
            <button key={k} type="button" className={`sm-kc ${on.has(k) ? "" : "off"}`} onClick={() => flip(k)} title={t("Show or hide this mark")}>
              <i style={{ background: roleColor(k) }} />{roleName(k)}
            </button>
          ))}
        </div>
      )}

      {typing ? (
        <div style={{ marginTop: 22 }}>
          <Rewrite
            paras={paras}
            labels={s.paras.map((p) => p.role)}
            onClose={() => { setTyping(false); setWon(0); }}
            onFinish={(wpm, acc) => {
              const next = saveRun(s.id, wpm, acc);
              setRecs((m) => ({ ...m, [s.id]: next }));
              const xp = claimXp(s.id, acc);
              if (xp) { addXp(xp); setWon(xp); }
            }}
          />
          {won > 0 && (
            <div className="sm-ceil" style={{ marginTop: 14 }}>
              <b>+{won} XP</b> — {t("for copying this answer out accurately. XP is paid once per sample; your speed record keeps updating every run.")}
            </div>
          )}
        </div>
      ) : (
        <div className={`sm-ans ${on.size ? "" : "bare"}`}
          onCopy={(e) => e.preventDefault()} onCut={(e) => e.preventDefault()} onContextMenu={(e) => e.preventDefault()}>
          <header>
            <b>{t("The answer")}</b>
            <span>Band {s.band} · {s.words} {t("words")}</span>
            <span style={{ flex: 1 }} />
            <div className="sm-seg" role="group" aria-label={t("Analysis")}>
              <button type="button" className={on.size ? "on" : ""} onClick={() => setOn(new Set(ROLES))}>{t("Analysis")}</button>
              <button type="button" className={on.size ? "" : "on"} onClick={() => setOn(new Set())}>{t("Plain")}</button>
            </div>
            <button type="button" className="go" onClick={() => { setTyping(true); sfx.pop(); setTimeout(() => document.querySelector(".rw-wrap")?.scrollIntoView({ behavior: "smooth", block: "start" }), 60); }}>
              <Pen size={14} />{t("Rewrite it")}
            </button>
          </header>
          {s.paras.map((p, i) => (
            <div className="sm-para" key={i}>
              <div className="sm-role">{p.role}</div>
              <div className="sm-text"><Line src={p.text} on={on} name={roleName} /></div>
            </div>
          ))}
        </div>
      )}

      {!typing && (
        <>
          <section className="sm-sec">
            <h3>{t("The plan behind it")}<i /></h3>
            <div className="sm-plan">
              {s.plan.map((b, i) => (
                <div className="sm-box" key={i}>
                  <b>{b.box}</b>
                  <ul>{b.lines.map((l, j) => <li key={j}>{l}</li>)}</ul>
                </div>
              ))}
            </div>
          </section>

          <section className="sm-sec">
            <h3>{t("Vocabulary worth stealing")}<i /></h3>
            <div className="sm-vocab">
              {s.vocab.map((c, i) => (
                <div className="sm-vc" key={i}>
                  <h4 style={{ color: roleColor(c.k) }}><i style={{ background: roleColor(c.k) }} />{c.head}</h4>
                  <dl>{c.items.map((it, j) => (
                    <React.Fragment key={j}><dt>{it.en}</dt><dd>{it.uz}</dd></React.Fragment>
                  ))}</dl>
                </div>
              ))}
            </div>
          </section>

          <section className="sm-sec">
            <h3>{t("The same idea, twice")}<i /></h3>
            <div className="sm-lift">
              {s.lift.map((l, i) => (
                <div className="sm-lp" key={i}>
                  <div className="two">
                    <div className="side"><span>{t("Version I")}</span>{l.from}</div>
                    <div className="side"><span>{t("Version II")}</span>{l.to}</div>
                  </div>
                  <div className="why">{l.why}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="sm-sec">
            <h3>{t("Why this is band")} {s.band}<i /></h3>
            <div className="sm-why">
              {s.why.map((w, i) => (
                <div className="sm-wr" key={i}><b>{w.crit}</b><p>{w.note}</p></div>
              ))}
            </div>
            <div className="sm-ceil">{s.ceiling}</div>
          </section>

          <nav className="sm-endnav">
            <button type="button" className="sm-back" onClick={back}>
              <ChevronLeft size={14} />{t("Back to all samples")}
            </button>
            {next && (
              <button type="button" className="nx" onClick={() => {
                setOpen(next); setTyping(false); setWon(0); sfx.pop();
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}>
                {t("Next sample")} · {next.title} <ChevronLeft size={14} style={{ transform: "rotate(180deg)" }} />
              </button>
            )}
          </nav>
        </>
      )}
    </div>
  );
}
