/* Practice for the grammar2 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "this-that-these-those": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on this, that, these and those.",
        "uz": "this, that, these, those bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "dtt-c1",
          "q": "___ book in my hand is new.",
          "options": [
            "This",
            "These",
            "Those",
            "That"
          ],
          "answer": 0
        },
        {
          "id": "dtt-c2",
          "q": "___ shoes on my feet are old.",
          "options": [
            "This",
            "That",
            "These",
            "Those"
          ],
          "answer": 2
        },
        {
          "id": "dtt-c3",
          "q": "Do you see ___ house at the end of the street?",
          "options": [
            "this",
            "that",
            "these",
            "those"
          ],
          "answer": 1
        },
        {
          "id": "dtt-c4",
          "q": "___ is my sister. She is standing next to me.",
          "options": [
            "This",
            "These",
            "Those",
            "Them"
          ],
          "answer": 0
        },
        {
          "id": "dtt-c5",
          "q": "Which word is for one thing far from you?",
          "options": [
            "this",
            "that",
            "these",
            "those"
          ],
          "answer": 1
        },
        {
          "id": "dtt-c6",
          "q": "___ apples over there are green.",
          "options": [
            "This",
            "That",
            "These",
            "Those"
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
        "en": "Type one word. Five tasks.",
        "uz": "Bitta so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "dtt-g1",
          "q": "___ is my phone. I am holding it.",
          "accept": [
            "this"
          ],
          "hint": "near, one"
        },
        {
          "id": "dtt-g2",
          "q": "___ are my friends. They are here with me.",
          "accept": [
            "these"
          ],
          "hint": "near, many"
        },
        {
          "id": "dtt-g3",
          "q": "Look at ___ birds high in the sky.",
          "accept": [
            "those"
          ],
          "hint": "far, many"
        },
        {
          "id": "dtt-g4",
          "q": "___ car over there is my father's.",
          "accept": [
            "that"
          ],
          "hint": "far, one"
        },
        {
          "id": "dtt-g5",
          "q": "___ shoes here are too small for me.",
          "accept": [
            "these"
          ],
          "hint": "near, many"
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
          "id": "dtt-o1",
          "q": "Build the sentence.",
          "words": [
            "my",
            "book",
            "This",
            "is"
          ],
          "accept": [
            "This is my book"
          ]
        },
        {
          "id": "dtt-o2",
          "q": "Build the sentence.",
          "words": [
            "shoes",
            "are",
            "my",
            "These"
          ],
          "accept": [
            "These are my shoes"
          ]
        },
        {
          "id": "dtt-o3",
          "q": "Build the sentence.",
          "words": [
            "big",
            "house",
            "That",
            "is"
          ],
          "accept": [
            "That house is big"
          ]
        },
        {
          "id": "dtt-o4",
          "q": "Build the sentence.",
          "words": [
            "expensive",
            "bags",
            "are",
            "Those"
          ],
          "accept": [
            "Those bags are expensive"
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
          "id": "dtt-f1",
          "q": "This are my books.",
          "accept": [
            "These are my books"
          ],
          "hint": "this / these"
        },
        {
          "id": "dtt-f2",
          "q": "These is my pen.",
          "accept": [
            "This is my pen"
          ],
          "hint": "this / these"
        },
        {
          "id": "dtt-f3",
          "q": "Look at those car over there.",
          "accept": [
            "Look at that car over there"
          ],
          "hint": "one or many"
        },
        {
          "id": "dtt-f4",
          "q": "That shoes are dirty.",
          "accept": [
            "Those shoes are dirty"
          ],
          "hint": "that / those"
        },
        {
          "id": "dtt-f5",
          "q": "This apples here are sweet.",
          "accept": [
            "These apples here are sweet"
          ],
          "hint": "near, many"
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
        "en": "Match each singular phrase to its plural.",
        "uz": "Har bir birlik iborani ko'pligiga ulang."
      },
      "tasks": [
        {
          "id": "dtt-m1",
          "q": "Match the singular phrase to the plural one.",
          "pairs": [
            [
              "this book",
              "these books"
            ],
            [
              "that car",
              "those cars"
            ],
            [
              "this apple",
              "these apples"
            ],
            [
              "that man",
              "those men"
            ],
            [
              "this child",
              "these children"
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
          "id": "dtt-t1",
          "q": "Bu mening kitobim.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'This is my book.' Must use 'This is', not 'These are'."
        },
        {
          "id": "dtt-t2",
          "q": "Bular mening do'stlarim.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'These are my friends.' Both 'These' and 'are' must be plural."
        },
        {
          "id": "dtt-t3",
          "q": "Anavi uy juda katta.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'That house is very big.' 'That' for the far, single thing is the point."
        },
        {
          "id": "dtt-t4",
          "q": "Anavi poyabzallar qimmat.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Those shoes are expensive.' Must be 'Those' with 'are'."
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
          "id": "dtt-e1",
          "q": "What is the difference between 'this' and 'these'? Give one example of each.",
          "brief": "Looking for: this is for one thing, these for more than one, both near the speaker. Two correct example sentences.",
          "minWords": 8
        },
        {
          "id": "dtt-e2",
          "q": "When do we use 'that' and 'those' instead of 'this' and 'these'?",
          "brief": "Looking for: when the thing is far from the speaker, over there. Bonus if they keep the singular/plural pair straight: that/those.",
          "minWords": 8
        },
        {
          "id": "dtt-e3",
          "q": "Change \"This is my bag.\" so it talks about many bags, and say what you changed.",
          "brief": "Expected 'These are my bags.' plus a note that this became these, is became are, and bag became bags. All three changes should be mentioned or shown.",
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
          "id": "dtt-w1",
          "q": "Look around your room. Write four sentences using this, these, that and those — one word in each sentence.",
          "brief": "Four sentences, one for each word, with the right verb form (is with this/that, are with these/those) and the right noun number.",
          "minWords": 16
        },
        {
          "id": "dtt-w2",
          "q": "You are in a shop with a friend. Write three sentences about things near you and things far from you.",
          "brief": "Three sentences using demonstratives correctly, with near things taking this/these and far things taking that/those. Everyday shop vocabulary.",
          "minWords": 15
        }
      ]
    }
  ],
  "possessive-adjectives": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on my, your, his, her and their.",
        "uz": "my, your, his, her, their bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "pa-c1",
          "q": "This is Aziz. ___ sister is a doctor.",
          "options": [
            "He",
            "His",
            "Her",
            "Him"
          ],
          "answer": 1
        },
        {
          "id": "pa-c2",
          "q": "This is Dilnoza. ___ brother is a driver.",
          "options": [
            "His",
            "She",
            "Her",
            "Hers"
          ],
          "answer": 2
        },
        {
          "id": "pa-c3",
          "q": "We love ___ city.",
          "options": [
            "our",
            "us",
            "we",
            "ours"
          ],
          "answer": 0
        },
        {
          "id": "pa-c4",
          "q": "The cat is hungry. ___ bowl is empty.",
          "options": [
            "It's",
            "Its",
            "His",
            "It"
          ],
          "answer": 1
        },
        {
          "id": "pa-c5",
          "q": "My parents are at work. ___ office is near our flat.",
          "options": [
            "Them",
            "Their",
            "There",
            "They"
          ],
          "answer": 1
        },
        {
          "id": "pa-c6",
          "q": "Which sentence is correct?",
          "options": [
            "Its my book.",
            "It's my book.",
            "Its' my book.",
            "It is my book's."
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
        "en": "Type one word. Five tasks.",
        "uz": "Bitta so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "pa-g1",
          "q": "I like ___ new school. (I)",
          "accept": [
            "my"
          ],
          "hint": "one word"
        },
        {
          "id": "pa-g2",
          "q": "Sardor is here with ___ father.",
          "accept": [
            "his"
          ],
          "hint": "one word"
        },
        {
          "id": "pa-g3",
          "q": "Nilufar is here with ___ mother.",
          "accept": [
            "her"
          ],
          "hint": "one word"
        },
        {
          "id": "pa-g4",
          "q": "The dog eats ___ food quickly.",
          "accept": [
            "its"
          ],
          "hint": "no apostrophe"
        },
        {
          "id": "pa-g5",
          "q": "Are these ___ keys? (you)",
          "accept": [
            "your"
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
          "id": "pa-o1",
          "q": "Build the sentence.",
          "words": [
            "my",
            "sister",
            "This",
            "is"
          ],
          "accept": [
            "This is my sister"
          ]
        },
        {
          "id": "pa-o2",
          "q": "Build the sentence.",
          "words": [
            "teacher",
            "father",
            "His",
            "a",
            "is"
          ],
          "accept": [
            "His father is a teacher"
          ]
        },
        {
          "id": "pa-o3",
          "q": "Build the sentence.",
          "words": [
            "near",
            "house",
            "Their",
            "is"
          ],
          "accept": [
            "Their house is near"
          ]
        },
        {
          "id": "pa-o4",
          "q": "Build the sentence.",
          "words": [
            "Nilufar",
            "name",
            "Her",
            "is"
          ],
          "accept": [
            "Her name is Nilufar"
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
          "id": "pa-f1",
          "q": "This is she book.",
          "accept": [
            "This is her book"
          ],
          "hint": "possessive form"
        },
        {
          "id": "pa-f2",
          "q": "He name is Aziz.",
          "accept": [
            "His name is Aziz"
          ],
          "hint": "possessive form"
        },
        {
          "id": "pa-f3",
          "q": "The cat drinks it's milk.",
          "accept": [
            "The cat drinks its milk"
          ],
          "hint": "its / it's"
        },
        {
          "id": "pa-f4",
          "q": "They house is big.",
          "accept": [
            "Their house is big"
          ],
          "hint": "possessive form"
        },
        {
          "id": "pa-f5",
          "q": "Us school is new.",
          "accept": [
            "Our school is new"
          ],
          "hint": "possessive form"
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
        "en": "Match each pronoun to its possessive adjective.",
        "uz": "Har bir olmoshni egalik sifatiga ulang."
      },
      "tasks": [
        {
          "id": "pa-m1",
          "q": "Match the pronoun to the possessive adjective.",
          "pairs": [
            [
              "I",
              "my"
            ],
            [
              "you",
              "your"
            ],
            [
              "he",
              "his"
            ],
            [
              "she",
              "her"
            ],
            [
              "they",
              "their"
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
          "id": "pa-t1",
          "q": "Bu mening akam.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'This is my brother.' The word 'my' must be there, not 'me' or 'mine'."
        },
        {
          "id": "pa-t2",
          "q": "Uning (qiz) ismi Nilufar.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Her name is Nilufar.' Must be 'Her', not 'His' or 'She'."
        },
        {
          "id": "pa-t3",
          "q": "Ularning uyi katta.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Their house is big.' Must be 'Their', not 'They' or 'There'."
        },
        {
          "id": "pa-t4",
          "q": "Bizning maktabimiz yangi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Our school is new.' Must be 'Our', not 'Us' or 'We'."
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
          "id": "pa-e1",
          "q": "What is the difference between 'his' and 'her'? Give one example of each.",
          "brief": "Looking for: his for a man or boy, her for a woman or girl, and that the owner decides the word, not the thing owned. Two correct examples.",
          "minWords": 8
        },
        {
          "id": "pa-e2",
          "q": "Explain the difference between 'its' and 'it's'. Give one example of each.",
          "brief": "Looking for: 'its' shows belonging and has no apostrophe; 'it's' is the short form of 'it is'. Two correct example sentences.",
          "minWords": 10
        },
        {
          "id": "pa-e3",
          "q": "Write the possessive adjective for each of these: I, you, he, she, it, we, they.",
          "brief": "Expected my, your, his, her, its, our, their in that order, spelled correctly and with no apostrophe on 'its'.",
          "minWords": 7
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
          "id": "pa-w1",
          "q": "Write four sentences about your family. Use my, his, her and their — one in each sentence.",
          "brief": "Four grammatical sentences, one for each word, with his and her matching the gender of the owner.",
          "minWords": 16
        },
        {
          "id": "pa-w2",
          "q": "Write three sentences about a friend and the things he or she has. Use his or her in each sentence.",
          "brief": "Three sentences, each with his or her used for the same friend consistently, and the noun after it with no extra article.",
          "minWords": 12
        }
      ]
    }
  ],
  "possessive-s": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on the possessive 's.",
        "uz": "Egalik 's bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "ps-c1",
          "q": "The book belongs to Ali. It is ___.",
          "options": [
            "Ali book",
            "Alis book",
            "Ali's book",
            "Alis' book"
          ],
          "answer": 2
        },
        {
          "id": "ps-c2",
          "q": "The room of the boys = ___",
          "options": [
            "the boy's room",
            "the boys' room",
            "the boys's room",
            "the boys room"
          ],
          "answer": 1
        },
        {
          "id": "ps-c3",
          "q": "The toys of the children = ___",
          "options": [
            "the childrens' toys",
            "the children's toys",
            "the childrens toys",
            "the children toys"
          ],
          "answer": 1
        },
        {
          "id": "ps-c4",
          "q": "My ___ car is new.",
          "options": [
            "father",
            "fathers",
            "father's",
            "fathers'"
          ],
          "answer": 2
        },
        {
          "id": "ps-c5",
          "q": "Where is ___ bag? (one girl)",
          "options": [
            "the girls bag",
            "the girl's bag",
            "the girls' bag",
            "the girl bag"
          ],
          "answer": 1
        },
        {
          "id": "ps-c6",
          "q": "The names of my two sisters = my ___ names",
          "options": [
            "sister's",
            "sisters's",
            "sisters'",
            "sisters"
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
        "en": "Write the possessive form of the word in brackets.",
        "uz": "Qavsdagi so'zning egalik shaklini yozing."
      },
      "tasks": [
        {
          "id": "ps-g1",
          "q": "This is ___ pen. (Aziz)",
          "accept": [
            "Aziz's"
          ],
          "hint": "add 's"
        },
        {
          "id": "ps-g2",
          "q": "That is my ___ car. (father)",
          "accept": [
            "father's"
          ],
          "hint": "add 's"
        },
        {
          "id": "ps-g3",
          "q": "The ___ room is upstairs. (boys, more than one)",
          "accept": [
            "boys'"
          ],
          "hint": "apostrophe after s"
        },
        {
          "id": "ps-g4",
          "q": "The ___ toys are on the floor. (children)",
          "accept": [
            "children's"
          ],
          "hint": "irregular plural"
        },
        {
          "id": "ps-g5",
          "q": "This is my ___ bag. (sister)",
          "accept": [
            "sister's"
          ],
          "hint": "add 's"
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
          "id": "ps-o1",
          "q": "Build the sentence.",
          "words": [
            "book",
            "This",
            "Ali's",
            "is"
          ],
          "accept": [
            "This is Ali's book"
          ]
        },
        {
          "id": "ps-o2",
          "q": "Build the sentence.",
          "words": [
            "car",
            "new",
            "My",
            "is",
            "father's"
          ],
          "accept": [
            "My father's car is new"
          ]
        },
        {
          "id": "ps-o3",
          "q": "Build the sentence.",
          "words": [
            "upstairs",
            "room",
            "The",
            "is",
            "boys'"
          ],
          "accept": [
            "The boys' room is upstairs"
          ]
        },
        {
          "id": "ps-o4",
          "q": "Build the sentence.",
          "words": [
            "here",
            "toys",
            "The",
            "are",
            "children's"
          ],
          "accept": [
            "The children's toys are here"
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
          "id": "ps-f1",
          "q": "This is Ali book.",
          "accept": [
            "This is Ali's book"
          ],
          "hint": "add 's"
        },
        {
          "id": "ps-f2",
          "q": "The boys's room is big.",
          "accept": [
            "The boys' room is big"
          ],
          "hint": "plural owner"
        },
        {
          "id": "ps-f3",
          "q": "The childrens' toys are new.",
          "accept": [
            "The children's toys are new"
          ],
          "hint": "irregular plural"
        },
        {
          "id": "ps-f4",
          "q": "My sisters name is Nilufar.",
          "accept": [
            "My sister's name is Nilufar"
          ],
          "hint": "add 's"
        },
        {
          "id": "ps-f5",
          "q": "This is my friend house.",
          "accept": [
            "This is my friend's house"
          ],
          "hint": "add 's"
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
        "en": "Match each long phrase to its short possessive form.",
        "uz": "Har bir uzun iborani qisqa egalik shakliga ulang."
      },
      "tasks": [
        {
          "id": "ps-m1",
          "q": "Match the phrase to the possessive form.",
          "pairs": [
            [
              "the book of Ali",
              "Ali's book"
            ],
            [
              "the room of the boys",
              "the boys' room"
            ],
            [
              "the toys of the children",
              "the children's toys"
            ],
            [
              "the car of my father",
              "my father's car"
            ],
            [
              "the names of my sisters",
              "my sisters' names"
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
          "id": "ps-t1",
          "q": "Bu Alining kitobi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'This is Ali's book.' The apostrophe plus s on Ali is the point; 'the book of Ali' is not what we want here."
        },
        {
          "id": "ps-t2",
          "q": "Otamning mashinasi yangi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My father's car is new.' Must have the apostrophe before the s."
        },
        {
          "id": "ps-t3",
          "q": "Bolalarning o'yinchoqlari xonada.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The children's toys are in the room.' Must be children's, not childrens'."
        },
        {
          "id": "ps-t4",
          "q": "O'g'il bolalarning xonasi katta.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'The boys' room is big.' The apostrophe must come after the plural s."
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
          "id": "ps-e1",
          "q": "How do you show that something belongs to one person? Give one example.",
          "brief": "Looking for: add apostrophe + s to the owner's name (Ali's book, my sister's bag). One correct example sentence or phrase.",
          "minWords": 8
        },
        {
          "id": "ps-e2",
          "q": "Where does the apostrophe go when the owner is plural and ends in -s? Give an example.",
          "brief": "Looking for: after the s, with no second s (the boys' room, my sisters' names). One correct example.",
          "minWords": 8
        },
        {
          "id": "ps-e3",
          "q": "Why do we write \"the children's toys\" and not \"the childrens' toys\"?",
          "brief": "Looking for: 'children' is already plural and does not end in -s, so it takes the normal apostrophe + s. 'Childrens' is not a word.",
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
          "id": "ps-w1",
          "q": "Write four sentences about things your family members have. Use the possessive 's in each sentence.",
          "brief": "Four grammatical sentences, each with a possessive form on the owner (my mother's phone, my brother's shoes). Check apostrophe placement in every one.",
          "minWords": 16
        },
        {
          "id": "ps-w2",
          "q": "Write three sentences: one with a single owner, one with a plural owner ending in -s, and one with an irregular plural owner.",
          "brief": "Three sentences showing the three patterns: owner's, owners' and children's or men's. The apostrophe must be in the right place in each.",
          "minWords": 15
        }
      ]
    }
  ]
};

export default SETS;
