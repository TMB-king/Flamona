"use client";
/* ============================================================
   Flamona — the little owl in the corner.
   The bottom-right bubble from the legacy site: the Flamona mark
   sits quietly in the corner of every app page; tapping it opens
   a small chat window wired to the same flamona_chat stream as
   the full /chat page, with a link out to the full conversation.
   ============================================================ */
import Link from "next/link";
import React, { useEffect, useRef, useState } from "react";
import { learnerProject } from "@/lib/learn";
import { useVocab } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { streamChat, readModelId, errMsg, type ApiMsg } from "@/lib/chat";
import Markdown from "./chat/Markdown";
import { X, Send } from "./Icons";

interface MiniMsg { role: "user" | "assistant"; text: string }

/* What the owl can see.

   Tapping the owl on a page should not open a blank assistant that has to be
   told where you are. It reads the page it is sitting on — the route, the
   heading, and the text actually on screen — and hands that over as context.
   Text, not a picture: the model reads words far better than pixels, and this
   needs no library and no permission. */
function pageSnapshot(): string {
  if (typeof document === "undefined") return "";
  const path = location.pathname + (location.search || "");
  const head =
    document.querySelector("h1")?.textContent?.trim() ||
    document.title.replace(/\s*[·|—-]\s*Flamona.*$/i, "").trim();
  const root =
    (document.querySelector("main") as HTMLElement | null) ||
    (document.querySelector("[data-page]") as HTMLElement | null) ||
    document.body;
  let body = "";
  try {
    /* innerText, not textContent: it skips what is hidden, which is the whole
       point — the owl should see the page as the learner sees it. */
    body = (root.innerText || "").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  } catch { body = ""; }
  if (body.length > 4000) body = body.slice(0, 4000) + "\n…(cut)";
  return [`Path: ${path}`, head ? `Heading: ${head}` : "", body ? `\nWhat is on the screen:\n${body}` : ""]
    .filter(Boolean).join("\n");
}

/* the learner profile the full chat uses, plus the page underneath */
function bubbleProject() {
  const base = learnerProject();
  const page = pageSnapshot();
  if (!page) return base;
  return {
    instructions:
      base.instructions +
      " The learner opened you from a page of the app, and THIS PAGE below is what they are looking at right now." +
      " Answer about it directly when their question is about what they can see; do not read the page back to them," +
      " and do not pretend to see anything that is not in it.",
    knowledge: base.knowledge + "\n\n### This page\n" + page,
  };
}

export default function FlamonaBubble() {
  const t = useT();
  const { user } = useVocab();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (closeTimer.current) clearTimeout(closeTimer.current); }, []);
  const closeSoft = () => {
    if (closing) return;
    setClosing(true);
    closeTimer.current = setTimeout(() => { setOpen(false); setClosing(false); }, 320);
  };
  const [msgs, setMsgs] = useState<MiniMsg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    const el = scRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, open]);

  if (!user) return null;

  const send = async () => {
    const text = input.trim();
    if (!text || busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    setInput("");
    const base: MiniMsg[] = [...msgs, { role: "user", text }];
    setMsgs([...base, { role: "assistant", text: "" }]);
    const api: ApiMsg[] = base.map((m) => ({ role: m.role, content: m.text }));
    /* read the page at the moment of asking, not when the bubble opened —
       the learner may have scrolled, answered a question or changed a tab */
    const r = await streamChat(api, readModelId(), bubbleProject(), (full) => {
      setMsgs([...base, { role: "assistant", text: full }]);
    }, undefined, "bubble");
    if (r.error) setMsgs([...base, { role: "assistant", text: errMsg(r.error) }]);
    else if (r.reply != null) setMsgs([...base, { role: "assistant", text: r.reply }]);
    busyRef.current = false;
    setBusy(false);
  };

  return (
    <>
      {/* the bubble */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          aria-label={t("Chat with Flamona")}
          title={t("Chat with Flamona")}
          data-tour="bubble"
          className="fixed bottom-5 right-5 z-[45] w-[52px] h-[52px] rounded-full bg-surface border border-line-strong grid place-items-center transition-transform hover:scale-110 hover:border-ink"
          style={{ boxShadow: "var(--shadow-md)" }}
        >
          <img src="/logo.png?v=3" alt="" className="block dark:hidden w-8 h-8 object-contain" />
          <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-8 h-8 object-contain" />
        </button>
      )}

      {/* the little window */}
      {open && (
        <div
          className={`${closing ? "bubble-out" : "bubble-anim"} fixed z-[45] bottom-5 right-5 w-[min(360px,calc(100vw-24px))] h-[480px] max-h-[calc(100vh-40px)] card shadow-lift flex flex-col overflow-hidden`}
          style={{ borderRadius: 14 }}
        >
          <div className="flex items-center gap-2.5 px-3.5 py-3 border-b border-line flex-none">
            <span className="w-7 h-7 grid place-items-center flex-none">
              <img src="/logo.png?v=3" alt="" className="block dark:hidden w-full h-full object-contain" />
              <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-full h-full object-contain" />
            </span>
            <div className="min-w-0">
              <b className="block font-display text-[15px] font-bold leading-tight">Flamona</b>
              {/* say what it can see, so it is not silent magic */}
              <span className="block font-mono text-[9px] tracking-[.12em] uppercase text-ink-4 truncate">
                Reading this page
              </span>
            </div>
            <Link href="/chat" className="ml-auto font-mono text-[10px] tracking-[.08em] uppercase text-ink-3 hover:text-ink underline-grow">
              Full chat
            </Link>
            <button onClick={closeSoft} aria-label="Close"
              className="grid place-items-center w-7 h-7 rounded-[8px] text-ink-3 hover:text-ink hover:bg-paper-2 transition-colors flex-none">
              <X size={14} />
            </button>
          </div>

          <div ref={scRef} className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 flex flex-col gap-2.5">
            {msgs.length === 0 && (
              <div className="m-auto text-center px-4">
                <p className="text-[13.5px] text-ink-3 leading-relaxed">
                  Hi{user.name ? `, ${user.name.split(" ")[0]}` : ""}! Ask me anything about English —
                  a word, a grammar rule, or what to study next.
                </p>
              </div>
            )}
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="self-end max-w-[85%] bg-ink text-inv rounded-[12px] rounded-br-[4px] px-3 py-2 text-[13.5px] leading-relaxed whitespace-pre-wrap">
                  {m.text}
                </div>
              ) : (
                <div key={i} className="self-start max-w-[92%] text-[13.5px] leading-relaxed">
                  {m.text
                    ? <Markdown text={m.text} />
                    : <span className="inline-flex gap-1 items-center py-1">
                        <i className="w-1.5 h-1.5 rounded-full bg-ink-4 animate-pulse" />
                        <i className="w-1.5 h-1.5 rounded-full bg-ink-4 animate-pulse" style={{ animationDelay: ".15s" }} />
                        <i className="w-1.5 h-1.5 rounded-full bg-ink-4 animate-pulse" style={{ animationDelay: ".3s" }} />
                      </span>}
                </div>
              )
            )}
          </div>

          <div className="flex items-end gap-2 px-3 py-2.5 border-t border-line flex-none">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder={t("Ask Flamona…")}
              rows={1}
              className="flex-1 resize-none bg-paper-2 border border-line rounded-[10px] px-3 py-2 text-[13.5px] leading-relaxed outline-none focus:border-line-strong max-h-24"
            />
            <button
              onClick={send}
              disabled={busy || !input.trim()}
              aria-label="Send"
              className="grid place-items-center w-9 h-9 rounded-[10px] bg-ink text-inv flex-none disabled:opacity-40 transition-opacity"
            >
              <Send size={15} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
