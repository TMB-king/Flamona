/* Practice for the grammar22 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "comparatives-as-as-less": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on as … as and less.", "uz": "as … as va less bo'yicha olti savol." },
      "tasks": [
        { "id": "a2cmp-c1", "q": "Ali is as ___ as Bek.", "options": ["tall", "taller", "tallest", "more tall"], "answer": 0 },
        { "id": "a2cmp-c2", "q": "A bus is not as fast ___ a taxi.", "options": ["as", "than", "that", "then"], "answer": 0 },
        { "id": "a2cmp-c3", "q": "This phone is less expensive ___ that one.", "options": ["than", "as", "from", "of"], "answer": 0 },
        { "id": "a2cmp-c4", "q": "My English is ___ than last year.", "options": ["gooder", "better", "more good", "best"], "answer": 1 },
        { "id": "a2cmp-c5", "q": "Samarkand is ___ older than my town. (a big difference)", "options": ["much", "very", "a bit", "too"], "answer": 0 },
        { "id": "a2cmp-c6", "q": "The bazaar is ___ than the school.", "options": ["further", "more far", "farer", "far"], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "a2cmp-g1", "q": "My tea is as hot ___ yours.", "accept": ["as"], "hint": "one word" },
        { "id": "a2cmp-g2", "q": "Tea is not ___ expensive as coffee.", "accept": ["as"], "hint": "one word" },
        { "id": "a2cmp-g3", "q": "This bag is less expensive ___ that one.", "accept": ["than"], "hint": "one word" },
        { "id": "a2cmp-g4", "q": "Today is a ___ colder than yesterday. (a small difference)", "accept": ["bit"], "hint": "one word" },
        { "id": "a2cmp-g5", "q": "bad → ___ (comparative)", "accept": ["worse"], "hint": "one word, no -er" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "a2cmp-o1", "q": "Build the sentence.", "words": ["as", "Ali", "tall", "is", "Bek", "as"], "accept": ["Ali is as tall as Bek"] },
        { "id": "a2cmp-o2", "q": "Build the sentence.", "words": ["expensive", "not", "Tea", "as", "coffee", "is", "as"], "accept": ["Tea is not as expensive as coffee"] },
        { "id": "a2cmp-o3", "q": "Build the sentence.", "words": ["than", "phone", "less", "This", "one", "expensive", "is", "that"], "accept": ["This phone is less expensive than that one"] },
        { "id": "a2cmp-o4", "q": "Build the sentence.", "words": ["colder", "bit", "Today", "yesterday", "a", "is", "than"], "accept": ["Today is a bit colder than yesterday"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "a2cmp-f1", "q": "Ali is as taller as Bek.", "accept": ["Ali is as tall as Bek"], "hint": "plain adjective after as" },
        { "id": "a2cmp-f2", "q": "This phone is less expensive that that one.", "accept": ["This phone is less expensive than that one"], "hint": "less … than" },
        { "id": "a2cmp-f3", "q": "My English is more good than last year.", "accept": ["My English is better than last year"], "hint": "good → better" },
        { "id": "a2cmp-f4", "q": "The bazaar is more far than the school.", "accept": ["The bazaar is further than the school"], "hint": "far → further" },
        { "id": "a2cmp-f5", "q": "A bus is not as fast than a taxi.", "accept": ["A bus is not as fast as a taxi"], "hint": "not as … as" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each phrase to what it means.", "uz": "Har bir iborani ma'nosiga ulang." },
      "tasks": [
        {
          "id": "a2cmp-m1",
          "q": "What does each phrase mean?",
          "pairs": [
            ["as busy as", "the same"],
            ["not as fast as", "slower"],
            ["much bigger", "a big difference"],
            ["a bit colder", "a small difference"],
            ["further", "the comparative of far"]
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
        { "id": "a2cmp-t1", "q": "Ali Bek kabi bo'yi baland.", "uz": "Bitta gap.", "brief": "Expected: 'Ali is as tall as Bek.' Must be as tall as with the plain adjective, not as taller as and not as tall than." },
        { "id": "a2cmp-t2", "q": "Choy kofe chalik qimmat emas.", "uz": "Bitta gap.", "brief": "Expected: 'Tea is not as expensive as coffee.' Must have not as … as. Accept Tea is less expensive than coffee." },
        { "id": "a2cmp-t3", "q": "Bu telefon anavisidan arzonroq.", "uz": "Bitta gap.", "brief": "Expected: 'This phone is less expensive than that one.' less plus plain adjective plus than, not that. Accept cheaper than." },
        { "id": "a2cmp-t4", "q": "Toshkent mening shahrimdan ancha katta.", "uz": "Bitta gap.", "brief": "Expected: 'Tashkent is much bigger than my town.' much before the comparative, not very. Accept my city or my village." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "a2cmp-e1", "q": "What does 'as … as' mean, and what shape does the adjective take between them? Give one example.", "brief": "Looking for: as … as means the two things are the same, and the adjective stays plain, as tall as, never as taller as. One correct example.", "minWords": 10 },
        { "id": "a2cmp-e2", "q": "Why is \"My English is more good than last year\" wrong? Correct it and explain.", "brief": "Looking for: good is irregular, it becomes better, so more good is never used. The corrected sentence 'My English is better than last year' should appear.", "minWords": 10 },
        { "id": "a2cmp-e3", "q": "What is the difference between 'much colder' and 'a bit colder'? Give one example of each.", "brief": "Looking for: much means a big difference, a bit means a small one, and both go in front of the comparative. Two examples such as much colder today and a bit colder than yesterday.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "a2cmp-w1", "q": "Compare a bus and a taxi in four sentences. Use as … as, not as … as, less … than and much or a bit.", "brief": "Four comparing sentences using all four patterns at least once. Check the plain adjective between as and as, less with than, and much or a bit in front of the comparative.", "minWords": 16 },
        { "id": "a2cmp-w2", "q": "Compare your town with Tashkent or Samarkand: size, price of things, the weather, and the bazaar. Use better, worse or further once.", "brief": "At least four comparing sentences with correct as … as, not as … as or less … than, and at least one of better, worse, further used correctly instead of more good, more bad or more far.", "minWords": 20 }
      ]
    }
  ],
  "ed-ing-adjectives": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on -ed and -ing adjectives.", "uz": "-ed va -ing sifatlari bo'yicha olti savol." },
      "tasks": [
        { "id": "edi-c1", "q": "The film was very ___.", "options": ["bored", "boring", "bore", "bores"], "answer": 1 },
        { "id": "edi-c2", "q": "I am ___. There is nothing to do.", "options": ["boring", "bored", "bore", "boredly"], "answer": 1 },
        { "id": "edi-c3", "q": "Are you ___ in history?", "options": ["interesting", "interest", "interested", "interests"], "answer": 2 },
        { "id": "edi-c4", "q": "The trip to Samarkand was long and ___.", "options": ["tired", "tiring", "tire", "tires"], "answer": 1 },
        { "id": "edi-c5", "q": "-ed adjectives tell us…", "options": ["what the thing is like", "how a person feels", "the past time", "a plan"], "answer": 1 },
        { "id": "edi-c6", "q": "The children were excited because the match was ___.", "options": ["excited", "excite", "exciting", "excitedly"], "answer": 2 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "edi-g1", "q": "The film was very ___. (bore)", "accept": ["boring"], "hint": "the thing → -ing" },
        { "id": "edi-g2", "q": "I am ___ after the trip. (tire)", "accept": ["tired"], "hint": "a person → -ed" },
        { "id": "edi-g3", "q": "My sister is interested ___ music.", "accept": ["in"], "hint": "preposition" },
        { "id": "edi-g4", "q": "The news was ___. (surprise)", "accept": ["surprising"], "hint": "the thing → -ing" },
        { "id": "edi-g5", "q": "We are ___ about the football match. (excite)", "accept": ["excited"], "hint": "people → -ed" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "edi-o1", "q": "Build the sentence.", "words": ["boring", "film", "The", "very", "was"], "accept": ["The film was very boring"] },
        { "id": "edi-o2", "q": "Build the sentence.", "words": ["boring", "am", "because", "I", "the", "bored", "lesson", "is"], "accept": ["I am bored because the lesson is boring"] },
        { "id": "edi-o3", "q": "Build the question.", "words": ["football", "you", "interested", "Are", "in"], "accept": ["Are you interested in football"] },
        { "id": "edi-o4", "q": "Build the sentence.", "words": ["tiring", "trip", "was", "The", "Samarkand", "to"], "accept": ["The trip to Samarkand was tiring"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "edi-f1", "q": "I am boring today.", "accept": ["I am bored today", "I'm bored today"], "hint": "a person → -ed" },
        { "id": "edi-f2", "q": "The film was bored.", "accept": ["The film was boring"], "hint": "the thing → -ing" },
        { "id": "edi-f3", "q": "I am very interesting in football.", "accept": ["I am very interested in football", "I'm very interested in football"], "hint": "a person is interested in" },
        { "id": "edi-f4", "q": "The trip was tired.", "accept": ["The trip was tiring"], "hint": "the trip makes you tired" },
        { "id": "edi-f5", "q": "We were exciting about the match.", "accept": ["We were excited about the match"], "hint": "people → -ed" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each feeling word to the word for the thing.", "uz": "Har bir his-tuyg'u so'zini narsa so'ziga ulang." },
      "tasks": [
        {
          "id": "edi-m1",
          "q": "Match the -ed word to its -ing word.",
          "pairs": [
            ["bored", "boring"],
            ["tired", "tiring"],
            ["interested", "interesting"],
            ["excited", "exciting"],
            ["surprised", "surprising"]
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
        { "id": "edi-t1", "q": "Kino juda zerikarli edi.", "uz": "Bitta gap.", "brief": "Expected: 'The film was very boring.' The film is the thing, so boring with -ing, not bored." },
        { "id": "edi-t2", "q": "Men zerikdim, chunki dars zerikarli.", "uz": "Bitta gap.", "brief": "Expected: 'I am bored because the lesson is boring.' Both words in one sentence: bored for the person, boring for the lesson. Accept I'm bored." },
        { "id": "edi-t3", "q": "Futbolga qiziqasizmi?", "uz": "Bitta savol.", "brief": "Expected: 'Are you interested in football?' interested with -ed and the preposition in, not on and not interesting." },
        { "id": "edi-t4", "q": "Sayohat charchatadigan edi, men esa charchadim.", "uz": "Bitta gap.", "brief": "Expected: 'The trip was tiring and I was tired.' tiring for the trip, tired for the person. Accept so instead of and." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "edi-e1", "q": "What is the difference between 'bored' and 'boring'? Give one example of each.", "brief": "Looking for: -ed is how a person feels, -ing is what the thing is like. Two examples such as I am bored and the lesson is boring.", "minWords": 10 },
        { "id": "edi-e2", "q": "Why is \"I am boring\" a strange thing to say about your feelings? Correct it and explain.", "brief": "Looking for: I am boring describes the person and means you make other people bored; the feeling needs I am bored. The corrected sentence should appear.", "minWords": 10 },
        { "id": "edi-e3", "q": "Which preposition comes after 'interested'? Give one example sentence.", "brief": "Looking for: interested in, never interested on or interested at. One example such as She is interested in football.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "edi-w1", "q": "Write four sentences about a film, a book, a lesson and a trip. Say what the thing was like and how you felt.", "brief": "Four sentences using -ing for the things and -ed for the person, for example the film was boring and I was bored. Check that no thing takes -ed and no person takes -ing.", "minWords": 16 },
        { "id": "edi-w2", "q": "Write a short note about last weekend: one exciting thing, one tiring thing, and what you are interested in.", "brief": "At least four sentences with correct -ed and -ing adjectives, including exciting or excited and tiring or tired, plus one sentence with interested in. Check the preposition in.", "minWords": 20 }
      ]
    }
  ],
  "adjectives-vs-adverbs": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on adjectives and adverbs.", "uz": "Sifat va ravishlar bo'yicha olti savol." },
      "tasks": [
        { "id": "adv-c1", "q": "She speaks English ___.", "options": ["good", "well", "goodly", "the good"], "answer": 1 },
        { "id": "adv-c2", "q": "He is a ___ driver.", "options": ["careful", "carefully", "carefuly", "care"], "answer": 0 },
        { "id": "adv-c3", "q": "The tea tastes ___.", "options": ["well", "good", "goodly", "nicely"], "answer": 1 },
        { "id": "adv-c4", "q": "She closed the door ___.", "options": ["quiet", "quietly", "quietness", "quiets"], "answer": 1 },
        { "id": "adv-c5", "q": "hardly means…", "options": ["very much", "almost not", "quickly", "late"], "answer": 1 },
        { "id": "adv-c6", "q": "happy → ___ (adverb)", "options": ["happyly", "happily", "happy", "happiness"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "adv-g1", "q": "My mother is a good cook and she cooks ___.", "accept": ["well"], "hint": "one word" },
        { "id": "adv-g2", "q": "Please drive ___. (careful)", "accept": ["carefully"], "hint": "add -ly" },
        { "id": "adv-g3", "q": "You look ___ today. (happy)", "accept": ["happy"], "hint": "after look → adjective" },
        { "id": "adv-g4", "q": "The children sang ___. (happy)", "accept": ["happily"], "hint": "-y becomes -ily" },
        { "id": "adv-g5", "q": "He works very ___ at school. (= a lot)", "accept": ["hard"], "hint": "one word, no -ly" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "adv-o1", "q": "Build the sentence.", "words": ["well", "English", "She", "very", "speaks"], "accept": ["She speaks English very well"] },
        { "id": "adv-o2", "q": "Build the sentence.", "words": ["driver", "a", "He", "careful", "is"], "accept": ["He is a careful driver"] },
        { "id": "adv-o3", "q": "Build the sentence.", "words": ["quietly", "the", "Please", "door", "open"], "accept": ["Please open the door quietly"] },
        { "id": "adv-o4", "q": "Build the sentence.", "words": ["good", "tea", "tastes", "The"], "accept": ["The tea tastes good"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "adv-f1", "q": "She speaks English good.", "accept": ["She speaks English well"], "hint": "after a verb → well" },
        { "id": "adv-f2", "q": "He drives very careful.", "accept": ["He drives very carefully"], "hint": "How? → -ly" },
        { "id": "adv-f3", "q": "The tea tastes well.", "accept": ["The tea tastes good"], "hint": "taste takes an adjective" },
        { "id": "adv-f4", "q": "He works hardly every day.", "accept": ["He works hard every day"], "hint": "hardly means almost not" },
        { "id": "adv-f5", "q": "The children sang happyly.", "accept": ["The children sang happily"], "hint": "-y becomes -ily" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each adjective to its adverb.", "uz": "Har bir sifatni o'z ravishiga ulang." },
      "tasks": [
        {
          "id": "adv-m1",
          "q": "Match the adjective to its adverb.",
          "pairs": [
            ["quick", "quickly"],
            ["careful", "carefully"],
            ["happy", "happily"],
            ["good", "well"],
            ["fast", "fast"]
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
        { "id": "adv-t1", "q": "U ingliz tilida juda yaxshi gapiradi.", "uz": "Bitta gap.", "brief": "Expected: 'She speaks English very well.' After the verb the adverb well is needed, not good. Accept He speaks English very well." },
        { "id": "adv-t2", "q": "U ehtiyotkor haydovchi va ehtiyotkorlik bilan haydaydi.", "uz": "Bitta gap.", "brief": "Expected: 'He is a careful driver and he drives carefully.' careful before the noun, carefully after the verb." },
        { "id": "adv-t3", "q": "Choyning ta'mi yaxshi.", "uz": "Bitta gap.", "brief": "Expected: 'The tea tastes good.' taste takes an adjective, so good, never tastes well." },
        { "id": "adv-t4", "q": "Iltimos, eshikni ohista oching.", "uz": "Bitta gap.", "brief": "Expected: 'Please open the door quietly.' The adverb quietly comes after the object, not quiet." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "adv-e1", "q": "When do you use an adjective and when do you use an adverb? Give one example of each.", "brief": "Looking for: the adjective goes with a noun or after be, the adverb goes with the verb and answers How. Two examples such as a fast bus and he runs fast.", "minWords": 12 },
        { "id": "adv-e2", "q": "Why is \"She sings good\" wrong? Correct it and explain.", "brief": "Looking for: good is the adjective and well is the adverb, and after the verb sings we need well. The corrected sentence 'She sings well' should appear.", "minWords": 8 },
        { "id": "adv-e3", "q": "What is the difference between 'hard' and 'hardly'? Give one example of each.", "brief": "Looking for: hard means with a lot of effort, hardly means almost not, so they are not the same word. Two examples such as he works hard and I hardly know him.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "adv-w1", "q": "Write four sentences about people in your family: two with an adjective before a noun and two with an adverb after a verb.", "brief": "Four sentences, two with an adjective next to a noun or after be and two with an adverb after the verb. Check good with a noun and well after a verb.", "minWords": 16 },
        { "id": "adv-w2", "q": "Describe your morning: how you get up, how you drink your tea, how the bus driver drives, and how the tea tastes.", "brief": "At least four sentences mixing adjectives and adverbs correctly, including one after look, feel, sound or taste with an adjective, and adverbs ending in -ly after the verbs. Check well, hard and fast.", "minWords": 20 }
      ]
    }
  ],
  "prepositions-after-adjectives-and-verbs": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on words and their prepositions.", "uz": "So'z va uning old ko'makchisi bo'yicha olti savol." },
      "tasks": [
        { "id": "pav-c1", "q": "I am good ___ maths.", "options": ["at", "in", "on", "for"], "answer": 0 },
        { "id": "pav-c2", "q": "She is afraid ___ dogs.", "options": ["from", "of", "for", "at"], "answer": 1 },
        { "id": "pav-c3", "q": "Listen ___ the teacher!", "options": ["at", "to", "for", "on"], "answer": 1 },
        { "id": "pav-c4", "q": "We arrived ___ Samarkand at six.", "options": ["in", "at", "on", "to"], "answer": 0 },
        { "id": "pav-c5", "q": "I am looking ___ my keys.", "options": ["at", "for", "in", "on"], "answer": 1 },
        { "id": "pav-c6", "q": "After a preposition, a verb takes…", "options": ["-ed", "-ing", "to", "nothing"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pav-g1", "q": "My sister is married ___ a teacher.", "accept": ["to"], "hint": "preposition" },
        { "id": "pav-g2", "q": "Tashkent is different ___ my village.", "accept": ["from"], "hint": "preposition" },
        { "id": "pav-g3", "q": "We are waiting ___ the bus.", "accept": ["for"], "hint": "preposition" },
        { "id": "pav-g4", "q": "It depends ___ the weather.", "accept": ["on"], "hint": "preposition" },
        { "id": "pav-g5", "q": "She is good at ___ (cook) plov.", "accept": ["cooking"], "hint": "verb + -ing" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pav-o1", "q": "Build the sentence.", "words": ["at", "am", "good", "I", "football"], "accept": ["I am good at football"] },
        { "id": "pav-o2", "q": "Build the sentence.", "words": ["dogs", "is", "afraid", "She", "of"], "accept": ["She is afraid of dogs"] },
        { "id": "pav-o3", "q": "Build the sentence.", "words": ["bus", "waiting", "We", "the", "are", "for"], "accept": ["We are waiting for the bus"] },
        { "id": "pav-o4", "q": "Build the sentence.", "words": ["to", "belongs", "phone", "sister", "This", "my"], "accept": ["This phone belongs to my sister"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pav-f1", "q": "I am good in maths.", "accept": ["I am good at maths", "I'm good at maths"], "hint": "a skill takes at" },
        { "id": "pav-f2", "q": "Listen me, please.", "accept": ["Listen to me, please", "Listen to me please"], "hint": "listen + to" },
        { "id": "pav-f3", "q": "I am waiting the bus.", "accept": ["I am waiting for the bus", "I'm waiting for the bus"], "hint": "wait + for" },
        { "id": "pav-f4", "q": "She is interested on music.", "accept": ["She is interested in music"], "hint": "interested + in" },
        { "id": "pav-f5", "q": "We arrived at Tashkent on Monday.", "accept": ["We arrived in Tashkent on Monday"], "hint": "a city takes in" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each word to the ending that keeps its preposition.", "uz": "Har bir so'zni old ko'makchili davomiga ulang." },
      "tasks": [
        {
          "id": "pav-m1",
          "q": "Match the word to its ending.",
          "pairs": [
            ["good", "at maths"],
            ["interested", "in music"],
            ["afraid", "of dogs"],
            ["married", "to a doctor"],
            ["wait", "for the bus"]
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
        { "id": "pav-t1", "q": "Akam futbolda yaxshi.", "uz": "Bitta gap.", "brief": "Expected: 'My brother is good at football.' good at for a skill, not good in." },
        { "id": "pav-t2", "q": "Biz avtobusda musiqa tinglaymiz.", "uz": "Bitta gap.", "brief": "Expected: 'We listen to music on the bus.' listen always takes to, never listen music." },
        { "id": "pav-t3", "q": "Men kalitlarimni izlayapman.", "uz": "Bitta gap.", "brief": "Expected: 'I am looking for my keys.' look for means try to find. Accept I'm looking for my keys. Not look at." },
        { "id": "pav-t4", "q": "Biz Samarqandga yetib keldik, keyin bekatga yetib bordik.", "uz": "Bitta gap.", "brief": "Expected: 'We arrived in Samarkand and then arrived at the station.' arrive in for the city, arrive at for the place." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pav-e1", "q": "What is the difference between 'look at' and 'look for'? Give one example of each.", "brief": "Looking for: look at means turn your eyes to something, look for means try to find something. Two examples such as look at the board and I am looking for my keys.", "minWords": 10 },
        { "id": "pav-e2", "q": "Why is \"Listen me\" wrong? Correct it and explain.", "brief": "Looking for: listen always carries the preposition to, so it must be listen to me. The corrected sentence should appear.", "minWords": 8 },
        { "id": "pav-e3", "q": "When do you say 'arrive in' and when do you say 'arrive at'? Give one example of each.", "brief": "Looking for: arrive in a city or country, arrive at a building or place. Two examples such as arrive in Tashkent and arrive at the station.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pav-w1", "q": "Write four sentences about your family with good at, interested in, afraid of and proud of.", "brief": "Four sentences, each with one of the four adjective and preposition pairs kept correct: good at, interested in, afraid of, proud of. Check that a verb after the preposition takes -ing.", "minWords": 16 },
        { "id": "pav-w2", "q": "Write a short note about waiting for the bus this morning: what you were looking for, what you listened to, and where you arrived.", "brief": "At least four sentences using wait for, look for, listen to and arrive in or arrive at with the right preposition every time. Check that no preposition is missing.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
