"use client";
/* Public profile — 1:1 structural port of legacy /root/flamona/u.html
   (its inline <style> + inline VW.boot script). Same sections in the same
   order: header (avatar ring in the competition-title colour, name, title
   pill, @username + online status, member-since, follower counts,
   Follow / Message actions) → self note → stats grid → achievements →
   public material shelf → coming-soon cards, plus the followers/following
   overlay. Data contracts identical to legacy: `public_profile` RPC
   ({ p_username }), `toggle_follow` ({ p_username }), `follow_list`
   ({ p_username, p_kind }), `public_materials` ({ p_username }).
   Legacy URL u.html?u=<name> → /u?u=<name> (useSearchParams in Suspense).
   This route lives behind the app Guard, so only the signed-in variant of
   the legacy page is rendered (no guest bar). */
import Link from "next/link";
import { profileHref } from "@/lib/profile-link";
import { useSearchParams } from "next/navigation";
import React, { Suspense, useEffect, useRef, useState } from "react";
import { supabase, hasSupabase } from "@/lib/supabase/client";

/* ---------- bespoke CSS from u.html, legacy vars translated ---------- */
const CSS = `
  .u-main { max-width: 820px; margin: 0 auto; }

  .pstate { padding: 80px 20px; text-align: center; }
  .pstate .ic { font-size: 34px; margin-bottom: 10px; }
  .pstate h2 { font-family: var(--font-display); font-size: 24px; font-weight: 700; margin-bottom: 6px; }
  .pstate p { color: var(--ink-3); font-size: 14.5px; }

  .phead { display: flex; align-items: center; gap: 22px; flex-wrap: wrap; padding: 14px 0 26px; border-bottom: 1px solid var(--line); margin-bottom: 26px; }
  .phead .ava { width: 92px; height: 92px; border-radius: 50%; overflow: hidden; flex-shrink: 0; border: 1px solid var(--line-strong); background: var(--ink); }
  .phead .ava img { width: 100%; height: 100%; object-fit: cover; }
  .phead .ava .init { width: 100%; height: 100%; display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; font-size: 38px; color: var(--inv); }
  .phead .pmeta { flex: 1; min-width: 200px; }
  .phead .pname { font-family: var(--font-display); font-size: clamp(26px,4vw,38px); font-weight: 700; letter-spacing: -.02em; line-height: 1.1; }
  .phead .puser { font-family: var(--font-mono); font-size: 13.5px; color: var(--ink-3); margin-top: 3px; }
  .phead .psince { font-size: 12.5px; color: var(--ink-4); margin-top: 8px; }
  .pfollow { display: flex; align-items: center; gap: 16px; margin-top: 14px; flex-wrap: wrap; }
  .followbtn { font-family: var(--font-sans); font-weight: 600; font-size: 13.5px; border-radius: 100px; padding: 9px 22px; cursor: pointer; border: 1.5px solid var(--ink); background: var(--ink); color: var(--inv); transition: all .15s; text-decoration: none; display: inline-block; }
  .followbtn.on { background: var(--paper); color: var(--ink); }
  .followbtn:hover { transform: translateY(-1px); }
  .followbtn:disabled { opacity: .6; cursor: default; }
  .ptitle { display: inline-block; font-family: var(--font-mono); font-size: 11px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; padding: 3px 11px; border: 1.5px solid; border-radius: 100px; margin: 7px 0 2px; }

  .ugrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px,1fr)); gap: 14px; margin-bottom: 30px; }
  .stat { border: 1px solid var(--line); border-radius: 16px; background: var(--paper-2); padding: 18px 18px; }
  .stat .v { font-family: var(--font-display); font-size: 30px; font-weight: 700; line-height: 1; letter-spacing: -.02em; }
  .stat .v small { font-size: 15px; color: var(--ink-3); font-weight: 600; }
  .stat .k { font-family: var(--font-mono); font-size: 11px; letter-spacing: .05em; text-transform: uppercase; color: var(--ink-3); margin-top: 9px; }
  .stat.wide { grid-column: 1 / -1; }
  .uchips { display: flex; flex-wrap: wrap; gap: 7px; margin-top: 10px; }
  .uchip { font-size: 12.5px; font-weight: 600; background: var(--paper-3); color: var(--ink-2); border-radius: 100px; padding: 5px 13px; }

  .sec-h { font-family: var(--font-display); font-size: 20px; font-weight: 700; margin: 6px 0 14px; }
  .ach { display: grid; grid-template-columns: repeat(auto-fill, minmax(130px,1fr)); gap: 12px; margin-bottom: 34px; }
  .ubadge { border: 1px solid var(--line); border-radius: 14px; background: var(--paper-2); padding: 16px 14px; text-align: center; }
  .ubadge.locked { opacity: .42; }
  .ubadge .bic { font-size: 24px; }
  .ubadge .bt { font-size: 13px; font-weight: 700; margin-top: 7px; }
  .ubadge .bs { font-size: 11px; color: var(--ink-3); margin-top: 2px; }

  .upgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px,1fr)); gap: 14px; }
  .upc { position: relative; border: 1px dashed var(--line-strong); border-radius: 16px; background: var(--paper); padding: 20px; overflow: hidden; }
  .upc .soon { position: absolute; top: 12px; right: 12px; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--inv); background: var(--ink); border-radius: 100px; padding: 4px 9px; }
  .upc .uic { font-size: 26px; }
  .upc h3 { font-family: var(--font-display); font-size: 17px; font-weight: 700; margin: 10px 0 5px; }
  .upc p { font-size: 13px; color: var(--ink-3); line-height: 1.5; }
  .selfnote { font-size: 13px; color: var(--ink-3); background: var(--paper-2); border: 1px solid var(--line); border-radius: 12px; padding: 11px 15px; margin-bottom: 22px; }
  .selfnote a { color: var(--ink); font-weight: 600; }
  .ostat { color: var(--ink-3); }
  .ostat.on { color: #3c9a5f; font-weight: 600; }
  .fcount { cursor: pointer; border: none; background: none; font: inherit; font-size: 13.5px; color: var(--ink-2); padding: 0; }
  .fcount b { font-family: var(--font-display); font-size: 17px; color: var(--ink); margin-right: 4px; }
  .fcount:hover b { text-decoration: underline; }

  .fl-wrap { position: fixed; inset: 0; z-index: 300; display: grid; place-items: center; padding: 20px; background: color-mix(in srgb, var(--paper) 45%, #000); backdrop-filter: blur(5px); }
  .fl-box { width: min(420px, 100%); max-height: 70vh; display: flex; flex-direction: column; background: var(--paper); border: 1px solid var(--line); border-radius: 18px; box-shadow: var(--shadow-lg); overflow: hidden; }
  .fl-head { display: flex; align-items: center; justify-content: space-between; padding: 15px 20px; border-bottom: 1px solid var(--line); font-family: var(--font-display); font-weight: 700; font-size: 17px; }
  .fl-x { background: none; border: none; color: var(--ink-3); font-size: 16px; cursor: pointer; }
  .fl-body { overflow-y: auto; padding: 6px; }
  .fl-empty { padding: 36px 16px; text-align: center; color: var(--ink-3); font-size: 14px; }
  .fl-row { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border-radius: 12px; text-decoration: none; color: inherit; }
  .fl-row:hover { background: var(--paper-2); }
  .fl-av { position: relative; width: 40px; height: 40px; border-radius: 50%; overflow: hidden; background: var(--ink); color: var(--inv); display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; flex: none; }
  .fl-av img { width: 100%; height: 100%; object-fit: cover; }
  .fl-av .dot { position: absolute; right: 0; bottom: 0; width: 11px; height: 11px; border-radius: 50%; background: #3c9a5f; border: 2px solid var(--paper); }
  .fl-tx b { font-size: 14px; font-weight: 600; display: block; }
  .fl-tx small { font-family: var(--font-mono); font-size: 12px; color: var(--ink-3); }

  /* the public shelf */
  .matgrid { display: grid; grid-template-columns: repeat(auto-fill,minmax(230px,1fr)); gap: 12px; margin-bottom: 34px; }
  .matc { border: 1px solid var(--line); border-radius: 16px; background: var(--surface); padding: 18px; display: block; transition: border-color .16s, transform .16s; }
  .matc:hover { border-color: var(--line-strong); transform: translateY(-2px); }
  .matc .mic { font-size: 19px; color: var(--ink-2); }
  .matc h3 { font-family: var(--font-display); font-size: 17px; font-weight: 700; letter-spacing: -.01em; line-height: 1.25; margin: 10px 0 6px; }
  .matc p { font-size: 13.5px; color: var(--ink-3); line-height: 1.55; margin: 0 0 12px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .matc .mmeta { font-family: var(--font-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); }

  .u-toast { position: fixed; left: 50%; bottom: 26px; transform: translateX(-50%); z-index: 9999; background: var(--ink); color: var(--inv); padding: 12px 18px; border-radius: 14px; font: 600 14px/1.2 var(--font-sans); box-shadow: var(--shadow-lg); max-width: 90vw; }
`;

interface CompTitle { idx?: number; name: string; color: string }
interface PubProfile {
  found?: boolean;
  is_me?: boolean;
  is_following?: boolean;
  username: string;
  name?: string | null;
  avatar_url?: string | null;
  last_seen?: string | null;
  created_at?: string | null;
  xp?: number;
  accuracy?: number;
  words?: number;
  streak?: number;
  strongest_mode?: string | null;
  books?: string[];
  followers?: number;
  following?: number;
  comp_title?: CompTitle | null;
}
interface FollowRow { username: string; name?: string | null; avatar_url?: string | null; last_seen?: string | null }
interface MaterialRow { id: string; kind?: string; title?: string; summary?: string | null; level?: string | null; word_count?: number | null }

const levelOf = (xp: number | undefined) => Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
const fmt = (n: number | undefined) => String(n || 0).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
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

const MAT_IC: Record<string, string> = { book: "▤", article: "☷", listening: "▶", note: "✐" };
const MAT_LB: Record<string, string> = { book: "Vocabulary book", article: "Article", listening: "Listening", note: "Note" };

const UPCOMING: [string, string, string][] = [
  ["❖", "Certificates", "Earn a downloadable certificate when you finish a book or reach a level."],
  ["✤", "Leagues & seasons", "Climb weekly leagues — Bronze to Gold — and compete with learners worldwide."],
  ["✪", "Badges & titles", "Unlock special badges and titles like “Word Master” and show them on your profile."],
];

function Inner() {
  const params = useSearchParams();
  const uname = params.get("u") || "";

  /* "loading" → spinner; null → unavailable; object → render */
  const [prof, setProf] = useState<PubProfile | null | "loading">("loading");
  const [followers, setFollowers] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [materials, setMaterials] = useState<MaterialRow[]>([]);
  const [list, setList] = useState<{ kind: "followers" | "following"; rows: FollowRow[] | null } | null>(null);
  const [toast, setToast] = useState("");
  const toastT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (t: string) => {
    setToast(t);
    if (toastT.current) clearTimeout(toastT.current);
    toastT.current = setTimeout(() => setToast(""), 2600);
  };

  useEffect(() => {
    if (!uname) { setProf(null); return; }
    let alive = true;
    setProf("loading");
    (async () => {
      if (!hasSupabase) { if (alive) setProf(null); return; }
      try {
        const r = await supabase().rpc("public_profile", { p_username: uname });
        if (!alive) return;
        const p = (r.error ? null : (r.data as PubProfile | null)) || null;
        if (!p || !p.found) { setProf(null); return; }
        setProf(p);
        setFollowers(p.followers || 0);
        setIsFollowing(!!p.is_following);
        /* the public shelf fills in after the first paint, exactly like legacy */
        try {
          const m = await supabase().rpc("public_materials", { p_username: p.username });
          if (alive && !m.error && Array.isArray(m.data)) setMaterials(m.data as MaterialRow[]);
        } catch { /* the shelf simply stays empty */ }
      } catch { if (alive) setProf(null); }
    })();
    return () => { alive = false; };
  }, [uname]);

  const openList = async (kind: "followers" | "following") => {
    if (!prof || prof === "loading") return;
    setList({ kind, rows: null });
    try {
      const r = await supabase().rpc("follow_list", { p_username: prof.username, p_kind: kind });
      setList((cur) => (cur && cur.kind === kind ? { kind, rows: r.error ? [] : ((r.data as FollowRow[]) || []) } : cur));
    } catch {
      setList((cur) => (cur && cur.kind === kind ? { kind, rows: [] } : cur));
    }
  };

  const onToggleFollow = async () => {
    if (!prof || prof === "loading" || followBusy) return;
    setFollowBusy(true);
    try {
      const r = await supabase().rpc("toggle_follow", { p_username: prof.username });
      const d = (r.error ? null : r.data) as { ok?: boolean; following?: boolean; error?: string } | null;
      if (d && d.ok) {
        setFollowers((n) => Math.max(0, n + (d.following ? 1 : -1)));
        setIsFollowing(!!d.following);
      } else {
        showToast((d && d.error) || (r.error && r.error.message) || "Could not update follow");
      }
    } catch { showToast("Could not update follow"); }
    setFollowBusy(false);
  };

  /* ---------- render states ---------- */
  if (!uname) {
    return (
      <main className="wrap py-8 lg:py-10 u-main">
        <style>{CSS}</style>
        <div className="pstate"><h2>No user given</h2><p>Add a username to the link, e.g. <b>/u?u=username</b>.</p></div>
      </main>
    );
  }
  if (prof === "loading") {
    return (
      <main className="wrap py-8 lg:py-10 u-main">
        <style>{CSS}</style>
        <div className="pstate"><p>Loading profile…</p></div>
      </main>
    );
  }
  if (!prof) {
    return (
      <main className="wrap py-8 lg:py-10 u-main">
        <style>{CSS}</style>
        <div className="pstate"><h2>Profile unavailable</h2><p>This profile is private or doesn&apos;t exist.</p></div>
      </main>
    );
  }

  const p = prof;
  const lvl = levelOf(p.xp);
  const initials = (p.name || p.username || "U").trim().charAt(0).toUpperCase();
  const since = p.created_at ? new Date(p.created_at).toLocaleDateString("en-US", { month: "short", year: "numeric" }) : "";
  const books = Array.isArray(p.books) ? p.books : [];
  const words = p.words || 0;
  const ct: CompTitle = p.comp_title || { idx: 1, name: "Beginner", color: "#9aa0a6" };

  /* achievements derived from the public stats (same rules as legacy) */
  const ach: [string, string, boolean][] = [
    ["✦", "First word", words >= 1],
    ["✺", "50 words", words >= 50],
    ["◆", "200 words", words >= 200],
    ["✸", "500 words", words >= 500],
    ["✶", "7-day streak", (p.streak || 0) >= 7],
    ["❂", "30-day streak", (p.streak || 0) >= 30],
    ["◎", "Sharp · 90%+", (p.accuracy || 0) >= 90 && words >= 20],
    ["♛", "Level " + lvl, lvl >= 5],
  ];

  return (
    <main className="wrap py-8 lg:py-10 u-main">
      <style>{CSS}</style>

      {/* header */}
      <div className="phead">
        <div className="ava" style={{ boxShadow: `0 0 0 3px var(--paper), 0 0 0 6px ${ct.color}` }}>
          {p.avatar_url ? <img src={p.avatar_url} alt="" /> : <span className="init">{initials}</span>}
        </div>
        <div className="pmeta">
          <div className="pname">{p.name || p.username}</div>
          <div className="ptitle" style={{ color: ct.color, borderColor: ct.color }}>❖ {ct.name}</div>
          <div className="puser">
            @{p.username}
            {p.last_seen ? <> · <span className={"ostat" + (isOnline(p.last_seen) ? " on" : "")}>{lastSeen(p.last_seen)}</span></> : null}
          </div>
          {since ? <div className="psince">Member since {since}</div> : null}
          <div className="pfollow">
            <button className="fcount" type="button" onClick={() => openList("followers")}><b>{fmt(followers)}</b>Followers</button>
            <button className="fcount" type="button" onClick={() => openList("following")}><b>{fmt(p.following)}</b>Following</button>
            {!p.is_me && (
              <>
                <button className={"followbtn" + (isFollowing ? " on" : "")} type="button" disabled={followBusy} onClick={onToggleFollow}>
                  {isFollowing ? "Following" : "Follow"}
                </button>
                <Link className="followbtn on" href={"/messages?u=" + encodeURIComponent(p.username)}>Message</Link>
              </>
            )}
          </div>
        </div>
      </div>

      {p.is_me && (
        <div className="selfnote">
          This is your public profile — others see exactly this. <Link href="/profile">Edit username or privacy →</Link>
        </div>
      )}

      {/* stats */}
      <div className="ugrid">
        <div className="stat"><div className="v">{fmt(p.xp)}</div><div className="k">Points</div></div>
        <div className="stat"><div className="v">{lvl}</div><div className="k">Level</div></div>
        <div className="stat"><div className="v">{p.accuracy || 0}<small>%</small></div><div className="k">Accuracy</div></div>
        <div className="stat"><div className="v">{fmt(words)}</div><div className="k">Words learned</div></div>
        <div className="stat"><div className="v">{p.streak || 0}</div><div className="k">Day streak</div></div>
        <div className="stat"><div className="v" style={{ fontSize: 18, paddingTop: 6 }}>{p.strongest_mode || "—"}</div><div className="k">Strongest mode</div></div>
        <div className="stat wide">
          <div className="k" style={{ marginTop: 0 }}>Books studied</div>
          <div className="uchips">
            {books.length
              ? books.map((b) => <span key={b} className="uchip">{b}</span>)
              : <span className="uchip">No books yet</span>}
          </div>
        </div>
      </div>

      {/* achievements */}
      <div className="sec-h">Achievements</div>
      <div className="ach">
        {ach.map((a) => (
          <div key={a[1]} className={"ubadge" + (a[2] ? "" : " locked")}>
            <div className="bic">{a[0]}</div>
            <div className="bt">{a[1]}</div>
            <div className="bs">{a[2] ? "Unlocked" : "Locked"}</div>
          </div>
        ))}
      </div>

      {/* anything this person has made public — a teacher's shelf */}
      {materials.length > 0 && (
        <>
          <div className="sec-h">Material</div>
          <div className="matgrid">
            {materials.map((m) => (
              <div key={m.id} className="matc">
                <span className="mic">{MAT_IC[m.kind || ""] || "□"}</span>
                <h3>{m.title}</h3>
                <p>{m.summary || MAT_LB[m.kind || ""] || "Material"}</p>
                <span className="mmeta">
                  {MAT_LB[m.kind || ""] || "Material"}
                  {m.level ? " · " + m.level : ""}
                  {m.word_count ? " · " + m.word_count + " words" : ""}
                </span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* upcoming */}
      <div className="sec-h">Coming soon</div>
      <div className="upgrid">
        {UPCOMING.map((u) => (
          <div key={u[1]} className="upc">
            <span className="soon">Soon</span>
            <div className="uic">{u[0]}</div>
            <h3>{u[1]}</h3>
            <p>{u[2]}</p>
          </div>
        ))}
      </div>

      {/* followers / following overlay */}
      {list && (
        <div className="fl-wrap" onClick={(e) => { if (e.target === e.currentTarget) setList(null); }}>
          <div className="fl-box">
            <div className="fl-head">
              {list.kind === "following" ? "Following" : "Followers"}
              <button className="fl-x" type="button" onClick={() => setList(null)}>✕</button>
            </div>
            <div className="fl-body">
              {list.rows === null ? (
                <div className="fl-empty">Loading…</div>
              ) : list.rows.length === 0 ? (
                <div className="fl-empty">{list.kind === "following" ? "Not following anyone public yet." : "No public followers yet."}</div>
              ) : (
                list.rows.map((u) => {
                  const init = (u.name || u.username || "U").charAt(0).toUpperCase();
                  const on = isOnline(u.last_seen);
                  return (
                    <Link key={u.username} className="fl-row" href={profileHref(u.username)} onClick={() => setList(null)}>
                      <span className="fl-av">
                        {u.avatar_url ? <img src={u.avatar_url} alt="" /> : init}
                        {on && <i className="dot" />}
                      </span>
                      <span className="fl-tx">
                        <b>{u.name || u.username}</b>
                        <small>@{u.username} · {lastSeen(u.last_seen) || "offline"}</small>
                      </span>
                    </Link>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {toast && <div className="u-toast">{toast}</div>}
    </main>
  );
}

export default function PublicProfile() {
  return (
    <Suspense fallback={<main className="wrap py-8 lg:py-10"><div style={{ padding: "80px 20px", textAlign: "center", color: "var(--ink-3)" }}>Loading profile…</div></main>}>
      <Inner />
    </Suspense>
  );
}
