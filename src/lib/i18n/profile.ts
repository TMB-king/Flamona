/* Profile dictionary — keys are the English strings rendered by
   src/app/(app)/profile/page.tsx (and the display labels it takes from
   src/lib/soon.ts and src/lib/dashboard.ts).

   Shared words — Account, Save, Saved, Level, Language, Mock, Entertainment,
   min, Loading…, Copied ✓, Words learned, Day streak, Minutes a day,
   Target date, optional, Email, Day / Month / Year, the month names, Your
   role, I am learning, I teach, In one line — what is it?, Your name, the
   goal and milestone labels — already live in core / dashboard / auth and
   are reused from there, not repeated here.

   A **…** pair inside a key marks the emphasised part of a sentence; the
   page renders it in its own tag, so a translation may move it. */
export const PROFILE: Record<string, string> = {
  /* page head + photo */
  "Your profile": "Profilingiz",
  "Avatar": "Avatar",
  "Profile photo": "Profil rasmi",
  "Upload photo": "Rasm yuklash",
  "Remove": "O'chirish",
  "Uploading…": "Yuklanmoqda…",
  "Photo updated ✓": "Rasm yangilandi ✓",
  "Upload failed": "Yuklab bo'lmadi",
  "Removing…": "O'chirilmoqda…",
  "Photo removed": "Rasm o'chirildi",
  "Error": "Xatolik",

  /* account details */
  "Account details": "Akkaunt ma'lumotlari",
  "Update how your name appears across Flamona.": "Ismingiz Flamona bo'ylab qanday ko'rinishini o'zgartiring.",
  "Display name": "Ko'rinadigan ism",
  "Surname": "Familiya",
  "Save changes": "O'zgarishlarni saqlash",
  "Saving…": "Saqlanmoqda…",
  "Saved ✓": "Saqlandi ✓",
  "Name saved — check the fields below": "Ism saqlandi — quyidagi maydonlarni tekshiring",

  /* about you */
  "About you": "Siz haqingizda",
  "You answered these when you joined. Flamona reads them to decide what to put in front of you — change any of them the moment they stop being true.":
    "Bularga qo'shilganingizda javob bergansiz. Flamona sizga nimani taklif qilishni shularga qarab hal qiladi — biror javob eskirsa, o'sha zahoti o'zgartiring.",
  "Nothing here yet — you joined before Flamona started asking. Fill in whatever you like and hit Save; every one of them is optional.":
    "Hozircha bo'sh — siz Flamona bu savollarni bera boshlashidan oldin qo'shilgansiz. Xohlaganingizni to'ldiring va Saqlashni bosing; hammasi ixtiyoriy.",
  "Date of birth": "Tug'ilgan sana",
  "{n} years old": "{n} yosh",
  "What you are here for": "Nima uchun keldingiz",

  /* the follow-up question of each goal (GOALS[…].detail.q) */
  "Which band are you going for?": "Qaysi band'ga intilyapsiz?",
  "What are you going for?": "Nima uchun ketyapsiz?",
  "What would change for you?": "Siz uchun nima o'zgaradi?",
  "Which one is it?": "Qaysi biri?",
  "What is waiting for you?": "Sizni nima kutyapti?",
  "What are you building?": "Nimani qurayapsiz?",

  "Clear": "Tozalash",
  "Target progress numbers": "Maqsad raqamlari",
  "Tick what should count towards the bar on Progress. An empty box uses Flamona’s number for it.":
    "Progress'dagi chiziqqa nima hisoblanishini belgilang. Bo'sh katak uchun Flamona o'z raqamini oladi.",
  "Level you started at": "Boshlagan darajangiz",
  "{n} min": "{n} daq",
  "Any number from 1 to 600": "1 dan 600 gacha istalgan raqam",
  "Your story": "Sizning hikoyangiz",
  "Who you are, what you do, what you are fighting for.": "Kimsiz, nima qilasiz, nima uchun kurashyapsiz.",

  /* about you — messages */
  "Could not load your answers — {why}": "Javoblaringizni yuklab bo'lmadi — {why}",
  "please refresh.": "sahifani yangilang.",
  "Date of birth needs day, month and year — or leave all three empty.":
    "Tug'ilgan sana uchun kun, oy va yil kerak — yoki uchalasini ham bo'sh qoldiring.",
  "That date does not exist.": "Bunday sana yo'q.",
  "Please check the year.": "Yilni tekshirib ko'ring.",
  "One line is enough — what is it?": "Bir qator yetarli — bu nima?",
  "A target date has to be in the future, within the next ten years.":
    "Maqsad sanasi kelajakda, keyingi o'n yil ichida bo'lishi kerak.",
  "Not saved — {why}": "Saqlanmadi — {why}",
  "please try again.": "qaytadan urinib ko'ring.",
  "Your answers were saved, but the target numbers were not — please try those again.":
    "Javoblaringiz saqlandi, lekin maqsad raqamlari saqlanmadi — ularni qaytadan urinib ko'ring.",
  "Not saved — could not reach the server.": "Saqlanmadi — serverga ulanib bo'lmadi.",

  /* subscription */
  "Subscription": "Obuna",
  "You're currently on the **{plan}** plan — upgrade anytime for the full library and every study mode.":
    "Siz hozir **{plan}** tarifidasiz — to'liq kutubxona va barcha o'quv rejimlari uchun istalgan payt yangilashingiz mumkin.",
  "/ month": "/ oyiga",
  "AI tokens left": "Qolgan AI tokenlar",
  "a week": "haftasiga",
  "a month": "oyiga",
  "Tokens power Flamona AI (chat, tasks, feedback). **Fast refills every Monday**; Wise and Genius refill at the start of each month.":
    "Tokenlar Flamona AI'ni ishlatadi (chat, topshiriqlar, izohlar). **Fast har dushanba to'ldiriladi**; Wise va Genius har oy boshida to'ldiriladi.",
  "AI tokens": "AI tokenlar",
  "Your plan doesn't include AI chat tokens. Upgrade to Standard or higher for Flamona Fast and writing feedback.":
    "Tarifingizda AI chat tokenlari yo'q. Flamona Fast va Writing izohlari uchun Standard yoki undan yuqorisiga o'ting.",
  "Upgrade plan ✦": "Tarifni yangilash ✦",

  /* public profile */
  "Public profile": "Ommaviy profil",
  "Your username lets others find you. Choose whether your profile is public or private.":
    "Username orqali sizni boshqalar topadi. Profilingiz ochiq yoki yopiq bo'lishini tanlang.",
  "You don't have a username yet.": "Sizda hali username yo'q.",
  "username": "username",
  "3-20 letters, numbers or _": "3-20 ta harf, raqam yoki _",
  "Checking…": "Tekshirilmoqda…",
  "Available ✓": "Bo'sh ✓",
  "Already taken": "Band qilingan",
  "Could not check": "Tekshirib bo'lmadi",
  "Could not save": "Saqlab bo'lmadi",
  "Create username": "Username yaratish",
  "{a} followers · {b} following": "{a} obunachi · {b} obuna",
  "View my profile →": "Profilimni ko'rish →",
  "Public — others can view your profile": "Ochiq — boshqalar profilingizni ko'ra oladi",
  "Private — only you can see it": "Yopiq — faqat siz ko'rasiz",
  "Find people": "Odamlarni topish",
  "Search by username or name…": "Username yoki ism bo'yicha qidiring…",
  "No public users found.": "Ochiq profil topilmadi.",
  "Lvl {n}": "{n}-daraja",

  /* invite friends */
  "Invite friends": "Do'stlarni taklif qiling",
  "Bring **5 friends** to Flamona and get **1 month of Pro free** — they don't need to buy anything, just sign up with your link.":
    "Flamona'ga **5 ta do'st** olib keling va **1 oy Pro'ni bepul** oling — ular hech narsa sotib olishi shart emas, shunchaki havolangiz orqali ro'yxatdan o'tsin.",
  "Could not load invites.": "Takliflarni yuklab bo'lmadi.",
  "Set a **username** in the “Public profile” section below first — your invite link is built from it.":
    "Avval quyidagi “Ommaviy profil” bo'limida **username** belgilang — taklif havolangiz shundan tuziladi.",
  "✸ Pro reward active until {date}": "✸ Pro sovg'asi {date} gacha amalda",
  "Copy": "Nusxalash",
  "**{a} / {b}** friends joined toward your next free month": "**{a} / {b}** do'st keyingi bepul oyingiz uchun qo'shildi",
  " · {n} invited in total": " · jami {n} ta taklif qilingan",

  /* preferences */
  "Preferences": "Sozlamalar",
  "Personalise your daily target and the look of the app.": "Kunlik maqsadingizni va ilova ko'rinishini o'zingizga moslang.",
  "Daily goal": "Kunlik maqsad",
  "Where the menu lives": "Menyu qayerda turadi",
  "Across the top": "Yuqorida",
  "Down the left": "Chapda",
  "Chosen when you signed up, changeable here whenever you like. It follows your account, so a new phone finds the menu where you left it.":
    "Ro'yxatdan o'tayotganda tanlagansiz, bu yerda istalgan payt o'zgartirasiz. U akkauntingiz bilan yuradi — yangi telefonda ham menyu o'zingiz qoldirgan joyda bo'ladi.",
  "The interface language. Lessons, articles and the coach stay in English — that is what you are here to learn.":
    "Interfeys tili. Darslar, maqolalar va ustoz ingliz tilida qoladi — siz shuni o'rganish uchun keldingiz.",
  "Theme": "Mavzu",
  "Light": "Yorug'",
  "Dark": "Qorong'i",
  "Font": "Shrift",

  /* notifications (the Coming soon list) */
  "Notifications": "Bildirishnomalar",
  "You will be told the day this opens. Turn any off here.": "Bu ochilgan kuni sizga xabar beramiz. Xohlasangiz shu yerdan o'chiring.",
  "You will be told the day these open. Turn any off here.": "Bular ochilgan kuni sizga xabar beramiz. Xohlaganingizni shu yerdan o'chiring.",
  "Pick what you want to hear about the day it opens. Also on the Coming soon page.":
    "Ochilgan kuni nimadan xabar olishni tanlang. Buni Tez orada sahifasida ham qilish mumkin.",
  "Feature": "Imkoniyat",
  "Duels": "Duellar",
  "Video lessons": "Video darslar",
  "Flamona cartoon": "Flamona multfilmi",
  "Anime": "Anime",
  "Podcasts": "Podkastlar",
  "History with Flamona": "Flamona bilan tarix",
  "Full IELTS mock": "To'liq IELTS mock",
  "Offline mode": "Oflayn rejim",
  "Autumn 2026": "2026 kuz",
  "Winter 2026": "2026 qish",

  /* stats + footer */
  "Your stats": "Natijalaringiz",
  "Show the guide again": "Yo'riqnomani qayta ko'rsatish",
  "Log out": "Chiqish",
};
