"use client";
/* ============================================================
   Articles — library (ported from legacy articles.html list view).
   Legacy in-page sections (All articles / Saved sidebar) are now
   content tabs; the reader lives at /articles/[id].
   ============================================================ */
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useVocab } from "@/lib/store";
import {
  Article, EdgeResult, ReadPos, ReadDay, TaskScore,
  FALLBACK_ARTICLES, SECTION_DESC, LEVEL_ORDER, PAGE_SIZE, READ_DONE_PCT,
  artApi, tasksApi, loadCache, saveCache, clearCache, mapArticles,
  loadPosStore, loadDays, streakLen, dkey, uidOf, runMigrations,
  loadCloudReading, toast,
} from "@/lib/articles";
import { Search, Check } from "@/components/Icons";
import ProgressOverlay from "@/components/articles/ProgressOverlay";
import ArticlesShell, { type ArticlesView } from "@/components/articles/ArticlesShell";

/* local icons (legacy card actions) — same SVG style as components/Icons */
const HeartI = ({ size = 14, filled = false }: { size?: number; filled?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" /></svg>
);
const SaveI = ({ size = 14, filled = false }: { size?: number; filled?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /></svg>
);
const ShareI = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.6" y1="13.5" x2="15.4" y2="17.5" /><line x1="15.4" y1="6.5" x2="8.6" y2="10.5" /></svg>
);
const FilterI = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M22 3H2l8 9.46V19l4 2v-8.54L22 3z" /></svg>
);
const PenI = ({ size = 11 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
);
const MicI = ({ size = 11 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" /><path d="M19 10v2a7 7 0 0 1-14 0v-2" /><line x1="12" y1="19" x2="12" y2="23" /><line x1="8" y1="23" x2="16" y2="23" /></svg>
);
const QuizI = ({ size = 11 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><polyline points="9 11 12 14 22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></svg>
);

type TaskMap = Record<string, Partial<Record<"summary" | "retelling" | "quiz", TaskScore>>>;

function matches(a: Article, q: string): boolean {
  q = q.toLowerCase();
  return a.title.toLowerCase().includes(q) || a.excerpt.toLowerCase().includes(q) ||
    a.cat.toLowerCase().includes(q) || a.body.some(([, t]) => String(t).toLowerCase().includes(q));
}

export default function ArticlesPage() {
  const v = useVocab();
  const router = useRouter();
  const uid = uidOf(v.user);

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [locked, setLocked] = useState(false);   // admin has not granted access
  const [banned, setBanned] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [liked, setLiked] = useState<Set<string>>(new Set());
  const [saved, setSaved] = useState<Set<string>>(new Set());
  const [view, setView] = useState<"all" | "saved">("all");
  const [q, setQ] = useState("");
  const [level, setLevel] = useState("All");
  const [topic, setTopic] = useState("All");
  const [page, setPage] = useState(0);
  const [filterOpen, setFilterOpen] = useState(false);
  const [taskProgress, setTaskProgress] = useState<TaskMap>({});
  const [readPos, setReadPos] = useState<Record<string, ReadPos>>({});
  const [readDays, setReadDays] = useState<Record<string, ReadDay>>({});
  const [progOpen, setProgOpen] = useState(false);
  const [rand, setRand] = useState<{ title: string; cat: string; spinning: boolean } | null>(null);
  const randBusy = useRef(false);
  const filterRef = useRef<HTMLDivElement | null>(null);

  /* ---- boot: migrations + cache + server ---- */
  useEffect(() => {
    if (!v.ready) return;
    let alive = true;
    runMigrations(uid);
    setReadPos(loadPosStore(uid));
    setReadDays(loadDays(uid));
    const cached = loadCache(uid);
    if (cached) {
      setArticles(cached.articles);
      setCounts(cached.counts);
      setLiked(new Set(cached.liked));
      setSaved(new Set(cached.saved));
      setLoading(false);
    } else {
      setArticles(FALLBACK_ARTICLES);
    }
    (async () => {
      const d = await artApi("list");
      if (!alive) return;
      setLoading(false);
      if (!d || !d.ok) return; // network issue: keep cache/fallback
      if (d.access === false) { setLocked(true); setArticles([]); clearCache(uid); return; }
      if (Array.isArray(d.articles) && d.articles.length) {
        setArticles(mapArticles(d.articles));
        setCounts((d.counts as Record<string, number>) || {});
        setLiked(new Set((d.liked as string[]) || []));
        setSaved(new Set((d.saved as string[]) || []));
        setBanned(!!d.banned);
        saveCache(uid, d as EdgeResult);
      }
    })();
    (async () => {
      const r = await loadCloudReading(uid);
      if (alive && r.changed) { setReadPos(loadPosStore(uid)); setReadDays(loadDays(uid)); }
    })();
    (async () => {
      const d = await tasksApi("progress");
      if (!alive || !d || !d.ok || !Array.isArray(d.tasks)) return;
      const tp: TaskMap = {};
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (d.tasks as any[]).forEach((t) => {
        const id = String(t.article_id);
        (tp[id] = tp[id] || {})[t.kind as "summary" | "retelling" | "quiz"] = { score: t.score, xp: t.xp };
      });
      setTaskProgress(tp);
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.ready, uid]);

  /* deep link: /articles?view=saved (sidebar rows on the reader use it) */
  useEffect(() => {
    try {
      const vq = new URLSearchParams(window.location.search).get("view");
      if (vq === "saved") setView("saved");
    } catch { /* ignore */ }
  }, []);

  /* sidebar rows drive the view; keep the ?view= deep link in the URL */
  const selectView = useCallback((nv: ArticlesView) => {
    setView(nv); setQ(""); setPage(0);
    try {
      window.history.replaceState(null, "",
        nv === "all" ? window.location.pathname : `${window.location.pathname}?view=saved`);
    } catch { /* ignore */ }
  }, []);

  /* legacy share links used #a=<id> — honour them */
  useEffect(() => {
    if (loading) return;
    const m = (location.hash || "").match(/[#&]a=([^&]+)/);
    if (!m) return;
    const id = decodeURIComponent(m[1]);
    if (articles.some((x) => x.id === id)) {
      try { history.replaceState(null, "", location.pathname + location.search); } catch {}
      router.push(`/articles/${encodeURIComponent(id)}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading]);

  /* close the filter popover on outside click */
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  /* ---- like / save / share ---- */
  const toggleLike = useCallback((id: string) => {
    if (banned) return;
    const on = !liked.has(id);
    setLiked((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });
    setCounts((c) => ({ ...c, [id]: Math.max(0, (c[id] || 0) + (on ? 1 : -1)) }));
    void artApi("like", { id, on }).then((d) => {
      if (d && d.ok) setCounts((c) => ({ ...c, [id]: Number(d.count) || 0 }));
    });
  }, [banned, liked]);
  const toggleSave = useCallback((id: string) => {
    if (banned) return;
    const on = !saved.has(id);
    setSaved((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });
    void artApi("save", { id, on });
  }, [banned, saved]);
  const share = useCallback(async (a: Article) => {
    const url = `${location.origin}/articles/${encodeURIComponent(a.id)}`;
    try {
      if (navigator.share) { await navigator.share({ title: a.title, text: a.title + " — read it on Flamona", url }); return; }
    } catch (e) { if ((e as Error)?.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(url); toast("Link copied to clipboard"); }
    catch { toast(url); }
  }, []);

  /* ---- random article (5s spin, then open) ---- */
  const randomArticle = useCallback(() => {
    if (randBusy.current || !articles.length) return;
    randBusy.current = true;
    const rnd = () => articles[Math.floor(Math.random() * articles.length)];
    const first = rnd();
    setRand({ title: first.title, cat: first.cat, spinning: true });
    const spin = setInterval(() => { const a = rnd(); setRand({ title: a.title, cat: a.cat, spinning: true }); }, 95);
    setTimeout(() => {
      clearInterval(spin);
      const pick = rnd();
      setRand({ title: pick.title, cat: pick.cat, spinning: false });
      setTimeout(() => {
        setRand(null);
        randBusy.current = false;
        router.push(`/articles/${encodeURIComponent(pick.id)}`);
      }, 650);
    }, 5000);
  }, [articles, router]);

  /* ---- filtered list ---- */
  const list = useMemo(() => {
    let l: Article[];
    if (view === "saved") l = articles.filter((a) => saved.has(a.id));
    else if (q.trim()) l = articles.filter((a) => matches(a, q.trim()));
    else l = articles.slice();
    return l.filter((a) => (level === "All" || a.level === level) && (topic === "All" || a.cat === topic));
  }, [articles, view, q, level, topic, saved]);
  const pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
  const pageSafe = Math.min(page, pages - 1);
  const pageList = list.slice(pageSafe * PAGE_SIZE, pageSafe * PAGE_SIZE + PAGE_SIZE);

  const levels = ["All", ...LEVEL_ORDER.filter((l) => articles.some((a) => a.level === l))];
  const topics = ["All", ...Array.from(new Set(articles.map((a) => a.cat)))];
  const filtered = level !== "All" || topic !== "All";

  /* ---- streak + continue reading ---- */
  const streak = streakLen(readDays);
  const today = readDays[dkey()];
  const goalDone = !!(today && today.n > 0);
  const contId = useMemo(() => {
    let best: string | null = null;
    Object.keys(readPos).forEach((id) => {
      const r = readPos[id];
      if (r && r.p >= 4 && r.p < READ_DONE_PCT && articles.some((a) => a.id === id) && (!best || r.t > readPos[best].t)) best = id;
    });
    return best;
  }, [readPos, articles]);
  const contArt = contId ? articles.find((a) => a.id === contId) : null;

  const isReadDone = (id: string) => { const t = taskProgress[id]; return !!(t && (t.summary || t.retelling || t.quiz)); };

  const secTitle = q.trim() ? "Search results" : view === "saved" ? "Saved" : "All articles";
  const secDesc = q.trim() ? `Showing matches for “${q.trim()}”.` : view === "saved" ? "Articles you saved to read later." : SECTION_DESC["All articles"];
  const secEyebrow = q.trim() ? "Search" : view === "saved" ? "Library" : "Read & absorb";

  /* ---- locked / banned overlays ---- */
  if (locked) return (
    <ArticlesShell active={view} onSelect={selectView}>
    <main className="wrap py-8 lg:py-10">
      <div className="max-w-[420px] mx-auto text-center card p-9 mt-14">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-paper-2 grid place-items-center text-ink">
          <svg width={26} height={26} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
        </div>
        <h2 className="font-display text-[25px] font-semibold mt-4">Articles are locked</h2>
        <p className="text-ink-2 text-[14.5px] leading-relaxed mt-2 mb-6 font-light">Access to the Articles section is granted by the admin. Ask the admin to enable it for your account.</p>
        <Link href="/dashboard" className="btn btn-primary">Back to app</Link>
      </div>
    </main>
    </ArticlesShell>
  );

  return (
    <ArticlesShell
      active={view}
      counts={{ all: articles.length, saved: saved.size }}
      onSelect={selectView}
    >
    <main className="wrap py-8 lg:py-10">
      {/* head */}
      <header>
        <div className="eyebrow"><span className="rule" />{secEyebrow}</div>
        <h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">{secTitle}</h1>
        <p className="mt-3 text-[15px] text-ink-2 font-light max-w-[56ch] leading-relaxed">{secDesc}</p>
      </header>

      {/* streak + XP strip */}
      <div className="mt-5 grid gap-4 sm:grid-cols-[1.6fr_1fr]">
        <div className="card px-5 py-4">
          <div className="flex items-baseline gap-2">
            <span className="text-[16px]">🔥</span>
            <b className="font-display text-[22px] font-semibold">{streak}</b>
            <span className="text-[12.5px] text-ink-3">day{streak === 1 ? "" : "s"} streak</span>
          </div>
          <div className={`text-[12.5px] mt-1 ${goalDone ? "text-ink-2" : "text-ink-3"}`}>
            {goalDone ? `✓ Today’s goal done — ${today!.n} article${today!.n === 1 ? "" : "s"} finished` : "Goal: finish 1 article practice today"}
          </div>
        </div>
        <button onClick={() => setProgOpen(true)} className="card card-hover px-5 py-4 text-left" title="Open your reading progress">
          <span className="label block">Your XP</span>
          <span className="flex items-baseline justify-between">
            <b className="font-display text-[22px] font-semibold">{v.state.xp} XP</b>
            <span className="font-mono text-[10.5px] text-ink-4">Progress →</span>
          </span>
        </button>
      </div>

      {/* search + filter + random */}
      <div className="mt-6 flex flex-col sm:flex-row gap-3 items-stretch">
        <div className="relative flex-1 min-w-0" ref={filterRef}>
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-4"><Search size={16} /></span>
          <input value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} type="search" placeholder="Search articles…" autoComplete="off"
            className="w-full h-[52px] pl-11 pr-14 rounded-2xl bg-surface border border-line-strong text-[15px] outline-none focus:border-ink transition-colors" />
          <button onClick={() => setFilterOpen((o) => !o)} title="Filter" aria-label="Filter"
            className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg grid place-items-center transition-colors ${filterOpen ? "bg-ink text-inv" : "text-ink-2 hover:bg-paper-2"}`}>
            <FilterI />
            {filtered && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-ink" />}
          </button>
          {filterOpen && (
            <div className="absolute top-[calc(100%+8px)] right-0 z-30 w-[min(340px,86vw)] card p-4 shadow-lift">
              <div className="mb-3">
                <div className="label mb-2">Level</div>
                <div className="flex gap-2 flex-wrap">
                  {levels.map((l) => (
                    <button key={l} onClick={() => { setLevel(l); setPage(0); }}
                      className={`chip cursor-pointer transition-colors ${l === level ? "!bg-ink !text-inv !border-ink" : "hover:border-line-strong"}`}>{l}</button>
                  ))}
                </div>
              </div>
              <div className="mb-3">
                <div className="label mb-2">Topic</div>
                <div className="flex gap-2 flex-wrap">
                  {topics.map((t) => (
                    <button key={t} onClick={() => { setTopic(t); setPage(0); }}
                      className={`chip cursor-pointer transition-colors ${t === topic ? "!bg-ink !text-inv !border-ink" : "hover:border-line-strong"}`}>{t}</button>
                  ))}
                </div>
              </div>
              <button onClick={() => { setLevel("All"); setTopic("All"); setPage(0); }} className="btn btn-ghost btn-sm w-full">Clear filters</button>
            </div>
          )}
        </div>
        <button onClick={randomArticle} className="btn btn-primary h-[52px] !rounded-2xl px-7 flex-none">Random</button>
      </div>

      {/* continue reading */}
      {contArt && view === "all" && !q.trim() && (
        <div className="card mt-5 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="min-w-0 flex-1">
            <span className="label block mb-1">Continue reading</span>
            <b className="font-display text-[16px] block truncate">{contArt.title}</b>
            <span className="meter mt-2 block"><i style={{ width: `${Math.round(readPos[contArt.id].p)}%` }} /></span>
          </div>
          <Link href={`/articles/${encodeURIComponent(contArt.id)}?resume=1`} className="btn btn-primary btn-sm flex-none self-start sm:self-auto">
            Resume · {Math.round(readPos[contArt.id].p)}%
          </Link>
        </div>
      )}

      {/* grid */}
      <div className="mt-7">
        {loading && !articles.length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="h-3 w-16 bg-paper-3 rounded" />
                <div className="h-6 w-4/5 bg-paper-3 rounded mt-4" />
                <div className="h-3 w-full bg-paper-3 rounded mt-4" />
                <div className="h-3 w-2/3 bg-paper-3 rounded mt-2" />
              </div>
            ))}
          </div>
        ) : !pageList.length ? (
          <div className="text-center py-16 border border-dashed border-line-strong rounded-2xl">
            <h3 className="font-display text-[24px] font-semibold">{view === "saved" ? "No saved articles" : "No articles found"}</h3>
            <p className="text-ink-2 text-[15px] font-light mt-2 max-w-[42ch] mx-auto">
              {view === "saved" ? "Nothing saved yet. Tap Save on any article to keep it here."
                : q.trim() ? "Try a different search."
                : filtered ? "No articles match these filters. Try clearing them."
                : "No articles here for now."}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {pageList.map((a) => {
              const r: ReadPos | undefined = readPos[a.id];
              const showProg = !!(r && r.p >= 4 && r.p < READ_DONE_PCT);
              const prog = showProg && r ? Math.round(r.p) : 0;
              const t = taskProgress[a.id];
              return (
                <div key={a.id} role="link" tabIndex={0} aria-label={a.title}
                  className="card card-hover p-6 flex flex-col cursor-pointer"
                  onClick={() => router.push(`/articles/${encodeURIComponent(a.id)}`)}
                  onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); router.push(`/articles/${encodeURIComponent(a.id)}`); } }}>
                  <div className="label">{a.cat}</div>
                  <h3 className="font-display text-[21px] font-semibold leading-snug mt-2.5 mb-2 line-clamp-2">{a.title}</h3>
                  <p className="text-[14px] text-ink-2 font-light leading-relaxed flex-1 line-clamp-3">{a.excerpt}</p>
                  <div className="mt-4 flex items-center gap-2.5 font-mono text-[10.5px] uppercase tracking-wide text-ink-4 flex-wrap">
                    <span className="pill !py-0.5 !px-2.5 normal-case">{a.level}</span>
                    <span>{a.mins} min read</span>
                    {isReadDone(a.id) && <span className="font-semibold inline-flex items-center gap-1" style={{ color: "var(--good)" }}><Check size={11} />Read</span>}
                    {t && (
                      <span className="ml-auto inline-flex items-center gap-2 font-semibold" style={{ color: "var(--good)" }}>
                        {t.summary && <i className="not-italic inline-flex items-center gap-0.5"><PenI />{t.summary.score}%</i>}
                        {t.retelling && <i className="not-italic inline-flex items-center gap-0.5"><MicI />{t.retelling.score}%</i>}
                        {t.quiz && <i className="not-italic inline-flex items-center gap-0.5"><QuizI />{t.quiz.score}%</i>}
                      </span>
                    )}
                  </div>
                  {showProg && <div className="meter mt-3" title={`${prog}% read`}><i style={{ width: `${prog}%` }} /></div>}
                  <div className="mt-4 pt-3.5 border-t border-line flex gap-2">
                    <button onClick={(e) => { e.stopPropagation(); toggleLike(a.id); }} title="Like"
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11.5px] font-semibold transition-colors ${liked.has(a.id) ? "border-ink text-ink" : "border-line text-ink-3 hover:text-ink hover:border-line-strong"}`}>
                      <HeartI filled={liked.has(a.id)} /><span>{counts[a.id] || 0}</span>
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); toggleSave(a.id); }} title="Save"
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-mono text-[11.5px] font-semibold transition-colors ${saved.has(a.id) ? "border-ink text-ink" : "border-line text-ink-3 hover:text-ink hover:border-line-strong"}`}>
                      <SaveI filled={saved.has(a.id)} /><span>{saved.has(a.id) ? "Saved" : "Save"}</span>
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); void share(a); }} title="Share"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 font-mono text-[11.5px] font-semibold text-ink-3 hover:text-ink hover:border-line-strong transition-colors">
                      <ShareI /><span>Share</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* pager */}
      {pages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <button disabled={pageSafe === 0} onClick={() => { setPage(pageSafe - 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="btn btn-ghost btn-sm disabled:opacity-40">← Previous</button>
          <span className="font-mono text-[12px] text-ink-3">Page {pageSafe + 1} of {pages}</span>
          <button disabled={pageSafe >= pages - 1} onClick={() => { setPage(pageSafe + 1); window.scrollTo({ top: 0, behavior: "smooth" }); }}
            className="btn btn-ghost btn-sm disabled:opacity-40">Next →</button>
        </div>
      )}

      {/* random picker overlay */}
      {rand && (
        <div className="fixed inset-0 z-50 flex items-center justify-center text-center p-6"
          style={{ background: "color-mix(in srgb, var(--paper) 82%, transparent)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}>
          <div className="max-w-[640px]">
            <div className="label mb-5">Picking a random article…</div>
            <div className={`font-display text-[clamp(30px,6vw,54px)] font-semibold leading-tight tracking-tightest ${rand.spinning ? "animate-pulse" : ""}`}>{rand.title}</div>
            <div className="label mt-4">{rand.cat}</div>
          </div>
        </div>
      )}

      {/* banned overlay */}
      {banned && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6"
          style={{ background: "color-mix(in srgb, var(--paper) 80%, transparent)", backdropFilter: "blur(10px)" }}>
          <div className="max-w-[420px] w-full text-center card p-9" style={{ borderColor: "var(--bad)" }}>
            <h2 className="font-display text-[26px] font-semibold" style={{ color: "var(--bad)" }}>Account blocked</h2>
            <p className="text-ink-2 text-[14.5px] leading-relaxed mt-3 mb-6 font-light">Your account has been blocked for repeatedly trying to copy protected content. If you believe this is a mistake, please contact support.</p>
            <Link href="/dashboard" className="btn btn-primary">Back to app</Link>
          </div>
        </div>
      )}

      <ProgressOverlay open={progOpen} onClose={() => setProgOpen(false)} articles={articles} />
    </main>
    </ArticlesShell>
  );
}
