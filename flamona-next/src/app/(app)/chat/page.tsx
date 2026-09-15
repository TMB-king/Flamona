"use client";
/* ============================================================
   Flamona AI — the chat module, ported from legacy flamona.html.

   Full-height layout inside the app shell: history panel on the
   left (drawer on smaller screens), scrolling transcript, and a
   composer pinned at the bottom. Streaming SSE chat against the
   `flamona_chat` edge function with three model tiers, vision
   attachments, token quotas (Fast weekly, Wise/Genius monthly), cloud-synced history
   (flamona_chats JSONB doc — same contract as legacy) and the
   planner / settings proposal cards with explicit Save.

   TODO(port): voice — the legacy page called the `gemini_token`
   edge function twice ({mode:'classroom'}) to mint short-lived
   Gemini Live tokens for (1) read-aloud TTS (already disabled in
   the legacy UI) and (2) the streaming dictation mic in the
   composer. Both need the @google/genai browser SDK from a CDN +
   Web Audio plumbing; the mic button is omitted here until that
   is ported (see geminiToken() in src/lib/chat.ts).
   TODO(port): Claude-style project pages (instructions +
   knowledge). The `projects` array in the DB doc is preserved
   verbatim and chats keep their projectId; a chat that belongs to
   a project still sends that project's instructions/knowledge
   with every message — only the project management UI is missing.
   ============================================================ */
import React, { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { learnerProject } from "@/lib/learn";
import { useVocab } from "@/lib/store";
import { BOOKS } from "@/lib/data";
import Markdown from "@/components/chat/Markdown";
import ModelPicker from "@/components/chat/ModelPicker";
import ModuleShell, { type ModuleSideSection } from "@/components/ModuleSide";
import Modal, { type ModalSpec } from "@/components/chat/Modal";
import {
  TodosCard, PlanCard, ChangeCard, CreatingCard, CutCard, FinishingCard,
} from "@/components/chat/ProposalCards";
import { type Chat, type ChatImg, type ChatMsg, type Mine, type PendingKind, type ProjectCtx, type StreamResult, type TokenBalance, addTodo, applyHealth, applyTarget, buildApiMessages, checkAiAccess, createStudyPlan, errMsg, extractProposals, fetchTokenBalance, healthDiff, loadMine, pullChatDoc, pushChatDoc, readModelId, streamChat, targetDiff, uid, writeModelId, plainText, allowedModel } from "@/lib/chat";
import { Send, Image as ImageIcon, Copy, Check, Plus, Book, X, Search, MessageCircle, Trash } from "@/components/Icons";

/* small affordance icons (same stroke family as components/Icons) */
const PencilIc = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
  </svg>
);
const FolderIc = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 7h6l2 2h10v9a2 2 0 0 1-2 2H3z" />
  </svg>
);

/* ---- smooth typewriter ----
   The network delivers bursts; this hands them over at a readable pace. Two
   things make it feel calm rather than mechanical. It stops on word
   boundaries, so half a word is never on screen — a word appearing whole
   reads as writing, a word growing letter by letter reads as a glitch. And it
   catches up gently: the old curve doubled its speed with every character
   behind, which meant a long answer arrived as one violent dump. ---- */
function makeTypewriter(render: (t: string) => void) {
  const reduce =
    typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let target = "";
  let shown = 0;
  let raf = 0;
  let last = 0;
  let finishing = false;
  let onDone: (() => void) | null = null;
  function step(ts: number) {
    if (!last) last = ts;
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    if (shown < target.length) {
      const remaining = target.length - shown;
      /* a floor you can read, a ceiling that never becomes a dump */
      const cps = Math.min(190, 34 + remaining * 0.55);
      shown = Math.min(target.length, shown + cps * dt);
      let n = Math.floor(shown);
      if (n >= 1) {
        /* fall back to the last completed word unless we are at the very end */
        if (n < target.length) {
          const cut = target.lastIndexOf(" ", n);
          const nl = target.lastIndexOf("\n", n);
          const edge = Math.max(cut, nl);
          if (edge > 0) n = edge;
        }
        if (n >= 1) render(target.slice(0, n));
      }
      raf = requestAnimationFrame(step);
    } else {
      raf = 0; last = 0;
      if (finishing && onDone) { const f = onDone; onDone = null; f(); }
    }
  }
  function kick() { if (!raf) { last = 0; raf = requestAnimationFrame(step); } }
  return {
    push(t: string) { target = t; if (reduce) { shown = t.length; render(t); } else kick(); },
    finish(cb: () => void) {
      finishing = true; onDone = cb;
      const fire = () => {
        if (!onDone) return;
        const f = onDone; onDone = null;
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        shown = target.length;
        render(target);
        f();
      };
      /* The reveal is cosmetic; this callback is not — it is what takes the
         message out of its streaming state. requestAnimationFrame can stall
         (a backgrounded tab, a throttled phone, a frame that never arrives)
         and the blinking cursor would then sit under a finished answer for
         good. So the callback also fires on a timer, sized to how much is
         left to reveal. */
      const left = Math.max(0, target.length - shown);
      setTimeout(fire, Math.min(4000, 600 + (left / 90) * 1000));
      if (reduce || !raf) fire();
    },
  };
}

/* dashboard planner deep links (?q=todo / ?q=plan) — same Uzbek presets as legacy */
const DEEP_Q: Record<string, string> = {
  todo: "Bugungi kunim uchun to-do ro'yxat tuzib ber — progressimga qarab eng muhim vazifalarni tanla va ro'yxatimga saqlab qo'y.",
  plan: "Menga 7 kunlik dars reja jadvalini tuzib ber — darajam, streak va o'rganayotgan so'zlarimga moslab, Flamona bo'limlaridan foydalanib. Rejani saqlab qo'y.",
};

type Gate = "checking" | "ok" | "denied";
type SlashState = null | { mode: "books" } | { mode: "units"; bookId: string };

export default function ChatPage() {
  const v = useVocab();
  const userId = v.user?.id || null;

  /* mutable source of truth (legacy style) + a version bump for React */
  const chatsRef = useRef<Chat[]>([]);
  const projectsRef = useRef<unknown[]>([]);
  const curIdRef = useRef<string | null>(null);
  const pulledRef = useRef(false);
  const [, bump] = useReducer((x: number) => x + 1, 0);

  const [gate, setGate] = useState<Gate>("checking");
  const [loadingChats, setLoadingChats] = useState(true);
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const [input, setInput] = useState("");
  const [draftImgs, setDraftImgs] = useState<ChatImg[]>([]);
  const [draftCtx, setDraftCtx] = useState<{ label: string; text: string } | null>(null);
  const [slash, setSlash] = useState<SlashState>(null);
  const [balance, setBalance] = useState<TokenBalance | null>(null);
  const [modelId, setModelId] = useState<string>("claude-sonnet-5");
  const modelIdRef = useRef(modelId);
  const [search, setSearch] = useState("");
  /* ---- STT dictation (mic in the composer, like the legacy page) ---- */
  const [sttOn, setSttOn] = useState(false);
  const sttRef = useRef<{ stop: () => void } | null>(null);
  const sttBaseRef = useRef("");
  const toggleStt = useCallback(() => {
    if (sttOn) { try { sttRef.current?.stop(); } catch {} setSttOn(false); return; }
    const W = window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any };
    const SR = W.SpeechRecognition || W.webkitSpeechRecognition;
    if (!SR) { alert("Voice typing isn't supported in this browser — try Chrome."); return; }
    const rec = new SR();
    rec.lang = "en-US";
    rec.continuous = true;
    rec.interimResults = true;
    sttBaseRef.current = (taRef.current?.value || "").replace(/\s+$/, "");
    rec.onresult = (ev: any) => {
      let fin = ""; let interim = "";
      for (let i = 0; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) fin += r[0].transcript; else interim += r[0].transcript;
      }
      const base = sttBaseRef.current;
      const joined = (base ? base + " " : "") + (fin + interim).trim();
      setInput(joined);
    };
    rec.onend = () => setSttOn(false);
    rec.onerror = () => setSttOn(false);
    try { rec.start(); sttRef.current = rec; setSttOn(true); } catch { setSttOn(false); }
  }, [sttOn]);
  useEffect(() => () => { try { sttRef.current?.stop(); } catch {} }, []);
  const [savingCard, setSavingCard] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalSpec | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const mineRef = useRef<Mine>({ onb: null, health: null, loaded: false });

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const pinnedRef = useRef(true);
  const taRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const toastT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveT = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback((t: string) => {
    setToast(t);
    if (toastT.current) clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(null), 1800);
  }, []);

  /* ---- persistence: debounce → one JSONB doc per user (legacy contract) ---- */
  const queueSave = useCallback(() => {
    if (!pulledRef.current || !userId) return;
    if (saveT.current) clearTimeout(saveT.current);
    saveT.current = setTimeout(() => {
      pushChatDoc(userId, { chats: chatsRef.current, projects: projectsRef.current, curId: curIdRef.current });
    }, 900);
  }, [userId]);

  useEffect(() => {
    const onHide = () => {
      if (saveT.current && pulledRef.current && userId) {
        clearTimeout(saveT.current);
        pushChatDoc(userId, { chats: chatsRef.current, projects: projectsRef.current, curId: curIdRef.current });
      }
    };
    window.addEventListener("pagehide", onHide);
    return () => window.removeEventListener("pagehide", onHide);
  }, [userId]);

  const refreshTokens = useCallback(() => { fetchTokenBalance().then(setBalance); }, []);

  /* ---- boot: model pref, access gate, cloud history, live targets, quota ---- */
  useEffect(() => {
    const id = allowedModel(readModelId(), v.state.plan, v.isOwner());
    setModelId(id); modelIdRef.current = id;
  }, []);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    (async () => {
      if (v.isOwner()) { if (alive) setGate("ok"); }
      else {
        const ok = await checkAiAccess();
        if (alive) setGate(ok ? "ok" : "denied");
      }
      const doc = await pullChatDoc(userId);
      if (!alive) return;
      if (doc) {
        chatsRef.current = doc.chats;
        projectsRef.current = doc.projects;
        if (doc.curId && doc.chats.some((c) => c.id === doc.curId)) curIdRef.current = doc.curId;
      }
      pulledRef.current = true;
      setLoadingChats(false);
      bump();
      mineRef.current = await loadMine(userId);
      if (alive) bump();
    })();
    refreshTokens();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  /* ---- deep links from the dashboard planner ---- */
  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search).get("q");
      if (q && DEEP_Q[q]) {
        curIdRef.current = null;
        setInput(DEEP_Q[q]);
        window.history.replaceState(null, "", window.location.pathname);
        setTimeout(() => taRef.current?.focus(), 120);
      }
    } catch {}
  }, []);

  /* ---- keep pinned to the bottom while messages arrive ---- */
  useEffect(() => {
    const el = scrollRef.current;
    if (el && pinnedRef.current) el.scrollTop = el.scrollHeight;
  });
  const onScroll = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    pinnedRef.current = el.scrollTop + el.clientHeight >= el.scrollHeight - 140;
  }, []);

  /* ---- chat ops ---- */
  const curChat = useCallback((): Chat | null =>
    chatsRef.current.find((c) => c.id === curIdRef.current) || null, []);

  const newChat = useCallback(() => {
    curIdRef.current = null;
    setDraftImgs([]); setDraftCtx(null); setInput("");
    pinnedRef.current = true;
    queueSave(); bump();
    setTimeout(() => taRef.current?.focus(), 60);
  }, [queueSave]);

  const openChat = useCallback((id: string) => {
    curIdRef.current = id;
    setDraftImgs([]); setDraftCtx(null);
    pinnedRef.current = true;
    queueSave(); bump();
  }, [queueSave]);

  const deleteChat = useCallback((id: string) => {
    setModal({
      title: "Delete chat?",
      text: "This conversation will be permanently deleted.",
      okText: "Delete",
      danger: true,
      onClose: (_val, ok) => {
        setModal(null);
        if (!ok) return;
        chatsRef.current = chatsRef.current.filter((c) => c.id !== id);
        if (curIdRef.current === id) curIdRef.current = null;
        queueSave(); bump();
      },
    });
  }, [queueSave]);

  const renameChat = useCallback((id: string) => {
    const c = chatsRef.current.find((x) => x.id === id);
    if (!c) return;
    setModal({
      title: "Rename chat",
      input: { value: c.title || "", maxLength: 60 },
      okText: "Rename",
      onClose: (val, ok) => {
        setModal(null);
        if (!ok || val === null) return;
        c.title = (val.trim() || c.title).slice(0, 60);
        queueSave(); bump();
      },
    });
  }, [queueSave]);

  const ensureChat = useCallback((firstText: string): Chat => {
    const c = curChat();
    if (c) return c;
    const nc: Chat = { id: uid(), title: (firstText || "New chat").slice(0, 40), projectId: null, msgs: [], ts: Date.now() };
    chatsRef.current.unshift(nc);
    curIdRef.current = nc.id;
    queueSave();
    return nc;
  }, [curChat, queueSave]);

  /* project context for chats that already live in a legacy project */
  const projContext = useCallback((c: Chat): ProjectCtx | null => {
    if (!c.projectId) return null;
    const p = (projectsRef.current as Array<Record<string, unknown>>).find(
      (x) => x && typeof x === "object" && (x as { id?: unknown }).id === c.projectId
    );
    if (!p) return null;
    const instructions = typeof p.instructions === "string" ? p.instructions.trim() : "";
    const knowledge = (Array.isArray(p.knowledge) ? (p.knowledge as Array<{ name?: string; text?: string }>) : [])
      .map((k) => "### " + (k?.name || "Untitled") + "\n" + (k?.text || ""))
      .join("\n\n").trim().slice(0, 60000);
    if (!instructions && !knowledge) return null;
    return { instructions, knowledge };
  }, []);

  /* ---- send ---- */
  const send = useCallback(async (preset?: string) => {
    if (busyRef.current) return;
    const text = (preset != null ? preset : input).trim();
    if (!text && !draftImgs.length) return;
    if (text === "/") return;
    const fullText = draftCtx ? draftCtx.text + "\n\n" + text : text;
    const c = ensureChat(text || "Image");
    if (c.msgs.length === 0 && text) c.title = text.slice(0, 40);
    c.msgs.push({ role: "user", text, send: fullText, imgs: draftImgs.slice(), ts: Date.now() });
    setInput(""); setDraftImgs([]); setDraftCtx(null); setSlash(null);
    const api = buildApiMessages(c.msgs);
    const asst: ChatMsg = { role: "assistant", text: "", imgs: [], streaming: true };
    c.msgs.push(asst);
    busyRef.current = true; setBusy(true);
    pinnedRef.current = true;
    queueSave(); bump();

    const tw = makeTypewriter((shown) => { asst.text = shown; bump(); });
    let res: StreamResult;
    try {
      res = await streamChat(
        api, modelIdRef.current, projContext(c) ?? learnerProject(),
        (t) => tw.push(t),
        (th) => { asst.think = th; bump(); },
        "chat",
      );
    } catch (e) {
      res = { error: e instanceof Error ? e.message : String(e) };
    }
    let finalText: string;
    if (res.reply != null && res.reply !== "") finalText = res.reply;
    else if (res.error) finalText = errMsg(res.error);
    else finalText = asst.text || errMsg();

    /* The answer is finished the moment the stream ends. What follows is only
       the reveal animation, so the turn comes out of its streaming state here
       rather than in the typewriter's callback — that callback rides on
       requestAnimationFrame, which a phone browser can stall, and the blinking
       cursor was surviving under a completed answer whenever it did. */
    asst.streaming = false; asst.think = ""; asst.revealing = true;
    if (res.cut) asst.cut = true;
    busyRef.current = false; setBusy(false);
    c.ts = Date.now();
    bump();

    tw.push(finalText);
    tw.finish(() => {
      asst.text = finalText; asst.revealing = false;
      queueSave(); bump();
      refreshTokens();
    });
  }, [input, draftImgs, draftCtx, ensureChat, projContext, queueSave, refreshTokens]);

  /* ---- continue a cut-off answer: appended to the SAME message ---- */
  const continueAnswer = useCallback(async (mi: number) => {
    if (busyRef.current) return;
    const c = curChat(); if (!c) return;
    const asst = (c.msgs || [])[mi];
    if (!asst || asst.role !== "assistant" || !asst.text) return;

    const tail = String(asst.text).slice(-400);
    const api = buildApiMessages(c.msgs.slice(0, mi + 1));
    api.push({
      role: "user",
      content:
        "Your previous message was cut off by the length limit. Continue it from the exact " +
        "character where it stopped and send ONLY the remainder — no greeting, no apology, " +
        "no repetition of what you already wrote, no restating the opening fence. If you were " +
        "in the middle of a fenced JSON block, carry on inside it and close it properly. " +
        "These were your last characters:\n\n" + tail,
    });

    const base = asst.text;
    asst.cut = false; asst.contBusy = true;
    busyRef.current = true; setBusy(true); bump();
    try {
      const res = await streamChat(api, modelIdRef.current, projContext(c), (t) => {
        asst.text = base + t; bump();
      }, undefined, "chat:continue");
      const add = res.reply != null && res.reply !== "" ? res.reply : "";
      if (!add && res.error) asst.cut = true;
      else { asst.text = base + add; if (res.cut) asst.cut = true; }
      asst.contBusy = false;
      busyRef.current = false; setBusy(false);
      c.ts = Date.now();
      queueSave(); bump();
      refreshTokens();
    } catch {
      asst.text = base; asst.cut = true; asst.contBusy = false;
      busyRef.current = false; setBusy(false); bump();
    }
  }, [curChat, projContext, queueSave, refreshTokens]);

  /* ---- images ---- */
  const handleFiles = useCallback((files: FileList | File[]) => {
    const arr = Array.prototype.slice.call(files) as File[];
    arr.slice(0, 4).forEach((f) => {
      if (!/^image\//.test(f.type)) return;
      if (f.size > 5 * 1024 * 1024) { showToast(`Image too large (max 5MB): ${f.name}`); return; }
      const r = new FileReader();
      r.onload = () => {
        const s = String(r.result);
        const comma = s.indexOf(",");
        if (comma < 0) return;
        setDraftImgs((prev) => (prev.length >= 4 ? prev : [...prev, { mt: f.type, data: s.slice(comma + 1) }]));
      };
      r.readAsDataURL(f);
    });
  }, [showToast]);

  /* ---- proposal card saves (explicit user confirmation only) ---- */
  const saveCard = useCallback(async (mi: number, kind: PendingKind) => {
    const c = curChat(); if (!c) return;
    const m = (c.msgs || [])[mi]; if (!m) return;
    const pr = extractProposals(m.text || "");
    const key = `${mi}-${kind}`;
    setSavingCard(key);
    try {
      if (kind === "todos" && pr.todos) {
        const items = (pr.todos.items || []).filter((t) => t && t.title);
        const rs = await Promise.all(items.map((t) =>
          addTodo(t.title as string, { due_date: t.due_date, priority: t.priority, note: t.note })));
        if (rs.some((r) => r.ok)) { m.savedTodos = true; queueSave(); }
        else showToast("Could not save — please try again.");
      } else if (kind === "plan" && pr.plan) {
        const r = await createStudyPlan(pr.plan);
        if (r.ok) { m.savedPlan = true; queueSave(); }
        else showToast("Could not save — please try again.");
      } else if (kind === "target" && pr.target) {
        const rows = await applyTarget(pr.target, mineRef.current);
        if (rows) {
          m.savedTarget = true; m.savedTargetRows = rows; queueSave();
          mineRef.current = await loadMine(userId); // next card compares against the new values
        } else showToast("Could not apply that — please try again, or change it in Profile.");
      } else if (kind === "health" && pr.health && userId) {
        const rows = await applyHealth(pr.health, mineRef.current, userId);
        if (rows) {
          m.savedHealth = true; m.savedHealthRows = rows; queueSave();
          mineRef.current = await loadMine(userId);
        } else showToast("Could not apply that — please try again, or change it in My health.");
      }
    } finally {
      setSavingCard(null); bump();
    }
  }, [curChat, queueSave, showToast, userId]);

  const copyMsg = useCallback((text: string) => {
    try { navigator.clipboard.writeText(plainText(text)); } catch {}
    showToast("Copied");
  }, [showToast]);

  /* ---- slash: book & unit context picker ---- */
  const pickUnit = useCallback((bookId: string, unitId: string) => {
    const b = BOOKS[bookId]; if (!b) return;
    const u = b.units.find((x) => x.id === unitId); if (!u) return;
    const words = u.words
      .map((w) => `- ${w.word}${w.pos ? ` (${w.pos})` : ""} — ${w.en || ""}${w.uz ? ` [${w.uz}]` : ""}`)
      .join("\n");
    setDraftCtx({
      label: `${b.title || b.id} · ${u.name || u.id}`,
      text: `Context — Flamona book "${b.title || b.id}", unit "${u.name || u.id}". Words in this unit:\n${words}`,
    });
    setSlash(null);
    setInput((cur) => (cur === "/" ? "" : cur));
    taRef.current?.focus();
  }, []);

  /* ================= render ================= */

  const chat = curChat();
  const msgs = chat ? chat.msgs || [] : [];

  /* ---- module sidebar: the chat history (legacy flamona.html left column) ---- */
  const q = search.trim().toLowerCase();
  const chatList = chatsRef.current.filter((c) => !q || (c.title || "").toLowerCase().indexOf(q) >= 0);
  const sections: ModuleSideSection[] = [
    { items: [{ key: "__new", label: "New chat", icon: <Plus size={16} />, onClick: newChat }] },
    {
      label: "Chats",
      items: loadingChats && !chatList.length
        ? [{ key: "__loading", label: "Loading…" }]
        : chatList.length
          ? chatList.map((c) => ({
              key: c.id,
              label: c.title || "New chat",
              icon: c.projectId ? <FolderIc size={14} /> : <MessageCircle size={14} />,
              onClick: () => openChat(c.id),
              active: c.id === curIdRef.current,
            }))
          : [{ key: "__empty", label: q ? "No matches" : "No chats yet" }],
    },
  ];

  if (gate === "denied") {
    return (
      <ModuleShell title="Flamona" storageKey="vw_side_chat" sections={sections}>
        <main className="h-[calc(100dvh-3.5rem)] lg:h-[100dvh] grid place-items-center px-6">
          <div className="text-center max-w-[380px]">
            <div className="eyebrow justify-center"><span className="rule" />Flamona AI</div>
            <p className="mt-4 text-[15px] text-ink-2 leading-relaxed">
              Flamona AI is not enabled for your account yet.
            </p>
            <a href="/dashboard" className="btn btn-ghost btn-sm mt-5 inline-flex">← Back to app</a>
          </div>
        </main>
      </ModuleShell>
    );
  }

  return (
    <ModuleShell title="Flamona" storageKey="vw_side_chat" sections={sections}
      head={
        <div className="relative">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-4 pointer-events-none" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search chats…"
            autoComplete="off"
            aria-label="Search chats"
            className="w-full rounded-[10px] border border-line bg-paper focus:border-ink outline-none pl-9 pr-3 py-2 text-[13px] transition-colors"
          />
        </div>
      }>
    <main className="flex flex-col h-[calc(100dvh-3.5rem)] lg:h-[100dvh] min-h-0 overflow-hidden">
      {/* the empty-state logo float */}
      <style>{`@keyframes flFloat{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-10px) rotate(-4deg)}}
        .fl-float{animation:flFloat 3.6s ease-in-out infinite}
        @media (prefers-reduced-motion: reduce){.fl-float{animation:none}}`}</style>

        {/* top bar */}
        <div className="flex-none flex items-center gap-2.5 px-4 py-2.5 border-b border-line"
          style={{ paddingLeft: "calc(16px + var(--mreopen, 0px))" }}>
          <div className="flex-1 min-w-0 flex items-center gap-1.5">
            <div className="min-w-0 font-display text-[15px] font-semibold truncate">
              {chat ? chat.title || "New chat" : <>Flamona <span className="text-ink-4 font-normal">AI</span></>}
            </div>
            {chat && (
              <span className="flex-none flex items-center gap-0.5">
                <button
                  onClick={() => renameChat(chat.id)}
                  title="Rename chat" aria-label="Rename chat"
                  className="grid place-items-center w-7 h-7 rounded-md text-ink-4 hover:text-ink hover:bg-paper-2 transition-colors"
                >
                  <PencilIc size={13} />
                </button>
                <button
                  onClick={() => deleteChat(chat.id)}
                  title="Delete chat" aria-label="Delete chat"
                  className="grid place-items-center w-7 h-7 rounded-md text-ink-4 hover:text-bad hover:bg-paper-2 transition-colors"
                >
                  <Trash size={13} />
                </button>
              </span>
            )}
          </div>

          <button
            onClick={newChat}
            aria-label="New chat" title="New chat"
            className="grid place-items-center w-9 h-9 rounded-lg border border-line text-ink-2 hover:text-ink hover:border-line-strong transition-colors flex-none"
          >
            <Plus size={15} />
          </button>
        </div>

        {/* transcript */}
        <div ref={scrollRef} onScroll={onScroll} className="flex-1 min-h-0 overflow-y-auto">
          <div className="max-w-[760px] mx-auto px-5 py-6">
            {gate === "checking" && !msgs.length && (
              <div className="min-h-[40vh] grid place-items-center"><div className="label animate-pulse">Loading…</div></div>
            )}
            {gate === "ok" && !msgs.length && (
              <div className="min-h-[52vh] flex flex-col items-center justify-center text-center px-5">
                <span className="grid place-items-center w-[66px] h-[66px] fl-float">
                  <img src="/logo.png?v=3" alt="" className="block dark:hidden w-full h-full object-contain" />
                  <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-full h-full object-contain" />
                </span>
                <p className="mt-6 text-[14px] text-ink-3 leading-relaxed max-w-[380px]">
                  Your AI assistant. Ask anything — explain a word, draft text, plan a lesson, or share an image.
                  Type <b className="bg-paper-3 rounded px-1.5 py-px font-semibold text-ink-2">/</b> to bring in a book &amp; unit.
                </p>
              </div>
            )}
            {msgs.map((m, i) => (
              <MessageView
                key={i} m={m} i={i}
                userName={v.user?.name || "You"} userAvatar={v.user?.avatar || null}
                mine={mineRef.current} savingCard={savingCard}
                onSave={saveCard} onContinue={continueAnswer} onCopy={copyMsg}
              />
            ))}
          </div>
        </div>

        {/* composer */}
        <div className="flex-none relative">
          <div className="pointer-events-none absolute left-0 right-0 -top-6 h-6 bg-gradient-to-t from-paper to-transparent" />
          <div className="max-w-[760px] mx-auto px-5 pb-4 pt-1 relative">
            {/* slash picker */}
            {slash && (
              <div className="absolute left-5 right-5 bottom-full mb-2 z-20 rounded-xl border border-line-strong bg-surface shadow-lift max-h-[320px] overflow-y-auto">
                {slash.mode === "books" ? (
                  <>
                    <div className="sticky top-0 bg-surface flex items-center gap-2 px-3.5 py-2.5 border-b border-line text-[12px] text-ink-3">
                      Pick a book
                      <button className="ml-auto text-ink-2 hover:text-ink" onClick={() => { setSlash(null); setInput((c) => (c === "/" ? "" : c)); }}>esc</button>
                    </div>
                    {Object.values(BOOKS).map((b) => (
                      <button key={b.id} onClick={() => setSlash({ mode: "units", bookId: b.id })}
                        className="flex items-center justify-between gap-2.5 w-full text-left px-3.5 py-2.5 text-[13.5px] hover:bg-paper-2 transition-colors">
                        <span>{b.title || b.id}</span>
                        <span className="font-mono text-[10px] text-ink-4">{b.units.length} units ›</span>
                      </button>
                    ))}
                  </>
                ) : (
                  <>
                    <div className="sticky top-0 bg-surface flex items-center gap-2 px-3.5 py-2.5 border-b border-line text-[12px] text-ink-3">
                      <button className="text-ink-2 hover:text-ink" onClick={() => setSlash({ mode: "books" })}>‹ books</button>
                      <span className="truncate">{BOOKS[slash.bookId]?.title || "Units"}</span>
                      <button className="ml-auto text-ink-2 hover:text-ink" onClick={() => { setSlash(null); setInput((c) => (c === "/" ? "" : c)); }}>esc</button>
                    </div>
                    {(BOOKS[slash.bookId]?.units || []).map((u) => (
                      <button key={u.id} onClick={() => pickUnit(slash.bookId, u.id)}
                        className="flex items-center justify-between gap-2.5 w-full text-left px-3.5 py-2.5 text-[13.5px] hover:bg-paper-2 transition-colors">
                        <span>{u.name || u.id}</span>
                        <span className="font-mono text-[10px] text-ink-4">{u.words.length} words</span>
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}

            {/* context chips: book/unit + attached images */}
            {(draftCtx || draftImgs.length > 0) && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {draftCtx && (
                  <span className="inline-flex items-center gap-1.5 bg-paper-3 border border-line-strong rounded-lg pl-2.5 pr-1.5 py-1 text-[12px] text-ink-2">
                    <Book size={12} />
                    {draftCtx.label}
                    <button onClick={() => setDraftCtx(null)} aria-label="Remove context"
                      className="grid place-items-center w-5 h-5 rounded text-ink-4 hover:text-ink hover:bg-paper transition-colors">
                      <X size={11} />
                    </button>
                  </span>
                )}
                {draftImgs.map((im, i) => (
                  <span key={i} className="inline-flex items-center gap-1.5 bg-paper-3 border border-line-strong rounded-lg p-1 text-[12px] text-ink-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`data:${im.mt};base64,${im.data}`} alt="" className="w-[34px] h-[34px] object-cover rounded-md" />
                    <button onClick={() => setDraftImgs((prev) => prev.filter((_x, xi) => xi !== i))} aria-label="Remove image"
                      className="grid place-items-center w-5 h-5 rounded text-ink-4 hover:text-ink hover:bg-paper transition-colors">
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* input card */}
            <div className="flex flex-col gap-2 rounded-[26px] border border-line-strong focus-within:border-ink bg-surface shadow-soft px-3.5 pt-3 pb-2.5 transition-colors">
              <textarea
                ref={taRef}
                rows={1}
                value={input}
                placeholder="Ask Flamona anything…  (type / for books)"
                onChange={(e) => {
                  const val = e.target.value;
                  setInput(val);
                  if (val === "/") setSlash({ mode: "books" });
                  else if (slash && val.indexOf("/") !== 0) setSlash(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (input.trim() === "/") return;
                    void send();
                  }
                  if (e.key === "Escape" && slash) setSlash(null);
                }}
                onPaste={(e) => {
                  const items = e.clipboardData?.items || ([] as unknown as DataTransferItemList);
                  const imgFiles: File[] = [];
                  for (let i = 0; i < items.length; i++) {
                    if (items[i].type && items[i].type.indexOf("image") === 0) {
                      const f = items[i].getAsFile();
                      if (f) imgFiles.push(f);
                    }
                  }
                  if (imgFiles.length) { e.preventDefault(); handleFiles(imgFiles); }
                }}
                className="no-ring w-full resize-none border-0 outline-none bg-transparent text-[15px] leading-normal px-1.5 py-1 h-[44px] overflow-y-auto placeholder:text-ink-4"
              />
              <div className="flex items-center gap-2">
                <button
                  onClick={() => fileRef.current?.click()}
                  title="Upload image" aria-label="Upload image"
                  className="grid place-items-center w-9 h-9 rounded-lg text-ink-3 hover:text-ink hover:bg-paper-2 transition-colors flex-none"
                >
                  <ImageIcon size={18} />
                </button>
                <button
                  onClick={toggleStt}
                  title={sttOn ? "Stop voice typing" : "Voice typing"} aria-label="Voice typing"
                  className={`grid place-items-center w-9 h-9 rounded-lg transition-colors flex-none ${sttOn ? "bg-ink text-inv animate-pulse" : "text-ink-3 hover:text-ink hover:bg-paper-2"}`}
                >
                  <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><path d="M12 19v4" /></svg>
                </button>
                <ModelPicker
                  modelId={modelId} balance={balance} isOwner={v.isOwner()} plan={v.state.plan}
                  onPick={(id) => { setModelId(id); modelIdRef.current = id; writeModelId(id); }}
                  onOpen={refreshTokens}
                />
                <span className="flex-1" />
                {/* TODO(port): voice dictation mic lived here (gemini_token + @google/genai live session) */}
                <button
                  onClick={() => void send()}
                  disabled={busy || (!input.trim() && !draftImgs.length)}
                  aria-label="Send"
                  className="grid place-items-center w-10 h-10 rounded-full bg-ink text-inv hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-default disabled:hover:scale-100 transition-transform flex-none"
                >
                  <Send size={16} />
                </button>
              </div>
            </div>
            <div className="text-center text-[11px] text-ink-4 mt-2">
              Flamona can make mistakes. Press <b className="bg-paper-3 rounded px-1.5 py-px font-semibold">Enter</b> to send,{" "}
              <b className="bg-paper-3 rounded px-1.5 py-px font-semibold">Shift+Enter</b> for a new line.
            </div>
            <input
              ref={fileRef} type="file" hidden multiple
              accept="image/png,image/jpeg,image/gif,image/webp"
              onChange={(e) => { if (e.target.files) handleFiles(e.target.files); e.target.value = ""; }}
            />
          </div>
        </div>

      {/* toast */}
      {toast && (
        <div className="fixed left-1/2 bottom-[84px] -translate-x-1/2 z-50 bg-ink text-inv text-[13.5px] font-semibold px-4 py-2 rounded-full shadow-lift flex items-center gap-1.5">
          <Check size={14} /> {toast}
        </div>
      )}

      <Modal spec={modal} />
    </main>
    </ModuleShell>
  );
}

/* ================= one message bubble ================= */

function MessageView({ m, i, userName, userAvatar, mine, savingCard, onSave, onContinue, onCopy }: {
  m: ChatMsg;
  i: number;
  userName: string;
  userAvatar: string | null;
  mine: Mine;
  savingCard: string | null;
  onSave: (mi: number, kind: PendingKind) => void;
  onContinue: (mi: number) => void;
  onCopy: (text: string) => void;
}) {
  const isA = m.role === "assistant";
  /* a half-revealed fenced block is still half-written as far as the proposal
     parser is concerned, even though the network is done */
  const pr = isA ? extractProposals(m.text || "", m.streaming || m.revealing) : null;

  /* Once applied, the diff against live data comes back empty — keep the rows
     that were actually written on the message instead (legacy behaviour). */
  const targetRows = pr?.target
    ? (m.savedTarget && m.savedTargetRows ? { rows: m.savedTargetRows } : targetDiff(pr.target, mine))
    : null;
  const healthRows = pr?.health
    ? (m.savedHealth && m.savedHealthRows ? { rows: m.savedHealthRows } : healthDiff(pr.health, mine))
    : null;

  return (
    <div className={`group flex gap-2.5 py-2 items-start ${isA ? "" : "flex-row-reverse"}`}>
      {/* avatar */}
      <span className={`flex-none w-[30px] h-[30px] rounded-full grid place-items-center text-[13px] font-bold overflow-hidden ${isA ? "" : "bg-ink text-inv"}`}>
        {isA ? (
          <>
            <img src="/logo.png?v=3" alt="" className="block dark:hidden w-full h-full object-contain" />
            <img src="/logo-dark.png?v=3" alt="" className="hidden dark:block w-full h-full object-contain" />
          </>
        ) : userAvatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={userAvatar} alt="" className="w-full h-full object-cover" />
        ) : (
          (userName || "Y").trim().charAt(0).toUpperCase()
        )}
      </span>

      <div className={`min-w-0 max-w-[82%] ${isA ? "" : "flex flex-col items-end"}`}>
        <div className={`text-[11.5px] font-bold text-ink-2 mb-1 ${isA ? "" : "text-right"}`}>{isA ? "Flamona" : "You"}</div>

        {m.imgs && m.imgs.length > 0 && (
          <div className={`flex flex-wrap gap-2 mb-2 ${isA ? "" : "justify-end"}`}>
            {m.imgs.map((im, xi) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={xi} src={`data:${im.mt};base64,${im.data}`} alt=""
                className="max-w-[220px] max-h-[200px] rounded-lg border border-line" />
            ))}
          </div>
        )}

        {isA ? (
          <div className="text-[15px] leading-[1.7]">
            {!m.text && m.streaming ? (
              /* Say what is happening. A row of dots is indistinguishable from
                 a page that has frozen, and the free model can spend several
                 seconds reasoning before its first word arrives. */
              <div className="py-1.5">
                <span className="inline-flex gap-2 items-center" aria-label="Thinking">
                  <span className="inline-flex gap-1.5 items-center">
                    {[0, 1, 2].map((d) => (
                      <span key={d} className="w-[7px] h-[7px] rounded-full bg-ink-4 animate-bounce" style={{ animationDelay: `${d * 0.18}s` }} />
                    ))}
                  </span>
                  <span className="font-mono text-[10px] tracking-[.14em] uppercase text-ink-4">Thinking</span>
                </span>
                {m.think ? (
                  <div className="mt-2 border-l-2 border-line-strong pl-3 text-[12.5px] leading-[1.55] text-ink-4 font-light max-w-[52ch] line-clamp-3">
                    {m.think.replace(/\s+/g, " ").trim().slice(-220)}
                  </div>
                ) : null}
              </div>
            ) : (
              <>
                <div className="bg-paper-2 rounded-2xl rounded-tl-md px-4 py-2.5">
                  {/* the caret is drawn by CSS on the last block of the answer,
                      so it sits at the end of the sentence instead of dropping
                      to a line of its own under it */}
                  <div className={m.streaming ? "fl-typing" : undefined}>
                    <Markdown text={pr ? pr.text : m.text || ""} />
                  </div>
                </div>
                {(m.streaming || m.revealing) && pr?.pending && <CreatingCard kind={pr.pending} />}
                {!m.streaming && !m.revealing && pr && (
                  <>
                    {pr.todos && Array.isArray(pr.todos.items) && pr.todos.items.length > 0 && (
                      <TodosCard todos={pr.todos} saved={!!m.savedTodos}
                        busy={savingCard === `${i}-todos`} onSave={() => onSave(i, "todos")} />
                    )}
                    {pr.plan && (
                      <PlanCard plan={pr.plan} saved={!!m.savedPlan}
                        busy={savingCard === `${i}-plan`} onSave={() => onSave(i, "plan")} />
                    )}
                    {targetRows && targetRows.rows.length > 0 && (
                      <ChangeCard title="Change to your target" rows={targetRows.rows}
                        saved={!!m.savedTarget} savedLabel="Applied to your target" btnLabel="Apply to my target"
                        busy={savingCard === `${i}-target`} onSave={() => onSave(i, "target")}
                        href="/profile" linkLabel="Open Profile" />
                    )}
                    {healthRows && healthRows.rows.length > 0 && (
                      <ChangeCard title="Change to your health targets" rows={healthRows.rows}
                        saved={!!m.savedHealth} savedLabel="Applied to My health" btnLabel="Apply these targets"
                        busy={savingCard === `${i}-health`} onSave={() => onSave(i, "health")}
                        href="/health" linkLabel="Open My health" />
                    )}
                    {(m.cut || pr.cut) && !m.contBusy && <CutCard kind={pr.cut} onContinue={() => onContinue(i)} />}
                    {m.contBusy && <FinishingCard />}
                  </>
                )}
              </>
            )}
          </div>
        ) : (
          m.text && (
            <div className="bg-ink text-inv text-[15px] leading-[1.7] rounded-2xl rounded-tr-md px-4 py-2.5 whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
              {m.text}
            </div>
          )
        )}

        {/* Copy — revealed on hover of a finished answer */}
        {isA && !m.streaming && m.text && (
          <div className="flex gap-1 mt-1.5 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
            <button
              onClick={() => onCopy(m.text)}
              title="Copy" aria-label="Copy answer"
              className="grid place-items-center w-[30px] h-[30px] rounded-lg text-ink-4 hover:text-ink hover:bg-paper-3 transition-colors"
            >
              <Copy size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
