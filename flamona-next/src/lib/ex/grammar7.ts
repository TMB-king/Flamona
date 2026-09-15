/* Practice for the grammar7 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "prepositions-of-place": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on where things are.",
        "uz": "Narsalar qayerdaligi haqida olti savol."
      },
      "tasks": [
        {
          "id": "pp-c1",
          "q": "The plates are ___ the table.",
          "options": [
            "on",
            "in",
            "at",
            "of"
          ],
          "answer": 0
        },
        {
          "id": "pp-c2",
          "q": "My phone is ___ my bag.",
          "options": [
            "on",
            "in",
            "under",
            "between"
          ],
          "answer": 1
        },
        {
          "id": "pp-c3",
          "q": "The ball is ___ the bed. I can't see it.",
          "options": [
            "on",
            "above",
            "under",
            "next to"
          ],
          "answer": 2
        },
        {
          "id": "pp-c4",
          "q": "The bank is ___ the shop and the school.",
          "options": [
            "between",
            "next to",
            "behind",
            "under"
          ],
          "answer": 0
        },
        {
          "id": "pp-c5",
          "q": "There is a picture ___ the sofa, high on the wall.",
          "options": [
            "under",
            "above",
            "in",
            "between"
          ],
          "answer": 1
        },
        {
          "id": "pp-c6",
          "q": "I sit ___ my friend. We share one desk.",
          "options": [
            "behind",
            "in front of",
            "next to",
            "under"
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
        "en": "Write one word for the place. Five tasks.",
        "uz": "O'rin uchun bitta so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "pp-g1",
          "q": "My keys are ___ the table.",
          "accept": [
            "on"
          ],
          "hint": "one word"
        },
        {
          "id": "pp-g2",
          "q": "The milk is ___ the fridge.",
          "accept": [
            "in"
          ],
          "hint": "one word"
        },
        {
          "id": "pp-g3",
          "q": "My shoes are ___ the bed. I can't see them.",
          "accept": [
            "under"
          ],
          "hint": "one word"
        },
        {
          "id": "pp-g4",
          "q": "The park is ___ to our house. It is very close.",
          "accept": [
            "next"
          ],
          "hint": "next to"
        },
        {
          "id": "pp-g5",
          "q": "The teacher stands ___ front of the class.",
          "accept": [
            "in"
          ],
          "hint": "in front of"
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
          "id": "pp-o1",
          "q": "Build the sentence.",
          "words": [
            "table",
            "on",
            "book",
            "is",
            "The",
            "the"
          ],
          "accept": [
            "The book is on the table"
          ]
        },
        {
          "id": "pp-o2",
          "q": "Build the sentence.",
          "words": [
            "under",
            "cat",
            "chair",
            "The",
            "is",
            "the"
          ],
          "accept": [
            "The cat is under the chair"
          ]
        },
        {
          "id": "pp-o3",
          "q": "Build the sentence.",
          "words": [
            "bank",
            "next",
            "shop",
            "is",
            "The",
            "to",
            "the"
          ],
          "accept": [
            "The shop is next to the bank"
          ]
        },
        {
          "id": "pp-o4",
          "q": "Build the sentence.",
          "words": [
            "window",
            "the",
            "behind",
            "is",
            "lamp",
            "The"
          ],
          "accept": [
            "The lamp is behind the window"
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
          "id": "pp-f1",
          "q": "The book is in the table.",
          "accept": [
            "The book is on the table"
          ],
          "hint": "in / on"
        },
        {
          "id": "pp-f2",
          "q": "My socks are on the drawer.",
          "accept": [
            "My socks are in the drawer"
          ],
          "hint": "on / in"
        },
        {
          "id": "pp-f3",
          "q": "The dog is under of the chair.",
          "accept": [
            "The dog is under the chair"
          ],
          "hint": "extra word"
        },
        {
          "id": "pp-f4",
          "q": "She sits front of me.",
          "accept": [
            "She sits in front of me"
          ],
          "hint": "in front of"
        },
        {
          "id": "pp-f5",
          "q": "My house is next the school.",
          "accept": [
            "My house is next to the school"
          ],
          "hint": "next to"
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
        "en": "Match each phrase to its Uzbek meaning.",
        "uz": "Har bir iborani o'zbekcha ma'nosiga ulang."
      },
      "tasks": [
        {
          "id": "pp-m1",
          "q": "Match the English to the Uzbek.",
          "pairs": [
            [
              "on the table",
              "stol ustida"
            ],
            [
              "under the table",
              "stol tagida"
            ],
            [
              "next to the table",
              "stol yonida"
            ],
            [
              "behind the table",
              "stol orqasida"
            ],
            [
              "in front of the table",
              "stol oldida"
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
          "id": "pp-t1",
          "q": "Kitob stol ustida.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The book is on the table.' The preposition must be 'on'."
        },
        {
          "id": "pp-t2",
          "q": "Mushuk stol tagida.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The cat is under the table.' Must be 'under', with no 'of' after it."
        },
        {
          "id": "pp-t3",
          "q": "Do'kon bank yonida.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The shop is next to the bank.' Accept 'near the bank'. If they write 'next the bank', it is wrong."
        },
        {
          "id": "pp-t4",
          "q": "Mashina uy oldida.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The car is in front of the house.' All three words 'in front of' must be there."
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
          "id": "pp-e1",
          "q": "What is the difference between in, on and under? Explain and give one example of each.",
          "brief": "Looking for: in means inside, on means on the surface, under means below. Three correct example sentences.",
          "minWords": 10
        },
        {
          "id": "pp-e2",
          "q": "Explain 'between' and 'next to'. How are they different?",
          "brief": "Looking for: between needs two things, one on each side; next to needs only one thing, beside it. An example of each helps.",
          "minWords": 8
        },
        {
          "id": "pp-e3",
          "q": "A lamp is above the desk and a bag is under it. Explain 'above' and 'under' in your own words.",
          "brief": "Looking for: above means higher than the thing, under means lower than it. Bonus if they say 'above' does not touch the thing while 'on' does.",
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
          "id": "pp-w1",
          "q": "Write four sentences about your room. Use in, on, under and next to, one in each sentence.",
          "brief": "Four grammatical sentences, each with a different preposition from the list, used correctly. Everyday room words are enough.",
          "minWords": 18
        },
        {
          "id": "pp-w2",
          "q": "Write three sentences about your street: where the shop, the bus stop and your house are.",
          "brief": "Three sentences, each with a preposition of place (near, next to, between, behind, in front of), all used correctly.",
          "minWords": 18
        }
      ]
    }
  ],
  "present-continuous-form": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on am, is, are and -ing.",
        "uz": "am, is, are va -ing bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "pcf-c1",
          "q": "I ___ reading a book now.",
          "options": [
            "am",
            "is",
            "are",
            "be"
          ],
          "answer": 0
        },
        {
          "id": "pcf-c2",
          "q": "She ___ cooking dinner.",
          "options": [
            "am",
            "is",
            "are",
            "do"
          ],
          "answer": 1
        },
        {
          "id": "pcf-c3",
          "q": "They ___ playing football.",
          "options": [
            "am",
            "is",
            "are",
            "be"
          ],
          "answer": 2
        },
        {
          "id": "pcf-c4",
          "q": "What is the -ing form of 'write'?",
          "options": [
            "writeing",
            "writing",
            "writting",
            "writes"
          ],
          "answer": 1
        },
        {
          "id": "pcf-c5",
          "q": "What is the -ing form of 'sit'?",
          "options": [
            "siting",
            "sitting",
            "siteing",
            "sits"
          ],
          "answer": 1
        },
        {
          "id": "pcf-c6",
          "q": "What is the -ing form of 'lie'?",
          "options": [
            "lieing",
            "lying",
            "lieying",
            "lies"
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
        "en": "Write am, is or are plus the -ing form.",
        "uz": "am, is yoki are va -ing shaklini yozing."
      },
      "tasks": [
        {
          "id": "pcf-g1",
          "q": "He ___ in the park now. (run)",
          "accept": [
            "is running"
          ],
          "hint": "two words"
        },
        {
          "id": "pcf-g2",
          "q": "I ___ tea for my mother. (make)",
          "accept": [
            "am making"
          ],
          "hint": "two words"
        },
        {
          "id": "pcf-g3",
          "q": "We ___ in the kitchen. (sit)",
          "accept": [
            "are sitting"
          ],
          "hint": "two words"
        },
        {
          "id": "pcf-g4",
          "q": "The baby ___ now. (sleep)",
          "accept": [
            "is sleeping"
          ],
          "hint": "two words"
        },
        {
          "id": "pcf-g5",
          "q": "They ___ a letter to their teacher. (write)",
          "accept": [
            "are writing"
          ],
          "hint": "two words"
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
          "id": "pcf-o1",
          "q": "Build the sentence.",
          "words": [
            "reading",
            "am",
            "I",
            "book",
            "a"
          ],
          "accept": [
            "I am reading a book"
          ]
        },
        {
          "id": "pcf-o2",
          "q": "Build the sentence.",
          "words": [
            "is",
            "She",
            "dinner",
            "cooking"
          ],
          "accept": [
            "She is cooking dinner"
          ]
        },
        {
          "id": "pcf-o3",
          "q": "Build the sentence.",
          "words": [
            "playing",
            "are",
            "They",
            "football"
          ],
          "accept": [
            "They are playing football"
          ]
        },
        {
          "id": "pcf-o4",
          "q": "Build the sentence.",
          "words": [
            "in",
            "sitting",
            "We",
            "the",
            "are",
            "kitchen"
          ],
          "accept": [
            "We are sitting in the kitchen"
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
          "id": "pcf-f1",
          "q": "I reading a book.",
          "accept": [
            "I am reading a book",
            "I'm reading a book"
          ],
          "hint": "add am"
        },
        {
          "id": "pcf-f2",
          "q": "He is writeing a letter.",
          "accept": [
            "He is writing a letter",
            "He's writing a letter"
          ],
          "hint": "drop the e"
        },
        {
          "id": "pcf-f3",
          "q": "They is playing football.",
          "accept": [
            "They are playing football",
            "They're playing football"
          ],
          "hint": "is / are"
        },
        {
          "id": "pcf-f4",
          "q": "The boy is runing in the park.",
          "accept": [
            "The boy is running in the park"
          ],
          "hint": "double the n"
        },
        {
          "id": "pcf-f5",
          "q": "My mother is cook dinner.",
          "accept": [
            "My mother is cooking dinner"
          ],
          "hint": "add -ing"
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
        "en": "Match each verb to its -ing form.",
        "uz": "Har bir fe'lni uning -ing shakliga ulang."
      },
      "tasks": [
        {
          "id": "pcf-m1",
          "q": "Match the verb to the -ing form.",
          "pairs": [
            [
              "write",
              "writing"
            ],
            [
              "sit",
              "sitting"
            ],
            [
              "lie",
              "lying"
            ],
            [
              "play",
              "playing"
            ],
            [
              "make",
              "making"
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
          "id": "pcf-t1",
          "q": "Men kitob o'qiyapman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I am reading a book.' Accept 'I'm reading a book.' Both am and the -ing form must be there."
        },
        {
          "id": "pcf-t2",
          "q": "U (qiz) ovqat pishiryapti.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She is cooking.' Accept 'She is cooking food.' and 'She's cooking dinner.' Must be is + cooking."
        },
        {
          "id": "pcf-t3",
          "q": "Ular futbol o'ynashyapti.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'They are playing football.' Must be are, not is, plus playing."
        },
        {
          "id": "pcf-t4",
          "q": "Bolalar bog'da yugurishyapti.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The children are running in the park.' The double n in 'running' is the point."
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
          "id": "pcf-e1",
          "q": "How do we build a Present Continuous sentence? Explain and give one example.",
          "brief": "Looking for: am, is or are matching the subject, plus the verb with -ing. One correct example sentence.",
          "minWords": 8
        },
        {
          "id": "pcf-e2",
          "q": "Explain the -ing spelling rules with these verbs: make, run, lie.",
          "brief": "Expected: make loses its e (making), run doubles the last letter (running), lie changes ie to y (lying). All three must be there.",
          "minWords": 10
        },
        {
          "id": "pcf-e3",
          "q": "Why is \"I reading a book\" wrong? Write it correctly and say what is missing.",
          "brief": "Expected 'I am reading a book.' plus the point that the Present Continuous needs the verb to be as well as the -ing form.",
          "minWords": 6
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
          "id": "pcf-w1",
          "q": "Look around you. Write four sentences about what people are doing right now.",
          "brief": "Four sentences, each am/is/are plus an -ing verb, the auxiliary matching the subject and the -ing spelling correct.",
          "minWords": 18
        },
        {
          "id": "pcf-w2",
          "q": "Write three sentences about your family at this moment. Use one verb that drops the e and one that doubles the last letter.",
          "brief": "Three Present Continuous sentences; one -ing form from a verb ending in e (write, make, come), one from a short verb with a doubled consonant (sit, run, swim).",
          "minWords": 18
        }
      ]
    }
  ],
  "present-continuous-negative-and-questions": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on isn't, aren't and Are you...?",
        "uz": "isn't, aren't va Are you...? bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "pcq-c1",
          "q": "I ___ working today. It is my day off.",
          "options": [
            "am not",
            "is not",
            "are not",
            "not am"
          ],
          "answer": 0
        },
        {
          "id": "pcq-c2",
          "q": "She ___ sleeping. She is reading.",
          "options": [
            "aren't",
            "isn't",
            "don't",
            "doesn't"
          ],
          "answer": 1
        },
        {
          "id": "pcq-c3",
          "q": "___ you listening to me?",
          "options": [
            "Do",
            "Is",
            "Are",
            "Am"
          ],
          "answer": 2
        },
        {
          "id": "pcq-c4",
          "q": "___ he waiting for the bus?",
          "options": [
            "Do",
            "Is",
            "Are",
            "Does"
          ],
          "answer": 1
        },
        {
          "id": "pcq-c5",
          "q": "Are they playing outside? — Yes, ___.",
          "options": [
            "they are",
            "they do",
            "they is",
            "are they"
          ],
          "answer": 0
        },
        {
          "id": "pcq-c6",
          "q": "Is your sister cooking? — No, ___.",
          "options": [
            "she doesn't",
            "she isn't",
            "she not is",
            "isn't she"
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
        "en": "Write one or two words. Five tasks.",
        "uz": "Bir yoki ikki so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "pcq-g1",
          "q": "He ___ working today. He is at home.",
          "accept": [
            "isn't",
            "is not"
          ],
          "hint": "negative form"
        },
        {
          "id": "pcq-g2",
          "q": "___ you watching TV?",
          "accept": [
            "are"
          ],
          "hint": "one word"
        },
        {
          "id": "pcq-g3",
          "q": "___ she waiting for us?",
          "accept": [
            "is"
          ],
          "hint": "one word"
        },
        {
          "id": "pcq-g4",
          "q": "We ___ eating now. We are studying.",
          "accept": [
            "aren't",
            "are not"
          ],
          "hint": "negative form"
        },
        {
          "id": "pcq-g5",
          "q": "Is it raining? — No, it ___.",
          "accept": [
            "isn't",
            "is not"
          ],
          "hint": "short answer"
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
        "en": "Build the negative sentence or the question. Four tasks.",
        "uz": "Inkor gap yoki savol tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "pcq-o1",
          "q": "Build the negative sentence.",
          "words": [
            "not",
            "am",
            "I",
            "today",
            "working"
          ],
          "accept": [
            "I am not working today"
          ]
        },
        {
          "id": "pcq-o2",
          "q": "Build the question.",
          "words": [
            "you",
            "Are",
            "to",
            "listening",
            "me"
          ],
          "accept": [
            "Are you listening to me"
          ]
        },
        {
          "id": "pcq-o3",
          "q": "Build the negative sentence.",
          "words": [
            "isn't",
            "She",
            "dinner",
            "cooking"
          ],
          "accept": [
            "She isn't cooking dinner"
          ]
        },
        {
          "id": "pcq-o4",
          "q": "Build the question.",
          "words": [
            "bus",
            "waiting",
            "the",
            "Is",
            "for",
            "he"
          ],
          "accept": [
            "Is he waiting for the bus"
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
          "id": "pcq-f1",
          "q": "I am not work today.",
          "accept": [
            "I am not working today",
            "I'm not working today"
          ],
          "hint": "add -ing"
        },
        {
          "id": "pcq-f2",
          "q": "She not is sleeping.",
          "accept": [
            "She is not sleeping",
            "She isn't sleeping"
          ],
          "hint": "word order"
        },
        {
          "id": "pcq-f3",
          "q": "Do you listening to me?",
          "accept": [
            "Are you listening to me"
          ],
          "hint": "do / are"
        },
        {
          "id": "pcq-f4",
          "q": "Is they playing outside?",
          "accept": [
            "Are they playing outside"
          ],
          "hint": "is / are"
        },
        {
          "id": "pcq-f5",
          "q": "Are you working? — Yes, I'm.",
          "uz": "Qisqa javobda qisqartma ishlatilmaydi.",
          "accept": [
            "Yes, I am"
          ],
          "hint": "short answer"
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
        "en": "Match each question to its short answer.",
        "uz": "Har bir savolni qisqa javobiga ulang."
      },
      "tasks": [
        {
          "id": "pcq-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            [
              "Are you working now?",
              "Yes, I am."
            ],
            [
              "Is she cooking?",
              "No, she isn't."
            ],
            [
              "Are the children playing?",
              "Yes, they are."
            ],
            [
              "Is it raining?",
              "No, it isn't."
            ],
            [
              "Am I speaking too fast?",
              "Yes, you are."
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
          "id": "pcq-t1",
          "q": "Men hozir ishlamayapman.",
          "uz": "Inkor gap.",
          "brief": "Expected: 'I am not working now.' Accept 'I'm not working now.' The -ing form must stay after 'not'."
        },
        {
          "id": "pcq-t2",
          "q": "U (qiz) uxlamayapti.",
          "uz": "Inkor gap.",
          "brief": "Expected: 'She isn't sleeping.' Accept 'She is not sleeping.' and 'She's not sleeping.' Must be is + not + sleeping, not doesn't."
        },
        {
          "id": "pcq-t3",
          "q": "Siz meni tinglayapsizmi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Are you listening to me?' The verb are comes before you, and 'to' must be there."
        },
        {
          "id": "pcq-t4",
          "q": "Yomg'ir yog'ayaptimi? — Yo'q, yog'mayapti.",
          "uz": "Savol va qisqa javob.",
          "brief": "Expected: 'Is it raining? — No, it isn't.' Accept 'No, it is not.' Both the question and the short answer must be right."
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
          "id": "pcq-e1",
          "q": "How do you make a Present Continuous sentence negative? Explain and give one example.",
          "brief": "Looking for: put 'not' after am, is or are, and keep the -ing form. Bonus for the short forms isn't and aren't. The example must be grammatical.",
          "minWords": 8
        },
        {
          "id": "pcq-e2",
          "q": "Turn \"They are watching TV.\" into a question, and say what moved.",
          "brief": "Expected 'Are they watching TV?' plus a statement that 'are' moves in front of the subject. Both parts must be there.",
          "minWords": 6
        },
        {
          "id": "pcq-e3",
          "q": "Someone asks you \"Are you studying?\". Write both short answers, yes and no, and say why \"Yes, I'm.\" is wrong.",
          "brief": "Expected 'Yes, I am.' and 'No, I'm not.' or 'No, I am not.' Plus the reason: a short yes answer cannot end with a contraction.",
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
          "id": "pcq-w1",
          "q": "Write four sentences: two about what you are not doing now, and two questions for a friend about what they are doing.",
          "brief": "Two negatives with am/is/are + not + -ing, two questions with the verb before the subject and a question mark. Check agreement in each.",
          "minWords": 18
        },
        {
          "id": "pcq-w2",
          "q": "Write a short dialogue of four lines: two Present Continuous questions and two short answers.",
          "brief": "Two questions starting with Am, Is or Are plus an -ing verb, each followed by a matching short answer (Yes, I am. / No, she isn't. and so on).",
          "minWords": 12
        }
      ]
    }
  ]
};

export default SETS;
