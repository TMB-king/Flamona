"use client";
/* /placement — the one test every learner sits before the road opens.
   Sixty questions, ten in each band from A1 to C2, twenty-four kinds of task
   and nothing that needs sound. It can be taken twice, ever; the better
   result becomes the learner's level and replaces the one chosen at sign-up. */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { sfx } from "@/lib/sfx";
import { track } from "@/lib/analytics";
import { K } from "@/lib/keys";
import { PLACEMENT, BANDS, TOTAL, PER_BAND, LEVEL_NOTE, score as markPaper, type Answer, type Band, type PQ } from "@/lib/placement";

type Phase = "intro" | "test" | "done";
interface PlacementRow {
  ok?: boolean; done?: boolean; attempts?: number; left?: number; max_attempts?: number;
  score?: number; total?: number; level?: Band; best_level?: Band; best_score?: number;
  detail?: Record<string, number>; error?: string;
  open_at?: string | null; deadline?: string | null; abandoned?: number; limit_seconds?: number;
}


export default function PlacementPage() {
  const { user, ready } = useVocab();
  const router = useRouter();
  const [lang, setLang] = useState<"en" | "uz">("uz");
  const [phase, setPhase] = useState<Phase>("intro");
  const [row, setRow] = useState<PlacementRow | null>(null);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<Record<string, Answer>>({});
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState("");
  const [deadline, setDeadline] = useState<number>(0);
  const [now, setNow] = useState<number>(0);
  const [lost, setLost] = useState(false);
  const finished = useRef(false);
  const uz = lang === "uz";

  /* language follows the choice made in the tour / coming-soon pages */
  useEffect(() => {
    try {
      const l = localStorage.getItem(K.introLang);
      if (l === "uz" || l === "en") setLang(l);
    } catch {}
  }, []);

  /* what the account already knows about this test */
  const load = useCallback(async () => {
    if (!hasSupabase || !user?.id) return;
    try {
      const { data } = await supabase().rpc("placement_get");
      const r = (data || null) as PlacementRow | null;
      setRow(r);
    } catch {}
  }, [user?.id]);
  useEffect(() => { void load(); }, [load]);

  /* the hour, counted down from the deadline the server set */
  useEffect(() => {
    if (phase !== "test" || !deadline) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    setNow(Date.now());
    return () => clearInterval(t);
  }, [phase, deadline]);
  /* time up — the paper is handed in as it stands */
  useEffect(() => {
    if (phase !== "test" || !deadline || !now) return;
    if (now >= deadline && !finished.current) void finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now, deadline, phase]);

  /* leaving the page ends the paper: the browser asks first, and the server
     is told on the way out so the attempt closes as A1 */
  useEffect(() => {
    if (phase !== "test") return;
    /* a stray tap should not cost an hour's work — the browser just asks */
    const warn = (e: BeforeUnloadEvent) => { if (finished.current) return; e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [phase]);

  const q = PLACEMENT[i];
  const answered = useMemo(() => PLACEMENT.filter((x) => ans[x.id] !== undefined && ans[x.id] !== null && ans[x.id] !== "").length, [ans]);
  const attempts = row?.attempts ?? 0;

  const put = (v: Answer) => {
    const next = { ...ans, [q.id]: v };
    setAns(next);
  };
  const go = (d: number) => {
    const n = Math.max(0, Math.min(TOTAL - 1, i + d));
    setI(n);
    sfx.tap();
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch {}
  };

  const begin = async () => {
    if (sending) return;
    setSending(true); setErr("");
    try {
      const { data, error } = await supabase().rpc("placement_start");
      const r = (data || {}) as PlacementRow & { deadline?: string };
      if (error || !r.ok) {
        setErr(uz ? "Testni boshlab bo'lmadi — urinishlaringiz tugagan bo'lishi mumkin."
                  : "Could not open the test — you may have used both attempts.");
        setSending(false); void load(); return;
      }
      finished.current = false;
      setDeadline(r.deadline ? new Date(r.deadline).getTime() : Date.now() + 60 * 60 * 1000);
      setAns({}); setI(0); setPhase("test"); sfx.pop();
      void load();
    } catch {
      setErr(uz ? "Tarmoq xatosi — qayta urinib ko'ring." : "Network error — please try again.");
    }
    setSending(false);
  };

  const finish = async () => {
    if (sending) return;
    finished.current = true;
    setSending(true); setErr("");
    const r = markPaper(ans);
    try {
      const { data, error } = await supabase().rpc("placement_submit", {
        p: { score: r.score, total: r.total, detail: r.detail, per_band: PER_BAND },
      });
      const res = (data || null) as PlacementRow | null;
      if (error || !res?.ok) {
        const code = res?.error || "";
        setErr(code === "no_attempts" ? (uz ? "Siz bu testni ikki marta topshirib bo'lgansiz." : "You have already used both attempts.")
          : code === "expired" ? (uz ? "Vaqt tugadi — bu urinish yopildi." : "Time is up — this attempt is closed.")
          : code === "not_open" ? (uz ? "Bu urinish allaqachon yopilgan." : "This attempt is already closed.")
          : (uz ? "Saqlashda xato — internetni tekshirib qayta urinib ko'ring." : "Could not save — check your connection and try again."));
        setSending(false);
        if (code === "no_attempts" || code === "expired" || code === "not_open") {
          if (code !== "no_attempts") setLost(true);
          const { data: d2 } = await supabase().rpc("placement_get");
          setRow((d2 || res) as PlacementRow); setPhase("done");
        } else { finished.current = false; }
        return;
      }
      setRow(res);
      setDeadline(0);
      track("placement_done", { level: String(res.level || "") });
      sfx.win();
      setPhase("done");
    } catch {
      finished.current = false;
      setErr(uz ? "Saqlashda xato — qayta urinib ko'ring." : "Could not save — please try again.");
    }
    setSending(false);
  };

  const mmss = (ms: number) => {
    const s = Math.max(0, Math.floor(ms / 1000));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };

  /* ── not signed in ── */
  if (ready && !user) {
    return (
      <main className="wrap pl">
        <div className="pl-box">
          <h1>{uz ? "Avval tizimga kiring" : "Please sign in first"}</h1>
          <p>{uz ? "Daraja testi hisobingizga bog'lanadi, shuning uchun avval kirishingiz kerak." : "The placement test is saved to your account, so you need to sign in first."}</p>
          <Link href="/auth" className="pl-btn solid">{uz ? "Kirish" : "Sign in"}</Link>
        </div>
        <Styles />
      </main>
    );
  }

  /* ── the result, or a paper already sat twice ── */
  if (phase === "done") {
    const lvl = (row?.best_level || row?.level || "A1") as Band;
    const det = row?.detail || {};
    return (
      <main className="wrap pl">
        <div className="pl-res">
          {lost && (
            <p className="pl-lost">
              {uz ? "Vaqt tugadi — varaq o'sha holicha topshirildi."
                  : "The hour ran out — the paper was handed in as it stood."}
            </p>
          )}
          <span className="pl-k">{uz ? "Sizning darajangiz" : "Your level"}</span>
          <div className="pl-badge">{lvl}</div>
          <p className="pl-note">{uz ? LEVEL_NOTE[lvl].uz : LEVEL_NOTE[lvl].en}</p>
          <div className="pl-scoreline">
            {uz ? "Ball" : "Score"}: <b>{row?.best_score ?? row?.score ?? 0}</b> / {row?.total ?? TOTAL}
            {" · "}{uz ? "Urinish" : "Attempt"} {attempts}
          </div>
          <div className="pl-bands">
            {BANDS.map((b) => {
              const n = Number(det[b] || 0);
              return (
                <div key={b} className={`pl-band ${n >= PER_BAND * 0.6 ? "pass" : ""}`}>
                  <span>{b}</span>
                  <i><u style={{ width: `${(n / PER_BAND) * 100}%` }} /></i>
                  <b>{n}/{PER_BAND}</b>
                </div>
              );
            })}
          </div>
          <p className="pl-fine">
            {uz
              ? "Bu daraja hisobingizga yozildi. Xohlagan payt qayta topshirishingiz mumkin — eng yaxshi natija qoladi, va darajani yo'l sahifasidan qo'lda ham o'zgartirasiz."
              : "This level is saved to your account. Retake the test whenever you like — the best result is kept — and you can also set the level by hand from the road."}
          </p>
          <div className="pl-acts">
            <button className="pl-btn solid" onClick={() => { sfx.tap(); router.push("/lessons"); }}>
              {uz ? "Yo'lni boshlash →" : "Start the road →"}
            </button>
            {(
              <button className="pl-btn" onClick={() => { sfx.tap(); setAns({}); setI(0); setDeadline(0); setLost(false); setPhase("intro"); }}>
                {uz ? "Qayta topshirish" : "Retake"}
              </button>
            )}
          </div>
        </div>
        <Styles />
      </main>
    );
  }

  /* ── the front page of the test ── */
  if (phase === "intro") {
    return (
      <main className="wrap pl">
        <div className="pl-box">
          <span className="pl-k">{uz ? "Daraja testi" : "Placement test"}</span>
          <h1>{uz ? "Qayerdan boshlashingizni aniqlaymiz" : "Let's find where you start"}</h1>
          <p>
            {uz
              ? "60 ta savol, A1 dan C2 gacha. Grammatika, o'qish, tarjima, so'z yasash, xato topish va qisqa yozish — 24 xil topshiriq. Tinglash va gapirish yo'q."
              : "Sixty questions, A1 to C2. Grammar, reading, translation, word formation, error spotting and short writing — twenty-four kinds of task. No listening, no speaking."}
          </p>
          <ul className="pl-list">
            <li><b>{TOTAL}</b> {uz ? "savol · har darajadan 10 ta" : "questions · ten in each band"}</li>
            <li><b>60 {uz ? "daqiqa" : "min"}</b> {uz ? "· vaqt tugashi bilan varaq avtomatik topshiriladi" : "· when the hour ends the paper is handed in as it stands"}</li>
            <li><b>{uz ? "Cheksiz" : "Unlimited"}</b> {uz ? "· xohlagancha topshiring, eng yaxshisi qoladi" : "· retake as often as you like, the best result counts"}</li>
            <li>{uz ? "Natija darajangizni belgilaydi va yo'lni ochadi" : "The result sets your level and opens the road"}</li>
          </ul>
          {attempts > 0 && (
            <p className="pl-warn">
              {uz ? `Siz ${attempts} marta topshirgansiz. Eng yaxshi natija: ${row?.best_level}.`
                  : `You have sat it ${attempts} time(s). Best result so far: ${row?.best_level}.`}
            </p>
          )}
          <p className="pl-hard">
            {uz
              ? "Soat 60 daqiqadan boshlanadi va vaqt tugasa varaq o'zi topshiriladi. Sahifani yopsangiz, hech narsa yozilmaydi — shunchaki qaytadan boshlaysiz. Vijdon o'zingizda: halol topshirsangiz, daraja ham to'g'ri chiqadi."
              : "The clock starts at sixty minutes and the paper hands itself in when the hour ends. If you close the page nothing is recorded — you simply start again. It is on your own conscience: answer honestly and the level will be right."}
          </p>
          {err && <p className="pl-err">{err}</p>}
          <div className="pl-acts">
            <button className="pl-btn solid" onClick={() => void begin()} disabled={sending}>
              {sending ? (uz ? "Ochilmoqda…" : "Opening…") : (uz ? "Boshlash" : "Start")}
            </button>
            <div className="pl-lang" role="group" aria-label="Language">
              <button className={uz ? "on" : ""} onClick={() => { setLang("uz"); try { localStorage.setItem(K.introLang, "uz"); } catch {} }}>O&apos;zbek</button>
              <button className={!uz ? "on" : ""} onClick={() => { setLang("en"); try { localStorage.setItem(K.introLang, "en"); } catch {} }}>English</button>
            </div>
          </div>
        </div>
        <Styles />
      </main>
    );
  }

  /* ── the paper ── */
  const last = i === TOTAL - 1;
  const leftMs = deadline ? Math.max(0, deadline - (now || Date.now())) : 0;
  return (
    <main className="wrap pl">
      <div className="pl-top">
        <div className="pl-prog"><i style={{ width: `${((i + 1) / TOTAL) * 100}%` }} /></div>
        <div className="pl-meta">
          <span>{i + 1} / {TOTAL}</span>
          <span className="pl-kind">{q.kind}</span>
          <span className="pl-cefr">{q.cefr}</span>
          <span className={`pl-time ${leftMs < 5 * 60 * 1000 ? "low" : ""}`}>{mmss(leftMs)}</span>
        </div>
      </div>

      <div className="pl-q">
        {"passage" in q && q.passage && q.mode !== "cloze" && <div className="pl-pass">{q.passage}</div>}
        {q.mode === "cloze" && <div className="pl-pass">{q.passage.replace(/⟦(\d)⟧/g, "( $1 )")}</div>}
        <h2>{q.prompt}</h2>
        {q.uz && uz && <p className="pl-hint">{q.uz}</p>}

        {q.mode === "choice" && (
          <div className="pl-opts">
            {q.options.map((o, k) => (
              <button key={k} className={`pl-opt ${ans[q.id] === k ? "on" : ""}`} onClick={() => { sfx.tap(); put(k); }}>
                <span className="pl-let">{"ABCDEF"[k]}</span>{o}
              </button>
            ))}
          </div>
        )}

        {q.mode === "type" && (
          <input className="pl-in" value={String(ans[q.id] ?? "")} placeholder={q.hint || (uz ? "javobingiz" : "your answer")}
            onChange={(e) => put(e.target.value)} autoComplete="off" spellCheck={false} />
        )}

        {q.mode === "order" && <WordOrder q={q} value={String(ans[q.id] ?? "")} onChange={put} uz={uz} />}

        {q.mode === "cloze" && (
          <div className="pl-gaps">
            {q.gaps.map((g, k) => {
              const picks = Array.isArray(ans[q.id]) ? ([...(ans[q.id] as number[])]) : [];
              return (
                <label key={k} className="pl-gap">
                  <span>( {k + 1} )</span>
                  <select value={picks[k] ?? -1} onChange={(e) => { const p = [...picks]; p[k] = Number(e.target.value); put(p); }}>
                    <option value={-1}>{uz ? "tanlang…" : "choose…"}</option>
                    {g.options.map((o, j) => <option key={j} value={j}>{o}</option>)}
                  </select>
                </label>
              );
            })}
          </div>
        )}

        {q.mode === "write" && (
          <>
            <textarea className="pl-ta" rows={5} value={String(ans[q.id] ?? "")}
              placeholder={uz ? "shu yerga yozing…" : "write here…"} onChange={(e) => put(e.target.value)} />
            <div className="pl-count">
              {String(ans[q.id] ?? "").trim() ? String(ans[q.id]).trim().split(/\s+/).length : 0} / {q.minWords} {uz ? "so'z" : "words"}
              {" · "}{q.must.map((m) => m.label).join(", ")}
            </div>
          </>
        )}
      </div>

      {err && <p className="pl-err">{err}</p>}

      <div className="pl-nav">
        <button className="pl-btn" onClick={() => go(-1)} disabled={i === 0}>← {uz ? "Orqaga" : "Back"}</button>
        <span className="pl-done">{answered}/{TOTAL} {uz ? "javob berildi" : "answered"}</span>
        {last
          ? <button className="pl-btn solid" onClick={finish} disabled={sending}>{sending ? (uz ? "Saqlanmoqda…" : "Saving…") : (uz ? "Tugatish va natijani ko'rish" : "Finish and see my level")}</button>
          : <button className="pl-btn solid" onClick={() => go(1)}>{uz ? "Keyingi" : "Next"} →</button>}
      </div>
      {!last && answered === TOTAL && (
        <button className="pl-early" onClick={finish} disabled={sending}>
          {uz ? "Hammasiga javob berdim — tugatish" : "All answered — finish now"}
        </button>
      )}
      <Styles />
    </main>
  );
}

/* Tap the words in the right order; tap a chosen word to send it back. */
function WordOrder({ q, value, onChange, uz }: { q: Extract<PQ, { mode: "order" }>; value: string; onChange: (v: string) => void; uz: boolean }) {
  const picked = value ? value.split(" ") : [];
  const pool = useRef<string[]>([]);
  if (pool.current.length !== q.words.length) pool.current = [...q.words];
  const rest = (() => {
    const copy = [...q.words];
    picked.forEach((w) => { const k = copy.findIndex((x) => x.toLowerCase() === w.toLowerCase()); if (k >= 0) copy.splice(k, 1); });
    return copy;
  })();
  return (
    <div className="pl-order">
      <div className="pl-line">
        {picked.length === 0 && <span className="pl-ph">{uz ? "so'zlarni bosing" : "tap the words"}</span>}
        {picked.map((w, k) => (
          <button key={`${w}-${k}`} className="pl-word on" onClick={() => { sfx.tap(); onChange(picked.filter((_, j) => j !== k).join(" ")); }}>{w}</button>
        ))}
      </div>
      <div className="pl-pool">
        {rest.map((w, k) => (
          <button key={`${w}-${k}`} className="pl-word" onClick={() => { sfx.tap(); onChange([...picked, w].join(" ")); }}>{w}</button>
        ))}
      </div>
    </div>
  );
}

function Styles() {
  return (
    <style>{`
      .pl { max-width: 760px; padding: 34px 0 90px; position: relative; }
      .pl-box, .pl-res { border: 1.5px solid var(--ink); border-radius: 24px; background: var(--surface); padding: 30px 30px 26px; box-shadow: 0 6px 0 var(--ink); position: relative; overflow: hidden; }
      .pl-box::after, .pl-res::after { content: ''; position: absolute; right: -50px; bottom: -60px; width: 240px; height: 240px; opacity: .08; pointer-events: none;
        background: url('/lessons/n-girih.webp') center / contain no-repeat; }
      .dark .pl-box::after, .dark .pl-res::after { filter: invert(1); }
      .pl-k { font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; color: var(--ink-3); }
      .pl h1 { font-family: var(--font-display); font-size: clamp(28px, 5vw, 44px); font-weight: 700; letter-spacing: -.03em; line-height: 1.05; margin: 10px 0 0; }
      .pl-box p { margin: 12px 0 0; color: var(--ink-2); font-size: 15.5px; line-height: 1.65; max-width: 58ch; }
      .pl-list { list-style: none; margin: 18px 0 0; padding: 0; display: grid; gap: 8px; }
      .pl-list li { display: flex; gap: 8px; align-items: baseline; font-size: 14.5px; color: var(--ink-2); border-top: 1px solid var(--line); padding-top: 8px; }
      .pl-list li:first-child { border-top: none; }
      .pl-list b { font-family: var(--font-display); font-size: 17px; color: var(--ink); }
      .pl-warn { margin-top: 14px !important; font-size: 13.5px; color: var(--ink-3) !important; }
      .pl-acts { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-top: 22px; }
      .pl-btn { padding: 11px 20px; border-radius: 100px; border: 1.5px solid var(--line-strong); background: transparent; color: var(--ink);
        font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; text-decoration: none; display: inline-block; }
      .pl-btn:hover { border-color: var(--ink); }
      .pl-btn.solid { background: var(--ink); color: var(--inv); border-color: var(--ink); }
      .pl-btn:disabled { opacity: .45; cursor: not-allowed; }
      .pl-lang { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px; margin-left: auto; }
      .pl-lang button { border: none; background: transparent; color: var(--ink-3); cursor: pointer; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; padding: 6px 12px; border-radius: 100px; }
      .pl-lang button.on { background: var(--ink); color: var(--inv); }

      .pl-top { position: sticky; top: 8px; z-index: 20; background: var(--paper); padding: 8px 0 10px; }
      .pl-prog { height: 5px; border-radius: 5px; background: var(--paper-3); overflow: hidden; }
      .pl-prog i { display: block; height: 100%; background: var(--ink); border-radius: 5px; transition: width .3s var(--ease); }
      .pl-meta { display: flex; align-items: center; gap: 10px; margin-top: 8px; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
      .pl-kind { padding: 3px 8px; border: 1px solid var(--line-strong); border-radius: 100px; }
      .pl-cefr { padding: 3px 8px; border-radius: 100px; background: var(--ink); color: var(--inv); }
      .pl-time { margin-left: auto; font-variant-numeric: tabular-nums; }
      .pl-time.low { color: var(--ink); font-weight: 700; animation: plTick 1s steps(2, end) infinite; }
      @keyframes plTick { 50% { opacity: .45; } }

      .pl-q { border: 1.5px solid var(--ink); border-radius: 22px; background: var(--surface); padding: 24px 24px 22px; margin-top: 12px; box-shadow: 0 5px 0 var(--ink); }
      .pl-pass { border-left: 3px solid var(--line-strong); padding: 4px 0 4px 14px; margin-bottom: 14px; font-size: 15px; line-height: 1.7; color: var(--ink-2); }
      .pl-q h2 { font-family: var(--font-display); font-size: clamp(19px, 3vw, 25px); font-weight: 600; letter-spacing: -.015em; line-height: 1.35; }
      .pl-hint { margin: 6px 0 0; font-size: 13px; color: var(--ink-3); }
      .pl-opts { display: grid; gap: 9px; margin-top: 16px; }
      .pl-opt { display: flex; align-items: center; gap: 11px; text-align: left; padding: 13px 15px; border: 1px solid var(--line-strong); border-radius: 14px;
        background: var(--paper-2); color: var(--ink); font-family: var(--font-sans); font-size: 15px; cursor: pointer; transition: border-color .14s, transform .14s var(--ease); }
      .pl-opt:hover { border-color: var(--ink); transform: translateX(2px); }
      .pl-opt.on { border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); }
      .pl-let { flex: none; width: 22px; height: 22px; display: grid; place-items: center; border-radius: 50%; border: 1px solid currentColor; font-family: var(--font-mono); font-size: 10px; }
      .pl-in, .pl-ta { width: 100%; margin-top: 16px; padding: 13px 15px; border: 1.5px solid var(--line-strong); border-radius: 14px; background: var(--paper-2);
        color: var(--ink); font-family: var(--font-sans); font-size: 16px; }
      .pl-in:focus, .pl-ta:focus { outline: none; border-color: var(--ink); }
      .pl-ta { line-height: 1.6; resize: vertical; }
      .pl-count { margin-top: 7px; font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .06em; color: var(--ink-3); }
      .pl-gaps { display: grid; gap: 10px; margin-top: 16px; }
      .pl-gap { display: flex; align-items: center; gap: 10px; }
      .pl-gap span { font-family: var(--font-mono); font-size: 12px; color: var(--ink-3); }
      .pl-gap select { flex: 1; padding: 11px 13px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--paper-2); color: var(--ink); font-family: var(--font-sans); font-size: 15px; }
      .pl-order { margin-top: 16px; }
      .pl-line { min-height: 52px; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; padding: 10px; border: 1.5px dashed var(--line-strong); border-radius: 14px; }
      .pl-ph { font-size: 13px; color: var(--ink-4); }
      .pl-pool { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
      .pl-word { padding: 9px 14px; border: 1px solid var(--line-strong); border-radius: 100px; background: var(--paper-2); color: var(--ink);
        font-family: var(--font-sans); font-size: 15px; cursor: pointer; }
      .pl-word:hover { border-color: var(--ink); }
      .pl-word.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }

      .pl-nav { display: flex; align-items: center; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
      .pl-done { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); margin: 0 auto; }
      .pl-early { display: block; margin: 12px auto 0; padding: 9px 16px; border-radius: 100px; border: 1px dashed var(--line-strong); background: transparent;
        color: var(--ink-3); font-family: var(--font-sans); font-size: 13px; cursor: pointer; }
      .pl-err { margin-top: 12px; font-size: 13.5px; color: var(--ink); border-left: 3px solid var(--ink); padding-left: 12px; }

      .pl-res { text-align: center; }
      .pl-badge { font-family: var(--font-display); font-size: clamp(60px, 14vw, 110px); font-weight: 700; letter-spacing: -.05em; line-height: 1; margin: 8px 0 4px; }
      .pl-note { margin: 0 auto !important; max-width: 46ch; }
      .pl-scoreline { margin-top: 12px; font-family: var(--font-mono); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); }
      .pl-scoreline b { font-size: 15px; color: var(--ink); }
      .pl-bands { display: grid; gap: 7px; margin: 20px auto 0; max-width: 420px; text-align: left; }
      .pl-band { display: flex; align-items: center; gap: 10px; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); }
      .pl-band span { width: 24px; }
      .pl-band i { flex: 1; height: 7px; border-radius: 7px; background: var(--paper-3); overflow: hidden; }
      .pl-band u { display: block; height: 100%; background: var(--line-strong); text-decoration: none; }
      .pl-band.pass u { background: var(--ink); }
      .pl-band.pass { color: var(--ink); }
      .pl-band b { width: 40px; text-align: right; }
      .pl-hard { margin-top: 16px !important; font-size: 13.5px !important; line-height: 1.6; color: var(--ink) !important;
        border-left: 3px solid var(--ink); padding-left: 13px; }
      .pl-lost { margin: 0 0 16px !important; font-size: 13.5px !important; line-height: 1.6; color: var(--ink) !important;
        border: 1px dashed var(--line-strong); border-radius: 12px; padding: 12px 14px; text-align: left; }
      .pl-fine { margin-top: 18px !important; font-size: 13px !important; color: var(--ink-3) !important; max-width: 52ch; margin-left: auto !important; margin-right: auto !important; }
      .pl-res .pl-acts { justify-content: center; }
      @media (max-width: 640px) { .pl { padding-top: 18px; } .pl-box, .pl-res, .pl-q { padding: 20px 18px 18px; border-radius: 18px; } .pl-lang { margin-left: 0; } }
    `}</style>
  );
}
