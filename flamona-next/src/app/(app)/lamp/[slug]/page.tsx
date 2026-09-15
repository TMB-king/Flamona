"use client";
/* One morning of The Lamp.
   The same story exists at three levels; switching the chip swaps the whole
   piece, not a summary of it. Opening the page marks the issue read, which
   is what clears the badge in the sidebar. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { sfx } from "@/lib/sfx";
import {
  fetchIssue, fetchFeed, markIssue, readLampLevel, writeLampLevel, issueDate, CAT_LABEL,
  LAMP_LEVELS, LEVEL_LABEL, type LampIssue, type LampLevel, type LampCover,
} from "@/lib/lamp";

const CSS = `
  .li-wrap { max-width: 720px; margin: 0 auto; }
  .li-back { display: inline-flex; align-items: center; gap: 7px; margin-top: 32px; font-family: var(--font-mono); font-size: 10.5px;
    letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
  .li-back:hover { color: var(--ink); }

  /* the morning's drawing sits above the headline, full column width */
  .li-hero { display: block; width: 100%; max-width: none; height: auto; aspect-ratio: 16 / 9; object-fit: cover; margin-top: 22px;
    border: 1px solid var(--line); border-radius: 16px; background: var(--paper-2); }
  .dark .li-hero { filter: invert(1) hue-rotate(180deg); }

  .li-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 24px;
    font-family: var(--font-mono); font-size: 10px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-3); }
  .li-meta .dot { width: 3px; height: 3px; border-radius: 50%; background: var(--ink-4); }
  .li h1 { font-family: var(--font-display); font-size: clamp(30px, 5vw, 47px); font-weight: 700; letter-spacing: -.032em; line-height: 1.06; margin-top: 13px; }
  .li-ex { margin-top: 14px; font-size: 17px; line-height: 1.6; color: var(--ink-2); font-weight: 300; }
  .li-uz { margin-top: 18px; padding: 13px 16px; border-left: 2px solid var(--ink); background: var(--paper-2); border-radius: 0 10px 10px 0;
    font-size: 13.5px; line-height: 1.55; color: var(--ink-2); }

  /* the level bar sticks to the top while you read */
  .li-bar { position: sticky; top: 0; z-index: 20; display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
    margin: 26px 0 6px; padding: 10px 0; background: color-mix(in srgb, var(--paper) 92%, transparent);
    backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); border-bottom: 1px solid var(--line); }
  .li-lv { display: flex; gap: 4px; background: var(--paper-2); border: 1px solid var(--line); border-radius: 100px; padding: 4px; }
  .li-lv button { border: none; background: none; cursor: pointer; border-radius: 100px; padding: 7px 14px; color: var(--ink-3);
    font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; transition: background .16s, color .16s; }
  .li-lv button:hover { color: var(--ink); }
  .li-lv button.on { background: var(--ink); color: var(--inv); }
  .li-acts { display: flex; align-items: center; gap: 8px; }
  .li-act { display: inline-flex; align-items: center; gap: 6px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink-2);
    border-radius: 100px; padding: 7px 14px; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; cursor: pointer; transition: all .15s; }
  .li-act:hover { border-color: var(--ink); color: var(--ink); }
  .li-act.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }

  /* the piece */
  .li-body { margin-top: 26px; }
  .li-body p { font-size: 17.5px; line-height: 1.75; color: var(--ink); margin-bottom: 20px; font-weight: 300; }
  .li-body h2 { font-family: var(--font-display); font-size: 24px; font-weight: 700; letter-spacing: -.02em; margin: 36px 0 14px; }
  .li-tip { border: 1px solid var(--line-strong); border-radius: 14px; background: var(--paper-2); padding: 16px 19px; margin: 26px 0;
    font-size: 15px; line-height: 1.62; color: var(--ink-2); }
  .li-tip::before { content: 'Aside'; display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .13em;
    text-transform: uppercase; color: var(--ink-4); margin-bottom: 7px; }
  .li-quote { border-left: 3px solid var(--ink); padding-left: 18px; margin: 26px 0; font-family: var(--font-display); font-size: 21px;
    line-height: 1.45; font-style: italic; color: var(--ink); }

  /* glossary */
  .li-words { margin: 44px 0 0; border-top: 1px solid var(--line); padding-top: 26px; }
  .li-words h3 { font-family: var(--font-display); font-size: 22px; font-weight: 700; letter-spacing: -.02em; }
  .li-words p.sub { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); margin-top: 5px; }
  .li-wgrid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 9px; margin-top: 16px; }
  .li-w { border: 1px solid var(--line); border-radius: 13px; padding: 14px 16px; background: var(--paper); }
  .li-w b { font-family: var(--font-display); font-size: 18px; font-weight: 700; letter-spacing: -.01em; display: block; }
  .li-w .uz { font-size: 13.5px; color: var(--ink); margin-top: 3px; }
  .li-w .en { font-size: 12.5px; color: var(--ink-3); margin-top: 4px; line-height: 1.45; font-weight: 300; }

  /* done + next */
  .li-done { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; margin: 34px 0 0;
    border: 1.5px solid var(--ink); border-radius: 20px; background: var(--surface); padding: 22px 26px; box-shadow: 0 5px 0 var(--ink); }
  .li-done b { font-family: var(--font-display); font-size: 21px; font-weight: 700; letter-spacing: -.02em; }
  .li-done p { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .06em; color: var(--ink-3); margin-top: 4px; }
  .li-btn { border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px; padding: 11px 20px;
    font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; text-decoration: none; white-space: nowrap; }
  .li-btn.ghost { background: transparent; color: var(--ink); border-color: var(--line-strong); }

  .li-nav { display: flex; gap: 9px; margin: 22px 0 60px; flex-wrap: wrap; }
  .li-nav a { flex: 1 1 220px; border: 1px solid var(--line); border-radius: 14px; padding: 15px 18px; color: inherit; transition: border-color .16s; }
  .li-nav a:hover { border-color: var(--ink); }
  .li-nav span { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .11em; text-transform: uppercase; color: var(--ink-4); display: block; }
  .li-nav b { display: block; margin-top: 5px; font-family: var(--font-display); font-size: 16.5px; font-weight: 700; line-height: 1.28; }

  .li-skel { height: 22px; border-radius: 7px; background: var(--paper-2); margin-bottom: 13px; animation: lip 1.3s ease-in-out infinite; }
  @keyframes lip { 0%,100% { opacity: .55 } 50% { opacity: .95 } }

  @media (max-width: 640px) {
    .li-body p { font-size: 16.5px; }
    .li-bar { gap: 8px; }
    .li-acts { width: 100%; }
    .li-act { flex: 1; justify-content: center; }
    .li-done { border-radius: 16px; box-shadow: 0 4px 0 var(--ink); padding: 20px; }
  }
`;

export default function LampIssuePage() {
  const params = useParams<{ slug: string }>();
  const slug = String(params?.slug || "");
  const router = useRouter();

  const [lv, setLv] = useState<LampLevel>("b1");
  const [issue, setIssue] = useState<LampIssue | null | "missing">(null);
  const [feed, setFeed] = useState<LampCover[]>([]);
  const [saved, setSaved] = useState(false);
  const [done, setDone] = useState(false);
  const marked = useRef(false);

  useEffect(() => { setLv(readLampLevel()); }, []);

  useEffect(() => {
    let alive = true;
    marked.current = false;
    void fetchIssue(slug).then((r) => {
      if (!alive) return;
      if (!r) { setIssue("missing"); return; }
      setIssue(r); setSaved(!!r.saved); setDone(!!r.done);
    });
    void fetchFeed(60, 0).then((f) => { if (alive) setFeed(f); });
    return () => { alive = false; };
  }, [slug]);

  /* opening the page is what counts as reading it */
  useEffect(() => {
    if (!issue || issue === "missing" || marked.current) return;
    marked.current = true;
    void markIssue(issue.slug, { read: true, level: lv });
  }, [issue, lv]);

  const pick = useCallback((l: LampLevel) => {
    sfx.tap(); setLv(l); writeLampLevel(l);
    if (issue && issue !== "missing") void markIssue(issue.slug, { level: l });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [issue]);

  const toggleSave = () => {
    if (!issue || issue === "missing") return;
    const v = !saved; setSaved(v); sfx.pop();
    void markIssue(issue.slug, { saved: v });
  };
  const finish = () => {
    if (!issue || issue === "missing") return;
    setDone(true); sfx.win();
    void markIssue(issue.slug, { done: true });
  };

  const { prev, next } = useMemo(() => {
    const i = feed.findIndex((x) => x.slug === slug);
    return { prev: i > 0 ? feed[i - 1] : null, next: i >= 0 && i < feed.length - 1 ? feed[i + 1] : null };
  }, [feed, slug]);

  if (issue === "missing") {
    return (
      <main className="wrap li-wrap">
        <style>{CSS}</style>
        <Link href="/lamp" className="li-back">← The Lamp</Link>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 34, fontWeight: 700, marginTop: 22 }}>
          This morning is not out yet.
        </h1>
        <p style={{ color: "var(--ink-2)", marginTop: 12 }}>
          Issues appear at eight in the morning, Tashkent time. Go back and read the last one.
        </p>
      </main>
    );
  }

  if (!issue) {
    return (
      <main className="wrap li-wrap">
        <style>{CSS}</style>
        <div style={{ marginTop: 60 }}>
          <div className="li-skel" style={{ width: "40%", height: 14 }} />
          <div className="li-skel" style={{ height: 44 }} />
          <div className="li-skel" style={{ width: "80%" }} />
          <div className="li-skel" /><div className="li-skel" /><div className="li-skel" style={{ width: "60%" }} />
        </div>
      </main>
    );
  }

  const body = issue.body[lv] || [];

  return (
    <main className="wrap li-wrap li">
      <style>{CSS}</style>

      <Link href="/lamp" className="li-back">← The Lamp</Link>

      {issue.hero && <img className="li-hero" src={issue.hero} alt="" />}

      <div className="li-meta">
        <span>{issueDate(issue.publish_at)}</span>
        <i className="dot" aria-hidden />
        <span>{CAT_LABEL[issue.cat] || issue.cat}</span>
        {issue.kicker && <><i className="dot" aria-hidden /><span>{issue.kicker}</span></>}
        <i className="dot" aria-hidden />
        <span>{issue.mins?.[lv] ?? 3} min</span>
      </div>

      <h1>{issue.title[lv]}</h1>
      <p className="li-ex">{issue.excerpt[lv]}</p>
      {issue.uz_note && <p className="li-uz">{issue.uz_note}</p>}

      <div className="li-bar">
        <div className="li-lv" role="group" aria-label="Reading level">
          {LAMP_LEVELS.map((l) => (
            <button key={l} className={lv === l ? "on" : ""} onClick={() => pick(l)} aria-pressed={lv === l}>
              {LEVEL_LABEL[l]}
            </button>
          ))}
        </div>
        <div className="li-acts">
          <button className={`li-act ${saved ? "on" : ""}`} onClick={toggleSave}>
            {saved ? "Kept" : "Keep"}
          </button>
        </div>
      </div>

      <div className="li-body">
        {body.map(([kind, text], i) => {
          if (kind === "h2") return <h2 key={i}>{text}</h2>;
          if (kind === "tip") return <div className="li-tip" key={i}>{text}</div>;
          if (kind === "quote") return <blockquote className="li-quote" key={i}>{text}</blockquote>;
          return <p key={i}>{text}</p>;
        })}
      </div>

      {issue.words?.length > 0 && (
        <section className="li-words">
          <h3>Words from this piece</h3>
          <p className="sub">{issue.words.length} words · English ↔ O&apos;zbek</p>
          <div className="li-wgrid">
            {issue.words.map((w) => (
              <div className="li-w" key={w.w}>
                <b>{w.w}</b>
                <div className="uz">{w.uz}</div>
                <div className="en">{w.en}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="li-done">
        <div>
          <b>{done ? "Read. Well done." : "Finished this morning?"}</b>
          <p>{done ? "It is marked on your record" : "Mark it and it counts toward your day"}</p>
        </div>
        {done
          ? <Link href="/lamp" className="li-btn ghost">Back to The Lamp</Link>
          : <button className="li-btn" onClick={finish}>Mark as read</button>}
      </div>

      <nav className="li-nav">
        {next && (
          <Link href={`/lamp/${next.slug}`} onClick={() => router.refresh()}>
            <span>← The morning before</span>
            <b>{next.title[lv]}</b>
          </Link>
        )}
        {prev && (
          <Link href={`/lamp/${prev.slug}`} onClick={() => router.refresh()}>
            <span>The morning after →</span>
            <b>{prev.title[lv]}</b>
          </Link>
        )}
      </nav>
    </main>
  );
}
