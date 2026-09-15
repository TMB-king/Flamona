/* Unit 10 · B — relative clauses: who for people, which for things, where for places. */
import type { Lesson } from "./lesson-core";

const RELATIVE_CLAUSES: Lesson = {
  slug: "relative-clauses-who-which-where",
  title: "Relative clauses — who / which / where",
  level: "A2",
  vocab: [
    { w: "who", uz: "kim (odam uchun)", pos: "pron" }, { w: "which", uz: "qaysi (narsa uchun)", pos: "pron" }, { w: "that", uz: "ki (odam va narsa uchun)", pos: "pron" },
    { w: "where", uz: "qayerda (joy uchun)", pos: "adv" }, { w: "man", uz: "erkak", pos: "n" }, { w: "woman", uz: "ayol", pos: "n" },
    { w: "teacher", uz: "o'qituvchi", pos: "n" }, { w: "doctor", uz: "shifokor", pos: "n" }, { w: "driver", uz: "haydovchi", pos: "n" },
    { w: "shop", uz: "do'kon", pos: "n" }, { w: "phone", uz: "telefon", pos: "n" }, { w: "book", uz: "kitob", pos: "n" },
    { w: "bridge", uz: "ko'prik", pos: "n" }, { w: "river", uz: "daryo", pos: "n" }, { w: "city", uz: "shahar", pos: "n" },
    { w: "park", uz: "bog'", pos: "n" }, { w: "help", uz: "yordam bermoq", pos: "v" }, { w: "sell", uz: "sotmoq", pos: "v" },
    { w: "sentence", uz: "gap", pos: "n" }, { w: "join", uz: "birlashtirmoq", pos: "v" },
  ],
  essence: {
    en: "Who, which and where join two short sentences into one. Who is for people, which is for things, where is for places — and that works for people and things.",
    uz: "Who, which va where ikkita qisqa gapni bittaga birlashtiradi. Who — odam uchun, which — narsa uchun, where — joy uchun, that esa odam va narsa uchun ishlaydi.",
  },
  labels: { forms: { en: "One word for each thing", uz: "Har biriga bitta so'z" }, uses: { en: "How to join two sentences", uz: "Ikki gapni qanday birlashtirish" } },
  forms: {
    caption: { en: "Look at the noun before the gap: is it a person, a thing or a place?", uz: "Bo'shliqdan oldingi otga qarang: bu odammi, narsami yoki joymi?" },
    head: ["word", "for", "example", "note"],
    rows: [
      { subject: "who", aff: "people", neg: "The man who helped me is my uncle.", q: "odam → who" },
      { subject: "which", aff: "things and animals", neg: "The bus which goes to the bazaar is late.", q: "narsa → which" },
      { subject: "that", aff: "people and things", neg: "The book that I read was good.", q: "who va which o'rniga" },
      { subject: "where", aff: "places", neg: "This is the shop where I buy bread.", q: "joy → where" },
      { subject: "after who", aff: "the verb comes next", neg: "the girl who sings well", q: "who + fe'l" },
      { subject: "no he / she / it", aff: "the relative word takes its place", neg: "The man who helped me. (not: who he helped me)", q: "olmosh takrorlanmaydi" },
      { subject: "two → one", aff: "join the sentences", neg: "I know the man. He helped me. → I know the man who helped me.", q: "bitta gap" },
    ],
  },
  uses: [
    { title: { en: "who — for people", uz: "who — odamlar uchun" }, rule: { en: "Use who after a person: the man, my sister, the teacher.", uz: "Odamdan keyin who ishlating: the man, my sister, the teacher." }, ex: "The woman who works in the shop is very kind.", uzEx: "Do'konda ishlaydigan ayol juda mehribon." },
    { title: { en: "which — for things", uz: "which — narsalar uchun" }, rule: { en: "Use which after a thing or an animal.", uz: "Narsa yoki hayvondan keyin which ishlating." }, ex: "I like the phone which you bought.", uzEx: "Siz olgan telefon menga yoqadi." },
    { title: { en: "that — for both", uz: "that — ikkalasi uchun" }, rule: { en: "That can replace who and which. People say it a lot.", uz: "That who va which o'rniga keladi. Odamlar buni ko'p ishlatadi." }, ex: "The tea that my mother makes is the best.", uzEx: "Onam damlagan choy eng zo'ri." },
    { title: { en: "where — for places", uz: "where — joylar uchun" }, rule: { en: "Use where after a place: the shop, the city, the park.", uz: "Joydan keyin where ishlating: the shop, the city, the park." }, ex: "Samarkand is the city where my grandmother lives.", uzEx: "Samarqand — buvim yashaydigan shahar." },
    { title: { en: "No extra pronoun", uz: "Qo'shimcha olmosh yo'q" }, rule: { en: "Who, which and that already mean he, she or it. Do not say the pronoun again.", uz: "Who, which va that allaqachon he, she yoki it degani. Olmoshni yana takrorlamang." }, ex: "The man who helped me — not: the man who he helped me.", uzEx: "The man who helped me — the man who he helped me emas." },
  ],
  spelling: {
    title: { en: "Four small rules", uz: "To'rtta kichik qoida" },
    rules: [
      { rule: { en: "Put who / which / where right after the noun", uz: "Who / which / where otdan keyin darhol keladi" }, ex: "the man who… · the bus which… · the shop where…" },
      { rule: { en: "The verb comes straight after who or which", uz: "Fe'l who yoki which dan keyin darhol keladi" }, ex: "the girl who sings · the bus which goes" },
      { rule: { en: "That can replace who and which, but not where", uz: "That who va which o'rniga keladi, where o'rniga emas" }, ex: "the book that I read · the shop where I buy tea" },
      { rule: { en: "No comma in these sentences", uz: "Bu gaplarda vergul qo'yilmaydi" }, ex: "The man who helped me is my uncle." },
    ],
  },
  signals: { title: { en: "Which word, for what", uz: "Qaysi so'z, nima uchun" }, words: ["who → people", "which → things", "that → people and things", "where → places", "the man who…", "the book which…", "the shop where…", "the tea that…", "no he / she / it after who", "no comma"] },
  mistakes: [
    { wrong: "The man who he helped me is my uncle.", right: "The man who helped me is my uncle.", note: { en: "Who already means he.", uz: "Who allaqachon he degani." } },
    { wrong: "I like the boy which sings.", right: "I like the boy who sings.", note: { en: "A person → who.", uz: "Odam → who." } },
    { wrong: "This is the shop which I buy bread.", right: "This is the shop where I buy bread.", note: { en: "A place → where.", uz: "Joy → where." } },
    { wrong: "The book who I read was good.", right: "The book which I read was good.", note: { en: "A thing → which.", uz: "Narsa → which." } },
  ],
  games: [
    { type: "build", title: { en: "Join the two sentences", uz: "Ikki gapni birlashtiring" }, hint: { en: "Tap the words in the right order.", uz: "So'zlarni to'g'ri tartibda bosing." },
      sentences: [
        { words: ["The", "man", "who", "helped", "me", "is", "my", "uncle"], uz: "Menga yordam bergan kishi — amakim." },
        { words: ["This", "is", "the", "bus", "which", "goes", "to", "the", "bazaar"], uz: "Bu bozorga boradigan avtobus." },
        { words: ["Samarkand", "is", "the", "city", "where", "my", "grandmother", "lives"], uz: "Samarqand — buvim yashaydigan shahar." },
        { words: ["Do", "you", "know", "the", "girl", "who", "sings", "?"], uz: "Kuylayotgan qizni bilasizmi?" },
      ] },
    { type: "sort", title: { en: "Who, which or where?", uz: "Who, which yoki where?" }, hint: { en: "Which word comes after this noun?", uz: "Bu otdan keyin qaysi so'z keladi?" },
      buckets: ["who — people", "which — things", "where — places"], items: [{ w: "the doctor", b: 0 }, { w: "the book", b: 1 }, { w: "the shop", b: 2 }, { w: "the driver", b: 0 }, { w: "the bus", b: 1 }, { w: "Tashkent", b: 2 }, { w: "my friend", b: 0 }, { w: "the phone", b: 1 }] },
    { type: "speed", title: { en: "Speed round", uz: "Tezlik raundi" }, hint: { en: "30 seconds. Which is right?", uz: "30 soniya. Qaysi biri to'g'ri?" }, seconds: 30,
      items: [{ q: "the man ___ helped me", options: ["who", "which"], a: 0 }, { q: "the book ___ I read", options: ["who", "which"], a: 1 }, { q: "the city ___ I live", options: ["which", "where"], a: 1 }, { q: "the girl ___ sings well", options: ["who", "which"], a: 0 }, { q: "?", options: ["The man who he helped me.", "The man who helped me."], a: 1 }, { q: "?", options: ["the bus which goes to the bazaar", "the bus who goes to the bazaar"], a: 0 }, { q: "?", options: ["This is the shop where I buy bread.", "This is the shop which I buy bread."], a: 0 }, { q: "that = ", options: ["people and things", "only places"], a: 0 }, { q: "?", options: ["the teacher that teaches us", "the teacher where teaches us"], a: 0 }, { q: "the bridge ___ crosses the river", options: ["which", "who"], a: 0 }] },
  ],
  quiz: [
    { q: "The man ___ helped me is my uncle.", options: ["who", "which", "where", "what"], a: 0, why: { en: "A person → who.", uz: "Odam → who." } },
    { q: "This is the book ___ I bought yesterday.", options: ["who", "which", "where", "when"], a: 1, why: { en: "A thing → which.", uz: "Narsa → which." } },
    { q: "Samarkand is a city ___ many tourists go.", options: ["who", "which", "where", "what"], a: 2, why: { en: "A place → where.", uz: "Joy → where." } },
    { q: "Which word works for people AND things?", options: ["who", "which", "that", "where"], a: 2, why: { en: "that", uz: "that" } },
    { q: "Which is correct?", options: ["The man who he helped me.", "The man who helped me.", "The man which helped me.", "The man where helped me."], a: 1, why: { en: "Who already means he.", uz: "Who allaqachon he degani." } },
  ],
  test: [
    { q: "The woman ___ works in the shop is very kind.", options: ["who", "which", "where", "what"], a: 0, why: { en: "person → who", uz: "odam → who" } },
    { q: "I like the phone ___ you bought.", options: ["who", "which", "where", "when"], a: 1, why: { en: "thing → which", uz: "narsa → which" } },
    { q: "This is the park ___ we play football.", options: ["who", "which", "where", "what"], a: 2, why: { en: "place → where", uz: "joy → where" } },
    { q: "The boy ___ is wearing a blue shirt is my brother.", options: ["which", "who", "where", "what"], a: 1, why: { en: "person → who", uz: "odam → who" } },
    { q: "___ is for people.", options: ["Which", "Who", "Where", "What"], a: 1, why: { en: "Who", uz: "Who" } },
    { q: "___ is for things.", options: ["Who", "Which", "Where", "When"], a: 1, why: { en: "Which", uz: "Which" } },
    { q: "___ is for places.", options: ["Who", "Which", "Where", "What"], a: 2, why: { en: "Where", uz: "Where" } },
    { q: "Which word can be used for people AND things?", options: ["that", "where", "what", "when"], a: 0, why: { en: "that", uz: "that" } },
    { q: "The bus ___ goes to the bazaar is late.", options: ["who", "which", "where", "when"], a: 1, why: { en: "a bus is a thing", uz: "avtobus — narsa" } },
    { q: "Which is correct?", options: ["The man who he helped me.", "The man who helped me.", "The man he who helped me.", "The man which he helped me."], a: 1, why: { en: "no extra pronoun", uz: "qo'shimcha olmosh yo'q" } },
    { q: "Which sentence is wrong?", options: ["The girl who sings is my sister.", "The book which I read was good.", "The shop where I buy tea is near.", "The teacher which teaches us is kind."], a: 3, why: { en: "teacher → who", uz: "teacher → who" } },
    { q: "Tashkent is the city ___ I was born.", options: ["which", "who", "where", "that"], a: 2, why: { en: "place → where", uz: "joy → where" } },
    { q: "I know a man ___ speaks four languages.", options: ["which", "who", "where", "when"], a: 1, why: { en: "person → who", uz: "odam → who" } },
    { q: "The tea ___ my mother makes is the best.", options: ["who", "that", "where", "when"], a: 1, why: { en: "that works for things", uz: "that narsa uchun ham ishlaydi" } },
    { q: "The word who or which takes the place of…", options: ["the pronoun he, she or it", "the verb", "the question mark", "the article a"], a: 0, why: { en: "it replaces the pronoun", uz: "u olmosh o'rniga keladi" } },
    { q: "Which is correct?", options: ["the river which crosses the city", "the river who crosses the city", "the river where crosses the city", "the river what crosses the city"], a: 0, why: { en: "a river is a thing → which", uz: "daryo — narsa → which" } },
    { q: "Join: \"This is the house. My uncle lives in it.\"", options: ["This is the house where my uncle lives.", "This is the house which my uncle lives.", "This is the house who my uncle lives.", "This is the house where my uncle lives in it."], a: 0, why: { en: "place → where, and no in it", uz: "joy → where, va in it takrorlanmaydi" } },
    { q: "Which sentence is wrong?", options: ["I met the doctor who helped my father.", "I lost the pen which you gave me.", "This is the cafe where we drink tea.", "This is the cafe where we drink tea in it."], a: 3, why: { en: "where already means in it", uz: "where allaqachon in it degani" } },
    { q: "My friend ___ lives in Samarkand is coming tomorrow.", options: ["which", "who", "where", "what"], a: 1, why: { en: "friend → who", uz: "friend → who" } },
    { q: "In \"the film that we watched\", the word that means…", options: ["the film", "the cinema", "we", "watched"], a: 0, why: { en: "that = the film", uz: "that = the film" } },
  ],
};

export const UNIT10_B: Record<string, Lesson> = {
  "relative-clauses-who-which-where": RELATIVE_CLAUSES,
};
