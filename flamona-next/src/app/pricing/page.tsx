"use client";
/* Pricing — structure ported 1:1 from the legacy /pricing.html:
   page head (eyebrow → h1 → lede → promo pill) → four plans
   (Free / Standard / Pro·featured / Ultra) → pay note → FAQ →
   checkout modal (Humo card transfer + Click/Payme + Telegram confirm).
   Mounted inside the legacy top nav + footer chrome. */
import Link from "next/link";
import { track } from "@/lib/analytics";
import { useEffect, useState } from "react";
import { useVocab } from "@/lib/store";
import Nav from "@/components/Nav";
import AppShell from "@/components/AppShell";
import Footer from "@/components/Footer";

const CSS = `
.page-head { padding: 48px 0 6px; text-align: center; }
.page-head h1 { font-family: var(--font-display), Georgia, serif; font-size: clamp(38px, 6vw, 60px); font-weight: 700; letter-spacing: -.03em; line-height: 1.02; margin-top: 14px; }
.page-head .eyebrow { justify-content: center; }
.page-head p { margin: 14px auto 0; color: var(--ink-2); font-weight: 300; font-size: 16px; max-width: 52ch; line-height: 1.6; }
.promo { display: inline-flex; align-items: center; gap: 8px; margin: 22px auto 0; background: var(--ink); color: var(--inv); border-radius: 100px; padding: 8px 18px; font-family: var(--font-mono); font-size: 12px; letter-spacing: .04em; }

.plans { display: flex; flex-wrap: wrap; justify-content: center; gap: 18px; margin: 40px auto 20px; max-width: 1000px; align-items: stretch; }
.plan { flex: 1 1 290px; min-width: 270px; max-width: 330px; border: 1px solid var(--line); border-radius: 22px; background: var(--surface); padding: 30px 26px; display: flex; flex-direction: column; transition: transform .2s, border-color .2s, box-shadow .2s; position: relative; }
.plan:hover { transform: translateY(-4px); box-shadow: var(--shadow); }
.plan.featured { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }
.plan .tag { position: absolute; top: -12px; left: 50%; transform: translateX(-50%); background: var(--ink); color: var(--inv); font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; padding: 5px 14px; border-radius: 100px; white-space: nowrap; }
.plan h3 { font-family: var(--font-display), Georgia, serif; font-size: 24px; font-weight: 700; letter-spacing: -.01em; }
.plan .plan-sub { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); margin-top: 4px; }
.price { margin: 20px 0 6px; display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap; }
.price .now { font-family: var(--font-display), Georgia, serif; font-size: 40px; font-weight: 700; letter-spacing: -.02em; line-height: 1; }
.price .cur { font-family: var(--font-mono); font-size: 13px; color: var(--ink-3); }
.price .was { font-family: var(--font-mono); font-size: 14px; color: var(--ink-4); text-decoration: line-through; }
.per { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); }
.save { display: inline-block; margin-top: 10px; font-family: var(--font-mono); font-size: 10px; letter-spacing: .06em; text-transform: uppercase; border: 1px solid var(--line-strong); border-radius: 100px; padding: 4px 10px; color: var(--ink-2); }
.feats { list-style: none; margin: 22px 0; padding: 0; display: flex; flex-direction: column; gap: 11px; flex: 1; }
/* the line must read as one sentence: a flex row turned every <b> into its
   own column, so "AI grading" and "of your summary" sat side by side */
.feats li { display: block; position: relative; padding-left: 28px; font-size: 14px; line-height: 1.5; color: var(--ink-2); }
.feats li .ck { position: absolute; left: 0; top: 2px; width: 18px; height: 18px; border-radius: 50%; background: var(--paper-2); color: var(--ink); display: grid; place-items: center; font-size: 10px; }
.feats li b { font-weight: 600; color: var(--ink); }
.feats li.off { color: var(--ink-4); }
.feats li.off .ck { background: transparent; color: var(--ink-4); }
.plan .btn { width: 100%; justify-content: center; }

.pay-note { text-align: center; font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); margin: 10px 0 8px; }

/* checkout modal */
.co { position: fixed; inset: 0; z-index: 200; background: color-mix(in srgb, var(--paper) 50%, #000); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; padding: 22px; overflow-y: auto; }
.co.open { display: flex; }
.co-box { width: min(440px, 100%); background: var(--paper); border: 1px solid var(--line); border-radius: 20px; padding: 28px; box-shadow: var(--shadow-lg); max-height: calc(100vh - 44px); max-height: calc(100dvh - 44px); overflow-y: auto; -webkit-overflow-scrolling: touch; }
@media (max-width: 480px) {
  .co { padding: 10px; align-items: flex-start; }
  .co-box { padding: 20px 18px; border-radius: 16px; max-height: calc(100dvh - 20px); }
}
.co-box h3 { font-family: var(--font-display), Georgia, serif; font-size: 24px; font-weight: 700; }
.co-line { display: flex; justify-content: space-between; align-items: baseline; padding: 14px 0; border-bottom: 1px solid var(--line); font-size: 14px; }
.co-line b { font-family: var(--font-display), Georgia, serif; font-size: 20px; }
.co-total { display: flex; justify-content: space-between; align-items: baseline; margin: 16px 0 20px; }
.co-total .t { font-family: var(--font-display), Georgia, serif; font-size: 28px; font-weight: 700; }
.pay-card { border: 1px solid var(--line-strong); border-radius: 13px; padding: 12px 14px; margin: 4px 0 16px; }
.pay-card-lbl { font-family: var(--font-mono); font-size: 9px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-3); }
.pay-card-num { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 6px; font-family: var(--font-mono); font-size: 18px; font-weight: 600; letter-spacing: .04em; color: var(--ink); }
.copy-btn { font-family: var(--font-mono); font-size: 11px; border: 1px solid var(--line-strong); border-radius: 8px; padding: 5px 11px; background: var(--paper); color: var(--ink-2); cursor: pointer; flex: none; }
.copy-btn:hover { border-color: var(--ink); color: var(--ink); }
.pay-steps { margin: 0 0 18px; padding-left: 20px; display: flex; flex-direction: column; gap: 9px; }
.pay-steps li { font-size: 13.5px; line-height: 1.5; color: var(--ink-2); }
.co-tg { width: 100%; justify-content: center; margin-bottom: 12px; }
.pay-apps { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 16px; }
@media (max-width: 480px) { .pay-apps { grid-template-columns: 1fr; } }
.pay-app { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 13px; border: 1px solid var(--line-strong); border-radius: 12px; background: var(--paper); color: var(--ink); font-family: var(--font-sans); font-size: 14px; font-weight: 600; cursor: pointer; transition: all .15s; }
.pay-app:hover { border-color: var(--ink); }
.promo-field { display: flex; gap: 8px; margin: 8px 0 4px; }
.promo-field input { flex: 1; background: var(--paper-2); border: 1px solid var(--line-strong); border-radius: 10px; padding: 11px 13px; font-family: var(--font-mono); font-size: 14px; letter-spacing: .04em; color: var(--ink); outline: none; text-transform: uppercase; }
.promo-field input:focus { border-color: var(--ink); }
.co-promo-msg { font-family: var(--font-mono); font-size: 11px; min-height: 14px; margin-bottom: 8px; }
.co-promo-msg.ok { color: #3c7a4e; } .co-promo-msg.no { color: #a84a5e; }
.co-x { float: right; background: none; border: none; color: var(--ink-3); font-size: 18px; cursor: pointer; }
.co-fine { font-family: var(--font-mono); font-size: 10px; color: var(--ink-4); margin-top: 14px; text-align: center; line-height: 1.5; }

.faq { max-width: 680px; margin: 56px auto 0; }
.faq h2 { font-family: var(--font-display), Georgia, serif; font-size: 28px; font-weight: 700; text-align: center; margin-bottom: 22px; }
.faq details { border: 1px solid var(--line); border-radius: 14px; padding: 4px 18px; margin-bottom: 10px; background: var(--surface); }
.faq summary { font-family: var(--font-sans); font-weight: 600; font-size: 15px; padding: 14px 0; cursor: pointer; list-style: none; }
.faq summary::-webkit-details-marker { display: none; }
.faq details[open] summary { border-bottom: 1px solid var(--line); }
.faq p { font-size: 14px; color: var(--ink-2); line-height: 1.6; padding: 12px 0; }

@media (max-width: 880px) { .plans { max-width: 420px; margin-left: auto; margin-right: auto; } }

/* fade-up reveals (legacy vw.js motion) */
.fade-up { opacity: 0; transform: translateY(20px) scale(.985); filter: blur(6px); transition: opacity .75s cubic-bezier(.16,.84,.28,1), transform .75s cubic-bezier(.16,.84,.28,1), filter .75s cubic-bezier(.16,.84,.28,1); }
.fade-up.in { opacity: 1; transform: none; filter: blur(0); }
.d1 { transition-delay: .07s; } .d2 { transition-delay: .14s; } .d3 { transition-delay: .21s; }
@media (prefers-reduced-motion: reduce) { .fade-up { opacity: 1; transform: none; filter: none; } }

.trial-banner { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; justify-content: center; text-align: center; margin: 18px auto 0; max-width: 640px; border: 1.5px solid var(--bad); border-radius: 14px; background: color-mix(in srgb, var(--bad) 8%, transparent); color: var(--bad); padding: 14px 18px; font-size: 14.5px; font-weight: 600; }
`;

const CARD = "9860606747830671";
const CARD_PRETTY = "9860 6067 4783 0671";
const fmt = (n: number | string) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");

function Ck() { return <span className="ck">✓</span>; }

export default function Pricing() {
  const { user, access } = useVocab();
  const [co, setCo] = useState<{ plan: string; base: number } | null>(null);
  const [copied, setCopied] = useState(false);

  /* reveal the fade-up elements once mounted (legacy VW.reveal) */
  useEffect(() => {
    const t = requestAnimationFrame(() => {
      document.querySelectorAll(".fade-up:not(.in)").forEach((el) => el.classList.add("in"));
    });
    return () => cancelAnimationFrame(t);
  }, []);

  const acc = access();
  const expired = !!user && acc.expired;
  const amount = co ? co.base : 0;

  async function copyCard(): Promise<boolean> {
    try { await navigator.clipboard.writeText(CARD); return true; } catch { return false; }
  }
  async function onCopyCard() {
    const ok = await copyCard();
    if (ok) { setCopied(true); setTimeout(() => setCopied(false), 1500); }
  }
  async function payVia(url: string) {
    await copyCard();
    window.open(url, "_blank", "noopener");
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  const tgMsg = [
    "Flamona — to'lov tasdiqlash / payment",
    `Ism (Name): ${(user && user.name) || "—"}`,
    `Email: ${(user && user.email) || "—"}`,
    `Sana (Date): ${todayStr()}`,
    `Tarif (Plan): ${co?.plan || "Pro"}`,
    `Summa (Amount): ${fmt(amount)} so'm`,
  ].join("\n");
  const tgHref = `https://t.me/FlamonaAdmin?text=${encodeURIComponent(tgMsg)}`;

  const open = (plan: string, base: number) => { track("pro_click", { plan }); setCo({ plan, base }); };

  /* a signed-in learner should not be thrown out of the app's own frame just
     to look at the plans — same sidebar, same chrome, one page */
  const body = (
    <>
      <style>{CSS}</style>
      {!user && <Nav />}
      <main className="wrap">
        <div id="trialEndedBanner">
          {expired && (
            <div className="trial-banner"><span>◢ Your 7-day free trial has ended. Choose a plan below to keep your full access.</span></div>
          )}
        </div>
        <header className="page-head">
          <div className="eyebrow fade-up"><span className="rule" />Pricing · Simple &amp; fair</div>
          <h1 className="fade-up d1">Free, then three steps up.</h1>
          <p className="fade-up d2">The course is free: every book, every unit, the whole Lifelong Learning road, the placement test, the exercises, and Flamona Free to help you through them. What you pay for is more AI — stronger models, bigger allowances, and a speaking coach who listens.</p>
          <div className="promo fade-up d2">✸ Invite <b>5 friends</b> (free signups count!) and get <b>1 month of Pro</b> automatically — grab your link on the <Link href="/profile" style={{ color: "inherit", textDecoration: "underline" }}>profile page</Link>.</div>
          <div className="promo fade-up d2" style={{ display: "none" }}>🎉 Use a promo code — 3 000 so&apos;m off all plans</div>
        </header>

        <section className="plans fade-up d3 in">
          {/* FREE */}
          <div className="plan">
            <h3>Free</h3>
            <div className="plan-sub">The whole library, and Flamona Free</div>
            <div className="price"><span className="now">0</span><span className="cur">so&apos;m</span></div>
            <div className="per">forever</div>
            <ul className="feats">
              <li><Ck /><b>All 6 Essential books — every unit</b>, plus Destination B1 and the SAT Math lists</li>
              <li><Ck /><b>The Lifelong Learning road</b> — 55 stops, 42 lessons, checkpoints and rewards</li>
              <li><Ck /><b>Eight kinds of practice</b> in every lesson, marked as you go</li>
              <li><Ck /><b>The placement test</b> — 60 questions, A1 to C2, as often as you like</li>
              <li><Ck /><b>Every article and every video</b> — read, listen, transcripts</li>
              <li><Ck />Flashcards, spaced review, all test modes and writing practice</li>
              <li><Ck /><b>Flamona Free AI</b> — 25K tokens <b>every week</b> for chat, lesson help and exercise marking</li>
              <li><Ck /><b>AI Speaking — 8 minutes a week</b></li>
              <li className="off"><span className="ck">✕</span>Flamona Fast, Wise and Genius; summary grading; transcript checking</li>
            </ul>
            <Link className="btn btn-ghost" href="/auth?mode=register">Get started</Link>
          </div>

          {/* STANDARD */}
          <div className="plan">
            <h3>Standard</h3>
            <div className="plan-sub">+ Flamona Fast, and your writing read</div>
            <div className="price"><span className="now">39 000</span><span className="cur">so&apos;m</span></div>
            <div className="per">/ month</div>
            <ul className="feats">
              <li><Ck />Everything in Free</li>
              <li><Ck /><b>Flamona Fast</b> — 90K tokens <b>every week</b>, three and a half times the free allowance</li>
              <li><Ck /><b>AI grading</b> of your summaries and retellings</li>
              <li><Ck /><b>Transcript check</b> — every word you type verified</li>
              <li><Ck /><b>AI Speaking — 15 minutes a week</b></li>
              <li><Ck />&quot;Learn more with AI&quot; in a lesson, on Flamona Fast</li>
              <li className="off"><span className="ck">✕</span>Flamona Wise and Genius, the speaking coach</li>
            </ul>
            <button className="btn btn-primary" data-plan="Standard" data-base="39000" onClick={() => open("Standard", 39000)}>Choose Standard</button>
          </div>

          {/* PRO */}
          <div className="plan featured">
            <span className="tag">Most popular</span>
            <h3>Pro</h3>
            <div className="plan-sub">The full assistant + a speaking coach</div>
            <div className="price"><span className="now">99 000</span><span className="cur">so&apos;m</span></div>
            <div className="per">/ month</div>
            <ul className="feats">
              <li><Ck />Everything in Standard</li>
              <li><Ck /><b>Flamona Wise</b> — 40K tokens a month of the deeper model</li>
              <li><Ck /><b>Flamona Fast — 250K a week</b>, nearly three times the Standard allowance</li>
              <li><Ck /><b>AI Speaking — 35 minutes a week</b>, with IELTS mock feedback</li>
              <li><Ck />Talk one-to-one with Flamona, your coach</li>
              <li><Ck />Extra speaking minutes: 3 000 so&apos;m each</li>
              <li className="off"><span className="ck">✕</span>Flamona Genius, certificates, early access</li>
            </ul>
            <button className="btn btn-primary" data-plan="Pro" data-base="99000" onClick={() => open("Pro", 99000)}>Choose Pro</button>
          </div>

          {/* ULTRA */}
          <div className="plan">
            <span className="tag">Best value</span>
            <h3>Ultra</h3>
            <div className="plan-sub">Every model, the most time</div>
            <div className="price"><span className="now">129 000</span><span className="cur">so&apos;m</span></div>
            <div className="per">/ month</div>
            <ul className="feats">
              <li><Ck />Everything in Pro</li>
              <li><Ck /><b>Flamona Genius</b> — the strongest model, 30K tokens a month</li>
              <li><Ck /><b>Fast 400K a week · Wise 80K a month</b> — double the Pro allowance</li>
              <li><Ck /><b>AI Speaking — 50 minutes a week</b></li>
              <li><Ck />First access to everything on the Coming soon list</li>
              <li><Ck />Early access to new books and units</li>
              <li><Ck />Completion certificate</li>
              <li><Ck />Priority answers when Flamona is busy</li>
            </ul>
            <button className="btn btn-primary" data-plan="Ultra" data-base="129000" onClick={() => open("Ultra", 129000)}>Choose Ultra</button>
          </div>
        </section>

        <div className="pay-note fade-up">Prices in Uzbek so&apos;m (UZS) · cancel anytime</div>

        <section className="faq fade-up">
          <h2>Questions</h2>
          <details><summary>What exactly is free?</summary><p>All the content. Every book and every unit — Essential 1–6, Destination B1 and SAT Math — plus word lists, flashcards, writing practice, every test mode and spaced review. And every article and every video: read them, listen to them, read the transcripts, look up words, keep notes. No limit, no card needed.</p></details>
          <details><summary>Then what am I paying for?</summary><p>The heavy AI. Quizzes, word meanings, article audio and video summaries are free for everyone. A plan buys the parts where a model reads <i>your</i> work: grading the summary you wrote, grading the retelling you spoke, checking your transcript word by word — plus Flamona AI, IELTS mock feedback and more speaking minutes.</p></details>
          <details><summary>Can I switch or cancel?</summary><p>Yes — you can upgrade, downgrade or cancel at any time. Your access stays active until the end of the period you paid for.</p></details>
          <details><summary>How do I pay?</summary><p>Payment is in Uzbek so&apos;m via Click, Payme or a Humo card transfer. Choose a plan above to see the checkout.</p></details>
          <details><summary>Which plans include the AI Speaking coach?</summary><p>Everyone gets to speak now. Free has <b>8 minutes a week</b>, Standard 15 — that is one full 8-minute call, and it renews every week. Pro has 35 min/week and Ultra 50 min/week. A single call is capped at 8 minutes on every plan. Ran out? Extra minutes are 3 000 so&apos;m each.</p></details>
          <details><summary>What are AI tokens (Fast / Wise / Genius)?</summary><p>Tokens power Flamona&apos;s AI — chat, article &amp; listening tasks and IELTS mock feedback. <b>Fast</b> is the quick everyday model, <b>Wise</b> reasons more deeply, <b>Genius</b> is the most powerful. <b>Fast refills every week</b> (every Monday), Wise and Genius at the start of each month. Your balance is shown right inside the model menu.</p></details>
        </section>
      </main>

      {/* CHECKOUT MODAL */}
      <div className={`co${co ? " open" : ""}`} id="checkout" onClick={(e) => { if (e.target === e.currentTarget) setCo(null); }}>
        <div className="co-box">
          <button className="co-x" id="coClose" aria-label="Close" onClick={() => setCo(null)}>✕</button>
          <h3 id="coTitle">{co?.plan || "Pro"}</h3>
          <div className="co-line"><span>Plan</span><b id="coPlan">{co?.plan || "Pro"} · monthly</b></div>
          <div className="co-line"><span>Price</span><span id="coBase">{fmt(amount)} so&apos;m</span></div>
          <div className="promo-field" style={{ display: "none" }}>
            <input id="coPromo" placeholder="Promo code (optional)" autoComplete="off" autoCapitalize="characters" />
            <button className="copy-btn" id="coApply" type="button">Apply</button>
          </div>
          <div className="co-promo-msg" id="coPromoMsg" style={{ display: "none" }} />
          <div className="co-line" id="coDiscLine" style={{ display: "none" }}><span>Promo discount</span><span id="coDisc">0</span></div>
          <div className="co-total"><span>Total today</span><span className="t" id="coNow">{fmt(amount)} so&apos;m</span></div>
          <div className="pay-card">
            <span className="pay-card-lbl">Transfer to · Humo</span>
            <div className="pay-card-num"><span id="cardNum">{CARD_PRETTY}</span><button className="copy-btn" id="copyCard" onClick={onCopyCard}>{copied ? "Copied ✓" : "Copy"}</button></div>
          </div>
          <div className="pay-apps">
            <button className="pay-app" id="payClick" onClick={() => payVia("https://click.uz")}>Pay with Click</button>
            <button className="pay-app" id="payPayme" onClick={() => payVia("https://payme.uz")}>Pay with Payme</button>
          </div>
          <ol className="pay-steps">
            <li>Tap <b>Click</b> or <b>Payme</b> — the card number is copied automatically; paste it and enter the amount on the card-transfer screen.</li>
            <li>Take a screenshot of the successful payment.</li>
            <li>Tap <b>Send to @FlamonaAdmin</b> below — your <b>name, email, date and plan</b> are added to the message automatically. Just attach the screenshot in Telegram and send.</li>
            <li>We activate your plan after confirming the payment.</li>
          </ol>
          <a className="btn btn-primary co-tg" id="coTg" href={tgHref} target="_blank" rel="noopener noreferrer" onClick={() => track("pro_send", { plan: co?.plan || "Pro" })}>Send to @FlamonaAdmin →</a>
          <div className="co-fine">Manual activation — usually within a few hours.</div>
        </div>
      </div>

      {!user && <Footer />}
    </>
  );
  return user ? <AppShell>{body}</AppShell> : body;
}
