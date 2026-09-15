/* Practice for the grammar16 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "will-vs-going-to": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on will and going to.", "uz": "will va going to bo'yicha olti savol." },
      "tasks": [
        { "id": "wvg-c1", "q": "The phone is ringing. — I ___ get it.", "options": ["'ll", "'m going to", "go to", "am"], "answer": 0 },
        { "id": "wvg-c2", "q": "I bought a ticket. I ___ visit Samarkand on Friday.", "options": ["will", "'m going to", "visit", "'ll to"], "answer": 1 },
        { "id": "wvg-c3", "q": "Look at the sky! It ___ rain.", "options": ["will", "'s going to", "goes to", "rained"], "answer": 1 },
        { "id": "wvg-c4", "q": "I think our team ___ win.", "options": ["is going to", "will", "wins to", "going"], "answer": 1 },
        { "id": "wvg-c5", "q": "Which sentence is a promise?", "options": ["I'm going to visit my aunt on Sunday.", "Look, it's going to rain.", "I'll call you tonight.", "He studied all week."], "answer": 2 },
        { "id": "wvg-c6", "q": "won't = ", "options": ["will not", "want not", "was not", "would not"], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "wvg-g1", "q": "There's no bread. — OK, I ___ go to the shop.", "accept": ["will", "'ll"], "hint": "decision now" },
        { "id": "wvg-g2", "q": "We bought the tickets. We ___ going to fly on Monday.", "accept": ["are", "'re"], "hint": "one word" },
        { "id": "wvg-g3", "q": "Look! That boy is ___ to fall!", "accept": ["going"], "hint": "one word" },
        { "id": "wvg-g4", "q": "Don't worry, I ___ help you with your homework.", "accept": ["will", "'ll"], "hint": "a promise" },
        { "id": "wvg-g5", "q": "I ___ forget. (will, negative)", "accept": ["won't", "will not"], "hint": "short form" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "wvg-o1", "q": "Build the offer.", "words": ["carry", "will", "I", "bag", "your"], "accept": ["I will carry your bag"] },
        { "id": "wvg-o2", "q": "Build the plan.", "words": ["going", "aunt", "am", "to", "I", "my", "visit", "Sunday", "on"], "accept": ["I am going to visit my aunt on Sunday"] },
        { "id": "wvg-o3", "q": "Build the prediction.", "words": ["think", "will", "I", "fine", "it", "be"], "accept": ["I think it will be fine"] },
        { "id": "wvg-o4", "q": "Build the sentence.", "words": ["sky", "the", "at", "Look", "going", "it", "is", "rain", "to"], "accept": ["Look at the sky it is going to rain"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "wvg-f1", "q": "The phone is ringing. I'm going to get it.", "accept": ["The phone is ringing. I'll get it", "The phone is ringing. I will get it"], "hint": "decision now → will" },
        { "id": "wvg-f2", "q": "I bought a ticket. I will go to Bukhara on Friday.", "accept": ["I bought a ticket. I'm going to go to Bukhara on Friday", "I bought a ticket. I am going to go to Bukhara on Friday"], "hint": "planned before → going to" },
        { "id": "wvg-f3", "q": "Look at the sky! It will rain.", "accept": ["Look at the sky! It's going to rain", "Look at the sky! It is going to rain"], "hint": "evidence now → going to" },
        { "id": "wvg-f4", "q": "I think it is going to be fine.", "accept": ["I think it will be fine", "I think it'll be fine"], "hint": "opinion → will" },
        { "id": "wvg-f5", "q": "She going to study in Tashkent.", "accept": ["She's going to study in Tashkent", "She is going to study in Tashkent"], "hint": "going to needs be" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each situation to the right future sentence.", "uz": "Har bir vaziyatni to'g'ri kelajak gapiga ulang." },
      "tasks": [
        {
          "id": "wvg-m1",
          "q": "Which sentence follows the situation?",
          "pairs": [
            ["The phone is ringing.", "I'll get it."],
            ["I bought a ticket.", "I'm going to visit Samarkand."],
            ["Look at the sky!", "It's going to rain."],
            ["I think", "our team will win."],
            ["Your bag is heavy.", "I'll carry it for you."]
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
        { "id": "wvg-t1", "q": "Non yo'q. — Bo'pti, do'konga borib kelaman.", "uz": "Bitta gap.", "brief": "Expected: 'There's no bread. — OK, I'll go to the shop.' A decision made now, so will or 'll, not going to. Accept I'll go and buy some." },
        { "id": "wvg-t2", "q": "Yakshanba kuni Samarqandga xolamnikiga boraman. (reja)", "uz": "Bitta gap.", "brief": "Expected: 'I'm going to visit my aunt in Samarkand on Sunday.' A plan made before, so going to with be. Accept On Sunday I'm going to visit my aunt in Samarkand." },
        { "id": "wvg-t3", "q": "Osmonga qarang, yomg'ir yog'adi.", "uz": "Bitta gap.", "brief": "Expected: 'Look at the sky, it's going to rain.' Evidence you can see, so going to, not will. Accept Look at the sky! It is going to rain." },
        { "id": "wvg-t4", "q": "Xavotir olmang, uy vazifangizda yordam beraman.", "uz": "Bitta gap.", "brief": "Expected: 'Don't worry, I'll help you with your homework.' A promise, so will or 'll, not going to." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "wvg-e1", "q": "When do you use 'will' and when 'going to'? Give one example of each.", "brief": "Looking for: will for a decision made now, a promise, an offer or an opinion; going to for a plan made before or something you can see coming. One correct example of each, such as I'll get it and I'm going to visit my aunt on Sunday.", "minWords": 12 },
        { "id": "wvg-e2", "q": "Why is \"Look at the sky! It will rain\" wrong? Correct it and explain.", "brief": "Looking for: you can see the evidence now, so the prediction takes going to. The corrected sentence 'Look at the sky! It's going to rain' should appear.", "minWords": 10 },
        { "id": "wvg-e3", "q": "What is the difference between \"I think he'll pass\" and \"He studied all week, so he's going to pass\"?", "brief": "Looking for: the first is an opinion from your head, so will; the second has evidence, he studied all week, so going to. Both say the same future fact in two ways.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "wvg-w1", "q": "Write four sentences about next week: two plans you already made (going to) and two things you think will happen (will).", "brief": "Two going to sentences for plans made before, with be plus going to plus a plain verb, and two will sentences for opinions, often with I think or probably. Check no will after I think is replaced by going to, and be is not missing before going to.", "minWords": 16 },
        { "id": "wvg-w2", "q": "Write a short dialogue at home: there is no bread, the phone rings, and someone looks at the sky. Use will for decisions now and going to for what you can see.", "brief": "At least four lines: I'll go to the shop and I'll get it for decisions made now, it's going to rain for evidence in the sky. Check will is used for the sudden decisions and going to for the prediction with evidence.", "minWords": 20 }
      ]
    }
  ],
  "future-time-clauses": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on when, after, before, until.", "uz": "when, after, before, until bo'yicha olti savol." },
      "tasks": [
        { "id": "ftc-c1", "q": "I'll call you when I ___.", "options": ["will arrive", "arrive", "arriving", "arrived"], "answer": 1 },
        { "id": "ftc-c2", "q": "We ___ have tea after we finish.", "options": ["'ll", "finish", "have", "are"], "answer": 0 },
        { "id": "ftc-c3", "q": "She'll text you before she ___.", "options": ["will leave", "leaves", "leave", "left"], "answer": 1 },
        { "id": "ftc-c4", "q": "___ soon as the bus comes, we'll go.", "options": ["When", "As", "After", "Until"], "answer": 1 },
        { "id": "ftc-c5", "q": "Which is correct?", "options": ["When I arrive I'll call you.", "When I arrive, I'll call you.", "When I will arrive, I'll call you.", "When I arrive, I call you."], "answer": 1 },
        { "id": "ftc-c6", "q": "Where does 'will' go?", "options": ["in the time clause", "in the main clause", "in both parts", "after until"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ftc-g1", "q": "I'll call you when I ___ (get) home.", "accept": ["get"], "hint": "present form" },
        { "id": "ftc-g2", "q": "We'll eat after Dad ___ (get) home.", "accept": ["gets"], "hint": "he → -s" },
        { "id": "ftc-g3", "q": "I'll wait here ___ you come.", "accept": ["until", "till"], "hint": "linking word" },
        { "id": "ftc-g4", "q": "She ___ text you before she leaves.", "accept": ["will", "'ll"], "hint": "main clause" },
        { "id": "ftc-g5", "q": "I ___ leave until it stops raining. (will, negative)", "accept": ["won't", "will not"], "hint": "short form" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "ftc-o1", "q": "Build the sentence.", "words": ["call", "when", "I", "you", "will", "I", "arrive"], "accept": ["I will call you when I arrive"] },
        { "id": "ftc-o2", "q": "Build the sentence.", "words": ["tea", "after", "will", "we", "finish", "We", "have"], "accept": ["We will have tea after we finish"] },
        { "id": "ftc-o3", "q": "Build the sentence.", "words": ["bus", "wait", "the", "I", "until", "comes", "will"], "accept": ["I will wait until the bus comes"] },
        { "id": "ftc-o4", "q": "Build the sentence.", "words": ["text", "she", "before", "you", "leaves", "will", "She"], "accept": ["She will text you before she leaves"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ftc-f1", "q": "I'll call you when I will arrive.", "accept": ["I'll call you when I arrive", "I will call you when I arrive"], "hint": "no will after when" },
        { "id": "ftc-f2", "q": "We'll have tea after we will finish.", "accept": ["We'll have tea after we finish", "We will have tea after we finish"], "hint": "present after after" },
        { "id": "ftc-f3", "q": "I wait until you will come.", "accept": ["I'll wait until you come", "I will wait until you come"], "hint": "will in the main clause" },
        { "id": "ftc-f4", "q": "We'll eat after Dad get home.", "accept": ["We'll eat after Dad gets home", "We will eat after Dad gets home"], "hint": "he → -s" },
        { "id": "ftc-f5", "q": "He'll start as soon the bus comes.", "accept": ["He'll start as soon as the bus comes", "He will start as soon as the bus comes"], "hint": "as soon as — three words" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each main clause to its time clause.", "uz": "Har bir bosh gapni o'z vaqt bo'lagiga ulang." },
      "tasks": [
        {
          "id": "ftc-m1",
          "q": "Match the main clause to the time clause.",
          "pairs": [
            ["I'll call you", "when I arrive."],
            ["We'll have tea", "after we finish."],
            ["She'll text you", "before she leaves."],
            ["I'll wait here", "until you get home."],
            ["He'll start", "as soon as the bus comes."]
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
        { "id": "ftc-t1", "q": "Yetib kelganimda sizga qo'ng'iroq qilaman.", "uz": "Bitta gap.", "brief": "Expected: 'I'll call you when I arrive.' Accept When I arrive, I'll call you. Will only in the main clause, Present Simple arrive after when, never when I will arrive." },
        { "id": "ftc-t2", "q": "Dadam uyga kelgandan keyin kechki ovqatni yeymiz.", "uz": "Bitta gap.", "brief": "Expected: 'We'll eat dinner after Dad gets home.' Accept After Dad gets home, we'll eat dinner and my father / comes home. Must be gets or comes with -s, not will get." },
        { "id": "ftc-t3", "q": "Avtobus kelguncha kutaman.", "uz": "Bitta gap.", "brief": "Expected: 'I'll wait until the bus comes.' Will in the main clause, comes with -s after until. Accept till." },
        { "id": "ftc-t4", "q": "U (qiz) ketishidan oldin sizga yozadi.", "uz": "Bitta gap.", "brief": "Expected: 'She'll text you before she leaves.' Accept Before she leaves, she'll text you and write to you / message you. Must be leaves, not will leave." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ftc-e1", "q": "Which tense comes after when, after, before and until in a future sentence? Give one example.", "brief": "Looking for: Present Simple after the linking word, even though the meaning is future; will stays in the main clause. One correct example such as I'll call you when I arrive.", "minWords": 8 },
        { "id": "ftc-e2", "q": "Why is \"I'll call you when I will arrive\" wrong? Correct it and explain.", "brief": "Looking for: only one will in the sentence and never in the time clause; after when use Present Simple. The corrected sentence 'I'll call you when I arrive' should appear.", "minWords": 10 },
        { "id": "ftc-e3", "q": "When do you need a comma in a sentence with 'when'? Show one example with a comma and one without.", "brief": "Looking for: time clause first, comma; main clause first, no comma. Two examples such as When I arrive, I'll call you and I'll call you when I arrive.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "ftc-w1", "q": "Write four sentences about your plans for today with when, after, before and until. Use will only in the main part.", "brief": "Four sentences, each with a different linking word: when, after, before, until. Will or 'll in the main clause only, Present Simple after the linking word, third person with -s, and a comma when the time clause comes first.", "minWords": 16 },
        { "id": "ftc-w2", "q": "Write a short message to a friend about tomorrow: what you'll do when you get home, after you finish your homework, and before you go to bed.", "brief": "At least four sentences with when, after and before. Check will only in the main clause, Present Simple after each linking word, never when I will get home, and a comma after a time clause that comes first.", "minWords": 20 }
      ]
    }
  ],
  "shall-let-s-offers-and-suggestions": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on shall, let's and soft suggestions.", "uz": "shall, let's va yumshoq takliflar bo'yicha olti savol." },
      "tasks": [
        { "id": "shl-c1", "q": "Your bag is heavy. ___ I carry it?", "options": ["Shall", "Let's", "How about", "Why"], "answer": 0 },
        { "id": "shl-c2", "q": "___ have tea in the garden.", "options": ["Let's", "Shall", "How about", "Why don't"], "answer": 0 },
        { "id": "shl-c3", "q": "How about ___ to the cinema tonight?", "options": ["go", "going", "to go", "goes"], "answer": 1 },
        { "id": "shl-c4", "q": "Why don't we ___ at the bus stop?", "options": ["meet", "meeting", "to meet", "meets"], "answer": 0 },
        { "id": "shl-c5", "q": "\"Shall we go to the park?\" — Which reply is right?", "options": ["Yes, let's.", "Yes, I am.", "Yes, he does.", "Yes, I did."], "answer": 0 },
        { "id": "shl-c6", "q": "Which sentence is correct?", "options": ["Shall I to help you?", "Shall I helping you?", "Shall I help you?", "Shall I helps you?"], "answer": 2 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "shl-g1", "q": "The window is closed. ___ I open it?", "accept": ["Shall", "shall"], "hint": "one word, an offer" },
        { "id": "shl-g2", "q": "___ go to the bazaar together.", "accept": ["Let's", "Lets", "Let us", "let's"], "hint": "one word, we together" },
        { "id": "shl-g3", "q": "How about ___ (walk) to school?", "accept": ["walking"], "hint": "verb + -ing" },
        { "id": "shl-g4", "q": "Why ___ we take a taxi?", "accept": ["don't", "dont", "do not"], "hint": "one word" },
        { "id": "shl-g5", "q": "\"Shall I make tea?\" — Yes, ___.", "accept": ["please"], "hint": "one word, a polite yes" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "shl-o1", "q": "Build the offer.", "words": ["carry", "Shall", "bag", "I", "your"], "accept": ["Shall I carry your bag"] },
        { "id": "shl-o2", "q": "Build the suggestion.", "words": ["park", "we", "go", "Shall", "the", "to"], "accept": ["Shall we go to the park"] },
        { "id": "shl-o3", "q": "Build the suggestion.", "words": ["about", "cinema", "How", "the", "going", "to"], "accept": ["How about going to the cinema"] },
        { "id": "shl-o4", "q": "Build the suggestion.", "words": ["stop", "meet", "we", "bus", "Shall", "the", "at"], "accept": ["Shall we meet at the bus stop"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "shl-f1", "q": "Shall I to help you with your bag?", "accept": ["Shall I help you with your bag"], "hint": "no to after shall" },
        { "id": "shl-f2", "q": "Lets go home now.", "accept": ["Let's go home now", "Let us go home now"], "hint": "let's needs an apostrophe" },
        { "id": "shl-f3", "q": "How about go to the park?", "accept": ["How about going to the park"], "hint": "how about + -ing" },
        { "id": "shl-f4", "q": "Why we don't meet at six?", "accept": ["Why don't we meet at six", "Why do not we meet at six"], "hint": "don't comes before we" },
        { "id": "shl-f5", "q": "Shall we plays football after school?", "accept": ["Shall we play football after school"], "hint": "no -s after shall" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each situation to the right offer or suggestion.", "uz": "Har bir vaziyatni to'g'ri taklifga ulang." },
      "tasks": [
        {
          "id": "shl-m1",
          "q": "Which sentence follows the situation?",
          "pairs": [
            ["Your bag is heavy.", "Shall I carry it?"],
            ["The room is hot.", "Shall I open the window?"],
            ["We are free on Sunday.", "Let's go to the bazaar."],
            ["The bus is very slow.", "Why don't we walk?"],
            ["There is a good film tonight.", "How about going to the cinema?"]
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
        { "id": "shl-t1", "q": "Sumkangizni ko'taraymi?", "uz": "Bitta gap.", "brief": "Expected: 'Shall I carry your bag?' An offer, so Shall I plus a plain verb, no to and no -s. Accept Shall I carry it for you?" },
        { "id": "shl-t2", "q": "Bog'ga boraylikmi?", "uz": "Bitta gap.", "brief": "Expected: 'Shall we go to the park?' A suggestion for both of us, so Shall we plus a plain verb. Accept Let's go to the park." },
        { "id": "shl-t3", "q": "Birga choy ichaylik.", "uz": "Bitta gap.", "brief": "Expected: 'Let's have tea together.' Let's with an apostrophe plus a plain verb, not Lets and not Let's to have. Accept Let's drink tea together." },
        { "id": "shl-t4", "q": "Kinoga borsak-chi?", "uz": "Bitta gap.", "brief": "Expected: 'How about going to the cinema?' How about takes verb plus -ing, so going, not go. Accept Why don't we go to the cinema?" }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "shl-e1", "q": "What is the difference between 'Shall I…?' and 'Shall we…?' Give one example of each.", "brief": "Looking for: Shall I means only I do the work, it offers help; Shall we suggests something both of us do together. One correct example of each, such as Shall I carry your bag? and Shall we go to the park?", "minWords": 10 },
        { "id": "shl-e2", "q": "Why is \"How about go to the cinema?\" wrong? Correct it and explain.", "brief": "Looking for: how about takes verb plus -ing, not the plain verb. The corrected sentence 'How about going to the cinema?' should appear.", "minWords": 8 },
        { "id": "shl-e3", "q": "Which verb form comes after 'Let's' and after 'Why don't we'? Show one example of each.", "brief": "Looking for: a plain verb after both, with no to and no -s, and let's is written with an apostrophe. Two examples such as Let's have tea and Why don't we meet at six?", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "shl-w1", "q": "Write four sentences to a friend: two offers with Shall I and two suggestions with Let's or Shall we.", "brief": "Two Shall I sentences where the writer does the work alone, and two Shall we or Let's sentences for something they do together. Check the verb after shall and let's is plain, with no to and no -s, and let's keeps its apostrophe.", "minWords": 16 },
        { "id": "shl-w2", "q": "Write a short dialogue about the weekend: suggest the park, the bazaar and the cinema with Let's, Why don't we and How about, and give a reply to each.", "brief": "At least four lines using Let's, Why don't we and How about. Check how about takes verb plus -ing, why don't we keeps the order Why + don't + we + verb, and each reply is a short one such as Good idea, Yes, let's, or Sorry, I can't.", "minWords": 20 }
      ]
    }
  ],
  "future-questions-and-short-answers": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on future questions and short answers.", "uz": "Kelasi zamon savollari va qisqa javoblar bo'yicha olti savol." },
      "tasks": [
        { "id": "fqa-c1", "q": "Will you call me tonight? — Yes, I ___.", "options": ["will", "am", "do", "call"], "answer": 0 },
        { "id": "fqa-c2", "q": "Are you going to study tonight? — Yes, I ___.", "options": ["will", "am", "do", "going"], "answer": 1 },
        { "id": "fqa-c3", "q": "Will she be late? — No, she ___.", "options": ["isn't", "won't", "doesn't", "aren't"], "answer": 1 },
        { "id": "fqa-c4", "q": "___ you going to travel next week?", "options": ["Will", "Are", "Do", "Shall"], "answer": 1 },
        { "id": "fqa-c5", "q": "Which is correct?", "options": ["What you will do?", "What will you do?", "What will do you?", "What do will you?"], "answer": 1 },
        { "id": "fqa-c6", "q": "A short answer repeats…", "options": ["the main verb", "the helper (will / am / is / are)", "the question word", "nothing"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "fqa-g1", "q": "___ you help me with my homework tomorrow?", "accept": ["Will", "will"], "hint": "one word" },
        { "id": "fqa-g2", "q": "Are you going to call your friend? — Yes, I ___.", "accept": ["am"], "hint": "the helper is be" },
        { "id": "fqa-g3", "q": "Will they win the match? — No, they ___.", "accept": ["won't", "will not"], "hint": "short form" },
        { "id": "fqa-g4", "q": "___ are you going to stay? — In Tashkent.", "accept": ["Where", "where"], "hint": "question word" },
        { "id": "fqa-g5", "q": "Is he going to play football? — No, he ___.", "accept": ["isn't", "is not"], "hint": "one or two words" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "fqa-o1", "q": "Build the question.", "words": ["you", "Will", "the", "come", "party", "to"], "accept": ["Will you come to the party"] },
        { "id": "fqa-o2", "q": "Build the question.", "words": ["study", "going", "you", "Are", "tonight", "to"], "accept": ["Are you going to study tonight"] },
        { "id": "fqa-o3", "q": "Build the question.", "words": ["do", "will", "What", "tomorrow", "you"], "accept": ["What will you do tomorrow"] },
        { "id": "fqa-o4", "q": "Build the question.", "words": ["going", "Where", "stay", "are", "to", "you"], "accept": ["Where are you going to stay"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "fqa-f1", "q": "Will you come tomorrow? Yes, I'll.", "accept": ["Will you come tomorrow? Yes, I will"], "hint": "short answers keep the full will" },
        { "id": "fqa-f2", "q": "Will you to come to the match?", "accept": ["Will you come to the match"], "hint": "no to after will" },
        { "id": "fqa-f3", "q": "Are you going to study tonight? Yes, I will.", "accept": ["Are you going to study tonight? Yes, I am", "Are you going to study tonight? Yes, I'm going to"], "hint": "going to answers with be" },
        { "id": "fqa-f4", "q": "What you will do at the weekend?", "accept": ["What will you do at the weekend"], "hint": "the helper comes before the person" },
        { "id": "fqa-f5", "q": "Are you will travel to Samarkand next week?", "accept": ["Are you going to travel to Samarkand next week", "Will you travel to Samarkand next week"], "hint": "only one helper" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each question to its short answer.", "uz": "Har bir savolni qisqa javobiga ulang." },
      "tasks": [
        {
          "id": "fqa-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            ["Will you help me?", "Yes, I will."],
            ["Will he be late?", "No, he won't."],
            ["Are you going to call?", "Yes, I am."],
            ["Is she going to come?", "No, she isn't."],
            ["Are they going to play?", "Yes, they are."]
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
        { "id": "fqa-t1", "q": "Ertaga menga yordam berasanmi? — Ha, beraman.", "uz": "Bitta gap.", "brief": "Expected: 'Will you help me tomorrow? — Yes, I will.' Will before the person, no to and no -s, and the short answer keeps the full will, never Yes, I'll." },
        { "id": "fqa-t2", "q": "Bugun kechqurun o'qiysanmi? (going to) — Yo'q.", "uz": "Bitta gap.", "brief": "Expected: 'Are you going to study tonight? — No, I'm not.' A going to question starts with Are, and the answer uses be, not will." },
        { "id": "fqa-t3", "q": "Ertaga nima qilasan?", "uz": "Bitta gap.", "brief": "Expected: 'What will you do tomorrow?' Order is question word, helper, person, plain verb. Accept What are you going to do tomorrow?" },
        { "id": "fqa-t4", "q": "Ular o'yinni yutadimi? — Yo'q, yutishmaydi.", "uz": "Bitta gap.", "brief": "Expected: 'Will they win the match? — No, they won't.' Will for the question, won't in the short answer, not aren't and not don't." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "fqa-e1", "q": "How do you answer a 'Will you…?' question and how do you answer an 'Are you going to…?' question? Give one example of each.", "brief": "Looking for: a will question answers with will or won't; a going to question answers with am, is or are because the helper is be. One correct example of each, such as Yes, I will and Yes, I am.", "minWords": 12 },
        { "id": "fqa-e2", "q": "Why is \"Will you come? — Yes, I'll.\" wrong? Correct it and explain.", "brief": "Looking for: a short answer never uses the short form 'll, the full will stays. The corrected answer 'Yes, I will' should appear.", "minWords": 8 },
        { "id": "fqa-e3", "q": "What is the word order in a future question with What or Where? Give one example.", "brief": "Looking for: question word, then the helper will or be, then the person, then the plain verb. One correct example such as What will you do tomorrow? or Where are you going to stay?", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "fqa-w1", "q": "Write four future questions for a friend: two with Will and two with Are you going to. Add a short answer after each one.", "brief": "Two will questions with will or won't answers and two going to questions with am, is or are answers. Check no to and no -s after will, no Yes, I'll, and the helper is repeated instead of the main verb.", "minWords": 16 },
        { "id": "fqa-w2", "q": "Write a short chat with a friend about next weekend: ask what they will do, where they are going to stay, and whether they will come to the football match. Answer every question.", "brief": "At least four lines with a What question, a Where question and one yes/no question. Check the order question word, helper, person, verb, and that each short answer repeats the right helper: will, won't, am, is, are, isn't or aren't.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
