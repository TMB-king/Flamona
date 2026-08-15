"use client";
import { useVocab } from "@/lib/store";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Guard from "@/components/Guard";
import { Check, Lock, Bolt, Flame, Bookmark, Trophy, Book, Refresh } from "@/components/Icons";

function Inner() {
  const v = useVocab();
  const studied = v.studiedCount();
  const lvl = v.level();
  const defs = [
    { icon: <Bolt size={20} />, name: "First Steps", desc: "Study your first word", got: studied >= 1 },
    { icon: <Book size={20} />, name: "Bookworm", desc: "Study 25 words", got: studied >= 25 },
    { icon: <Book size={20} />, name: "Scholar", desc: "Study 100 words", got: studied >= 100 },
    { icon: <Book size={20} />, name: "Lexicographer", desc: "Study 400 words", got: studied >= 400 },
    { icon: <Flame size={20} />, name: "Kindling", desc: "Reach a 3-day streak", got: v.state.streak >= 3 },
    { icon: <Flame size={20} />, name: "On Fire", desc: "Reach a 7-day streak", got: v.state.streak >= 7 },
    { icon: <Bookmark size={20} />, name: "Curator", desc: "Bookmark 10 words", got: v.bookmarkCount() >= 10 },
    { icon: <Refresh size={20} />, name: "Reviewer", desc: "Complete a review session", got: Object.keys(v.state.srs).length >= 1 },
    { icon: <Trophy size={20} />, name: "Quizzer", desc: "Score 80%+ on a quiz", got: v.state.bestQuiz >= 80 },
    { icon: <Bolt size={20} />, name: "Rising", desc: "Reach level 5", got: lvl >= 5 },
    { icon: <Bolt size={20} />, name: "Adept", desc: "Reach level 10", got: lvl >= 10 },
    { icon: <Trophy size={20} />, name: "1000 XP", desc: "Earn 1,000 XP", got: v.state.xp >= 1000 },
  ];
  const earned = defs.filter((d) => d.got).length;

  return (
    <>
      <Nav />
      <main className="wrap py-10">
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="eyebrow"><span className="rule" />Milestones</div>
            <h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">Achievements</h1>
          </div>
          <span className="pill"><Trophy size={13} />{earned} / {defs.length}</span>
        </div>
        <div className="meter mt-6 max-w-md"><i style={{ width: `${(earned / defs.length) * 100}%` }} /></div>

        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {defs.map((d) => (
            <div key={d.name} className={`card p-6 flex items-start gap-4 ${d.got ? "" : "opacity-55"}`}>
              <span className={`w-11 h-11 rounded-xl grid place-items-center shrink-0 ${d.got ? "bg-ink text-inv" : "border border-line-strong text-ink-4"}`}>
                {d.got ? d.icon : <Lock size={18} />}
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-display text-[18px] font-semibold tracking-tight">{d.name}</h3>
                  {d.got && <Check size={14} className="text-ink" />}
                </div>
                <p className="mt-1 text-[13px] text-ink-3 font-light leading-relaxed">{d.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
export default function Achievements() { return <Guard><Inner /></Guard>; }
