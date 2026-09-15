/* Practice for the grammar14 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "tenses-so-far-review": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on the five tenses.", "uz": "Beshta zamon bo'yicha olti savol." },
      "tasks": [
        { "id": "trv-c1", "q": "I ___ tea every morning.", "options": ["am drinking", "drink", "drank", "will drink"], "answer": 1 },
        { "id": "trv-c2", "q": "Look! Dad ___ tea now.", "options": ["makes", "is making", "made", "will make"], "answer": 1 },
        { "id": "trv-c3", "q": "We ___ to the bazaar yesterday.", "options": ["go", "are going", "went", "will go"], "answer": 2 },
        { "id": "trv-c4", "q": "Tomorrow I ___ visit my aunt. (a plan)", "options": ["visit", "am going to", "visited", "going to"], "answer": 1 },
        { "id": "trv-c5", "q": "The phone is ringing. — I ___ answer it.", "options": ["will", "am going", "did", "do"], "answer": 0 },
        { "id": "trv-c6", "q": "___ you go to Samarkand last week?", "options": ["Do", "Are", "Did", "Will"], "answer": 2 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "trv-g1", "q": "She ___ (go) to school by bus every day.", "accept": ["goes"], "hint": "one word" },
        { "id": "trv-g2", "q": "Listen! The baby ___ crying.", "accept": ["is"], "hint": "one word" },
        { "id": "trv-g3", "q": "Last week we ___ (visit) Samarkand.", "accept": ["visited"], "hint": "past form" },
        { "id": "trv-g4", "q": "I ___ going to play football tomorrow.", "accept": ["am"], "hint": "one word" },
        { "id": "trv-g5", "q": "I think our team ___ win.", "accept": ["will"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "trv-o1", "q": "Build the sentence. (a habit)", "words": ["tea", "I", "morning", "drink", "every"], "accept": ["I drink tea every morning"] },
        { "id": "trv-o2", "q": "Build the sentence. (now)", "words": ["reading", "now", "She", "book", "is", "a"], "accept": ["She is reading a book now"] },
        { "id": "trv-o3", "q": "Build the sentence. (the past)", "words": ["week", "went", "We", "Samarkand", "last", "to"], "accept": ["We went to Samarkand last week"] },
        { "id": "trv-o4", "q": "Build the question. (a plan)", "words": ["to", "you", "football", "Are", "going", "tomorrow", "play"], "accept": ["Are you going to play football tomorrow"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "trv-f1", "q": "I am go to school every day.", "accept": ["I go to school every day"], "hint": "a habit, no be" },
        { "id": "trv-f2", "q": "Yesterday I go to the bazaar.", "accept": ["Yesterday I went to the bazaar"], "hint": "past verb" },
        { "id": "trv-f3", "q": "She is play football now.", "accept": ["She is playing football now", "She's playing football now"], "hint": "add -ing" },
        { "id": "trv-f4", "q": "He is going to school every day.", "accept": ["He goes to school every day"], "hint": "every day = habit" },
        { "id": "trv-f5", "q": "Did you went to Tashkent?", "accept": ["Did you go to Tashkent"], "hint": "plain verb after did" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each time word to its tense.", "uz": "Har bir vaqt so'zini o'z zamoniga ulang." },
      "tasks": [
        {
          "id": "trv-m1",
          "q": "Match the time word to the tense.",
          "pairs": [
            ["every day", "Present Simple"],
            ["at the moment", "Present Continuous"],
            ["yesterday", "Past Simple"],
            ["tomorrow (a plan)", "going to"],
            ["I think / maybe", "will"]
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
        { "id": "trv-t1", "q": "Men har kuni maktabga avtobusda boraman.", "uz": "Bitta gap.", "brief": "Expected: 'I go to school by bus every day.' Present Simple, no be, no -ing. Every day must appear." },
        { "id": "trv-t2", "q": "Qarang! Dadam choy damlayapti.", "uz": "Bitta gap.", "brief": "Expected: 'Look! Dad is making tea.' Present Continuous: is plus making. Accept my father / my dad." },
        { "id": "trv-t3", "q": "Biz kecha bozorga bordik.", "uz": "Bitta gap.", "brief": "Expected: 'We went to the bazaar yesterday.' Past Simple went, not go. Accept market for bazaar." },
        { "id": "trv-t4", "q": "Yakshanba kuni xolamnikiga boraman. (reja)", "uz": "Bitta gap.", "brief": "Expected: 'I am going to visit my aunt on Sunday.' Accept I'm. Must be going to plus a plain verb; accept go to my aunt's." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "trv-e1", "q": "Which tense goes with 'every day', and which with 'now'? Give one example of each.", "brief": "Looking for: every day is a habit, Present Simple; now is Present Continuous, be plus -ing. Two example sentences, one of each.", "minWords": 10 },
        { "id": "trv-e2", "q": "Why is \"Yesterday I go to the bazaar\" wrong? Correct it and explain.", "brief": "Looking for: yesterday is a finished time, so the verb must be past: went. The corrected sentence should appear.", "minWords": 10 },
        { "id": "trv-e3", "q": "What is the difference between 'going to' and 'will'? Give one example of each.", "brief": "Looking for: going to is a plan decided before or something you can see coming; will is a decision now or what you think will happen. Two examples.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "trv-w1", "q": "Write four sentences about tea: one habit, one happening now, one about yesterday, and one plan.", "brief": "Four sentences in four different tenses: Present Simple with a habit word, Present Continuous with now, Past Simple with yesterday, going to with a future word. Check the helper verb in each.", "minWords": 16 },
        { "id": "trv-w2", "q": "Write a short note about your day: what you usually do, what you are doing now, what you did yesterday and what you are going to do tomorrow.", "brief": "At least four sentences covering habit, now, past and plan, each with a matching time word and the right helper: do/does, be + -ing, did or past verb, going to.", "minWords": 20 }
      ]
    }
  ],
  "state-verbs": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on state verbs.", "uz": "Holat fe'llari bo'yicha olti savol." },
      "tasks": [
        { "id": "sv-c1", "q": "I ___ the answer.", "options": ["am knowing", "know", "knowing", "am know"], "answer": 1 },
        { "id": "sv-c2", "q": "She ___ some water now.", "options": ["is wanting", "wants", "want", "wanting"], "answer": 1 },
        { "id": "sv-c3", "q": "___ you understand me?", "options": ["Are", "Do", "Is", "Am"], "answer": 1 },
        { "id": "sv-c4", "q": "This phone ___ to my sister.", "options": ["is belonging", "belongs", "belong", "belonging"], "answer": 1 },
        { "id": "sv-c5", "q": "Which is correct?", "options": ["I'm loving plov.", "I love plov.", "I loving plov.", "I am love plov."], "answer": 1 },
        { "id": "sv-c6", "q": "I'm ___ a shower. Call me later.", "options": ["have", "having", "has", "had"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "sv-g1", "q": "I ___ (know) your brother.", "accept": ["know"], "hint": "one word" },
        { "id": "sv-g2", "q": "He ___ (want) a new phone.", "accept": ["wants"], "hint": "add -s" },
        { "id": "sv-g3", "q": "___ you like this song?", "accept": ["Do"], "hint": "one word" },
        { "id": "sv-g4", "q": "My uncle ___ (have) a shop in the bazaar.", "accept": ["has"], "hint": "one word" },
        { "id": "sv-g5", "q": "I ___ understand. Speak slowly, please.", "accept": ["don't", "do not"], "hint": "negative form" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "sv-o1", "q": "Build the sentence.", "words": ["brother", "know", "I", "your"], "accept": ["I know your brother"] },
        { "id": "sv-o2", "q": "Build the question.", "words": ["tea", "you", "some", "Do", "want"], "accept": ["Do you want some tea"] },
        { "id": "sv-o3", "q": "Build the negative sentence.", "words": ["understand", "She", "question", "not", "the", "does"], "accept": ["She does not understand the question"] },
        { "id": "sv-o4", "q": "Build the sentence.", "words": ["to", "phone", "belongs", "This", "me"], "accept": ["This phone belongs to me"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "sv-f1", "q": "I'm knowing him.", "accept": ["I know him"], "hint": "know is a state" },
        { "id": "sv-f2", "q": "She is wanting some water.", "accept": ["She wants some water"], "hint": "want is a state" },
        { "id": "sv-f3", "q": "Are you understanding me?", "accept": ["Do you understand me"], "hint": "ask with do" },
        { "id": "sv-f4", "q": "I'm having a car.", "accept": ["I have a car"], "hint": "have = own" },
        { "id": "sv-f5", "q": "He is needing help now.", "accept": ["He needs help now"], "hint": "need is a state" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each verb to its group.", "uz": "Har bir fe'lni o'z guruhiga ulang." },
      "tasks": [
        {
          "id": "sv-m1",
          "q": "Match the verb to its group.",
          "pairs": [
            ["know", "thinking — a state"],
            ["love", "feeling — a state"],
            ["belong to", "having — a state"],
            ["hear", "senses — a state"],
            ["play", "action — -ing is fine"]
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
        { "id": "sv-t1", "q": "Men akangizni bilaman.", "uz": "Bitta gap.", "brief": "Expected: 'I know your brother.' Present Simple know, not am knowing." },
        { "id": "sv-t2", "q": "U (qiz) hozir choy istaydi.", "uz": "Bitta gap.", "brief": "Expected: 'She wants some tea now.' Must be wants with -s, not is wanting, even with now. Accept without some." },
        { "id": "sv-t3", "q": "Meni tushunyapsizmi?", "uz": "Bitta savol.", "brief": "Expected: 'Do you understand me?' The question uses Do, not Are you understanding." },
        { "id": "sv-t4", "q": "Bu sumka singlimga tegishli.", "uz": "Bitta gap.", "brief": "Expected: 'This bag belongs to my sister.' belongs with -s, no -ing. Accept 'This bag is my sister's.'" }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "sv-e1", "q": "What is a state verb? Give two examples and one sentence.", "brief": "Looking for: verbs about thinking, feeling, having or senses, not actions; they stay in the Present Simple, no -ing. Two verbs such as know, want, like, need, and one correct sentence.", "minWords": 10 },
        { "id": "sv-e2", "q": "Why is \"I'm knowing him\" wrong? Correct it and explain.", "brief": "Looking for: know is a state, it lives in your head, so no be and no -ing even for now. The corrected sentence 'I know him' should appear.", "minWords": 10 },
        { "id": "sv-e3", "q": "\"I have a car\" and \"I'm having a shower\" — why is one simple and one -ing?", "brief": "Looking for: have = own is a state, so simple; have a shower is an action, so -ing is fine. Both meanings named.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "sv-w1", "q": "Write four sentences about things you know, want, like and need.", "brief": "Four sentences, each with a state verb in the Present Simple: know, want, like, need. No -ing on the state verbs.", "minWords": 16 },
        { "id": "sv-w2", "q": "Write a short message to a friend about a food or a song you love. Say what you like, what you don't like, and what you want now.", "brief": "At least four sentences using love, like, don't like and want in the Present Simple. Check that now does not pull a state verb into -ing.", "minWords": 20 }
      ]
    }
  ],
  "adverbs-of-manner": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on adverbs of manner.", "uz": "Ravishlar bo'yicha olti savol." },
      "tasks": [
        { "id": "am-c1", "q": "He drives very ___.", "options": ["slow", "slowly", "slowness", "slower"], "answer": 1 },
        { "id": "am-c2", "q": "She speaks English ___.", "options": ["good", "well", "goodly", "best"], "answer": 1 },
        { "id": "am-c3", "q": "The adverb of \"happy\" is…", "options": ["happyly", "happily", "happly", "happy"], "answer": 1 },
        { "id": "am-c4", "q": "He runs ___.", "options": ["fastly", "fast", "fastily", "fasting"], "answer": 1 },
        { "id": "am-c5", "q": "Which is correct?", "options": ["a careful driver", "a carefully driver", "drive careful", "drives carefull"], "answer": 0 },
        { "id": "am-c6", "q": "Please speak ___. I can't hear you.", "options": ["loud", "loudly", "loudy", "loudily"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "am-g1", "q": "Listen ___ (careful).", "accept": ["carefully"], "hint": "add -ly" },
        { "id": "am-g2", "q": "She sings very ___ (good).", "accept": ["well"], "hint": "irregular" },
        { "id": "am-g3", "q": "They played ___ (happy).", "accept": ["happily"], "hint": "y → ily" },
        { "id": "am-g4", "q": "We work ___ (hard).", "accept": ["hard"], "hint": "no change" },
        { "id": "am-g5", "q": "The bus came ___ (late) today.", "accept": ["late"], "hint": "no change" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "am-o1", "q": "Build the sentence.", "words": ["slowly", "the", "He", "car", "drives"], "accept": ["He drives the car slowly"] },
        { "id": "am-o2", "q": "Build the sentence.", "words": ["English", "well", "She", "speaks"], "accept": ["She speaks English well"] },
        { "id": "am-o3", "q": "Build the sentence.", "words": ["carefully", "Please", "listen"], "accept": ["Please listen carefully"] },
        { "id": "am-o4", "q": "Build the sentence.", "words": ["today", "came", "bus", "late", "The"], "accept": ["The bus came late today"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "am-f1", "q": "He drives careful.", "accept": ["He drives carefully"], "hint": "how → adverb" },
        { "id": "am-f2", "q": "She sings very good.", "accept": ["She sings very well"], "hint": "good → well" },
        { "id": "am-f3", "q": "He runs fastly.", "accept": ["He runs fast"], "hint": "no change" },
        { "id": "am-f4", "q": "She speaks quietly English.", "accept": ["She speaks English quietly"], "hint": "verb + object + adverb" },
        { "id": "am-f5", "q": "My mother cooks very goodly.", "accept": ["My mother cooks very well"], "hint": "good → well" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each adjective to its adverb.", "uz": "Har bir sifatni o'z ravishiga ulang." },
      "tasks": [
        {
          "id": "am-m1",
          "q": "Match the adjective to the adverb.",
          "pairs": [
            ["slow", "slowly"],
            ["happy", "happily"],
            ["good", "well"],
            ["fast", "fast"],
            ["gentle", "gently"]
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
        { "id": "am-t1", "q": "U (o'g'il) mashinani sekin haydaydi.", "uz": "Bitta gap.", "brief": "Expected: 'He drives the car slowly.' The adverb slowly, not slow, at the end after the object." },
        { "id": "am-t2", "q": "Onam yaxshi pishiradi.", "uz": "Bitta gap.", "brief": "Expected: 'My mother cooks well.' Must be well, not good. Accept my mum / my mom." },
        { "id": "am-t3", "q": "Iltimos, diqqat bilan tinglang.", "uz": "Bitta gap.", "brief": "Expected: 'Please listen carefully.' carefully with two l, not careful." },
        { "id": "am-t4", "q": "Avtobus kech keldi.", "uz": "Bitta gap.", "brief": "Expected: 'The bus came late.' late does not change; lately is wrong here. Accept arrived late." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "am-e1", "q": "What is the difference between an adjective and an adverb? Give one example of each with 'slow'.", "brief": "Looking for: an adjective describes a thing or noun, an adverb says how you do the verb; most adverbs are adjective plus -ly. Examples like a slow bus and the bus moves slowly.", "minWords": 10 },
        { "id": "am-e2", "q": "Why is \"She sings very good\" wrong? Correct it and explain.", "brief": "Looking for: sings is a verb, so it needs an adverb; the adverb of good is well, not goodly. The corrected sentence 'She sings very well' should appear.", "minWords": 10 },
        { "id": "am-e3", "q": "Which adverbs do not change from the adjective? Name two and use one in a sentence.", "brief": "Looking for: fast, hard, late, early are the same as adjective and adverb. Two named and one correct sentence such as He runs fast or We work hard.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "am-w1", "q": "Write four sentences about your family: how they speak, cook, drive or work. Use an adverb in each.", "brief": "Four sentences, each with a verb and an adverb of manner at the end: slowly, carefully, well, hard and so on. Check well not good, and no -ly on fast, hard, late, early.", "minWords": 16 },
        { "id": "am-w2", "q": "Describe a bus ride in Tashkent. Use at least four adverbs, for example slowly, quickly, carefully, loudly, late, early.", "brief": "At least four adverbs of manner used correctly after the verb or object. Adjectives such as slow or loud should not appear where an adverb is needed.", "minWords": 20 }
      ]
    }
  ],
  "present-continuous-for-arrangements": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on arrangements with be + -ing.", "uz": "be + -ing bilan kelishilgan rejalar bo'yicha olti savol." },
      "tasks": [
        { "id": "pca-c1", "q": "I ___ Ali at 6 tomorrow.", "options": ["meet", "am meeting", "met", "meeting"], "answer": 1 },
        { "id": "pca-c2", "q": "We ___ to Istanbul on Friday.", "options": ["are flying", "fly", "flying", "are fly"], "answer": 0 },
        { "id": "pca-c3", "q": "What ___ you doing tonight?", "options": ["do", "are", "is", "does"], "answer": 1 },
        { "id": "pca-c4", "q": "___ you coming to the wedding on Sunday?", "options": ["Do", "Are", "Is", "Does"], "answer": 1 },
        { "id": "pca-c5", "q": "Which is correct?", "options": ["She is leave on Monday.", "She leaving on Monday.", "She's leaving on Monday.", "She leave on Monday."], "answer": 2 },
        { "id": "pca-c6", "q": "\"I'm meeting Ali at 6 tomorrow.\" This is…", "options": ["happening now", "a fixed plan for the future", "a habit", "the past"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pca-g1", "q": "I'm ___ (meet) my cousin at the station at 5.", "accept": ["meeting"], "hint": "add -ing" },
        { "id": "pca-g2", "q": "They ___ having dinner with us tonight.", "accept": ["are"], "hint": "one word" },
        { "id": "pca-g3", "q": "He ___ seeing the dentist tomorrow.", "accept": ["is"], "hint": "one word" },
        { "id": "pca-g4", "q": "We're ___ (leave) at 8.", "accept": ["leaving"], "hint": "drop the e" },
        { "id": "pca-g5", "q": "I'm ___ working tomorrow. It's a holiday.", "accept": ["not"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pca-o1", "q": "Build the sentence.", "words": ["Ali", "meeting", "6", "I", "at", "am"], "accept": ["I am meeting Ali at 6"] },
        { "id": "pca-o2", "q": "Build the sentence.", "words": ["Istanbul", "on", "We", "flying", "Friday", "are", "to"], "accept": ["We are flying to Istanbul on Friday"] },
        { "id": "pca-o3", "q": "Build the question.", "words": ["doing", "tonight", "What", "you", "are"], "accept": ["What are you doing tonight"] },
        { "id": "pca-o4", "q": "Build the negative sentence.", "words": ["wedding", "not", "She", "the", "coming", "is", "to"], "accept": ["She is not coming to the wedding"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pca-f1", "q": "I meet Ali at 6 tomorrow.", "accept": ["I am meeting Ali at 6 tomorrow", "I'm meeting Ali at 6 tomorrow"], "hint": "be + -ing" },
        { "id": "pca-f2", "q": "We are fly to Istanbul on Friday.", "accept": ["We are flying to Istanbul on Friday", "We're flying to Istanbul on Friday"], "hint": "add -ing" },
        { "id": "pca-f3", "q": "What do you do tonight?", "accept": ["What are you doing tonight"], "hint": "be + -ing" },
        { "id": "pca-f4", "q": "Does he playing on Saturday?", "accept": ["Is he playing on Saturday"], "hint": "is, not does" },
        { "id": "pca-f5", "q": "They coming to the wedding tomorrow.", "accept": ["They are coming to the wedding tomorrow", "They're coming to the wedding tomorrow"], "hint": "add are" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each question to its short answer.", "uz": "Har bir savolni qisqa javobiga ulang." },
      "tasks": [
        {
          "id": "pca-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            ["Are you coming tonight?", "Yes, I am."],
            ["Is he seeing the doctor tomorrow?", "No, he isn't."],
            ["Are they flying on Friday?", "Yes, they are."],
            ["Is she leaving on Monday?", "No, she isn't."],
            ["Am I playing on Saturday?", "Yes, you are."]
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
        { "id": "pca-t1", "q": "Soat 6 da Ali bilan uchrashaman.", "uz": "Bitta gap.", "brief": "Expected: 'I'm meeting Ali at 6.' Accept I am meeting. Must be be plus meeting, not I meet." },
        { "id": "pca-t2", "q": "Juma kuni Istanbulga uchamiz.", "uz": "Bitta gap.", "brief": "Expected: 'We're flying to Istanbul on Friday.' Accept We are flying. Must have flying with -ing and on Friday." },
        { "id": "pca-t3", "q": "Bugun kechqurun nima qilyapsiz?", "uz": "Bitta savol.", "brief": "Expected: 'What are you doing tonight?' are before you, doing with -ing, not What do you do." },
        { "id": "pca-t4", "q": "U (qiz) to'yga kelmayapti.", "uz": "Bitta gap.", "brief": "Expected: 'She isn't coming to the wedding.' Accept She is not coming / She's not coming. not after is." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pca-e1", "q": "When does the Present Continuous mean the future? Give one example with a time word.", "brief": "Looking for: for a fixed arrangement, agreed with someone, with a future time word like tonight, on Friday, at 6. One correct example with be plus -ing and a future time word.", "minWords": 10 },
        { "id": "pca-e2", "q": "What is the difference between \"I'm meeting Ali at 6\" and \"I'm going to call Ali\"?", "brief": "Looking for: the first is an arrangement agreed with someone, with a time; the second is my own intention, not agreed. Both forms named.", "minWords": 10 },
        { "id": "pca-e3", "q": "Why does \"I'm meeting Ali\" without a time word mean now? Add a time word and explain.", "brief": "Looking for: the form is the same as now, so only the future time word turns it into a plan. A version with tonight, tomorrow, at 6 or similar should appear.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pca-w1", "q": "Write four sentences about your fixed plans for this week. Use be + -ing and a time word in each.", "brief": "Four sentences, each with am, is or are plus -ing and a future time word: tonight, on Friday, at 6, next Monday. Verbs like meet, go, leave, have dinner are ideal.", "minWords": 16 },
        { "id": "pca-w2", "q": "Write a short message to your cousin about the weekend: say what you are doing and when, and ask what they are doing.", "brief": "At least three arrangement sentences with be plus -ing and a time word, plus one question such as What are you doing on Saturday? Check that plain Present Simple is not used for the plans.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
