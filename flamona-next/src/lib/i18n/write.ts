/* Writing dictionary — keys are the English strings rendered by
   src/app/(app)/write/page.tsx, src/components/write/WriteShell.tsx and
   src/app/(app)/soon/page.tsx (plus the display labels those pages take from
   src/lib/write.ts and src/lib/soon.ts).

   Shared words — Today, Close, Library, Writing, Coming soon, Entertainment,
   Mock, days, words, Language — already live in core.ts, and the Coming soon
   feature titles and dates (Duels, Podcasts, Autumn 2026 …) live in
   profile.ts. They are reused from there, not repeated here.

   Error-type names (Articles, Tense, Word order …) and topic names (Daily
   life, Travel …) are not keys here: src/lib/write.ts already carries an
   Uzbek field for each, and the pages pick it by interface language. */
export const WRITE: Record<string, string> = {
  /* ---------- the module shell ---------- */
  "Write": "Yozish",
  "Results": "Natijalar",
  "Topics": "Mavzular",
  "Random topic": "Tasodifiy mavzu",
  "My writings": "Mening matnlarim",
  "Mistakes & growth": "Xatolar va o'sish",

  /* ---------- page heads ---------- */
  "Writing · Today": "Writing · Bugun",
  "Writing · Topics": "Writing · Mavzular",
  "Writing · Library": "Writing · Kutubxona",
  "Writing · Results": "Writing · Natijalar",
  "Daily writing": "Kunlik yozuv",
  "What shall we write about?": "Nima haqida yozamiz?",
  "One short text a day, on a topic close to you. Flamona marks every slip in place and picks one rule for today. Retype the corrected text and the XP is yours.":
    "Kuniga bitta qisqa matn — o'zingizga yaqin mavzuda. Flamona har bir xatoni joyida belgilaydi va bugun uchun bitta qoida tanlaydi. Tuzatilgan matnni qaytadan yozing — XP sizniki.",
  "Mark your interests — the daily prompts and the random pick come from them. Or open a topic and take one from inside. You can also write your own.":
    "Qiziqishlaringizni belgilang — kunlik topshiriqlar va tasodifiy tanlov shulardan olinadi. Yoki mavzuni ochib, ichidan birini oling. O'zingiznikini ham yozishingiz mumkin.",
  "Every checked text lives here: the score, that day's focus rule, whether it was retyped. Tap one to open the full review.":
    "Tekshirilgan har bir matn shu yerda: ball, o'sha kungi asosiy qoida, qaytadan yozilgani. To'liq tahlilni ochish uchun ustiga bosing.",
  "Which mistakes come up most, how many per hundred words — and whether that number is falling. The last 14 days.":
    "Qaysi xatolar ko'p uchraydi, yuz so'zga nechtadan to'g'ri keladi — va bu son kamayib boryaptimi. So'nggi 14 kun.",

  /* ---------- today ---------- */
  "Last focus:": "So'nggi fokus:",
  "Give this rule special attention today.": "Bugun shu qoidaga alohida e'tibor bering.",
  "Today's three prompts": "Bugungi uchta topshiriq",
  "show others": "boshqalarini ko'rsat",
  "random": "tasodifiy",
  "Or your own topic — for example: My first day at university":
    "Yoki o'z mavzuingiz — masalan: Universitetdagi birinchi kunim",
  "Your own topic": "O'z mavzuingiz",

  /* ---------- the sheet ---------- */
  "Writing sheet": "Yozuv varag'i",
  "Smaller": "Kichikroq",
  "Larger": "Kattaroq",
  "saved": "saqlandi",
  "draft": "qoralama",
  "Leave focus (Esc)": "Fokusdan chiqish (Esc)",
  "Focus mode": "Fokus rejimi",
  "Focus": "Fokus",
  "Exit": "Chiqish",
  "Checking…": "Tekshirilmoqda…",
  "Check": "Tekshirish",
  "{a}–{b} words are enough. It does not have to be perfect — the mistakes are the point.":
    "{a}–{b} so'z yetarli. Mukammal bo'lishi shart emas — xatolar aynan kerak.",
  "Write here in English…": "Shu yerga ingliz tilida yozing…",
  "Text": "Matn",
  "Change topic": "Mavzuni almashtirish",
  "Today's limit is used up — we continue tomorrow.": "Bugungi limit tugadi — ertaga davom etamiz.",
  "Ctrl + Enter — check": "Ctrl + Enter — tekshirish",
  "Flamona is reading: every sentence is checked, then one rule is chosen for today…":
    "Flamona o'qiyapti: har bir gap tekshiriladi, so'ng bugun uchun bitta qoida tanlanadi…",

  /* ---------- errors from the coach ---------- */
  "Today's limit is used up ({n}). We continue tomorrow — or 8 a day with Pro.":
    "Bugungi limit tugadi ({n}). Ertaga davom etamiz — yoki Pro bilan kuniga 8 ta.",
  "Write at least 12 words — anything shorter is not worth checking.":
    "Kamida 12 ta so'z yozing — undan qisqasini tekshirishga arzimaydi.",
  "The coach did not answer. Try again in a minute.": "Ustoz javob bermadi. Bir daqiqadan so'ng qayta urinib ko'ring.",
  "Could not check: {e}": "Tekshirib bo'lmadi: {e}",

  /* ---------- the review ---------- */
  "clean": "toza",
  "No mistakes. Truly.": "Xato yo'q. Rostdan ham.",
  "One mistake — almost clean.": "Bitta xato — deyarli toza.",
  "{w} words, {n} mistakes.": "{w} so'z, {n} ta xato.",
  "Explanations in English": "Izohlar ingliz tilida",
  "Explanations in Uzbek": "Izohlar o'zbekcha",
  "Your text": "Sizning matningiz",
  "tap a mistake": "xatoni bosing",
  "Today's focus": "Bugungi fokus",
  "Mini drill — fill the gap": "Mini mashq — bo'sh joyni to'ldiring",
  "wrong": "xato",
  "right": "to'g'ri",
  "Drill {n}": "Mashq {n}",
  "Hint:": "Maslahat:",
  "answer:": "javob:",
  "Correct": "To'g'ri",
  "All mistakes": "Barcha xatolar",
  "One step up": "Bir pog'ona yuqori",
  "one sentence": "bitta gap",
  "Corrected text": "Tuzatilgan matn",
  "retype it → +15 XP": "qaytadan yozing → +15 XP",
  "Retyped — XP earned.": "Qaytadan yozildi — XP olindi.",
  "Type the text above here yourself (no pasting — fingers remember)…":
    "Yuqoridagi matnni shu yerga o'zingiz yozing (nusxa ko'chirmang — barmoqlar eslab qoladi)…",
  "{p}% match": "{p}% mos",
  "XP lands at 95%": "XP 95% da beriladi",
  "Tomorrow:": "Ertaga:",
  "Write another": "Yana bitta yozish",

  /* ---------- topics ---------- */
  "My interests": "Qiziqishlarim",
  "{n} selected": "{n} ta tanlandi",
  "nothing selected — from all topics": "hech narsa tanlanmagan — barcha mavzulardan",
  "pick at random": "tasodifiy tanlash",
  "{n} prompts · up to {level}": "{n} ta topshiriq · {level} gacha",
  "In my interests": "Qiziqishlarimda",
  "close": "yopish",
  "My own topic": "O'z mavzuim",
  "Write the topic in English — for example: Why I want to learn English":
    "Mavzuni ingliz tilida yozing — masalan: Why I want to learn English",

  /* ---------- library + results ---------- */
  "texts written": "yozilgan matn",
  "day streak": "kunlik streak",
  "average clean score": "o'rtacha tozalik bali",
  "retyped": "qaytadan yozilgan",
  "Writings": "Matnlar",
  "Nothing written yet. Write today's first text — five minutes is enough.":
    "Hali hech narsa yozilmagan. Bugungi birinchi matnni yozing — besh daqiqa yetarli.",
  "mistakes in 14 days": "14 kundagi xatolar",
  "Most common mistakes": "Eng ko'p uchraydigan xatolar",
  "last 14 days": "so'nggi 14 kun",
  "No mistake statistics yet — they appear after your first text.":
    "Hali xato statistikasi yo'q — birinchi matningizdan keyin paydo bo'ladi.",
  "Mistakes per 100 words": "Har 100 so'zga xatolar",
  "should go down": "kamayib borishi kerak",

  /* ---------- the random overlay ---------- */
  "Picking a random topic…": "Tasodifiy mavzu tanlanmoqda…",
  "Your topic": "Sizning mavzuingiz",
  "Write on this": "Shu haqda yozish",
  "Another": "Boshqasi",

  /* ---------- coming soon ---------- */
  "What's next": "Keyingisi nima",
  "Flamona grows every month. Here is what is being built right now, roughly in order. Tap Notify me — the choice is saved to your account and the owl will tell you the day it opens.":
    "Flamona har oy o'sib boradi. Hozir nima ustida ishlanayotgani — taxminan tartib bilan. «Xabar bering»ni bosing: tanlovingiz akkauntingizga saqlanadi va ochilgan kuni boyqush sizga aytadi.",
  "Mock tests": "Mock testlar",
  "Features": "Imkoniyatlar",
  "Coming": "Kutilmoqda",
  "Notify me": "Xabar bering",
  "✓ You'll be told": "✓ Xabar beramiz",
  "Have an idea? Tell Flamona in the {chat}, it keeps a list.":
    "Fikringiz bormi? Flamona'ga {chat}da ayting — u ro'yxat yuritadi.",
  "How it works:": "Qanday ishlaydi:",
  "type the missing word into the dashed box": "tushib qolgan so'zni chiziqli katakka yozing",
  "then press Enter or Check. Green means correct; if not, the answer is shown so you can compare.": "keyin Enter yoki Check bosing. Yashil — to'g'ri; bo'lmasa javob ko'rsatiladi, solishtirasiz.",
  "Sentence {n}": "{n}-gap", "type here": "shu yerga yozing",
  "Not quite — the answer is": "Unchalik emas — javob:",
  "Your level — from your placement test. Tap to change.": "Darajangiz — daraja testidan. O'zgartirish uchun bosing.",
  "Review": "Tahlil",
};
