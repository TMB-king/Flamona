/* Practice for the grammar25 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "prepositions-of-movement": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on the way something goes.", "uz": "Harakat yo'li bo'yicha olti savol." },
      "tasks": [
        { "id": "pmv-c1", "q": "She walked ___ the shop and bought bread.", "options": ["in", "into", "at", "on"], "answer": 1 },
        { "id": "pmv-c2", "q": "He got ___ the car.", "options": ["out", "out of", "of", "from"], "answer": 1 },
        { "id": "pmv-c3", "q": "We ran ___ the bridge to the other side.", "options": ["across", "through", "into", "along"], "answer": 0 },
        { "id": "pmv-c4", "q": "The bus goes ___ the tunnel.", "options": ["over", "through", "past", "up"], "answer": 1 },
        { "id": "pmv-c5", "q": "Which word does NOT show movement?", "options": ["into", "across", "at", "through"], "answer": 2 },
        { "id": "pmv-c6", "q": "We walked ___ the school and said hello to the teacher.", "options": ["past", "past of", "into", "out of"], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pmv-g1", "q": "She walked ___ the shop. (movement inside)", "accept": ["into"], "hint": "one word" },
        { "id": "pmv-g2", "q": "He came out ___ the house.", "accept": ["of"], "hint": "one word" },
        { "id": "pmv-g3", "q": "We walked ___ the river for an hour.", "accept": ["along"], "hint": "beside a long thing" },
        { "id": "pmv-g4", "q": "The plane flew ___ Tashkent.", "accept": ["over"], "hint": "above it" },
        { "id": "pmv-g5", "q": "He ran ___ the gate.", "accept": ["towards", "toward"], "hint": "direction word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pmv-o1", "q": "Build the sentence.", "words": ["shop", "She", "into", "walked", "the"], "accept": ["She walked into the shop"] },
        { "id": "pmv-o2", "q": "Build the sentence.", "words": ["bridge", "across", "We", "the", "ran"], "accept": ["We ran across the bridge"] },
        { "id": "pmv-o3", "q": "Build the sentence.", "words": ["through", "bus", "The", "tunnel", "goes", "the"], "accept": ["The bus goes through the tunnel"] },
        { "id": "pmv-o4", "q": "Build the question.", "words": ["river", "walk", "Did", "the", "along", "you"], "accept": ["Did you walk along the river"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pmv-f1", "q": "She went in the shop.", "accept": ["She went into the shop"], "hint": "movement inside" },
        { "id": "pmv-f2", "q": "He got out the car.", "accept": ["He got out of the car"], "hint": "out needs of" },
        { "id": "pmv-f3", "q": "We walked through the bridge.", "accept": ["We walked across the bridge"], "hint": "a bridge has two sides" },
        { "id": "pmv-f4", "q": "She walked past of the school.", "accept": ["She walked past the school"], "hint": "no of after past" },
        { "id": "pmv-f5", "q": "I am into the shop now.", "accept": ["I am in the shop now"], "hint": "no movement here" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each movement word to its meaning.", "uz": "Har bir harakat so'zini ma'nosiga ulang." },
      "tasks": [
        {
          "id": "pmv-m1",
          "q": "Match the word to its meaning.",
          "pairs": [
            ["into", "going inside"],
            ["out of", "coming outside"],
            ["across", "to the other side"],
            ["along", "beside a long thing"],
            ["through", "in one end and out the other"]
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
        { "id": "pmv-t1", "q": "U (qiz) do'konga kirdi.", "uz": "Bitta gap.", "brief": "Expected: 'She walked into the shop.' Accept She went into the shop. Must be into, not in." },
        { "id": "pmv-t2", "q": "Biz ko'prikdan narigi tomonga yugurib o'tdik.", "uz": "Bitta gap.", "brief": "Expected: 'We ran across the bridge.' Must be across, not through, because a bridge has two sides." },
        { "id": "pmv-t3", "q": "Avtobus tunneldan o'tadi.", "uz": "Bitta gap.", "brief": "Expected: 'The bus goes through the tunnel.' Must be through: in one end and out the other." },
        { "id": "pmv-t4", "q": "U (o'g'il) mashinadan tushdi.", "uz": "Bitta gap.", "brief": "Expected: 'He got out of the car.' The of after out must be there." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pmv-e1", "q": "What is the difference between 'in' and 'into'? Give one example of each.", "brief": "Looking for: in says where you are with no movement, into shows movement to the inside. Examples such as I am in the shop and I walked into the shop.", "minWords": 10 },
        { "id": "pmv-e2", "q": "Why is \"We walked through the bridge\" wrong? Correct it and explain.", "brief": "Looking for: a bridge has two sides, so you cross it: across. Through is for going in one end and out the other, like a tunnel. The corrected sentence 'We walked across the bridge' should appear.", "minWords": 10 },
        { "id": "pmv-e3", "q": "One of these words always takes 'of' and the other never takes 'of': out and past. Explain and give one example of each.", "brief": "Looking for: out of the car keeps of, past the school takes no of. Two correct examples such as He got out of the car and We walked past the school.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pmv-w1", "q": "Write four sentences about a walk in your city. Use into, across, along and past once each.", "brief": "Four sentences with a movement verb such as walk, run or go, and one different movement word in each. Check into is one word, past takes no of, and across is used for the other side.", "minWords": 16 },
        { "id": "pmv-w2", "q": "Describe how you go from your house to school. Use at least four movement words: out of, along, across, through, past, up or down.", "brief": "At least four sentences showing the way, each with a different movement word used correctly. Check out of keeps the of, and in, on or at are only used for a place, not for movement.", "minWords": 20 }
      ]
    }
  ],
  "prepositions-of-time-during-until-by": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on during, for, until and by.", "uz": "During, for, until va by bo'yicha olti savol." },
      "tasks": [
        { "id": "ptm-c1", "q": "We waited ___ two hours.", "options": ["during", "for", "until", "by"], "answer": 1 },
        { "id": "ptm-c2", "q": "I was quiet ___ the lesson.", "options": ["for", "during", "by", "from"], "answer": 1 },
        { "id": "ptm-c3", "q": "Please send it ___ Friday. It cannot be later.", "options": ["until", "during", "by", "for"], "answer": 2 },
        { "id": "ptm-c4", "q": "I will wait ___ six.", "options": ["by", "until", "during", "for"], "answer": 1 },
        { "id": "ptm-c5", "q": "The bank is open ___ nine ___ five.", "options": ["from / to", "during / for", "until / by", "at / on"], "answer": 0 },
        { "id": "ptm-c6", "q": "Which is correct?", "options": ["We waited during two hours.", "We waited for two hours.", "We waited until two hours.", "We waited by two hours."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ptm-g1", "q": "I slept ___ eight hours.", "accept": ["for"], "hint": "one word, a length" },
        { "id": "ptm-g2", "q": "We were quiet ___ the lesson.", "accept": ["during"], "hint": "one word, an event" },
        { "id": "ptm-g3", "q": "Finish your homework ___ Friday. Do not be late.", "accept": ["by"], "hint": "one word, a deadline" },
        { "id": "ptm-g4", "q": "The shop is open ___ eight in the evening.", "accept": ["until", "till"], "hint": "up to that moment" },
        { "id": "ptm-g5", "q": "The film is ___ eight to ten.", "accept": ["from"], "hint": "the start" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "ptm-o1", "q": "Build the sentence.", "words": ["hours", "for", "We", "two", "waited"], "accept": ["We waited for two hours"] },
        { "id": "ptm-o2", "q": "Build the sentence.", "words": ["Friday", "finish", "Please", "by", "it"], "accept": ["Please finish it by Friday"] },
        { "id": "ptm-o3", "q": "Build the sentence.", "words": ["six", "wait", "until", "I", "will"], "accept": ["I will wait until six"] },
        { "id": "ptm-o4", "q": "Build the sentence.", "words": ["nine", "open", "The", "six", "from", "shop", "to", "is"], "accept": ["The shop is open from nine to six"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ptm-f1", "q": "I slept during two hours.", "accept": ["I slept for two hours"], "hint": "a length takes for" },
        { "id": "ptm-f2", "q": "Finish your homework until Friday.", "accept": ["Finish your homework by Friday"], "hint": "a deadline takes by" },
        { "id": "ptm-f3", "q": "I will wait by six.", "accept": ["I will wait until six", "I will wait till six"], "hint": "the waiting continues" },
        { "id": "ptm-f4", "q": "She slept during the film was on.", "accept": ["She slept during the film"], "hint": "during takes a noun" },
        { "id": "ptm-f5", "q": "We were in Bukhara during a week.", "accept": ["We were in Bukhara for a week"], "hint": "a length takes for" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each time word to its job.", "uz": "Har bir vaqt so'zini vazifasiga ulang." },
      "tasks": [
        {
          "id": "ptm-m1",
          "q": "Match the word to its job.",
          "pairs": [
            ["during", "comes before an event, like the lesson"],
            ["for", "comes before a length, like two hours"],
            ["until", "up to that moment, then it stops"],
            ["by", "not later than that moment"],
            ["from ... to", "the start and the end together"]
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
        { "id": "ptm-t1", "q": "Biz ikki soat kutdik.", "uz": "Bitta gap.", "brief": "Expected: 'We waited for two hours.' Two hours is a length, so it must be for, never during." },
        { "id": "ptm-t2", "q": "Uy vazifangizni juma kunigacha tugating.", "uz": "Bitta gap.", "brief": "Expected: 'Finish your homework by Friday.' A deadline takes by, not until." },
        { "id": "ptm-t3", "q": "Men oltigacha kutaman.", "uz": "Bitta gap.", "brief": "Expected: 'I will wait until six.' Waiting continues up to that moment, so until, not by. Accept till." },
        { "id": "ptm-t4", "q": "Ta'til davomida Samarqandga bordik.", "uz": "Bitta gap.", "brief": "Expected: 'During the holiday we went to Samarkand.' Accept We went to Samarkand during the holiday. During comes before the noun holiday." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ptm-e1", "q": "What is the difference between 'during' and 'for'? Give one example of each.", "brief": "Looking for: during comes before a noun, an event such as the lesson or the holiday; for comes before a length of time and answers How long. Examples such as during the lesson and for two hours.", "minWords": 10 },
        { "id": "ptm-e2", "q": "Why is \"Finish your homework until Friday\" wrong? Correct it and explain.", "brief": "Looking for: a deadline takes by, because the work must not be later than Friday; until means the whole time up to then. The corrected sentence 'Finish your homework by Friday' should appear.", "minWords": 10 },
        { "id": "ptm-e3", "q": "What is the difference between 'until' and 'by'? Give one example of each.", "brief": "Looking for: until means the action continues up to that time and then stops; by means not later than that time, any moment before is fine. Examples such as I will wait until six and Send it by six.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "ptm-w1", "q": "Write four sentences about your day. Use during, for, until and by once each.", "brief": "Four sentences, one for each word: during before an event, for before a length of time, until for the moment an action stops, by for a deadline. Check that during is never used before a number of hours.", "minWords": 16 },
        { "id": "ptm-w2", "q": "Write about your last holiday: how long it was, what you did during it, and what you had to finish by a certain day.", "brief": "At least four sentences using for with a length, during with an event, by with a deadline and one from ... to phrase. Check during takes a noun, not a whole sentence.", "minWords": 20 }
      ]
    }
  ],
  "linking-words-because-so-although": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on reason, result and contrast.", "uz": "Sabab, natija va qarama-qarshilik bo'yicha olti savol." },
      "tasks": [
        { "id": "lnk-c1", "q": "I went to bed early ___ I was tired.", "options": ["so", "because", "although", "but"], "answer": 1 },
        { "id": "lnk-c2", "q": "I was tired, ___ I went to bed early.", "options": ["because", "so", "although", "because of"], "answer": 1 },
        { "id": "lnk-c3", "q": "___ it was raining, we played football.", "options": ["Because", "So", "Although", "Because of"], "answer": 2 },
        { "id": "lnk-c4", "q": "We were late ___ the traffic.", "options": ["because", "so", "although", "because of"], "answer": 3 },
        { "id": "lnk-c5", "q": "Which is correct?", "options": ["Because I was ill, so I stayed at home.", "Because I was ill, I stayed at home.", "Because of I was ill, I stayed at home.", "Although I was ill but I stayed at home."], "answer": 1 },
        { "id": "lnk-c6", "q": "Where does the comma go?", "options": ["Although I was tired, I finished my homework.", "Although, I was tired I finished my homework.", "Although I was tired I finished, my homework.", "Although I was tired I finished my homework,"], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "lnk-g1", "q": "I stayed at home ___ I was ill.", "accept": ["because"], "hint": "one word, the reason" },
        { "id": "lnk-g2", "q": "It was raining, ___ we took a taxi.", "accept": ["so"], "hint": "one word, the result" },
        { "id": "lnk-g3", "q": "___ it was cold, we played football.", "accept": ["Although"], "hint": "one word, a surprise" },
        { "id": "lnk-g4", "q": "We stayed at home because ___ the rain.", "accept": ["of"], "hint": "one word" },
        { "id": "lnk-g5", "q": "He went to school ___ he was ill.", "accept": ["although"], "hint": "one word, a surprise" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "lnk-o1", "q": "Build the sentence.", "words": ["because", "home", "I", "stayed", "ill", "was", "at", "I"], "accept": ["I stayed at home because I was ill"] },
        { "id": "lnk-o2", "q": "Build the sentence.", "words": ["taxi", "so", "It", "took", "raining", "a", "was", "we"], "accept": ["It was raining so we took a taxi", "It was raining, so we took a taxi"] },
        { "id": "lnk-o3", "q": "Build the sentence.", "words": ["traffic", "because", "We", "the", "late", "of", "were"], "accept": ["We were late because of the traffic"] },
        { "id": "lnk-o4", "q": "Build the sentence.", "words": ["cold", "we", "Although", "football", "was", "played", "it"], "accept": ["Although it was cold we played football", "Although it was cold, we played football"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "lnk-f1", "q": "Because I was ill, so I stayed at home.", "accept": ["Because I was ill, I stayed at home", "Because I was ill I stayed at home", "I stayed at home because I was ill"], "hint": "one linking word is enough" },
        { "id": "lnk-f2", "q": "We stayed at home because the rain.", "accept": ["We stayed at home because of the rain"], "hint": "a noun takes because of" },
        { "id": "lnk-f3", "q": "I was late because of I missed the bus.", "accept": ["I was late because I missed the bus"], "hint": "a whole sentence takes because" },
        { "id": "lnk-f4", "q": "Although I was tired but I finished my homework.", "accept": ["Although I was tired, I finished my homework", "Although I was tired I finished my homework", "I was tired but I finished my homework"], "hint": "not although and but together" },
        { "id": "lnk-f5", "q": "I was ill because I stayed at home.", "accept": ["I was ill, so I stayed at home", "I was ill so I stayed at home", "I stayed at home because I was ill"], "hint": "the result takes so" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each linking word to its job.", "uz": "Har bir bog'lovchini vazifasiga ulang." },
      "tasks": [
        {
          "id": "lnk-m1",
          "q": "Match the word to its job.",
          "pairs": [
            ["because", "gives the reason and answers Why"],
            ["because of", "comes before a noun, with no verb"],
            ["so", "gives the result, what happened"],
            ["although", "opens the sentence with a surprise"],
            ["but", "joins two opposite ideas in the middle"]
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
        { "id": "lnk-t1", "q": "Kasal bo'lganim uchun uyda qoldim.", "uz": "Bitta gap.", "brief": "Expected: 'I stayed at home because I was ill.' Accept Because I was ill, I stayed at home. Only one linking word, never because and so together." },
        { "id": "lnk-t2", "q": "Yomg'ir yog'ardi, shuning uchun taksi oldik.", "uz": "Bitta gap.", "brief": "Expected: 'It was raining, so we took a taxi.' So gives the result, with a comma before it." },
        { "id": "lnk-t3", "q": "Sovuq bo'lsa ham, biz futbol o'ynadik.", "uz": "Bitta gap.", "brief": "Expected: 'Although it was cold, we played football.' A comma after the although half, and no but in the same sentence." },
        { "id": "lnk-t4", "q": "Tirbandlik sababli kechikdik.", "uz": "Bitta gap.", "brief": "Expected: 'We were late because of the traffic.' The traffic is a noun, so because of, not because." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "lnk-e1", "q": "What is the difference between 'because' and 'so'? Give one example of each.", "brief": "Looking for: because gives the reason and answers Why, so gives the result. Examples such as I stayed at home because I was ill and I was ill, so I stayed at home. Only one of them in a sentence.", "minWords": 10 },
        { "id": "lnk-e2", "q": "When 'Although' starts a sentence, where do you put the comma? Give one example.", "brief": "Looking for: the comma goes after the although half, before the second half. One example such as Although it was cold, we played football. No but in the same sentence.", "minWords": 8 },
        { "id": "lnk-e3", "q": "Why is \"We stayed at home because the rain\" wrong? Correct it and explain.", "brief": "Looking for: the rain is a noun with no verb, so it needs because of. The corrected sentence 'We stayed at home because of the rain' should appear, and because takes a whole sentence.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "lnk-w1", "q": "Write four sentences about yesterday. Use because, so, although and because of once each.", "brief": "Four sentences: because plus a whole sentence, so with a comma before it, although with a comma after the first half, and because of plus a noun. Check that no sentence has two linking words.", "minWords": 16 },
        { "id": "lnk-w2", "q": "Write about a day when the weather or the traffic changed your plans. Give the reason, the result and one surprise.", "brief": "At least four sentences with because for the reason, so for the result and although or but for the contrast. Check because of before a noun, and never because ... so or although ... but in one sentence.", "minWords": 20 }
      ]
    }
  ],
  "sequencing-first-then-finally": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on order words.", "uz": "Tartib so'zlari bo'yicha olti savol." },
      "tasks": [
        { "id": "seq-c1", "q": "___, boil the water. Then put in the tea.", "options": ["Finally", "First", "While", "After"], "answer": 1 },
        { "id": "seq-c2", "q": "___, drink your tea. (the last step)", "options": ["First", "Then", "Finally", "Before"], "answer": 2 },
        { "id": "seq-c3", "q": "I brush my teeth before ___ to bed.", "options": ["go", "going", "goes", "to go"], "answer": 1 },
        { "id": "seq-c4", "q": "___ I was cooking, my brother called me.", "options": ["While", "Finally", "After that", "Because"], "answer": 0 },
        { "id": "seq-c5", "q": "Which order is right?", "options": ["First ... finally ... then", "First ... then ... finally", "Finally ... then ... first", "Then ... finally ... first"], "answer": 1 },
        { "id": "seq-c6", "q": "Which sentence has the comma in the right place?", "options": ["First, wash your hands.", "First wash, your hands.", "First wash your hands,", "First, wash, your hands."], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "seq-g1", "q": "___, boil the water. (step one)", "accept": ["First"], "hint": "one word" },
        { "id": "seq-g2", "q": "Then put the tea in the pot. ___, drink it. (the last step)", "accept": ["Finally"], "hint": "one word" },
        { "id": "seq-g3", "q": "After ___ (finish) my homework, I played football.", "accept": ["finishing"], "hint": "-ing form" },
        { "id": "seq-g4", "q": "___ I was cooking, my sister called.", "accept": ["While"], "hint": "at the same time" },
        { "id": "seq-g5", "q": "First we washed the rice. ___ we cooked it.", "accept": ["Then", "Next"], "hint": "one word, a middle step" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "seq-o1", "q": "Build the sentence.", "words": ["water", "First", "the", "boil"], "accept": ["First boil the water", "First, boil the water"] },
        { "id": "seq-o2", "q": "Build the sentence.", "words": ["tea", "the", "Then", "pot", "in", "put", "the"], "accept": ["Then put the tea in the pot"] },
        { "id": "seq-o3", "q": "Build the sentence.", "words": ["going", "teeth", "I", "bed", "before", "my", "to", "brush"], "accept": ["I brush my teeth before going to bed"] },
        { "id": "seq-o4", "q": "Build the sentence.", "words": ["homework", "played", "After", "football", "my", "finishing", "I"], "accept": ["After finishing my homework I played football", "After finishing my homework, I played football"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "seq-f1", "q": "Finally, I woke up and then I had breakfast.", "accept": ["First, I woke up and then I had breakfast", "First I woke up and then I had breakfast"], "hint": "finally is the last step" },
        { "id": "seq-f2", "q": "After I finishing my homework, I played.", "accept": ["After finishing my homework, I played", "After finishing my homework I played", "After I finished my homework, I played"], "hint": "after + -ing, with no subject" },
        { "id": "seq-f3", "q": "Before to go to bed, I brush my teeth.", "accept": ["Before going to bed, I brush my teeth", "Before going to bed I brush my teeth"], "hint": "before + -ing" },
        { "id": "seq-f4", "q": "While I was cook, my sister called.", "accept": ["While I was cooking, my sister called", "While I was cooking my sister called"], "hint": "was + -ing" },
        { "id": "seq-f5", "q": "I had breakfast after I getting up.", "accept": ["I had breakfast after getting up", "I had breakfast after I got up"], "hint": "after + -ing, or after + a full sentence" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each order word to the step it shows.", "uz": "Har bir tartib so'zini u ko'rsatgan qadamga ulang." },
      "tasks": [
        {
          "id": "seq-m1",
          "q": "Match the word to the step.",
          "pairs": [
            ["First", "step one, the start"],
            ["Then", "the very next step"],
            ["After that", "another step in the middle"],
            ["Finally", "the last step, the end"],
            ["While", "two things at the same time"]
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
        { "id": "seq-t1", "q": "Avval suvni qaynating.", "uz": "Bitta gap.", "brief": "Expected: 'First, boil the water.' First at the start with a comma after it, then the plain verb boil." },
        { "id": "seq-t2", "q": "Keyin choyni choynakka soling.", "uz": "Bitta gap.", "brief": "Expected: 'Then put the tea in the pot.' Then is a middle step. Accept After that, put the tea in the pot." },
        { "id": "seq-t3", "q": "Oxirida choyingizni iching.", "uz": "Bitta gap.", "brief": "Expected: 'Finally, drink your tea.' Finally only for the last step, with a comma after it." },
        { "id": "seq-t4", "q": "Yotishdan oldin tishlarimni tozalayman.", "uz": "Bitta gap.", "brief": "Expected: 'I brush my teeth before going to bed.' Before takes the -ing form going, never to go." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "seq-e1", "q": "What do first, then and finally do in a story? Give one short example with all three.", "brief": "Looking for: first is the start, then is a middle step, finally is the last one. A three step example such as making tea: First, boil the water. Then add the tea. Finally, drink it.", "minWords": 12 },
        { "id": "seq-e2", "q": "What form of the verb comes after 'before' and 'after'? Give one example.", "brief": "Looking for: an -ing verb or a noun after before and after. One example such as before going to bed or after finishing my homework.", "minWords": 8 },
        { "id": "seq-e3", "q": "Why is \"Before to go to bed, I brush my teeth\" wrong? Correct it and explain.", "brief": "Looking for: before takes the -ing form, not to plus the verb. The corrected sentence 'Before going to bed, I brush my teeth' should appear.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "seq-w1", "q": "Write four steps for making a cup of tea. Use First, Then, After that and Finally.", "brief": "Four steps in the right order, each starting with a different order word and a comma after First, After that and Finally. Check finally is only on the last step.", "minWords": 16 },
        { "id": "seq-w2", "q": "Write about your morning: what you do first, what you do next, and what you do last. Use before or after with an -ing verb once.", "brief": "At least four sentences in order with first, then or next, and finally, plus one before or after followed by an -ing verb, such as after having breakfast. Check the order words are not mixed up.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
