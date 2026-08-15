"use client";
import Link from "next/link";
import { useVocab } from "@/lib/store";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { Check } from "@/components/Icons";

const PLANS = [
  { id: "free", name: "Trial", price: "Free", sub: "3 days", cta: "Start free", href: "/auth?mode=register",
    features: ["Full access for 3 days", "Books 5 & 6 — 800 words", "Audio, flashcards & quizzes", "Progress saved to your account"], featured: false },
  { id: "pro", name: "Pro", price: "$6", sub: "per month", cta: "Go Pro", href: "/auth?mode=register",
    features: ["Everything in Trial, forever", "Unlimited spaced review", "Leaderboard & achievements", "All future books included", "Priority new-word audio"], featured: true },
  { id: "life", name: "Lifetime", price: "$59", sub: "one time", cta: "Buy once", href: "/auth?mode=register",
    features: ["Everything in Pro", "Pay once, keep forever", "Every future book & feature", "Support an indie project"], featured: false },
];

export default function Pricing() {
  const { isPro, access } = useVocab();
  return (
    <>
      <Nav />
      <main className="wrap py-12">
        <div className="text-center max-w-[640px] mx-auto">
          <div className="eyebrow justify-center"><span className="rule" />Pricing</div>
          <h1 className="mt-3 font-display text-[clamp(36px,5.5vw,60px)] font-semibold tracking-tightest leading-[1.02]">Simple, honest pricing.</h1>
          <p className="mt-4 text-ink-2 font-light text-[16px] leading-relaxed">Start free for three days — no card required. Upgrade only if it earns a place in your routine.</p>
          {isPro() && <div className="mt-4 pill mx-auto w-max"><Check size={13} /> You're on Pro</div>}
        </div>

        <div className="mt-12 grid md:grid-cols-3 gap-4 max-w-[1000px] mx-auto">
          {PLANS.map((p) => (
            <div key={p.id} className={`card p-7 flex flex-col relative ${p.featured ? "bg-ink text-inv border-ink" : ""}`}>
              {p.featured && <span className="absolute -top-3 left-7 chip bg-ink text-inv" style={{ background: "var(--ink)", color: "var(--inv)" }}>Most popular</span>}
              <div className={`label ${p.featured ? "text-inv opacity-60" : ""}`}>{p.name}</div>
              <div className="mt-4 flex items-baseline gap-2">
                <span className="font-display text-[48px] font-semibold tracking-tightest leading-none">{p.price}</span>
                <span className={`font-mono text-[11px] ${p.featured ? "text-inv opacity-60" : "text-ink-3"}`}>{p.sub}</span>
              </div>
              <ul className="mt-6 space-y-3 flex-1">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-[14px] leading-relaxed">
                    <Check size={16} className={p.featured ? "text-inv mt-0.5 shrink-0" : "text-ink mt-0.5 shrink-0"} />
                    <span className={p.featured ? "opacity-90" : "text-ink-2"}>{f}</span>
                  </li>
                ))}
              </ul>
              <Link href={p.href} className={`btn mt-7 w-full ${p.featured ? "" : "btn-primary"}`} style={p.featured ? { background: "var(--paper)", color: "var(--ink)" } : undefined}>
                {p.cta} <span className="ar">→</span>
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center mt-10 text-ink-4 font-mono text-[11px]">{access().trial && !access().pro ? `Trial: ${access().daysLeft} days left` : ""} · Prices in USD · Cancel anytime</p>
      </main>
      <Footer />
    </>
  );
}
