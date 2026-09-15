"use client";
/* Admin → Usage.

   ai_usage only ever held a running total per user, per month, per tier — good
   for enforcing a quota, useless for a question like "which model is this
   costing us" or "what happened at nine last night". This reads ai_calls, the
   row-per-request log the chat backend writes: what was asked for, what
   actually answered, tokens in and out, how long it took, and how it ended. */
import React, { useCallback, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";

/* eslint-disable @typescript-eslint/no-explicit-any */

interface Totals {
  calls?: number; tokens?: number; tokens_in?: number; tokens_out?: number;
  users?: number; errors?: number; p50_ms?: number | null; p95_ms?: number | null;
}
interface ByModel { name: string; calls: number; tokens: number; errors: number; p50_ms: number | null }
interface ByDay { day: string; calls: number; tokens: number }
interface TopUser { user_id: string | null; name: string; email: string | null; calls: number; tokens: number }
interface Usage { days: number; totals: Totals; by_model: ByModel[]; by_day: ByDay[]; top_users: TopUser[] }

interface CallRow {
  id: number; at: string; name: string; email: string;
  model: string; served: string | null; tier: string | null; surface: string | null;
  tokens_in: number; tokens_out: number; ms: number | null;
  ok: boolean; stop: string | null; err: string | null;
}

const RANGES = [1, 7, 14, 30] as const;

const fmtN = (n?: number | null) => {
  const v = Math.max(0, Math.round(Number(n) || 0));
  return v >= 1_000_000 ? (v / 1_000_000).toFixed(v < 10_000_000 ? 1 : 0) + "M"
    : v >= 1000 ? (v / 1000).toFixed(v < 10_000 ? 1 : 0) + "K"
    : String(v);
};
const fmtMs = (n?: number | null) => (n == null ? "—" : n >= 1000 ? (n / 1000).toFixed(1) + "s" : Math.round(n) + "ms");
const fmtWhen = (iso: string) => {
  try {
    return new Date(iso).toLocaleString(undefined, {
      day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit",
    });
  } catch { return iso; }
};

export default function UsageSection({ active }: { active: boolean }) {
  const [days, setDays] = useState<number>(7);
  const [usage, setUsage] = useState<Usage | null>(null);
  const [calls, setCalls] = useState<CallRow[] | null>(null);
  const [limit, setLimit] = useState(60);
  const [err, setErr] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async (d: number, lim: number) => {
    setBusy(true); setErr("");
    try {
      const [u, c] = await Promise.all([
        supabase().rpc("admin_ai_usage", { p_email: "", p_pass: "", p_days: d }),
        supabase().rpc("admin_ai_calls", { p_email: "", p_pass: "", p_limit: lim, p_offset: 0 }),
      ]);
      if (u.error) throw u.error;
      if (c.error) throw c.error;
      setUsage((u.data || null) as Usage | null);
      setCalls(Array.isArray(c.data) ? (c.data as CallRow[]) : []);
    } catch (e: any) {
      setErr(e?.message || "Could not load usage.");
      setUsage(null); setCalls([]);
    } finally {
      setBusy(false); setLoaded(true);
    }
  }, []);

  /* only when the tab is first opened — this is a table scan, not a page view */
  useEffect(() => { if (active && !loaded) void load(days, limit); }, [active, loaded, days, limit, load]);

  const t = usage?.totals || {};
  const models = usage?.by_model || [];
  const byDay = usage?.by_day || [];
  const top = usage?.top_users || [];
  const peakDay = byDay.reduce((m, d) => Math.max(m, d.tokens), 0) || 1;
  const peakModel = models.reduce((m, x) => Math.max(m, x.tokens), 0) || 1;

  return (
    <section>
      <h2 className="ad-head">Model usage</h2>
      <p className="ad-note">
        Every request the assistant answers leaves a row here — the model the app asked for, the
        model that actually replied, tokens in and out, how long it took and how it ended. Written
        by the chat backend; nothing but this page reads it.
      </p>

      <div className="ad-tools">
        {RANGES.map((d) => (
          <button
            key={d}
            type="button"
            className={"ad-mini" + (days === d ? " cur" : "")}
            onClick={() => { setDays(d); void load(d, limit); }}
          >
            {d === 1 ? "24 hours" : d + " days"}
          </button>
        ))}
        <button type="button" className="ad-mini" onClick={() => void load(days, limit)} disabled={busy}>
          {busy ? "Loading…" : "Refresh"}
        </button>
      </div>

      {err && <div className="ad-err" style={{ marginBottom: 12 }}>{err}</div>}

      <div className="ad-stats">
        <div className="ad-stat"><b>{fmtN(t.calls)}</b><span>Requests</span></div>
        <div className="ad-stat"><b>{fmtN(t.tokens)}</b><span>Tokens</span></div>
        <div className="ad-stat"><b>{fmtN(t.users)}</b><span>People</span></div>
        <div className="ad-stat"><b>{fmtMs(t.p50_ms)}</b><span>Median time</span></div>
        <div className="ad-stat"><b>{fmtMs(t.p95_ms)}</b><span>Slowest 5%</span></div>
        <div className="ad-stat"><b>{fmtN(t.errors)}</b><span>Failed</span></div>
      </div>

      {/* ---- by model ---- */}
      <div className="ad-card">
        <div className="us-cap">By model</div>
        {models.length === 0 ? (
          <div className="ad-empty">Nothing in this window yet.</div>
        ) : (
          <div className="us-bars">
            {models.map((m) => (
              <div className="us-bar" key={m.name}>
                <span className="us-nm" title={m.name}>{m.name}</span>
                <span className="us-track"><i style={{ width: `${Math.round((m.tokens / peakModel) * 100)}%` }} /></span>
                <span className="us-num">{fmtN(m.tokens)} tok</span>
                <span className="us-sub">{fmtN(m.calls)} calls · {fmtMs(m.p50_ms)}{m.errors ? ` · ${m.errors} failed` : ""}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---- by day ---- */}
      <div className="ad-card">
        <div className="us-cap">By day · Tashkent</div>
        {byDay.length === 0 ? (
          <div className="ad-empty">Nothing in this window yet.</div>
        ) : (
          <div className="us-days">
            {byDay.map((d) => (
              <div className="us-day" key={d.day} title={`${d.day} · ${d.calls} calls · ${d.tokens} tokens`}>
                <span className="us-col"><i style={{ height: `${Math.max(3, Math.round((d.tokens / peakDay) * 100))}%` }} /></span>
                <span className="us-lbl">{d.day.slice(5)}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ---- who ---- */}
      {top.length > 0 && (
        <div className="ad-card">
          <div className="us-cap">Heaviest users</div>
          <div className="ad-tblwrap" style={{ border: "none" }}>
            <table style={{ minWidth: 420 }}>
              <thead><tr><th>User</th><th>Requests</th><th>Tokens</th></tr></thead>
              <tbody>
                {top.map((u, i) => (
                  <tr key={(u.user_id || "") + i}>
                    <td><div className="ad-who"><b>{u.name}</b><span>{u.email || "—"}</span></div></td>
                    <td className="ad-em">{fmtN(u.calls)}</td>
                    <td className="ad-em">{fmtN(u.tokens)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ---- the log ---- */}
      <div className="ad-tools" style={{ marginTop: 22 }}>
        <div className="us-cap" style={{ margin: 0, alignSelf: "center" }}>The log · newest first</div>
      </div>
      <div className="ad-tblwrap">
        <table style={{ minWidth: 940 }}>
          <thead>
            <tr>
              <th>When</th><th>User</th><th>Model</th><th>Where</th>
              <th>In</th><th>Out</th><th>Took</th><th>Ended</th>
            </tr>
          </thead>
          <tbody>
            {calls === null ? (
              <tr><td colSpan={8}><div className="ad-empty">Loading…</div></td></tr>
            ) : calls.length === 0 ? (
              <tr><td colSpan={8}><div className="ad-empty">No requests logged yet. Ask the assistant something and refresh.</div></td></tr>
            ) : calls.map((r) => (
              <tr key={r.id}>
                <td className="ad-em" style={{ whiteSpace: "nowrap" }}>{fmtWhen(r.at)}</td>
                <td><div className="ad-who"><b>{r.name}</b><span>{r.email || "—"}</span></div></td>
                <td>
                  <span className="ad-pill">{r.served || r.model}</span>
                  {r.tier && r.tier !== "fast" && <span className="ad-pill" style={{ marginLeft: 6 }}>{r.tier}</span>}
                </td>
                <td className="ad-em">{r.surface || "—"}</td>
                <td className="ad-em">{fmtN(r.tokens_in)}</td>
                <td className="ad-em">{fmtN(r.tokens_out)}</td>
                <td className="ad-em">{fmtMs(r.ms)}</td>
                <td>
                  {r.ok
                    ? <span className="ad-pill">{r.stop || "end_turn"}</span>
                    : <span className="ad-pill ban" title={r.err || ""}>{(r.err || "failed").slice(0, 28)}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {calls && calls.length >= limit && (
        <div className="ad-tools" style={{ marginTop: 12 }}>
          <button
            type="button"
            className="ad-mini"
            onClick={() => { const n = Math.min(500, limit + 100); setLimit(n); void load(days, n); }}
            disabled={busy}
          >
            {busy ? "Loading…" : "Show more"}
          </button>
        </div>
      )}

      <style>{CSS}</style>
    </section>
  );
}

const CSS = `
  .us-cap { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .14em;
    text-transform: uppercase; color: var(--ink-4); margin-bottom: 14px; }

  .us-bars { display: flex; flex-direction: column; gap: 13px; }
  .us-bar { display: grid; grid-template-columns: 190px 1fr 100px; grid-template-rows: auto auto;
    align-items: center; column-gap: 14px; row-gap: 3px; }
  .us-nm { grid-row: 1 / 3; font-size: 13.5px; font-weight: 600; overflow: hidden;
    text-overflow: ellipsis; white-space: nowrap; }
  .us-track { height: 10px; border-radius: 6px; background: var(--paper-2);
    border: 1px solid var(--line); overflow: hidden; }
  .us-track i { display: block; height: 100%; background: var(--ink); }
  .us-num { font-family: var(--font-mono); font-size: 12px; text-align: right; }
  .us-sub { grid-column: 2 / 4; font-family: var(--font-mono); font-size: 10px; color: var(--ink-4); }
  @media (max-width: 640px) {
    .us-bar { grid-template-columns: 110px 1fr 74px; column-gap: 9px; }
    .us-nm { font-size: 12px; }
  }

  .us-days { display: flex; align-items: flex-end; gap: 6px; height: 132px; }
  .us-day { flex: 1; min-width: 0; display: flex; flex-direction: column;
    align-items: center; justify-content: flex-end; height: 100%; gap: 7px; }
  .us-col { display: block; width: 100%; max-width: 42px; height: 100%;
    display: flex; align-items: flex-end; }
  .us-col i { display: block; width: 100%; background: var(--ink); border-radius: 5px 5px 0 0; }
  .us-lbl { font-family: var(--font-mono); font-size: 9px; color: var(--ink-4); white-space: nowrap; }
`;
