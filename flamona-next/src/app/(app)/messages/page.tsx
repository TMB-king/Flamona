"use client";
/* Messages — user-to-user chat. 1:1 structural port of legacy
   /root/flamona/chat.html (its inline <style> + inline VW.boot script).
   Same structure: conversation list (with search-people box) · thread view
   (head with online/typing status, bubbles, "Seen" receipt) · composer ·
   delete-chat sheet. Data contracts identical to legacy:
     RPCs  my_conversations, conversation({p_with_username}),
           send_message({p_to_username,p_body}),
           delete_conversation({p_username,p_scope:'me'|'both'}),
           search_users({p_q}), public_profile({p_username})
     Realtime  supabase().channel('chat-<a>--<b>', {broadcast:{self:false}})
           with 'typing' / 'msg' / 'read' broadcast events (channel name is
           both usernames lowercased, sorted, joined by '--' — my username
           read from profiles like legacy VW.auth.current().username),
     plus the same light 4s polling for near-real-time updates.
   Legacy URL chat.html?u=<name> → /messages?u=<name> (useSearchParams in
   Suspense). Renders inside the app shell, so the full-viewport legacy
   layout becomes a full-height panel and the legacy back/Home links to the
   dashboard are dropped (the shell's own nav replaces them). */
import Link from "next/link";
import { profileHref } from "@/lib/profile-link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";

/* ---------- bespoke CSS from chat.html, legacy vars translated ---------- */
const CSS = `
  .chat-app { display: flex; height: calc(100dvh - 152px); min-height: 420px; background: var(--paper); border: 1px solid var(--line); border-radius: 18px; overflow: hidden; }
  @media (min-width: 1024px) { .chat-app { height: calc(100dvh - 116px); } }
  .chat-list { width: 340px; flex: none; border-right: 1px solid var(--line); display: flex; flex-direction: column; background: var(--paper); }
  .chat-top { display: flex; align-items: center; gap: 12px; padding: 16px 18px; border-bottom: 1px solid var(--line); background: var(--paper); }
  .chat-top h1 { font-family: var(--font-display); font-size: 22px; font-weight: 700; flex: 1; margin: 0; }
  .conv-list { flex: 1; overflow-y: auto; padding: 6px; }
  .conv { display: flex; align-items: center; gap: 12px; padding: 11px 12px; border-radius: 12px; cursor: pointer; text-decoration: none; color: inherit; width: 100%; border: none; background: none; font: inherit; text-align: left; }
  .conv:hover, .conv.active { background: var(--paper-2); }
  .conv .av { position: relative; width: 44px; height: 44px; border-radius: 50%; overflow: hidden; background: var(--ink); color: var(--inv); display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; flex: none; }
  .conv .av img { width: 100%; height: 100%; object-fit: cover; }
  .conv .av .dot { position: absolute; right: 0; bottom: 0; width: 12px; height: 12px; border-radius: 50%; background: #3c9a5f; border: 2px solid var(--paper); }
  .conv .meta { flex: 1; min-width: 0; }
  .conv .meta .nm { font-weight: 600; font-size: 14.5px; display: flex; justify-content: space-between; gap: 8px; }
  .conv .meta .nm small { font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-4); font-weight: 400; flex: none; }
  .conv .meta .last { font-size: 13px; color: var(--ink-3); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; display: block; }
  .conv .badge { background: var(--ink); color: var(--inv); font-size: 11px; font-weight: 700; border-radius: 100px; min-width: 19px; height: 19px; padding: 0 5px; display: grid; place-items: center; flex: none; }
  .conv-empty { padding: 40px 18px; text-align: center; color: var(--ink-3); font-size: 14px; }
  .chat-search { padding: 10px 14px; border-bottom: 1px solid var(--line); }
  .chat-search input { width: 100%; box-sizing: border-box; border: 1.5px solid var(--line-strong); border-radius: 100px; padding: 9px 15px; font-family: var(--font-sans); font-size: 14px; color: var(--ink); background: var(--paper); outline: none; }
  .chat-search input:focus { border-color: var(--ink); }
  .thwho { display: flex; align-items: center; gap: 12px; text-decoration: none; color: inherit; min-width: 0; }

  .chat-thread { flex: 1; display: flex; flex-direction: column; min-width: 0; }
  .thread-empty { margin: auto; color: var(--ink-3); font-size: 15px; padding: 20px; text-align: center; }
  .thread-head { display: flex; align-items: center; gap: 12px; padding: 14px 18px; border-bottom: 1px solid var(--line); background: var(--paper); }
  .thread-head .tback { display: none; background: none; border: none; color: var(--ink); font-size: 20px; cursor: pointer; }
  .thread-head .av { width: 40px; height: 40px; border-radius: 50%; overflow: hidden; background: var(--ink); color: var(--inv); display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; flex: none; }
  .thread-head .av img { width: 100%; height: 100%; object-fit: cover; }
  .thread-head .ti b { font-size: 15px; font-weight: 700; display: block; }
  .thread-head .ti small { font-size: 12px; color: var(--ink-3); }
  .thread-head .ti small.on { color: #3c9a5f; font-weight: 600; }
  .thread-head .ti small.typing { color: #3c9a5f; font-weight: 600; font-style: italic; }
  .thread-head .thactions { margin-left: auto; display: flex; align-items: center; gap: 8px; position: relative; }
  .thread-head a.view { text-decoration: none; color: var(--ink-3); font-family: var(--font-mono); font-size: 11px; border: 1px solid var(--line); border-radius: 100px; padding: 6px 12px; }
  .thread-head .tmenu-btn { background: none; border: 1px solid var(--line); color: var(--ink-2); width: 32px; height: 32px; border-radius: 50%; cursor: pointer; font-size: 18px; line-height: 1; display: grid; place-items: center; flex: none; }
  .thread-head .tmenu-btn:hover { border-color: var(--ink-3); color: var(--ink); }
  .tmenu-pop { position: absolute; top: 40px; right: 0; z-index: 30; background: var(--paper-2); border: 1px solid var(--line-strong); border-radius: 14px; box-shadow: var(--shadow-lg); padding: 6px; min-width: 188px; display: flex; flex-direction: column; gap: 2px; }
  .tmenu-pop button { display: flex; align-items: center; gap: 11px; width: 100%; text-align: left; background: none; border: none; color: var(--ink); font-family: var(--font-sans); font-size: 14px; padding: 10px 12px; border-radius: 9px; cursor: pointer; }
  .tmenu-pop button:hover { background: var(--paper-3); }
  .tmenu-pop button .mi { width: 18px; text-align: center; color: var(--ink-3); font-size: 15px; flex: none; }
  .tmenu-pop button.danger { color: var(--bad); }
  .tmenu-pop button.danger .mi { color: var(--bad); }

  .sheet-back { position: fixed; inset: 0; z-index: 60; background: rgba(0,0,0,.45); display: grid; place-items: end center; padding: 0 0 16px; animation: msgFadeIn .15s; }
  @keyframes msgFadeIn { from { opacity: 0; } to { opacity: 1; } }
  .sheet { width: min(460px, calc(100% - 24px)); background: var(--paper-2); border: 1px solid var(--line-strong); border-radius: 20px; box-shadow: var(--shadow-lg); padding: 22px 20px 18px; animation: msgSheetUp .2s ease-out; }
  @keyframes msgSheetUp { from { transform: translateY(14px); opacity: 0; } to { transform: none; opacity: 1; } }
  .sheet h3 { font-family: var(--font-display); font-size: 20px; font-weight: 700; margin: 0 0 6px; }
  .sheet p { color: var(--ink-3); font-size: 14px; margin: 0 0 16px; line-height: 1.45; }
  .sheet-btns { display: flex; flex-direction: column; gap: 8px; }
  .sheet-btns button { width: 100%; padding: 13px 16px; border-radius: 12px; border: 1.5px solid var(--line-strong); background: var(--paper); color: var(--ink); font-family: var(--font-sans); font-size: 15px; font-weight: 600; cursor: pointer; }
  .sheet-btns button:hover { border-color: var(--ink-3); }
  .sheet-btns button.danger { color: var(--bad); border-color: color-mix(in srgb, var(--bad) 40%, transparent); }
  .sheet-btns button.ghost { border-color: transparent; background: none; color: var(--ink-3); font-weight: 500; }

  .thread-msgs { flex: 1; overflow-y: auto; padding: 18px; display: flex; flex-direction: column; gap: 8px; scroll-behavior: smooth; }
  .bub { max-width: min(74%, 560px); padding: 9px 14px; border-radius: 18px; font-size: 14.5px; line-height: 1.45; word-wrap: break-word; animation: bubIn .18s ease-out; }
  @keyframes bubIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
  .bub.them { align-self: flex-start; background: var(--paper-2); border: 1px solid var(--line); border-bottom-left-radius: 5px; }
  .bub.me { align-self: flex-end; background: var(--ink); color: var(--inv); border-bottom-right-radius: 5px; }
  .bub .t { display: block; font-size: 10px; opacity: .6; margin-top: 3px; }
  .seen { align-self: flex-end; font-size: 11px; color: var(--ink-3); margin: 1px 4px 0; }
  .thread-in { padding: 10px 16px 16px; border-top: 1px solid var(--line); }
  .composer { display: flex; align-items: center; gap: 6px; max-width: 820px; margin: 0 auto; background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 24px; padding: 5px 5px 5px 18px; transition: border-color .15s; }
  .composer:focus-within { border-color: var(--ink-3); }
  .composer input { flex: 1; border: none; background: none; outline: none; padding: 11px 0; font-family: var(--font-sans); font-size: 15px; color: var(--ink); }
  .composer button { flex: none; width: 40px; height: 40px; border-radius: 50%; background: var(--ink); color: var(--inv); border: none; cursor: pointer; display: grid; place-items: center; font-size: 19px; line-height: 1; transition: transform .15s; }
  .composer button:hover { transform: scale(1.07); }

  .msg-toast { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 9999; background: var(--ink); color: var(--inv); padding: 12px 18px; border-radius: 14px; font: 600 14px/1.2 var(--font-sans); box-shadow: var(--shadow-lg); max-width: 90vw; }

  @media (max-width: 720px) {
    .chat-list { width: 100%; }
    .chat-app.viewing .chat-list { display: none; }
    .chat-app:not(.viewing) .chat-thread { display: none; }
    .thread-head .tback { display: block; }
    .bub { max-width: 82%; font-size: 15px; }
    .composer input { font-size: 16px; }
  }
`;

interface ConvRow {
  username: string;
  name?: string | null;
  avatar_url?: string | null;
  last_seen?: string | null;
  last_at?: string | null;
  last_body?: string | null;
  unread?: number;
}
interface FoundUser { username: string; name?: string | null; avatar_url?: string | null; last_seen?: string | null }
interface Msg { body: string; from_me: boolean; read?: boolean; created_at: string }
interface Partner { username: string; name?: string | null; avatar_url?: string | null }
type RtChannel = { send: (m: unknown) => unknown } | null;

const isOnline = (ts?: string | null) => !!ts && Date.now() - new Date(ts).getTime() < 120000;
function lastSeenTxt(ts?: string | null): string {
  if (!ts) return "";
  let s = (Date.now() - new Date(ts).getTime()) / 1000;
  if (s < 0) s = 0;
  if (s < 120) return "Online now";
  if (s < 3600) return "active " + Math.floor(s / 60) + "m ago";
  if (s < 86400) return "active " + Math.floor(s / 3600) + "h ago";
  if (s < 2592000) return "active " + Math.floor(s / 86400) + "d ago";
  return "active " + Math.floor(s / 2592000) + "mo ago";
}
const initialOf = (n?: string | null, u?: string | null) => (n || u || "U").charAt(0).toUpperCase();
function timeFmt(ts?: string | null): string {
  if (!ts) return "";
  try { return new Date(ts).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }); } catch { return ""; }
}

function Inner() {
  const v = useVocab();
  const uid = v.user?.id;
  const params = useSearchParams();

  /* my username — needed for the realtime channel name, read from profiles
     exactly like legacy VW.auth.current().username */
  const [meUsername, setMeUsername] = useState("");

  const [convs, setConvs] = useState<ConvRow[] | null>(null); // null = loading
  const [convErr, setConvErr] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  /* null → showing conversations; array → showing people-search results */
  const [searchRows, setSearchRows] = useState<FoundUser[] | null>(null);
  const [searching, setSearching] = useState(false);
  const searchT = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [cur, setCur] = useState<string | null>(null);
  const curRef = useRef<string | null>(null);
  const [partner, setPartner] = useState<Partner | null>(null);
  const [msgs, setMsgs] = useState<Msg[] | null>(null); // null = loading thread
  const [statusView, setStatusView] = useState<{ text: string; cls: string }>({ text: "", cls: "" });
  const baseStatus = useRef<{ text: string; on: boolean }>({ text: "", on: false });
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState("");
  const toastT = useRef<ReturnType<typeof setTimeout> | null>(null);

  const chanRef = useRef<RtChannel>(null);
  const sigRef = useRef("");
  const typingT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSent = useRef(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const scrollIntent = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const startedRef = useRef(false);

  const showToast = useCallback((t: string) => {
    setToast(t);
    if (toastT.current) clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(""), 2600);
  }, []);

  const broadcast = useCallback((event: string) => {
    try { chanRef.current?.send({ type: "broadcast", event, payload: {} }); } catch {}
  }, []);

  const showTyping = useCallback(() => {
    setStatusView({ text: "typing…", cls: "typing" });
    if (typingT.current) clearTimeout(typingT.current);
    typingT.current = setTimeout(() => {
      setStatusView({ text: baseStatus.current.text, cls: baseStatus.current.on ? "on" : "" });
    }, 2500);
  }, []);

  const loadConvs = useCallback(async () => {
    if (!hasSupabase) { setConvErr(true); setConvs((c) => c || []); return; }
    try {
      const r = await supabase().rpc("my_conversations");
      if (r.error) { setConvErr(true); setConvs((c) => c || []); return; }
      setConvErr(false);
      setConvs((r.data as ConvRow[]) || []);
    } catch { setConvErr(true); setConvs((c) => c || []); }
  }, []);

  const refreshThread = useCallback(async (force: boolean) => {
    const who = curRef.current;
    if (!who) return;
    try {
      const r = await supabase().rpc("conversation", { p_with_username: who });
      if (curRef.current !== who) return;
      const list = (r.error ? [] : (r.data as Msg[])) || [];
      let lastMine: Msg | null = null;
      for (let i = list.length - 1; i >= 0; i--) { if (list[i].from_me) { lastMine = list[i]; break; } }
      const sig = list.length + ":" + (lastMine && lastMine.read ? "1" : "0");
      if (!force && sig === sigRef.current) return;
      const box = boxRef.current;
      const atBottom = !box || box.scrollHeight - box.scrollTop - box.clientHeight < 90;
      sigRef.current = sig;
      scrollIntent.current = force || atBottom;
      setMsgs(list);
    } catch { /* keep what's on screen; the poll retries */ }
  }, []);

  /* keep the view pinned to the bottom exactly like legacy */
  useEffect(() => {
    if (msgs && scrollIntent.current && boxRef.current) {
      boxRef.current.scrollTop = boxRef.current.scrollHeight;
    }
  }, [msgs]);

  const openThread = useCallback(async (username: string) => {
    curRef.current = username;
    setCur(username);
    sigRef.current = "";
    setMsgs(null);
    setMenuOpen(false);
    setDraft("");
    setPartner({ username });
    baseStatus.current = { text: "@" + username, on: false };
    setStatusView({ text: "@" + username, cls: "" });
    try {
      const r = await supabase().rpc("public_profile", { p_username: username });
      const p = (r.error ? null : r.data) as { found?: boolean; name?: string | null; avatar_url?: string | null; last_seen?: string | null } | null;
      if (curRef.current === username && p) {
        setPartner({ username, name: p.name || null, avatar_url: p.avatar_url || null });
        const on = isOnline(p.last_seen);
        const text = on ? "Online now" : (lastSeenTxt(p.last_seen) || "@" + username);
        baseStatus.current = { text, on };
        setStatusView({ text, cls: on ? "on" : "" });
      }
    } catch {}
    await refreshThread(true);
    broadcast("read");
    setTimeout(() => inputRef.current?.focus(), 60);
  }, [refreshThread, broadcast]);

  const backToList = useCallback(() => {
    curRef.current = null;
    setCur(null);
    setPartner(null);
    setMsgs(null);
    setMenuOpen(false);
  }, []);

  /* ---------- my username, for the channel name ---------- */
  useEffect(() => {
    if (!uid || !hasSupabase) return;
    let alive = true;
    (async () => {
      try {
        const r = await supabase().from("profiles").select("username").eq("id", uid).maybeSingle();
        if (alive && !r.error) setMeUsername(((r.data as { username?: string | null } | null)?.username) || "");
      } catch {}
    })();
    return () => { alive = false; };
  }, [uid]);

  /* ---------- realtime broadcast channel per open thread ---------- */
  useEffect(() => {
    if (!cur || !meUsername || !hasSupabase) return;
    const sb = supabase();
    const who = cur;
    const name = "chat-" + [meUsername.toLowerCase(), who.toLowerCase()].sort().join("--");
    let ch: ReturnType<typeof sb.channel> | null = null;
    try {
      ch = sb.channel(name, { config: { broadcast: { self: false } } });
      ch.on("broadcast", { event: "typing" }, () => { if (curRef.current === who) showTyping(); })
        .on("broadcast", { event: "msg" }, () => {
          if (curRef.current === who) { refreshThread(true); broadcast("read"); }
          loadConvs();
        })
        .on("broadcast", { event: "read" }, () => { if (curRef.current === who) refreshThread(false); })
        .subscribe();
      chanRef.current = ch as RtChannel;
    } catch { ch = null; }
    return () => {
      if (ch) { try { sb.removeChannel(ch); } catch {} }
      if (chanRef.current === (ch as RtChannel)) chanRef.current = null;
    };
  }, [cur, meUsername, showTyping, refreshThread, broadcast, loadConvs]);

  /* ---------- first load + light polling (4s), like legacy ---------- */
  useEffect(() => {
    if (!uid) return;
    loadConvs();
    const t = setInterval(() => {
      if (curRef.current) refreshThread(false);
      loadConvs();
    }, 4000);
    return () => clearInterval(t);
  }, [uid, loadConvs, refreshThread]);

  /* ---------- deep link ?u=<username> (chat.html?u=…) ---------- */
  useEffect(() => {
    if (!uid || startedRef.current) return;
    const start = params.get("u");
    if (start) { startedRef.current = true; openThread(start); }
  }, [uid, params, openThread]);

  /* ---------- a click anywhere closes the ⋯ menu ---------- */
  useEffect(() => {
    if (!menuOpen) return;
    const close = () => setMenuOpen(false);
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [menuOpen]);

  /* ---------- people search inside the list ---------- */
  const onSearchInput = (val: string) => {
    setSearchQ(val);
    if (searchT.current) clearTimeout(searchT.current);
    searchT.current = setTimeout(async () => {
      const q = val.trim();
      if (!q) { setSearchRows(null); setSearching(false); loadConvs(); return; }
      setSearching(true);
      try {
        const r = await supabase().rpc("search_users", { p_q: q });
        setSearching(false);
        setSearchRows(r.error ? [] : ((r.data as FoundUser[]) || []));
      } catch { setSearching(false); setSearchRows([]); }
    }, 280);
  };

  const onPickSearch = (username: string) => {
    setSearchQ("");
    setSearchRows(null);
    openThread(username);
    loadConvs();
  };

  /* ---------- send ---------- */
  const onSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const who = curRef.current;
    const body = draft.trim();
    if (!who || !body) return;
    setDraft("");
    try {
      const r = await supabase().rpc("send_message", { p_to_username: who, p_body: body });
      const d = (r.error ? null : r.data) as { ok?: boolean; error?: string } | null;
      if (d && d.ok) { await refreshThread(true); broadcast("msg"); loadConvs(); }
      else showToast((d && d.error) || (r.error && r.error.message) || "Could not send the message");
    } catch { showToast("Could not send the message"); }
  };

  const onDraftChange = (val: string) => {
    setDraft(val);
    const now = Date.now();
    if (now - lastTypingSent.current > 1400) { lastTypingSent.current = now; broadcast("typing"); }
  };

  /* ---------- delete chat ---------- */
  const doDelete = async (scope: "me" | "both") => {
    const who = curRef.current;
    setSheetOpen(false);
    if (!who) return;
    try {
      const r = await supabase().rpc("delete_conversation", { p_username: who, p_scope: scope });
      const d = (r.error ? null : r.data) as { ok?: boolean; error?: string } | null;
      if (d && d.ok) { backToList(); loadConvs(); showToast("Chat deleted"); }
      else showToast((d && d.error) || (r.error && r.error.message) || "Could not delete the chat");
    } catch { showToast("Could not delete the chat"); }
  };

  /* ---------- derived for the thread paint ---------- */
  let lastMine: Msg | null = null;
  if (msgs) for (let i = msgs.length - 1; i >= 0; i--) { if (msgs[i].from_me) { lastMine = msgs[i]; break; } }

  return (
    <main className="wrap py-8 lg:py-10">
      <style>{CSS}</style>

      <div className={"chat-app" + (cur ? " viewing" : "")}>
        {/* conversation list */}
        <aside className="chat-list">
          <div className="chat-top"><h1>Messages</h1></div>
          <div className="chat-search">
            <input
              type="search"
              placeholder="Search people to message…"
              autoComplete="off"
              spellCheck={false}
              value={searchQ}
              onChange={(e) => onSearchInput(e.target.value)}
            />
          </div>
          <div className="conv-list">
            {searchRows !== null || searching ? (
              /* people-search results */
              searching ? (
                <div className="conv-empty">Searching…</div>
              ) : searchRows && searchRows.length === 0 ? (
                <div className="conv-empty">No people found.</div>
              ) : (
                (searchRows || []).map((u) => {
                  const on = isOnline(u.last_seen);
                  return (
                    <button key={u.username} type="button" className="conv" onClick={() => onPickSearch(u.username)}>
                      <span className="av">
                        {u.avatar_url ? <img src={u.avatar_url} alt="" /> : initialOf(u.name, u.username)}
                        {on && <i className="dot" />}
                      </span>
                      <span className="meta">
                        <span className="nm">{u.name || u.username}</span>
                        <span className="last">@{u.username}</span>
                      </span>
                    </button>
                  );
                })
              )
            ) : convs === null ? (
              <div className="conv-empty">Loading…</div>
            ) : convErr && convs.length === 0 ? (
              <div className="conv-empty">Could not load conversations — check your connection and try again.</div>
            ) : convs.length === 0 ? (
              <div className="conv-empty">No conversations yet. Open a public profile and tap <b>Message</b> to start.</div>
            ) : (
              convs.map((c) => {
                const on = isOnline(c.last_seen);
                return (
                  <button
                    key={c.username}
                    type="button"
                    className={"conv" + (cur === c.username ? " active" : "")}
                    onClick={() => openThread(c.username)}
                  >
                    <span className="av">
                      {c.avatar_url ? <img src={c.avatar_url} alt="" /> : initialOf(c.name, c.username)}
                      {on && <i className="dot" />}
                    </span>
                    <span className="meta">
                      <span className="nm">{c.name || c.username}<small>{timeFmt(c.last_at)}</small></span>
                      <span className="last">{(c.last_body || "").slice(0, 48)}</span>
                    </span>
                    {(c.unread || 0) > 0 && <span className="badge">{c.unread}</span>}
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* thread */}
        <section className="chat-thread">
          {!cur || !partner ? (
            <div className="thread-empty">Select a conversation, or open someone&apos;s profile and tap Message.</div>
          ) : (
            <>
              <div className="thread-head">
                <button className="tback" type="button" aria-label="Back" onClick={backToList}>←</button>
                <Link className="thwho" href={profileHref(partner.username)}>
                  <span className="av">
                    {partner.avatar_url ? <img src={partner.avatar_url} alt="" /> : initialOf(partner.name, partner.username)}
                  </span>
                  <span className="ti">
                    <b>{partner.name || partner.username}</b>
                    <small className={statusView.cls}>{statusView.text}</small>
                  </span>
                </Link>
                <div className="thactions">
                  <Link className="view" href={profileHref(partner.username)}>View profile</Link>
                  <button className="tmenu-btn" type="button" aria-label="More options"
                    onClick={(e) => { e.stopPropagation(); setMenuOpen((o) => !o); }}>⋯</button>
                  {menuOpen && (
                    <div className="tmenu-pop">
                      <button type="button" className="danger" onClick={() => { setMenuOpen(false); setSheetOpen(true); }}>
                        <span className="mi">✕</span><span>Delete chat</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="thread-msgs" ref={boxRef}>
                {msgs === null ? (
                  <div className="thread-empty">Loading…</div>
                ) : msgs.length === 0 ? (
                  <div className="thread-empty">Say hello — send the first message.</div>
                ) : (
                  <>
                    {msgs.map((m, i) => (
                      <div key={i} className={"bub " + (m.from_me ? "me" : "them")}>
                        {m.body}
                        <span className="t">{timeFmt(m.created_at)}</span>
                      </div>
                    ))}
                    {lastMine && lastMine.read && <div className="seen">Seen</div>}
                  </>
                )}
              </div>

              <form className="thread-in" onSubmit={onSend}>
                <div className="composer">
                  <input
                    ref={inputRef}
                    placeholder="Write a message…"
                    autoComplete="off"
                    maxLength={2000}
                    value={draft}
                    onChange={(e) => onDraftChange(e.target.value)}
                  />
                  <button type="submit" aria-label="Send">↑</button>
                </div>
              </form>
            </>
          )}
        </section>
      </div>

      {/* delete-chat sheet */}
      {sheetOpen && (
        <div className="sheet-back" onClick={(e) => { if (e.target === e.currentTarget) setSheetOpen(false); }}>
          <div className="sheet" role="dialog" aria-modal="true">
            <h3>Delete chat</h3>
            <p>“For me” hides this chat just for you. “For everyone” permanently deletes every message for both of you.</p>
            <div className="sheet-btns">
              <button type="button" onClick={() => doDelete("me")}>Delete for me</button>
              <button type="button" className="danger" onClick={() => doDelete("both")}>Delete for everyone</button>
              <button type="button" className="ghost" onClick={() => setSheetOpen(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {toast && <div className="msg-toast">{toast}</div>}
    </main>
  );
}

export default function Messages() {
  return (
    <Suspense fallback={<main className="wrap py-8 lg:py-10"><div style={{ padding: "80px 20px", textAlign: "center", color: "var(--ink-3)" }}>Loading…</div></main>}>
      <Inner />
    </Suspense>
  );
}
