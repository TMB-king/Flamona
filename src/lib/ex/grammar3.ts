/* Practice for the grammar3 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "have-got-has-got": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on have got and has got.",
        "uz": "have got va has got bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "hg-c1",
          "q": "I ___ a new bike.",
          "options": [
            "have got",
            "has got",
            "having got",
            "got have"
          ],
          "answer": 0
        },
        {
          "id": "hg-c2",
          "q": "My sister ___ two cats.",
          "options": [
            "have got",
            "has got",
            "haves got",
            "got has"
          ],
          "answer": 1
        },
        {
          "id": "hg-c3",
          "q": "We ___ got time today.",
          "options": [
            "hasn't",
            "haven't",
            "doesn't",
            "isn't"
          ],
          "answer": 1
        },
        {
          "id": "hg-c4",
          "q": "___ you got a pen?",
          "options": [
            "Has",
            "Have",
            "Are",
            "Is"
          ],
          "answer": 1
        },
        {
          "id": "hg-c5",
          "q": "\"Has he got a car?\" — \"Yes, ___.\"",
          "options": [
            "he has",
            "he have",
            "he is",
            "he got"
          ],
          "answer": 0
        },
        {
          "id": "hg-c6",
          "q": "My friend ___ got a brother.",
          "options": [
            "haven't",
            "hasn't",
            "isn't",
            "not"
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
        "en": "Write have, has or the negative form. Five tasks.",
        "uz": "have, has yoki inkor shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "hg-g1",
          "q": "I ___ got a headache.",
          "accept": [
            "have"
          ],
          "hint": "have / has"
        },
        {
          "id": "hg-g2",
          "q": "My father ___ got a blue car.",
          "accept": [
            "has"
          ],
          "hint": "have / has"
        },
        {
          "id": "hg-g3",
          "q": "We ___ got any milk at home.",
          "accept": [
            "haven't",
            "have not"
          ],
          "hint": "negative form"
        },
        {
          "id": "hg-g4",
          "q": "___ you got a minute?",
          "accept": [
            "have"
          ],
          "hint": "one word"
        },
        {
          "id": "hg-g5",
          "q": "She ___ got long hair.",
          "accept": [
            "has"
          ],
          "hint": "have / has"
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
          "id": "hg-o1",
          "q": "Build the sentence.",
          "words": [
            "got",
            "I",
            "bike",
            "a",
            "have"
          ],
          "accept": [
            "I have got a bike"
          ]
        },
        {
          "id": "hg-o2",
          "q": "Build the sentence.",
          "words": [
            "sister",
            "has",
            "My",
            "cat",
            "got",
            "a"
          ],
          "accept": [
            "My sister has got a cat"
          ]
        },
        {
          "id": "hg-o3",
          "q": "Build the question.",
          "words": [
            "got",
            "Have",
            "brothers",
            "you",
            "any"
          ],
          "accept": [
            "Have you got any brothers"
          ]
        },
        {
          "id": "hg-o4",
          "q": "Build the negative sentence.",
          "words": [
            "got",
            "We",
            "haven't",
            "car",
            "a"
          ],
          "accept": [
            "We haven't got a car",
            "We have not got a car"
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
          "id": "hg-f1",
          "q": "She have got a new phone.",
          "accept": [
            "She has got a new phone"
          ],
          "hint": "have / has"
        },
        {
          "id": "hg-f2",
          "q": "I has got two brothers.",
          "accept": [
            "I have got two brothers"
          ],
          "hint": "have / has"
        },
        {
          "id": "hg-f3",
          "q": "We hasn't got a car.",
          "accept": [
            "We haven't got a car",
            "We have not got a car"
          ],
          "hint": "have / has"
        },
        {
          "id": "hg-f4",
          "q": "Has you got a pen?",
          "accept": [
            "Have you got a pen"
          ],
          "hint": "have / has"
        },
        {
          "id": "hg-f5",
          "q": "Yes, she have.",
          "accept": [
            "Yes, she has"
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
          "id": "hg-m1",
          "q": "Match the question to the short answer.",
          "pairs": [
            [
              "Have you got a pen?",
              "Yes, I have."
            ],
            [
              "Has she got a car?",
              "No, she hasn't."
            ],
            [
              "Have they got children?",
              "Yes, they have."
            ],
            [
              "Has it got a name?",
              "Yes, it has."
            ],
            [
              "Have we got time?",
              "No, we haven't."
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
          "id": "hg-t1",
          "q": "Mening ikkita akam bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I have got two brothers.' Accept 'I have two brothers.' The subject must take 'have', and 'two brothers' must be plural."
        },
        {
          "id": "hg-t2",
          "q": "Uning yangi telefoni bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'He has got a new phone.' or 'She has got a new phone.' Accept 'He/She has a new phone.' The form must be 'has', not 'have'."
        },
        {
          "id": "hg-t3",
          "q": "Bizda vaqt yo'q.",
          "uz": "Inkor gap.",
          "brief": "Expected: 'We haven't got time.' Accept 'We have not got time.' and 'We don't have time.' Must be negative and use 'we'."
        },
        {
          "id": "hg-t4",
          "q": "Sizda ruchka bormi?",
          "uz": "So'roq gap.",
          "brief": "Expected: 'Have you got a pen?' Accept 'Do you have a pen?' The verb must come before 'you' and there must be a question mark."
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
          "id": "hg-p1",
          "q": "When do we use have got and when has got? Answer in English.",
          "brief": "Looking for: has got with he, she, it and one person or thing; have got with I, you, we, they and plurals. Any clear wording counts.",
          "minWords": 8
        },
        {
          "id": "hg-p2",
          "q": "Make \"She has got a sister.\" negative, then turn it into a question.",
          "brief": "Expected 'She hasn't got a sister.' (or 'has not') and 'Has she got a sister?' Both must be right, with 'has' kept in both.",
          "minWords": 6
        },
        {
          "id": "hg-p3",
          "q": "Someone asks you: \"Have you got a bike?\" Write a yes answer and a no answer.",
          "brief": "Expected the short answers 'Yes, I have.' and 'No, I haven't.' Mark down 'Yes, I have got.' as wrong.",
          "minWords": 4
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
          "id": "hg-w1",
          "q": "Write three sentences about what you and your family have got at home. Use have got twice and has got once.",
          "brief": "Three grammatical sentences, have got used twice and has got once, each matching its subject. Everyday objects only.",
          "minWords": 15
        },
        {
          "id": "hg-w2",
          "q": "Write two questions with Have you got…? for a new friend, and answer one of them.",
          "brief": "Two questions with the verb before the subject and a question mark, plus one short answer of the form 'Yes, I have.' or 'No, I haven't.'",
          "minWords": 12
        }
      ]
    }
  ],
  "there-is-there-are": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on there is and there are.",
        "uz": "there is va there are bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "ti-c1",
          "q": "___ a book on the table.",
          "options": [
            "There is",
            "There are",
            "There have",
            "It is"
          ],
          "answer": 0
        },
        {
          "id": "ti-c2",
          "q": "___ four chairs in the kitchen.",
          "options": [
            "There is",
            "There are",
            "There be",
            "There has"
          ],
          "answer": 1
        },
        {
          "id": "ti-c3",
          "q": "There ___ any milk in the fridge.",
          "options": [
            "isn't",
            "aren't",
            "doesn't",
            "haven't"
          ],
          "answer": 0
        },
        {
          "id": "ti-c4",
          "q": "___ there any apples in the bag?",
          "options": [
            "Is",
            "Are",
            "Do",
            "Has"
          ],
          "answer": 1
        },
        {
          "id": "ti-c5",
          "q": "There ___ a lot of water in the bottle.",
          "options": [
            "are",
            "is",
            "have",
            "be"
          ],
          "answer": 1
        },
        {
          "id": "ti-c6",
          "q": "\"Is there a bank near here?\" — \"No, ___.\"",
          "options": [
            "there isn't",
            "there aren't",
            "it isn't",
            "there don't"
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
        "en": "Write is, are or the negative form. Five tasks.",
        "uz": "is, are yoki inkor shaklini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "ti-g1",
          "q": "There ___ two windows in my room.",
          "accept": [
            "are"
          ],
          "hint": "is / are"
        },
        {
          "id": "ti-g2",
          "q": "There ___ a big park near our house.",
          "accept": [
            "is"
          ],
          "hint": "is / are"
        },
        {
          "id": "ti-g3",
          "q": "There ___ any milk in the fridge.",
          "accept": [
            "isn't",
            "is not"
          ],
          "hint": "negative form"
        },
        {
          "id": "ti-g4",
          "q": "___ there any eggs in the box?",
          "accept": [
            "are"
          ],
          "hint": "is / are"
        },
        {
          "id": "ti-g5",
          "q": "There ___ a lot of snow in winter.",
          "accept": [
            "is"
          ],
          "hint": "uncountable"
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
          "id": "ti-o1",
          "q": "Build the sentence.",
          "words": [
            "are",
            "There",
            "chairs",
            "two"
          ],
          "accept": [
            "There are two chairs"
          ]
        },
        {
          "id": "ti-o2",
          "q": "Build the sentence.",
          "words": [
            "is",
            "a",
            "There",
            "garden",
            "big"
          ],
          "accept": [
            "There is a big garden"
          ]
        },
        {
          "id": "ti-o3",
          "q": "Build the question.",
          "words": [
            "there",
            "Is",
            "milk",
            "any"
          ],
          "accept": [
            "Is there any milk"
          ]
        },
        {
          "id": "ti-o4",
          "q": "Build the negative sentence.",
          "words": [
            "any",
            "There",
            "here",
            "aren't",
            "students"
          ],
          "accept": [
            "There aren't any students here",
            "There are not any students here"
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
          "id": "ti-f1",
          "q": "There is two beds in the room.",
          "accept": [
            "There are two beds in the room"
          ],
          "hint": "is / are"
        },
        {
          "id": "ti-f2",
          "q": "There are a chair in the kitchen.",
          "accept": [
            "There is a chair in the kitchen"
          ],
          "hint": "is / are"
        },
        {
          "id": "ti-f3",
          "q": "There aren't any bread on the table.",
          "accept": [
            "There isn't any bread on the table",
            "There is not any bread on the table"
          ],
          "hint": "uncountable"
        },
        {
          "id": "ti-f4",
          "q": "Are there a bank near here?",
          "accept": [
            "Is there a bank near here"
          ],
          "hint": "is / are"
        },
        {
          "id": "ti-f5",
          "q": "It is a park near my house.",
          "accept": [
            "There is a park near my house"
          ],
          "hint": "there is"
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
          "id": "ti-m1",
          "q": "Match the question to the answer.",
          "pairs": [
            [
              "Is there a lamp in the room?",
              "Yes, there is."
            ],
            [
              "Are there any eggs in the box?",
              "No, there aren't."
            ],
            [
              "Is there any milk in the fridge?",
              "No, there isn't."
            ],
            [
              "Are there four chairs here?",
              "Yes, there are."
            ],
            [
              "How many windows are there?",
              "There are two."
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
          "id": "ti-t1",
          "q": "Xonada ikkita deraza bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'There are two windows in the room.' Must use 'There are' with the plural noun."
        },
        {
          "id": "ti-t2",
          "q": "Muzlatgichda sut yo'q.",
          "uz": "Inkor gap.",
          "brief": "Expected: 'There isn't any milk in the fridge.' Accept 'There is no milk in the fridge.' Must use the singular form with the uncountable noun 'milk'."
        },
        {
          "id": "ti-t3",
          "q": "Uyimiz yonida katta bog' bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'There is a big park near our house.' Accept 'garden' for bog'. Must use 'There is' with the article."
        },
        {
          "id": "ti-t4",
          "q": "Sinfda o'quvchilar bormi?",
          "uz": "So'roq gap.",
          "brief": "Expected: 'Are there any students in the class?' Accept without 'any'. 'Are' must come first and there must be a question mark."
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
          "id": "ti-p1",
          "q": "When do we say there is and when there are? Give one example of each.",
          "brief": "Looking for: there is with one thing, there are with more than one, plus two correct example sentences.",
          "minWords": 8
        },
        {
          "id": "ti-p2",
          "q": "We cannot count water or bread. Which form do we use with them? Give one example.",
          "brief": "Expected: there is, because uncountable nouns take the singular form, plus an example such as 'There is some water in the glass.'",
          "minWords": 6
        },
        {
          "id": "ti-p3",
          "q": "Turn \"There are five apples in the bag.\" into a question and into a negative.",
          "brief": "Expected 'Are there five apples in the bag?' and 'There aren't five apples in the bag.' (or 'are not'). Both must keep the plural form.",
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
          "id": "ti-w1",
          "q": "Write four sentences about your room. Use there is twice and there are twice.",
          "brief": "Four grammatical sentences, there is used twice with single or uncountable things and there are twice with plurals. Everyday furniture and objects.",
          "minWords": 16
        },
        {
          "id": "ti-w2",
          "q": "Write three sentences about your street, and one question that starts with Is there.",
          "brief": "Three correct there is / there are sentences plus one question beginning 'Is there' with a question mark.",
          "minWords": 15
        }
      ]
    }
  ]
};

export default SETS;
