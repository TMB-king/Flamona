/* Practice for the grammar11 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "adjectives-and-word-order": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on adjectives and their place.",
        "uz": "Sifatlar va ularning o'rni bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "adj-c1",
          "q": "She has a ___ car.",
          "options": [
            "red new",
            "new red",
            "reds new",
            "new reds"
          ],
          "answer": 1
        },
        {
          "id": "adj-c2",
          "q": "My children are ___.",
          "options": [
            "happy",
            "happies",
            "happys",
            "a happy"
          ],
          "answer": 0
        },
        {
          "id": "adj-c3",
          "q": "I live in a ___ flat.",
          "options": [
            "small nice",
            "small nices",
            "nice smalls",
            "nice small"
          ],
          "answer": 3
        },
        {
          "id": "adj-c4",
          "q": "My shoes are ___.",
          "options": [
            "blacks",
            "a black",
            "black",
            "the blacks"
          ],
          "answer": 2
        },
        {
          "id": "adj-c5",
          "q": "He has an ___ bike.",
          "options": [
            "old blue",
            "blue old",
            "olds blue",
            "blue olds"
          ],
          "answer": 0
        },
        {
          "id": "adj-c6",
          "q": "We have a ___ table in the kitchen.",
          "options": [
            "brown big old",
            "big old brown",
            "old brown big",
            "brown old big"
          ],
          "answer": 1
        }
      ]
    },
    {
      "kind": "gap",
      "title": {
        "en": "Fill the gap",
        "uz": "Bo'shliqni to'ldiring"
      },
      "sub": {
        "en": "Put the adjectives in the right form and order. Five tasks.",
        "uz": "Sifatlarni to'g'ri shakl va tartibda qo'ying. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "adj-g1",
          "q": "(blue / small) It is a ___ bag.",
          "accept": [
            "small blue"
          ],
          "hint": "size, then colour"
        },
        {
          "id": "adj-g2",
          "q": "(old / nice) She has a ___ house.",
          "accept": [
            "nice old"
          ],
          "hint": "opinion, then age"
        },
        {
          "id": "adj-g3",
          "q": "(tall) My sisters are ___.",
          "accept": [
            "tall"
          ],
          "hint": "no -s"
        },
        {
          "id": "adj-g4",
          "q": "(green / big) They have a ___ garden.",
          "accept": [
            "big green"
          ],
          "hint": "size, then colour"
        },
        {
          "id": "adj-g5",
          "q": "(new) These are ___ shoes.",
          "accept": [
            "new"
          ],
          "hint": "no -s"
        }
      ]
    },
    {
      "kind": "order",
      "title": {
        "en": "Put them in order",
        "uz": "Tartibga soling"
      },
      "sub": {
        "en": "Tap the words to build the sentence. Four tasks.",
        "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "adj-o1",
          "q": "Build the sentence.",
          "words": [
            "red",
            "She",
            "bag",
            "a",
            "new",
            "has"
          ],
          "accept": [
            "She has a new red bag"
          ]
        },
        {
          "id": "adj-o2",
          "q": "Build the sentence.",
          "words": [
            "tall",
            "are",
            "My",
            "sisters"
          ],
          "accept": [
            "My sisters are tall"
          ]
        },
        {
          "id": "adj-o3",
          "q": "Build the sentence.",
          "words": [
            "old",
            "small",
            "We",
            "house",
            "a",
            "in",
            "live"
          ],
          "accept": [
            "We live in a small old house"
          ]
        },
        {
          "id": "adj-o4",
          "q": "Build the sentence.",
          "words": [
            "brown",
            "big",
            "I",
            "table",
            "a",
            "have"
          ],
          "accept": [
            "I have a big brown table"
          ]
        }
      ]
    },
    {
      "kind": "fix",
      "title": {
        "en": "Correct the mistake",
        "uz": "Xatoni to'g'rilang"
      },
      "sub": {
        "en": "Rewrite the whole sentence correctly. Five tasks.",
        "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "adj-f1",
          "q": "She has a car red.",
          "accept": [
            "She has a red car"
          ],
          "hint": "before the noun"
        },
        {
          "id": "adj-f2",
          "q": "They are happys.",
          "accept": [
            "They are happy"
          ],
          "hint": "no -s"
        },
        {
          "id": "adj-f3",
          "q": "I have a red new bike.",
          "accept": [
            "I have a new red bike"
          ],
          "hint": "age, then colour"
        },
        {
          "id": "adj-f4",
          "q": "It is a blue small bag.",
          "accept": [
            "It is a small blue bag"
          ],
          "hint": "size, then colour"
        },
        {
          "id": "adj-f5",
          "q": "We have two olds chairs.",
          "accept": [
            "We have two old chairs"
          ],
          "hint": "no -s"
        }
      ]
    },
    {
      "kind": "match",
      "title": {
        "en": "Match the pairs",
        "uz": "Juftlarni moslang"
      },
      "sub": {
        "en": "Put each pair of adjectives in the right order.",
        "uz": "Har bir sifat juftini to'g'ri tartibga soling."
      },
      "tasks": [
        {
          "id": "adj-m1",
          "q": "Match each pair of adjectives to the correct phrase.",
          "pairs": [
            [
              "red / big",
              "a big red car"
            ],
            [
              "old / nice",
              "a nice old house"
            ],
            [
              "blue / small",
              "a small blue bag"
            ],
            [
              "black / new",
              "a new black phone"
            ],
            [
              "green / long",
              "a long green skirt"
            ]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": {
        "en": "Translate",
        "uz": "Tarjima qiling"
      },
      "sub": {
        "en": "Write it in English. Flamona reads your answer.",
        "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "adj-t1",
          "q": "Menda yangi qizil sumka bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I have a new red bag.' Accept 'I have got a new red bag.' The order new then red must be right, and neither adjective takes -s."
        },
        {
          "id": "adj-t2",
          "q": "Ular baxtli.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'They are happy.' The adjective comes after 'are' and must have no -s. Reject 'They are happys'."
        },
        {
          "id": "adj-t3",
          "q": "Bu katta oq uy.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'This is a big white house.' Size before colour, both adjectives before the noun."
        },
        {
          "id": "adj-t4",
          "q": "Mening opalarim baland bo'yli.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My sisters are tall.' The noun is plural but the adjective stays 'tall' with no -s."
        }
      ]
    },
    {
      "kind": "explain",
      "title": {
        "en": "Say it in your words",
        "uz": "O'z so'zingiz bilan ayting"
      },
      "sub": {
        "en": "Explain the rule back. Three tasks, read by Flamona.",
        "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "adj-e1",
          "q": "Where does an English adjective go? Give two examples.",
          "brief": "Looking for: before the noun (a red car) and after the verb 'to be' (the car is red). Two correct examples, one of each kind.",
          "minWords": 8
        },
        {
          "id": "adj-e2",
          "q": "Why is \"They are happys\" wrong? Answer in English.",
          "brief": "Looking for: English adjectives never take a plural -s, even when the noun is plural. The correct form is 'They are happy'.",
          "minWords": 8
        },
        {
          "id": "adj-e3",
          "q": "We say 'a big red car', not 'a red big car'. What is the usual order of adjectives?",
          "brief": "Looking for: opinion, then size, then age, then colour. Accept a partial but correct order such as size before colour, with a correct example.",
          "minWords": 8
        }
      ]
    },
    {
      "kind": "write",
      "title": {
        "en": "Write it yourself",
        "uz": "O'zingiz yozing"
      },
      "sub": {
        "en": "Two short pieces. Flamona marks them.",
        "uz": "Ikkita qisqa yozma. Flamona baholaydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "adj-w1",
          "q": "Write three sentences about the things in your bag. Use two adjectives together in at least one sentence.",
          "brief": "Three sentences. Adjectives before their nouns, no plural -s on any adjective, and at least one sentence with two adjectives in the right order.",
          "minWords": 15
        },
        {
          "id": "adj-w2",
          "q": "Describe a person in your family in four sentences. Use adjectives after 'to be' and before nouns.",
          "brief": "Four sentences about a family member. At least one adjective after 'is' or 'are' and at least one before a noun. No plural -s on adjectives, and any two-adjective phrase in the right order.",
          "minWords": 20
        }
      ]
    }
  ],
  "very-really-quite": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on very, really and quite.",
        "uz": "Very, really va quite bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "vrq-c1",
          "q": "The soup is ___ hot. Be careful.",
          "options": [
            "much",
            "very",
            "many",
            "a lot"
          ],
          "answer": 1
        },
        {
          "id": "vrq-c2",
          "q": "I am ___ tired today.",
          "options": [
            "really",
            "real",
            "much",
            "many"
          ],
          "answer": 0
        },
        {
          "id": "vrq-c3",
          "q": "The book is ___ good, but not the best.",
          "options": [
            "very",
            "really",
            "quite",
            "much"
          ],
          "answer": 2
        },
        {
          "id": "vrq-c4",
          "q": "She is a ___ good teacher.",
          "options": [
            "much",
            "many",
            "a lot",
            "very"
          ],
          "answer": 3
        },
        {
          "id": "vrq-c5",
          "q": "It is ___ today.",
          "options": [
            "cold very",
            "very cold",
            "very colds",
            "cold really"
          ],
          "answer": 1
        },
        {
          "id": "vrq-c6",
          "q": "This bag is ___ heavy. I can't carry it.",
          "options": [
            "much",
            "many",
            "really",
            "a lot"
          ],
          "answer": 2
        }
      ]
    },
    {
      "kind": "gap",
      "title": {
        "en": "Fill the gap",
        "uz": "Bo'shliqni to'ldiring"
      },
      "sub": {
        "en": "Type very, really or quite. Five tasks.",
        "uz": "Very, really yoki quite yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "vrq-g1",
          "q": "The soup is ___ hot. Wait five minutes.",
          "accept": [
            "very",
            "really"
          ],
          "hint": "a strong word"
        },
        {
          "id": "vrq-g2",
          "q": "The room is ___ small, but it is fine for us.",
          "accept": [
            "quite"
          ],
          "hint": "= fairly"
        },
        {
          "id": "vrq-g3",
          "q": "This bag is ___ heavy. I can't lift it.",
          "accept": [
            "very",
            "really"
          ],
          "hint": "a strong word"
        },
        {
          "id": "vrq-g4",
          "q": "(tired / very) I am ___ after work.",
          "accept": [
            "very tired"
          ],
          "hint": "word order"
        },
        {
          "id": "vrq-g5",
          "q": "The test was easy, and the last question was ___ easy too.",
          "accept": [
            "quite",
            "very",
            "really"
          ],
          "hint": "one word"
        }
      ]
    },
    {
      "kind": "order",
      "title": {
        "en": "Put them in order",
        "uz": "Tartibga soling"
      },
      "sub": {
        "en": "Tap the words to build the sentence. Four tasks.",
        "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "vrq-o1",
          "q": "Build the sentence.",
          "words": [
            "very",
            "The",
            "good",
            "was",
            "film"
          ],
          "accept": [
            "The film was very good"
          ]
        },
        {
          "id": "vrq-o2",
          "q": "Build the sentence.",
          "words": [
            "really",
            "I",
            "today",
            "tired",
            "am"
          ],
          "accept": [
            "I am really tired today"
          ]
        },
        {
          "id": "vrq-o3",
          "q": "Build the sentence.",
          "words": [
            "quite",
            "This",
            "interesting",
            "is",
            "book"
          ],
          "accept": [
            "This book is quite interesting"
          ]
        },
        {
          "id": "vrq-o4",
          "q": "Build the sentence.",
          "words": [
            "very",
            "She",
            "teacher",
            "good",
            "a",
            "is"
          ],
          "accept": [
            "She is a very good teacher"
          ]
        }
      ]
    },
    {
      "kind": "fix",
      "title": {
        "en": "Correct the mistake",
        "uz": "Xatoni to'g'rilang"
      },
      "sub": {
        "en": "Rewrite the whole sentence correctly. Five tasks.",
        "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "vrq-f1",
          "q": "The soup is hot very.",
          "accept": [
            "The soup is very hot"
          ],
          "hint": "before the adjective"
        },
        {
          "id": "vrq-f2",
          "q": "I am very much tired.",
          "accept": [
            "I am very tired"
          ],
          "hint": "one extra word"
        },
        {
          "id": "vrq-f3",
          "q": "This film is real good.",
          "accept": [
            "This film is really good"
          ],
          "hint": "real / really"
        },
        {
          "id": "vrq-f4",
          "q": "He is very a good student.",
          "accept": [
            "He is a very good student"
          ],
          "hint": "word order"
        },
        {
          "id": "vrq-f5",
          "q": "The room is quiet small.",
          "accept": [
            "The room is quite small"
          ],
          "hint": "quiet / quite"
        }
      ]
    },
    {
      "kind": "match",
      "title": {
        "en": "Match the pairs",
        "uz": "Juftlarni moslang"
      },
      "sub": {
        "en": "Match each sentence to the ending that fits.",
        "uz": "Har bir gapni mos yakuniga ulang."
      },
      "tasks": [
        {
          "id": "vrq-m1",
          "q": "Match each sentence to the ending that fits it.",
          "pairs": [
            [
              "I can't carry this bag. It is",
              "very heavy"
            ],
            [
              "The film was good, but not the best. It was",
              "quite good"
            ],
            [
              "I listen to this song every day. It is",
              "really nice"
            ],
            [
              "I need a warm jacket. Today is",
              "very cold"
            ],
            [
              "The test was not hard at all. It was",
              "quite easy"
            ]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": {
        "en": "Translate",
        "uz": "Tarjima qiling"
      },
      "sub": {
        "en": "Write it in English. Flamona reads your answer.",
        "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "vrq-t1",
          "q": "Bugun juda sovuq.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'It is very cold today.' Accept 'It is really cold today.' The word must stand before the adjective."
        },
        {
          "id": "vrq-t2",
          "q": "Bu film juda qiziqarli.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'This film is really interesting.' Accept 'This film is very interesting.' Reject 'real interesting'."
        },
        {
          "id": "vrq-t3",
          "q": "Xona ancha kichkina.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The room is quite small.' Here 'ancha' means fairly, so 'quite' is the right word, not 'very'."
        },
        {
          "id": "vrq-t4",
          "q": "U juda yaxshi o'qituvchi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She is a very good teacher.' or 'He is a very good teacher.' The order a + very + good + teacher must be right."
        }
      ]
    },
    {
      "kind": "explain",
      "title": {
        "en": "Say it in your words",
        "uz": "O'z so'zingiz bilan ayting"
      },
      "sub": {
        "en": "Explain the rule back. Three tasks, read by Flamona.",
        "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "vrq-e1",
          "q": "Where do we put 'very' and 'really' in a sentence? Give one example.",
          "brief": "Looking for: right before the adjective (it is very cold, she is really happy). One correct example sentence.",
          "minWords": 8
        },
        {
          "id": "vrq-e2",
          "q": "What is the difference between 'quite good' and 'very good'?",
          "brief": "Looking for: 'quite' means fairly, a middle amount, while 'very' is strong. An example pair is a bonus.",
          "minWords": 8
        },
        {
          "id": "vrq-e3",
          "q": "Write two sentences about the weather: one with 'very' and one with 'quite'. Say why you chose each word.",
          "brief": "Looking for: two correct sentences with the word before the adjective, plus a short reason that shows 'very' is strong and 'quite' is fairly.",
          "minWords": 10
        }
      ]
    },
    {
      "kind": "write",
      "title": {
        "en": "Write it yourself",
        "uz": "O'zingiz yozing"
      },
      "sub": {
        "en": "Two short pieces. Flamona marks them.",
        "uz": "Ikkita qisqa yozma. Flamona baholaydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "vrq-w1",
          "q": "Write three sentences about your day. Use 'very', 'really' and 'quite' once each.",
          "brief": "Three sentences about an ordinary day. Each word used once, each standing right before an adjective, and 'quite' used for a middle amount.",
          "minWords": 15
        },
        {
          "id": "vrq-w2",
          "q": "Write four sentences about a film or a book you know. Say how good it is, using 'very', 'really' or 'quite' at least twice.",
          "brief": "Four sentences. At least two of the three words used correctly before adjectives. The strength of the words should match what the writer says.",
          "minWords": 20
        }
      ]
    }
  ],
  "would-like-and-ordering": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on would like and ordering.",
        "uz": "Would like va buyurtma bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "wl-c1",
          "q": "___ you like some tea?",
          "options": [
            "Do",
            "Would",
            "Are",
            "Does"
          ],
          "answer": 1
        },
        {
          "id": "wl-c2",
          "q": "I ___ like a glass of water, please.",
          "options": [
            "would",
            "am",
            "do",
            "can"
          ],
          "answer": 0
        },
        {
          "id": "wl-c3",
          "q": "Would you like a sandwich? Yes, ___.",
          "options": [
            "I like",
            "I am",
            "I do",
            "please"
          ],
          "answer": 3
        },
        {
          "id": "wl-c4",
          "q": "___ a coffee, please.",
          "options": [
            "I like",
            "I am like",
            "I'd like",
            "I liking"
          ],
          "answer": 2
        },
        {
          "id": "wl-c5",
          "q": "I ___ tea. I drink it every morning.",
          "options": [
            "would like",
            "like",
            "am like",
            "would liking"
          ],
          "answer": 1
        },
        {
          "id": "wl-c6",
          "q": "Would you like ___ cake?",
          "options": [
            "some",
            "any",
            "much",
            "many"
          ],
          "answer": 0
        }
      ]
    },
    {
      "kind": "gap",
      "title": {
        "en": "Fill the gap",
        "uz": "Bo'shliqni to'ldiring"
      },
      "sub": {
        "en": "Type the missing word. Five tasks.",
        "uz": "Tushib qolgan so'zni yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "wl-g1",
          "q": "___ like a cup of tea, please.",
          "accept": [
            "I'd",
            "I would"
          ],
          "hint": "short form is fine"
        },
        {
          "id": "wl-g2",
          "q": "___ you like some water?",
          "accept": [
            "Would"
          ],
          "hint": "polite question"
        },
        {
          "id": "wl-g3",
          "q": "Would you like ___ sugar in your coffee?",
          "accept": [
            "some"
          ],
          "hint": "in offers"
        },
        {
          "id": "wl-g4",
          "q": "We ___ like two coffees, please.",
          "accept": [
            "would"
          ],
          "hint": "one word"
        },
        {
          "id": "wl-g5",
          "q": "I ___ tea. I drink it every day.",
          "accept": [
            "like"
          ],
          "hint": "habit, not order"
        }
      ]
    },
    {
      "kind": "order",
      "title": {
        "en": "Put them in order",
        "uz": "Tartibga soling"
      },
      "sub": {
        "en": "Tap the words to build the line. Four tasks.",
        "uz": "So'zlarni bosib gapni tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "wl-o1",
          "q": "Build the sentence.",
          "words": [
            "like",
            "I",
            "please",
            "a",
            "would",
            "coffee"
          ],
          "accept": [
            "I would like a coffee please"
          ]
        },
        {
          "id": "wl-o2",
          "q": "Build the question.",
          "words": [
            "some",
            "Would",
            "tea",
            "like",
            "you"
          ],
          "accept": [
            "Would you like some tea"
          ]
        },
        {
          "id": "wl-o3",
          "q": "Build the sentence.",
          "words": [
            "two",
            "We",
            "water",
            "of",
            "like",
            "glasses",
            "would"
          ],
          "accept": [
            "We would like two glasses of water"
          ]
        },
        {
          "id": "wl-o4",
          "q": "Build the question.",
          "words": [
            "would",
            "What",
            "drink",
            "to",
            "like",
            "you"
          ],
          "accept": [
            "What would you like to drink"
          ]
        }
      ]
    },
    {
      "kind": "fix",
      "title": {
        "en": "Correct the mistake",
        "uz": "Xatoni to'g'rilang"
      },
      "sub": {
        "en": "Rewrite the whole line correctly. Five tasks.",
        "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "wl-f1",
          "q": "I would to like a coffee, please.",
          "accept": [
            "I would like a coffee please",
            "I'd like a coffee please"
          ],
          "hint": "one extra word"
        },
        {
          "id": "wl-f2",
          "q": "Would you like any dessert?",
          "accept": [
            "Would you like some dessert"
          ],
          "hint": "offers take some"
        },
        {
          "id": "wl-f3",
          "q": "She would likes a sandwich.",
          "accept": [
            "She would like a sandwich",
            "She'd like a sandwich"
          ],
          "hint": "no -s"
        },
        {
          "id": "wl-f4",
          "q": "What you would like to drink?",
          "accept": [
            "What would you like to drink"
          ],
          "hint": "word order"
        },
        {
          "id": "wl-f5",
          "q": "I like a coffee, please.",
          "uz": "Siz kafeda buyurtma berayapsiz.",
          "accept": [
            "I would like a coffee please",
            "I'd like a coffee please"
          ],
          "hint": "ordering, not habit"
        }
      ]
    },
    {
      "kind": "match",
      "title": {
        "en": "Match the pairs",
        "uz": "Juftlarni moslang"
      },
      "sub": {
        "en": "Match each line to the reply that fits.",
        "uz": "Har bir gapni mos javobiga ulang."
      },
      "tasks": [
        {
          "id": "wl-m1",
          "q": "Match each line in the cafe to the reply that fits.",
          "pairs": [
            [
              "Would you like some tea?",
              "Yes, please."
            ],
            [
              "What would you like to drink?",
              "An orange juice, please."
            ],
            [
              "Would you like sugar in it?",
              "No, thank you."
            ],
            [
              "Are you ready to order?",
              "Yes, I'd like the soup."
            ],
            [
              "Anything else?",
              "No, that is all."
            ]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": {
        "en": "Translate",
        "uz": "Tarjima qiling"
      },
      "sub": {
        "en": "Write it in English. Flamona reads your answer.",
        "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "wl-t1",
          "q": "Menga bir piyola choy bering, iltimos.",
          "uz": "Bitta buyurtma.",
          "brief": "Expected: 'I'd like a cup of tea, please.' Accept 'I would like a cup of tea, please.' and 'Can I have a cup of tea, please?' Reject 'I want a tea' as too direct."
        },
        {
          "id": "wl-t2",
          "q": "Choy ichasizmi?",
          "uz": "Bitta taklif savoli.",
          "brief": "Expected: 'Would you like some tea?' The question must start with 'Would you like', and 'some' fits an offer better than 'any'."
        },
        {
          "id": "wl-t3",
          "q": "Nima ichasiz?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'What would you like to drink?' Accept 'What would you like?' The 'to' before 'drink' must be there if 'drink' is used."
        },
        {
          "id": "wl-t4",
          "q": "Men choyni yaxshi ko'raman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I like tea.' This is a habit, so it must be 'like', not 'would like'. Reject 'I'd like tea' here."
        }
      ]
    },
    {
      "kind": "explain",
      "title": {
        "en": "Say it in your words",
        "uz": "O'z so'zingiz bilan ayting"
      },
      "sub": {
        "en": "Explain the rule back. Three tasks, read by Flamona.",
        "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "wl-e1",
          "q": "What is the difference between \"I like coffee\" and \"I'd like a coffee\"?",
          "brief": "Looking for: 'I like coffee' is a general habit or taste; 'I'd like a coffee' is a polite request for one now, for example in a cafe. Both explained, not just one.",
          "minWords": 10
        },
        {
          "id": "wl-e2",
          "q": "How do we offer something politely in English? Give one example.",
          "brief": "Looking for: 'Would you like...?' plus a noun, often with 'some'. One correct example such as 'Would you like some water?'",
          "minWords": 8
        },
        {
          "id": "wl-e3",
          "q": "You are in a cafe. What do you say to order a tea and a cake? Write your line and explain your choice of words.",
          "brief": "Looking for: a polite order such as 'I'd like a tea and a piece of cake, please' plus a short reason that mentions 'would like' being polite and 'please' at the end.",
          "minWords": 10
        }
      ]
    },
    {
      "kind": "write",
      "title": {
        "en": "Write it yourself",
        "uz": "O'zingiz yozing"
      },
      "sub": {
        "en": "Two short pieces. Flamona marks them.",
        "uz": "Ikkita qisqa yozma. Flamona baholaydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "wl-w1",
          "q": "Write a short order in a cafe: four lines between you and the waiter.",
          "brief": "Four lines of dialogue. At least one 'Would you like...?' from the waiter and one 'I'd like...' or 'I would like...' from the customer, with 'please' or 'thank you' somewhere.",
          "minWords": 20
        },
        {
          "id": "wl-w2",
          "q": "Write three sentences: one with 'I like', one with 'I'd like' and one with 'Would you like...?'",
          "brief": "Three sentences. 'I like' must show a habit or taste, 'I'd like' must be a request, and the question must be a real offer. All three forms correct.",
          "minWords": 15
        }
      ]
    }
  ]
};

export default SETS;
