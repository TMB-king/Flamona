"use client";
/* Owner admin panel — 1:1 structural port of legacy /root/flamona/admin.html +
   admin.js. Same tabs in the same order (Users, Announcements, Gifts, Teachers,
   Devices, Articles, Listening), same stat row, same confirmation flows.

   The legacy login box is gone: the app already carries the session, and the
   page is gated with useVocab().isOwner(). Nothing privileged is decided here —
   every action still goes through a SECURITY DEFINER RPC (called with the
   legacy { p_email:'', p_pass:'' } base so the 27 server signatures stay
   untouched) or an edge function that re-checks the caller against app_owners.

   Contracts identical to legacy:
     RPCs  — admin_users, admin_devices, admin_announcements,
             admin_post_announcement, admin_delete_announcement,
             admin_articles_list, admin_article_save, admin_article_delete,
             admin_set_config, admin_set_plan (p_user | p_target),
             admin_set_speaking_access, admin_add_speaking_minutes,
             admin_set_banned, admin_set_device_ban, admin_send_gift,
             admin_teacher_requests, admin_decide_teacher.
     Edge  — admin_upload { name, type, data(base64) },
             listening_api { action: admin_list | admin_add_youtube |
             admin_upload_url | admin_register_upload | admin_transcribe |
             admin_delete } (via lsApi), plus a direct
             storage.uploadToSignedUrl into the listening-videos bucket. */
import React, { useCallback, useEffect, useState } from "react";
import LampSection from "@/components/admin/LampSection";
import UsageSection from "@/components/admin/UsageSection";
import { useVocab } from "@/lib/store";
import { supabase } from "@/lib/supabase/client";
import { invokeEdge } from "@/lib/edge";
import { lsApi } from "@/lib/listening";

/* ---------- bespoke CSS from admin.html <style>, legacy vars translated
   (--bg→--paper, --bg2→--paper-2, --border→--line, --border-dark→--line-strong,
   --ink-mid→--ink-2, --ink-muted→--ink-3, --ink-faint→--ink-4,
   --accent-inv→--inv, --serif→--font-display, --mono→--font-mono,
   --danger→--bad), class names prefixed .ad- to avoid Tailwind/globals. ---------- */
const CSS = `
  .ad-tabs { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 22px; }
  .ad-tab { display: flex; align-items: center; gap: 11px; padding: 9px 14px; border: none; background: none; border-radius: 11px; font-family: var(--font-sans); font-size: 14.5px; font-weight: 500; color: var(--ink-2); cursor: pointer; transition: all .15s; }
  .ad-tab:hover { background: var(--paper-2); color: var(--ink); }
  .ad-tab.active { background: var(--ink); color: var(--inv); }
  .ad-tab .ic { width: 20px; text-align: center; font-size: 13px; opacity: .85; }
  .ad-count { display: inline-block; min-width: 18px; padding: 1px 6px; margin-left: 6px; border-radius: 100px;
              background: var(--ink); color: var(--inv); font-family: var(--font-mono); font-size: 10px; line-height: 16px; text-align: center; }
  .ad-tab.active .ad-count { background: var(--inv); color: var(--ink); }

  .ad-head { font-family: var(--font-display); font-size: 26px; font-weight: 700; margin-bottom: 20px; }
  .ad-note { color: var(--ink-2); font-size: 14px; line-height: 1.6; max-width: 72ch; margin: -10px 0 20px; }

  .ad-stats { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 22px; }
  .ad-stat { flex: 1; min-width: 130px; border: 1px solid var(--line); border-radius: 14px; padding: 16px 18px; background: var(--surface); }
  .ad-stat b { font-family: var(--font-display); font-size: 28px; font-weight: 700; display: block; line-height: 1; }
  .ad-stat span { font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); margin-top: 6px; display: block; }

  .ad-tools { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 14px; }
  .ad-search { flex: 1; min-width: 180px; background: var(--paper-2); border: 1px solid var(--line); border-radius: 12px; padding: 12px 15px; font-size: 14px; color: var(--ink); outline: none; }
  .ad-search:focus { border-color: var(--ink); }
  .ad-sort { background: var(--paper-2); border: 1px solid var(--line); border-radius: 12px; padding: 12px 14px; font-size: 14px; color: var(--ink); outline: none; cursor: pointer; }

  .ad-tblwrap { overflow-x: auto; border: 1px solid var(--line); border-radius: 16px; }
  .ad-tblwrap table { width: 100%; border-collapse: collapse; min-width: 680px; }
  .ad-tblwrap th { font-family: var(--font-mono); font-size: 9px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--line); white-space: nowrap; }
  .ad-tblwrap td { padding: 12px 14px; border-bottom: 1px solid var(--line); font-size: 13.5px; vertical-align: middle; }
  .ad-tblwrap tr:last-child td { border-bottom: none; }
  .ad-nm { font-weight: 600; }
  .ad-em { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); }

  .ad-pill { font-family: var(--font-mono); font-size: 10px; letter-spacing: .04em; padding: 3px 9px; border-radius: 100px; border: 1px solid var(--line-strong); color: var(--ink-2); white-space: nowrap; }
  .ad-pill.on { background: var(--ink); color: var(--inv); border-color: var(--ink); }
  .ad-pill.ban { background: #f6e9ec; color: #8a2f4a; border-color: #a84a5e; }
  .dark .ad-pill.ban { background: #2a1c20; color: #e09aab; }

  .ad-act { display: flex; gap: 6px; flex-wrap: wrap; }
  .ad-mini { font-family: var(--font-mono); font-size: 11px; border: 1px solid var(--line-strong); border-radius: 8px; padding: 6px 10px; background: var(--paper); color: var(--ink-2); cursor: pointer; white-space: nowrap; }
  .ad-mini:hover { border-color: var(--ink); color: var(--ink); }
  .ad-mini.danger { color: #a84a5e; border-color: #a84a5e; }
  .ad-mini.cur { background: var(--ink); color: var(--inv); border-color: var(--ink); opacity: 1; cursor: default; }
  .ad-mini[disabled] { opacity: 1; }
  .ad-empty { padding: 40px; text-align: center; color: var(--ink-3); font-family: var(--font-mono); font-size: 13px; }

  .ad-card { border: 1px solid var(--line); border-radius: 16px; padding: 20px; background: var(--surface); margin-bottom: 18px; }
  .ad-fld { margin-bottom: 14px; }
  .ad-fld > label { font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); display: block; margin-bottom: 6px; }
  .ad-inp, .ad-sel, .ad-ta { box-sizing: border-box; background: var(--paper); border: 1.5px solid var(--line-strong); border-radius: 12px; padding: 11px 14px; font-family: inherit; font-size: 14px; color: var(--ink); outline: none; }
  .ad-inp { width: 100%; }
  .ad-inp:focus, .ad-sel:focus, .ad-ta:focus { border-color: var(--ink); }
  .ad-ta { width: 100%; padding: 12px 14px; resize: vertical; }
  .ad-err { color: var(--bad); font-family: var(--font-mono); font-size: 12px; min-height: 16px; }
  .ad-ok { color: var(--good); }
  .ad-file { font-size: 13px; color: var(--ink); }

  .ad-who { display: flex; flex-direction: column; gap: 2px; }
  .ad-who b { font-weight: 600; }
  .ad-who span { color: var(--ink-4); font-size: 12px; font-family: var(--font-mono); }
  .ad-about { color: var(--ink-2); font-size: 13px; max-width: 42ch; }

  .ad-gulist { max-height: 230px; overflow: auto; border: 1px solid var(--line); border-radius: 12px; margin-top: 8px; }
  .ad-gurow { display: flex; align-items: center; gap: 10px; padding: 9px 12px; border-bottom: 1px solid var(--line); cursor: pointer; }
  .ad-gurow input { width: 16px; height: 16px; flex: none; }
`;

/* ---------- shared helpers (ported verbatim from admin.js) ---------- */
/* eslint-disable @typescript-eslint/no-explicit-any */
const lvl = (xp?: number | null) => Math.floor(Math.sqrt((xp || 0) / 50)) + 1;
const fdate = (d?: string | null) => { try { return d ? new Date(d).toLocaleDateString() : "—"; } catch { return "—"; } };
const fmtLen = (s?: number | null) => { const n = Math.max(0, Math.round(s || 0)); const m = Math.floor(n / 60); return n ? m + ":" + String(n % 60).padStart(2, "0") : "?"; };
const planLabel = (p?: string | null) => (p === "vip" ? "VIP" : p === "ultra" ? "Ultra" : p === "pro" ? "Pro" : p === "standard" ? "Standard" : "Free");
const planMins = (p?: string | null) => (p === "vip" ? 75 : p === "ultra" ? 50 : p === "pro" ? 35 : p === "standard" ? 15 : 8);

/* The two arguments stay in every admin_* signature so the 27 server functions
   did not have to change; they are ignored on the server. */
async function rpc<T = any>(fn: string, extra?: Record<string, unknown>): Promise<{ data: T | null; error: any }> {
  const { data, error } = await supabase().rpc(fn, { p_email: "", p_pass: "", ...(extra || {}) });
  return { data: (data as T) ?? null, error };
}
async function signedIn(): Promise<boolean> {
  try { const { data } = await supabase().auth.getSession(); return !!data.session; } catch { return false; }
}

interface AdminUser {
  user_id: string; name?: string | null; email?: string | null; xp?: number | null;
  plan?: string | null; pro?: boolean | null; banned?: boolean | null;
  speaking?: boolean | null; speaking_minutes?: number | null;
  article?: boolean | null; flamona?: boolean | null;
  plan_expires_at?: string | null; created_at?: string | null;
}
interface AdminDevice { id: string; user_count?: number | null; banned?: boolean | null; created_at?: string | null }
interface Announcement { id: string | number; title?: string | null; body?: string | null; created_at?: string | null }
interface AdminArticle { id: string; title?: string | null; cat?: string | null; level?: string | null; mins?: number | null; excerpt?: string | null; body?: [string, string][] | null }
interface TeacherReq {
  user_id: string; name?: string | null; surname?: string | null; email?: string | null; about?: string | null;
  teach_focus?: string | null; teach_levels?: string | null; teach_where?: string | null; classes?: number | null;
  status?: string | null; requested_at?: string | null;
}
interface LsVid {
  id: string; title?: string | null; kind?: string | null; source?: string | null; level?: string | null;
  duration_secs?: number | null; transcript_status?: string | null; transcript_error?: string | null;
}

type TabId = "users" | "notify" | "gifts" | "teachers" | "devices" | "articles" | "listening" | "lamp" | "usage";

/* ====================================================================== */

export default function AdminPage() {
  const v = useVocab();
  if (!v.ready) {
    return <main className="wrap py-8 lg:py-10"><div className="min-h-[50vh] grid place-items-center label">Loading…</div></main>;
  }
  if (!v.isOwner()) {
    return (
      <main className="wrap py-8 lg:py-10">
        <div className="min-h-[50vh] grid place-items-center text-center">
          <div>
            <div className="eyebrow justify-center"><span className="rule" />Restricted</div>
            <h1 className="mt-3 font-display text-[clamp(26px,4vw,38px)] font-semibold tracking-tightest leading-none">Owner only</h1>
            <p className="mt-3 text-sm text-ink-3 max-w-[40ch]">This panel opens only for accounts marked as owners. Nothing here is available to your account.</p>
          </div>
        </div>
      </main>
    );
  }
  return <Panel />;
}

function Panel() {
  const [tab, setTab] = useState<TabId>("users");

  /* users / devices / teacher requests live here: the stat row and the
     teachers badge need them, and gifts hand-picking reuses the user list. */
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [usersErr, setUsersErr] = useState(false);
  const [devices, setDevices] = useState<AdminDevice[] | null>(null);
  const [devErr, setDevErr] = useState(false);
  const [treqs, setTreqs] = useState<TeacherReq[] | null>(null);
  const [trErr, setTrErr] = useState(false);

  const loadUsers = useCallback(async () => {
    try {
      const { data, error } = await rpc<AdminUser[]>("admin_users");
      if (error) throw error;
      setUsers(data || []); setUsersErr(false);
    } catch { setUsersErr(true); setUsers([]); }
  }, []);
  const loadDevices = useCallback(async () => {
    try {
      const { data, error } = await rpc<AdminDevice[]>("admin_devices");
      if (error) throw error;
      setDevices(data || []); setDevErr(false);
    } catch { setDevErr(true); setDevices([]); }
  }, []);
  const loadTeacherReqs = useCallback(async () => {
    try {
      const { data, error } = await rpc<TeacherReq[]>("admin_teacher_requests");
      if (error) throw error;
      setTreqs(Array.isArray(data) ? data : []); setTrErr(false);
    } catch { setTrErr(true); setTreqs([]); }
  }, []);

  useEffect(() => { loadUsers(); loadDevices(); loadTeacherReqs(); }, [loadUsers, loadDevices, loadTeacherReqs]);

  const uList = users || [];
  const stPro = uList.filter((u) => (u.plan && u.plan !== "free") || u.pro).length;
  const stBanned = uList.filter((u) => u.banned).length;
  const pending = (treqs || []).filter((r) => r.status === "pending").length;

  const tabs: { id: TabId; ic: string; label: string }[] = [
    { id: "users", ic: "◍", label: "Users" },
    { id: "notify", ic: "✉", label: "Announcements" },
    { id: "gifts", ic: "❖", label: "Gifts" },
    { id: "teachers", ic: "◈", label: "Teachers" },
    { id: "devices", ic: "▢", label: "Devices" },
    { id: "articles", ic: "▤", label: "Articles" },
    { id: "listening", ic: "▶", label: "Listening" },
    { id: "lamp", ic: "☼", label: "The Lamp" },
    { id: "usage", ic: "◔", label: "Usage" },
  ];

  return (
    <main className="wrap py-8 lg:py-10" style={{ "--w": "1280px" } as React.CSSProperties}>
      <style>{CSS}</style>
      <div className="eyebrow"><span className="rule" />Owner console</div>
      <h1 className="mt-3 mb-7 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">Admin</h1>

      <nav className="ad-tabs" aria-label="Admin sections">
        {tabs.map((t) => (
          <button key={t.id} type="button" className={"ad-tab" + (tab === t.id ? " active" : "")} onClick={() => setTab(t.id)}>
            <span className="ic">{t.ic}</span> {t.label}
            {t.id === "teachers" && pending > 0 && <span className="ad-count">{pending}</span>}
          </button>
        ))}
      </nav>

      <div className="ad-stats">
        <div className="ad-stat"><b>{uList.length}</b><span>Users</span></div>
        <div className="ad-stat"><b>{stPro}</b><span>Premium</span></div>
        <div className="ad-stat"><b>{stBanned}</b><span>Suspended</span></div>
        <div className="ad-stat"><b>{(devices || []).length}</b><span>Devices</span></div>
      </div>

      {/* All sections stay mounted (legacy toggled .hide) so form drafts and
          gift selections survive tab switches. */}
      <div hidden={tab !== "users"}><UsersSection users={users} err={usersErr} reload={loadUsers} /></div>
      <div hidden={tab !== "notify"}><NotifySection active={tab === "notify"} /></div>
      <div hidden={tab !== "gifts"}><GiftsSection users={uList} /></div>
      <div hidden={tab !== "teachers"}><TeachersSection active={tab === "teachers"} treqs={treqs} err={trErr} reload={loadTeacherReqs} setTreqs={setTreqs} /></div>
      <div hidden={tab !== "devices"}><DevicesSection devices={devices} err={devErr} reload={loadDevices} /></div>
      <div hidden={tab !== "articles"}><ArticlesSection active={tab === "articles"} /></div>
      <div hidden={tab !== "listening"}><ListeningSection active={tab === "listening"} /></div>
      <div hidden={tab !== "lamp"}><LampSection active={tab === "lamp"} /></div>
      <div hidden={tab !== "usage"}><UsageSection active={tab === "usage"} /></div>
    </main>
  );
}

/* ====================== USERS ====================== */

function UsersSection({ users, err, reload }: { users: AdminUser[] | null; err: boolean; reload: () => Promise<void> }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [busy, setBusy] = useState<string | null>(null); // "<action>:<id>" while an RPC runs

  const act = async (key: string, fn: () => Promise<void>) => {
    setBusy(key);
    try { await fn(); await reload(); }
    catch { alert("Action failed. Please try again."); }
    setBusy(null);
  };
  const setPlan = (u: AdminUser, plan: string) =>
    act("plan:" + u.user_id + ":" + plan, async () => { const { error } = await rpc("admin_set_plan", { p_user: u.user_id, p_plan: plan }); if (error) throw error; });
  const setMinutes = (u: AdminUser, defMins: number | string) => {
    const m = window.prompt("Weekly speaking minutes for this user:", String(defMins || "35"));
    if (m === null) return;
    act("min:" + u.user_id, async () => {
      const { error } = await rpc("admin_set_speaking_access", { p_user: u.user_id, p_val: true, p_minutes: Math.max(0, parseInt(m, 10) || 0) });
      if (error) throw error;
    });
  };
  const setBan = (u: AdminUser) =>
    act("ban:" + u.user_id, async () => { const { error } = await rpc("admin_set_banned", { p_user: u.user_id, p_val: !u.banned }); if (error) throw error; });

  const query = q.toLowerCase().trim();
  const rows = (users || []).filter((u) => !query || (u.name || "").toLowerCase().includes(query) || (u.email || "").toLowerCase().includes(query));
  rows.sort((a, b) => {
    if (sort === "level") return (b.xp || 0) - (a.xp || 0);
    if (sort === "name") return (a.name || "").localeCompare(b.name || "");
    if (sort === "plan") { const rk = (p?: string | null) => (p === "vip" ? 4 : p === "ultra" ? 3 : p === "pro" ? 2 : p === "standard" ? 1 : 0); return rk(b.plan) - rk(a.plan); }
    if (sort === "old") return +new Date(a.created_at || 0) - +new Date(b.created_at || 0);
    return +new Date(b.created_at || 0) - +new Date(a.created_at || 0);
  });

  return (
    <div>
      <div className="ad-head">Users</div>
      <div className="ad-tools">
        <input className="ad-search" placeholder="Search by name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className="ad-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">Newest first</option>
          <option value="old">Oldest first</option>
          <option value="level">Highest level</option>
          <option value="plan">Premium first</option>
          <option value="name">Name (A–Z)</option>
        </select>
      </div>
      <div className="ad-tblwrap">
        <table>
          <thead><tr><th>User</th><th>Level</th><th>Plan</th><th>Status</th><th>Access</th><th>Joined</th><th>Actions</th></tr></thead>
          <tbody>
            {users === null && <tr><td colSpan={7} className="ad-empty">Loading…</td></tr>}
            {users !== null && err && <tr><td colSpan={7} className="ad-empty">Could not load users.</td></tr>}
            {users !== null && !err && rows.length === 0 && <tr><td colSpan={7} className="ad-empty">No users.</td></tr>}
            {users !== null && !err && rows.map((u) => {
              const plan = u.plan || (u.pro ? "pro" : "free");
              const mins = u.speaking ? (u.speaking_minutes || planMins(plan)) : 0;
              const access: string[] = [];
              if (u.speaking) access.push("Speaking" + (mins ? " " + mins + "m/wk" : ""));
              if (u.article) access.push("Articles");
              if (u.flamona) access.push("AI");
              let expTxt: React.ReactNode = null;
              if (plan !== "free" && u.plan_expires_at) {
                const dLeft = Math.ceil((+new Date(u.plan_expires_at) - Date.now()) / 86400000);
                expTxt = <div className="ad-em" style={{ marginTop: 3 }}>{dLeft > 0 ? dLeft + " days left · " + fdate(u.plan_expires_at) : "Expired"}</div>;
              }
              const pb = (val: string, txt: string) => (
                <button key={val} type="button" className={"ad-mini" + (plan === val ? " cur" : "")} disabled={plan === val || busy === "plan:" + u.user_id + ":" + val} onClick={() => setPlan(u, val)}>{txt}</button>
              );
              return (
                <tr key={u.user_id}>
                  <td><div className="ad-nm">{u.name || "Learner"}</div><div className="ad-em">{u.email}</div></td>
                  <td>Lv {lvl(u.xp)}</td>
                  <td>{plan !== "free" ? <><span className="ad-pill on">{planLabel(plan)}</span>{expTxt}</> : <span className="ad-pill">Free</span>}</td>
                  <td>{u.banned ? <span className="ad-pill ban">Suspended</span> : <span className="ad-pill">Active</span>}</td>
                  <td>{access.length ? <span className="ad-pill on">{access.join(" · ")}</span> : <span className="ad-pill">—</span>}</td>
                  <td>{fdate(u.created_at)}</td>
                  <td>
                    <div className="ad-act">
                      {pb("free", "Free")}{pb("standard", "Standard")}{pb("pro", "Pro")}{pb("ultra", "Ultra")}
                      {u.speaking && <button type="button" className="ad-mini" disabled={busy === "min:" + u.user_id} onClick={() => setMinutes(u, u.speaking_minutes || planMins(plan) || "")}>Minutes</button>}
                      <button type="button" className="ad-mini danger" disabled={busy === "ban:" + u.user_id} onClick={() => setBan(u)}>{u.banned ? "Unsuspend" : "Suspend"}</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ====================== ANNOUNCEMENTS ====================== */

function NotifySection({ active }: { active: boolean }) {
  const [rows, setRows] = useState<Announcement[] | null>(null);
  const [err, setErr] = useState(false);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState("");
  const [posting, setPosting] = useState(false);

  const load = useCallback(async () => {
    setRows(null); setErr(false);
    try {
      const { data, error } = await rpc<Announcement[]>("admin_announcements");
      if (error) throw error;
      setRows(data || []);
    } catch { setErr(true); setRows([]); }
  }, []);
  useEffect(() => { if (active) load(); }, [active, load]);

  const post = async () => {
    setMsg("");
    if (!title.trim()) { setMsg("Enter a title."); return; }
    setPosting(true);
    try {
      const { error } = await rpc("admin_post_announcement", { p_title: title.trim(), p_body: body.trim() });
      if (error) throw error;
      setTitle(""); setBody(""); await load();
    } catch { setMsg("Failed to post."); }
    setPosting(false);
  };
  const del = async (id: Announcement["id"]) => {
    if (!window.confirm("Delete this announcement?")) return;
    try { const { error } = await rpc("admin_delete_announcement", { p_id: id }); if (error) throw error; await load(); }
    catch { alert("Action failed. Please try again."); }
  };

  return (
    <div>
      <div className="ad-head">Announcements</div>
      <div className="ad-card">
        <div className="ad-fld"><label>Title</label><input className="ad-inp" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Announcement title" autoComplete="off" /></div>
        <div className="ad-fld"><label>Message</label><textarea className="ad-ta" rows={3} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write a message to all users…" /></div>
        <button type="button" className="btn btn-primary" disabled={posting} onClick={post}>{posting ? "Posting…" : "Post to all users"}</button>
        <span className="ad-err" style={{ marginLeft: 12 }}>{msg}</span>
      </div>
      <div className="ad-tblwrap">
        <table>
          <thead><tr><th>Title</th><th>Message</th><th>Posted</th><th>Actions</th></tr></thead>
          <tbody>
            {rows === null && <tr><td colSpan={4} className="ad-empty">Loading…</td></tr>}
            {rows !== null && err && <tr><td colSpan={4} className="ad-empty">Could not load.</td></tr>}
            {rows !== null && !err && rows.length === 0 && <tr><td colSpan={4} className="ad-empty">No announcements yet.</td></tr>}
            {rows !== null && !err && rows.map((a) => (
              <tr key={String(a.id)}>
                <td><b>{a.title}</b></td>
                <td><span className="ad-em" style={{ whiteSpace: "normal" }}>{(a.body || "").slice(0, 120)}</span></td>
                <td>{fdate(a.created_at)}</td>
                <td><div className="ad-act"><button type="button" className="ad-mini danger" onClick={() => del(a.id)}>Delete</button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ====================== GIFTS (+ plan & speaking minutes by email) ====================== */

function GiftsSection({ users }: { users: AdminUser[] }) {
  const [mode, setMode] = useState<"random" | "select">("random");
  const [count, setCount] = useState("10");
  const [search, setSearch] = useState("");
  const [sel, setSel] = useState<Record<string, true>>({});
  const [type, setType] = useState("xp");
  const [amount, setAmount] = useState("500");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<{ text: string; ok?: boolean }>({ text: "" });
  const [sending, setSending] = useState(false);

  /* plan & minutes by email */
  const [pmEmail, setPmEmail] = useState("");
  const [pmPlan, setPmPlan] = useState("free");
  const [pmMinutes, setPmMinutes] = useState("30");
  const [pmStatus, setPmStatus] = useState<{ text: string; ok?: boolean }>({ text: "" });
  const [pmBusy, setPmBusy] = useState(false);

  const q = search.toLowerCase().trim();
  const list = users.filter((u) => !q || (u.name || "").toLowerCase().includes(q) || (u.email || "").toLowerCase().includes(q)).slice(0, 200);
  const nSel = Object.keys(sel).length;

  const toggle = (id: string, on: boolean) => setSel((s) => { const n = { ...s }; if (on) n[id] = true; else delete n[id]; return n; });

  const send = async () => {
    setStatus({ text: "" });
    const amt = type === "xp" ? Math.max(0, parseInt(amount, 10) || 0) : 0;
    const payload: Record<string, unknown> = { p_type: type, p_amount: amt, p_message: message.trim(), p_user_ids: null, p_random_count: 0 };
    if (mode === "select") {
      const ids = Object.keys(sel);
      if (!ids.length) { setStatus({ text: "Pick at least one user." }); return; }
      payload.p_user_ids = ids;
    } else {
      const c = Math.max(1, parseInt(count, 10) || 0);
      if (!c) { setStatus({ text: "Enter how many random users." }); return; }
      payload.p_random_count = c;
    }
    if (type === "xp" && !amt) { setStatus({ text: "Enter an XP amount." }); return; }
    setSending(true);
    try {
      const { data, error } = await rpc<any>("admin_send_gift", payload);
      if (error) throw error;
      const sent = (data && data.sent) || 0;
      setStatus({ text: "Sent to " + sent + " user" + (sent === 1 ? "" : "s") + " ✓", ok: true });
      setMessage(""); setSel({});
    } catch { setStatus({ text: "Failed to send. Try again." }); }
    setSending(false);
  };

  const pmSetPlan = async () => {
    setPmStatus({ text: "" });
    const email = pmEmail.trim();
    if (!email) { setPmStatus({ text: "Enter a user email." }); return; }
    setPmBusy(true);
    try {
      const { data, error } = await rpc<any>("admin_set_plan", { p_target: email, p_plan: pmPlan });
      if (error) throw error;
      if (data && data.ok) setPmStatus({ text: "Plan set to " + pmPlan + ".", ok: true });
      else setPmStatus({ text: (data && data.error) || "Failed." });
    } catch (e: any) { setPmStatus({ text: "Failed. " + (e?.message || "") }); }
    setPmBusy(false);
  };
  const pmAddMin = async () => {
    setPmStatus({ text: "" });
    const email = pmEmail.trim();
    const mins = Math.max(0, parseInt(pmMinutes, 10) || 0);
    if (!email) { setPmStatus({ text: "Enter a user email." }); return; }
    if (!mins) { setPmStatus({ text: "Enter minutes." }); return; }
    setPmBusy(true);
    try {
      const { data, error } = await rpc<any>("admin_add_speaking_minutes", { p_target: email, p_minutes: mins });
      if (error) throw error;
      if (data && data.ok) setPmStatus({ text: "Added " + mins + " min. Extra balance: " + Math.round((data.extra_seconds || 0) / 60) + " min.", ok: true });
      else setPmStatus({ text: (data && data.error) || "Failed." });
    } catch (e: any) { setPmStatus({ text: "Failed. " + (e?.message || "") }); }
    setPmBusy(false);
  };

  return (
    <div>
      <div className="ad-head">Send a gift</div>
      <div className="ad-card" style={{ maxWidth: 620 }}>
        <div className="ad-fld"><label>Recipients</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className={"ad-mini" + (mode === "random" ? " cur" : "")} onClick={() => setMode("random")}>Random users</button>
            <button type="button" className={"ad-mini" + (mode === "select" ? " cur" : "")} onClick={() => setMode("select")}>Hand-pick users</button>
          </div>
        </div>
        {mode === "random" && (
          <div className="ad-fld"><label>How many random users?</label>
            <input className="ad-inp" style={{ width: 140 }} type="number" min={1} max={500} value={count} onChange={(e) => setCount(e.target.value)} />
          </div>
        )}
        {mode === "select" && (
          <div className="ad-fld"><label>Choose users</label>
            <input className="ad-inp" placeholder="Search by name or email…" autoComplete="off" value={search} onChange={(e) => setSearch(e.target.value)} />
            <div className="ad-gulist">
              {list.length === 0 && <div className="ad-empty" style={{ padding: 18 }}>No users.</div>}
              {list.map((u) => (
                <label key={u.user_id} className="ad-gurow">
                  <input type="checkbox" checked={!!sel[u.user_id]} onChange={(e) => toggle(u.user_id, e.target.checked)} />
                  <span><span className="ad-nm" style={{ fontSize: 13.5 }}>{u.name || "Learner"}</span> <span className="ad-em">{u.email}</span></span>
                </label>
              ))}
            </div>
            <div className="ad-em" style={{ marginTop: 6 }}>{nSel} selected</div>
          </div>
        )}
        <div className="ad-fld"><label>Gift type</label>
          <select className="ad-sel" style={{ width: 220 }} value={type} onChange={(e) => setType(e.target.value)}>
            <option value="xp">XP points</option>
            <option value="ultra">Ultra plan</option>
          </select>
        </div>
        {type === "xp" && (
          <div className="ad-fld"><label>XP amount</label>
            <input className="ad-inp" style={{ width: 160 }} type="number" min={0} max={100000} value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
        )}
        <div className="ad-fld"><label>Message (optional)</label>
          <textarea className="ad-ta" rows={3} placeholder="A note to attach to the gift…" value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
        <button type="button" className="btn btn-primary" disabled={sending} onClick={send}>{sending ? "Sending…" : "Send gift"}</button>
        <span className={"ad-err" + (status.ok ? " ad-ok" : "")} style={{ marginLeft: 12 }}>{status.text}</span>
      </div>

      <div className="ad-head" style={{ marginTop: 26 }}>Plan &amp; Speaking minutes</div>
      <div style={{ maxWidth: 620 }}>
        <div className="ad-fld"><label>User email</label>
          <input className="ad-inp" placeholder="user@email.com" autoComplete="off" value={pmEmail} onChange={(e) => setPmEmail(e.target.value)} />
        </div>
        <div className="ad-fld"><label>Set plan</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <select className="ad-sel" style={{ width: 180 }} value={pmPlan} onChange={(e) => setPmPlan(e.target.value)}>
              <option value="free">Free</option><option value="standard">Standard</option><option value="pro">Pro</option><option value="ultra">Ultra</option><option value="vip">VIP</option>
            </select>
            <button type="button" className="btn btn-primary" disabled={pmBusy} onClick={pmSetPlan}>Set plan</button>
          </div>
        </div>
        <div className="ad-fld"><label>Add Speaking minutes (extra)</label>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
            <input className="ad-inp" style={{ width: 140 }} type="number" min={1} max={1000} value={pmMinutes} onChange={(e) => setPmMinutes(e.target.value)} />
            <button type="button" className="btn btn-primary" disabled={pmBusy} onClick={pmAddMin}>Add minutes</button>
          </div>
        </div>
        <span className={"ad-err" + (pmStatus.ok ? " ad-ok" : "")}>{pmStatus.text}</span>
      </div>
    </div>
  );
}

/* ====================== TEACHERS ====================== */

function TeachersSection({ active, treqs, err, reload, setTreqs }: {
  active: boolean; treqs: TeacherReq[] | null; err: boolean;
  reload: () => Promise<void>; setTreqs: React.Dispatch<React.SetStateAction<TeacherReq[] | null>>;
}) {
  const [busy, setBusy] = useState<string | null>(null);
  useEffect(() => { if (active) reload(); }, [active, reload]);

  const teachLine = (r: TeacherReq) => {
    const bits: string[] = [];
    if (r.teach_focus) bits.push(r.teach_focus);
    if (r.teach_levels) bits.push(r.teach_levels);
    if (r.teach_where) bits.push(r.teach_where);
    if (r.classes) bits.push(r.classes + (r.classes === 1 ? " class" : " classes"));
    return bits.length ? bits.join(" · ") : null;
  };
  const pill = (status?: string | null) => {
    if (status === "approved") return <span className="ad-pill on">Teaching</span>;
    if (status === "rejected") return <span className="ad-pill ban">Turned down</span>;
    return <span className="ad-pill">Waiting</span>;
  };
  const decide = async (userId: string, approve: boolean) => {
    if (!approve && !window.confirm("Take teaching away from this account? Their classes stay, but they cannot open new ones or spend AI books.")) return;
    setBusy(userId);
    try {
      const { data, error } = await rpc<any>("admin_decide_teacher", { p_user: userId, p_approve: approve });
      if (error || !data || data.ok !== true) throw new Error("failed");
      setTreqs((rows) => {
        if (!rows || !rows.some((r) => r.user_id === userId)) { reload(); return rows; }
        return rows.map((r) => (r.user_id === userId ? { ...r, status: data.status } : r));
      });
    } catch { alert("That did not go through. Try again."); }
    setBusy(null);
  };

  return (
    <div>
      <div className="ad-head">Teacher requests</div>
      <p className="ad-note">
        Anyone can tick &ldquo;teacher&rdquo; during onboarding, but nothing happens until you approve it here.
        An approved account can open classes, publish material to them and spend four AI vocabulary books a week.
      </p>
      <div className="ad-tblwrap">
        <table>
          <thead><tr><th>Person</th><th>Teaching</th><th>Asked</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {treqs === null && <tr><td colSpan={5} className="ad-empty">Loading…</td></tr>}
            {treqs !== null && err && <tr><td colSpan={5} className="ad-empty">Could not load the requests.</td></tr>}
            {treqs !== null && !err && treqs.length === 0 && <tr><td colSpan={5} className="ad-empty">Nobody has asked to teach yet.</td></tr>}
            {treqs !== null && !err && treqs.map((r) => {
              const name = [r.name, r.surname].filter(Boolean).join(" ");
              const line = teachLine(r);
              return (
                <tr key={r.user_id}>
                  <td>
                    <span className="ad-who"><b>{name || "Unnamed"}</b><span>{r.email || ""}</span></span>
                    {r.about ? <div className="ad-about">{String(r.about).slice(0, 160)}</div> : null}
                  </td>
                  <td>{line || <span className="ad-empty" style={{ padding: 0 }}>said nothing</span>}</td>
                  <td>{fdate(r.requested_at)}</td>
                  <td>{pill(r.status)}</td>
                  <td>
                    <div className="ad-act">
                      {r.status === "approved" ? (
                        <button type="button" className="ad-mini danger" disabled={busy === r.user_id} onClick={() => decide(r.user_id, false)}>{busy === r.user_id ? "…" : "Withdraw"}</button>
                      ) : (
                        <>
                          <button type="button" className="ad-mini" disabled={busy === r.user_id} onClick={() => decide(r.user_id, true)}>{busy === r.user_id ? "…" : "Approve"}</button>
                          {r.status !== "rejected" && <button type="button" className="ad-mini danger" disabled={busy === r.user_id} onClick={() => decide(r.user_id, false)}>Turn down</button>}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ====================== DEVICES ====================== */

function DevicesSection({ devices, err, reload }: { devices: AdminDevice[] | null; err: boolean; reload: () => Promise<void> }) {
  const [busy, setBusy] = useState<string | null>(null);
  const setDevBan = async (d: AdminDevice) => {
    setBusy(d.id);
    try {
      const { error } = await rpc("admin_set_device_ban", { p_device: d.id, p_val: !d.banned });
      if (error) throw error;
      await reload();
    } catch { alert("Action failed. Please try again."); }
    setBusy(null);
  };
  return (
    <div>
      <div className="ad-head">Devices</div>
      <div className="ad-tblwrap">
        <table>
          <thead><tr><th>Device ID</th><th>Accounts</th><th>Status</th><th>First seen</th><th>Actions</th></tr></thead>
          <tbody>
            {devices === null && <tr><td colSpan={5} className="ad-empty">Loading…</td></tr>}
            {devices !== null && err && <tr><td colSpan={5} className="ad-empty">Could not load devices.</td></tr>}
            {devices !== null && !err && devices.length === 0 && <tr><td colSpan={5} className="ad-empty">No devices yet.</td></tr>}
            {devices !== null && !err && devices.map((d) => (
              <tr key={d.id}>
                <td><span className="ad-em">{(d.id || "").slice(0, 18)}…</span></td>
                <td>{d.user_count || 0} account{d.user_count === 1 ? "" : "s"}</td>
                <td>{d.banned ? <span className="ad-pill ban">Blocked</span> : <span className="ad-pill">OK</span>}</td>
                <td>{fdate(d.created_at)}</td>
                <td><button type="button" className={"ad-mini" + (d.banned ? "" : " danger")} disabled={busy === d.id} onClick={() => setDevBan(d)}>{d.banned ? "Unblock" : "Block"}</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ====================== ARTICLES ====================== */

function bodyToText(body?: [string, string][] | null): string {
  if (!Array.isArray(body)) return "";
  return body.map((b) => {
    const t = b[0], x = b[1] || "";
    if (t === "h2") return "## " + x;
    if (t === "tip") return "> " + x;
    if (t === "img") return "img: " + x;
    return x;
  }).join("\n\n");
}
function textToBody(text: string): [string, string][] {
  const blocks = String(text || "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  return blocks.map((s): [string, string] => {
    if (s.indexOf("## ") === 0) return ["h2", s.slice(3).trim()];
    if (s.indexOf("> ") === 0) return ["tip", s.slice(2).trim()];
    if (/^img:\s*/i.test(s)) return ["img", s.replace(/^img:\s*/i, "").trim()];
    return ["p", s.replace(/\s*\n\s*/g, " ").trim()];
  });
}

function ArticlesSection({ active }: { active: boolean }) {
  const [arts, setArts] = useState<AdminArticle[] | null>(null);
  const [err, setErr] = useState(false);

  /* editor form */
  const [id, setId] = useState("");
  const [title, setTitle] = useState("");
  const [cat, setCat] = useState("");
  const [level, setLevel] = useState("Intermediate");
  const [mins, setMins] = useState("3");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");
  const [msg, setMsg] = useState<{ text: string; ok?: boolean }>({ text: "" });
  const [saving, setSaving] = useState(false);

  /* image upload */
  const [imgFile, setImgFile] = useState<File | null>(null);
  const [imgKey, setImgKey] = useState(0); // resets the file input after upload
  const [imgMsg, setImgMsg] = useState<{ text: string; ok?: boolean }>({ text: "" });
  const [imgBusy, setImgBusy] = useState(false);

  /* Claude API key */
  const [aiKey, setAiKey] = useState("");
  const [aiMsg, setAiMsg] = useState<{ text: string; ok?: boolean }>({ text: "" });
  const [aiBusy, setAiBusy] = useState(false);

  const load = useCallback(async () => {
    setArts(null); setErr(false);
    try {
      const { data, error } = await rpc<AdminArticle[]>("admin_articles_list");
      if (error) throw error;
      setArts(data || []);
    } catch { setErr(true); setArts([]); }
  }, []);
  useEffect(() => { if (active) load(); }, [active, load]);

  const fill = (a: AdminArticle) => {
    setId(a.id || ""); setTitle(a.title || ""); setCat(a.cat || "");
    setLevel(a.level || "Intermediate"); setMins(String(a.mins || 3));
    setExcerpt(a.excerpt || ""); setBody(bodyToText(a.body));
    setMsg({ text: "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const clear = () => { setId(""); setTitle(""); setCat(""); setLevel("Intermediate"); setMins("3"); setExcerpt(""); setBody(""); setMsg({ text: "" }); };

  const save = async () => {
    setMsg({ text: "" });
    const t = title.trim();
    if (!t) { setMsg({ text: "Enter a title." }); return; }
    setSaving(true);
    try {
      const { data, error } = await rpc<any>("admin_article_save", {
        p_id: id.trim(),
        p_cat: cat.trim() || "General",
        p_level: level,
        p_mins: Math.max(1, parseInt(mins, 10) || 3),
        p_title: t,
        p_excerpt: excerpt.trim(),
        p_body: textToBody(body),
        p_sort: 0,
      });
      if (error) throw error;
      if (data && data.ok) { setId(data.id); await load(); setMsg({ text: "Saved.", ok: true }); }
      else setMsg({ text: "Failed to save." });
    } catch (e: any) { setMsg({ text: "Failed. " + (e?.message || "") }); }
    setSaving(false);
  };
  const del = async (aid: string) => {
    if (!window.confirm("Delete this article?")) return;
    try { const { error } = await rpc("admin_article_delete", { p_id: aid }); if (error) throw error; await load(); }
    catch { alert("Action failed. Please try again."); }
  };

  const uploadImage = async () => {
    setImgMsg({ text: "" });
    const f = imgFile;
    if (!f) { setImgMsg({ text: "Choose an image first." }); return; }
    if (f.size > 6000000) { setImgMsg({ text: "Image is too large (max 6 MB)." }); return; }
    if (!(await signedIn())) { setImgMsg({ text: "Not signed in." }); return; }
    setImgBusy(true);
    try {
      const dataB64 = await new Promise<string>((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(String(r.result).split(",")[1] || "");
        r.onerror = rej;
        r.readAsDataURL(f);
      });
      const { data, error } = await invokeEdge<any>("admin_upload", { name: f.name, type: f.type || "image/png", data: dataB64 });
      if (error) throw new Error(error);
      if (data && data.ok && data.url) {
        setBody((prev) => "img: " + data.url + (prev.trim() ? "\n\n" + prev : "\n"));
        setImgMsg({ text: "Uploaded & inserted at the top of the body.", ok: true });
        setImgFile(null); setImgKey((k) => k + 1);
      } else setImgMsg({ text: (data && data.error) || "Upload failed." });
    } catch (e: any) { setImgMsg({ text: "Upload failed. " + (e?.message || "") }); }
    setImgBusy(false);
  };

  const saveKey = async () => {
    setAiMsg({ text: "" });
    const val = aiKey.trim();
    if (!val) { setAiMsg({ text: "Paste your Claude API key." }); return; }
    setAiBusy(true);
    try {
      const { error } = await rpc("admin_set_config", { p_key: "claude_api_key", p_val: val });
      if (error) throw error;
      setAiKey(""); setAiMsg({ text: "Saved securely.", ok: true });
    } catch { setAiMsg({ text: "Failed to save." }); }
    setAiBusy(false);
  };

  return (
    <div>
      <div className="ad-head">Articles</div>

      <div className="ad-card" style={{ padding: "16px 20px", maxWidth: 780 }}>
        <div className="ad-fld" style={{ marginBottom: 0 }}>
          <label>Claude API key — for AI word meanings (stored securely, server-only)</label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <input className="ad-inp" style={{ flex: 1, minWidth: 220, width: "auto" }} type="password" placeholder="sk-ant-…" autoComplete="off" value={aiKey} onChange={(e) => setAiKey(e.target.value)} />
            <button type="button" className="ad-mini" disabled={aiBusy} onClick={saveKey}>{aiBusy ? "Saving…" : "Save key"}</button>
            <span className={"ad-em" + (aiMsg.ok ? " ad-ok" : "")} style={{ whiteSpace: "normal", color: aiMsg.ok ? undefined : aiMsg.text ? "var(--bad)" : undefined }}>{aiMsg.text}</span>
          </div>
        </div>
      </div>

      <div className="ad-card" style={{ maxWidth: 780 }}>
        <div className="ad-fld"><label>Title</label><input className="ad-inp" placeholder="Article title" autoComplete="off" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <div className="ad-fld" style={{ flex: 1, minWidth: 150 }}><label>Topic</label><input className="ad-inp" placeholder="e.g. Science" autoComplete="off" value={cat} onChange={(e) => setCat(e.target.value)} /></div>
          <div className="ad-fld" style={{ flex: 1, minWidth: 150 }}><label>Level</label>
            <select className="ad-sel" style={{ width: "100%" }} value={level} onChange={(e) => setLevel(e.target.value)}>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </div>
          <div className="ad-fld" style={{ width: 120 }}><label>Read (min)</label><input className="ad-inp" type="number" min={1} value={mins} onChange={(e) => setMins(e.target.value)} /></div>
        </div>
        <div className="ad-fld"><label>Short excerpt</label><textarea className="ad-ta" rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} /></div>
        <div className="ad-fld"><label>Body</label>
          <textarea className="ad-ta" rows={12} placeholder="Write the article…" style={{ lineHeight: 1.6 }} value={body} onChange={(e) => setBody(e.target.value)} />
          <div className="ad-em" style={{ marginTop: 6, whiteSpace: "normal", lineHeight: 1.6 }}>
            Blank line = new paragraph · <b>## Heading</b> = section title · <b>&gt; Tip text</b> = tip box · <b>img: https://…</b> = image
          </div>
        </div>
        <div className="ad-fld"><label>Add image (upload from your computer)</label>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <input key={imgKey} type="file" accept="image/*" className="ad-file" onChange={(e) => setImgFile(e.target.files?.[0] || null)} />
            <button type="button" className="ad-mini" disabled={imgBusy} onClick={uploadImage}>{imgBusy ? "Uploading…" : "Upload & insert"}</button>
            <span className="ad-em" style={{ whiteSpace: "normal", color: imgMsg.text ? (imgMsg.ok ? "var(--good)" : "var(--bad)") : undefined }}>{imgMsg.text}</span>
          </div>
          <div className="ad-em" style={{ marginTop: 6 }}>The image is inserted into the Body as an <b>img:</b> line at the top — move that line where you want it.</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          <button type="button" className="btn btn-primary" disabled={saving} onClick={save}>{saving ? "Saving…" : "Save article"}</button>
          <button type="button" className="ad-mini" onClick={clear}>New / clear</button>
          <span className={"ad-err" + (msg.ok ? " ad-ok" : "")}>{msg.text}</span>
        </div>
      </div>

      <div className="ad-tblwrap">
        <table>
          <thead><tr><th>Title</th><th>Topic</th><th>Level</th><th>Min</th><th>Actions</th></tr></thead>
          <tbody>
            {arts === null && <tr><td colSpan={5} className="ad-empty">Loading…</td></tr>}
            {arts !== null && err && <tr><td colSpan={5} className="ad-empty">Could not load articles.</td></tr>}
            {arts !== null && !err && arts.length === 0 && <tr><td colSpan={5} className="ad-empty">No articles yet.</td></tr>}
            {arts !== null && !err && arts.map((a) => (
              <tr key={a.id}>
                <td><b>{a.title}</b><div className="ad-em">{a.id}</div></td>
                <td>{a.cat}</td>
                <td>{a.level}</td>
                <td>{a.mins || 0}</td>
                <td><div className="ad-act">
                  <button type="button" className="ad-mini" onClick={() => fill(a)}>Edit</button>
                  <button type="button" className="ad-mini danger" onClick={() => del(a.id)}>Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ====================== LISTENING ====================== */

function mediaDuration(file: File): Promise<number> {
  return new Promise((res) => {
    try {
      const v = document.createElement("video"); /* reads audio metadata too */
      v.preload = "metadata";
      v.onloadedmetadata = () => { const d = v.duration; URL.revokeObjectURL(v.src); res(isFinite(d) ? Math.round(d) : 0); };
      v.onerror = () => { URL.revokeObjectURL(v.src); res(0); };
      v.src = URL.createObjectURL(file);
    } catch { res(0); }
  });
}

function ListeningSection({ active }: { active: boolean }) {
  const [vids, setVids] = useState<LsVid[] | null>(null);
  const [err, setErr] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  /* YouTube add */
  const [ytUrl, setYtUrl] = useState("");
  const [ytLevel, setYtLevel] = useState("Intermediate");
  const [ytMsg, setYtMsg] = useState<{ text: string; ok?: boolean }>({ text: "" });
  const [ytBusy, setYtBusy] = useState(false);

  /* video upload */
  const [upTitle, setUpTitle] = useState("");
  const [upLevel, setUpLevel] = useState("Intermediate");
  const [upFile, setUpFile] = useState<File | null>(null);
  const [upKey, setUpKey] = useState(0);
  const [upMsg, setUpMsg] = useState<{ text: string; ok?: boolean }>({ text: "" });
  const [upBusy, setUpBusy] = useState(false);

  /* audio upload (Transcript / dictation section, Easy/Middle/Hard) */
  const [auTitle, setAuTitle] = useState("");
  const [auLevel, setAuLevel] = useState("Middle");
  const [auFile, setAuFile] = useState<File | null>(null);
  const [auKey, setAuKey] = useState(0);
  const [auMsg, setAuMsg] = useState<{ text: string; ok?: boolean }>({ text: "" });
  const [auBusy, setAuBusy] = useState(false);

  const load = useCallback(async () => {
    setVids(null); setErr(false);
    const d = await lsApi("admin_list");
    if (!d.ok) { setErr(true); setVids([]); return; }
    setVids((d.items as LsVid[]) || []);
  }, []);
  useEffect(() => { if (active) load(); }, [active, load]);

  const trPill = (v: LsVid) => {
    if (v.transcript_status === "ready") return <span className="ad-pill on">Ready</span>;
    if (v.transcript_status === "pending") return <span className="ad-pill">Building…</span>;
    if (v.transcript_status === "failed") return <span className="ad-pill ban" title={v.transcript_error || ""}>Failed</span>;
    return <span className="ad-pill">None</span>;
  };

  const addYoutube = async () => {
    setYtMsg({ text: "" });
    const url = ytUrl.trim();
    if (!url) { setYtMsg({ text: "Paste a YouTube link first." }); return; }
    setYtBusy(true);
    const d = await lsApi("admin_add_youtube", { url, level: ytLevel });
    if (d.ok) { setYtUrl(""); setYtMsg({ text: "Added. The transcript is building in the background.", ok: true }); load(); }
    else setYtMsg({ text: d.message || d.error || "Could not add that video." });
    setYtBusy(false);
  };

  const doUpload = async (
    f: File | null, title: string, level: string, kind: "video" | "audio",
    setMsg2: (m: { text: string; ok?: boolean }) => void, setB: (b: boolean) => void, clearForm: () => void
  ) => {
    setMsg2({ text: "" });
    if (!f) { setMsg2({ text: kind === "audio" ? "Choose an audio file first." : "Choose a file first." }); return; }
    if (!title.trim()) { setMsg2({ text: "Enter a title." }); return; }
    setB(true);
    try {
      const sig = await lsApi("admin_upload_url", { filename: f.name });
      if (!sig.ok) throw new Error(sig.detail || sig.error || "sign failed");
      const up = await supabase().storage.from("listening-videos")
        .uploadToSignedUrl(sig.path, sig.token, f, { contentType: f.type || (kind === "audio" ? "audio/mpeg" : "video/mp4") });
      if (up.error) throw new Error(up.error.message || "upload failed");
      const dur = await mediaDuration(f);
      const extra: Record<string, unknown> = { path: sig.path, title: title.trim(), level, duration_secs: dur };
      if (kind === "audio") extra.kind = "audio";
      const reg = await lsApi("admin_register_upload", extra);
      if (!reg.ok) throw new Error(reg.error || "register failed");
      setMsg2({ text: "Uploaded. Generating the transcript now…", ok: true });
      clearForm();
      load();
      lsApi("admin_transcribe", { id: reg.item.id }).then(() => load());
    } catch (e: any) { setMsg2({ text: "Failed. " + (e?.message || e) }); }
    setB(false);
  };

  const delVid = async (id: string) => {
    if (!window.confirm("Delete this video (and its transcript, notes and progress)?")) return;
    setBusy("del:" + id);
    await lsApi("admin_delete", { id });
    setBusy(null);
    load();
  };
  const transcribe = async (id: string) => {
    setBusy("tr:" + id);
    const r = await lsApi("admin_transcribe", { id });
    if (!r.ok) alert("Transcript failed: " + (r.detail || r.error || "unknown error"));
    setBusy(null);
    load();
  };

  return (
    <div>
      <div className="ad-head">Listening videos</div>

      <div className="ad-card" style={{ maxWidth: 780 }}>
        <div className="ad-fld"><label>Add from YouTube</label>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            <input className="ad-inp" style={{ flex: 1, minWidth: 240, width: "auto" }} placeholder="https://www.youtube.com/watch?v=…" autoComplete="off" value={ytUrl} onChange={(e) => setYtUrl(e.target.value)} />
            <select className="ad-sel" value={ytLevel} onChange={(e) => setYtLevel(e.target.value)}>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
            <button type="button" className="btn btn-primary" disabled={ytBusy} onClick={addYoutube}>{ytBusy ? "Adding…" : "Add video"}</button>
          </div>
          <div className="ad-em" style={{ marginTop: 6, whiteSpace: "normal" }}>The title is read from YouTube automatically. The time-synced transcript is built from the video&rsquo;s captions in the background.</div>
          <span className={"ad-err" + (ytMsg.ok ? " ad-ok" : "")} style={{ display: "block", marginTop: 6 }}>{ytMsg.text}</span>
        </div>
      </div>

      <div className="ad-card" style={{ maxWidth: 780 }}>
        <div className="ad-fld"><label>Upload a video file</label>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
            <input className="ad-inp" style={{ flex: 1, minWidth: 200, width: "auto" }} placeholder="Video title" autoComplete="off" value={upTitle} onChange={(e) => setUpTitle(e.target.value)} />
            <select className="ad-sel" value={upLevel} onChange={(e) => setUpLevel(e.target.value)}>
              <option>Beginner</option><option>Intermediate</option><option>Advanced</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <input key={upKey} type="file" accept="video/mp4,video/webm,video/quicktime,audio/mpeg,audio/mp4,audio/wav" className="ad-file" onChange={(e) => setUpFile(e.target.files?.[0] || null)} />
            <button type="button" className="btn btn-primary" disabled={upBusy}
              onClick={() => doUpload(upFile, upTitle, upLevel, "video", setUpMsg, setUpBusy, () => { setUpFile(null); setUpKey((k) => k + 1); setUpTitle(""); })}>
              {upBusy ? "Uploading…" : "Upload"}
            </button>
            <span className="ad-em" style={{ whiteSpace: "normal", color: upMsg.text ? (upMsg.ok ? "var(--good)" : "var(--bad)") : undefined }}>{upMsg.text}</span>
          </div>
          <div className="ad-em" style={{ marginTop: 6, whiteSpace: "normal" }}>MP4 or WebM up to 50 MB works best. After upload the transcript is generated with Google speech-to-text.</div>
        </div>
      </div>

      <div className="ad-card" style={{ maxWidth: 780 }}>
        <div className="ad-fld"><label>Upload an AUDIO (Transcript / dictation section)</label>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBottom: 10 }}>
            <input className="ad-inp" style={{ flex: 1, minWidth: 200, width: "auto" }} placeholder="Audio title" autoComplete="off" value={auTitle} onChange={(e) => setAuTitle(e.target.value)} />
            <select className="ad-sel" value={auLevel} onChange={(e) => setAuLevel(e.target.value)}>
              <option>Easy</option><option>Middle</option><option>Hard</option>
            </select>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <input key={auKey} type="file" accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,.mp3,.m4a,.wav,.ogg" className="ad-file" onChange={(e) => setAuFile(e.target.files?.[0] || null)} />
            <button type="button" className="btn btn-primary" disabled={auBusy}
              onClick={() => doUpload(auFile, auTitle, auLevel, "audio", setAuMsg, setAuBusy, () => { setAuFile(null); setAuKey((k) => k + 1); setAuTitle(""); })}>
              {auBusy ? "Uploading…" : "Upload audio"}
            </button>
            <span className="ad-em" style={{ whiteSpace: "normal", color: auMsg.text ? (auMsg.ok ? "var(--good)" : "var(--bad)") : undefined }}>{auMsg.text}</span>
          </div>
          <div className="ad-em" style={{ marginTop: 6, whiteSpace: "normal" }}>MP3 / M4A / WAV up to ~50 MB, ideally around 5 minutes. It appears only in the Transcript (dictation) section with Easy / Middle / Hard levels. The transcript is generated with speech-to-text after upload.</div>
        </div>
      </div>

      <div className="ad-tblwrap">
        <table>
          <thead><tr><th>Title</th><th>Source</th><th>Level</th><th>Length</th><th>Transcript</th><th>Actions</th></tr></thead>
          <tbody>
            {vids === null && <tr><td colSpan={6} className="ad-empty">Loading…</td></tr>}
            {vids !== null && err && <tr><td colSpan={6} className="ad-empty">Could not load videos.</td></tr>}
            {vids !== null && !err && vids.length === 0 && <tr><td colSpan={6} className="ad-empty">No videos yet. Add one above.</td></tr>}
            {vids !== null && !err && vids.map((v) => (
              <tr key={v.id}>
                <td style={{ maxWidth: 280 }}><b>{v.title}</b></td>
                <td>{v.kind === "audio" ? "Audio" : v.source === "youtube" ? "YouTube" : "Upload"}</td>
                <td>{v.level || ""}</td>
                <td>{fmtLen(v.duration_secs)}</td>
                <td>{trPill(v)}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <div className="ad-act">
                    {v.transcript_status !== "ready" && v.transcript_status !== "pending" && (
                      <button type="button" className="ad-mini" disabled={busy === "tr:" + v.id} onClick={() => transcribe(v.id)}>{busy === "tr:" + v.id ? "Working…" : "Generate transcript"}</button>
                    )}
                    <button type="button" className="ad-mini danger" disabled={busy === "del:" + v.id} onClick={() => delVid(v.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
