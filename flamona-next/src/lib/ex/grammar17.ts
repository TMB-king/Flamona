/* Practice for the grammar17 lessons — eight sets each, generated content kept
   out of the shared module so a lesson ships only what it needs. */
import type { ExSet } from "../exercises";

const SETS: Record<string, ExSet[]> = {
  "present-perfect-form-and-participles": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on have / has + the third form.", "uz": "have / has + uchinchi shakl bo'yicha olti savol." },
      "tasks": [
        { "id": "ppf-c1", "q": "She has ___ her homework.", "options": ["do", "did", "done", "doing"], "answer": 2 },
        { "id": "ppf-c2", "q": "They ___ gone to the bazaar.", "options": ["has", "have", "is", "does"], "answer": 1 },
        { "id": "ppf-c3", "q": "I have ___ that film.", "options": ["see", "saw", "seen", "seeing"], "answer": 2 },
        { "id": "ppf-c4", "q": "___ she taken my pen?", "options": ["Have", "Has", "Do", "Is"], "answer": 1 },
        { "id": "ppf-c5", "q": "Which is correct?", "options": ["She have gone home.", "She has go home.", "She has gone home.", "She have go home."], "answer": 2 },
        { "id": "ppf-c6", "q": "My brother ___ washed the cups.", "options": ["haven't", "hasn't", "don't", "isn't"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppf-g1", "q": "I ___ finished my homework.", "accept": ["have"], "hint": "one word" },
        { "id": "ppf-g2", "q": "My sister ___ eaten plov.", "accept": ["has"], "hint": "one word" },
        { "id": "ppf-g3", "q": "He has ___ (write) a letter to his uncle.", "accept": ["written"], "hint": "third form" },
        { "id": "ppf-g4", "q": "We have ___ (do) the washing up.", "accept": ["done"], "hint": "third form" },
        { "id": "ppf-g5", "q": "They ___ cleaned the room. (negative)", "accept": ["haven't", "have not"], "hint": "negative form" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "ppf-o1", "q": "Build the sentence.", "words": ["seen", "have", "that", "I", "film"], "accept": ["I have seen that film"] },
        { "id": "ppf-o2", "q": "Build the sentence.", "words": ["homework", "her", "has", "She", "done"], "accept": ["She has done her homework"] },
        { "id": "ppf-o3", "q": "Build the question.", "words": ["you", "Have", "the", "written", "letter"], "accept": ["Have you written the letter"] },
        { "id": "ppf-o4", "q": "Build the sentence.", "words": ["gone", "have", "bazaar", "the", "They", "to"], "accept": ["They have gone to the bazaar"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppf-f1", "q": "I have go to the bazaar.", "accept": ["I have gone to the bazaar", "I've gone to the bazaar"], "hint": "third form after have" },
        { "id": "ppf-f2", "q": "She have eaten plov.", "accept": ["She has eaten plov", "She's eaten plov"], "hint": "she → has" },
        { "id": "ppf-f3", "q": "He hasn't wrote the letter.", "accept": ["He hasn't written the letter", "He has not written the letter"], "hint": "wrote → written" },
        { "id": "ppf-f4", "q": "Have you did your homework?", "accept": ["Have you done your homework"], "hint": "did → done" },
        { "id": "ppf-f5", "q": "They has finished the lesson.", "accept": ["They have finished the lesson", "They've finished the lesson"], "hint": "they → have" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each verb to its third form.", "uz": "Har bir fe'lni uchinchi shakliga ulang." },
      "tasks": [
        {
          "id": "ppf-m1",
          "q": "Match the verb to its third form (participle).",
          "pairs": [
            ["go", "gone"],
            ["see", "seen"],
            ["eat", "eaten"],
            ["take", "taken"],
            ["write", "written"]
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
        { "id": "ppf-t1", "q": "Men uy vazifamni tugatdim.", "uz": "Bitta gap.", "brief": "Expected: 'I have finished my homework.' Accept I've finished. Must be have plus the third form finished, not finish." },
        { "id": "ppf-t2", "q": "Singlim piyolalarni yuvdi.", "uz": "Bitta gap.", "brief": "Expected: 'My sister has washed the cups.' Must be has, not have, plus washed. Accept My little sister." },
        { "id": "ppf-t3", "q": "Uy vazifangizni bajardingizmi?", "uz": "Bitta savol.", "brief": "Expected: 'Have you done your homework?' Have first, then you, then done. Not Have you did." },
        { "id": "ppf-t4", "q": "Biz xonani tozalamadik.", "uz": "Bitta gap.", "brief": "Expected: 'We haven't cleaned the room.' Accept We have not cleaned. Must be haven't plus cleaned, not clean." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ppf-e1", "q": "How do you build the Present Perfect? Give one example.", "brief": "Looking for: have or has plus the third form of the verb; the third form never changes and never takes -s. One correct example such as I have finished my homework.", "minWords": 8 },
        { "id": "ppf-e2", "q": "Why is \"She have eaten plov\" wrong? Correct it and explain.", "brief": "Looking for: he, she, it take has; I, you, we, they take have. The corrected sentence 'She has eaten plov' should appear.", "minWords": 8 },
        { "id": "ppf-e3", "q": "What is the difference between 'wrote' and 'written'? Show each one in a sentence.", "brief": "Looking for: wrote is the past simple and stands alone; written is the third form and lives after have or has. Two examples such as I wrote a letter yesterday and I have written a letter.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "ppf-w1", "q": "Write four Present Perfect sentences about your day: two with have, one with has, and one negative with haven't or hasn't.", "brief": "Four sentences with have or has plus a correct third form. Check has for he, she, it and have for I, you, we, they, and that the third form is not the past simple.", "minWords": 16 },
        { "id": "ppf-w2", "q": "Write a short note about what your family has done today. Use at least four different third forms and one question, for example Have you eaten?", "brief": "At least four Present Perfect sentences with different third forms such as done, eaten, gone, washed, written, plus one question starting with Have or Has. Check subject agreement.", "minWords": 20 }
      ]
    }
  ],
  "present-perfect-ever-never": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on ever, never and life experience.", "uz": "ever, never va hayotiy tajriba bo'yicha olti savol." },
      "tasks": [
        { "id": "ppe-c1", "q": "___ you ever been to Bukhara?", "options": ["Has", "Have", "Did", "Are"], "answer": 1 },
        { "id": "ppe-c2", "q": "She has ___ seen the sea. (zero times)", "options": ["ever", "never", "yet", "just"], "answer": 1 },
        { "id": "ppe-c3", "q": "Have you ever ___ plov?", "options": ["eat", "ate", "eaten", "eating"], "answer": 2 },
        { "id": "ppe-c4", "q": "\"My father has been to Turkey\" means…", "options": ["He is in Turkey now.", "He went to Turkey and came back.", "He will go to Turkey.", "He lives in Turkey."], "answer": 1 },
        { "id": "ppe-c5", "q": "Which sentence is wrong?", "options": ["I have never seen snow.", "She has never eaten sushi.", "I haven't never been abroad.", "Have you ever met him?"], "answer": 2 },
        { "id": "ppe-c6", "q": "Have you ever been abroad? — No, ___", "options": ["I haven't.", "I don't.", "I didn't.", "I'm not."], "answer": 0 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppe-g1", "q": "Have you ___ been to Samarkand?", "accept": ["ever"], "hint": "one word" },
        { "id": "ppe-g2", "q": "I have ___ seen snow. (zero times)", "accept": ["never"], "hint": "one word" },
        { "id": "ppe-g3", "q": "___ she ever tried green tea?", "accept": ["Has"], "hint": "one word" },
        { "id": "ppe-g4", "q": "He has never ___ (meet) my father.", "accept": ["met"], "hint": "third form" },
        { "id": "ppe-g5", "q": "My uncle has ___ to Turkey twice. He is home now.", "accept": ["been"], "hint": "third form of be" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "ppe-o1", "q": "Build the question.", "words": ["ever", "you", "been", "Have", "Samarkand", "to"], "accept": ["Have you ever been to Samarkand"] },
        { "id": "ppe-o2", "q": "Build the sentence.", "words": ["never", "snow", "I", "seen", "have"], "accept": ["I have never seen snow"] },
        { "id": "ppe-o3", "q": "Build the sentence.", "words": ["tried", "She", "has", "never", "green", "tea"], "accept": ["She has never tried green tea"] },
        { "id": "ppe-o4", "q": "Build the question.", "words": ["father", "Has", "met", "he", "your", "ever"], "accept": ["Has he ever met your father"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppe-f1", "q": "Have you ever went to Bukhara?", "accept": ["Have you ever been to Bukhara"], "hint": "went → been" },
        { "id": "ppe-f2", "q": "I haven't never seen snow.", "accept": ["I have never seen snow", "I've never seen snow"], "hint": "one negative is enough" },
        { "id": "ppe-f3", "q": "I have ever been to Nukus.", "accept": ["I have been to Nukus", "I've been to Nukus"], "hint": "no ever in a yes sentence" },
        { "id": "ppe-f4", "q": "She has never see the sea.", "accept": ["She has never seen the sea", "She's never seen the sea"], "hint": "see → seen" },
        { "id": "ppe-f5", "q": "Has they ever been to Khiva?", "accept": ["Have they ever been to Khiva"], "hint": "they → Have" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each sentence to its meaning.", "uz": "Har bir gapni ma'nosiga ulang." },
      "tasks": [
        {
          "id": "ppe-m1",
          "q": "Match the English sentence to its meaning.",
          "pairs": [
            ["Have you ever been to Samarkand?", "Hech Samarqandda bo'lganmisiz?"],
            ["I have never eaten sushi.", "Men hech qachon sushi yemaganman."],
            ["She has been to Turkey.", "U Turkiyada bo'lib qaytgan."],
            ["She has gone to Turkey.", "U Turkiyaga ketgan, hali o'sha yerda."],
            ["We have never met.", "Biz hech uchrashmaganmiz."]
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
        { "id": "ppe-t1", "q": "Siz hech qachon Samarqandda bo'lganmisiz?", "uz": "Bitta savol.", "brief": "Expected: 'Have you ever been to Samarkand?' Have plus you plus ever plus been. Not went, and ever sits before been." },
        { "id": "ppe-t2", "q": "Men hech qachon qor ko'rmaganman.", "uz": "Bitta gap.", "brief": "Expected: 'I have never seen snow.' Accept I've never seen snow. Only one negative: never, not haven't never." },
        { "id": "ppe-t3", "q": "U (qiz) hech qachon chet elda bo'lmagan.", "uz": "Bitta gap.", "brief": "Expected: 'She has never been abroad.' Must be has plus never plus been, with no extra not." },
        { "id": "ppe-t4", "q": "Dadam Turkiyada ikki marta bo'lgan.", "uz": "Bitta gap.", "brief": "Expected: 'My father has been to Turkey twice.' Accept my dad. Must be been to, not gone to and not been in." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ppe-e1", "q": "Where do 'ever' and 'never' go in a sentence? Give one example of each.", "brief": "Looking for: ever goes between the person and the third form and lives in questions; never goes right after have or has in a statement. Two examples such as Have you ever been there and I have never been there.", "minWords": 12 },
        { "id": "ppe-e2", "q": "Why is \"I haven't never seen snow\" wrong? Correct it and explain.", "brief": "Looking for: never already means no, so one negative is enough. The corrected sentence 'I have never seen snow' should appear.", "minWords": 8 },
        { "id": "ppe-e3", "q": "What is the difference between 'He has been to Turkey' and 'He has gone to Turkey'?", "brief": "Looking for: been to means he went and came back and is here now; gone to means he is still there. Both sentences should be explained clearly.", "minWords": 10 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "ppe-w1", "q": "Write four sentences about your life experience: two things you have done and two things you have never done.", "brief": "Four Present Perfect sentences with correct third forms, at least two with never placed right after have or has. Check that never is not paired with haven't.", "minWords": 16 },
        { "id": "ppe-w2", "q": "Write four questions with 'Have you ever…?' to ask a friend about food, travel, sport and school. Then answer one of them.", "brief": "Four questions starting with Have you ever plus a third form, ever placed before the verb, and one short answer such as Yes, I have or No, I haven't.", "minWords": 18 }
      ]
    }
  ],
  "present-perfect-just-already-yet": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on just, already and yet.", "uz": "just, already va yet bo'yicha olti savol." },
      "tasks": [
        { "id": "ppj-c1", "q": "The bus has ___ left. I saw it go.", "options": ["yet", "just", "ever", "never"], "answer": 1 },
        { "id": "ppj-c2", "q": "I've ___ eaten, so I'm not hungry.", "options": ["yet", "already", "never", "ever"], "answer": 1 },
        { "id": "ppj-c3", "q": "He hasn't called me ___.", "options": ["already", "just", "yet", "ever"], "answer": 2 },
        { "id": "ppj-c4", "q": "Where does 'yet' go?", "options": ["after have", "at the end of the sentence", "before the subject", "after just"], "answer": 1 },
        { "id": "ppj-c5", "q": "Which is correct?", "options": ["I just have arrived.", "I have arrived just.", "I have just arrived.", "Just I have arrived."], "answer": 2 },
        { "id": "ppj-c6", "q": "Which sentence is wrong?", "options": ["I've just made the tea.", "She has already finished.", "I have finished yet.", "Have you eaten yet?"], "answer": 2 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppj-g1", "q": "I've ___ made the tea. It is still hot.", "accept": ["just"], "hint": "one word" },
        { "id": "ppj-g2", "q": "The guests have ___ arrived. They came early.", "accept": ["already"], "hint": "one word" },
        { "id": "ppj-g3", "q": "I haven't cleaned my room ___.", "accept": ["yet"], "hint": "one word" },
        { "id": "ppj-g4", "q": "Have you called your mother ___?", "accept": ["yet"], "hint": "one word" },
        { "id": "ppj-g5", "q": "She has just ___ (finish) her homework.", "accept": ["finished"], "hint": "third form" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "ppj-o1", "q": "Build the sentence.", "words": ["arrived", "just", "I", "have"], "accept": ["I have just arrived"] },
        { "id": "ppj-o2", "q": "Build the sentence.", "words": ["already", "has", "homework", "She", "her", "finished"], "accept": ["She has already finished her homework"] },
        { "id": "ppj-o3", "q": "Build the negative sentence.", "words": ["yet", "not", "We", "eaten", "have"], "accept": ["We have not eaten yet"] },
        { "id": "ppj-o4", "q": "Build the question.", "words": ["him", "you", "yet", "Have", "called"], "accept": ["Have you called him yet"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppj-f1", "q": "I have yet finished my homework.", "accept": ["I haven't finished my homework yet", "I have not finished my homework yet"], "hint": "yet → negative, at the end" },
        { "id": "ppj-f2", "q": "She has finished yet.", "accept": ["She has already finished", "She's already finished"], "hint": "yes sentence → already" },
        { "id": "ppj-f3", "q": "I just have arrived.", "accept": ["I have just arrived", "I've just arrived"], "hint": "just comes after have" },
        { "id": "ppj-f4", "q": "Has he called yet me?", "accept": ["Has he called me yet"], "hint": "yet goes last" },
        { "id": "ppj-f5", "q": "The bus has just leave.", "accept": ["The bus has just left"], "hint": "leave → left" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each sentence to the word it needs.", "uz": "Har bir gapni kerakli so'ziga ulang." },
      "tasks": [
        {
          "id": "ppj-m1",
          "q": "Which word does each sentence need?",
          "pairs": [
            ["The bus has ___ left — I saw it go.", "just"],
            ["Dad has ___ gone to work. He left at six.", "already"],
            ["I haven't cleaned my room ___.", "yet"],
            ["I have ___ been to Khiva. (zero times)", "never"],
            ["Have you ___ eaten plov in Samarkand?", "ever"]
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
        { "id": "ppj-t1", "q": "Men hozirgina choy damladim.", "uz": "Bitta gap.", "brief": "Expected: 'I have just made the tea.' Accept I've just made tea. just sits between have and the third form made." },
        { "id": "ppj-t2", "q": "Mehmonlar allaqachon kelishdi.", "uz": "Bitta gap.", "brief": "Expected: 'The guests have already arrived.' already sits between have and arrived, not at the end." },
        { "id": "ppj-t3", "q": "Men hali xonamni tozalamadim.", "uz": "Bitta gap.", "brief": "Expected: 'I haven't cleaned my room yet.' Accept I have not cleaned. yet must be the last word." },
        { "id": "ppj-t4", "q": "Unga hali qo'ng'iroq qildingizmi?", "uz": "Bitta savol.", "brief": "Expected: 'Have you called him yet?' Have first, third form called, and yet at the very end." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ppj-e1", "q": "What does 'just' mean, and where does it go? Give one example.", "brief": "Looking for: just means a moment ago and sits between have or has and the third form. One example such as I have just arrived.", "minWords": 8 },
        { "id": "ppj-e2", "q": "Why is \"I have finished yet\" wrong? Correct it and explain.", "brief": "Looking for: yet lives only in negatives and questions; a yes sentence takes already. The corrected sentence 'I have already finished' should appear.", "minWords": 10 },
        { "id": "ppj-e3", "q": "Where do 'already' and 'yet' sit in a sentence? Show one sentence with each.", "brief": "Looking for: already goes between have or has and the third form, yet goes at the very end. Two examples such as She has already eaten and She hasn't eaten yet.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "ppj-w1", "q": "Write four sentences about today: one with just, one with already, one negative with yet, and one question with yet.", "brief": "Four Present Perfect sentences. Check that just and already sit after have or has, that yet is the last word, and that yet is only in the negative and the question.", "minWords": 16 },
        { "id": "ppj-w2", "q": "Write a short message to a friend who is waiting for you: what you have just done, what you have already done, and what you haven't done yet.", "brief": "At least four Present Perfect sentences using just, already and not yet with correct third forms and correct word order. Check yet at the end and already in a yes sentence.", "minWords": 20 }
      ]
    }
  ],
  "present-perfect-vs-past-simple": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on choosing the tense.", "uz": "Zamonni tanlash bo'yicha olti savol." },
      "tasks": [
        { "id": "ppv-c1", "q": "I ___ my friend yesterday.", "options": ["have met", "met", "have meet", "meeting"], "answer": 1 },
        { "id": "ppv-c2", "q": "We ___ to Bukhara last summer.", "options": ["have gone", "went", "have been", "go"], "answer": 1 },
        { "id": "ppv-c3", "q": "When ___ you buy this phone?", "options": ["have", "did", "has", "do"], "answer": 1 },
        { "id": "ppv-c4", "q": "I ___ three cups of tea today.", "options": ["have had", "had have", "am having", "has had"], "answer": 0 },
        { "id": "ppv-c5", "q": "Which sentence is wrong?", "options": ["I saw him yesterday.", "I have seen that film.", "I have seen him yesterday.", "We went there in 2020."], "answer": 2 },
        { "id": "ppv-c6", "q": "A finished time word (yesterday, ago, last week) always takes…", "options": ["the Present Perfect", "the Past Simple", "the -ing form", "will"], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one or two words. Five tasks.", "uz": "Bir yoki ikki so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppv-g1", "q": "I ___ (see) my uncle two days ago.", "accept": ["saw"], "hint": "finished time" },
        { "id": "ppv-g2", "q": "She ___ (start) school in 2020.", "accept": ["started"], "hint": "finished time" },
        { "id": "ppv-g3", "q": "I ___ (never / be) to Khiva.", "accept": ["have never been", "'ve never been"], "hint": "no time said" },
        { "id": "ppv-g4", "q": "When ___ you lose your keys?", "accept": ["did"], "hint": "one word" },
        { "id": "ppv-g5", "q": "We ___ (have) two tests this week.", "accept": ["have had", "'ve had"], "hint": "the week is not finished" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "ppv-o1", "q": "Build the sentence.", "words": ["yesterday", "friend", "I", "my", "saw"], "accept": ["I saw my friend yesterday"] },
        { "id": "ppv-o2", "q": "Build the sentence.", "words": ["summer", "Bukhara", "went", "We", "last", "to"], "accept": ["We went to Bukhara last summer"] },
        { "id": "ppv-o3", "q": "Build the sentence.", "words": ["Khiva", "been", "have", "to", "I", "never"], "accept": ["I have never been to Khiva"] },
        { "id": "ppv-o4", "q": "Build the question.", "words": ["phone", "did", "this", "When", "buy", "you"], "accept": ["When did you buy this phone"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "ppv-f1", "q": "I have seen him yesterday.", "accept": ["I saw him yesterday"], "hint": "yesterday → Past Simple" },
        { "id": "ppv-f2", "q": "When have you bought this phone?", "accept": ["When did you buy this phone"], "hint": "When → did" },
        { "id": "ppv-f3", "q": "Last year I have visited Bukhara.", "accept": ["Last year I visited Bukhara"], "hint": "last year → Past Simple" },
        { "id": "ppv-f4", "q": "We didn't finish it yet.", "accept": ["We haven't finished it yet", "We have not finished it yet"], "hint": "yet → Present Perfect" },
        { "id": "ppv-f5", "q": "They have arrived two days ago.", "accept": ["They arrived two days ago"], "hint": "ago → Past Simple" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each time word to the tense it calls for.", "uz": "Har bir vaqt so'zini u chaqiradigan zamonga ulang." },
      "tasks": [
        {
          "id": "ppv-m1",
          "q": "Which tense does each sentence need?",
          "pairs": [
            ["I ___ him yesterday.", "saw"],
            ["We ___ to Samarkand last week.", "went"],
            ["I ___ that film. (no time said)", "have seen"],
            ["I ___ a lot of tea today.", "have drunk"],
            ["When ___ you see him?", "did"]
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
        { "id": "ppv-t1", "q": "Kecha do'stimni ko'rdim.", "uz": "Bitta gap.", "brief": "Expected: 'I saw my friend yesterday.' yesterday is a finished time, so Past Simple saw, never have seen." },
        { "id": "ppv-t2", "q": "Bu telefonni qachon sotib oldingiz?", "uz": "Bitta savol.", "brief": "Expected: 'When did you buy this phone?' When always takes did plus the plain verb buy, not have bought." },
        { "id": "ppv-t3", "q": "Men u filmni ko'rganman.", "uz": "Bitta gap.", "brief": "Expected: 'I have seen that film.' Accept I've seen that film. No time word, so Present Perfect." },
        { "id": "ppv-t4", "q": "Bugun uch piyola choy ichdim.", "uz": "Bitta gap.", "brief": "Expected: 'I have had three cups of tea today.' Today is not finished, so Present Perfect. Accept I've drunk three cups of tea today." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "ppv-e1", "q": "How do you choose between the Present Perfect and the Past Simple? Give one example of each.", "brief": "Looking for: a finished time word takes the Past Simple; no time word or a time that is not finished takes the Present Perfect. Two examples such as I saw him yesterday and I have seen that film.", "minWords": 12 },
        { "id": "ppv-e2", "q": "Why is \"I have seen him yesterday\" wrong? Correct it and explain.", "brief": "Looking for: yesterday is a finished time and cannot follow have or has. The corrected sentence 'I saw him yesterday' should appear.", "minWords": 10 },
        { "id": "ppv-e3", "q": "Why does a question with 'When…?' always take the Past Simple? Give one example.", "brief": "Looking for: When asks for a finished moment, so it takes did plus the plain verb. One example such as When did you buy this phone.", "minWords": 8 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "ppv-w1", "q": "Write four sentences: two in the Past Simple with a finished time word, and two in the Present Perfect with no time word or with today.", "brief": "Two Past Simple sentences with yesterday, last week, ago or a year, and two Present Perfect sentences with have or has and a third form. Check that no finished time word follows have.", "minWords": 16 },
        { "id": "ppv-w2", "q": "Give some news and then the details: say what has happened today, then say when and where it happened. For example: I have lost my phone. I lost it on the bus.", "brief": "At least four sentences: news in the Present Perfect, details in the Past Simple with a finished time or place. Check the tense changes when the time is given.", "minWords": 20 }
      ]
    }
  ],
  "present-perfect-for-since": [
    {
      "kind": "choice",
      "title": { "en": "Choose the answer", "uz": "Javobni tanlang" },
      "sub": { "en": "Six questions on for, since and How long.", "uz": "for, since va How long bo'yicha olti savol." },
      "tasks": [
        { "id": "pps-c1", "q": "I've studied English ___ three years.", "options": ["since", "for", "from", "at"], "answer": 1 },
        { "id": "pps-c2", "q": "He's been in Tashkent ___ Monday.", "options": ["for", "since", "from", "in"], "answer": 1 },
        { "id": "pps-c3", "q": "How long ___ she worked at that school?", "options": ["have", "has", "did", "does"], "answer": 1 },
        { "id": "pps-c4", "q": "Which is wrong?", "options": ["for ten minutes", "since 2019", "since two years", "since Monday"], "answer": 2 },
        { "id": "pps-c5", "q": "We've been friends since we ___ children.", "options": ["are", "were", "have been", "be"], "answer": 1 },
        { "id": "pps-c6", "q": "How long have you had this phone? — ___", "options": ["Since two years.", "For two years.", "From two years.", "In two years."], "answer": 1 }
      ]
    },
    {
      "kind": "gap",
      "title": { "en": "Fill the gap", "uz": "Bo'shliqni to'ldiring" },
      "sub": { "en": "Write one word. Five tasks.", "uz": "Bir so'z yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pps-g1", "q": "I've lived in Tashkent ___ two years.", "accept": ["for"], "hint": "a length of time" },
        { "id": "pps-g2", "q": "She's worked here ___ May.", "accept": ["since"], "hint": "a starting point" },
        { "id": "pps-g3", "q": "We've waited ___ ten minutes.", "accept": ["for"], "hint": "a length of time" },
        { "id": "pps-g4", "q": "How ___ have you known Ali?", "accept": ["long"], "hint": "one word" },
        { "id": "pps-g5", "q": "I haven't seen my uncle ___ last Friday.", "accept": ["since"], "hint": "a starting point" }
      ]
    },
    {
      "kind": "order",
      "title": { "en": "Put them in order", "uz": "Tartibga soling" },
      "sub": { "en": "Tap the words to build the sentence. Four tasks.", "uz": "So'zlarni bosib gap tuzing. To'rt topshiriq." },
      "tasks": [
        { "id": "pps-o1", "q": "Build the sentence.", "words": ["years", "lived", "I", "here", "for", "have", "two"], "accept": ["I have lived here for two years"] },
        { "id": "pps-o2", "q": "Build the sentence.", "words": ["May", "worked", "She", "since", "here", "has"], "accept": ["She has worked here since May"] },
        { "id": "pps-o3", "q": "Build the question.", "words": ["known", "have", "long", "Ali", "How", "you"], "accept": ["How long have you known Ali"] },
        { "id": "pps-o4", "q": "Build the sentence.", "words": ["minutes", "have", "for", "We", "waited", "ten"], "accept": ["We have waited for ten minutes"] }
      ]
    },
    {
      "kind": "fix",
      "title": { "en": "Correct the mistake", "uz": "Xatoni to'g'rilang" },
      "sub": { "en": "Rewrite the whole sentence correctly. Five tasks.", "uz": "Butun gapni to'g'ri qayta yozing. Besh topshiriq." },
      "tasks": [
        { "id": "pps-f1", "q": "I live here since 2019.", "accept": ["I have lived here since 2019", "I've lived here since 2019"], "hint": "How long → have + third form" },
        { "id": "pps-f2", "q": "I've known him since ten years.", "accept": ["I've known him for ten years", "I have known him for ten years"], "hint": "a length → for" },
        { "id": "pps-f3", "q": "She's worked here for May.", "accept": ["She's worked here since May", "She has worked here since May"], "hint": "a starting point → since" },
        { "id": "pps-f4", "q": "How long do you live in Tashkent?", "accept": ["How long have you lived in Tashkent"], "hint": "How long → have" },
        { "id": "pps-f5", "q": "How long has your brother live in Samarkand?", "accept": ["How long has your brother lived in Samarkand"], "hint": "live → lived" }
      ]
    },
    {
      "kind": "match",
      "title": { "en": "Match the pairs", "uz": "Juftlarni moslang" },
      "sub": { "en": "Match each phrase to its meaning.", "uz": "Har bir iborani ma'nosiga ulang." },
      "tasks": [
        {
          "id": "pps-m1",
          "q": "Match the phrase to its meaning.",
          "pairs": [
            ["for two years", "ikki yil davomida (muddat)"],
            ["since 2019", "2019-yildan beri (boshlanish)"],
            ["for ten minutes", "o'n daqiqa davomida"],
            ["since Monday", "dushanbadan beri"],
            ["since I was a child", "bolaligimdan beri"]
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
        { "id": "pps-t1", "q": "Men bu yerda ikki yildan beri yashayman.", "uz": "Bitta gap.", "brief": "Expected: 'I have lived here for two years.' Accept I've lived here for two years. Must be for with a length, and have lived, not live." },
        { "id": "pps-t2", "q": "U (qiz) may oyidan beri shu yerda ishlaydi.", "uz": "Bitta gap.", "brief": "Expected: 'She has worked here since May.' Must be has worked and since with a starting point, not for May." },
        { "id": "pps-t3", "q": "Alini qancha vaqtdan beri tanisiz?", "uz": "Bitta savol.", "brief": "Expected: 'How long have you known Ali?' How long plus have plus you plus known. Not How long do you know." },
        { "id": "pps-t4", "q": "Biz bolaligimizdan beri do'stmiz.", "uz": "Bitta gap.", "brief": "Expected: 'We have been friends since we were children.' since plus a past clause, and have been, not are." }
      ]
    },
    {
      "kind": "explain",
      "title": { "en": "Say it in your words", "uz": "O'z so'zingiz bilan ayting" },
      "sub": { "en": "Explain the rule back. Three tasks, read by Flamona.", "uz": "Qoidani o'z so'zingiz bilan tushuntiring. Uch topshiriq, Flamona o'qiydi." },
      "ai": true,
      "tasks": [
        { "id": "pps-e1", "q": "What is the difference between 'for' and 'since'? Give one example of each.", "brief": "Looking for: for goes with a length of time such as two years or ten minutes; since goes with the moment it started such as 2019 or Monday. Two correct examples.", "minWords": 10 },
        { "id": "pps-e2", "q": "Why is \"I've known him since ten years\" wrong? Correct it and explain.", "brief": "Looking for: ten years is a length of time, so it takes for. The corrected sentence 'I have known him for ten years' should appear.", "minWords": 8 },
        { "id": "pps-e3", "q": "Why do we say \"How long have you lived here?\" and not \"How long do you live here?\"", "brief": "Looking for: How long asks about something that started in the past and is still true now, so it takes have or has plus the third form, not the Present Simple. One correct example.", "minWords": 12 }
      ]
    },
    {
      "kind": "write",
      "title": { "en": "Write it yourself", "uz": "O'zingiz yozing" },
      "sub": { "en": "Two short pieces. Flamona marks them.", "uz": "Ikkita qisqa yozma. Flamona baholaydi." },
      "ai": true,
      "tasks": [
        { "id": "pps-w1", "q": "Write four sentences about your life now: two with for and two with since. Say how long you have lived, studied, known someone or had something.", "brief": "Four Present Perfect sentences with have or has plus a third form, two with for and a length, two with since and a starting point. Check no since with a length.", "minWords": 16 },
        { "id": "pps-w2", "q": "Write four 'How long…?' questions to ask a new friend, and answer two of them with for or since.", "brief": "Four questions starting How long have or How long has plus a third form, and two answers such as For two years or Since 2019. Check have or has and the third form in every question.", "minWords": 18 }
      ]
    }
  ],
};

export default SETS;
