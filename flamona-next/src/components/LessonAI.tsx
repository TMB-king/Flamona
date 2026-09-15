"use client";
/* LessonAI — "Learn more with AI" inside a lesson. Pro subscribers get a
   small chat that already knows the lesson (its table, rules and examples)
   and answers in the learner's language; everyone else sees a locked card. */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import { streamChat, FREE_MODEL, allowedModel, modelsForPlan, readModelId, writeModelId, errMsg, type ApiMsg } from "@/lib/chat";
import Markdown from "./chat/Markdown";
import { sfx } from "@/lib/sfx";
import type { Lesson } from "@/lib/lesson-core";
import { learnerSummary } from "@/lib/learn";

type Lang = "en" | "uz";
const UI = {
  en: { title: "Learn more with AI", sub: "Ask anything about this lesson. Flamona already knows the table.", pro: "Pro", locked: "This chat is for Pro members.", lockedSub: "Ask Flamona to explain the rule again, give more examples or check your own sentences, right here in the lesson.", upgrade: "See Pro plans →", ph: "Ask about this lesson…", send: "Send", thinking: "Thinking…",
    quick: ["Explain the rule again, simply", "Give me 5 more examples", "Make 3 sentences about my life", "Why do learners get this wrong?"] },
  uz: { title: "AI bilan chuqurroq o'rganing", sub: "Shu dars haqida istalgan savol bering. Flamona jadvalni allaqachon biladi.", pro: "Pro", locked: "Bu chat Pro obunachilar uchun.", lockedSub: "Flamonadan qoidani qayta tushuntirishni, ko'proq misol berishni yoki o'z gaplaringizni tekshirishni so'rang, shu yerning o'zida.", upgrade: "Pro tariflarni ko'rish →", ph: "Shu dars haqida so'rang…", send: "Yuborish", thinking: "O'ylayapman…",
    quick: ["Qoidani yana bir bor oddiy tushuntir", "Yana 5 ta misol ber", "Mening hayotim haqida 3 ta gap tuz", "Nega bu joyda ko'p xato qilishadi?"] },
} as const;

function knowledge(l: Lesson): string {
  const rows = l.forms.rows.map((r) => `${r.subject}: ${r.aff} | ${r.neg} | ${r.q}`).join("\n");
  const uses = l.uses.map((u) => `- ${u.title.en}: ${u.rule.en} e.g. ${u.ex}`).join("\n");
  const mis = l.mistakes.map((m) => `- wrong: ${m.wrong} → right: ${m.right} (${m.note.en})`).join("\n");
  return `LESSON: ${l.title} (${l.level})\nESSENCE: ${l.essence.en}\nTABLE (${l.forms.head.join(" | ")}):\n${rows}\nUSES:\n${uses}\nRULES: ${l.spelling.rules.map((r) => `${r.rule.en}: ${r.ex}`).join("; ")}\nSIGNALS: ${l.signals.words.join(", ")}\nMISTAKES:\n${mis}`;
}

export default function LessonAI({ lesson, lang }: { lesson: Lesson; lang: Lang }) {
  const { isPro, isOwner, state, level } = useVocab();
  const u = UI[lang];
  /* everyone can talk to Flamona now: a free learner is on Flamona Free,
     a Pro subscriber can pick a stronger model */
  const pro = isPro();
  const [msgs, setMsgs] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [model, setModel] = useState(FREE_MODEL);
  useEffect(() => { setModel(allowedModel(readModelId(), state.plan, isOwner())); }, [state.plan, isOwner]);
  const pickModel = (id: string) => { const ok = allowedModel(id, state.plan, isOwner()); sfx.tap(); setModel(ok); writeModelId(ok); };
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs]);
  useEffect(() => {
    if (!drawer) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawer(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [drawer]);
  const toggle = () => { sfx.tap(); setDrawer((d) => !d); };

  const ask = async (q: string) => {
    const text = q.trim(); if (!text || busy) return;
    sfx.tap(); setOpen(true);
    const next = [...msgs, { role: "user" as const, text }];
    setMsgs([...next, { role: "assistant", text: "" }]); setInput(""); setBusy(true);
    const api: ApiMsg[] = next.map((m) => ({ role: m.role, content: m.text }));
    const project = {
      instructions: `You are Flamona, a warm, precise English teacher for Uzbek learners. The student is inside the lesson "${lesson.title}" (level ${lesson.level}). Answer ONLY about English and this lesson. Reply in ${lang === "uz" ? "Uzbek (Latin script)" : "English"}, keep English examples in English. Be short: 3 to 8 lines, use simple words, give examples with Uzbek translations when helpful. Never invent grammar that contradicts the lesson knowledge.`,
      knowledge: knowledge(lesson) + "\n\n### Student profile\n" + learnerSummary({ name: state.name, xp: state.xp, level: level(), streak: state.streak, lang }),
    };
    const r = await streamChat(api, model, project, (full) => {
      setMsgs((m) => { const c = [...m]; c[c.length - 1] = { role: "assistant", text: full }; return c; });
    }, undefined, "lesson");
    if (r.error) setMsgs((m) => { const c = [...m]; c[c.length - 1] = { role: "assistant", text: errMsg(r.error) }; return c; });
    else sfx.pop();
    setBusy(false);
  };

  return (
    <>
      <button className={`la-tab ${drawer ? "open" : ""}`} onClick={toggle} aria-expanded={drawer} aria-controls="la-drawer">
        <span className="la-spark" aria-hidden>✦</span>
        <span className="la-tab-t">{u.title}</span>
        <em className="la-pro">{pro ? u.pro : "Free"}</em>
      </button>
      <div className={`la-dim ${drawer ? "on" : ""}`} onClick={() => setDrawer(false)} aria-hidden />
    <aside id="la-drawer" className={`la ${drawer ? "open" : ""}`} inert={!drawer || undefined}>
      <div className="la-head">
        <span className="la-spark" aria-hidden>✦</span>
        <div><b>{u.title}</b><span>{u.sub}</span></div>
        <em className="la-pro">{pro ? u.pro : "Free"}</em>
        <button className="la-x" onClick={toggle} aria-label="Close">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>

      {false ? (
        <div className="la-lock">
          <div className="la-blur" aria-hidden>
            <div className="la-msg me">Give me 5 more examples</div>
            <div className="la-msg">1. She is a teacher. 2. We are at home. 3. It is cold today…</div>
          </div>
          <div className="la-lockcard">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><rect x="5" y="11" width="14" height="9" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></svg>
            <b>{u.locked}</b>
            <p>{u.lockedSub}</p>
            <Link className="la-up" href="/pricing">{u.upgrade}</Link>
          </div>
        </div>
      ) : (
        <>
          <div className="la-models" role="group" aria-label="Model">
            {modelsForPlan(state.plan, isOwner()).map((m) => <button key={m.id} className={model === m.id ? "on" : ""} onClick={() => pickModel(m.id)} title={m.desc}>{m.name.replace("Flamona ", "")}</button>)}
          </div>
          <div className="la-quick">
            {u.quick.map((q) => <button key={q} onClick={() => ask(q)} disabled={busy}>{q}</button>)}
          </div>
          {(open || msgs.length > 0) && (
            <div className="la-thread">
              {msgs.map((m, i) => (
                <div key={i} className={`la-msg ${m.role === "user" ? "me" : ""}`}>
                  {m.text ? (m.role === "user" ? m.text : <Markdown text={m.text} />) : (busy && i === msgs.length - 1 ? <span className="la-dots"><i /><i /><i /></span> : "")}
                </div>
              ))}
              <div ref={endRef} />
            </div>
          )}
          <form className="la-form" onSubmit={(e) => { e.preventDefault(); ask(input); }}>
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder={u.ph} disabled={busy} />
            <button type="submit" disabled={busy || !input.trim()}>{busy ? u.thinking : u.send}</button>
          </form>
        </>
      )}

      <style>{`
        /* --- the side tab, fixed to the right edge --- */
        .la-tab { position: fixed; right: 0; top: 50%; z-index: 60; transform: translateY(-50%) rotate(180deg); writing-mode: vertical-rl;
          display: inline-flex; align-items: center; gap: 10px; padding: 16px 10px; border: 1.5px solid var(--ink); border-right: none; border-radius: 0 16px 16px 0;
          background: var(--ink); color: var(--inv); font-family: var(--font-sans); font-size: 13px; font-weight: 600; letter-spacing: .02em; cursor: pointer;
          box-shadow: -4px 0 0 color-mix(in srgb, var(--ink) 30%, transparent); transition: transform .35s var(--ease), opacity .3s; }
        .la-tab:hover { transform: translateY(-50%) rotate(180deg) translateY(2px); }
        .la-tab.open { transform: translateY(-50%) rotate(180deg) translateY(-110%); opacity: 0; pointer-events: none; }
        .la-tab .la-spark { transform: rotate(180deg); }
        .la-tab .la-pro { border-color: color-mix(in srgb, var(--inv) 60%, transparent); color: var(--inv); padding: 6px 3px; }
        .la-dim { position: fixed; inset: 0; z-index: 61; background: rgba(0,0,0,.35); opacity: 0; pointer-events: none; transition: opacity .3s; }
        .la-dim.on { opacity: 1; pointer-events: auto; }
        /* --- the drawer --- */
        .la { position: fixed; top: 0; right: 0; bottom: 0; z-index: 62; width: min(440px, 92vw); display: flex; flex-direction: column;
          border-left: 1.5px solid var(--ink); background: var(--surface); padding: clamp(18px,3vw,26px); box-shadow: -18px 0 50px -30px rgba(0,0,0,.5);
          transform: translateX(104%); transition: transform .42s cubic-bezier(.2,.9,.25,1); overflow-y: auto; }
        .la.open { transform: translateX(0); }
        .la-head { display: flex; align-items: flex-start; gap: 12px; }
        .la-x { width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--line-strong); background: transparent; color: var(--ink); display: grid; place-items: center; cursor: pointer; padding: 0; flex: none; }
        .la-x:hover { border-color: var(--ink); }
        .la-thread { flex: 1; }
        .la-form { position: sticky; bottom: 0; background: var(--surface); padding-top: 10px; }
        @media (min-width: 1280px) { .la-dim { display: none; } }
        @media (max-width: 720px) {
          .la-tab { top: auto; bottom: 96px; transform: none; writing-mode: horizontal-tb; padding: 10px 12px; gap: 6px; border-radius: 14px 0 0 14px; border-right: none; border-left: 1.5px solid var(--ink); font-size: 12px; }
          .la-tab:hover { transform: translateX(-2px); }
          .la-tab.open { transform: translateX(110%); }
          .la-tab .la-spark { transform: none; }
          .la-tab .la-tab-t { display: none; }
          .la-tab .la-pro { padding: 3px 6px; }
          .la-tab::after { content: 'AI'; font-weight: 700; letter-spacing: .04em; }
        }
        .la-spark { font-size: 20px; line-height: 1; margin-top: 2px; animation: laSpark 3s ease-in-out infinite; }
        @keyframes laSpark { 0%,100% { transform: rotate(0) scale(1); opacity: .8; } 50% { transform: rotate(20deg) scale(1.15); opacity: 1; } }
        .la-head div { flex: 1; }
        .la-head b { display: block; font-family: var(--font-display); font-size: clamp(19px,2.4vw,24px); font-weight: 600; letter-spacing: -.01em; }
        .la-head span { display: block; margin-top: 3px; font-size: 13.5px; color: var(--ink-3); }
        .la-pro { font-style: normal; font-family: var(--font-mono); font-size: 10px; letter-spacing: .18em; text-transform: uppercase; border: 1px solid var(--ink); border-radius: 100px; padding: 4px 9px; }
        .la-models { display: inline-flex; margin-top: 14px; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px; background: var(--paper); }
        .la-models button { border: none; background: transparent; color: var(--ink-3); border-radius: 100px; padding: 6px 12px; font-family: var(--font-sans); font-size: 12.5px; font-weight: 600; cursor: pointer; transition: background .18s var(--ease), color .18s; }
        .la-models button.on { background: var(--ink); color: var(--inv); }
        .la-quick { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
        .la-msg p { margin: 0 0 6px; } .la-msg p:last-child { margin: 0; } .la-msg ol, .la-msg ul { margin: 4px 0; padding-left: 18px; }
        .la-quick button { border: 1px solid var(--line-strong); background: transparent; color: var(--ink); border-radius: 100px; padding: 8px 13px; font-family: var(--font-sans); font-size: 13px; cursor: pointer; transition: all .15s; }
        .la-quick button:hover:not(:disabled) { border-color: var(--ink); transform: translateY(-1px); }
        .la-thread { display: flex; flex-direction: column; gap: 8px; margin-top: 14px; padding-right: 4px; }
        .la-msg { max-width: 85%; padding: 10px 14px; border-radius: 16px 16px 16px 4px; background: var(--paper-2); font-size: 14.5px; line-height: 1.6; animation: laIn .3s var(--ease) both; }
        .la-msg.me { white-space: pre-wrap; }
        .la-msg.me { align-self: flex-end; background: var(--ink); color: var(--inv); border-radius: 16px 16px 4px 16px; }
        @keyframes laIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
        .la-dots { display: inline-flex; gap: 4px; } .la-dots i { width: 6px; height: 6px; border-radius: 50%; background: var(--ink-3); animation: laDot 1s infinite; }
        .la-dots i:nth-child(2) { animation-delay: .15s; } .la-dots i:nth-child(3) { animation-delay: .3s; }
        @keyframes laDot { 0%,80%,100% { transform: translateY(0); opacity: .4; } 40% { transform: translateY(-4px); opacity: 1; } }
        .la-form { display: flex; gap: 8px; margin-top: 12px; }
        .la-form input { flex: 1; min-width: 0; padding: 12px 14px; border-radius: 100px; border: 1px solid var(--line-strong); background: var(--paper); color: var(--ink); font-family: var(--font-sans); font-size: 14.5px; outline: none; }
        .la-form input:focus { border-color: var(--ink); }
        .la-form button { padding: 12px 18px; border-radius: 100px; border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; }
        .la-form button:disabled { opacity: .4; cursor: not-allowed; }
        .la-lock { position: relative; margin-top: 14px; min-height: 220px; }
        .la-blur { filter: blur(4px); opacity: .5; display: flex; flex-direction: column; gap: 8px; pointer-events: none; }
        .la-blur .la-msg.me { align-self: flex-end; }
        .la-lockcard { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; gap: 6px; padding: 12px; }
        .la-lockcard b { font-family: var(--font-display); font-size: 18px; font-weight: 600; }
        .la-lockcard p { margin: 0; max-width: 44ch; font-size: 13.5px; color: var(--ink-3); }
        .la-up { margin-top: 8px; padding: 11px 20px; border-radius: 100px; background: var(--ink); color: var(--inv); font-size: 14px; font-weight: 600; text-decoration: none; }
        @media (prefers-reduced-motion: reduce) { .la-spark, .la-msg, .la-dots i { animation: none !important; } }
      `}</style>
    </aside>
    </>
  );
}
