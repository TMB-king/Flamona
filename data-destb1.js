/* Flamona — Destination B1 (Grammar & Vocabulary)
   A reference-style book. Each unit is split into 5 separate stages:
     1) Topic vocabulary   2) Phrasal verbs   3) Prepositional phrases
     4) Word formation     5) Word patterns
   Topic vocabulary also supports flashcards + a test.
   Load after vw.js (or any time — it only attaches data to window.VW). */
(function () {
  var VW = (window.VW = window.VW || {});

  var DEST = {
    id: 'destb1',
    title: 'Destination B1',
    subtitle: 'Grammar & Vocabulary',
    level: 'B1',
    units: [

      /* ============================ UNIT 3 ============================ */
      {
        id: 'd3', n: 3, name: 'Fun and games',
        topic: [
          { w: 'beat', pos: 'v', en: 'to do better than someone in a game or competition', uz: 'yutmoq, mag‘lub etmoq' },
          { w: 'board game', pos: 'n phr', en: 'a game played on a board, such as chess', uz: 'stol (taxta) o‘yini' },
          { w: 'captain', pos: 'n', en: 'the leader of a team', uz: 'kapitan, jamoa boshlig‘i' },
          { w: 'challenge', pos: 'v, n', en: 'to invite someone to compete; a difficult task', uz: 'chaqiriq tashlamoq; sinov' },
          { w: 'champion', pos: 'n', en: 'the winner of a competition', uz: 'chempion, g‘olib' },
          { w: 'cheat', pos: 'v', en: 'to act dishonestly in order to win', uz: 'aldamoq, hiyla ishlatmoq' },
          { w: 'classical music', pos: 'n phr', en: 'serious traditional music, such as Mozart', uz: 'klassik musiqa' },
          { w: 'club', pos: 'n', en: 'a group of people with a shared interest', uz: 'klub, to‘garak' },
          { w: 'coach', pos: 'n', en: 'a person who trains a sports team or player', uz: 'murabbiy' },
          { w: 'competition', pos: 'n', en: 'an event in which people try to win', uz: 'musobaqa' },
          { w: 'concert', pos: 'n', en: 'a live performance of music', uz: 'konsert' },
          { w: 'defeat', pos: 'v, n', en: 'to beat someone; a loss', uz: 'mag‘lub etmoq; mag‘lubiyat' },
          { w: 'entertaining', pos: 'adj', en: 'amusing and enjoyable', uz: 'qiziqarli, ko‘ngilochar' },
          { w: 'folk music', pos: 'n phr', en: 'the traditional music of a people', uz: 'xalq musiqasi' },
          { w: 'group', pos: 'n', en: 'a number of people or things together; a band', uz: 'guruh' },
          { w: 'gym', pos: 'n', en: 'a place for physical exercise', uz: 'sport zali' },
          { w: 'have fun', pos: 'v phr', en: 'to enjoy yourself', uz: 'ko‘ngil ochmoq, zavqlanmoq' },
          { w: 'interest', pos: 'v, n', en: 'to make someone curious; a hobby', uz: 'qiziqtirmoq; qiziqish' },
          { w: 'member', pos: 'n', en: 'a person who belongs to a group', uz: 'a’zo' },
          { w: 'opponent', pos: 'n', en: 'a person you compete against', uz: 'raqib' },
          { w: 'organise', pos: 'v', en: 'to plan and arrange an event', uz: 'tashkil qilmoq' },
          { w: 'pleasure', pos: 'n', en: 'a feeling of enjoyment', uz: 'zavq, mamnuniyat' },
          { w: 'referee', pos: 'n', en: 'an official who controls a match', uz: 'hakam' },
          { w: 'rhythm', pos: 'n', en: 'a regular repeated pattern of sound', uz: 'ritm, marom' },
          { w: 'risk', pos: 'v, n', en: 'to do something dangerous; a danger', uz: 'xavf qilmoq; xavf-xatar' },
          { w: 'score', pos: 'v, n', en: 'to win points or goals; the points won', uz: 'gol/ochko urmoq; hisob' },
          { w: 'support', pos: 'v, n', en: 'to encourage a team; help and encouragement', uz: 'qo‘llab-quvvatlamoq; madad' },
          { w: 'team', pos: 'n', en: 'a group of people who play together', uz: 'jamoa' },
          { w: 'train', pos: 'v', en: 'to practise for a sport or skill', uz: 'mashq qilmoq, tayyorlanmoq' },
          { w: 'video game', pos: 'n phr', en: 'an electronic game played on a screen', uz: 'video o‘yin' }
        ],
        phrasal: [
          { p: 'carry on', en: 'continue', uz: 'davom ettirmoq' },
          { p: 'eat out', en: 'eat at a restaurant', uz: 'tashqarida (restoranda) ovqatlanmoq' },
          { p: 'give up', en: 'stop doing sth you do regularly', uz: 'tashlab qo‘ymoq, voz kechmoq' },
          { p: 'join in', en: 'participate, take part', uz: 'qo‘shilmoq, ishtirok etmoq' },
          { p: 'send off', en: 'make a player leave a game (eg football)', uz: 'o‘yindan haydamoq (chetlatmoq)' },
          { p: 'take up', en: 'start (a hobby, sport, etc)', uz: '(mashg‘ulot) boshlamoq' },
          { p: 'turn down', en: 'lower the volume of', uz: 'ovozini pasaytirmoq' },
          { p: 'turn up', en: 'increase the volume of', uz: 'ovozini balandlatmoq' }
        ],
        prepositional: [
          { p: 'for a long time', uz: 'uzoq vaqt davomida' },
          { p: 'for fun', uz: 'ko‘ngil uchun, qiziq uchun' },
          { p: 'in the middle (of)', uz: '(biror narsa) o‘rtasida' },
          { p: 'in time (for)', uz: 'o‘z vaqtida (ulgurib)' },
          { p: 'on CD/DVD/video', uz: 'CD/DVD/videoda' },
          { p: 'on stage', uz: 'sahnada' }
        ],
        formation: [
          { base: 'act', forms: 'action, (in)active, actor' },
          { base: 'athlete', forms: 'athletic, athletics' },
          { base: 'child', forms: 'children, childhood' },
          { base: 'collect', forms: 'collection, collector' },
          { base: 'entertain', forms: 'entertainment' },
          { base: 'hero', forms: 'heroic, heroine' },
          { base: 'music', forms: 'musical, musician' },
          { base: 'play', forms: 'player, playful' },
          { base: 'sail', forms: 'sailing, sailor' },
          { base: 'sing', forms: 'sang, sung, song, singer, singing' }
        ],
        patterns: {
          adjectives: [
            { p: 'bored with', uz: 'zerikkan' },
            { p: 'crazy about', uz: 'jinniday yaxshi ko‘rmoq' },
            { p: 'good at', uz: 'biror narsaga usta/yaxshi' },
            { p: 'interested in', uz: 'qiziqqan' },
            { p: 'keen on', uz: 'ishqiboz, qiziquvchan' },
            { p: 'popular with', uz: 'orasida mashhur' }
          ],
          verbs: [
            { p: 'feel like', uz: 'xohlamoq (biror narsani)' },
            { p: 'listen to', uz: 'tinglamoq' },
            { p: 'take part in', uz: 'ishtirok etmoq' }
          ],
          nouns: [
            { p: 'a book (by sb) about', uz: '(kimdir yozgan) ... haqida kitob' },
            { p: 'a fan of', uz: '... ning muxlisi' },
            { p: 'a game against', uz: '... ga qarshi o‘yin' }
          ]
        }
      },

      /* ============================ UNIT 6 ============================ */
      {
        id: 'd6', n: 6, name: 'Learning and doing',
        topic: [
          { w: 'achieve', pos: 'v', en: 'to succeed in reaching a goal', uz: 'erishmoq, qo‘lga kiritmoq' },
          { w: 'brain', pos: 'n', en: 'the organ inside the head used for thinking', uz: 'miya' },
          { w: 'clever', pos: 'adj', en: 'quick to learn and understand', uz: 'aqlli, zukko' },
          { w: 'concentrate', pos: 'v', en: 'to give all your attention to something', uz: 'diqqatni jamlamoq' },
          { w: 'consider', pos: 'v', en: 'to think about something carefully', uz: 'o‘ylab ko‘rmoq, mulohaza qilmoq' },
          { w: 'course', pos: 'n', en: 'a series of lessons on a subject', uz: 'kurs, o‘quv kursi' },
          { w: 'degree', pos: 'n', en: 'a qualification given by a university', uz: '(universitet) diplomi, daraja' },
          { w: 'experience', pos: 'v, n', en: 'to feel/undergo sth; knowledge from doing', uz: 'his qilmoq; tajriba' },
          { w: 'expert', pos: 'n, adj', en: 'a person with great skill/knowledge', uz: 'mutaxassis; tajribali' },
          { w: 'fail', pos: 'v', en: 'to not succeed; to not pass', uz: 'uddalay olmaslik; yiqilmoq (imtihondan)' },
          { w: 'guess', pos: 'v, n', en: 'to give an answer you are not sure of', uz: 'taxmin qilmoq; taxmin' },
          { w: 'hesitate', pos: 'v', en: 'to pause before doing sth because unsure', uz: 'ikkilanmoq, taraddudlanmoq' },
          { w: 'instruction', pos: 'n', en: 'information on how to do something', uz: 'ko‘rsatma, yo‘riqnoma' },
          { w: 'make progress', pos: 'v phr', en: 'to improve or move forward', uz: 'taraqqiy qilmoq, oldinga siljimoq' },
          { w: 'make sure', pos: 'v phr', en: 'to check that something is true/done', uz: 'ishonch hosil qilmoq' },
          { w: 'mark', pos: 'v, n', en: 'to correct and grade work; a grade', uz: 'baholamoq; baho' },
          { w: 'mental', pos: 'adj', en: 'relating to the mind', uz: 'aqliy, fikriy' },
          { w: 'pass', pos: 'v', en: 'to succeed in an exam', uz: 'imtihondan o‘tmoq' },
          { w: 'qualification', pos: 'n', en: 'an official record of an ability/exam', uz: 'malaka, malaka guvohnomasi' },
          { w: 'remind', pos: 'v', en: 'to make someone remember something', uz: 'eslatmoq' },
          { w: 'report', pos: 'n', en: 'a written or spoken account of something', uz: 'hisobot, ma’lumotnoma' },
          { w: 'revise', pos: 'v', en: 'to study again before an exam', uz: 'takrorlamoq (imtihon oldidan)' },
          { w: 'search', pos: 'v, n', en: 'to look for something carefully; a hunt', uz: 'qidirmoq; qidiruv' },
          { w: 'skill', pos: 'n', en: 'an ability to do something well', uz: 'mahorat, ko‘nikma' },
          { w: 'smart', pos: 'adj', en: 'intelligent; quick-thinking', uz: 'aqlli, zehnli' },
          { w: 'subject', pos: 'n', en: 'an area of study, such as maths', uz: 'fan (o‘quv fani)' },
          { w: 'take an exam', pos: 'v phr', en: 'to do an official test', uz: 'imtihon topshirmoq' },
          { w: 'talented', pos: 'adj', en: 'having natural ability', uz: 'iste’dodli, qobiliyatli' },
          { w: 'term', pos: 'n', en: 'one of the periods a school year is divided into', uz: 'chorak, semestr' },
          { w: 'wonder', pos: 'v', en: 'to want to know; to ask yourself', uz: 'qiziqmoq, o‘ylanmoq (bilgisi kelmoq)' }
        ],
        phrasal: [
          { p: 'cross out', en: 'draw a line through sth written', uz: 'chizib tashlamoq (ustidan chiziq tortmoq)' },
          { p: 'look up', en: 'try to find information in a book, etc', uz: '(lug‘at/kitobdan) qidirib topmoq' },
          { p: 'point out', en: 'tell sb important information', uz: 'e’tiborini qaratmoq, ko‘rsatmoq' },
          { p: 'read out', en: 'say sth out loud which you are reading', uz: 'ovoz chiqarib o‘qimoq' },
          { p: 'rip up', en: 'tear into pieces', uz: 'yirtib tashlamoq' },
          { p: 'rub out', en: 'remove with a rubber', uz: 'o‘chirg‘ich bilan o‘chirmoq' },
          { p: 'turn over', en: 'turn sth so the other side is towards you', uz: 'ag‘darmoq, teskari qilmoq' },
          { p: 'write down', en: 'write information on a piece of paper', uz: 'yozib olmoq' }
        ],
        prepositional: [
          { p: 'by heart', uz: 'yoddan, yod olib' },
          { p: 'for instance', uz: 'masalan' },
          { p: 'in conclusion', uz: 'xulosa qilib' },
          { p: 'in fact', uz: 'aslida, haqiqatda' },
          { p: 'in favour (of)', uz: '... tarafdori' },
          { p: 'in general', uz: 'umuman, odatda' }
        ],
        formation: [
          { base: 'begin', forms: 'began, begun, beginner, beginning' },
          { base: 'brave', forms: 'bravery' },
          { base: 'correct', forms: 'correction, incorrect' },
          { base: 'divide', forms: 'division' },
          { base: 'educate', forms: 'education' },
          { base: 'instruct', forms: 'instruction, instructor' },
          { base: 'memory', forms: 'memorise, memorial' },
          { base: 'refer', forms: 'reference' },
          { base: 'silent', forms: 'silence, silently' },
          { base: 'simple', forms: 'simplify, simplicity' }
        ],
        patterns: {
          adjectives: [
            { p: 'capable of', uz: '... ga qodir' },
            { p: 'talented at', uz: '... da iste’dodli' }
          ],
          verbs: [
            { p: 'cheat at/in', uz: '... da aldamoq' },
            { p: 'confuse sth with', uz: '... bilan adashtirmoq' },
            { p: 'continue with', uz: '... ni davom ettirmoq' },
            { p: 'cope with', uz: '... ning uddasidan chiqmoq' },
            { p: 'help (sb) with', uz: '... da (kimgadir) yordam bermoq' },
            { p: 'know about', uz: '... haqida bilmoq' },
            { p: 'learn about', uz: '... haqida o‘rganmoq' },
            { p: 'succeed in', uz: '... da muvaffaqiyat qozonmoq' }
          ],
          nouns: [
            { p: 'an opinion about/of', uz: '... haqidagi fikr' },
            { p: 'a question about', uz: '... haqida savol' }
          ]
        }
      },

      /* ============================ UNIT 9 ============================ */
      {
        id: 'd9', n: 9, name: 'Coming and going',
        topic: [
          { w: 'abroad', pos: 'adv', en: 'in or to a foreign country', uz: 'chet elda, chet elga' },
          { w: 'accommodation', pos: 'n', en: 'a place to stay or live', uz: 'turar joy, yashash joyi' },
          { w: 'book', pos: 'v', en: 'to arrange to have sth in advance', uz: 'oldindan band qilmoq, buyurtma qilmoq' },
          { w: 'break', pos: 'n', en: 'a short holiday or rest', uz: 'tanaffus, qisqa dam olish' },
          { w: 'cancel', pos: 'v', en: 'to decide sth will not happen', uz: 'bekor qilmoq' },
          { w: 'catch', pos: 'v', en: 'to be in time to get a bus, train, etc', uz: '(transportga) ulgurmoq, yetib olmoq' },
          { w: 'coach', pos: 'n', en: 'a comfortable bus for long journeys', uz: '(uzoq yo‘l) avtobusi' },
          { w: 'convenient', pos: 'adj', en: 'suitable and easy to use', uz: 'qulay, mos' },
          { w: 'crash', pos: 'v, n', en: 'to hit something violently; an accident', uz: 'to‘qnashmoq; halokat' },
          { w: 'crowded', pos: 'adj', en: 'full of people', uz: 'gavjum, odamga to‘la' },
          { w: 'cruise', pos: 'n', en: 'a holiday travelling by ship', uz: 'kema sayohati (kruiz)' },
          { w: 'delay', pos: 'v, n', en: 'to make sth late; a period of waiting', uz: 'kechiktirmoq; kechikish' },
          { w: 'destination', pos: 'n', en: 'the place you are travelling to', uz: 'manzil, boriladigan joy' },
          { w: 'ferry', pos: 'n', en: 'a boat that carries people across water', uz: 'parom' },
          { w: 'flight', pos: 'n', en: 'a journey by plane', uz: 'parvoz, reys' },
          { w: 'foreign', pos: 'adj', en: 'from another country', uz: 'chet el, xorijiy' },
          { w: 'harbour', pos: 'n', en: 'a place where ships shelter', uz: 'port, bandargoh' },
          { w: 'journey', pos: 'n', en: 'an act of travelling from one place to another', uz: 'sayohat, safar' },
          { w: 'luggage', pos: 'n', en: 'the bags you take when travelling', uz: 'yuk, bagaj' },
          { w: 'nearby', pos: 'adj, adv', en: 'a short distance away', uz: 'yaqin, yaqin atrofda' },
          { w: 'pack', pos: 'v', en: 'to put things into bags for a journey', uz: 'yuk yig‘moq, jamlamoq' },
          { w: 'passport', pos: 'n', en: 'an official document for foreign travel', uz: 'pasport' },
          { w: 'platform', pos: 'n', en: 'the area at a station where you get on a train', uz: 'perron, platforma' },
          { w: 'public transport', pos: 'n phr', en: 'buses, trains, etc for everyone', uz: 'jamoat transporti' },
          { w: 'reach', pos: 'v', en: 'to arrive at a place', uz: 'yetib bormoq' },
          { w: 'resort', pos: 'n', en: 'a place people go for holidays', uz: 'kurort, dam olish maskani' },
          { w: 'souvenir', pos: 'n', en: 'something you buy to remember a place', uz: 'esdalik sovg‘a (suvenir)' },
          { w: 'traffic', pos: 'n', en: 'the vehicles moving on roads', uz: 'transport harakati, tirbandlik' },
          { w: 'trip', pos: 'n', en: 'a short journey for pleasure/business', uz: 'sayohat, safar (qisqa)' },
          { w: 'vehicle', pos: 'n', en: 'a machine such as a car used to travel', uz: 'transport vositasi' }
        ],
        phrasal: [
          { p: 'get in(to)', en: 'enter a car', uz: 'mashinaga o‘tirmoq (kirmoq)' },
          { p: 'get off', en: 'leave a bus/train/etc', uz: '(avtobus/poyezddan) tushmoq' },
          { p: 'get on(to)', en: 'enter a bus/train/etc', uz: '(avtobus/poyezdga) chiqmoq' },
          { p: 'get out (of)', en: 'leave a car/building/room/etc', uz: '(mashina/binodan) chiqmoq' },
          { p: 'go away', en: 'leave a place/sb', uz: 'ketmoq, jo‘namoq' },
          { p: 'go back (to)', en: 'return (to)', uz: 'qaytmoq, qaytib bormoq' },
          { p: 'set off', en: 'start a journey', uz: 'yo‘lga chiqmoq' },
          { p: 'take off', en: 'leave the ground', uz: '(samolyot) uchib ketmoq' }
        ],
        prepositional: [
          { p: 'by air/sea/bus/car/etc', uz: 'havo/dengiz/avtobus/mashina orqali' },
          { p: 'on board', uz: 'bortda (kema/samolyotda)' },
          { p: 'on foot', uz: 'piyoda' },
          { p: 'on holiday', uz: 'ta’tilda, dam olishda' },
          { p: 'on schedule', uz: 'jadval bo‘yicha, o‘z vaqtida' },
          { p: 'on the coast', uz: 'sohilda, qirg‘oqda' }
        ],
        formation: [
          { base: 'attract', forms: 'attractive, attraction' },
          { base: 'back', forms: 'backwards' },
          { base: 'choose', forms: 'chose, chosen, choice' },
          { base: 'comfort', forms: '(un)comfortable' },
          { base: 'depart', forms: 'departure' },
          { base: 'direct', forms: 'direction' },
          { base: 'drive', forms: 'drove, driven, driver' },
          { base: 'fly', forms: 'flew, flown, flight' },
          { base: 'travel', forms: 'traveller' },
          { base: 'visit', forms: 'visitor' }
        ],
        patterns: {
          adjectives: [
            { p: 'close to', uz: '... ga yaqin' },
            { p: 'famous for', uz: '... bilan mashhur' },
            { p: 'far from', uz: '... dan uzoq' },
            { p: 'late for', uz: '... ga kech qolgan' },
            { p: 'suitable for', uz: '... ga mos' }
          ],
          verbs: [
            { p: 'arrive at/in', uz: '... ga yetib kelmoq' },
            { p: 'ask (sb) about', uz: '(kimdandir) ... haqida so‘ramoq' },
            { p: 'ask for', uz: '... ni so‘ramoq' },
            { p: 'look at', uz: '... ga qaramoq' },
            { p: 'prepare for', uz: '... ga tayyorlanmoq' },
            { p: 'provide sb with', uz: '(kimnidir) ... bilan ta’minlamoq' },
            { p: 'wait for', uz: '... ni kutmoq' }
          ],
          nouns: []
        }
      },

      /* ============================ UNIT 12 ============================ */
      {
        id: 'd12', n: 12, name: 'Friends and relations',
        topic: [
          { w: 'apologise', pos: 'v', en: 'to say sorry for something', uz: 'kechirim so‘ramoq' },
          { w: 'boyfriend', pos: 'n', en: 'a male romantic partner', uz: 'yigit (sevishgan)' },
          { w: 'close', pos: 'adj', en: 'knowing someone very well; friendly', uz: 'yaqin (do‘st)' },
          { w: 'confident', pos: 'adj', en: 'sure of yourself and your abilities', uz: 'o‘ziga ishongan, dadil' },
          { w: 'cool', pos: 'adj', en: 'fashionable and impressive', uz: 'zo‘r, salqin (uslubli)' },
          { w: 'couple', pos: 'n', en: 'two people in a relationship', uz: 'juftlik, er-xotin' },
          { w: 'decorate', pos: 'v', en: 'to make sth look more attractive', uz: 'bezamoq' },
          { w: 'defend', pos: 'v', en: 'to protect from attack or criticism', uz: 'himoya qilmoq' },
          { w: 'divorced', pos: 'adj', en: 'no longer married', uz: 'ajrashgan' },
          { w: 'flat', pos: 'n', en: 'a set of rooms to live in (apartment)', uz: 'kvartira' },
          { w: 'generous', pos: 'adj', en: 'willing to give and share', uz: 'saxiy, qo‘li ochiq' },
          { w: 'girlfriend', pos: 'n', en: 'a female romantic partner', uz: 'qiz (sevishgan)' },
          { w: 'grateful', pos: 'adj', en: 'feeling thankful', uz: 'minnatdor' },
          { w: 'guest', pos: 'n', en: 'a person you invite to your home/event', uz: 'mehmon' },
          { w: 'independent', pos: 'adj', en: 'not needing help from others', uz: 'mustaqil' },
          { w: 'introduce', pos: 'v', en: 'to tell people each other’s names', uz: 'tanishtirmoq' },
          { w: 'loving', pos: 'adj', en: 'showing love and affection', uz: 'mehribon' },
          { w: 'loyal', pos: 'adj', en: 'always faithful and supportive', uz: 'sodiq, vafodor' },
          { w: 'mood', pos: 'n', en: 'the way you feel at a particular time', uz: 'kayfiyat' },
          { w: 'neighbourhood', pos: 'n', en: 'the area around where you live', uz: 'mahalla, atrof' },
          { w: 'ordinary', pos: 'adj', en: 'normal; not special', uz: 'oddiy' },
          { w: 'patient', pos: 'adj', en: 'able to wait calmly', uz: 'sabrli' },
          { w: 'private', pos: 'adj', en: 'only for one person; not public', uz: 'shaxsiy, maxfiy' },
          { w: 'recognise', pos: 'v', en: 'to know someone/sth you have seen before', uz: 'tanimoq' },
          { w: 'relation', pos: 'n', en: 'a member of your family; a connection', uz: 'qarindosh; munosabat' },
          { w: 'rent', pos: 'v, n', en: 'to pay to use sth; the money paid', uz: 'ijaraga olmoq; ijara haqi' },
          { w: 'respect', pos: 'v, n', en: 'to admire someone; admiration', uz: 'hurmat qilmoq; hurmat' },
          { w: 'single', pos: 'adj', en: 'not married or in a relationship', uz: 'yolg‘iz, turmush qurmagan' },
          { w: 'stranger', pos: 'n', en: 'a person you do not know', uz: 'notanish odam, begona' },
          { w: 'trust', pos: 'v, n', en: 'to believe someone is honest; belief', uz: 'ishonmoq; ishonch' }
        ],
        phrasal: [
          { p: 'bring up', en: 'take care of a child until he or she becomes an adult', uz: 'tarbiyalamoq (bola)' },
          { p: 'fall out (with)', en: 'have an argument with sb and stop being friends', uz: 'urishib qolmoq, ajrashmoq (do‘stlik)' },
          { p: 'get on (with)', en: 'have a good relationship (with)', uz: 'chiqishmoq, til topmoq' },
          { p: 'go out with', en: 'be the boyfriend/girlfriend of', uz: 'uchrashmoq (sevishmoq)' },
          { p: 'grow up', en: 'become older (for children)', uz: 'ulg‘aymoq, voyaga yetmoq' },
          { p: 'let down', en: 'disappoint', uz: 'umidini puchga chiqarmoq, xafa qilmoq' },
          { p: 'look after', en: 'take care of', uz: 'qaramoq, g‘amxo‘rlik qilmoq' },
          { p: 'split up', en: 'end a relationship', uz: 'ajrashmoq (munosabatni tugatmoq)' }
        ],
        prepositional: [
          { p: 'by yourself', uz: 'o‘zing yolg‘iz' },
          { p: 'in common (with)', uz: '(... bilan) umumiy' },
          { p: 'in contact (with)', uz: '(... bilan) aloqada' },
          { p: 'in love (with)', uz: '(... ga) oshiq' },
          { p: 'on purpose', uz: 'ataylab' },
          { p: 'on your own', uz: 'mustaqil, yolg‘iz o‘zi' }
        ],
        formation: [
          { base: 'able', forms: 'ability, disabled, unable' },
          { base: 'admire', forms: 'admiration' },
          { base: 'care', forms: 'careful, careless' },
          { base: 'confident', forms: 'confidence' },
          { base: 'forgive', forms: 'forgave, forgiven, forgiveness' },
          { base: 'honest', forms: 'dishonest, honesty' },
          { base: 'introduce', forms: 'introduction' },
          { base: 'lie', forms: 'liar, lying' },
          { base: 'person', forms: 'personality, personal' },
          { base: 'relate', forms: 'relative, relation, relationship' }
        ],
        patterns: {
          adjectives: [
            { p: 'fond of', uz: '... ni yoqtiradigan' },
            { p: 'jealous of', uz: '... ga rashk qiladigan' },
            { p: 'kind to', uz: '... ga mehribon' },
            { p: 'married to', uz: '... ga uylangan/turmushga chiqqan' },
            { p: 'proud of', uz: '... dan faxrlanadigan' }
          ],
          verbs: [
            { p: 'admire sb for', uz: '(kimnidir) ... uchun qadrlamoq' },
            { p: 'apologise (to sb) for', uz: '(kimdandir) ... uchun kechirim so‘ramoq' },
            { p: 'argue (with sb) about', uz: '(kimdir bilan) ... haqida bahslashmoq' },
            { p: 'care about', uz: '... ga ahamiyat bermoq' },
            { p: 'chat (to sb) about', uz: '(kimdir bilan) ... haqida suhbatlashmoq' }
          ],
          nouns: [
            { p: 'an argument (with sb) about', uz: '(kimdir bilan) ... haqida bahs' },
            { p: 'a relationship with', uz: '... bilan munosabat' }
          ]
        }
      }

    ]
  };

  /* give each topic word a stable id for flashcards/test/progress */
  DEST.units.forEach(function (u) {
    u.topic.forEach(function (t, i) { t.id = u.id + '-' + (i + 1); });
  });

  VW.DESTB1 = DEST;
})();
