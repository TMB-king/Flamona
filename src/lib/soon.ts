/* Things that are coming to Flamona — one list, used by the Coming soon
   page, the Entertainment menu and the Mock page. */
export interface SoonItem { slug: string; title: string; kind: "entertainment" | "mock" | "feature"; sub: string; uz: string; eta: string; icon: string }

export const SOON: SoonItem[] = [
  { slug: "karaoke", title: "Karaoke", kind: "entertainment", sub: "Sing English line by line: the word being sung lights up as it arrives, with the Uzbek underneath. Flamona's own songs, written to your level.", uz: "Ingliz tilini satrma-satr kuylang: aytilayotgan so'z o'z vaqtida yorishadi, ostida o'zbekchasi. Flamonaning o'z qo'shiqlari, darajangizga moslab yozilgan.", eta: "October 2026", icon: "🎤" },
  { slug: "arena", title: "Arena", kind: "entertainment", sub: "Every lesson's three games become three battles across Uzbekistan — a fox at Registon, a wolf on a Chimgan bridge, a snow leopard at Khiva. Right answers hit, wrong ones cost hearts.", uz: "Har darsning uchta o'yini O'zbekiston bo'ylab uchta jangga aylanadi — Registonda tulki, Chimyon ko'prigida bo'ri, Xivada ilvirs. To'g'ri javob — zarba, xato — yurak.", eta: "October 2026", icon: "🦉" },
  { slug: "duels", title: "Duels", kind: "entertainment", sub: "Challenge a friend to a 60-second vocabulary duel. Live, head to head.", uz: "Do'stingizni 60 soniyalik so'z dueliga chaqiring. Jonli, yuzma-yuz.", eta: "Autumn 2026", icon: "⚔️" },
  { slug: "video-lessons", title: "Video lessons", kind: "entertainment", sub: "Short, filmed lessons for every stop on the road, with subtitles in both languages.", uz: "Yo'ldagi har bir bekat uchun qisqa video darslar, ikki tilda subtitr bilan.", eta: "Autumn 2026", icon: "🎬" },
  { slug: "cartoon", title: "Flamona cartoon", kind: "entertainment", sub: "An animated series made by Flamona: everyday English, an owl, and a lot of Tashkent.", uz: "Flamona ishlab chiqqan multfilm: kundalik ingliz tili, boyqush va Toshkent.", eta: "Winter 2026", icon: "🦉" },
  { slug: "anime", title: "Anime", kind: "entertainment", sub: "Watch anime with smart English subtitles: tap a line, hear it, save the words.", uz: "Aqlli inglizcha subtitr bilan anime: qatorni bosing, eshiting, so'zlarni saqlang.", eta: "Winter 2026", icon: "✨" },
  { slug: "podcasts", title: "Podcasts", kind: "entertainment", sub: "Flamona's own podcast, slow and clear, with transcripts and vocabulary lists.", uz: "Flamonaning o'z podkasti, sekin va aniq, transkript va lug'at bilan.", eta: "Autumn 2026", icon: "🎧" },
  { slug: "history", title: "History with Flamona", kind: "entertainment", sub: "Short documentary films on the great moments of Turkic history, told in clear English with Uzbek subtitles. The first one is ready.", uz: "Turkiy tarixning buyuk lahzalari haqida qisqa hujjatli filmlar — aniq ingliz tilida, o'zbekcha subtitr bilan. Birinchisi tayyor.", eta: "Autumn 2026", icon: "🏛️" },
  { slug: "full-mock", title: "Full IELTS mock", kind: "mock", sub: "All four papers in one sitting, with an overall band and a study plan afterwards.", uz: "To'rtta qism bir o'tirishda, umumiy band va keyingi o'quv rejasi bilan.", eta: "2027", icon: "🏆" },
  { slug: "offline", title: "Offline mode", kind: "feature", sub: "Lessons and words that work on the metro, with no signal.", uz: "Metroda, signal yo'q joyda ham ishlaydigan darslar va so'zlar.", eta: "Winter 2026", icon: "📴" },
];

export const soonBySlug = (s: string) => SOON.find((x) => x.slug === s) ?? null;
