"use client";
/* /terms — the terms of use and the privacy note, in plain language.
   A public page: the sign-up form links to it before anyone agrees. */
import { useEffect, useState } from "react";
import { K } from "@/lib/keys";
import Link from "next/link";
import { useVocab } from "@/lib/store";

type Lang = "en" | "uz";

const T = {
  en: {
    k: "Terms", h: "Terms of Use", updated: "Last updated: 2 September 2026",
    lead: "Flamona is a place to learn English. These terms say what we promise you, and what we ask of you. Plain words, no small print.",
    sections: [
      { t: "1 · Your account", b: ["You need an account to learn here. Give a real email — it is how we return your account to you if you lose the password.", "Keep your password to yourself. Everything done from your account counts as done by you.", "One account is for one person. Sharing a Pro account between many learners is not allowed.", "If you are under 13, ask a parent before you sign up."] },
      { t: "2 · What you may do", b: ["Learn, practise, take mock tests, talk to Flamona AI, and keep your own notes and progress.", "Copy anything you wrote yourself. Your words stay yours.", "Tell others about Flamona and use your invite link."] },
      { t: "3 · What you may not do", b: ["Copy our lessons, tests or recordings in order to publish them somewhere else.", "Use Flamona AI to produce cheating material for an exam you are sitting.", "Break, scrape or overload the service, or try to reach another learner's data.", "Sell, rent or share your account."] },
      { t: "4 · Pro and payment", b: ["Free covers the road, the lessons, the games, the checkpoints, the clock and the dictionary voice.", "Pro adds the AI tutor inside lessons, unlimited speaking mocks and early access to new features.", "A launch discount lasts exactly as long as it says. When it ends, it ends.", "If a payment does not go through, Pro simply stops; nothing you learned is deleted."] },
      { t: "5 · Your work and your data", b: ["Your progress, notes and recordings belong to you. We store them so you can come back to them.", "We do not sell your data and we do not show ads.", "You can ask us to delete your account and everything in it; write to the address below and we do it.", "We keep what the service needs: your account, your progress, and the texts you send to Flamona AI so that it can answer."] },
      { t: "6 · Flamona AI", b: ["The AI is a teacher, not an oracle. It can be wrong — check anything important.", "It is not a doctor, a lawyer or a financial adviser, and should not be used as one.", "Do not send it other people's private information."] },
      { t: "7 · The service itself", b: ["We improve Flamona constantly, so pages change. Features marked “coming soon” are plans, not dated promises.", "Sometimes the service is down for maintenance or for reasons outside our hands.", "If we ever have to close a service, we will tell you in time to take your work with you."] },
      { t: "8 · Changes to these terms", b: ["If something important changes, we will say so in the app before it takes effect. Small corrections may happen quietly."] },
    ],
    contact: "Questions, deletion requests or anything else:",
    back: "← Back",
  },
  uz: {
    k: "Shartlar", h: "Foydalanish shartlari", updated: "Oxirgi yangilanish: 2-sentabr 2026",
    lead: "Flamona — ingliz tilini o'rganish joyi. Bu shartlar biz sizga nima va'da qilishimizni va sizdan nima so'rashimizni aytadi. Oddiy so'zlar bilan, mayda shriftsiz.",
    sections: [
      { t: "1 · Sizning akkauntingiz", b: ["Bu yerda o'qish uchun akkaunt kerak. Haqiqiy pochtangizni yozing — parolni yo'qotsangiz, akkauntni shu orqali qaytaramiz.", "Parolni o'zingizda saqlang. Akkauntingizdan qilingan har bir ish siz qilgan hisoblanadi.", "Bitta akkaunt — bitta odam uchun. Pro akkauntni bir necha kishi bo'lib ishlatish mumkin emas.", "13 yoshdan kichik bo'lsangiz, ro'yxatdan o'tishdan oldin ota-onangizdan so'rang."] },
      { t: "2 · Nima qilishingiz mumkin", b: ["O'rganish, mashq qilish, mock testlar topshirish, Flamona AI bilan suhbatlashish, o'z yozuvlaringiz va progressingizni yuritish.", "O'zingiz yozgan narsani xohlaganingizcha nusxalash. So'zlaringiz — sizniki.", "Flamona haqida boshqalarga aytish va taklif havolangizdan foydalanish."] },
      { t: "3 · Nima qilib bo'lmaydi", b: ["Darslar, testlar va yozuvlarimizni ko'chirib, boshqa joyda e'lon qilish.", "O'zingiz topshirayotgan imtihon uchun Flamona AI dan ko'chirma tayyorlash.", "Xizmatni buzish, avtomatik yig'ish yoki ortiqcha yuklash, boshqa o'quvchining ma'lumotiga urinish.", "Akkauntni sotish, ijaraga berish yoki bo'lishish."] },
      { t: "4 · Pro va to'lov", b: ["Bepul qism: yo'l, darslar, o'yinlar, nazorat bekatlari, Clock va lug'at ovozi.", "Pro qo'shadi: dars ichidagi AI ustoz, cheksiz Speaking mock va yangi funksiyalarga birinchi kirish.", "Launch chegirmasi aytilgan muddatgacha amal qiladi. Muddat tugasa — chindan tugaydi.", "To'lov o'tmasa, Pro shunchaki to'xtaydi; o'rgangan narsangiz o'chirilmaydi."] },
      { t: "5 · Sizning mehnatingiz va ma'lumotlaringiz", b: ["Progress, yozuvlar va ovoz yozuvlari sizniki. Biz ularni siz qaytib kelganingizda topishingiz uchun saqlaymiz.", "Ma'lumotingizni sotmaymiz va reklama ko'rsatmaymiz.", "Akkauntni va undagi hamma narsani o'chirishni so'rashingiz mumkin — quyidagi manzilga yozing, o'chiramiz.", "Faqat xizmat uchun kerak bo'lganini saqlaymiz: akkaunt, progress va Flamona AI javob berishi uchun yuborgan matnlaringiz."] },
      { t: "6 · Flamona AI", b: ["AI — ustoz, bashoratchi emas. U xato qilishi mumkin — muhim narsani tekshiring.", "U shifokor, yurist yoki moliyaviy maslahatchi emas va shunday ishlatilmasligi kerak.", "Unga boshqa odamlarning shaxsiy ma'lumotini yubormang."] },
      { t: "7 · Xizmatning o'zi", b: ["Flamonani doim yaxshilaymiz, shuning uchun sahifalar o'zgaradi. “Tez orada” deb belgilangan funksiyalar reja, sana bilan berilgan va'da emas.", "Ba'zan xizmat texnik ishlar yoki bizga bog'liq bo'lmagan sabablarga ko'ra ishlamasligi mumkin.", "Agar biror xizmatni yopishga to'g'ri kelsa, ishingizni olib qolishingiz uchun oldindan aytamiz."] },
      { t: "8 · Shartlarning o'zgarishi", b: ["Muhim narsa o'zgarsa, kuchga kirishidan oldin ilovada aytamiz. Kichik tuzatishlar sokin qilinishi mumkin."] },
    ],
    contact: "Savollar, o'chirish so'rovi yoki boshqa har qanday masala:",
    back: "← Orqaga",
  },
} as const;

export default function TermsPage() {
  const { state, applyTheme } = useVocab();
  const [lang, setLang] = useState<Lang>("en");
  useEffect(() => { try { const l = localStorage.getItem(K.introLang); if (l === "uz" || l === "en") setLang(l); } catch {} }, []);
  const pick = (l: Lang) => { setLang(l); try { localStorage.setItem(K.introLang, l); } catch {} };
  const t = T[lang];

  return (
    <main className="tm">
      <span className="tm-orn tl" aria-hidden /><span className="tm-orn tr" aria-hidden />
      <header className="tm-top">
        <Link className="tm-back" href="/">{t.back}</Link>
        <div className="tm-tools">
          <div className="tm-lang" role="group" aria-label="Language">
            <button className={lang === "en" ? "on" : ""} onClick={() => pick("en")}>English</button>
            <button className={lang === "uz" ? "on" : ""} onClick={() => pick("uz")}>O&apos;zbek</button>
          </div>
          <button className="tm-theme" onClick={() => applyTheme(state.theme === "dark" ? "light" : "dark")} aria-label="Toggle dark and light theme">
            {state.theme === "dark"
              ? <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><circle cx="12" cy="12" r="4" /><path d="M12 2v2.4M12 19.6V22M4.2 4.2 5.9 5.9M18.1 18.1l1.7 1.7M2 12h2.4M19.6 12H22M4.2 19.8 5.9 18.1M18.1 5.9 19.8 4.2" /></svg>
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>}
          </button>
        </div>
      </header>

      <article className="tm-body">
        <span className="tm-k">{t.k}</span>
        <h1>{t.h}</h1>
        <p className="tm-upd">{t.updated}</p>
        <p className="tm-lead">{t.lead}</p>
        {t.sections.map((s) => (
          <section key={s.t}>
            <h2>{s.t}</h2>
            <ul>{s.b.map((line, i) => <li key={i}>{line}</li>)}</ul>
          </section>
        ))}
        <p className="tm-contact">{t.contact} <a href="mailto:hello@flamona.app">hello@flamona.app</a></p>
      </article>

      <footer className="tm-foot">
        <span>© 2026 Flamona. As wise as an owl.</span>
        <nav><Link href="/">Home</Link><Link href="/pricing">Pricing</Link><Link href="/auth">Log in</Link></nav>
      </footer>

      <style>{`
        .tm { position: relative; min-height: 100dvh; background: var(--paper); color: var(--ink); font-family: var(--font-sans);
          padding: 14px clamp(16px,5vw,48px) 60px; overflow: hidden; }
        .tm-orn { position: absolute; top: 8px; width: 120px; height: 120px; background: url('/lessons/e-corner.webp') center / contain no-repeat; opacity: .45; pointer-events: none; }
        .tm-orn.tl { left: 6px; } .tm-orn.tr { right: 6px; transform: scaleX(-1); }
        .dark .tm-orn { filter: invert(1); }
        .tm-top { position: relative; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 12px; max-width: 760px; margin: 0 auto; padding-top: 10px; }
        .tm-back { color: var(--ink-3); text-decoration: none; font-size: 14px; font-weight: 500; }
        .tm-back:hover { color: var(--ink); }
        .tm-tools { display: flex; align-items: center; gap: 10px; }
        .tm-lang { display: inline-flex; border: 1px solid var(--line-strong); border-radius: 100px; padding: 3px; background: var(--surface); }
        .tm-lang button { border: none; background: transparent; color: var(--ink-3); cursor: pointer; font-family: var(--font-sans); font-size: 13px; font-weight: 600; padding: 7px 14px; border-radius: 100px; }
        .tm-lang button.on { background: var(--ink); color: var(--inv); }
        .tm-theme { width: 36px; height: 36px; border-radius: 50%; border: 1px solid var(--line-strong); background: var(--surface); color: var(--ink); display: grid; place-items: center; cursor: pointer; padding: 0; }
        .tm-body { position: relative; z-index: 1; max-width: 760px; margin: clamp(30px,6vh,56px) auto 0; }
        .tm-k { font-family: var(--font-mono); font-size: 11px; letter-spacing: .22em; text-transform: uppercase; color: var(--ink-3); }
        .tm-body h1 { margin: 12px 0 0; font-family: var(--font-display); font-size: clamp(32px,5.4vw,54px); font-weight: 700; letter-spacing: -.03em; line-height: 1.05; }
        .tm-upd { margin: 10px 0 0; font-family: var(--font-mono); font-size: 11px; letter-spacing: .1em; color: var(--ink-4); }
        .tm-lead { margin: 18px 0 0; font-size: 16.5px; line-height: 1.65; color: var(--ink-2); }
        .tm-body h2 { margin: 34px 0 0; font-family: var(--font-display); font-size: 20px; font-weight: 600; letter-spacing: -.01em; }
        .tm-body ul { margin: 10px 0 0; padding-left: 20px; }
        .tm-body li { margin: 7px 0; font-size: 15px; line-height: 1.6; color: var(--ink-2); }
        .tm-contact { margin: 34px 0 0; padding-top: 18px; border-top: 1px solid var(--line); font-size: 14.5px; color: var(--ink-2); }
        .tm-contact a { color: var(--ink); }
        .tm-foot { max-width: 760px; margin: 40px auto 0; padding-top: 20px; border-top: 1px solid var(--line); display: flex; flex-wrap: wrap; gap: 12px 22px; justify-content: space-between; color: var(--ink-4); font-size: 13px; }
        .tm-foot nav { display: flex; gap: 20px; }
        .tm-foot a { color: var(--ink-3); text-decoration: none; } .tm-foot a:hover { color: var(--ink); }
        @media (max-width: 640px) { .tm-orn { width: 80px; height: 80px; } }
      `}</style>
    </main>
  );
}
