/* Practice for the grammar6 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "present-simple-questions": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions with do and does.",
        "uz": "do va does bilan olti savol."
      },
      "tasks": [
        {
          "id": "psq-c1",
          "q": "___ you live in a flat?",
          "options": [
            "Do",
            "Does",
            "Are",
            "Is"
          ],
          "answer": 0
        },
        {
          "id": "psq-c2",
          "q": "___ your sister work in a hospital?",
          "options": [
            "Do",
            "Does",
            "Is",
            "Are"
          ],
          "answer": 1
        },
        {
          "id": "psq-c3",
          "q": "Which question is correct?",
          "options": [
            "Does he works here?",
            "Does he work here?",
            "Do he work here?",
            "He does work here?"
          ],
          "answer": 1
        },
        {
          "id": "psq-c4",
          "q": "Do they speak English? — Yes, ___.",
          "options": [
            "they do",
            "they does",
            "do they",
            "they are"
          ],
          "answer": 0
        },
        {
          "id": "psq-c5",
          "q": "Does your father drive a car? — No, ___.",
          "options": [
            "he don't",
            "he doesn't",
            "he isn't",
            "doesn't he"
          ],
          "answer": 1
        },
        {
          "id": "psq-c6",
          "q": "___ does your brother work? — In a bank.",
          "options": [
            "What",
            "Where",
            "When",
            "How"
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
        "en": "Write do, does or a short answer. Five tasks.",
        "uz": "do, does yoki qisqa javob yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "psq-g1",
          "q": "___ you like tea?",
          "accept": [
            "do"
          ],
          "hint": "do / does"
        },
        {
          "id": "psq-g2",
          "q": "___ she live near the school?",
          "accept": [
            "does"
          ],
          "hint": "do / does"
        },
        {
          "id": "psq-g3",
          "q": "Where ___ your parents work?",
          "accept": [
            "do"
          ],
          "hint": "do / does"
        },
        {
          "id": "psq-g4",
          "q": "Do you play chess? — Yes, I ___.",
          "accept": [
            "do"
          ],
          "hint": "short answer"
        },
        {
          "id": "psq-g5",
          "q": "Does he speak English? — No, he ___.",
          "accept": [
            "doesn't",
            "does not"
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
        "en": "Tap the words to build the question. Four tasks.",
        "uz": "So'zlarni bosib savol tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "psq-o1",
          "q": "Build the question.",
          "words": [
            "you",
            "Do",
            "tea",
            "like"
          ],
          "accept": [
            "Do you like tea"
          ]
        },
        {
          "id": "psq-o2",
          "q": "Build the question.",
          "words": [
            "speak",
            "she",
            "Does",
            "English"
          ],
          "accept": [
            "Does she speak English"
          ]
        },
        {
          "id": "psq-o3",
          "q": "Build the question.",
          "words": [
            "live",
            "do",
            "Where",
            "you"
          ],
          "accept": [
            "Where do you live"
          ]
        },
        {
          "id": "psq-o4",
          "q": "Build the question.",
          "words": [
            "your",
            "start",
            "does",
            "When",
            "lesson"
          ],
          "accept": [
            "When does your lesson start"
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
        "en": "Rewrite the whole question correctly. Five tasks.",
        "uz": "Butun savolni to'g'ri qayta yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "psq-f1",
          "q": "Does she likes music?",
          "accept": [
            "Does she like music"
          ],
          "hint": "no -s"
        },
        {
          "id": "psq-f2",
          "q": "Do he work here?",
          "accept": [
            "Does he work here"
          ],
          "hint": "do / does"
        },
        {
          "id": "psq-f3",
          "q": "Where you live?",
          "accept": [
            "Where do you live"
          ],
          "hint": "add do"
        },
        {
          "id": "psq-f4",
          "q": "Do you like coffee? — Yes, I like.",
          "accept": [
            "Yes, I do"
          ],
          "hint": "short answer"
        },
        {
          "id": "psq-f5",
          "q": "You do like pizza?",
          "accept": [
            "Do you like pizza"
          ],
          "hint": "word order"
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
          "id": "psq-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            [
              "Do you like tea?",
              "Yes, I do."
            ],
            [
              "Does she work here?",
              "No, she doesn't."
            ],
            [
              "Do your parents live in Tashkent?",
              "Yes, they do."
            ],
            [
              "Does it rain in winter?",
              "No, it doesn't."
            ],
            [
              "Do I know you?",
              "Yes, you do."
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
          "id": "psq-t1",
          "q": "Siz choy ichasizmi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Do you drink tea?' The question must start with Do and the main verb stays plain."
        },
        {
          "id": "psq-t2",
          "q": "U (qiz) maktabda ishlaydimi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Does she work at a school?' Accept 'Does she work in a school?' Must be Does plus 'work', not 'works'."
        },
        {
          "id": "psq-t3",
          "q": "Siz qayerda yashaysiz?",
          "uz": "So'roq so'zi bilan savol.",
          "brief": "Expected: 'Where do you live?' The question word comes first, then do, then the subject."
        },
        {
          "id": "psq-t4",
          "q": "Akangiz futbol o'ynaydimi? — Yo'q, o'ynamaydi.",
          "uz": "Savol va qisqa javob.",
          "brief": "Expected: 'Does your brother play football? — No, he doesn't.' Accept 'No, he does not.' Both the question and the short answer must be right."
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
          "id": "psq-e1",
          "q": "When do we start a question with Do and when with Does? Give one example of each.",
          "brief": "Looking for: Do with I, you, we, they; Does with he, she, it; plus two correct example questions. Bonus if they say the main verb has no -s after does.",
          "minWords": 10
        },
        {
          "id": "psq-e2",
          "q": "Why is \"Does she likes music?\" wrong? Write it correctly and say what changed.",
          "brief": "Expected 'Does she like music?' with the point that does already carries the -s, so the main verb goes back to its plain form.",
          "minWords": 8
        },
        {
          "id": "psq-e3",
          "q": "Turn \"You live in Tashkent.\" into a yes/no question, and then into a question starting with Where.",
          "brief": "Expected 'Do you live in Tashkent?' and 'Where do you live?' Both must be there, with do before the subject.",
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
          "id": "psq-w1",
          "q": "Write four questions you could ask a new classmate. Use Do twice and Does twice.",
          "brief": "Four grammatical questions, two with Do and two with Does, each with a plain main verb and a question mark. The auxiliary must match the subject.",
          "minWords": 18
        },
        {
          "id": "psq-w2",
          "q": "Write a short dialogue of four lines: two questions with do or does and two short answers.",
          "brief": "Two questions with the auxiliary before the subject, each followed by a matching short answer (Yes, I do. / No, she doesn't. and so on).",
          "minWords": 12
        }
      ]
    }
  ],
  "adverbs-of-frequency": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on always, often and never.",
        "uz": "always, often va never bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "af-c1",
          "q": "I ___ get up at seven o'clock.",
          "options": [
            "always",
            "am always",
            "always am",
            "do always"
          ],
          "answer": 0
        },
        {
          "id": "af-c2",
          "q": "She is ___ late for work.",
          "options": [
            "never is",
            "never",
            "is never",
            "not never"
          ],
          "answer": 1
        },
        {
          "id": "af-c3",
          "q": "Which sentence is correct?",
          "options": [
            "He goes always to bed early",
            "He always goes to bed early",
            "Always he goes to bed early",
            "He goes to bed early always"
          ],
          "answer": 1
        },
        {
          "id": "af-c4",
          "q": "We ___ eat at a restaurant. Maybe once a year.",
          "options": [
            "always",
            "usually",
            "often",
            "rarely"
          ],
          "answer": 3
        },
        {
          "id": "af-c5",
          "q": "My father ___ drinks coffee. He drinks tea every day.",
          "options": [
            "always",
            "never",
            "often",
            "usually"
          ],
          "answer": 1
        },
        {
          "id": "af-c6",
          "q": "They ___ tired after school.",
          "options": [
            "are often",
            "often are",
            "often",
            "is often"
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
        "en": "Choose the adverb or its place. Five tasks.",
        "uz": "Ravishni yoki uning o'rnini toping. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "af-g1",
          "q": "I ___ get up at six. Every single day.",
          "accept": [
            "always"
          ],
          "hint": "every day"
        },
        {
          "id": "af-g2",
          "q": "He ___ drinks coffee. He doesn't like it.",
          "accept": [
            "never"
          ],
          "hint": "not ever"
        },
        {
          "id": "af-g3",
          "q": "We ___ go to the park on Sundays. Almost every Sunday.",
          "accept": [
            "usually"
          ],
          "hint": "almost always"
        },
        {
          "id": "af-g4",
          "q": "Put 'is' and 'always' in the right order: She ___ friendly.",
          "accept": [
            "is always"
          ],
          "hint": "two words"
        },
        {
          "id": "af-g5",
          "q": "Put 'drink' and 'sometimes' in the right order: I ___ tea in the evening.",
          "accept": [
            "sometimes drink"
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
          "id": "af-o1",
          "q": "Build the sentence.",
          "words": [
            "always",
            "I",
            "early",
            "up",
            "get"
          ],
          "accept": [
            "I always get up early"
          ]
        },
        {
          "id": "af-o2",
          "q": "Build the sentence.",
          "words": [
            "late",
            "She",
            "never",
            "is"
          ],
          "accept": [
            "She is never late"
          ]
        },
        {
          "id": "af-o3",
          "q": "Build the sentence.",
          "words": [
            "often",
            "TV",
            "watch",
            "We",
            "evening",
            "the",
            "in"
          ],
          "accept": [
            "We often watch TV in the evening"
          ]
        },
        {
          "id": "af-o4",
          "q": "Build the sentence.",
          "words": [
            "home",
            "sometimes",
            "at",
            "father",
            "cooks",
            "My"
          ],
          "accept": [
            "My father sometimes cooks at home"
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
          "id": "af-f1",
          "q": "I go always to school by bus.",
          "accept": [
            "I always go to school by bus"
          ],
          "hint": "before the verb"
        },
        {
          "id": "af-f2",
          "q": "She never is late.",
          "accept": [
            "She is never late"
          ],
          "hint": "after to be"
        },
        {
          "id": "af-f3",
          "q": "Always she drinks tea in the morning.",
          "accept": [
            "She always drinks tea in the morning"
          ],
          "hint": "word order"
        },
        {
          "id": "af-f4",
          "q": "They eat never fish.",
          "accept": [
            "They never eat fish"
          ],
          "hint": "before the verb"
        },
        {
          "id": "af-f5",
          "q": "My brother usually is busy in the evening.",
          "accept": [
            "My brother is usually busy in the evening"
          ],
          "hint": "after to be"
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
        "en": "Match each adverb to how often it means.",
        "uz": "Har bir ravishni u bildirgan chastotaga ulang."
      },
      "tasks": [
        {
          "id": "af-m1",
          "q": "Match the adverb to its meaning.",
          "pairs": [
            [
              "always",
              "every day"
            ],
            [
              "usually",
              "almost every day"
            ],
            [
              "sometimes",
              "a few days a week"
            ],
            [
              "rarely",
              "once or twice a year"
            ],
            [
              "never",
              "not one day"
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
          "id": "af-t1",
          "q": "Men har doim soat yettida turaman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I always get up at seven.' The adverb must stand between the subject and the verb."
        },
        {
          "id": "af-t2",
          "q": "U (qiz) hech qachon kech qolmaydi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She is never late.' Accept 'She never comes late.' With to be the adverb goes after the verb."
        },
        {
          "id": "af-t3",
          "q": "Biz ba'zan bog'ga boramiz.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We sometimes go to the park.' Accept 'Sometimes we go to the park.' Not 'We go sometimes to the park.'"
        },
        {
          "id": "af-t4",
          "q": "Otam odatda soat sakkizda uyga keladi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My father usually comes home at eight.' The adverb must come before 'comes'."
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
          "id": "af-e1",
          "q": "Where do we put always, often and never in a sentence? Explain and give two examples.",
          "brief": "Looking for: before the main verb, but after am, is, are. Two correct example sentences, ideally one of each type.",
          "minWords": 10
        },
        {
          "id": "af-e2",
          "q": "Why is \"She never is late\" wrong? Write it correctly and say the rule.",
          "brief": "Expected 'She is never late.' plus the rule that with to be the adverb goes after the verb, not before it.",
          "minWords": 8
        },
        {
          "id": "af-e3",
          "q": "Put these in order from most often to least often, and say what each one means: sometimes, always, never, usually, rarely.",
          "brief": "Correct order: always, usually, sometimes, rarely, never. A short meaning for each. Small wording differences are fine.",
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
          "id": "af-w1",
          "q": "Write four sentences about your week. Use always, usually, sometimes and never, one in each sentence.",
          "brief": "Four grammatical sentences, each with a different adverb from the list, each adverb in the right place: before the main verb, after am/is/are.",
          "minWords": 20
        },
        {
          "id": "af-w2",
          "q": "Write three sentences about your family's habits. Use one adverb with to be and two with an ordinary verb.",
          "brief": "Three sentences, one of them with am/is/are and the adverb after it, two with the adverb before the main verb.",
          "minWords": 18
        }
      ]
    }
  ],
  "prepositions-of-time": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on at, on and in.",
        "uz": "at, on va in bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "pt-c1",
          "q": "The lesson starts ___ eight o'clock.",
          "options": [
            "at",
            "on",
            "in",
            "to"
          ],
          "answer": 0
        },
        {
          "id": "pt-c2",
          "q": "My birthday is ___ May.",
          "options": [
            "at",
            "on",
            "in",
            "to"
          ],
          "answer": 2
        },
        {
          "id": "pt-c3",
          "q": "We have a test ___ Monday.",
          "options": [
            "at",
            "on",
            "in",
            "for"
          ],
          "answer": 1
        },
        {
          "id": "pt-c4",
          "q": "I read a book ___ night.",
          "options": [
            "at",
            "on",
            "in",
            "by"
          ],
          "answer": 0
        },
        {
          "id": "pt-c5",
          "q": "It is cold ___ winter.",
          "options": [
            "at",
            "on",
            "in",
            "to"
          ],
          "answer": 2
        },
        {
          "id": "pt-c6",
          "q": "The party is ___ 12 March.",
          "options": [
            "at",
            "on",
            "in",
            "to"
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
        "en": "Write at, on or in. Five tasks.",
        "uz": "at, on yoki in yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "pt-g1",
          "q": "The bus comes ___ seven o'clock.",
          "accept": [
            "at"
          ],
          "hint": "at / on / in"
        },
        {
          "id": "pt-g2",
          "q": "We don't work ___ Sunday.",
          "accept": [
            "on"
          ],
          "hint": "at / on / in"
        },
        {
          "id": "pt-g3",
          "q": "My holiday starts ___ June.",
          "accept": [
            "in"
          ],
          "hint": "at / on / in"
        },
        {
          "id": "pt-g4",
          "q": "I study ___ the afternoon.",
          "accept": [
            "in"
          ],
          "hint": "at / on / in"
        },
        {
          "id": "pt-g5",
          "q": "The shop is closed ___ night.",
          "accept": [
            "at"
          ],
          "hint": "at / on / in"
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
          "id": "pt-o1",
          "q": "Build the sentence.",
          "words": [
            "seven",
            "at",
            "School",
            "starts",
            "o'clock"
          ],
          "accept": [
            "School starts at seven o'clock"
          ]
        },
        {
          "id": "pt-o2",
          "q": "Build the sentence.",
          "words": [
            "Monday",
            "We",
            "on",
            "a",
            "have",
            "test"
          ],
          "accept": [
            "We have a test on Monday"
          ]
        },
        {
          "id": "pt-o3",
          "q": "Build the sentence.",
          "words": [
            "in",
            "is",
            "birthday",
            "My",
            "May"
          ],
          "accept": [
            "My birthday is in May"
          ]
        },
        {
          "id": "pt-o4",
          "q": "Build the sentence.",
          "words": [
            "night",
            "reads",
            "at",
            "She",
            "books"
          ],
          "accept": [
            "She reads books at night"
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
          "id": "pt-f1",
          "q": "The lesson starts in eight o'clock.",
          "accept": [
            "The lesson starts at eight o'clock"
          ],
          "hint": "at / in"
        },
        {
          "id": "pt-f2",
          "q": "My birthday is on May.",
          "accept": [
            "My birthday is in May"
          ],
          "hint": "in / on"
        },
        {
          "id": "pt-f3",
          "q": "We have a lesson in Monday.",
          "accept": [
            "We have a lesson on Monday"
          ],
          "hint": "on / in"
        },
        {
          "id": "pt-f4",
          "q": "I don't sleep in night.",
          "accept": [
            "I don't sleep at night",
            "I do not sleep at night"
          ],
          "hint": "at night"
        },
        {
          "id": "pt-f5",
          "q": "It snows at winter.",
          "accept": [
            "It snows in winter"
          ],
          "hint": "in / at"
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
        "en": "Give each time word the right preposition.",
        "uz": "Har bir vaqt so'ziga to'g'ri predlogni bering."
      },
      "tasks": [
        {
          "id": "pt-m1",
          "q": "Match the time word to the phrase with the right preposition.",
          "pairs": [
            [
              "Monday",
              "on Monday"
            ],
            [
              "night",
              "at night"
            ],
            [
              "July",
              "in July"
            ],
            [
              "half past six",
              "at half past six"
            ],
            [
              "the morning",
              "in the morning"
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
          "id": "pt-t1",
          "q": "Dars soat to'qqizda boshlanadi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The lesson starts at nine.' Accept 'at nine o'clock'. The preposition must be 'at'."
        },
        {
          "id": "pt-t2",
          "q": "Mening tug'ilgan kunim iyulda.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My birthday is in July.' Months take 'in'."
        },
        {
          "id": "pt-t3",
          "q": "Biz dushanba kuni uchrashamiz.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We meet on Monday.' Days take 'on'. Accept 'We are meeting on Monday.'"
        },
        {
          "id": "pt-t4",
          "q": "U (o'g'il) kechasi ishlaydi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'He works at night.' Must be 'at night', not 'in the night'."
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
          "id": "pt-e1",
          "q": "When do we use at, on and in for time? Explain and give one example of each.",
          "brief": "Looking for: at with clock times, on with days and dates, in with months, years and seasons. Three correct examples.",
          "minWords": 10
        },
        {
          "id": "pt-e2",
          "q": "We say 'in the morning' but 'at night'. Explain the difference in your own words.",
          "brief": "Looking for: parts of the day take 'in the ...', but 'night' is an exception and takes 'at'. Bonus if they add 'at midnight' or 'at noon'.",
          "minWords": 8
        },
        {
          "id": "pt-e3",
          "q": "Which preposition goes with each of these, and why: Friday, 2026, six o'clock, the evening?",
          "brief": "Expected: on Friday, in 2026, at six o'clock, in the evening, with a short reason for each.",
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
          "id": "pt-w1",
          "q": "Write four sentences about your week: one with at, two with on and one with in.",
          "brief": "Four grammatical sentences with the right preposition each time: at with a clock time, on with days or dates, in with a month, year or season.",
          "minWords": 18
        },
        {
          "id": "pt-w2",
          "q": "Write about your day: when you get up, when you have lunch and when you go to bed. Use at, in and on at least once each.",
          "brief": "Three or more sentences covering the three moments, with all three prepositions used correctly at least once.",
          "minWords": 20
        }
      ]
    }
  ]
};

export default SETS;
