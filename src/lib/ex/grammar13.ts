/* Practice for the grammar13 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "past-simple-negative-and-questions": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on didn't and Did you...?",
        "uz": "didn't va Did you...? bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "psnq-c1",
          "q": "I ___ go to school yesterday.",
          "options": [
            "didn't",
            "don't",
            "wasn't",
            "doesn't"
          ],
          "answer": 0
        },
        {
          "id": "psnq-c2",
          "q": "She didn't ___ the film.",
          "options": [
            "saw",
            "seen",
            "see",
            "sees"
          ],
          "answer": 2
        },
        {
          "id": "psnq-c3",
          "q": "___ you see Mark yesterday?",
          "options": [
            "Do",
            "Did",
            "Was",
            "Were"
          ],
          "answer": 1
        },
        {
          "id": "psnq-c4",
          "q": "Did he ___ home late?",
          "options": [
            "came",
            "come",
            "comes",
            "coming"
          ],
          "answer": 1
        },
        {
          "id": "psnq-c5",
          "q": "Did they go to the park? — No, ___.",
          "options": [
            "they didn't",
            "they don't",
            "they weren't",
            "didn't they"
          ],
          "answer": 0
        },
        {
          "id": "psnq-c6",
          "q": "We ___ TV last night. We read a book.",
          "options": [
            "didn't watched",
            "don't watch",
            "didn't watch",
            "watched not"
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
        "en": "Write one or two words. Five tasks.",
        "uz": "Bir yoki ikki so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "psnq-g1",
          "q": "I ___ (not / go) to work yesterday.",
          "accept": [
            "didn't go",
            "did not go"
          ],
          "hint": "didn't + verb"
        },
        {
          "id": "psnq-g2",
          "q": "___ you have breakfast this morning?",
          "accept": [
            "Did"
          ],
          "hint": "one word"
        },
        {
          "id": "psnq-g3",
          "q": "She didn't ___ (buy) any bread.",
          "accept": [
            "buy"
          ],
          "hint": "plain verb"
        },
        {
          "id": "psnq-g4",
          "q": "Did they ___ (see) the film?",
          "accept": [
            "see"
          ],
          "hint": "plain verb"
        },
        {
          "id": "psnq-g5",
          "q": "Did you like it? — No, I ___.",
          "accept": [
            "didn't",
            "did not"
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
        "en": "Tap the words to build the sentence. Four tasks.",
        "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "psnq-o1",
          "q": "Build the negative sentence.",
          "words": [
            "go",
            "didn't",
            "I",
            "yesterday",
            "school",
            "to"
          ],
          "accept": [
            "I didn't go to school yesterday"
          ]
        },
        {
          "id": "psnq-o2",
          "q": "Build the question.",
          "words": [
            "you",
            "Did",
            "the",
            "see",
            "film"
          ],
          "accept": [
            "Did you see the film"
          ]
        },
        {
          "id": "psnq-o3",
          "q": "Build the negative sentence.",
          "words": [
            "her",
            "She",
            "didn't",
            "homework",
            "do"
          ],
          "accept": [
            "She didn't do her homework"
          ]
        },
        {
          "id": "psnq-o4",
          "q": "Build the question.",
          "words": [
            "come",
            "Why",
            "he",
            "did",
            "late"
          ],
          "accept": [
            "Why did he come late"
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
          "id": "psnq-f1",
          "q": "I didn't went to the party.",
          "accept": [
            "I didn't go to the party",
            "I did not go to the party"
          ],
          "hint": "plain verb"
        },
        {
          "id": "psnq-f2",
          "q": "Did you saw the film?",
          "accept": [
            "Did you see the film"
          ],
          "hint": "plain verb"
        },
        {
          "id": "psnq-f3",
          "q": "She not went home.",
          "accept": [
            "She didn't go home",
            "She did not go home"
          ],
          "hint": "use didn't"
        },
        {
          "id": "psnq-f4",
          "q": "Did he came home late?",
          "accept": [
            "Did he come home late"
          ],
          "hint": "plain verb"
        },
        {
          "id": "psnq-f5",
          "q": "Where you did go yesterday?",
          "accept": [
            "Where did you go yesterday"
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
          "id": "psnq-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            [
              "Did you go to school?",
              "Yes, I did."
            ],
            [
              "Did she see the film?",
              "No, she didn't."
            ],
            [
              "Did they eat dinner?",
              "Yes, they did."
            ],
            [
              "Did he buy the ticket?",
              "No, he didn't."
            ],
            [
              "Did it rain yesterday?",
              "No, it didn't."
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
          "id": "psnq-t1",
          "q": "Men kecha maktabga bormadim.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I didn't go to school yesterday.' Accept 'I did not go to school yesterday.' The verb after didn't must be go, not went."
        },
        {
          "id": "psnq-t2",
          "q": "Sen filmni ko'rdingmi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Did you see the film?' Did comes first and the verb stays plain."
        },
        {
          "id": "psnq-t3",
          "q": "U (qiz) nonushta qilmadi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She didn't have breakfast.' Accept 'She did not have breakfast.' The plain verb have is the point."
        },
        {
          "id": "psnq-t4",
          "q": "Ular kecha kechqurun uyga qaytishdimi? — Yo'q, qaytishmadi.",
          "uz": "Savol va qisqa javob.",
          "brief": "Expected: 'Did they come home last night? — No, they didn't.' Both the question and the short answer must be right."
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
          "id": "psnq-e1",
          "q": "How do we make a negative sentence in the Past Simple? Give one example.",
          "brief": "Looking for: didn't (did not) plus the plain verb, because did already carries the past. One correct example sentence.",
          "minWords": 10
        },
        {
          "id": "psnq-e2",
          "q": "Why is \"Did you went home?\" wrong? Correct it and explain.",
          "brief": "Expected 'Did you go home?' plus the reason: did already shows the past, so the main verb goes back to its plain form.",
          "minWords": 10
        },
        {
          "id": "psnq-e3",
          "q": "Someone asks \"Did you like the film?\". Write both short answers and explain how they are built.",
          "brief": "Expected 'Yes, I did.' and 'No, I didn't.' Plus the explanation: subject plus did or didn't, with no main verb repeated.",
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
          "id": "psnq-w1",
          "q": "Write four sentences about yesterday: two things you did not do, and two questions to ask a friend about their day.",
          "brief": "Two negatives with didn't plus a plain verb, and two questions starting with Did (or a question word plus did). No past forms after did or didn't.",
          "minWords": 16
        },
        {
          "id": "psnq-w2",
          "q": "Write a short dialogue of six lines: three Past Simple questions and three answers.",
          "brief": "Three questions with did and plain verbs, each with an answer that fits. Short answers or full sentences both fine, but the forms must be correct.",
          "minWords": 20
        }
      ]
    }
  ],
  "going-to-plans": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on plans with going to.",
        "uz": "going to bilan rejalar bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "gt-c1",
          "q": "I ___ going to visit my grandmother tomorrow.",
          "options": [
            "is",
            "are",
            "am",
            "be"
          ],
          "answer": 2
        },
        {
          "id": "gt-c2",
          "q": "She is going to ___ a new bike next month.",
          "options": [
            "buys",
            "buy",
            "bought",
            "buying"
          ],
          "answer": 1
        },
        {
          "id": "gt-c3",
          "q": "They ___ going to travel next week.",
          "options": [
            "is",
            "am",
            "are",
            "be"
          ],
          "answer": 2
        },
        {
          "id": "gt-c4",
          "q": "We ___ going to stay at home. We are going to the park.",
          "options": [
            "am not",
            "isn't",
            "aren't",
            "not are"
          ],
          "answer": 2
        },
        {
          "id": "gt-c5",
          "q": "___ you going to study tonight?",
          "options": [
            "Do",
            "Is",
            "Are",
            "Am"
          ],
          "answer": 2
        },
        {
          "id": "gt-c6",
          "q": "Is he going to come? — Yes, ___.",
          "options": [
            "he is",
            "he does",
            "he going",
            "is he"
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
        "en": "Write one or two words. Five tasks.",
        "uz": "Bir yoki ikki so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "gt-g1",
          "q": "I ___ going to call my friend tonight.",
          "accept": [
            "am"
          ],
          "hint": "one word"
        },
        {
          "id": "gt-g2",
          "q": "They are going to ___ (visit) their cousins.",
          "accept": [
            "visit"
          ],
          "hint": "plain verb"
        },
        {
          "id": "gt-g3",
          "q": "___ she going to work tomorrow?",
          "accept": [
            "Is"
          ],
          "hint": "one word"
        },
        {
          "id": "gt-g4",
          "q": "We ___ going to watch the match. We are going to bed.",
          "accept": [
            "aren't",
            "are not"
          ],
          "hint": "negative form"
        },
        {
          "id": "gt-g5",
          "q": "What ___ you going to do next week?",
          "accept": [
            "are"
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
          "id": "gt-o1",
          "q": "Build the sentence.",
          "words": [
            "going",
            "I",
            "am",
            "to",
            "tomorrow",
            "study"
          ],
          "accept": [
            "I am going to study tomorrow"
          ]
        },
        {
          "id": "gt-o2",
          "q": "Build the sentence.",
          "words": [
            "to",
            "She",
            "going",
            "is",
            "a",
            "buy",
            "car"
          ],
          "accept": [
            "She is going to buy a car"
          ]
        },
        {
          "id": "gt-o3",
          "q": "Build the question.",
          "words": [
            "you",
            "Are",
            "to",
            "going",
            "us",
            "help"
          ],
          "accept": [
            "Are you going to help us"
          ]
        },
        {
          "id": "gt-o4",
          "q": "Build the negative sentence.",
          "words": [
            "not",
            "going",
            "We",
            "are",
            "to",
            "late",
            "be"
          ],
          "accept": [
            "We are not going to be late"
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
          "id": "gt-f1",
          "q": "I going to visit my aunt tomorrow.",
          "accept": [
            "I am going to visit my aunt tomorrow",
            "I'm going to visit my aunt tomorrow"
          ],
          "hint": "add am"
        },
        {
          "id": "gt-f2",
          "q": "She is going to buys a new coat.",
          "accept": [
            "She is going to buy a new coat"
          ],
          "hint": "plain verb"
        },
        {
          "id": "gt-f3",
          "q": "They is going to travel next week.",
          "accept": [
            "They are going to travel next week"
          ],
          "hint": "is / are"
        },
        {
          "id": "gt-f4",
          "q": "You are going to help me?",
          "accept": [
            "Are you going to help me"
          ],
          "hint": "verb first"
        },
        {
          "id": "gt-f5",
          "q": "We are going to not stay at home.",
          "accept": [
            "We are not going to stay at home",
            "We aren't going to stay at home"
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
          "id": "gt-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            [
              "Are you going to study tonight?",
              "Yes, I am."
            ],
            [
              "Is she going to travel?",
              "No, she isn't."
            ],
            [
              "Are they going to help?",
              "Yes, they are."
            ],
            [
              "Is it going to rain?",
              "No, it isn't."
            ],
            [
              "Am I going to be late?",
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
          "id": "gt-t1",
          "q": "Men ertaga buvimni ko'rgani boraman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I am going to visit my grandmother tomorrow.' Accept the short form I'm. Must be am going to plus a plain verb."
        },
        {
          "id": "gt-t2",
          "q": "U (o'g'il) keyingi oy yangi velosiped sotib olmoqchi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'He is going to buy a new bike next month.' The verb after to must be buy, not buys or bought."
        },
        {
          "id": "gt-t3",
          "q": "Bugun kechqurun dars qilmoqchimisiz?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Are you going to study tonight?' Are must come before you."
        },
        {
          "id": "gt-t4",
          "q": "Biz uyda qolmoqchi emasmiz.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We are not going to stay at home.' Accept 'We aren't going to stay at home.' The not goes after are, not after to."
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
          "id": "gt-e1",
          "q": "When do we use 'going to'? Give one example about your week.",
          "brief": "Looking for: for plans and intentions we have already decided. One example sentence with am/is/are going to plus a plain verb and a future time word.",
          "minWords": 10
        },
        {
          "id": "gt-e2",
          "q": "Turn \"She is going to call her sister.\" into a question and a negative sentence.",
          "brief": "Expected 'Is she going to call her sister?' and 'She is not going to call her sister.' or the short form. In the question is moves in front of she.",
          "minWords": 10
        },
        {
          "id": "gt-e3",
          "q": "What comes after 'going to'? Explain and say why \"He is going to buys a car\" is wrong.",
          "brief": "Looking for: the plain form of the verb comes after to, with no -s and no past ending. The corrected sentence should appear.",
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
          "id": "gt-w1",
          "q": "Write four sentences about your plans for next week with 'going to'.",
          "brief": "Four sentences, each with am, is or are plus going to plus a plain verb, and a future time word in at least two of them.",
          "minWords": 16
        },
        {
          "id": "gt-w2",
          "q": "Write a short message to a friend about your plans for the weekend. Use 'going to' at least three times and ask one question.",
          "brief": "At least three going to sentences with the right form of be, plus one question with the verb before the subject. Everyday plans.",
          "minWords": 25
        }
      ]
    }
  ],
  "will-decisions-and-predictions": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on will and won't.",
        "uz": "will va won't bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "wil-c1",
          "q": "The bag is heavy. — I ___ help you.",
          "options": [
            "am helping",
            "will",
            "do",
            "am going"
          ],
          "answer": 1
        },
        {
          "id": "wil-c2",
          "q": "I think it ___ tomorrow.",
          "options": [
            "will rains",
            "rains will",
            "will rain",
            "will to rain"
          ],
          "answer": 2
        },
        {
          "id": "wil-c3",
          "q": "She ___ come to the party. She is ill.",
          "options": [
            "won't",
            "willn't",
            "doesn't will",
            "not will"
          ],
          "answer": 0
        },
        {
          "id": "wil-c4",
          "q": "___ you open the window, please?",
          "options": [
            "Do",
            "Are",
            "Will",
            "Does"
          ],
          "answer": 2
        },
        {
          "id": "wil-c5",
          "q": "Don't worry. I ___ your book tomorrow.",
          "options": [
            "bring will",
            "will bring",
            "will brings",
            "am bring"
          ],
          "answer": 1
        },
        {
          "id": "wil-c6",
          "q": "Where do you think we ___ in ten years?",
          "options": [
            "will be",
            "will are",
            "are will",
            "be will"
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
        "en": "Write one or two words. Five tasks.",
        "uz": "Bir yoki ikki so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "wil-g1",
          "q": "It's cold in here. I ___ close the window.",
          "accept": [
            "will"
          ],
          "hint": "one word"
        },
        {
          "id": "wil-g2",
          "q": "I think she ___ (pass) the exam.",
          "accept": [
            "will pass"
          ],
          "hint": "will + verb"
        },
        {
          "id": "wil-g3",
          "q": "Don't worry, I ___ (not / forget) your birthday.",
          "accept": [
            "won't forget",
            "will not forget"
          ],
          "hint": "negative form"
        },
        {
          "id": "wil-g4",
          "q": "___ you carry this box for me?",
          "accept": [
            "Will"
          ],
          "hint": "one word"
        },
        {
          "id": "wil-g5",
          "q": "Do you think it ___ (be) hot tomorrow?",
          "accept": [
            "will be"
          ],
          "hint": "will + verb"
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
          "id": "wil-o1",
          "q": "Build the sentence.",
          "words": [
            "you",
            "help",
            "I",
            "will"
          ],
          "accept": [
            "I will help you"
          ]
        },
        {
          "id": "wil-o2",
          "q": "Build the negative sentence.",
          "words": [
            "late",
            "be",
            "won't",
            "She"
          ],
          "accept": [
            "She won't be late"
          ]
        },
        {
          "id": "wil-o3",
          "q": "Build the question.",
          "words": [
            "the",
            "Will",
            "window",
            "you",
            "open"
          ],
          "accept": [
            "Will you open the window"
          ]
        },
        {
          "id": "wil-o4",
          "q": "Build the sentence.",
          "words": [
            "think",
            "it",
            "rain",
            "I",
            "will",
            "tomorrow"
          ],
          "accept": [
            "I think it will rain tomorrow"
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
          "id": "wil-f1",
          "q": "I will to help you.",
          "accept": [
            "I will help you"
          ],
          "hint": "no to"
        },
        {
          "id": "wil-f2",
          "q": "She will comes tomorrow.",
          "accept": [
            "She will come tomorrow"
          ],
          "hint": "plain verb"
        },
        {
          "id": "wil-f3",
          "q": "They willn't come to dinner.",
          "accept": [
            "They won't come to dinner",
            "They will not come to dinner"
          ],
          "hint": "won't"
        },
        {
          "id": "wil-f4",
          "q": "You will help me with this box?",
          "accept": [
            "Will you help me with this box"
          ],
          "hint": "verb first"
        },
        {
          "id": "wil-f5",
          "q": "I think will it be cold tonight.",
          "accept": [
            "I think it will be cold tonight"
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
        "en": "Match each situation to what you say.",
        "uz": "Har bir vaziyatga mos gapni ulang."
      },
      "tasks": [
        {
          "id": "wil-m1",
          "q": "Match the situation to what you say.",
          "pairs": [
            [
              "This bag is heavy.",
              "I will carry it."
            ],
            [
              "I am cold.",
              "I will close the window."
            ],
            [
              "The phone is ringing.",
              "I will answer it."
            ],
            [
              "I am hungry.",
              "I will make you a sandwich."
            ],
            [
              "The shelf is too high for me.",
              "I will get it for you."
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
          "id": "wil-t1",
          "q": "Men senga yordam beraman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I will help you.' Accept the short form I'll. No to after will and no -s on help."
        },
        {
          "id": "wil-t2",
          "q": "Menimcha, ertaga yomg'ir yog'adi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I think it will rain tomorrow.' The order I think plus it will plus the plain verb is the point."
        },
        {
          "id": "wil-t3",
          "q": "U (qiz) bugun kelmaydi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She won't come today.' Accept 'She will not come today.' Reject willn't."
        },
        {
          "id": "wil-t4",
          "q": "Menga eshikni ochib berasizmi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Will you open the door for me?' Will comes first and the verb stays plain."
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
          "id": "wil-e1",
          "q": "Give two situations where we use 'will'. Write one example for each.",
          "brief": "Looking for two of: a decision made at the moment of speaking, a prediction, an offer, a promise. Two correct example sentences with will plus a plain verb.",
          "minWords": 12
        },
        {
          "id": "wil-e2",
          "q": "What is the short form of 'will not'? Write a sentence with it and say what it means.",
          "brief": "Expected won't, plus a correct sentence and a short explanation of the meaning. Reject willn't.",
          "minWords": 8
        },
        {
          "id": "wil-e3",
          "q": "Your friend's bag is very heavy. What do you say with 'will'? Explain why we use 'will' here.",
          "brief": "Expected an offer such as 'I will carry it for you.' plus the reason: the decision is made now, at the moment of speaking.",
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
          "id": "wil-w1",
          "q": "Write four sentences with 'will': one offer, one promise, one prediction and one negative.",
          "brief": "Four sentences, each with will or won't plus a plain verb, and each doing the job it was asked to do. No to after will.",
          "minWords": 16
        },
        {
          "id": "wil-w2",
          "q": "Write a short paragraph about what you think your life will be like in ten years. Use 'will' at least four times and 'won't' at least once.",
          "brief": "At least four will sentences and one won't sentence, all with plain verbs. Predictions, so I think or maybe is welcome.",
          "minWords": 25
        }
      ]
    }
  ],
  "comparatives": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on -er and more.",
        "uz": "-er va more bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "cmp-c1",
          "q": "My brother is ___ than me.",
          "options": [
            "taller",
            "tall",
            "tallest",
            "more tall"
          ],
          "answer": 0
        },
        {
          "id": "cmp-c2",
          "q": "This exercise is ___ than the last one.",
          "options": [
            "easyer",
            "more easy",
            "easier",
            "easiest"
          ],
          "answer": 2
        },
        {
          "id": "cmp-c3",
          "q": "This book is ___ than that one.",
          "options": [
            "interestinger",
            "more interesting",
            "most interesting",
            "interesting"
          ],
          "answer": 1
        },
        {
          "id": "cmp-c4",
          "q": "Today is ___ than yesterday.",
          "options": [
            "hoter",
            "more hot",
            "hottest",
            "hotter"
          ],
          "answer": 3
        },
        {
          "id": "cmp-c5",
          "q": "Her English is ___ than mine.",
          "options": [
            "gooder",
            "more good",
            "better",
            "best"
          ],
          "answer": 2
        },
        {
          "id": "cmp-c6",
          "q": "The weather is ___ today than yesterday.",
          "options": [
            "worse",
            "badder",
            "more bad",
            "worst"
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
        "en": "Write the comparative of the verb in brackets. Five tasks.",
        "uz": "Qavs ichidagi sifatning qiyosiy shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "cmp-g1",
          "q": "A car is ___ (fast) than a bicycle.",
          "accept": [
            "faster"
          ],
          "hint": "add -er"
        },
        {
          "id": "cmp-g2",
          "q": "This bag is ___ (heavy) than mine.",
          "accept": [
            "heavier"
          ],
          "hint": "y becomes -ier"
        },
        {
          "id": "cmp-g3",
          "q": "My new flat is ___ (big) than the old one.",
          "accept": [
            "bigger"
          ],
          "hint": "double the g"
        },
        {
          "id": "cmp-g4",
          "q": "This film is ___ (boring) than the last one.",
          "accept": [
            "more boring"
          ],
          "hint": "long adjective"
        },
        {
          "id": "cmp-g5",
          "q": "My cooking is ___ (bad) than my mother's.",
          "accept": [
            "worse"
          ],
          "hint": "irregular"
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
          "id": "cmp-o1",
          "q": "Build the sentence.",
          "words": [
            "taller",
            "brother",
            "is",
            "My",
            "me",
            "than"
          ],
          "accept": [
            "My brother is taller than me"
          ]
        },
        {
          "id": "cmp-o2",
          "q": "Build the sentence.",
          "words": [
            "book",
            "This",
            "interesting",
            "is",
            "that",
            "more",
            "one",
            "than"
          ],
          "accept": [
            "This book is more interesting than that one"
          ]
        },
        {
          "id": "cmp-o3",
          "q": "Build the sentence.",
          "words": [
            "is",
            "Today",
            "yesterday",
            "than",
            "colder"
          ],
          "accept": [
            "Today is colder than yesterday"
          ]
        },
        {
          "id": "cmp-o4",
          "q": "Build the sentence.",
          "words": [
            "shop",
            "This",
            "better",
            "is",
            "that",
            "than",
            "one"
          ],
          "accept": [
            "This shop is better than that one"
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
          "id": "cmp-f1",
          "q": "My sister is more tall than me.",
          "accept": [
            "My sister is taller than me"
          ],
          "hint": "short adjective"
        },
        {
          "id": "cmp-f2",
          "q": "This book is interestinger than that one.",
          "accept": [
            "This book is more interesting than that one"
          ],
          "hint": "long adjective"
        },
        {
          "id": "cmp-f3",
          "q": "Today is hoter than yesterday.",
          "accept": [
            "Today is hotter than yesterday"
          ],
          "hint": "double the t"
        },
        {
          "id": "cmp-f4",
          "q": "My English is gooder than last year.",
          "accept": [
            "My English is better than last year"
          ],
          "hint": "good - better"
        },
        {
          "id": "cmp-f5",
          "q": "This bag is heavier that mine.",
          "accept": [
            "This bag is heavier than mine"
          ],
          "hint": "than / that"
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
        "en": "Match each adjective to its comparative.",
        "uz": "Har bir sifatni qiyosiy shakliga ulang."
      },
      "tasks": [
        {
          "id": "cmp-m1",
          "q": "Match the adjective to its comparative.",
          "pairs": [
            [
              "big",
              "bigger"
            ],
            [
              "far",
              "further"
            ],
            [
              "expensive",
              "more expensive"
            ],
            [
              "good",
              "better"
            ],
            [
              "bad",
              "worse"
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
          "id": "cmp-t1",
          "q": "Akam mendan balandroq.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My brother is taller than me.' Accept 'than I am'. Short adjective, so -er, and than must be there."
        },
        {
          "id": "cmp-t2",
          "q": "Bu kitob undan qiziqarliroq.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'This book is more interesting than that one.' Long adjective, so more, not -er."
        },
        {
          "id": "cmp-t3",
          "q": "Bugun kechagidan sovuqroq.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Today is colder than yesterday.' The -er form and than are the point."
        },
        {
          "id": "cmp-t4",
          "q": "Uning ingliz tili menikidan yaxshiroq.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Her English is better than mine.' Accept 'His English is better than mine.' Must be better, not gooder."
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
          "id": "cmp-e1",
          "q": "When do we add -er and when do we use 'more'? Give one example of each.",
          "brief": "Looking for: -er with short adjectives of one syllable (and easy words in -y), more with longer adjectives. Two correct examples, both with than.",
          "minWords": 12
        },
        {
          "id": "cmp-e2",
          "q": "Why is it 'bigger' with two g's? Explain and give one more adjective like it.",
          "brief": "Looking for: a short vowel and one final consonant, so the consonant doubles before -er. A second example such as hotter, thinner or sadder.",
          "minWords": 10
        },
        {
          "id": "cmp-e3",
          "q": "Write the comparative of good, bad and far, and use one of them in a sentence.",
          "brief": "Expected better, worse and further (farther is fine too), plus one correct sentence with than.",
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
          "id": "cmp-w1",
          "q": "Write four sentences comparing your home town with a big city. Use four different comparatives.",
          "brief": "Four comparisons, each with a correct comparative and than. At least one should use more plus a long adjective.",
          "minWords": 16
        },
        {
          "id": "cmp-w2",
          "q": "Write a short paragraph comparing two people in your family. Use at least four comparatives, including one with 'more' and one irregular one.",
          "brief": "At least four different comparatives, all correctly formed, each with than. The irregular one should be better, worse or further.",
          "minWords": 25
        }
      ]
    }
  ],
  "superlatives": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on the -est and the most.",
        "uz": "the -est va the most bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "sup-c1",
          "q": "This is ___ shop in our street.",
          "options": [
            "the biggest",
            "the bigest",
            "biggest",
            "the most big"
          ],
          "answer": 0
        },
        {
          "id": "sup-c2",
          "q": "She is ___ student in the class.",
          "options": [
            "the most good",
            "the best",
            "the goodest",
            "best"
          ],
          "answer": 1
        },
        {
          "id": "sup-c3",
          "q": "That was ___ day of my life.",
          "options": [
            "the worse",
            "the baddest",
            "the worst",
            "the most bad"
          ],
          "answer": 2
        },
        {
          "id": "sup-c4",
          "q": "It is ___ film I have ever seen.",
          "options": [
            "the interestingest",
            "the more interesting",
            "most interesting",
            "the most interesting"
          ],
          "answer": 3
        },
        {
          "id": "sup-c5",
          "q": "He is ___ boy in the family.",
          "options": [
            "the more young",
            "the youngest",
            "the most young",
            "the youngerest"
          ],
          "answer": 1
        },
        {
          "id": "sup-c6",
          "q": "This is ___ restaurant in the city.",
          "options": [
            "the more expensive",
            "most expensive",
            "the expensivest",
            "the most expensive"
          ],
          "answer": 3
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
        "en": "Write the superlative of the adjective in brackets. Five tasks.",
        "uz": "Qavs ichidagi sifatning orttirma shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "sup-g1",
          "q": "Everest is ___ (high) mountain in the world.",
          "accept": [
            "the highest"
          ],
          "hint": "the + -est"
        },
        {
          "id": "sup-g2",
          "q": "This is ___ (easy) exercise in the book.",
          "accept": [
            "the easiest"
          ],
          "hint": "y becomes -iest"
        },
        {
          "id": "sup-g3",
          "q": "It was ___ (hot) day of the summer.",
          "accept": [
            "the hottest"
          ],
          "hint": "double the t"
        },
        {
          "id": "sup-g4",
          "q": "She is ___ (careful) driver in our family.",
          "accept": [
            "the most careful"
          ],
          "hint": "long adjective"
        },
        {
          "id": "sup-g5",
          "q": "That was ___ (bad) film of the year.",
          "accept": [
            "the worst"
          ],
          "hint": "irregular"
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
          "id": "sup-o1",
          "q": "Build the sentence.",
          "words": [
            "the",
            "This",
            "in",
            "shop",
            "street",
            "is",
            "our",
            "biggest"
          ],
          "accept": [
            "This is the biggest shop in our street"
          ]
        },
        {
          "id": "sup-o2",
          "q": "Build the sentence.",
          "words": [
            "is",
            "She",
            "student",
            "the",
            "class",
            "best",
            "the",
            "in"
          ],
          "accept": [
            "She is the best student in the class"
          ]
        },
        {
          "id": "sup-o3",
          "q": "Build the sentence.",
          "words": [
            "day",
            "the",
            "was",
            "That",
            "worst",
            "of",
            "year",
            "the"
          ],
          "accept": [
            "That was the worst day of the year"
          ]
        },
        {
          "id": "sup-o4",
          "q": "Build the sentence.",
          "words": [
            "of",
            "That",
            "best",
            "is",
            "film",
            "all",
            "the"
          ],
          "accept": [
            "That is the best film of all"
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
          "id": "sup-f1",
          "q": "This is the bigest shop in our street.",
          "accept": [
            "This is the biggest shop in our street"
          ],
          "hint": "double the g"
        },
        {
          "id": "sup-f2",
          "q": "She is the most good student in the class.",
          "accept": [
            "She is the best student in the class"
          ],
          "hint": "good - best"
        },
        {
          "id": "sup-f3",
          "q": "It is the interestingest book of all.",
          "accept": [
            "It is the most interesting book of all"
          ],
          "hint": "long adjective"
        },
        {
          "id": "sup-f4",
          "q": "That was worst day of my life.",
          "accept": [
            "That was the worst day of my life"
          ],
          "hint": "add the"
        },
        {
          "id": "sup-f5",
          "q": "Everest is the most high mountain in the world.",
          "accept": [
            "Everest is the highest mountain in the world"
          ],
          "hint": "short adjective"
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
        "en": "Match each adjective to its superlative.",
        "uz": "Har bir sifatni orttirma shakliga ulang."
      },
      "tasks": [
        {
          "id": "sup-m1",
          "q": "Match the adjective to its superlative.",
          "pairs": [
            [
              "tall",
              "the tallest"
            ],
            [
              "happy",
              "the happiest"
            ],
            [
              "beautiful",
              "the most beautiful"
            ],
            [
              "good",
              "the best"
            ],
            [
              "bad",
              "the worst"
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
          "id": "sup-t1",
          "q": "Bu ko'chamizdagi eng katta do'kon.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'This is the biggest shop in our street.' The word the and the double g are both the point."
        },
        {
          "id": "sup-t2",
          "q": "U (qiz) sinfdagi eng yaxshi o'quvchi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She is the best student in the class.' Must be the best, not the goodest or the most good."
        },
        {
          "id": "sup-t3",
          "q": "Bu men ko'rgan eng qiziqarli film.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'This is the most interesting film I have ever seen.' Long adjective, so the most."
        },
        {
          "id": "sup-t4",
          "q": "Bu yilning eng issiq kuni edi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'It was the hottest day of the year.' The double t and the word the are the point."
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
          "id": "sup-e1",
          "q": "How do we make the superlative of short and long adjectives? Give one example of each.",
          "brief": "Looking for: the plus -est for short adjectives, the most for long ones. Two correct examples, each with the.",
          "minWords": 12
        },
        {
          "id": "sup-e2",
          "q": "Why do we say 'the best' and not 'the goodest'? Give the superlative of bad too.",
          "brief": "Looking for: good is irregular, so its superlative is the best. The superlative of bad is the worst.",
          "minWords": 10
        },
        {
          "id": "sup-e3",
          "q": "Why is there 'the' before a superlative? Write one sentence with 'in the world' and one with 'of all'.",
          "brief": "Looking for: a superlative points at one thing above all others, so it takes the. Two correct sentences, one ending in the world, one with of all.",
          "minWords": 12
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
          "id": "sup-w1",
          "q": "Write four sentences about your family and your town using four different superlatives.",
          "brief": "Four sentences, each with the plus a correctly formed superlative. At least one should use the most with a long adjective.",
          "minWords": 16
        },
        {
          "id": "sup-w2",
          "q": "Write a short paragraph about the best day of your life and the worst weather you remember. Use at least four superlatives.",
          "brief": "At least four different superlatives, all with the and all correctly formed, including at least one irregular one (the best or the worst).",
          "minWords": 25
        }
      ]
    }
  ]
};

export default SETS;
