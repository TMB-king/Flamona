/* Practice for the grammar18 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "must-have-to-don-t-have-to": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on must, have to and don't have to.", "uz": "must, have to va don't have to bo'yicha olti savol." },
      "tasks": [
        { "id": "mht-c1", "q": "I ___ call my grandmother tonight. I promised.", "options": ["must", "must to", "musts", "am must"], "answer": 0 },
        { "id": "mht-c2", "q": "She ___ wear a uniform at school.", "options": ["have to", "has to", "must to", "having to"], "answer": 1 },
        { "id": "mht-c3", "q": "Yesterday we ___ wait an hour for the bus.", "options": ["must", "have to", "had to", "musts"], "answer": 2 },
        { "id": "mht-c4", "q": "The museum is free today. You ___ pay.", "options": ["must", "have to", "don't have to", "has to"], "answer": 2 },
        { "id": "mht-c5", "q": "___ you have to work on Saturday?", "options": ["Do", "Are", "Must do", "Have"], "answer": 0 },
        { "id": "mht-c6", "q": "Which is correct?", "options": ["I must to finish my homework.", "I must finish my homework.", "I must finishing my homework.", "I musts finish my homework."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "mht-g1", "q": "She ___ to get up at six every day.", "accept": ["has"], "hint": "one word" },
        { "id": "mht-g2", "q": "Last week I ___ to take the bus to school.", "accept": ["had"], "hint": "one word" },
        { "id": "mht-g3", "q": "It's Sunday. We ___ have to get up early.", "accept": ["don't", "do not"], "hint": "negative form" },
        { "id": "mht-g4", "q": "___ he have to wear a uniform?", "accept": ["Does"], "hint": "one word" },
        { "id": "mht-g5", "q": "I must ___ (call) my mother tonight.", "accept": ["call"], "hint": "plain verb" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "mht-o1", "q": "Build the sentence.", "words": ["must", "I", "mother", "call", "my"], "accept": ["I must call my mother"] },
        { "id": "mht-o2", "q": "Build the sentence.", "words": ["uniform", "has", "She", "a", "wear", "to"], "accept": ["She has to wear a uniform"] },
        { "id": "mht-o3", "q": "Build the negative sentence.", "words": ["have", "not", "We", "to", "do", "pay"], "accept": ["We do not have to pay"] },
        { "id": "mht-o4", "q": "Build the question.", "words": ["you", "Do", "have", "work", "to", "today"], "accept": ["Do you have to work today"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "mht-f1", "q": "I must to go now.", "accept": ["I must go now"], "hint": "no to after must" },
        { "id": "mht-f2", "q": "She have to work on Saturday.", "accept": ["She has to work on Saturday"], "hint": "she → has to" },
        { "id": "mht-f3", "q": "I must go to the doctor yesterday.", "accept": ["I had to go to the doctor yesterday"], "hint": "the past is had to" },
        { "id": "mht-f4", "q": "Do you must go?", "accept": ["Do you have to go", "Must you go"], "hint": "never do with must" },
        { "id": "mht-f5", "q": "He don't have to work today.", "accept": ["He doesn't have to work today", "He does not have to work today"], "hint": "he → doesn't have to" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each situation to the right form.", "uz": "Har bir vaziyatni to'g'ri shaklga ulang." },
      "tasks": [
        {
          "id": "mht-m1",
          "q": "Which form does the situation want?",
          "pairs": [
            ["my own strong feeling", "must"],
            ["an outside rule, for he / she", "has to"],
            ["not necessary at all", "don't have to"],
            ["the past, for everybody", "had to"],
            ["a question with you", "Do you have to…?"]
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
        { "id": "mht-t1", "q": "Bugun kechqurun buvimga qo'ng'iroq qilishim kerak.", "uz": "Bitta gap.", "brief": "Expected: 'I must call my grandmother tonight.' must plus the plain verb call, with no to after must. Accept I have to call as a weaker answer." },
        { "id": "mht-t2", "q": "U (qiz) maktabda forma kiyishi shart.", "uz": "Bitta gap.", "brief": "Expected: 'She has to wear a uniform at school.' Must be has to, not have to and not must to." },
        { "id": "mht-t3", "q": "Kecha bir soat kutishimizga to'g'ri keldi.", "uz": "Bitta gap.", "brief": "Expected: 'We had to wait an hour yesterday.' The past of must and have to is had to. Accept Yesterday we had to wait an hour." },
        { "id": "mht-t4", "q": "Bugun yakshanba. Erta turishimiz shart emas.", "uz": "Bitta gap.", "brief": "Expected: \"It's Sunday. We don't have to get up early.\" Not necessary, so don't have to; not mustn't. Accept we do not have to." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "mht-e1", "q": "What is the difference between 'must' and 'have to'? Give one example of each.", "brief": "Looking for: must is my own rule, my own strong feeling; have to is somebody else's rule, a teacher, a boss or a law. Two correct examples such as I must call my mother and We have to wear a uniform.", "minWords": 12 },
        { "id": "mht-e2", "q": "Why is \"She have to work on Saturday\" wrong? Correct it and explain.", "brief": "Looking for: he, she and it take has to, because have to changes like a normal verb. The corrected sentence 'She has to work on Saturday' should appear.", "minWords": 8 },
        { "id": "mht-e3", "q": "How do you say 'must' in the past? Give one example.", "brief": "Looking for: in the past both must and have to become had to for every person. One example such as Yesterday I had to take the bus.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "mht-w1", "q": "Write four sentences about the rules at your school or at home. Use must, have to, has to and don't have to — one in each sentence.", "brief": "Four sentences, each with a different form: must for the writer's own rule, have to and has to for an outside rule, don't have to for what is not necessary. Check no to after must and has to for he, she, it.", "minWords": 16 },
        { "id": "mht-w2", "q": "Write a short note about yesterday: three things you had to do and one thing you didn't have to do.", "brief": "At least four sentences. Three with had to for the past and one with didn't have to. Check had to for every person and the plain verb after had to.", "minWords": 20 }
      ]
    }
  ],
  "mustn-t-vs-don-t-have-to": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Forbidden or not necessary? Six questions.", "uz": "Taqiqmi yoki shart emasmi? Olti savol." },
      "tasks": [
        { "id": "mvd-c1", "q": "The water is deep and dangerous. You ___ swim here.", "options": ["mustn't", "don't have to", "doesn't have to", "didn't have to"], "answer": 0 },
        { "id": "mvd-c2", "q": "The bus is free for students. She ___ pay.", "options": ["mustn't", "doesn't have to", "don't have to", "must not"], "answer": 1 },
        { "id": "mvd-c3", "q": "\"You don't have to come\" means…", "options": ["Please stay away.", "It is not necessary, but you can come.", "You are not allowed to come.", "You must come."], "answer": 1 },
        { "id": "mvd-c4", "q": "In the exam you ___ use your phone.", "options": ["don't have to", "mustn't", "doesn't have to", "didn't have to"], "answer": 1 },
        { "id": "mvd-c5", "q": "We have a whole hour. We ___ hurry.", "options": ["mustn't", "must", "don't have to", "has to"], "answer": 2 },
        { "id": "mvd-c6", "q": "Which is correct?", "options": ["You mustn't to be late.", "You mustn't be late.", "You not must be late.", "You don't must be late."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "mvd-g1", "q": "A sign says NO SMOKING. You ___ smoke here.", "accept": ["mustn't", "must not"], "hint": "forbidden" },
        { "id": "mvd-g2", "q": "The museum is free. You ___ have to buy a ticket.", "accept": ["don't", "do not"], "hint": "not necessary" },
        { "id": "mvd-g3", "q": "He is free on Sunday. He ___ have to work.", "accept": ["doesn't", "does not"], "hint": "he → one word" },
        { "id": "mvd-g4", "q": "Last week the bus was free, so we ___ have to pay.", "accept": ["didn't", "did not"], "hint": "the past" },
        { "id": "mvd-g5", "q": "Children ___ play near the road. It is dangerous.", "accept": ["mustn't", "must not"], "hint": "forbidden" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "mvd-o1", "q": "Build the forbidding sentence.", "words": ["must", "the", "not", "You", "touch", "fire"], "accept": ["You must not touch the fire"] },
        { "id": "mvd-o2", "q": "Build the free choice sentence.", "words": ["have", "hurry", "do", "not", "We", "to"], "accept": ["We do not have to hurry"] },
        { "id": "mvd-o3", "q": "Build the free choice sentence.", "words": ["not", "She", "have", "does", "pay", "to"], "accept": ["She does not have to pay"] },
        { "id": "mvd-o4", "q": "Build the forbidding sentence.", "words": ["late", "must", "be", "not", "You", "for", "exam", "the"], "accept": ["You must not be late for the exam"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "mvd-f1", "q": "The museum is free. You mustn't buy a ticket.", "accept": ["The museum is free. You don't have to buy a ticket", "The museum is free. You do not have to buy a ticket"], "hint": "buying is not forbidden, only not necessary" },
        { "id": "mvd-f2", "q": "You mustn't to be late.", "accept": ["You mustn't be late", "You must not be late"], "hint": "no to after mustn't" },
        { "id": "mvd-f3", "q": "He don't have to work today.", "accept": ["He doesn't have to work today", "He does not have to work today"], "hint": "he → doesn't have to" },
        { "id": "mvd-f4", "q": "You are busy today. You mustn't come to my party.", "accept": ["You are busy today. You don't have to come to my party", "You are busy today. You do not have to come to my party"], "hint": "you are being kind, not forbidding" },
        { "id": "mvd-f5", "q": "Last Sunday the museum was free, so we mustn't pay.", "accept": ["Last Sunday the museum was free, so we didn't have to pay", "Last Sunday the museum was free, so we did not have to pay"], "hint": "the past + not necessary" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each situation to what you say.", "uz": "Har bir vaziyatni aytiladigan gapga ulang." },
      "tasks": [
        {
          "id": "mvd-m1",
          "q": "Forbidden or not necessary?",
          "pairs": [
            ["A sign says NO PHOTOS.", "You mustn't take photos."],
            ["The museum is free today.", "You don't have to buy a ticket."],
            ["He has no work on Sunday.", "He doesn't have to get up early."],
            ["The water is deep and dangerous.", "You mustn't swim here."],
            ["Last week the bus was free.", "We didn't have to pay."]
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
        { "id": "mvd-t1", "q": "Kasalxonada chekish mumkin emas.", "uz": "Bitta gap.", "brief": "Expected: \"You mustn't smoke in the hospital.\" Forbidden, so mustn't or must not — never don't have to. No to after mustn't." },
        { "id": "mvd-t2", "q": "Muzey bepul. Chipta sotib olishingiz shart emas.", "uz": "Bitta gap.", "brief": "Expected: \"The museum is free. You don't have to buy a ticket.\" Not necessary, so don't have to — mustn't would be wrong here." },
        { "id": "mvd-t3", "q": "U (o'g'il) yakshanba kuni ishlashi shart emas.", "uz": "Bitta gap.", "brief": "Expected: \"He doesn't have to work on Sunday.\" he → doesn't have to, not don't have to and not mustn't." },
        { "id": "mvd-t4", "q": "Imtihonga kechikish mumkin emas.", "uz": "Bitta gap.", "brief": "Expected: \"You mustn't be late for the exam.\" Forbidden, so mustn't or must not plus the plain verb be." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "mvd-e1", "q": "What is the difference between 'mustn't' and 'don't have to'? Give one example of each.", "brief": "Looking for: mustn't means it is forbidden, do not do it; don't have to means it is not necessary, your free choice. Two clear examples such as You mustn't smoke here and You don't have to pay.", "minWords": 12 },
        { "id": "mvd-e2", "q": "The museum is free. Why is \"You mustn't buy a ticket\" wrong? Correct it and explain.", "brief": "Looking for: buying a ticket is not forbidden, it is simply not necessary, so the sentence needs don't have to. The corrected sentence \"You don't have to buy a ticket\" should appear.", "minWords": 10 },
        { "id": "mvd-e3", "q": "How do 'mustn't' and 'don't have to' change for he and she? Give one example of each.", "brief": "Looking for: mustn't never changes, no -s and no to; have to becomes doesn't have to. Examples such as He mustn't shout and She doesn't have to work.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "mvd-w1", "q": "Write four sentences about your school or a museum: two things people mustn't do and two things they don't have to do.", "brief": "Four sentences. Two with mustn't for things that are forbidden or dangerous, two with don't have to for things that are simply not necessary. Check the meanings are not swapped and there is no to after mustn't.", "minWords": 16 },
        { "id": "mvd-w2", "q": "A friend from Samarkand is coming to stay at your home in Tashkent. Write a short note: two things he mustn't do and two things he doesn't have to do.", "brief": "At least four sentences with he. Two with mustn't for real rules, two with doesn't have to for free choice, such as He doesn't have to bring food. Check doesn't have to, not don't have to.", "minWords": 20 }
      ]
    }
  ],
  "should-shouldn-t-advice": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on should and shouldn't.", "uz": "should va shouldn't bo'yicha olti savol." },
      "tasks": [
        { "id": "shd-c1", "q": "You look tired. You ___ go to bed.", "options": ["should", "should to", "shoulds", "are should"], "answer": 0 },
        { "id": "shd-c2", "q": "He ___ eat so much sugar.", "options": ["shouldn't", "don't should", "shouldn't to", "not should"], "answer": 0 },
        { "id": "shd-c3", "q": "___ I take an umbrella?", "options": ["Do", "Should", "Am", "Does"], "answer": 1 },
        { "id": "shd-c4", "q": "\"You shouldn't be late\" means…", "options": ["it is against the law", "it is not a good idea", "it is impossible", "it is necessary"], "answer": 1 },
        { "id": "shd-c5", "q": "She feels ill. She ___ see a doctor.", "options": ["shoulds", "should", "should to", "is should"], "answer": 1 },
        { "id": "shd-c6", "q": "What is the negative of \"I think you should go\"?", "options": ["I think you shouldn't to go.", "I don't think you should go.", "I think don't you should go.", "I not think you should go."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "shd-g1", "q": "You have a headache. You ___ drink some water.", "accept": ["should"], "hint": "one word" },
        { "id": "shd-g2", "q": "You are ill. You ___ go to work today.", "accept": ["shouldn't", "should not"], "hint": "negative form" },
        { "id": "shd-g3", "q": "___ I call the doctor?", "accept": ["Should"], "hint": "one word" },
        { "id": "shd-g4", "q": "I think you ___ rest for an hour.", "accept": ["should"], "hint": "one word" },
        { "id": "shd-g5", "q": "You should ___ (drink) more water.", "accept": ["drink"], "hint": "plain verb" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "shd-o1", "q": "Build the advice.", "words": ["should", "water", "You", "more", "drink"], "accept": ["You should drink more water"] },
        { "id": "shd-o2", "q": "Build the negative advice.", "words": ["sugar", "should", "much", "He", "so", "not", "eat"], "accept": ["He should not eat so much sugar"] },
        { "id": "shd-o3", "q": "Build the question.", "words": ["I", "the", "Should", "doctor", "call"], "accept": ["Should I call the doctor"] },
        { "id": "shd-o4", "q": "Build the soft advice.", "words": ["think", "should", "rest", "you", "I"], "accept": ["I think you should rest"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "shd-f1", "q": "You should to rest.", "accept": ["You should rest"], "hint": "no to after should" },
        { "id": "shd-f2", "q": "He shoulds study more.", "accept": ["He should study more"], "hint": "should never takes -s" },
        { "id": "shd-f3", "q": "Do I should call him?", "accept": ["Should I call him"], "hint": "questions start with Should" },
        { "id": "shd-f4", "q": "You don't should go to work.", "accept": ["You shouldn't go to work", "You should not go to work"], "hint": "the negative is shouldn't" },
        { "id": "shd-f5", "q": "She should sees a doctor.", "accept": ["She should see a doctor"], "hint": "plain verb after should" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each problem with good advice.", "uz": "Har bir muammoni yaxshi maslahatga ulang." },
      "tasks": [
        {
          "id": "shd-m1",
          "q": "Problem → advice.",
          "pairs": [
            ["I'm tired.", "You should go to bed early."],
            ["I have a headache.", "You should drink some water."],
            ["I want to pass the exam.", "You should study every day."],
            ["It's raining.", "You should take an umbrella."],
            ["I can't sleep at night.", "You shouldn't drink coffee in the evening."]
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
        { "id": "shd-t1", "q": "Ko'proq suv ichishingiz kerak.", "uz": "Bitta gap.", "brief": "Expected: 'You should drink more water.' should plus the plain verb drink, with no to after should." },
        { "id": "shd-t2", "q": "U (o'g'il) bunchalik ko'p shakar yemasligi kerak.", "uz": "Bitta gap.", "brief": "Expected: \"He shouldn't eat so much sugar.\" Accept He should not eat. No -s on should and no to after it." },
        { "id": "shd-t3", "q": "Shifokorni chaqiraymi?", "uz": "Bitta savol.", "brief": "Expected: 'Should I call the doctor?' The question starts with Should, not with Do. No to after Should." },
        { "id": "shd-t4", "q": "Menimcha, o'qituvchingizga qo'ng'iroq qilishingiz kerak.", "uz": "Bitta gap.", "brief": "Expected: 'I think you should call your teacher.' The soft form I think you should plus the plain verb call." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "shd-e1", "q": "What does 'should' mean, and what comes after it? Give one example.", "brief": "Looking for: should says what is a good idea, it is advice or an opinion, not a law; after should comes the plain verb with no to and no -s. One example such as You should go to bed early.", "minWords": 8 },
        { "id": "shd-e2", "q": "Why is \"Do I should call him?\" wrong? Correct it and explain.", "brief": "Looking for: advice questions put should first and never use do. The corrected question 'Should I call him?' should appear.", "minWords": 8 },
        { "id": "shd-e3", "q": "What is the difference between \"You shouldn't smoke\" and \"You mustn't smoke\"?", "brief": "Looking for: shouldn't is advice, a bad idea, my opinion; mustn't is a rule, it is forbidden. The two sentences should be compared clearly.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "shd-w1", "q": "Your friend sleeps badly and is tired every morning. Write four pieces of advice: two with should and two with shouldn't.", "brief": "Four advice sentences, two positive with should and two negative with shouldn't. Check the plain verb after should, no -s and no to, and that the advice fits the problem.", "minWords": 16 },
        { "id": "shd-w2", "q": "Write a short note to a friend who wants to learn English. Give three pieces of advice, and start one of them with 'I think you should'.", "brief": "At least three should or shouldn't sentences about learning English, one of them beginning I think you should. Check no to after should and no -s on should.", "minWords": 20 }
      ]
    }
  ],
  "could-may-might-possibility": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on could, may and might.", "uz": "could, may va might bo'yicha olti savol." },
      "tasks": [
        { "id": "cmm-c1", "q": "Take an umbrella. It ___ rain this evening.", "options": ["might", "mights", "might to", "is might"], "answer": 0 },
        { "id": "cmm-c2", "q": "Where is Ali? He ___ be at the bazaar.", "options": ["could", "coulds", "could to", "is could"], "answer": 0 },
        { "id": "cmm-c3", "q": "She ___ come tonight. She is very busy.", "options": ["doesn't might", "might not", "not might", "might don't"], "answer": 1 },
        { "id": "cmm-c4", "q": "\"He may be at home\" means…", "options": ["he is at home, one hundred per cent", "maybe he is at home", "he was at home", "he must go home"], "answer": 1 },
        { "id": "cmm-c5", "q": "___ you think it will snow tomorrow?", "options": ["Might", "Do", "May", "Could"], "answer": 1 },
        { "id": "cmm-c6", "q": "Which is correct?", "options": ["It might rains.", "It might rain.", "It might to rain.", "It mights rain."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "cmm-g1", "q": "Look at the sky. It ___ rain this evening.", "accept": ["might", "may", "could"], "hint": "one word" },
        { "id": "cmm-g2", "q": "He is not at school. He ___ be at home.", "accept": ["might", "may", "could"], "hint": "one word" },
        { "id": "cmm-g3", "q": "She ___ not come tonight. She is busy.", "accept": ["might", "may"], "hint": "one word" },
        { "id": "cmm-g4", "q": "It might ___ (be) cold tomorrow.", "accept": ["be"], "hint": "plain verb" },
        { "id": "cmm-g5", "q": "___ he is at home. = He might be at home.", "accept": ["Maybe", "Perhaps"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "cmm-o1", "q": "Build the sentence.", "words": ["rain", "might", "tomorrow", "It"], "accept": ["It might rain tomorrow"] },
        { "id": "cmm-o2", "q": "Build the sentence.", "words": ["home", "may", "at", "He", "be"], "accept": ["He may be at home"] },
        { "id": "cmm-o3", "q": "Build the sentence.", "words": ["late", "could", "be", "She"], "accept": ["She could be late"] },
        { "id": "cmm-o4", "q": "Build the negative sentence.", "words": ["come", "not", "They", "might", "today"], "accept": ["They might not come today"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "cmm-f1", "q": "It might to rain.", "accept": ["It might rain"], "hint": "no to after might" },
        { "id": "cmm-f2", "q": "She mights come tonight.", "accept": ["She might come tonight"], "hint": "modals never take -s" },
        { "id": "cmm-f3", "q": "He doesn't might come.", "accept": ["He might not come", "He may not come"], "hint": "the negative is might not" },
        { "id": "cmm-f4", "q": "Maybe he can be at home.", "accept": ["Maybe he is at home", "He might be at home", "He may be at home", "He could be at home"], "hint": "for maybe use might, may or could" },
        { "id": "cmm-f5", "q": "It might rains this evening.", "accept": ["It might rain this evening"], "hint": "plain verb after might" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each sentence to what it tells you.", "uz": "Har bir gapni u aytayotgan ma'noga ulang." },
      "tasks": [
        {
          "id": "cmm-m1",
          "q": "What does each sentence tell you?",
          "pairs": [
            ["It might rain this evening.", "Maybe it will rain."],
            ["He may not be at home.", "Maybe he is not at home."],
            ["She could be on the bus.", "It is possible she is on the bus."],
            ["Tashkent is in Uzbekistan.", "This is sure, not maybe."],
            ["Do you think it will rain?", "This is how we ask about maybe."]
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
        { "id": "cmm-t1", "q": "Soyabon oling. Kechqurun yomg'ir yog'ishi mumkin.", "uz": "Bitta gap.", "brief": "Expected: 'Take an umbrella. It might rain this evening.' Accept may or could for might. The verb after it is the plain rain, with no to and no -s." },
        { "id": "cmm-t2", "q": "Ali qayerda? U bozorda bo'lishi mumkin.", "uz": "Bitta gap.", "brief": "Expected: 'Where is Ali? He could be at the bazaar.' Accept might be or may be. Here could means maybe, not the past. Accept market for bazaar." },
        { "id": "cmm-t3", "q": "U (qiz) bugun kechqurun kelmasligi mumkin.", "uz": "Bitta gap.", "brief": "Expected: 'She might not come tonight.' Accept may not come. Never doesn't might or might don't." },
        { "id": "cmm-t4", "q": "Bugun avtobus kechikishi mumkin.", "uz": "Bitta gap.", "brief": "Expected: 'The bus may be late today.' Accept might be late. Keep be after the modal and no -s on may." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "cmm-e1", "q": "What do 'might', 'may' and 'could' mean in \"It might rain\"? Give one example of your own.", "brief": "Looking for: all three mean maybe, the speaker is not sure; may is a little more formal and here could is not the past. One correct example with a plain verb after the modal.", "minWords": 8 },
        { "id": "cmm-e2", "q": "Why is \"He doesn't might come\" wrong? Correct it and explain.", "brief": "Looking for: modals make the negative with not, so it is might not or may not, never with don't or doesn't. The corrected sentence 'He might not come' should appear.", "minWords": 8 },
        { "id": "cmm-e3", "q": "You are not sure it will rain. How do you ask another person? Show the question and explain why we do not ask with 'Might…?'.", "brief": "Looking for: we ask with Do you think…? for a possibility, not with might. The question 'Do you think it will rain?' should appear.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "cmm-w1", "q": "Write four sentences about tomorrow: things that are possible, not sure. Use might, may, could and might not — one in each sentence.", "brief": "Four sentences of possibility, each with a different modal and a plain verb after it. Check no to, no -s and the negative made with not, not with don't.", "minWords": 16 },
        { "id": "cmm-w2", "q": "You cannot find your keys and your friend is late. Write four guesses: two about the keys and two about your friend. Use might, may or could in each.", "brief": "At least four guesses with might, may or could plus a plain verb, often be. Check no -s on the modal, no to after it, and might not or may not for a negative guess.", "minWords": 20 }
      ]
    }
  ],
  "requests-offers-and-permission": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on requests, offers and permission.", "uz": "Iltimos, taklif va ruxsat bo'yicha olti savol." },
      "tasks": [
        { "id": "rop-c1", "q": "___ you open the window, please?", "options": ["Could", "Do", "Am", "Is"], "answer": 0 },
        { "id": "rop-c2", "q": "___ I use your phone?", "options": ["May", "Do", "Am", "Shall"], "answer": 0 },
        { "id": "rop-c3", "q": "___ you like some tea?", "options": ["Would", "Could", "May", "Shall"], "answer": 0 },
        { "id": "rop-c4", "q": "Your mother is carrying heavy bags. ___ I help her?", "options": ["Shall", "Would", "Do", "Am"], "answer": 0 },
        { "id": "rop-c5", "q": "\"Could you wait a minute?\" — \"___\"", "options": ["Of course.", "No, I don't.", "Yes, I am.", "I did."], "answer": 0 },
        { "id": "rop-c6", "q": "Which is correct?", "options": ["Can you to help me?", "Can you help me?", "Can you helping me?", "Can you helps me?"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "rop-g1", "q": "___ you pass the salt, please?", "accept": ["Could", "Can", "Would"], "hint": "a polite request" },
        { "id": "rop-g2", "q": "___ I sit here?", "accept": ["May", "Can", "Could"], "hint": "asking permission" },
        { "id": "rop-g3", "q": "___ you like some tea?", "accept": ["Would"], "hint": "one word" },
        { "id": "rop-g4", "q": "Your bag is heavy. ___ I carry it?", "accept": ["Shall", "Can"], "hint": "offering help" },
        { "id": "rop-g5", "q": "\"Would you like some cake?\" — \"Yes, ___.\"", "accept": ["please"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "rop-o1", "q": "Build the request.", "words": ["you", "the", "Could", "window", "open"], "accept": ["Could you open the window"] },
        { "id": "rop-o2", "q": "Build the permission question.", "words": ["here", "May", "sit", "I"], "accept": ["May I sit here"] },
        { "id": "rop-o3", "q": "Build the offer.", "words": ["some", "like", "you", "tea", "Would"], "accept": ["Would you like some tea"] },
        { "id": "rop-o4", "q": "Build the offer of help.", "words": ["your", "carry", "I", "bag", "Shall"], "accept": ["Shall I carry your bag"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "rop-f1", "q": "Can you to help me?", "accept": ["Can you help me", "Could you help me"], "hint": "no to after can" },
        { "id": "rop-f2", "q": "You offer tea to a guest: \"Do you like some tea?\"", "accept": ["Would you like some tea"], "hint": "an offer starts with Would you like" },
        { "id": "rop-f3", "q": "Please you help me.", "accept": ["Could you help me, please", "Could you help me please", "Can you help me, please", "Can you help me please"], "hint": "start with Could you, please at the end" },
        { "id": "rop-f4", "q": "Shall I helping you?", "accept": ["Shall I help you"], "hint": "plain verb after shall" },
        { "id": "rop-f5", "q": "May I to come in?", "accept": ["May I come in"], "hint": "no to after may" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each situation to what you say.", "uz": "Har bir vaziyatni aytiladigan gapga ulang." },
      "tasks": [
        {
          "id": "rop-m1",
          "q": "What do you say?",
          "pairs": [
            ["You want your friend to open the window.", "Could you open the window, please?"],
            ["You want to use his phone.", "May I use your phone?"],
            ["Your guest looks thirsty.", "Would you like some tea?"],
            ["Your mother is carrying heavy bags.", "Shall I help you?"],
            ["You cannot help, and you want to be kind.", "I'm afraid I can't."]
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
        { "id": "rop-t1", "q": "Derazani ochib bera olasizmi?", "uz": "Bitta savol.", "brief": "Expected: 'Could you open the window, please?' A request to another person, so Could you or Can you plus the plain verb open. please at the end is good." },
        { "id": "rop-t2", "q": "Telefoningizdan foydalansam bo'ladimi?", "uz": "Bitta savol.", "brief": "Expected: 'May I use your phone?' Permission for yourself, so May I or Can I, never Can you. No to after may." },
        { "id": "rop-t3", "q": "Choy ichasizmi? (mehmonga taklif)", "uz": "Bitta savol.", "brief": "Expected: 'Would you like some tea?' An offer, so Would you like, not Do you like." },
        { "id": "rop-t4", "q": "Sumkangizni ko'taraymi?", "uz": "Bitta savol.", "brief": "Expected: 'Shall I carry your bag?' An offer of help with Shall I plus the plain verb carry. Accept Can I carry your bag?" }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "rop-e1", "q": "What is the difference between \"Can you…?\" and \"Can I…?\" Give one example of each.", "brief": "Looking for: Can you…? asks another person to do something, a request; Can I…? asks permission for yourself. Two examples such as Can you help me? and Can I sit here?", "minWords": 10 },
        { "id": "rop-e2", "q": "A guest is thirsty. Why is \"Do you like some tea?\" wrong here? Correct it and explain.", "brief": "Looking for: Do you like…? asks about taste in general, while an offer needs Would you like…? The corrected question 'Would you like some tea?' should appear.", "minWords": 10 },
        { "id": "rop-e3", "q": "How do you say no politely when somebody asks you for help? Give one example.", "brief": "Looking for: a soft no such as I'm afraid I can't or Sorry, I can't, instead of a plain No. One example sentence should appear.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "rop-w1", "q": "A guest comes to your home. Write four polite sentences: one request, one question for permission, one offer with Would you like, and one offer with Shall I.", "brief": "Four sentences: Could you or Can you for the request, May I or Can I for permission, Would you like plus a noun for the offer, and Shall I plus a plain verb for the offer of help. Check no to after the modal.", "minWords": 16 },
        { "id": "rop-w2", "q": "Write a short dialogue on the bus in Tashkent: you ask a person to move a bag, you ask for permission to sit, and the person offers you help. Use please and one polite answer.", "brief": "At least four lines. A request with Could you plus please, a permission question with May I or Can I, an offer with Shall I or I'll, and a polite answer such as Of course or Yes, please. Check the plain verb after every modal.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
