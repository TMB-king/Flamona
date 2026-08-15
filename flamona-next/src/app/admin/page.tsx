"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useVocab } from "@/lib/store";
import { ALL_WORDS, BOOKS, SERIES } from "@/lib/data";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import Guard from "@/components/Guard";
import type { LeaderRow } from "@/lib/store";

function Inner() {
  const v = useVocab();
  const router = useRouter();
  const [board, setBoard] = useState<LeaderRow[]>([]);
  const owner = v.isOwner();

  useEffect(() => { if (v.ready && !owner) router.replace("/dashboard"); }, [v.ready, owner, router]);
  useEffect(() => { if (owner) v.leaderboard(50).then(setBoard); }, [owner, v]);

  if (!owner) return <div className="min-h-[50vh] grid place-items-center label">Restricted</div>;

  const stats = [
    ["Words", ALL_WORDS.length.toLocaleString()],
    ["Units", String(Object.values(BOOKS).reduce((a, b) => a + b.units.length, 0))],
    ["Live books", String(SERIES.filter((s) => s.available).length)],
    ["Ranked users", String(board.length)],
  ];

  return (
    <>
      <Nav />
      <main className="wrap py-10">
        <div className="eyebrow"><span className="rule" />Owner console</div>
        <h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">Admin</h1>

        <div className="grid sm:grid-cols-4 gap-4 mt-8">
          {stats.map(([l, n]) => (
            <div key={l} className="card p-6"><div className="label">{l}</div><div className="mt-2 font-display text-[34px] font-semibold tracking-tightest leading-none">{n}</div></div>
          ))}
        </div>

        <section className="card p-7 mt-4">
          <div className="label mb-4">Leaderboard — top {board.length}</div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead><tr className="label">
                <th className="py-2 pr-4 font-normal">#</th><th className="py-2 pr-4 font-normal">User</th>
                <th className="py-2 pr-4 font-normal">Level</th><th className="py-2 font-normal text-right">XP</th>
              </tr></thead>
              <tbody>
                {board.length === 0 && <tr><td colSpan={4} className="py-8 text-center text-ink-3 text-sm">No ranked users yet (or Supabase not configured).</td></tr>}
                {board.map((r, i) => (
                  <tr key={i} className="border-t border-line">
                    <td className="py-2.5 pr-4 font-mono text-[12px] text-ink-4">{i + 1}</td>
                    <td className="py-2.5 pr-4 text-[14px] font-medium">{r.name}</td>
                    <td className="py-2.5 pr-4 font-mono text-[12px] text-ink-3">{r.level ?? "—"}</td>
                    <td className="py-2.5 text-[14px] text-right font-mono">{r.xp}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
export default function Admin() { return <Guard><Inner /></Guard>; }
