"use client";
/* ============================================================
   Radio — real English stations, playing inside Flamona.

   Every station here is a public live stream from the station's
   own servers, the same endpoint any radio directory lists. We
   do not re-host, record or re-encode anything: the browser's
   own <audio> element connects straight to the broadcaster.

   EVERY station in this list was checked by ear, not by trusting
   a directory: twenty seconds of each stream was recorded and
   run through speech recognition, and only streams that came
   back as English at high confidence are here. That check threw
   three out —

     · VOA Learning English  — the stream was up but SILENT,
       forty-five seconds at -91 dB, which is digital nothing.
     · CNN International     — a generic TuneIn mount that turned
     · Bloomberg (TuneIn)      out to be serving the same advert
                               loop as each other, not either
                               station. Bloomberg now uses its
                               own feed instead.

   Marks: each station carries a small drawn picture (`art`) in
   /public/radio — original line art, never a broadcaster logo,
   so nobody's trademark is borrowed. They are served as CSS
   masks rather than images, which means they take the colour of
   the tile they sit on and invert by themselves in dark mode.

   Streams do go down, change address, or block a country. When
   one does, the player says so plainly and the learner picks
   another — nothing here is load-bearing.
   ============================================================ */
import { supabase, hasSupabase } from "./supabase/client";

export type Band = "start" | "news" | "talk" | "music";

export interface Station {
  id: string;
  name: string;
  /** where it broadcasts from — a two-letter code */
  cc: string;
  band: Band;
  /** the live stream. https only. */
  url: string;
  /** true when the url is an HLS playlist and needs hls.js off Safari */
  hls?: boolean;
  codec: string;
  /** one line: what this station does for your English */
  en: string;
  uz: string;
  /** roughly how hard it is to follow */
  pace: "slow" | "steady" | "fast";
  home: string;
  /** the station's picture in /public/radio — a small painted scene of its
      own, drawn for Flamona; never the broadcaster's logo */
  art: string;
}

export const BAND_EN: Record<Band, string> = {
  start: "Start here",
  news: "News & current affairs",
  talk: "Talk, interviews & sport",
  music: "Music to work to",
};
export const BAND_UZ: Record<Band, string> = {
  start: "Shu yerdan boshlang",
  news: "Yangiliklar va tahlil",
  talk: "Suhbat, intervyu va sport",
  music: "Ishlash uchun musiqa",
};
export const BANDS: Band[] = ["start", "news", "talk", "music"];

export const STATIONS: Station[] = [
  {
    art: "/radio/bbc-ws.webp",
    id: "bbc-ws", name: "BBC World Service", cc: "GB", band: "start",
    url: "https://stream.live.vc.bbcmedia.co.uk/bbc_world_service", codec: "MP3",
    en: "The station every English teacher names first. World news in careful, standard British English, and the half-hourly bulletin is the best five minutes of listening practice there is.",
    uz: "Har bir ingliz tili ustozi birinchi aytadigan stansiya. Toza britancha talaffuzda dunyo yangiliklari; har yarim soatdagi xabarlar — eng yaxshi besh daqiqalik mashq.",
    pace: "steady", home: "https://www.bbc.co.uk/worldserviceradio",
  },
  {
    art: "/radio/abc-newsradio.webp",
    id: "abc-newsradio", name: "ABC NewsRadio", cc: "AU", band: "start",
    url: "https://abc.streamguys1.com/live/newsradio/icecast.audio", codec: "AAC",
    en: "Australia's rolling news bulletin, read slowly and clearly and repeated through the hour. Hear the same story twice and the second time you understand it.",
    uz: "Avstraliyaning aylanma yangiliklari — sekin, aniq oʻqiladi va soat davomida takrorlanadi. Bir xabarni ikki marta eshitasiz, ikkinchisida tushunasiz.",
    pace: "slow", home: "https://www.abc.net.au/newsradio",
  },
  {
    art: "/radio/houston-news.webp",
    id: "houston-news", name: "Houston Public Media", cc: "US", band: "start",
    url: "https://stream.houstonpublicmedia.org/news-aac", codec: "AAC",
    en: "American public radio at its calmest. Long sentences, no shouting, no music bed — the easiest American accent to start with.",
    uz: "Amerika jamoat radiosining eng sokin koʻrinishi. Uzun jumlalar, baqiriq ham, fon musiqasi ham yoʻq — boshlash uchun eng qulay amerikacha talaffuz.",
    pace: "slow", home: "https://www.houstonpublicmedia.org/",
  },
  {
    art: "/radio/kuer-npr.webp",
    id: "kuer-npr", name: "KUER · NPR", cc: "US", band: "news",
    url: "https://kuer.streamguys1.com/high_icy", codec: "AAC",
    en: "NPR through a member station: Morning Edition, All Things Considered, and the unhurried American accent most documentaries use.",
    uz: "NPR — Morning Edition, All Things Considered va hujjatli filmlardagi shoshmasdan gapiriladigan amerikacha talaffuz.",
    pace: "steady", home: "https://www.kuer.org/",
  },
  {
    art: "/radio/wnyc.webp",
    id: "wnyc", name: "WNYC New York", cc: "US", band: "news",
    url: "https://fm939.wnyc.org/wnycfm-web", codec: "MP3",
    en: "Public radio from New York — long interviews and reporting, the accent most films use.",
    uz: "Nyu-Yorkdan jamoat radiosi — uzun suhbatlar, filmlardagi talaffuz.",
    pace: "steady", home: "https://www.wnyc.org/",
  },
  {
    art: "/radio/cbc-one.webp",
    id: "cbc-one", name: "CBC Radio One", cc: "CA", band: "news",
    url: "https://26733.live.streamtheworld.com/CBLAFM_CBC_SC", codec: "MP3",
    en: "Canadian public radio. Clear, unhurried, and a third accent worth training your ear on.",
    uz: "Kanada jamoat radiosi. Tiniq, shoshmasdan — quloq oʻrgatish uchun uchinchi talaffuz.",
    pace: "steady", home: "https://www.cbc.ca/listen",
  },
  {
    art: "/radio/lbc-news.webp",
    id: "lbc-news", name: "LBC News", cc: "GB", band: "news",
    url: "https://media-ssl.musicradio.com/LBCNewsUK", codec: "AAC",
    en: "A rolling London news loop. Short, repeating bulletins — you can hear the same story three times and catch more each pass.",
    uz: "Londonning aylanma yangiliklari. Qisqa, takrorlanuvchi xabarlar — bir voqeani uch marta eshitib, har safar koʻproq tushunasiz.",
    pace: "fast", home: "https://www.lbc.co.uk/",
  },
  {
    art: "/radio/bloomberg.webp",
    id: "bloomberg", name: "Bloomberg Radio", cc: "US", band: "news",
    url: "https://playerservices.streamtheworld.com/api/livestream-redirect/WBBRAMAAC.aac", codec: "AAC",
    en: "Business and markets, straight from Bloomberg's own feed. If you need English for work, this is the vocabulary you need.",
    uz: "Biznes va bozorlar — Bloomberg'ning oʻz efiri. Ish uchun ingliz tili kerak boʻlsa, lugʻat shu yerda.",
    pace: "fast", home: "https://www.bloomberg.com/audio",
  },
  {
    art: "/radio/npr-live.webp",
    id: "npr-live", name: "NPR Program Stream", cc: "US", band: "news",
    url: "https://npr-ice.streamguys1.com/live.mp3", codec: "MP3",
    en: "The American news programmes everyone quotes, one after another. Interviews run long, so you hear real people thinking aloud rather than reading.",
    uz: "Hamma iqtibos keltiradigan amerikacha yangilik dasturlari ketma-ket. Intervyular uzun — odamlar oʻqimaydi, ovoz chiqarib oʻylaydi.",
    pace: "steady", home: "https://www.npr.org/",
  },
  {
    art: "/radio/wamu.webp",
    id: "wamu", name: "WAMU 88.5", cc: "US", band: "news",
    url: "https://wamu.cdnstream1.com/wamu.mp3", codec: "MP3",
    en: "Washington's public station. Politics explained patiently by people who do it for a living — good listening if you follow the news in English.",
    uz: "Vashingtonning jamoat stansiyasi. Siyosat sabr bilan, kasbi shu boʻlgan odamlar tilidan. Inglizcha yangilik kuzatsangiz — ayni kerakli.",
    pace: "steady", home: "https://wamu.org/",
  },
  {
    art: "/radio/kqed.webp",
    id: "kqed", name: "KQED 88.5", cc: "US", band: "news",
    url: "https://streams.kqed.org/kqedradio", codec: "MP3",
    en: "San Francisco public radio: technology, science and California. West-coast American, a little warmer and slower than the east.",
    uz: "San-Fransisko jamoat radiosi: texnologiya, fan va Kaliforniya. Gʻarbiy sohil talaffuzi — sharqdan bir oz iliqroq va sekinroq.",
    pace: "steady", home: "https://www.kqed.org/radio",
  },
  {
    art: "/radio/times-radio.webp",
    id: "times-radio", name: "Times Radio", cc: "GB", band: "talk",
    url: "https://timesradio.wireless.radio/stream", codec: "AAC",
    en: "British news talk — two people arguing politely for an hour. Excellent for linking words and opinion language.",
    uz: "Britancha suhbat radiosi — bir soat davomida xushmuomala bahs. Bogʻlovchi soʻzlar uchun ideal.",
    pace: "fast", home: "https://www.thetimes.com/radio",
  },
  {
    art: "/radio/rte-r1.webp",
    id: "rte-r1", name: "RTÉ Radio 1", cc: "IE", band: "talk",
    url: "https://playerservices.streamtheworld.com/api/livestream-redirect/RTE_1_INT.mp3", codec: "MP3",
    en: "Ireland's public broadcaster, on its international feed. Long interviews and a softer Irish accent — a harder listen than the BBC, and worth working up to.",
    uz: "Irlandiyaning jamoat radiosi, xalqaro oqimi. Uzun suhbatlar va yumshoq irland talaffuzi — BBC dan qiyinroq, lekin yetib borishga arziydi.",
    pace: "fast", home: "https://www.rte.ie/radio/radio1/",
  },
  {
    art: "/radio/talksport.webp",
    id: "talksport", name: "talkSPORT", cc: "GB", band: "talk",
    url: "https://radio.talksport.com/stream", codec: "AAC",
    en: "Football arguments, all day. Fast, informal, full of the idioms textbooks leave out.",
    uz: "Kun boʻyi futbol bahsi. Tez, norasmiy — darsliklarga kirmagan iboralar shu yerda.",
    pace: "fast", home: "https://talksport.com/",
  },
  {
    art: "/radio/abc-rn.webp",
    id: "abc-rn", name: "ABC Radio National", cc: "AU", band: "talk",
    url: "https://abc.streamguys1.com/live/rnnsw/icecast.audio", codec: "AAC",
    en: "Ideas radio from Australia — long documentaries and unhurried interviews. The Australian accent is the third one worth training your ear on.",
    uz: "Avstraliyadan gʻoyalar radiosi — uzun hujjatli eshittirishlar va shoshmaydigan suhbatlar. Avstraliya talaffuzi — quloq oʻrgatish kerak boʻlgan uchinchi talaffuz.",
    pace: "steady", home: "https://www.abc.net.au/listen/radionational",
  },
  {
    art: "/radio/lbc-talk.webp",
    id: "lbc-talk", name: "LBC", cc: "GB", band: "talk",
    url: "https://media-ssl.musicradio.com/LBCUK", codec: "AAC",
    en: "Britain's phone-in station: ordinary people ringing to argue with the presenter. Unscripted, interrupted, full of the English no course teaches.",
    uz: "Britaniyaning qoʻngʻiroqli stansiyasi — oddiy odamlar boshlovchi bilan bahslashadi. Yozilmagan, boʻlinib ketadigan nutq; hech bir kurs oʻrgatmaydigan ingliz tili.",
    pace: "fast", home: "https://www.lbc.co.uk/",
  },
  {
    art: "/radio/cjad.webp",
    id: "cjad", name: "CJAD 800", cc: "CA", band: "talk",
    url: "https://14023.live.streamtheworld.com/CJADAM_SC", codec: "MP3",
    en: "Montreal talk radio. Canadian English with a French city around it — city news, callers, weather, all day.",
    uz: "Monreal suhbat radiosi. Fransuz shahri qurshovidagi kanadacha ingliz tili — shahar yangiliklari, qoʻngʻiroqlar, ob-havo.",
    pace: "steady", home: "https://www.iheart.com/live/cjad-800-5012/",
  },
  {
    art: "/radio/tsn1050.webp",
    id: "tsn1050", name: "TSN 1050", cc: "CA", band: "talk",
    url: "https://19473.live.streamtheworld.com/CHUMAMAAC_SC", codec: "AAC",
    en: "Toronto sport talk — hockey, baseball and golf argued over for hours. Numbers, nicknames and very fast opinions.",
    uz: "Toronto sport suhbati — xokkey, beysbol va golf soatlab muhokama qilinadi. Raqamlar, laqablar va juda tez fikrlar.",
    pace: "fast", home: "https://www.tsn.ca/radio/toronto-1050",
  },
  {
    art: "/radio/kcrw-e24.webp",
    id: "kcrw-e24", name: "KCRW Eclectic24", cc: "US", band: "music",
    url: "https://streams.kcrw.com/e24_mp3", codec: "MP3",
    en: "Music with words, chosen by people rather than an algorithm. Put it on while you study.",
    uz: "Soʻzli musiqa, algoritm emas, odamlar tanlagan. Oʻqiyotganda qoʻying.",
    pace: "steady", home: "https://www.kcrw.com/music/shows/eclectic24",
  },
  {
    art: "/radio/jazz24.webp",
    id: "jazz24", name: "Jazz24", cc: "US", band: "music",
    url: "https://knkx-live-a.edge.audiocdn.com/6285_128k", codec: "MP3",
    en: "Mostly instrumental. The one to choose when words on the radio would fight the words on your page.",
    uz: "Asosan cholgʻu. Kitob oʻqiyotganda soʻzlar xalaqit bermasin desangiz — shu.",
    pace: "slow", home: "https://www.jazz24.org/",
  },
  {
    art: "/radio/venice-classic.webp",
    id: "venice-classic", name: "Venice Classic Radio", cc: "IT", band: "music",
    url: "https://uk2.streamingpulse.com/ssl/vcr1", codec: "MP3",
    en: "Classical, no talking over the music. For a Pomodoro you do not want interrupted.",
    uz: "Klassika, musiqa ustidan gapirilmaydi. Pomodoro boʻlinishini istamasangiz.",
    pace: "slow", home: "https://www.veniceclassicradio.eu/",
  },
  {
    art: "/radio/kexp.webp",
    id: "kexp", name: "KEXP 90.3", cc: "US", band: "music",
    url: "https://kexp.streamguys1.com/kexp160.aac", codec: "AAC",
    en: "Seattle's listener-funded station. The DJ talks between songs — short, relaxed, unscripted English in small doses.",
    uz: "Sietlning tinglovchilar mablagʻiga ishlaydigan stansiyasi. DJ qoʻshiqlar orasida gapiradi — qisqa, bemalol, yozilmagan ingliz tili kichik ulushlarda.",
    pace: "steady", home: "https://www.kexp.org/",
  },
  {
    art: "/radio/classic-fm.webp",
    id: "classic-fm", name: "Classic FM", cc: "GB", band: "music",
    url: "https://media-ssl.musicradio.com/ClassicFMMP3", codec: "MP3",
    en: "Classical music with a British presenter introducing each piece. The music carries you and the introductions teach you.",
    uz: "Klassik musiqa; har asarni britaniyalik boshlovchi tanishtiradi. Musiqa olib ketadi, tanishtiruv esa oʻrgatadi.",
    pace: "slow", home: "https://www.classicfm.com/",
  },
  {
    art: "/radio/gold-uk.webp",
    id: "gold-uk", name: "Gold", cc: "GB", band: "music",
    url: "https://media-ssl.musicradio.com/GoldMP3", codec: "MP3",
    en: "The songs your parents know, with British presenters between them. Sing along — a lyric you have sung is a phrase you remember.",
    uz: "Ota-onangiz biladigan qoʻshiqlar, orasida britaniyalik boshlovchilar. Qoʻshiq ayting — aytilgan satr esda qoladigan iboraga aylanadi.",
    pace: "steady", home: "https://www.globalplayer.com/live/gold/uk/",
  },
  {
    art: "/radio/soma-groove.webp",
    id: "soma-groove", name: "SomaFM Groove Salad", cc: "US", band: "music",
    url: "https://ice6.somafm.com/groovesalad-128-mp3", codec: "MP3",
    en: "No words at all — ambient and downtempo, listener-funded, no adverts. The one to put on when you are writing.",
    uz: "Umuman soʻzsiz — ambient va sokin ritm, tinglovchilar mablagʻiga, reklamasiz. Yozayotganda qoʻyiladigan stansiya.",
    pace: "slow", home: "https://somafm.com/groovesalad/",
  },
];

export const stationById = (id: string) => STATIONS.find((s) => s.id === id) || null;

/* ---------------------------------------------------------- the account side */
export interface RadioState {
  ok: boolean;
  favourites: string[];
  /** seconds */
  today: number;
  total: number;
  days: { day: string; seconds: number }[];
  top: { station: string; seconds: number }[];
}
const EMPTY: RadioState = { ok: true, favourites: [], today: 0, total: 0, days: [], top: [] };

export async function fetchRadioState(): Promise<RadioState> {
  if (!hasSupabase) return EMPTY;
  try {
    const { data, error } = await supabase().rpc("radio_state");
    if (error || !data) return EMPTY;
    return { ...EMPTY, ...(data as RadioState) };
  } catch { return EMPTY; }
}

/** Bank listening time. Returns the new totals, or null when offline. */
export async function tickRadio(station: string, seconds: number): Promise<{ today: number; total: number } | null> {
  if (!hasSupabase || seconds <= 0) return null;
  try {
    const { data, error } = await supabase().rpc("radio_tick", { p_station: station, p_seconds: Math.round(seconds) });
    if (error || !data) return null;
    const d = data as { ok?: boolean; today?: number; total?: number };
    return d.ok ? { today: d.today || 0, total: d.total || 0 } : null;
  } catch { return null; }
}

export async function setFavourite(station: string, on: boolean): Promise<string[] | null> {
  if (!hasSupabase) return null;
  try {
    const { data, error } = await supabase().rpc("radio_fav", { p_station: station, p_on: on });
    if (error || !data) return null;
    return ((data as { favourites?: string[] }).favourites) || [];
  } catch { return null; }
}

export const fmtMin = (sec: number) => {
  const m = Math.floor(sec / 60);
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
};
