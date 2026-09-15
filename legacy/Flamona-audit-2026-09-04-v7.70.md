# Flamona — to'liq ilova tekshiruvi

*v7.70 · 4-sentabr 2026 · flamona.app jonli · tekshiruv: build, backend, kontent, jonli sayt*

---

## Qisqacha xulosa

Ilova **sog'lom**. Build toza, TypeScript toza, jonli saytda 32 ta yo'lning hammasi ishlaydi, 7 kun ichida birorta runtime xatosi yo'q, Reading kontenti 800 ta savolgacha tekshirildi va bittasi ham buzuq emas.

Uchta narsa launch'gacha tuzatilishi kerak: **SEO canonical xatosi** (Google ichki sahifalarni indekslamaydi), **Listening audiosi GitHub'da turibdi** (ishlab chiqarish uchun yaramaydi), va **xato chegaralari (error boundaries) umuman yo'q**.

---

## 1. Nima tekshirildi va natijasi

| Tekshiruv | Natija |
|---|---|
| `tsc --noEmit` (v7.70) | ✅ 0 xato |
| `next build` (v7.70) | ✅ 0 xato, 0 ogohlantirish, 51 yo'l, 48 s |
| Jonli sayt — 32 ta yo'l | ✅ hammasi 200; 404 sahifasi ham to'g'ri |
| Jonli versiya | ✅ v7.70 (`/mock/listening/[slug]` javob beradi) |
| Vercel deploy (oxirgi 20 ta) | ✅ hammasi READY |
| Vercel runtime xatolari (7 kun) | ✅ 0 ta |
| Supabase holati | ✅ ACTIVE_HEALTHY |
| Reading kontenti (20 ta test) | ✅ pastda batafsil |
| Band jadvallari | ✅ rasmiy IELTS jadvaliga mos |
| Admin himoyasi | ✅ mustahkam (pastda) |
| Mijoz kodida sir/kalit | ✅ yo'q (faqat anon key — bu normal) |
| `console.log` qoldiqlari | ✅ 0 ta |
| `<img>` `alt`siz | ✅ 0 ta |

### Reading kontenti — chuqur tekshiruv

20 ta testning **hammasi** skript bilan tekshirildi (avvalgi hisobotda faqat 3 tasi edi):

- 20 test × 40 savol = **800 savol**, har birida raqam 1–40, takror yo'q, tushib qolgani yo'q
- Har bir savolda `answer`, `explain` va `passage` bor — **bittasi ham bo'sh emas**
- **261 ta yozma javob** (summary, table, short, sentence): hammasi o'z matnida **so'zma-so'z topildi**, va bittasi ham 3 so'zdan oshmaydi
- `reading_band(0…40)` va `listening_band` — rasmiy Academic jadvaliga to'liq mos

Ya'ni: javob kaliti ishonchli. Bu eng qimmat qism edi va u joyida.

### Admin himoyasi — Supabase advisor'iga ishonmang

Advisor 221 ta "SECURITY DEFINER funksiyasini hamma chaqira oladi" ogohlantirishi beradi. Men `admin_ok` ni ochib ko'rdim:

```sql
-- p_email va p_pass e'tiborga olinmaydi
select public.is_owner();   -- app_owners + auth.uid()
```

Ya'ni parol emas, **auth.uid() tekshiriladi**. `anon` uchun `is_owner()` false → `unauthorized`. Himoya joyida, ogohlantirishlar noto'g'ri xavotir.

**Lekin:** 27 ta `admin_*` funksiyada `p_email`/`p_pass` parametrlari hali ham turibdi va admin panel ularni har chaqiruvda yuboradi — hech qayerda ishlatilmaydigan parolni tarmoqqa chiqarish. Ularni signaturadan olib tashlash kerak.

---

## 2. Launch'gacha tuzatiladigan uchta narsa

### 🔴 P1 — Har bir sahifa o'zini bosh sahifa deb e'lon qilyapti

`src/app/layout.tsx`:

```ts
alternates: { canonical: "https://flamona.app" }
```

47 ta sahifaning **hammasi** `"use client"`, va `metadata` faqat root layout'da eksport qilingan. Demak bu canonical hamma sahifaga tarqaladi. Jonli tekshirdim:

```
/pricing → <link rel="canonical" href="https://flamona.app"/>
/clock   → <link rel="canonical" href="https://flamona.app"/>
```

Ayni paytda `/pricing`, `/terms`, `/product-video` **sitemap.xml ichida** va robots'da `Allow`. Ya'ni saytning o'zi Google'ga: "bu sahifalarni indekslama, asli bosh sahifa" deb aytyapti. Marketing rejasi butun trafikni saytga olib boradi — bu holatda `/pricing` qidiruvda umuman chiqmaydi.

Yana: hamma sahifada bitta `<title>` — *Flamona · Lifelong Learning*.

**Tuzatish:** root'dan `alternates.canonical` ni olib tashlash. Keyin ochiq sahifalarni ikkiga bo'lish: `page.tsx` (server, `metadata` eksport qiladi) + `Client.tsx` (`"use client"`). Kamida `/`, `/pricing`, `/terms`, `/product-video`, `/intro` uchun. Bu ~1 soatlik ish.

Kichik: `/intro` robots'da ruxsat etilgan, lekin sitemap'da yo'q.

### 🔴 P1 — Listening audiosi shaxsiy GitHub repozitoriysida

```
https://raw.githubusercontent.com/foziljon155-glitch/jbh/29512a7.../0904.MP3
25 MB · content-type: application/octet-stream · cache-control: max-age=300
```

Uchta muammo:

1. GitHub raw'ni CDN sifatida ishlatish ularning shartlariga zid — istalgan payt cheklanishi mumkin
2. `application/octet-stream` — MP3 emas; ba'zi brauzerlar (ayniqsa Safari) bunday faylni to'g'ri o'ynatmaydi
3. Repozitoriy boshqa odamniki. O'chirilsa yoki nomi o'zgarsa, Listening mock **to'liq ishlamay qoladi**

**Tuzatish:** Supabase Storage'ga ko'chirish (ochiq bucket, uzoq cache, to'g'ri `audio/mpeg`). 25 MB — bir martalik ish.

### 🟠 P2 — Xato chegaralari umuman yo'q

Butun ilovada birorta `error.tsx`, `global-error.tsx` yoki `loading.tsx` yo'q. 47 sahifaning hammasi client komponent — bittasida render xatosi bo'lsa, foydalanuvchi Next.js'ning xom xato ekranini ko'radi.

**Tuzatish:** `src/app/global-error.tsx` va `src/app/(app)/error.tsx` — ikkita kichik fayl, monoxrom uslubda "Xatolik. Qayta urinish" tugmasi bilan.

---

## 3. Keyingi navbatdagilar

### 🟠 P2 — 20 ta Reading testdan 14 tasi `draft = true`

`academic-7` … `academic-20` qoralamada. Faqat 6 tasi ochiq. Agar bu ataylab bo'lmasa — o'quvchilar 20 tadan 6 tasini ko'ryapti. Kontenti tekshirildi va toza, chiqarishga tayyor.

### 🟠 P2 — Content-Security-Policy yo'q

`vercel.json` da `nosniff`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy` bor — CSP yo'q.

Bu bilan bog'liq: uch joyda bazadan kelgan HTML to'g'ridan-to'g'ri render qilinadi —

- `PassagePane.tsx` → `passage.figure.svg`
- `ReadingRoom.tsx`, `ListeningRoom.tsx` → `boldLimits(g.instruction)`

Hozir bu kontentni faqat admin yozadi, shuning uchun xavf yo'q. Lekin admin panel orqali test qo'shish ochilganda, CSP + SVG tozalash kerak bo'ladi.

### 🟡 P3 — Rasmlar

61 ta `<img>`, `next/image` umuman ishlatilmagan, **0 tasida `width`+`height`**, faqat 5 tasida `loading="lazy"`. O'lchamsiz rasm — sahifa yuklanganda kontent sakraydi (CLS). Rasmlar `.webp` bo'lgani yaxshi, lekin `width`/`height` qo'shish va qolganlariga `lazy` berish arzon yutuq.

### 🟡 P3 — Supabase sozlamalari

- **Leaked password protection o'chiq** — Auth sozlamalarida bitta tugma. Buzilgan parollarni HaveIBeenPwned bo'yicha tekshiradi
- `reading_band`, `listening_band`, `placement_limit` — `search_path` o'rnatilmagan. Ular sof funksiyalar, xavf yo'q, lekin bir qatorlik tuzatish
- 33 ta jadval "RLS yoqilgan, siyosat yo'q" — bu **ataylab**: hamma kirish SECURITY DEFINER RPC orqali. Xavfsiz. `schema.sql` ga izoh qo'shing, keyinchalik kimdir buni "tuzatib" yubormasin

---

## 4. Kod va repozitoriy tartibi

Bu texnik xato emas, lekin eng katta xavf shu yerda.

**Ulangan papkadagi `flamona-next/` eskirgan.** U 4-sentabr 05:05 dagi nusxa (≈ v5.x). Jonli kod — v7.70. Ikkisi orasida 30+ fayl farqi: butun `ExamRoom` to'plami (`ReadingRoom`, `ListeningRoom`, `ExamPassage`, `ExamGrid`, `PassagePane`, `examSkin`), `lib/band.ts`, `lib/listening-mock.ts`, `admin/UsageSection.tsx`, `/mock/listening/[slug]`.

Jonli kodning yagona nusxasi — `Claude outputs/fn-v7.70-code.tar.gz`.

Va git holati:

```
52cd26b 009th step
59425fb first commit
9674ad1 first commit
97e2c4f first commit
```

...eski statik saytniki, o'nlab commit qilinmagan o'zgarishlar bilan. **Ishlab chiqarilayotgan kod hech qanday versiya nazoratida emas.**

Bu — bitta o'chirilgan papka bilan hamma narsani yo'qotish demakdir. Tavsiya: v7.70 ni yangi git repozitoriysiga (GitHub private) qo'yish va shundan deploy qilish. Bir soatlik ish, keyin har bir versiya tiklanadigan bo'ladi.

Yana ikkita kichik narsa:

- `.vercelignore` hali ham shunday deydi: `flamona-next/  # the unfinished Next.js rewrite`. Endi bu — butun mahsulot. Fayl chalg'ituvchi
- `public/lessons/` (130 ta rasm) v7.70 arxivida yo'q, garchi jonli saytda bor. Arxiv to'liq emas
- `WordCard.tsx` hech qayerdan chaqirilmaydi

---

## 5. Foydalanish raqamlari (bugungi holat)

| | |
|---|---|
| Foydalanuvchilar | 47 (oxirgi 7 kunda +2) |
| Qurilmalar | 30 |
| Xabarlar | 112 |
| Reading urinishlari | 11 (8 tasi tashlab ketilgan) |
| Listening urinishlari | 5 |
| Speaking | 6 |
| Maqolalar | 17 |
| Listening videolari | 15 |
| **AI chaqiruvlari** | **jami 2 ta**, oxirgisi 4-sentabr 09:30 |

Oxirgi qator e'tibor talab qiladi. 47 foydalanuvchida `ai_calls` jadvalida umuman 2 ta yozuv bor. Yo AI chat deyarli ishlatilmayapti, yo jurnalga yozish faqat bitta surface'da ulangan. Marketing rejasidagi o'lchovlar shu jadvalga tayansa, launch'gacha aniqlashtirish kerak.

Reading urinishlarining 11 tasidan 3 tasi yakunlangan va uchalasi ham 0 ball. Tekshirdim — bu xato emas: ikkitasida javoblar bo'sh `{}`, uchinchisida "adasdas" kabi sinov matni. Baholash to'g'ri ishlagan, `marks` 40 tasi ham to'ldirilgan.

---

## 6. Tartib bo'yicha tavsiya

**Launch'dan oldin (yarim kun):**

1. Canonical'ni olib tashlash + 5 ta ochiq sahifaga o'z `metadata`si
2. Listening audiosini Supabase Storage'ga ko'chirish
3. `global-error.tsx` + `(app)/error.tsx`
4. Leaked password protection'ni yoqish

**Shu hafta:**

5. v7.70 ni git repozitoriysiga qo'yish, shundan deploy qilish
6. 14 ta Reading testni chiqarish (agar ataylab yopilmagan bo'lsa)
7. `ai_calls` jurnalini tekshirish
8. `admin_*` funksiyalardan `p_email`/`p_pass` ni olib tashlash

**Keyin:**

9. CSP header + bazadan kelgan SVG'ni tozalash
10. Rasmlarga `width`/`height` va `loading="lazy"`
11. `.vercelignore` va README'ni haqiqatga moslash
