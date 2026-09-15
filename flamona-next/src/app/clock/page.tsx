"use client";
/* /clock — a page about time. A big living clock (analog + digital), the
   date, a target countdown, your life in weeks, a few lines about time that
   obeys no one, and the report: Pomodoro sessions and hours online. */
import { useEffect, useMemo, useState } from "react";
import { daysUntil } from "@/lib/deadline";
import { K } from "@/lib/keys";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Guard from "@/components/Guard";
import { useVocab } from "@/lib/store";
import { sfx, sfxMuted, setSfxMuted } from "@/lib/sfx";
import { usePomo, mmss } from "@/lib/pomo";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { goalHeadline, type OnboardingRow } from "@/lib/dashboard";

const QUOTES: { uz: string; en: string }[] = [
  { uz: "Vaqt o'tib bormoqda. U hech kimga bo'ysunmaydi, hech kimni kutmaydi.", en: "Time is passing. It obeys no one and waits for no one." },
  { uz: "Bugun o'rganilmagan so'z ertaga ham o'rganilmagan bo'ladi. Faqat bir kun kechroq.", en: "A word not learned today stays unlearned tomorrow. Just one day later." },
  { uz: "Har bir soat yo sizga ishlaydi, yo sizga qarshi. Uchinchi yo'l yo'q.", en: "Every hour works for you or against you. There is no third way." },
  { uz: "Katta ishlar kichkina, takrorlangan soatlardan quriladi.", en: "Great things are built out of small, repeated hours." },
  { uz: "Kechagi kun ketdi. Ertangi kun kelmagan. Sizda faqat shu soat bor.", en: "Yesterday is gone. Tomorrow has not come. You only have this hour." },
  { uz: "Umr sanaladi. Hafta-hafta. Ularni qanday to'ldirish sizga bog'liq.", en: "A life is counted. Week by week. How you fill them is up to you." },
];

const pad = (n: number) => String(n).padStart(2, "0");
const dayKey = (d: Date) => d.toISOString().slice(0, 10);
const fmtH = (sec: number) => { const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60); return h ? `${h}h ${m}m` : `${m}m`; };

function ClockBody() {
  const router = useRouter();
  const { state } = useVocab();
  const [now, setNow] = useState<Date | null>(null);
  const [birth, setBirth] = useState<string>("");
  const [target, setTarget] = useState<{ label: string; date: string }>({ label: "", date: "" });
  const [edit, setEdit] = useState(false);
  const [qi, setQi] = useState(0);
  const [qFade, setQFade] = useState(false);
  const [more, setMore] = useState(false);
  const pomo = usePomo(true);
  const [muted, setMuted] = useState(false);
  useEffect(() => { setMuted(sfxMuted()); }, []);
  const toggleMute = () => { const m = !muted; setSfxMuted(m); setMuted(m); if (!m) sfx.ok(); };
  const [report, setReport] = useState<{ pomoToday: number; pomoTotal: number; pomoMin: number; onToday: number; onTotal: number; onWeek: number[]; days: number } | null>(null);

  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 1000);
    const q = setInterval(() => {
      setQFade(true);
      setTimeout(() => { setQi((i) => (i + 1) % QUOTES.length); setQFade(false); }, 1000);
    }, 10000);
    try {
      setBirth(localStorage.getItem(K.birth) || "");
      setTarget(JSON.parse(localStorage.getItem(K.target) || '{"label":"","date":""}'));
      const p = JSON.parse(localStorage.getItem(K.pomo) || "{}") as { days?: Record<string, number>; minutes?: number };
      const o = JSON.parse(localStorage.getItem(K.online) || "{}") as Record<string, number>;
      const td = dayKey(new Date());
      const week: number[] = [];
      for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); week.push(o[dayKey(d)] || 0); }
      setReport({
        pomoToday: p.days?.[td] || 0, pomoTotal: Object.values(p.days || {}).reduce((a, b) => a + b, 0), pomoMin: p.minutes || 0,
        onToday: o[td] || 0, onTotal: Object.values(o).reduce((a, b) => a + b, 0), onWeek: week, days: Object.keys(o).length,
      });
    } catch {}
    return () => { clearInterval(t); clearInterval(q); };
  }, []);

  /* the target and the birth date come from Settings (onboarding) — the
     clock only asks when nothing is saved there. */
  const { user } = useVocab();
  const [fromSettings, setFromSettings] = useState({ birth: false, target: false });
  useEffect(() => {
    if (!user || !hasSupabase) return;
    let alive = true;
    (async () => {
      try {
        const { data, error } = await supabase().rpc("onboarding_get");
        if (!alive || error || !data) return;
        const r = data as OnboardingRow;
        if (r.birth_date) { const b = String(r.birth_date).slice(0, 10); setBirth(b); try { localStorage.setItem(K.birth, b); } catch {} setFromSettings((f) => ({ ...f, birth: true })); }
        const head = goalHeadline(r);
        if (r.goal_deadline && head) {
          const t = { label: head, date: String(r.goal_deadline).slice(0, 10) };
          setTarget(t); try { localStorage.setItem(K.target, JSON.stringify(t)); } catch {}
          setFromSettings((f) => ({ ...f, target: true }));
        }
      } catch {}
    })();
    return () => { alive = false; };
  }, [user]);

  const saveBirth = (v: string) => { setBirth(v); try { localStorage.setItem(K.birth, v); } catch {} };
  const saveTarget = (t: { label: string; date: string }) => { setTarget(t); try { localStorage.setItem(K.target, JSON.stringify(t)); } catch {} };

  const life = useMemo(() => {
    if (!birth || !now) return null;
    const b = new Date(birth); if (isNaN(b.getTime())) return null;
    const weeksLived = Math.floor((now.getTime() - b.getTime()) / 6048e5);
    const total = 80 * 52;
    return { weeksLived, total, left: Math.max(0, total - weeksLived), days: Math.floor((now.getTime() - b.getTime()) / 864e5), pct: Math.min(100, Math.round((weeksLived / total) * 100)) };
  }, [birth, now]);

  const tgt = useMemo(() => {
    if (!target.date || !now) return null;
    const d = new Date(target.date + "T23:59:59"); if (isNaN(d.getTime())) return null;
    const left = daysUntil(target.date, now.getTime()) ?? 0;
    return { left, date: d };
  }, [target, now]);

  if (!now) return null;
  const h = now.getHours(), m = now.getMinutes(), s = now.getSeconds(), ms = now.getMilliseconds();
  const secDeg = (s + ms / 1000) * 6, minDeg = (m + s / 60) * 6, hourDeg = ((h % 12) + m / 60) * 30;
  const dateLine = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const dayOfYear = Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 864e5);
  const yearPct = Math.round((dayOfYear / 365) * 1000) / 10;
  const dayPct = Math.round(((h * 3600 + m * 60 + s) / 86400) * 1000) / 10;

  return (
    <main className="ck">
      <span className="ck-orn c1" aria-hidden /><span className="ck-orn c2" aria-hidden />
      <header className="ck-top">
        <button className="ck-back" onClick={() => { sfx.tap(); router.back(); }}>← Back</button>
        <span className="ck-k">Time · Flamona</span>
      </header>

      {/* ---- the clock ---- */}
      <section className="ck-hero">
        <div className="ck-analog" aria-hidden>
          <svg viewBox="0 0 200 200" width="100%" height="100%">
            <circle cx="100" cy="100" r="96" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" />
            {Array.from({ length: 60 }).map((_, i) => (
              <line key={i} x1="100" y1="8" x2="100" y2={i % 5 === 0 ? 18 : 12} stroke={i % 5 === 0 ? "var(--ink)" : "var(--line-strong)"} strokeWidth={i % 5 === 0 ? 2 : 1} transform={`rotate(${i * 6} 100 100)`} />
            ))}
            {[12, 3, 6, 9].map((n, i) => (
              <text key={n} x={[100, 172, 100, 28][i]} y={[36, 106, 178, 106][i]} textAnchor="middle" fontFamily="var(--font-display)" fontSize="15" fontWeight="600" fill="var(--ink)">{n}</text>
            ))}
            <line x1="100" y1="100" x2="100" y2="52" stroke="var(--ink)" strokeWidth="5" strokeLinecap="round" transform={`rotate(${hourDeg} 100 100)`} />
            <line x1="100" y1="100" x2="100" y2="32" stroke="var(--ink)" strokeWidth="3.5" strokeLinecap="round" transform={`rotate(${minDeg} 100 100)`} />
            <line x1="100" y1="112" x2="100" y2="24" stroke="var(--ink-3)" strokeWidth="1.5" strokeLinecap="round" transform={`rotate(${secDeg} 100 100)`} className="ck-sec" />
            <circle cx="100" cy="100" r="4" fill="var(--ink)" />
          </svg>
        </div>
        <div className="ck-digital">
          <b className="ck-time">{pad(h)}<span className="ck-colon">:</span>{pad(m)}<small>{pad(s)}</small></b>
          <span className="ck-date">{dateLine}</span>
          <div className="ck-bars">
            <div><span>Today</span><i><em style={{ width: `${dayPct}%` }} /></i><b>{dayPct}%</b></div>
            <div><span>{now.getFullYear()}</span><i><em style={{ width: `${yearPct}%` }} /></i><b>{yearPct}%</b></div>
          </div>
        </div>
      </section>

      {/* ---- words about time ---- */}
      <section className={`ck-quote ${qFade ? "out" : ""}`}>
        <p>{QUOTES[qi].uz}</p>
        <span>{QUOTES[qi].en}</span>
      </section>

      {/* ---- pomodoro: the timer lives here now ---- */}
      {pomo.s && pomo.stats && (
        <section className="ck-card wide ck-pomo" id="pomodoro">
          <div className="ck-card-h"><span className="ck-k">Pomodoro</span><span className="ck-fine">{pomo.s.mode === "focus" ? `Focus · ${pomo.s.focus} min` : `Break · ${pomo.s.brk} min`}</span></div>
          <div className="ck-pomo-grid">
            <div className="ck-pomo-ring">
              <svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden>
                <circle cx={60} cy={60} r={52} fill="none" stroke="var(--paper-3)" strokeWidth={6} />
                <circle cx={60} cy={60} r={52} fill="none" stroke="var(--ink)" strokeWidth={6} strokeLinecap="round" strokeDasharray={2 * Math.PI * 52} strokeDashoffset={2 * Math.PI * 52 * (1 - pomo.pct)} transform="rotate(-90 60 60)" className="ck-pomo-arc" />
              </svg>
              <b>{mmss(pomo.s.left)}</b>
              <em>{pomo.running ? (pomo.s.mode === "focus" ? "focusing" : "resting") : pomo.idle ? "ready" : "paused"}</em>
            </div>
            <div className="ck-pomo-side">
              <div className="ck-pomo-ctl">
                {pomo.running ? <button className="ck-go" onClick={pomo.pause}>Pause</button> : <button className="ck-go" onClick={pomo.start}>{pomo.idle ? "Start" : "Resume"}</button>}
                <button className="ck-mini" onClick={pomo.reset}>Reset</button>
                <button className="ck-mini" onClick={pomo.skip}>{pomo.s.mode === "focus" ? "Break →" : "Focus →"}</button>
              </div>
              <div className="ck-pomo-set">
                <label>Focus <span>{[15, 25, 50].map((v) => <button key={v} className={pomo.s!.focus === v ? "on" : ""} onClick={() => pomo.setLen("focus", v)}>{v}</button>)}</span></label>
                <label>Break <span>{[5, 10, 15].map((v) => <button key={v} className={pomo.s!.brk === v ? "on" : ""} onClick={() => pomo.setLen("brk", v)}>{v}</button>)}</span></label>
                <label>Sound <span><button className={!muted ? "on" : ""} onClick={() => { if (muted) toggleMute(); }}>on</button><button className={muted ? "on" : ""} onClick={() => { if (!muted) toggleMute(); }}>off</button></span></label>
              </div>
              <div className="ck-stats small">
                <div><b>{pomo.stats.todayN}</b><span>today</span></div>
                <div><b>{pomo.stats.streak}</b><span>days in a row</span></div>
                <div><b>{Math.round(pomo.s.minutes / 60 * 10) / 10}h</b><span>focus time</span></div>
                <div><b>{pomo.stats.total}</b><span>sessions</span></div>
              </div>
              <div className="ck-week tight" aria-label="Last 7 days">
                {pomo.stats.days.map((d) => (
                  <div key={d.d} className={`ck-day ${d.d === new Date().toISOString().slice(0, 10) ? "now" : ""}`}><i style={{ height: `${Math.max(4, (d.n / pomo.stats!.max) * 40)}px` }} /><span>{d.label}</span></div>
                ))}
              </div>
            </div>
          </div>
          <p className="ck-fine">The timer keeps running on every page. When a session ends, a card appears wherever you are.</p>
        </section>
      )}

      {/* ---- target + life ---- */}
      <section className="ck-grid">
        <div className="ck-card">
          <div className="ck-card-h"><span className="ck-k">Target</span>{fromSettings.target ? <Link className="ck-mini" href="/profile">From settings</Link> : <button className="ck-mini" onClick={() => { sfx.tap(); setEdit((e) => !e); }}>{edit ? "Done" : "Edit"}</button>}</div>
          {edit ? (
            <div className="ck-form">
              <input value={target.label} onChange={(e) => saveTarget({ ...target, label: e.target.value })} placeholder="IELTS 7.0, B2, a job interview…" />
              <input type="date" value={target.date} onChange={(e) => saveTarget({ ...target, date: e.target.value })} />
            </div>
          ) : tgt ? (
            <>
              <b className="ck-big">{tgt.left}<small>{tgt.left === 1 ? "day" : "days"}</small></b>
              <p className="ck-sub">{target.label || "until your target"} · {tgt.date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
              <p className="ck-fine">{tgt.left > 0 ? "Each of these days is either used or lost." : "The date has passed. Set the next one."}</p>
            </>
          ) : (
            <p className="ck-sub">Set a target and a date in your settings, or here. The clock will count the days for you.</p>
          )}
        </div>

        <div className="ck-card life">
          <div className="ck-card-h"><span className="ck-k">Your life in weeks</span>
            {fromSettings.birth
              ? <Link className="ck-mini" href="/profile">{new Date(birth).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</Link>
              : <input className="ck-date-in" type="date" value={birth} onChange={(e) => saveBirth(e.target.value)} aria-label="Birth date" />}</div>
          {life ? (
            <>
              <b className="ck-big">{life.weeksLived.toLocaleString()}<small>weeks lived</small></b>
              <div className="ck-lifebar" aria-hidden><i style={{ width: `${life.pct}%` }} /></div>
              <p className="ck-sub"><b>{life.left.toLocaleString()}</b> weeks left of 4,160 · {life.days.toLocaleString()} days · {life.pct}%</p>
              <div className={`ck-more ${more ? "open" : ""}`}>
                <div>
                  <div className="ck-weeks" aria-hidden>
                    {Array.from({ length: 52 }).map((_, w) => (
                      <div key={w} className="ck-row">{Array.from({ length: 80 }).map((_, y) => { const k = y * 52 + w; return <i key={y} className={k < life.weeksLived ? "on" : ""} />; })}</div>
                    ))}
                  </div>
                  <p className="ck-fine">One column is a year, 80 in all. One dot is a week. The filled ones are gone.</p>
                </div>
              </div>
              <button className="ck-mini ck-morebtn" onClick={() => { sfx.tap(); setMore((m) => !m); }} aria-expanded={more}>{more ? "Less ↑" : "More ↓"}</button>
            </>
          ) : <p className="ck-sub">Your birth date from settings shows the weeks here.</p>}
        </div>
      </section>

      {/* ---- report ---- */}
      {report && (
        <section className="ck-card wide">
          <div className="ck-card-h"><span className="ck-k">Your time in Flamona</span><span className="ck-fine">{report.days} active days</span></div>
          <div className="ck-stats">
            <div><b>{fmtH(report.onToday)}</b><span>online today</span></div>
            <div><b>{fmtH(report.onTotal)}</b><span>online in total</span></div>
            <div><b>{report.pomoToday}</b><span>pomodoro today</span></div>
            <div><b>{report.pomoTotal}</b><span>pomodoro sessions</span></div>
            <div><b>{Math.round(report.pomoMin / 60 * 10) / 10}h</b><span>focus time</span></div>
            <div><b>{state.streak || 0}</b><span>day streak</span></div>
          </div>
          <div className="ck-week">
            {report.onWeek.map((sec, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const mx = Math.max(60, ...report.onWeek); return (
              <div key={i} className={`ck-day ${i === 6 ? "now" : ""}`}><i style={{ height: `${Math.max(4, (sec / mx) * 56)}px` }} /><span>{["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"][d.getDay()]}</span><em>{fmtH(sec)}</em></div>
            ); })}
          </div>
        </section>
      )}

      <style>{`
        .ck { position: relative; min-height: 100dvh; background: var(--paper); color: var(--ink); font-family: var(--font-sans); padding: 14px clamp(16px,5vw,48px) 80px; overflow: hidden; }
        .ck-orn { position: absolute; width: clamp(120px,20vw,260px); aspect-ratio: 1; opacity: .3; pointer-events: none; background: url('/lessons/e-corner.webp') center / contain no-repeat; }
        .dark .ck-orn { filter: invert(1); }
        .ck-orn.c1 { top: -10px; left: -10px; transform: scaleY(-1); } .ck-orn.c2 { bottom: -10px; right: -10px; transform: scaleX(-1); }
        .ck-top { position: relative; z-index: 1; display: flex; align-items: center; justify-content: space-between; max-width: 980px; margin: 0 auto; padding-top: 8px; }
        .ck-back { background: none; border: none; cursor: pointer; color: var(--ink-3); font-family: var(--font-sans); font-size: 14px; font-weight: 500; padding: 10px 0; }
        .ck-back:hover { color: var(--ink); }
        .ck-k { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .2em; text-transform: uppercase; color: var(--ink-3); }

        .ck-hero { position: relative; z-index: 1; display: grid; grid-template-columns: minmax(220px, 340px) 1fr; gap: clamp(24px,5vw,64px); align-items: center; max-width: 980px; margin: clamp(30px,6vh,60px) auto 0; animation: ckIn .8s var(--ease) both; }
        @keyframes ckIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        .ck-analog { width: 100%; aspect-ratio: 1; filter: drop-shadow(0 20px 40px rgba(0,0,0,.12)); }
        .ck-sec { transition: none; }
        .ck-digital { display: flex; flex-direction: column; gap: 10px; }
        .ck-time { font-family: var(--font-display); font-weight: 700; font-size: clamp(64px,11vw,132px); line-height: .95; letter-spacing: -.04em; font-variant-numeric: tabular-nums; display: flex; align-items: baseline; }
        .ck-time small { font-size: .32em; font-weight: 500; color: var(--ink-3); margin-left: .18em; letter-spacing: 0; }
        .ck-colon { animation: ckBlink 1s steps(1) infinite; }
        @keyframes ckBlink { 50% { opacity: .25; } }
        .ck-date { font-size: clamp(15px,2vw,19px); color: var(--ink-2); font-weight: 300; }
        .ck-bars { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; max-width: 420px; }
        .ck-bars > div { display: grid; grid-template-columns: 52px 1fr 52px; align-items: center; gap: 10px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); }
        .ck-bars i { display: block; height: 5px; border-radius: 5px; background: var(--paper-3); overflow: hidden; }
        .ck-bars em { display: block; height: 100%; background: var(--ink); border-radius: 5px; transition: width 1s linear; }
        .ck-bars b { text-align: right; font-weight: 500; color: var(--ink); }

        .ck-quote { position: relative; z-index: 1; max-width: 760px; margin: clamp(40px,7vh,72px) auto 0; text-align: center; min-height: 120px;
          opacity: 1; transform: none; transition: opacity 1s ease, transform 1s ease; }
        .ck-quote.out { opacity: 0; transform: translateY(8px); }
        .ck-quote p { margin: 0; font-family: var(--font-display); font-style: italic; font-size: clamp(22px,3.4vw,34px); line-height: 1.25; letter-spacing: -.015em; }
        .ck-quote span { display: block; margin-top: 10px; font-size: 14px; color: var(--ink-3); }

        .ck-card.ck-pomo { margin: clamp(40px,7vh,64px) auto 0; }
        .ck-pomo-grid { display: grid; grid-template-columns: 200px 1fr; gap: 24px; align-items: center; }
        .ck-pomo-ring { position: relative; width: 200px; height: 200px; }
        .ck-pomo-ring b { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-58%); text-align: center; font-family: var(--font-display); font-size: 46px; font-weight: 700; letter-spacing: -.03em; font-variant-numeric: tabular-nums; }
        .ck-pomo-ring em { position: absolute; left: 0; right: 0; top: 50%; margin-top: 26px; text-align: center; font-style: normal; font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-4); }
        .ck-pomo-arc { transition: stroke-dashoffset .5s linear; }
        .ck-pomo-ctl { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
        .ck-go { min-width: 110px; padding: 10px 20px; border-radius: 100px; border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; box-shadow: 0 4px 0 color-mix(in srgb, var(--ink) 55%, var(--paper)); }
        .ck-go:active { transform: translateY(2px); box-shadow: none; }
        .ck-pomo-set { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 14px; }
        .ck-pomo-set label { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--ink-3); }
        .ck-pomo-set label > span { display: inline-flex; border: 1px solid var(--line); border-radius: 100px; padding: 2px; }
        .ck-pomo-set button { border: none; background: transparent; color: var(--ink-3); font-family: var(--font-mono); font-size: 11px; padding: 4px 9px; border-radius: 100px; cursor: pointer; }
        .ck-pomo-set button.on { background: var(--ink); color: var(--inv); }
        .ck-stats.small { margin-top: 14px; }
        .ck-week.tight { height: 58px; margin-top: 10px; }
        @media (max-width: 640px) { .ck-pomo-grid { grid-template-columns: 1fr; justify-items: center; } .ck-pomo-side { width: 100%; } .ck-pomo-ctl { justify-content: center; } .ck-pomo-set { justify-content: center; } }
        .ck-grid { position: relative; z-index: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 14px; align-items: stretch; max-width: 980px; margin: clamp(40px,7vh,64px) auto 0; }
        .ck-card { border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); padding: 22px 24px; box-shadow: 0 6px 0 var(--ink); display: flex; flex-direction: column; }
        .ck-grid .ck-card > .ck-morebtn { align-self: flex-start; }
        .ck-card.wide { position: relative; z-index: 1; max-width: 980px; margin: 14px auto 0; }
        .ck-card-h { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
        .ck-mini { display: inline-block; border: 1px solid var(--line-strong); background: transparent; color: var(--ink); border-radius: 100px; padding: 5px 11px; font-family: var(--font-sans); font-size: 12px; font-weight: 600; cursor: pointer; text-decoration: none; }
        .ck-big { display: flex; align-items: baseline; gap: 8px; font-family: var(--font-display); font-size: clamp(48px,7vw,84px); font-weight: 700; line-height: 1; letter-spacing: -.03em; }
        .ck-big small { font-size: 16px; font-weight: 500; color: var(--ink-3); letter-spacing: 0; }
        .ck-sub { margin: 10px 0 0; font-size: 14.5px; color: var(--ink-2); line-height: 1.6; }
        .ck-fine { margin: 6px 0 0; font-size: 12.5px; color: var(--ink-4); }
        .ck-form { display: flex; flex-direction: column; gap: 8px; }
        .ck-form input, .ck-date-in { padding: 10px 12px; border-radius: 12px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink); font-family: var(--font-sans); font-size: 14px; outline: none; }
        .ck-date-in { padding: 6px 10px; font-size: 12px; }
        .ck-form input:focus, .ck-date-in:focus { border-color: var(--ink); }
        .ck-lifebar { height: 8px; border-radius: 8px; background: var(--paper-3); overflow: hidden; margin-top: 12px; }
        .ck-lifebar i { display: block; height: 100%; background: var(--ink); border-radius: 8px; transition: width 1.2s var(--ease); }
        .ck-more { display: grid; grid-template-rows: 0fr; transition: grid-template-rows .6s var(--ease); }
        .ck-more > div { overflow: hidden; }
        .ck-more.open { grid-template-rows: 1fr; }
        .ck-more .ck-weeks { margin-top: 14px; }
        .ck-morebtn { margin-top: 12px; }
        .ck-weeks { display: flex; flex-direction: column; gap: 1.5px; margin-top: 4px; }
        .ck-row { display: flex; gap: 1.5px; }
        .ck-row i { flex: 1; aspect-ratio: 1; border-radius: 1px; background: var(--paper-3); }
        .ck-row i.on { background: var(--ink); }
        .ck-stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }
        .ck-stats div { border: 1px solid var(--line); border-radius: 12px; padding: 12px; background: var(--paper-2); }
        .ck-stats b { display: block; font-family: var(--font-display); font-size: 24px; font-weight: 700; line-height: 1; }
        .ck-stats span { display: block; margin-top: 5px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); }
        .ck-week { display: flex; justify-content: space-between; align-items: flex-end; gap: 8px; margin-top: 18px; height: 96px; padding: 0 4px; }
        .ck-day { flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; }
        .ck-day i { display: block; width: 100%; max-width: 34px; border-radius: 6px 6px 3px 3px; background: var(--paper-3); }
        .ck-day.now i { background: var(--ink); }
        .ck-day span { font-family: var(--font-mono); font-size: 10px; color: var(--ink-3); }
        .ck-day em { font-style: normal; font-family: var(--font-mono); font-size: 9px; color: var(--ink-4); }
        @media (max-width: 760px) { .ck-hero { grid-template-columns: 1fr; text-align: center; } .ck-analog { max-width: 260px; margin: 0 auto; } .ck-time { justify-content: center; } .ck-bars { margin: 8px auto 0; } .ck-grid { grid-template-columns: 1fr; } .ck-week em { display: none; } }
        @media (prefers-reduced-motion: reduce) { .ck-hero { animation: none; } .ck-quote { transition: none; } .ck-colon { animation: none; } }
      `}</style>
    </main>
  );
}

export default function ClockPage() {
  return <Guard><ClockBody /></Guard>;
}
