"use client";
/* ============================================================
   Listening — the library. Ported from legacy listening.html:
   progress strip (overview), Videos / Saved / Transcript views,
   search + level/status filters, video cards with watch progress,
   and the dictation (Transcript practice) tile list.
   ============================================================ */
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  dcLevel, dictBest, fmtLong, lsApi, vidStatus, type LVideo,
} from "@/lib/listening";
import { Search, Check, Bookmark, Play, FileText, Star } from "@/components/Icons";
import ListeningShell, { type ListeningView } from "@/components/listening/ListeningShell";

type View = ListeningView;

interface Overview { total: number; completed: number; started: number; minutes: number }

const FilterI = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
    strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></svg>
);

const LEVELS = ["All", "Beginner", "Intermediate", "Advanced"] as const;
const STATUSES: { v: string; t: string }[] = [
  { v: "All", t: "All" }, { v: "saved", t: "Saved" }, { v: "done", t: "Completed" }, { v: "progress", t: "In progress" },
];
const DC_LEVELS = ["All", "Easy", "Middle", "Hard"] as const;

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors
        ${on ? "border-ink bg-ink text-inv" : "border-line-strong bg-paper text-ink-2 hover:border-ink hover:text-ink"}`}
    >
      {children}
    </button>
  );
}

function Skeleton({ n }: { n: number }) {
  return (
    <>
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="card overflow-hidden">
          <div className="aspect-video animate-pulse bg-paper-2" />
          <div className="p-4">
            <div className="h-3.5 animate-pulse rounded-md bg-paper-2" />
            <div className="mt-2.5 h-3.5 w-1/2 animate-pulse rounded-md bg-paper-2" />
          </div>
        </div>
      ))}
    </>
  );
}

function VideoCard({ v, onOpen }: { v: LVideo; onOpen: (id: string) => void }) {
  const pr = v.progress;
  const pct = pr && v.duration_secs ? Math.min(100, Math.round(((pr.last_pos || 0) / v.duration_secs) * 100)) : 0;
  const done = !!(pr && pr.completed);
  return (
    <article
      className="card card-hover cursor-pointer overflow-hidden"
      tabIndex={0}
      role="button"
      aria-label={v.title}
      onClick={() => onOpen(v.id)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(v.id); } }}
    >
      <div className="relative aspect-video overflow-hidden bg-paper-2">
        {v.source === "youtube" && v.video_id ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img loading="lazy" src={`https://img.youtube.com/vi/${v.video_id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center">
            <span className="grid h-[54px] w-[54px] place-items-center rounded-full border border-line-strong bg-surface text-ink shadow-soft">
              <Play size={20} />
            </span>
          </div>
        )}
        {(v.saved || (v.likes || 0) > 0) && (
          <span className="absolute left-2.5 top-2.5 flex gap-1.5">
            {v.saved && (
              <span className="grid h-[26px] w-[26px] place-items-center rounded-lg bg-ink/90 text-inv" title="Saved"><Bookmark size={13} /></span>
            )}
            {(v.likes || 0) > 0 && (
              <span className="inline-flex h-[26px] items-center gap-1 rounded-lg bg-ink/90 px-2 font-mono text-[11px] font-semibold text-inv" title="Likes">♥ {v.likes}</span>
            )}
          </span>
        )}
        {!!v.duration_secs && (
          <span className="absolute bottom-2.5 right-2.5 rounded-md bg-ink/90 px-2 py-0.5 font-mono text-[11px] font-semibold text-inv">
            {fmtLong(v.duration_secs)}
          </span>
        )}
        {pct > 1 && !done && (
          <span className="absolute inset-x-0 bottom-0 h-[3.5px] bg-ink/20"><i className="block h-full bg-ink" style={{ width: `${pct}%` }} /></span>
        )}
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug tracking-tight">{v.title}</h3>
        {(v.summary || v.description) && (
          <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-ink-3 font-light">{v.summary || v.description}</p>
        )}
        <div className="mt-2.5 flex items-center gap-2 font-mono text-[11px] text-ink-3">
          <span className="rounded-full border border-line-strong px-2 py-0.5">{v.level || "Intermediate"}</span>
          <span>{v.source === "youtube" ? "YouTube" : "Flamona"}</span>
          {done && <span className="inline-flex items-center gap-1 font-semibold text-good"><Check size={12} />Completed</span>}
        </div>
      </div>
    </article>
  );
}

function DcTile({ v, onOpen }: { v: LVideo; onOpen: (id: string) => void }) {
  const best = dictBest(v.id);
  return (
    <article
      className="card card-hover flex cursor-pointer items-center gap-4 p-4"
      tabIndex={0}
      role="button"
      aria-label={v.title}
      onClick={() => onOpen(v.id)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(v.id); } }}
    >
      <span className="flex h-[46px] w-[46px] flex-none items-end justify-center gap-[3px] rounded-[13px] bg-ink px-0 pb-2.5 pt-2.5">
        {[35, 70, 100, 55, 80].map((h, i) => (
          <i key={i} className="w-1 rounded-sm bg-inv" style={{ height: `${h}%` }} />
        ))}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="line-clamp-2 text-[14.5px] font-semibold leading-snug tracking-tight">{v.title}</h3>
        <div className="mt-1.5 flex items-center gap-2 font-mono text-[11px] text-ink-3">
          <span className="rounded-full border border-line-strong px-2 py-0.5">{dcLevel(v)}</span>
          <span>{v.duration_secs ? `${fmtLong(Math.min(300, v.duration_secs))} audio` : "Audio"}</span>
          {best > 0 && <span className="inline-flex items-center gap-1 whitespace-nowrap font-semibold text-ink"><Star size={11} /> {best}%</span>}
        </div>
      </div>
      <span className="grid h-[34px] w-[34px] flex-none place-items-center rounded-full border border-line-strong text-ink">
        <Play size={15} />
      </span>
    </article>
  );
}

export default function Listening() {
  const router = useRouter();
  const [view, setView] = useState<View>("videos");
  const [videos, setVideos] = useState<LVideo[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loadErr, setLoadErr] = useState("");
  const [ov, setOv] = useState<Overview | null>(null);
  const [q, setQ] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) setFilterOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const [lvl, setLvl] = useState<string>("All");
  const [st, setSt] = useState<string>("All");
  const [dcQ, setDcQ] = useState("");
  const [dcLvl, setDcLvl] = useState<string>("All");

  /* deep link: /listening?view=saved|transcript */
  useEffect(() => {
    try {
      const v = new URLSearchParams(window.location.search).get("view");
      if (v === "saved" || v === "transcript") setView(v);
    } catch { /* ignore */ }
  }, []);

  /* sidebar rows drive the view; keep the ?view= deep link in the URL */
  const selectView = useCallback((nv: View) => {
    setView(nv);
    try {
      window.history.replaceState(null, "",
        nv === "videos" ? window.location.pathname : `${window.location.pathname}?view=${nv}`);
    } catch { /* ignore */ }
  }, []);

  const load = useCallback(async () => {
    setLoadErr("");
    const [list, o] = await Promise.all([lsApi("list"), lsApi("overview")]);
    if (list.ok && Array.isArray(list.items)) {
      /* platform library only — class-shelf rows (material_id) belong to My class */
      setVideos((list.items as LVideo[]).filter((v) => v && !v.material_id));
    } else {
      setLoadErr(String(list.error || "Could not load the library."));
    }
    setLoaded(true);
    if (o.ok) {
      setOv({
        total: Number(o.total_videos) || 0,
        completed: Number(o.completed) || 0,
        started: Number(o.started) || 0,
        minutes: Number(o.minutes) || 0,
      });
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const lib = useMemo(() => videos.filter((v) => v.kind !== "audio"), [videos]);

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    return lib.filter((v) => {
      if (lvl !== "All" && v.level !== lvl) return false;
      if (st !== "All") {
        if (st === "saved") { if (!v.saved) return false; }
        else if (vidStatus(v) !== st) return false;
      }
      if (query) {
        const hay = [v.title, v.summary, v.description, v.level, v.source === "youtube" ? "youtube" : "flamona upload"]
          .map((x) => (x || "").toLowerCase());
        if (!hay.some((h) => h.includes(query))) return false;
      }
      return true;
    });
  }, [lib, q, lvl, st]);

  const saved = useMemo(() => lib.filter((v) => v.saved), [lib]);

  const dcReady = useMemo(() => {
    const query = dcQ.trim().toLowerCase();
    return videos
      .filter((v) => v.transcript_status === "ready")
      .filter((v) => dcLvl === "All" || dcLevel(v) === dcLvl)
      .filter((v) => !query || (v.title || "").toLowerCase().includes(query) || dcLevel(v).toLowerCase().includes(query));
  }, [videos, dcQ, dcLvl]);
  const dcAudios = useMemo(() => dcReady.filter((v) => v.kind === "audio"), [dcReady]);
  const dcFromVids = useMemo(() => dcReady.filter((v) => v.kind !== "audio"), [dcReady]);

  const openVideo = useCallback((id: string) => router.push(`/listening/${id}`), [router]);
  const openDc = useCallback((id: string) => router.push(`/listening/dictation/${id}`), [router]);

  const pct = ov && ov.total ? Math.round((ov.completed / ov.total) * 100) : 0;
  const ringC = 2 * Math.PI * 27;

  return (
    <ListeningShell
      active={view}
      counts={loaded ? { videos: lib.length, saved: saved.length } : undefined}
      onSelect={selectView}
    >
    <main className="wrap py-8 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow"><span className="rule" />Practice</div>
          <h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">Listening</h1>
          <p className="mt-3 max-w-[56ch] text-[14.5px] leading-relaxed text-ink-3 font-light">
            Real videos with live synced transcripts and a notepad by your side. Watch, read along, then prove you heard it.
          </p>
        </div>
      </div>

      {/* progress strip */}
      <div className="card mt-7 flex flex-wrap items-center gap-6 px-6 py-5">
        <div className="relative h-16 w-16 flex-none">
          <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
            <circle cx="32" cy="32" r="27" fill="none" strokeWidth="5" stroke="var(--paper-3)" />
            <circle
              cx="32" cy="32" r="27" fill="none" strokeWidth="5" stroke="var(--ink)" strokeLinecap="round"
              strokeDasharray={ringC} strokeDashoffset={ringC * (1 - pct / 100)}
              style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(.16,1,.3,1)" }}
            />
          </svg>
          <b className="absolute inset-0 grid place-items-center font-display text-[15px] font-semibold">{pct}%</b>
        </div>
        <div className="min-w-[220px] flex-1">
          <h2 className="font-display text-[17px] font-semibold tracking-tight">Your listening progress</h2>
          <p className="mt-0.5 text-[13px] text-ink-3 font-light">
            {ov === null
              ? "Loading your progress…"
              : ov.total
                ? `${ov.completed} of ${ov.total} videos completed${ov.minutes ? ` · ${ov.minutes} minutes of listening` : ""}`
                : "The library is being filled. Check back soon."}
          </p>
          <div className="meter mt-3"><i style={{ width: `${pct}%` }} /></div>
        </div>
        <div className="flex flex-none gap-7">
          {[
            { n: ov?.completed ?? 0, t: "Completed" },
            { n: ov?.started ?? 0, t: "Started" },
            { n: ov?.minutes ?? 0, t: "Minutes" },
          ].map((s) => (
            <div key={s.t}>
              <b className="block font-display text-[24px] font-semibold tracking-tightest leading-tight">{s.n}</b>
              <span className="label">{s.t}</span>
            </div>
          ))}
        </div>
      </div>

      {loadErr && (
        <div className="card mt-6 flex flex-wrap items-center justify-between gap-3 p-5">
          <span className="text-[14px] text-bad">{loadErr}</span>
          <button className="btn btn-ghost btn-sm" onClick={() => { setLoaded(false); load(); }}>Try again</button>
        </div>
      )}

      {/* ============ VIDEOS ============ */}
      {view === "videos" && (
        <section className="mt-7">
          <div className="relative" ref={filterRef}>
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-4"><Search size={16} /></span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Escape") setQ(""); }}
              type="search"
              placeholder="Search videos by title, description or level…"
              className="w-full h-[52px] pl-11 pr-14 rounded-2xl bg-surface border border-line-strong text-[15px] outline-none focus:border-ink transition-colors"
            />
            <button onClick={() => setFilterOpen((o) => !o)} title="Filter" aria-label="Filter"
              className={`absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg grid place-items-center transition-colors ${filterOpen ? "bg-ink text-inv" : "text-ink-2 hover:bg-paper-2"}`}>
              <FilterI />
              {(lvl !== "All" || st !== "All") && <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-ink" />}
            </button>
            {filterOpen && (
              <div className="absolute top-[calc(100%+8px)] right-0 z-30 w-[min(340px,86vw)] card p-4 shadow-lift">
                <div className="mb-3">
                  <div className="label mb-2">Level</div>
                  <div className="flex gap-2 flex-wrap">
                    {LEVELS.map((l) => (
                      <button key={l} onClick={() => setLvl(l)}
                        className={`chip cursor-pointer transition-colors ${l === lvl ? "!bg-ink !text-inv !border-ink" : "hover:border-line-strong"}`}>{l}</button>
                    ))}
                  </div>
                </div>
                <div className="mb-3">
                  <div className="label mb-2">Status</div>
                  <div className="flex gap-2 flex-wrap">
                    {STATUSES.map((o) => (
                      <button key={o.v} onClick={() => setSt(o.v)}
                        className={`chip cursor-pointer transition-colors ${o.v === st ? "!bg-ink !text-inv !border-ink" : "hover:border-line-strong"}`}>{o.t}</button>
                    ))}
                  </div>
                </div>
                <button onClick={() => { setLvl("All"); setSt("All"); }} className="btn btn-ghost btn-sm w-full">Clear filters</button>
              </div>
            )}
          </div>
          {(q.trim() || lvl !== "All" || st !== "All") && loaded && (
            <div className="mt-3 font-mono text-[11px] text-ink-3">{filtered.length} of {lib.length} video{lib.length === 1 ? "" : "s"}</div>
          )}

          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {!loaded ? (
              <Skeleton n={6} />
            ) : filtered.length ? (
              filtered.map((v) => <VideoCard key={v.id} v={v} onOpen={openVideo} />)
            ) : (
              <div className="col-span-full rounded-xl border-[1.5px] border-dashed border-line-strong px-8 py-16 text-center text-ink-3">
                <h3 className="mb-2 font-display text-[20px] text-ink">
                  {lib.length ? (st === "saved" && !q.trim() ? "No saved videos yet" : "Nothing matches") : "No videos yet"}
                </h3>
                <p className="text-[14px] font-light">
                  {!lib.length
                    ? "New videos are added by the Flamona team. Check back soon."
                    : st === "saved" && !q.trim()
                      ? "Open any video and press Save to keep it here."
                      : q.trim()
                        ? "Try a different search or clear the filters."
                        : "No videos match these filters. Try clearing them."}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ============ SAVED ============ */}
      {view === "saved" && (
        <section className="mt-7">
          <p className="text-[14.5px] text-ink-3 font-light">Videos you bookmarked to watch again. Press Save inside any video to keep it here.</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {!loaded ? (
              <Skeleton n={3} />
            ) : saved.length ? (
              saved.map((v) => <VideoCard key={v.id} v={v} onOpen={openVideo} />)
            ) : (
              <div className="col-span-full rounded-xl border-[1.5px] border-dashed border-line-strong px-8 py-16 text-center text-ink-3">
                <h3 className="mb-2 font-display text-[20px] text-ink">No saved videos yet</h3>
                <p className="text-[14px] font-light">Open any video and press Save to keep it here.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ============ TRANSCRIPT (dictation) ============ */}
      {view === "transcript" && (
        <section className="mt-7">
          <p className="max-w-[62ch] text-[14.5px] text-ink-3 font-light">
            Dictation practice. Listen to a piece of audio a few times, write everything you hear — or fill the missing words — then get a word-level check.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-4"><Search size={16} /></span>
              <input
                value={dcQ}
                onChange={(e) => setDcQ(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Escape") setDcQ(""); }}
                type="search"
                placeholder="Search audios by title or level…"
                className="h-11 w-full rounded-full border border-line-strong bg-surface pl-11 pr-4 text-[14px] outline-none transition-colors focus:border-ink"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {DC_LEVELS.map((l) => <Chip key={l} on={dcLvl === l} onClick={() => setDcLvl(l)}>{l}</Chip>)}
            </div>
          </div>
          {(dcQ.trim() || dcLvl !== "All") && loaded && (
            <div className="mt-3 font-mono text-[11px] text-ink-3">{dcReady.length} audio{dcReady.length === 1 ? "" : "s"}</div>
          )}

          {!loaded ? (
            <div className="mt-6 grid gap-4 md:grid-cols-2"><Skeleton n={2} /></div>
          ) : !dcReady.length ? (
            <div className="mt-6 rounded-xl border-[1.5px] border-dashed border-line-strong px-8 py-16 text-center text-ink-3">
              <h3 className="mb-2 font-display text-[20px] text-ink">{dcQ.trim() || dcLvl !== "All" ? "Nothing matches" : "No audios ready yet"}</h3>
              <p className="text-[14px] font-light">
                {dcQ.trim() || dcLvl !== "All"
                  ? "Try a different search or clear the filter."
                  : "Dictation audio is cut from videos whose transcript is ready, or uploaded by the team. Check back soon."}
              </p>
            </div>
          ) : (
            <>
              {dcAudios.length > 0 && (
                <>
                  <div className="label mt-7 mb-3">Audios</div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {dcAudios.map((v) => <DcTile key={v.id} v={v} onOpen={openDc} />)}
                  </div>
                </>
              )}
              {dcFromVids.length > 0 && (
                <>
                  <div className="label mt-7 mb-3 flex items-center gap-2"><FileText size={12} className="text-ink-4" />From videos</div>
                  <div className="grid gap-4 md:grid-cols-2">
                    {dcFromVids.map((v) => <DcTile key={v.id} v={v} onOpen={openDc} />)}
                  </div>
                </>
              )}
            </>
          )}
        </section>
      )}

      <div className="mt-10 text-[13px] text-ink-4 font-light">
        Tip: finish a video, then <Link href="/speaking" className="underline decoration-line-strong underline-offset-2 hover:text-ink">discuss it with the AI coach</Link> from inside the player.
      </div>
    </main>
    </ListeningShell>
  );
}
