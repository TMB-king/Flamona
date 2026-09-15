/* Landing dictionary (src/app/page.tsx) — keys are the English strings.
   Brand words that stay English in both languages (Flamona, Pro, Free,
   Standard, IELTS, XP, Clock, Speaking, Fast/Wise/Genius, lesson names)
   are deliberately absent: they fall through to the English key. */
export const LANDING: Record<string, string> = {
  /* ---- nav ---- */
  "Road": "Yo'l",
  "Tutor": "Ustoz",
  "Pricing": "Narx",
  "FAQ": "Savollar",

  /* ---- hero ---- */
  "English is a road.": "Ingliz tili — yo'l.",
  "Walk it one stop at a time.": "Bekatma-bekat yuring.",
  "25 minutes a day. One stop.": "Har kuni 25 daqiqa. Bir bekat.",
  "Flamona remembers the rest.": "Flamona qolganini o'zi eslatadi.",
  "Read more": "Batafsil",
  "Flamona is a calm place to learn English, made in Uzbekistan. Lessons sit along a road, stop by stop: a table, three games, five questions, then a chest. Flamona AI is beside you inside every lesson and in the main chat, in Uzbek or English. Take the IELTS Speaking mock with an AI examiner as often as you like. And the Clock quietly reminds you that time obeys no one.":
    "Flamona — ingliz tilini xotirjam, o'zbekona muhitda o'rganish joyi. Darslar yo'l bo'ylab bekatlarga terilgan: har bekatda jadval, uchta o'yin, beshta savol, keyin sovg'a sandig'i. Yoningizda Flamona AI — dars ichida ham, umumiy chatda ham, o'zbekcha yoki inglizcha. IELTS Speaking'ni AI imtihonchi bilan xohlagancha topshirasiz. Va Clock — vaqt hech kimga bo'ysunmasligini eslatib turadi.",
  "Start free →": "Bepul boshlash →",
  "See the road": "Yo'lni ko'rish",

  /* ---- numbers strip ---- */
  "3,600": "3 600",
  "stops on the Lifelong Learning road": "bekat Lifelong Learning yo'lida",
  "words · 180 units · A1–C1, with live pronunciation": "so'z · 180 unit · A1–C1, jonli talaffuz bilan",
  "AI gears: Fast · Wise · Genius": "AI darajasi: Fast · Wise · Genius",
  "articles and listening videos, with transcripts": "maqola va tinglash videolari, transkript bilan",
  "Flamona in numbers": "Flamona raqamlarda",

  /* ---- word marquee ---- */
  "From the library — 3,600 words · 180 units · A1–C1 · with audio":
    "Kutubxonadan — 3 600 so'z · 180 unit · A1–C1 · audio bilan",
  "A sample of the vocabulary": "Lug'atdan namuna",

  /* ---- globe ---- */
  "One language, one road": "Bitta til, bitta yo'l",
  "The world already speaks English.": "Dunyo ingliz tilida gaplashadi.",
  "You just need the road.": "Sizga yo'l kerak, xolos.",
  "More than 1.5 billion people speak English, and most of them learned it — they were not born to it. The difference is not talent. It is order.":
    "1.5 milliarddan ortiq odam ingliz tilida gaplashadi va ularning aksariyati uni o'rgangan — tug'ilganda bilmagan. Farq iqtidorda emas, tartibda.",

  /* ---- the road ---- */
  "The Lifelong Learning road": "Lifelong Learning yo'li",
  "Every lesson is a stop.": "Har dars — bekat.",
  "Every stop pays you back.": "Har bekat — sovg'a.",
  "Grammar lives on a road drawn in Uzbek ornament: girih tiles, ikat, caravans and gardens. You always see where you stand.":
    "Grammatika o'zbek naqshlari bilan chizilgan yo'l bo'ylab joylashgan: girih, ikat, karvon va bog'lar. Qayerda turganingizni har doim ko'rasiz.",
  "table — the rule in one breath": "jadval — qoida bir nafasda",
  "mini-games: match, sort, speed": "mini-o'yin: match, sort, speed",
  "questions — checked at once": "savol — darhol tekshiruv",
  "question checkpoint test": "savollik checkpoint testi",
  "Unit 1 stops": "Unit 1 bekatlari",
  "Reward chest": "Sovg'a sandig'i",
  "Walk the road →": "Yo'lga chiqish →",
  "A real screenshot of the Lifelong Learning road inside Flamona":
    "Flamona ichidagi Lifelong Learning yo'lining haqiqiy skrinshoti",
  "Screenshot taken from the app itself.": "Ilovaning o'zidan olingan skrinshot.",

  /* ---- Flamona AI ---- */
  "A tutor always beside you.": "Ustoz doim yoningda.",
  "Inside the lesson and in the chat.": "Dars ichida ham, chatda ham.",
  "Flamona knows your profile: which stop you are on, which question you missed. So the answer is not generic — it is yours.":
    "Flamona sizning profilingizni biladi: qaysi bekatda turganingizni, qaysi savolda xato qilganingizni. Shuning uchun javobi umumiy emas, sizniki.",
  "Quick answers for everyday questions.": "Kundalik savollar uchun tez javob.",
  "Explains the rule more deeply, with examples.": "Qoidani chuqurroq, misollar bilan tushuntiradi.",
  "The strongest model: hard questions, checking your own sentences.":
    "Eng kuchli model: murakkab savollar, o'z gaplaringizni tekshirish.",
  "Is \"I am agree\" correct?": "\"I am agree\" — to'g'rimi?",
  "No. \"Agree\" is a verb, so it needs no \"am\": I agree ✓. \"I am agreed\" is wrong too. Try: \"I agree with you.\"":
    "Yo'q. \"Agree\" — fe'l, shuning uchun \"am\" kerak emas: I agree ✓. Faqat \"I am agreed\" ham xato. Sinab ko'ring: \"I agree with you.\"",
  "\"Learn more with AI\" inside a lesson starts with Standard. The main chat is for everyone, with a weekly limit.":
    "Dars ichidagi \"AI bilan chuqurroq o'rganing\" — Standard'dan boshlab. Umumiy chat hammaga, haftalik limit bilan.",

  /* ---- Speaking mock ---- */
  "Take the Speaking test": "Speaking'ni AI imtihonchi bilan",
  "with an AI examiner, as often as you like.": "xohlagancha topshiring.",
  "Parts 1, 2 and 3, like the real exam. At the end: a band score, the full transcript and a correction for every mistake. No partner needed.":
    "Part 1, 2, 3 — haqiqiy imtihondagidek. Oxirida band ball, to'liq transkript va har bir xatoga tuzatish. Mashq qiladigan odam kerak emas.",
  "Band score with reasons.": "Band ball va sabab.",
  "Fluency, lexis, grammar and pronunciation, each marked on its own.":
    "Fluency, lexis, grammar, pronunciation — har biri alohida baholanadi.",
  "Transcript.": "Transkript.",
  "Read what you said and see where you paused.": "Nima deganingizni o'qiysiz va qayerda to'xtaganingizni ko'rasiz.",
  "Corrections.": "Tuzatishlar.",
  "Wrong sentence → right sentence, side by side.": "Xato gap → to'g'ri gap, yonma-yon.",
  "Try it free →": "Bepul sinab ko'ring →",
  "Live voice. Question — answer — score. One session up to 8 minutes.":
    "Jonli ovoz. Savol — javob — baho. Bir mashg'ulot 8 daqiqagacha.",
  "Free · 8 min / week": "Free · haftasiga 8 daqiqa",
  "Pro · 35 min / week": "Pro · haftasiga 35 daqiqa",

  /* ---- Clock ---- */
  "Time obeys": "Vaqt hech kimga",
  "no one.": "bo'ysunmaydi.",
  "A 25/5 Pomodoro, a countdown to your target and your life in weeks, on one page. No other language app has this.":
    "Pomodoro 25/5, maqsadgacha countdown va umringiz haftalarda — bitta sahifada. Bunday narsa boshqa hech bir til ilovasida yo'q.",
  "Pomodoro.": "Pomodoro.",
  "25 minutes of focus, 5 of rest. Every session lands in your report.":
    "25 daqiqa fokus, 5 daqiqa dam. Har sessiya hisobotga tushadi.",
  "Target.": "Maqsad.",
  "Your IELTS date or your own — see how many days are left, every day.":
    "IELTS sanasi yoki o'zingizniki — necha kun qolganini har kuni ko'rasiz.",
  "Life in weeks.": "Umr haftalarda.",
  "A grid of the weeks you have lived since your birthday. Quiet, but it wakes you up.":
    "Tug'ilgan sanangizdan beri yashagan haftalar panjarasi. Sokin, lekin uyg'otadi.",
  "1,743": "1 743",
  "weeks lived": "hafta yashadingiz",
  "112 days": "112 kun",
  "to your target": "maqsadgacha",
  "Open the Clock →": "Clock'ni ochish →",

  /* ---- welcome tour ---- */
  "Welcome": "Kutib olish",
  "You know what to do from the first minute.": "Birinchi daqiqadayoq nima qilishni bilasiz.",
  "After signing up, Flamona walks you through the app in 7 steps, in Uzbek or English. Then the first stop.":
    "Ro'yxatdan o'tgach Flamona sizni 7 qadamda ilova bo'ylab olib o'tadi — o'zbekcha yoki inglizcha. Keyin birinchi bekat.",
  "Your road": "Sizning yo'lingiz",
  "Flamona is always here": "Flamona doim shu yerda",

  /* ---- toolkit ---- */
  "The toolkit": "Vositalar",
  "More than memorising.": "Yodlashdan ko'proq.",
  "A whole life in English.": "Ingliz tilida butun bir hayot.",
  "Sixteen quiet tools, one calm system. All of them serve one goal: that you come back every day.":
    "O'n oltita sokin vosita, bitta tizim. Hammasi bitta maqsadga xizmat qiladi: har kuni qaytib kelishingizga.",
  "One system": "Bitta tizim",
  "tools": "vosita",
  "Track": "Kuzatish",
  "Together": "Birga",
  "The Lifelong Learning road: 55 stops, lessons and chests.": "Lifelong Learning yo'li: 55 bekat, darslar va sandiqlar.",
  "180 units, 3,600 words, flashcards with audio.": "180 unit, 3 600 so'z, flesh-kartalar va audio.",
  "Spaced repetition brings words back just in time.": "Spaced repetition — so'zlar kerak paytda qaytadi.",
  "Multiple choice, typing and listening modes.": "Tanlov, yozish va tinglash rejimlari.",
  "XP, levels, streaks and a journey heatmap.": "XP, darajalar, streak va yo'l xaritasi.",
  "Pomodoro, target countdown, life in weeks.": "Pomodoro, maqsad, umr haftalarda.",
  "Badges from first words to long streaks.": "Birinchi so'zdan uzun streakgacha nishonlar.",
  "Save any word anywhere, drill it later.": "Istalgan so'zni saqlang, keyin mashq qiling.",
  "Profiles, followers, real-time messages.": "Profillar, obunachilar, jonli xabarlar.",
  "The community board, updated live.": "Jamoa reytingi, jonli yangilanadi.",
  "IELTS Speaking mock: AI examiner, band, transcript.": "IELTS Speaking mock: AI imtihonchi, band, transkript.",
  "Videos and dictation, with transcripts.": "Videolar va diktant, transkript bilan.",
  "Graded reading with tap-to-translate.": "Darajali o'qish, so'zni bossangiz — tarjima.",
  "Inside the lesson: explain again, more examples, check my sentence.":
    "Dars ichida: qoidani qayta tushuntir, misol ber, gapimni tekshir.",
  "One assistant in three gears: Fast, Wise, Genius.": "Bitta yordamchi, uch daraja: Fast, Wise, Genius.",
  "To-dos and study plans, drafted with AI.": "Rejalar va vazifalar, AI bilan tuziladi.",

  /* ---- leaderboard ---- */
  "Every XP counts.": "Har XP hisobda.",
  "See where you stand.": "O'rningizni ko'ring.",
  "Every studied word, every test and every speaking session earns XP, and the board updates live for the whole community. These are real learners, right now.":
    "Har o'rganilgan so'z, har test, har speaking XP beradi — jadval butun jamoa uchun jonli yangilanadi. Bu haqiqiy foydalanuvchilar, hozirgi holat.",
  "Join the board →": "Jadvalga qo'shilish →",
  "All time": "Umumiy",
  "Live from the community — updates as you earn XP.": "Jamoadan jonli — XP yig'ganingiz sari yangilanadi.",
  "Loading the board…": "Reyting yuklanmoqda…",
  "The board is empty for now.": "Reyting hozircha bo'sh.",

  /* ---- coming soon ---- */
  "Coming next.": "Tez orada.",
  "Flamona grows every month. These are being built right now, with dates. They are not in the app yet.":
    "Flamona har oy o'sadi. Quyidagilar hozir ishlab chiqilmoqda — sanasi bilan. Ular hali ilovada yo'q.",
  "Soon": "Tez orada",
  "Autumn": "Kuz",
  "Winter": "Qish",
  "Spring": "Bahor",
  "Summer": "Yoz",

  /* ---- pricing ---- */
  "Start free, then three steps up.": "Bepul boshlang. Keyin uchta qadam.",
  "Everything you learn from is free. You only pay for the AI that reads your own work.":
    "O'rganadigan hamma narsa bepul. Pul faqat sizning ishingizni o'qiydigan AI uchun.",
  "The whole road · no card needed": "Butun yo'l · karta kerak emas",
  "so'm · forever": "so'm · doim",
  "The Lifelong Learning road: lessons, games, checkpoints": "Lifelong Learning yo'li: darslar, o'yinlar, checkpointlar",
  "Clock: Pomodoro, target, life in weeks": "Clock: Pomodoro, maqsad, umr haftalarda",
  "3,600 words with Flamona's voice": "3 600 so'z, Flamona ovozi bilan",
  "Articles and listening videos": "Maqolalar va tinglash videolari",
  "AI Speaking — 8 minutes a week": "AI Speaking — haftasiga 8 daqiqa",
  "Flamona Free AI — 25K tokens every week": "Flamona Free AI — haftasiga 25K token",
  "AI tutor inside lessons": "Dars ichidagi AI ustoz",
  "+ Flamona Fast, and your writing read": "+ Flamona Fast va yozganingiz tekshiruvi",
  "so'm / month": "so'm / oy",
  "about 1 300 so'm a day": "kuniga ~1 300 so'm",
  "Everything in Free": "Free'dagi hammasi",
  "Flamona Fast — 90K tokens a week, three and a half times the free allowance":
    "Flamona Fast — haftasiga 90K token, bepulning uch yarim barobari",
  "AI grading of your summaries and retellings": "Yozgan xulosangizni AI baholaydi",
  "Transcript check — every word you type verified": "Transkript tekshiruvi — har bir so'z",
  "AI Speaking — 15 minutes a week": "AI Speaking — haftasiga 15 daqiqa",
  "\"Learn more with AI\" in a lesson, on Fast": "Dars ichida \"AI bilan chuqurroq o'rganing\" — Fast",
  "Choose Standard": "Standard'ni tanlash",
  "Most popular": "Eng mashhur",
  "+ the full tutor and a speaking coach": "+ AI ustoz va Speaking murabbiy",
  "about 3 300 so'm a day — the price of a cup of tea": "kuniga ~3 300 so'm — bir choy puli",
  "Everything in Standard": "Standard'dagi hammasi",
  "Flamona Wise — 40K tokens a month of the deeper model": "Flamona Wise — oyiga 40K token, chuqurroq model",
  "Flamona Fast — 250K tokens a week": "Flamona Fast — haftasiga 250K token",
  "AI Speaking — 35 minutes a week, with IELTS mock feedback":
    "AI Speaking — haftasiga 35 daqiqa, IELTS mock baho bilan",
  "Talk one-to-one with Flamona, your coach": "Flamona bilan yakkama-yakka suhbat",
  "Extra speaking minutes 3 000 so'm each": "Qo'shimcha speaking daqiqasi — 3 000 so'm",
  "Choose Pro": "Pro'ni tanlash",
  "Prices in Uzbek so'm. Cancel anytime. Pay by Click, Payme or Humo card. Want every model and the most time? Ultra is 129 000 so'm a month.":
    "Narxlar so'mda. Istalgan vaqt to'xtatish mumkin. To'lov: Click, Payme yoki Humo karta. Hamma modellar va eng ko'p vaqt kerak bo'lsa — Ultra, 129 000 so'm/oy.",
  "Details →": "Batafsil →",

  /* ---- FAQ ---- */
  "Questions, answered.": "Savollarga javob.",
  "What is Flamona?": "Flamona nima?",
  "A place to learn English one stop at a time. Lessons sit along a road: at every stop a table, three mini-games, five questions, then a chest. Beside you: Flamona AI, an IELTS Speaking mock and the Clock. All of it in an Uzbek setting, in two languages.":
    "Ingliz tilini bekatma-bekat o'rganadigan platforma. Darslar yo'l bo'ylab joylashgan: har bekatda jadval, uchta mini-o'yin, beshta savol, keyin sovg'a sandig'i. Yoningizda Flamona AI, IELTS Speaking mock va Clock. Hammasi o'zbekona muhitda, ikki tilda.",
  "What is free?": "Bepul nima beradi?",
  "The whole road: lessons, games, checkpoint tests. The Clock, 3,600 words with live pronunciation, articles and listening videos, 8 minutes of AI Speaking a week and Flamona Free AI — 25K tokens every week. No card needed.":
    "Butun yo'l: darslar, o'yinlar, checkpoint testlar. Clock, 3 600 so'z jonli talaffuz bilan, maqolalar va tinglash videolari, haftasiga 8 daqiqa AI Speaking va Flamona Free AI — haftasiga 25K token. Karta kerak emas.",
  "Which plan should I take?": "Qaysi tarifni tanlay?",
  "Standard (39 000) gives you Flamona Fast — 90K tokens a week — and has the AI read your writing. Pro (99 000) adds the Wise model, 250K Fast a week and 35 minutes with the speaking coach. Ultra (129 000) adds Genius, the biggest allowances and 50 minutes. Free still gives you the whole course.":
    "Standard (39 000) — Flamona Fast haftasiga 90K token va yozganingizni AI tekshiradi. Pro (99 000) — Wise modeli, haftasiga 250K Fast va 35 daqiqa Speaking murabbiy bilan. Ultra (129 000) — Genius modeli, eng katta paket va 50 daqiqa. Bepul tarif ham butun kursni beradi.",
  "Who is Flamona AI?": "Flamona AI kim?",
  "A tutor in three gears: Fast for quick answers, Wise for deeper explanations, Genius for the strongest model. It knows your profile: the stop you are on, the question you missed. It answers in Uzbek or English.":
    "Uch darajali ustoz: Fast — tez javob, Wise — chuqurroq tushuntirish, Genius — eng kuchli model. U sizning profilingizni biladi: qaysi bekatda turganingizni, qaysi savolda xato qilganingizni. O'zbekcha yoki inglizcha javob beradi.",
  "Is it made for Uzbek learners?": "O'zbeklar uchun moslanganmi?",
  "Yes. The interface is bilingual, every lesson table has Uzbek notes, and the ornament is ours: girih, islimi, ikat. This is not a foreign app.":
    "Ha. Interfeys ikki tilda, har bir dars jadvali o'zbekcha izoh bilan, naqshlar — girih, islimiy, ikat. Bu chet el ilovasi emas, bizniki.",
  "How do I pay?": "Qanday to'lanadi?",
  "By Click, Payme or Humo card. Choose a plan, send the payment screenshot through Telegram, and the plan is activated, usually within a few hours.":
    "Click, Payme yoki Humo karta orqali. Tarifni tanlaysiz, to'lov skrinshotini Telegram orqali yuborasiz — odatda bir necha soat ichida faollashtiriladi.",
  "Do I need to install anything?": "O'rnatish kerakmi?",
  "No. Flamona runs in your browser on phone, tablet and desktop. Your progress is saved to your account automatically.":
    "Yo'q. Flamona brauzerda ishlaydi — telefon, planshet, kompyuter. Progress akkauntingizga avtomatik saqlanadi.",

  /* ---- final CTA + footer ---- */
  "Wisdom is not crammed the night before. One stop, a little speaking, a page of reading, every single day. That is how the owl gets wise.":
    "Donolik bir kechada yig'ilmaydi. Har kuni bir bekat, bir oz speaking, bir bet o'qish. Boyqush shunday dono bo'ladi.",
  "Terms": "Shartlar",
  "Privacy": "Maxfiylik",
  "© 2026 Flamona · Lifelong Learning. Made in Tashkent.": "© 2026 Flamona · Lifelong Learning. Toshkentda yaratilgan.",

  /* ---- landmarks / aria ---- */
  "Flamona home": "Flamona bosh sahifasi",
  "Primary": "Asosiy menyu",
  "Footer": "Pastki menyu",
  "Toggle dark and light theme": "Yorug' va qorong'i mavzuni almashtirish",
};
