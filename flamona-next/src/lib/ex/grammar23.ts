/* Practice for the grammar23 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "zero-conditional": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on things that are always true.", "uz": "Doim to'g'ri narsalar bo'yicha olti savol." },
      "tasks": [
        { "id": "zcd-c1", "q": "If you heat ice, it ___.", "options": ["melt", "melts", "will melt", "melting"], "answer": 1 },
        { "id": "zcd-c2", "q": "When the sun goes down, it ___ cold.", "options": ["get", "gets", "will get", "getting"], "answer": 1 },
        { "id": "zcd-c3", "q": "If you ___ this button, the light comes on.", "options": ["press", "presses", "will press", "pressing"], "answer": 0 },
        { "id": "zcd-c4", "q": "Where does the comma go?", "options": ["If it rains the street gets wet.", "If it rains, the street gets wet.", "If, it rains the street gets wet.", "If it rains the street, gets wet."], "answer": 1 },
        { "id": "zcd-c5", "q": "Which is correct?", "options": ["If he run, he gets tired.", "If he runs, he gets tired.", "If he will run, he gets tired.", "If he running, he gets tired."], "answer": 1 },
        { "id": "zcd-c6", "q": "Which sentence needs no comma?", "options": ["If you heat ice it melts.", "Ice melts if you heat it.", "If it rains the street gets wet.", "When I eat late I sleep badly."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "zcd-g1", "q": "If you heat water, it ___ (boil).", "accept": ["boils"], "hint": "one word" },
        { "id": "zcd-g2", "q": "___ the sun goes down, it gets cold.", "accept": ["When", "If"], "hint": "one word" },
        { "id": "zcd-g3", "q": "If he ___ (run), he gets tired.", "accept": ["runs"], "hint": "add -s" },
        { "id": "zcd-g4", "q": "If I ___ (not eat), I feel hungry.", "accept": ["don't eat", "do not eat"], "hint": "negative" },
        { "id": "zcd-g5", "q": "If you put sugar in tea, it ___ (taste) sweet.", "accept": ["tastes"], "hint": "add -s" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "zcd-o1", "q": "Build the sentence.", "words": ["melts", "heat", "If", "it", "ice", "you"], "accept": ["If you heat ice, it melts"] },
        { "id": "zcd-o2", "q": "Build the sentence.", "words": ["cold", "sun", "down", "When", "gets", "the", "it", "goes"], "accept": ["When the sun goes down, it gets cold"] },
        { "id": "zcd-o3", "q": "Build the sentence with no comma.", "words": ["it", "heat", "Ice", "you", "melts", "if"], "accept": ["Ice melts if you heat it"] },
        { "id": "zcd-o4", "q": "Build the question.", "words": ["window", "get", "you", "Does", "cold", "if", "the", "it", "open"], "accept": ["Does it get cold if you open the window"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "zcd-f1", "q": "If you will heat ice, it melts.", "accept": ["If you heat ice, it melts"], "hint": "no will after if" },
        { "id": "zcd-f2", "q": "If he run, he gets tired.", "accept": ["If he runs, he gets tired"], "hint": "he → runs" },
        { "id": "zcd-f3", "q": "When the sun goes down, it is getting cold.", "accept": ["When the sun goes down, it gets cold"], "hint": "Present Simple, not -ing" },
        { "id": "zcd-f4", "q": "If water gets very cold, it will turn to ice.", "accept": ["If water gets very cold, it turns to ice"], "hint": "no will in the result" },
        { "id": "zcd-f5", "q": "If I don't eat, I am feel hungry.", "accept": ["If I don't eat, I feel hungry", "If I do not eat, I feel hungry"], "hint": "just feel" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each if-part with its result.", "uz": "Har bir if-qismni natijasi bilan ulang." },
      "tasks": [
        {
          "id": "zcd-m1",
          "q": "Match the cause to the result.",
          "pairs": [
            ["If you heat ice,", "it melts."],
            ["When the sun goes down,", "it gets cold."],
            ["If you press this button,", "the light comes on."],
            ["If you put sugar in tea,", "it tastes sweet."],
            ["If I don't eat,", "I feel hungry."]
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
        { "id": "zcd-t1", "q": "Muzni isitsangiz, u eriydi.", "uz": "Bitta gap.", "brief": "Expected: 'If you heat ice, it melts.' Both parts Present Simple, no will after if, comma after the if-part. Accept Ice melts if you heat it with no comma." },
        { "id": "zcd-t2", "q": "Quyosh botganda, havo sovuydi.", "uz": "Bitta gap.", "brief": "Expected: 'When the sun goes down, it gets cold.' Accept If instead of When. Must be goes and gets, not will get and not is getting." },
        { "id": "zcd-t3", "q": "Kechqurun choy ichsam, yaxshi uxlamayman.", "uz": "Bitta gap.", "brief": "Expected: 'If I drink tea at night, I don't sleep well.' Both verbs Present Simple, negative with don't, comma after the if-part." },
        { "id": "zcd-t4", "q": "Bu tugmani bossangiz, telefon yonadi.", "uz": "Bitta gap.", "brief": "Expected: 'If you press this button, the phone turns on.' press with no -s after you, turns with -s after the phone, no will anywhere." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "zcd-e1", "q": "What tense do you use in both parts of the zero conditional? Give one example.", "brief": "Looking for: Present Simple in the if-part and Present Simple in the result, never will. One correct example such as If you heat ice, it melts.", "minWords": 8 },
        { "id": "zcd-e2", "q": "When do you put a comma in a zero conditional sentence, and when do you not? Show both orders.", "brief": "Looking for: comma when the if-part comes first, no comma when it comes second. Two examples like If you heat ice, it melts and Ice melts if you heat it.", "minWords": 12 },
        { "id": "zcd-e3", "q": "Why is \"If you will heat ice, it melts\" wrong? Correct it and explain.", "brief": "Looking for: no will after if; the if-part is Present Simple. The corrected sentence 'If you heat ice, it melts' should appear.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "zcd-w1", "q": "Write four zero conditional sentences about things that are always true: about water, about the sun, about tea and about you.", "brief": "Four sentences with Present Simple in both parts, no will. Check -s after he, she, it and the thing, and a comma when the if-part comes first.", "minWords": 16 },
        { "id": "zcd-w2", "q": "Explain how something at home or at school works. Use if or when at least three times, and put the if-part second at least once.", "brief": "At least three zero conditional sentences, all Present Simple in both parts. At least one sentence with the if-part second and no comma. Check no will and correct -s endings.", "minWords": 20 }
      ]
    }
  ],
  "first-conditional": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on if + present, will + verb.", "uz": "if + hozirgi zamon, will + fe'l bo'yicha olti savol." },
      "tasks": [
        { "id": "fcd-c1", "q": "If it ___ tomorrow, we'll stay at home.", "options": ["rains", "will rain", "rained", "raining"], "answer": 0 },
        { "id": "fcd-c2", "q": "If I have time, I ___ call you.", "options": ["will", "am", "do", "did"], "answer": 0 },
        { "id": "fcd-c3", "q": "___ you hurry, you'll miss the bus.", "options": ["Unless", "Because", "After", "So"], "answer": 0 },
        { "id": "fcd-c4", "q": "Which sentence has the comma in the right place?", "options": ["If it rains we'll stay at home.", "If it rains, we'll stay at home.", "If, it rains we'll stay at home.", "If it rains we'll stay, at home."], "answer": 1 },
        { "id": "fcd-c5", "q": "Which sentence is wrong?", "options": ["I'll call you if I have time.", "If she comes, I'll be happy.", "If she will come, I'll be happy.", "We won't go out if it rains."], "answer": 2 },
        { "id": "fcd-c6", "q": "\"If it rains, we'll stay at home.\" This means…", "options": ["it is raining now", "maybe it will rain tomorrow", "it rained yesterday", "it always rains"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "fcd-g1", "q": "If it ___ (rain) tomorrow, we'll stay at home.", "accept": ["rains"], "hint": "one word" },
        { "id": "fcd-g2", "q": "If I see Ali, I ___ tell him.", "accept": ["will", "'ll"], "hint": "one word" },
        { "id": "fcd-g3", "q": "___ you hurry, you'll be late.", "accept": ["Unless"], "hint": "one word, it means if not" },
        { "id": "fcd-g4", "q": "We'll miss the bus if we ___ (not hurry).", "accept": ["don't hurry", "do not hurry"], "hint": "negative, no will here" },
        { "id": "fcd-g5", "q": "If she studies, she ___ (not fail) the test.", "accept": ["won't fail", "will not fail"], "hint": "negative with will" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "fcd-o1", "q": "Build the sentence.", "words": ["home", "will", "rains", "we", "If", "stay", "at", "it"], "accept": ["If it rains, we will stay at home"] },
        { "id": "fcd-o2", "q": "Build the sentence with no comma.", "words": ["time", "call", "will", "if", "I", "you", "I", "have"], "accept": ["I will call you if I have time"] },
        { "id": "fcd-o3", "q": "Build the sentence.", "words": ["bus", "you", "hurry", "will", "Unless", "the", "you", "miss"], "accept": ["Unless you hurry, you will miss the bus"] },
        { "id": "fcd-o4", "q": "Build the question.", "words": ["ask", "you", "me", "Will", "I", "help", "if"], "accept": ["Will you help me if I ask"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "fcd-f1", "q": "If it will rain, we'll stay at home.", "accept": ["If it rains, we'll stay at home", "If it rains, we will stay at home"], "hint": "no will after if" },
        { "id": "fcd-f2", "q": "If she studies, she pass the test.", "accept": ["If she studies, she'll pass the test", "If she studies, she will pass the test"], "hint": "the result needs will" },
        { "id": "fcd-f3", "q": "Unless you don't hurry, you'll be late.", "accept": ["Unless you hurry, you'll be late", "Unless you hurry, you will be late"], "hint": "unless already means if not" },
        { "id": "fcd-f4", "q": "We'll miss the bus if we won't hurry.", "accept": ["We'll miss the bus if we don't hurry", "We will miss the bus if we don't hurry", "We'll miss the bus if we do not hurry", "We will miss the bus if we do not hurry"], "hint": "no will in the if-part" },
        { "id": "fcd-f5", "q": "If you will help me, I'll help you.", "accept": ["If you help me, I'll help you", "If you help me, I will help you"], "hint": "no will after if" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each if-part with its will-part.", "uz": "Har bir if-qismni will-qismi bilan ulang." },
      "tasks": [
        {
          "id": "fcd-m1",
          "q": "Match the beginning to the result.",
          "pairs": [
            ["If it rains,", "we'll stay at home."],
            ["If I have time,", "I'll call you."],
            ["If she studies,", "she'll pass the test."],
            ["Unless you hurry,", "you'll miss the bus."],
            ["If you help me,", "I'll help you."]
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
        { "id": "fcd-t1", "q": "Yomg'ir yog'sa, uyda qolamiz.", "uz": "Bitta gap.", "brief": "Expected: 'If it rains, we'll stay at home.' Accept we will stay. Must be rains after if, not will rain, and a comma after the if-part." },
        { "id": "fcd-t2", "q": "Vaqtim bo'lsa, senga qo'ng'iroq qilaman.", "uz": "Bitta gap.", "brief": "Expected: 'If I have time, I'll call you.' Accept I'll call you if I have time with no comma. have after if, will in the other part." },
        { "id": "fcd-t3", "q": "Shoshilmasang, avtobusni o'tkazib yuborasan.", "uz": "Bitta gap.", "brief": "Expected: 'Unless you hurry, you'll miss the bus.' Accept If you don't hurry, you'll miss the bus. After unless there must be no second not." },
        { "id": "fcd-t4", "q": "So'rasam, menga yordam berasanmi?", "uz": "Bitta savol.", "brief": "Expected: 'Will you help me if I ask?' Will first, then you, then help. ask stays Present Simple in the if-part." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "fcd-e1", "q": "Which part takes Present Simple and which part takes will? Give one example.", "brief": "Looking for: after if comes Present Simple, the other part takes will plus a plain verb. One example such as If it rains, we'll stay at home.", "minWords": 10 },
        { "id": "fcd-e2", "q": "Where is the comma in \"If it rains, we'll stay at home\", and why is there no comma in \"We'll stay at home if it rains\"?", "brief": "Looking for: comma only when the if-part comes first; no comma when the if-part comes second. Both sentences should be named or shown.", "minWords": 12 },
        { "id": "fcd-e3", "q": "What does 'unless' mean? Why is \"Unless you don't hurry\" wrong?", "brief": "Looking for: unless means if not, so the not is already inside it and a second not is wrong. The corrected 'Unless you hurry, you'll be late' should appear.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "fcd-w1", "q": "Write four sentences about tomorrow with if: about the weather, about the bus, about a test and about a promise to a friend.", "brief": "Four first conditional sentences: Present Simple after if, will or 'll in the other part, comma when the if-part comes first. Check there is no will after if.", "minWords": 16 },
        { "id": "fcd-w2", "q": "Write a short plan for the weekend: what you will do if the weather is good, and what you will do if it rains. Use unless once.", "brief": "At least three first conditional sentences with correct if plus Present Simple and will plus plain verb, and one correct unless sentence with no second not. Check commas.", "minWords": 20 }
      ]
    }
  ],
  "passive-present-simple": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on is / are + third form.", "uz": "is / are + uchinchi shakl bo'yicha olti savol." },
      "tasks": [
        { "id": "pvp-c1", "q": "Rice ___ grown in Khorezm.", "options": ["is", "are", "am", "be"], "answer": 0 },
        { "id": "pvp-c2", "q": "These cars ___ made in Asaka.", "options": ["is", "are", "am", "do"], "answer": 1 },
        { "id": "pvp-c3", "q": "Silk is ___ in Margilan.", "options": ["make", "makes", "made", "making"], "answer": 2 },
        { "id": "pvp-c4", "q": "The plov is cooked ___ my father.", "options": ["by", "from", "of", "at"], "answer": 0 },
        { "id": "pvp-c5", "q": "Which is correct?", "options": ["Plov cooked in a kazan.", "Plov is cook in a kazan.", "Plov is cooked in a kazan.", "Plov are cooked in a kazan."], "answer": 2 },
        { "id": "pvp-c6", "q": "___ these carpets made in Bukhara?", "options": ["Is", "Are", "Do", "Does"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pvp-g1", "q": "Non ___ baked in a tandir.", "accept": ["is"], "hint": "one word" },
        { "id": "pvp-g2", "q": "Apples ___ sold at the market.", "accept": ["are"], "hint": "one word" },
        { "id": "pvp-g3", "q": "Tea is ___ (drink) everywhere.", "accept": ["drunk"], "hint": "third form" },
        { "id": "pvp-g4", "q": "English is ___ (speak) in many countries.", "accept": ["spoken"], "hint": "third form" },
        { "id": "pvp-g5", "q": "The bread is baked ___ my grandmother.", "accept": ["by"], "hint": "one small word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pvp-o1", "q": "Build the sentence.", "words": ["Khorezm", "grown", "Rice", "in", "is"], "accept": ["Rice is grown in Khorezm"] },
        { "id": "pvp-o2", "q": "Build the sentence.", "words": ["Asaka", "made", "These", "in", "cars", "are"], "accept": ["These cars are made in Asaka"] },
        { "id": "pvp-o3", "q": "Build the question.", "words": ["house", "drunk", "Is", "your", "tea", "in"], "accept": ["Is tea drunk in your house"] },
        { "id": "pvp-o4", "q": "Build the sentence.", "words": ["father", "cooked", "plov", "The", "my", "is", "by"], "accept": ["The plov is cooked by my father"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pvp-f1", "q": "Rice is grow in Khorezm.", "accept": ["Rice is grown in Khorezm"], "hint": "grow → grown" },
        { "id": "pvp-f2", "q": "Plov cooked in a kazan.", "accept": ["Plov is cooked in a kazan"], "hint": "add is" },
        { "id": "pvp-f3", "q": "These cars is made in Asaka.", "accept": ["These cars are made in Asaka"], "hint": "more than one → are" },
        { "id": "pvp-f4", "q": "The bread is baked from my grandmother.", "accept": ["The bread is baked by my grandmother"], "hint": "the doer takes by" },
        { "id": "pvp-f5", "q": "The letters is sent every Monday.", "accept": ["The letters are sent every Monday"], "hint": "the letters → are" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each active sentence to its passive.", "uz": "Har bir aniq nisbatdagi gapni majhul shakli bilan ulang." },
      "tasks": [
        {
          "id": "pvp-m1",
          "q": "Match the active sentence to the passive one.",
          "pairs": [
            ["My father cooks the plov.", "The plov is cooked by my father."],
            ["They grow rice in Khorezm.", "Rice is grown in Khorezm."],
            ["They make silk in Margilan.", "Silk is made in Margilan."],
            ["They sell apples at the market.", "Apples are sold at the market."],
            ["People speak English here.", "English is spoken here."]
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
        { "id": "pvp-t1", "q": "Guruch Xorazmda yetishtiriladi.", "uz": "Bitta gap.", "brief": "Expected: 'Rice is grown in Khorezm.' One thing so is, and the third form grown, not grow or growed." },
        { "id": "pvp-t2", "q": "Non tandirda yopiladi.", "uz": "Bitta gap.", "brief": "Expected: 'Non is baked in a tandir.' Accept Bread is baked in a tandir. is must be there, and baked with -ed." },
        { "id": "pvp-t3", "q": "Bu mashinalar Asakada ishlab chiqariladi.", "uz": "Bitta gap.", "brief": "Expected: 'These cars are made in Asaka.' More than one so are, and the third form made." },
        { "id": "pvp-t4", "q": "Palovni dadam pishiradi.", "uz": "Bitta gap.", "brief": "Expected: 'The plov is cooked by my father.' Accept my dad. The doer takes by, not from. is plus cooked." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pvp-e1", "q": "How do you build the present passive? Give one example.", "brief": "Looking for: the thing comes first, then is or are, then the third form of the verb. One correct example such as Rice is grown in Khorezm.", "minWords": 8 },
        { "id": "pvp-e2", "q": "When do you use 'is' and when do you use 'are' in the passive? Give one example of each.", "brief": "Looking for: one thing takes is, more than one takes are. Two examples such as Silk is made in Margilan and Carpets are made in Bukhara.", "minWords": 10 },
        { "id": "pvp-e3", "q": "Why is \"The bread is baked from my grandmother\" wrong? Correct it and explain.", "brief": "Looking for: the person who does it takes by, not from. The corrected sentence 'The bread is baked by my grandmother' should appear.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pvp-w1", "q": "Write four passive sentences about Uzbekistan: about rice, about silk, about non and about tea. Use is or are + the third form.", "brief": "Four present passive sentences with correct is or are and a correct third form such as grown, made, baked, drunk, sold. Check that is or are is never missing.", "minWords": 16 },
        { "id": "pvp-w2", "q": "Describe what happens at your school or at home every day: what is cleaned, what is cooked, what is sold near you. Use by + the person once.", "brief": "At least four present passive sentences with is or are plus the third form, and one sentence with by plus a person. Check is for one thing and are for more than one.", "minWords": 20 }
      ]
    }
  ],
  "passive-past-simple": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on was / were + third form.", "uz": "was / were + uchinchi shakl bo'yicha olti savol." },
      "tasks": [
        { "id": "pvs-c1", "q": "The Registan ___ built in the 17th century.", "options": ["was", "were", "is", "did"], "answer": 0 },
        { "id": "pvs-c2", "q": "These houses ___ built 100 years ago.", "options": ["was", "were", "is", "does"], "answer": 1 },
        { "id": "pvs-c3", "q": "The letter was ___ in English.", "options": ["write", "wrote", "written", "writing"], "answer": 2 },
        { "id": "pvs-c4", "q": "Negative: The letter ___ sent yesterday.", "options": ["wasn't", "didn't", "isn't", "doesn't"], "answer": 0 },
        { "id": "pvs-c5", "q": "___ the plov cooked by your father?", "options": ["Was", "Did", "Does", "Do"], "answer": 0 },
        { "id": "pvs-c6", "q": "Which sentence is wrong?", "options": ["The room was cleaned yesterday.", "The photos were taken in Samarkand.", "The car didn't repaired last week.", "The window was broken last night."], "answer": 2 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pvs-g1", "q": "My phone ___ made in 2020.", "accept": ["was"], "hint": "one word" },
        { "id": "pvs-g2", "q": "The photos ___ taken in Samarkand.", "accept": ["were"], "hint": "one word" },
        { "id": "pvs-g3", "q": "The Registan was ___ (build) in the 17th century.", "accept": ["built"], "hint": "third form" },
        { "id": "pvs-g4", "q": "The window was ___ (break) last night.", "accept": ["broken"], "hint": "third form" },
        { "id": "pvs-g5", "q": "The letter ___ (not write) in Russian.", "accept": ["wasn't written", "was not written"], "hint": "negative, not didn't" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pvs-o1", "q": "Build the sentence.", "words": ["century", "built", "The", "17th", "Registan", "the", "was", "in"], "accept": ["The Registan was built in the 17th century"] },
        { "id": "pvs-o2", "q": "Build the sentence.", "words": ["ago", "built", "houses", "These", "long", "were"], "accept": ["These houses were built long ago"] },
        { "id": "pvs-o3", "q": "Build the question.", "words": ["father", "plov", "cooked", "Was", "your", "the", "by"], "accept": ["Was the plov cooked by your father"] },
        { "id": "pvs-o4", "q": "Build the sentence.", "words": ["Samarkand", "taken", "photos", "were", "The", "in"], "accept": ["The photos were taken in Samarkand"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pvs-f1", "q": "The Registan was build in the 17th century.", "accept": ["The Registan was built in the 17th century"], "hint": "build → built" },
        { "id": "pvs-f2", "q": "These houses was built 100 years ago.", "accept": ["These houses were built 100 years ago"], "hint": "more than one → were" },
        { "id": "pvs-f3", "q": "The letter didn't written.", "accept": ["The letter wasn't written", "The letter was not written"], "hint": "wasn't, not didn't" },
        { "id": "pvs-f4", "q": "The Registan built in the 17th century.", "accept": ["The Registan was built in the 17th century"], "hint": "add was" },
        { "id": "pvs-f5", "q": "The car didn't repaired last week.", "accept": ["The car wasn't repaired last week", "The car was not repaired last week"], "hint": "wasn't + third form" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each active sentence to its passive.", "uz": "Har bir aniq nisbatdagi gapni majhul shakli bilan ulang." },
      "tasks": [
        {
          "id": "pvs-m1",
          "q": "Match the active sentence to the passive one.",
          "pairs": [
            ["They built this house in 1990.", "This house was built in 1990."],
            ["My father cooked the plov.", "The plov was cooked by my father."],
            ["Ali wrote the letter.", "The letter was written by Ali."],
            ["They took these photos in Samarkand.", "These photos were taken in Samarkand."],
            ["Someone broke the window.", "The window was broken."]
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
        { "id": "pvs-t1", "q": "Registon 17-asrda qurilgan.", "uz": "Bitta gap.", "brief": "Expected: 'The Registan was built in the 17th century.' One thing so was, and the third form built, not build." },
        { "id": "pvs-t2", "q": "Bu uylar ancha oldin qurilgan.", "uz": "Bitta gap.", "brief": "Expected: 'These houses were built long ago.' Accept many years ago. More than one so were, plus built." },
        { "id": "pvs-t3", "q": "Xat rus tilida yozilmagan.", "uz": "Bitta gap.", "brief": "Expected: 'The letter wasn't written in Russian.' Accept was not written. Must be wasn't, never didn't written." },
        { "id": "pvs-t4", "q": "Palovni dadam pishirdi.", "uz": "Bitta gap.", "brief": "Expected: 'The plov was cooked by my father.' Accept my dad. was plus cooked, and the doer takes by." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pvs-e1", "q": "How do you build the past passive? Give one example.", "brief": "Looking for: was or were plus the third form of the verb. One correct example such as The Registan was built in the 17th century.", "minWords": 8 },
        { "id": "pvs-e2", "q": "Why is \"The letter didn't written\" wrong? Correct it and explain.", "brief": "Looking for: the passive negative uses wasn't or weren't plus the third form, never didn't. The corrected sentence 'The letter wasn't written' should appear.", "minWords": 10 },
        { "id": "pvs-e3", "q": "How do you ask a question in the past passive, and how do you answer it? Show one question and one short answer.", "brief": "Looking for: put Was or Were first, then the thing, then the third form; answer with Yes, it was or No, it wasn't. One question and one short answer.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pvs-w1", "q": "Write four past passive sentences about old buildings, photos, a letter and a phone. Use was or were + the third form.", "brief": "Four past passive sentences with correct was or were and a correct third form such as built, taken, written, made. Check was for one thing and were for more than one.", "minWords": 16 },
        { "id": "pvs-w2", "q": "Write a short history of a place you know in Samarkand, Tashkent or your town: when it was built, what was found there, and one thing that was not done. Use by + the person once.", "brief": "At least four past passive sentences with was or were plus the third form, one negative with wasn't or weren't and one sentence with by plus a person. Check no didn't in the passive.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
