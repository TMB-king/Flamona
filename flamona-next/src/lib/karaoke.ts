"use client";
/* ============================================================
   Karaoke — songs that are free to sing, in two kinds.

   FIRST, Flamona's own. Words, melody and master are ours: the
   lyric is written to a level (present simple all the way
   through for A2, short repeated lines for B1) and the singer
   is asked to leave a gap after every line. Nobody licenses
   them to us and nobody can take them away.

   SECOND, songs out of copyright. Two things have to be true of
   one of those before it can sit here:

     1. the SONG is out of copyright — every one below was
        written before 1929, most of them long before; and
     2. the RECORDING is published under a licence that allows
        this — public domain, CC0, or CC BY with the performer
        named, which is what the credit line on each song does.

   Nothing here is a chart record with the vocals stripped out.
   These are real performances — a church congregation, a
   university choir, a 1921 Edison disc, an Air Force band —
   kept at archive.org, re-encoded small and served from our own
   storage so a phone on a slow connection still starts quickly.
   The `source` link on every song goes back to the original.

   The times on each line were not typed by hand: the recording
   was run through speech recognition for word timings, the true
   lyric was matched against what it heard, and the matches
   became anchors. They are close, not perfect — which is why
   the player carries a sync nudge the learner can use.

   Why karaoke belongs in a language app: a sung line is slower
   than a spoken one, it repeats, and it rhymes — three things
   that make English stick. And nobody minds repeating a song.
   ============================================================ */

export type KLevel = "A1" | "A2" | "B1" | "B2";
export type KPace = "slow" | "steady" | "fast";

export interface KLine {
  /** seconds into the recording */
  t: number;
  en: string;
  uz: string;
  /** one start time per word of `en`, so the line can light word by word
      rather than all at once. Same length as en.split(" "). */
  wt: number[];
}

export interface KWord { w: string; uz: string }

export interface Song {
  id: string;
  title: string;
  /** who wrote it, and when */
  wrote: string;
  year: number;
  place: string;
  /** who is singing on THIS recording, and how it was made */
  performer: string;
  recorded: string;
  licence: string;
  licenceUrl: string;
  /** the recording's page at archive.org — empty for Flamona's own songs */
  source: string;
  /** true when Flamona wrote and produced this one: words, music and master
      are ours, so there is no outside licence to honour and no source to link */
  own?: boolean;
  audio: string;
  /** the full-screen picture — an original photograph-style plate drawn for
      this song, not an album cover: see the karaoke/art folder in storage */
  art: string;
  /** seconds */
  duration: number;
  level: KLevel;
  pace: KPace;
  en: string;
  uz: string;
  lines: KLine[];
  words: KWord[];
}

export const SONGS: Song[] = [
  {
    id: "say-it-again",
    title: "Say It Again",
    wrote: "Flamona", year: 2026, place: "Uzbekistan",
    performer: "Flamona", recorded: "piano ballad · written for Flamona",
    licence: "Flamona original", licenceUrl: "https://flamona.app/terms",
    source: "", own: true,
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/say-it-again.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/say-it-again.webp",
    duration: 155, level: "B1", pace: "slow",
    en: "A Flamona original, written so that the chorus teaches what it is about: asking someone to repeat themselves, slowly, until you have it. Every line is short and the singer leaves a gap after each one.",
    uz: "Flamona uchun yozilgan qo'shiq — naqaroti o'zi nimani o'rgatayotganini aytadi: tushunguningizcha sekin takrorlashni so'rash. Har satr qisqa, ijrochi esa har satrdan keyin joy qoldiradi.",
    lines: [
      { t: 14.78, en: "I was quiet when you asked me why", uz: "Nega deb so'raganingda jim edim" , wt: [14.78, 15.74, 15.98, 16.58, 16.92, 17.16, 17.68, 18.1] },
      { t: 18.88, en: "I had the words but I let them die", uz: "So'zlarim bor edi, lekin ularni o'ldirdim" , wt: [18.88, 22.2, 22.66, 22.94, 23.42, 23.76, 24.0, 24.52, 25.04] },
      { t: 25.88, en: "Now the room is cold and the door is wide", uz: "Endi xona sovuq, eshik esa lang ochiq" , wt: [25.88, 27.12, 27.36, 28.0, 28.5, 29.26, 30.56, 30.74, 31.28, 32.06] },
      { t: 32.64, en: "And I am the only thing you left inside", uz: "Va ichkarida qoldirganing — faqat men" , wt: [32.64, 34.36, 34.76, 35.04, 35.38, 36.5, 37.1, 37.54, 38.08] },
      { t: 39.88, en: "Say it again, say it slow", uz: "Yana ayting, sekin ayting" , wt: [39.88, 41.42, 42.06, 43.86, 44.92, 45.58] },
      { t: 46.4, en: "Say the thing I need to know", uz: "Bilishim kerak bo'lgan narsani ayting" , wt: [46.4, 48.24, 48.94, 49.72, 50.68, 51.44, 52.26] },
      { t: 53.46, en: "I can learn it word by word", uz: "Men uni so'zma-so'z o'rgana olaman" , wt: [53.46, 54.52, 54.7, 55.16, 55.48, 55.94, 56.34] },
      { t: 57.46, en: "Say it again until I have heard", uz: "Eshitgunimcha yana ayting" , wt: [57.46, 58.52, 59.2, 60.16, 61.52, 62.16, 62.82] },
      { t: 65.78, en: "You were patient and I was scared", uz: "Siz sabrli edingiz, men qo'rqardim" , wt: [65.78, 67.06, 67.42, 68.04, 68.56, 69.04, 69.5] },
      { t: 70.52, en: "I counted every breath we shared", uz: "Birga olgan har nafasni sanadim" , wt: [70.52, 73.58, 74.22, 75.14, 75.72, 76.36] },
      { t: 77.52, en: "I know the ending, I know the start", uz: "Oxirini bilaman, boshini bilaman" , wt: [77.52, 78.76, 79.12, 79.82, 81.48, 82.14, 82.62, 83.3] },
      { t: 84.36, en: "I never learned the middle part", uz: "O'rtasini esa hech o'rganmadim" , wt: [84.36, 85.64, 86.4, 87.48, 88.18, 88.56] },
      { t: 89.16, en: "Say it again, say it slow", uz: "Yana ayting, sekin ayting" , wt: [89.16, 91.1, 91.74, 93.76, 94.64, 95.32] },
      { t: 96.22, en: "Say the thing I need to know", uz: "Bilishim kerak bo'lgan narsani ayting" , wt: [96.22, 97.98, 98.66, 99.64, 100.44, 101.18, 101.92] },
      { t: 103.18, en: "I can learn it word by word", uz: "Men uni so'zma-so'z o'rgana olaman" , wt: [103.18, 104.22, 104.44, 104.86, 105.2, 105.68, 106.1] },
      { t: 107.14, en: "Say it again until I have heard", uz: "Eshitgunimcha yana ayting" , wt: [107.14, 108.28, 108.88, 109.8, 111.2, 111.86, 112.52] },
      { t: 115.52, en: "One more line, one more try", uz: "Yana bir satr, yana bir urinish" , wt: [115.52, 116.84, 117.26, 118.06, 118.64, 119.16] },
      { t: 119.96, en: "I can say goodbye", uz: "Men xayr deya olaman" , wt: [119.96, 121.38, 121.56, 122.12] },
      { t: 127.48, en: "Say it again, say it slow", uz: "Yana ayting, sekin ayting" , wt: [127.48, 128.88, 129.06, 129.24, 129.42, 129.6] },
      { t: 130.46, en: "Say the thing I need to know", uz: "Bilishim kerak bo'lgan narsani ayting" , wt: [130.46, 132.26, 132.92, 133.84, 134.82, 135.44, 136.34] },
      { t: 137.28, en: "I can learn it word by word", uz: "Men uni so'zma-so'z o'rgana olaman" , wt: [137.28, 138.52, 138.78, 139.2, 139.52, 139.96, 140.38] },
      { t: 141.14, en: "Say it again until I have heard", uz: "Eshitgunimcha yana ayting" , wt: [141.14, 142.56, 143.18, 144.08, 145.54, 146.18, 146.76] },
    ],
    words: [
      { w: "again", uz: "yana" },
      { w: "slow", uz: "sekin" },
      { w: "word by word", uz: "so'zma-so'z" },
      { w: "scared", uz: "qo'rqqan" },
      { w: "patient", uz: "sabrli" },
      { w: "share", uz: "baham ko'rmoq" },
    ],
  },
  {
    id: "one-more-morning",
    title: "One More Morning",
    wrote: "Flamona", year: 2026, place: "Uzbekistan",
    performer: "Flamona", recorded: "indie pop · written for Flamona",
    licence: "Flamona original", licenceUrl: "https://flamona.app/terms",
    source: "", own: true,
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/one-more-morning.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/one-more-morning.webp",
    duration: 150, level: "A2", pace: "steady",
    en: "A Flamona original built almost entirely out of the present simple — I wake, I make, I take, I know — so a beginner can sing a whole song without meeting a tense they have not studied yet.",
    uz: "Flamona uchun yozilgan qo'shiq: deyarli butunlay Present Simple ustiga qurilgan — I wake, I make, I take, I know — shuning uchun boshlovchi hali o'rganmagan zamonga duch kelmay, butun qo'shiqni kuylay oladi.",
    lines: [
      { t: 19.7, en: "I wake up early, the sky is grey", uz: "Erta uyg'onaman, osmon kulrang" , wt: [19.7, 20.58, 21.0, 21.42, 22.2, 22.58, 22.88, 23.56] },
      { t: 24.02, en: "I make my coffee, I start my day", uz: "Qahvamni damlayman, kunimni boshlayman" , wt: [24.02, 25.68, 26.04, 26.34, 27.46, 27.62, 28.02, 28.48] },
      { t: 30.04, en: "I take the bus and I count the streets", uz: "Avtobusga chiqib, ko'chalarni sanayman" , wt: [30.04, 30.68, 31.08, 31.36, 31.78, 32.44, 32.7, 33.16, 33.54] },
      { t: 34.18, en: "I know the faces that I meet", uz: "Uchratgan yuzlarimni bilaman" , wt: [34.18, 35.8, 36.12, 36.38, 36.98, 38.14, 38.62] },
      { t: 40.04, en: "One more morning, one more page", uz: "Yana bir tong, yana bir sahifa" , wt: [40.04, 40.72, 41.4, 42.64, 43.22, 43.81] },
      { t: 44.4, en: "One more word, one more day", uz: "Yana bir so'z, yana bir kun" , wt: [44.4, 45.8, 46.46, 47.66, 48.26, 48.78] },
      { t: 49.34, en: "I am not finished, I am not done", uz: "Men tugamadim, men hali bitmadim" , wt: [49.34, 51.02, 51.42, 51.64, 52.6, 53.06, 53.36, 53.84] },
      { t: 54.6, en: "One more morning and I have begun", uz: "Yana bir tong — va men boshladim" , wt: [54.6, 55.88, 56.56, 57.34, 57.78, 58.04, 58.42] },
      { t: 70.2, en: "I was afraid to say my name", uz: "Ismimni aytishdan qo'rqardim" , wt: [70.2, 71.22, 71.64, 72.32, 73.04, 73.44, 73.94] },
      { t: 74.7, en: "I said it wrong, I said it again", uz: "Xato aytdim, yana aytdim" , wt: [74.7, 76.2, 76.64, 76.92, 77.62, 78.26, 78.48, 78.98] },
      { t: 79.72, en: "The city is loud, the city is wide", uz: "Shahar shovqinli, shahar keng" , wt: [79.72, 81.26, 81.82, 82.32, 82.98, 83.22, 83.72, 84.24] },
      { t: 84.76, en: "But I know the road, I know the ride", uz: "Ammo yo'lni bilaman, yurishni bilaman" , wt: [84.76, 86.14, 86.36, 86.72, 87.0, 88.0, 88.26, 88.54, 88.88] },
      { t: 89.38, en: "One more morning, one more page", uz: "Yana bir tong, yana bir sahifa" , wt: [89.38, 91.26, 91.88, 93.22, 93.74, 94.32] },
      { t: 94.9, en: "One more word, one more day", uz: "Yana bir so'z, yana bir kun" , wt: [94.9, 96.3, 96.96, 98.22, 98.76, 99.28] },
      { t: 99.98, en: "I am not finished, I am not done", uz: "Men tugamadim, men hali bitmadim" , wt: [99.98, 101.64, 101.98, 102.2, 102.92, 103.62, 103.86, 104.4] },
      { t: 105.12, en: "One more morning and I have begun", uz: "Yana bir tong — va men boshladim" , wt: [105.12, 106.46, 107.08, 107.82, 108.3, 108.62, 109.04] },
      { t: 120.22, en: "Slow is fine, slow is fine", uz: "Sekin bo'lsa ham mayli, sekin mayli" , wt: [120.22, 121.44, 122.08, 122.9, 123.9, 124.6] },
      { t: 125.22, en: "Every small step is mine", uz: "Har bir kichik qadam meniki" , wt: [125.22, 126.9, 127.5, 128.02, 128.44] },
      { t: 130.6, en: "One more morning, one more page", uz: "Yana bir tong, yana bir sahifa" , wt: [130.6, 131.7, 132.34, 133.5, 134.16, 134.78] },
      { t: 135.4, en: "One more word, one more day", uz: "Yana bir so'z, yana bir kun" , wt: [135.4, 136.72, 137.38, 138.68, 139.22, 139.72] },
      { t: 141.0, en: "I am not finished, I am not done", uz: "Men tugamadim, men hali bitmadim" , wt: [141.0, 142.06, 142.36, 142.66, 143.68, 144.02, 144.3, 144.76] },
      { t: 145.56, en: "One more morning and I have begun", uz: "Yana bir tong — va men boshladim" , wt: [145.56, 146.82, 147.48, 148.34, 148.74, 148.98, 149.34] },
    ],
    words: [
      { w: "wake up", uz: "uyg'onmoq" },
      { w: "start", uz: "boshlamoq" },
      { w: "count", uz: "sanamoq" },
      { w: "afraid", uz: "qo'rqqan" },
      { w: "loud", uz: "shovqinli" },
      { w: "step", uz: "qadam" },
    ],
  },
  {
    id: "amazing-grace",
    title: "Amazing Grace",
    wrote: "John Newton", year: 1779, place: "England",
    performer: "Highland Baptist Church Choir, Knoxville", recorded: "a cappella",
    licence: "CC BY 2.5", licenceUrl: "https://creativecommons.org/licenses/by/2.5/",
    source: "https://archive.org/details/HighlandBaptistChurchChoirAmazingGrace",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/amazing-grace.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/amazing-grace.webp",
    duration: 166, level: "A1", pace: "slow",
    en: "A hymn written by a sailor who had carried slaves and then turned against it. Sung slowly, by a whole room of people, with no instruments — every vowel is easy to catch.",
    uz: "Bir vaqtlar qul savdosida ishlagan, keyin unga qarshi chiqqan dengizchi yozgan madhiya. Sekin, cholg'usiz, butun bir xonada birga kuylanadi — har unli aniq eshitiladi.",
    lines: [
      { t: 2.72, en: "Amazing grace, how sweet the sound", uz: "Ajoyib inoyat, qanday shirin sado" , wt: [2.72, 4.12, 6.26, 7.04, 7.78, 9.7] },
      { t: 10.86, en: "That saved a wretch like me", uz: "Men kabi bechorani qutqargan" , wt: [10.86, 12.46, 13.66, 15.04, 16.78, 17.84] },
      { t: 19.94, en: "I once was lost, but now am found", uz: "Bir vaqtlar yo'qolgandim, endi topildim" , wt: [19.94, 22.06, 23.92, 24.92, 26.98, 27.66, 27.85, 28.03] },
      { t: 28.22, en: "Was blind, but now I see", uz: "Ko'r edim, endi ko'raman" , wt: [28.22, 28.4, 28.59, 28.77, 28.96, 30.8] },
      { t: 37.01, en: "'Twas grace that taught my heart to fear", uz: "Yuragimga qo'rquvni inoyat o'rgatdi" , wt: [37.01, 43.22, 44.78, 45.94, 47.4, 48.68, 50.62, 51.58] },
      { t: 53.58, en: "And grace my fears relieved", uz: "Va qo'rquvlarimni inoyat yengillatdi" , wt: [53.58, 54.58, 55.56, 58.07, 60.57] },
      { t: 63.08, en: "How precious did that grace appear", uz: "O'sha inoyat naqadar qimmatli tuyuldi" , wt: [63.08, 64.48, 65.93, 67.38, 68.92, 71.45] },
      { t: 73.98, en: "The hour I first believed", uz: "Birinchi bor ishongan onimda" , wt: [73.98, 75.08, 76.22, 77.82, 79.22] },
      { t: 83.54, en: "Through many dangers, toils and snares", uz: "Ko'p xatar, mehnat va tuzoqlar orqali" , wt: [83.54, 84.94, 86.34, 89.23, 92.12, 93.56] },
      { t: 95.0, en: "I have already come", uz: "Men allaqachon o'tib keldim" , wt: [95.0, 95.9, 97.04, 99.76] },
      { t: 103.07, en: "'Tis grace hath brought me safe thus far", uz: "Shu yergacha meni inoyat sog' olib keldi" , wt: [103.07, 106.38, 107.67, 108.96, 109.84, 111.24, 112.44, 114.5] },
      { t: 116.5, en: "And grace will lead me home", uz: "Va inoyat meni uyga yetaklaydi" , wt: [116.5, 117.58, 119.12, 120.35, 121.58, 123.45] },
      { t: 125.32, en: "When we've been there ten thousand years", uz: "U yerda o'n ming yil bo'lganimizda" , wt: [125.32, 126.84, 128.36, 129.88, 131.4, 132.6, 134.9] },
      { t: 137.46, en: "Bright shining as the sun", uz: "Quyoshdek yorqin porlab" , wt: [137.46, 138.3, 139.9, 143.0, 144.12] },
      { t: 146.64, en: "We've no less days to sing God's praise", uz: "Hamdni kuylashga kunimiz kamaymaydi" , wt: [146.64, 148.76, 149.44, 151.34, 152.66, 153.66, 155.42, 156.9] },
      { t: 157.8, en: "Than when we'd first begun", uz: "Endigina boshlaganimizdagidan" , wt: [157.8, 159.36, 160.76, 162.16, 163.34] },
    ],
    words: [
      { w: "grace", uz: "inoyat, marhamat" },
      { w: "wretch", uz: "bechora, notavon" },
      { w: "lost", uz: "yo'qolgan, adashgan" },
      { w: "blind", uz: "ko'r" },
      { w: "snare", uz: "tuzoq" },
      { w: "praise", uz: "hamd, maqtov" },
    ],
  },
  {
    id: "swing-low",
    title: "Swing Low, Sweet Chariot",
    wrote: "African-American spiritual", year: 1909, place: "USA",
    performer: "The Southern Four", recorded: "Edison Diamond Disc, 1921",
    licence: "Public domain", licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    source: "https://archive.org/details/EDIS-SRP-0196-01",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/swing-low.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/swing-low.webp",
    duration: 254, level: "A2", pace: "slow",
    en: "A spiritual sung by people held in slavery; the chariot was also a plan to escape north. This is a hundred-year-old disc, so you hear the room as well as the four voices.",
    uz: "Qullikdagi odamlar kuylagan ma'naviy qo'shiq; «arava» shimolga qochish rejasi ham edi. Bu yuz yillik plastinka — to'rt ovoz bilan birga xonaning o'zi ham eshitiladi.",
    lines: [
      { t: 1.34, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [1.34, 2.53, 3.73, 4.93] },
      { t: 6.13, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [6.13, 7.32, 8.52, 9.72, 10.26, 11.6] },
      { t: 12.95, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [12.95, 14.29, 15.64, 16.98] },
      { t: 18.33, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [18.33, 19.67, 21.02, 22.36, 22.94, 24.31] },
      { t: 25.68, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [25.68, 27.05, 28.42, 29.8] },
      { t: 31.17, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [31.17, 32.54, 33.91, 35.28, 35.96, 37.31] },
      { t: 38.67, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [38.67, 40.02, 41.37, 42.73] },
      { t: 44.08, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [44.08, 45.43, 46.79, 48.14, 48.82, 50.86] },
      { t: 52.9, en: "I looked over Jordan, and what did I see", uz: "Iordan tomon qaradim, nima ko'rdim" , wt: [52.9, 54.52, 54.98, 55.44, 56.14, 56.42, 56.66, 56.82, 57.12] },
      { t: 59.7, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [59.7, 60.38, 61.06, 61.44, 62.04, 63.87] },
      { t: 65.7, en: "A band of angels coming after me", uz: "Bir to'da farishta ortimdan kelyapti" , wt: [65.7, 66.08, 66.62, 67.38, 68.26, 68.86, 69.38] },
      { t: 71.64, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [71.64, 72.64, 73.64, 73.96, 74.7, 76.35] },
      { t: 78.01, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [78.01, 79.66, 81.31, 82.97] },
      { t: 84.62, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [84.62, 85.45, 86.28, 86.64, 87.24, 88.89] },
      { t: 90.54, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [90.54, 92.19, 93.84, 95.49] },
      { t: 97.14, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [97.14, 98.04, 98.94, 99.38, 100.12, 102.58] },
      { t: 105.04, en: "If you get there before I do", uz: "Agar mendan oldin yetib borsang" , wt: [105.04, 105.38, 105.84, 106.32, 107.04, 107.62, 108.3] },
      { t: 110.84, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [110.84, 111.58, 112.32, 112.7, 113.28, 115.16] },
      { t: 117.04, en: "Tell all my friends I'm coming too", uz: "Do'stlarimga ayt, men ham kelyapman" , wt: [117.04, 117.46, 118.26, 119.1, 119.8, 120.58, 120.94] },
      { t: 123.56, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [123.56, 124.49, 125.42, 125.84, 126.52, 128.27] },
      { t: 130.01, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [130.01, 131.76, 133.51, 135.25] },
      { t: 137.0, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [137.0, 137.76, 138.52, 138.88, 139.5, 141.14] },
      { t: 142.78, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [142.78, 144.42, 146.06, 147.7] },
      { t: 149.34, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [149.34, 150.19, 151.04, 151.46, 152.16, 154.54] },
      { t: 156.92, en: "I'm sometimes up and sometimes down", uz: "Goho yuqorida, goho pastdaman" , wt: [156.92, 157.66, 158.24, 158.92, 159.6, 160.1] },
      { t: 163.1, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [163.1, 163.83, 164.56, 164.94, 165.6, 167.46] },
      { t: 169.32, en: "But still my soul feels heavenly bound", uz: "Ammo ruhim hamon samoga yo'l olgan" , wt: [169.32, 169.9, 170.48, 171.2, 172.37, 173.53, 174.69] },
      { t: 175.86, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [175.86, 176.83, 177.8, 178.04, 178.72, 180.44] },
      { t: 182.17, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [182.17, 183.89, 185.61, 187.34] },
      { t: 189.06, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [189.06, 189.84, 190.62, 191.02, 191.6, 193.23] },
      { t: 194.87, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [194.87, 196.5, 198.13, 199.77] },
      { t: 201.4, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [201.4, 202.44, 203.48, 203.88, 204.58, 206.25] },
      { t: 207.92, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [207.92, 209.59, 211.26, 212.93] },
      { t: 214.6, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [214.6, 215.53, 216.46, 217.08, 217.64, 219.67] },
      { t: 221.69, en: "Swing low, sweet chariot", uz: "Pastga en, shirin arava" , wt: [221.69, 223.72, 225.75, 227.77] },
      { t: 229.8, en: "Coming for to carry me home", uz: "Meni uyga olib ketgani kelyapti" , wt: [229.8, 231.2, 232.6, 235.24, 237.28, 238.48] },
    ],
    words: [
      { w: "swing", uz: "tebranmoq, enmoq" },
      { w: "chariot", uz: "arava (qadimgi)" },
      { w: "carry", uz: "olib ketmoq" },
      { w: "band", uz: "to'da, guruh" },
      { w: "angel", uz: "farishta" },
      { w: "soul", uz: "ruh, jon" },
    ],
  },
  {
    id: "red-river-valley",
    title: "Red River Valley",
    wrote: "American folk song", year: 1879, place: "USA · Canada",
    performer: "Grant Raymond Barrett", recorded: "voice and guitar",
    licence: "CC BY 3.0", licenceUrl: "https://creativecommons.org/licenses/by/3.0/us/",
    source: "https://archive.org/details/RedRiverValley-AmericanFolkSong-PerformedByGrantR.Barrett",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/red-river-valley.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/red-river-valley.webp",
    duration: 128, level: "A2", pace: "slow",
    en: "Someone is leaving the valley and someone else is asking them to stay. One voice, one guitar, and every word sits exactly on the beat — the easiest song here to sing along with.",
    uz: "Kimdir vodiydan ketyapti, kimdir qolishini so'rayapti. Bitta ovoz, bitta gitara, har so'z zarbga aniq tushadi — bu yerdagi eng oson qo'shiq.",
    lines: [
      { t: 0.0, en: "From this valley they say you are going", uz: "Bu vodiydan ketyapsan deyishadi" , wt: [0.0, 0.68, 1.04, 1.74, 2.22, 2.64, 3.34, 3.74] },
      { t: 5.5, en: "We will miss your bright eyes and sweet smile", uz: "Yorqin ko'zlaring va shirin tabassumingni sog'inamiz" , wt: [5.5, 6.28, 6.6, 7.08, 7.46, 7.94, 8.58, 8.92, 9.42] },
      { t: 12.0, en: "For they say you are taking the sunshine", uz: "Chunki quyoshni olib ketasan deyishadi" , wt: [12.0, 12.62, 12.88, 13.24, 13.8, 14.14, 14.7, 15.3] },
      { t: 17.5, en: "That brightens our pathway a while", uz: "Yo'limizni bir zum yoritgan quyoshni" , wt: [17.5, 18.36, 19.6, 19.92, 20.64, 21.28] },
      { t: 24.0, en: "Won't you think of the valley you're leaving", uz: "Tashlab ketayotgan vodiyni bir o'yla" , wt: [24.0, 24.62, 24.8, 25.24, 25.72, 26.04, 26.68, 27.36] },
      { t: 29.0, en: "Oh how lonely, how sad it will be", uz: "Qanday yolg'iz, qanday g'amgin bo'ladi" , wt: [29.0, 29.98, 30.2, 30.8, 31.38, 31.76, 32.2, 32.62] },
      { t: 34.5, en: "Oh think of the fond heart that you're breaking", uz: "Sindirayotgan mehribon yurakni o'yla" , wt: [34.5, 35.6, 35.92, 36.42, 36.78, 37.2, 37.68, 38.08, 38.54] },
      { t: 40.0, en: "And the grief you are causing me", uz: "Va menga berayotgan alamingni" , wt: [40.0, 41.14, 41.58, 42.2, 43.08, 43.64, 44.36] },
      { t: 46.96, en: "Come and sit by my side if you love me", uz: "Sevsang, kelib yonimga o'tir" , wt: [46.96, 48.02, 48.36, 48.66, 49.24, 49.56, 50.24, 50.8, 51.0, 51.48] },
      { t: 53.32, en: "Do not hasten to bid me adieu", uz: "Xayrlashishga shoshilma" , wt: [53.32, 54.12, 54.48, 55.4, 55.81, 56.22, 57.77] },
      { t: 59.32, en: "But remember the Red River Valley", uz: "Qizil Daryo vodiysini esla" , wt: [59.32, 60.22, 60.88, 61.72, 62.3, 63.06] },
      { t: 65.32, en: "And the man that has loved you so true", uz: "Va seni shunchalar sodiq sevgan odamni" , wt: [65.32, 66.4, 66.66, 67.42, 68.18, 68.38, 68.86, 69.28, 69.7] },
      { t: 72.12, en: "I have promised you, darling, that never", uz: "Senga va'da bergandim, azizim" , wt: [72.12, 73.52, 73.76, 74.56, 75.06, 75.66, 76.4] },
      { t: 78.28, en: "Will a word from my lips cause you pain", uz: "Lablarimdan chiqqan so'z seni og'ritmaydi" , wt: [78.28, 79.3, 79.54, 79.98, 80.32, 80.8, 81.28, 81.8, 82.18] },
      { t: 84.22, en: "And my life it will be yours forever", uz: "Va hayotim abadiy seniki bo'ladi" , wt: [84.22, 85.38, 85.68, 86.24, 86.66, 86.86, 87.32, 87.9] },
      { t: 90.44, en: "If you only will love me again", uz: "Faqat meni yana sevsang bas" , wt: [90.44, 91.46, 91.7, 92.52, 93.14, 93.74, 94.1] },
      { t: 96.68, en: "Come and sit by my side if you love me", uz: "Sevsang, kelib yonimga o'tir" , wt: [96.68, 97.7, 98.02, 98.38, 98.94, 99.18, 99.84, 100.4, 100.56, 101.06] },
      { t: 102.98, en: "Do not hasten to bid me adieu", uz: "Xayrlashishga shoshilma" , wt: [102.98, 103.68, 104.1, 105.0, 105.4, 105.8, 107.23] },
      { t: 108.66, en: "But remember the Red River Valley", uz: "Qizil Daryo vodiysini esla" , wt: [108.66, 109.9, 110.54, 111.4, 111.98, 112.6] },
      { t: 114.98, en: "And the man that has loved you so true", uz: "Va seni shunchalar sodiq sevgan odamni" , wt: [114.98, 116.04, 116.38, 117.12, 118.2, 118.44, 119.06, 119.48, 120.06] },
    ],
    words: [
      { w: "valley", uz: "vodiy" },
      { w: "miss", uz: "sog'inmoq" },
      { w: "brighten", uz: "yoritmoq" },
      { w: "hasten", uz: "shoshilmoq" },
      { w: "adieu", uz: "alvido" },
      { w: "grief", uz: "qayg'u, alam" },
    ],
  },
  {
    id: "shenandoah",
    title: "Shenandoah",
    wrote: "American river song", year: 1882, place: "USA",
    performer: "Drake University Choir", recorded: "choir tour, 2012",
    licence: "CC0 1.0", licenceUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    source: "https://archive.org/details/Shenandoah-DrakeChoirTour2012",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/shenandoah.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/shenandoah.webp",
    duration: 245, level: "B1", pace: "slow",
    en: "A song that began with boatmen on the Missouri and ended up everywhere. The lines are long and held, so it is a good one for practising vowels rather than speed.",
    uz: "Missuri daryosidagi qayiqchilardan boshlanib, hamma joyga tarqalgan qo'shiq. Satrlar uzun va cho'zilgan — tezlikni emas, unli tovushlarni mashq qilishga yaxshi.",
    lines: [
      { t: 0.0, en: "Oh Shenandoah, I long to see you", uz: "Ey Shenandoa, seni ko'rishni istayman" , wt: [0.0, 0.92, 4.14, 4.22, 4.48, 4.98, 5.64] },
      { t: 8.06, en: "Away, you rolling river", uz: "Uzoqda, ey oqar daryo" , wt: [8.06, 10.49, 12.91, 15.34] },
      { t: 17.76, en: "Oh Shenandoah, I long to see you", uz: "Ey Shenandoa, seni ko'rishni istayman" , wt: [17.76, 18.24, 21.56, 21.64, 21.92, 22.36, 22.96] },
      { t: 25.32, en: "Away, I'm bound away", uz: "Uzoqqa, men uzoqqa ketyapman" , wt: [25.32, 27.69, 30.05, 32.41] },
      { t: 34.78, en: "'Cross the wide Missouri", uz: "Keng Missuri ortiga" , wt: [34.78, 37.14, 40.31, 43.47] },
      { t: 46.64, en: "I long to see your smiling valley", uz: "Kulgan vodiyingni ko'rishni istayman" , wt: [46.64, 47.26, 47.72, 48.18, 49.54, 50.58, 51.46] },
      { t: 54.1, en: "Away, you rolling river", uz: "Uzoqda, ey oqar daryo" , wt: [54.1, 56.74, 59.38, 62.02] },
      { t: 64.66, en: "I long to see your smiling valley", uz: "Kulgan vodiyingni ko'rishni istayman" , wt: [64.66, 65.34, 65.76, 66.22, 67.42, 68.76, 69.56] },
      { t: 72.08, en: "Away, I'm bound away", uz: "Uzoqqa, men uzoqqa ketyapman" , wt: [72.08, 74.61, 77.13, 79.65] },
      { t: 82.18, en: "'Cross the wide Missouri", uz: "Keng Missuri ortiga" , wt: [82.18, 84.7, 88.82, 92.94] },
      { t: 97.06, en: "Oh Shenandoah, I long to see you", uz: "Ey Shenandoa, seni ko'rishni istayman" , wt: [97.06, 98.46, 99.02, 99.44, 101.94, 102.98, 103.06] },
      { t: 105.95, en: "Away, you rolling river", uz: "Uzoqda, ey oqar daryo" , wt: [105.95, 108.92, 111.88, 114.85] },
      { t: 117.82, en: "Oh Shenandoah, I long to see you", uz: "Ey Shenandoa, seni ko'rishni istayman" , wt: [117.82, 119.22, 121.18, 121.48, 122.38, 125.82, 134.52] },
      { t: 135.28, en: "Away, I'm bound away", uz: "Uzoqqa, men uzoqqa ketyapman" , wt: [135.28, 136.04, 136.8, 137.56] },
      { t: 138.32, en: "'Cross the wide Missouri", uz: "Keng Missuri ortiga" , wt: [138.32, 139.08, 139.84, 140.6] },
      { t: 141.36, en: "Oh Shenandoah, I long to see you", uz: "Ey Shenandoa, seni ko'rishni istayman" , wt: [141.36, 143.44, 147.84, 148.76, 149.16, 150.78, 151.38] },
      { t: 152.8, en: "Away, you rolling river", uz: "Uzoqda, ey oqar daryo" , wt: [152.8, 154.22, 155.64, 157.06] },
      { t: 158.48, en: "Oh Shenandoah, I long to see you", uz: "Ey Shenandoa, seni ko'rishni istayman" , wt: [158.48, 159.92, 162.7, 166.88, 167.34, 167.8, 168.42] },
      { t: 172.61, en: "Away, I'm bound away", uz: "Uzoqqa, men uzoqqa ketyapman" , wt: [172.61, 176.8, 180.99, 185.18] },
      { t: 189.38, en: "'Cross the wide Missouri", uz: "Keng Missuri ortiga" , wt: [189.38, 193.57, 197.76, 201.95] },
      { t: 206.14, en: "Oh Shenandoah", uz: "Ey Shenandoa" , wt: [206.14, 209.22] },
    ],
    words: [
      { w: "long to", uz: "juda istamoq, intilmoq" },
      { w: "rolling", uz: "oqayotgan, dumalayotgan" },
      { w: "bound away", uz: "yo'lga chiqqan" },
      { w: "'cross", uz: "across — narigi tomonga" },
      { w: "wide", uz: "keng" },
      { w: "valley", uz: "vodiy" },
    ],
  },
  {
    id: "danny-boy",
    title: "Danny Boy",
    wrote: "Frederic Weatherly", year: 1913, place: "Ireland",
    performer: "Dr Tom Benjamin", recorded: "voice and piano",
    licence: "CC BY 2.5", licenceUrl: "https://creativecommons.org/licenses/by/2.5/au/",
    source: "https://archive.org/details/DannyBoylondonderryAir",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/danny-boy.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/danny-boy.webp",
    duration: 206, level: "B1", pace: "slow",
    en: "An English lawyer put these words to an old Irish air, and the Irish kept them. It is a parent saying goodbye to a son who is leaving — and saying it very carefully.",
    uz: "Ingliz huquqshunosi bu so'zlarni eski irland kuyiga qo'ygan, irlandlar esa o'zlariniki qilib olgan. Bu — ketayotgan o'g'li bilan xayrlashayotgan ota-onaning ehtiyotkor so'zlari.",
    lines: [
      { t: 9.41, en: "Oh Danny Boy, the pipes, the pipes are calling", uz: "Ey Denni, nay sadolari chaqiryapti" , wt: [9.41, 10.56, 11.0, 13.66, 13.96, 15.02, 15.12, 16.12, 17.89] },
      { t: 19.65, en: "From glen to glen, and down the mountain side", uz: "Vodiydan vodiyga, tog' yonbag'ri bo'ylab" , wt: [19.65, 21.41, 23.18, 24.95, 26.71, 28.47, 30.24, 30.66, 31.09] },
      { t: 31.51, en: "The summer's gone, and all the flowers are dying", uz: "Yoz o'tdi, gullar so'lmoqda" , wt: [31.51, 31.94, 32.36, 34.14, 35.1, 35.74, 36.14, 37.62, 39.11] },
      { t: 40.59, en: "'Tis you, 'tis you must go and I must bide", uz: "Sen ketishing kerak, men esa qolaman" , wt: [40.59, 42.08, 42.55, 43.02, 44.07, 45.13, 46.18, 47.02, 47.68, 49.72] },
      { t: 51.76, en: "But come ye back when summer's in the meadow", uz: "Lekin qayt, yaylovga yoz kirganda" , wt: [51.76, 52.58, 52.98, 53.42, 54.36, 56.18, 57.46, 58.12, 58.72] },
      { t: 60.62, en: "Or when the valley's hushed and white with snow", uz: "Yo vodiy sokin va qordan oppoq bo'lganda" , wt: [60.62, 63.4, 63.8, 64.08, 66.32, 67.76, 68.24, 68.72, 69.22] },
      { t: 70.93, en: "'Tis I'll be here in sunshine or in shadow", uz: "Quyoshdami, soyadami — men shu yerdaman" , wt: [70.93, 72.65, 74.36, 74.97, 75.58, 76.9, 77.68, 79.28, 81.25] },
      { t: 83.22, en: "Oh Danny Boy, oh Danny Boy, I love you so", uz: "Ey Denni, ey Denni, seni juda sevaman" , wt: [83.22, 84.42, 84.7, 86.36, 86.88, 87.46, 89.36, 89.92, 90.06, 90.28] },
      { t: 105.44, en: "But when ye come, and all the flowers are dying", uz: "Sen kelganingda, gullar so'lgan bo'lsa" , wt: [105.44, 105.52, 105.9, 106.34, 107.3, 108.88, 109.62, 109.98, 111.37, 112.75] },
      { t: 114.14, en: "If I am dead, as dead I well may be", uz: "Agar men o'lgan bo'lsam — bo'lishim ham mumkin" , wt: [114.14, 115.54, 116.2, 116.58, 117.96, 119.34, 120.28, 121.66, 123.03, 124.41] },
      { t: 125.78, en: "You'll come and find the place where I am lying", uz: "Kelib yotgan joyimni topasan" , wt: [125.78, 127.18, 127.48, 127.8, 128.68, 129.96, 130.46, 131.2, 132.24, 132.52] },
      { t: 135.58, en: "And kneel and say an Ave there for me", uz: "Tiz cho'kib men uchun bir duo aytasan" , wt: [135.58, 137.23, 138.88, 139.53, 140.19, 140.84, 141.5, 142.4, 143.04] },
      { t: 146.08, en: "And I shall hear, though soft you tread above me", uz: "Sekin yursang ham, men eshitaman" , wt: [146.08, 147.46, 147.84, 148.2, 149.66, 151.12, 152.08, 152.3, 152.78, 154.02] },
      { t: 155.76, en: "And all my dreams will warm and sweeter be", uz: "Va barcha tushlarim iliq, shirin bo'ladi" , wt: [155.76, 158.3, 158.54, 158.82, 159.92, 160.82, 162.01, 163.2, 165.63] },
      { t: 168.06, en: "If you'll not fail to tell me that you love me", uz: "Sevishingni aytishni unutmasang" , wt: [168.06, 168.72, 169.04, 169.34, 170.0, 171.3, 172.22, 172.88, 173.68, 174.88, 175.78] },
      { t: 178.54, en: "I'll simply sleep in peace until you come to me", uz: "Sen kelguningcha tinch uxlayveraman" , wt: [178.54, 179.66, 180.2, 180.82, 181.34, 182.16, 182.72, 184.54, 184.94, 185.28] },
      { t: 189.82, en: "Oh Danny Boy, oh Danny Boy, I love you so", uz: "Ey Denni, ey Denni, seni juda sevaman" , wt: [189.82, 190.1, 190.4, 191.98, 192.34, 193.06, 195.12, 195.44, 196.0, 196.32] },
    ],
    words: [
      { w: "glen", uz: "tor vodiy" },
      { w: "bide", uz: "qolmoq, kutmoq" },
      { w: "meadow", uz: "yaylov, o'tloq" },
      { w: "hushed", uz: "jimjit" },
      { w: "tread", uz: "qadam bosmoq" },
      { w: "in peace", uz: "tinch" },
    ],
  },
  {
    id: "greensleeves",
    title: "Greensleeves",
    wrote: "English traditional", year: 1580, place: "England",
    performer: "Dr Tom Benjamin", recorded: "voice and guitar",
    licence: "CC BY 2.5", licenceUrl: "https://creativecommons.org/licenses/by/2.5/au/",
    source: "https://archive.org/details/Greensleeves_394",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/greensleeves.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/greensleeves.webp",
    duration: 397, level: "B2", pace: "steady",
    en: "Registered in London in 1580 and never out of use since. The English is old — thou, thee, thy — which is exactly why it is worth reading: this is the English of Shakespeare's street.",
    uz: "1580-yilda Londonda ro'yxatdan o'tgan va o'shandan beri kuylanadi. Tili eski — thou, thee, thy — aynan shuning uchun o'qishga arziydi: bu Shekspir ko'chasining ingliz tili.",
    lines: [
      { t: 7.09, en: "Alas, my love, you do me wrong", uz: "Afsus, sevgilim, menga jabr qilding" , wt: [7.09, 8.52, 9.74, 11.46, 12.08, 12.52, 13.51] },
      { t: 14.5, en: "To cast me off discourteously", uz: "Meni beodob tashlab ketib" , wt: [14.5, 16.34, 17.18, 19.11, 21.05] },
      { t: 22.98, en: "For I have loved you well and long", uz: "Axir seni chin va uzoq sevdim" , wt: [22.98, 24.22, 24.9, 25.88, 26.6, 27.48, 28.48, 30.3] },
      { t: 31.2, en: "Delighting in your company", uz: "Suhbatingdan zavqlanib" , wt: [31.2, 33.58, 33.88, 34.34] },
      { t: 39.04, en: "Greensleeves was all my joy", uz: "Yashil yeng — butun quvonchim edi" , wt: [39.04, 43.74, 44.06, 44.72, 45.9] },
      { t: 48.42, en: "Greensleeves was my delight", uz: "Yashil yeng — mening shodligim" , wt: [48.42, 50.94, 51.84, 52.76] },
      { t: 55.9, en: "Greensleeves was my heart of gold", uz: "Yashil yeng — oltin yuragim" , wt: [55.9, 59.04, 59.36, 60.12, 60.96, 61.98] },
      { t: 62.78, en: "And who but my Lady Greensleeves", uz: "Mening Yashil yeng xonimimdan bo'lak kim" , wt: [62.78, 64.2, 64.78, 65.76, 66.16, 68.21] },
      { t: 70.25, en: "Thy vows you've broken, like my heart", uz: "Qasamlaringni sindirding, yuragimdek" , wt: [70.25, 72.3, 73.2, 73.84, 74.46, 77.34, 77.76] },
      { t: 78.23, en: "Oh, why did you so enrapture me", uz: "Nega meni bunchalar maftun etding" , wt: [78.23, 78.7, 80.7, 81.72, 83.05, 84.37, 85.7] },
      { t: 86.99, en: "Now I remain in a world apart", uz: "Endi men boshqa bir olamda qoldim" , wt: [86.99, 88.28, 88.76, 90.06, 92.14, 92.38, 92.92] },
      { t: 94.28, en: "But my heart remains in captivity", uz: "Yuragim esa asirlikda qoldi" , wt: [94.28, 95.76, 96.08, 96.66, 97.5, 98.64] },
      { t: 99.96, en: "I have been ready at your hand", uz: "Men doim qo'ling ostida hozir edim" , wt: [99.96, 104.4, 104.94, 105.76, 106.4, 108.92, 109.28] },
      { t: 110.26, en: "To grant whatever you would crave", uz: "Nimani istasang, berishga tayyor" , wt: [110.26, 111.48, 112.7, 113.7, 116.46, 117.54] },
      { t: 118.26, en: "I have both wagered life and land", uz: "Jonimni ham, yerimni ham tikdim" , wt: [118.26, 120.2, 120.88, 121.74, 124.02, 124.6, 126.24] },
      { t: 127.02, en: "Your love and good-will for to have", uz: "Sevging va rizoligingni olish uchun" , wt: [127.02, 128.14, 128.74, 129.52, 130.44, 131.7, 132.04] },
      { t: 133.16, en: "If you intend thus to disdain", uz: "Agar shu tarzda mensimay yursang" , wt: [133.16, 136.28, 136.96, 138.32, 140.28, 141.1] },
      { t: 142.46, en: "It does the more enrapture me", uz: "Bu meni battar maftun qiladi" , wt: [142.46, 144.16, 144.78, 145.62, 147.54, 149.46] },
      { t: 150.04, en: "And even so, I still remain", uz: "Va shunday bo'lsa-da, men hamon" , wt: [150.04, 152.5, 153.16, 153.92, 155.98, 156.7] },
      { t: 158.32, en: "A lover in captivity", uz: "Asirlikdagi oshiq bo'lib qolaman" , wt: [158.32, 160.14, 160.52, 161.96] },
      { t: 166.76, en: "Greensleeves was all my joy", uz: "Yashil yeng — butun quvonchim edi" , wt: [166.76, 171.56, 171.94, 172.94, 173.66] },
      { t: 176.41, en: "Greensleeves was my delight", uz: "Yashil yeng — mening shodligim" , wt: [176.41, 179.16, 179.84, 180.76] },
      { t: 183.97, en: "Greensleeves was my heart of gold", uz: "Yashil yeng — oltin yuragim" , wt: [183.97, 187.18, 187.54, 188.16, 189.2, 189.82] },
      { t: 190.54, en: "And who but my Lady Greensleeves", uz: "Mening Yashil yeng xonimimdan bo'lak kim" , wt: [190.54, 192.2, 192.74, 193.42, 193.98, 196.58] },
      { t: 199.18, en: "My men were clothed all in green", uz: "Odamlarim boshdan-oyoq yashil kiyingan" , wt: [199.18, 200.26, 201.14, 201.66, 204.66, 205.52, 206.22] },
      { t: 206.8, en: "And they did ever wait on thee", uz: "Va doim senga xizmat qilishgan" , wt: [206.8, 207.9, 208.46, 209.88, 210.62, 213.0, 213.68] },
      { t: 214.3, en: "All this was gallant to be seen", uz: "Bularning bari ko'rkam ko'rinardi" , wt: [214.3, 216.9, 217.54, 217.88, 218.8, 221.24, 221.66] },
      { t: 222.72, en: "And yet thou wouldst not love me", uz: "Shunda ham meni sevmading" , wt: [222.72, 223.92, 225.12, 225.95, 226.78, 228.22, 229.66] },
      { t: 231.1, en: "Thou couldst desire no earthly thing", uz: "Yer yuzida istaganing bo'lmadi" , wt: [231.1, 232.5, 233.52, 234.52, 236.24, 237.32] },
      { t: 238.24, en: "But still thou hadst it readily", uz: "Hammasi darhol muhayyo edi" , wt: [238.24, 240.12, 240.78, 241.72, 242.64, 243.52] },
      { t: 246.84, en: "Thy music still to play and sing", uz: "Kuying doim chalinib, kuylanardi" , wt: [246.84, 248.04, 249.56, 250.4, 251.9, 252.44, 253.88] },
      { t: 254.56, en: "And yet thou wouldst not love me", uz: "Shunda ham meni sevmading" , wt: [254.56, 256.22, 256.78, 258.04, 259.3, 259.9, 261.18] },
      { t: 262.46, en: "Well, I will pray to God on high", uz: "Mayli, ulug' Tangriga duo qilaman" , wt: [262.46, 264.18, 265.16, 265.68, 266.52, 267.64, 268.84, 269.84] },
      { t: 270.78, en: "That thou my constancy mayst see", uz: "Sadoqatimni ko'rishing uchun" , wt: [270.78, 272.14, 272.76, 273.4, 274.94, 276.48] },
      { t: 277.78, en: "And that yet once before I die", uz: "Va o'lmasimdan avval bir marta" , wt: [277.78, 280.22, 281.06, 281.74, 282.74, 284.14, 285.58] },
      { t: 286.2, en: "Thou wilt vouchsafe to love me", uz: "Meni sevishga rozi bo'lishing uchun" , wt: [286.2, 287.58, 288.97, 290.36, 291.74, 291.96] },
      { t: 311.62, en: "Greensleeves, now farewell, adieu", uz: "Yashil yeng, endi xayr, alvido" , wt: [311.62, 331.28, 331.78, 333.74] },
      { t: 335.7, en: "To God I pray to prosper thee", uz: "Tangridan senga barakot so'rayman" , wt: [335.7, 336.4, 337.62, 338.2, 338.8, 340.46, 341.68] },
      { t: 342.44, en: "For I am still thy lover true", uz: "Chunki men hamon sodiq oshiqingman" , wt: [342.44, 344.38, 345.4, 345.9, 346.54, 348.5, 349.38] },
      { t: 351.78, en: "Come once again and love me", uz: "Yana bir bor kel va meni sev" , wt: [351.78, 352.48, 353.42, 354.48, 355.98, 356.3] },
      { t: 360.08, en: "Greensleeves was all my joy", uz: "Yashil yeng — butun quvonchim edi" , wt: [360.08, 363.86, 364.2, 365.14, 366.16] },
      { t: 368.77, en: "Greensleeves was my delight", uz: "Yashil yeng — mening shodligim" , wt: [368.77, 371.38, 372.0, 373.02] },
      { t: 376.24, en: "Greensleeves was my heart of gold", uz: "Yashil yeng — oltin yuragim" , wt: [376.24, 379.46, 380.02, 380.62, 381.74, 382.2] },
      { t: 382.98, en: "And who but my Lady Greensleeves", uz: "Mening Yashil yeng xonimimdan bo'lak kim" , wt: [382.98, 384.46, 385.2, 385.98, 386.48, 387.91] },
    ],
    words: [
      { w: "alas", uz: "afsus" },
      { w: "cast off", uz: "tashlab ketmoq" },
      { w: "discourteously", uz: "beodoblik bilan" },
      { w: "captivity", uz: "asirlik" },
      { w: "disdain", uz: "mensimaslik" },
      { w: "thou / thee / thy", uz: "sen / senga / sening (eski)" },
    ],
  },
  {
    id: "aura-lea",
    title: "Aura Lea",
    wrote: "W. W. Fosdick & George R. Poulton", year: 1861, place: "USA",
    performer: "Dr Tom Benjamin", recorded: "voice and guitar",
    licence: "CC BY 2.5", licenceUrl: "https://creativecommons.org/licenses/by/2.5/au/",
    source: "https://archive.org/details/AuraLeaauraLee",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/aura-lea.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/aura-lea.webp",
    duration: 198, level: "B1", pace: "slow",
    en: "A Civil War song about a girl with golden hair. Ninety-five years later Elvis Presley borrowed the tune for Love Me Tender — this is where that melody comes from.",
    uz: "Fuqarolar urushi davridagi, oltin sochli qiz haqidagi qo'shiq. To'qson besh yildan keyin Elvis Presli shu kuyni Love Me Tender uchun olgan — o'sha ohang shu yerdan.",
    lines: [
      { t: 11.31, en: "As the blackbird in the spring", uz: "Bahorda qora qush kabi" , wt: [11.31, 12.46, 12.62, 13.58, 14.78, 14.98] },
      { t: 16.43, en: "'Neath the willow tree", uz: "Majnuntol ostida" , wt: [16.43, 17.88, 18.22, 19.12] },
      { t: 21.39, en: "Sat and piped, I heard him sing", uz: "O'tirib sayradi, eshitdim kuylashini" , wt: [21.39, 23.66, 24.59, 25.52, 26.14, 26.4, 26.62] },
      { t: 28.14, en: "Singing Aura Lea", uz: "Aura Leani kuylashini" , wt: [28.14, 29.66, 31.19] },
      { t: 32.71, en: "Aura Lea, Aura Lea", uz: "Aura Lea, Aura Lea" , wt: [32.71, 34.23, 35.75, 37.28] },
      { t: 38.8, en: "Maid with golden hair", uz: "Oltin sochli qiz" , wt: [38.8, 40.32, 40.7, 41.4] },
      { t: 44.7, en: "Sunshine came along with thee", uz: "Quyosh sen bilan birga keldi" , wt: [44.7, 46.1, 46.9, 48.28, 48.86] },
      { t: 50.6, en: "And swallows in the air", uz: "Va havoda qaldirg'ochlar" , wt: [50.6, 51.5, 52.18, 53.14, 53.58] },
      { t: 54.96, en: "In thy blush the rose was born", uz: "Yuzing qizarganda atirgul tug'ildi" , wt: [54.96, 56.34, 57.72, 59.72, 59.88, 60.18, 60.46] },
      { t: 62.7, en: "Music, when you spake", uz: "Gapirganingda — musiqa" , wt: [62.7, 63.18, 64.34, 65.68] },
      { t: 67.02, en: "Through thine azure eye the morn", uz: "Moviy ko'zingdan tong" , wt: [67.02, 68.36, 69.7, 70.28, 70.9, 71.58] },
      { t: 73.46, en: "Sparkling seemed to break", uz: "Yarqirab otayotgandek edi" , wt: [73.46, 74.42, 75.76, 76.14] },
      { t: 77.8, en: "Aura Lea, Aura Lea", uz: "Aura Lea, Aura Lea" , wt: [77.8, 79.45, 81.11, 82.76] },
      { t: 84.42, en: "Birds of crimson wing", uz: "Qizil qanotli qushlar" , wt: [84.42, 85.22, 86.1, 88.11] },
      { t: 90.12, en: "Never song have sung to me", uz: "Menga hech qachon kuylamagan" , wt: [90.12, 91.26, 92.4, 93.04, 93.68, 94.18] },
      { t: 95.82, en: "As in that sweet spring", uz: "O'sha shirin bahordagidek" , wt: [95.82, 96.44, 96.66, 98.56, 99.02] },
      { t: 100.75, en: "Aura Lea, the bird may flee", uz: "Aura Lea, qush uchib ketar" , wt: [100.75, 102.47, 104.2, 104.68, 105.04, 105.36] },
      { t: 107.94, en: "The willow's golden hair", uz: "Majnuntolning oltin sochi" , wt: [107.94, 108.1, 109.18, 109.76] },
      { t: 112.76, en: "Swing through winter fitfully", uz: "Qish bo'yi notekis tebranar" , wt: [112.76, 114.16, 115.0, 116.04] },
      { t: 118.74, en: "On the stormy air", uz: "Bo'ronli havoda" , wt: [118.74, 119.56, 119.86, 120.94] },
      { t: 123.66, en: "Yet if thy blue eyes I see", uz: "Ammo moviy ko'zingni ko'rsam" , wt: [123.66, 125.24, 125.66, 126.16, 126.52, 127.28, 127.9] },
      { t: 129.35, en: "Gloom will soon depart", uz: "G'ussa tezda tarqaydi" , wt: [129.35, 130.8, 131.16, 132.12] },
      { t: 135.04, en: "For to me, sweet Aura Lea", uz: "Chunki men uchun, shirin Aura Lea" , wt: [135.04, 136.44, 136.78, 138.12, 139.17, 140.23] },
      { t: 141.28, en: "Is sunshine through the heart", uz: "Yurakdan o'tgan quyoshdir" , wt: [141.28, 141.58, 142.08, 143.34, 143.66] },
      { t: 146.52, en: "When the mistletoe was green", uz: "Mistlto yashil bo'lganda" , wt: [146.52, 147.92, 148.62, 149.62, 150.44] },
      { t: 151.94, en: "Midst the winter's snows", uz: "Qish qorlari orasida" , wt: [151.94, 153.44, 153.7, 155.7] },
      { t: 157.7, en: "Sunshine in thy face was seen", uz: "Yuzingda quyosh ko'rinardi" , wt: [157.7, 159.1, 160.34, 160.84, 161.7, 161.96] },
      { t: 163.88, en: "Kissing lips of rose", uz: "Atirgul lablarni o'pib" , wt: [163.88, 164.98, 165.98, 166.6] },
      { t: 168.4, en: "Aura Lea, Aura Lea", uz: "Aura Lea, Aura Lea" , wt: [168.4, 170.19, 171.99, 173.78] },
      { t: 175.58, en: "Take my golden ring", uz: "Oltin uzugimni ol" , wt: [175.58, 176.0, 176.52, 177.46] },
      { t: 180.02, en: "Love and light return with thee", uz: "Sevgi va nur sen bilan qaytadi" , wt: [180.02, 181.42, 181.78, 182.4, 183.88, 184.6] },
      { t: 186.38, en: "And swallows with the spring", uz: "Qaldirg'ochlar esa bahor bilan" , wt: [186.38, 186.76, 187.68, 188.9, 189.2] },
    ],
    words: [
      { w: "blackbird", uz: "qora qush" },
      { w: "willow", uz: "majnuntol" },
      { w: "maid", uz: "qiz" },
      { w: "blush", uz: "qizarish" },
      { w: "azure", uz: "moviy, ko'k" },
      { w: "gloom", uz: "g'ussa, zulmat" },
    ],
  },
  {
    id: "home-sweet-home",
    title: "Home, Sweet Home",
    wrote: "John Howard Payne & Henry Bishop", year: 1823, place: "England · USA",
    performer: "Dr Tom Benjamin", recorded: "voice and piano",
    licence: "CC BY 2.5", licenceUrl: "https://creativecommons.org/licenses/by/2.5/au/",
    source: "https://archive.org/details/HomeSweetHometheresNoPlaceLikeHome",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/home-sweet-home.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/home-sweet-home.webp",
    duration: 225, level: "B1", pace: "slow",
    en: "Written for an opera by a man who spent most of his life abroad and rarely had a home of his own. One line of it became an English proverb.",
    uz: "Umrining ko'p qismini chet elda o'tkazgan, o'z uyi kam bo'lgan odam opera uchun yozgan. Uning bir satri ingliz maqoliga aylangan.",
    lines: [
      { t: 12.58, en: "'Mid pleasures and palaces though we may roam", uz: "Lazzatu saroylar aro kezsak-da" , wt: [12.58, 14.54, 15.94, 18.64, 21.34, 22.74, 24.14, 25.06] },
      { t: 26.41, en: "Be it ever so humble, there's no place like home", uz: "Qanchalik kamtar bo'lmasin, uyga teng joy yo'q" , wt: [26.41, 27.77, 29.12, 30.62, 31.82, 35.8, 36.8, 37.18, 38.22, 39.74] },
      { t: 42.38, en: "A charm from the skies seems to hallow us there", uz: "U yerda osmondan bir sehr bizni muqaddas qilgandek" , wt: [42.38, 43.64, 44.28, 45.52, 46.44, 49.12, 50.68, 51.32, 52.98, 53.84] },
      { t: 56.66, en: "Which, seek through the world, is ne'er met with elsewhere", uz: "Dunyoni izlasang ham, boshqa joyda topilmas" , wt: [56.66, 58.06, 59.46, 60.16, 61.22, 62.48, 63.74, 65.0, 66.26, 67.52] },
      { t: 73.2, en: "Home, home, sweet, sweet home", uz: "Uy, uy, shirin, shirin uy" , wt: [73.2, 76.22, 79.94, 81.7, 82.16] },
      { t: 84.3, en: "There's no place like home", uz: "Uyga teng joy yo'q" , wt: [84.3, 87.2, 87.8, 89.08, 90.78] },
      { t: 93.34, en: "There's no place like home", uz: "Uyga teng joy yo'q" , wt: [93.34, 94.74, 95.3, 96.36, 97.94] },
      { t: 129.66, en: "An exile from home, splendour dazzles in vain", uz: "Uydan surgunda, hashamat behuda ko'z qamashtirar" , wt: [129.66, 131.06, 131.52, 133.34, 135.84, 138.34, 139.74, 141.02] },
      { t: 144.96, en: "Oh, give me my lowly thatched cottage again", uz: "Oh, kichkina somon tomli uyimni qaytar" , wt: [144.96, 146.56, 146.78, 147.36, 148.26, 150.85, 153.44, 153.74] },
      { t: 158.58, en: "The birds singing gaily, that came at my call", uz: "Chaqirsam kelgan, quvnoq sayragan qushlarni" , wt: [158.58, 159.98, 161.71, 163.45, 165.18, 166.92, 168.66, 169.78, 170.16] },
      { t: 173.12, en: "Give me them, with the peace of mind, dearer than all", uz: "Ularni ber, ko'ngil xotirjamligi bilan — barchadan aziz" , wt: [173.12, 174.52, 175.12, 176.38, 177.07, 177.77, 178.46, 179.89, 181.32, 184.1, 184.88] },
      { t: 189.12, en: "Home, home, sweet, sweet home", uz: "Uy, uy, shirin, shirin uy" , wt: [189.12, 192.5, 196.28, 197.48, 198.6] },
      { t: 200.32, en: "There's no place like home", uz: "Uyga teng joy yo'q" , wt: [200.32, 203.54, 204.0, 205.6, 207.08] },
      { t: 209.98, en: "There's no place like home", uz: "Uyga teng joy yo'q" , wt: [209.98, 211.38, 211.7, 212.62, 214.54] },
    ],
    words: [
      { w: "roam", uz: "kezmoq, sayr qilmoq" },
      { w: "humble", uz: "kamtarin, oddiy" },
      { w: "hallow", uz: "muqaddas qilmoq" },
      { w: "exile", uz: "surgun" },
      { w: "splendour", uz: "hashamat" },
      { w: "thatched", uz: "somon tomli" },
    ],
  },
  {
    id: "loch-lomond",
    title: "Loch Lomond",
    wrote: "Scottish traditional", year: 1841, place: "Scotland",
    performer: "United States Air Force Band", recorded: "band and voices",
    licence: "Public domain", licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    source: "https://archive.org/details/LochLomond_32",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/loch-lomond.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/loch-lomond.webp",
    duration: 290, level: "B1", pace: "steady",
    en: "Two soldiers, one going home alive by the high road and one going home dead by the low road — that is the old reading of it. Listen for the Scots words: bonnie, braes, ye'll tak'.",
    uz: "Ikki askar: biri tirik holda yuqori yo'ldan, ikkinchisi o'lib quyi yo'ldan uyga qaytadi — eski talqini shunday. Shotland so'zlariga e'tibor bering: bonnie, braes, ye'll tak'.",
    lines: [
      { t: 37.92, en: "By yon bonnie banks and by yon bonnie braes", uz: "Ana u go'zal qirg'oqlar, go'zal tepaliklar bo'ylab" , wt: [37.68, 38.87, 40.05, 41.24, 42.43, 43.16, 44.05, 44.93, 45.82] },
      { t: 47.0, en: "Where the sun shines bright on Loch Lomond", uz: "Quyosh Lox-Lomondni yorqin yoritgan joyda" , wt: [46.7, 47.48, 47.69, 48.23, 49.36, 50.97, 52.34, 53.72] },
      { t: 55.44, en: "Where me and my true love were ever wont to gae", uz: "Men va yorim doim yurar edik" , wt: [55.09, 56.18, 56.9, 57.79, 58.33, 58.76, 59.68, 60.65, 61.37, 62.08, 63.0] },
      { t: 64.32, en: "On the bonnie, bonnie banks o' Loch Lomond", uz: "Lox-Lomondning go'zal, go'zal qirg'oqlarida" , wt: [63.91, 64.61, 66.23, 67.85, 69.47, 71.09, 72.71, 74.33] },
      { t: 76.44, en: "Oh, ye'll tak' the high road and I'll tak' the low road", uz: "Sen yuqori yo'ldan yur, men quyi yo'ldan" , wt: [75.95, 76.97, 77.98, 78.99, 79.79, 80.37, 81.48, 81.99, 82.66, 83.33, 84.06, 84.7] },
      { t: 86.22, en: "And I'll be in Scotland afore ye", uz: "Shotlandiyaga sendan oldin yetaman" , wt: [85.67, 86.19, 87.2, 88.19, 89.17, 90.16, 91.14] },
      { t: 92.72, en: "But me and my true love will never meet again", uz: "Ammo men va yorim boshqa uchrashmaymiz" , wt: [92.13, 94.46, 95.19, 96.06, 96.6, 97.08, 98.11, 98.79, 99.36, 100.6] },
      { t: 102.72, en: "On the bonnie, bonnie banks o' Loch Lomond", uz: "Lox-Lomondning go'zal, go'zal qirg'oqlarida" , wt: [102.07, 102.86, 104.16, 105.46, 106.76, 108.05, 109.35, 110.65] },
      { t: 112.67, en: "'Twas there that we parted in yon shady glen", uz: "Ana u soyali vodiyda ayriliq bo'ldi" , wt: [111.95, 113.25, 114.55, 115.32, 115.92, 117.59, 118.18, 118.78, 119.53] },
      { t: 120.98, en: "On the steep, steep side o' Ben Lomond", uz: "Ben-Lomondning tik, tik yonbag'rida" , wt: [120.21, 121.88, 122.12, 123.27, 123.91, 125.23, 126.56, 127.89] },
      { t: 130.04, en: "Where in purple hue the Highland hills we view", uz: "Binafsha tusda tog' cho'qqilarini ko'rgan joyda" , wt: [129.21, 130.5, 131.92, 133.01, 134.1, 134.78, 136.07, 136.25, 136.43] },
      { t: 137.48, en: "And the moon coming out in the gloaming", uz: "Va shom qorong'isida oy chiqqanda" , wt: [136.61, 138.99, 139.29, 139.9, 140.84, 141.87, 143.18, 144.86] },
      { t: 147.48, en: "Oh, ye'll tak' the high road and I'll tak' the low road", uz: "Sen yuqori yo'ldan yur, men quyi yo'ldan" , wt: [146.54, 147.43, 148.32, 149.2, 150.0, 150.58, 151.75, 152.23, 152.91, 153.6, 154.33, 155.17] },
      { t: 156.88, en: "And I'll be in Scotland afore ye", uz: "Shotlandiyaga sendan oldin yetaman" , wt: [155.88, 156.4, 157.45, 158.64, 159.84, 161.03, 162.22] },
      { t: 164.46, en: "But me and my true love will never meet again", uz: "Ammo men va yorim boshqa uchrashmaymiz" , wt: [163.41, 164.8, 165.4, 166.45, 166.95, 167.55, 168.56, 169.12, 169.75, 171.08] },
      { t: 173.04, en: "On the bonnie, bonnie banks o' Loch Lomond", uz: "Lox-Lomondning go'zal, go'zal qirg'oqlarida" , wt: [171.94, 173.15, 179.6, 186.04, 192.48, 198.93, 205.37, 211.82] },
      { t: 219.66, en: "Oh, ye'll tak' the high road and I'll tak' the low road", uz: "Sen yuqori yo'ldan yur, men quyi yo'ldan" , wt: [218.26, 219.19, 220.12, 221.04, 221.12, 221.2, 221.28, 221.36, 221.44, 221.52, 221.6, 221.68] },
      { t: 252.44, en: "And I'll be in Scotland afore ye", uz: "Shotlandiyaga sendan oldin yetaman" , wt: [250.83, 250.91, 254.56, 258.28, 262.0, 265.73, 269.45] },
      { t: 274.93, en: "But me and my true love will never meet again", uz: "Ammo men va yorim boshqa uchrashmaymiz" , wt: [273.18, 276.9, 280.62, 280.7, 280.78, 280.86, 280.94, 281.02, 281.1, 281.18] },
      { t: 282.42, en: "On the bonnie, bonnie banks o' Loch Lomond", uz: "Lox-Lomondning go'zal, go'zal qirg'oqlarida" , wt: [281.26, 281.34, 282.02, 283.42, 284.81, 286.21, 287.6, 289.0] },
    ],
    words: [
      { w: "loch", uz: "ko'l (shotlandcha)" },
      { w: "bonnie", uz: "go'zal (shotlandcha)" },
      { w: "brae", uz: "qiya tepalik" },
      { w: "afore", uz: "before — oldin" },
      { w: "gloaming", uz: "shom qorong'isi" },
      { w: "true love", uz: "yor, sevgili" },
    ],
  },
  {
    id: "take-me-out",
    title: "Take Me Out to the Ball Game",
    wrote: "Jack Norworth & Albert Von Tilzer", year: 1908, place: "USA",
    performer: "Edward Meeker", recorded: "Edison cylinder, 1908",
    licence: "Public domain", licenceUrl: "https://creativecommons.org/publicdomain/mark/1.0/",
    source: "https://archive.org/details/TakeMeOutToTheBallGame_243",
    audio: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/take-me-out.mp3",
    art: "https://semarhsupmrtsxnckdfp.supabase.co/storage/v1/object/public/karaoke/art/take-me-out.webp",
    duration: 129, level: "B1", pace: "fast",
    en: "The chorus is sung in American stadiums to this day, but almost nobody knows the verses — they are about a woman who would rather watch baseball than go on a date. The fastest song here.",
    uz: "Naqarot bugun ham Amerika stadionlarida kuylanadi, lekin kupletlarni deyarli hech kim bilmaydi — ular uchrashuvdan ko'ra beysbolni afzal ko'rgan ayol haqida. Bu yerdagi eng tez qo'shiq.",
    lines: [
      { t: 13.91, en: "Katie Casey was baseball mad", uz: "Keti Keysi beysbolga jinday oshiq edi" , wt: [13.91, 14.38, 14.78, 15.24, 15.92] },
      { t: 16.92, en: "Had the fever and had it bad", uz: "Qizib ketgandi, juda qattiq" , wt: [16.92, 17.32, 17.62, 18.0, 18.4, 18.98, 19.16] },
      { t: 19.92, en: "Just to root for the home town crew", uz: "Shahar jamoasini qo'llab-quvvatlash uchun" , wt: [19.92, 20.31, 20.7, 21.09, 21.48, 21.6, 22.12, 22.63] },
      { t: 23.15, en: "Ev'ry sou, Katie blew", uz: "Bor chaqasini Keti sarflardi" , wt: [23.15, 23.67, 24.19, 24.7] },
      { t: 25.22, en: "On a Saturday her young beau", uz: "Shanba kuni yigiti" , wt: [25.22, 26.64, 26.96, 27.88, 28.14, 28.55] },
      { t: 28.97, en: "Called to see if she'd like to go", uz: "Bormaysanmi, deb chaqirdi" , wt: [28.97, 29.38, 29.79, 30.21, 30.62, 30.92, 31.12, 31.56] },
      { t: 31.94, en: "To see a show, but Miss Kate said no", uz: "Tomoshaga — lekin Keti yo'q dedi" , wt: [31.94, 32.32, 32.76, 33.14, 33.5, 33.74, 33.98, 34.22, 34.72] },
      { t: 35.24, en: "I'll tell you what you can do", uz: "Nima qilishing kerakligini aytaman" , wt: [35.24, 35.48, 35.64, 35.92, 36.14, 36.48, 36.88] },
      { t: 38.36, en: "Take me out to the ball game", uz: "Meni o'yinga olib bor" , wt: [38.36, 38.74, 39.22, 39.52, 39.76, 39.92, 40.34] },
      { t: 41.36, en: "Take me out with the crowd", uz: "Olomon bilan birga olib chiq" , wt: [41.36, 41.82, 42.24, 42.56, 42.78, 42.96] },
      { t: 44.42, en: "Buy me some peanuts and Cracker Jack", uz: "Menga yeryong'oq va Cracker Jack ol" , wt: [44.42, 44.8, 45.02, 45.26, 45.64, 46.29, 46.94] },
      { t: 47.58, en: "I don't care if I never get back", uz: "Hech qaytmasam ham parvoyim yo'q" , wt: [47.58, 47.96, 48.4, 48.62, 48.86, 49.08, 49.46, 49.82] },
      { t: 50.06, en: "Let me root, root, root for the home team", uz: "Shahar jamoasini qo'llab baqiray" , wt: [50.06, 50.28, 50.6, 50.92, 51.24, 51.56, 51.88, 52.16, 52.58] },
      { t: 53.5, en: "If they don't win, it's a shame", uz: "Yutmasalar — uyat bo'ladi" , wt: [53.5, 53.64, 54.04, 54.42, 54.78, 54.96, 55.08] },
      { t: 55.82, en: "For it's one, two, three strikes, you're out", uz: "Bir, ikki, uch zarba — chiqding" , wt: [55.82, 56.56, 56.78, 57.5, 58.22, 58.56, 58.98, 59.16] },
      { t: 59.34, en: "At the old ball game", uz: "Eski o'yinda" , wt: [59.34, 59.58, 59.84, 60.5, 61.08] },
      { t: 65.77, en: "Katie Casey saw all the games", uz: "Keti Keysi barcha o'yinlarni ko'rardi" , wt: [65.77, 70.46, 70.54, 70.86, 71.26, 71.62] },
      { t: 71.98, en: "Knew the players by their first names", uz: "O'yinchilarni ismma-ism bilardi" , wt: [71.98, 72.82, 73.14, 73.6, 73.9, 74.32, 74.79] },
      { t: 75.26, en: "Told the umpire he was wrong", uz: "Hakamga xato qilding derdi" , wt: [75.26, 75.73, 76.2, 77.02, 77.28, 77.72] },
      { t: 78.02, en: "All along, good and strong", uz: "Boshdan-oxir, dadil va qattiq" , wt: [78.02, 78.3, 78.94, 79.82, 80.04] },
      { t: 81.14, en: "When the score was just two to two", uz: "Hisob ikki-ikki bo'lganda" , wt: [81.14, 81.94, 82.34, 82.66, 82.92, 83.46, 83.99, 84.53] },
      { t: 85.06, en: "Katie Casey knew what to do", uz: "Keti Keysi nima qilishni bilardi" , wt: [85.06, 85.6, 85.74, 86.18, 86.54, 86.96] },
      { t: 87.74, en: "Just to cheer up the boys she knew", uz: "Tanish yigitlarni ruhlantirish uchun" , wt: [87.74, 88.14, 88.46, 88.86, 89.02, 89.2, 89.63, 90.06] },
      { t: 90.43, en: "She made the gang sing this song", uz: "Butun to'daga shu qo'shiqni aytdirdi" , wt: [90.43, 90.8, 91.08, 91.3, 91.56, 91.92, 92.34] },
      { t: 93.48, en: "Take me out to the ball game", uz: "Meni o'yinga olib bor" , wt: [93.48, 94.16, 94.66, 94.92, 95.14, 95.3, 95.9] },
      { t: 96.78, en: "Take me out with the crowd", uz: "Olomon bilan birga olib chiq" , wt: [96.78, 97.22, 97.68, 97.94, 98.12, 98.3] },
      { t: 99.8, en: "Buy me some peanuts and Cracker Jack", uz: "Menga yeryong'oq va Cracker Jack ol" , wt: [99.8, 100.12, 100.32, 100.6, 100.98, 101.61, 102.24] },
      { t: 102.9, en: "I don't care if I never get back", uz: "Hech qaytmasam ham parvoyim yo'q" , wt: [102.9, 103.24, 103.68, 103.92, 104.18, 104.4, 104.8, 105.14] },
      { t: 105.4, en: "Let me root, root, root for the home team", uz: "Shahar jamoasini qo'llab baqiray" , wt: [105.4, 105.62, 105.93, 106.24, 106.56, 106.87, 107.18, 107.46, 107.9] },
      { t: 108.74, en: "If they don't win, it's a shame", uz: "Yutmasalar — uyat bo'ladi" , wt: [108.74, 108.96, 109.36, 109.76, 110.08, 110.26, 110.38] },
      { t: 111.11, en: "For it's one, two, three strikes, you're out", uz: "Bir, ikki, uch zarba — chiqding" , wt: [111.11, 111.84, 112.08, 112.72, 113.48, 113.78, 114.32, 114.42] },
      { t: 114.6, en: "At the old ball game", uz: "Eski o'yinda" , wt: [114.6, 114.86, 115.14, 115.66, 116.3] },
    ],
    words: [
      { w: "mad about", uz: "jinday oshiq" },
      { w: "root for", uz: "qo'llab-quvvatlamoq" },
      { w: "crowd", uz: "olomon" },
      { w: "beau", uz: "yigit, oshiq (eski)" },
      { w: "umpire", uz: "hakam" },
      { w: "strike", uz: "zarba (beysbolda)" },
    ],
  },
];

export const songById = (id: string) => SONGS.find((s) => s.id === id) || null;

export const LEVEL_UZ: Record<KLevel, string> = { A1: "Boshlang'ich", A2: "Oson", B1: "O'rta", B2: "Yuqori" };
export const PACE_EN: Record<KPace, string> = { slow: "slow", steady: "steady", fast: "fast" };
export const PACE_UZ: Record<KPace, string> = { slow: "sekin", steady: "o'rtacha", fast: "tez" };

/** mm:ss */
export const fmtTime = (sec: number) => {
  if (!Number.isFinite(sec) || sec < 0) sec = 0;
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
};

/** Which line is being sung at `t`, given a learner's sync nudge. */
export function lineAt(lines: KLine[], t: number, offset = 0): number {
  const x = t - offset;
  let lo = 0, hi = lines.length - 1, at = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (lines[mid].t <= x) { at = mid; lo = mid + 1; } else { hi = mid - 1; }
  }
  return at;
}

/* ---------------------------------------------------------- what the learner did

   Karaoke keeps no server table of its own: a song you have sung
   and a song you have starred live in this browser, under the
   same key family as the rest of the app. XP goes through the
   store, exactly as the games do. */

const SUNG_KEY = "vw_karaoke_sung";
const FAV_KEY = "vw_karaoke_fav";

const readList = (k: string): string[] => {
  try {
    const v = JSON.parse(localStorage.getItem(k) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch { return []; }
};
const writeList = (k: string, list: string[]) => {
  try { localStorage.setItem(k, JSON.stringify(list.slice(0, 200))); } catch {}
};

export const readSung = () => readList(SUNG_KEY);
export const readFavourites = () => readList(FAV_KEY);

export function markSung(id: string): string[] {
  const list = readSung();
  if (!list.includes(id)) { list.push(id); writeList(SUNG_KEY, list); }
  return list;
}

export function toggleFavourite(id: string): string[] {
  const list = readFavourites();
  const at = list.indexOf(id);
  if (at >= 0) list.splice(at, 1); else list.push(id);
  writeList(FAV_KEY, list);
  return list;
}
