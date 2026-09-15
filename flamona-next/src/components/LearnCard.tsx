"use client";
/* LearnCard — the Lifelong Learning block on the dashboard: road progress,
   lessons completed with quiz scores, checkpoint tests, games, words tapped,
   Pomodoro numbers. Everything here is also what the AIs are told. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { learnStats, type LearnStats } from "@/lib/learn";
import { useT } from "@/lib/i18n";

/* how many finished lessons / tests are listed before "Show all" — the road
   has 42 lessons, so an uncapped list turns this card into a scroll */
const SHOWN = 5;

export default function LearnCard() {
  const t = useT();
  const [s, setS] = useState<LearnStats | null>(null);
  /* the record can arrive twice: instantly from this device, then again a
     moment later when the account's saved row is merged in. On a new phone
     only the second one has anything in it, so the card has to listen. */
  useEffect(() => {
    const read = () => setS(learnStats());
    read();
    window.addEventListener("fl-learn", read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener("fl-learn", read); window.removeEventListener("storage", read); };
  }, []);
  const [allL, setAllL] = useState(false);
  const [allT, setAllT] = useState(false);
  if (!s) return null;
  const pct = Math.min(100, Math.round((s.road / Math.max(1, s.roadTotal)) * 100));
  const lessons = allL ? s.lessonsDone : s.lessonsDone.slice(0, SHOWN);
  const tests = allT ? s.tests : s.tests.slice(0, SHOWN);
  return (
    <section className="lc fade-up" aria-label="Lifelong Learning" data-tour="learn-card">
      <div className="lc-top">
        <div>
          <div className="lc-k">Lifelong Learning</div>
          <div className="lc-h">{s.road} / {s.roadTotal} {t("stops on the road")}</div>
          {s.next && <div className="lc-next">{t("Next")}: <b>{s.next}</b></div>}
        </div>
        <Link className="btn btn-primary" href="/lessons">{t("Continue")} <span className="ar">→</span></Link>
      </div>
      <div className="lc-bar"><i style={{ width: `${pct}%` }} /></div>

      <div className="lc-grid">
        <div className="lc-stat"><b>{s.lessonsDone.length}</b><span>{t("lessons done")}</span></div>
        <div className="lc-stat"><b>{s.tests.length}</b><span>{t("tests taken")}</span></div>
        <div className="lc-stat"><b>{s.games}</b><span>{t("games played")}</span></div>
        <div className="lc-stat"><b>{s.words}</b><span>{t("words heard")}</span></div>
        <div className="lc-stat"><b>{s.pomoToday}<small>/{s.pomoTotal}</small></b><span>{t("pomodoro today / all")}</span></div>
        <div className="lc-stat"><b>{Math.round(s.pomoMinutes / 60 * 10) / 10}<small>h</small></b><span>{t("focus time")}</span></div>
      </div>

      {(s.lessonsDone.length > 0 || s.tests.length > 0) && (
        <div className="lc-lists">
          {s.lessonsDone.length > 0 && (
            <div>
              <div className="lc-k">{t("Completed")} <i>{s.lessonsDone.length}</i></div>
              <ul>{lessons.map((l) => <li key={l.slug}><Link href={`/lesson?t=${l.slug}`}>{l.title}</Link>{l.quiz && <em>quiz {l.quiz}</em>}</li>)}</ul>
              {s.lessonsDone.length > SHOWN && (
                <button className="lc-more" onClick={() => setAllL((v) => !v)}>
                  {allL ? t("Show less") : t("Show all {n}", { n: s.lessonsDone.length })}
                </button>
              )}
            </div>
          )}
          {s.tests.length > 0 && (
            <div>
              <div className="lc-k">{t("Checkpoint tests")} <i>{s.tests.length}</i></div>
              <ul>{tests.map((t) => <li key={t.slug}><Link href={`/test?t=${t.slug}`}>{t.title}</Link><em>best {t.best}/{t.total} · {t.attempts}×</em></li>)}</ul>
              {s.tests.length > SHOWN && (
                <button className="lc-more" onClick={() => setAllT((v) => !v)}>
                  {allT ? t("Show less") : t("Show all {n}", { n: s.tests.length })}
                </button>
              )}
            </div>
          )}
        </div>
      )}
      <p className="lc-note">{t("Flamona AI reads this profile, so its answers fit where you are on the road.")}</p>

      <style>{`
        .lc { border: 1px solid var(--line); border-radius: 18px; background: var(--paper); padding: 20px 24px; margin: 0 0 8px; }
        .lc-top { display: flex; align-items: center; justify-content: space-between; gap: 14px; flex-wrap: wrap; }
        .lc-k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-3); }
        .lc-h { margin-top: 4px; font-family: var(--font-display); font-size: 24px; font-weight: 600; letter-spacing: -.02em; }
        .lc-next { margin-top: 4px; font-size: 13px; color: var(--ink-3); }
        .lc-next b { font-weight: 600; color: var(--ink); }
        .lc-bar { height: 6px; border-radius: 6px; background: var(--paper-3); overflow: hidden; margin: 14px 0 16px; }
        .lc-bar i { display: block; height: 100%; background: var(--ink); border-radius: 6px; transition: width .8s var(--ease); }
        .lc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }
        .lc-stat { border: 1px solid var(--line); border-radius: 12px; padding: 12px 12px 10px; background: var(--paper-2); }
        .lc-stat b { display: block; font-family: var(--font-display); font-size: 24px; font-weight: 700; line-height: 1; }
        .lc-stat small { font-size: 13px; font-weight: 500; color: var(--ink-3); }
        .lc-stat span { display: block; margin-top: 5px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }
        .lc-lists { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 18px; margin-top: 18px; padding-top: 16px; border-top: 1px solid var(--line); }
        .lc-lists ul { list-style: none; margin: 8px 0 0; padding: 0; display: flex; flex-direction: column; }
        .lc-lists li { display: flex; justify-content: space-between; gap: 10px; padding: 7px 0; border-top: 1px solid var(--line); font-size: 14px; }
        .lc-lists li:first-child { border-top: none; }
        .lc-lists a { color: var(--ink); text-decoration: none; font-weight: 500; }
        .lc-lists a:hover { text-decoration: underline; text-underline-offset: 3px; }
        .lc-lists em { font-style: normal; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); white-space: nowrap; }
        .lc-k i { font-style: normal; margin-left: 6px; color: var(--ink-4); }
        /* the lists stay a fixed height whatever the learner finishes */
        .lc-lists ul { max-height: 230px; overflow: auto; }
        .lc-more { margin-top: 8px; padding: 6px 12px; border-radius: 100px; border: 1px solid var(--line-strong); background: transparent; color: var(--ink);
          font-family: var(--font-sans); font-size: 12px; font-weight: 600; cursor: pointer; }
        .lc-more:hover { border-color: var(--ink); }
        .lc-note { margin: 14px 0 0; font-size: 12.5px; color: var(--ink-4); }
      `}</style>
    </section>
  );
}
