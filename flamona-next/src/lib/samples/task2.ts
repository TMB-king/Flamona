/* ============================================================
   Writing · Samples — Task 2, ten worked essays.

   Original essays written for Flamona. Five sit at band 7 and
   five at band 8, and the difference between them is deliberate
   and visible: the band 7 scripts argue well but reach for the
   familiar phrase, repeat a word, and occasionally explain an
   idea twice; the band 8 scripts say it once, in the right
   words, and move on.

   The examples are invented but concrete on purpose. Examiners
   do not check whether a study exists — they check whether the
   idea is developed. Inventing a plausible, specific case is
   normal exam practice; inventing a fake statistic and dressing
   it as research is not, so nothing here is attributed to a
   named institution.
   ============================================================ */
import type { Sample } from "./types";

export const TASK2: Sample[] = [
/* ---------------------------------------------------------------- 01 */
{
  id: "t2-01", task: 2, band: 7, kind: "Opinion", level: "Academic", minutes: 40,
  title: "Public services or the arts?",
  prompt: "Governments should spend money on public services such as health and education rather than on the arts.\n\nTo what extent do you agree or disagree?\n\nGive reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|It is sometimes argued that state money belongs in hospitals and schools, and that funding for theatres, galleries and orchestras is a luxury a government cannot justify.} [[o|Position]]{o|I agree that essential services must come first when budgets are tight, but I do not accept that arts funding should therefore be abandoned, because the sums involved are small and the returns are real.}" },
    { role: "Body 1 · why services come first", text: "{c|The case for prioritising health and education is difficult to argue with.} {r|A person who cannot see a doctor or send their child to a decent school is being denied something basic, and no amount of public sculpture compensates for that.} {r|These services are also things that markets supply badly: a private hospital has every reason to treat the wealthy and none to treat the poor, which is exactly why the state has to step in.} {e|In my own city the waiting time for a routine operation rose above a year while a new concert hall was being built, and it was not hard to see which of the two people cared about.} {c|Where money is genuinely scarce, then, the choice is clear.}" },
    { role: "Body 2 · why the arts still deserve support", text: "{c|However,} {o|the two are rarely in direct competition, and treating them as opposites is misleading.} {r|Arts budgets in most countries amount to a fraction of one per cent of public spending, so closing every museum in the country would pay for only a few days of the health service.} {r|More importantly, the arts do work that is hard to measure but easy to notice when it disappears: they give a city a reason to be visited, they employ people, and they teach children things a science lesson cannot.} {e|Vienna spends heavily on music and recovers much of it from the visitors that music brings.} {c|Cutting that spending would save very little and cost a great deal.}" },
    { role: "Conclusion", text: "[[o|Restate]]{o|In conclusion, I agree that health and education have the stronger claim on public money and should be protected first.} {c|Even so,} {o|the modest amounts spent on the arts return more than they cost, and removing them would not solve the problems in our hospitals.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite the statement", "ii/ say how far you agree — partly, and why in one line"] },
    { box: "Body 1 — agree", lines: ["i/ basic needs come first", "ii/ markets fail here, the state must act", "iii/ example: waiting list vs concert hall"] },
    { box: "Body 2 — but", lines: ["i/ the sums are tiny — a false choice", "ii/ the arts pay back in ways that are hard to count", "iii/ example: Vienna"] },
    { box: "Conclusion", lines: ["Services first — but do not pretend cutting the arts fixes them"] },
  ],
  vocab: [
    { head: "Verbs for argument", k: "r", items: [
      { en: "prioritise", uz: "birinchi oʻringa qoʻymoq" },
      { en: "be denied something basic", uz: "asosiy narsadan mahrum boʻlmoq" },
      { en: "step in", uz: "aralashmoq" },
      { en: "compensate for", uz: "oʻrnini qoplamoq" },
    ] },
    { head: "Topic nouns", k: "v", items: [
      { en: "public spending", uz: "davlat xarajatlari" },
      { en: "a fraction of one per cent", uz: "bir foizning bir qismi" },
      { en: "a routine operation", uz: "oddiy jarrohlik amaliyoti" },
      { en: "returns", uz: "qaytim / foyda" },
    ] },
    { head: "Balancing", k: "c", items: [
      { en: "difficult to argue with", uz: "rad etish qiyin" },
      { en: "however", uz: "ammo" },
      { en: "more importantly", uz: "eng muhimi" },
      { en: "even so", uz: "shunga qaramay" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "The position is clear in the introduction and held all the way through — partly agree, with the reason stated, not just the label. Both sides are developed with reasons and an example." },
    { crit: "Coherence & cohesion", note: "Four paragraphs, one job each. Linking is correct but visible: however, more importantly, in conclusion. A band 8 hides the joins better." },
    { crit: "Lexical resource", note: "Good, with some strong phrases — denied something basic, hard to measure but easy to notice. But spending and money appear seven times between them." },
    { crit: "Grammar", note: "Accurate and mixed, with relative and conditional clauses. Several sentences run long enough to lose their grip near the end." },
  ],
  lift: [
    { from: "The arts are also important for society and they have many benefits.", to: "The arts do work that is hard to measure but easy to notice when it disappears.", why: "Important and benefits say nothing. The rewrite names the benefit and explains why it is undervalued, in the same number of words." },
    { from: "In conclusion, I partly agree with this statement because both are important.", to: "In conclusion, I agree that health and education have the stronger claim on public money and should be protected first.", why: "Both are important is the sentence that stops an essay reaching 7. Say which claim is stronger." },
  ],
  ceiling: "A solid 7. The repetition of money and spending is the clearest fix; the second is length — two sentences here carry three ideas each and would be sharper split in two.",
},
/* ---------------------------------------------------------------- 02 */
{
  id: "t2-02", task: 2, band: 8, kind: "Discussion", level: "Academic", minutes: 40,
  title: "When should children start school?",
  prompt: "Some people believe that children should begin formal education as early as possible. Others argue that they should not start school until they are at least seven years old.\n\nDiscuss both these views and give your own opinion.\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|Countries disagree sharply about when childhood should give way to the classroom: some enrol children at four, others wait until seven.} [[o|Position]]{o|Both practices are defended on educational grounds, and although early enrolment has obvious advantages for working parents, I side with the later start — what children lose by waiting is quickly recovered, and what they lose by starting too soon often is not.}" },
    { role: "Body 1 · the case for an early start", text: "{c|Supporters of early schooling point to the speed at which young brains absorb language and pattern.} {r|A five-year-old will pick up reading, and a second language, with a fluency that a nine-year-old has to work for, so the argument runs that these years are too valuable to spend at home.} {r|There is a social argument too: a child who joins a class at four learns to share, queue and take turns among thirty others, which is harder to learn in a family of three.} {e|And for many households the practical point settles it — school hours are the only childcare a working parent can afford.}" },
    { role: "Body 2 · the case for waiting", text: "{c|The opposing view rests less on what children can do than on what formal lessons cost them.} {r|Countries that delay the start, such as Finland, use those years for structured play, and their pupils catch up in reading within two or three years and then pass the early starters — which suggests the head start is borrowed rather than earned.} {r|Sitting still for hours also suits some children far better than others, and a boy of five who is told every day that he is behind can decide, permanently, that school is not for him.} {e|That decision is far more expensive to undo than a late start in phonics.}" },
    { role: "Conclusion", text: "[[o|Opinion]]{o|On balance I believe the later start is the safer choice.} {r|The academic advantage of beginning at four appears to be temporary, whereas the damage done to a child who is judged too early can last.} {c|What matters more than the age itself} {o|is that the years before school are spent in company, in language and in play, rather than alone in front of a screen.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite: countries split, four vs seven", "ii/ opinion now, not at the end — with the reason in one clause"] },
    { box: "Body 1 — early", lines: ["i/ young brains learn fast", "ii/ social skills in a large group", "iii/ the honest practical reason: childcare"] },
    { box: "Body 2 — later", lines: ["i/ the head start is borrowed — Finland catches up and passes", "ii/ early judgement is hard to undo"] },
    { box: "Conclusion", lines: ["Later start · temporary gain vs lasting harm", "One qualification: what the pre-school years are used for"] },
  ],
  vocab: [
    { head: "Precise argument", k: "r", items: [
      { en: "rests less on X than on Y", uz: "X ga emas, Y ga asoslanadi" },
      { en: "the head start is borrowed", uz: "ustunlik vaqtinchalik" },
      { en: "so the argument runs", uz: "shunday deyishadi" },
      { en: "far more expensive to undo", uz: "tuzatish ancha qimmatga tushadi" },
    ] },
    { head: "Education words", k: "v", items: [
      { en: "formal education", uz: "rasmiy taʼlim" },
      { en: "enrol a child", uz: "bolani qabul qilmoq" },
      { en: "structured play", uz: "tashkil etilgan oʻyin" },
      { en: "phonics", uz: "tovushlar orqali oʻqish" },
    ] },
    { head: "Handling two views", k: "c", items: [
      { en: "supporters point to", uz: "tarafdorlar ... ga ishora qiladi" },
      { en: "the opposing view", uz: "qarama-qarshi qarash" },
      { en: "which suggests", uz: "bu shuni koʻrsatadi" },
      { en: "on balance", uz: "umuman olganda" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "Both views are given real weight — the early-start paragraph makes the childcare point that most candidates are too polite to make — and the opinion is stated early and never wobbles." },
    { crit: "Coherence & cohesion", note: "Linking is almost invisible: the joins are made by the ideas themselves (rests less on… than on…, which suggests). The conclusion adds a qualification instead of repeating the essay." },
    { crit: "Lexical resource", note: "Natural and exact: enrol, absorb, borrowed rather than earned, permanently, undo. Nothing is reached for; nothing is repeated." },
    { crit: "Grammar", note: "Wide range under full control — a whereas contrast, a reduced relative, a cleft (What matters more than the age itself is that…), and a conditional inside a reported argument." },
  ],
  lift: [
    { from: "Early education is good because children learn languages easily when they are young.", to: "A five-year-old will pick up reading, and a second language, with a fluency that a nine-year-old has to work for.", why: "The same claim, but the comparison does the arguing — and has to work for is worth more than easily." },
    { from: "In my opinion, starting later is better.", to: "On balance I believe the later start is the safer choice.", why: "Safer names the kind of better being claimed, which is what makes the position arguable rather than a preference." },
  ],
  ceiling: "Band 8. What would take it higher is an even lighter touch in body 1 — the childcare sentence is doing two jobs and could stand alone as the paragraph's strongest point.",
},
/* ---------------------------------------------------------------- 03 */
{
  id: "t2-03", task: 2, band: 7, kind: "Advantages & disadvantages", level: "Academic", minutes: 40,
  title: "Working from home",
  prompt: "More and more people are working from home rather than in an office.\n\nDo the advantages of this development outweigh the disadvantages?\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|Remote work has moved in a few years from an unusual arrangement to an ordinary one, and a large share of office employees now spend at least part of the week at home.} [[o|Position]]{o|In my view the benefits are greater than the drawbacks for most workers, although the drawbacks fall unevenly and hit younger employees hardest.}" },
    { role: "Body 1 · the advantages", text: "{c|The most obvious gain is time.} {r|An employee who used to travel an hour each way now has ten hours a week back, and that time goes into sleep, family or exercise rather than into a train carriage.} {r|There is a financial saving as well, for both sides: the worker spends less on fares and lunches, and the company needs less floor space.} {e|A friend of mine whose firm gave up two of its three floors now works from a village she could never have lived in before, and her employer pays a third of the rent it used to.} {c|For people with children or with disabilities, the flexibility is not a convenience but the thing that makes the job possible at all.}" },
    { role: "Body 2 · the disadvantages", text: "{c|On the other hand,} {r|home working weakens the things that happen between tasks rather than during them.} {r|A new employee learns most of the job by overhearing it, and there is no equivalent at home of the question asked across a desk, so training suffers and so does the sense of belonging to a team.} {r|Isolation is a real cost too: several studies have linked long periods of remote work with lower mood, and the boundary between work and evening becomes very thin when the laptop never leaves the room.} {e|I have found myself answering messages at eleven at night simply because the computer was there.}" },
    { role: "Conclusion", text: "[[o|Answer the question]]{o|Weighing the two, I believe the advantages do outweigh the disadvantages, chiefly because the hours and money saved are certain while the costs can be managed.} {r|A mixed arrangement — two or three days in the office — keeps the training and the company of colleagues without giving back the commute}, {c|and this is the pattern most firms seem to be settling on.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite: remote work is now normal", "ii/ answer the question in the introduction — which side outweighs"] },
    { box: "Body 1 — advantages", lines: ["i/ time saved from commuting", "ii/ money saved, both sides", "iii/ access: parents, disabled workers"] },
    { box: "Body 2 — disadvantages", lines: ["i/ learning by overhearing is lost", "ii/ isolation and the blurred evening"] },
    { box: "Conclusion", lines: ["Advantages win — costs are manageable", "Name the compromise: hybrid"] },
  ],
  vocab: [
    { head: "Work vocabulary", k: "v", items: [
      { en: "remote work", uz: "masofaviy ish" },
      { en: "a mixed / hybrid arrangement", uz: "aralash tartib" },
      { en: "floor space", uz: "ofis maydoni" },
      { en: "the commute", uz: "ishga qatnov" },
    ] },
    { head: "Weighing", k: "r", items: [
      { en: "outweigh the drawbacks", uz: "kamchiliklardan ustun kelmoq" },
      { en: "fall unevenly", uz: "notekis taqsimlanmoq" },
      { en: "the costs can be managed", uz: "zararni boshqarsa boʻladi" },
      { en: "not a convenience but a necessity", uz: "qulaylik emas, zarurat" },
    ] },
    { head: "Linking", k: "c", items: [
      { en: "the most obvious gain is", uz: "eng koʻzga tashlanadigan foyda" },
      { en: "on the other hand", uz: "boshqa tomondan" },
      { en: "weighing the two", uz: "ikkalasini solishtirsak" },
      { en: "chiefly because", uz: "asosan shuning uchun" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "The question asks which side outweighs, and the answer says so in the introduction and again at the end — many candidates describe both sides and never answer. The hybrid conclusion is a real position, not a fence." },
    { crit: "Coherence & cohesion", note: "Clear and easy to follow. The linkers are standard (on the other hand, weighing the two) and sit at the front of sentences, which is band 7 rather than 8." },
    { crit: "Lexical resource", note: "Competent with one or two good phrases — happens between tasks rather than during them. But work and working appear nine times, and several studies have linked is vague." },
    { crit: "Grammar", note: "Accurate, with relative clauses and one nice not X but Y structure. Sentence openings repeat: five begin with a noun phrase subject." },
  ],
  lift: [
    { from: "Many studies show that working from home is bad for mental health.", to: "Isolation is a real cost too: several studies have linked long periods of remote work with lower mood.", why: "Bad for mental health is a slogan; linked with lower mood is the claim a study could actually support. Do not invent a university or a percentage." },
    { from: "In conclusion, both sides have advantages and disadvantages and it depends on the person.", to: "Weighing the two, I believe the advantages do outweigh the disadvantages, chiefly because the hours and money saved are certain while the costs can be managed.", why: "It depends is the commonest way to lose a mark on this question type. Answer it, then qualify." },
  ],
  ceiling: "Band 7. Cut the repetition of work, vary where the linkers sit, and replace several studies with a specific mechanism — and this becomes an 8.",
},
/* ---------------------------------------------------------------- 04 */
{
  id: "t2-04", task: 2, band: 8, kind: "Problem & solution", level: "Academic", minutes: 40,
  title: "Traffic in growing cities",
  prompt: "In many cities traffic congestion is getting worse every year.\n\nWhat are the causes of this problem, and what measures could be taken to solve it?\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|Journeys that took twenty minutes a decade ago now take forty, and in most large cities the trend is still moving the wrong way.} [[o|Map]]{o|The causes are partly demographic and partly a matter of how cities have been built, and the remedies that actually work tend to be the unpopular ones.}" },
    { role: "Body 1 · causes", text: "{c|The first cause is simple arithmetic.} {r|Cities are absorbing people faster than they are adding road space, and since rising incomes turn each new resident into a potential car owner, traffic grows faster than population does.} {c|The second cause is the shape of the modern city:} {r|housing has spread outwards while work, hospitals and universities have stayed near the centre, so millions of people are obliged to cross the city twice a day in the same direction at the same hour.} {e|Tashkent's newer districts illustrate the pattern well — thousands of flats built with one narrow road connecting them to everything their residents need.} {c|Underlying both} {r|is a habit of treating congestion as an engineering problem: when a city widens a road, the extra capacity fills within a few years, because faster roads persuade more people to drive.}" },
    { role: "Body 2 · measures", text: "{c|The measures that follow from this are therefore less about building and more about pricing and alternatives.} {r|Charging drivers to enter the centre at peak times, as London and Singapore do, cuts traffic immediately and raises money that can be spent on buses} — {e|London's charge reduced central traffic by roughly a fifth in its first year and has kept it below the old level since}. {r|A charge is only defensible, though, if there is something to switch to, which makes investment in metro lines and bus lanes the necessary companion rather than an alternative.} {r|In the longer term, planning rules that require offices, schools and clinics in new residential districts remove journeys instead of accommodating them, which is the only cure that does not need repeating every ten years.}" },
    { role: "Conclusion", text: "[[o|Restate]]{o|Congestion, then, is caused less by too many cars than by cities that leave people no other way to travel.} {o|Road pricing and serious public transport can hold the problem down, but only planning that mixes homes with the places people actually go will make it smaller.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite with a concrete image, not a definition", "ii/ signal both halves: causes and measures"] },
    { box: "Body 1 — causes", lines: ["i/ population + income → cars grow faster than people", "ii/ sprawl: homes out, jobs in", "iii/ the deeper cause: wider roads fill up"] },
    { box: "Body 2 — measures", lines: ["i/ congestion charging — with evidence", "ii/ it only works with an alternative: metro, bus lanes", "iii/ planning: remove the journey, do not accommodate it"] },
    { box: "Conclusion", lines: ["Re-frame: not too many cars, too few choices"] },
  ],
  vocab: [
    { head: "Cause and effect", k: "r", items: [
      { en: "absorb people faster than", uz: "aholini ... dan tez qabul qilmoq" },
      { en: "be obliged to", uz: "majbur boʻlmoq" },
      { en: "the extra capacity fills", uz: "qoʻshimcha imkoniyat toʻlib qoladi" },
      { en: "remove journeys instead of accommodating them", uz: "safarlarni sigʻdirish emas, yoʻq qilish" },
    ] },
    { head: "Urban vocabulary", k: "v", items: [
      { en: "congestion charging / road pricing", uz: "yoʻlga kirish toʻlovi" },
      { en: "bus lanes", uz: "avtobus yoʻlaklari" },
      { en: "planning rules", uz: "shaharsozlik qoidalari" },
      { en: "residential districts", uz: "turar-joy massivlari" },
    ] },
    { head: "Ordering ideas", k: "c", items: [
      { en: "the first cause is", uz: "birinchi sabab" },
      { en: "underlying both is", uz: "ikkalasining asosida" },
      { en: "the measures that follow from this", uz: "bundan kelib chiqadigan choralar" },
      { en: "in the longer term", uz: "uzoq muddatda" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "Both halves are answered fully and, crucially, the measures answer the causes — each solution is attached to the problem it solves rather than listed. The third cause (induced demand) is the idea that marks this out." },
    { crit: "Coherence & cohesion", note: "The essay moves rather than lists: underlying both, the measures that follow from this, only defensible if. The conclusion reframes instead of repeating." },
    { crit: "Lexical resource", note: "Exact and unpadded: absorbing, obliged, defensible, accommodating. The London example uses a real, checkable claim without inventing a statistic." },
    { crit: "Grammar", note: "Fluent complexity — a since clause, a so that result, a which clause carrying the argument forward, and a not X but Y frame in the conclusion." },
  ],
  lift: [
    { from: "Governments should build more roads to solve traffic problems.", to: "When a city widens a road, the extra capacity fills within a few years, because faster roads persuade more people to drive.", why: "This is the sentence that turns a predictable essay into an argued one: it shows the obvious solution failing, and explains why." },
    { from: "Public transport should be improved.", to: "A charge is only defensible if there is something to switch to, which makes investment in metro lines the necessary companion rather than an alternative.", why: "The vague should be improved becomes a condition on the previous idea — the two measures now depend on each other." },
  ],
  ceiling: "Band 8, and near the top of it. Keep an eye on sentence length: the second sentence of body 1 carries three clauses and is the only place a reader might slow down.",
},
/* ---------------------------------------------------------------- 05 */
{
  id: "t2-05", task: 2, band: 7, kind: "Two-part question", level: "Academic", minutes: 40,
  title: "Young people are leaving farming",
  prompt: "In many countries, fewer and fewer young people are choosing to work in agriculture.\n\nWhy is this happening? What could be done to encourage them?\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|Across much of the world the average age of farmers is rising, and young people who grow up on the land are increasingly choosing to leave it.} [[o|Map]]{o|This is happening mainly because farming offers a hard life for an uncertain income, and the answer lies in making the work both safer financially and more modern.}" },
    { role: "Body 1 · why it is happening", text: "{c|The first reason is money.} {r|A farmer's income depends on weather and on prices set far away, so a family can work as hard in a bad year as in a good one and earn half as much, while a job in a city pays the same amount every month.} {c|The second reason is the difference in the way of life.} {r|Villages have fewer schools, fewer hospitals and almost no entertainment, so a young person who studies in a city rarely wants to come back to a place where their own children would have less than they did.} {e|In my region almost every family I know has at least one son working in construction in the capital, and none of them plans to return.} {c|Finally,} {r|farming has an image problem: it is seen as work for people who had no other choice, which is not a description anybody wants attached to them.}" },
    { role: "Body 2 · what could be done", text: "{c|Several things could change this.} {r|The most important is to reduce the risk, through crop insurance and guaranteed minimum prices, so that a young farmer knows the worst year will not ruin him.} {r|Governments could also offer cheap long-term loans for land and machinery, because the cost of starting is what stops most young people even considering it.} {r|Beyond money, farming needs to look like a modern profession: agricultural colleges that teach soil science, irrigation technology and business rather than only tradition would attract a different kind of student.} {e|Countries that have done this, such as the Netherlands, have young farmers running greenhouses with sensors and software, and the work is respected accordingly.} {c|Improving village services would help as well}, {r|since nobody stays for a good salary in a place with no hospital.}" },
    { role: "Conclusion", text: "[[o|Restate]]{o|In summary, young people leave agriculture because the income is unpredictable and village life offers less than the city.} {o|Reducing financial risk, lending for a start, modernising training and improving rural services together would make the choice a real one again.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite: the average farmer is getting older", "ii/ answer both parts in one sentence"] },
    { box: "Body 1 — why", lines: ["i/ unstable income vs a monthly salary", "ii/ village services and the life", "iii/ image: work for people with no choice"] },
    { box: "Body 2 — what", lines: ["i/ insurance and price floors — cut the risk", "ii/ cheap loans — cut the cost of starting", "iii/ modern training · the Netherlands", "iv/ village services"] },
    { box: "Conclusion", lines: ["Two causes, four measures — one sentence each"] },
  ],
  vocab: [
    { head: "Agriculture", k: "v", items: [
      { en: "crop insurance", uz: "hosil sugʻurtasi" },
      { en: "guaranteed minimum prices", uz: "kafolatlangan eng kam narx" },
      { en: "irrigation technology", uz: "sugʻorish texnologiyasi" },
      { en: "rural services", uz: "qishloq xizmatlari" },
    ] },
    { head: "Cause", k: "r", items: [
      { en: "depend on prices set far away", uz: "uzoqda belgilanadigan narxlarga bogʻliq" },
      { en: "the cost of starting", uz: "boshlash xarajati" },
      { en: "an image problem", uz: "obroʻ muammosi" },
      { en: "reduce the risk", uz: "xavfni kamaytirmoq" },
    ] },
    { head: "Ordering", k: "c", items: [
      { en: "the first reason is", uz: "birinchi sabab" },
      { en: "beyond money", uz: "puldan tashqari" },
      { en: "accordingly", uz: "shunga yarasha" },
      { en: "in summary", uz: "xulosa qilib" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "Both questions are answered and the solutions match the causes one by one, which is what this task type rewards. Three causes and four measures is slightly more than needed — two of each, developed further, would score the same or better." },
    { crit: "Coherence & cohesion", note: "Very clearly signposted — the first reason, the second reason, finally. It works, but the signposts are doing the organising rather than the sentences themselves." },
    { crit: "Lexical resource", note: "Topic vocabulary is strong (crop insurance, price floors, irrigation). General vocabulary repeats: young people five times, farming six." },
    { crit: "Grammar", note: "Accurate with good subordination. Two sentences are long enough that the reader has to hold three clauses at once." },
  ],
  lift: [
    { from: "Farming is difficult and the salary is low, so young people prefer city jobs.", to: "A family can work as hard in a bad year as in a good one and earn half as much, while a job in a city pays the same amount every month.", why: "The problem is not low pay but unpredictable pay — naming it precisely is what separates a developed reason from a stated one." },
    { from: "The government should help farmers more.", to: "The most important measure is to reduce the risk, through crop insurance and guaranteed minimum prices, so that a young farmer knows the worst year will not ruin him.", why: "Help more is not a measure. Name the instrument and say what it changes." },
  ],
  ceiling: "Band 7. The fastest route to 8 here is to cut one cause and one measure and spend the words on developing the rest — and to stop starting paragraphs with the first, the second, finally.",
},
/* ---------------------------------------------------------------- 06 */
{
  id: "t2-06", task: 2, band: 8, kind: "Opinion", level: "Academic", minutes: 40,
  title: "Does advertising make us all the same?",
  prompt: "Advertising discourages people from being different by making us all want the same things.\n\nTo what extent do you agree or disagree?\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The charge against advertising is that it flattens us: that by putting the same few products in front of everybody, it leaves us wanting the same few things.} [[o|Position]]{o|I largely agree, though not for the reason usually given — advertising standardises not so much what we buy as what we assume a normal life looks like.}" },
    { role: "Body 1 · why the charge holds", text: "{c|The evidence for uniformity is easy to find.} {r|The same handful of brands now occupies the screens of teenagers in Tashkent, Lagos and Lima, and the phone, the trainers and the coffee that signal belonging are identical in all three.} {r|This matters because advertising does not sell objects so much as membership: an advertisement rarely argues that a product is good, it shows the kind of person who owns it and invites you to be that person.} {e|A child who sees the same birthday party staged ten thousand times will measure his own against it, and local alternatives — a cheaper shoe, a family recipe, a second-hand bicycle — quietly stop counting as options.} {c|That is a narrowing, even if nobody is forced to buy anything.}" },
    { role: "Body 2 · the qualification", text: "{c|The argument can be pushed too far, however.} {r|Advertising is not a single voice: it is thousands of competing ones, and competition has to find gaps, which means industries spend fortunes persuading small groups that they are unlike everybody else.} {e|Whole markets — independent music, modest fashion, vegan food, mechanical watches — exist because advertisers went looking for people the mainstream had missed, and those people are more visible now, not less.} {r|It is also worth remembering that people are not passive: teenagers mock advertisements as fluently as they absorb them, and a campaign that misjudges its audience fails publicly and expensively.}" },
    { role: "Conclusion", text: "[[o|Restate]]{o|On balance the criticism stands, but in a narrower form than it is usually made.} {o|Advertising does not prevent difference — it prices it, making the unusual choice the one that has to be defended.} {c|That, rather than uniformity of taste, is the real cost.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite the charge in your own image", "ii/ largely agree, but re-aim the claim: not what we buy, what we assume is normal"] },
    { box: "Body 1 — agree", lines: ["i/ the same brands everywhere", "ii/ ads sell membership, not objects", "iii/ the birthday-party example — alternatives stop counting"] },
    { box: "Body 2 — qualify", lines: ["i/ advertising is many voices, and competition seeks gaps", "ii/ niche markets exist because of it", "iii/ audiences are not passive"] },
    { box: "Conclusion", lines: ["Agree, narrowed: difference is not banned, it is made expensive to choose"] },
  ],
  vocab: [
    { head: "Sharp verbs", k: "r", items: [
      { en: "flatten / standardise", uz: "bir xillashtirmoq" },
      { en: "signal belonging", uz: "tegishlilikni koʻrsatmoq" },
      { en: "stop counting as options", uz: "tanlov boʻlmay qolmoq" },
      { en: "misjudge an audience", uz: "auditoriyani notoʻgʻri baholamoq" },
    ] },
    { head: "Media vocabulary", k: "v", items: [
      { en: "a campaign", uz: "reklama kampaniyasi" },
      { en: "the mainstream", uz: "asosiy oqim" },
      { en: "a niche market", uz: "tor bozor" },
      { en: "brand loyalty", uz: "brendga sodiqlik" },
    ] },
    { head: "Qualifying", k: "c", items: [
      { en: "though not for the reason usually given", uz: "lekin odatdagi sababdan emas" },
      { en: "can be pushed too far", uz: "haddan oshirib yuborish mumkin" },
      { en: "it is worth remembering", uz: "esda tutish kerak" },
      { en: "in a narrower form", uz: "torroq shaklda" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "The position is not just agree — it re-aims the question in the introduction and delivers exactly that argument, then narrows it again in the conclusion. Both sides are given honest weight." },
    { crit: "Coherence & cohesion", note: "Almost no explicit linkers, and none are missed: the ideas connect through reference and contrast. That, rather than uniformity of taste closes the essay on the same axis it opened." },
    { crit: "Lexical resource", note: "Precise and lively — flattens, membership, quietly stop counting, prices it. The last is the best sentence in the essay: one verb carries the whole argument." },
    { crit: "Grammar", note: "Full range, all controlled: not so much X as Y, a fronted concession, a dash-list apposition, and a final sentence built on a contrastive appositive." },
  ],
  lift: [
    { from: "Advertising makes people want to buy the same products.", to: "Advertising standardises not so much what we buy as what we assume a normal life looks like.", why: "The sharper claim is also the more defensible one, and it gives the whole essay something to prove." },
    { from: "In conclusion, I agree that advertising reduces difference in society.", to: "Advertising does not prevent difference — it prices it, making the unusual choice the one that has to be defended.", why: "A conclusion that adds a distinction is worth far more than one that repeats the introduction in other words." },
  ],
  ceiling: "High band 8. The only caution is style: the writing is confident enough that a careless reader could take an image for an argument — every image here is followed by the reason it proves.",
},
/* ---------------------------------------------------------------- 07 */
{
  id: "t2-07", task: 2, band: 7, kind: "Discussion", level: "Academic", minutes: 40,
  title: "Study abroad or study at home?",
  prompt: "Some people believe that studying at a university abroad gives students a better education. Others think that students learn more at a university in their own country.\n\nDiscuss both views and give your own opinion.\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|Every year thousands of students face the same decision: to apply to a university in another country, or to stay and study at home.} [[o|Position]]{o|Both choices have genuine educational value, but I believe studying abroad offers more, provided the student is ready for it.}" },
    { role: "Body 1 · the case for studying abroad", text: "{c|Those who favour foreign universities point first to resources.} {r|Well-funded institutions have laboratories, libraries and teaching staff that a developing country cannot always match, and a degree from one of them is recognised everywhere.} {r|The second argument is about the student rather than the university: living alone in a foreign language forces a young person to solve problems that would have been solved for them at home, and this independence is itself an education.} {e|Students I know who spent four years in Korea came back not only with a diploma but with the ability to organise their own lives, which their classmates at home acquired much later.}" },
    { role: "Body 2 · the case for staying", text: "{c|On the other side,} {r|there are strong practical and academic reasons for staying.} {r|The cost is the clearest one: four years abroad can cost more than a family earns in a decade, and a student who has to work twenty hours a week to pay for it will study less, not more.} {r|There is also the question of relevance — a law or medicine degree is written around one country's system, so a student who intends to work at home may learn material they will never use.} {c|And} {r|homesickness is not a small matter: a first-year student who is lonely and far from family does not perform at their best, whatever the quality of the teaching.}" },
    { role: "Conclusion", text: "[[o|Opinion]]{o|In my opinion, studying abroad is the better choice for students who can afford it and whose subject is international, because the independence it teaches lasts longer than the degree itself.} {c|For others,} {o|a good local university with an exchange year offers most of the benefit at a fraction of the cost.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite: the decision students face", "ii/ opinion, with the condition attached"] },
    { box: "Body 1 — abroad", lines: ["i/ resources and recognition", "ii/ independence — the real education", "iii/ example: friends who studied in Korea"] },
    { box: "Body 2 — at home", lines: ["i/ cost, and what paying for it costs the study", "ii/ relevance — law and medicine are national", "iii/ homesickness affects performance"] },
    { box: "Conclusion", lines: ["Abroad, for those who can afford it and whose subject travels", "Otherwise: local university + exchange year"] },
  ],
  vocab: [
    { head: "Education", k: "v", items: [
      { en: "a well-funded institution", uz: "yaxshi moliyalashtirilgan muassasa" },
      { en: "an exchange year", uz: "almashinuv yili" },
      { en: "teaching staff", uz: "oʻqituvchilar tarkibi" },
      { en: "recognised everywhere", uz: "hamma joyda tan olinadi" },
    ] },
    { head: "Arguing", k: "r", items: [
      { en: "point first to", uz: "avvalo ... ga ishora qilmoq" },
      { en: "is itself an education", uz: "oʻzi taʼlim hisoblanadi" },
      { en: "at a fraction of the cost", uz: "ancha arzonga" },
      { en: "does not perform at their best", uz: "toʻliq imkoniyatini koʻrsata olmaydi" },
    ] },
    { head: "Two-sided linking", k: "c", items: [
      { en: "those who favour", uz: "tarafdorlar" },
      { en: "on the other side", uz: "boshqa tomondan" },
      { en: "provided that", uz: "agar ... boʻlsa" },
      { en: "whatever the quality of", uz: "sifati qanday boʻlishidan qatʼi nazar" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "Both views are covered with two or three developed reasons each, and the opinion is conditional rather than absolute — for students who can afford it, whose subject is international. That conditional is what makes it a real position." },
    { crit: "Coherence & cohesion", note: "Well organised and easy to follow. The signposting (those who favour, on the other side, in my opinion) is correct but predictable." },
    { crit: "Lexical resource", note: "Appropriate and mostly precise. Students appears seven times and study or studying eight — the clearest ceiling on this script." },
    { crit: "Grammar", note: "Reliable. Relative clauses, a concessive whatever, and one participle. Few sentences surprise the reader, which is the difference from band 8." },
  ],
  lift: [
    { from: "Studying abroad is expensive and many students cannot afford it.", to: "Four years abroad can cost more than a family earns in a decade, and a student who has to work twenty hours a week to pay for it will study less, not more.", why: "Expensive is a label. The rewrite measures the cost and then shows what that cost does to the studying — which is what the question is about." },
    { from: "Studying abroad helps students become independent.", to: "Living alone in a foreign language forces a young person to solve problems that would have been solved for them at home, and this independence is itself an education.", why: "Independence is named as a mechanism, not as a benefit — and the last clause ties it back to the word education in the question." },
  ],
  ceiling: "Band 7. Replace half the occurrences of student and study with a young person, a graduate, a first-year, the degree — and vary at least three sentence openings — and this reads as an 8.",
},
/* ---------------------------------------------------------------- 08 */
{
  id: "t2-08", task: 2, band: 8, kind: "Advantages & disadvantages", level: "Academic", minutes: 40,
  title: "Free entry to museums",
  prompt: "An increasing number of museums and art galleries charge no entry fee.\n\nDo the advantages of this development outweigh the disadvantages?\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|More and more national museums now let visitors in without charge, funded instead by government grants, donations and the shop by the exit.} [[o|Position]]{o|The gains are real and fall mainly on the people who were previously kept out, and in my view they clearly outweigh the costs — though the costs are not the ones usually named.}" },
    { role: "Body 1 · the advantages", text: "{c|The first advantage is who comes through the door.} {r|A ticket price is not simply a cost; it is a decision, and a family weighing four tickets against a week's shopping will usually decide against. Removing the charge removes the decision, and the visitor who used to come once a year can now drop in for twenty minutes on the way home.} {e|British museums that dropped their charges saw visitor numbers roughly double within a few years, and the growth came disproportionately from households that had rarely visited before.} {c|There is a second, quieter benefit:} {r|free entry changes how a museum is used. It stops being a day out that must be justified and becomes part of ordinary life, which is precisely the relationship a public collection is supposed to have with the public that owns it.}" },
    { role: "Body 2 · the disadvantages", text: "{c|The objection normally raised} {r|— that free museums lose income and therefore decline — is weaker than it looks, since most of the lost ticket revenue is recovered through cafés, shops, exhibitions that still charge, and the donations that larger crowds bring.} {c|The genuine risk lies elsewhere.} {r|A museum with no ticket income depends almost entirely on public money, and public money is political: a collection that cannot pay its own way can be cut in a bad budget year, and curators know it.} {r|Crowding is a second real cost — popular galleries become difficult to look at, and the object everyone came to see is seen over three rows of heads.} {e|Anyone who has tried to study a famous painting in a free gallery on a Saturday knows this.}" },
    { role: "Conclusion", text: "[[o|Answer]]{o|Weighing the two, free entry is worth the difficulties it creates.} {o|It restores a public collection to the public, and the problems it brings — dependence on grants, crowded rooms — are problems of management rather than reasons to charge at the door.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite: free entry, and how it is paid for", "ii/ answer the question, and warn that the real cost is not the obvious one"] },
    { box: "Body 1 — advantages", lines: ["i/ a price is a decision — remove it and habit changes", "ii/ evidence: UK numbers roughly doubled", "iii/ the museum becomes ordinary, not an occasion"] },
    { box: "Body 2 — disadvantages", lines: ["i/ dismiss the weak objection (lost revenue) with a reason", "ii/ the real one: political dependence", "iii/ crowding"] },
    { box: "Conclusion", lines: ["Advantages win · the costs are management problems"] },
  ],
  vocab: [
    { head: "Culture & funding", k: "v", items: [
      { en: "entry fee / admission charge", uz: "kirish haqi" },
      { en: "a public collection", uz: "davlat kolleksiyasi" },
      { en: "government grants", uz: "davlat grantlari" },
      { en: "ticket revenue", uz: "chipta daromadi" },
    ] },
    { head: "Argument moves", k: "r", items: [
      { en: "is weaker than it looks", uz: "koʻrinishidan zaifroq" },
      { en: "the genuine risk lies elsewhere", uz: "asl xavf boshqa joyda" },
      { en: "cannot pay its own way", uz: "oʻzini oqlay olmaydi" },
      { en: "problems of management", uz: "boshqaruv muammolari" },
    ] },
    { head: "Weighing", k: "c", items: [
      { en: "fall mainly on", uz: "asosan ... ga tegishli" },
      { en: "disproportionately", uz: "nomutanosib ravishda" },
      { en: "the objection normally raised", uz: "odatda bildiriladigan eʼtiroz" },
      { en: "weighing the two", uz: "ikkalasini solishtirib" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "The question is answered in the introduction, argued, and answered again with a distinction added. The move that lifts it: the obvious disadvantage is raised, refuted, and replaced with a better one." },
    { crit: "Coherence & cohesion", note: "Each paragraph has a spine sentence and everything hangs off it. Reference is handled cleanly (it, the decision, this) with no ambiguity." },
    { crit: "Lexical resource", note: "Natural and precise: justified, disproportionately, pay its own way, over three rows of heads. Museum is varied with collection, gallery, the door." },
    { crit: "Grammar", note: "Complex and effortless: a dash-parenthesis carrying a whole clause, a since clause, a fronted anyone who…, and a colon used correctly twice." },
  ],
  lift: [
    { from: "Free entry means more people can visit museums, especially poor people.", to: "A ticket price is not simply a cost; it is a decision, and a family weighing four tickets against a week's shopping will usually decide against.", why: "The rewrite explains the mechanism — why a small price keeps people out — instead of stating the outcome." },
    { from: "The disadvantage is that museums lose money.", to: "The objection normally raised — that free museums lose income and therefore decline — is weaker than it looks, since most of the lost revenue is recovered through cafés, shops and donations.", why: "Naming an objection and answering it is worth more than listing it. It also clears the space for the stronger disadvantage." },
  ],
  ceiling: "Band 8. The essay does something risky and gets away with it: it spends part of the disadvantage paragraph arguing against a disadvantage. That only works because a real one replaces it immediately.",
},
/* ---------------------------------------------------------------- 09 */
{
  id: "t2-09", task: 2, band: 7, kind: "Problem & solution", level: "General", minutes: 40,
  title: "Throwing away food",
  prompt: "In many countries people throw away large amounts of food from shops and from their homes.\n\nWhy do you think this happens? What can be done about it?\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|A surprising share of the food that is grown and bought each year is never eaten: it is thrown out by supermarkets that cannot sell it and by families who bought more than they needed.} [[o|Map]]{o|The causes are partly economic and partly habits we have picked up, and both can be changed.}" },
    { role: "Body 1 · why it happens", text: "{c|One important cause is that food has become cheap in relation to income.} {r|When a loaf of bread costs a few minutes of a person's wages, throwing it away feels like nothing, whereas our grandparents, who spent half their income on food, would not have considered it.} {c|A second cause lies in how shops operate.} {r|Supermarkets are judged on full shelves, so they order more than they will sell, and strict date labels and cosmetic standards mean perfectly edible food is removed because it looks wrong or because a printed date has passed.} {e|I have seen boxes of slightly bent cucumbers thrown out at a market while people nearby were buying the straight ones at the same price.} {c|Finally,} {r|many people no longer plan their meals, so they shop by impulse, buy three vegetables they did not need and find them spoiled a week later.}" },
    { role: "Body 2 · what can be done", text: "{c|There are practical answers to each of these.} {r|Governments can require large shops to give unsold but edible food to charities instead of throwing it away, as France has done, and can simplify date labelling so that best before is not confused with use by.} {r|Shops themselves could sell imperfect vegetables at a lower price rather than rejecting them, which some chains already do successfully.} {r|At home the answer is mainly education: schools and public campaigns could teach meal planning, correct storage and simple cooking with leftovers, since much waste comes from not knowing what to do with what is left.} {e|A campaign in the United Kingdom that taught households these habits reduced domestic food waste noticeably over several years.}" },
    { role: "Conclusion", text: "[[o|Restate]]{o|To conclude, food is wasted because it is cheap, because shops are organised to overstock, and because many of us have lost the habit of planning.} {o|Rules on redistribution and labelling, a market for imperfect produce, and teaching people to use what they buy would together make a real difference.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite: waste in shops and in homes", "ii/ signal both parts: causes then answers"] },
    { box: "Body 1 — causes", lines: ["i/ food is cheap relative to income", "ii/ shop practice: overstocking, dates, appearance", "iii/ no meal planning at home"] },
    { box: "Body 2 — answers", lines: ["i/ redistribution law + clearer labels (France)", "ii/ sell imperfect produce", "iii/ education at home (UK campaign)"] },
    { box: "Conclusion", lines: ["Three causes, three answers, one sentence each"] },
  ],
  vocab: [
    { head: "Food waste", k: "v", items: [
      { en: "edible food", uz: "isteʼmolga yaroqli ovqat" },
      { en: "date labelling", uz: "muddat yorligʻi" },
      { en: "cosmetic standards", uz: "tashqi koʻrinish talablari" },
      { en: "leftovers", uz: "ortib qolgan ovqat" },
    ] },
    { head: "Cause", k: "r", items: [
      { en: "in relation to income", uz: "daromadga nisbatan" },
      { en: "shop by impulse", uz: "oʻylamay xarid qilmoq" },
      { en: "overstock", uz: "ortiqcha zaxira qilmoq" },
      { en: "spoil", uz: "buzilmoq" },
    ] },
    { head: "Solutions", k: "c", items: [
      { en: "require shops to", uz: "doʻkonlarni majbur qilmoq" },
      { en: "redistribute to charities", uz: "xayriyaga topshirmoq" },
      { en: "as France has done", uz: "Fransiya qilgani kabi" },
      { en: "would together make a difference", uz: "birgalikda natija beradi" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "Both questions are answered, and the solutions line up with the causes in the same order — a simple discipline that makes the essay feel complete. The examples are specific without inventing figures." },
    { crit: "Coherence & cohesion", note: "Well signposted but the signposts are the ordinary ones: one important cause, a second cause, finally. The paragraphs are correctly built and the reference is clean." },
    { crit: "Lexical resource", note: "Good topic range — edible, cosmetic standards, overstock, leftovers. But food appears nine times and waste six; a band 8 would use produce, groceries, what is left." },
    { crit: "Grammar", note: "Accurate with a range of subordinate clauses, one whereas contrast and one non-defining relative. Nothing is wrong; little is ambitious." },
  ],
  lift: [
    { from: "People waste food because they buy too much.", to: "Many people no longer plan their meals, so they shop by impulse, buy three vegetables they did not need and find them spoiled a week later.", why: "Buy too much is the symptom. The rewrite names the cause (no planning) and follows it to the bin." },
    { from: "The government should make laws about food waste.", to: "Governments can require large shops to give unsold but edible food to charities instead of throwing it away, as France has done.", why: "Make laws is not a solution until you say what the law says. Adding a country that did it makes the claim checkable." },
  ],
  ceiling: "Band 7. Vary food and waste, and drop one cause so the other two can be developed further — three shallow reasons score below two deep ones.",
},
/* ---------------------------------------------------------------- 10 */
{
  id: "t2-10", task: 2, band: 8, kind: "Two-part question", level: "Academic", minutes: 40,
  title: "Working past retirement age",
  prompt: "In many countries an increasing number of people continue to work well beyond the traditional retirement age.\n\nWhy is this happening? Is it a positive or a negative development?\n\nWrite at least 250 words.",
  paras: [
    { role: "Introduction", text: "[[p|Paraphrase]]{p|The idea that working life ends at sixty is quietly disappearing: in a growing number of countries people stay in employment into their late sixties and beyond.} [[o|Map]]{o|This is driven partly by necessity and partly by choice, and although the trend carries real risks for those at the bottom of the labour market, I regard it on the whole as positive.}" },
    { role: "Body 1 · why it is happening", text: "{c|The first driver is arithmetic.} {r|People now live twenty years longer than the generation whose pension ages we inherited, and a fund designed to support ten years of retirement cannot support twenty-five; governments have responded by raising the pension age, and individuals by staying at work.} {c|The second is the nature of the work itself.} {r|When most jobs were physical, a body of sixty-five had a good reason to stop. Much of the modern economy is sedentary, and experience in such work is an asset rather than something that wears out} — {e|a lawyer, a teacher or an architect of seventy is often at the height of their usefulness.} {c|For a significant minority, however,} {r|the reason is simply that their savings are insufficient and stopping is not an option they have.}" },
    { role: "Body 2 · positive or negative", text: "{c|Whether this is welcome depends largely on which of those two groups a person belongs to.} {r|For those who continue by choice, the gains are considerable: work supplies structure, income and company, and the evidence on retirement suggests that people who stop abruptly and have nothing to replace it with decline faster than those who keep working.} {r|Societies benefit as well, since older employees hold knowledge that takes decades to build and that no handover document captures.} {c|The negative case is narrower but serious.} {r|Someone who has spent forty years on a building site cannot simply work five more, and a labour market in which the old cannot leave may be one in which the young cannot enter.} {e|Youth unemployment in countries with late retirement ages is a live political argument for exactly this reason.}" },
    { role: "Conclusion", text: "[[o|Answer]]{o|On balance I see the trend as a positive one, because it reflects longer, healthier lives and allows people to leave work gradually rather than in a single day.} {o|It only becomes negative where the choice is not real} — {c|which is an argument for better pensions and lighter duties for older workers, not for forcing people to stop.}" },
  ],
  plan: [
    { box: "Introduction", lines: ["i/ rewrite: retirement at sixty is disappearing", "ii/ answer both parts, and flag the qualification"] },
    { box: "Body 1 — why", lines: ["i/ longevity vs pension design", "ii/ sedentary work makes experience an asset", "iii/ the honest third reason: insufficient savings"] },
    { box: "Body 2 — judgement", lines: ["i/ split by the two groups from body 1", "ii/ positive: structure, income, retained knowledge", "iii/ negative: manual workers, and blocked youth entry"] },
    { box: "Conclusion", lines: ["Positive — because it allows a gradual exit", "Negative only where choice is absent → fix pensions, not the age"] },
  ],
  vocab: [
    { head: "Work & age", k: "v", items: [
      { en: "the pension age", uz: "nafaqa yoshi" },
      { en: "sedentary work", uz: "oʻtirib bajariladigan ish" },
      { en: "youth unemployment", uz: "yoshlar ishsizligi" },
      { en: "leave work gradually", uz: "ishdan asta-sekin chiqmoq" },
    ] },
    { head: "Reasoning", k: "r", items: [
      { en: "is driven partly by", uz: "qisman ... sabab" },
      { en: "an asset rather than something that wears out", uz: "eskiradigan emas, qadrli narsa" },
      { en: "stopping is not an option they have", uz: "toʻxtash imkoni yoʻq" },
      { en: "the choice is not real", uz: "tanlov aslida yoʻq" },
    ] },
    { head: "Judging", k: "c", items: [
      { en: "on the whole", uz: "umuman olganda" },
      { en: "depends largely on", uz: "koʻp jihatdan bogʻliq" },
      { en: "the negative case is narrower", uz: "salbiy tomoni torroq" },
      { en: "for exactly this reason", uz: "aynan shu sababdan" },
    ] },
  ],
  why: [
    { crit: "Task response", note: "The second half is built directly on the first — the two groups introduced as causes become the basis of the judgement. That structural link is what a two-part question is really testing." },
    { crit: "Coherence & cohesion", note: "Paragraphs are joined by ideas, not by labels. Whether this is welcome depends largely on which of those two groups reaches back into body 1 in a single clause." },
    { crit: "Lexical resource", note: "Precise and idiomatic: inherited, wears out, handover document, a live political argument. No filler, no repetition of work beyond what is natural." },
    { crit: "Grammar", note: "Wide range, all controlled — a semicolon joining two independent clauses, a dash-apposition, a fronted concession, and a which-clause carrying the conclusion's final turn." },
  ],
  lift: [
    { from: "People work longer because they live longer and need more money.", to: "A fund designed to support ten years of retirement cannot support twenty-five; governments have responded by raising the pension age, and individuals by staying at work.", why: "The rewrite explains the mechanism rather than pairing two facts, and the ellipsis in and individuals by staying at work keeps it short." },
    { from: "It is a positive development in my opinion.", to: "On balance I see the trend as a positive one, because it reflects longer, healthier lives and allows people to leave work gradually rather than in a single day.", why: "The reason is the answer. Gradually rather than in a single day is also a new idea, not a repeat." },
  ],
  ceiling: "Band 8. The sharpest thing here is the last clause: it turns the negative case into a policy point instead of a hedge, which is how to finish an essay without weakening it.",
},
];
