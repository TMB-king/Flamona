"use client";
/* The Lamp — the front page of Flamona's daily magazine.
   Today's issue sits at the top, large; the mornings before it follow as a
   quiet list. A level chip decides which of the three versions you read. */
import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { sfx } from "@/lib/sfx";
import {
  fetchFeed, readLampLevel, writeLampLevel, issueDate, CAT_LABEL,
  LAMP_LEVELS, LEVEL_LABEL, LEVEL_NOTE, type LampCover, type LampLevel,
} from "@/lib/lamp";

const CSS = `
  .lm-head { padding: 44px 0 4px; display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; flex-wrap: wrap; }
  .lm-kick { font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-3); display: flex; align-items: center; gap: 9px; }
  .lm-kick .rule { width: 26px; height: 1px; background: var(--line-strong); display: inline-block; }
  .lm-head h1 { font-family: var(--font-display); font-size: clamp(40px, 6.5vw, 68px); font-weight: 700; letter-spacing: -.035em; line-height: .98; margin-top: 12px; }
  .lm-head p { margin-top: 13px; color: var(--ink-2); font-weight: 300; font-size: 15.5px; max-width: 54ch; line-height: 1.6; }

  /* level chooser */
  .lm-lv { display: flex; gap: 4px; background: var(--paper-2); border: 1px solid var(--line); border-radius: 100px; padding: 4px; flex: none; }
  .lm-lv button { border: none; background: none; cursor: pointer; border-radius: 100px; padding: 8px 15px; color: var(--ink-3);
    font-family: var(--font-sans); font-size: 13px; font-weight: 600; transition: background .16s, color .16s; white-space: nowrap; }
  .lm-lv button:hover { color: var(--ink); }
  .lm-lv button.on { background: var(--ink); color: var(--inv); }
  .lm-lvnote { font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-4); margin-top: 8px; text-align: right; }

  /* today */
  .lm-today { position: relative; overflow: hidden; display: block; margin: 30px 0 0; padding: clamp(28px, 4vw, 42px);
    border: 1.5px solid var(--ink); border-radius: 24px; background: var(--surface); box-shadow: 0 6px 0 var(--ink); color: inherit;
    transition: transform .18s var(--ease), box-shadow .18s var(--ease); }
  .lm-today:hover { transform: translateY(-3px); box-shadow: 0 9px 0 var(--ink); }
  .lm-today .orn { position: absolute; right: -70px; bottom: -80px; width: 260px; height: 260px; opacity: .07; pointer-events: none;
    background: url('/lessons/n-rosette.webp') center / contain no-repeat; }
  .dark .lm-today .orn { filter: invert(1); }

  /* the morning's drawing — ink on paper, so it is inverted in the dark theme
     rather than sitting there as a bright white slab */
  /* max-width:none matters: Tailwind's reset caps every image at the width of
     its content box, which left this one stopping short of the card's right
     edge with the rule under it hanging in mid-air. */
  .lm-hero { display: block; width: calc(100% + clamp(56px, 8vw, 84px)); max-width: none; height: auto;
    margin: calc(-1 * clamp(28px, 4vw, 42px)) calc(-1 * clamp(28px, 4vw, 42px)) 22px;
    aspect-ratio: 16 / 9; object-fit: cover; object-position: center;
    border-bottom: 1.5px solid var(--ink); background: var(--paper-2); }
  .dark .lm-hero { filter: invert(1) hue-rotate(180deg); }
  .lm-thumb { flex: none; width: 72px; height: 48px; object-fit: cover; border-radius: 8px; border: 1px solid var(--line);
    background: var(--paper-2); }
  .dark .lm-thumb { filter: invert(1) hue-rotate(180deg); }
  .lm-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .lm-meta .dot { width: 3px; height: 3px; border-radius: 50%; background: var(--ink-4); }
  .lm-new { background: var(--ink); color: var(--inv); border-radius: 100px; padding: 3px 9px; letter-spacing: .1em; }
  .lm-today h2 { font-family: var(--font-display); font-size: clamp(27px, 3.8vw, 42px); font-weight: 700; letter-spacing: -.028em; line-height: 1.08; margin: 14px 0 0; max-width: 20ch; }
  .lm-today .ex { margin-top: 12px; font-size: 16px; line-height: 1.62; color: var(--ink-2); font-weight: 300; max-width: 56ch; }
  .lm-uz { margin-top: 16px; padding-left: 14px; border-left: 2px solid var(--line-strong); font-size: 13.5px; line-height: 1.55; color: var(--ink-3); max-width: 56ch; }
  .lm-go { display: inline-flex; align-items: center; gap: 7px; margin-top: 20px; font-family: var(--font-sans); font-size: 14.5px; font-weight: 600; color: var(--ink); }
  .lm-today:hover .lm-go .ar { transform: translateX(4px); }
  .lm-go .ar { transition: transform .18s var(--ease); }

  /* the mornings before */
  .lm-rowhead { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; margin: 46px 0 14px; }
  .lm-rowhead h3 { font-family: var(--font-display); font-size: 24px; font-weight: 700; letter-spacing: -.02em; }
  .lm-rowhead span { font-family: var(--font-mono); font-size: 10px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }
  .lm-list { display: flex; flex-direction: column; gap: 9px; }
  .lm-item { display: flex; align-items: center; gap: 16px; padding: 17px 20px; border: 1px solid var(--line); border-radius: 15px;
    background: var(--paper); color: inherit; transition: border-color .16s, transform .16s var(--ease); }
  .lm-item:hover { border-color: var(--ink); transform: translateX(3px); }
  .lm-day { font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-4); width: 74px; flex: none; }
  .lm-body { flex: 1; min-width: 0; }
  .lm-body b { display: block; font-family: var(--font-display); font-size: 18px; font-weight: 700; letter-spacing: -.015em; line-height: 1.25; }
  .lm-body span { display: block; margin-top: 3px; font-size: 13px; color: var(--ink-3); font-weight: 300; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .lm-tags { display: flex; align-items: center; gap: 8px; flex: none; }
  .lm-cat { font-family: var(--font-mono); font-size: 9px; letter-spacing: .09em; text-transform: uppercase; color: var(--ink-2);
    border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px 9px; white-space: nowrap; }
  .lm-unread { width: 7px; height: 7px; border-radius: 50%; background: var(--ink); flex: none; }
  .lm-item.seen .lm-body b { font-weight: 600; color: var(--ink-2); }

  /* the last card was sitting flush against the bottom of the window */
  .lm-page { padding-bottom: 72px; }
  .lm-list { padding-bottom: 4px; }
  .lm-empty { margin: 34px 0; padding: 34px; border: 1px dashed var(--line-strong); border-radius: 18px; text-align: center; color: var(--ink-3); }
  .lm-skel { height: 96px; border: 1px solid var(--line); border-radius: 15px; background: var(--paper-2); animation: lmp 1.3s ease-in-out infinite; }
  @keyframes lmp { 0%,100% { opacity: .55 } 50% { opacity: .95 } }

  @media (max-width: 640px) {
    .lm-head { padding-top: 30px; }
    .lm-lvnote { text-align: left; }
    .lm-today { border-radius: 18px; box-shadow: 0 4px 0 var(--ink); }
    .lm-day { width: 100%; }
    .lm-item { flex-wrap: wrap; gap: 8px; padding: 15px 16px; }
    .lm-thumb { display: none; }
    .lm-tags { width: 100%; }
  }
`;

export default function LampPage() {
  const [lv, setLv] = useState<LampLevel>("b1");
  const [feed, setFeed] = useState<LampCover[] | null>(null);
  const uz = false;

  useEffect(() => { setLv(readLampLevel()); }, []);
  useEffect(() => { void fetchFeed(60, 0).then(setFeed); }, []);

  const pick = useCallback((l: LampLevel) => { sfx.tap(); setLv(l); writeLampLevel(l); }, []);

  const [today, ...rest] = feed || [];
  const unread = useMemo(() => (feed || []).filter((i) => !i.read).length, [feed]);

  return (
    <main className="wrap lm-page">
      <style>{CSS}</style>

      <header className="lm-head">
        <div>
          <div className="lm-kick"><span className="rule" />The Lamp · every morning at 8</div>
          <h1>The Lamp</h1>
          <p>
            One piece a morning, written for you three times over. Read the version that fits
            today — you can always drop a level and still get the whole story.
          </p>
        </div>
        <div>
          <div className="lm-lv" role="group" aria-label="Reading level">
            {LAMP_LEVELS.map((l) => (
              <button key={l} className={lv === l ? "on" : ""} onClick={() => pick(l)} aria-pressed={lv === l}>
                {LEVEL_LABEL[l]}
              </button>
            ))}
          </div>
          <div className="lm-lvnote">{LEVEL_NOTE[lv].en}</div>
        </div>
      </header>

      {feed === null ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 9, marginTop: 30 }}>
          <div className="lm-skel" style={{ height: 210, borderRadius: 24 }} />
          <div className="lm-skel" /><div className="lm-skel" /><div className="lm-skel" />
        </div>
      ) : !today ? (
        <div className="lm-empty">The first issue has not come out yet. Look in again tomorrow morning.</div>
      ) : (
        <>
          <Link href={`/lamp/${today.slug}`} className="lm-today" onClick={() => sfx.tap()}>
            <span className="orn" aria-hidden />
            {today.hero && <img className="lm-hero" src={today.hero} alt="" loading="eager" />}
            <div className="lm-meta">
              {!today.read && <span className="lm-new">New</span>}
              <span>{issueDate(today.publish_at, uz)}</span>
              <i className="dot" aria-hidden />
              <span>{CAT_LABEL[today.cat] || today.cat}</span>
              {today.kicker && <><i className="dot" aria-hidden /><span>{today.kicker}</span></>}
              <i className="dot" aria-hidden />
              <span>{today.mins?.[lv] ?? 3} min</span>
            </div>
            <h2>{today.title[lv]}</h2>
            <p className="ex">{today.excerpt[lv]}</p>
            {today.uz_note && <p className="lm-uz">{today.uz_note}</p>}
            <span className="lm-go">Read this morning <span className="ar" aria-hidden>→</span></span>
          </Link>

          {rest.length > 0 && (
            <>
              <div className="lm-rowhead">
                <h3>The mornings before</h3>
                <span>{unread > 0 ? `${unread} unopened` : `${feed.length} issues`}</span>
              </div>
              <div className="lm-list">
                {rest.map((it) => (
                  <Link key={it.slug} href={`/lamp/${it.slug}`} className={`lm-item ${it.read ? "seen" : ""}`} onClick={() => sfx.tap()}>
                    <span className="lm-day">{issueDate(it.publish_at, uz)}</span>
                    {it.hero && <img className="lm-thumb" src={it.hero} alt="" loading="lazy" />}
                    <span className="lm-body">
                      <b>{it.title[lv]}</b>
                      <span>{it.excerpt[lv]}</span>
                    </span>
                    <span className="lm-tags">
                      <span className="lm-cat">{CAT_LABEL[it.cat] || it.cat}</span>
                      {!it.read && <i className="lm-unread" aria-label="Not opened yet" />}
                    </span>
                  </Link>
                ))}
              </div>
            </>
          )}
        </>
      )}
    </main>
  );
}
