/* Practice for the grammar19 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "subject-and-object-questions": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on subject and object questions.", "uz": "Ega va to'ldiruvchi savollari bo'yicha olti savol." },
      "tasks": [
        { "id": "soq-c1", "q": "___ called you last night?", "options": ["Who", "Who did", "Whom did", "Who does"], "answer": 0 },
        { "id": "soq-c2", "q": "What ___ at school today?", "options": ["did happen", "happened", "happen", "does happen"], "answer": 1 },
        { "id": "soq-c3", "q": "Who ___ you call yesterday?", "options": ["did", "do", "does", "was"], "answer": 0 },
        { "id": "soq-c4", "q": "Who ___ tea? (now)", "options": ["want", "wants", "do want", "is want"], "answer": 1 },
        { "id": "soq-c5", "q": "Which is correct?", "options": ["Who did call you?", "Who called you?", "Who did called you?", "Who call you?"], "answer": 1 },
        { "id": "soq-c6", "q": "Which bus ___ to Samarkand?", "options": ["goes", "does go", "did go", "go"], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "soq-g1", "q": "___ broke the window? (the doer)", "accept": ["Who"], "hint": "question word" },
        { "id": "soq-g2", "q": "What ___ (happen) at the bazaar?", "accept": ["happened"], "hint": "one word" },
        { "id": "soq-g3", "q": "Who ___ you meet at the wedding?", "accept": ["did"], "hint": "one word" },
        { "id": "soq-g4", "q": "Who ___ (live) in this house?", "accept": ["lives"], "hint": "add -s" },
        { "id": "soq-g5", "q": "\"Who helped you?\" — \"My brother ___.\"", "accept": ["did"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the question. Four tasks.", "uz": "So'zlarni bosib savol tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "soq-o1", "q": "Build the question.", "words": ["called", "Who", "you"], "accept": ["Who called you"] },
        { "id": "soq-o2", "q": "Build the question.", "words": ["call", "Who", "you", "did"], "accept": ["Who did you call"] },
        { "id": "soq-o3", "q": "Build the question.", "words": ["school", "happened", "What", "at"], "accept": ["What happened at school"] },
        { "id": "soq-o4", "q": "Build the question.", "words": ["bazaar", "bus", "goes", "Which", "the", "to"], "accept": ["Which bus goes to the bazaar"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole question correctly. Five tasks.", "uz": "Butun savolni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "soq-f1", "q": "Who did call you?", "accept": ["Who called you"], "hint": "the doer takes no did" },
        { "id": "soq-f2", "q": "What did happen at school?", "accept": ["What happened at school"], "hint": "what is the doer here" },
        { "id": "soq-f3", "q": "Who did you called?", "accept": ["Who did you call"], "hint": "did + plain verb" },
        { "id": "soq-f4", "q": "Who want tea?", "accept": ["Who wants tea"], "hint": "who takes -s" },
        { "id": "soq-f5", "q": "Who did broke the window?", "accept": ["Who broke the window"], "hint": "subject question, past verb only" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each question to its natural answer.", "uz": "Har bir savolni tabiiy javobiga ulang." },
      "tasks": [
        {
          "id": "soq-m1",
          "q": "Match the question to the answer.",
          "pairs": [
            ["Who called you?", "Ali did."],
            ["Who wants tea?", "I do."],
            ["What happened?", "Nothing happened."],
            ["Who did you call?", "I called my neighbour."],
            ["Which bus goes to the bazaar?", "Number five does."]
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
        { "id": "soq-t1", "q": "Kecha kechqurun sizga kim qo'ng'iroq qildi?", "uz": "Bitta savol.", "brief": "Expected: 'Who called you last night?' Who is the doer, so there is no did and the verb is called." },
        { "id": "soq-t2", "q": "Bugun maktabda nima bo'ldi?", "uz": "Bitta savol.", "brief": "Expected: 'What happened at school today?' Must be happened with no did. Not What did happen." },
        { "id": "soq-t3", "q": "Kecha siz kimga qo'ng'iroq qildingiz?", "uz": "Bitta savol.", "brief": "Expected: 'Who did you call yesterday?' Object question: did plus you plus the plain verb call, not called." },
        { "id": "soq-t4", "q": "Derazani kim sindirdi?", "uz": "Bitta savol.", "brief": "Expected: 'Who broke the window?' Subject question: broke straight after who, no did." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "soq-e1", "q": "When does a 'who' question need 'did', and when does it not? Give one example of each.", "brief": "Looking for: no did when who is the doer, the subject, as in Who called you; did plus the plain verb when we ask about the object, as in Who did you call. Both examples should appear.", "minWords": 12 },
        { "id": "soq-e2", "q": "Why is \"What did happen?\" wrong? Correct it and explain.", "brief": "Looking for: what is the subject with happen, so there is no did and the verb carries the past. The corrected question 'What happened?' should appear.", "minWords": 8 },
        { "id": "soq-e3", "q": "Why do we say \"Who wants tea?\" and not \"Who want tea?\" Give one more example.", "brief": "Looking for: in the present a subject question works like he or she, so the verb takes -s. One more example such as Who lives here or Who has my phone.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "soq-w1", "q": "Write four questions about your family: two subject questions with no did, and two object questions with did.", "brief": "Four questions. Two subject questions with the verb straight after who or what and no did. Two object questions with did plus a plain verb. Check no did in the subject ones and no past form after did.", "minWords": 16 },
        { "id": "soq-w2", "q": "Something happened at school yesterday. Write five questions to find out who did it, what happened, who they called and which bus they took.", "brief": "Five past questions mixing subject questions such as Who broke it and What happened with object questions such as Who did you call and Which bus did you take. Check did plus plain verb, and no did where the question word is the doer.", "minWords": 20 }
      ]
    }
  ],
  "how-adjective-questions": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on how + adjective.", "uz": "How + sifat bo'yicha olti savol." },
      "tasks": [
        { "id": "hwq-c1", "q": "___ is the bazaar from here?", "options": ["How far", "How long", "How many", "How old"], "answer": 0 },
        { "id": "hwq-c2", "q": "How ___ do you play football? — Twice a week.", "options": ["often", "far", "old", "tall"], "answer": 0 },
        { "id": "hwq-c3", "q": "How ___ money have you got?", "options": ["many", "much", "old", "far"], "answer": 1 },
        { "id": "hwq-c4", "q": "How old ___ your brother?", "options": ["is", "does", "do", "has"], "answer": 0 },
        { "id": "hwq-c5", "q": "How often ___ she call you?", "options": ["is", "does", "do", "are"], "answer": 1 },
        { "id": "hwq-c6", "q": "Which is correct?", "options": ["How far it is?", "How far is it?", "How is far it?", "How it far is?"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "hwq-g1", "q": "How ___ is Samarkand from Tashkent? — About three hundred kilometres.", "accept": ["far"], "hint": "distance" },
        { "id": "hwq-g2", "q": "How ___ is the lesson? — Forty minutes.", "accept": ["long"], "hint": "time" },
        { "id": "hwq-g3", "q": "How ___ students are in your class?", "accept": ["many"], "hint": "you can count them" },
        { "id": "hwq-g4", "q": "How tall ___ you?", "accept": ["are"], "hint": "helper" },
        { "id": "hwq-g5", "q": "How often ___ your brother play football?", "accept": ["does"], "hint": "helper" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the question. Four tasks.", "uz": "So'zlarni bosib savol tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "hwq-o1", "q": "Build the question.", "words": ["far", "the", "How", "bazaar", "is"], "accept": ["How far is the bazaar"] },
        { "id": "hwq-o2", "q": "Build the question.", "words": ["you", "often", "play", "How", "do", "football"], "accept": ["How often do you play football"] },
        { "id": "hwq-o3", "q": "Build the question.", "words": ["your", "How", "sister", "old", "is"], "accept": ["How old is your sister"] },
        { "id": "hwq-o4", "q": "Build the question.", "words": ["take", "How", "it", "long", "does"], "accept": ["How long does it take"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole question correctly. Five tasks.", "uz": "Butun savolni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "hwq-f1", "q": "How far it is?", "accept": ["How far is it"], "hint": "the helper comes before the subject" },
        { "id": "hwq-f2", "q": "How much books do you have?", "accept": ["How many books do you have"], "hint": "books you can count" },
        { "id": "hwq-f3", "q": "How often you play football?", "accept": ["How often do you play football"], "hint": "a normal verb needs do" },
        { "id": "hwq-f4", "q": "How old you are?", "accept": ["How old are you"], "hint": "are before you" },
        { "id": "hwq-f5", "q": "How is far the school?", "accept": ["How far is the school"], "hint": "the adjective goes straight after how" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each question to its natural answer.", "uz": "Har bir savolni tabiiy javobiga ulang." },
      "tasks": [
        {
          "id": "hwq-m1",
          "q": "Match the question to the answer.",
          "pairs": [
            ["How far is it?", "About two kilometres."],
            ["How long is the lesson?", "Forty minutes."],
            ["How often do you go?", "Twice a week."],
            ["How old are you?", "I am sixteen."],
            ["How much is the tea?", "Six thousand som."]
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
        { "id": "hwq-t1", "q": "Bozor bu yerdan qancha uzoqda?", "uz": "Bitta savol.", "brief": "Expected: 'How far is the bazaar from here?' How far first, then is before the subject. Accept market for bozor." },
        { "id": "hwq-t2", "q": "Qanchalik tez-tez futbol o'ynaysiz?", "uz": "Bitta savol.", "brief": "Expected: 'How often do you play football?' How often plus do plus you plus the plain verb play." },
        { "id": "hwq-t3", "q": "Singlingiz necha yoshda?", "uz": "Bitta savol.", "brief": "Expected: 'How old is your sister?' How old plus is before your sister. Not How old your sister is." },
        { "id": "hwq-t4", "q": "Sizda qancha pul bor?", "uz": "Bitta savol.", "brief": "Expected: 'How much money have you got?' Accept How much money do you have. Must be how much with money, not how many." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "hwq-e1", "q": "What is the word order in a how question? Show one example with 'is' and one with 'do'.", "brief": "Looking for: how plus the adjective or adverb, then the helper, then the subject. Two examples such as How far is the school and How often do you go.", "minWords": 12 },
        { "id": "hwq-e2", "q": "When do you use 'how many' and when 'how much'? Give one example of each.", "brief": "Looking for: how many with plural nouns you can count, how much with uncountable words like money, sugar, time. Examples such as how many books and how much money.", "minWords": 10 },
        { "id": "hwq-e3", "q": "Why is \"How often you play football?\" wrong? Correct it and explain.", "brief": "Looking for: a normal verb needs the helper do or does after the how phrase. The corrected question 'How often do you play football?' should appear.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "hwq-w1", "q": "Write four questions for a new classmate: their age, their height, how far their school is, and how often they play football.", "brief": "Four how questions using how old, how tall, how far and how often, each with the right helper: is or are with no verb, do or does with a normal verb. Check that the helper comes before the subject.", "minWords": 16 },
        { "id": "hwq-w2", "q": "Write a short shopping talk at the bazaar: four questions with how and a short answer after each one.", "brief": "At least four how questions, including one with how much for a price and one with how many for a countable noun, each followed by a short natural answer such as Six thousand som or Two. Check the word order and the helper.", "minWords": 20 }
      ]
    }
  ],
  "too-enough": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on too and enough.", "uz": "Too va enough bo'yicha olti savol." },
      "tasks": [
        { "id": "tge-c1", "q": "This tea is ___ hot. I cannot drink it.", "options": ["too", "enough", "too many", "very much"], "answer": 0 },
        { "id": "tge-c2", "q": "He is sixteen — he is old ___ to work.", "options": ["too", "enough", "much", "many"], "answer": 1 },
        { "id": "tge-c3", "q": "I haven't got ___ money.", "options": ["enough", "too", "many", "much enough"], "answer": 0 },
        { "id": "tge-c4", "q": "There are too ___ cars in the street.", "options": ["much", "many", "enough", "very"], "answer": 1 },
        { "id": "tge-c5", "q": "Which is correct?", "options": ["It's enough warm.", "It's warm enough.", "It's warm the enough.", "It's enough warmly."], "answer": 1 },
        { "id": "tge-c6", "q": "There is too ___ salt in the soup.", "options": ["many", "much", "enough", "more"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "tge-g1", "q": "This bag is ___ heavy. I cannot carry it.", "accept": ["too"], "hint": "one word" },
        { "id": "tge-g2", "q": "She isn't old ___ to drive.", "accept": ["enough"], "hint": "after the adjective" },
        { "id": "tge-g3", "q": "We haven't got ___ chairs for ten people.", "accept": ["enough"], "hint": "before the noun" },
        { "id": "tge-g4", "q": "There are too ___ people on the bus.", "accept": ["many"], "hint": "you can count them" },
        { "id": "tge-g5", "q": "There is too ___ sugar in my tea.", "accept": ["much"], "hint": "you cannot count it" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "tge-o1", "q": "Build the sentence.", "words": ["hot", "tea", "This", "too", "is"], "accept": ["This tea is too hot"] },
        { "id": "tge-o2", "q": "Build the sentence.", "words": ["work", "enough", "He", "to", "old", "is"], "accept": ["He is old enough to work"] },
        { "id": "tge-o3", "q": "Build the negative sentence.", "words": ["money", "have", "enough", "not", "We", "do"], "accept": ["We do not have enough money"] },
        { "id": "tge-o4", "q": "Build the sentence.", "words": ["people", "are", "too", "There", "many", "here"], "accept": ["There are too many people here"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "tge-f1", "q": "It's enough hot.", "accept": ["It's hot enough", "It is hot enough"], "hint": "enough goes after the adjective" },
        { "id": "tge-f2", "q": "I have money enough.", "accept": ["I have enough money"], "hint": "enough goes before the noun" },
        { "id": "tge-f3", "q": "There is too much cars in the street.", "accept": ["There are too many cars in the street"], "hint": "cars you can count" },
        { "id": "tge-f4", "q": "This tea is too much hot.", "accept": ["This tea is too hot"], "hint": "just too before an adjective" },
        { "id": "tge-f5", "q": "She isn't enough tall.", "accept": ["She isn't tall enough", "She is not tall enough"], "hint": "the adjective comes first" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each phrase to what it means.", "uz": "Har bir iborani ma'nosiga ulang." },
      "tasks": [
        {
          "id": "tge-m1",
          "q": "Match the phrase to its meaning.",
          "pairs": [
            ["The tea is too hot.", "I cannot drink it."],
            ["He is old enough.", "He can work."],
            ["I have enough money.", "I can buy it."],
            ["There are too many people.", "There are no free seats."],
            ["The room isn't warm enough.", "I need a jacket."]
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
        { "id": "tge-t1", "q": "Bu choy juda issiq, men icholmayman.", "uz": "Bitta gap.", "brief": "Expected: 'This tea is too hot. I can't drink it.' too before the adjective, not too much hot." },
        { "id": "tge-t2", "q": "U ishlash uchun yetarlicha katta.", "uz": "Bitta gap.", "brief": "Expected: 'He is old enough to work.' enough after the adjective old, then to plus the plain verb." },
        { "id": "tge-t3", "q": "Bizda yetarli pul yo'q.", "uz": "Bitta gap.", "brief": "Expected: 'We haven't got enough money.' Accept We do not have enough money. enough must come before the noun money." },
        { "id": "tge-t4", "q": "Avtobusda juda ko'p odam bor.", "uz": "Bitta gap.", "brief": "Expected: 'There are too many people on the bus.' people is plural, so too many with are, not too much." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "tge-e1", "q": "Where does 'enough' stand with an adjective, and where with a noun? Give one example of each.", "brief": "Looking for: after the adjective, as in warm enough or old enough, but before the noun, as in enough money or enough chairs. Both examples should appear.", "minWords": 10 },
        { "id": "tge-e2", "q": "What is the difference between \"The tea is too hot\" and \"The tea is hot enough\"?", "brief": "Looking for: too means more than we want, so it is a problem; enough means as much as we need, so it is fine. The two meanings should be clearly separated.", "minWords": 10 },
        { "id": "tge-e3", "q": "Why is \"There is too much cars\" wrong? Correct it and explain.", "brief": "Looking for: cars are countable and plural, so it is too many with are. The corrected sentence 'There are too many cars' should appear.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "tge-w1", "q": "Write four sentences about your day: your tea, your bag, your money and your time. Use too, enough, too much and too many — one in each.", "brief": "Four sentences, one with too plus an adjective, one with an adjective plus enough, one with enough plus a noun, one with too much or too many. Check the position of enough and the choice between much and many.", "minWords": 16 },
        { "id": "tge-w2", "q": "You went to the bazaar in Tashkent and came home with nothing. Write a short note with at least four reasons, using too and enough.", "brief": "At least four sentences with too plus an adjective such as too expensive or too heavy, at least one not plus adjective plus enough, and at least one enough plus a noun such as enough money or enough time. Check that too comes before the adjective and enough before the noun.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
