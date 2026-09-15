"use client";
/* The Lamp — the editor's desk.
   The whole queue in one table: what has gone out, what goes out tomorrow,
   and how many mornings of runway are left. An issue is written as JSON so
   that its three levels stay together in one place; the form checks the
   lengths and headings before it will let anything save. */
import { useCallback, useEffect, useMemo, useState } from "react";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import { LAMP_LEVELS, CAT_LABEL, type LampLevel } from "@/lib/lamp";

interface Row {
  id: number; slug: string; publish_at: string; cat: string; kicker: string | null;
  hero: string | null;
  title: Record<string, string>; excerpt: Record<string, string>;
  body: Record<string, [string, string][]>; mins: Record<string, number>;
  words: { w: string; uz: string; en: string }[];
  uz_note: string | null; draft: boolean;
}

const BLANK = {
  slug: "", cat: "culture", kicker: "", hero: null, uz_note: "", draft: false,
  title: { a2: "", b1: "", b2: "" },
  excerpt: { a2: "", b1: "", b2: "" },
  mins: { a2: 2, b1: 3, b2: 4 },
  body: { a2: [["p", ""]], b1: [["p", ""]], b2: [["p", ""]] },
  words: [{ w: "", uz: "", en: "" }],
};

/** How many words one level of a piece runs to — the editor's sanity check. */
function countWords(blocks: [string, string][] | undefined): number {
  return (blocks || []).reduce((n, b) => n + (b[1] || "").split(/\s+/).filter(Boolean).length, 0);
}
const BAND: Record<LampLevel, [number, number]> = { a2: [140, 215], b1: [240, 335], b2: [370, 475] };

export default function LampSection({ active }: { active: boolean }) {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [err, setErr] = useState("");
  const [editing, setEditing] = useState<Row | "new" | null>(null);
  const [json, setJson] = useState("");
  const [when, setWhen] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(async () => {
    if (!hasSupabase) { setErr("No database"); return; }
    try {
      const { data, error } = await supabase()
        .from("lamp_issues")
        .select("id,slug,publish_at,cat,kicker,hero,title,excerpt,body,mins,words,uz_note,draft")
        .order("publish_at", { ascending: false });
      if (error) { setErr(error.message); return; }
      setRows((data || []) as Row[]); setErr("");
    } catch (e) { setErr(String(e)); }
  }, []);

  useEffect(() => { if (active) void load(); }, [active, load]);

  const stats = useMemo(() => {
    const now = Date.now();
    const all = rows || [];
    const ahead = all.filter((r) => new Date(r.publish_at).getTime() > now && !r.draft);
    const last = ahead.length ? new Date(Math.max(...ahead.map((r) => new Date(r.publish_at).getTime()))) : null;
    return {
      total: all.length,
      live: all.filter((r) => new Date(r.publish_at).getTime() <= now && !r.draft).length,
      ahead: ahead.length,
      drafts: all.filter((r) => r.draft).length,
      runsOut: last ? last.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—",
    };
  }, [rows]);

  /* the next free morning, so a new issue lands at the end of the queue */
  const nextSlot = useMemo(() => {
    const now = Date.now();
    const times = (rows || []).map((r) => new Date(r.publish_at).getTime());
    const latest = times.length ? Math.max(...times) : now - 86400000;
    const d = new Date(Math.max(latest, now - 86400000) + 86400000);
    /* 08:00 Asia/Tashkent is 03:00 UTC */
    return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 3, 0, 0)).toISOString();
  }, [rows]);

  const open = (r: Row | "new") => {
    setMsg("");
    if (r === "new") {
      setEditing("new");
      setJson(JSON.stringify(BLANK, null, 2));
      setWhen(nextSlot.slice(0, 16));
    } else {
      setEditing(r);
      const rest = { ...r } as Partial<Row>;
      delete rest.id; delete rest.publish_at;
      setJson(JSON.stringify(rest, null, 2));
      setWhen(new Date(r.publish_at).toISOString().slice(0, 16));
    }
  };

  const save = async () => {
    setMsg(""); setBusy(true);
    try {
      let obj: Record<string, unknown>;
      try { obj = JSON.parse(json) as Record<string, unknown>; }
      catch (e) { setMsg("That is not valid JSON: " + String(e)); return; }

      for (const k of ["slug", "cat", "title", "excerpt", "body", "mins"]) {
        if (!obj[k]) { setMsg("Missing field: " + k); return; }
      }
      const bodies = obj.body as Record<string, [string, string][]>;
      for (const l of LAMP_LEVELS) {
        for (const k of ["title", "excerpt", "body", "mins"]) {
          const v = (obj[k] as Record<string, unknown>)?.[l];
          if (v === undefined || v === "") { setMsg(`${k}.${l} is empty`); return; }
        }
        const n = countWords(bodies[l]);
        const [lo, hi] = BAND[l];
        if (n < lo || n > hi) { setMsg(`body.${l} is ${n} words — the band is ${lo}–${hi}`); return; }
        if (!(bodies[l] || []).some((b) => b[0] === "h2")) { setMsg(`body.${l} has no h2 heading`); return; }
      }

      const payload = { ...obj, publish_at: new Date(when).toISOString(), updated_at: new Date().toISOString() };
      const { error } = await supabase().from("lamp_issues").upsert(payload, { onConflict: "slug" });
      if (error) { setMsg(error.message); return; }
      setMsg("Saved."); setEditing(null); await load();
    } finally { setBusy(false); }
  };

  const remove = async (r: Row) => {
    setBusy(true);
    try {
      const { error } = await supabase().from("lamp_issues").delete().eq("id", r.id);
      if (error) setMsg(error.message); else await load();
    } finally { setBusy(false); }
  };

  const shift = async (r: Row, days: number) => {
    const t = new Date(new Date(r.publish_at).getTime() + days * 86400000).toISOString();
    setBusy(true);
    try {
      const { error } = await supabase().from("lamp_issues").update({ publish_at: t }).eq("id", r.id);
      if (error) setMsg(error.message); else await load();
    } finally { setBusy(false); }
  };

  const now = Date.now();

  return (
    <section>
      <style>{`
        .lp-stats { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 18px; }
        .lp-stat { flex: 1 1 120px; border: 1px solid var(--line); border-radius: 13px; padding: 14px 16px; background: var(--paper); }
        .lp-stat b { display: block; font-family: var(--font-display); font-size: 26px; font-weight: 700; line-height: 1; }
        .lp-stat span { display: block; margin-top: 6px; font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
        .lp-warn { border-color: var(--bad); color: var(--bad); }
        .lp-ed { border: 1px solid var(--line-strong); border-radius: 15px; padding: 18px; background: var(--paper-2); margin-bottom: 18px; }
        .lp-ed textarea { width: 100%; min-height: 420px; font-family: var(--font-mono); font-size: 12px; line-height: 1.55;
          border: 1px solid var(--line-strong); border-radius: 11px; padding: 13px; background: var(--paper); color: var(--ink); resize: vertical; }
        .lp-ed .rowf { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; margin-bottom: 11px; }
        .lp-ed input[type=datetime-local] { border: 1px solid var(--line-strong); border-radius: 9px; padding: 8px 11px; background: var(--paper); color: var(--ink); font-family: var(--font-mono); font-size: 13px; }
        .lp-msg { font-family: var(--font-mono); font-size: 12px; margin-top: 10px; color: var(--bad); }
        .lp-msg.ok { color: #3c7a4e; }
        .lp-tbl { width: 100%; border-collapse: collapse; min-width: 720px; }
        .lp-tbl th { text-align: left; font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); padding: 8px 10px; border-bottom: 1px solid var(--line); }
        .lp-tbl td { padding: 10px; border-bottom: 1px solid var(--line); font-size: 13.5px; vertical-align: top; }
        .lp-tbl tr.future td { opacity: .62; }
        .lp-pill { font-family: var(--font-mono); font-size: 9px; letter-spacing: .07em; text-transform: uppercase; border: 1px solid var(--line-strong); border-radius: 100px; padding: 2px 8px; }
        .lp-mini { border: 1px solid var(--line-strong); background: var(--paper); border-radius: 8px; padding: 4px 9px; font-size: 12px; cursor: pointer; margin-right: 5px; color: var(--ink-2); }
        .lp-mini:hover { border-color: var(--ink); color: var(--ink); }
      `}</style>

      <div className="lp-stats">
        <div className="lp-stat"><b>{stats.total}</b><span>Issues</span></div>
        <div className="lp-stat"><b>{stats.live}</b><span>Published</span></div>
        <div className={"lp-stat" + (stats.ahead < 7 ? " lp-warn" : "")}><b>{stats.ahead}</b><span>Mornings left</span></div>
        <div className="lp-stat"><b>{stats.runsOut}</b><span>Queue ends</span></div>
        <div className="lp-stat"><b>{stats.drafts}</b><span>Drafts</span></div>
      </div>

      {stats.ahead < 7 && (
        <p style={{ color: "var(--bad)", fontSize: 13.5, marginBottom: 14 }}>
          Fewer than a week of mornings left. Add issues before the queue runs dry.
        </p>
      )}

      <div style={{ display: "flex", gap: 9, marginBottom: 16, flexWrap: "wrap" }}>
        <button className="btn btn-primary" onClick={() => open("new")}>New issue</button>
        <button className="btn btn-ghost" onClick={() => void load()}>Reload</button>
      </div>

      {editing && (
        <div className="lp-ed">
          <div className="rowf">
            <b style={{ fontFamily: "var(--font-display)", fontSize: 18 }}>
              {editing === "new" ? "New issue" : editing.slug}
            </b>
            <label style={{ marginLeft: "auto", fontSize: 12.5, color: "var(--ink-3)" }}>Goes out</label>
            <input type="datetime-local" value={when} onChange={(e) => setWhen(e.target.value)} />
          </div>
          <textarea value={json} onChange={(e) => setJson(e.target.value)} spellCheck={false} />
          <div className="rowf" style={{ marginTop: 11, marginBottom: 0 }}>
            <button className="btn btn-primary" onClick={() => void save()} disabled={busy}>
              {busy ? "Saving…" : "Save"}
            </button>
            <button className="btn btn-ghost" onClick={() => { setEditing(null); setMsg(""); }}>Cancel</button>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: 11, color: "var(--ink-4)" }}>
              Levels are checked for length and for a heading before saving.
            </span>
          </div>
          {msg && <div className={"lp-msg" + (msg === "Saved." ? " ok" : "")}>{msg}</div>}
        </div>
      )}

      {err && <p style={{ color: "var(--bad)" }}>{err}</p>}

      <div style={{ overflowX: "auto" }}>
        <table className="lp-tbl">
          <thead>
            <tr><th>Goes out</th><th>Title (B1)</th><th>Kind</th><th>Words a2/b1/b2</th><th /></tr>
          </thead>
          <tbody>
            {(rows || []).map((r) => {
              const future = new Date(r.publish_at).getTime() > now;
              return (
                <tr key={r.id} className={future ? "future" : ""}>
                  <td style={{ whiteSpace: "nowrap", fontFamily: "var(--font-mono)", fontSize: 12 }}>
                    {new Date(r.publish_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}
                    <div style={{ color: "var(--ink-4)", fontSize: 10, marginTop: 3 }}>
                      {r.draft ? "draft" : future ? "queued" : "out"}
                    </div>
                  </td>
                  <td>
                    <b style={{ fontFamily: "var(--font-display)", fontSize: 15 }}>{r.title?.b1}</b>
                    <div style={{ color: "var(--ink-4)", fontFamily: "var(--font-mono)", fontSize: 10.5, marginTop: 3 }}>{r.slug}</div>
                  </td>
                  <td><span className="lp-pill">{CAT_LABEL[r.cat] || r.cat}</span></td>
                  <td style={{ fontFamily: "var(--font-mono)", fontSize: 11.5, whiteSpace: "nowrap" }}>
                    {countWords(r.body?.a2)} / {countWords(r.body?.b1)} / {countWords(r.body?.b2)}
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <button className="lp-mini" onClick={() => open(r)}>Edit</button>
                    <button className="lp-mini" onClick={() => void shift(r, -1)} title="A day earlier">&minus;1d</button>
                    <button className="lp-mini" onClick={() => void shift(r, 1)} title="A day later">+1d</button>
                    <button className="lp-mini" onClick={() => void remove(r)} style={{ color: "var(--bad)" }}>Delete</button>
                  </td>
                </tr>
              );
            })}
            {rows && rows.length === 0 && (
              <tr><td colSpan={5} style={{ color: "var(--ink-3)", padding: 20 }}>No issues yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
