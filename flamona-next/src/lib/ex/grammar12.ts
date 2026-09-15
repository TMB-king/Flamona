/* Practice for the grammar12 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "past-simple-was-were": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on was and were.",
        "uz": "was va were bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "psw-c1",
          "q": "I ___ at home yesterday.",
          "options": [
            "was",
            "were",
            "am",
            "been"
          ],
          "answer": 0
        },
        {
          "id": "psw-c2",
          "q": "They ___ at the park last Sunday.",
          "options": [
            "was",
            "were",
            "is",
            "are"
          ],
          "answer": 1
        },
        {
          "id": "psw-c3",
          "q": "She ___ tired last night.",
          "options": [
            "were",
            "was",
            "are",
            "been"
          ],
          "answer": 1
        },
        {
          "id": "psw-c4",
          "q": "___ you at school yesterday?",
          "options": [
            "Was",
            "Are",
            "Were",
            "Is"
          ],
          "answer": 2
        },
        {
          "id": "psw-c5",
          "q": "We ___ at the cinema. We were at home.",
          "options": [
            "wasn't",
            "aren't",
            "weren't",
            "not were"
          ],
          "answer": 2
        },
        {
          "id": "psw-c6",
          "q": "Was he at work in 2019? — No, ___.",
          "options": [
            "he wasn't",
            "he weren't",
            "he isn't",
            "wasn't he"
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
          "id": "psw-g1",
          "q": "My brother ___ ill last week.",
          "accept": [
            "was"
          ],
          "hint": "one word"
        },
        {
          "id": "psw-g2",
          "q": "We ___ at the bus stop at eight.",
          "accept": [
            "were"
          ],
          "hint": "one word"
        },
        {
          "id": "psw-g3",
          "q": "It ___ very cold last night.",
          "accept": [
            "was"
          ],
          "hint": "one word"
        },
        {
          "id": "psw-g4",
          "q": "The children ___ at home. They were at school.",
          "accept": [
            "weren't",
            "were not"
          ],
          "hint": "negative form"
        },
        {
          "id": "psw-g5",
          "q": "___ your sister at the party?",
          "accept": [
            "Was"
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
          "id": "psw-o1",
          "q": "Build the sentence.",
          "words": [
            "was",
            "I",
            "yesterday",
            "tired"
          ],
          "accept": [
            "I was tired yesterday"
          ]
        },
        {
          "id": "psw-o2",
          "q": "Build the question.",
          "words": [
            "you",
            "Were",
            "home",
            "at"
          ],
          "accept": [
            "Were you at home"
          ]
        },
        {
          "id": "psw-o3",
          "q": "Build the negative sentence.",
          "words": [
            "at",
            "weren't",
            "They",
            "school"
          ],
          "accept": [
            "They weren't at school"
          ]
        },
        {
          "id": "psw-o4",
          "q": "Build the sentence.",
          "words": [
            "cold",
            "was",
            "It",
            "night",
            "last",
            "very"
          ],
          "accept": [
            "It was very cold last night"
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
          "id": "psw-f1",
          "q": "I were at home yesterday.",
          "accept": [
            "I was at home yesterday"
          ],
          "hint": "was / were"
        },
        {
          "id": "psw-f2",
          "q": "They was at the park on Sunday.",
          "accept": [
            "They were at the park on Sunday"
          ],
          "hint": "was / were"
        },
        {
          "id": "psw-f3",
          "q": "Was they at school yesterday?",
          "accept": [
            "Were they at school yesterday"
          ],
          "hint": "was / were"
        },
        {
          "id": "psw-f4",
          "q": "He were not at work last week.",
          "accept": [
            "He was not at work last week",
            "He wasn't at work last week"
          ],
          "hint": "was / were"
        },
        {
          "id": "psw-f5",
          "q": "You were at the shop this morning?",
          "accept": [
            "Were you at the shop this morning"
          ],
          "hint": "verb first"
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
          "id": "psw-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            [
              "Were you tired?",
              "Yes, I was."
            ],
            [
              "Was she at home?",
              "No, she wasn't."
            ],
            [
              "Were they at the park?",
              "Yes, they were."
            ],
            [
              "Was it cold?",
              "No, it wasn't."
            ],
            [
              "Was I late?",
              "Yes, you were."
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
          "id": "psw-t1",
          "q": "Men kecha uyda edim.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I was at home yesterday.' The subject I takes was, and a past time word should stay in the sentence."
        },
        {
          "id": "psw-t2",
          "q": "Ular kecha maktabda emas edi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'They were not at school yesterday.' Accept 'They weren't at school yesterday.' Must be were + not, not was."
        },
        {
          "id": "psw-t3",
          "q": "Sen kecha kechqurun charchagan edingmi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Were you tired last night?' The verb must come first. Accept 'Were you tired yesterday evening?'"
        },
        {
          "id": "psw-t4",
          "q": "O'tgan haftada ob-havo sovuq edi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The weather was cold last week.' Accept 'It was cold last week.' The verb must be was, not were."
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
          "id": "psw-e1",
          "q": "When do we use 'was' and when do we use 'were'? Give one example of each.",
          "brief": "Looking for: was with I, he, she, it; were with you, we, they. Two example sentences, both grammatical, both in the past.",
          "minWords": 10
        },
        {
          "id": "psw-e2",
          "q": "Turn \"She was at work.\" into a question and into a negative sentence.",
          "brief": "Expected 'Was she at work?' and 'She was not at work.' or 'She wasn't at work.' Both parts must be there and the verb must move in the question.",
          "minWords": 8
        },
        {
          "id": "psw-e3",
          "q": "Someone asks \"Were you at home yesterday?\". Write both short answers and say why \"Yes, I were.\" is wrong.",
          "brief": "Expected 'Yes, I was.' and 'No, I wasn't.' or 'No, I was not.' Plus the reason: I takes was, not were.",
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
          "id": "psw-w1",
          "q": "Write four sentences about yesterday: two with was and two with were.",
          "brief": "Four past sentences. Two must use was with I, he, she or it; two must use were with you, we or they. Check every subject and verb agree.",
          "minWords": 16
        },
        {
          "id": "psw-w2",
          "q": "Write a short dialogue of four lines about last weekend: two questions with was or were, and two short answers.",
          "brief": "Two questions with was or were before the subject, each followed by a matching short answer (Yes, I was. / No, they weren't.). The answer must agree with its question.",
          "minWords": 12
        }
      ]
    }
  ],
  "past-simple-regular-verbs": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on the -ed ending.",
        "uz": "-ed qo'shimchasi bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "psr-c1",
          "q": "Yesterday I ___ to music for an hour.",
          "options": [
            "listen",
            "listened",
            "listenned",
            "listend"
          ],
          "answer": 1
        },
        {
          "id": "psr-c2",
          "q": "She ___ the door and went out.",
          "options": [
            "close",
            "closed",
            "closeed",
            "closd"
          ],
          "answer": 1
        },
        {
          "id": "psr-c3",
          "q": "We ___ at the bus stop for ten minutes.",
          "options": [
            "waitted",
            "waitd",
            "waited",
            "waiteed"
          ],
          "answer": 2
        },
        {
          "id": "psr-c4",
          "q": "He ___ the film very much.",
          "options": [
            "likeed",
            "liked",
            "likd",
            "likied"
          ],
          "answer": 1
        },
        {
          "id": "psr-c5",
          "q": "They ___ football in the park last Sunday.",
          "options": [
            "playd",
            "plaied",
            "playied",
            "played"
          ],
          "answer": 3
        },
        {
          "id": "psr-c6",
          "q": "My father ___ the car near the shop.",
          "options": [
            "stoped",
            "stopped",
            "stopeed",
            "stopd"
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
        "en": "Write the past form of the verb. Five tasks.",
        "uz": "Fe'lning o'tgan zamon shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "psr-g1",
          "q": "Last night I ___ (watch) a film with my sister.",
          "accept": [
            "watched"
          ],
          "hint": "add -ed"
        },
        {
          "id": "psr-g2",
          "q": "She ___ (study) English for two hours.",
          "accept": [
            "studied"
          ],
          "hint": "y becomes -ied"
        },
        {
          "id": "psr-g3",
          "q": "We ___ (arrive) at seven o'clock.",
          "accept": [
            "arrived"
          ],
          "hint": "add -d"
        },
        {
          "id": "psr-g4",
          "q": "They ___ (plan) a trip to the mountains.",
          "accept": [
            "planned"
          ],
          "hint": "double the n"
        },
        {
          "id": "psr-g5",
          "q": "The bus ___ (stop) in front of the school.",
          "accept": [
            "stopped"
          ],
          "hint": "double the p"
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
          "id": "psr-o1",
          "q": "Build the sentence.",
          "words": [
            "film",
            "watched",
            "a",
            "We",
            "yesterday"
          ],
          "accept": [
            "We watched a film yesterday"
          ]
        },
        {
          "id": "psr-o2",
          "q": "Build the sentence.",
          "words": [
            "at",
            "She",
            "home",
            "studied",
            "night",
            "last"
          ],
          "accept": [
            "She studied at home last night"
          ]
        },
        {
          "id": "psr-o3",
          "q": "Build the sentence.",
          "words": [
            "near",
            "stopped",
            "The",
            "shop",
            "bus",
            "the"
          ],
          "accept": [
            "The bus stopped near the shop"
          ]
        },
        {
          "id": "psr-o4",
          "q": "Build the sentence.",
          "words": [
            "door",
            "opened",
            "the",
            "I",
            "and",
            "in",
            "walked"
          ],
          "accept": [
            "I opened the door and walked in"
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
          "id": "psr-f1",
          "q": "Yesterday we watchd a film.",
          "accept": [
            "Yesterday we watched a film"
          ],
          "hint": "add -ed"
        },
        {
          "id": "psr-f2",
          "q": "She studyed English last night.",
          "accept": [
            "She studied English last night"
          ],
          "hint": "y becomes -ied"
        },
        {
          "id": "psr-f3",
          "q": "They stoped the car.",
          "accept": [
            "They stopped the car"
          ],
          "hint": "double the p"
        },
        {
          "id": "psr-f4",
          "q": "He likeed the book very much.",
          "accept": [
            "He liked the book very much"
          ],
          "hint": "add -d"
        },
        {
          "id": "psr-f5",
          "q": "We planed a trip last week.",
          "accept": [
            "We planned a trip last week"
          ],
          "hint": "double the n"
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
        "en": "Match each verb to its past form.",
        "uz": "Har bir fe'lni o'tgan zamon shakliga ulang."
      },
      "tasks": [
        {
          "id": "psr-m1",
          "q": "Match the verb to its past form.",
          "pairs": [
            [
              "play",
              "played"
            ],
            [
              "study",
              "studied"
            ],
            [
              "stop",
              "stopped"
            ],
            [
              "live",
              "lived"
            ],
            [
              "carry",
              "carried"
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
          "id": "psr-t1",
          "q": "Kecha kechqurun men televizor ko'rdim.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I watched TV last night.' Accept 'I watched television last night.' The verb must end in -ed."
        },
        {
          "id": "psr-t2",
          "q": "U (qiz) ikki soat ingliz tili o'rgandi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She studied English for two hours.' The spelling studied, not studyed, is the point."
        },
        {
          "id": "psr-t3",
          "q": "Avtobus do'kon oldida to'xtadi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The bus stopped near the shop.' Accept 'in front of the shop'. The double p in stopped is the point."
        },
        {
          "id": "psr-t4",
          "q": "Biz o'tgan haftada sayohat rejalashtirdik.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We planned a trip last week.' The double n in planned is the point; reject planed."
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
          "id": "psr-e1",
          "q": "How do we make the past of most regular verbs? Give two examples.",
          "brief": "Looking for: add -ed to the plain verb, and only -d if it already ends in e. Two correct examples, both regular verbs.",
          "minWords": 10
        },
        {
          "id": "psr-e2",
          "q": "Why is it 'studied' and not 'studyed'? Explain the rule and give one more example.",
          "brief": "Looking for: a consonant before -y, so the y becomes i and we add -ed. A second example such as carried, cried or tried.",
          "minWords": 10
        },
        {
          "id": "psr-e3",
          "q": "Why does 'stop' become 'stopped' with two p's? Explain and give one more verb that does the same.",
          "brief": "Looking for: one short vowel and one final consonant, so the consonant doubles before -ed. A second example such as planned, stopped or shopped.",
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
          "id": "psr-w1",
          "q": "Write four sentences about what you did yesterday. Use four different regular verbs.",
          "brief": "Four past sentences with four different regular verbs, each correctly spelled with -ed or -d. Everyday actions, no irregular verbs needed.",
          "minWords": 16
        },
        {
          "id": "psr-w2",
          "q": "Write a short paragraph about last weekend. Use at least five regular past verbs, one ending in -y and one that doubles its last letter.",
          "brief": "At least five regular past verbs, correctly spelled. Check that the -ied verb and the doubled-consonant verb are both there and both right.",
          "minWords": 25
        }
      ]
    }
  ],
  "past-simple-irregular-verbs": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on verbs that change.",
        "uz": "Shakli o'zgaradigan fe'llar bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "psi-c1",
          "q": "I ___ to the market yesterday.",
          "options": [
            "goed",
            "went",
            "gone",
            "go"
          ],
          "answer": 1
        },
        {
          "id": "psi-c2",
          "q": "She ___ a new phone last week.",
          "options": [
            "buys",
            "buyed",
            "bought",
            "boughted"
          ],
          "answer": 2
        },
        {
          "id": "psi-c3",
          "q": "We ___ pizza for dinner last night.",
          "options": [
            "eat",
            "eated",
            "eaten",
            "ate"
          ],
          "answer": 3
        },
        {
          "id": "psi-c4",
          "q": "He ___ a letter to his friend.",
          "options": [
            "wrote",
            "writed",
            "written",
            "writes"
          ],
          "answer": 0
        },
        {
          "id": "psi-c5",
          "q": "They ___ home very late.",
          "options": [
            "comed",
            "came",
            "come",
            "comes"
          ],
          "answer": 1
        },
        {
          "id": "psi-c6",
          "q": "I ___ a good film on Saturday.",
          "options": [
            "seen",
            "seed",
            "saw",
            "see"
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
        "en": "Write the past form of the verb. Five tasks.",
        "uz": "Fe'lning o'tgan zamon shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "psi-g1",
          "q": "Last summer we ___ (go) to the mountains.",
          "accept": [
            "went"
          ],
          "hint": "go - ?"
        },
        {
          "id": "psi-g2",
          "q": "She ___ (have) breakfast at seven.",
          "accept": [
            "had"
          ],
          "hint": "have - ?"
        },
        {
          "id": "psi-g3",
          "q": "I ___ (take) the bus to work yesterday.",
          "accept": [
            "took"
          ],
          "hint": "take - ?"
        },
        {
          "id": "psi-g4",
          "q": "He ___ (make) a cake for my birthday.",
          "accept": [
            "made"
          ],
          "hint": "make - ?"
        },
        {
          "id": "psi-g5",
          "q": "They ___ (get) home very late.",
          "accept": [
            "got"
          ],
          "hint": "get - ?"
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
          "id": "psi-o1",
          "q": "Build the sentence.",
          "words": [
            "to",
            "went",
            "We",
            "yesterday",
            "market",
            "the"
          ],
          "accept": [
            "We went to the market yesterday"
          ]
        },
        {
          "id": "psi-o2",
          "q": "Build the sentence.",
          "words": [
            "a",
            "bought",
            "She",
            "phone",
            "new"
          ],
          "accept": [
            "She bought a new phone"
          ]
        },
        {
          "id": "psi-o3",
          "q": "Build the sentence.",
          "words": [
            "dinner",
            "for",
            "ate",
            "We",
            "pizza"
          ],
          "accept": [
            "We ate pizza for dinner"
          ]
        },
        {
          "id": "psi-o4",
          "q": "Build the sentence.",
          "words": [
            "letter",
            "wrote",
            "He",
            "a",
            "friend",
            "to",
            "his"
          ],
          "accept": [
            "He wrote a letter to his friend"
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
          "id": "psi-f1",
          "q": "I goed to school yesterday.",
          "accept": [
            "I went to school yesterday"
          ],
          "hint": "go - went"
        },
        {
          "id": "psi-f2",
          "q": "She buyed a new bag.",
          "accept": [
            "She bought a new bag"
          ],
          "hint": "buy - bought"
        },
        {
          "id": "psi-f3",
          "q": "We eated dinner at eight.",
          "accept": [
            "We ate dinner at eight"
          ],
          "hint": "eat - ate"
        },
        {
          "id": "psi-f4",
          "q": "He writed a long letter.",
          "accept": [
            "He wrote a long letter"
          ],
          "hint": "write - wrote"
        },
        {
          "id": "psi-f5",
          "q": "They taked the bus home.",
          "accept": [
            "They took the bus home"
          ],
          "hint": "take - took"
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
        "en": "Match each verb to its past form.",
        "uz": "Har bir fe'lni o'tgan zamon shakliga ulang."
      },
      "tasks": [
        {
          "id": "psi-m1",
          "q": "Match the verb to its past form.",
          "pairs": [
            [
              "go",
              "went"
            ],
            [
              "see",
              "saw"
            ],
            [
              "buy",
              "bought"
            ],
            [
              "make",
              "made"
            ],
            [
              "get",
              "got"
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
          "id": "psi-t1",
          "q": "Kecha men bozorga bordim.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I went to the market yesterday.' The form went, not goed, is the point."
        },
        {
          "id": "psi-t2",
          "q": "U (qiz) o'tgan haftada yangi telefon sotib oldi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She bought a new phone last week.' Must be bought, not buyed."
        },
        {
          "id": "psi-t3",
          "q": "Biz kecha kechqurun yaxshi film ko'rdik.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We saw a good film last night.' Accept 'We watched a good film last night.' but saw is what the lesson wants."
        },
        {
          "id": "psi-t4",
          "q": "Onam kecha tort tayyorladi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My mother made a cake yesterday.' Must be made, not maked."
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
          "id": "psi-e1",
          "q": "What is different about irregular verbs in the past? Give two examples.",
          "brief": "Looking for: they do not take -ed, the word itself changes and has to be learned. Two correct pairs such as go/went or see/saw.",
          "minWords": 10
        },
        {
          "id": "psi-e2",
          "q": "A friend writes \"I goed home\". Say what is wrong and write the correct sentence.",
          "brief": "Expected: go is irregular, so the past is went, not goed. The corrected sentence 'I went home' must be there.",
          "minWords": 8
        },
        {
          "id": "psi-e3",
          "q": "Write the past form of go, see, buy, eat and take, then use one of them in a sentence.",
          "brief": "All five past forms correct: went, saw, bought, ate, took. Plus one sentence using one of them in the past.",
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
          "id": "psi-w1",
          "q": "Write four sentences about last weekend. Use four different irregular verbs.",
          "brief": "Four past sentences with four different irregular verbs, each in the correct past form. No -ed on irregular verbs.",
          "minWords": 16
        },
        {
          "id": "psi-w2",
          "q": "Write a short story of five or six sentences about a day out. Use at least five irregular past verbs.",
          "brief": "At least five different irregular verbs, all in correct past form, in a story that holds together. Everyday vocabulary is fine.",
          "minWords": 30
        }
      ]
    }
  ]
};

export default SETS;
