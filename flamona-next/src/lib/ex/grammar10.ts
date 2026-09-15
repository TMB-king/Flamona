/* Practice for the grammar10 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "some-any": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on some and any.",
        "uz": "Some va any bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "sa-c1",
          "q": "I have ___ money in my bag.",
          "options": [
            "some",
            "any",
            "a",
            "an"
          ],
          "answer": 0
        },
        {
          "id": "sa-c2",
          "q": "We don't have ___ milk.",
          "options": [
            "some",
            "any",
            "a",
            "the"
          ],
          "answer": 1
        },
        {
          "id": "sa-c3",
          "q": "Are there ___ apples in the fridge?",
          "options": [
            "some",
            "any",
            "a",
            "an"
          ],
          "answer": 1
        },
        {
          "id": "sa-c4",
          "q": "Would you like ___ tea?",
          "options": [
            "any",
            "a",
            "some",
            "an"
          ],
          "answer": 2
        },
        {
          "id": "sa-c5",
          "q": "She hasn't got ___ brothers.",
          "options": [
            "a",
            "any",
            "some",
            "the"
          ],
          "answer": 1
        },
        {
          "id": "sa-c6",
          "q": "There are ___ eggs in the box.",
          "options": [
            "any",
            "an",
            "the",
            "some"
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
        "en": "Type some or any. Five tasks.",
        "uz": "Some yoki any yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "sa-g1",
          "q": "There is ___ bread on the table.",
          "accept": [
            "some"
          ],
          "hint": "some / any"
        },
        {
          "id": "sa-g2",
          "q": "I don't need ___ help, thank you.",
          "accept": [
            "any"
          ],
          "hint": "some / any"
        },
        {
          "id": "sa-g3",
          "q": "Have you got ___ questions?",
          "accept": [
            "any"
          ],
          "hint": "in questions"
        },
        {
          "id": "sa-g4",
          "q": "Would you like ___ coffee?",
          "accept": [
            "some"
          ],
          "hint": "it is an offer"
        },
        {
          "id": "sa-g5",
          "q": "We haven't got ___ sugar at home.",
          "accept": [
            "any"
          ],
          "hint": "some / any"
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
          "id": "sa-o1",
          "q": "Build the sentence.",
          "words": [
            "some",
            "I",
            "questions",
            "have"
          ],
          "accept": [
            "I have some questions"
          ]
        },
        {
          "id": "sa-o2",
          "q": "Build the sentence.",
          "words": [
            "any",
            "We",
            "milk",
            "have",
            "don't"
          ],
          "accept": [
            "We don't have any milk"
          ]
        },
        {
          "id": "sa-o3",
          "q": "Build the question.",
          "words": [
            "some",
            "like",
            "Would",
            "tea",
            "you"
          ],
          "accept": [
            "Would you like some tea"
          ]
        },
        {
          "id": "sa-o4",
          "q": "Build the sentence.",
          "words": [
            "any",
            "aren't",
            "There",
            "here",
            "chairs"
          ],
          "accept": [
            "There aren't any chairs here"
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
          "id": "sa-f1",
          "q": "I don't have some money.",
          "accept": [
            "I don't have any money",
            "I do not have any money"
          ],
          "hint": "some / any"
        },
        {
          "id": "sa-f2",
          "q": "Are there some eggs in the fridge?",
          "accept": [
            "Are there any eggs in the fridge"
          ],
          "hint": "in questions"
        },
        {
          "id": "sa-f3",
          "q": "We have any bread at home.",
          "accept": [
            "We have some bread at home"
          ],
          "hint": "some / any"
        },
        {
          "id": "sa-f4",
          "q": "She hasn't got some sisters.",
          "accept": [
            "She hasn't got any sisters",
            "She has not got any sisters"
          ],
          "hint": "some / any"
        },
        {
          "id": "sa-f5",
          "q": "Would you like any water?",
          "uz": "Bu taklif: mehmonga suv taklif qilyapsiz.",
          "accept": [
            "Would you like some water"
          ],
          "hint": "offers take some"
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
        "en": "Give each sentence the right word.",
        "uz": "Har bir gapga to'g'ri so'zni bering."
      },
      "tasks": [
        {
          "id": "sa-m1",
          "q": "Match each sentence to the phrase that completes it.",
          "pairs": [
            [
              "I have ___ apples.",
              "some apples"
            ],
            [
              "I don't have ___ time.",
              "any time"
            ],
            [
              "Would you like ___ milk?",
              "some milk"
            ],
            [
              "Are there ___ chairs?",
              "any chairs"
            ],
            [
              "We haven't got ___ bread.",
              "any bread"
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
          "id": "sa-t1",
          "q": "Menda bir oz pul bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I have some money.' Accept 'I have got some money.' The word 'some' must be there, and 'money' stays singular."
        },
        {
          "id": "sa-t2",
          "q": "Bizda sut yo'q.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We don't have any milk.' Accept 'We haven't got any milk.' Must be 'any', not 'some', because the sentence is negative."
        },
        {
          "id": "sa-t3",
          "q": "Choy ichasizmi?",
          "uz": "Bitta taklif savoli.",
          "brief": "Expected: 'Would you like some tea?' Accept 'Do you want some tea?' In an offer we use 'some', so 'any tea' is wrong here."
        },
        {
          "id": "sa-t4",
          "q": "Savollaringiz bormi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'Have you got any questions?' Accept 'Do you have any questions?' The word 'any' must be there because it is a question."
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
          "id": "sa-e1",
          "q": "When do we use 'any' instead of 'some'? Answer in English.",
          "brief": "Looking for: 'any' in negative sentences and in questions, 'some' in positive sentences. One correct example sentence is a bonus.",
          "minWords": 8
        },
        {
          "id": "sa-e2",
          "q": "Why do we say \"Would you like some tea?\" and not \"any tea\"?",
          "brief": "Looking for: it is an offer (or a request), and in offers and requests we keep 'some' even though the sentence is a question. Bonus for a second example such as 'Can I have some water?'",
          "minWords": 8
        },
        {
          "id": "sa-e3",
          "q": "Write one sentence with 'some' and one with 'any'. Say why each one is right.",
          "brief": "Looking for: two correct sentences, one positive with 'some' and one negative or question with 'any', plus a short reason for each.",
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
          "id": "sa-w1",
          "q": "Write three sentences about the food in your kitchen. Use 'some' twice and 'any' once.",
          "brief": "Three sentences about food. Check that 'some' is in positive sentences and 'any' is in a negative sentence or a question. Everyday food words are enough.",
          "minWords": 15
        },
        {
          "id": "sa-w2",
          "q": "Write a short shopping talk with a friend: four lines. Use 'some' and 'any' at least once each.",
          "brief": "Four lines of dialogue. At least one 'some' and one 'any', both used correctly. An offer or request with 'some' in a question is a bonus.",
          "minWords": 20
        }
      ]
    }
  ],
  "how-much-how-many": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on how much and how many.",
        "uz": "How much va how many bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "hm-c1",
          "q": "___ water do you drink every day?",
          "options": [
            "How much",
            "How many",
            "How old",
            "How far"
          ],
          "answer": 0
        },
        {
          "id": "hm-c2",
          "q": "___ brothers have you got?",
          "options": [
            "How much",
            "How many",
            "How long",
            "How old"
          ],
          "answer": 1
        },
        {
          "id": "hm-c3",
          "q": "___ is this bag?",
          "options": [
            "How many",
            "How much",
            "How old",
            "How often"
          ],
          "answer": 1
        },
        {
          "id": "hm-c4",
          "q": "___ students are there in your class?",
          "options": [
            "How old",
            "How far",
            "How many",
            "How much"
          ],
          "answer": 2
        },
        {
          "id": "hm-c5",
          "q": "___ sugar do you want in your tea?",
          "options": [
            "How many",
            "How long",
            "How old",
            "How much"
          ],
          "answer": 3
        },
        {
          "id": "hm-c6",
          "q": "___ chairs are there in the kitchen?",
          "options": [
            "How much",
            "How many",
            "How far",
            "How old"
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
        "en": "Type much or many. Five tasks.",
        "uz": "Much yoki many yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "hm-g1",
          "q": "How ___ money have you got?",
          "accept": [
            "much"
          ],
          "hint": "much / many"
        },
        {
          "id": "hm-g2",
          "q": "How ___ people are there in the room?",
          "accept": [
            "many"
          ],
          "hint": "much / many"
        },
        {
          "id": "hm-g3",
          "q": "How ___ bread do we need for the week?",
          "accept": [
            "much"
          ],
          "hint": "much / many"
        },
        {
          "id": "hm-g4",
          "q": "How ___ is this shirt? It is fifty thousand.",
          "accept": [
            "much"
          ],
          "hint": "asking the price"
        },
        {
          "id": "hm-g5",
          "q": "How ___ days are there in a week?",
          "accept": [
            "many"
          ],
          "hint": "much / many"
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
          "id": "hm-o1",
          "q": "Build the question.",
          "words": [
            "much",
            "do",
            "How",
            "water",
            "drink",
            "you"
          ],
          "accept": [
            "How much water do you drink"
          ]
        },
        {
          "id": "hm-o2",
          "q": "Build the question.",
          "words": [
            "many",
            "you",
            "How",
            "got",
            "books",
            "have"
          ],
          "accept": [
            "How many books have you got"
          ]
        },
        {
          "id": "hm-o3",
          "q": "Build the question.",
          "words": [
            "is",
            "much",
            "How",
            "bag",
            "this"
          ],
          "accept": [
            "How much is this bag"
          ]
        },
        {
          "id": "hm-o4",
          "q": "Build the question.",
          "words": [
            "eggs",
            "How",
            "need",
            "we",
            "many",
            "do"
          ],
          "accept": [
            "How many eggs do we need"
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
          "id": "hm-f1",
          "q": "How many milk do you want?",
          "accept": [
            "How much milk do you want"
          ],
          "hint": "much / many"
        },
        {
          "id": "hm-f2",
          "q": "How much apples are there?",
          "accept": [
            "How many apples are there"
          ],
          "hint": "much / many"
        },
        {
          "id": "hm-f3",
          "q": "How many money have you got?",
          "accept": [
            "How much money have you got"
          ],
          "hint": "much / many"
        },
        {
          "id": "hm-f4",
          "q": "How much students are there in the class?",
          "accept": [
            "How many students are there in the class"
          ],
          "hint": "much / many"
        },
        {
          "id": "hm-f5",
          "q": "How many is this jacket?",
          "accept": [
            "How much is this jacket"
          ],
          "hint": "asking the price"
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
        "en": "Match each word to its question.",
        "uz": "Har bir so'zni o'z savoliga ulang."
      },
      "tasks": [
        {
          "id": "hm-m1",
          "q": "Match the word to the question we ask about it.",
          "pairs": [
            [
              "water",
              "How much water?"
            ],
            [
              "chairs",
              "How many chairs?"
            ],
            [
              "sugar",
              "How much sugar?"
            ],
            [
              "apples",
              "How many apples?"
            ],
            [
              "money",
              "How much money?"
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
          "id": "hm-t1",
          "q": "Nechta akangiz bor?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'How many brothers have you got?' Accept 'How many brothers do you have?' Must be 'many' with the plural 'brothers'."
        },
        {
          "id": "hm-t2",
          "q": "Bu qancha turadi?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'How much is it?' Accept 'How much does it cost?' and 'How much is this?' The price question always takes 'how much'."
        },
        {
          "id": "hm-t3",
          "q": "Sen har kuni qancha suv ichasan?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'How much water do you drink every day?' Must be 'much', because water is uncountable."
        },
        {
          "id": "hm-t4",
          "q": "Sinfingizda nechta o'quvchi bor?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'How many students are there in your class?' Accept 'How many students are in your class?' Must be 'many' plus a plural noun."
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
          "id": "hm-e1",
          "q": "When do we ask 'how much' and when do we ask 'how many'? Answer in English.",
          "brief": "Looking for: 'how much' with uncountable nouns (water, money, bread) and 'how many' with countable plural nouns (apples, chairs). One example of each is a bonus.",
          "minWords": 8
        },
        {
          "id": "hm-e2",
          "q": "Why do we say \"How much is it?\" when we ask about a price?",
          "brief": "Looking for: money is uncountable, so the price question uses 'how much'. Accept the simple answer that 'How much is it?' is the fixed way to ask a price.",
          "minWords": 8
        },
        {
          "id": "hm-e3",
          "q": "Write two questions about your kitchen: one with 'how much' and one with 'how many'.",
          "brief": "Looking for: two correct questions. The 'how much' one must take an uncountable noun and the 'how many' one a plural countable noun.",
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
          "id": "hm-w1",
          "q": "Write four questions you could ask in a shop. Use 'how much' twice and 'how many' twice.",
          "brief": "Four questions. Two with 'how much' (price or an uncountable noun) and two with 'how many' plus a plural noun. All four must be real questions.",
          "minWords": 15
        },
        {
          "id": "hm-w2",
          "q": "Write a short talk between you and a friend about a party: five lines with at least two 'how much' or 'how many' questions.",
          "brief": "Five lines of dialogue about a party. At least two quantity questions, each with the right word for its noun, and short answers that fit.",
          "minWords": 20
        }
      ]
    }
  ],
  "a-lot-of-much-many-a-few": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on quantity words.",
        "uz": "Miqdor so'zlari bo'yicha olti savol."
      },
      "tasks": [
        {
          "id": "alf-c1",
          "q": "I have ___ friends in this city.",
          "options": [
            "a lot of",
            "much",
            "a little",
            "any"
          ],
          "answer": 0
        },
        {
          "id": "alf-c2",
          "q": "We don't have ___ time.",
          "options": [
            "many",
            "much",
            "a few",
            "a lot"
          ],
          "answer": 1
        },
        {
          "id": "alf-c3",
          "q": "There are ___ eggs in the fridge, three or four.",
          "options": [
            "a little",
            "much",
            "a few",
            "a lot"
          ],
          "answer": 2
        },
        {
          "id": "alf-c4",
          "q": "I want ___ milk in my tea, not a lot.",
          "options": [
            "a few",
            "many",
            "much",
            "a little"
          ],
          "answer": 3
        },
        {
          "id": "alf-c5",
          "q": "How ___ students are there in your group?",
          "options": [
            "much",
            "many",
            "a few",
            "a little"
          ],
          "answer": 1
        },
        {
          "id": "alf-c6",
          "q": "She drinks ___ coffee every day.",
          "options": [
            "a lot of",
            "many",
            "a few",
            "much"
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
        "en": "Type the right quantity word. Five tasks.",
        "uz": "To'g'ri miqdor so'zini yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "alf-g1",
          "q": "I don't drink ___ coffee.",
          "accept": [
            "much"
          ],
          "hint": "much / many"
        },
        {
          "id": "alf-g2",
          "q": "There are ___ books on the shelf, maybe four.",
          "accept": [
            "a few"
          ],
          "hint": "two words"
        },
        {
          "id": "alf-g3",
          "q": "Put ___ sugar in my tea, please. Not a lot.",
          "accept": [
            "a little"
          ],
          "hint": "two words"
        },
        {
          "id": "alf-g4",
          "q": "We have ___ homework today. Three pages!",
          "accept": [
            "a lot of"
          ],
          "hint": "three words"
        },
        {
          "id": "alf-g5",
          "q": "How ___ apples do you want?",
          "accept": [
            "many"
          ],
          "hint": "much / many"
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
          "id": "alf-o1",
          "q": "Build the sentence.",
          "words": [
            "a",
            "friends",
            "I",
            "of",
            "have",
            "lot"
          ],
          "accept": [
            "I have a lot of friends"
          ]
        },
        {
          "id": "alf-o2",
          "q": "Build the sentence.",
          "words": [
            "much",
            "We",
            "time",
            "have",
            "don't"
          ],
          "accept": [
            "We don't have much time"
          ]
        },
        {
          "id": "alf-o3",
          "q": "Build the sentence.",
          "words": [
            "few",
            "chairs",
            "There",
            "room",
            "a",
            "in",
            "the",
            "are"
          ],
          "accept": [
            "There are a few chairs in the room"
          ]
        },
        {
          "id": "alf-o4",
          "q": "Build the sentence.",
          "words": [
            "little",
            "want",
            "I",
            "sugar",
            "a"
          ],
          "accept": [
            "I want a little sugar"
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
          "id": "alf-f1",
          "q": "I have much friends.",
          "accept": [
            "I have a lot of friends"
          ],
          "hint": "positive sentence"
        },
        {
          "id": "alf-f2",
          "q": "We don't have many time.",
          "accept": [
            "We don't have much time",
            "We do not have much time"
          ],
          "hint": "much / many"
        },
        {
          "id": "alf-f3",
          "q": "There are a little eggs in the box.",
          "accept": [
            "There are a few eggs in the box"
          ],
          "hint": "a few / a little"
        },
        {
          "id": "alf-f4",
          "q": "Put a few milk in the cup.",
          "accept": [
            "Put a little milk in the cup"
          ],
          "hint": "a few / a little"
        },
        {
          "id": "alf-f5",
          "q": "I drink a lot coffee in the morning.",
          "accept": [
            "I drink a lot of coffee in the morning"
          ],
          "hint": "a lot of"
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
        "en": "Give each word the quantity phrase that fits.",
        "uz": "Har bir so'zga mos miqdor iborasini bering."
      },
      "tasks": [
        {
          "id": "alf-m1",
          "q": "Match the word to the phrase that fits it.",
          "pairs": [
            [
              "milk",
              "a little milk"
            ],
            [
              "eggs",
              "a few eggs"
            ],
            [
              "friends",
              "a lot of friends"
            ],
            [
              "time",
              "not much time"
            ],
            [
              "chairs",
              "not many chairs"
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
          "id": "alf-t1",
          "q": "Menda do'stlar ko'p.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I have a lot of friends.' Accept 'I have got a lot of friends' and 'I have lots of friends'. Reject 'many friends' here, because the sentence is positive."
        },
        {
          "id": "alf-t2",
          "q": "Bizda vaqt ko'p emas.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We don't have much time.' Accept 'We haven't got much time.' Must be 'much', not 'many', with 'time'."
        },
        {
          "id": "alf-t3",
          "q": "Muzlatgichda bir nechta tuxum bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'There are a few eggs in the fridge.' Must be 'a few' with the plural 'eggs', and the verb must be 'are'."
        },
        {
          "id": "alf-t4",
          "q": "Menga ozgina sut kerak.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I need a little milk.' Accept 'I want a little milk.' Must be 'a little', because milk is uncountable."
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
          "id": "alf-e1",
          "q": "What is the difference between 'a few' and 'a little'? Give one example of each.",
          "brief": "Looking for: 'a few' with countable plural nouns (a few books, a few eggs) and 'a little' with uncountable nouns (a little milk, a little time). One correct example of each.",
          "minWords": 10
        },
        {
          "id": "alf-e2",
          "q": "Why do we usually say \"a lot of\" in positive sentences and 'much' or 'many' in negatives and questions?",
          "brief": "Looking for: 'a lot of' is the natural choice in a positive sentence, while 'much' and 'many' sound natural mainly after 'not' and in questions. A correct example pair such as 'I have a lot of work' / 'I don't have much work' is a bonus.",
          "minWords": 10
        },
        {
          "id": "alf-e3",
          "q": "Which of these go with 'many' and which go with 'much': water, chairs, money, apples? Say why.",
          "brief": "Looking for: many chairs, many apples (countable plurals); much water, much money (uncountable). The reason must mention countable and uncountable.",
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
          "id": "alf-w1",
          "q": "Write four sentences about your week. Use 'a lot of', 'a few', 'a little' and 'much' once each.",
          "brief": "Four sentences about everyday life. Each quantity word used once and used correctly: 'a lot of' in a positive sentence, 'much' in a negative or question, 'a few' with a plural noun, 'a little' with an uncountable noun.",
          "minWords": 20
        },
        {
          "id": "alf-w2",
          "q": "Write five sentences about what is in your kitchen right now, using at least three different quantity words.",
          "brief": "Five sentences about food and things in a kitchen. At least three different quantity words from the lesson, each matched to the right kind of noun.",
          "minWords": 25
        }
      ]
    }
  ]
};

export default SETS;
