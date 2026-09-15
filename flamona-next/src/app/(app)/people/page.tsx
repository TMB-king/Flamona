"use client";
/* People — user directory / search. 1:1 structural port of legacy
   /root/flamona/people.html (its inline <style> + inline VW.boot script).
   Data contracts identical to legacy: `search_users` RPC ({ p_q }) while
   typing, `top_users` RPC when the box is empty ("Popular learners").
   Rows link to the public profile at /u?u=<username>. */
import Link from "next/link";
import { profileHref } from "@/lib/profile-link";
import React, { useEffect, useRef, useState } from "react";
import { useVocab } from "@/lib/store";
import { supabase, hasSupabase } from "@/lib/supabase/client";

/* ---------- bespoke CSS from people.html, legacy vars translated ---------- */
const CSS = `
  .ppl-main { max-width: 720px; }
  .ppl-head { padding-top: 44px; margin-bottom: 26px; }
  .ppl-head .eyebrow { font-family: var(--font-mono); font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: var(--ink-3); display: flex; align-items: center; gap: 10px; }
  .ppl-head .eyebrow .rule { width: 26px; height: 1px; background: var(--ink-4); }
  .ppl-head h1 { font-family: var(--font-display); font-size: clamp(32px, 5vw, 52px); font-weight: 700; letter-spacing: -.03em; line-height: 1.06; margin-top: 14px; }
  .ppl-head p { color: var(--ink-3); font-size: 15px; margin-top: 10px; }

  .ppl-search { display: flex; align-items: center; gap: 10px; border: 1.5px solid var(--line-strong); border-radius: 14px; padding: 0 16px; margin: 22px 0 6px; transition: border-color .15s; }
  .ppl-search:focus-within { border-color: var(--ink); box-shadow: var(--ring); }
  .ppl-search .ic { color: var(--ink-3); font-size: 18px; }
  .ppl-search input { flex: 1; border: none; background: none; outline: none; padding: 15px 0; font-family: var(--font-sans); font-size: 16px; color: var(--ink); }

  .ppl-results { display: grid; gap: 7px; margin-top: 12px; }
  .ppl-row { display: flex; align-items: center; gap: 13px; padding: 11px 13px; border-radius: 13px; text-decoration: none; color: inherit; border: 1px solid var(--line); background: var(--paper-2); transition: border-color .15s, transform .12s; }
  .ppl-row:hover { border-color: var(--ink-3); transform: translateY(-1px); }
  .ppl-av { position: relative; width: 44px; height: 44px; border-radius: 50%; overflow: hidden; background: var(--ink); color: var(--inv); display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; font-size: 18px; flex: none; }
  .ppl-av img { width: 100%; height: 100%; object-fit: cover; }
  .ppl-av .dot { position: absolute; right: 0; bottom: 0; width: 12px; height: 12px; border-radius: 50%; background: #3c9a5f; border: 2px solid var(--paper-2); }
  .ppl-tx b { font-size: 15px; font-weight: 600; display: block; }
  .ppl-tx small { font-family: var(--font-mono); font-size: 12.5px; color: var(--ink-3); }
  .ppl-empty { padding: 40px 16px; text-align: center; color: var(--ink-3); font-size: 14.5px; }
  .ppl-grp { font-family: var(--font-mono); font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); margin: 10px 2px 6px; }
  @media (max-width: 560px) { .ppl-tx small { font-size: 11px; } .ppl-search input { font-size: 15px; } }
`;

interface PersonRow {
  username: string;
  name?: string | null;
  avatar_url?: string | null;
  xp?: number | null;
  last_seen?: string | null;
}

const lvlOf = (xp: number | null | undefined) => Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
const isOnline = (ts?: string | null) => !!ts && Date.now() - new Date(ts).getTime() < 120000;
function lastSeen(ts?: string | null): string {
  if (!ts) return "";
  let s = (Date.now() - new Date(ts).getTime()) / 1000;
  if (s < 0) s = 0;
  if (s < 120) return "Online now";
  if (s < 3600) return "active " + Math.floor(s / 60) + "m ago";
  if (s < 86400) return "active " + Math.floor(s / 3600) + "h ago";
  if (s < 2592000) return "active " + Math.floor(s / 86400) + "d ago";
  return "active " + Math.floor(s / 2592000) + "mo ago";
}

export default function People() {
  const v = useVocab();
  const uid = v.user?.id;

  const [q, setQ] = useState("");
  /* null = loading; "error" = the RPC failed */
  const [rows, setRows] = useState<PersonRow[] | null | "error">(null);
  const [shownQ, setShownQ] = useState(""); // the query the current rows answer
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestQ = useRef("");

  async function show(query: string) {
    latestQ.current = query;
    setRows(null);
    if (!hasSupabase) { setRows("error"); return; }
    try {
      const r = query
        ? await supabase().rpc("search_users", { p_q: query })
        : await supabase().rpc("top_users");
      if (latestQ.current !== query) return; // a newer keystroke owns the box
      if (r.error) { setRows("error"); return; }
      setRows((r.data as PersonRow[]) || []);
      setShownQ(query);
    } catch {
      if (latestQ.current === query) setRows("error");
    }
  }

  /* initial load: popular learners (legacy show('')) */
  useEffect(() => {
    if (!uid) return;
    show("");
    const t = setTimeout(() => inputRef.current?.focus(), 60);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  const onInput = (val: string) => {
    setQ(val);
    if (debounceT.current) clearTimeout(debounceT.current);
    debounceT.current = setTimeout(() => show(val.trim()), 280);
  };

  return (
    <main className="wrap py-8 lg:py-10 ppl-main">
      <style>{CSS}</style>
      <header className="ppl-head">
        <div className="eyebrow"><span className="rule" />Community</div>
        <h1>Find people.</h1>
        <p>Search public learners by username or name — see their points, accuracy, achievements and follow them.</p>
        <div className="ppl-search">
          <span className="ic">⌕</span>
          <input
            ref={inputRef}
            type="search"
            placeholder="Search learners by username or name…"
            autoComplete="off"
            spellCheck={false}
            value={q}
            onChange={(e) => onInput(e.target.value)}
          />
        </div>
      </header>

      <div className="ppl-results">
        {rows === null ? (
          <div className="ppl-empty">Searching…</div>
        ) : rows === "error" ? (
          <div className="ppl-empty">Could not load people — check your connection and try again.</div>
        ) : rows.length === 0 ? (
          <div className="ppl-empty">{shownQ ? "No public learners found." : "No public learners yet."}</div>
        ) : (
          <>
            <div className="ppl-grp">{shownQ ? "Results" : "Popular learners"}</div>
            {rows.map((u) => {
              const init = (u.name || u.username || "U").charAt(0).toUpperCase();
              const on = isOnline(u.last_seen);
              return (
                <Link key={u.username} href={profileHref(u.username)} className="ppl-row">
                  <span className="ppl-av">
                    {u.avatar_url ? <img src={u.avatar_url} alt="" /> : init}
                    {on && <i className="dot" />}
                  </span>
                  <span className="ppl-tx">
                    <b>{u.name || u.username}</b>
                    <small>@{u.username} · Lvl {lvlOf(u.xp)} · {lastSeen(u.last_seen) || "offline"}</small>
                  </span>
                </Link>
              );
            })}
          </>
        )}
      </div>
    </main>
  );
}
