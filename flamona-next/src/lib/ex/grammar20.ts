/* Practice for the grammar20 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "something-anything-nothing": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on some-, any-, no- and every-.", "uz": "some-, any-, no- va every- bo'yicha olti savol." },
      "tasks": [
        { "id": "sat-c1", "q": "I have ___ for you. It is a small gift.", "options": ["something", "anything", "anywhere", "anyone"], "answer": 0 },
        { "id": "sat-c2", "q": "I didn't buy ___ at the bazaar.", "options": ["something", "anything", "someone", "somewhere"], "answer": 1 },
        { "id": "sat-c3", "q": "___ is at the door.", "options": ["Someone", "Anywhere", "Anything", "Nowhere"], "answer": 0 },
        { "id": "sat-c4", "q": "The fridge is empty. There is ___ in it.", "options": ["something", "anyone", "nothing", "somewhere"], "answer": 2 },
        { "id": "sat-c5", "q": "Everybody ___ here today.", "options": ["are", "is", "were", "be"], "answer": 1 },
        { "id": "sat-c6", "q": "Which is correct?", "options": ["I don't know nothing.", "I don't know anything.", "I don't know something.", "I know not anything."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "sat-g1", "q": "I bought ___ at the bazaar. It is a small gift.", "accept": ["something"], "hint": "one word" },
        { "id": "sat-g2", "q": "It is a secret. I didn't tell ___.", "accept": ["anyone", "anybody"], "hint": "one word" },
        { "id": "sat-g3", "q": "There is ___ in the fridge. It is empty.", "accept": ["nothing"], "hint": "one word" },
        { "id": "sat-g4", "q": "Everyone ___ at home today.", "accept": ["is"], "hint": "one word" },
        { "id": "sat-g5", "q": "Did you see ___ in the street?", "accept": ["anyone", "anybody", "anything"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "sat-o1", "q": "Build the sentence.", "words": ["something", "have", "you", "I", "for"], "accept": ["I have something for you"] },
        { "id": "sat-o2", "q": "Build the sentence.", "words": ["fridge", "nothing", "is", "the", "There", "in"], "accept": ["There is nothing in the fridge"] },
        { "id": "sat-o3", "q": "Build the question.", "words": ["anyone", "you", "Did", "school", "see", "at"], "accept": ["Did you see anyone at school"] },
        { "id": "sat-o4", "q": "Build the sentence.", "words": ["home", "Everyone", "today", "at", "is"], "accept": ["Everyone is at home today"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "sat-f1", "q": "I don't need nothing.", "accept": ["I don't need anything", "I do not need anything", "I need nothing"], "hint": "one negative only" },
        { "id": "sat-f2", "q": "I have anything for you.", "accept": ["I have something for you"], "hint": "positive sentence → some-" },
        { "id": "sat-f3", "q": "Everybody are here.", "accept": ["Everybody is here"], "hint": "singular verb" },
        { "id": "sat-f4", "q": "I want to eat some thing.", "accept": ["I want to eat something"], "hint": "one word, not two" },
        { "id": "sat-f5", "q": "I didn't see nobody in the street.", "accept": ["I didn't see anybody in the street", "I did not see anybody in the street", "I didn't see anyone in the street", "I did not see anyone in the street", "I saw nobody in the street", "I saw no one in the street"], "hint": "didn't + any-" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each part to what it means.", "uz": "Har bir qismni ma'nosiga ulang." },
      "tasks": [
        {
          "id": "sat-m1",
          "q": "What does each part tell you?",
          "pairs": [
            ["-thing", "a thing"],
            ["-one / -body", "a person"],
            ["-where", "a place"],
            ["some-", "positive sentences"],
            ["any-", "negatives and questions"]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": { "en": "Translate", "uz": "Tarjima qiling" },
      "sub": { "en": "Write it in English. Flamona reads your answer.", "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "sat-t1", "q": "Sizga biror narsam bor.", "uz": "Bitta gap.", "brief": "Expected: 'I have something for you.' Positive sentence, so something as one word, not anything and not some thing." },
        { "id": "sat-t2", "q": "Men bozordan hech narsa sotib olmadim.", "uz": "Bitta gap.", "brief": "Expected: 'I didn't buy anything at the bazaar.' Accept did not buy. Must be anything after didn't, not nothing. Accept market for bazaar." },
        { "id": "sat-t3", "q": "Ko'chada kimnidir ko'rdingizmi?", "uz": "Bitta savol.", "brief": "Expected: 'Did you see anyone in the street?' Question, so anyone or anybody, and the plain verb see after Did." },
        { "id": "sat-t4", "q": "Muzlatgichda hech narsa yo'q.", "uz": "Bitta gap.", "brief": "Expected: 'There is nothing in the fridge.' Accept 'There isn't anything in the fridge.' Only one negative, and the verb is is, not are." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "sat-e1", "q": "When do you use 'something' and when do you use 'anything'? Give one example of each.", "brief": "Looking for: some- in positive sentences, any- in negatives and questions. Two examples such as I have something for you and I don't have anything.", "minWords": 10 },
        { "id": "sat-e2", "q": "Why is \"I don't need nothing\" wrong? Correct it and explain.", "brief": "Looking for: nothing is already negative, so a second not is one negative too many. The corrected sentence 'I don't need anything' or 'I need nothing' should appear.", "minWords": 10 },
        { "id": "sat-e3", "q": "Why do we say \"Everyone is here\" and not \"Everyone are here\"? Give one more example.", "brief": "Looking for: everyone, nobody, something count as one word, so the verb is singular: is, was, has. One more example such as Nothing is easy.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "sat-w1", "q": "Write four sentences about your bag and your fridge. Use something, anything, nothing and everything once each.", "brief": "Four sentences, each with a different word from something, anything, nothing, everything. Check some- in the positive, any- after don't or didn't, only one negative with nothing, and a singular verb.", "minWords": 16 },
        { "id": "sat-w2", "q": "Write a short note about a day at school: who you saw, what you bought, and what you told nobody about.", "brief": "At least four sentences using someone or anyone, something or anything, and nobody or no one. Check the words are written as one word (only no one is two), and that no sentence has two negatives.", "minWords": 20 }
      ]
    }
  ],
  "quantifiers-a-little-a-few-too-much": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on a few, a little, too much and enough.", "uz": "a few, a little, too much va enough bo'yicha olti savol." },
      "tasks": [
        { "id": "qlf-c1", "q": "I have ___ friends in Samarkand.", "options": ["a little", "a few", "much", "too much"], "answer": 1 },
        { "id": "qlf-c2", "q": "Put ___ sugar in the tea.", "options": ["a few", "a little", "many", "too many"], "answer": 1 },
        { "id": "qlf-c3", "q": "There are ___ cars in the street today.", "options": ["too much", "too many", "a little", "much"], "answer": 1 },
        { "id": "qlf-c4", "q": "There is ___ salt in the soup. I can't eat it.", "options": ["too many", "too much", "a few", "few of"], "answer": 1 },
        { "id": "qlf-c5", "q": "Which noun is uncountable?", "options": ["apple", "minute", "bread", "friend"], "answer": 2 },
        { "id": "qlf-c6", "q": "Which is correct?", "options": ["I have money enough.", "I have enough money.", "I have enough of money.", "I have a few money."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "qlf-g1", "q": "I bought a ___ apples at the bazaar.", "accept": ["few"], "hint": "one word" },
        { "id": "qlf-g2", "q": "Give me a ___ water, please.", "accept": ["little"], "hint": "one word" },
        { "id": "qlf-g3", "q": "There is too ___ noise here. I can't study.", "accept": ["much"], "hint": "one word" },
        { "id": "qlf-g4", "q": "There are too ___ people on the bus.", "accept": ["many"], "hint": "one word" },
        { "id": "qlf-g5", "q": "We don't have ___ time. Hurry up!", "accept": ["enough"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "qlf-o1", "q": "Build the sentence.", "words": ["friends", "few", "I", "in", "have", "a", "Tashkent"], "accept": ["I have a few friends in Tashkent"] },
        { "id": "qlf-o2", "q": "Build the sentence.", "words": ["sugar", "a", "Put", "tea", "in", "little", "the"], "accept": ["Put a little sugar in the tea"] },
        { "id": "qlf-o3", "q": "Build the sentence.", "words": ["many", "cars", "There", "today", "too", "are"], "accept": ["There are too many cars today"] },
        { "id": "qlf-o4", "q": "Build the sentence.", "words": ["chairs", "have", "enough", "We", "everyone", "for"], "accept": ["We have enough chairs for everyone"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "qlf-f1", "q": "I have a little friends in Samarkand.", "accept": ["I have a few friends in Samarkand"], "hint": "friends are countable" },
        { "id": "qlf-f2", "q": "Put a few sugar in my tea.", "accept": ["Put a little sugar in my tea"], "hint": "sugar is uncountable" },
        { "id": "qlf-f3", "q": "There are too much cars today.", "accept": ["There are too many cars today"], "hint": "cars are countable" },
        { "id": "qlf-f4", "q": "I have money enough for the bus.", "accept": ["I have enough money for the bus"], "hint": "enough comes before the noun" },
        { "id": "qlf-f5", "q": "She has too much friends.", "accept": ["She has too many friends"], "hint": "countable → too many" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each word with the nouns it goes with.", "uz": "Har bir so'zni u bilan keladigan otlarga ulang." },
      "tasks": [
        {
          "id": "qlf-m1",
          "q": "What does each word go with?",
          "pairs": [
            ["a few", "countable: a few apples"],
            ["a little", "uncountable: a little sugar"],
            ["too many", "countable, and it is a problem: too many cars"],
            ["too much", "uncountable, and it is a problem: too much salt"],
            ["not enough", "less than we need: not enough time"]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": { "en": "Translate", "uz": "Tarjima qiling" },
      "sub": { "en": "Write it in English. Flamona reads your answer.", "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "qlf-t1", "q": "Toshkentda bir nechta do'stim bor.", "uz": "Bitta gap.", "brief": "Expected: 'I have a few friends in Tashkent.' Friends are countable, so a few with the a, not a little." },
        { "id": "qlf-t2", "q": "Choyga ozgina shakar soling.", "uz": "Bitta gap.", "brief": "Expected: 'Put a little sugar in the tea.' Sugar is uncountable, so a little, and no -s on sugar." },
        { "id": "qlf-t3", "q": "Bugun ko'chada juda ko'p mashina bor.", "uz": "Bitta gap.", "brief": "Expected: 'There are too many cars in the street today.' Cars are countable, so too many with are, not too much." },
        { "id": "qlf-t4", "q": "Bizda yetarlicha vaqt yo'q.", "uz": "Bitta gap.", "brief": "Expected: 'We don't have enough time.' Accept do not have. Enough must come before the noun time." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "qlf-e1", "q": "What is the first question you ask before you choose 'a few' or 'a little'? Give one example of each.", "brief": "Looking for: can I count it? A few for countable nouns, a little for uncountable ones. Two examples such as a few apples and a little tea.", "minWords": 10 },
        { "id": "qlf-e2", "q": "Why is \"There are too much cars\" wrong? Correct it and explain.", "brief": "Looking for: cars are countable, so too many, not too much. The corrected sentence 'There are too many cars' should appear.", "minWords": 8 },
        { "id": "qlf-e3", "q": "Where does 'enough' go in a sentence, and what does 'not enough' mean? Give one example.", "brief": "Looking for: enough goes before the noun, not after it, and not enough means less than we need. Example such as We don't have enough time.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "qlf-w1", "q": "Write four sentences about your kitchen: use a few, a little, too much and enough once each.", "brief": "Four sentences, one for each of a few, a little, too much and enough. Check a few and a little with the a, countable nouns with a few, uncountable nouns like tea, sugar or bread with a little, and enough before the noun.", "minWords": 16 },
        { "id": "qlf-w2", "q": "Write a short note about your day: too many things, too much of something, and one thing you have a few of.", "brief": "At least four sentences with at least three different quantifiers from a few, a little, too many, too much, enough, not enough. Check too many with countable nouns and too much with uncountable ones such as time, noise or homework.", "minWords": 20 }
      ]
    }
  ],
  "possessive-pronouns-and-whose": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on mine, yours, hers and whose.", "uz": "mine, yours, hers va whose bo'yicha olti savol." },
      "tasks": [
        { "id": "ppw-c1", "q": "This is ___ book.", "options": ["mine", "my", "me", "I"], "answer": 1 },
        { "id": "ppw-c2", "q": "This book is ___.", "options": ["my", "mine", "me", "I"], "answer": 1 },
        { "id": "ppw-c3", "q": "The blue bag is ___.", "options": ["her", "hers", "she", "her's"], "answer": 1 },
        { "id": "ppw-c4", "q": "___ phone is this?", "options": ["Who", "Whose", "Who's", "Whom"], "answer": 1 },
        { "id": "ppw-c5", "q": "The keys are ___.", "options": ["their", "theirs", "them", "their's"], "answer": 1 },
        { "id": "ppw-c6", "q": "Which is written correctly?", "options": ["your's", "her's", "ours", "our's"], "answer": 2 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppw-g1", "q": "This jacket is not yours. It is ___. (I)", "accept": ["mine"], "hint": "one word" },
        { "id": "ppw-g2", "q": "The pen is not his. It is ___. (she)", "accept": ["hers"], "hint": "one word" },
        { "id": "ppw-g3", "q": "___ bag is this? — It is Aziz's.", "accept": ["Whose"], "hint": "question word" },
        { "id": "ppw-g4", "q": "That house is ___. We bought it last year. (we)", "accept": ["ours"], "hint": "one word" },
        { "id": "ppw-g5", "q": "My car is old. ___ is new. (they)", "accept": ["Theirs"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "ppw-o1", "q": "Build the sentence.", "words": ["mine", "This", "is", "book"], "accept": ["This book is mine"] },
        { "id": "ppw-o2", "q": "Build the question.", "words": ["bag", "this", "Whose", "is"], "accept": ["Whose bag is this"] },
        { "id": "ppw-o3", "q": "Build the sentence.", "words": ["car", "theirs", "The", "is", "red"], "accept": ["The red car is theirs"] },
        { "id": "ppw-o4", "q": "Build the question.", "words": ["yours", "phone", "Is", "this"], "accept": ["Is this phone yours"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppw-f1", "q": "This is mine book.", "accept": ["This is my book"], "hint": "before a noun use my" },
        { "id": "ppw-f2", "q": "The pen is her.", "accept": ["The pen is hers"], "hint": "standing alone → hers" },
        { "id": "ppw-f3", "q": "Who's bag is this?", "accept": ["Whose bag is this"], "hint": "the owner word" },
        { "id": "ppw-f4", "q": "That house is our's.", "accept": ["That house is ours"], "hint": "no apostrophe" },
        { "id": "ppw-f5", "q": "The jacket on the chair is your.", "accept": ["The jacket on the chair is yours"], "hint": "standing alone → yours" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each phrase with the word that stands alone.", "uz": "Har bir iborani yolg'iz turadigan so'ziga ulang." },
      "tasks": [
        {
          "id": "ppw-m1",
          "q": "Which word says the same thing alone?",
          "pairs": [
            ["my book", "mine"],
            ["your bag", "yours"],
            ["her pen", "hers"],
            ["our house", "ours"],
            ["their car", "theirs"]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": { "en": "Translate", "uz": "Tarjima qiling" },
      "sub": { "en": "Write it in English. Flamona reads your answer.", "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ppw-t1", "q": "Bu kitob meniki.", "uz": "Bitta gap.", "brief": "Expected: 'This book is mine.' Mine stands alone, so no noun after it and never mine book." },
        { "id": "ppw-t2", "q": "Bu kimning sumkasi?", "uz": "Bitta savol.", "brief": "Expected: 'Whose bag is this?' Must be Whose, not Who's, and the noun bag comes straight after Whose." },
        { "id": "ppw-t3", "q": "Ruchka uniki (qizniki), uniki (o'g'ilniki) emas.", "uz": "Bitta gap.", "brief": "Expected: 'The pen is hers, not his.' Hers with -s and no apostrophe; his stays the same alone." },
        { "id": "ppw-t4", "q": "Bu telefon sizniki mi?", "uz": "Bitta savol.", "brief": "Expected: 'Is this phone yours?' Yours standing alone with -s and no apostrophe. Accept 'Is this your phone?' as a second good answer." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ppw-e1", "q": "What is the difference between 'my' and 'mine'? Give one example of each.", "brief": "Looking for: my comes before a noun, mine stands alone with nothing after it. Two examples such as This is my book and This book is mine.", "minWords": 10 },
        { "id": "ppw-e2", "q": "What does 'whose' ask about, and how is it different from 'who's'? Give one example.", "brief": "Looking for: whose asks about the owner, who's is short for who is. Example such as Whose bag is this? next to Who's at the door?", "minWords": 10 },
        { "id": "ppw-e3", "q": "Why is \"That house is our's\" wrong? Correct it and explain.", "brief": "Looking for: possessive pronouns take no apostrophe. The corrected sentence 'That house is ours' should appear, and words like yours, hers, theirs may be named too.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "ppw-w1", "q": "Look around your room. Write four sentences about who things belong to. Use mine, yours, hers and theirs once each.", "brief": "Four sentences, one for each of mine, yours, hers and theirs, all standing alone with no noun after them and no apostrophe.", "minWords": 14 },
        { "id": "ppw-w2", "q": "Write a short talk in your classroom: three Whose questions about a bag, a pen and a phone, with an answer to each.", "brief": "Three questions starting with Whose plus a noun, and three answers using a possessive pronoun such as mine, hers, theirs, or a name with 's. Check Whose, not Who's, and no apostrophe in ours, yours, hers, theirs.", "minWords": 20 }
      ]
    }
  ],
  "reflexive-pronouns-and-each-other": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on -self words and each other.", "uz": "-self so'zlari va each other bo'yicha olti savol." },
      "tasks": [
        { "id": "rfx-c1", "q": "I made this cake ___.", "options": ["me", "myself", "mine", "my"], "answer": 1 },
        { "id": "rfx-c2", "q": "He looked at ___ in the mirror.", "options": ["hisself", "himself", "his", "him"], "answer": 1 },
        { "id": "rfx-c3", "q": "We enjoyed ___ at the party.", "options": ["ourself", "ourselves", "us", "our"], "answer": 1 },
        { "id": "rfx-c4", "q": "Ali and Zafar help ___ every day.", "options": ["themself", "each other", "himself", "yourselves"], "answer": 1 },
        { "id": "rfx-c5", "q": "Children, be careful! Don't hurt ___.", "options": ["yourself", "yourselves", "themselves", "ourselves"], "answer": 1 },
        { "id": "rfx-c6", "q": "The door closed by ___.", "options": ["himself", "itself", "themselves", "herself"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write the missing word. Five tasks.", "uz": "Yetishmayotgan so'zni yozing. Besh topshiriq." },
      "tasks": [
        { "id": "rfx-g1", "q": "I cut ___ with a knife.", "accept": ["myself"], "hint": "one word" },
        { "id": "rfx-g2", "q": "She taught ___ English at home.", "accept": ["herself"], "hint": "one word" },
        { "id": "rfx-g3", "q": "They painted the room ___.", "accept": ["themselves"], "hint": "one word" },
        { "id": "rfx-g4", "q": "Ali and Nodira write to ___ every week.", "accept": ["each other", "one another"], "hint": "two words" },
        { "id": "rfx-g5", "q": "I live ___ myself in a small room.", "accept": ["by"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "rfx-o1", "q": "Build the sentence.", "words": ["cake", "myself", "I", "this", "made"], "accept": ["I made this cake myself"] },
        { "id": "rfx-o2", "q": "Build the sentence.", "words": ["English", "taught", "She", "herself"], "accept": ["She taught herself English"] },
        { "id": "rfx-o3", "q": "Build the sentence.", "words": ["ourselves", "We", "by", "live"], "accept": ["We live by ourselves"] },
        { "id": "rfx-o4", "q": "Build the sentence.", "words": ["other", "help", "They", "day", "each", "every"], "accept": ["They help each other every day"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "rfx-f1", "q": "He washed hisself.", "accept": ["He washed himself"], "hint": "the word is himself" },
        { "id": "rfx-f2", "q": "They know themself.", "accept": ["They know themselves"], "hint": "more than one → -selves" },
        { "id": "rfx-f3", "q": "They help each others.", "accept": ["They help each other"], "hint": "each other takes no -s" },
        { "id": "rfx-f4", "q": "I did it by my self.", "accept": ["I did it by myself"], "hint": "one word" },
        { "id": "rfx-f5", "q": "We enjoyed ourself at the party.", "accept": ["We enjoyed ourselves at the party"], "hint": "we → -selves" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each subject with its -self word.", "uz": "Har bir egani o'zining -self so'ziga ulang." },
      "tasks": [
        {
          "id": "rfx-m1",
          "q": "Which -self word goes with each subject?",
          "pairs": [
            ["I", "myself"],
            ["she", "herself"],
            ["it", "itself"],
            ["we", "ourselves"],
            ["they", "themselves"]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": { "en": "Translate", "uz": "Tarjima qiling" },
      "sub": { "en": "Write it in English. Flamona reads your answer.", "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "rfx-t1", "q": "Bu tortni o'zim tayyorladim.", "uz": "Bitta gap.", "brief": "Expected: 'I made this cake myself.' Past Simple made and myself as one word, not my self." },
        { "id": "rfx-t2", "q": "U (qiz) ingliz tilini o'zi o'rgandi.", "uz": "Bitta gap.", "brief": "Expected: 'She taught herself English.' Herself for she, and the object English comes after herself." },
        { "id": "rfx-t3", "q": "Men kichkina xonada yolg'iz yashayman.", "uz": "Bitta gap.", "brief": "Expected: 'I live by myself in a small room.' By myself means alone. Accept 'I live alone in a small room.'" },
        { "id": "rfx-t4", "q": "Ular har kuni bir-biriga yordam berishadi.", "uz": "Bitta gap.", "brief": "Expected: 'They help each other every day.' Each other is two words with no -s, not themselves." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "rfx-e1", "q": "When do you use a -self word? Give one example.", "brief": "Looking for: when the subject and the object are the same person, the object takes a -self word. Example such as I cut myself with a knife.", "minWords": 8 },
        { "id": "rfx-e2", "q": "What is the difference between 'themselves' and 'each other'? Give one example of each.", "brief": "Looking for: themselves points back to the same people, each other goes from one person to the other. Two examples such as They painted the room themselves and Ali and Zafar help each other.", "minWords": 12 },
        { "id": "rfx-e3", "q": "When do you say 'yourself' and when 'yourselves'? What does 'by myself' mean?", "brief": "Looking for: yourself for one person, yourselves for two or more, and by myself means alone, with no help. One example such as Children, help yourselves.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "rfx-w1", "q": "Write four sentences about things you and your family do with no help. Use myself, herself, ourselves and themselves once each.", "brief": "Four sentences, one for each of myself, herself, ourselves and themselves, each written as one word and matching its subject. Check -self for one person and -selves for more than one.", "minWords": 16 },
        { "id": "rfx-w2", "q": "Write a short note about two friends at school: three things they do to each other, and one thing each of them does by himself or herself.", "brief": "At least four sentences with each other used at least twice (two words, no -s) and at least one by himself, by herself or by themselves. Check himself, not hisself, and themselves, not theirselves.", "minWords": 20 }
      ]
    }
  ],
  "articles-the-and-zero-article": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on the and no article.", "uz": "the va artiklsiz holat bo'yicha olti savol." },
      "tasks": [
        { "id": "a2art-c1", "q": "___ sun is very hot today.", "options": ["A", "The", "An", "One"], "answer": 1 },
        { "id": "a2art-c2", "q": "Which is correct?", "options": ["I like the tea.", "I like tea.", "I like a tea.", "I like teas."], "answer": 1 },
        { "id": "a2art-c3", "q": "Which is correct?", "options": ["We live in the Tashkent.", "We live in Tashkent.", "We live in a Tashkent.", "We live in an Tashkent."], "answer": 1 },
        { "id": "a2art-c4", "q": "I speak ___ at school.", "options": ["the English", "English", "a English", "an English"], "answer": 1 },
        { "id": "a2art-c5", "q": "Let's go to ___ bazaar in our street.", "options": ["a", "the", "an", "one"], "answer": 1 },
        { "id": "a2art-c6", "q": "Which sentence is wrong?", "options": ["Books are cheap here.", "Breakfast is at eight.", "The moon is bright.", "I live in the Samarkand."], "answer": 3 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write the missing article. Five tasks.", "uz": "Yetishmayotgan artiklni yozing. Besh topshiriq." },
      "tasks": [
        { "id": "a2art-g1", "q": "___ moon is beautiful tonight.", "accept": ["The"], "hint": "one word" },
        { "id": "a2art-g2", "q": "I bought ___ new phone yesterday.", "accept": ["a"], "hint": "one word" },
        { "id": "a2art-g3", "q": "I bought a book. ___ book is about Samarkand.", "accept": ["The"], "hint": "one word" },
        { "id": "a2art-g4", "q": "We climbed ___ Tian Shan mountains.", "accept": ["the", "The"], "hint": "one word" },
        { "id": "a2art-g5", "q": "___ sky is grey today.", "accept": ["The"], "hint": "one word" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "a2art-o1", "q": "Build the sentence.", "words": ["hot", "sun", "The", "today", "is", "very"], "accept": ["The sun is very hot today"] },
        { "id": "a2art-o2", "q": "Build the sentence.", "words": ["tea", "I", "green", "like"], "accept": ["I like green tea"] },
        { "id": "a2art-o3", "q": "Build the sentence.", "words": ["bazaar", "to", "We", "the", "went"], "accept": ["We went to the bazaar"] },
        { "id": "a2art-o4", "q": "Build the sentence.", "words": ["eight", "is", "Breakfast", "morning", "at", "every"], "accept": ["Breakfast is at eight every morning"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "a2art-f1", "q": "I like the tea.", "accept": ["I like tea"], "hint": "in general → no article" },
        { "id": "a2art-f2", "q": "I speak the English at school.", "accept": ["I speak English at school"], "hint": "languages take no the" },
        { "id": "a2art-f3", "q": "We live in the Tashkent.", "accept": ["We live in Tashkent"], "hint": "city names take no the" },
        { "id": "a2art-f4", "q": "Sun is very hot today.", "accept": ["The sun is very hot today"], "hint": "there is only one sun" },
        { "id": "a2art-f5", "q": "The breakfast is at eight.", "accept": ["Breakfast is at eight"], "hint": "meals take no the" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each phrase with the reason behind it.", "uz": "Har bir iborani sababiga ulang." },
      "tasks": [
        {
          "id": "a2art-m1",
          "q": "Why do we write it this way?",
          "pairs": [
            ["the sun", "there is only one in the world"],
            ["the bazaar in our street", "we both know which one"],
            ["I like tea", "uncountable, in general"],
            ["I speak English", "a language"],
            ["the Aral Sea", "a sea"]
          ]
        }
      ]
    },
    {
      "kind": "translate",
      "title": { "en": "Translate", "uz": "Tarjima qiling" },
      "sub": { "en": "Write it in English. Flamona reads your answer.", "uz": "Inglizchada yozing. Javobingizni Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "a2art-t1", "q": "Bugun quyosh juda issiq.", "uz": "Bitta gap.", "brief": "Expected: 'The sun is very hot today.' There is only one sun, so The must be there." },
        { "id": "a2art-t2", "q": "Men choyni yaxshi ko'raman.", "uz": "Bitta gap.", "brief": "Expected: 'I like tea.' Tea is uncountable and meant in general, so no the, no a and no -s." },
        { "id": "a2art-t3", "q": "Biz Toshkentda yashaymiz va inglizcha gaplashamiz.", "uz": "Bitta gap.", "brief": "Expected: 'We live in Tashkent and we speak English.' City names and languages take no the." },
        { "id": "a2art-t4", "q": "Ko'chamizdagi bozorga boraylik.", "uz": "Bitta gap.", "brief": "Expected: 'Let's go to the bazaar in our street.' We both know which bazaar, so the is needed. Accept market for bazaar." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "a2art-e1", "q": "When do you use 'the'? Give two reasons and one example.", "brief": "Looking for: we both know which one, and there is only one of it in the world. Example such as the bazaar in our street or the sun.", "minWords": 10 },
        { "id": "a2art-e2", "q": "Why is \"I like the tea\" wrong when you mean tea in general? Correct it and explain.", "brief": "Looking for: uncountable and plural nouns take no article when we mean them in general. The corrected sentence 'I like tea' should appear.", "minWords": 10 },
        { "id": "a2art-e3", "q": "Which names take 'the' and which take no article? Give one example of each.", "brief": "Looking for: rivers, seas and mountain ranges take the; languages, meals, countries and cities take no the. Two examples such as the Aral Sea and I speak Uzbek.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "a2art-w1", "q": "Write four sentences about today: one with the sun or the moon, one about tea or bread in general, one about your city, and one about a language you speak.", "brief": "Four sentences. Check the with sun, moon or sky; no article with tea, bread or milk in general; no the before a city name; no the before a language.", "minWords": 16 },
        { "id": "a2art-w2", "q": "Write a short note about a trip to Samarkand: what you saw, what you ate, and what you bought at the bazaar. Use 'the' twice and no article twice.", "brief": "At least four sentences. Check the used where we both know which one or there is only one, a for a new thing the first time, and no article for meals, city names and uncountable nouns in general.", "minWords": 20 }
      ]
    }
  ],
};

export default SETS;
