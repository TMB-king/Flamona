/* The Flamona placement test — 60 questions that find a learner's CEFR level.
   Ten questions sit in each band (A1 → C2) and no two neighbours use the same
   task type: grammar, articles, prepositions, tenses, word order, word
   formation, synonyms, antonyms, collocations, phrasal verbs, idioms,
   register, error spotting, odd one out, translation both ways (chosen and
   typed), reading, cloze and short writing. Nothing here needs sound, so the
   test works on any device, in any room. */

export type Band = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";
export const BANDS: Band[] = ["A1", "A2", "B1", "B2", "C1", "C2"];
export const PER_BAND = 10;

/** What kind of task this is — shown as a small label above the question. */
export type Kind =
  | "grammar" | "articles" | "prepositions" | "tense" | "word order" | "word formation"
  | "synonym" | "antonym" | "collocation" | "phrasal verb" | "idiom" | "register"
  | "find the mistake" | "odd one out" | "translation" | "reading" | "cloze"
  | "question form" | "conditional" | "reported speech" | "vocabulary" | "writing"
  | "spelling" | "meaning";

interface Base { id: string; cefr: Band; kind: Kind; prompt: string; uz?: string }

export type PQ =
  | (Base & { mode: "choice"; options: string[]; answer: number; passage?: string })
  | (Base & { mode: "type"; accept: string[]; hint?: string })
  | (Base & { mode: "order"; words: string[]; accept: string[] })
  | (Base & { mode: "cloze"; passage: string; gaps: { options: string[]; answer: number }[] })
  | (Base & { mode: "write"; minWords: number; must: { re: string; label: string }[] });

/* ─────────────────────────────  A1  ───────────────────────────── */
const A1: PQ[] = [
  { id: "a1-1", cefr: "A1", kind: "grammar", mode: "choice",
    prompt: "She ___ a teacher.", uz: "To'g'ri so'zni tanlang.",
    options: ["am", "is", "are", "be"], answer: 1 },
  { id: "a1-2", cefr: "A1", kind: "articles", mode: "choice",
    prompt: "I have ___ apple and ___ banana.",
    options: ["a / a", "an / a", "a / an", "the / an"], answer: 1 },
  { id: "a1-3", cefr: "A1", kind: "translation", mode: "choice",
    prompt: "\"Mening ismim Aziz.\" — English:",
    options: ["My name is Aziz.", "I name Aziz.", "Me name is Aziz.", "My name Aziz."], answer: 0 },
  { id: "a1-4", cefr: "A1", kind: "word order", mode: "order",
    prompt: "Put the words in order.", uz: "So'zlarni to'g'ri tartibda joylang.",
    words: ["she", "does", "where", "live"], accept: ["where does she live"] },
  { id: "a1-5", cefr: "A1", kind: "prepositions", mode: "choice",
    prompt: "The book is ___ the table.",
    options: ["in", "on", "at", "of"], answer: 1 },
  { id: "a1-6", cefr: "A1", kind: "spelling", mode: "type",
    prompt: "Write the plural of \"child\".", uz: "\"child\" so'zining ko'pligini yozing.",
    accept: ["children"], hint: "one word" },
  { id: "a1-7", cefr: "A1", kind: "odd one out", mode: "choice",
    prompt: "Which word does NOT belong?",
    options: ["Monday", "Friday", "August", "Sunday"], answer: 2 },
  { id: "a1-8", cefr: "A1", kind: "tense", mode: "choice",
    prompt: "Right now they ___ football in the yard.",
    options: ["play", "plays", "are playing", "played"], answer: 2 },
  { id: "a1-9", cefr: "A1", kind: "reading", mode: "choice",
    passage: "Tom gets up at seven. He drinks tea and goes to school by bus. School starts at eight.",
    prompt: "How does Tom go to school?",
    options: ["On foot", "By bus", "By car", "By bike"], answer: 1 },
  { id: "a1-10", cefr: "A1", kind: "question form", mode: "choice",
    prompt: "___ you like coffee?",
    options: ["Do", "Does", "Are", "Is"], answer: 0 },
];

/* ─────────────────────────────  A2  ───────────────────────────── */
const A2: PQ[] = [
  { id: "a2-1", cefr: "A2", kind: "tense", mode: "choice",
    prompt: "Yesterday I ___ to the market with my mother.",
    options: ["go", "went", "gone", "was go"], answer: 1 },
  { id: "a2-2", cefr: "A2", kind: "grammar", mode: "choice",
    prompt: "There ___ some milk in the fridge, but there ___ any eggs.",
    options: ["is / aren't", "are / isn't", "is / isn't", "are / aren't"], answer: 0 },
  { id: "a2-3", cefr: "A2", kind: "translation", mode: "type",
    prompt: "Translate: \"Men har kuni ishlayman.\"", uz: "Inglizchaga tarjima qiling.",
    accept: ["i work every day", "i work everyday"], hint: "4 words" },
  { id: "a2-4", cefr: "A2", kind: "prepositions", mode: "choice",
    prompt: "We arrived ___ Tashkent ___ Monday morning.",
    options: ["to / in", "in / on", "at / in", "in / at"], answer: 1 },
  { id: "a2-5", cefr: "A2", kind: "find the mistake", mode: "choice",
    prompt: "Which sentence is CORRECT?",
    options: ["He don't like fish.", "He doesn't likes fish.", "He doesn't like fish.", "He not like fish."], answer: 2 },
  { id: "a2-6", cefr: "A2", kind: "grammar", mode: "choice",
    prompt: "This bag is ___ than that one.",
    options: ["cheap", "cheaper", "cheapest", "more cheap"], answer: 1 },
  { id: "a2-7", cefr: "A2", kind: "word order", mode: "order",
    prompt: "Put the words in order.",
    words: ["never", "been", "have", "I", "abroad"], accept: ["i have never been abroad"] },
  { id: "a2-8", cefr: "A2", kind: "reading", mode: "choice",
    passage: "Dilnoza works in a small bakery near the bus station. She starts at five in the morning, when the streets are still empty, and finishes at one. On Sundays the bakery is closed, so she visits her grandmother in the village and helps her in the garden. She says the early mornings are hard in winter, but she likes the smell of the bread.",
    prompt: "What does Dilnoza do on Sundays?",
    options: ["She works until one", "She visits her grandmother", "She opens the bakery", "She stays in the city"], answer: 1 },
  { id: "a2-9", cefr: "A2", kind: "cloze", mode: "cloze",
    passage: "Last summer we ⟦1⟧ to Samarkand. The weather ⟦2⟧ very hot, so we ⟦3⟧ a lot of water.",
    prompt: "Choose the right word for each gap.",
    gaps: [
      { options: ["go", "went", "gone"], answer: 1 },
      { options: ["was", "were", "is"], answer: 0 },
      { options: ["drink", "drank", "drunk"], answer: 1 },
    ] },
  { id: "a2-10", cefr: "A2", kind: "writing", mode: "write",
    prompt: "Write ONE sentence about your family. Use \"have\" or \"has\".",
    uz: "Oilangiz haqida bitta gap yozing, \"have\" yoki \"has\" ishlating.",
    minWords: 5, must: [{ re: "\\b(have|has)\\b", label: "have / has" }] },
];

/* ─────────────────────────────  B1  ───────────────────────────── */
const B1: PQ[] = [
  { id: "b1-1", cefr: "B1", kind: "tense", mode: "choice",
    prompt: "I ___ here since 2019.",
    options: ["work", "worked", "have worked", "am working"], answer: 2 },
  { id: "b1-2", cefr: "B1", kind: "conditional", mode: "choice",
    prompt: "If it ___ tomorrow, we will stay at home.",
    options: ["rain", "rains", "will rain", "rained"], answer: 1 },
  { id: "b1-3", cefr: "B1", kind: "phrasal verb", mode: "choice",
    prompt: "Please ___ your shoes before you come in.",
    options: ["take off", "take up", "take after", "take over"], answer: 0 },
  { id: "b1-4", cefr: "B1", kind: "word formation", mode: "type",
    prompt: "NATION → The team plays for the ___ side. (write the adjective)",
    accept: ["national"], hint: "one word" },
  { id: "b1-5", cefr: "B1", kind: "reported speech", mode: "choice",
    prompt: "\"I am tired,\" she said. → She said that she ___ tired.",
    options: ["is", "was", "has been", "were"], answer: 1 },
  { id: "b1-6", cefr: "B1", kind: "synonym", mode: "choice",
    prompt: "Choose the closest word to \"difficult\".",
    options: ["simple", "hard", "heavy", "strange"], answer: 1 },
  { id: "b1-7", cefr: "B1", kind: "find the mistake", mode: "choice",
    prompt: "Which sentence has a MISTAKE?",
    options: ["She suggested going by train.", "He avoided to answer the question.",
      "They decided to leave early.", "I enjoy reading at night."], answer: 1 },
  { id: "b1-8", cefr: "B1", kind: "reading", mode: "choice",
    passage: "The city museum opens at ten and closes at six every day except Monday, when it is closed for cleaning. A standard ticket costs 20,000 so'm; students and teachers pay half price if they show a card, and children under seven come in free. Photography is allowed everywhere apart from the manuscript room, where the light would damage the pages. Guided tours in English run at eleven and at three, and they must be booked at the desk on the day.",
    prompt: "Which statement is TRUE according to the notice?",
    options: [
      "A student with a card pays 10,000 so'm.",
      "The museum is open every day of the week.",
      "Photographs may be taken in the manuscript room.",
      "English tours can be booked a week in advance.",
    ], answer: 0 },
  { id: "b1-9", cefr: "B1", kind: "translation", mode: "choice",
    prompt: "\"Men buni qilishga harakat qilaman.\" — the best English is:",
    options: ["I will try to do it.", "I try do it.", "I am trying do this.", "I will trying it."], answer: 0 },
  { id: "b1-10", cefr: "B1", kind: "grammar", mode: "choice",
    prompt: "The film ___ by a young director from Bukhara.",
    options: ["directed", "was directed", "has directing", "is directing"], answer: 1 },
];

/* ─────────────────────────────  B2  ───────────────────────────── */
const B2: PQ[] = [
  { id: "b2-1", cefr: "B2", kind: "conditional", mode: "choice",
    prompt: "If I ___ more time, I would have finished the report.",
    options: ["had had", "have had", "would have", "had"], answer: 0 },
  { id: "b2-2", cefr: "B2", kind: "collocation", mode: "choice",
    prompt: "She finally ___ a decision about the job offer.",
    options: ["did", "made", "took", "gave"], answer: 1 },
  { id: "b2-3", cefr: "B2", kind: "grammar", mode: "choice",
    prompt: "It's the third time you ___ me that question.",
    options: ["ask", "asked", "have asked", "were asking"], answer: 2 },
  { id: "b2-4", cefr: "B2", kind: "word formation", mode: "type",
    prompt: "SUCCEED → Her business was a great ___. (write the noun)",
    accept: ["success"], hint: "one word" },
  { id: "b2-5", cefr: "B2", kind: "vocabulary", mode: "choice",
    prompt: "A person whose job is to check a company's financial records officially is an ___.",
    options: ["auditor", "architect", "agent", "editor"], answer: 0 },
  { id: "b2-6", cefr: "B2", kind: "word order", mode: "order",
    prompt: "Put the words in order.",
    words: ["had", "I", "hardly", "arrived", "when", "she", "called"],
    accept: ["hardly had i arrived when she called", "i had hardly arrived when she called"] },
  { id: "b2-7", cefr: "B2", kind: "phrasal verb", mode: "choice",
    prompt: "The meeting was ___ until next week because of the storm.",
    options: ["put off", "put on", "put up", "put down"], answer: 0 },
  { id: "b2-8", cefr: "B2", kind: "cloze", mode: "cloze",
    passage: "Although the plan ⟦1⟧ carefully, it failed. The team ⟦2⟧ to consider the cost, and by June they ⟦3⟧ most of the budget.",
    prompt: "Choose the right form for each gap.",
    gaps: [
      { options: ["had been prepared", "has prepared", "was preparing"], answer: 0 },
      { options: ["forgot", "had forgotten", "was forgetting"], answer: 1 },
      { options: ["spent", "had spent", "were spending"], answer: 1 },
    ] },
  { id: "b2-9", cefr: "B2", kind: "reading", mode: "choice",
    passage: "When the tram line reopened after eleven years, the city expected complaints about the noise. Instead, the loudest objections came from drivers, who found that a lane they had used for parking had quietly disappeared. The council had announced the change twice, once in a press release and once in a leaflet, but almost nobody had read either. Within a month, though, the shops along the route reported that takings were up: people who had once driven past were now stepping off the tram and walking in. The drivers were still unhappy, but the argument had moved on. It was no longer about noise, or even about parking, but about who the street was for.",
    prompt: "What does the passage suggest about the reopening?",
    options: [
      "The noise turned out to be the biggest problem.",
      "The council failed to announce the change at all.",
      "The complaints came from a different group than expected, and the debate then shifted.",
      "The shops along the route lost most of their customers.",
    ], answer: 2 },
  { id: "b2-10", cefr: "B2", kind: "writing", mode: "write",
    prompt: "In 2 sentences, say why you are learning English. Use \"because\" and one of: want / need / hope.",
    uz: "Ingliz tilini nega o'rganayotganingizni 2 gapda yozing. \"because\" va want/need/hope dan birini ishlating.",
    minWords: 16, must: [
      { re: "\\bbecause\\b", label: "because" },
      { re: "\\b(want|need|hope)\\b", label: "want / need / hope" },
    ] },
];

/* ─────────────────────────────  C1  ───────────────────────────── */
const C1: PQ[] = [
  { id: "c1-1", cefr: "C1", kind: "grammar", mode: "choice",
    prompt: "Not only ___ the deadline, but he also improved the design.",
    options: ["he met", "did he meet", "he did meet", "met he"], answer: 1 },
  { id: "c1-2", cefr: "C1", kind: "idiom", mode: "choice",
    prompt: "\"To take something with a pinch of salt\" means to:",
    options: ["believe it completely", "not believe it fully", "eat it quickly", "explain it simply"], answer: 1 },
  { id: "c1-3", cefr: "C1", kind: "collocation", mode: "choice",
    prompt: "The new law ___ a heavy burden on small businesses.",
    options: ["places", "puts down", "makes", "gives out"], answer: 0 },
  { id: "c1-4", cefr: "C1", kind: "word formation", mode: "type",
    prompt: "ANALYSE → The report offers a detailed ___ of the market. (write the noun)",
    accept: ["analysis"], hint: "one word" },
  { id: "c1-5", cefr: "C1", kind: "find the mistake", mode: "choice",
    prompt: "Which sentence is CORRECT?",
    options: [
      "Rarely I have seen such a careful piece of work.",
      "Rarely have I seen such a careful piece of work.",
      "Rarely I had seen such careful piece of work.",
      "Rarely did I seen such a careful piece of work.",
    ], answer: 1 },
  { id: "c1-6", cefr: "C1", kind: "reading", mode: "choice",
    passage: "Critics praised the novel for its restraint. Where a lesser writer would have explained every motive, she leaves the reader to infer them, and the book is stronger for the silence. The central marriage, for instance, is never once described as unhappy; we simply notice that the couple are never in the same room for longer than a page, and that when one of them speaks the other answers a question that was not asked. Some readers have found this cold. The novelist herself, in a rare interview, said only that she had trimmed the manuscript by a third and that everything she cut had been an explanation. Her editor, who had argued for keeping several of those passages, later admitted that the book had been improved by losing them.",
    prompt: "What does the passage suggest about the cuts to the manuscript?",
    options: [
      "The editor still regrets that they were made.",
      "They removed explanations, and even the editor came to accept they helped the book.",
      "They were made because the novel was too long for the publisher.",
      "They were the reason some readers found the marriage happy.",
    ], answer: 1 },
  { id: "c1-7", cefr: "C1", kind: "grammar", mode: "choice",
    prompt: "I'd rather you ___ anything to her about it yet.",
    options: ["don't say", "didn't say", "won't say", "not to say"], answer: 1 },
  { id: "c1-8", cefr: "C1", kind: "synonym", mode: "choice",
    prompt: "Choose the closest word to \"meticulous\".",
    options: ["careless", "thorough", "cheerful", "brief"], answer: 1 },
  { id: "c1-9", cefr: "C1", kind: "translation", mode: "choice",
    prompt: "\"Agar u kelganida, biz allaqachon ketgan bo'lardik.\" — the best English is:",
    options: [
      "If he came, we would already leave.",
      "If he had come, we would already have left.",
      "If he comes, we will already leave.",
      "If he would come, we had already left.",
    ], answer: 1 },
  { id: "c1-10", cefr: "C1", kind: "register", mode: "choice",
    prompt: "Which sentence is the most ACADEMIC in tone?",
    options: [
      "Loads of people think this is wrong.",
      "A lot of folks reckon it's wrong.",
      "It is widely held that this view is mistaken.",
      "Everyone knows it's totally wrong.",
    ], answer: 2 },
];

/* ─────────────────────────────  C2  ───────────────────────────── */
const C2: PQ[] = [
  { id: "c2-1", cefr: "C2", kind: "grammar", mode: "choice",
    prompt: "___ for the storm, the harvest would have been the best in a decade.",
    options: ["If it was not", "Had it not been", "Have it not been", "Were it not been"], answer: 1 },
  { id: "c2-2", cefr: "C2", kind: "idiom", mode: "choice",
    prompt: "If a plan \"comes apart at the seams\", it:",
    options: ["succeeds quietly", "falls apart completely", "starts very fast", "costs too much"], answer: 1 },
  { id: "c2-3", cefr: "C2", kind: "meaning", mode: "choice",
    prompt: "\"His praise was, at best, perfunctory.\" This means the praise was:",
    options: ["warm and detailed", "given without real interest", "surprisingly loud", "written down carefully"], answer: 1 },
  { id: "c2-4", cefr: "C2", kind: "word formation", mode: "type",
    prompt: "SCARCE → Water ___ has shaped the region's history. (write the noun)",
    accept: ["scarcity"], hint: "one word" },
  { id: "c2-5", cefr: "C2", kind: "collocation", mode: "choice",
    prompt: "The evidence ___ serious doubt on the original findings.",
    options: ["casts", "throws out", "puts", "sets"], answer: 0 },
  { id: "c2-6", cefr: "C2", kind: "cloze", mode: "cloze",
    passage: "The committee, ⟦1⟧ recommendations were published last week, has been criticised for ⟦2⟧ the wider public. Its chair insists that no such charge ⟦3⟧ be sustained.",
    prompt: "Choose the right word for each gap.",
    gaps: [
      { options: ["which", "whose", "of which"], answer: 1 },
      { options: ["ignoring", "to ignore", "ignore"], answer: 0 },
      { options: ["can", "could", "would"], answer: 0 },
    ] },
  { id: "c2-7", cefr: "C2", kind: "find the mistake", mode: "choice",
    prompt: "Which sentence is CORRECT?",
    options: [
      "Little did they knew what awaited them.",
      "Little they did know what awaited them.",
      "Little did they know what awaited them.",
      "Little know did they what awaited them.",
    ], answer: 2 },
  { id: "c2-8", cefr: "C2", kind: "antonym", mode: "choice",
    prompt: "Choose the OPPOSITE of \"ubiquitous\".",
    options: ["universal", "rare", "obvious", "enormous"], answer: 1 },
  { id: "c2-9", cefr: "C2", kind: "reading", mode: "choice",
    passage: "For all its technical brilliance, the bridge was a political failure: it linked two towns that had no wish to be linked, and for thirty years it carried almost nothing across. The engineers cannot fairly be blamed. They were asked for a span of a certain length across a certain river, and they delivered one that has needed almost no repair in half a century. The error lay further back, in a planning document that treated the two settlements as a single economic unit because they appeared on the same map sheet. Nobody involved seems to have visited both towns in the same week, or to have noticed that the road on the northern bank ran east and the road on the southern bank ran west, so that anyone crossing the bridge arrived facing the wrong way. The structure is now admired by specialists and used by almost no one — a monument, as one historian put it, to the danger of solving a problem that has been described but not observed.",
    prompt: "Which best captures the writer's argument?",
    options: [
      "The bridge was poorly engineered and should be replaced.",
      "The failure lay in the planning assumptions rather than in the construction.",
      "The two towns were prevented from co-operating by the road network alone.",
      "Specialists were wrong to admire a structure that nobody uses.",
    ], answer: 1 },
  { id: "c2-10", cefr: "C2", kind: "writing", mode: "write",
    prompt: "In 2–3 sentences, argue for or against learning a language with an app. Use \"however\" (or \"whereas\") and one conditional (\"if …\").",
    uz: "Ilova orqali til o'rganish tarafdori yoki qarshi bo'lib 2–3 gap yozing. \"however\" (yoki \"whereas\") va bitta shart gap (\"if …\") ishlating.",
    minWords: 30, must: [
      { re: "\\b(however|whereas)\\b", label: "however / whereas" },
      { re: "\\bif\\b", label: "if" },
    ] },
];

export const PLACEMENT: PQ[] = [...A1, ...A2, ...B1, ...B2, ...C1, ...C2];
export const TOTAL = PLACEMENT.length;

/* ─────────────────────────  marking  ───────────────────────── */

/** What the learner has typed / chosen for one question. */
export type Answer = number | string | number[] | null;

const clean = (s: string) =>
  s.toLowerCase().replace(/[.,!?;:"'’]/g, " ").replace(/\s+/g, " ").trim();

/** 1 for right, 0.5 for a writing task that only half meets the brief, 0 otherwise. */
export function mark(q: PQ, a: Answer): number {
  if (a === null || a === undefined) return 0;
  if (q.mode === "choice") return a === q.answer ? 1 : 0;
  if (q.mode === "type") {
    const v = clean(String(a));
    return v && q.accept.some((x) => clean(x) === v) ? 1 : 0;
  }
  if (q.mode === "order") {
    const v = clean(Array.isArray(a) ? a.map((i) => q.words[i as number]).join(" ") : String(a));
    return v && q.accept.some((x) => clean(x) === v) ? 1 : 0;
  }
  if (q.mode === "cloze") {
    const picks = Array.isArray(a) ? (a as number[]) : [];
    const right = q.gaps.filter((g, i) => picks[i] === g.answer).length;
    return right === q.gaps.length ? 1 : right >= Math.ceil(q.gaps.length / 2) ? 0.5 : 0;
  }
  /* writing: enough words, and every structure the brief asked for */
  const text = String(a).trim();
  const words = text ? text.split(/\s+/).length : 0;
  if (words < Math.ceil(q.minWords * 0.6)) return 0;
  const hits = q.must.filter((m) => new RegExp(m.re, "i").test(text)).length;
  const full = words >= q.minWords && hits === q.must.length;
  if (full) return 1;
  return hits > 0 ? 0.5 : 0;
}

export interface Result { score: number; total: number; detail: Record<Band, number>; level: Band }

/** Score a finished paper. The level is worked out again on the server. */
export function score(answers: Record<string, Answer>): Result {
  const detail = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0, C2: 0 } as Record<Band, number>;
  let score = 0;
  for (const q of PLACEMENT) {
    const m = mark(q, answers[q.id] ?? null);
    score += m;
    detail[q.cefr] += m;
  }
  score = Math.round(score);
  for (const b of BANDS) detail[b] = Math.round(detail[b]);
  /* the same walk the database does, so the screen and the record agree */
  let level: Band = "A1";
  for (const b of BANDS) { if (detail[b] >= PER_BAND * 0.6) level = b; else break; }
  return { score, total: TOTAL, detail, level };
}

export const LEVEL_NOTE: Record<Band, { en: string; uz: string }> = {
  A1: { en: "Beginner — you know a few words and simple sentences.", uz: "Boshlang'ich — bir necha so'z va oddiy gaplarni bilasiz." },
  A2: { en: "Elementary — you can handle everyday basics.", uz: "Elementar — kundalik oddiy vaziyatlarni uddalaysiz." },
  B1: { en: "Intermediate — you can get by in most everyday talk.", uz: "O'rta — kundalik suhbatlarning ko'pini uddalaysiz." },
  B2: { en: "Upper-intermediate — you are comfortable in most conversations.", uz: "O'rtadan yuqori — suhbatlarning ko'pida erkinsiz." },
  C1: { en: "Advanced — you use English fluently and precisely.", uz: "Yuqori — ingliz tilini erkin va aniq ishlatasiz." },
  C2: { en: "Proficient — near-native command.", uz: "Mukammal — ona tilisiga yaqin daraja." },
};
