/* Practice for the grammar24 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "relative-clauses-who-which-where": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on who, which and where.", "uz": "Who, which va where bo'yicha olti savol." },
      "tasks": [
        { "id": "rcl-c1", "q": "The woman ___ works in the shop is very kind.", "options": ["who", "which", "where", "what"], "answer": 0 },
        { "id": "rcl-c2", "q": "I like the phone ___ you bought.", "options": ["who", "which", "where", "when"], "answer": 1 },
        { "id": "rcl-c3", "q": "Samarkand is the city ___ my grandmother lives.", "options": ["who", "which", "where", "what"], "answer": 2 },
        { "id": "rcl-c4", "q": "Which is correct?", "options": ["The man who he helped me is my uncle.", "The man who helped me is my uncle.", "The man which helped me is my uncle.", "The man where helped me is my uncle."], "answer": 1 },
        { "id": "rcl-c5", "q": "The bus ___ goes to the bazaar is late.", "options": ["who", "where", "which", "when"], "answer": 2 },
        { "id": "rcl-c6", "q": "Which word works for people AND things?", "options": ["that", "where", "what", "when"], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "rcl-g1", "q": "The man ___ helped me is my uncle.", "accept": ["who"], "hint": "one word, for a person" },
        { "id": "rcl-g2", "q": "This is the book ___ I bought yesterday.", "accept": ["which"], "hint": "one word, for a thing" },
        { "id": "rcl-g3", "q": "Tashkent is the city ___ I was born.", "accept": ["where"], "hint": "one word, for a place" },
        { "id": "rcl-g4", "q": "The tea ___ my mother makes is the best. (the word that works for people and things)", "accept": ["that"], "hint": "one word, people and things" },
        { "id": "rcl-g5", "q": "This is the park ___ we play football.", "accept": ["where"], "hint": "one word, for a place" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "rcl-o1", "q": "Build the sentence.", "words": ["who", "man", "The", "me", "is", "uncle", "helped", "my"], "accept": ["The man who helped me is my uncle"] },
        { "id": "rcl-o2", "q": "Build the sentence.", "words": ["bazaar", "the", "This", "which", "bus", "is", "goes", "the", "to"], "accept": ["This is the bus which goes to the bazaar"] },
        { "id": "rcl-o3", "q": "Build the sentence.", "words": ["city", "where", "Samarkand", "lives", "the", "grandmother", "is", "my"], "accept": ["Samarkand is the city where my grandmother lives"] },
        { "id": "rcl-o4", "q": "Build the question.", "words": ["girl", "know", "who", "Do", "sings", "the", "you"], "accept": ["Do you know the girl who sings"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "rcl-f1", "q": "The man who he helped me is my uncle.", "accept": ["The man who helped me is my uncle"], "hint": "who already means he" },
        { "id": "rcl-f2", "q": "I like the boy which sings.", "accept": ["I like the boy who sings", "I like the boy that sings"], "hint": "a person takes who" },
        { "id": "rcl-f3", "q": "This is the shop which I buy bread.", "accept": ["This is the shop where I buy bread"], "hint": "a place takes where" },
        { "id": "rcl-f4", "q": "The book who I read was good.", "accept": ["The book which I read was good", "The book that I read was good"], "hint": "a thing takes which" },
        { "id": "rcl-f5", "q": "This is the cafe where we drink tea in it.", "accept": ["This is the cafe where we drink tea"], "hint": "where already means in it" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each sentence start to its ending.", "uz": "Har bir gap boshini o'z oxiriga ulang." },
      "tasks": [
        {
          "id": "rcl-m1",
          "q": "Match the beginning to the ending.",
          "pairs": [
            ["The man who helped me", "is my uncle."],
            ["The book which I read", "was very good."],
            ["Samarkand is the city where", "my grandmother lives."],
            ["The bus which goes to the bazaar", "is late today."],
            ["The tea that my mother makes", "is the best."]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": { "en": "Translate", "uz": "Tarjima qiling" },
      "sub": { "en": "Write it in English. Flamona reads your answer.", "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "rcl-t1", "q": "Menga yordam bergan kishi — amakim.", "uz": "Bitta gap.", "brief": "Expected: 'The man who helped me is my uncle.' Must have who (or that) after the person and no extra he after it." },
        { "id": "rcl-t2", "q": "Siz olgan telefon menga yoqadi.", "uz": "Bitta gap.", "brief": "Expected: 'I like the phone which you bought.' Accept that instead of which. A phone is a thing, so never who." },
        { "id": "rcl-t3", "q": "Samarqand — buvim yashaydigan shahar.", "uz": "Bitta gap.", "brief": "Expected: 'Samarkand is the city where my grandmother lives.' Must be where for the place, and no in it at the end." },
        { "id": "rcl-t4", "q": "Bozorga boradigan avtobus kechikdi.", "uz": "Bitta gap.", "brief": "Expected: 'The bus which goes to the bazaar is late.' Accept that instead of which, and market instead of bazaar. A bus is a thing, so never who." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "rcl-e1", "q": "When do you use who, which and where? Give one example of each.", "brief": "Looking for: who for people, which for things and animals, where for places. Three correct examples such as the man who helped me, the book which I read, the shop where I buy bread.", "minWords": 12 },
        { "id": "rcl-e2", "q": "Why is \"The man who he helped me is my uncle\" wrong? Correct it and explain.", "brief": "Looking for: who already stands for he, so the pronoun is not repeated. The corrected sentence 'The man who helped me is my uncle' should appear.", "minWords": 10 },
        { "id": "rcl-e3", "q": "Which word can take the place of both who and which? Give one example, and say which word it cannot replace.", "brief": "Looking for: that replaces who and which, but not where. One example such as the tea that my mother makes or the man that helped me.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "rcl-w1", "q": "Write four sentences about people, things and places you know. Use who, which, where and that once each.", "brief": "Four sentences, each joining two ideas with one relative word: who for a person, which for a thing, where for a place, that for a person or a thing. Check that no extra he, she or it follows the relative word.", "minWords": 16 },
        { "id": "rcl-w2", "q": "Write about your city: one person who lives there, one thing which you like, and one place where you often go.", "brief": "At least four sentences with who, which and where used correctly after the right kind of noun. Check the verb comes straight after who or which, no comma in these sentences, and no repeated pronoun.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
