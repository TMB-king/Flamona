"use client";
/* Exercises — the practice window of a lesson, opened the same way the
   reader opens its own practice: one button, one centred card. Eight sets,
   each a different kind of work, their names wrapping onto as many rows as
   they need so nothing is ever cut off. Five kinds are marked here on the
   device; translation, the explain task and free writing are read by Flamona
   Fast, the cheapest model, in ONE request per set — a whole page of answers
   costs about as much as a single question. */
import { useEffect, useRef, useState } from "react";
import { sfx } from "@/lib/sfx";
import { FREE_MODEL, streamChat, type ApiMsg } from "@/lib/chat";
import { exercisesFor, loadExercises, hasExercises, markLocal, KIND_ICON, type ExSet, type ExTask } from "@/lib/exercises";
import type { Lesson } from "@/lib/lesson-core";

type Lang = "en" | "uz";
const UI = {
  en: { tab: "Exercises", title: "Practice", sub: "Eight kinds of work for this lesson.", check: "Check", checking: "Flamona is reading…",
    again: "Try again", next: "Next set", done: "All eight done — nicely worked.", score: "correct", ph: "your answer…", tap: "tap the words",
    clear: "Clear", ai: "Marked by Flamona", local: "Marked instantly", close: "Close", open: "Practice this lesson", loading: "Fetching the practice…", none: "No practice for this lesson yet." },
  uz: { tab: "Mashqlar", title: "Mashq qilish", sub: "Bu dars uchun sakkiz xil topshiriq.", check: "Tekshirish", checking: "Flamona o'qiyapti…",
    again: "Qayta urinish", next: "Keyingi to'plam", done: "Sakkiztasi ham bajarildi — barakalla.", score: "to'g'ri", ph: "javobingiz…", tap: "so'zlarni bosing",
    clear: "Tozalash", ai: "Flamona baholaydi", local: "Darhol tekshiriladi", close: "Yopish", open: "Shu darsni mashq qilish", loading: "Mashqlar yuklanmoqda…", none: "Bu dars uchun mashq hali yo'q." },
} as const;


/* `soft` marks a verdict the checker could not really make (the network was
   down) — it is shown as "try again", never as a wrong answer. */
type Verdict = { ok: boolean; note?: string; soft?: boolean };

export default function Exercises({ lesson, slug, lang }: { lesson: Lesson; slug: string; lang: Lang }) {
  const u = UI[lang];
  /* Only the first three lessons travel with the page; the rest arrive when
     the panel is opened, so a lesson does not carry practice it never shows. */
  const [sets, setSets] = useState<ExSet[] | null>(() => exercisesFor(slug));
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setSets(exercisesFor(slug)); setSi(0); setAns({}); setRes({});
  }, [slug]);
  useEffect(() => {
    if (!open || sets || !hasExercises(slug)) return;
    let alive = true;
    setLoading(true);
    void loadExercises(slug).then((r) => { if (alive) { setSets(r); setLoading(false); } });
    return () => { alive = false; };
  }, [open, sets, slug]);
  const [si, setSi] = useState(0);
  const [ans, setAns] = useState<Record<string, unknown>>({});
  const [res, setRes] = useState<Record<string, Verdict>>({});
  const [busy, setBusy] = useState(false);

  /* What the learner has typed stays on the device: four translations and two
     paragraphs used to disappear on a refresh or a stray navigation. */
  const exKey = `fl_ex_${slug}`;
  const restored = useRef(false);
  useEffect(() => {
    if (!open || restored.current) return;
    restored.current = true;
    try {
      const raw = localStorage.getItem(exKey);
      if (!raw) return;
      const j = JSON.parse(raw) as { ans?: Record<string, unknown>; res?: Record<string, Verdict> };
      if (j && typeof j === "object") { setAns(j.ans || {}); setRes(j.res || {}); }
    } catch {}
  }, [open, exKey]);
  useEffect(() => {
    if (!open || !restored.current) return;
    try { localStorage.setItem(exKey, JSON.stringify({ ans, res })); } catch {}
  }, [open, exKey, ans, res]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  const set: ExSet | null = sets ? sets[si] : null;
  const put = (id: string, v: unknown) => setAns((a) => ({ ...a, [id]: v }));

  const check = async () => {
    if (!set || busy) return;
    sfx.tap();
    const out: Record<string, Verdict> = {};
    for (const t of set.tasks) {
      const m = markLocal(t, set.kind, ans[t.id]);
      if (m !== null) out[t.id] = { ok: m };
    }
    if (!set.ai) {
      if (!Object.keys(out).length) { sfx.bad(); return; }   /* nothing answered yet */
      setRes((r) => ({ ...r, ...out }));
      (Object.values(out).every((v) => v.ok) ? sfx.win() : sfx.bad());
      return;
    }

    /* AI kinds: one message, every answer inside it */
    const filled = set.tasks.filter((t) => String(ans[t.id] ?? "").trim());
    if (!filled.length) return;
    setBusy(true);
    try {
    const lines = filled.map((t, i) =>
      `${i + 1}. TASK: ${t.q}\n   WHAT COUNTS AS RIGHT: ${t.brief || "a grammatical English answer that does what the task asks"}\n   LEARNER WROTE: ${String(ans[t.id]).trim().replace(/\n/g, " / ")}`
    ).join("\n");
    const prompt =
      `You are marking beginner English exercises for the lesson "${lesson.title}" (${lesson.level}).\n` +
      `For EACH numbered item decide if the learner's answer is acceptable.\n` +
      `Be fair and encouraging: ignore missing full stops and small typos that do not change the grammar, but mark wrong grammar as wrong.\n` +
      `Reply with ONE line per item and nothing else, in this exact format:\n` +
      `<number>|OK or NO|<one short sentence of feedback in ${lang === "uz" ? "Uzbek" : "English"}>\n\n${lines}`;
    const msgs: ApiMsg[] = [{ role: "user", content: prompt }];
    /* the AI call is bounded: a stalled edge function used to leave the
       button spinning with no way back */
    const r = await Promise.race([
      streamChat(msgs, FREE_MODEL, null, () => {}, undefined, "exercises"),
      new Promise<{ error: string }>((res) => setTimeout(() => res({ error: "timeout" }), 45000)),
    ]);
    if ((r as { error?: string }).error) {
      /* say so plainly — marking everything correct would teach the mistake */
      const note = lang === "uz"
        ? "Tekshirib bo'lmadi — internetni tekshirib, qayta urinib ko'ring."
        : "Could not check just now — check your connection and try again.";
      filled.forEach((t) => { out[t.id] = { ok: false, note, soft: true }; });
      setRes((x) => ({ ...x, ...out }));
      sfx.bad();
      return;
    }
    const reply = (r as { reply?: string }).reply || "";
    reply.split("\n").forEach((line) => {
      const m = line.match(/^\s*(\d+)\s*\|\s*(OK|NO)\s*\|\s*(.*)$/i);
      if (!m) return;
      const t = filled[Number(m[1]) - 1];
      if (t) out[t.id] = { ok: m[2].toUpperCase() === "OK", note: m[3].trim() };
    });
    if (!Object.keys(out).length) {
      const note = lang === "uz"
        ? "Tekshirib bo'lmadi — qayta urinib ko'ring."
        : "Could not check just now — please try again.";
      filled.forEach((t) => { out[t.id] = { ok: false, note, soft: true }; });
    }
    setRes((x) => ({ ...x, ...out }));
    (Object.values(out).every((v) => v.ok) ? sfx.win() : sfx.bad());
    } finally { setBusy(false); }
  };

  if (!hasExercises(slug)) return null;
  const marked = set ? set.tasks.filter((t) => res[t.id] && !res[t.id].soft) : [];
  const right = marked.filter((t) => res[t.id].ok).length;

  return (
    <>
      {!open && (
        <button className="ex-open" onClick={() => { sfx.tap(); setOpen(true); }} title={u.open}>
          <span className="ex-open-t">{u.tab}</span>
        </button>
      )}

      {open && (
        <div className="ex-wrap" role="dialog" aria-modal="true" aria-labelledby="ex-title"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(false); }}>
          <div className="ex-card">
            <header className="ex-head">
              <div className="min-w-0">
                <span className="ex-k">{lesson.title}</span>
                <h3 id="ex-title">{u.title}</h3>
                <p>{u.sub}</p>
              </div>
              <button className="ex-x" onClick={() => { sfx.tap(); setOpen(false); }} aria-label={u.close}>✕</button>
            </header>

            {!sets ? (
              <div className="ex-body">
                <div className="ex-load">{loading ? u.loading : u.none}</div>
              </div>
            ) : (
            <>
            <nav className="ex-tabs">
              {sets.map((s, i) => (
                <button key={s.kind} className={`ex-chip ${i === si ? "on" : ""}`} onClick={() => { sfx.tap(); setSi(i); }}>
                  <span aria-hidden>{KIND_ICON[s.kind]}</span>{s.title[lang]}
                </button>
              ))}
            </nav>

            <div className="ex-body">
              <div className="ex-sethead">
                <h4>{set!.title[lang]}</h4>
                <p>{set!.sub[lang]}</p>
                <span className={`ex-badge ${set!.ai ? "ai" : ""}`}>{set!.ai ? u.ai : u.local}</span>
              </div>

              {set!.tasks.map((t, ti) => (
                <Task key={t.id} t={t} kind={set!.kind} n={ti + 1} lang={lang} v={ans[t.id]} verdict={res[t.id]} onChange={(v) => put(t.id, v)} ph={u.ph} tap={u.tap} />
              ))}
            </div>

            <div className="ex-foot">
              <button className="ex-btn solid" onClick={() => void check()} disabled={busy}>{busy ? u.checking : u.check}</button>
              {marked.length > 0 && <span className="ex-score">{right}/{set ? set.tasks.length : marked.length} {u.score}</span>}
              <button className="ex-btn" onClick={() => {
                sfx.tap();
                /* only this set — Clear used to wipe all eight */
                const ids = new Set((set?.tasks || []).map((t) => t.id));
                setAns((a) => Object.fromEntries(Object.entries(a).filter(([k]) => !ids.has(k))));
                setRes((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !ids.has(k))));
              }}>{u.clear}</button>
              {si < sets.length - 1 && (
                <button className="ex-btn" onClick={() => { sfx.tap(); setSi(si + 1); }}>{u.next} →</button>
              )}
            </div>
            </>
            )}
          </div>
        </div>
      )}
      <Styles />
    </>
  );
}

function Task({ t, kind, n, lang, v, verdict, onChange, ph, tap }: {
  t: ExTask; kind: ExSet["kind"]; n: number; lang: Lang; v: unknown; verdict?: Verdict;
  onChange: (v: unknown) => void; ph: string; tap: string;
}) {
  const picked = kind === "order" ? (typeof v === "string" && v ? v.split(" ") : []) : [];
  const pool = (() => {
    if (kind !== "order") return [];
    const copy = [...(t.words || [])];
    picked.forEach((w) => { const k = copy.findIndex((x) => x.toLowerCase() === w.toLowerCase()); if (k >= 0) copy.splice(k, 1); });
    return copy;
  })();
  const matches = (v as Record<string, string>) || {};
  const rights = kind === "match" ? [...new Set((t.pairs || []).map((p) => p[1]))].sort() : [];

  return (
    <div className={`ex-task ${verdict ? (verdict.soft ? "" : verdict.ok ? "ok" : "no") : ""}`}>
      <div className="ex-q"><b>{n}.</b> <span>{t.q}</span></div>
      {t.uz && lang === "uz" && <div className="ex-uz">{t.uz}</div>}

      {kind === "choice" && (
        <div className="ex-opts">
          {(t.options || []).map((o, k) => (
            <button key={k} className={`ex-opt ${v === k ? "on" : ""}`} onClick={() => { sfx.tap(); onChange(k); }}>{o}</button>
          ))}
        </div>
      )}

      {(kind === "gap" || kind === "fix" || kind === "translate") && (
        <input className="ex-in" value={String(v ?? "")} placeholder={t.hint || ph} onChange={(e) => onChange(e.target.value)} autoComplete="off" spellCheck={false} />
      )}

      {(kind === "explain" || kind === "write") && (
        <textarea className="ex-ta" rows={3} value={String(v ?? "")} placeholder={ph} onChange={(e) => onChange(e.target.value)} />
      )}

      {kind === "order" && (
        <div className="ex-order">
          <div className="ex-line">
            {picked.length === 0 && <span className="ex-ph">{tap}</span>}
            {picked.map((w, k) => (
              <button key={`${w}-${k}`} className="ex-word on" onClick={() => { sfx.tap(); onChange(picked.filter((_, j) => j !== k).join(" ")); }}>{w}</button>
            ))}
          </div>
          <div className="ex-pool">
            {pool.map((w, k) => (
              <button key={`${w}-${k}`} className="ex-word" onClick={() => { sfx.tap(); onChange([...picked, w].join(" ")); }}>{w}</button>
            ))}
          </div>
        </div>
      )}

      {kind === "match" && (
        <div className="ex-match">
          {(t.pairs || []).map(([l]) => (
            <label key={l} className="ex-pair">
              <span>{l}</span>
              <select value={matches[l] ?? ""} onChange={(e) => onChange({ ...matches, [l]: e.target.value })}>
                <option value="">…</option>
                {rights.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </label>
          ))}
        </div>
      )}

      {verdict && (
        <div className="ex-verdict">
          <b>{verdict.soft ? "…" : verdict.ok ? "✓" : "✕"}</b>
          <span>{verdict.note || (verdict.ok ? (lang === "uz" ? "To'g'ri." : "Correct.") : (lang === "uz" ? "Xato — qayta ko'ring." : "Not right — look again."))}</span>
        </div>
      )}
    </div>
  );
}

function Styles() {
  return (
    <style>{`
      /* the button lives on the left edge of the window, always within reach */
      .ex-load { padding: 40px 4px; text-align: center; color: var(--ink-3); font-size: 14.5px; }
      .ex-open { position: fixed; left: 0; top: 50%; transform: translateY(-50%); z-index: 58;
        padding: 18px 10px; border: 1.5px solid var(--ink); border-left: none; border-radius: 0 14px 14px 0;
        background: var(--ink); color: var(--inv); cursor: pointer; box-shadow: var(--shadow-md); }
      .ex-open-t { writing-mode: vertical-rl; rotate: 180deg; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; letter-spacing: .05em; }
      .ex-open:hover { padding-right: 14px; }

      .ex-wrap { position: fixed; inset: 0; z-index: 80; display: grid; place-items: center; padding: 16px;
        background: rgba(0,0,0,.45); backdrop-filter: blur(4px); animation: exFade .2s ease both; }
      @keyframes exFade { from { opacity: 0; } to { opacity: 1; } }
      .ex-card { display: flex; flex-direction: column; width: min(820px, 96vw); max-height: 92vh; overflow: hidden;
        border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); box-shadow: var(--shadow-lg);
        animation: exIn .28s var(--ease) both; }
      @keyframes exIn { from { opacity: 0; transform: translateY(12px) scale(.985); } to { opacity: 1; transform: none; } }
      .ex-head { display: flex; align-items: flex-start; gap: 10px; padding: 18px 20px 12px; border-bottom: 1px solid var(--line); }
      .ex-k { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .16em; text-transform: uppercase; color: var(--ink-3); }
      .ex-head h3 { font-family: var(--font-display); font-size: 23px; font-weight: 700; letter-spacing: -.02em; margin-top: 3px; }
      .ex-head p { margin: 3px 0 0; font-size: 12.5px; color: var(--ink-3); }
      .ex-x { margin-left: auto; width: 32px; height: 32px; flex: none; border-radius: 50%; border: 1px solid var(--line-strong);
        background: transparent; color: var(--ink); cursor: pointer; }
      /* every set name is visible: the row wraps instead of scrolling sideways */
      .ex-tabs { display: flex; flex-wrap: wrap; gap: 6px; padding: 12px 20px; border-bottom: 1px solid var(--line); }
      .ex-chip { display: inline-flex; align-items: center; gap: 6px; padding: 7px 12px; border-radius: 100px; border: 1px solid var(--line-strong);
        background: transparent; color: var(--ink-2); font-family: var(--font-sans); font-size: 12px; font-weight: 600; white-space: nowrap; cursor: pointer; }
      .ex-chip.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
      .ex-body { flex: 1; min-height: 0; overflow-y: auto; padding: 16px 20px 20px; }
      .ex-sethead { margin-bottom: 14px; }
      .ex-sethead h4 { font-family: var(--font-display); font-size: 19px; font-weight: 600; }
      .ex-sethead p { margin: 3px 0 0; font-size: 13px; color: var(--ink-3); }
      .ex-badge { display: inline-block; margin-top: 8px; padding: 4px 9px; border-radius: 100px; border: 1px solid var(--line-strong);
        font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
      .ex-badge.ai { border-color: var(--ink); color: var(--ink); }
      .ex-task { border-top: 1px solid var(--line); padding: 14px 0 4px; }
      .ex-task.ok { border-left: 2px solid var(--ink); padding-left: 10px; }
      .ex-task.no { border-left: 2px dashed var(--ink-3); padding-left: 10px; }
      .ex-q { display: flex; gap: 8px; font-size: 15px; line-height: 1.45; }
      .ex-q b { font-family: var(--font-mono); font-size: 12px; color: var(--ink-3); padding-top: 2px; }
      .ex-uz { margin-top: 4px; font-size: 12.5px; color: var(--ink-3); }
      .ex-opts { display: grid; gap: 7px; margin-top: 10px; }
      .ex-opt { text-align: left; padding: 10px 13px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--paper-2);
        color: var(--ink); font-family: var(--font-sans); font-size: 14.5px; cursor: pointer; }
      .ex-opt.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
      .ex-in, .ex-ta { width: 100%; margin-top: 10px; padding: 11px 13px; border: 1.5px solid var(--line-strong); border-radius: 12px;
        background: var(--paper-2); color: var(--ink); font-family: var(--font-sans); font-size: 15px; }
      .ex-in:focus, .ex-ta:focus { outline: none; border-color: var(--ink); }
      .ex-ta { line-height: 1.55; resize: vertical; }
      .ex-order { margin-top: 10px; }
      .ex-line { min-height: 46px; display: flex; flex-wrap: wrap; gap: 7px; align-items: center; padding: 8px; border: 1.5px dashed var(--line-strong); border-radius: 12px; }
      .ex-ph { font-size: 12.5px; color: var(--ink-4); }
      .ex-pool { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 9px; }
      .ex-word { padding: 8px 13px; border: 1px solid var(--line-strong); border-radius: 100px; background: var(--paper-2); color: var(--ink);
        font-family: var(--font-sans); font-size: 14.5px; cursor: pointer; }
      .ex-word.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
      .ex-match { display: grid; gap: 8px; margin-top: 10px; }
      .ex-pair { display: flex; align-items: center; gap: 10px; }
      .ex-pair span { flex: 1; font-size: 14.5px; }
      .ex-pair select { flex: none; min-width: 120px; padding: 9px 11px; border: 1px solid var(--line-strong); border-radius: 10px;
        background: var(--paper-2); color: var(--ink); font-family: var(--font-sans); font-size: 14px; }
      .ex-verdict { display: flex; gap: 8px; align-items: flex-start; margin-top: 10px; font-size: 13px; color: var(--ink-2); }
      .ex-verdict b { font-size: 14px; color: var(--ink); }
      .ex-foot { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding: 13px 20px; border-top: 1px solid var(--line); background: var(--paper); }
      .ex-btn { padding: 9px 16px; border-radius: 100px; border: 1.5px solid var(--line-strong); background: transparent; color: var(--ink);
        font-family: var(--font-sans); font-size: 13.5px; font-weight: 600; cursor: pointer; }
      .ex-btn.solid { background: var(--ink); color: var(--inv); border-color: var(--ink); }
      .ex-btn:disabled { opacity: .5; cursor: not-allowed; }
      .ex-score { font-family: var(--font-mono); font-size: 11px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); }
      .ex-done { margin-top: 14px; font-size: 13.5px; color: var(--ink); border-left: 3px solid var(--ink); padding-left: 12px; }
      @media (max-width: 640px) {
        .ex-wrap { padding: 0; }
        .ex-card { width: 100vw; max-width: 100vw; height: 100dvh; max-height: 100dvh; border-radius: 0; border: none; }
        .ex-head { padding: 14px 15px 10px; }
        .ex-tabs { padding: 10px 15px; }
        .ex-body { padding: 14px 15px 18px; }
        .ex-foot { padding: 11px 15px calc(11px + env(safe-area-inset-bottom)); }
        .ex-open { padding: 14px 8px; }
        .ex-open-t { font-size: 11.5px; }
      }
    `}</style>
  );
}
