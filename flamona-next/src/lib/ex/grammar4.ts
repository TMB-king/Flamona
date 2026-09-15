/* Practice for the grammar4 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "numbers-age-and-time": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on numbers, age and the clock.",
        "uz": "Sonlar, yosh va soat bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "nt-c1",
          "q": "\"How old are you?\" — \"___ thirteen.\"",
          "options": [
            "I have",
            "I am",
            "I is",
            "My age"
          ],
          "answer": 1
        },
        {
          "id": "nt-c2",
          "q": "It is 7:30. How do we say it?",
          "options": [
            "half past seven",
            "half to seven",
            "seven half",
            "quarter past seven"
          ],
          "answer": 0
        },
        {
          "id": "nt-c3",
          "q": "It is 9:15. How do we say it?",
          "options": [
            "quarter to nine",
            "quarter past nine",
            "half past nine",
            "nine quarters"
          ],
          "answer": 1
        },
        {
          "id": "nt-c4",
          "q": "It is 5:45. How do we say it?",
          "options": [
            "quarter past five",
            "quarter to five",
            "quarter to six",
            "half past five"
          ],
          "answer": 2
        },
        {
          "id": "nt-c5",
          "q": "The lesson starts ___ eight o'clock.",
          "options": [
            "in",
            "on",
            "at",
            "to"
          ],
          "answer": 2
        },
        {
          "id": "nt-c6",
          "q": "Which word means 15?",
          "options": [
            "fifty",
            "fifteen",
            "five",
            "fifty-five"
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
        "en": "Type one word about age or time. Five tasks.",
        "uz": "Yosh yoki vaqt haqida bitta so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "nt-g1",
          "q": "___ old are you?",
          "accept": [
            "how"
          ],
          "hint": "one word"
        },
        {
          "id": "nt-g2",
          "q": "My sister is ___ years old. (10)",
          "accept": [
            "ten"
          ],
          "hint": "write the word"
        },
        {
          "id": "nt-g3",
          "q": "It is 8:00. It is eight ___.",
          "accept": [
            "o'clock",
            "oclock"
          ],
          "hint": "one word"
        },
        {
          "id": "nt-g4",
          "q": "It is 6:30. It is ___ past six.",
          "accept": [
            "half"
          ],
          "hint": "one word"
        },
        {
          "id": "nt-g5",
          "q": "The bus comes ___ half past seven.",
          "accept": [
            "at"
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
          "id": "nt-o1",
          "q": "Build the sentence.",
          "words": [
            "am",
            "I",
            "old",
            "years",
            "twelve"
          ],
          "accept": [
            "I am twelve years old"
          ]
        },
        {
          "id": "nt-o2",
          "q": "Build the sentence.",
          "words": [
            "is",
            "It",
            "past",
            "half",
            "nine"
          ],
          "accept": [
            "It is half past nine"
          ]
        },
        {
          "id": "nt-o3",
          "q": "Build the sentence.",
          "words": [
            "starts",
            "at",
            "School",
            "eight"
          ],
          "accept": [
            "School starts at eight"
          ]
        },
        {
          "id": "nt-o4",
          "q": "Build the question.",
          "words": [
            "old",
            "How",
            "you",
            "are"
          ],
          "accept": [
            "How old are you"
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
          "id": "nt-f1",
          "q": "I have twelve years old.",
          "accept": [
            "I am twelve years old"
          ],
          "hint": "am / have"
        },
        {
          "id": "nt-f2",
          "q": "It is half to seven.",
          "accept": [
            "It is half past seven"
          ],
          "hint": "half past"
        },
        {
          "id": "nt-f3",
          "q": "The lesson starts in six o'clock.",
          "accept": [
            "The lesson starts at six o'clock"
          ],
          "hint": "at + time"
        },
        {
          "id": "nt-f4",
          "q": "How old you are?",
          "accept": [
            "How old are you"
          ],
          "hint": "word order"
        },
        {
          "id": "nt-f5",
          "q": "My brother is ten year old.",
          "accept": [
            "My brother is ten years old"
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
        "en": "Match each clock time to the words we say.",
        "uz": "Har bir soatni aytiladigan so'zlarga ulang."
      },
      "tasks": [
        {
          "id": "nt-m1",
          "q": "Match the time to the words.",
          "pairs": [
            [
              "7:00",
              "seven o'clock"
            ],
            [
              "8:30",
              "half past eight"
            ],
            [
              "10:15",
              "quarter past ten"
            ],
            [
              "5:45",
              "quarter to six"
            ],
            [
              "12:00",
              "twelve o'clock"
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
          "id": "nt-t1",
          "q": "Men o'n uch yoshdaman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I am thirteen years old.' Accept 'I am thirteen.' The verb must be 'am', not 'have'."
        },
        {
          "id": "nt-t2",
          "q": "Soat yetti yarim.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'It is half past seven.' Accept 'It's half past seven.' Mark 'half to seven' as wrong."
        },
        {
          "id": "nt-t3",
          "q": "Dars soat to'qqizda boshlanadi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The lesson starts at nine o'clock.' Accept 'at nine'. The preposition must be 'at'."
        },
        {
          "id": "nt-t4",
          "q": "Siz necha yoshdasiz?",
          "uz": "So'roq gap.",
          "brief": "Expected: 'How old are you?' The verb must come before 'you' and there must be a question mark."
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
          "id": "nt-p1",
          "q": "How do we say 7:15 and 7:45 in English? Write both and explain the difference.",
          "brief": "Expected 'quarter past seven' and 'quarter to eight', with past used after the hour and to used before the next hour.",
          "minWords": 8
        },
        {
          "id": "nt-p2",
          "q": "Why is \"I have fifteen years\" wrong? Write the correct sentence and say what changes.",
          "brief": "Expected 'I am fifteen years old.' with the point that English uses the verb be for age, not have.",
          "minWords": 8
        },
        {
          "id": "nt-p3",
          "q": "Write three things you do in a day and the time you do each one.",
          "brief": "Three everyday actions, each with a time introduced by 'at', for example 'I get up at seven o'clock.'",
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
          "id": "nt-w1",
          "q": "Write four sentences about your day: when you get up, when you eat, when you go to school and when you go to bed.",
          "brief": "Four grammatical sentences, each with a time after 'at', and at least one of half past, quarter past or quarter to used correctly.",
          "minWords": 20
        },
        {
          "id": "nt-w2",
          "q": "Write about the ages of three people in your family.",
          "brief": "Three sentences of the form 'My … is … years old.' with the verb be, ages written as words, and no use of have for age.",
          "minWords": 15
        }
      ]
    }
  ],
  "question-words": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on what, where, when and the rest.",
        "uz": "what, where, when va boshqalar bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "qw-c1",
          "q": "___ is your name?",
          "options": [
            "Who",
            "What",
            "Where",
            "When"
          ],
          "answer": 1
        },
        {
          "id": "qw-c2",
          "q": "___ do you live?",
          "options": [
            "What",
            "When",
            "Where",
            "Why"
          ],
          "answer": 2
        },
        {
          "id": "qw-c3",
          "q": "___ is your birthday?",
          "options": [
            "When",
            "Where",
            "Who",
            "How"
          ],
          "answer": 0
        },
        {
          "id": "qw-c4",
          "q": "___ is that man? — He is my uncle.",
          "options": [
            "What",
            "Who",
            "Where",
            "Whose"
          ],
          "answer": 1
        },
        {
          "id": "qw-c5",
          "q": "___ books are there on the shelf?",
          "options": [
            "How much",
            "How many",
            "How old",
            "How long"
          ],
          "answer": 1
        },
        {
          "id": "qw-c6",
          "q": "___ bag is this? — It is Aziz's.",
          "options": [
            "Who",
            "Whose",
            "What",
            "Where"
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
        "en": "Type the question word the answer needs. Five tasks.",
        "uz": "Javobga mos so'roq so'zini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "qw-g1",
          "q": "___ are you sad? — Because I am tired.",
          "accept": [
            "why"
          ],
          "hint": "one word"
        },
        {
          "id": "qw-g2",
          "q": "___ old is your brother? — He is nine.",
          "accept": [
            "how"
          ],
          "hint": "one word"
        },
        {
          "id": "qw-g3",
          "q": "___ do you go to school? — At eight o'clock.",
          "accept": [
            "when",
            "what time"
          ],
          "hint": "one word"
        },
        {
          "id": "qw-g4",
          "q": "___ is your teacher? — Mrs Karimova.",
          "accept": [
            "who"
          ],
          "hint": "one word"
        },
        {
          "id": "qw-g5",
          "q": "___ is my phone? — It is on the table.",
          "accept": [
            "where"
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
        "en": "Tap the words to build the question. Four tasks.",
        "uz": "So'zlarni bosib savol tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "qw-o1",
          "q": "Build the question.",
          "words": [
            "you",
            "do",
            "Where",
            "live"
          ],
          "accept": [
            "Where do you live"
          ]
        },
        {
          "id": "qw-o2",
          "q": "Build the question.",
          "words": [
            "is",
            "name",
            "What",
            "your"
          ],
          "accept": [
            "What is your name"
          ]
        },
        {
          "id": "qw-o3",
          "q": "Build the question.",
          "words": [
            "is",
            "When",
            "birthday",
            "your"
          ],
          "accept": [
            "When is your birthday"
          ]
        },
        {
          "id": "qw-o4",
          "q": "Build the question.",
          "words": [
            "brothers",
            "many",
            "have",
            "How",
            "you",
            "do"
          ],
          "accept": [
            "How many brothers do you have"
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
          "id": "qw-f1",
          "q": "Where is your birthday?",
          "uz": "Javob: 5-may. So'roq so'zi noto'g'ri.",
          "accept": [
            "When is your birthday"
          ],
          "hint": "question word"
        },
        {
          "id": "qw-f2",
          "q": "What is that girl?",
          "uz": "Javob: U mening singlim. So'roq so'zi noto'g'ri.",
          "accept": [
            "Who is that girl"
          ],
          "hint": "question word"
        },
        {
          "id": "qw-f3",
          "q": "How many water is there in the bottle?",
          "accept": [
            "How much water is there in the bottle"
          ],
          "hint": "much / many"
        },
        {
          "id": "qw-f4",
          "q": "Who bag is this?",
          "accept": [
            "Whose bag is this"
          ],
          "hint": "question word"
        },
        {
          "id": "qw-f5",
          "q": "Where you go on Sundays?",
          "accept": [
            "Where do you go on Sundays"
          ],
          "hint": "add do"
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
        "en": "Match each question word to the answer it asks for.",
        "uz": "Har bir so'roq so'zini u so'raydigan javobga ulang."
      },
      "tasks": [
        {
          "id": "qw-m1",
          "q": "Match the question word to the kind of answer.",
          "pairs": [
            [
              "Where",
              "a place"
            ],
            [
              "When",
              "a time"
            ],
            [
              "Who",
              "a person"
            ],
            [
              "Why",
              "a reason"
            ],
            [
              "How many",
              "a number"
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
        "en": "Write the question in English. Flamona reads it.",
        "uz": "Savolni inglizchada yozing. Flamona o'qiydi."
      },
      "ai": true,
      "tasks": [
        {
          "id": "qw-t1",
          "q": "Ismingiz nima?",
          "uz": "So'roq gap.",
          "brief": "Expected: 'What is your name?' The question word must be 'What' and there must be a question mark."
        },
        {
          "id": "qw-t2",
          "q": "Siz qayerda yashaysiz?",
          "uz": "So'roq gap.",
          "brief": "Expected: 'Where do you live?' The question word must be 'Where' and the auxiliary 'do' must be there."
        },
        {
          "id": "qw-t3",
          "q": "Bu kimning ruchkasi?",
          "uz": "So'roq gap.",
          "brief": "Expected: 'Whose pen is this?' Accept 'Whose is this pen?' The question word must be 'Whose', not 'Who'."
        },
        {
          "id": "qw-t4",
          "q": "Sumkangizda nechta kitob bor?",
          "uz": "So'roq gap.",
          "brief": "Expected: 'How many books have you got in your bag?' Accept 'How many books are there in your bag?' Must use 'How many' with the plural noun."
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
          "id": "qw-p1",
          "q": "Which question word asks about a person and which asks about a place? Give one example of each.",
          "brief": "Expected who for a person and where for a place, plus two correct example questions.",
          "minWords": 8
        },
        {
          "id": "qw-p2",
          "q": "What is the difference between How many and How much? Give one example of each.",
          "brief": "Looking for: how many with things we can count, how much with things we cannot count, plus one correct example of each.",
          "minWords": 10
        },
        {
          "id": "qw-p3",
          "q": "Someone answers: \"Because I like it.\" Which question word did the other person use? Write a possible question.",
          "brief": "Expected why, plus a grammatical question beginning with Why and ending in a question mark.",
          "minWords": 5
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
          "id": "qw-w1",
          "q": "Write five questions for a new classmate. Use a different question word in each one.",
          "brief": "Five grammatical questions with five different question words, correct word order and a question mark on each.",
          "minWords": 20
        },
        {
          "id": "qw-w2",
          "q": "Write three questions about your school and answer each one.",
          "brief": "Three questions with correct question words and word order, each followed by an answer that really fits the question word used.",
          "minWords": 18
        }
      ]
    }
  ]
};

export default SETS;
