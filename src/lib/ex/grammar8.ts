/* Practice for the grammar8 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "present-simple-vs-present-continuous": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on habits and things happening now.",
        "uz": "Odat va hozir bo'layotgan ish haqida olti savol."
      },
      "tasks": [
        {
          "id": "psc-c1",
          "q": "Look! The baby ___ now.",
          "options": [
            "sleep",
            "sleeps",
            "is sleeping",
            "sleeping"
          ],
          "answer": 2
        },
        {
          "id": "psc-c2",
          "q": "My father ___ to work every day.",
          "options": [
            "go",
            "goes",
            "is going",
            "going"
          ],
          "answer": 1
        },
        {
          "id": "psc-c3",
          "q": "I ___ the answer.",
          "options": [
            "am knowing",
            "know",
            "am know",
            "knowing"
          ],
          "answer": 1
        },
        {
          "id": "psc-c4",
          "q": "We usually ___ dinner at seven.",
          "options": [
            "are having",
            "have",
            "having",
            "haves"
          ],
          "answer": 1
        },
        {
          "id": "psc-c5",
          "q": "Listen! Someone ___ the door.",
          "options": [
            "opens",
            "open",
            "is opening",
            "opening"
          ],
          "answer": 2
        },
        {
          "id": "psc-c6",
          "q": "My sister ___ chocolate very much.",
          "options": [
            "is liking",
            "likes",
            "like",
            "is like"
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
        "en": "Write the right form of the verb. Five tasks.",
        "uz": "Fe'lning to'g'ri shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "psc-g1",
          "q": "Right now I ___ (read) a book.",
          "accept": [
            "am reading"
          ],
          "hint": "right now"
        },
        {
          "id": "psc-g2",
          "q": "My mother ___ (work) in a hospital.",
          "accept": [
            "works"
          ],
          "hint": "every day"
        },
        {
          "id": "psc-g3",
          "q": "Be quiet! The children ___ (sleep).",
          "accept": [
            "are sleeping"
          ],
          "hint": "now"
        },
        {
          "id": "psc-g4",
          "q": "I ___ (want) a cup of tea.",
          "accept": [
            "want"
          ],
          "hint": "no -ing"
        },
        {
          "id": "psc-g5",
          "q": "We ___ (play) football every Sunday.",
          "accept": [
            "play"
          ],
          "hint": "every Sunday"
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
          "id": "psc-o1",
          "q": "Build the sentence about now.",
          "words": [
            "now",
            "is",
            "She",
            "cooking"
          ],
          "accept": [
            "She is cooking now"
          ]
        },
        {
          "id": "psc-o2",
          "q": "Build the sentence about every day.",
          "words": [
            "every",
            "We",
            "school",
            "day",
            "to",
            "go"
          ],
          "accept": [
            "We go to school every day"
          ]
        },
        {
          "id": "psc-o3",
          "q": "Build the negative sentence about now.",
          "words": [
            "moment",
            "at",
            "not",
            "the",
            "working",
            "I",
            "am"
          ],
          "accept": [
            "I am not working at the moment"
          ]
        },
        {
          "id": "psc-o4",
          "q": "Build the sentence.",
          "words": [
            "understand",
            "don't",
            "I",
            "this",
            "word"
          ],
          "accept": [
            "I don't understand this word",
            "I do not understand this word"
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
          "id": "psc-f1",
          "q": "I am knowing the answer.",
          "accept": [
            "I know the answer"
          ],
          "hint": "no -ing verb"
        },
        {
          "id": "psc-f2",
          "q": "Look! It rains.",
          "accept": [
            "Look! It is raining",
            "Look! It's raining"
          ],
          "hint": "now"
        },
        {
          "id": "psc-f3",
          "q": "She is going to school every day.",
          "accept": [
            "She goes to school every day"
          ],
          "hint": "every day"
        },
        {
          "id": "psc-f4",
          "q": "They are wanting a new car.",
          "accept": [
            "They want a new car"
          ],
          "hint": "no -ing verb"
        },
        {
          "id": "psc-f5",
          "q": "My brother watches TV at the moment.",
          "accept": [
            "My brother is watching TV at the moment"
          ],
          "hint": "at the moment"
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
        "en": "Match each beginning to its ending.",
        "uz": "Har bir gap boshini oxiriga ulang."
      },
      "tasks": [
        {
          "id": "psc-m1",
          "q": "Match the beginning to the ending.",
          "pairs": [
            [
              "Look! The bus",
              "is coming."
            ],
            [
              "My sister always",
              "walks to school."
            ],
            [
              "I don't",
              "understand this word."
            ],
            [
              "At the moment we",
              "are having lunch."
            ],
            [
              "Every evening my father",
              "reads the news."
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
          "id": "psc-t1",
          "q": "Men hozir kitob o'qiyapman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I am reading a book now.' Accept 'I'm reading a book right now.' The -ing form with am is the point; 'I read a book now' is wrong."
        },
        {
          "id": "psc-t2",
          "q": "U (qiz) har kuni maktabga boradi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She goes to school every day.' Present Simple with the -s ending. Reject 'She is going to school every day.'"
        },
        {
          "id": "psc-t3",
          "q": "Men bu so'zni bilmayman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I don't know this word.' Accept 'I do not know this word.' Reject any -ing form of know."
        },
        {
          "id": "psc-t4",
          "q": "Onam hozir ovqat pishiryapti.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My mother is cooking now.' Accept 'Mum is cooking at the moment.' Must be is + cooking."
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
          "id": "psc-e1",
          "q": "When do we use the Present Simple and when do we use the Present Continuous? Give one example of each.",
          "brief": "Looking for: Present Simple for habits and facts that are always true, Present Continuous for what is happening now. Two grammatical examples, one of each.",
          "minWords": 12
        },
        {
          "id": "psc-e2",
          "q": "Why is \"I am knowing the answer.\" wrong? Explain in your own words.",
          "brief": "Looking for: know is a verb we do not use with -ing; it is a state, not an action. The correct sentence 'I know the answer' should appear.",
          "minWords": 8
        },
        {
          "id": "psc-e3",
          "q": "Which time words tell you to use -ing, and which tell you to use the simple form? Give two of each.",
          "brief": "Looking for: now, right now, at the moment, listen, look for the Continuous; every day, usually, always, on Sundays for the Simple. At least two on each side.",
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
          "id": "psc-w1",
          "q": "Write four sentences about today: two about what you do every day, and two about what is happening right now.",
          "brief": "Four sentences. Two in the Present Simple with a habit word, two in the Present Continuous with am/is/are + -ing. Check the -s ending on he/she/it and the correct form of be.",
          "minWords": 16
        },
        {
          "id": "psc-w2",
          "q": "Look around you and write three sentences: two about what people are doing now, and one with a verb like know, want or like.",
          "brief": "Two Continuous sentences with am/is/are + -ing, and one sentence with a state verb in the simple form (no -ing on know, want, like).",
          "minWords": 15
        }
      ]
    }
  ],
  "can-ability-and-permission": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on can and can't.",
        "uz": "Can va can't haqida olti savol."
      },
      "tasks": [
        {
          "id": "can-c1",
          "q": "I ___ swim very well.",
          "options": [
            "can",
            "cans",
            "can to",
            "am can"
          ],
          "answer": 0
        },
        {
          "id": "can-c2",
          "q": "She ___ drive a car.",
          "options": [
            "can to",
            "can",
            "cans",
            "is can"
          ],
          "answer": 1
        },
        {
          "id": "can-c3",
          "q": "___ I open the window?",
          "options": [
            "Do",
            "Am",
            "Can",
            "Is"
          ],
          "answer": 2
        },
        {
          "id": "can-c4",
          "q": "He ___ come today. He is ill.",
          "options": [
            "can",
            "can't",
            "doesn't can",
            "not can"
          ],
          "answer": 1
        },
        {
          "id": "can-c5",
          "q": "Can you help me? — Yes, ___.",
          "options": [
            "I can",
            "I am",
            "can I",
            "I do"
          ],
          "answer": 0
        },
        {
          "id": "can-c6",
          "q": "Can your brother cook? — No, ___.",
          "options": [
            "he can",
            "he doesn't",
            "he can't",
            "he isn't"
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
        "en": "Write can, can't or the plain verb. Five tasks.",
        "uz": "Can, can't yoki fe'lning oddiy shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "can-g1",
          "q": "___ you speak English?",
          "accept": [
            "can"
          ],
          "hint": "one word"
        },
        {
          "id": "can-g2",
          "q": "I ___ ride a bike. Nobody taught me.",
          "accept": [
            "can't",
            "cannot",
            "can not"
          ],
          "hint": "negative form"
        },
        {
          "id": "can-g3",
          "q": "___ I use your pen, please?",
          "accept": [
            "can"
          ],
          "hint": "permission"
        },
        {
          "id": "can-g4",
          "q": "My sister can ___ (play) the guitar.",
          "accept": [
            "play"
          ],
          "hint": "plain verb"
        },
        {
          "id": "can-g5",
          "q": "Can they come tomorrow? — Yes, they ___.",
          "accept": [
            "can"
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
          "id": "can-o1",
          "q": "Build the sentence.",
          "words": [
            "swim",
            "can",
            "I",
            "well"
          ],
          "accept": [
            "I can swim well"
          ]
        },
        {
          "id": "can-o2",
          "q": "Build the question.",
          "words": [
            "window",
            "Can",
            "the",
            "open",
            "I"
          ],
          "accept": [
            "Can I open the window"
          ]
        },
        {
          "id": "can-o3",
          "q": "Build the negative sentence.",
          "words": [
            "cook",
            "can't",
            "He",
            "rice"
          ],
          "accept": [
            "He can't cook rice",
            "He cannot cook rice"
          ]
        },
        {
          "id": "can-o4",
          "q": "Build the question.",
          "words": [
            "you",
            "help",
            "Can",
            "please",
            "me"
          ],
          "accept": [
            "Can you help me please"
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
          "id": "can-f1",
          "q": "I can to swim.",
          "accept": [
            "I can swim"
          ],
          "hint": "no to"
        },
        {
          "id": "can-f2",
          "q": "She cans play the piano.",
          "accept": [
            "She can play the piano"
          ],
          "hint": "no -s"
        },
        {
          "id": "can-f3",
          "q": "My brother can't speaks English.",
          "accept": [
            "My brother can't speak English",
            "My brother cannot speak English"
          ],
          "hint": "plain verb"
        },
        {
          "id": "can-f4",
          "q": "You can swim?",
          "accept": [
            "Can you swim"
          ],
          "hint": "verb first"
        },
        {
          "id": "can-f5",
          "q": "Can I opening the window?",
          "accept": [
            "Can I open the window"
          ],
          "hint": "after can"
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
        "en": "Match each question to its answer.",
        "uz": "Har bir savolni javobiga ulang."
      },
      "tasks": [
        {
          "id": "can-m1",
          "q": "Match the question to the answer.",
          "pairs": [
            [
              "Can you swim?",
              "Yes, I can."
            ],
            [
              "Can he drive?",
              "No, he can't."
            ],
            [
              "Can I open the window?",
              "Yes, of course."
            ],
            [
              "Can they come tonight?",
              "No, they are busy."
            ],
            [
              "Can your sister cook?",
              "Yes, she can."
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
          "id": "can-t1",
          "q": "Men suza olaman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I can swim.' No 'to' after can. Reject 'I can to swim.'"
        },
        {
          "id": "can-t2",
          "q": "U (o'g'il) mashina hayday olmaydi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'He can't drive a car.' Accept 'He cannot drive a car.' The verb after can't stays plain."
        },
        {
          "id": "can-t3",
          "q": "Derazani ochsam bo'ladimi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Can I open the window?' Can comes first, then I, then the plain verb. A question mark is expected."
        },
        {
          "id": "can-t4",
          "q": "Menga yordam bera olasizmi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Can you help me?' Accept 'Could you help me?' as a polite form. No 'to' before help."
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
          "id": "can-e1",
          "q": "'Can' has two jobs in English. What are they? Give one example of each.",
          "brief": "Looking for: ability (I can swim) and permission or a request (Can I open the window? / Can you help me?). Two grammatical examples, one for each job.",
          "minWords": 10
        },
        {
          "id": "can-e2",
          "q": "Why is \"She cans play the piano.\" wrong? Explain in your own words.",
          "brief": "Looking for: can never takes -s, not even for he, she or it. The corrected sentence 'She can play the piano' should appear.",
          "minWords": 8
        },
        {
          "id": "can-e3",
          "q": "Someone asks you \"Can you cook?\". Write the yes answer and the no answer, and say what comes after can.",
          "brief": "Expected 'Yes, I can.' and 'No, I can't.' plus the point that the verb after can has no 'to' and no ending.",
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
          "id": "can-w1",
          "q": "Write four sentences: two things you can do well and two things you can't do.",
          "brief": "Four sentences with can or can't followed by a plain verb, no 'to' and no -s on can. Two positive, two negative.",
          "minWords": 16
        },
        {
          "id": "can-w2",
          "q": "Write a short classroom dialogue of four lines: two questions with Can I or Can you, and two answers.",
          "brief": "Two questions starting with Can + subject + plain verb, each followed by a matching answer (Yes, you can. / No, I can't. and so on).",
          "minWords": 14
        }
      ]
    }
  ],
  "imperatives": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on orders, warnings and suggestions.",
        "uz": "Buyruq, ogohlantirish va taklif haqida olti savol."
      },
      "tasks": [
        {
          "id": "imp-c1",
          "q": "___ the door, please.",
          "options": [
            "Opens",
            "Open",
            "To open",
            "Opening"
          ],
          "answer": 1
        },
        {
          "id": "imp-c2",
          "q": "___ late for school.",
          "options": [
            "No be",
            "Don't be",
            "Not be",
            "Doesn't be"
          ],
          "answer": 1
        },
        {
          "id": "imp-c3",
          "q": "___ go to the park together.",
          "options": [
            "Let",
            "Let's",
            "Lets to",
            "Let's to"
          ],
          "answer": 1
        },
        {
          "id": "imp-c4",
          "q": "___ open the window. It is cold.",
          "options": [
            "Don't",
            "Not",
            "No",
            "Doesn't"
          ],
          "answer": 0
        },
        {
          "id": "imp-c5",
          "q": "Please ___ quiet. The baby is sleeping.",
          "options": [
            "being",
            "are",
            "be",
            "to be"
          ],
          "answer": 2
        },
        {
          "id": "imp-c6",
          "q": "___ your homework every evening.",
          "options": [
            "Doing",
            "Does",
            "Do",
            "To do"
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
          "id": "imp-g1",
          "q": "___ down, please. (sit)",
          "accept": [
            "sit"
          ],
          "hint": "plain verb"
        },
        {
          "id": "imp-g2",
          "q": "___ forget your keys.",
          "accept": [
            "don't",
            "do not"
          ],
          "hint": "negative form"
        },
        {
          "id": "imp-g3",
          "q": "___ have lunch together.",
          "accept": [
            "let's",
            "let us"
          ],
          "hint": "suggestion"
        },
        {
          "id": "imp-g4",
          "q": "Please ___ me tomorrow morning. (call)",
          "accept": [
            "call"
          ],
          "hint": "plain verb"
        },
        {
          "id": "imp-g5",
          "q": "___ run in the classroom.",
          "accept": [
            "don't",
            "do not"
          ],
          "hint": "negative form"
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
          "id": "imp-o1",
          "q": "Build the polite instruction.",
          "words": [
            "please",
            "the",
            "Close",
            "window"
          ],
          "accept": [
            "Close the window please"
          ]
        },
        {
          "id": "imp-o2",
          "q": "Build the negative instruction.",
          "words": [
            "late",
            "Don't",
            "be"
          ],
          "accept": [
            "Don't be late",
            "Do not be late"
          ]
        },
        {
          "id": "imp-o3",
          "q": "Build the suggestion.",
          "words": [
            "a",
            "Let's",
            "break",
            "take"
          ],
          "accept": [
            "Let's take a break",
            "Let us take a break"
          ]
        },
        {
          "id": "imp-o4",
          "q": "Build the instruction.",
          "words": [
            "your",
            "Bring",
            "book",
            "tomorrow"
          ],
          "accept": [
            "Bring your book tomorrow"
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
          "id": "imp-f1",
          "q": "Please to sit down.",
          "accept": [
            "Please sit down"
          ],
          "hint": "no to"
        },
        {
          "id": "imp-f2",
          "q": "Don't forgets your keys.",
          "accept": [
            "Don't forget your keys",
            "Do not forget your keys"
          ],
          "hint": "after don't"
        },
        {
          "id": "imp-f3",
          "q": "No open the window.",
          "accept": [
            "Don't open the window",
            "Do not open the window"
          ],
          "hint": "use don't"
        },
        {
          "id": "imp-f4",
          "q": "Let's to go home.",
          "accept": [
            "Let's go home",
            "Let us go home"
          ],
          "hint": "no to"
        },
        {
          "id": "imp-f5",
          "q": "Opens the book, please.",
          "accept": [
            "Open the book please"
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
        "en": "Match each situation to what you say.",
        "uz": "Har bir vaziyatga mos gapni ulang."
      },
      "tasks": [
        {
          "id": "imp-m1",
          "q": "Match the situation to the sentence.",
          "pairs": [
            [
              "It is very hot in here.",
              "Open the window, please."
            ],
            [
              "The baby is sleeping.",
              "Don't make noise."
            ],
            [
              "We are both hungry.",
              "Let's have lunch."
            ],
            [
              "Your friend is very tired.",
              "Sit down and rest."
            ],
            [
              "The bus leaves in two minutes.",
              "Hurry up."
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
          "id": "imp-t1",
          "q": "Derazani oching, iltimos.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Open the window, please.' Accept 'Please open the window.' The verb must be plain, with no subject and no 'to'."
        },
        {
          "id": "imp-t2",
          "q": "Kech qolmang.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Don't be late.' Accept 'Do not be late.' Must use Don't + be, not 'No be' or 'Don't to be'."
        },
        {
          "id": "imp-t3",
          "q": "Keling, choy ichamiz.",
          "uz": "Bitta taklif.",
          "brief": "Expected: 'Let's have some tea.' Accept 'Let's drink tea.' Must start with Let's or Let us plus a plain verb."
        },
        {
          "id": "imp-t4",
          "q": "Bu yerda telefondan foydalanmang.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Don't use your phone here.' Accept 'Do not use the phone here.' Don't + plain verb is the point."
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
          "id": "imp-e1",
          "q": "How do you tell someone to do something in English? Give one example.",
          "brief": "Looking for: use the plain verb with no subject (Open the door.). Bonus if they mention that 'please' makes it softer. One correct example.",
          "minWords": 8
        },
        {
          "id": "imp-e2",
          "q": "How do you tell someone NOT to do something? Give one example.",
          "brief": "Looking for: Don't + plain verb (Don't be late. / Don't run.). Reject an explanation that uses 'No' or 'Doesn't' as the negative.",
          "minWords": 8
        },
        {
          "id": "imp-e3",
          "q": "What is the difference between \"Go home.\" and \"Let's go home.\"?",
          "brief": "Looking for: the first tells another person to do it; the second is a suggestion that includes the speaker, meaning we both go. Both parts must be there.",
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
          "id": "imp-w1",
          "q": "Write four rules for a new student at your school: two that say what to do and two with Don't.",
          "brief": "Four imperatives with no subject: two positive with a plain verb, two negative with Don't + plain verb. Check that no sentence starts with 'You' or uses 'to'.",
          "minWords": 16
        },
        {
          "id": "imp-w2",
          "q": "Write three suggestions with Let's for a free Sunday with your friend.",
          "brief": "Three sentences, each starting with Let's (or Let us) plus a plain verb. Ideas must be everyday and different from each other.",
          "minWords": 12
        }
      ]
    }
  ]
};

export default SETS;
