"use client";
import { useRef, useState } from "react";
import { useVocab, FONT_OPTIONS } from "@/lib/store";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Guard from "@/components/Guard";
import { Check, Sun, Moon, Logout } from "@/components/Icons";
import { useRouter } from "next/navigation";

function Inner() {
  const v = useVocab();
  const router = useRouter();
  const [name, setName] = useState(v.user?.name || "");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const lp = v.levelProgress();

  async function saveName() {
    setBusy(true); setMsg("");
    const r = await v.updateProfile({ name });
    setBusy(false);
    setMsg(r.ok ? "Saved." : r.error || "Could not save.");
  }
  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return;
    setBusy(true); setMsg("Uploading…");
    const r = await v.uploadAvatar(f);
    setBusy(false); setMsg(r.ok ? "Photo updated." : r.error || "Upload failed.");
  }

  return (
    <>
      <Nav />
      <main className="wrap py-10 max-w-tight" style={{ "--w": "820px" }}>
        <div className="eyebrow"><span className="rule" />Account</div>
        <h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">Profile &amp; settings</h1>

        {/* identity */}
        <section className="card p-7 mt-8">
          <div className="flex items-center gap-5">
            <button onClick={() => fileRef.current?.click()} className="w-20 h-20 rounded-full bg-ink text-inv grid place-items-center font-display text-[30px] font-semibold overflow-hidden shrink-0 hover:opacity-90">
              {v.user?.avatar ? <img src={v.user.avatar} alt="" className="w-full h-full object-cover" /> : (v.user?.name || "Y").charAt(0).toUpperCase()}
            </button>
            <div className="flex-1">
              <div className="label">Display name</div>
              <div className="mt-2 flex gap-3">
                <input value={name} onChange={(e) => setName(e.target.value)} className="flex-1 h-11 px-4 rounded-lg bg-surface border border-line-strong outline-none focus:border-ink text-[15px]" />
                <button onClick={saveName} disabled={busy} className="btn btn-primary">Save</button>
              </div>
              <p className="mt-2 font-mono text-[11px] text-ink-3">{v.user?.email}</p>
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={onFile} />
          {msg && <p className="mt-4 text-[13px] text-ink-3">{msg}</p>}
        </section>

        {/* stats */}
        <section className="grid sm:grid-cols-4 gap-4 mt-4">
          {[["Level", String(lp.lvl)], ["XP", v.state.xp.toLocaleString()], ["Streak", String(v.state.streak)], ["Studied", String(v.studiedCount())]].map(([l, n]) => (
            <div key={l} className="card p-5"><div className="label">{l}</div><div className="mt-2 font-display text-[30px] font-semibold tracking-tightest leading-none">{n}</div></div>
          ))}
        </section>

        {/* appearance */}
        <section className="card p-7 mt-4">
          <div className="label">Appearance</div>
          <div className="mt-4 grid sm:grid-cols-2 gap-6">
            <div>
              <div className="font-mono text-[11px] text-ink-3 mb-2.5 uppercase tracking-[.08em]">Theme</div>
              <div className="flex gap-2.5">
                {(["light", "dark"] as const).map((t) => (
                  <button key={t} onClick={() => v.applyTheme(t)}
                    className={`btn ${v.state.theme === t ? "btn-primary" : "btn-ghost"} flex-1`}>
                    {t === "light" ? <Sun size={15} /> : <Moon size={15} />}{t}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <div className="font-mono text-[11px] text-ink-3 mb-2.5 uppercase tracking-[.08em]">Typeface</div>
              <div className="grid grid-cols-2 gap-2.5">
                {FONT_OPTIONS.map(([val, label]) => (
                  <button key={val} onClick={() => v.applyFont(val)}
                    className={`btn ${v.state.font === val ? "btn-primary" : "btn-ghost"} justify-between`}>
                    <span style={{ fontFamily: val === "serif" ? "var(--font-display)" : val === "mono" ? "var(--font-mono)" : undefined }}>{label}</span>
                    {v.state.font === val && <Check size={14} />}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* sign out */}
        <section className="mt-4">
          <button onClick={async () => { await v.logout(); router.replace("/"); }} className="btn btn-ghost"><Logout size={15} /> Sign out</button>
        </section>
      </main>
      <Footer />
    </>
  );
}
export default function Profile() { return <Guard><Inner /></Guard>; }
