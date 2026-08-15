"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useVocab } from "@/lib/store";
import { wordOfDay } from "@/lib/data";
import Brand from "@/components/Brand";

function AuthInner() {
  const { ready, user, login, register, resend } = useVocab();
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "register">(params.get("mode") === "register" ? "register" : "login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ t: "err" | "ok"; m: string } | null>(null);
  const wod = wordOfDay();

  useEffect(() => { if (ready && user) router.replace("/dashboard"); }, [ready, user, router]);
  useEffect(() => { if (params.get("confirmed")) setMsg({ t: "ok", m: "Email confirmed — you can log in now." }); }, [params]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setMsg(null);
    const r = mode === "register" ? await register({ name, email, password: pw }) : await login({ email, password: pw });
    setBusy(false);
    if (!r.ok) { setMsg({ t: "err", m: r.error || "Something went wrong." }); return; }
    if ("needsConfirm" in r && r.needsConfirm) { setMsg({ t: "ok", m: "Check your inbox to confirm your email, then log in." }); return; }
    router.replace("/dashboard");
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* editorial panel */}
      <aside className="relative hidden lg:flex flex-col justify-between p-12 bg-ink text-inv overflow-hidden">
        <div className="absolute inset-0 grid-bg opacity-[.12]" />
        <div className="relative"><Brand href="/" /></div>
        <div className="relative">
          <div className="label opacity-50">Word of the day</div>
          <div className="mt-3 font-display text-[clamp(48px,6vw,76px)] font-semibold tracking-tightest leading-none">{wod.word}</div>
          <div className="mt-3 font-display italic text-lg opacity-70">{wod.pos}</div>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed opacity-80 font-light">{wod.en}</p>
        </div>
        <div className="relative label opacity-50">800 words · 40 units · B2–C1 · spaced review</div>
      </aside>

      {/* form */}
      <main className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-[400px] mx-auto">
          <div className="lg:hidden mb-8"><Brand href="/" /></div>
          <div className="eyebrow"><span className="rule" />{mode === "register" ? "Create account" : "Welcome back"}</div>
          <h1 className="mt-3 font-display text-[40px] font-semibold tracking-tightest leading-none">
            {mode === "register" ? "Start learning, free." : "Log in to continue."}
          </h1>

          {msg && (
            <div className={`mt-6 rounded-lg border px-4 py-3 text-[13px] leading-relaxed ${msg.t === "err" ? "border-bad text-bad" : "border-good text-good"}`} style={{ background: "var(--paper-2)" }}>
              {msg.m}
              {msg.t === "err" && /confirm/i.test(msg.m) && (
                <button className="ml-2 underline" onClick={() => resend(email)}>Resend email</button>
              )}
            </div>
          )}

          <form onSubmit={submit} className="mt-7 space-y-4">
            {mode === "register" && <Field label="Name" value={name} onChange={setName} placeholder="Your name" autoFocus />}
            <Field label="Email" type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
            <Field label="Password" type="password" value={pw} onChange={setPw} placeholder="At least 6 characters" />
            <button disabled={busy} className="btn btn-primary btn-lg w-full mt-2">
              {busy ? "Please wait…" : mode === "register" ? "Create free account" : "Log in"} <span className="ar">→</span>
            </button>
          </form>

          <p className="mt-6 text-[13px] text-ink-3">
            {mode === "register" ? "Already have an account? " : "New to Flamona? "}
            <button className="text-ink underline-grow font-medium" onClick={() => { setMode(mode === "register" ? "login" : "register"); setMsg(null); }}>
              {mode === "register" ? "Log in" : "Create one"}
            </button>
          </p>
          <p className="mt-3 text-[12px] text-ink-4">Free 3-day trial · no card required. <Link href="/" className="underline-grow">Back home</Link></p>
        </div>
      </main>
    </div>
  );
}

function Field({ label, value, onChange, type = "text", placeholder, autoFocus }:
  { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; autoFocus?: boolean }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input
        type={type} value={value} placeholder={placeholder} autoFocus={autoFocus}
        onChange={(e) => onChange(e.target.value)}
        className="mt-2 w-full h-12 px-4 rounded-lg bg-surface border border-line-strong text-[15px] outline-none transition-colors focus:border-ink"
      />
    </label>
  );
}

export default function AuthPage() {
  return <Suspense fallback={<div className="min-h-screen grid place-items-center label">Loading…</div>}><AuthInner /></Suspense>;
}
