/* ============================================================
   Writing · Samples — Academic Task 1, ten worked answers.

   Written for Flamona, not lifted from anywhere: every report
   here was composed against a figure built in ./figures, so the
   numbers in the prose and the numbers in the drawing are the
   same numbers. Five are pitched at band 7 and five at band 8,
   and the band 7 scripts are honestly band 7 — they carry the
   small slips a 7 carries, and the notes say where.
   ============================================================ */
import type { Sample } from "./types";
import { barChart, lineChart, tableFig, pieFig, processFig } from "./figures";

export const TASK1: Sample[] = [
/* ---------------------------------------------------------------- 01 */
{
  id: "t1-01", task: 1, band: 7, kind: "Bar chart", level: "Academic", minutes: 20,
  title: "Households with internet access in four countries",
  prompt: "The chart below shows the percentage of households with an internet connection in four countries in 2005, 2012 and 2019.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    caption: "Households with an internet connection (%)",
    svg: barChart({
      id: "t101", title: "Households with an internet connection", sub: "percentage of all households", unit: "%",
      cats: ["United Kingdom", "Japan", "Brazil", "Egypt"], max: 100, step: 20,
      series: [
        { name: "2005", vals: [60, 57, 17, 7] },
        { name: "2012", vals: [80, 76, 40, 26] },
        { name: "2019", vals: [93, 89, 71, 58] },
      ],
    }),
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The bar chart compares the share of homes with an internet connection in four countries} {d|at three points between 2005 and 2019}." },
    { role: "Overview", text: "[[o|Overview]]{o|Overall, access grew in every country over the period, but the United Kingdom and Japan were ahead at each of the three dates, while Brazil and Egypt rose far more steeply from a much lower starting point.} {c|As a result,} the gap between the two groups narrowed noticeably by the end." },
    { role: "Body 1 · the leaders", text: "{c|In 2005} the UK already had {d|60%} of households online, with Japan just behind on {d|57%}. Both climbed steadily, to {d|80% and 76% respectively in 2012}, and by 2019 {v|more than nine homes in ten} in the UK were connected, compared with {d|89%} in Japan. {r|Their growth slowed in the final period, largely because there was little room left to grow.}" },
    { role: "Body 2 · the catch-up", text: "Brazil and Egypt began from far lower figures — {d|17% and only 7%}. Brazil more than doubled its figure by 2012, to {d|40%}, and reached {d|71%} in 2019. {c|Egypt's rise was the sharpest of all in relative terms:} from {d|7% to 26% and then to 58%}, {v|roughly an eightfold increase} across the fourteen years. {c|Even so,} it {v|remained the lowest of the four throughout}." },
  ],
  plan: [
    { box: "Introduction", lines: ["Rewrite the question — chart type, what, where, when", "Do not copy the wording of the task"] },
    { box: "Overview", lines: ["i/ everything rose", "ii/ two rich countries ahead at every date", "iii/ the other two grew faster — the gap closed"] },
    { box: "Body 1", lines: ["UK and Japan: 2005 → 2012 → 2019", "One reason the curve flattens"] },
    { box: "Body 2", lines: ["Brazil and Egypt: low start, steep climb", "Relative growth (eightfold) vs absolute position (still last)"] },
  ],
  vocab: [
    { head: "Verbs of change", k: "d", items: [
      { en: "climb steadily", uz: "barqaror koʻtarilmoq" },
      { en: "more than double", uz: "ikki barobardan ortiq oshmoq" },
      { en: "narrow (a gap)", uz: "farqni qisqartirmoq" },
      { en: "level off", uz: "barqarorlashmoq" },
    ] },
    { head: "Ways to say a proportion", k: "v", items: [
      { en: "nine homes in ten", uz: "oʻn uydan toʻqqiztasi" },
      { en: "roughly an eightfold increase", uz: "taxminan sakkiz barobar oʻsish" },
      { en: "a much lower starting point", uz: "ancha past boshlangʻich nuqta" },
      { en: "the lowest of the four", uz: "toʻrttadan eng pasti" },
    ] },
    { head: "Comparing", k: "c", items: [
      { en: "just behind on 57%", uz: "57% bilan ortda" },
      { en: "compared with", uz: "bilan taqqoslaganda" },
      { en: "in relative terms", uz: "nisbiy jihatdan" },
      { en: "even so", uz: "shunga qaramay" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "Every figure quoted is right and the overview names the two real patterns — growth everywhere, and the gap closing. That is a clear 7. A 8 would say how much the gap closed (53 points in 2005, 35 in 2019)." },
    { crit: "Coherence & cohesion", note: "Four clean paragraphs, one idea each. Linking is correct but plain: overall, as a result, even so." },
    { crit: "Lexical resource", note: "Good range — climb steadily, narrow, roughly an eightfold increase. A few repeats of figure and reached." },
    { crit: "Grammar", note: "Accurate. Mostly simple and compound sentences, with a few relative and participle clauses. Not enough variety for an 8." },
  ],
  lift: [
    { from: "Brazil and Egypt were much lower but they grew fast.", to: "Brazil and Egypt began from far lower figures, yet it was they who grew most sharply.", why: "A cleft (it was they who) puts the emphasis where the data puts it, and yet is tighter than but." },
    { from: "In 2019 the UK was 93%.", to: "By 2019 more than nine homes in ten in the UK were connected.", why: "By + year for an end point, and one figure re-expressed in words instead of repeated as a number." },
  ],
  ceiling: "What keeps this at 7 rather than 8 is the overview: it says the gap narrowed but never measures it. Add one sentence — the 53-point gap of 2005 had fallen to 35 points by 2019 — and the report is doing what a band 8 overview does.",
},
/* ---------------------------------------------------------------- 02 */
{
  id: "t1-02", task: 1, band: 8, kind: "Line graph", level: "Academic", minutes: 20,
  title: "Visitors to three kinds of museum",
  prompt: "The graph below shows the number of visitors to three kinds of museum in one country between 2010 and 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    caption: "Visitors, in millions",
    svg: lineChart({
      id: "t102", title: "Visitors to three kinds of museum", sub: "millions of visits per year", unit: "millions",
      xs: ["2010", "2012", "2014", "2016", "2018", "2020", "2022"], max: 12, step: 2,
      series: [
        { name: "Art galleries", vals: [8.2, 8.8, 9.4, 10.1, 11.0, 3.2, 7.6] },
        { name: "History museums", vals: [6.0, 6.2, 6.1, 5.8, 5.4, 1.9, 4.3] },
        { name: "Science centres", vals: [3.1, 3.9, 4.8, 5.9, 7.2, 2.4, 6.8] },
      ],
    }),
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The line graph traces annual visits to art galleries, history museums and science centres in one country} {d|over a thirteen-year period from 2010 to 2022}." },
    { role: "Overview", text: "[[o|Overview]]{o|Two patterns stand out. Art galleries drew the largest audience throughout, and science centres were the only category to grow consistently, while history museums drifted slowly downwards. Cutting across all three is the collapse of 2020, from which none had fully recovered by 2022.}" },
    { role: "Body 1 · the rise", text: "Galleries began the period on {d|8.2 million visits} and added a little each year, {v|peaking at 11 million in 2018}. Science centres, {c|by contrast,} started as {v|much the smallest draw} at {d|3.1 million} but {v|more than doubled} by 2018, when they reached {d|7.2 million} — {r|closing much of the distance on history museums, which they had already overtaken around 2016.}" },
    { role: "Body 2 · the fall and after", text: "{c|The picture changed abruptly in 2020,} when every figure fell to roughly a third of its 2018 level: {d|3.2 million for galleries, 2.4 million for science centres and 1.9 million for history museums}. Recovery by 2022 was uneven. {e|Science centres came closest to their old peak, at 6.8 million, whereas galleries, on 7.6 million, were still some 3.4 million short of 2018.} {c|History museums,} having been in {v|gentle decline} since 2012, {e|ended the period on 4.3 million — the weakest showing of the three and well below where they started.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["Line graph · three categories · one country · 2010–2022"] },
    { box: "Overview", lines: ["i/ galleries highest throughout", "ii/ science centres the only steady riser", "iii/ history museums slowly falling", "iv/ 2020 hits everything — no full recovery"] },
    { box: "Body 1", lines: ["2010 → 2018, the years before the break", "Galleries: steady rise to the peak", "Science centres: the catch-up, and the crossover"] },
    { box: "Body 2", lines: ["2020: the size of the fall, all three", "2022: who recovered, who did not"] },
  ],
  vocab: [
    { head: "Movement", k: "d", items: [
      { en: "peak at", uz: "eng yuqori nuqtaga chiqmoq" },
      { en: "drift downwards", uz: "sekin pasayib bormoq" },
      { en: "fall abruptly", uz: "keskin tushmoq" },
      { en: "overtake", uz: "quvib oʻtmoq" },
    ] },
    { head: "Size & distance", k: "v", items: [
      { en: "the largest audience", uz: "eng katta auditoriya" },
      { en: "much the smallest draw", uz: "eng kam odam tortadigan" },
      { en: "3.4 million short of", uz: "3,4 millionga yetmaydi" },
      { en: "the weakest showing", uz: "eng zaif koʻrsatkich" },
    ] },
    { head: "Shaping the answer", k: "c", items: [
      { en: "Two patterns stand out", uz: "Ikki holat ajralib turadi" },
      { en: "cutting across all three", uz: "uchalasiga ham taalluqli" },
      { en: "by contrast", uz: "aksincha" },
      { en: "whereas", uz: "holbuki" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "The overview separates the long trend from the one-off shock — that is the hard part of this graph, and it is done in two sentences. Every selected figure earns its place." },
    { crit: "Coherence & cohesion", note: "The two bodies split the data by time rather than by category, which is the right cut here. Reference (none, they, having been) is handled without clumsiness." },
    { crit: "Lexical resource", note: "Precise and varied: drew, drifted, collapse, gentle decline, the weakest showing. No repetition of increase or decrease." },
    { crit: "Grammar", note: "A wide range used accurately — a participle clause (having been in gentle decline), a relative clause, a whereas contrast, a fronted adverbial." },
  ],
  lift: [
    { from: "In 2020 all three went down a lot.", to: "The picture changed abruptly in 2020, when every figure fell to roughly a third of its 2018 level.", why: "One relative clause replaces a vague a lot with a measured comparison." },
    { from: "Science centres recovered better than art galleries.", to: "Science centres came closest to their old peak, whereas galleries were still some 3.4 million short of 2018.", why: "Better than is an opinion; closest to their old peak and 3.4 million short are both readings of the graph." },
  ],
  ceiling: "This is a comfortable 8. To go further the writer would need the same accuracy with even less effort on the page — shorter sentences carrying the same load, and no second glance needed at any comparison.",
},
/* ---------------------------------------------------------------- 03 */
{
  id: "t1-03", task: 1, band: 7, kind: "Table", level: "Academic", minutes: 20,
  title: "Time spent each day on five activities",
  prompt: "The table below shows the average number of minutes spent each day on five activities by men and women in two countries.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    caption: "Average minutes per day, adults aged 20–64",
    svg: tableFig({
      id: "t103", title: "Average time spent each day on five activities", sub: "minutes, adults aged 20 to 64",
      cols: ["Activity", "Japan · men", "Japan · women", "Norway · men", "Norway · women"],
      rows: [
        ["Paid work", 375, 210, 290, 245],
        ["Housework and care", 41, 224, 180, 215],
        ["Travel", 62, 50, 78, 70],
        ["Sleep", 442, 435, 480, 492],
        ["Leisure", 300, 268, 320, 300],
      ],
      note: "Remaining minutes are spent eating, washing and dressing.",
    }),
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The table sets out how many minutes a day adults in Japan and Norway give to five everyday activities}, {d|with men and women shown separately}." },
    { role: "Overview", text: "[[o|Overview]]{o|The clearest difference is not between the two countries but between the sexes inside Japan: Japanese men spend far longer in paid work and almost no time on housework, while Japanese women do the opposite. In Norway the two sexes live much more similar days.} {c|Sleep and travel,} {d|by comparison,} vary little anywhere." },
    { role: "Body 1 · work and the home", text: "Japanese men work {d|375 minutes} a day, {v|the highest figure in the table}, and devote only {d|41 minutes} to housework and care. Japanese women reverse this almost exactly, with {d|210 minutes} of paid work against {d|224} at home. {c|In Norway} the two figures sit much closer together: men do {d|290 minutes} of paid work and {d|180} of housework, women {d|245 and 215}. {r|A Norwegian man therefore does more than four times as much domestic work as his Japanese counterpart.}" },
    { role: "Body 2 · rest and the rest", text: "{c|The remaining three rows show far smaller gaps.} Norwegians sleep longer than Japanese adults — {d|480 and 492 minutes against 442 and 435} — and also spend {v|slightly more time travelling}, {d|around 70 to 78 minutes} compared with {d|50 to 62}. Leisure follows the same shape: {d|300 minutes} for Norwegian men and Japanese men alike, but {v|the lowest figure of all}, {d|268 minutes}, for Japanese women." },
  ],
  plan: [
    { box: "Introduction", lines: ["Table · five activities · two countries · men and women"] },
    { box: "Overview", lines: ["i/ the big gap is between the sexes in Japan, not between countries", "ii/ Norway is much more even", "iii/ sleep and travel hardly move"] },
    { box: "Body 1", lines: ["Paid work + housework — the two rows that carry the story", "Japan first, Norway second, then one comparison across them"] },
    { box: "Body 2", lines: ["Sleep, travel, leisure together — small gaps", "Finish on the lowest figure in the table"] },
  ],
  vocab: [
    { head: "Amounts of time", k: "d", items: [
      { en: "devote 41 minutes to", uz: "41 daqiqa ajratmoq" },
      { en: "give to an activity", uz: "bir ishga sarflamoq" },
      { en: "four times as much", uz: "toʻrt barobar koʻp" },
      { en: "sit much closer together", uz: "bir-biriga ancha yaqin" },
    ] },
    { head: "Pointing at the table", k: "v", items: [
      { en: "the highest figure in the table", uz: "jadvaldagi eng yuqori koʻrsatkich" },
      { en: "the remaining three rows", uz: "qolgan uch qator" },
      { en: "reverse this almost exactly", uz: "buning aksini qilmoq" },
      { en: "his Japanese counterpart", uz: "yaponiyalik tengdoshi" },
    ] },
    { head: "Linking", k: "c", items: [
      { en: "by comparison", uz: "taqqoslaganda" },
      { en: "against (210 against 224)", uz: "ga qarshi / ga nisbatan" },
      { en: "alike", uz: "bir xilda" },
      { en: "follows the same shape", uz: "xuddi shu koʻrinishda" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "The overview finds the real story — the split is by sex, not by country — which many candidates miss on this table. All twenty figures are covered without listing them one by one." },
    { crit: "Coherence & cohesion", note: "Grouping by row rather than by country keeps the comparison tight. The last sentence of body 1 is the only cross-country comparison and it lands well." },
    { crit: "Lexical resource", note: "Solid: devote, reverse, counterpart. But figure appears three times and spend four times — an 8 would vary these." },
    { crit: "Grammar", note: "Accurate throughout. The range is narrower than band 8: mostly simple and compound sentences with one or two subordinate clauses." },
  ],
  lift: [
    { from: "Japanese men do only 41 minutes of housework and this is very little.", to: "Japanese men devote only 41 minutes to housework and care — barely a fifth of what Norwegian men manage.", why: "The judgement very little becomes a measured comparison, and the dash carries it without a new sentence." },
    { from: "In Norway men and women are more equal.", to: "In Norway the two figures sit much closer together.", why: "More equal is an interpretation; closer together describes what is actually printed in the table." },
  ],
  ceiling: "A clean 7. The repetition of figure and spend is the main thing holding lexical resource down, and the sentence shapes repeat too — count how many begin with a subject and a present-simple verb.",
},
/* ---------------------------------------------------------------- 04 */
{
  id: "t1-04", task: 1, band: 8, kind: "Pie charts", level: "Academic", minutes: 20,
  title: "Where one city's household waste ended up",
  prompt: "The pie charts below show what happened to household waste in one city in 2000 and in 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    caption: "Destination of household waste, as a percentage of the total",
    svg: pieFig({
      id: "t104", title: "Destination of household waste", sub: "percentage of all household waste collected",
      pies: [
        { name: "2000", slices: [{ label: "Landfill", v: 68 }, { label: "Recycled", v: 14 }, { label: "Composted", v: 6 }, { label: "Incinerated", v: 12 }] },
        { name: "2020", slices: [{ label: "Landfill", v: 24 }, { label: "Recycled", v: 41 }, { label: "Composted", v: 19 }, { label: "Incinerated", v: 16 }] },
      ],
    }),
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The two pie charts show how one city disposed of its household waste in 2000 and again twenty years later}." },
    { role: "Overview", text: "[[o|Overview]]{o|The change is a wholesale one. Landfill, which took two thirds of everything in 2000, had lost its dominance by 2020, and the waste it no longer received went almost entirely to recycling and composting. Incineration, the one method that barely moved, plays a minor part in both years.}" },
    { role: "Body 1 · 2000", text: "{c|At the start of the period} the city relied on burial: {d|68% of household waste went to landfill}, {v|more than the other three methods combined}. Recycling accounted for {d|14%}, incineration for {d|12%}, and composting for {v|a marginal 6%}." },
    { role: "Body 2 · 2020", text: "{c|Twenty years on the order had been rewritten.} Recycling had become the single largest destination at {d|41%}, {r|having tripled its share}, while landfill had fallen to {d|24%} — {d|a drop of 44 percentage points}. {e|Composting more than trebled as well, from 6% to 19%, so that the two recovery routes together now handle three fifths of the city's waste, where in 2000 they handled one fifth.} {c|Only incineration} {v|held roughly steady}, {d|edging up from 12% to 16%}." },
  ],
  plan: [
    { box: "Introduction", lines: ["Two pie charts · household waste · one city · 2000 and 2020"] },
    { box: "Overview", lines: ["i/ landfill loses its dominance", "ii/ recycling and composting take what it lost", "iii/ incineration is the one that hardly moves"] },
    { box: "Body 1", lines: ["2000 on its own — rank the four slices"] },
    { box: "Body 2", lines: ["2020 — the new order, with the size of each change", "Combine recycling + composting: 20% → 60%"] },
  ],
  vocab: [
    { head: "Share of a whole", k: "d", items: [
      { en: "accounted for 14%", uz: "14 foizni tashkil etdi" },
      { en: "a drop of 44 percentage points", uz: "44 foiz punktga pasayish" },
      { en: "three fifths of", uz: "beshdan uch qismi" },
      { en: "the single largest destination", uz: "eng katta yoʻnalish" },
    ] },
    { head: "Precise change", k: "v", items: [
      { en: "having tripled its share", uz: "ulushini uch barobar oshirib" },
      { en: "more than trebled", uz: "uch barobardan ortiq oshdi" },
      { en: "held roughly steady", uz: "deyarli oʻzgarmadi" },
      { en: "edge up", uz: "ozgina koʻtarilmoq" },
    ] },
    { head: "Framing", k: "c", items: [
      { en: "at the start of the period", uz: "davr boshida" },
      { en: "twenty years on", uz: "yigirma yildan keyin" },
      { en: "the order had been rewritten", uz: "tartib butunlay oʻzgardi" },
      { en: "where in 2000 they handled", uz: "2000-yilda esa ular..." },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "Not a list of eight numbers but an account of where the waste moved from and to. Percentage points is used correctly, which is rare and which examiners notice." },
    { crit: "Coherence & cohesion", note: "One paragraph per year, with the second built entirely as a comparison back to the first. Nothing is repeated between them." },
    { crit: "Lexical resource", note: "Wide and exact: wholesale, dominance, marginal, recovery routes, held roughly steady, edging up. Combined is used once, not as a crutch." },
    { crit: "Grammar", note: "Varied and controlled — a participle clause (having tripled), a result clause (so that), a fronted only, and a which-clause in the overview." },
  ],
  lift: [
    { from: "Recycling went up from 14% to 41%, which is a big increase.", to: "Recycling had become the single largest destination at 41%, having tripled its share.", why: "The perfect tense sets 2020 against 2000, and having tripled packs the size of the change into three words." },
    { from: "Incineration stayed about the same.", to: "Only incineration held roughly steady, edging up from 12% to 16%.", why: "Fronting only marks it as the exception, and the figures prove roughly steady rather than asserting it." },
  ],
  ceiling: "An 8 across the board. The one thing to watch: three fifths and one fifth in the same sentence asks the reader to do arithmetic — a 9 would make that comparison unmissable at a glance.",
},
/* ---------------------------------------------------------------- 05 */
{
  id: "t1-05", task: 1, band: 8, kind: "Process", level: "Academic", minutes: 20,
  title: "How glass bottles are recycled",
  prompt: "The diagram below shows the process by which used glass bottles are recycled.\n\nSummarise the information by selecting and reporting the main features. Write at least 150 words.",
  figure: {
    caption: "The glass recycling process, from doorstep to shop shelf",
    svg: processFig({
      id: "t105", title: "How used glass bottles are recycled", sub: "seven stages",
      steps: [
        { n: 1, label: "Bottles collected from household bins" },
        { n: 2, label: "Sorted by colour at the depot" },
        { n: 3, label: "Washed to remove labels and caps" },
        { n: 4, label: "Crushed into small pieces (cullet)" },
        { n: 5, label: "Melted in a furnace at 1,500°C" },
        { n: 6, label: "Moulded into new bottles" },
        { n: 7, label: "Filled and sent back to shops" },
      ],
    }),
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The diagram illustrates how glass bottles are recovered from the home and turned into new bottles}, {d|in seven stages}." },
    { role: "Overview", text: "[[o|Overview]]{o|The process is a closed loop rather than a straight line: bottles leave the shop, are collected, broken down and remade, and return to the same shelf they came from. The only stage that changes the material itself is melting; everything before it is preparation and everything after it is shaping.}" },
    { role: "Body 1 · preparation", text: "{c|At the first stage,} used bottles are {v|collected from household bins} and taken to a depot, {c|where} they are {v|sorted by colour}. {c|Once separated,} they are washed {r|so that labels, caps and any remaining liquid are removed}, and are then crushed into {v|small fragments known as cullet}. {e|Nothing has yet been heated at this point — the glass is simply cleaned and reduced in size.}" },
    { role: "Body 2 · remaking", text: "{c|The cullet is next} fed into a {v|furnace and melted at around 1,500 degrees Celsius}, {r|the temperature at which glass becomes liquid enough to be worked}. {c|From there} the molten glass is {v|poured into moulds} and formed into new bottles. {c|In the final stage,} {e|the finished bottles are filled and delivered back to shops, at which point the cycle is ready to begin again.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["What the diagram shows · how many stages", "Do not say I will describe"] },
    { box: "Overview", lines: ["i/ it is a cycle, not a line", "ii/ one stage changes the glass (melting); the rest prepare or shape it"] },
    { box: "Body 1", lines: ["Stages 1–4: collect, sort, wash, crush", "Keep the passive; keep the order"] },
    { box: "Body 2", lines: ["Stages 5–7: melt, mould, refill", "Close the loop in the last sentence"] },
  ],
  vocab: [
    { head: "Process verbs (passive)", k: "v", items: [
      { en: "are sorted by colour", uz: "rangi boʻyicha ajratiladi" },
      { en: "are crushed into fragments", uz: "maydalanadi" },
      { en: "is fed into a furnace", uz: "pechga yuboriladi" },
      { en: "is poured into moulds", uz: "qoliplarga quyiladi" },
    ] },
    { head: "Sequence", k: "c", items: [
      { en: "at the first stage", uz: "birinchi bosqichda" },
      { en: "once separated", uz: "ajratilgach" },
      { en: "from there", uz: "shundan soʻng" },
      { en: "at which point", uz: "shu paytda" },
    ] },
    { head: "Naming things", k: "d", items: [
      { en: "small fragments known as cullet", uz: "kullet deb ataluvchi mayda boʻlaklar" },
      { en: "molten glass", uz: "suyuq shisha" },
      { en: "a closed loop", uz: "yopiq halqa" },
      { en: "the finished bottles", uz: "tayyor shishalar" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "All seven stages appear in order, and the overview says something about the shape of the process (a loop, one transforming stage) rather than just counting the boxes." },
    { crit: "Coherence & cohesion", note: "Split at the furnace, which is the natural joint. Sequencing is varied — once separated, from there, at which point — and never falls back on firstly, secondly, thirdly." },
    { crit: "Lexical resource", note: "The technical words are used, not avoided: cullet, molten, furnace, moulds. Reduced in size and broken down stop crush repeating." },
    { crit: "Grammar", note: "Passive throughout, correctly, with active verbs where the subject matters. Two appositive clauses (the temperature at which…) and one participle opening." },
  ],
  lift: [
    { from: "First the bottles are collected. Then they are sorted. After that they are washed.", to: "Used bottles are collected from household bins and taken to a depot, where they are sorted by colour.", why: "Three short sentences become one; the linker moves inside the clause instead of standing at the front." },
    { from: "The glass is melted at 1,500 degrees.", to: "The cullet is fed into a furnace and melted at around 1,500 degrees Celsius, the temperature at which glass becomes liquid enough to be worked.", why: "An apposition explains why that number matters — a process answer should show understanding, not only sequence." },
  ],
  ceiling: "Band 8 comfortably. The one risk in process questions is padding: check that no sentence merely repeats the label already printed in the box.",
},
/* ---------------------------------------------------------------- 06 */
{
  id: "t1-06", task: 1, band: 7, kind: "Map", level: "Academic", minutes: 20,
  title: "The village of Chorley, 1990 and 2020",
  prompt: "The maps below show the village of Chorley in 1990 and in 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    img: "/writing/writing-map-chorley.png",
    caption: "The village of Chorley in 1990 and in 2020",
    alt: "Two maps of the same village. In 1990 there is farmland, a few houses, a primary school, a church, a post office and woods by the river. In 2020 the farmland has become a housing estate, the school is extended, and a supermarket, car park and hotel have been built. The post office has gone.",
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The two maps show how the village of Chorley changed over the thirty years between 1990 and 2020}." },
    { role: "Overview", text: "[[o|Overview]]{o|Chorley grew from a small farming village into a busy residential settlement. Most of the building took place north of the main road, on what had been farmland, while the area by the river was left almost untouched.}" },
    { role: "Body 1 · north of the road", text: "{c|In 1990} the northern half of the village was dominated by {v|a large area of farmland}, with {v|a small cluster of houses} and a primary school beside it. {c|By 2020} this farmland had disappeared completely and {v|a housing estate} had been built in its place, {d|several times larger than the original group of houses}. {r|The primary school had been extended, presumably to take the children of the new residents}, and a supermarket had appeared to the east of it." },
    { role: "Body 2 · south of the road", text: "{c|South of the main road the changes were smaller.} The church remained exactly where it was, and the woods {v|beside the river} were also left in place, {c|as was} the bridge. {c|However,} the post office {v|had been demolished}; in its place stand a car park and, further east, a four-storey hotel. {e|Chorley in 2020 therefore has more services than before but has lost the one building that gave it the feel of a village.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["Two maps · one village · 1990 and 2020"] },
    { box: "Overview", lines: ["i/ farming village → residential settlement", "ii/ almost all the building is north of the main road", "iii/ the river side is largely unchanged"] },
    { box: "Body 1", lines: ["North: farmland → housing estate", "School extended · supermarket added"] },
    { box: "Body 2", lines: ["South: church, woods and bridge unchanged", "Post office gone · car park and hotel new"] },
  ],
  vocab: [
    { head: "Change on a map", k: "v", items: [
      { en: "had been built in its place", uz: "uning oʻrniga qurilgan edi" },
      { en: "had been demolished", uz: "buzib tashlangan edi" },
      { en: "was extended", uz: "kengaytirildi" },
      { en: "was left in place", uz: "oʻz oʻrnida qoldirildi" },
    ] },
    { head: "Position", k: "d", items: [
      { en: "north of the main road", uz: "asosiy yoʻldan shimolda" },
      { en: "beside the river", uz: "daryo boʻyida" },
      { en: "further east", uz: "sharqroqda" },
      { en: "in the north-west corner", uz: "shimoli-gʻarbiy burchakda" },
    ] },
    { head: "Linking", k: "c", items: [
      { en: "by 2020", uz: "2020-yilga kelib" },
      { en: "as was the bridge", uz: "koʻprik ham shunday" },
      { en: "in its place stand", uz: "uning oʻrnida ... turibdi" },
      { en: "however", uz: "ammo" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "Every change is reported and the overview names the direction of growth, which is exactly what a map question wants. What is missing is scale: how much bigger is the estate? A band 8 estimates." },
    { crit: "Coherence & cohesion", note: "Splitting north and south of the road is a good organising idea and it is held to. The last sentence adds a small conclusion, which is allowed and reads well here." },
    { crit: "Lexical resource", note: "Good control of map language — dominated by, in its place, left in place. Village is repeated four times where settlement or it would do." },
    { crit: "Grammar", note: "The past perfect is used correctly for changes seen from 2020, which is the tense that decides this question. One inversion (in its place stand) is attempted and comes off." },
  ],
  lift: [
    { from: "The farmland is not there in 2020 and there are houses.", to: "By 2020 this farmland had disappeared completely and a housing estate had been built in its place.", why: "Past perfect plus a passive: a map in the past is described from where the reader is standing, not as if it were happening now." },
    { from: "The housing estate is bigger than the old houses.", to: "…several times larger than the original group of houses.", why: "Bigger is vague; several times larger is a reading of the map and costs three extra words." },
  ],
  ceiling: "Band 7, and a good one. Two things would lift it: put a number on the growth (the estate covers perhaps four times the ground the old houses did) and cut the repetition of village.",
},
/* ---------------------------------------------------------------- 07 */
{
  id: "t1-07", task: 1, band: 8, kind: "Map", level: "Academic", minutes: 20,
  title: "Two possible sites for a supermarket",
  prompt: "The map below shows two proposed sites for a new supermarket for the town of Garlsdon.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    img: "/writing/writing-map-garlsdon.png",
    caption: "Proposed sites for a new supermarket in Garlsdon",
    alt: "A map of Garlsdon, population 65,000, with a railway running north-west to south-east. Site S1 lies just outside the town centre beside a main road; site S2 lies inside the town centre in a no-cars zone. Hindon (10,000) is 12 km to the north-west, Cranford (15,000) 16 km to the south and Bransdon (29,000) 18 km to the east.",
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The map sets out two locations, S1 and S2, that are being considered for a new supermarket serving the town of Garlsdon}." },
    { role: "Overview", text: "[[o|Overview]]{o|The two sites offer a straightforward trade-off. S2 sits at the heart of the town and would be within walking distance of most of Garlsdon's 65,000 residents, but it lies in a pedestrian zone closed to cars. S1 is further out and less convenient on foot, yet it is the only one of the two that shoppers arriving by road could reach easily.}" },
    { role: "Body 1 · the town and its neighbours", text: "{c|Garlsdon itself} is {v|much the largest settlement on the map}, with {d|65,000 people}. {c|Three smaller towns} lie within {d|20 kilometres}: {d|Hindon, with 10,000 inhabitants, 12 km to the north-west; Cranford, with 15,000, 16 km to the south; and Bransdon, the biggest of the three at 29,000, 18 km to the east}. {r|A railway line running from north-west to south-east passes through the centre of Garlsdon, so Hindon lies on the rail route while Cranford and Bransdon are reached only by road.}" },
    { role: "Body 2 · comparing the sites", text: "{c|Of the two proposals,} S2 is the more central: it stands {v|inside the town centre} itself, {r|which would put it within reach of the largest number of residents on foot, but also inside the no-cars zone — a serious drawback for anyone doing a weekly shop}. {c|S1, by contrast,} lies {v|just beyond the town centre to the north-east, immediately beside a main road}, {e|so it would be simple to reach from Bransdon and, by way of the centre, from the other two towns as well. Its weakness is the mirror image of S2's: it would be the harder of the two to walk to.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["Map · two proposed sites · one town"] },
    { box: "Overview", lines: ["i/ S2 central, on foot, but no cars", "ii/ S1 outside, but on a road", "iii/ say it as a trade-off, not as a preference"] },
    { box: "Body 1", lines: ["The town: population, the three neighbours, the railway", "Distances and directions"] },
    { box: "Body 2", lines: ["S2: what it gains, what it loses", "S1: the mirror image"] },
  ],
  vocab: [
    { head: "Where things are", k: "d", items: [
      { en: "12 km to the north-west", uz: "shimoli-gʻarbda 12 km" },
      { en: "lies within 20 kilometres", uz: "20 km ichida joylashgan" },
      { en: "passes through the centre", uz: "markazdan oʻtadi" },
      { en: "just beyond the town centre", uz: "shahar markazidan sal narida" },
    ] },
    { head: "Weighing two options", k: "v", items: [
      { en: "within walking distance of", uz: "piyoda yurish masofasida" },
      { en: "a serious drawback", uz: "jiddiy kamchilik" },
      { en: "the mirror image of", uz: "buning aksi" },
      { en: "much the largest settlement", uz: "eng yirik aholi punkti" },
    ] },
    { head: "Careful hedging", k: "c", items: [
      { en: "would be within reach of", uz: "yetib borsa boʻlardi" },
      { en: "could reach easily", uz: "osongina yeta olardi" },
      { en: "of the two proposals", uz: "ikki taklifdan" },
      { en: "by way of the centre", uz: "markaz orqali" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "A site-comparison map is not asking which is better, and this answer never says so — it reports the trade-off and lets the reader draw the conclusion. All distances, populations and the railway are covered." },
    { crit: "Coherence & cohesion", note: "Context first, comparison second. The mirror image at the end ties the two paragraphs together without repeating either." },
    { crit: "Lexical resource", note: "Precise and unforced: settlement, inhabitants, within walking distance, drawback, by way of. Town is varied with settlement and centre." },
    { crit: "Grammar", note: "Conditionals used correctly for a proposal (would be, could reach), a fronted of the two proposals, a semicolon list of three towns punctuated properly." },
  ],
  lift: [
    { from: "S2 is in the town centre so it is better for people.", to: "S2 stands inside the town centre itself, which would put it within reach of the largest number of residents on foot.", why: "Better for people is an opinion; within reach on foot of the largest number is what the map actually supports — and the conditional keeps it a proposal." },
    { from: "S1 is near a road and S2 is not.", to: "Its weakness is the mirror image of S2's: it would be the harder of the two to walk to.", why: "One phrase does the work of a whole comparison paragraph, and mirror image shows range without showing off." },
  ],
  ceiling: "Solidly 8. The temptation on this question is to recommend a site; doing so costs marks under task achievement because the task never asked.",
},
/* ---------------------------------------------------------------- 08 */
{
  id: "t1-08", task: 1, band: 8, kind: "Table", level: "Academic", minutes: 20,
  title: "Employment by sector over thirty years",
  prompt: "The table below shows the percentage of the workforce employed in seven sectors in one country in 1990, 2005 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    caption: "Share of the total workforce, by sector (%)",
    svg: tableFig({
      id: "t108", title: "Employment by sector", sub: "percentage of the total workforce",
      cols: ["Sector", "1990", "2005", "2020"],
      rows: [
        ["Agriculture", "14.2", "7.1", "2.8"],
        ["Manufacturing", "31.5", "22.4", "13.9"],
        ["Construction", "8.0", "8.6", "7.2"],
        ["Retail and hospitality", "17.3", "21.0", "22.5"],
        ["Finance and business services", "9.5", "15.2", "21.6"],
        ["Health and education", "12.0", "17.4", "24.1"],
        ["Other", "7.5", "8.3", "7.9"],
      ],
      note: "Columns total 100%.",
    }),
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The table shows how the workforce of one country was distributed across seven sectors at three dates between 1990 and 2020}." },
    { role: "Overview", text: "[[o|Overview]]{o|The period saw the economy move decisively out of making and growing things and into services. Manufacturing and agriculture, which between them employed almost half the workforce in 1990, accounted for under a fifth by 2020, and the share they gave up went to health, education and business services. Construction and the residual category barely moved.}" },
    { role: "Body 1 · the sectors that shrank", text: "Manufacturing was {v|by far the largest employer} in 1990 at {d|31.5%}, {c|but it lost roughly nine points in each fifteen-year span}, ending on {d|13.9%} — {d|well under half its opening share}. Agriculture fell {v|further still in proportional terms}: {d|from 14.2% to 7.1% and then to 2.8%}, {r|so that by 2020 only one worker in thirty-five was employed on the land.}" },
    { role: "Body 2 · the sectors that grew", text: "{c|The reverse happened in services.} Health and education {v|climbed without interruption}, {d|from 12.0% to 17.4% and finally to 24.1%}, {e|overtaking manufacturing between 2005 and 2020 to become the largest sector of all}. Finance and business services more than doubled, {d|from 9.5% to 21.6%}, and retail and hospitality {v|rose more gently}, {d|by just over five points}. {c|Against all this movement,} construction and the other category {v|held broadly steady} {d|at around 8%}, {c|finishing the period almost exactly where they began}." },
  ],
  plan: [
    { box: "Introduction", lines: ["Table · seven sectors · one country · 1990, 2005, 2020"] },
    { box: "Overview", lines: ["i/ goods → services", "ii/ manufacturing + agriculture: ~46% → ~17%", "iii/ health/education and business services take it up", "iv/ two sectors barely move"] },
    { box: "Body 1", lines: ["The fallers: manufacturing then agriculture", "Absolute points vs proportional fall"] },
    { box: "Body 2", lines: ["The risers, biggest change first", "Finish on the two flat rows"] },
  ],
  vocab: [
    { head: "Direction and size", k: "d", items: [
      { en: "lost roughly nine points", uz: "taxminan toʻqqiz punkt yoʻqotdi" },
      { en: "well under half its opening share", uz: "boshlangʻich ulushining yarmidan ancha kam" },
      { en: "by just over five points", uz: "besh punktdan sal koʻproq" },
      { en: "one worker in thirty-five", uz: "oʻttiz besh ishchidan bittasi" },
    ] },
    { head: "Rate of change", k: "v", items: [
      { en: "climbed without interruption", uz: "toʻxtovsiz oʻsdi" },
      { en: "rose more gently", uz: "sekinroq koʻtarildi" },
      { en: "held broadly steady", uz: "deyarli oʻzgarmay qoldi" },
      { en: "further still in proportional terms", uz: "nisbatan yanada koʻproq" },
    ] },
    { head: "Organising", k: "c", items: [
      { en: "the reverse happened in", uz: "aksi sodir boʻldi" },
      { en: "against all this movement", uz: "bu oʻzgarishlar fonida" },
      { en: "in each fifteen-year span", uz: "har oʻn besh yillikda" },
      { en: "finishing the period where they began", uz: "boshlangan joyida tugatib" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "Twenty-one figures, and the answer reports seven of them while summarising the rest — which is the skill the table is testing. The overview does the arithmetic (46% → 17%) so the reader does not have to." },
    { crit: "Coherence & cohesion", note: "Fallers then risers, with the flat sectors held back for the last sentence so they are not lost in the middle." },
    { crit: "Lexical resource", note: "Confident: decisively, residual category, without interruption, held broadly steady. Points and share are used precisely and never confused with percent." },
    { crit: "Grammar", note: "Complex but easy to read — a which-clause in the overview, a so that result clause, a participle finish. No error worth marking." },
  ],
  lift: [
    { from: "Agriculture went down from 14.2% to 2.8%, which is a big fall.", to: "Agriculture fell further still in proportional terms, so that by 2020 only one worker in thirty-five was employed on the land.", why: "A big fall says nothing; one in thirty-five makes the reader feel the number." },
    { from: "Construction and other did not change much.", to: "Against all this movement, construction and the other category held broadly steady at around 8%, finishing the period almost exactly where they began.", why: "The opening phrase links the flat rows to everything said before them, instead of leaving them as an afterthought." },
  ],
  ceiling: "A strong 8. Note the discipline: no sector is described twice, and the writer resists explaining why the economy changed — that is analysis the task did not ask for.",
},
/* ---------------------------------------------------------------- 09 */
{
  id: "t1-09", task: 1, band: 7, kind: "Line graph", level: "Academic", minutes: 20,
  title: "The population of three cities",
  prompt: "The graph below shows the population of three cities between 1980 and 2020.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    caption: "Population, in millions",
    svg: lineChart({
      id: "t109", title: "Population of three cities", sub: "millions of residents", unit: "millions",
      xs: ["1980", "1990", "2000", "2010", "2020"], max: 8, step: 2,
      series: [
        { name: "Marden", vals: [2.4, 3.1, 4.0, 5.2, 6.5] },
        { name: "Selby", vals: [4.8, 5.2, 5.4, 5.3, 5.0] },
        { name: "Ashcombe", vals: [1.0, 1.4, 2.3, 4.1, 7.4] },
      ],
    }),
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The line graph shows how the populations of Marden, Selby and Ashcombe changed over forty years, from 1980 to 2020}." },
    { role: "Overview", text: "[[o|Overview]]{o|Selby was the largest of the three cities at the beginning of the period and the smallest at the end, because it changed very little while the other two grew steadily. Ashcombe, which started smallest by some distance, finished as the largest of all.}" },
    { role: "Body 1 · the two that grew", text: "Ashcombe began with only {d|1 million} residents in 1980 and added population slowly at first, {d|reaching 2.3 million by 2000}. {c|After that its growth accelerated sharply}, {d|to 4.1 million in 2010 and 7.4 million in 2020} — {v|more than seven times its original size}. Marden followed {v|a smoother path}, rising {d|from 2.4 million to 6.5 million} {r|at a fairly even rate of roughly 1 million every decade.}" },
    { role: "Body 2 · the one that did not", text: "{c|Selby behaved quite differently.} It was {v|comfortably the biggest city} in 1980 with {d|4.8 million} people, and it continued to grow until 2000, {c|when it peaked at 5.4 million}. {c|From then on} the figure {v|edged downwards}, to {d|5.3 million} in 2010 and {d|5.0 million} in 2020. {e|Ashcombe overtook it shortly after 2010, and Marden did so at around the same time, leaving Selby last.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["Line graph · three cities · 1980–2020"] },
    { box: "Overview", lines: ["i/ Selby: first at the start, last at the end", "ii/ Ashcombe: smallest → largest", "iii/ two rise, one is flat then falls"] },
    { box: "Body 1", lines: ["Ashcombe: slow, then sharp", "Marden: even growth · one rate for the whole line"] },
    { box: "Body 2", lines: ["Selby: rise to a 2000 peak, then slow decline", "The crossovers — who passed whom and when"] },
  ],
  vocab: [
    { head: "Shape of a line", k: "d", items: [
      { en: "growth accelerated sharply", uz: "oʻsish keskin tezlashdi" },
      { en: "a smoother path", uz: "tekisroq yoʻl" },
      { en: "peaked at 5.4 million", uz: "5,4 millionda eng yuqori nuqtaga chiqdi" },
      { en: "edged downwards", uz: "sekin pasaydi" },
    ] },
    { head: "Rank and size", k: "v", items: [
      { en: "comfortably the biggest", uz: "bemalol eng kattasi" },
      { en: "smallest by some distance", uz: "ancha farq bilan eng kichigi" },
      { en: "seven times its original size", uz: "dastlabki hajmidan yetti barobar" },
      { en: "leaving Selby last", uz: "Selbini oxirgi oʻringa tushirib" },
    ] },
    { head: "Time", k: "c", items: [
      { en: "at first", uz: "avvaliga" },
      { en: "after that", uz: "shundan keyin" },
      { en: "from then on", uz: "oʻshandan boshlab" },
      { en: "shortly after 2010", uz: "2010-yildan sal keyin" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "The overview finds the reversal — first becomes last — which is the point of this graph. Growth rates are described, not just endpoints. What a band 8 would add: exactly where the two crossings happen." },
    { crit: "Coherence & cohesion", note: "Risers and faller kept apart, and the crossovers held for the last sentence so they are not repeated in both paragraphs." },
    { crit: "Lexical resource", note: "A good stock of line language — accelerated, smoother path, peaked, edged downwards. Grew and growth appear four times between them." },
    { crit: "Grammar", note: "Accurate. Sentences are longer than at band 6 but follow a similar pattern; the one participle ending (leaving Selby last) is the most ambitious structure here." },
  ],
  lift: [
    { from: "Ashcombe went up very fast after 2000.", to: "After that its growth accelerated sharply, to 4.1 million in 2010 and 7.4 million in 2020.", why: "Went up fast is replaced by a verb that names the shape, and the two figures prove it rather than asserting it." },
    { from: "Selby was number one but became number three.", to: "Selby was the largest of the three cities at the beginning of the period and the smallest at the end.", why: "The reversal is the headline — it belongs in the overview, in plain words, and not as a numbered rank." },
  ],
  ceiling: "A fair 7. Two crossovers are mentioned but neither is dated precisely, and grew is doing too much work. Fix those and this is an 8.",
},
/* ---------------------------------------------------------------- 10 */
{
  id: "t1-10", task: 1, band: 7, kind: "Bar chart", level: "Academic", minutes: 20,
  title: "Where two countries get their electricity",
  prompt: "The chart below shows the proportion of electricity generated from four sources in two countries in 2022.\n\nSummarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",
  figure: {
    caption: "Share of total electricity generation (%), 2022",
    svg: barChart({
      id: "t110", title: "Electricity generation by source, 2022", sub: "percentage of total generation", unit: "%",
      cats: ["Coal", "Natural gas", "Nuclear", "Renewables"], max: 60, step: 10,
      series: [
        { name: "Country A", vals: [52, 22, 8, 18] },
        { name: "Country B", vals: [9, 17, 41, 33] },
      ],
    }),
  },
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The bar chart compares how two countries produced their electricity in 2022, across four sources}." },
    { role: "Overview", text: "[[o|Overview]]{o|The two countries depend on almost opposite sources. Country A relies mainly on fossil fuels, above all coal, whereas Country B takes most of its electricity from nuclear power and renewables.} {c|Only natural gas} {d|supplies a similar share in both}." },
    { role: "Body 1 · Country A", text: "{c|In Country A} coal alone accounts for {d|52%} of generation, {v|more than half the total and by far the largest single source}. Natural gas comes second at {d|22%}, {r|so the two fossil fuels together provide nearly three quarters of the country's electricity}. Renewables contribute {d|18%} and nuclear power {v|the smallest share of all}, {d|just 8%}." },
    { role: "Body 2 · Country B", text: "{c|Country B shows the reverse pattern.} Nuclear is its leading source at {d|41%}, followed {v|fairly closely} by renewables on {d|33%}; {r|between them these two low-carbon sources cover almost three quarters of demand, which is the same proportion that fossil fuels cover in Country A}. {c|Coal, by contrast,} is {v|almost marginal here}, at {d|9%} — {d|less than a fifth of the figure recorded in Country A} — while gas, at {d|17%}, is {v|the one source on which the two countries nearly agree}." },
  ],
  plan: [
    { box: "Introduction", lines: ["Bar chart · four sources · two countries · one year"] },
    { box: "Overview", lines: ["i/ opposite energy mixes", "ii/ A = fossil, B = nuclear + renewable", "iii/ gas is the only thing they share"] },
    { box: "Body 1", lines: ["Country A, biggest source first", "Group coal + gas into one figure"] },
    { box: "Body 2", lines: ["Country B, same order", "Mirror the grouping: nuclear + renewables ≈ 74%", "End on gas, the point of agreement"] },
  ],
  vocab: [
    { head: "Share of a total", k: "d", items: [
      { en: "accounts for 52%", uz: "52 foizni tashkil qiladi" },
      { en: "contribute 18%", uz: "18 foiz hissa qoʻshadi" },
      { en: "nearly three quarters", uz: "deyarli toʻrtdan uch qismi" },
      { en: "less than a fifth of", uz: "beshdan bir qismidan kam" },
    ] },
    { head: "Rank", k: "v", items: [
      { en: "by far the largest single source", uz: "eng yirik manba" },
      { en: "followed fairly closely by", uz: "unga yaqin natija bilan" },
      { en: "the smallest share of all", uz: "eng kichik ulush" },
      { en: "almost marginal", uz: "deyarli ahamiyatsiz" },
    ] },
    { head: "Contrast", k: "c", items: [
      { en: "shows the reverse pattern", uz: "aksincha manzarani koʻrsatadi" },
      { en: "whereas", uz: "holbuki" },
      { en: "by contrast", uz: "aksincha" },
      { en: "the one source on which they agree", uz: "ular yaqin boʻlgan yagona manba" },
    ] },
  ],
  why: [
    { crit: "Task achievement", note: "All eight bars are covered and the overview states the contrast in one line. The grouping of coal + gas against nuclear + renewables is the move that lifts this above a list." },
    { crit: "Coherence & cohesion", note: "The second paragraph mirrors the first, which makes the comparison easy to follow. The last sentence returns to gas, closing the loop opened in the overview." },
    { crit: "Lexical resource", note: "Sound but not wide: accounts for, contribute, provide, supplies are well varied, yet source appears five times and share four." },
    { crit: "Grammar", note: "Correct throughout, with one semicolon and one which-clause. The sentence pattern subject + verb + figure repeats often, which is what keeps this at 7." },
  ],
  lift: [
    { from: "Country B uses a lot of nuclear and renewables, about 74% together.", to: "Between them these two low-carbon sources cover almost three quarters of demand, which is the same proportion that fossil fuels cover in Country A.", why: "The sum is turned into a comparison across the chart — the same three quarters, from the opposite kind of fuel." },
    { from: "Gas is 22% in A and 17% in B, which is similar.", to: "…gas, at 17%, is the one source on which the two countries nearly agree.", why: "Similar is flat; the one source on which they agree tells the reader why the figure was worth selecting." },
  ],
  ceiling: "Band 7, close to the boundary. Vary source and share, and vary the sentence openings — three paragraphs in a row begin with a country name — and the script moves up.",
},
];
