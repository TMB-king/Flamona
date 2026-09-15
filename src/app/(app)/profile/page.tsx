"use client";
/* Profile — 1:1 structural port of legacy /root/flamona/profile.html.
   Same cards in the same order: page head → Profile photo → Account details →
   About you (the sign-up answers) → Subscription → Public profile → Invite
   friends → Preferences → Your stats → Log out.
   Same DB contracts: profiles / avatars via the store, onboarding_get /
   onboarding_save / goal_targets_set, ai_token_balance, my_invites, my_account /
   set_username / set_public / username_available / search_users RPCs.
   Same localStorage keys: vw_daily_goal (store), vw_theme / vw_font (store),
   vw_nav_pos, vw_onb (flushed before the onboarding read, like legacy). */
import Link from "next/link";
import { profileHref } from "@/lib/profile-link";
import { K } from "@/lib/keys";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SOON } from "@/lib/soon";
import { useVocab, FONT_OPTIONS, FONTS } from "@/lib/store";
import { useT } from "@/lib/i18n";
import { supabase, hasSupabase } from "@/lib/supabase/client";
import {
  GOALS,
  MARK_LABELS,
  MARK_SUGGEST,
  METRICS,
  goalMarkDefault,
  goalMarkOn,
  type OnboardingRow,
} from "@/lib/dashboard";

/* ---------- bespoke CSS from profile.html <style> (+ the .vw-uname-* /.vw-vis
   rules its public-profile section borrows from legacy app.css), with legacy
   vars translated to the SIYOH tokens ---------- */
const CSS = `
  @keyframes profUp { from { opacity: 0; transform: translateY(20px) scale(.985); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
  .fade-up { animation: profUp .75s cubic-bezier(.16,.84,.28,1) both; }
  .fade-up.d1 { animation-delay: .07s; } .fade-up.d2 { animation-delay: .14s; } .fade-up.d3 { animation-delay: .21s; }

  .ob-when { display:flex; align-items:center; gap:12px; flex-wrap:wrap; margin-top:16px; }
  .ob-marks { display:grid; grid-template-columns:repeat(auto-fit,minmax(208px,1fr)); gap:10px; margin-top:4px; }
  .ob-mark { display:flex; align-items:center; gap:10px; border:1px solid var(--line); border-radius:12px; padding:9px 12px; background:var(--surface); }
  .ob-mark input, .ob-when input[type=date] { background:var(--paper); border:1.5px solid var(--line-strong);
    border-radius:11px; padding:9px 11px; font-family:var(--font-sans); font-size:14.5px; color:var(--ink);
    outline:none; transition:border-color .18s, box-shadow .18s; }
  .ob-mark input:focus, .ob-when input[type=date]:focus { border-color:var(--ink); box-shadow:var(--ring); }
  .ob-mark input { width:84px; flex:none; text-align:right; font-variant-numeric:tabular-nums; }
  .ob-mark span { font-size:13px; color:var(--ink-2); line-height:1.35; }
  .ob-mark.on { border-color:var(--line-strong); }
  .ob-mark:not(.on) { background:var(--paper-2); }
  .ob-mark:not(.on) input, .ob-mark:not(.on) span { opacity:.45; }
  .ob-tick { flex:none; width:20px; height:20px; border-radius:6px; border:1.5px solid var(--line-strong);
    background:var(--paper); cursor:pointer; padding:0; position:relative; transition:background .15s, border-color .15s; }
  .ob-tick:hover { border-color:var(--ink); }
  .ob-mark.on .ob-tick { background:var(--ink); border-color:var(--ink); }
  .ob-mark.on .ob-tick::after { content:''; position:absolute; left:6px; top:2px; width:5px; height:10px;
    border:solid var(--inv); border-width:0 2px 2px 0; transform:rotate(42deg); }
  .ob-when .label { margin:0; }
  .ob-when input[type=date] { flex:0 1 190px; }
  .ob-clear { background:none; border:0; padding:0; font:inherit; font-size:12.5px; color:var(--ink-3);
    text-decoration:underline; text-underline-offset:2px; cursor:pointer; }
  .ob-clear:hover { color:var(--ink); }
  @media (max-width:520px) { .ob-when input[type=date] { flex:1 1 100%; } }

  .page-head { padding-top: 44px; margin-bottom: 32px; }
  .page-head h1 { font-family: var(--font-display); font-size: clamp(34px, 5vw, 56px); font-weight: 700; letter-spacing: -.03em; line-height: 1.06; margin-top: 14px; }

  .pcard { border: 1px solid var(--line); border-radius: 18px; background: var(--surface); padding: 24px 26px; margin-bottom: 20px; }
  .pcard h2 { font-family: var(--font-display); font-size: 20px; font-weight: 700; margin-bottom: 4px; }
  .pcard .sub { font-size: 13px; color: var(--ink-3); margin-bottom: 18px; }

  .ava-row { display: flex; align-items: center; gap: 22px; flex-wrap: wrap; }
  .ava { width: 96px; height: 96px; border-radius: 50%; overflow: hidden; flex-shrink: 0; border: 1px solid var(--line-strong); background: var(--ink); position: relative; }
  .ava img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .ava .init { width: 100%; height: 100%; display: grid; place-items: center; font-family: var(--font-display); font-weight: 700; font-size: 40px; color: var(--inv); }
  .msg { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); margin-top: 8px; min-height: 14px; }

  .field { margin-bottom: 16px; }
  .field label { font-family: var(--font-mono); font-size: 11px; letter-spacing: .04em; text-transform: uppercase; color: var(--ink-3); display: block; margin-bottom: 7px; }
  .field input { width: 100%; background: var(--paper); border: 1.5px solid var(--line-strong); border-radius: 12px; padding: 13px 15px; font-family: var(--font-sans); font-size: 15px; color: var(--ink); outline: none; transition: all .18s; }
  .field input:focus { border-color: var(--ink); box-shadow: var(--ring); }
  .field .ro { font-size: 15px; color: var(--ink-2); padding: 4px 0; }

  .opts { display: flex; flex-wrap: wrap; gap: 8px; }
  .opt { padding: 9px 16px; border: 1px solid var(--line-strong); border-radius: 100px; background: var(--paper); font-family: var(--font-sans); font-size: 13px; font-weight: 500; color: var(--ink-2); cursor: pointer; transition: all .15s; }
  .opt:hover { border-color: var(--ink-3); }
  .opt.active { background: var(--ink); border-color: var(--ink); color: var(--inv); }
  .opt-free { display: inline-flex; align-items: center; gap: 7px; border: 1px dashed var(--line-strong);
              border-radius: 100px; padding: 4px 14px 4px 6px; background: var(--paper); transition: border-color .15s; }
  .opt-free:focus-within { border-color: var(--ink); border-style: solid; }
  .opt-free input { width: 56px; border: 0; background: none; outline: none; text-align: right;
                    font-family: var(--font-sans); font-size: 13px; font-weight: 600; color: var(--ink);
                    font-variant-numeric: tabular-nums; padding: 5px 0; -moz-appearance: textfield; }
  .opt-free input::-webkit-outer-spin-button, .opt-free input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .opt-free span { font-size: 13px; color: var(--ink-3); }

  .name-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  @media (max-width: 520px) { .name-2 { grid-template-columns: 1fr; } }
  .opt-tag { font-family: var(--font-mono); font-size: 9px; letter-spacing: .06em; color: var(--ink-4); border: 1px solid var(--line); border-radius: 100px; padding: 1px 6px; margin-left: 6px; text-transform: uppercase; }
  .dob3 { display: grid; grid-template-columns: 84px 1fr 106px; gap: 9px; }
  .dob3 input, .dob3 select { width: 100%; background: var(--paper); border: 1.5px solid var(--line-strong); border-radius: 12px; padding: 12px 13px; font-family: var(--font-sans); font-size: 15px; color: var(--ink); outline: none; transition: all .18s; }
  .dob3 input:focus, .dob3 select:focus { border-color: var(--ink); box-shadow: var(--ring); }
  .dob3 input::-webkit-outer-spin-button, .dob3 input::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
  .dob3 input[type=number] { -moz-appearance: textfield; }
  .ob-note { font-size: 12.5px; color: var(--ink-3); margin-top: 8px; min-height: 16px; }
  .ob-free-text { width: 100%; background: var(--paper); border: 1.5px solid var(--line-strong); border-radius: 12px; padding: 13px 15px; font-family: var(--font-sans); font-size: 15px; line-height: 1.6; color: var(--ink); outline: none; resize: vertical; transition: all .18s; }
  .ob-free-text:focus { border-color: var(--ink); box-shadow: var(--ring); }
  .ob-count { font-family: var(--font-mono); font-size: 10.5px; color: var(--ink-4); text-align: right; margin-top: 6px; }
  .ob-empty { font-size: 13px; line-height: 1.6; color: var(--ink-2); background: var(--paper-2); border: 1px dashed var(--line-strong); border-radius: 12px; padding: 12px 14px; margin-bottom: 20px; }
  .ob-err { font-size: 13px; color: var(--bad); min-height: 18px; margin-bottom: 6px; }

  .set-block { margin-bottom: 18px; }
  .set-block > .label { display: block; margin-bottom: 9px; }

  .pstats { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; border: 1px solid var(--line); border-radius: 16px; overflow: hidden; }
  .pstat { padding: 18px 0; text-align: center; border-right: 1px solid var(--line); }
  .pstat:last-child { border-right: none; }
  .pstat b { font-family: var(--font-display); font-size: 28px; font-weight: 700; display: block; line-height: 1; }
  .pstat span { font-family: var(--font-mono); font-size: 9px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); margin-top: 6px; display: block; }
  @media (max-width: 540px) { .pstats { grid-template-columns: repeat(2, 1fr); } .pstat:nth-child(2) { border-right: none; } .pstat:nth-child(1), .pstat:nth-child(2) { border-bottom: 1px solid var(--line); } }

  .plan-badge { display: inline-block; font-family: var(--font-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; background: var(--ink); color: var(--inv); border-radius: 100px; padding: 3px 10px; }
  .plan-row { display: flex; gap: 12px; flex-wrap: wrap; margin: 16px 0 18px; }
  .plan-mini { flex: 1; min-width: 150px; border: 1px solid var(--line); border-radius: 13px; padding: 14px 16px; }
  .plan-mini .pm-name { font-family: var(--font-display); font-size: 16px; font-weight: 700; display: block; }
  .plan-mini .pm-price { font-family: var(--font-mono); font-size: 13px; color: var(--ink-2); margin-top: 4px; display: block; }
  .plan-mini .pm-price s { color: var(--ink-4); margin-right: 4px; }
  .plan-mini .pm-price small { color: var(--ink-3); }
  .tok-box { margin: 4px 0 18px; }
  .tok-box .tb-head { font-family: var(--font-mono); font-size: 10.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); margin-bottom: 10px; }
  .tok-row { display: flex; align-items: center; gap: 12px; margin: 9px 0; }
  .tok-row .tk-name { flex: 0 0 92px; font-size: 13.5px; font-weight: 600; color: var(--ink); }
  .tok-row .tk-bar { flex: 1; height: 7px; border-radius: 100px; background: var(--paper-3); overflow: hidden; }
  .tok-row .tk-bar i { display: block; height: 100%; border-radius: 100px; background: var(--ink); }
  .tok-row .tk-num { flex: 0 0 auto; font-family: var(--font-mono); font-size: 11.5px; color: var(--ink-2); min-width: 92px; text-align: right; }
  .tok-box .tb-note { font-size: 11.5px; color: var(--ink-3); margin-top: 8px; }
  .promo-code { display: inline-flex; align-items: center; gap: 10px; font-family: var(--font-mono); font-size: 18px; font-weight: 600; letter-spacing: .06em; border: 1px dashed var(--line-strong); border-radius: 12px; padding: 11px 16px; }
  .promo-earn { display: flex; gap: 24px; flex-wrap: wrap; margin: 18px 0; }
  .promo-earn .pe b { font-family: var(--font-display); font-size: 22px; font-weight: 700; display: block; line-height: 1; }
  .promo-earn .pe span { font-family: var(--font-mono); font-size: 9px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); margin-top: 5px; display: block; }

  /* public profile widgets (from legacy app.css .vw-uname-* / .vw-vis) */
  .vw-uname-field { display: flex; align-items: center; border: 1.5px solid var(--line-strong); border-radius: 12px; padding: 0 14px; transition: border-color .15s; }
  .vw-uname-field:focus-within { border-color: var(--ink); }
  .vw-uname-field .at { color: var(--ink-3); font-size: 16px; }
  .vw-uname-field input { flex: 1; border: none; background: none; outline: none; padding: 13px 8px; font-family: var(--font-sans); font-size: 15.5px; color: var(--ink); }
  .vw-uname-msg { font-family: var(--font-mono); font-size: 11.5px; min-height: 16px; margin: 7px 2px 0; color: var(--ink-3); }
  .vw-uname-msg.ok { color: var(--good); } .vw-uname-msg.no { color: var(--bad); }
  .vw-uname-vis { display: flex; flex-direction: column; gap: 8px; }
  .vw-vis { text-align: left; font-family: var(--font-sans); font-size: 13px; font-weight: 500; color: var(--ink-2); background: var(--paper-2); border: 1.5px solid var(--line); border-radius: 12px; padding: 11px 14px; cursor: pointer; transition: all .15s; }
  .vw-vis.on { border-color: var(--ink); background: var(--paper-3); color: var(--ink); }
`;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const pad = (n: number) => String(n).padStart(2, "0");
const lvlOf = (xp: number) => Math.floor(Math.sqrt((xp || 0) / 50)) + 1;

/* One sentence that carries an emphasised piece inside it. The piece is marked
   with **…** in the dictionary key, so a translation can move it wherever the
   language needs it without the markup being cut into fragments. */
function Rich({ s, cls }: { s: string; cls?: string }) {
  return (
    <>
      {s.split("**").map((p, i) =>
        i % 2 === 1
          ? (cls ? <span key={i} className={cls}>{p}</span> : <b key={i}>{p}</b>)
          : <React.Fragment key={i}>{p}</React.Fragment>,
      )}
    </>
  );
}

interface MarkState { on: boolean; val: string }
interface TokenRow { name: string; pct: number; txt: string; per: string }
interface InviteView { kind: "loading" | "error" | "no-username" | "ok"; link?: string; pending?: number; needed?: number; total?: number; rewardUntil?: Date | null }
interface AccountRow { username?: string | null; is_public?: boolean; followers?: number; following?: number }
interface FoundUser { username: string; name?: string | null; avatar_url?: string | null; xp?: number }

function buildMarks(goal: string, saved?: Record<string, unknown> | null): Record<string, MarkState> {
  const have = saved || {};
  const out: Record<string, MarkState> = {};
  METRICS.forEach((k) => {
    const on = goalMarkOn(goal, k, have);
    const raw = (have as Record<string, unknown>)[k];
    const val = raw != null && raw !== "" && Number(raw) >= 1 ? String(Math.floor(Number(raw))) : "";
    out[k] = { on, val };
  });
  return out;
}

function Inner() {
  const v = useVocab();
  const t = useT();
  const router = useRouter();

  /* ---------- avatar + account details ---------- */
  const fileRef = useRef<HTMLInputElement>(null);
  const [avMsg, setAvMsg] = useState("");
  const [name, setName] = useState(v.user?.name || "");
  const [saveMsg, setSaveMsg] = useState("");

  /* ---------- about you (the sign-up answers) ---------- */
  const [obLoaded, setObLoaded] = useState(false);
  const [obEmpty, setObEmpty] = useState(false);
  const [obErr, setObErr] = useState("");
  const [obMsg, setObMsg] = useState("");
  const [surname, setSurname] = useState("");
  const [role, setRole] = useState("");
  const [goalSel, setGoalSel] = useState("");
  const [goalOther, setGoalOther] = useState("");
  const [goalDetail, setGoalDetail] = useState("");
  const [deadline, setDeadline] = useState("");
  const [marks, setMarks] = useState<Record<string, MarkState>>({});
  const [levelSel, setLevelSel] = useState("");
  const [minsChip, setMinsChip] = useState("");
  const [minsFree, setMinsFree] = useState("");
  const [dd, setDd] = useState(""); const [mm, setMm] = useState(""); const [yy, setYy] = useState("");
  const [about, setAbout] = useState("");

  /* ---------- subscription / tokens ---------- */
  const [tokens, setTokens] = useState<{ rows: TokenRow[] | null; empty: boolean; hidden: boolean }>({ rows: null, empty: false, hidden: false });

  /* ---------- public profile + people search ---------- */
  const [acc, setAcc] = useState<AccountRow | null | "loading">("loading");
  const [ppNew, setPpNew] = useState("");
  const [ppMsg, setPpMsg] = useState<{ cls: string; txt: string }>({ cls: "", txt: "" });
  const [found, setFound] = useState<FoundUser[] | null>(null);
  const searchT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checkT = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* ---------- invite friends ---------- */
  const [invite, setInvite] = useState<InviteView>({ kind: "loading" });
  const [inviteCopied, setInviteCopied] = useState(false);

  /* ---------- preferences ---------- */
  const [goalPick, setGoalPick] = useState<number>(() => v.dailyGoal().goal);
  const [navPos, setNavPos] = useState<string>(() => { try { return localStorage.getItem("vw_nav_pos") === "side" ? "side" : "top"; } catch { return "top"; } });

  const uid = v.user?.id;

  /* fill from onboarding_get — flushing any pending vw_onb first, like legacy */
  useEffect(() => {
    if (!uid || !hasSupabase) return;
    let alive = true;
    (async () => {
      try {
        const pend = localStorage.getItem("vw_onb");
        if (pend) {
          const r = await supabase().rpc("onboarding_save", { p: JSON.parse(pend) });
          if (!r.error) localStorage.removeItem("vw_onb");
        }
      } catch { try { localStorage.removeItem("vw_onb"); } catch {} }
      try {
        const { data, error } = await supabase().rpc("onboarding_get");
        if (!alive) return;
        if (error) { setObErr(t("Could not load your answers — {why}", { why: error.message || t("please refresh.") })); return; }
        const o = (data || {}) as OnboardingRow;
        setSurname(o.surname || "");
        setRole(o.role || "");
        const g = o.goal || "";
        setGoalSel(g);
        setGoalOther(o.goal_other || "");
        setGoalDetail(o.goal_detail || "");
        setLevelSel(o.level_start || "");
        const dm = o.daily_minutes != null && o.daily_minutes !== "" ? String(o.daily_minutes) : "";
        if (["10", "20", "30", "60"].includes(dm)) { setMinsChip(dm); setMinsFree(""); }
        else { setMinsChip(""); setMinsFree(dm); }
        if (o.birth_date) {
          const b = String(o.birth_date).split("-");
          setYy(String(+b[0])); setMm(String(+b[1])); setDd(String(+b[2]));
        } else { setDd(""); setMm(""); setYy(""); }
        setAbout(o.about || "");
        setMarks(g ? buildMarks(g, o.goal_targets || {}) : {});
        setDeadline(o.goal_deadline ? String(o.goal_deadline).slice(0, 10) : "");
        const any = Object.keys(o).some((k) => k !== "created_at" && k !== "updated_at" && (o as Record<string, unknown>)[k] !== null && (o as Record<string, unknown>)[k] !== "");
        setObEmpty(!any);
        setObLoaded(true);
      } catch { if (alive) setObErr(t("Could not load your answers — {why}", { why: t("please refresh.") })); }
    })();
    return () => { alive = false; };
    /* `t` is deliberately not a dependency: re-reading on a language switch
       would throw away answers the learner has typed but not saved yet. */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  /* AI token balance — Fast refills every week, Wise and Genius every month */
  useEffect(() => {
    if (!uid || !hasSupabase) return;
    let alive = true;
    (async () => {
      const fmt = (x: number) => { const n = Math.max(0, Math.round(x || 0)); return n >= 1000000 ? Math.round(n / 100000) / 10 + "M" : n >= 1000 ? Math.round(n / 1000) + "K" : String(n); };
      /* the everyday model refills weekly, the two deeper ones monthly */
      const TIERS: [string, string, string][] = [["fast", "Fast", "week"], ["wise", "Wise", "month"], ["genius", "Genius", "month"]];
      try {
        const { data, error } = await supabase().rpc("ai_token_balance");
        if (!alive) return;
        const d = data as { ok?: boolean; limits?: Record<string, number>; used?: Record<string, number> } | null;
        if (error || !d || !d.ok) { setTokens({ rows: null, empty: false, hidden: true }); return; }
        const lims = d.limits || {}, used = d.used || {};
        const rows: TokenRow[] = TIERS.filter((t) => (lims[t[0]] || 0) > 0).map((t) => {
          const lim = lims[t[0]] || 0, us = used[t[0]] || 0, rem = Math.max(0, lim - us);
          const pct = lim > 0 ? Math.max(2, Math.min(100, Math.round((rem / lim) * 100))) : 0;
          return { name: t[1], pct, txt: fmt(rem) + " / " + fmt(lim), per: t[2] };
        });
        setTokens(rows.length ? { rows, empty: false, hidden: false } : { rows: null, empty: true, hidden: false });
      } catch { if (alive) setTokens({ rows: null, empty: false, hidden: true }); }
    })();
    return () => { alive = false; };
  }, [uid]);

  /* invite friends: 5 signups → 1 month of Pro */
  const loadInvites = useCallback(async () => {
    if (!uid || !hasSupabase) { setInvite({ kind: "error" }); return; }
    try {
      const sb = supabase();
      const [prof, inv] = await Promise.all([
        sb.from("profiles").select("username").eq("id", uid).maybeSingle(),
        sb.rpc("my_invites"),
      ]);
      const username = (prof.data as { username?: string } | null)?.username;
      const raw = inv.data as { ok?: boolean; pending?: number; total?: number; needed?: number; reward_until?: string } | null;
      const d = raw && raw.ok ? raw : { pending: 0, total: 0, needed: 5 };
      if (!username) { setInvite({ kind: "no-username" }); return; }
      const link = location.origin + "/auth?mode=register&ref=" + encodeURIComponent(username);
      setInvite({
        kind: "ok", link,
        pending: d.pending || 0, needed: d.needed || 5, total: d.total || 0,
        rewardUntil: d.reward_until ? new Date(d.reward_until) : null,
      });
    } catch { setInvite({ kind: "error" }); }
  }, [uid]);
  useEffect(() => { loadInvites(); }, [loadInvites]);

  /* public profile: my_account */
  useEffect(() => {
    if (!uid || !hasSupabase) { setAcc(null); return; }
    let alive = true;
    (async () => {
      try {
        const r = await supabase().rpc("my_account");
        if (!alive) return;
        const rows = r.data as AccountRow[] | null;
        setAcc(r.error ? null : (rows && rows[0]) || null);
      } catch { if (alive) setAcc(null); }
    })();
    return () => { alive = false; };
  }, [uid]);

  /* ============ handlers ============ */
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setAvMsg(t("Uploading…"));
    const r = await v.uploadAvatar(f);
    setAvMsg(r.ok ? t("Photo updated ✓") : r.error || t("Upload failed"));
    e.target.value = "";
  }
  async function removePhoto() {
    setAvMsg(t("Removing…"));
    const r = await v.updateProfile({ avatar_url: "" });
    setAvMsg(r.ok ? t("Photo removed") : r.error || t("Error"));
  }

  const age = (y: number, m: number, d: number) => {
    const t = new Date(); let a = t.getFullYear() - y;
    if (t < new Date(t.getFullYear(), m - 1, d)) a--;
    return a;
  };
  const ageText = (() => {
    const d = +dd, m = +mm, y = +yy;
    return d && m && String(yy).length === 4 && age(y, m, d) >= 5 && age(y, m, d) <= 100 ? t("{n} years old", { n: age(y, m, d) }) : "";
  })();

  /* one choice at a time, and clicking the chosen one again clears it */
  const toggleOpt = (cur: string, val: string, set: (s: string) => void, extra?: () => void) => {
    set(cur === val ? "" : val);
    setObErr(""); setObEmpty(false);
    extra?.();
  };
  const onGoalPick = (val: string) => {
    const next = goalSel === val ? "" : val;
    setGoalSel(next);
    setGoalDetail("");            // the follow-up belonged to the old goal
    if (next !== "other") setGoalOther("");
    setMarks(next ? buildMarks(next) : {});
    setObErr(""); setObEmpty(false);
  };

  const detailMeta = goalSel && GOALS[goalSel] ? GOALS[goalSel].detail : undefined;

  /* what the minutes question currently answers */
  const pickMins = (): string => {
    const raw = minsFree.trim();
    if (raw !== "") {
      const n = Number(raw);
      if (isFinite(n) && n >= 1 && n <= 600) return String(Math.round(n));
    }
    return minsChip;
  };

  /* the milestone numbers, ready for goal_targets_set */
  const markPayload = (): Record<string, number | null> => {
    const out: Record<string, number | null> = {};
    METRICS.forEach((k) => {
      const row = marks[k];
      if (!row || !row.on) { out[k] = 0; return; }
      const raw = (row.val || "").trim();
      const n = raw ? Math.floor(Number(raw)) : NaN;
      if (isFinite(n) && n >= 1 && n <= 100000) { out[k] = n; return; }
      const def = goalMarkDefault(goalSel, k);
      out[k] = def ? null : MARK_SUGGEST[k] || 1;
    });
    return out;
  };

  /* the payload, or null when something on the form is not valid yet */
  const payload = (): Record<string, string> | null => {
    setObErr("");
    const d = +dd, m = +mm, y = +yy;
    let birth = "";
    if (d || m || y) {
      if (!d || !m || !y) { setObErr(t("Date of birth needs day, month and year — or leave all three empty.")); return null; }
      const dt = new Date(Date.UTC(y, m - 1, d));
      if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) { setObErr(t("That date does not exist.")); return null; }
      const a = age(y, m, d);
      if (a < 5 || a > 100) { setObErr(t("Please check the year.")); return null; }
      birth = y + "-" + pad(m) + "-" + pad(d);
    }
    const other = goalOther.trim();
    if (goalSel === "other" && other.length < 3) { setObErr(t("One line is enough — what is it?")); return null; }
    if (deadline) {
      const dt = new Date(deadline + "T00:00:00"), today = new Date(); today.setHours(0, 0, 0, 0);
      const max = new Date(today); max.setFullYear(max.getFullYear() + 10);
      if (isNaN(dt.getTime()) || dt <= today || dt > max) {
        setObErr(t("A target date has to be in the future, within the next ten years."));
        return null;
      }
    }
    return {
      surname: surname.trim(),
      role,
      birth_date: birth,
      goal: goalSel,
      goal_other: goalSel === "other" ? other : "",
      goal_detail: goalDetail,
      goal_deadline: deadline,
      level_start: levelSel,
      daily_minutes: pickMins(),
      about: about.trim(),
    };
  };

  async function saveOnboarding(): Promise<boolean> {
    const p = payload();
    if (!p) { setObMsg(""); return false; }
    setObMsg(t("Saving…"));
    try {
      const { data, error } = await supabase().rpc("onboarding_save", { p });
      const d = data as { ok?: boolean; error?: string } | null;
      if (error || !(d && d.ok)) {
        setObMsg("");
        setObErr(t("Not saved — {why}", { why: (error && error.message) || (d && d.error) || t("please try again.") }));
        return false;
      }
      try {
        const r2 = await supabase().rpc("goal_targets_set", { p: markPayload() });
        if (r2 && r2.error) setObErr(t("Your answers were saved, but the target numbers were not — please try those again."));
      } catch { setObErr(t("Your answers were saved, but the target numbers were not — please try those again.")); }
    } catch { setObMsg(""); setObErr(t("Not saved — could not reach the server.")); return false; }
    setObEmpty(false);
    setObMsg(t("Saved ✓"));
    return true;
  }

  /* save name — the surname lives with the rest of the answers, so both go */
  async function saveName() {
    setSaveMsg(t("Saving…"));
    const r = await v.updateProfile({ name });
    if (!r.ok) { setSaveMsg(r.error || t("Error")); return; }
    const ok = await saveOnboarding();
    setSaveMsg(ok ? t("Saved ✓") : t("Name saved — check the fields below"));
  }

  /* username create + availability check */
  const onPpNew = (val: string) => {
    setPpNew(val);
    if (checkT.current) clearTimeout(checkT.current);
    checkT.current = setTimeout(async () => {
      const q = val.trim();
      if (!/^[A-Za-z0-9_]{3,20}$/.test(q)) { setPpMsg({ cls: q ? "no" : "", txt: q ? t("3-20 letters, numbers or _") : "" }); return; }
      setPpMsg({ cls: "", txt: t("Checking…") });
      try {
        const r = await supabase().rpc("username_available", { p_username: q });
        const ok = !r.error && r.data === true;
        setPpMsg({ cls: ok ? "ok" : "no", txt: ok ? t("Available ✓") : t("Already taken") });
      } catch { setPpMsg({ cls: "no", txt: t("Could not check") }); }
    }, 350);
  };
  async function createUsername() {
    const q = ppNew.trim();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(q)) { setPpMsg({ cls: "no", txt: t("3-20 letters, numbers or _") }); return; }
    try {
      const r = await supabase().rpc("set_username", { p_username: q, p_public: true });
      const d = r.data as { ok?: boolean; error?: string } | null;
      if (!r.error && d && d.ok) {
        const r2 = await supabase().rpc("my_account");
        const rows = r2.data as AccountRow[] | null;
        setAcc((rows && rows[0]) || null);
        loadInvites();
      } else setPpMsg({ cls: "no", txt: (r.error && r.error.message) || (d && d.error) || t("Could not save") });
    } catch { setPpMsg({ cls: "no", txt: t("Could not save") }); }
  }
  async function setPublicFlag(want: boolean) {
    setAcc((a) => (a && a !== "loading" ? { ...a, is_public: want } : a));
    try { await supabase().rpc("set_public", { p_public: want }); } catch {}
  }
  const onSearch = (q: string) => {
    if (searchT.current) clearTimeout(searchT.current);
    searchT.current = setTimeout(async () => {
      const s = q.trim();
      if (s.length < 1) { setFound(null); return; }
      try {
        const r = await supabase().rpc("search_users", { p_q: s });
        setFound(r.error ? [] : ((r.data || []) as FoundUser[]));
      } catch { setFound([]); }
    }, 300);
  };

  /* preferences */
  const pickDailyGoal = (n: number) => { v.setDailyGoal(n); setGoalPick(n); };
  const pickNav = (val: string) => {
    setNavPos(val);
    try { if (val === "top") localStorage.setItem("vw_nav_pos", "top"); else localStorage.setItem("vw_nav_pos", "side"); } catch {}
  };

  const plan = v.state.plan || "free";
  const planLbl = plan === "vip" ? "VIP" : plan === "ultra" ? "Ultra" : plan === "pro" ? "Pro" : plan === "standard" ? "Standard" : v.isOwner() ? "Owner" : "Free";

  const deadlineMinMax = (() => {
    const t = new Date(); t.setHours(0, 0, 0, 0);
    const iso = (x: Date) => x.getFullYear() + "-" + pad(x.getMonth() + 1) + "-" + pad(x.getDate());
    const max = new Date(t); max.setFullYear(max.getFullYear() + 10);
    return { min: iso(new Date(t.getTime() + 864e5)), max: iso(max) };
  })();

  const accRow = acc !== "loading" ? acc : null;

  return (
    <main className="wrap py-8 lg:py-10" style={{ "--w": "760px" } as React.CSSProperties}>
      <style>{CSS}</style>

      <header className="page-head">
        <div className="eyebrow fade-up"><span className="rule" />{t("Account")}</div>
        <h1 className="fade-up d1">{t("Your profile")}</h1>
      </header>

      {/* avatar + photo */}
      <div className="pcard fade-up d2">
        <div className="ava-row">
          <div className="ava">
            {v.user?.avatar
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={v.user.avatar} alt={t("Avatar")} />
              : <div className="init">{(v.user?.name || "U").trim().charAt(0).toUpperCase()}</div>}
          </div>
          <div>
            <h2 style={{ marginBottom: 6 }}>{t("Profile photo")}</h2>
            <div className="opts">
              <button className="opt" type="button" onClick={() => fileRef.current?.click()}>{t("Upload photo")}</button>
              <button className="opt" type="button" onClick={removePhoto}>{t("Remove")}</button>
            </div>
            <div className="msg">{avMsg}</div>
            <input type="file" ref={fileRef} accept="image/*" style={{ display: "none" }} onChange={onFile} />
          </div>
        </div>
      </div>

      {/* account details */}
      <div className="pcard fade-up d2">
        <h2>{t("Account details")}</h2>
        <div className="sub">{t("Update how your name appears across Flamona.")}</div>
        <div className="name-2">
          <div className="field">
            <label>{t("Display name")}</label>
            <input type="text" placeholder={t("Your name")} maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <label>{t("Surname")} <span className="opt-tag">{t("optional")}</span></label>
            <input type="text" placeholder={t("Surname")} maxLength={40} value={surname} onChange={(e) => setSurname(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label>{t("Email")}</label>
          <div className="ro">{v.user?.email || "—"}</div>
        </div>
        <button className="btn btn-primary" type="button" onClick={saveName}>{t("Save changes")}</button>
        <span className="msg" style={{ display: "inline-block", marginLeft: 12 }}>{saveMsg}</span>
      </div>

      {/* everything given at sign-up — kept here so none of it is a one-way door */}
      <div className="pcard fade-up d2">
        <h2>{t("About you")}</h2>
        <div className="sub">{t("You answered these when you joined. Flamona reads them to decide what to put in front of you — change any of them the moment they stop being true.")}</div>
        {obEmpty && <div className="ob-empty">{t("Nothing here yet — you joined before Flamona started asking. Fill in whatever you like and hit Save; every one of them is optional.")}</div>}

        <div className="set-block">
          <span className="label">{t("Your role")}</span>
          <div className="opts">
            {([["student", "I am learning"], ["teacher", "I teach"]] as const).map(([val, lbl]) => (
              <button key={val} type="button" className={"opt" + (role === val ? " active" : "")} onClick={() => toggleOpt(role, val, setRole)}>{t(lbl)}</button>
            ))}
          </div>
        </div>

        <div className="set-block">
          <span className="label">{t("Date of birth")}</span>
          <div className="dob3">
            <input type="number" placeholder="DD" min={1} max={31} aria-label={t("Day")} value={dd} onChange={(e) => setDd(e.target.value)} />
            <select aria-label={t("Month")} value={mm} onChange={(e) => setMm(e.target.value)}>
              <option value="">{t("Month")}</option>
              {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{t(m)}</option>)}
            </select>
            <input type="number" placeholder="YYYY" min={1900} max={2026} aria-label={t("Year")} value={yy} onChange={(e) => setYy(e.target.value)} />
          </div>
          <div className="ob-note">{ageText}</div>
        </div>

        <div className="set-block" id="obGoal">
          <span className="label">{t("What you are here for")}</span>
          <div className="opts">
            {Object.keys(GOALS).map((g) => (
              <button key={g} type="button" className={"opt" + (goalSel === g ? " active" : "")} onClick={() => onGoalPick(g)}>{t(GOALS[g].label)}</button>
            ))}
          </div>
          {goalSel === "other" && (
            <input type="text" maxLength={120} placeholder={t("In one line — what is it?")} style={{ marginTop: 10, width: "100%", background: "var(--paper)", border: "1.5px solid var(--line-strong)", borderRadius: 12, padding: "13px 15px", fontFamily: "var(--font-sans)", fontSize: 15, color: "var(--ink)", outline: "none" }}
              value={goalOther} onChange={(e) => setGoalOther(e.target.value)} />
          )}

          {detailMeta && (
            <div style={{ marginTop: 16 }}>
              <span className="label">{t(detailMeta.q)}</span>
              <div className="opts" style={{ marginTop: 9 }}>
                {detailMeta.opts.map((o) => (
                  <button key={o.v} type="button" className={"opt" + (goalDetail === o.v ? " active" : "")} onClick={() => toggleOpt(goalDetail, o.v, setGoalDetail)}>{t(o.label)}</button>
                ))}
              </div>
            </div>
          )}

          <div className="ob-when">
            <span className="label">{t("Target date")} <span className="opt-tag">{t("optional")}</span></span>
            <input type="date" value={deadline} min={deadlineMinMax.min} max={deadlineMinMax.max}
              onChange={(e) => { setDeadline(e.target.value); setObErr(""); }} />
            {deadline && <button type="button" className="ob-clear" onClick={() => setDeadline("")}>{t("Clear")}</button>}
          </div>

          {goalSel && obLoaded && (
            <div style={{ marginTop: 18 }}>
              <span className="label">{t("Target progress numbers")} <span className="opt-tag">{t("optional")}</span></span>
              <div className="ob-marks">
                {METRICS.map((k) => {
                  const row = marks[k] || { on: false, val: "" };
                  const def = goalMarkDefault(goalSel, k) || MARK_SUGGEST[k] || 1;
                  const label = MARK_LABELS[k] || k;
                  return (
                    <div key={k} className={"ob-mark" + (row.on ? " on" : "")}>
                      <button type="button" className="ob-tick" role="switch" aria-checked={row.on} aria-label={t(label)}
                        onClick={() => setMarks((m) => ({ ...m, [k]: { ...(m[k] || { val: "" }), on: !(m[k] && m[k].on) } }))} />
                      <input type="number" min={1} max={100000} step={1} placeholder={String(def)} value={row.val} disabled={!row.on}
                        aria-label={t(label)}
                        onChange={(e) => setMarks((m) => ({ ...m, [k]: { ...(m[k] || { on: true }), on: true, val: e.target.value } }))} />
                      <span>{t(label)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="ob-note">{t("Tick what should count towards the bar on Progress. An empty box uses Flamona’s number for it.")}</div>
            </div>
          )}
        </div>

        <div className="set-block">
          <span className="label">{t("Level you started at")}</span>
          <div className="opts">
            {["A1", "A2", "B1", "B2", "C1", "C2"].map((l) => (
              <button key={l} type="button" className={"opt" + (levelSel === l ? " active" : "")} onClick={() => toggleOpt(levelSel, l, setLevelSel)}>{l}</button>
            ))}
          </div>
        </div>

        <div className="set-block">
          <span className="label">{t("Minutes a day")}</span>
          <div className="opts">
            {["10", "20", "30", "60"].map((n) => (
              <button key={n} type="button" className={"opt" + (minsChip === n ? " active" : "")}
                onClick={() => { toggleOpt(minsChip, n, setMinsChip); setMinsFree(""); }}>{t("{n} min", { n })}</button>
            ))}
            <label className="opt-free" title={t("Any number from 1 to 600")}>
              <input type="number" min={1} max={600} step={5} inputMode="numeric" placeholder="45" aria-label={t("Minutes a day")}
                value={minsFree}
                onChange={(e) => { setMinsFree(e.target.value); if (e.target.value.trim() !== "") setMinsChip(""); }}
                onBlur={(e) => {
                  const n = Number(e.target.value.trim());
                  if (e.target.value !== "" && (!isFinite(n) || n < 1 || n > 600)) setMinsFree("");
                }} />
              <span>{t("min")}</span>
            </label>
          </div>
        </div>

        <div className="set-block">
          <span className="label">{t("Your story")}</span>
          <textarea className="ob-free-text" maxLength={600} rows={4} placeholder={t("Who you are, what you do, what you are fighting for.")}
            value={about} onChange={(e) => setAbout(e.target.value)} />
          <div className="ob-count"><span>{about.length}</span> / 600</div>
        </div>

        <div className="ob-err">{obErr}</div>
        <button className="btn btn-primary" type="button" onClick={() => saveOnboarding()}>{t("Save")}</button>
        <span className="msg" style={{ display: "inline-block", marginLeft: 12 }}>{obMsg}</span>
      </div>

      {/* subscription */}
      <div className="pcard fade-up d2">
        <h2>{t("Subscription")}</h2>
        <div className="sub">
          <Rich cls="plan-badge" s={t("You're currently on the **{plan}** plan — upgrade anytime for the full library and every study mode.", { plan: planLbl })} />
        </div>
        <div className="plan-row">
          <div className="plan-mini"><span className="pm-name">Standard</span><span className="pm-price">39 000 so&apos;m <small>{t("/ month")}</small></span></div>
          <div className="plan-mini"><span className="pm-name">Pro</span><span className="pm-price">99 000 so&apos;m <small>{t("/ month")}</small></span></div>
          <div className="plan-mini"><span className="pm-name">Ultra</span><span className="pm-price">129 000 so&apos;m <small>{t("/ month")}</small></span></div>
        </div>
        {!tokens.hidden && (
          <div className="tok-box">
            {tokens.rows ? (
              <>
                <div className="tb-head">{t("AI tokens left")}</div>
                {tokens.rows.map((r) => (
                  <div className="tok-row" key={r.name}>
                    <span className="tk-name">{r.name}</span>
                    <span className="tk-bar"><i style={{ width: r.pct + "%" }} /></span>
                    <span className="tk-num">{r.txt} {r.per === "week" ? t("a week") : t("a month")}</span>
                  </div>
                ))}
                <div className="tb-note">
                  <Rich s={t("Tokens power Flamona AI (chat, tasks, feedback). **Fast refills every Monday**; Wise and Genius refill at the start of each month.")} />
                </div>
              </>
            ) : tokens.empty ? (
              <>
                <div className="tb-head">{t("AI tokens")}</div>
                <div className="tb-note">{t("Your plan doesn't include AI chat tokens. Upgrade to Standard or higher for Flamona Fast and writing feedback.")}</div>
              </>
            ) : null}
          </div>
        )}
        <Link className="btn btn-primary" href="/pricing">{t("Upgrade plan ✦")}</Link>
      </div>

      {/* public profile */}
      <div className="pcard fade-up d2">
        <h2>{t("Public profile")}</h2>
        <div className="sub">{t("Your username lets others find you. Choose whether your profile is public or private.")}</div>
        <div>
          {acc === "loading" ? (
            <div className="msg">{t("Loading…")}</div>
          ) : !accRow || !accRow.username ? (
            <>
              <p style={{ fontSize: 14, color: "var(--ink-2)", marginBottom: 12 }}>{t("You don't have a username yet.")}</p>
              <div className="vw-uname-field" style={{ maxWidth: 320 }}>
                <span className="at">@</span>
                <input maxLength={20} autoComplete="off" placeholder={t("username")} value={ppNew} onChange={(e) => onPpNew(e.target.value)} />
              </div>
              <div className={"vw-uname-msg " + ppMsg.cls}>{ppMsg.txt}</div>
              <button className="btn btn-primary" type="button" style={{ marginTop: 10 }} onClick={createUsername}>{t("Create username")}</button>
            </>
          ) : (
            <>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
                <div>
                  <div style={{ fontFamily: "var(--font-display)", fontSize: 20, fontWeight: 700 }}>@{accRow.username}</div>
                  <div style={{ fontSize: 12.5, color: "var(--ink-3)", marginTop: 2 }}>{t("{a} followers · {b} following", { a: accRow.followers || 0, b: accRow.following || 0 })}</div>
                </div>
                <Link className="btn btn-ghost" href={profileHref(accRow.username)}>{t("View my profile →")}</Link>
              </div>
              <div className="vw-uname-vis" style={{ margin: "16px 0 0" }}>
                <button type="button" className={"vw-vis" + (accRow.is_public ? " on" : "")} onClick={() => setPublicFlag(true)}>{t("Public — others can view your profile")}</button>
                <button type="button" className={"vw-vis" + (!accRow.is_public ? " on" : "")} onClick={() => setPublicFlag(false)}>{t("Private — only you can see it")}</button>
              </div>
            </>
          )}
        </div>
        <div className="set-block" style={{ marginTop: 18 }}>
          <span className="label">{t("Find people")}</span>
          <div className="field" style={{ margin: "8px 0 0" }}>
            <input placeholder={t("Search by username or name…")} autoComplete="off" onChange={(e) => onSearch(e.target.value)} />
          </div>
          <div>
            {found !== null && (found.length === 0 ? (
              <div style={{ fontSize: 13, color: "var(--ink-3)", padding: "10px 2px" }}>{t("No public users found.")}</div>
            ) : (
              found.map((u) => (
                <Link key={u.username} href={profileHref(u.username)}
                  style={{ display: "flex", alignItems: "center", gap: 11, padding: "10px 4px", borderBottom: "1px solid var(--line)", textDecoration: "none", color: "inherit" }}>
                  <span style={{ width: 34, height: 34, borderRadius: "50%", background: "var(--ink)", color: "var(--inv)", display: "grid", placeItems: "center", fontFamily: "var(--font-display)", fontWeight: 700, overflow: "hidden", flex: "none" }}>
                    {u.avatar_url
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={u.avatar_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : (u.name || u.username || "U").charAt(0).toUpperCase()}
                  </span>
                  <span>
                    <span style={{ fontWeight: 600, fontSize: 14 }}>{u.name || u.username}</span><br />
                    <span style={{ fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--ink-3)" }}>@{u.username} · {t("Lvl {n}", { n: lvlOf(u.xp || 0) })}</span>
                  </span>
                </Link>
              ))
            ))}
          </div>
        </div>
      </div>

      {/* invite friends — 5 signups (no payment needed) = 1 month of Pro, automatic */}
      <div className="pcard fade-up d2">
        <h2>{t("Invite friends")}</h2>
        <div className="sub">
          <Rich s={t("Bring **5 friends** to Flamona and get **1 month of Pro free** — they don't need to buy anything, just sign up with your link.")} />
        </div>
        <div>
          {invite.kind === "loading" ? <div className="msg">{t("Loading…")}</div>
          : invite.kind === "error" ? <div className="msg">{t("Could not load invites.")}</div>
          : invite.kind === "no-username" ? (
            <p style={{ fontSize: 14, color: "var(--ink-2)" }}>
              <Rich s={t("Set a **username** in the “Public profile” section below first — your invite link is built from it.")} />
            </p>
          ) : (
            <>
              {invite.rewardUntil && invite.rewardUntil > new Date() && (
                <p style={{ fontSize: 13.5, fontWeight: 600, margin: "0 0 10px" }}>{t("✸ Pro reward active until {date}", { date: invite.rewardUntil.toLocaleDateString() })}</p>
              )}
              <div className="promo-code" style={{ fontSize: 13, letterSpacing: 0 }}>
                {invite.link}
                <button className="opt" type="button" style={{ padding: "6px 12px", flex: "none" }}
                  onClick={async () => { try { await navigator.clipboard.writeText(invite.link || ""); setInviteCopied(true); } catch {} }}>
                  {inviteCopied ? t("Copied ✓") : t("Copy")}
                </button>
              </div>
              <div style={{ margin: "12px 0 6px" }}>
                {Array.from({ length: invite.needed || 5 }).map((_, i) => (
                  <span key={i} style={{ width: 26, height: 8, borderRadius: 100, background: i < Math.min(invite.pending || 0, invite.needed || 5) ? "var(--ink)" : "var(--line-strong)", display: "inline-block", marginRight: 5 }} />
                ))}
              </div>
              <p style={{ fontSize: 13, color: "var(--ink-3)", margin: 0 }}>
                <Rich s={t("**{a} / {b}** friends joined toward your next free month", { a: invite.pending ?? 0, b: invite.needed ?? 5 })} />
                {(invite.total || 0) > (invite.pending || 0) ? t(" · {n} invited in total", { n: invite.total ?? 0 }) : ""}.
              </p>
            </>
          )}
        </div>
      </div>

      {/* preferences */}
      <div className="pcard fade-up d3">
        <h2>{t("Preferences")}</h2>
        <div className="sub">{t("Personalise your daily target and the look of the app.")}</div>

        <div className="set-block">
          <span className="label">{t("Daily goal")}</span>
          <div className="opts">
            {[5, 10, 20, 30].map((n) => (
              <button key={n} type="button" className={"opt" + (goalPick === n ? " active" : "")} onClick={() => pickDailyGoal(n)}>{t("{n} words", { n })}</button>
            ))}
          </div>
        </div>

        <div className="set-block">
          <span className="label">{t("Where the menu lives")}</span>
          <div className="opts">
            <button type="button" className={"opt" + (navPos === "top" ? " active" : "")} onClick={() => pickNav("top")}>{t("Across the top")}</button>
            <button type="button" className={"opt" + (navPos === "side" ? " active" : "")} onClick={() => pickNav("side")}>{t("Down the left")}</button>
          </div>
          <p style={{ marginTop: 8, fontSize: 12.5, color: "var(--ink-3)", lineHeight: 1.55 }}>
            {t("Chosen when you signed up, changeable here whenever you like. It follows your account, so a new phone finds the menu where you left it.")}</p>
        </div>

        <div className="set-block">
          <span className="label">{t("Language")}</span>
          <div className="opts">
            <button type="button" className={"opt" + (v.state.lang !== "uz" ? " active" : "")} onClick={() => v.applyLang("en")}>English</button>
            <button type="button" className={"opt" + (v.state.lang === "uz" ? " active" : "")} onClick={() => v.applyLang("uz")}>O'zbekcha</button>
          </div>
          <p style={{ marginTop: 8, fontSize: 12.5, color: "var(--ink-3)", lineHeight: 1.55 }}>
            {t("The interface language. Lessons, articles and the coach stay in English — that is what you are here to learn.")}</p>
        </div>

        <div className="set-block">
          <span className="label">{t("Theme")}</span>
          <div className="opts">
            <button type="button" className={"opt" + (v.state.theme === "light" ? " active" : "")} onClick={() => v.applyTheme("light")}>{t("Light")}</button>
            <button type="button" className={"opt" + (v.state.theme === "dark" ? " active" : "")} onClick={() => v.applyTheme("dark")}>{t("Dark")}</button>
          </div>
        </div>

        <div className="set-block">
          <span className="label">{t("Font")}</span>
          <div className="opts">
            {FONT_OPTIONS.map(([val, label]) => (
              <button key={val} type="button" className={"opt" + (v.state.font === val ? " active" : "")}
                style={{ fontFamily: FONTS[val] || "inherit" }} onClick={() => v.applyFont(val)}>{label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* notifications: what is coming that you asked to hear about */}
      <NotifyCard />

      {/* stats */}
      <div className="pcard fade-up d3">
        <h2 style={{ marginBottom: 14 }}>{t("Your stats")}</h2>
        <div className="pstats">
          <div className="pstat"><b>{v.studiedCount()}</b><span>{t("Words learned")}</span></div>
          <div className="pstat"><b>{v.level()}</b><span>{t("Level")}</span></div>
          <div className="pstat"><b>{v.state.streak || 0}</b><span>{t("Day streak")}</span></div>
          <div className="pstat"><b>{v.bookmarkCount()}</b><span>{t("Saved words")}</span></div>
        </div>
      </div>

      <div className="fade-up d3" style={{ marginBottom: 40 }}>
        <button className="btn btn-ghost" type="button" style={{ marginRight: 8 }}
          onClick={() => { router.push("/dashboard"); setTimeout(() => window.dispatchEvent(new Event("fl-tour")), 600); }}>{t("Show the guide again")}</button>
        <button className="btn btn-ghost" type="button" style={{ color: "var(--bad)", borderColor: "var(--line-strong)" }}
          onClick={async () => { await v.logout(); router.replace("/"); }}>{t("Log out")}</button>
      </div>
    </main>
  );
}

export default function Profile() { return <Inner />; }

/* The Notify me choices from the Coming soon page, kept in fl_notify. */
function NotifyCard() {
  const t = useT();
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [ready, setReady] = useState(false);
  useEffect(() => { try { setOn(JSON.parse(localStorage.getItem(K.notify) || "{}")); } catch {} setReady(true); }, []);
  const toggle = (slug: string) => {
    const n = { ...on, [slug]: !on[slug] }; setOn(n);
    try { localStorage.setItem(K.notify, JSON.stringify(n)); } catch {}
    void import("@/lib/progress").then((m) => m.queueSync());
  };
  if (!ready) return null;
  const count = SOON.filter((x) => on[x.slug]).length;
  return (
    <div className="pcard fade-up d3">
      <h2>{t("Notifications")}</h2>
      <div className="sub">{count
        ? (count === 1 ? t("You will be told the day this opens. Turn any off here.") : t("You will be told the day these open. Turn any off here."))
        : t("Pick what you want to hear about the day it opens. Also on the Coming soon page.")}</div>
      <div className="ntf">
        {SOON.map((x) => (
          <button key={x.slug} type="button" className={"ntf-row" + (on[x.slug] ? " on" : "")} onClick={() => toggle(x.slug)} aria-pressed={!!on[x.slug]}>
            <span className="ntf-ic" aria-hidden>{x.icon}</span>
            <span className="ntf-t"><b>{t(x.title)}</b><small>{x.kind === "mock" ? t("Mock") : x.kind === "entertainment" ? t("Entertainment") : t("Feature")} · {t(x.eta)}</small></span>
            <span className="ntf-sw" aria-hidden><i /></span>
          </button>
        ))}
      </div>
      <style>{`
        .ntf { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 8px; }
        .ntf-row { display: flex; align-items: center; gap: 12px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 14px; background: var(--paper); color: var(--ink); text-align: left; cursor: pointer; font-family: var(--font-sans); transition: border-color .15s; }
        .ntf-row:hover { border-color: var(--ink); }
        .ntf-row.on { border-color: var(--ink); }
        .ntf-ic { font-size: 20px; line-height: 1; }
        .ntf-t { flex: 1; min-width: 0; display: flex; flex-direction: column; }
        .ntf-t b { font-size: 14px; font-weight: 600; }
        .ntf-t small { font-family: var(--font-mono); font-size: 10px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); margin-top: 2px; }
        .ntf-sw { width: 36px; height: 20px; border-radius: 20px; background: var(--paper-3); position: relative; flex: none; transition: background .2s; }
        .ntf-sw i { position: absolute; top: 3px; left: 3px; width: 14px; height: 14px; border-radius: 50%; background: var(--surface); box-shadow: 0 1px 2px rgba(0,0,0,.25); transition: transform .2s var(--ease); }
        .ntf-row.on .ntf-sw { background: var(--ink); }
        .ntf-row.on .ntf-sw i { transform: translateX(16px); background: var(--inv); }
      `}</style>
    </div>
  );
}
