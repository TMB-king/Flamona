/* Practice for a lesson: eight sets, each a different kind of work, each with
   its own number of tasks. Five kinds are marked here on the device — they
   have one right answer. Three kinds (translation, the explain task and free
   writing) are read by Flamona Fast, the cheapest model, because there are
   many good ways to write them. */

import { LESSON_INDEX } from "./lesson-index";

export type ExKind = "choice" | "gap" | "order" | "fix" | "match" | "translate" | "explain" | "write";

export interface ExTask {
  id: string;
  q: string;
  uz?: string;
  options?: string[];
  answer?: number;
  words?: string[];
  accept?: string[];
  pairs?: [string, string][];
  hint?: string;
  brief?: string;      /* what the AI is told to look for */
  minWords?: number;
}

export interface ExSet {
  kind: ExKind;
  title: { en: string; uz: string };
  sub: { en: string; uz: string };
  ai?: boolean;
  tasks: ExTask[];
}

export const KIND_ICON: Record<ExKind, string> = {
  choice: "◉", gap: "▭", order: "⇄", fix: "✕", match: "⇔", translate: "⇌", explain: "◑", write: "✎",
};

/* ───────────────────────── Alphabet & sounds ───────────────────────── */
const ALPHABET: ExSet[] = [
  {
    kind: "choice",
    title: { en: "Choose the answer", uz: "Javobni tanlang" },
    sub: { en: "Six questions about letters and sounds.", uz: "Harflar va tovushlar haqida olti savol." },
    tasks: [
      { id: "a-c1", q: "How many letters are there in the English alphabet?", options: ["24", "26", "28", "33"], answer: 1 },
      { id: "a-c2", q: "Which group is made only of VOWELS?", options: ["a e i o u", "b c d f g", "a b c d e", "e i o u y"], answer: 0 },
      { id: "a-c3", q: "Which letter comes straight after M?", options: ["L", "N", "O", "P"], answer: 1 },
      { id: "a-c4", q: "In which word does the letter C sound like /s/?", options: ["cat", "city", "cup", "clock"], answer: 1 },
      { id: "a-c5", q: "Which word begins with a vowel sound?", options: ["book", "orange", "table", "green"], answer: 1 },
      { id: "a-c6", q: "How many letters are there in the word BEAUTIFUL?", options: ["8", "9", "10", "11"], answer: 1 },
    ],
  },
  {
    kind: "gap",
    title: { en: "Fill the gap", uz: "Bo'shliqni to'ldiring" },
    sub: { en: "Type one letter or one word. Five tasks.", uz: "Bitta harf yoki so'z yozing. Besh topshiriq." },
    tasks: [
      { id: "a-g1", q: "The letter between D and F is ___.", accept: ["e"], hint: "one letter" },
      { id: "a-g2", q: "The last letter of the alphabet is ___.", accept: ["z"], hint: "one letter" },
      { id: "a-g3", q: "A, E, I, O and U are called ___.", accept: ["vowels", "vowel"], hint: "one word" },
      { id: "a-g4", q: "Write the missing letter: b _ o k  (a thing you read)", accept: ["o"], hint: "one letter" },
      { id: "a-g5", q: "Every other letter is called a ___.", accept: ["consonant", "consonants"], hint: "one word" },
    ],
  },
  {
    kind: "order",
    title: { en: "Put them in order", uz: "Tartibga soling" },
    sub: { en: "Tap the letters into alphabetical order. Four tasks.", uz: "Harflarni alifbo tartibida bosing. To'rt topshiriq." },
    tasks: [
      { id: "a-o1", q: "Put these letters in alphabetical order.", words: ["d", "a", "c", "b"], accept: ["a b c d"] },
      { id: "a-o2", q: "Put these letters in alphabetical order.", words: ["p", "m", "s", "n"], accept: ["m n p s"] },
      { id: "a-o3", q: "Put these letters in alphabetical order.", words: ["z", "w", "y", "x"], accept: ["w x y z"] },
      { id: "a-o4", q: "Put these words in alphabetical order.", words: ["cat", "apple", "door", "book"], accept: ["apple book cat door"] },
    ],
  },
  {
    kind: "fix",
    title: { en: "Correct the mistake", uz: "Xatoni to'g'rilang" },
    sub: { en: "Rewrite the word correctly. Five tasks.", uz: "So'zni to'g'ri yozing. Besh topshiriq." },
    tasks: [
      { id: "a-f1", q: "aple", uz: "Bu so'zda bitta harf yetishmayapti.", accept: ["apple"] },
      { id: "a-f2", q: "buk", uz: "To'g'ri yozing.", accept: ["book"] },
      { id: "a-f3", q: "tabel", uz: "Harflar joyi almashib qolgan.", accept: ["table"] },
      { id: "a-f4", q: "wach", uz: "Bitta harf yetishmayapti.", accept: ["watch"] },
      { id: "a-f5", q: "frend", uz: "Bitta harf yetishmayapti.", accept: ["friend"] },
    ],
  },
  {
    kind: "match",
    title: { en: "Match the pairs", uz: "Juftlarni toping" },
    sub: { en: "Match each letter to a word that begins with it.", uz: "Har bir harfni shu harf bilan boshlanadigan so'zga ulang." },
    tasks: [
      { id: "a-m1", q: "Match the letter to the word.", pairs: [["A", "apple"], ["B", "book"], ["C", "cat"], ["D", "door"], ["K", "key"], ["T", "table"]] },
    ],
  },
  {
    kind: "translate",
    title: { en: "Translate", uz: "Tarjima qiling" },
    sub: { en: "Write it in English. Flamona reads your answer.", uz: "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
    ai: true,
    tasks: [
      { id: "a-t1", q: "Kitob", uz: "Bitta so'z.", brief: "The learner should write the English word for the Uzbek noun 'kitob' — book. Accept 'book' or 'a book'." },
      { id: "a-t2", q: "Mening ismim …", uz: "Gapni to'liq yozing, o'z ismingiz bilan.", brief: "The learner should write 'My name is <name>.' Accept any name and small spelling slips in the name itself, but the structure 'My name is' must be right." },
      { id: "a-t3", q: "Bu — eshik.", uz: "Bitta gap.", brief: "Expected: 'This is a door.' or 'It is a door.' The article and the noun 'door' must be right." },
      { id: "a-t4", q: "Alifboda 26 ta harf bor.", uz: "Bitta gap.", brief: "Expected: 'There are 26 letters in the alphabet.' Accept 'twenty-six' spelled out." },
    ],
  },
  {
    kind: "explain",
    title: { en: "Say it in your words", uz: "O'z so'zingiz bilan" },
    sub: { en: "Explain the rule back. Three tasks, read by Flamona.", uz: "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
    ai: true,
    tasks: [
      { id: "a-p1", q: "In one sentence, explain the difference between a vowel and a consonant.", brief: "Any clear explanation naming the five vowels A, E, I, O, U, or describing them as the open sounds, with everything else being consonants.", minWords: 6 },
      { id: "a-p2", q: "The letter C has two sounds. Write one word for each, and say which sound it is.", brief: "Expected CITY for /s/ and CAT for /k/, or any other correct pair, with the two sounds told apart.", minWords: 4 },
      { id: "a-p3", q: "Write the alphabet from A to J, and mark which of those letters are vowels.", brief: "A B C D E F G H I J in order, with A, E and I named as the vowels among them.", minWords: 5 },
    ],
  },
  {
    kind: "write",
    title: { en: "Write it yourself", uz: "O'zingiz yozing" },
    sub: { en: "Two short pieces. Flamona marks them.", uz: "Ikkita qisqa yozma. Flamona baholaydi." },
    ai: true,
    tasks: [
      { id: "a-w1", q: "Write your full name letter by letter, the way you would spell it out loud. Example: A-Z-I-Z.", brief: "Any name spelled with hyphens or spaces between capital letters is fine. Check only that the letters are Latin letters and the format looks like spelling out.", minWords: 1 },
      { id: "a-w2", q: "Write three English words you already know and one short sentence using one of them.", brief: "Three real English words plus one grammatical sentence containing one of them. Check spelling and the sentence's grammar.", minWords: 6 },
    ],
  },
];

/* ───────────────────────── Personal pronouns ───────────────────────── */
const PRONOUNS: ExSet[] = [
  {
    kind: "choice",
    title: { en: "Choose the answer", uz: "Javobni tanlang" },
    sub: { en: "Six questions about pronouns.", uz: "Olmoshlar haqida olti savol." },
    tasks: [
      { id: "p-c1", q: "___ is my sister.", options: ["He", "She", "It", "They"], answer: 1 },
      { id: "p-c2", q: "Aziz and I are friends. ___ study together.", options: ["They", "We", "You", "He"], answer: 1 },
      { id: "p-c3", q: "Look at the cat. ___ is sleeping.", options: ["He", "She", "It", "They"], answer: 2 },
      { id: "p-c4", q: "Which pronoun replaces \"my parents\"?", options: ["he", "she", "we", "they"], answer: 3 },
      { id: "p-c5", q: "Which pronoun do you use for the person you are talking to?", options: ["I", "you", "he", "we"], answer: 1 },
      { id: "p-c6", q: "Which pronoun is ALWAYS written with a capital letter?", options: ["you", "we", "I", "she"], answer: 2 },
    ],
  },
  {
    kind: "gap",
    title: { en: "Fill the gap", uz: "Bo'shliqni to'ldiring" },
    sub: { en: "Type one pronoun. Six tasks.", uz: "Bitta olmosh yozing. Olti topshiriq." },
    tasks: [
      { id: "p-g1", q: "Dilnoza is a doctor. ___ works in a hospital.", accept: ["she"], hint: "one word" },
      { id: "p-g2", q: "My brothers are at school. ___ are in class 7.", accept: ["they"], hint: "one word" },
      { id: "p-g3", q: "This is my phone. ___ is new.", accept: ["it"], hint: "one word" },
      { id: "p-g4", q: "Sardor is my cousin. ___ lives in Bukhara.", accept: ["he"], hint: "one word" },
      { id: "p-g5", q: "My friend and I love football. ___ play every Sunday.", accept: ["we"], hint: "one word" },
      { id: "p-g6", q: "___ am a student at Flamona.", accept: ["i"], hint: "one word" },
    ],
  },
  {
    kind: "order",
    title: { en: "Put the words in order", uz: "So'zlarni tartiblang" },
    sub: { en: "Tap the words to build the sentence. Five tasks.", uz: "So'zlarni bosib gap tuzing. Besh topshiriq." },
    tasks: [
      { id: "p-o1", q: "Build the sentence.", words: ["a", "She", "teacher", "is"], accept: ["she is a teacher"] },
      { id: "p-o2", q: "Build the sentence.", words: ["friends", "are", "We"], accept: ["we are friends"] },
      { id: "p-o3", q: "Build the sentence.", words: ["students", "They", "are"], accept: ["they are students"] },
      { id: "p-o4", q: "Build the sentence.", words: ["is", "It", "cat", "a"], accept: ["it is a cat"] },
      { id: "p-o5", q: "Build the sentence.", words: ["brother", "my", "He", "is"], accept: ["he is my brother"] },
    ],
  },
  {
    kind: "fix",
    title: { en: "Correct the mistake", uz: "Xatoni to'g'rilang" },
    sub: { en: "Rewrite the whole sentence correctly. Five tasks.", uz: "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
    tasks: [
      { id: "p-f1", q: "Him is my father.", accept: ["he is my father", "he is my father."] },
      { id: "p-f2", q: "Me am a student.", accept: ["i am a student", "i am a student."] },
      { id: "p-f3", q: "She are a nurse.", accept: ["she is a nurse", "she is a nurse."] },
      { id: "p-f4", q: "Them are my friends.", accept: ["they are my friends", "they are my friends."] },
      { id: "p-f5", q: "i am from Tashkent.", uz: "Bitta harf katta bo'lishi kerak.", accept: ["i am from tashkent", "i am from tashkent."] },
    ],
  },
  {
    kind: "match",
    title: { en: "Match the pairs", uz: "Juftlarni toping" },
    sub: { en: "Match each noun to the pronoun that replaces it.", uz: "Har bir otni uni almashtiradigan olmoshga ulang." },
    tasks: [
      { id: "p-m1", q: "Match the noun to its pronoun.", pairs: [["my father", "he"], ["my mother", "she"], ["the book", "it"], ["my parents", "they"], ["Aziz and I", "we"], ["the reader of this page", "you"]] },
    ],
  },
  {
    kind: "translate",
    title: { en: "Translate", uz: "Tarjima qiling" },
    sub: { en: "Write it in English. Flamona reads your answer.", uz: "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
    ai: true,
    tasks: [
      { id: "p-t1", q: "U — mening akam.", brief: "Expected: 'He is my brother.' Must use 'He' and 'is'." },
      { id: "p-t2", q: "Biz do'stmiz.", brief: "Expected: 'We are friends.' Must use 'We are'." },
      { id: "p-t3", q: "Ular maktabda.", brief: "Expected: 'They are at school.' / 'They are in school.' Must use 'They are'." },
      { id: "p-t4", q: "U (qiz) shifokor.", brief: "Expected: 'She is a doctor.' Must use 'She is' and an article before 'doctor'." },
      { id: "p-t5", q: "Bu — mening telefonim. U yangi.", brief: "Expected two sentences: 'This is my phone. It is new.' The second must use 'It'." },
    ],
  },
  {
    kind: "explain",
    title: { en: "Say it in your words", uz: "O'z so'zingiz bilan" },
    sub: { en: "Explain the rule back. Three tasks, read by Flamona.", uz: "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
    ai: true,
    tasks: [
      { id: "p-p1", q: "Explain in one sentence when you use he, when she, and when it.", brief: "He for a man or boy, she for a woman or girl, it for a thing or an animal. Any clear wording is right.", minWords: 8 },
      { id: "p-p2", q: "Who is I, and who is you? Explain in your own words.", brief: "I is the person speaking, you is the person being spoken to. Any wording that says this is right.", minWords: 6 },
      { id: "p-p3", q: "Write two sentences about your friends: one with we, one with they.", brief: "Two grammatical sentences, the first using we and the second using they, with the right form of the verb.", minWords: 8 },
    ],
  },
  {
    kind: "write",
    title: { en: "Write it yourself", uz: "O'zingiz yozing" },
    sub: { en: "Two short pieces. Flamona marks them.", uz: "Ikkita qisqa yozma. Flamona baholaydi." },
    ai: true,
    tasks: [
      { id: "p-w1", q: "Write three sentences about your family. Use he, she and they — one in each sentence.", brief: "Three sentences, each grammatical, using he, she and they respectively. Check subject-verb agreement.", minWords: 12 },
      { id: "p-w2", q: "Introduce yourself in two sentences. Start the first with I.", brief: "Two grammatical sentences, the first beginning with 'I'. Check capitalisation of 'I' and the verb form.", minWords: 10 },
    ],
  },
];

/* ───────────────────────── Verb to be ───────────────────────── */
const TOBE: ExSet[] = [
  {
    kind: "choice",
    title: { en: "Choose the answer", uz: "Javobni tanlang" },
    sub: { en: "Seven questions on am, is and are.", uz: "am, is, are bo'yicha yetti savol." },
    tasks: [
      { id: "b-c1", q: "I ___ a student.", options: ["am", "is", "are", "be"], answer: 0 },
      { id: "b-c2", q: "They ___ at home.", options: ["am", "is", "are", "be"], answer: 2 },
      { id: "b-c3", q: "My sister ___ a nurse.", options: ["am", "is", "are", "be"], answer: 1 },
      { id: "b-c4", q: "You ___ very kind.", options: ["am", "is", "are", "be"], answer: 2 },
      { id: "b-c5", q: "The books ___ on the table.", options: ["am", "is", "are", "be"], answer: 2 },
      { id: "b-c6", q: "It ___ cold today.", options: ["am", "is", "are", "be"], answer: 1 },
      { id: "b-c7", q: "Which short form is correct?", options: ["I'm", "I're", "I's", "Im"], answer: 0 },
    ],
  },
  {
    kind: "gap",
    title: { en: "Fill the gap", uz: "Bo'shliqni to'ldiring" },
    sub: { en: "Write am, is or are. Six tasks.", uz: "am, is yoki are yozing. Olti topshiriq." },
    tasks: [
      { id: "b-g1", q: "We ___ from Uzbekistan.", accept: ["are"], hint: "am / is / are" },
      { id: "b-g2", q: "He ___ my teacher.", accept: ["is"], hint: "am / is / are" },
      { id: "b-g3", q: "I ___ nineteen years old.", accept: ["am"], hint: "am / is / are" },
      { id: "b-g4", q: "The weather ___ nice today.", accept: ["is"], hint: "am / is / are" },
      { id: "b-g5", q: "You and Aziz ___ late.", accept: ["are"], hint: "am / is / are" },
      { id: "b-g6", q: "My shoes ___ new.", accept: ["are"], hint: "am / is / are" },
    ],
  },
  {
    kind: "order",
    title: { en: "Put the words in order", uz: "So'zlarni tartiblang" },
    sub: { en: "Tap the words to build the sentence. Five tasks.", uz: "So'zlarni bosib gap tuzing. Besh topshiriq." },
    tasks: [
      { id: "b-o1", q: "Build the sentence.", words: ["am", "I", "happy"], accept: ["i am happy"] },
      { id: "b-o2", q: "Build the sentence.", words: ["doctor", "is", "She", "a"], accept: ["she is a doctor"] },
      { id: "b-o3", q: "Build the sentence.", words: ["home", "They", "at", "are"], accept: ["they are at home"] },
      { id: "b-o4", q: "Build the question.", words: ["you", "Are", "ready"], accept: ["are you ready"] },
      { id: "b-o5", q: "Build the negative sentence.", words: ["not", "is", "He", "tired"], accept: ["he is not tired"] },
    ],
  },
  {
    kind: "fix",
    title: { en: "Correct the mistake", uz: "Xatoni to'g'rilang" },
    sub: { en: "Rewrite the whole sentence correctly. Six tasks.", uz: "Butun gapni to'g'ri qayta yozing. Olti topshiriq." },
    tasks: [
      { id: "b-f1", q: "I is a student.", accept: ["i am a student", "i am a student."] },
      { id: "b-f2", q: "She are my friend.", accept: ["she is my friend", "she is my friend."] },
      { id: "b-f3", q: "They is at school.", accept: ["they are at school", "they are at school."] },
      { id: "b-f4", q: "We am ready.", accept: ["we are ready", "we are ready."] },
      { id: "b-f5", q: "It are cold.", accept: ["it is cold", "it is cold."] },
      { id: "b-f6", q: "You is welcome.", accept: ["you are welcome", "you are welcome."] },
    ],
  },
  {
    kind: "match",
    title: { en: "Match the pairs", uz: "Juftlarni toping" },
    sub: { en: "Match each subject to the form of to be it takes.", uz: "Har bir egani unga mos to be shakliga ulang." },
    tasks: [
      { id: "b-m1", q: "Match the subject to its form.", pairs: [["I", "am"], ["he", "is"], ["she", "is"], ["it", "is"], ["we", "are"], ["they", "are"], ["you", "are"]] },
    ],
  },
  {
    kind: "translate",
    title: { en: "Translate", uz: "Tarjima qiling" },
    sub: { en: "Write it in English. Flamona reads your answer.", uz: "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
    ai: true,
    tasks: [
      { id: "b-t1", q: "Men baxtliman.", brief: "Expected: 'I am happy.' Must use 'I am'." },
      { id: "b-t2", q: "U (qiz) shifokor.", brief: "Expected: 'She is a doctor.' Must use 'is' and an article." },
      { id: "b-t3", q: "Ular uyda.", brief: "Expected: 'They are at home.' Must use 'are'." },
      { id: "b-t4", q: "Bugun havo issiq.", brief: "Expected: 'It is hot today.' / 'The weather is hot today.' Must use 'is'." },
      { id: "b-t5", q: "Siz tayyormisiz?", brief: "Expected the question 'Are you ready?' — the verb must come first and there must be a question mark." },
    ],
  },
  {
    kind: "explain",
    title: { en: "Say it in your words", uz: "O'z so'zingiz bilan" },
    sub: { en: "Explain the rule back. Three tasks, read by Flamona.", uz: "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
    ai: true,
    tasks: [
      { id: "b-p1", q: "Which subjects take are? List them, then use one in a sentence.", brief: "Expected you, we and they, plus one grammatical sentence using are.", minWords: 6 },
      { id: "b-p2", q: "Turn \"She is a doctor.\" into a question, and then into a negative.", brief: "Expected Is she a doctor? and She is not a doctor. (isn't is fine). Both must be right.", minWords: 6 },
      { id: "b-p3", q: "Write the short form of they are, then use it in a sentence of your own.", brief: "Expected they're with the apostrophe in the right place, plus one grammatical sentence using it.", minWords: 4 },
    ],
  },
  {
    kind: "write",
    title: { en: "Write it yourself", uz: "O'zingiz yozing" },
    sub: { en: "Two short pieces. Flamona marks them.", uz: "Ikkita qisqa yozma. Flamona baholaydi." },
    ai: true,
    tasks: [
      { id: "b-w1", q: "Write four sentences about yourself and your family. Use am once, is twice and are once.", brief: "Four grammatical sentences using am once, is twice and are once. Check subject-verb agreement carefully.", minWords: 16 },
      { id: "b-w2", q: "Write two questions with to be that you could ask a new classmate.", brief: "Two grammatical yes/no or wh- questions with am/is/are, verb before the subject, each ending in a question mark.", minWords: 6 },
    ],
  },
];

/* The first three lessons are bundled: they are the ones a new learner opens
   within a minute of arriving, and waiting for a fetch there would be felt.
   Everything after them is loaded per grammar module, on demand. */
export const EXERCISES: Record<string, ExSet[]> = {
  "alphabet-and-sounds": ALPHABET,
  "personal-pronouns": PRONOUNS,
  "verb-to-be": TOBE,
};

const LOADERS: Record<string, () => Promise<{ default: Record<string, ExSet[]> }>> = {
  grammar:    () => import("./ex/grammar"),
  grammar2:   () => import("./ex/grammar2"),
  grammar3:   () => import("./ex/grammar3"),
  grammar4:   () => import("./ex/grammar4"),
  grammar5:   () => import("./ex/grammar5"),
  grammar6:   () => import("./ex/grammar6"),
  grammar7:   () => import("./ex/grammar7"),
  grammar8:   () => import("./ex/grammar8"),
  grammar9:   () => import("./ex/grammar9"),
  grammar10:  () => import("./ex/grammar10"),
  grammar11:  () => import("./ex/grammar11"),
  grammar12:  () => import("./ex/grammar12"),
  grammar13:  () => import("./ex/grammar13"),
  /* A2 */
  grammar14:  () => import("./ex/grammar14"),
  grammar15:  () => import("./ex/grammar15"),
  grammar16:  () => import("./ex/grammar16"),
  grammar17:  () => import("./ex/grammar17"),
  grammar18:  () => import("./ex/grammar18"),
  grammar19:  () => import("./ex/grammar19"),
  grammar20:  () => import("./ex/grammar20"),
  grammar21:  () => import("./ex/grammar21"),
  grammar22:  () => import("./ex/grammar22"),
  grammar23:  () => import("./ex/grammar23"),
  grammar24:  () => import("./ex/grammar24"),
  grammar25:  () => import("./ex/grammar25"),
};

/** A module already fetched stays fetched for the rest of the visit. */
const cache: Record<string, Record<string, ExSet[]>> = {};

/** What is ready right now, without waiting for anything. */
export const exercisesFor = (slug?: string | null): ExSet[] | null => {
  if (!slug) return null;
  if (EXERCISES[slug]) return EXERCISES[slug];
  for (const m of Object.values(cache)) if (m[slug]) return m[slug];
  return null;
};

/** The practice for a lesson, fetching its module the first time. */
export async function loadExercises(slug?: string | null): Promise<ExSet[] | null> {
  if (!slug) return null;
  const ready = exercisesFor(slug);
  if (ready) return ready;
  const mod = LESSON_INDEX[slug]?.mod;
  const load = mod && LOADERS[mod];
  if (!load) return null;
  try {
    const m = await load();
    cache[mod] = m.default || {};
    return cache[mod][slug] || null;
  } catch { return null; }
}

/** Is there practice for this lesson at all? Answers without fetching. */
export const hasExercises = (slug?: string | null): boolean =>
  !!slug && (!!EXERCISES[slug] || !!LESSON_INDEX[slug]?.mod);

/* ───────────────────────── marking ───────────────────────── */
const norm = (s: string) => s.toLowerCase().replace(/[.,!?;:"'’]/g, " ").replace(/\s+/g, " ").trim();

/** Right / wrong for the five kinds a device can mark on its own. */
export function markLocal(t: ExTask, kind: ExKind, v: unknown): boolean | null {
  if (v === undefined || v === null || v === "") return null;
  if (kind === "choice") return v === t.answer;
  if (kind === "gap" || kind === "fix") {
    const a = norm(String(v));
    return !!a && (t.accept || []).some((x) => norm(x) === a);
  }
  if (kind === "order") {
    const a = norm(String(v));
    return !!a && (t.accept || []).some((x) => norm(x) === a);
  }
  if (kind === "match") {
    const picks = v as Record<string, string>;
    return (t.pairs || []).every(([l, r]) => norm(picks[l] || "") === norm(r));
  }
  return null;
}
