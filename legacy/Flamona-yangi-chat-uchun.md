# Flamona — yangi chat uchun qisqa kontekst

*Bu matnni yangi suhbatning birinchi xabari sifatida yuboring (yoki faylni biriktiring). Claude shundan davom etadi.*

## Loyiha
- **Flamona · Lifelong Learning** — Next.js 15 (App Router, React 19, TS strict, Tailwind 3.4), monoxrom SIYOH dizayn, o'zbek naqshlari.
- **Jonli sayt:** https://flamona.app (Vercel loyihasi `vocabworld`, team `team_UgDdI7pQgJ39lJiQlp13xAxg`). Test: https://flamonatest.vercel.app (`flamona_test`).
- **Kod:** kompyuterda `E:\Flamona\downloads\dpl_HAd32VLfRVLT86Z2S9AizhwQb7tM\Flamona\flamona-next` (hozirgi versiya **v3.76**). Eski versiyalar `_to_delete\flamona-next-vX.XX`.
- **Supabase:** `semarhsupmrtsxnckdfp` (vocabworld). Edge funksiyalar: `pronounce` (ElevenLabs, kesh), `flamona_chat` (SSE), `article_tts`. `build` bucket'i anon-write ochiq — editor "Saqlash" shunga bog'liq, yopmang.

## Deploy tartibi (2-sentabr 2026: konteynerda npm ISHLADI — `npm install` + `tsc` + `next build` o'tdi)
1. `npx tsc --noEmit`
2. `tar czf fn-bundle.tar.gz --exclude=node_modules --exclude=.next --exclude=tsconfig.tsbuildinfo .`
3. Supabase Storage `build/fn-bundle.tar.gz` ga upsert (publishable key bilan).
4. Vercel MCP `deploy_to_vercel`: `name: vocabworld` (jonli) va/yoki `flamona_test`, target production, **projectSettings `{framework:"nextjs", installCommand:"bash setup.sh"}`** — framework shart, aks holda 404. Fayllar: `setup.sh` (bundle'ni `?ts=` bilan yuklab tar xzf + npm install; nusxasi `flamona-next/setup.sh` da) va `package.json`.
5. ~100 s kutib curl bilan tekshirish; keyin kod tarini (`public/lessons`siz) kompyuterga yuborish, `mv flamona-next _to_delete/flamona-next-vPREV`, tar xzf, `public/lessons` (127 fayl) ni eski papkadan ko'chirish.

## Qat'iy qoidalar
- `build/lessons-layout.json` va `lessons-layout-m.json` (yo'l joylashuvi) hech qachon buzilmasin; faqat aniq label/kind tahrirlari, `/root/layout-backups` ga zaxira bilan.
- Har o'zgarishdan keyin kod tar kompyuterga yetkaziladi va papka yangilanadi.
- Coming soon funksiyalar (Duels, Video darslar, Multfilm, Anime, Podcast, Writing/Listening/Reading/Full mock, Offline) hali yo'q — `src/lib/soon.ts`.

## v3.75 (2-sentabr 2026) — launch tayyorgarligi
- Landing (`src/app/page.tsx`) to'liq qayta yozildi: UZ/EN toggle (`fl_intro_lang`), real raqamlar (16 bekat, 3 600 so'z/180 unit, 17 maqola + 15 tinglash), yo'l, Flamona AI, Speaking mock, Clock, tour, 16 vosita, **real reyting** (`public_leaderboard` RPC — anon uchun, ism + bosh harf), coming soon `soon.ts`dan sana bilan, narx Free/Pro, FAQ. "Grammar Road" va soxta ismlar yo'q.
- **Narx qarori:** Free + Pro 85 000 so'm/oy (Standard/Ultra olib tashlandi: landing, /pricing, profil). Launch chegirmasi hozircha ko'rsatilmaydi (promo-kod bilan keyin). DB'da `standard`/`ultra` planlar hali ishlaydi (isPro = plan !== free).
- `/terms`, `/privacy` (UZ/EN, `components/LegalPage.tsx`), `robots.ts`, `sitemap.ts`.
- Analitika: `@vercel/analytics` + `src/lib/analytics.ts` eventlari: signup, tour_done, lesson_done, checkpoint_done, speaking_start, pro_click, pro_send, lang. **Vercel dashboard'da vocabworld uchun Web Analytics yoqilishi kerak** (Project → Analytics → Enable).
- Landing skrinshoti (`public/landing/road-*.webp`) hali eski — yangi yo'ldan qayta olish kerak.

## Hozirgi holat (v3.73 → v3.75)
Yo'l (15 bekat, Unit 1 darslari: Introduction, Alphabet & sounds, Personal pronouns, Verb to be, To be neg/q, Articles, Singular & plural, Reward, Checkpoint 1), dars sahifasi (jadval, 3 o'yin, quiz, 20-savollik test, lug'at Flamona voice bilan, o'ng tomonda AI drawer Fast/Wise/Genius), Clock (Pomodoro, Target/tug'ilgan sana sozlamalardan, umr haftalarda "More"), Welcome + 7 qadamli guided tour, Mock va Coming soon sahifalari, menyular (Learn, Practice, Mock, Entertainment, My Life [+People, Messages]), Profil → Notifications, SEO/OG metadata (`/og.png`).

## Keyingi ishlar (marketing instruksiyasi bo'yicha)
Domen tekshiruvi (flamona.app ulangan), Telegram kanal, 20 beta foydalanuvchi, 10 ta Reels ilovadan yozib olish, launch sanasi. Marketing hujjat: `Flamona-marketing-instruksiya.md`.

## v3.76 (2-sentabr): landing footer + terms/privacy da ijtimoiy havolalar: Telegram @flamonai, Instagram @flamonai, YouTube @Flamona-AI. Brend to`plami: `brand/` (avatar dark/light, YouTube banner, profil matnlari).
