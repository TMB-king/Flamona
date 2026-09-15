/* Practice for the grammar lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "to-be-negative-and-questions": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on negatives and questions with to be.",
        "uz": "to be bilan inkor va so'roq haqida olti savol."
      },
      "tasks": [
        {
          "id": "bnq-c1",
          "q": "I ___ a teacher. I am a student.",
          "options": [
            "am not",
            "is not",
            "are not",
            "not am"
          ],
          "answer": 0
        },
        {
          "id": "bnq-c2",
          "q": "She ___ at home. She is at work.",
          "options": [
            "am not",
            "isn't",
            "aren't",
            "not is"
          ],
          "answer": 1
        },
        {
          "id": "bnq-c3",
          "q": "___ you from Samarkand?",
          "options": [
            "Is",
            "Am",
            "Are",
            "Be"
          ],
          "answer": 2
        },
        {
          "id": "bnq-c4",
          "q": "___ he your brother?",
          "options": [
            "Am",
            "Is",
            "Are",
            "Be"
          ],
          "answer": 1
        },
        {
          "id": "bnq-c5",
          "q": "Are they at school? — Yes, ___.",
          "options": [
            "they are",
            "they is",
            "are they",
            "they am"
          ],
          "answer": 0
        },
        {
          "id": "bnq-c6",
          "q": "Is your sister a nurse? — No, ___.",
          "options": [
            "she isn't",
            "she not is",
            "isn't she",
            "she aren't"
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
        "en": "Type one or two words. Five tasks.",
        "uz": "Bir yoki ikki so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "bnq-g1",
          "q": "He ___ at home. He is at work.",
          "accept": [
            "isn't",
            "is not"
          ],
          "hint": "negative form"
        },
        {
          "id": "bnq-g2",
          "q": "___ you a student?",
          "accept": [
            "are"
          ],
          "hint": "one word"
        },
        {
          "id": "bnq-g3",
          "q": "___ she your teacher?",
          "accept": [
            "is"
          ],
          "hint": "one word"
        },
        {
          "id": "bnq-g4",
          "q": "We ___ late. We are early.",
          "accept": [
            "aren't",
            "are not"
          ],
          "hint": "negative form"
        },
        {
          "id": "bnq-g5",
          "q": "Is it cold today? — No, it ___.",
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
        "en": "Tap the words to build the sentence. Four tasks.",
        "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq."
      },
      "tasks": [
        {
          "id": "bnq-o1",
          "q": "Build the negative sentence.",
          "words": [
            "not",
            "am",
            "I",
            "tired"
          ],
          "accept": [
            "I am not tired"
          ]
        },
        {
          "id": "bnq-o2",
          "q": "Build the question.",
          "words": [
            "you",
            "Are",
            "student",
            "a"
          ],
          "accept": [
            "Are you a student"
          ]
        },
        {
          "id": "bnq-o3",
          "q": "Build the negative sentence.",
          "words": [
            "home",
            "isn't",
            "She",
            "at"
          ],
          "accept": [
            "She isn't at home"
          ]
        },
        {
          "id": "bnq-o4",
          "q": "Build the question.",
          "words": [
            "your",
            "brother",
            "Is",
            "he"
          ],
          "accept": [
            "Is he your brother"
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
          "id": "bnq-f1",
          "q": "I amn't ready.",
          "accept": [
            "I am not ready",
            "I'm not ready"
          ],
          "hint": "am not"
        },
        {
          "id": "bnq-f2",
          "q": "She not is a doctor.",
          "accept": [
            "She is not a doctor",
            "She isn't a doctor"
          ],
          "hint": "word order"
        },
        {
          "id": "bnq-f3",
          "q": "Are he your friend?",
          "accept": [
            "Is he your friend"
          ],
          "hint": "is / are"
        },
        {
          "id": "bnq-f4",
          "q": "You are a teacher?",
          "accept": [
            "Are you a teacher"
          ],
          "hint": "verb first"
        },
        {
          "id": "bnq-f5",
          "q": "Are you ready? — Yes, I'm.",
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
          "id": "bnq-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            [
              "Are you a student?",
              "Yes, I am."
            ],
            [
              "Is he at home?",
              "No, he isn't."
            ],
            [
              "Are they teachers?",
              "Yes, they are."
            ],
            [
              "Is it cold?",
              "No, it isn't."
            ],
            [
              "Am I late?",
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
          "id": "bnq-t1",
          "q": "Men charchamaganman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I am not tired.' Accept 'I'm not tired.' The negative with am + not is the point; reject 'I amn't'."
        },
        {
          "id": "bnq-t2",
          "q": "U (qiz) uyda emas.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She is not at home.' Accept 'She isn't at home.' and 'She's not at home.' Must use is + not."
        },
        {
          "id": "bnq-t3",
          "q": "Siz o'qituvchimisiz?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Are you a teacher?' The verb must come before the subject and the article before 'teacher' must be there."
        },
        {
          "id": "bnq-t4",
          "q": "Bu qimmatmi? — Yo'q, qimmat emas.",
          "uz": "Savol va qisqa javob.",
          "brief": "Expected: 'Is it expensive? — No, it isn't.' Accept 'No, it is not.' Both the question order and the short answer must be right."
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
          "id": "bnq-e1",
          "q": "How do you make a sentence with to be negative? Explain and give one example.",
          "brief": "Looking for: put 'not' after am, is or are. Bonus if they mention the short forms isn't and aren't, and that 'amn't' does not exist. The example sentence must be grammatical.",
          "minWords": 8
        },
        {
          "id": "bnq-e2",
          "q": "Turn \"He is a teacher.\" into a question, and say what moved.",
          "brief": "Expected 'Is he a teacher?' plus a statement that the verb 'is' moves in front of the subject. Both parts must be there.",
          "minWords": 6
        },
        {
          "id": "bnq-e3",
          "q": "Someone asks you \"Are you ready?\". Write both short answers, yes and no, and say why \"Yes, I'm.\" is wrong.",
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
          "id": "bnq-w1",
          "q": "Write four sentences about your day: two negative sentences with to be, and two questions you could ask a friend.",
          "brief": "Four sentences: two negatives with am/is/are + not, two questions with the verb before the subject and a question mark. Check agreement in each.",
          "minWords": 16
        },
        {
          "id": "bnq-w2",
          "q": "Write a short dialogue of four lines: two questions with to be and two short answers.",
          "brief": "Two questions with am/is/are first, each answered by a matching short answer (Yes, I am. / No, he isn't. and so on). The answer must agree with its question.",
          "minWords": 12
        }
      ]
    }
  ],
  "articles": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions about a, an and the.",
        "uz": "A, an va the haqida olti savol."
      },
      "tasks": [
        {
          "id": "art-c1",
          "q": "___ apple a day keeps the doctor away.",
          "options": [
            "A",
            "An",
            "The",
            "—"
          ],
          "answer": 1
        },
        {
          "id": "art-c2",
          "q": "She is ___ university student.",
          "options": [
            "a",
            "an",
            "the",
            "—"
          ],
          "answer": 0
        },
        {
          "id": "art-c3",
          "q": "I have a dog. ___ dog is very friendly.",
          "options": [
            "A",
            "An",
            "The",
            "—"
          ],
          "answer": 2
        },
        {
          "id": "art-c4",
          "q": "My father is ___ engineer.",
          "options": [
            "a",
            "an",
            "the",
            "—"
          ],
          "answer": 1
        },
        {
          "id": "art-c5",
          "q": "I wait for the bus for ___ hour every morning.",
          "options": [
            "a",
            "an",
            "the",
            "—"
          ],
          "answer": 1
        },
        {
          "id": "art-c6",
          "q": "I like ___ tea.",
          "options": [
            "a",
            "an",
            "the",
            "—"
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
        "en": "Type one article. Five tasks.",
        "uz": "Bitta artikl yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "art-g1",
          "q": "She is ___ engineer.",
          "accept": [
            "an"
          ],
          "hint": "a / an"
        },
        {
          "id": "art-g2",
          "q": "He is ___ teacher at our school.",
          "accept": [
            "a"
          ],
          "hint": "a / an"
        },
        {
          "id": "art-g3",
          "q": "Look at the sky. ___ sun is very bright today.",
          "accept": [
            "the"
          ],
          "hint": "one word"
        },
        {
          "id": "art-g4",
          "q": "I need ___ umbrella. It is raining.",
          "accept": [
            "an"
          ],
          "hint": "a / an"
        },
        {
          "id": "art-g5",
          "q": "We live in ___ small flat.",
          "accept": [
            "a"
          ],
          "hint": "a / an"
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
          "id": "art-o1",
          "q": "Build the sentence.",
          "words": [
            "is",
            "a",
            "This",
            "book"
          ],
          "accept": [
            "This is a book"
          ]
        },
        {
          "id": "art-o2",
          "q": "Build the sentence.",
          "words": [
            "an",
            "She",
            "orange",
            "has"
          ],
          "accept": [
            "She has an orange"
          ]
        },
        {
          "id": "art-o3",
          "q": "Build the sentence.",
          "words": [
            "door",
            "the",
            "Please",
            "open"
          ],
          "accept": [
            "Please open the door"
          ]
        },
        {
          "id": "art-o4",
          "q": "Build the sentence.",
          "words": [
            "phone",
            "a",
            "have",
            "I",
            "new"
          ],
          "accept": [
            "I have a new phone"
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
          "id": "art-f1",
          "q": "He is a engineer.",
          "accept": [
            "He is an engineer"
          ],
          "hint": "a / an"
        },
        {
          "id": "art-f2",
          "q": "I have an car.",
          "accept": [
            "I have a car"
          ],
          "hint": "a / an"
        },
        {
          "id": "art-f3",
          "q": "She is a hour late.",
          "accept": [
            "She is an hour late"
          ],
          "hint": "sound, not letter"
        },
        {
          "id": "art-f4",
          "q": "Please close a door.",
          "uz": "Gap ma'lum bir eshik haqida.",
          "accept": [
            "Please close the door"
          ],
          "hint": "a / the"
        },
        {
          "id": "art-f5",
          "q": "Moon is bright tonight.",
          "accept": [
            "The moon is bright tonight"
          ],
          "hint": "add the"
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
        "en": "Give each word the right article.",
        "uz": "Har bir so'zga to'g'ri artikl bering."
      },
      "tasks": [
        {
          "id": "art-m1",
          "q": "Match each word to the phrase with the right article.",
          "pairs": [
            [
              "apple",
              "an apple"
            ],
            [
              "book",
              "a book"
            ],
            [
              "hour",
              "an hour"
            ],
            [
              "university",
              "a university"
            ],
            [
              "egg",
              "an egg"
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
          "id": "art-t1",
          "q": "Bu kitob.",
          "uz": "Bitta gap.",
          "brief": "Should be 'This is a book.' Accept 'It is a book.' The article is the point."
        },
        {
          "id": "art-t2",
          "q": "U (qiz) shifokor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'She is a doctor.' The article 'a' before the job word must be there."
        },
        {
          "id": "art-t3",
          "q": "Menda olma bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I have an apple.' Must be 'an', not 'a'."
        },
        {
          "id": "art-t4",
          "q": "Eshikni yoping, iltimos.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Close the door, please.' or 'Please close the door.' The word 'the' must be there because it is a known door."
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
          "id": "art-e1",
          "q": "When do we use 'an' instead of 'a'? Answer in English.",
          "brief": "Looking for: before a vowel SOUND, not a vowel letter. Bonus if they mention 'hour' or 'university'.",
          "minWords": 8
        },
        {
          "id": "art-e2",
          "q": "Why do we say 'a university' but 'an hour'? Explain.",
          "brief": "Looking for: 'university' starts with a /yu/ consonant sound, and the h in 'hour' is silent so the word starts with a vowel sound. Sound decides, not spelling.",
          "minWords": 8
        },
        {
          "id": "art-e3",
          "q": "When do we use 'the'? Give one example sentence.",
          "brief": "Looking for: something already mentioned, or something there is only one of (the sun, the moon). One correct example sentence with 'the'.",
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
          "id": "art-w1",
          "q": "Write three sentences about your room, using a, an and the.",
          "brief": "Three sentences, each with an article, articles used correctly. One 'a', one 'an' and one 'the' at least.",
          "minWords": 15
        },
        {
          "id": "art-w2",
          "q": "Write four sentences about your morning. Name a thing with 'a' or 'an' the first time, then use 'the' for the same thing again.",
          "brief": "Four sentences. Check that the first mention uses a/an and the second mention of the same noun uses 'the'. That switch is the point.",
          "minWords": 20
        }
      ]
    }
  ],
  "singular-and-plural-nouns": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on singular and plural nouns.",
        "uz": "Birlik va ko'plik otlar haqida olti savol."
      },
      "tasks": [
        {
          "id": "spn-c1",
          "q": "one box → two ___",
          "options": [
            "boxs",
            "boxes",
            "boxies",
            "box"
          ],
          "answer": 1
        },
        {
          "id": "spn-c2",
          "q": "one baby → three ___",
          "options": [
            "babys",
            "babyes",
            "babies",
            "baby"
          ],
          "answer": 2
        },
        {
          "id": "spn-c3",
          "q": "one child → two ___",
          "options": [
            "childs",
            "childes",
            "children",
            "childrens"
          ],
          "answer": 2
        },
        {
          "id": "spn-c4",
          "q": "one foot → two ___",
          "options": [
            "foots",
            "feet",
            "feets",
            "footes"
          ],
          "answer": 1
        },
        {
          "id": "spn-c5",
          "q": "Which word is already plural?",
          "options": [
            "boy",
            "men",
            "house",
            "tooth"
          ],
          "answer": 1
        },
        {
          "id": "spn-c6",
          "q": "one mouse → two ___",
          "options": [
            "mouses",
            "mice",
            "mices",
            "mouse"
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
        "en": "Write the plural of the word in brackets. Five tasks.",
        "uz": "Qavs ichidagi so'zning ko'pligini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "spn-g1",
          "q": "I have two ___. (brother)",
          "accept": [
            "brothers"
          ],
          "hint": "add -s"
        },
        {
          "id": "spn-g2",
          "q": "There are three ___ in the kitchen. (dish)",
          "accept": [
            "dishes"
          ],
          "hint": "add -es"
        },
        {
          "id": "spn-g3",
          "q": "There are many ___ in this country. (city)",
          "accept": [
            "cities"
          ],
          "hint": "-y to -ies"
        },
        {
          "id": "spn-g4",
          "q": "The dentist looks at my ___. (tooth)",
          "accept": [
            "teeth"
          ],
          "hint": "irregular plural"
        },
        {
          "id": "spn-g5",
          "q": "Three ___ are waiting outside. (man)",
          "accept": [
            "men"
          ],
          "hint": "irregular plural"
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
          "id": "spn-o1",
          "q": "Build the sentence.",
          "words": [
            "two",
            "brothers",
            "I",
            "have"
          ],
          "accept": [
            "I have two brothers"
          ]
        },
        {
          "id": "spn-o2",
          "q": "Build the sentence.",
          "words": [
            "children",
            "playing",
            "The",
            "are"
          ],
          "accept": [
            "The children are playing"
          ]
        },
        {
          "id": "spn-o3",
          "q": "Build the sentence.",
          "words": [
            "table",
            "boxes",
            "are",
            "the",
            "The",
            "on"
          ],
          "accept": [
            "The boxes are on the table"
          ]
        },
        {
          "id": "spn-o4",
          "q": "Build the sentence.",
          "words": [
            "hurt",
            "My",
            "feet"
          ],
          "accept": [
            "My feet hurt"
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
          "id": "spn-f1",
          "q": "I have two childs.",
          "accept": [
            "I have two children"
          ],
          "hint": "irregular plural"
        },
        {
          "id": "spn-f2",
          "q": "She has three watchs.",
          "accept": [
            "She has three watches"
          ],
          "hint": "add -es"
        },
        {
          "id": "spn-f3",
          "q": "There are many citys in this country.",
          "accept": [
            "There are many cities in this country"
          ],
          "hint": "-y to -ies"
        },
        {
          "id": "spn-f4",
          "q": "My foots are cold.",
          "accept": [
            "My feet are cold"
          ],
          "hint": "irregular plural"
        },
        {
          "id": "spn-f5",
          "q": "We need three glass for the guests.",
          "accept": [
            "We need three glasses for the guests"
          ],
          "hint": "add -es"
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
        "en": "Match each singular noun to its irregular plural.",
        "uz": "Har bir birlik otni uning noto'g'ri ko'pligiga ulang."
      },
      "tasks": [
        {
          "id": "spn-m1",
          "q": "Match the singular to the plural.",
          "pairs": [
            [
              "child",
              "children"
            ],
            [
              "foot",
              "feet"
            ],
            [
              "tooth",
              "teeth"
            ],
            [
              "mouse",
              "mice"
            ],
            [
              "man",
              "men"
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
          "id": "spn-t1",
          "q": "Menda ikkita ukam bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I have two brothers.' The plural -s on 'brothers' is the point."
        },
        {
          "id": "spn-t2",
          "q": "Stolda uchta quti bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'There are three boxes on the table.' Must be 'boxes', not 'boxs'."
        },
        {
          "id": "spn-t3",
          "q": "Bolalar uyda.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The children are at home.' Must use 'children' with 'are'."
        },
        {
          "id": "spn-t4",
          "q": "Mening oyoqlarim charchagan.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My feet are tired.' Must be 'feet', not 'foots', and 'are', not 'is'."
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
          "id": "spn-e1",
          "q": "When do we add -es instead of -s to make a plural? Give two examples.",
          "brief": "Looking for: after s, x, ch or sh. Two correct examples such as buses, boxes, watches, dishes.",
          "minWords": 8
        },
        {
          "id": "spn-e2",
          "q": "What happens to a noun that ends in -y? Explain and give two examples.",
          "brief": "Looking for: a consonant before -y gives -ies (city, cities; baby, babies); a vowel before -y just takes -s (boy, boys; day, days). One rule plus two examples is enough.",
          "minWords": 8
        },
        {
          "id": "spn-e3",
          "q": "Write five irregular plurals you know, each with its singular form.",
          "brief": "Five correct pairs, for example man/men, child/children, foot/feet, tooth/teeth, mouse/mice. Spelling must be right.",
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
          "id": "spn-w1",
          "q": "Write four sentences about your home. Use at least four plural nouns.",
          "brief": "Four sentences with four or more correct plural nouns and verbs that agree (are, not is). Check the plural spelling in each.",
          "minWords": 16
        },
        {
          "id": "spn-w2",
          "q": "Write three sentences, each with a different irregular plural.",
          "brief": "Three sentences, each containing a different irregular plural (children, men, women, feet, teeth, mice). No -s added on top of the irregular form.",
          "minWords": 12
        }
      ]
    }
  ]
};

export default SETS;
