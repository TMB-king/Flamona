"use client";
/* Daily writing — the data layer.

   One short text a day about something the learner actually cares about.
   Flamona corrects it, names every slip in one Uzbek sentence, and picks ONE
   rule to work on today. Retyping the corrected text earns the XP. */
import { supabase, hasSupabase } from "./supabase/client";
import { invokeEdge } from "./edge";

export type ErrType = "article" | "tense" | "agreement" | "preposition" | "word_order" | "spelling" | "word_choice" | "plural" | "punctuation" | "capitalisation" | "missing_word" | "extra_word" | "other";
export interface WErr { quote: string; fix: string; type: ErrType; rule_uz: string; rule_en: string }
export interface Drill { q: string; a: string; hint_uz: string; hint_en?: string }
export interface Focus { type: ErrType; title_uz: string; title_en: string; rule_uz: string; rule_en: string; bad: string; good: string; drill: Drill[] }
export interface Upgrade { wrote: string; better: string; why_uz: string; why_en?: string; praise_uz?: string }
export interface Entry {
  id: string; day: string; level: string | null; topic: string | null; prompt: string; text: string; words: number;
  corrected: string | null; errors: WErr[]; focus: Focus | null; upgrade: Upgrade | null; praise: string | null;
  score: number | null; model: string | null; retyped: boolean; created_at: string;
}
export interface Stats {
  ok: boolean; today: number; total: number; avg: number | null; streak: number; limit: number;
  types: Record<string, number>; days: { day: string; rate: number; n: number }[];
  last_focus: Focus | null;
  recent: { id: string; day: string; topic: string | null; prompt: string; words: number; score: number | null; errors: number; retyped: boolean; focus: string | null }[];
}

export const TYPE_LABEL: Record<ErrType, { uz: string; en: string }> = {
  article: { uz: "Artikl (a / the)", en: "Articles" },
  tense: { uz: "Zamon", en: "Tense" },
  agreement: { uz: "Ega–kesim mosligi", en: "Agreement" },
  preposition: { uz: "Predlog", en: "Prepositions" },
  word_order: { uz: "So'z tartibi", en: "Word order" },
  spelling: { uz: "Imlo", en: "Spelling" },
  word_choice: { uz: "So'z tanlovi", en: "Word choice" },
  plural: { uz: "Ko'plik", en: "Plurals" },
  punctuation: { uz: "Tinish belgilari", en: "Punctuation" },
  capitalisation: { uz: "Bosh harf", en: "Capital letters" },
  missing_word: { uz: "Tushib qolgan so'z", en: "Missing word" },
  extra_word: { uz: "Ortiqcha so'z", en: "Extra word" },
  other: { uz: "Boshqa", en: "Other" },
};

/* ---------------- the prompt bank ----------------
   Short, personal, answerable in 40–80 words. Each carries an Uzbek
   translation so an A1 learner never has to guess what is being asked. */
export interface Topic { id: string; uz: string; en: string }
export const TOPICS: Topic[] = [
  { id: "life", uz: "Kundalik hayot", en: "Daily life" },
  { id: "family", uz: "Oila va do'stlar", en: "Family & friends" },
  { id: "work", uz: "Ish va biznes", en: "Work & business" },
  { id: "study", uz: "O'qish", en: "Study" },
  { id: "tech", uz: "Texnologiya", en: "Technology" },
  { id: "sport", uz: "Sport", en: "Sport" },
  { id: "food", uz: "Ovqat", en: "Food" },
  { id: "travel", uz: "Sayohat", en: "Travel" },
  { id: "money", uz: "Pul", en: "Money" },
  { id: "dreams", uz: "Orzular", en: "Dreams & plans" },
  { id: "opinion", uz: "Fikr-mulohaza", en: "Opinions" },
  { id: "story", uz: "Hikoya", en: "Stories" },
];

export interface Prompt { topic: string; en: string; uz: string; min?: "A1" | "A2" | "B1" }
export const PROMPTS: Prompt[] = [
  /* life */
  { topic: "life", en: "Describe your morning today. What did you do first, and how did you feel?", uz: "Bugungi ertalabingizni tasvirlang. Avval nima qildingiz, o'zingizni qanday his qildingiz?" },
  { topic: "life", en: "What is one small habit that makes your day better? How did you start it?", uz: "Kuningizni yaxshilaydigan bitta kichik odat nima? Uni qanday boshlagansiz?" },
  { topic: "life", en: "Describe your room or your favourite place at home. Why do you like being there?", uz: "Xonangizni yoki uydagi sevimli joyingizni tasvirlang. Nega u yerda bo'lishni yoqtirasiz?" },
  { topic: "life", en: "What did you do yesterday evening? Was it a good evening?", uz: "Kecha kechqurun nima qildingiz? Yaxshi kech bo'ldimi?" },
  { topic: "life", en: "Which day of the week do you like most, and why?", uz: "Haftaning qaysi kunini ko'proq yoqtirasiz va nega?" },
  { topic: "life", en: "What is the weather like today? What do you usually do on a day like this?", uz: "Bugun ob-havo qanday? Bunday kunlarda odatda nima qilasiz?" },
  { topic: "life", en: "Write about the last thing you bought. Was it worth the money?", uz: "Oxirgi sotib olgan narsangiz haqida yozing. Puliga arzidimi?", min: "A2" },
  { topic: "life", en: "What do you do when you cannot sleep at night?", uz: "Kechasi uxlay olmasangiz nima qilasiz?", min: "A2" },
  /* family */
  { topic: "family", en: "Describe one person in your family. What do you like about them?", uz: "Oilangizdagi bir kishini tasvirlang. Undagi nima sizga yoqadi?" },
  { topic: "family", en: "Who is your oldest friend? How did you meet?", uz: "Eng eski do'stingiz kim? Qanday tanishgansiz?" },
  { topic: "family", en: "What did your family do together last weekend?", uz: "O'tgan dam olish kunlari oilangiz bilan birga nima qildingiz?" },
  { topic: "family", en: "What is one thing your parents taught you that you still use?", uz: "Ota-onangiz o'rgatgan va siz hali ham ishlatadigan bitta narsa nima?", min: "A2" },
  { topic: "family", en: "Describe a friend who is very different from you. Why does the friendship work?", uz: "Sizdan juda farq qiladigan do'stingizni tasvirlang. Nega do'stligingiz ishlaydi?", min: "B1" },
  /* work */
  { topic: "work", en: "Describe your work or the work you want to do. What does a normal day look like?", uz: "Ishingizni yoki qilmoqchi bo'lgan ishingizni tasvirlang. Oddiy kun qanday o'tadi?" },
  { topic: "work", en: "What is one problem at your work or school, and how would you fix it?", uz: "Ish yoki o'qish joyingizdagi bitta muammo nima va uni qanday hal qilgan bo'lardingiz?", min: "A2" },
  { topic: "work", en: "If you started a small business tomorrow, what would it be?", uz: "Ertaga kichik biznes boshlasangiz, u nima bo'lardi?", min: "A2" },
  { topic: "work", en: "Write a short message to a colleague: you will be late tomorrow. Explain why and what you will do.", uz: "Hamkasbingizga qisqa xabar yozing: ertaga kechikasiz. Sababini va nima qilishingizni tushuntiring." },
  { topic: "work", en: "What skill do you want to learn for your career this year? Why that one?", uz: "Bu yil karyerangiz uchun qaysi ko'nikmani o'rganmoqchisiz? Nega aynan shu?", min: "A2" },
  /* study */
  { topic: "study", en: "How do you study English? What works and what does not?", uz: "Ingliz tilini qanday o'rganasiz? Nima ishlaydi, nima ishlamaydi?" },
  { topic: "study", en: "Describe a teacher you remember. What made them good or bad?", uz: "Esingizda qolgan o'qituvchini tasvirlang. Uni yaxshi yoki yomon qilgan narsa nima edi?", min: "A2" },
  { topic: "study", en: "What was the hardest thing you learned this month?", uz: "Bu oy o'rgangan eng qiyin narsangiz nima bo'ldi?", min: "A2" },
  { topic: "study", en: "Why do you want to learn English? Write about the real reason.", uz: "Nega ingliz tilini o'rganmoqchisiz? Haqiqiy sabab haqida yozing." },
  /* tech */
  { topic: "tech", en: "Which app do you use most every day? What do you do in it?", uz: "Har kuni eng ko'p qaysi ilovani ishlatasiz? Unda nima qilasiz?" },
  { topic: "tech", en: "Is your phone good or bad for you? Give one example of each.", uz: "Telefoningiz siz uchun foydalimi yoki zararli? Har biriga bittadan misol keltiring.", min: "A2" },
  { topic: "tech", en: "Describe a piece of technology you could not live without.", uz: "Usiz yashay olmaydigan texnologiyangizni tasvirlang.", min: "A2" },
  { topic: "tech", en: "What do you think about AI helping people learn? Is it good?", uz: "AI odamlarga o'rganishda yordam berishi haqida nima deb o'ylaysiz? Bu yaxshimi?", min: "B1" },
  /* sport */
  { topic: "sport", en: "Do you do any sport? Describe the last time you played or exercised.", uz: "Sport bilan shug'ullanasizmi? Oxirgi marta o'ynagan yoki mashq qilgan vaqtingizni tasvirlang." },
  { topic: "sport", en: "Describe your favourite team or athlete. Why them?", uz: "Sevimli jamoangiz yoki sportchingizni tasvirlang. Nega aynan ular?" },
  { topic: "sport", en: "Is it better to watch sport or to play it? Explain.", uz: "Sportni tomosha qilgan yaxshimi yoki o'ynagan? Tushuntiring.", min: "A2" },
  /* food */
  { topic: "food", en: "What did you eat today? Describe the best thing.", uz: "Bugun nima yedingiz? Eng yaxshisini tasvirlang." },
  { topic: "food", en: "Explain how to make a dish you know well, step by step.", uz: "Yaxshi biladigan taomingizni qanday tayyorlashni bosqichma-bosqich tushuntiring.", min: "A2" },
  { topic: "food", en: "Describe a meal you had with people you love.", uz: "Yaqinlaringiz bilan yegan bir ovqatni tasvirlang." },
  { topic: "food", en: "Home food or restaurant food — which do you prefer, and why?", uz: "Uy taomi yoki restoran taomi — qaysi birini afzal ko'rasiz va nega?" },
  /* travel */
  { topic: "travel", en: "Describe a place you visited. What do you remember most?", uz: "Borgan joyingizni tasvirlang. Eng ko'p nimani eslaysiz?" },
  { topic: "travel", en: "Where do you want to go next year? What will you do there?", uz: "Kelasi yil qayerga bormoqchisiz? U yerda nima qilasiz?" },
  { topic: "travel", en: "Describe your city to a visitor. What should they see first?", uz: "Shahringizni mehmonga tasvirlang. Avval nimani ko'rishi kerak?" },
  { topic: "travel", en: "What is the worst journey you have ever had?", uz: "Hayotingizdagi eng yomon safar qanday bo'lgan?", min: "A2" },
  /* money */
  { topic: "money", en: "What do you spend too much money on? Do you want to change it?", uz: "Nimaga juda ko'p pul sarflaysiz? Buni o'zgartirmoqchimisiz?", min: "A2" },
  { topic: "money", en: "If someone gave you 1,000 dollars today, what would you do with it?", uz: "Bugun kimdir sizga 1000 dollar bersa, u bilan nima qilardingiz?", min: "A2" },
  { topic: "money", en: "Is it better to save money or to enjoy it now? What do you do?", uz: "Pulni jamg'argan yaxshimi yoki hozir zavqlangan? Siz nima qilasiz?", min: "A2" },
  /* dreams */
  { topic: "dreams", en: "Where do you see yourself in five years? Describe one normal day then.", uz: "Besh yildan keyin o'zingizni qayerda ko'rasiz? O'shanda bir oddiy kunni tasvirlang.", min: "A2" },
  { topic: "dreams", en: "What is one thing you want to do before you are 30 (or 40, or 50)?", uz: "30 (yoki 40, 50) yoshgacha qilmoqchi bo'lgan bitta narsangiz nima?" },
  { topic: "dreams", en: "Describe your dream house. Who lives there with you?", uz: "Orzuingizdagi uyni tasvirlang. U yerda siz bilan kim yashaydi?" },
  { topic: "dreams", en: "What would you do if you did not have to work?", uz: "Ishlashingiz shart bo'lmasa nima qilardingiz?", min: "B1" },
  /* opinion */
  { topic: "opinion", en: "Should children have phones at school? Give your opinion and one reason.", uz: "Bolalar maktabda telefon olib yurishi kerakmi? Fikringizni va bitta sababni yozing.", min: "A2" },
  { topic: "opinion", en: "Is it better to live in a big city or a small town? Why?", uz: "Katta shaharda yashagan yaxshimi yoki kichik shaharda? Nega?", min: "A2" },
  { topic: "opinion", en: "What is one thing people your age worry about too much?", uz: "Sizning yoshingizdagi odamlar haddan tashqari ko'p tashvishlanadigan bitta narsa nima?", min: "B1" },
  { topic: "opinion", en: "Some people say money cannot buy happiness. Do you agree?", uz: "Ba'zilar pul baxt keltirmaydi deyishadi. Rozimisiz?", min: "B1" },
  /* story */
  { topic: "story", en: "Tell a short story that starts with: 'The door was open, but nobody was home.'", uz: "Shunday boshlanadigan qisqa hikoya yozing: 'Eshik ochiq edi, lekin uyda hech kim yo'q edi.'", min: "A2" },
  { topic: "story", en: "Describe a day when everything went wrong. What happened in the end?", uz: "Hamma narsa teskari ketgan kunni tasvirlang. Oxiri nima bo'ldi?", min: "A2" },
  { topic: "story", en: "Write about a time you helped someone, or someone helped you.", uz: "Kimgadir yordam bergan yoki kimdir sizga yordam bergan vaqt haqida yozing." },
  { topic: "story", en: "Tell the story of a photo you love.", uz: "Yaxshi ko'rgan bir suratingizning hikoyasini ayting." },
  /* ---------- added in v9.8: fifty more, so the bank never repeats ---------- */
  /* life */
  { topic: "life", en: "What is the first thing you do when you get home? Why that?", uz: "Uyga kelganingizda birinchi nima qilasiz? Nega aynan shu?" },
  { topic: "life", en: "Describe the street where you live. What can you hear from your window?", uz: "Yashaydigan ko'changizni tasvirlang. Derazangizdan nima eshitiladi?" },
  { topic: "life", en: "How do you get to work or school? Describe the journey.", uz: "Ishga yoki o'qishga qanday borasiz? Yo'lni tasvirlang." },
  { topic: "life", en: "What do you always carry in your bag or pocket? Why do you need it?", uz: "Sumkangizda yoki cho'ntagingizda doim nima olib yurasiz? Nega kerak?" },
  { topic: "life", en: "Describe a normal Sunday for you, from morning to night.", uz: "O'zingiz uchun oddiy yakshanbani ertalabdan kechgacha tasvirlang." },
  { topic: "life", en: "What is one thing in your home you would never throw away?", uz: "Uyingizda hech qachon tashlamaydigan bitta narsangiz nima?", min: "A2" },
  /* family */
  { topic: "family", en: "Describe your family in three sentences. Then say who you are most like.", uz: "Oilangizni uch jumlada tasvirlang. Keyin kimga ko'proq o'xshashingizni ayting." },
  { topic: "family", en: "What do you and your friends usually talk about?", uz: "Siz va do'stlaringiz odatda nima haqida gaplashasiz?" },
  { topic: "family", en: "Write about a family celebration you remember well.", uz: "Yaxshi esingizda qolgan oilaviy bayram haqida yozing.", min: "A2" },
  { topic: "family", en: "Who do you call when something good happens? Why them?", uz: "Yaxshi bir narsa bo'lsa, kimga qo'ng'iroq qilasiz? Nega aynan unga?" },
  { topic: "family", en: "How has your relationship with your parents changed as you got older?", uz: "Yoshingiz ulg'aygan sari ota-onangiz bilan munosabatingiz qanday o'zgardi?", min: "B1" },
  /* work */
  { topic: "work", en: "Describe the best or worst boss you have had, without naming them.", uz: "Ismini aytmasdan, eng yaxshi yoki eng yomon rahbaringizni tasvirlang.", min: "A2" },
  { topic: "work", en: "Write a short email asking for a day off next Friday.", uz: "Kelasi juma kuni dam olish so'rab qisqa xat yozing.", min: "A2" },
  { topic: "work", en: "Would you rather work alone or in a team? Explain with an example.", uz: "Yolg'iz ishlaganni afzal ko'rasizmi yoki jamoada? Misol bilan tushuntiring.", min: "A2" },
  { topic: "work", en: "What does a good working day look like for you?", uz: "Siz uchun yaxshi ish kuni qanday bo'ladi?" },
  { topic: "work", en: "Describe a job you would never do, and say why.", uz: "Hech qachon qilmaydigan ishingizni tasvirlang va sababini ayting." },
  /* study */
  { topic: "study", en: "Where do you study best — at home, at a library, or somewhere else?", uz: "Qayerda yaxshiroq o'qiysiz — uydami, kutubxonadami yoki boshqa joydami?" },
  { topic: "study", en: "Describe your study plan for this month. What will you finish?", uz: "Bu oylik o'qish rejangizni tasvirlang. Nimani tugatasiz?", min: "A2" },
  { topic: "study", en: "What advice would you give to someone starting English today?", uz: "Bugun ingliz tilini boshlayotgan odamga qanday maslahat berardingiz?", min: "A2" },
  { topic: "study", en: "Write about an exam you took. How did you prepare, and what happened?", uz: "Topshirgan imtihoningiz haqida yozing. Qanday tayyorlandingiz va nima bo'ldi?", min: "A2" },
  { topic: "study", en: "Is it better to learn from mistakes or to avoid them? What do you think?", uz: "Xatolardan o'rgangan yaxshimi yoki ulardan qochgan? Siz qanday o'ylaysiz?", min: "B1" },
  /* tech */
  { topic: "tech", en: "How much time do you spend on your phone each day? Is that too much?", uz: "Kuniga telefonda qancha vaqt o'tkazasiz? Bu ko'pmi?", min: "A2" },
  { topic: "tech", en: "Describe the first computer or phone you ever used.", uz: "Birinchi ishlatgan kompyuteringiz yoki telefoningizni tasvirlang.", min: "A2" },
  { topic: "tech", en: "What would your day be like with no internet at all?", uz: "Internet umuman bo'lmasa, kuningiz qanday o'tardi?", min: "A2" },
  { topic: "tech", en: "Which social network do you like least, and why?", uz: "Qaysi ijtimoiy tarmoqni eng kam yoqtirasiz va nega?", min: "A2" },
  /* sport */
  { topic: "sport", en: "Describe a sport you have never tried but want to.", uz: "Hech sinab ko'rmagan, lekin sinamoqchi bo'lgan sportingizni tasvirlang." },
  { topic: "sport", en: "How do you keep your body healthy? Is it enough?", uz: "Tanangizni qanday sog'lom saqlaysiz? Bu yetarlimi?" },
  { topic: "sport", en: "Write about a match or race you will never forget.", uz: "Hech qachon unutmaydigan o'yin yoki poyga haqida yozing.", min: "A2" },
  { topic: "sport", en: "Should children be made to do sport at school? Give your view.", uz: "Bolalarni maktabda sport bilan shug'ullanishga majburlash kerakmi? Fikringizni ayting.", min: "B1" },
  /* food */
  { topic: "food", en: "Describe your favourite place to eat. What do you always order?", uz: "Sevimli ovqatlanish joyingizni tasvirlang. Doim nima buyurtma qilasiz?" },
  { topic: "food", en: "What food from your country would you give a foreign visitor first?", uz: "Chet ellik mehmonga avval yurtingizning qaysi taomini berardingiz?" },
  { topic: "food", en: "Do you cook? Describe the last thing you made, good or bad.", uz: "Ovqat pishirasizmi? Oxirgi tayyorlagan narsangizni tasvirlang — yaxshi yoki yomon." },
  { topic: "food", en: "What is a food you hated as a child but like now?", uz: "Bolaligingizda yomon ko'rgan, hozir yoqadigan taom nima?", min: "A2" },
  /* travel */
  { topic: "travel", en: "Do you prefer the mountains or the sea? Say why.", uz: "Tog'nimi yoki dengiznimi afzal ko'rasiz? Sababini ayting." },
  { topic: "travel", en: "Describe what you always pack, and what you always forget.", uz: "Doim nimani olasiz va doim nimani unutasiz — tasvirlang.", min: "A2" },
  { topic: "travel", en: "Write about someone you met while travelling.", uz: "Sayohatda uchratgan bir odam haqida yozing.", min: "A2" },
  { topic: "travel", en: "If you could live in another country for one year, where and why?", uz: "Bir yil boshqa mamlakatda yashay olsangiz, qayerda va nega?", min: "A2" },
  /* money */
  { topic: "money", en: "What was the best thing you ever bought for a small amount of money?", uz: "Oz pulga sotib olgan eng yaxshi narsangiz nima bo'lgan?", min: "A2" },
  { topic: "money", en: "Do you keep a budget? Describe how you decide what to spend.", uz: "Byudjet yuritasizmi? Nimaga sarflashni qanday hal qilishingizni tasvirlang.", min: "A2" },
  { topic: "money", en: "Should students work while they study? Give your opinion.", uz: "Talabalar o'qish bilan birga ishlashi kerakmi? Fikringizni ayting.", min: "B1" },
  { topic: "money", en: "What would you buy first if your salary doubled tomorrow?", uz: "Ertaga maoshingiz ikki barobar oshsa, avval nima sotib olardingiz?", min: "A2" },
  /* dreams */
  { topic: "dreams", en: "Write a letter to yourself in ten years. What do you want to say?", uz: "O'n yildan keyingi o'zingizga xat yozing. Nima demoqchisiz?", min: "A2" },
  { topic: "dreams", en: "What language would you learn after English, and why?", uz: "Ingliz tilidan keyin qaysi tilni o'rganardingiz va nega?" },
  { topic: "dreams", en: "Describe the job you wanted when you were a child. Do you still want it?", uz: "Bolaligingizda qanday kasbni xohlagansiz? Hozir ham xohlaysizmi?" },
  { topic: "dreams", en: "If you could change one thing about your life today, what would it be?", uz: "Bugungi hayotingizda bitta narsani o'zgartira olsangiz, u nima bo'lardi?", min: "A2" },
  /* opinion */
  { topic: "opinion", en: "Is it better to be busy or to have free time? What do you choose?", uz: "Band bo'lgan yaxshimi yoki bo'sh vaqt ko'p bo'lgani? Siz nimani tanlaysiz?", min: "A2" },
  { topic: "opinion", en: "Do you think people are kinder online or in real life? Why?", uz: "Odamlar internetda mehribonroqmi yoki hayotdami? Nega?", min: "B1" },
  { topic: "opinion", en: "What rule in your country would you change if you could?", uz: "Imkoningiz bo'lsa, yurtingizdagi qaysi qoidani o'zgartirardingiz?", min: "B1" },
  /* story */
  { topic: "story", en: "Tell a short story that ends with: 'and I never did that again.'", uz: "Shunday tugaydigan qisqa hikoya yozing: 'va men buni boshqa hech qachon qilmadim.'", min: "A2" },
  { topic: "story", en: "Describe the funniest thing that has happened to you this year.", uz: "Bu yil boshingizdan o'tgan eng kulgili voqeani tasvirlang.", min: "A2" },
];

const LV = ["A1", "A2", "B1", "B2", "C1", "C2"];
const KEY_INT = "fl_write_interests";
const KEY_DRAFT = "fl_write_draft";

export function readInterests(): string[] {
  try { const r = JSON.parse(localStorage.getItem(KEY_INT) || "[]"); return Array.isArray(r) ? r.filter((x) => typeof x === "string") : []; } catch { return []; }
}
export function saveInterests(ids: string[]) { try { localStorage.setItem(KEY_INT, JSON.stringify(ids)); } catch {} }
export interface Draft { prompt: string; text: string; topic?: string; uz?: string; at?: number }
export function readDraft(): Draft | null {
  try { const r = JSON.parse(localStorage.getItem(KEY_DRAFT) || "null"); return r && typeof r.text === "string" ? r : null; } catch { return null; }
}
export function saveDraft(d: Draft | null) { try { if (d) localStorage.setItem(KEY_DRAFT, JSON.stringify({ ...d, at: Date.now() })); else localStorage.removeItem(KEY_DRAFT); } catch {} }
/** The prompt a draft was written for — a built-in one, or the learner's own. */
export function draftPrompt(d: Draft): Prompt {
  return PROMPTS.find((x) => x.en === d.prompt) || { topic: d.topic || "custom", en: d.prompt, uz: d.uz || "O'z mavzuingiz" };
}

/** A deterministic-ish daily pick: three prompts from the learner's topics, at or below their level, different each day. */
export function pickPrompts(interests: string[], level: string | null, seed: number, n = 3): Prompt[] {
  const li = Math.max(0, LV.indexOf(level || "A2"));
  const pool = PROMPTS.filter((p) => (!interests.length || interests.includes(p.topic)) && LV.indexOf(p.min || "A1") <= li);
  const src = pool.length >= n ? pool : PROMPTS.filter((p) => LV.indexOf(p.min || "A1") <= li);
  /* a small LCG seeded by the day, so the same day shows the same three */
  let s = (seed * 9301 + 49297) % 233280;
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const arr = [...src]; const out: Prompt[] = []; const seenTopic = new Set<string>();
  while (out.length < n && arr.length) {
    const i = Math.floor(rnd() * arr.length); const p = arr.splice(i, 1)[0];
    if (seenTopic.has(p.topic) && arr.some((x) => !seenTopic.has(x.topic))) { arr.push(p); continue; }
    seenTopic.add(p.topic); out.push(p);
  }
  return out;
}
export function daySeed(): number { const d = new Date(); return d.getFullYear() * 400 + (d.getMonth() + 1) * 31 + d.getDate(); }

/** Every prompt the learner can take at their level — optionally only from the given topics. */
export function promptPool(level: string | null, topics?: string[]): Prompt[] {
  const li = Math.max(0, LV.indexOf(level || "A2"));
  return PROMPTS.filter((p) => LV.indexOf(p.min || "A1") <= li && (!topics?.length || topics.includes(p.topic)));
}
/** One prompt at random — from the learner's interests when they have any, else from everything at their level. */
export function randomPrompt(interests: string[], level: string | null, avoid?: string): Prompt {
  let pool = promptPool(level, interests);
  if (pool.length < 2) pool = promptPool(level);
  const c = pool.filter((p) => p.en !== avoid);
  return c[Math.floor(Math.random() * c.length)] || pool[0];
}
/** A prompt the learner typed themselves. */
export function customPrompt(title: string): Prompt {
  const t = title.trim().replace(/\s+/g, " ").slice(0, 140);
  return { topic: "custom", en: t, uz: "O'z mavzuingiz" };
}
export const CUSTOM_TOPIC: Topic = { id: "custom", uz: "O'z mavzuim", en: "My own topic" };
export function topicOf(id: string): Topic { return TOPICS.find((t) => t.id === id) || CUSTOM_TOPIC; }

/* ---------------- calls ---------------- */
export async function fetchStats(): Promise<Stats | null> {
  if (!hasSupabase) return null;
  try { const { data, error } = await supabase().rpc("write_stats"); if (error || !data) return null; return data as Stats; } catch { return null; }
}
export async function checkText(args: { text: string; prompt: string; topic: string; level: string | null }): Promise<{ ok: boolean; error?: string; entry?: Entry; next_en?: string; next_uz?: string; left?: number; limit?: number }> {
  if (!hasSupabase) return { ok: false, error: "offline" };
  try {
    const { data, error } = await invokeEdge<{ ok?: boolean; error?: string; entry?: Entry; next_uz?: string; left?: number; limit?: number }>("write_check", args);
    if (error) return { ok: false, error: String((error as { message?: string })?.message || error) };
    if (!data) return { ok: false, error: "failed" };
    return { ok: !!data.ok, error: data.error, entry: data.entry, next_uz: data.next_uz, left: data.left, limit: data.limit };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message : "failed" }; }
}
export async function markRetyped(id: string): Promise<boolean> {
  if (!hasSupabase) return false;
  try { const { data } = await supabase().rpc("write_retyped", { p_id: id }); return !!(data as { awarded?: boolean })?.awarded; } catch { return false; }
}
export async function fetchEntry(id: string): Promise<Entry | null> {
  if (!hasSupabase) return null;
  try { const { data, error } = await supabase().rpc("write_entry", { p_id: id }); return error || !data ? null : (data as Entry); } catch { return null; }
}

/* ---------------- helpers ---------------- */
export function wordCount(t: string): number { return t.trim().split(/\s+/).filter(Boolean).length; }

/** Split the original text into plain / flagged pieces so the page can mark each slip in place. */
export function markUp(text: string, errors: WErr[]): { t: string; err?: WErr }[] {
  const out: { t: string; err?: WErr }[] = [];
  let rest = text; const pending = [...errors];
  while (rest.length) {
    let best: { i: number; e: WErr } | null = null;
    for (const e of pending) {
      const i = rest.toLowerCase().indexOf(e.quote.toLowerCase());
      if (i >= 0 && (!best || i < best.i)) best = { i, e };
    }
    if (!best) { out.push({ t: rest }); break; }
    if (best.i > 0) out.push({ t: rest.slice(0, best.i) });
    out.push({ t: rest.slice(best.i, best.i + best.e.quote.length), err: best.e });
    rest = rest.slice(best.i + best.e.quote.length);
    pending.splice(pending.indexOf(best.e), 1);
  }
  return out;
}

/** How close a retyped text is to the target, 0–1, forgiving of spaces and case. */
export function similarity(a: string, b: string): number {
  const na = a.toLowerCase().replace(/\s+/g, " ").trim(); const nb = b.toLowerCase().replace(/\s+/g, " ").trim();
  if (!nb) return 0;
  const wa = na.split(" "); const wb = nb.split(" ");
  let same = 0; const m = Math.min(wa.length, wb.length);
  for (let i = 0; i < m; i++) if (wa[i] === wb[i]) same++;
  return same / wb.length;
}
