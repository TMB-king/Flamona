/* Practice for the grammar21 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "verb-ing-or-to-infinitive": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on -ing and to + verb.", "uz": "-ing va to + fe'l bo'yicha olti savol." },
      "tasks": [
        { "id": "vgi-c1", "q": "I enjoy ___ football with my brother.", "options": ["play", "playing", "to play", "plays"], "answer": 1 },
        { "id": "vgi-c2", "q": "She wants ___ a new phone.", "options": ["buy", "buying", "to buy", "buys"], "answer": 2 },
        { "id": "vgi-c3", "q": "We finished ___ our homework.", "options": ["do", "to do", "doing", "did"], "answer": 2 },
        { "id": "vgi-c4", "q": "I would like ___ some tea.", "options": ["have", "to have", "having", "had"], "answer": 1 },
        { "id": "vgi-c5", "q": "Which is correct?", "options": ["I enjoy to read.", "I enjoy read.", "I enjoy reading.", "I enjoy reads."], "answer": 2 },
        { "id": "vgi-c6", "q": "Which verb can take both -ing and to + verb?", "options": ["enjoy", "start", "finish", "want"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "vgi-g1", "q": "I enjoy ___ (watch) TV in the evening.", "accept": ["watching"], "hint": "one word" },
        { "id": "vgi-g2", "q": "She decided ___ (go) to Samarkand.", "accept": ["to go"], "hint": "two words" },
        { "id": "vgi-g3", "q": "Do you mind ___ (wait) for me?", "accept": ["waiting"], "hint": "one word" },
        { "id": "vgi-g4", "q": "We hope ___ (see) you soon.", "accept": ["to see"], "hint": "two words" },
        { "id": "vgi-g5", "q": "I practise ___ (swim) every Sunday.", "accept": ["swimming"], "hint": "double the m" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "vgi-o1", "q": "Build the sentence.", "words": ["playing", "I", "football", "enjoy"], "accept": ["I enjoy playing football"] },
        { "id": "vgi-o2", "q": "Build the sentence.", "words": ["to", "She", "English", "learn", "wants"], "accept": ["She wants to learn English"] },
        { "id": "vgi-o3", "q": "Build the sentence.", "words": ["Samarkand", "decided", "visit", "We", "to"], "accept": ["We decided to visit Samarkand"] },
        { "id": "vgi-o4", "q": "Build the question.", "words": ["mind", "you", "here", "Do", "waiting"], "accept": ["Do you mind waiting here"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "vgi-f1", "q": "I enjoy to read books.", "accept": ["I enjoy reading books"], "hint": "enjoy + -ing" },
        { "id": "vgi-f2", "q": "I want going home.", "accept": ["I want to go home"], "hint": "want + to + verb" },
        { "id": "vgi-f3", "q": "She decided going to the bazaar.", "accept": ["She decided to go to the bazaar"], "hint": "decide + to + verb" },
        { "id": "vgi-f4", "q": "I would like reading this book.", "accept": ["I would like to read this book", "I'd like to read this book"], "hint": "would like + to" },
        { "id": "vgi-f5", "q": "He finished to do his homework.", "accept": ["He finished doing his homework"], "hint": "finish + -ing" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each verb to the form that follows it.", "uz": "Har bir fe'lni undan keyin keladigan shaklga ulang." },
      "tasks": [
        {
          "id": "vgi-m1",
          "q": "Match the verb to what comes after it.",
          "pairs": [
            ["enjoy", "reading books."],
            ["want", "to buy a phone."],
            ["finish", "doing the washing."],
            ["hope", "to see you soon."],
            ["practise", "speaking English."]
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
        { "id": "vgi-t1", "q": "Men futbol o'ynashni yoqtiraman.", "uz": "Bitta gap.", "brief": "Expected: 'I enjoy playing football.' Must be enjoy plus the -ing form, never enjoy to play." },
        { "id": "vgi-t2", "q": "U (qiz) ingliz tilini o'rganmoqchi.", "uz": "Bitta gap.", "brief": "Expected: 'She wants to learn English.' wants with -s, then to plus the base verb learn, never learning." },
        { "id": "vgi-t3", "q": "Biz uy vazifasini bajarib bo'ldik.", "uz": "Bitta gap.", "brief": "Expected: 'We finished doing our homework.' finish takes -ing, so doing, not to do. Accept our or the homework." },
        { "id": "vgi-t4", "q": "Bir piyola choy ichishni istardim.", "uz": "Bitta gap.", "brief": "Expected: 'I would like to have a cup of tea.' Accept I'd like and to drink. would like always takes to plus the base verb." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "vgi-e1", "q": "Which verbs take -ing and which take to + verb? Give one example of each.", "brief": "Looking for: enjoy, finish, mind, practise, keep take -ing; want, decide, hope, need, learn take to plus the base verb. Two correct examples, one from each group.", "minWords": 12 },
        { "id": "vgi-e2", "q": "Why is \"I enjoy to read\" wrong? Correct it and explain.", "brief": "Looking for: enjoy always takes the -ing form, never to. The corrected sentence 'I enjoy reading' should appear.", "minWords": 8 },
        { "id": "vgi-e3", "q": "What form of the verb comes after 'to'? Give one example.", "brief": "Looking for: the base form after to, with no -s, no -ed and no -ing. An example such as I want to go home or She hopes to pass.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "vgi-w1", "q": "Write four sentences about yourself. Use enjoy, want, finish and hope, one in each sentence.", "brief": "Four sentences: enjoy and finish followed by an -ing verb, want and hope followed by to plus the base verb. Check the spelling of -ing forms such as playing, making, swimming.", "minWords": 16 },
        { "id": "vgi-w2", "q": "Write a short note about your free time and your plans: what you enjoy doing, what you practise, what you want to do next year.", "brief": "At least four sentences mixing both patterns, with at least one -ing verb after enjoy or practise and at least one to plus base verb after want, hope or decide. Check that no verb follows to with -ing.", "minWords": 20 }
      ]
    }
  ],
  "infinitive-of-purpose": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on to + verb and for + noun.", "uz": "to + fe'l va for + ot bo'yicha olti savol." },
      "tasks": [
        { "id": "iop-c1", "q": "I went to the shop ___ some bread.", "options": ["to buy", "for buy", "for to buy", "buy"], "answer": 0 },
        { "id": "iop-c2", "q": "She came to Tashkent ___ a new job.", "options": ["for", "to", "for to", "to the"], "answer": 0 },
        { "id": "iop-c3", "q": "Why did you call me? — ___ about the homework.", "options": ["For ask", "To ask", "For to ask", "Ask"], "answer": 1 },
        { "id": "iop-c4", "q": "Which sentence is wrong?", "options": ["I came here to help.", "I came here for help.", "I came here for to help.", "I came here to see you."], "answer": 2 },
        { "id": "iop-c5", "q": "After for we use…", "options": ["a verb", "a noun", "to + verb", "an -ing verb"], "answer": 1 },
        { "id": "iop-c6", "q": "We go to the bazaar ___ fruit.", "options": ["to buy", "for to buy", "to buying", "for buy"], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "iop-g1", "q": "I went to the bank ___ get some money.", "accept": ["to"], "hint": "one word" },
        { "id": "iop-g2", "q": "He is saving money ___ a new phone.", "accept": ["for"], "hint": "one word" },
        { "id": "iop-g3", "q": "Why did you go out? — ___ buy bread.", "accept": ["To"], "hint": "one word" },
        { "id": "iop-g4", "q": "We stopped ___ (drink) tea.", "accept": ["to drink"], "hint": "two words" },
        { "id": "iop-g5", "q": "I use my phone ___ (call) my mother.", "accept": ["to call"], "hint": "two words" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "iop-o1", "q": "Build the sentence.", "words": ["bread", "to", "went", "the", "I", "shop", "buy", "to"], "accept": ["I went to the shop to buy bread"] },
        { "id": "iop-o2", "q": "Build the sentence.", "words": ["learn", "She", "English", "here", "came", "to"], "accept": ["She came here to learn English"] },
        { "id": "iop-o3", "q": "Build the sentence.", "words": ["tea", "stopped", "We", "drink", "to"], "accept": ["We stopped to drink tea"] },
        { "id": "iop-o4", "q": "Build the sentence.", "words": ["park", "play", "to", "They", "the", "football", "went", "to"], "accept": ["They went to the park to play football"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "iop-f1", "q": "I went to the shop for to buy bread.", "accept": ["I went to the shop to buy bread"], "hint": "never for to" },
        { "id": "iop-f2", "q": "I came here for buy a book.", "accept": ["I came here to buy a book"], "hint": "a verb needs to" },
        { "id": "iop-f3", "q": "She went to Tashkent for study.", "accept": ["She went to Tashkent to study"], "hint": "study is a verb here" },
        { "id": "iop-f4", "q": "I use my phone for call my friends.", "accept": ["I use my phone to call my friends"], "hint": "for + noun, to + verb" },
        { "id": "iop-f5", "q": "We went to Samarkand for to see the Registan.", "accept": ["We went to Samarkand to see the Registan"], "hint": "one word only: to" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each Why? question to its reason.", "uz": "Har bir Why? savolini o'z sababiga ulang." },
      "tasks": [
        {
          "id": "iop-m1",
          "q": "Match the question to the reason.",
          "pairs": [
            ["Why did you go to the bazaar?", "To buy fruit."],
            ["Why did you go to the bank?", "To get some money."],
            ["Why did you call Ali?", "To ask about the test."],
            ["Why did you open the window?", "To get some air."],
            ["Why did you come early?", "To help the teacher."]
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
        { "id": "iop-t1", "q": "Men non olish uchun do'konga bordim.", "uz": "Bitta gap.", "brief": "Expected: 'I went to the shop to buy bread.' The reason is to buy, never for buy and never for to buy." },
        { "id": "iop-t2", "q": "U (qiz) ingliz tilini o'rganish uchun keldi.", "uz": "Bitta gap.", "brief": "Expected: 'She came to learn English.' Accept She came here to learn English. Must be to plus the base verb learn." },
        { "id": "iop-t3", "q": "Men chipta uchun pul yig'yapman.", "uz": "Bitta gap.", "brief": "Expected: 'I am saving money for a ticket.' A ticket is a noun, so for, not to. Accept I'm saving." },
        { "id": "iop-t4", "q": "Biz Registonni ko'rish uchun Samarqandga bordik.", "uz": "Bitta gap.", "brief": "Expected: 'We went to Samarkand to see the Registan.' to see for the reason, with the base verb see." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "iop-e1", "q": "How do you answer a Why? question in English? Give one example.", "brief": "Looking for: to plus the base verb gives the reason, and a short answer can start with To. An example such as Why did you call? To ask about the homework.", "minWords": 10 },
        { "id": "iop-e2", "q": "What is the difference between 'for' and 'to' here? Give one example of each.", "brief": "Looking for: for goes before a noun, to goes before a verb. Two examples such as I went for bread and I went to buy bread.", "minWords": 10 },
        { "id": "iop-e3", "q": "Why is \"I came here for to help you\" wrong? Correct it and explain.", "brief": "Looking for: for to does not exist in English; only to plus the base verb is used. The corrected sentence 'I came here to help you' should appear.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "iop-w1", "q": "Write four sentences with a reason: why you go to the shop, to the bazaar, to school and to the park.", "brief": "Four sentences, each with to plus a base verb giving the reason. Check that no sentence uses for to, and that a verb never follows for.", "minWords": 16 },
        { "id": "iop-w2", "q": "Write a short note about a day in Tashkent: three places you went and why. Use for + noun at least once.", "brief": "At least four sentences with to plus a base verb for reasons and at least one for plus a noun such as for bread or for a ticket. Check no for to and correct base verbs after to.", "minWords": 20 }
      ]
    }
  ],
  "phrasal-verbs-basics": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on the first ten phrasal verbs.", "uz": "Birinchi o'nta phrasal verb bo'yicha olti savol." },
      "tasks": [
        { "id": "phv-c1", "q": "I ___ at six every morning.", "options": ["get up", "get on", "get in", "get off"], "answer": 0 },
        { "id": "phv-c2", "q": "It is dark. Please turn ___ the light.", "options": ["off", "on", "in", "up"], "answer": 1 },
        { "id": "phv-c3", "q": "The TV is on. Turn ___.", "options": ["off it", "it off", "it of", "off of it"], "answer": 1 },
        { "id": "phv-c4", "q": "I am ___ my phone. Have you seen it?", "options": ["looking", "looking for", "looking to", "look for"], "answer": 1 },
        { "id": "phv-c5", "q": "It is hot. ___ your jacket.", "options": ["Put on", "Take off", "Turn on", "Give up"], "answer": 1 },
        { "id": "phv-c6", "q": "Which sentence is wrong?", "options": ["Put on your hat.", "Put your hat on.", "Put it on.", "Put on it."], "answer": 3 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "phv-g1", "q": "I get ___ at seven every day.", "accept": ["up"], "hint": "one word" },
        { "id": "phv-g2", "q": "It is cold. Put ___ your coat.", "accept": ["on"], "hint": "one word" },
        { "id": "phv-g3", "q": "I am looking ___ my keys.", "accept": ["for"], "hint": "one word" },
        { "id": "phv-g4", "q": "Do not give ___! Try again.", "accept": ["up"], "hint": "one word" },
        { "id": "phv-g5", "q": "The radio is loud. Turn ___ off.", "accept": ["it"], "hint": "a pronoun" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "phv-o1", "q": "Build the sentence.", "words": ["up", "seven", "I", "at", "get"], "accept": ["I get up at seven"] },
        { "id": "phv-o2", "q": "Build the sentence.", "words": ["light", "turn", "Please", "the", "off"], "accept": ["Please turn off the light", "Please turn the light off"] },
        { "id": "phv-o3", "q": "Build the sentence.", "words": ["for", "keys", "She", "looking", "her", "is"], "accept": ["She is looking for her keys"] },
        { "id": "phv-o4", "q": "Build the sentence.", "words": ["off", "shoes", "Take", "your"], "accept": ["Take off your shoes", "Take your shoes off"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "phv-f1", "q": "Turn off it.", "accept": ["Turn it off"], "hint": "a pronoun goes in the middle" },
        { "id": "phv-f2", "q": "I am looking my keys.", "accept": ["I am looking for my keys", "I'm looking for my keys"], "hint": "look needs for" },
        { "id": "phv-f3", "q": "Put on it.", "accept": ["Put it on"], "hint": "it in the middle" },
        { "id": "phv-f4", "q": "Turn on the light on.", "accept": ["Turn on the light", "Turn the light on"], "hint": "the small word comes once" },
        { "id": "phv-f5", "q": "Wake up me at eight.", "accept": ["Wake me up at eight"], "hint": "me in the middle" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each phrasal verb to its meaning.", "uz": "Har bir phrasal verbni ma'nosiga ulang." },
      "tasks": [
        {
          "id": "phv-m1",
          "q": "Match the phrasal verb to its meaning.",
          "pairs": [
            ["get up", "leave your bed"],
            ["turn off", "stop a machine"],
            ["look for", "try to find"],
            ["give up", "stop trying"],
            ["come back", "return"]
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
        { "id": "phv-t1", "q": "Men har kuni yettida turaman.", "uz": "Bitta gap.", "brief": "Expected: 'I get up at seven every day.' Must be get up, not get on or wake up alone." },
        { "id": "phv-t2", "q": "Iltimos, chiroqni o'chiring.", "uz": "Bitta gap.", "brief": "Expected: 'Please turn off the light.' Accept Please turn the light off. Both orders are correct with a noun." },
        { "id": "phv-t3", "q": "U (qiz) kalitlarini qidiryapti.", "uz": "Bitta gap.", "brief": "Expected: 'She is looking for her keys.' Accept She's looking. look must keep for and never split." },
        { "id": "phv-t4", "q": "Poyabzalingizni yeching.", "uz": "Bitta gap.", "brief": "Expected: 'Take off your shoes.' Accept Take your shoes off. Must be take off, not put on." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "phv-e1", "q": "What is a phrasal verb? Give one example with its meaning.", "brief": "Looking for: a verb plus a small word that together make one new meaning. An example such as look for means try to find or give up means stop trying.", "minWords": 8 },
        { "id": "phv-e2", "q": "Why is \"Turn off it\" wrong? Correct it and explain.", "brief": "Looking for: with a pronoun like it, them or me the pronoun goes between the two words. The corrected sentence 'Turn it off' should appear.", "minWords": 10 },
        { "id": "phv-e3", "q": "Which phrasal verbs never split? Give one example.", "brief": "Looking for: look for, come back, sit down and get up always stay together. An example such as I am looking for my phone, never I am looking my phone for.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "phv-w1", "q": "Write four sentences about your morning. Use get up, wake up, put on and turn on, one in each sentence.", "brief": "Four sentences, each with one phrasal verb kept whole and the verb changed for person or time, for example I get up, she gets up. Check the small word never changes.", "minWords": 16 },
        { "id": "phv-w2", "q": "Write a short note about your evening at home: the lights, the TV, your shoes and your keys. Use at least one sentence with a pronoun, such as Turn it off.", "brief": "At least four sentences with phrasal verbs such as turn off, take off, look for and come back, and at least one with a pronoun in the middle: turn it off, take them off. Check look for never splits.", "minWords": 20 }
      ]
    }
  ],
  "make-do-have-take": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on the four verbs and their partners.", "uz": "To'rt fe'l va ularning sheriklari bo'yicha olti savol." },
      "tasks": [
        { "id": "mdh-c1", "q": "I ___ my homework after school.", "options": ["make", "do", "take", "have"], "answer": 1 },
        { "id": "mdh-c2", "q": "Sorry, I ___ a mistake in the test.", "options": ["did", "made", "took", "had"], "answer": 1 },
        { "id": "mdh-c3", "q": "We ___ a good time at the wedding.", "options": ["made", "did", "took", "had"], "answer": 3 },
        { "id": "mdh-c4", "q": "Can you ___ a photo of us?", "options": ["make", "do", "take", "give"], "answer": 2 },
        { "id": "mdh-c5", "q": "Please do not ___ a noise. The baby is sleeping.", "options": ["do", "make", "take", "give"], "answer": 1 },
        { "id": "mdh-c6", "q": "Which pair is wrong?", "options": ["make tea", "do homework", "have a good time", "make a photo"], "answer": 3 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "mdh-g1", "q": "I ___ my homework every evening.", "accept": ["do"], "hint": "one word" },
        { "id": "mdh-g2", "q": "My mother is ___ tea for the guests.", "accept": ["making"], "hint": "-ing form" },
        { "id": "mdh-g3", "q": "We ___ the bus to school every day.", "accept": ["take"], "hint": "one word" },
        { "id": "mdh-g4", "q": "Sorry, I ___ a mistake in my answer.", "accept": ["made"], "hint": "past form" },
        { "id": "mdh-g5", "q": "Just ___ your best and do not worry.", "accept": ["do"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "mdh-o1", "q": "Build the sentence.", "words": ["homework", "do", "after", "I", "school", "my"], "accept": ["I do my homework after school"] },
        { "id": "mdh-o2", "q": "Build the sentence.", "words": ["mistake", "a", "She", "test", "made", "the", "in"], "accept": ["She made a mistake in the test"] },
        { "id": "mdh-o3", "q": "Build the sentence.", "words": ["breakfast", "at", "We", "seven", "have"], "accept": ["We have breakfast at seven"] },
        { "id": "mdh-o4", "q": "Build the sentence.", "words": ["photo", "in", "They", "a", "Samarkand", "took"], "accept": ["They took a photo in Samarkand"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "mdh-f1", "q": "I make my homework every day.", "accept": ["I do my homework every day"], "hint": "homework goes with do" },
        { "id": "mdh-f2", "q": "She did a mistake.", "accept": ["She made a mistake"], "hint": "a mistake goes with make" },
        { "id": "mdh-f3", "q": "We take breakfast at seven.", "accept": ["We have breakfast at seven"], "hint": "meals go with have" },
        { "id": "mdh-f4", "q": "He made a photo of the Registan.", "accept": ["He took a photo of the Registan"], "hint": "a photo goes with take" },
        { "id": "mdh-f5", "q": "I must make the shopping today.", "accept": ["I must do the shopping today"], "hint": "the shopping goes with do" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each word to the verb it goes with.", "uz": "Har bir so'zni o'z fe'liga ulang." },
      "tasks": [
        {
          "id": "mdh-m1",
          "q": "Match the word to its verb.",
          "pairs": [
            ["a mistake", "make a mistake"],
            ["the shopping", "do the shopping"],
            ["breakfast", "have breakfast"],
            ["a photo", "take a photo"],
            ["a noise", "make a noise"]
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
        { "id": "mdh-t1", "q": "Men maktabdan keyin uy vazifamni bajaraman.", "uz": "Bitta gap.", "brief": "Expected: 'I do my homework after school.' Must be do, not make." },
        { "id": "mdh-t2", "q": "U (qiz) xato qildi.", "uz": "Bitta gap.", "brief": "Expected: 'She made a mistake.' Must be made, not did. Accept She has made a mistake." },
        { "id": "mdh-t3", "q": "Biz yettida nonushta qilamiz.", "uz": "Bitta gap.", "brief": "Expected: 'We have breakfast at seven.' Meals go with have, never take breakfast." },
        { "id": "mdh-t4", "q": "Biz Samarqandda surat oldik.", "uz": "Bitta gap.", "brief": "Expected: 'We took a photo in Samarkand.' Must be took a photo, not made a photo. Accept photos." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "mdh-e1", "q": "Which words go with 'do' and which go with 'make'? Give one example of each.", "brief": "Looking for: do is for work such as homework, the shopping, the washing, your best; make is for something you create such as tea, a cake, a noise, a mistake. Two correct examples.", "minWords": 12 },
        { "id": "mdh-e2", "q": "Why is \"She did a mistake\" wrong? Correct it and explain.", "brief": "Looking for: a mistake is a fixed partner of make, not do. The corrected sentence 'She made a mistake' should appear.", "minWords": 8 },
        { "id": "mdh-e3", "q": "Which verb goes with meals like breakfast and lunch? Give one example.", "brief": "Looking for: have goes with meals and with a good time, so have breakfast, have lunch, never take breakfast. One correct example.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "mdh-w1", "q": "Write four sentences about your day. Use make, do, have and take, one verb in each sentence.", "brief": "Four sentences with one of the four verbs each and its correct partner, for example make tea, do the shopping, have breakfast, take the bus. Check no homework with make and no photo with make.", "minWords": 16 },
        { "id": "mdh-w2", "q": "Write a short note about a Saturday with your family: the shopping, the tea, the meals and a trip by bus or taxi. Use at least six of the pairs from the lesson.", "brief": "At least four sentences using at least six correct pairs such as do the shopping, make tea, have lunch, take the bus, take a photo, make a cake. Check the verb forms match the tense.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
