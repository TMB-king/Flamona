/* Sign in / sign up page dictionary. Keys are the English strings from src/app/auth/page.tsx. */
export const AUTH: Record<string, string> = {
  /* headings and subtitles */
  "One more step": "Yana bitta qadam",
  "No harm done": "Xavotir olmang",
  "Create your account": "Akkaunt yarating",
  "Welcome back": "Xush kelibsiz",
  "Choose a password and you are back in.": "Parol tanlang — va yana ichkaridasiz.",
  "Everybody forgets one. Here is the way back.": "Hamma ham unutadi. Mana, qaytish yo'li.",
  "Free to start — no card. Language is only the door; what you build inside is yours.": "Boshlash bepul — karta kerak emas. Til — bu shunchaki eshik; ichkarida nima qursangiz, o'zingizniki.",
  "Log in and pick up where you left off.": "Kiring va to'xtagan joyingizdan davom eting.",

  /* messages */
  "Email confirmed — you can log in now.": "Email tasdiqlandi — endi kirishingiz mumkin.",
  "Google sign-in is not available right now.": "Google orqali kirish hozir ishlamayapti.",
  "The network is slow — please try again.": "Internet sekin — qaytadan urinib ko'ring.",
  "Email or password is incorrect.": "Email yoki parol noto'g'ri.",
  "Too many attempts. Try again in {n} s.": "Juda ko'p urinish. {n} soniyadan keyin qayta urinib ko'ring.",
  "That email does not look right.": "Bu email to'g'ri ko'rinmayapti.",
  "If that address has an account, the link is on its way. Check the spam folder too.": "Agar bu manzilda akkaunt bo'lsa, havola yo'lda. Spam papkasini ham tekshiring.",
  "Those two do not match.": "Ikkalasi mos kelmadi.",
  "That link has expired — ask for a new one.": "Havolaning muddati tugagan — yangisini so'rang.",
  "Done. Taking you in…": "Tayyor. Ichkariga kirityapmiz…",
  "Something went wrong. Ask for a fresh link.": "Nimadir noto'g'ri ketdi. Yangi havola so'rang.",
  "Please tell us your name.": "Ismingizni yozing.",
  "Something went wrong. Please wait a minute and try again.": "Nimadir noto'g'ri ketdi. Bir daqiqadan so'ng qayta urinib ko'ring.",
  "Please read and accept the terms first.": "Avval shartlarni o'qib, roziligingizni bildiring.",
  "Confirmation email sent — check your inbox.": "Tasdiqlash xati yuborildi — pochtangizni tekshiring.",
  "Could not send it.": "Yuborib bo'lmadi.",

  /* password policy (shown on this page, from lib/security) */
  "At least 8 characters for the password.": "Parol kamida 8 ta belgidan iborat bo'lsin.",
  "That password is too long (72 characters max).": "Bu parol juda uzun (ko'pi bilan 72 ta belgi).",
  "That password is on every attacker's list — pick another.": "Bu parol har bir buzg'unchining ro'yxatida bor — boshqasini tanlang.",
  "One repeated character is not a password.": "Bitta takrorlangan belgi parol emas.",
  "Sequences like 12345678 are guessed first — pick another.": "12345678 kabi ketma-ketliklar birinchi bo'lib topiladi — boshqasini tanlang.",
  "The password must not contain your email.": "Parol ichida emailingiz bo'lmasin.",
  "Mix letters with numbers or symbols.": "Harflarni raqam yoki belgilar bilan aralashtiring.",

  /* tabs, Google, shared controls */
  "Sign in or create account": "Kirish yoki akkaunt yaratish",
  "Log in": "Kirish",
  "Create account": "Akkaunt yaratish",
  "Create an account": "Akkaunt yarating",
  "Continue with Google": "Google bilan davom etish",
  "or with email": "yoki email bilan",
  "or": "yoki",
  "Resend email": "Xatni qayta yuborish",
  "Email": "Email",
  "Password": "Parol",
  "Show password": "Parolni ko'rsatish",
  "Show": "Ko'rsatish",
  "Hide": "Yashirish",
  "Skip": "O'tkazib yuborish",
  "Not sure yet": "Hali aniq emas",
  "I don't have one": "Menda yo'q",

  /* recovery */
  "Forgot your password?": "Parolni unutdingizmi?",
  "Set a new password": "Yangi parol o'rnatish",
  "Type the email you signed up with. We send you one link; opening it lets you choose a new password. The link is good for an hour.": "Ro'yxatdan o'tgan emailingizni yozing. Sizga bitta havola yuboramiz; uni ochsangiz yangi parol tanlaysiz. Havola bir soat amal qiladi.",
  "Send me the link": "Havolani yuboring",
  "Back to log in": "Kirishga qaytish",
  "Choose a new password": "Yangi parol tanlang",
  "Make it at least six characters, and something you will not have to reset again next month.": "Kamida olti belgi bo'lsin va keyingi oy yana tiklashga to'g'ri kelmaydiganini tanlang.",
  "New password": "Yangi parol",
  "Again, to be sure": "Yana bir bor, ishonch uchun",
  "Save it and go in": "Saqlab, ichkariga kirish",

  /* wizard · name */
  "First — what should we call you?": "Avvalo — sizni qanday chaqiraylik?",
  "This is the name Flamona will greet you with every morning.": "Flamona sizni har tongda shu ism bilan kutib oladi.",
  "Your name": "Ismingiz",
  "Surname (optional)": "Familiya (ixtiyoriy)",
  "A name is the first thing you own. Everything after it, you build.": "Ism — sizniki bo'lgan birinchi narsa. Undan keyingi hamma narsani o'zingiz quryapsiz.",

  /* wizard · role */
  "Your role": "Sizning rolingiz",
  "Flamona works differently on each side of the desk. Pick the one that is you — you can change it later in your profile.": "Flamona partaning ikki tomonida boshqacha ishlaydi. O'zingizga mos birini tanlang — keyin profilda o'zgartirishingiz mumkin.",
  "I am learning": "Men o'rganyapman",
  "Books, articles, listening and tests — the whole library is yours.": "Kitoblar, maqolalar, listening va testlar — butun kutubxona sizniki.",
  "I teach": "Men o'qitaman",
  "Coming soon — the teacher side is being rebuilt.": "Tez orada — ustozlar tomoni qaytadan qurilyapti.",
  "The one who teaches and the one who learns are both still learning.": "O'rgatayotgan ham, o'rganayotgan ham — ikkalasi hamon o'rganmoqda.",

  /* wizard · birthday */
  "When were you born?": "Qachon tug'ilgansiz?",
  "It sets the pace and the examples you get — a fifteen-year-old and a working adult do not need the same lessons.": "Bu sur'at va misollarni belgilaydi — o'n besh yoshli bilan ishlaydigan kattaga bir xil dars kerak emas.",
  "Day": "Kun",
  "Month": "Oy",
  "Year": "Yil",
  "January": "Yanvar", "February": "Fevral", "March": "Mart", "April": "Aprel",
  "May": "May", "June": "Iyun", "July": "Iyul", "August": "Avgust",
  "September": "Sentabr", "October": "Oktabr", "November": "Noyabr", "December": "Dekabr",
  "{n} years old — noted.": "{n} yosh — yozib oldik.",
  "Nobody is ever too late. Some people are only early.": "Hech kim kech qolmaydi. Ba'zilar shunchaki erta keladi.",

  /* wizard · teacher steps */
  "What do you teach?": "Nima o'qitasiz?",
  "So Flamona shows you the right shelves first, and suggests the right words when you make a book.": "Flamona avval kerakli javonlarni ko'rsatishi va kitob tuzganingizda mos so'zlarni taklif qilishi uchun.",
  "Which levels do you teach most?": "Ko'proq qaysi darajalarda o'qitasiz?",
  "A rough answer is fine. It only decides what Flamona reaches for first.": "Taxminiy javob ham bo'ladi. U faqat Flamona avval nimani olishini belgilaydi.",
  "Where do you teach?": "Qayerda o'qitasiz?",
  "Nobody sees this but you. It helps us build the right tools next.": "Buni sizdan boshqa hech kim ko'rmaydi. Bu bizga keyingi kerakli vositalarni qurishga yordam beradi.",

  /* wizard · goal */
  "What are you really here for?": "Aslida nima uchun keldingiz?",
  "Language is the door. Tell us what is on the other side of it.": "Til — eshik. Uning narigi tomonida nima borligini ayting.",
  "In one line — what is it?": "Bir qatorda — bu nima?",
  "By when?": "Qachongacha?",
  "optional": "ixtiyoriy",

  /* wizard · level */
  "Where are you standing today?": "Bugun qayerda turibsiz?",
  "Be honest — nobody sees this, and it decides which book opens first.": "Rostini ayting — buni hech kim ko'rmaydi, lekin u qaysi kitob birinchi ochilishini hal qiladi.",
  "Where you start decides nothing. How often you come back decides everything.": "Qayerdan boshlaganingiz hech narsani hal qilmaydi. Qanchalik tez-tez qaytishingiz hammasini hal qiladi.",

  /* wizard · minutes */
  "How many minutes a day?": "Kuniga necha daqiqa?",
  "Pick the number you will still do on a bad day.": "Yomon kuni ham bajara oladigan raqamni tanlang.",
  "A few unbroken days": "Bir necha uzluksiz kun",
  "beat one long one.": "bitta uzun kundan afzal.",
  "Ten minutes every day will pass three hours once a month.": "Har kuni o'n daqiqa — oyiga bir marta uch soatdan o'zib ketadi.",

  /* wizard · about */
  "Tell Flamona a little about you.": "Flamona'ga o'zingiz haqingizda ozgina gapiring.",
  "Who you are, what you do, what you are fighting for. Flamona reads this and remembers it — the more real it is, the better it teaches you.": "Kimsiz, nima qilasiz, nima uchun kurashyapsiz. Flamona buni o'qib eslab qoladi — qanchalik rost bo'lsa, shunchalik yaxshi o'rgatadi.",
  "I am a second-year student in Samarkand. I want to move abroad for my master's, and English is the last thing standing between me and that.": "Men Samarqanddagi ikkinchi kurs talabasiman. Magistratura uchun chet elga ketmoqchiman, ingliz tili esa men bilan o'sha orzu orasidagi oxirgi to'siq.",
  "Flamona can only teach the person it knows.": "Flamona faqat o'zi taniydigan odamni o'rgata oladi.",

  /* wizard · class code */
  "Has a teacher given you a code?": "Ustozingiz sizga kod berganmi?",
  "Six characters from your teacher. It puts you on their roll, so the work they set and the material they share arrive here.": "Ustozingizdan olti belgi. U sizni ularning ro'yxatiga qo'shadi — bergan vazifalari va ulashgan materiallari shu yerga keladi.",
  "No code? Skip it": "Kod yo'qmi? O'tkazib yuboring",
  "— you can join any time from My class.": "— istalgan vaqtda My class orqali qo'shilishingiz mumkin.",
  "e.g. N4MJVU": "masalan, N4MJVU",
  "A good teacher shortens the road. Nobody walks it for you.": "Yaxshi ustoz yo'lni qisqartiradi. Lekin uni siz uchun hech kim bosib o'tmaydi.",

  /* wizard · account */
  "Last step — your account.": "Oxirgi qadam — akkauntingiz.",
  "Everything you just told us is saved the moment this is created.": "Hozir aytganlaringiz akkaunt yaratilishi bilan saqlanadi.",
  "At least 8 characters": "Kamida 8 ta belgi",
  "I have read and accept the": "Quyidagini o'qib chiqdim va qabul qilaman:",
  "Public Offer & Terms of Use": "Ommaviy oferta va foydalanish shartlari",
  "Everything from here on is yours to keep.": "Bundan keyingi hamma narsa sizga qoladi.",
  "Creating…": "Yaratilyapti…",
  "Create my account": "Akkauntimni yaratish",

  /* wizard · done */
  "You're in.": "Kirdingiz.",
  "One more thing — confirm your email from your inbox, then log in.": "Yana bir narsa — pochtangizdan emailni tasdiqlang, keyin kiring.",
  "Flamona has what it needs. The rest is a few unbroken days.": "Flamona'da kerakli narsa bor. Qolgani — bir necha uzluksiz kun.",
  "Name": "Ism",
  "Goal": "Maqsad",
  "Daily": "Kunlik",
  "Class code": "Sinf kodi",
  "{n} minutes": "{n} daqiqa",
  "Open Flamona": "Flamona'ni ochish",

  /* footer */
  "Already have an account?": "Akkauntingiz bormi?",
  "New to Flamona?": "Flamona'da yangimisiz?",
  "Free to start · no card needed · upgrade anytime.": "Boshlash bepul · karta kerak emas · istalgan payt Pro'ga o'ting.",

  /* option cards — what they teach */
  "Exam preparation": "Imtihonga tayyorgarlik",
  "School or college": "Maktab yoki kollej",
  "A syllabus to keep to": "Amal qilinadigan dastur",
  "General English": "Umumiy ingliz tili",
  "Conversation and confidence": "Muloqot va ishonch",
  "Business and work": "Biznes va ish",
  "Professional English": "Kasbiy ingliz tili",
  "Young learners": "Kichik yoshdagilar",
  "Children and beginners": "Bolalar va boshlovchilar",
  "Something else": "Boshqa narsa",
  "Tell us later": "Keyinroq aytasiz",

  /* option cards — levels */
  "Just starting": "Endi boshlayapman",
  "A few words": "Bir nechta so'z",
  "Basics": "Asoslar",
  "Simple sentences": "Oddiy gaplar",
  "Getting by": "Eplayman",
  "Everyday talk": "Kundalik suhbat",
  "Comfortable": "Bemalol",
  "Most conversations": "Ko'p suhbatlar",
  "Advanced": "Yuqori daraja",
  "Fluent, want precision": "Ravon, aniqlik kerak",
  "Near-native": "Ona tilidek",
  "Polishing the edges": "Sayqal berish",
  "All sorts": "Har xil",
  "Mixed groups": "Aralash guruhlar",

  /* option cards — where they teach */
  "A school or college": "Maktab yoki kollejda",
  "Classes on a timetable": "Jadval bo'yicha darslar",
  "A language centre": "Til markazida",
  "Groups and courses": "Guruh va kurslar",
  "Privately": "Xususiy",
  "One to one, or small groups": "Yakka yoki kichik guruhda",
  "Online": "Onlayn",
  "Wherever they are": "Qayerda bo'lishmasin",

  /* option cards — goals */
  "IELTS, TOEFL or another exam": "IELTS, TOEFL yoki boshqa imtihon",
  "University, scholarship, visa": "Universitet, stipendiya, viza",
  "A better job, clients, promotion": "Yaxshiroq ish, mijozlar, lavozim",
  "Keeping up, getting ahead": "Ortda qolmaslik, oldinga chiqish",
  "Talking to anyone, anywhere": "Har kim bilan, har qayerda gaplashish",
  "Discipline, knowledge, self-respect": "Intizom, bilim, o'z-o'zini hurmat",
  "Tell us in your words": "O'z so'zingiz bilan ayting",

  /* option cards — daily minutes */
  "Ten minutes": "O'n daqiqa",
  "A word list before bed": "Uxlashdan oldin bir ro'yxat so'z",
  "Twenty minutes": "Yigirma daqiqa",
  "A unit and a test": "Bitta bo'lim va test",
  "Half an hour": "Yarim soat",
  "Words, reading, writing": "So'zlar, reading, writing",
  "A full hour": "Bir soat",
  "I am serious about this": "Bunga jiddiy qarayapman",
};
