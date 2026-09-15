/* Practice for the grammar15 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "past-simple-time-expressions": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on past time words.", "uz": "O'tmish vaqt so'zlari bo'yicha olti savol." },
      "tasks": [
        { "id": "pst-c1", "q": "I met him two years ___.", "options": ["before", "ago", "last", "since"], "answer": 1 },
        { "id": "pst-c2", "q": "We went to the bazaar ___ week.", "options": ["last", "the last", "in last", "at last"], "answer": 0 },
        { "id": "pst-c3", "q": "She moved to Tashkent ___ 2019.", "options": ["at", "on", "in", "last"], "answer": 2 },
        { "id": "pst-c4", "q": "___ did you finish school?", "options": ["Did", "When", "Do", "Was"], "answer": 1 },
        { "id": "pst-c5", "q": "Which is correct?", "options": ["I called him yesterday night.", "I called him in last night.", "I called him at yesterday.", "I called him last night."], "answer": 3 },
        { "id": "pst-c6", "q": "They played football ___ the weekend.", "options": ["in", "at", "on", "ago"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pst-g1", "q": "I saw my uncle three days ___.", "accept": ["ago"], "hint": "one word" },
        { "id": "pst-g2", "q": "We visited Samarkand ___ year.", "accept": ["last"], "hint": "one word" },
        { "id": "pst-g3", "q": "He was born ___ 2010.", "accept": ["in"], "hint": "preposition" },
        { "id": "pst-g4", "q": "___ did you move to Tashkent? — In 2019.", "accept": ["When"], "hint": "question word" },
        { "id": "pst-g5", "q": "She ___ (visit) her grandmother yesterday.", "accept": ["visited"], "hint": "past form" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pst-o1", "q": "Build the sentence.", "words": ["year", "visited", "I", "Samarkand", "last"], "accept": ["I visited Samarkand last year"] },
        { "id": "pst-o2", "q": "Build the sentence.", "words": ["ago", "met", "years", "We", "two"], "accept": ["We met two years ago"] },
        { "id": "pst-o3", "q": "Build the question.", "words": ["move", "did", "When", "here", "you"], "accept": ["When did you move here"] },
        { "id": "pst-o4", "q": "Build the sentence.", "words": ["bazaar", "went", "They", "the", "at", "to", "weekend", "the"], "accept": ["They went to the bazaar at the weekend"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pst-f1", "q": "I came here before two days.", "accept": ["I came here two days ago"], "hint": "time + ago" },
        { "id": "pst-f2", "q": "She called me in last week.", "accept": ["She called me last week"], "hint": "no in before last" },
        { "id": "pst-f3", "q": "When you did come?", "accept": ["When did you come"], "hint": "When + did + subject" },
        { "id": "pst-f4", "q": "Yesterday night I was tired.", "accept": ["Last night I was tired", "Last night, I was tired"], "hint": "say last night" },
        { "id": "pst-f5", "q": "He started work at Monday.", "accept": ["He started work on Monday"], "hint": "on + day" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each time phrase to its missing word.", "uz": "Har bir vaqt iborasini yetishmayotgan so'ziga ulang." },
      "tasks": [
        {
          "id": "pst-m1",
          "q": "Which word completes the time phrase?",
          "pairs": [
            ["two days ___", "ago"],
            ["___ night", "last"],
            ["___ 2019", "in"],
            ["___ the weekend", "at"],
            ["___ Monday", "on"]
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
        { "id": "pst-t1", "q": "Men uni ikki yil oldin uchratganman.", "uz": "Bitta gap.", "brief": "Expected: 'I met him two years ago.' Past Simple met, and ago after the time, not before two years." },
        { "id": "pst-t2", "q": "O'tgan hafta bozorga bordik.", "uz": "Bitta gap.", "brief": "Expected: 'We went to the bazaar last week.' Must be went and last week with no in or the. Accept Last week, we went to the bazaar. Accept market." },
        { "id": "pst-t3", "q": "Toshkentga qachon keldingiz?", "uz": "Bitta savol.", "brief": "Expected: 'When did you come to Tashkent?' When plus did plus you plus plain verb come. Accept move / arrive in." },
        { "id": "pst-t4", "q": "Kecha kechqurun charchagan edim.", "uz": "Bitta gap.", "brief": "Expected: 'I was tired last night.' Accept Last night, I was tired. Must be last night, not yesterday night." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pst-e1", "q": "Where does 'ago' go in a sentence? Give one example.", "brief": "Looking for: ago comes after the time, counting back from now: two days ago, ten years ago, never ago two days. One correct example with a Past Simple verb.", "minWords": 8 },
        { "id": "pst-e2", "q": "Why is \"She called me in last week\" wrong? Correct it and explain.", "brief": "Looking for: no in and no the before last; last week stands alone. The corrected sentence 'She called me last week' should appear.", "minWords": 10 },
        { "id": "pst-e3", "q": "Where can a time word go in a sentence? Show both places with 'yesterday'.", "brief": "Looking for: at the end of the sentence, or at the start with a comma. Two examples such as I was busy yesterday and Yesterday, I was busy.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pst-w1", "q": "Write four sentences about your past. Use a different time word in each: yesterday, last week, two years ago, in 2019.", "brief": "Four Past Simple sentences, each with a different past time word placed at the end or at the start with a comma. Check ago after the time, no in before last, in before a year.", "minWords": 16 },
        { "id": "pst-w2", "q": "Write a short note about last weekend: where you went, who you met, and what you did. Use at least three time words.", "brief": "At least four Past Simple sentences with correct past verbs and at least three time words such as at the weekend, last night, on Sunday, two days ago. Check last night, not yesterday night.", "minWords": 20 }
      ]
    }
  ],
  "past-continuous-form": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on was / were + -ing.", "uz": "was / were + -ing bo'yicha olti savol." },
      "tasks": [
        { "id": "pctf-c1", "q": "At 9 o'clock I ___ sleeping.", "options": ["am", "were", "was", "did"], "answer": 2 },
        { "id": "pctf-c2", "q": "They ___ playing football.", "options": ["was", "were", "did", "are"], "answer": 1 },
        { "id": "pctf-c3", "q": "She was ___ a book.", "options": ["read", "reads", "readed", "reading"], "answer": 3 },
        { "id": "pctf-c4", "q": "run → ", "options": ["runing", "running", "runeing", "runned"], "answer": 1 },
        { "id": "pctf-c5", "q": "___ you watching TV at 8?", "options": ["Was", "Did", "Were", "Do"], "answer": 2 },
        { "id": "pctf-c6", "q": "\"Were you studying?\" — \"Yes, ___.\"", "options": ["I did", "I was", "I were", "I am"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pctf-g1", "q": "It ___ raining all day.", "accept": ["was"], "hint": "one word" },
        { "id": "pctf-g2", "q": "We ___ waiting for the bus.", "accept": ["were"], "hint": "one word" },
        { "id": "pctf-g3", "q": "He was ___ (make) plov at 7.", "accept": ["making"], "hint": "drop the e" },
        { "id": "pctf-g4", "q": "They were ___ (sit) in the kitchen.", "accept": ["sitting"], "hint": "double the t" },
        { "id": "pctf-g5", "q": "I ___ sleeping at midnight. (negative)", "accept": ["wasn't", "was not"], "hint": "negative form" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pctf-o1", "q": "Build the sentence.", "words": ["sleeping", "9", "I", "at", "was", "yesterday"], "accept": ["I was sleeping at 9 yesterday", "Yesterday I was sleeping at 9"] },
        { "id": "pctf-o2", "q": "Build the question.", "words": ["TV", "you", "watching", "Were"], "accept": ["Were you watching TV"] },
        { "id": "pctf-o3", "q": "Build the negative sentence.", "words": ["football", "not", "They", "playing", "were"], "accept": ["They were not playing football"] },
        { "id": "pctf-o4", "q": "Build the question.", "words": ["doing", "8", "What", "you", "at", "were"], "accept": ["What were you doing at 8"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pctf-f1", "q": "I was sleep at 9.", "accept": ["I was sleeping at 9"], "hint": "add -ing" },
        { "id": "pctf-f2", "q": "They was playing football.", "accept": ["They were playing football"], "hint": "they → were" },
        { "id": "pctf-f3", "q": "He was runing to the bus.", "accept": ["He was running to the bus"], "hint": "double the n" },
        { "id": "pctf-f4", "q": "Did you were sleeping?", "accept": ["Were you sleeping"], "hint": "were asks by itself" },
        { "id": "pctf-f5", "q": "She weren't cooking.", "accept": ["She wasn't cooking", "She was not cooking"], "hint": "she → was" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each verb to its -ing form.", "uz": "Har bir fe'lni -ing shakliga ulang." },
      "tasks": [
        {
          "id": "pctf-m1",
          "q": "Match the verb to its -ing form.",
          "pairs": [
            ["sleep", "sleeping"],
            ["make", "making"],
            ["run", "running"],
            ["lie", "lying"],
            ["sit", "sitting"]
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
        { "id": "pctf-t1", "q": "Kecha soat 9 da uxlayotgan edim.", "uz": "Bitta gap.", "brief": "Expected: 'I was sleeping at 9 o'clock yesterday.' was plus sleeping; accept at 9 without o'clock and yesterday at the start." },
        { "id": "pctf-t2", "q": "Ular futbol o'ynamayotgan edi.", "uz": "Bitta gap.", "brief": "Expected: 'They weren't playing football.' Accept They were not playing. Must be were, not was, and playing with -ing." },
        { "id": "pctf-t3", "q": "Televizor ko'rayotgan edingizmi?", "uz": "Bitta savol.", "brief": "Expected: 'Were you watching TV?' Were first, then you, then watching. Not Did you were." },
        { "id": "pctf-t4", "q": "Dadam palov pishirayotgan edi.", "uz": "Bitta gap.", "brief": "Expected: 'My father was cooking plov.' Accept my dad, making plov. was plus cooking with -ing." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pctf-e1", "q": "How do you make the Past Continuous? Give one example.", "brief": "Looking for: was or were plus verb-ing; I, he, she, it take was, you, we, they take were. One correct example such as I was sleeping at 9.", "minWords": 8 },
        { "id": "pctf-e2", "q": "Why is \"They was playing\" wrong? Correct it and explain.", "brief": "Looking for: they takes were, not was. The corrected sentence 'They were playing' should appear.", "minWords": 8 },
        { "id": "pctf-e3", "q": "What happens to the spelling of 'run' and 'make' when you add -ing? Explain the two rules.", "brief": "Looking for: run doubles the last consonant, running, because of short vowel plus one consonant; make drops the e, making. Both forms should appear.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pctf-w1", "q": "Write four sentences about what your family was doing at 8 o'clock last night. Use was / were + -ing in each.", "brief": "Four Past Continuous sentences with the right helper: was for I, he, she, it and were for you, we, they, plus a verb ending in -ing. Check spelling of running, making, sitting.", "minWords": 16 },
        { "id": "pctf-w2", "q": "Describe a moment yesterday: what you were doing, what the weather was doing, and what your friends were doing. Include one question, for example What were you doing at 6?", "brief": "At least four Past Continuous sentences and one question with Were or What were first. Check was / were agreement and the -ing on every main verb.", "minWords": 20 }
      ]
    }
  ],
  "past-continuous-vs-past-simple": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on the long and the short action.", "uz": "Uzun va qisqa ish bo'yicha olti savol." },
      "tasks": [
        { "id": "pcv-c1", "q": "I ___ when he called.", "options": ["cooked", "was cooking", "cook", "am cooking"], "answer": 1 },
        { "id": "pcv-c2", "q": "I was cooking when he ___.", "options": ["was calling", "calls", "called", "call"], "answer": 2 },
        { "id": "pcv-c3", "q": "She was sleeping ___ the phone rang.", "options": ["while", "ago", "when", "last"], "answer": 2 },
        { "id": "pcv-c4", "q": "___ I was walking, I saw Ali.", "options": ["While", "Ago", "Last", "Then"], "answer": 0 },
        { "id": "pcv-c5", "q": "Which is correct?", "options": ["When he called I cooking.", "When he was calling, I cooked.", "When he called, I cook.", "When he called, I was cooking."], "answer": 3 },
        { "id": "pcv-c6", "q": "\"I was cooking when he called.\" Which action started first?", "options": ["cooking", "calling", "both at the same time", "we don't know"], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pcv-g1", "q": "I ___ (watch) TV when you called.", "accept": ["was watching"], "hint": "long action" },
        { "id": "pcv-g2", "q": "She was reading when the lights ___ (go) out.", "accept": ["went"], "hint": "short action" },
        { "id": "pcv-g3", "q": "We were having tea ___ my uncle arrived.", "accept": ["when"], "hint": "joining word" },
        { "id": "pcv-g4", "q": "___ they were playing football, Ali fell.", "accept": ["While"], "hint": "joining word" },
        { "id": "pcv-g5", "q": "Ali ___ (break) his leg while he was playing football.", "accept": ["broke"], "hint": "short action" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pcv-o1", "q": "Build the sentence.", "words": ["called", "was", "when", "I", "he", "cooking"], "accept": ["I was cooking when he called"] },
        { "id": "pcv-o2", "q": "Build the sentence.", "words": ["rang", "sleeping", "phone", "She", "when", "the", "was"], "accept": ["She was sleeping when the phone rang"] },
        { "id": "pcv-o3", "q": "Build the sentence.", "words": ["Ali", "walking", "While", "I", "saw", "I", "was"], "accept": ["While I was walking I saw Ali"] },
        { "id": "pcv-o4", "q": "Build the sentence.", "words": ["tea", "arrived", "we", "having", "When", "he", "were"], "accept": ["When he arrived we were having tea"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pcv-f1", "q": "I cooked when he called.", "accept": ["I was cooking when he called"], "hint": "long action → was cooking" },
        { "id": "pcv-f2", "q": "I was cooking when he was calling.", "accept": ["I was cooking when he called"], "hint": "short action → called" },
        { "id": "pcv-f3", "q": "While I walked, I saw Ali.", "accept": ["While I was walking, I saw Ali", "While I was walking I saw Ali"], "hint": "while + was doing" },
        { "id": "pcv-f4", "q": "She read when the lights went out.", "accept": ["She was reading when the lights went out"], "hint": "long action → was reading" },
        { "id": "pcv-f5", "q": "They were playing football when Ali was falling.", "accept": ["They were playing football when Ali fell"], "hint": "short action → fell" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each long action to the short action that cut it.", "uz": "Har bir uzun ishni uni kesgan qisqa ishga ulang." },
      "tasks": [
        {
          "id": "pcv-m1",
          "q": "Match the long action to the short one.",
          "pairs": [
            ["I was cooking", "when he called."],
            ["You were sleeping", "when the phone rang."],
            ["He was walking home", "when it started to rain."],
            ["We were having tea", "when my uncle arrived."],
            ["They were playing football", "when Ali fell."]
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
        { "id": "pcv-t1", "q": "Ovqat pishirayotgan edim, u qo'ng'iroq qildi.", "uz": "Bitta gap.", "brief": "Expected: 'I was cooking when he called.' Long action was cooking, short action called, joined by when. Accept she for u." },
        { "id": "pcv-t2", "q": "Telefon jiringlaganda u (qiz) uxlayotgan edi.", "uz": "Bitta gap.", "brief": "Expected: 'She was sleeping when the phone rang.' Accept When the phone rang, she was sleeping. rang is Past Simple, sleeping with was." },
        { "id": "pcv-t3", "q": "Yurayotganimda Alini ko'rdim.", "uz": "Bitta gap.", "brief": "Expected: 'While I was walking, I saw Ali.' Accept I saw Ali while I was walking. while plus was walking, saw in Past Simple." },
        { "id": "pcv-t4", "q": "Men ovqat pishirayotgan edim, u (qiz) dars qilayotgan edi.", "uz": "Bitta gap.", "brief": "Expected: 'I was cooking while she was studying.' Two long actions, both Past Continuous, joined by while." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pcv-e1", "q": "Which action is Past Continuous and which is Past Simple in \"I was cooking when he called\"? Why?", "brief": "Looking for: was cooking is the long background action already happening; called is the short action that cuts in. Long gets Past Continuous, short gets Past Simple.", "minWords": 10 },
        { "id": "pcv-e2", "q": "Why is \"While I walked, I saw Ali\" wrong? Correct it and explain.", "brief": "Looking for: while goes with the long action, so it needs was walking. The corrected sentence 'While I was walking, I saw Ali' should appear.", "minWords": 10 },
        { "id": "pcv-e3", "q": "When do you need a comma in a sentence with when or while? Give one example with a comma and one without.", "brief": "Looking for: when or while clause first, comma; clause second, no comma. Examples like When he called, I was cooking and I was cooking when he called.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pcv-w1", "q": "Write four sentences with when or while. In each, one long action and one short action.", "brief": "Four sentences, each with a Past Continuous long action and a Past Simple short action, joined by when or while. Check that after when the short action is Past Simple and after while the long one is Past Continuous.", "minWords": 16 },
        { "id": "pcv-w2", "q": "Tell a short story: what you were doing yesterday evening when something happened — the phone rang, the lights went out, or a friend knocked at the door.", "brief": "At least four sentences: Past Continuous for the background, Past Simple for the events that interrupted, correct use of when and while, and a comma when the clause comes first.", "minWords": 20 }
      ]
    }
  ],
  "used-to": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on used to.", "uz": "Used to bo'yicha olti savol." },
      "tasks": [
        { "id": "ut-c1", "q": "I ___ live in a village.", "options": ["use to", "used to", "used", "using to"], "answer": 1 },
        { "id": "ut-c2", "q": "She didn't ___ like tea.", "options": ["used to", "uses to", "use to", "using to"], "answer": 2 },
        { "id": "ut-c3", "q": "___ you use to play football?", "options": ["Do", "Were", "Was", "Did"], "answer": 3 },
        { "id": "ut-c4", "q": "He used to ___ long hair.", "options": ["have", "has", "had", "having"], "answer": 0 },
        { "id": "ut-c5", "q": "Which is correct? (how many times)", "options": ["I used to go there twice.", "I use to go there twice.", "I went there twice.", "I used to went twice."], "answer": 2 },
        { "id": "ut-c6", "q": "\"I used to play football.\" Do I play now?", "options": ["Yes, every day", "No, not anymore", "Only on Sundays", "Yes, more than before"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ut-g1", "q": "We ___ to walk to school. (past habit)", "accept": ["used"], "hint": "one word" },
        { "id": "ut-g2", "q": "I didn't ___ to eat fish.", "accept": ["use"], "hint": "no d" },
        { "id": "ut-g3", "q": "___ she use to live here?", "accept": ["Did"], "hint": "one word" },
        { "id": "ut-g4", "q": "They used to ___ (live) in Bukhara.", "accept": ["live"], "hint": "plain verb" },
        { "id": "ut-g5", "q": "It used to ___ a school, but now it is a shop.", "accept": ["be"], "hint": "plain verb" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "ut-o1", "q": "Build the sentence.", "words": ["village", "used", "I", "a", "live", "to", "in"], "accept": ["I used to live in a village"] },
        { "id": "ut-o2", "q": "Build the negative sentence.", "words": ["tea", "not", "She", "use", "did", "like", "to"], "accept": ["She did not use to like tea"] },
        { "id": "ut-o3", "q": "Build the question.", "words": ["football", "use", "you", "Did", "play", "to"], "accept": ["Did you use to play football"] },
        { "id": "ut-o4", "q": "Build the sentence.", "words": ["hair", "to", "He", "long", "have", "used"], "accept": ["He used to have long hair"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ut-f1", "q": "I use to play football.", "accept": ["I used to play football"], "hint": "positive needs the d" },
        { "id": "ut-f2", "q": "I didn't used to like tea.", "accept": ["I didn't use to like tea", "I did not use to like tea"], "hint": "after didn't — no d" },
        { "id": "ut-f3", "q": "She used to playing tennis.", "accept": ["She used to play tennis"], "hint": "plain verb" },
        { "id": "ut-f4", "q": "I used to go to Samarkand twice.", "accept": ["I went to Samarkand twice"], "hint": "how many times → Past Simple" },
        { "id": "ut-f5", "q": "Did you used to live here?", "accept": ["Did you use to live here"], "hint": "after Did — no d" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each sentence start to its ending.", "uz": "Har bir gap boshini o'z oxiriga ulang." },
      "tasks": [
        {
          "id": "ut-m1",
          "q": "Match the beginning to the ending.",
          "pairs": [
            ["I used to", "live in a village."],
            ["She didn't use to", "like tea."],
            ["Did you use to", "have long hair?"],
            ["I went to Samarkand", "twice last year."],
            ["I usually", "play football these days."]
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
        { "id": "ut-t1", "q": "Men qishloqda yashardim, hozir esa Toshkentda yashayman.", "uz": "Bitta gap.", "brief": "Expected: 'I used to live in a village, but now I live in Tashkent.' used to with d, plain verb live, then but now with Present Simple." },
        { "id": "ut-t2", "q": "U (qiz) choyni yoqtirmasdi.", "uz": "Bitta gap.", "brief": "Expected: 'She didn't use to like tea.' Accept did not use to. Must be use to without d after didn't." },
        { "id": "ut-t3", "q": "Ilgari futbol o'ynardingizmi?", "uz": "Bitta savol.", "brief": "Expected: 'Did you use to play football?' Did first, use to without d, plain verb play." },
        { "id": "ut-t4", "q": "Uning (o'g'il) sochi uzun edi.", "uz": "Bitta gap.", "brief": "Expected: 'He used to have long hair.' Accept He had long hair as a weaker answer, but used to have is the target: plain verb have after used to." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ut-e1", "q": "What does 'used to' mean? Give one example with 'but now'.", "brief": "Looking for: a past habit or state that is finished, not true now. One example such as I used to live in a village, but now I live in Tashkent.", "minWords": 10 },
        { "id": "ut-e2", "q": "Why is \"I didn't used to like tea\" wrong? Correct it and explain.", "brief": "Looking for: after didn't and Did the past is on did, so it is use to with no d. The corrected sentence 'I didn't use to like tea' should appear.", "minWords": 10 },
        { "id": "ut-e3", "q": "When do you use Past Simple instead of used to? Give one example.", "brief": "Looking for: for one time or how many times, once, twice, three times, use Past Simple, not used to. Example like I went to Samarkand twice.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "ut-w1", "q": "Write four sentences about your childhood with used to: where you lived, what you played, what you liked and what you didn't like.", "brief": "Four sentences with used to plus a plain verb, at least one negative with didn't use to. Check the d: used to in the positive, use to after didn't.", "minWords": 16 },
        { "id": "ut-w2", "q": "Write a short note about how your life has changed: three things you used to do and what you usually do now.", "brief": "At least three used to sentences for the past and at least two Present Simple sentences with usually or these days for now. Check but now, plain verb after used to, and no used to for how many times.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
