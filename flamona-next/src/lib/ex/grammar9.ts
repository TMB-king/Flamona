/* Practice for the grammar9 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "like-love-hate-ing": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on like, love, hate and -ing.",
        "uz": "Like, love, hate va -ing haqida olti savol."
      },
      "tasks": [
        {
          "id": "llh-c1",
          "q": "I love ___ books in the evening.",
          "options": [
            "reading",
            "read",
            "to reading",
            "reads"
          ],
          "answer": 0
        },
        {
          "id": "llh-c2",
          "q": "She hates ___ up early.",
          "options": [
            "get",
            "getting",
            "gets",
            "to getting"
          ],
          "answer": 1
        },
        {
          "id": "llh-c3",
          "q": "My brother ___ playing football.",
          "options": [
            "like",
            "likes",
            "liking",
            "is like"
          ],
          "answer": 1
        },
        {
          "id": "llh-c4",
          "q": "I don't mind ___ the dishes.",
          "options": [
            "wash",
            "to washing",
            "washing",
            "washes"
          ],
          "answer": 2
        },
        {
          "id": "llh-c5",
          "q": "My parents ___ cooking together.",
          "options": [
            "loves",
            "love",
            "loving",
            "are love"
          ],
          "answer": 1
        },
        {
          "id": "llh-c6",
          "q": "He doesn't like ___ in the rain.",
          "options": [
            "walk",
            "walks",
            "to walking",
            "walking"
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
        "en": "Write the -ing form or the right verb. Five tasks.",
        "uz": "-ing shaklini yoki to'g'ri fe'lni yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "llh-g1",
          "q": "I like ___ (swim) in summer.",
          "accept": [
            "swimming"
          ],
          "hint": "add -ing"
        },
        {
          "id": "llh-g2",
          "q": "She ___ (love) dancing.",
          "accept": [
            "loves"
          ],
          "hint": "add -s"
        },
        {
          "id": "llh-g3",
          "q": "My father hates ___ (wait) for the bus.",
          "accept": [
            "waiting"
          ],
          "hint": "add -ing"
        },
        {
          "id": "llh-g4",
          "q": "We don't ___ helping at home.",
          "accept": [
            "mind"
          ],
          "hint": "one word"
        },
        {
          "id": "llh-g5",
          "q": "He doesn't like ___ (cook).",
          "accept": [
            "cooking"
          ],
          "hint": "add -ing"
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
          "id": "llh-o1",
          "q": "Build the sentence.",
          "words": [
            "reading",
            "love",
            "I",
            "books"
          ],
          "accept": [
            "I love reading books"
          ]
        },
        {
          "id": "llh-o2",
          "q": "Build the sentence.",
          "words": [
            "early",
            "hates",
            "up",
            "getting",
            "He"
          ],
          "accept": [
            "He hates getting up early"
          ]
        },
        {
          "id": "llh-o3",
          "q": "Build the sentence.",
          "words": [
            "dishes",
            "mind",
            "the",
            "don't",
            "I",
            "washing"
          ],
          "accept": [
            "I don't mind washing the dishes",
            "I do not mind washing the dishes"
          ]
        },
        {
          "id": "llh-o4",
          "q": "Build the sentence.",
          "words": [
            "football",
            "likes",
            "My",
            "playing",
            "sister"
          ],
          "accept": [
            "My sister likes playing football"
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
          "id": "llh-f1",
          "q": "I love read books.",
          "accept": [
            "I love reading books"
          ],
          "hint": "add -ing"
        },
        {
          "id": "llh-f2",
          "q": "She like cooking.",
          "accept": [
            "She likes cooking"
          ],
          "hint": "add -s"
        },
        {
          "id": "llh-f3",
          "q": "He hates get up early.",
          "accept": [
            "He hates getting up early"
          ],
          "hint": "add -ing"
        },
        {
          "id": "llh-f4",
          "q": "I don't mind to wait.",
          "accept": [
            "I don't mind waiting",
            "I do not mind waiting"
          ],
          "hint": "-ing after mind"
        },
        {
          "id": "llh-f5",
          "q": "My mother love watching films.",
          "accept": [
            "My mother loves watching films"
          ],
          "hint": "he/she -s"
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
          "id": "llh-m1",
          "q": "Match the beginning to the ending.",
          "pairs": [
            [
              "I love",
              "swimming in the sea."
            ],
            [
              "He hates",
              "getting up early."
            ],
            [
              "My sister likes",
              "cooking for us."
            ],
            [
              "We don't mind",
              "walking to school."
            ],
            [
              "They love",
              "playing chess."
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
          "id": "llh-t1",
          "q": "Men kitob o'qishni yaxshi ko'raman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I love reading books.' Accept 'I like reading books.' The verb after love must carry -ing."
        },
        {
          "id": "llh-t2",
          "q": "U (o'g'il) erta turishni yoqtirmaydi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'He hates getting up early.' Accept 'He doesn't like getting up early.' The -ing form is the point."
        },
        {
          "id": "llh-t3",
          "q": "Singlim raqsga tushishni yaxshi ko'radi.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'My sister loves dancing.' Accept 'My little sister likes dancing.' Both the -s on the verb and the -ing must be right."
        },
        {
          "id": "llh-t4",
          "q": "Men idish yuvishga qarshi emasman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I don't mind washing the dishes.' Accept 'I don't mind doing the dishes.' Must be don't mind + -ing."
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
          "id": "llh-e1",
          "q": "What form of the verb comes after like, love and hate? Give one example.",
          "brief": "Looking for: the -ing form (I love reading, She hates waiting). One grammatical example with -ing must be there.",
          "minWords": 8
        },
        {
          "id": "llh-e2",
          "q": "Why do we say \"She likes reading\" and not \"She like reading\"?",
          "brief": "Looking for: he, she and it add -s to the verb in the Present Simple. Bonus if they note that the -ing verb never changes.",
          "minWords": 8
        },
        {
          "id": "llh-e3",
          "q": "What does \"I don't mind washing up\" mean? Explain and give one example of your own.",
          "brief": "Looking for: it means it is not a problem for me, I am happy enough to do it; it sits between like and hate. One correct example with don't mind + -ing.",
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
          "id": "llh-w1",
          "q": "Write four sentences about your free time, one each with love, like, hate and don't mind.",
          "brief": "Four sentences, each with a different verb from the four, and each followed by an -ing form. Check the -s ending where the subject is he, she or it.",
          "minWords": 16
        },
        {
          "id": "llh-w2",
          "q": "Write three sentences about your family: what your mother, your father and your friend like or hate doing.",
          "brief": "Three sentences with third person subjects, so likes, loves or hates with -s, each followed by an -ing verb.",
          "minWords": 15
        }
      ]
    }
  ],
  "object-pronouns": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on me, him, her, us and them.",
        "uz": "Me, him, her, us va them haqida olti savol."
      },
      "tasks": [
        {
          "id": "obj-c1",
          "q": "I know Ali. I see ___ every day.",
          "options": [
            "him",
            "he",
            "his",
            "he's"
          ],
          "answer": 0
        },
        {
          "id": "obj-c2",
          "q": "This is my sister. Do you know ___?",
          "options": [
            "she",
            "her",
            "hers",
            "she's"
          ],
          "answer": 1
        },
        {
          "id": "obj-c3",
          "q": "Come to school with ___.",
          "options": [
            "I",
            "me",
            "my",
            "mine"
          ],
          "answer": 1
        },
        {
          "id": "obj-c4",
          "q": "These flowers are for ___.",
          "options": [
            "hers",
            "she",
            "her",
            "they"
          ],
          "answer": 2
        },
        {
          "id": "obj-c5",
          "q": "We are here. Can you see ___?",
          "options": [
            "we",
            "us",
            "our",
            "ours"
          ],
          "answer": 1
        },
        {
          "id": "obj-c6",
          "q": "I like our neighbours. I often visit ___.",
          "options": [
            "their",
            "they",
            "theirs",
            "them"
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
        "en": "Write one pronoun. Five tasks.",
        "uz": "Bitta olmosh yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "obj-g1",
          "q": "I like Nilufar. I often call ___.",
          "accept": [
            "her"
          ],
          "hint": "one word"
        },
        {
          "id": "obj-g2",
          "q": "This book is for you. Take ___, please.",
          "accept": [
            "it"
          ],
          "hint": "one word"
        },
        {
          "id": "obj-g3",
          "q": "My brother is at home. I can help ___.",
          "accept": [
            "him"
          ],
          "hint": "he / him"
        },
        {
          "id": "obj-g4",
          "q": "We are late. Please wait for ___.",
          "accept": [
            "us"
          ],
          "hint": "after for"
        },
        {
          "id": "obj-g5",
          "q": "Our neighbours are kind. We visit ___ on Sundays.",
          "accept": [
            "them"
          ],
          "hint": "they / them"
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
          "id": "obj-o1",
          "q": "Build the sentence.",
          "words": [
            "me",
            "to",
            "Come",
            "school",
            "with"
          ],
          "accept": [
            "Come to school with me"
          ]
        },
        {
          "id": "obj-o2",
          "q": "Build the negative sentence.",
          "words": [
            "her",
            "don't",
            "I",
            "know"
          ],
          "accept": [
            "I don't know her",
            "I do not know her"
          ]
        },
        {
          "id": "obj-o3",
          "q": "Build the sentence.",
          "words": [
            "them",
            "every",
            "We",
            "see",
            "day"
          ],
          "accept": [
            "We see them every day"
          ]
        },
        {
          "id": "obj-o4",
          "q": "Build the sentence.",
          "words": [
            "for",
            "are",
            "These",
            "you",
            "flowers"
          ],
          "accept": [
            "These flowers are for you"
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
          "id": "obj-f1",
          "q": "I see he every day.",
          "accept": [
            "I see him every day"
          ],
          "hint": "he / him"
        },
        {
          "id": "obj-f2",
          "q": "Come with I.",
          "accept": [
            "Come with me"
          ],
          "hint": "after with"
        },
        {
          "id": "obj-f3",
          "q": "This present is for she.",
          "accept": [
            "This present is for her"
          ],
          "hint": "after for"
        },
        {
          "id": "obj-f4",
          "q": "Do you know they?",
          "accept": [
            "Do you know them"
          ],
          "hint": "they / them"
        },
        {
          "id": "obj-f5",
          "q": "Please help we.",
          "accept": [
            "Please help us"
          ],
          "hint": "we / us"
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
        "en": "Match each subject pronoun to its object form.",
        "uz": "Har bir ega olmoshini to'ldiruvchi shakliga ulang."
      },
      "tasks": [
        {
          "id": "obj-m1",
          "q": "Match the subject pronoun to the object pronoun.",
          "pairs": [
            [
              "I",
              "me"
            ],
            [
              "he",
              "him"
            ],
            [
              "she",
              "her"
            ],
            [
              "we",
              "us"
            ],
            [
              "they",
              "them"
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
          "id": "obj-t1",
          "q": "Men uni (qizni) har kuni ko'raman.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I see her every day.' The object form 'her' after the verb is the point; reject 'I see she'."
        },
        {
          "id": "obj-t2",
          "q": "Men bilan yuring.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'Come with me.' Accept 'Please come with me.' After 'with' the pronoun must be 'me', not 'I'."
        },
        {
          "id": "obj-t3",
          "q": "Bu gullar sizlar uchun.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'These flowers are for you.' The word 'you' is the same as subject and object, so the article and 'for' matter here."
        },
        {
          "id": "obj-t4",
          "q": "Biz ularni yaxshi bilamiz.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'We know them well.' Subject 'we' and object 'them' must both be right; reject 'Us know they'."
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
          "id": "obj-e1",
          "q": "What is the difference between 'he' and 'him'? Give one example of each.",
          "brief": "Looking for: 'he' does the action and stands before the verb; 'him' receives the action and stands after the verb. Two grammatical examples.",
          "minWords": 10
        },
        {
          "id": "obj-e2",
          "q": "Which form of the pronoun comes after words like with, for and to? Give one example.",
          "brief": "Looking for: the object form (with me, for her, to them). One correct example phrase or sentence.",
          "minWords": 8
        },
        {
          "id": "obj-e3",
          "q": "Change \"I help my sister.\" so that 'my sister' becomes a pronoun, and say which one you used.",
          "brief": "Expected 'I help her.' plus naming 'her' as the object pronoun for a female person. Both parts must be there.",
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
          "id": "obj-w1",
          "q": "Write four sentences about your friends and family, using him, her, us and them, one in each sentence.",
          "brief": "Four sentences, each with a different object pronoun from the four, each standing after a verb or a preposition. Check that no subject form is used in an object place.",
          "minWords": 16
        },
        {
          "id": "obj-w2",
          "q": "Write three sentences with a preposition and an object pronoun, for example with me, for her, to them.",
          "brief": "Three sentences, each with a preposition followed by an object pronoun. The three pronouns must be different from each other.",
          "minWords": 14
        }
      ]
    }
  ],
  "countable-and-uncountable-nouns": [
    {
      "kind": "choice",
      "title": {
        "en": "Choose the answer",
        "uz": "Javobni tanlang"
      },
      "sub": {
        "en": "Six questions on countable and uncountable nouns.",
        "uz": "Sanaladigan va sanalmaydigan otlar haqida olti savol."
      },
      "tasks": [
        {
          "id": "cu-c1",
          "q": "There ___ some milk in the fridge.",
          "options": [
            "are",
            "is",
            "be",
            "am"
          ],
          "answer": 1
        },
        {
          "id": "cu-c2",
          "q": "I would like a ___ of water.",
          "options": [
            "piece",
            "bottle",
            "slice",
            "kilo"
          ],
          "answer": 1
        },
        {
          "id": "cu-c3",
          "q": "Can I have a ___ of bread?",
          "options": [
            "bottle",
            "slice",
            "cup",
            "glass"
          ],
          "answer": 1
        },
        {
          "id": "cu-c4",
          "q": "My father gave me some good ___.",
          "options": [
            "advices",
            "advice",
            "an advice",
            "advice's"
          ],
          "answer": 1
        },
        {
          "id": "cu-c5",
          "q": "How ___ money do you have?",
          "options": [
            "many",
            "much",
            "a lot",
            "some"
          ],
          "answer": 1
        },
        {
          "id": "cu-c6",
          "q": "There ___ three apples on the table.",
          "options": [
            "are",
            "is",
            "be",
            "was"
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
        "en": "Write one word. Five tasks.",
        "uz": "Bitta so'z yozing. Besh topshiriq."
      },
      "tasks": [
        {
          "id": "cu-g1",
          "q": "There ___ a lot of rice in the bag.",
          "accept": [
            "is"
          ],
          "hint": "is / are"
        },
        {
          "id": "cu-g2",
          "q": "There ___ two chairs in the room.",
          "accept": [
            "are"
          ],
          "hint": "is / are"
        },
        {
          "id": "cu-g3",
          "q": "I would like a ___ of tea, please.",
          "accept": [
            "cup",
            "glass"
          ],
          "hint": "one word"
        },
        {
          "id": "cu-g4",
          "q": "My teacher gave me good ___ about my studies.",
          "accept": [
            "advice"
          ],
          "hint": "no plural"
        },
        {
          "id": "cu-g5",
          "q": "We need three ___ of bread for the sandwiches.",
          "accept": [
            "slices",
            "pieces"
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
          "id": "cu-o1",
          "q": "Build the sentence.",
          "words": [
            "fridge",
            "the",
            "is",
            "There",
            "in",
            "milk"
          ],
          "accept": [
            "There is milk in the fridge"
          ]
        },
        {
          "id": "cu-o2",
          "q": "Build the sentence.",
          "words": [
            "of",
            "water",
            "I",
            "bottle",
            "need",
            "a"
          ],
          "accept": [
            "I need a bottle of water"
          ]
        },
        {
          "id": "cu-o3",
          "q": "Build the question.",
          "words": [
            "much",
            "How",
            "do",
            "money",
            "have",
            "you"
          ],
          "accept": [
            "How much money do you have"
          ]
        },
        {
          "id": "cu-o4",
          "q": "Build the sentence.",
          "words": [
            "are",
            "apples",
            "There",
            "table",
            "the",
            "on",
            "two"
          ],
          "accept": [
            "There are two apples on the table"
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
          "id": "cu-f1",
          "q": "There are some milk in the fridge.",
          "accept": [
            "There is some milk in the fridge"
          ],
          "hint": "is / are"
        },
        {
          "id": "cu-f2",
          "q": "She gave me some advices.",
          "accept": [
            "She gave me some advice"
          ],
          "hint": "no plural"
        },
        {
          "id": "cu-f3",
          "q": "How many money do you have?",
          "accept": [
            "How much money do you have"
          ],
          "hint": "much / many"
        },
        {
          "id": "cu-f4",
          "q": "I would like a bread, please.",
          "uz": "Non sanalmaydigan ot.",
          "accept": [
            "I would like some bread please"
          ],
          "hint": "add some"
        },
        {
          "id": "cu-f5",
          "q": "There is three apples on the table.",
          "accept": [
            "There are three apples on the table"
          ],
          "hint": "is / are"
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
        "en": "Match each word to the way we count it.",
        "uz": "Har bir so'zni uni sanash usuliga ulang."
      },
      "tasks": [
        {
          "id": "cu-m1",
          "q": "Match the word to the phrase we use to count it.",
          "pairs": [
            [
              "water",
              "a bottle of water"
            ],
            [
              "bread",
              "a slice of bread"
            ],
            [
              "tea",
              "a cup of tea"
            ],
            [
              "rice",
              "a kilo of rice"
            ],
            [
              "paper",
              "a piece of paper"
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
          "id": "cu-t1",
          "q": "Muzlatgichda sut bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'There is some milk in the fridge.' Accept 'There is milk in the fridge.' Must be 'is', because milk is uncountable."
        },
        {
          "id": "cu-t2",
          "q": "Menga bir shisha suv kerak.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'I need a bottle of water.' Accept 'I want a bottle of water.' Reject 'a water' or 'two waters'."
        },
        {
          "id": "cu-t3",
          "q": "Sizda qancha pul bor?",
          "uz": "Bitta savol.",
          "brief": "Expected: 'How much money do you have?' Must be 'much', not 'many', and money must stay singular."
        },
        {
          "id": "cu-t4",
          "q": "Stolda uchta olma bor.",
          "uz": "Bitta gap.",
          "brief": "Expected: 'There are three apples on the table.' Both the plural -s and 'are' must be there."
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
          "id": "cu-e1",
          "q": "What is the difference between a countable and an uncountable noun? Give one example of each.",
          "brief": "Looking for: countable nouns can be one, two, three and take a plural -s (apple, chair); uncountable nouns have no plural and take 'is' (water, bread, money). One example of each.",
          "minWords": 10
        },
        {
          "id": "cu-e2",
          "q": "Why do we say \"much money\" and not \"many money\"?",
          "brief": "Looking for: money is uncountable, and 'much' goes with uncountable nouns while 'many' goes with countable plural nouns. Bonus for a second example such as 'many apples'.",
          "minWords": 8
        },
        {
          "id": "cu-e3",
          "q": "How can we count things like water, bread or paper? Give two examples.",
          "brief": "Looking for: we add a container or unit word plus 'of' (a bottle of water, a slice of bread, a piece of paper, a kilo of rice). At least two correct examples.",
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
          "id": "cu-w1",
          "q": "Write four sentences about what is in your kitchen: two with countable nouns and two with uncountable nouns.",
          "brief": "Four sentences. Countable ones use plural -s with 'are' or a number; uncountable ones use 'is' with no plural. Check that no uncountable noun gets an -s or 'a'.",
          "minWords": 16
        },
        {
          "id": "cu-w2",
          "q": "Write a shopping list in three sentences, using a bottle of, a kilo of and a piece of.",
          "brief": "Three sentences, each using one of the three phrases with a sensible noun (a bottle of water, a kilo of rice, a piece of cheese). The noun after 'of' must be uncountable and singular.",
          "minWords": 14
        }
      ]
    }
  ]
};

export default SETS;
