/* Practice for the grammar5 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "present-simple-i-you-we-they": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on I, you, we and they.",
        "uz": "I, you, we va they bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "psp-c1",
          "q": "I ___ tea every morning.",
          "options": [
            "drinks",
            "drink",
            "drinking",
            "am drink"
          ],
          "answer": 1
        },
        {
          "id": "psp-c2",
          "q": "We ___ to school by bus.",
          "options": [
            "goes",
            "go",
            "going",
            "gos"
          ],
          "answer": 1
        },
        {
          "id": "psp-c3",
          "q": "They ___ in Samarkand.",
          "options": [
            "lives",
            "live",
            "living",
            "lifes"
          ],
          "answer": 1
        },
        {
          "id": "psp-c4",
          "q": "You ___ English very well.",
          "options": [
            "speaks",
            "speak",
            "speaking",
            "are speak"
          ],
          "answer": 1
        },
        {
          "id": "psp-c5",
          "q": "We have English ___ Mondays.",
          "options": [
            "in",
            "at",
            "on",
            "to"
          ],
          "answer": 2
        },
        {
          "id": "psp-c6",
          "q": "Which words go with the Present Simple?",
          "options": [
            "every day, on Mondays",
            "now, at this moment",
            "yesterday, last week",
            "tomorrow, next year"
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
        "en": "Write the plain form of the verb. Five tasks.",
        "uz": "Fe'lning oddiy shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "psp-g1",
          "q": "I ___ up at seven every day. (get)",
          "accept": [
            "get"
          ],
          "hint": "one word"
        },
        {
          "id": "psp-g2",
          "q": "They ___ in a big flat. (live)",
          "accept": [
            "live"
          ],
          "hint": "no -s"
        },
        {
          "id": "psp-g3",
          "q": "We ___ dinner at eight o'clock. (have)",
          "accept": [
            "have"
          ],
          "hint": "no -s"
        },
        {
          "id": "psp-g4",
          "q": "You ___ English every day. (study)",
          "accept": [
            "study"
          ],
          "hint": "no -s"
        },
        {
          "id": "psp-g5",
          "q": "I go to the market ___ Saturdays.",
          "accept": [
            "on"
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
          "id": "psp-o1",
          "q": "Build the sentence.",
          "words": [
            "every",
            "I",
            "tea",
            "drink",
            "morning"
          ],
          "accept": [
            "I drink tea every morning"
          ]
        },
        {
          "id": "psp-o2",
          "q": "Build the sentence.",
          "words": [
            "to",
            "We",
            "by",
            "go",
            "school",
            "bus"
          ],
          "accept": [
            "We go to school by bus"
          ]
        },
        {
          "id": "psp-o3",
          "q": "Build the sentence.",
          "words": [
            "Mondays",
            "have",
            "They",
            "on",
            "English"
          ],
          "accept": [
            "They have English on Mondays"
          ]
        },
        {
          "id": "psp-o4",
          "q": "Build the sentence.",
          "words": [
            "homework",
            "do",
            "my",
            "I",
            "evening",
            "every"
          ],
          "accept": [
            "I do my homework every evening"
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
          "id": "psp-f1",
          "q": "I works in a shop.",
          "accept": [
            "I work in a shop"
          ],
          "hint": "no -s"
        },
        {
          "id": "psp-f2",
          "q": "We goes to school at eight.",
          "accept": [
            "We go to school at eight"
          ],
          "hint": "no -s"
        },
        {
          "id": "psp-f3",
          "q": "They lives in Tashkent.",
          "accept": [
            "They live in Tashkent"
          ],
          "hint": "no -s"
        },
        {
          "id": "psp-f4",
          "q": "You speaks English well.",
          "accept": [
            "You speak English well"
          ],
          "hint": "no -s"
        },
        {
          "id": "psp-f5",
          "q": "I am play football every Sunday.",
          "accept": [
            "I play football every Sunday"
          ],
          "hint": "one verb"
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
        "en": "Match each time expression to its Uzbek meaning.",
        "uz": "Har bir vaqt iborasini o'zbekcha ma'nosiga ulang."
      },
      "tasks": [
        {
          "id": "psp-m1",
          "q": "Match the English to the Uzbek.",
          "pairs": [
            [
              "every day",
              "har kuni"
            ],
            [
              "on Mondays",
              "dushanba kunlari"
            ],
            [
              "every evening",
              "har kuni kechqurun"
            ],
            [
              "twice a week",
              "haftasiga ikki marta"
            ],
            [
              "at the weekend",
              "dam olish kunlari"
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
          "id": "psp-t1",
          "q": "Men har kuni ertalab choy ichaman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I drink tea every morning.' The verb must be the plain form with no -s."
        },
        {
          "id": "psp-t2",
          "q": "Biz maktabga avtobusda boramiz.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We go to school by bus.' Must be 'go', not 'goes'."
        },
        {
          "id": "psp-t3",
          "q": "Ular Toshkentda yashaydi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'They live in Tashkent.' Must be 'live', not 'lives', because the subject is they."
        },
        {
          "id": "psp-t4",
          "q": "Dushanba kunlari bizda ingliz tili bo'ladi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We have English on Mondays.' Accept 'We have English lessons on Mondays.' The preposition must be 'on'."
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
          "id": "psp-p1",
          "q": "When do we use the Present Simple? Explain and give one example with I.",
          "brief": "Looking for: habits and things that are true again and again, plus one correct sentence beginning with I and a plain verb.",
          "minWords": 8
        },
        {
          "id": "psp-p2",
          "q": "Which time words show a habit? Write three of them and use one in a sentence.",
          "brief": "Three expressions such as every day, on Mondays, every evening, twice a week, plus one grammatical sentence using one of them.",
          "minWords": 8
        },
        {
          "id": "psp-p3",
          "q": "Why is \"I works every day\" wrong? Write it correctly and say what changed.",
          "brief": "Expected 'I work every day.' with the point that the -s ending is only for he, she and it.",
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
          "id": "psp-w1",
          "q": "Write four sentences about what you do every day. Start each one with I or We.",
          "brief": "Four grammatical Present Simple sentences with plain verbs and no -s, at least two carrying a time expression.",
          "minWords": 20
        },
        {
          "id": "psp-w2",
          "q": "Write three sentences about what your friends do at the weekend. Use they.",
          "brief": "Three sentences with the subject they and plain verbs, everyday activities, no -s endings.",
          "minWords": 15
        }
      ]
    }
  ],
  "present-simple-he-she-it": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on the -s ending.",
        "uz": "-s qo'shimchasi bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "pss-c1",
          "q": "She ___ in a hospital.",
          "options": [
            "work",
            "works",
            "working",
            "workes"
          ],
          "answer": 1
        },
        {
          "id": "pss-c2",
          "q": "He ___ to school every day.",
          "options": [
            "go",
            "gos",
            "goes",
            "goies"
          ],
          "answer": 2
        },
        {
          "id": "pss-c3",
          "q": "My mother ___ dinner at six.",
          "options": [
            "cook",
            "cooks",
            "cookes",
            "cooking"
          ],
          "answer": 1
        },
        {
          "id": "pss-c4",
          "q": "The baby ___ a lot at night.",
          "options": [
            "cry",
            "crys",
            "cries",
            "cryes"
          ],
          "answer": 2
        },
        {
          "id": "pss-c5",
          "q": "He ___ a new bike.",
          "options": [
            "have",
            "has",
            "haves",
            "hases"
          ],
          "answer": 1
        },
        {
          "id": "pss-c6",
          "q": "She ___ TV in the evening.",
          "options": [
            "watch",
            "watchs",
            "watches",
            "watchies"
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
        "en": "Write the he, she or it form. Five tasks.",
        "uz": "he, she yoki it shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "pss-g1",
          "q": "My father ___ in a bank. (work)",
          "accept": [
            "works"
          ],
          "hint": "add -s"
        },
        {
          "id": "pss-g2",
          "q": "She ___ English every day. (study)",
          "accept": [
            "studies"
          ],
          "hint": "-ies"
        },
        {
          "id": "pss-g3",
          "q": "He ___ to the gym on Fridays. (go)",
          "accept": [
            "goes"
          ],
          "hint": "add -es"
        },
        {
          "id": "pss-g4",
          "q": "My sister ___ two cats. (have)",
          "accept": [
            "has"
          ],
          "hint": "not haves"
        },
        {
          "id": "pss-g5",
          "q": "The lesson ___ at eight o'clock. (finish)",
          "accept": [
            "finishes"
          ],
          "hint": "add -es"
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
          "id": "pss-o1",
          "q": "Build the sentence.",
          "words": [
            "works",
            "She",
            "a",
            "in",
            "hospital"
          ],
          "accept": [
            "She works in a hospital"
          ]
        },
        {
          "id": "pss-o2",
          "q": "Build the sentence.",
          "words": [
            "goes",
            "He",
            "work",
            "to",
            "bus",
            "by"
          ],
          "accept": [
            "He goes to work by bus"
          ]
        },
        {
          "id": "pss-o3",
          "q": "Build the sentence.",
          "words": [
            "watches",
            "evening",
            "She",
            "the",
            "TV",
            "in"
          ],
          "accept": [
            "She watches TV in the evening"
          ]
        },
        {
          "id": "pss-o4",
          "q": "Build the sentence.",
          "words": [
            "has",
            "brother",
            "My",
            "a",
            "car"
          ],
          "accept": [
            "My brother has a car"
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
          "id": "pss-f1",
          "q": "He go to school every day.",
          "accept": [
            "He goes to school every day"
          ],
          "hint": "add -es"
        },
        {
          "id": "pss-f2",
          "q": "She watch TV every evening.",
          "accept": [
            "She watches TV every evening"
          ],
          "hint": "add -es"
        },
        {
          "id": "pss-f3",
          "q": "My sister studys English.",
          "accept": [
            "My sister studies English"
          ],
          "hint": "-ies"
        },
        {
          "id": "pss-f4",
          "q": "He have two brothers.",
          "accept": [
            "He has two brothers"
          ],
          "hint": "have / has"
        },
        {
          "id": "pss-f5",
          "q": "It rain here in autumn.",
          "accept": [
            "It rains here in autumn"
          ],
          "hint": "add -s"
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
        "en": "Match each verb to its he, she, it form.",
        "uz": "Har bir fe'lni uning he, she, it shakliga ulang."
      },
      "tasks": [
        {
          "id": "pss-m1",
          "q": "Match the verb to the he/she/it form.",
          "pairs": [
            [
              "go",
              "goes"
            ],
            [
              "watch",
              "watches"
            ],
            [
              "study",
              "studies"
            ],
            [
              "have",
              "has"
            ],
            [
              "play",
              "plays"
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
          "id": "pss-t1",
          "q": "U (qiz) shifoxonada ishlaydi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She works in a hospital.' The verb must carry the -s ending."
        },
        {
          "id": "pss-t2",
          "q": "U (o'g'il) har kuni maktabga boradi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'He goes to school every day.' Must be 'goes', spelled with -es."
        },
        {
          "id": "pss-t3",
          "q": "Onam kechqurun kitob o'qiydi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My mother reads a book in the evening.' Accept 'reads books'. The verb must be 'reads'."
        },
        {
          "id": "pss-t4",
          "q": "Akamning mashinasi bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My brother has a car.' Accept 'My brother has got a car.' Must be 'has', not 'have'."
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
          "id": "pss-p1",
          "q": "When do we add -s to the verb? Explain and give one example.",
          "brief": "Looking for: with he, she, it and one person or thing, plus one correct sentence with an -s verb.",
          "minWords": 8
        },
        {
          "id": "pss-p2",
          "q": "Explain why we write watches and studies but plays.",
          "brief": "Looking for: -es after ch (and s, x, sh, o), -ies after a consonant plus y, plain -s after a vowel plus y.",
          "minWords": 10
        },
        {
          "id": "pss-p3",
          "q": "Write the he, she, it form of go, have and do, then use one in a sentence.",
          "brief": "Expected goes, has, does, plus one grammatical sentence using one of them with he, she or it.",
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
          "id": "pss-w1",
          "q": "Write four sentences about one person in your family. Use he or she, and the -s ending every time.",
          "brief": "Four grammatical sentences about one person, every verb carrying the right -s, -es or -ies ending.",
          "minWords": 20
        },
        {
          "id": "pss-w2",
          "q": "Write three sentences about what your friend does every day.",
          "brief": "Three Present Simple sentences with a singular subject and correct -s endings, everyday actions only.",
          "minWords": 15
        }
      ]
    }
  ],
  "present-simple-negative": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on don't and doesn't.",
        "uz": "don't va doesn't bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "psn-c1",
          "q": "I ___ like coffee.",
          "options": [
            "don't",
            "doesn't",
            "not",
            "am not"
          ],
          "answer": 0
        },
        {
          "id": "psn-c2",
          "q": "She ___ eat meat.",
          "options": [
            "don't",
            "doesn't",
            "isn't",
            "not"
          ],
          "answer": 1
        },
        {
          "id": "psn-c3",
          "q": "Which sentence is correct?",
          "options": [
            "He doesn't works here",
            "He doesn't work here",
            "He don't works here",
            "He not work here"
          ],
          "answer": 1
        },
        {
          "id": "psn-c4",
          "q": "They ___ live in Bukhara.",
          "options": [
            "doesn't",
            "don't",
            "isn't",
            "not"
          ],
          "answer": 1
        },
        {
          "id": "psn-c5",
          "q": "My brother ___ go to school on Sundays.",
          "options": [
            "don't",
            "doesn't",
            "not",
            "aren't"
          ],
          "answer": 1
        },
        {
          "id": "psn-c6",
          "q": "What is the short form of do not?",
          "options": [
            "dont'",
            "do'nt",
            "don't",
            "donot"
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
        "en": "Write don't or doesn't. Five tasks.",
        "uz": "don't yoki doesn't yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "psn-g1",
          "q": "I ___ like fish.",
          "accept": [
            "don't",
            "do not"
          ],
          "hint": "don't / doesn't"
        },
        {
          "id": "psn-g2",
          "q": "He ___ drink tea in the morning.",
          "accept": [
            "doesn't",
            "does not"
          ],
          "hint": "don't / doesn't"
        },
        {
          "id": "psn-g3",
          "q": "We ___ have lessons on Sundays.",
          "accept": [
            "don't",
            "do not"
          ],
          "hint": "don't / doesn't"
        },
        {
          "id": "psn-g4",
          "q": "My sister ___ play football.",
          "accept": [
            "doesn't",
            "does not"
          ],
          "hint": "don't / doesn't"
        },
        {
          "id": "psn-g5",
          "q": "It ___ rain here in summer.",
          "accept": [
            "doesn't",
            "does not"
          ],
          "hint": "don't / doesn't"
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
        "en": "Tap the words to build the negative sentence. Four tasks.",
        "uz": "So'zlarni bosib inkor gap tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "psn-o1",
          "q": "Build the negative sentence.",
          "words": [
            "like",
            "don't",
            "I",
            "coffee"
          ],
          "accept": [
            "I don't like coffee",
            "I do not like coffee"
          ]
        },
        {
          "id": "psn-o2",
          "q": "Build the negative sentence.",
          "words": [
            "doesn't",
            "meat",
            "She",
            "eat"
          ],
          "accept": [
            "She doesn't eat meat",
            "She does not eat meat"
          ]
        },
        {
          "id": "psn-o3",
          "q": "Build the negative sentence.",
          "words": [
            "Bukhara",
            "in",
            "live",
            "They",
            "don't"
          ],
          "accept": [
            "They don't live in Bukhara",
            "They do not live in Bukhara"
          ]
        },
        {
          "id": "psn-o4",
          "q": "Build the negative sentence.",
          "words": [
            "work",
            "brother",
            "doesn't",
            "My",
            "Sundays",
            "on"
          ],
          "accept": [
            "My brother doesn't work on Sundays",
            "My brother does not work on Sundays"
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
          "id": "psn-f1",
          "q": "She doesn't likes tea.",
          "accept": [
            "She doesn't like tea",
            "She does not like tea"
          ],
          "hint": "no -s"
        },
        {
          "id": "psn-f2",
          "q": "He don't play football.",
          "accept": [
            "He doesn't play football",
            "He does not play football"
          ],
          "hint": "don't / doesn't"
        },
        {
          "id": "psn-f3",
          "q": "I doesn't work on Mondays.",
          "accept": [
            "I don't work on Mondays",
            "I do not work on Mondays"
          ],
          "hint": "don't / doesn't"
        },
        {
          "id": "psn-f4",
          "q": "My father doesn't goes to the market.",
          "accept": [
            "My father doesn't go to the market",
            "My father does not go to the market"
          ],
          "hint": "no -s"
        },
        {
          "id": "psn-f5",
          "q": "They not live here.",
          "accept": [
            "They don't live here",
            "They do not live here"
          ],
          "hint": "add don't"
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
        "en": "Match each sentence to its negative.",
        "uz": "Har bir gapni uning inkor shakliga ulang."
      },
      "tasks": [
        {
          "id": "psn-m1",
          "q": "Match the sentence to its negative.",
          "pairs": [
            [
              "He works here.",
              "He doesn't work here."
            ],
            [
              "She has a car.",
              "She doesn't have a car."
            ],
            [
              "They live here.",
              "They don't live here."
            ],
            [
              "I like coffee.",
              "I don't like coffee."
            ],
            [
              "It rains in June.",
              "It doesn't rain in June."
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
          "id": "psn-t1",
          "q": "Men qahva ichmayman.",
          "uz": "Inkor gap.",
          "brief": "Expected: 'I don't drink coffee.' Accept 'I do not drink coffee.' The verb after don't must be the plain form."
        },
        {
          "id": "psn-t2",
          "q": "U (qiz) go'sht yemaydi.",
          "uz": "Inkor gap.",
          "brief": "Expected: 'She doesn't eat meat.' Must be doesn't with the plain verb 'eat', not 'eats'."
        },
        {
          "id": "psn-t3",
          "q": "Biz yakshanba kunlari ishlamaymiz.",
          "uz": "Inkor gap.",
          "brief": "Expected: 'We don't work on Sundays.' The preposition must be 'on' and the auxiliary 'don't'."
        },
        {
          "id": "psn-t4",
          "q": "Akam futbol o'ynamaydi.",
          "uz": "Inkor gap.",
          "brief": "Expected: 'My brother doesn't play football.' Must be doesn't plus 'play' with no -s."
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
          "id": "psn-p1",
          "q": "When do we use don't and when doesn't? Explain and give one example of each.",
          "brief": "Looking for: don't with I, you, we, they; doesn't with he, she, it; plus two correct example sentences.",
          "minWords": 10
        },
        {
          "id": "psn-p2",
          "q": "Why is \"She doesn't likes tea\" wrong? Write it correctly and say what changed.",
          "brief": "Expected 'She doesn't like tea.' with the point that doesn't already carries the -s, so the main verb goes back to its plain form.",
          "minWords": 8
        },
        {
          "id": "psn-p3",
          "q": "Make these negative: \"He watches TV.\" and \"They live here.\"",
          "brief": "Expected 'He doesn't watch TV.' and 'They don't live here.' Both main verbs must lose their endings and keep the plain form.",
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
          "id": "psn-w1",
          "q": "Write four sentences about things you and your family do not do. Use don't twice and doesn't twice.",
          "brief": "Four grammatical negative sentences, don't twice and doesn't twice, each matching its subject, every main verb in the plain form.",
          "minWords": 20
        },
        {
          "id": "psn-w2",
          "q": "Write three sentences about food you do not like, and one about food a friend does not like.",
          "brief": "Three sentences with don't and one with doesn't, all main verbs plain, everyday food words.",
          "minWords": 18
        }
      ]
    }
  ]
};

export default SETS;
