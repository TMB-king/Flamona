# Flamona · to'liq audit

*2-sentabr 2026 · v3.80 · flamona.app (Vercel `vocabworld`) · Supabase `semarhsupmrtsxnckdfp`*

Tekshirildi: 110 ta TypeScript fayl (38 172 qator), 42 ta darslik (~2 500 kontent birligi), 55 bekatli yo'l joylashuvi, 74 ta ma'lumotlar bazasi jadvali, 179 ta SECURITY DEFINER funksiya, 12 ta storage bucket, jonli saytning 6 ta sahifasi va tarmoq yuklamasi.

---

## 0. Bir qarashda

**Umumiy holat: yaxshi.** Kod puxta yozilgan (effect/interval tozalash deyarli hamma joyda to'g'ri), TypeScript xatosiz kompilyatsiya bo'ladi, ma'lumotlar bazasi "hammasi yopiq, faqat kerakli funksiya ochadi" tamoyilida qurilgan, kontentda 2 500 birlikdan atigi 3 ta xato topildi.

Ammo **5 ta jiddiy muammo** bor — ikkitasi xavfsizlik/ishonch, uchtasi foydalanuvchi ko'radigan yolg'on ma'lumot:

| # | Muammo | Daraja |
|---|---|---|
| 1 | `build` bucket'iga **istalgan odam yozа oladi** — deploy paketi va yo'l joylashuvi shu yerda | 🔴 Kritik |
| 2 | Yo'lda **XP hech qachon hisobga olinmaydi** — "+20 XP" yozuvi yolg'on | 🔴 Yuqori |
| 3 | Yo'l sarlavhasida **streak doim "7", XP doim "240"** — qattiq yozilgan son | 🔴 Yuqori |
| 4 | "Notify me" **hech qayerga saqlanmaydi** — hech kim xabar ololmaydi | 🟠 O'rta |
| 5 | Har bir sahifa **42 ta darslikning to'liq matnini** yuklaydi (103 KB gzip) | 🟠 O'rta |

---

## 1. Xavfsizlik

### 🔴 1.1 `build` bucket ochiq — eng jiddiy xavf
Storage siyosati:
```
build anon write   INSERT  {anon, authenticated}  with_check: bucket_id = 'build'
build anon update  UPDATE  {anon, authenticated}
```
Ya'ni **flamona.app ni ochgan har qanday odam** (publishable key brauzerdagi kodda turibdi) `build` bucket'idagi istalgan faylni almashtira oladi. U yerda esa:

- `fn-bundle.tar.gz` — **saytning butun manba kodi**, har deployda Vercel shuni yuklab olib build qiladi;
- `lessons-layout.json` / `-m.json` — 55 bekatli yo'l joylashuvi.

Oqibati: begona odam bundle'ni almashtirsa, keyingi deployda **uning kodi flamona.app da ishga tushadi** (parollarni o'g'irlash, to'lov sahifasini almashtirish — hammasi mumkin). Yo'l joylashuvini esa hoziroq buzib tashlashi mumkin.

**Yechim (tavsiya etilgan tartib):**
1. `build` ga yozishni faqat egaga cheklash:
   ```sql
   drop policy "build anon write" on storage.objects;
   drop policy "build anon update" on storage.objects;
   create policy "build owner write" on storage.objects for insert to authenticated
     with check (bucket_id='build' and exists (select 1 from public.app_owners o where o.user_id = auth.uid()));
   create policy "build owner update" on storage.objects for update to authenticated
     using (bucket_id='build' and exists (select 1 from public.app_owners o where o.user_id = auth.uid()));
   ```
   Sizning yo'l editoringiz ("Saqlash") ishlayveradi — siz `app_owners` dasiz.
2. Deploy paketini bu bucket'dan **butunlay chiqarish**: yo GitHub orqali deploy, yo `service_role` kaliti bilan yuklanadigan alohida **private** bucket.

> Eslatma: 1-bandni hozir qo'llasam, mening deploy quvurim (anon kalit bilan bundle yuklaydi) ishlamay qoladi. Shuning uchun buni siz bilan kelishib, 2-band bilan birga qilish kerak.

### 🟢 1.2 Admin yuzasi — to'g'ri qurilgan
31 ta `admin_*` funksiya `p_email, p_pass` parametrlarini oladi, lekin `admin_ok()` ularni **e'tiborsiz qoldiradi** va `auth.uid()` ni `app_owners` bilan solishtiradi. Ya'ni parol emas, shaxs tekshiriladi — bu to'g'ri. **31 tadan 31 tasi** egalik tekshiruvidan o'tadi (tekshirildi).
*Kichik tavsiya:* endi ishlatilmaydigan `p_email/p_pass` parametrlarini olib tashlash — ular ishlab chiquvchini chalg'itadi va logda parol qoldirishi mumkin.

### 🟢 1.3 RLS — "hamma narsa yopiq" tamoyili
30 ta jadvalda RLS yoqilgan, lekin siyosat yo'q = **hech kim to'g'ridan-to'g'ri o'qiy olmaydi**, faqat SECURITY DEFINER funksiyalar orqali. Bu xavfsiz. Yangi `road_progress` jadvali 4 ta to'g'ri siyosat bilan (select/insert/update/delete — faqat o'z qatoriga).
*Ehtiyot:* kelajakda bu jadvallardan biriga to'g'ridan-to'g'ri `.from(...)` yozsangiz, xato bermay **bo'sh natija** qaytadi.

### 🟠 1.4 Kichikroq xavfsizlik ishlari
- **Parol tekshiruvi o'chiq**: Supabase Auth'da "leaked password protection" (HaveIBeenPwned) yoqilmagan. Bir marta bosish.
- **Security headerlar yo'q**: faqat HSTS bor. `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` va oddiy CSP qo'shish kerak (`next.config.mjs` → `headers()`).
- **GitHub repo**: `vocabworld` Vercel loyihasi `TMB-king/Flamona` repoga ulangan, lekin biz deploy qilayotgan kod u yerda emas. **O'sha repoga push qilinsa, Vercel eski kodni qayta build qilib production'ni almashtirib qo'yishi mumkin.** Yo git ulanishini uzing, yo repoga hozirgi `flamona-next` ni joylang. (Repo public yoki privatligini bu sessiyadan tekshira olmadim — o'zingiz qarang; public bo'lsa, `.env.production` dagi kalit ham ochiq.)

---

## 2. Ma'lumotlar butunligi va halollik

### 🔴 2.1 Yo'ldagi XP hisobga olinmaydi
`src/app/(app)/lessons/page.tsx:429` — `bumpXp()` faqat ekrandagi raqamni oshiradi. Butun yo'l (55 bekat, 42 darslik) **akkauntga bitta ham XP qo'shmaydi**: `useVocab().addXp()` chaqirilmaydi. Boshqa bo'limlar (Listening, Articles, Quiz) esa haqiqiy XP beradi.

Natija: dars tugatgan foydalanuvchi "+20 XP" ni ko'radi, lekin Progress sahifasida darajasi o'zgarmaydi. Bu — o'yin mexanikasining eng sezilarli yolg'oni.
**Yechim:** `finish()` da `addXp(20)`, checkpoint/sandiqda `addXp(40/60)`; `bumpXp` ni haqiqiy `state.xp` bilan bog'lash.

### 🔴 2.2 Sarlavhadagi streak va XP soxta
`lessons/page.tsx:157` — `useState(240)`, `:567` — `<b>7</b>`. Har bir foydalanuvchi yo'lda **"🔥 7"** va **"240 XP"** ni ko'radi, kim bo'lishidan qat'i nazar.
**Yechim:** `const { state } = useVocab()` dan `state.streak` va `state.xp`.

### 🟠 2.3 "Notify me" hech qayerga bormaydi
`/soon` va Profil'dagi bildirishnoma tanlovlari faqat `localStorage.fl_notify` da. Server bilmaydi, xabar yuborish tizimi yo'q. Foydalanuvchiga "✓ You'll be told" deb yozilyapti.
**Yechim:** kichik `feature_notify(user_id, slug)` jadvali + RLS; yoki matnni "Saved on this device" ga o'zgartirish. (Marketing hujjatidagi "va'da qilinmagan narsani aytmaymiz" qoidasiga ham zid.)

### 🟠 2.4 Faqat brauzerdа yashaydigan ma'lumotlar
Bazaga ko'chgani: yo'l progressi, darslar, testlar, o'yinlar, so'zlar (`road_progress`). **Ko'chmagani:**
`fl_pomo` (butun Pomodoro tarixi va fokus daqiqalari), `fl_online` (kunlik online vaqt), `fl_target`, `fl_birth`, `fl_notify`, `vw_testdone`, `vw_daily_goal`, `vw_book`, `vw_stats`.

Ya'ni Clock sahifasidagi butun hisobot brauzer keshi tozalansa yoki telefon almashsa **nolga tushadi**. Pomodoro statistikasi — sizning marketing dalillaringizdan biri; uni ham `road_progress` qatoriga (yoki alohida ustunga) qo'shish arzon.

---

## 3. O'quv kontenti (42 darslik, ~2 500 birlik)

Mustaqil tekshiruvda **3 ta xato** topildi:

1. 🔴 **`a-lot-of-much-many-a-few` → test**: "Is the water ___ hot?" javobi "enough" deb belgilangan, lekin "enough" sifatdan **keyin** keladi. To'g'ri savol: **"Is the water hot ___?"**
2. 🟠 **`comparatives` → test**: "The village is quiet___ than the city." javobi "-er", lekin darsning o'zi "2+ bo'g'in → more" deb o'rgatadi. Yo istisno sifatida `quiet, clever, simple, narrow` ni qo'shish, yo savolni almashtirish kerak.
3. 🟠 **`articles` (Unit 1)**: 42 darslikdan yagona bo'lib **20 savollik checkpoint testi yo'q**. `/mock` sahifasida ham u ko'rinmaydi.

Qolgan hammasi toza: barcha javob kalitlari, o'yin juftliklari, sort bucket'lari, build gaplari, tovush qoidalari va o'zbekcha tarjimalar tekshirildi.

**Yo'l joylashuvi**: 55 bekat, 43 dars + 6 sandiq + 6 kubok; barcha 43 ta yorliq haqiqiy darslikka bog'lanadi (bitta ham sinmagan havola yo'q), takroriy yorliq yo'q, desktop'da y qat'iy o'sadi. Mobil versiyada 6→7 bekat orasida 8 px orqaga qadam bor (sizning eski qo'lda joylashtirgan qismingiz) — faqat kosmetik.

---

## 4. Kod sifati

### Sinmagan/sinuvchi joylar
1. 🟠 **`/terms` sahifasi yo'q** — `auth/page.tsx:717` (ro'yxatdan o'tishdagi majburiy "Terms of Use" havolasi) va `page.tsx:840` (footer) 404 beradi. Ro'yxatdan o'tayotgan odam shartlarni o'qiy olmaydi.
2. 🟠 **Chatdagi "Copy" tugmasi markdown'ni tozalamaydi** — `chat/page.tsx:464` xom matnni ko'chiradi; shu ish uchun yozilgan `plainText()` (`lib/chat.ts:662`) hech qayerdan chaqirilmagan.
3. 🟡 **`Tour.tsx:114`** — keydown effect'ining dependency massivi yo'q, har renderda listener qayta ulanadi.
4. 🟡 `AppShell.tsx:213`, `FlamonaBubble.tsx:23` — unmount'da tozalanmaydigan `setTimeout`.

### Accessibility (klaviatura bilan ishlatib bo'lmaydigan joylar)
5. 🟠 **Quiz sozlamalari** (`quiz/page.tsx:301-330`) — unit/rejim/savollar soni tanlovi `<div onClick>`, `role`/`tabIndex` yo'q: klaviatura bilan **umuman** o'zgartirib bo'lmaydi.
6. 🟠 **Maqola kartochkalari** (`articles/page.tsx:384`) — butun kartochka `<div onClick>`; klaviatura bilan maqola ochilmaydi.
7. 🟡 Dashboard/Planning'dagi "Mark done" qatorlari, dashboard modallarida `role="dialog"` yo'q.

### O'lik kod va takrorlanish
8. Hech qayerdan ishlatilmaydigan fayllar: `BackBar.tsx`, `CountUp.tsx`, `Reveal.tsx`.
9. Ishlatilmaydigan eksportlar: `data.ts` (`wordOfDay`, `posGroup`, `searchWords`, `esc`), `content.ts` (`contentGated`, `contentManifest`), `chat.ts` (`plainText`).
10. `profileHref` 4 ta faylda bir xil ko'chirilgan; **maqsad (GOALS) jadvali ikki joyda** (`chat.ts` va `dashboard.ts`) — signaturalari allaqachon farq qila boshlagan; bittasini o'zgartirsangiz, ikkinchisi eskiligicha qoladi.
11. localStorage kalitlari 3–7 joyda satr sifatida takrorlangan (`fl_pomo`, `fl_intro_lang`, `vw_book`…), holbuki `POMO_KEY`/`STOP_KEY` konstantalari mavjud. Bitta `keys.ts` kerak.

---

## 5. Unumdorlik

| O'lchov | Qiymat | Baho |
|---|---|---|
| TTFB (flamona.app/lessons) | 0.18 s | 🟢 |
| JS (gzip) — bosh sahifa | 337 KB | 🟡 |
| JS (gzip) — dashboard | 472 KB | 🟠 |
| Eng katta chunk | 103 KB — **42 ta darslikning to'liq matni** | 🟠 |
| `public/lessons` | 25 MB (127 fayl) | 🟡 |
| Statik rasm keshi | `max-age=0, must-revalidate` | 🟠 |

- **Darslik matnlari bitta chunk'da**: yo'lni ochgan odam ham, dashboard'ni ochgan odam ham butun A1 kursini (720 test savoli bilan) yuklab oladi. `learn.ts` sarlavha uchun `LESSONS` ni import qiladi — shu bitta import butun grafni tortadi. **Yechim:** dars matnlarini `await import()` bilan slug bo'yicha lazy yuklash yoki JSON qilib `public/` ga chiqarish; `learn.ts` uchun kichik `slug → title` xaritasi.
- **Kesh sarlavhalari**: yo'ldagi ~40 ta rasm har safar qayta so'raladi (304 bo'lsa ham, mobil internetda sezilarli). `next.config.mjs` da `/lessons/*` uchun `Cache-Control: public, max-age=31536000, immutable` bering — fayl nomlari o'zgarmaydi.
- **25 MB dan 17.6 MB hozir ishlatilmayapti** — bular yo'l editoridagi bezak palitrasi, shuning uchun o'chirmang; lekin har deployda 27 MB bundle yuklanadi. Kerak bo'lsa palitrani alohida bucket'ga ko'chirish mumkin.
- **Analitika yo'q**: Vercel Analytics / Speed Insights o'rnatilmagan, `robots.txt` va `sitemap.xml` 404. Marketing rejasidagi voronkani o'lchash uchun bular birinchi qadam.

---

## 6. Infratuzilma va deploy

- **Deploy quvuri mo'rt**: kod Supabase storage'ga tar bo'lib yuklanadi, Vercel `setup.sh` orqali uni tortadi. Versiya tarixi yo'q, rollback yo'q, CI yo'q, `framework: "nextjs"` ni unutsangiz sayt 404 beradi. Git-ga asoslangan deploy ancha xavfsiz.
- **Node 24.x**, custom domenlar (`flamona.app`, `vocabworld.app`) ishlayapti, `*.vercel.app` manzillari SSO bilan yopiq — bu to'g'ri.
- **Zaxira**: yo'l joylashuvining zaxirasi menda (`/root/layout-backups`, sessiya tugasa yo'qoladi) va sizning kompyuteringizda tar arxivlar bor. Supabase ma'lumotlar bazasi uchun rejali backup borligini tekshiring (Free tarifda 7 kun).
- **Muhitlar**: `flamona_test` va `vocabworld` bitta ma'lumotlar bazasidan foydalanadi — test'dagi tajriba jonli ma'lumotga tegadi.

---

## 7. Nima yaxshi ishlangan

- Effect gigiyenasi: `Pomo`, `Reader`, `PlayerFrame`, listening, messages — hammasi `clearInterval`/`removeEventListener` bilan to'g'ri tozalanadi.
- Ma'lumotlar bazasi "default deny" tamoyilida; admin funksiyalar egalik bilan qo'riqlangan.
- Kontent sifati: 2 500 birlikdan 3 ta xato — juda past ko'rsatkich.
- Progress endi ikki qavatli (localStorage + `road_progress`) va o'zini o'zi tuzatadi.
- Barcha rasmlar `alt` bilan; dark/light mavzu izchil; mobil uchun alohida yo'l joylashuvi.

---

## 8. Tuzatish rejasi

**P0 — shu hafta (taxminan 3–4 soat)**
1. `build` bucket siyosatini cheklash + deploy paketini private bucket/GitHub'ga ko'chirish.
2. Yo'lda haqiqiy XP berish (`addXp`) va sarlavhadagi soxta `7` / `240` ni haqiqiy qiymatlarga almashtirish.
3. `a-lot-of-much-many-a-few` dagi "enough" savolini tuzatish.
4. `/terms` sahifasini yaratish (ro'yxatdan o'tishda majburiy havola).

**P1 — keyingi hafta (4–6 soat)**
5. Pomodoro/online statistikasini bazaga ko'chirish.
6. "Notify me" ni jadvalga yozish yoki matnini halol qilish.
7. `articles` darsiga 20 savollik test; `comparatives` savolini tuzatish.
8. Quiz sozlamalari va maqola kartochkalarini klaviatura uchun ochish.
9. Security headerlar + Supabase leaked-password himoyasi.

**P2 — o'sish uchun (yarim kun)**
10. Darslik matnlarini lazy yuklash; `/lessons/*` uchun uzoq kesh.
11. Vercel Analytics + `robots.txt`/`sitemap.xml`.
12. O'lik fayllarni tozalash, `keys.ts`, GOALS ni bitta joyga yig'ish, `profileHref` ni umumiylashtirish.
13. GitHub deploy quvuri + alohida test ma'lumotlar bazasi.

---

*Audit Claude tomonidan o'tkazildi: statik tahlil, ma'lumotlar bazasi so'rovlari, jonli sayt o'lchovlari va kontentni to'liq qayta o'qish orqali. Har bir topilma fayl:qator yoki SQL natijasi bilan tasdiqlangan.*
