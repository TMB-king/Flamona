"use client";
/* ============================================================
   Radio — the station shelf.

   The player itself is not here: it lives in RadioProvider, one
   level up in the layout, so a station keeps playing when the
   learner walks away to Lessons or the Clock and its bar rides
   at the top of whatever page they are on. This page only picks
   stations and shows what the listening has added up to.

   Thirteen real stations, grouped by what the listening is FOR:
   one written for learners, six news, three talk, three music.
   The browser connects straight to the broadcaster; Flamona
   stores nothing but how long you listened.

   Why a radio belongs in a language app: exercises give you
   English you are ready for. A radio gives you English that does
   not slow down, which is the only thing that trains an ear.
   ============================================================ */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Guard from "@/components/Guard";
import { useT, useLang } from "@/lib/i18n";
import { sfx } from "@/lib/sfx";
import { Play, Pause, Star, Clock, X, ChevronRight, FileText } from "@/components/Icons";
import RadioShell, { type RadioView } from "@/components/radio/RadioShell";
import { useRadio } from "@/components/radio/RadioProvider";
import { STATIONS, BANDS, BAND_EN, BAND_UZ, stationById, fmtMin, type Station, type Band } from "@/lib/radio";

const CSS = `
  .rd-head h1 { font-family: var(--font-display); font-size: clamp(30px, 4.5vw, 46px); font-weight: 600; letter-spacing: -.03em; line-height: 1; margin: 12px 0 0; }
  .rd-head p { margin: 12px 0 0; color: var(--ink-2); font-size: 15px; max-width: 60ch; line-height: 1.6; font-weight: 300; }
  .rd-chips { display: flex; gap: 8px; flex-wrap: wrap; }
  .rd-chip { display: inline-flex; align-items: center; gap: 7px; border: 1px solid var(--line-strong); border-radius: 100px;
    padding: 7px 14px; font-size: 12.5px; color: var(--ink-2); background: var(--paper); white-space: nowrap; }
  .rd-chip b { font-family: var(--font-display); font-size: 15px; color: var(--ink); }

  .rd-sec { display: flex; align-items: center; gap: 12px; margin: 28px 0 12px; }
  .rd-sec h2 { font-family: var(--font-display); font-size: 19px; font-weight: 700; letter-spacing: -.02em; white-space: nowrap; }
  .rd-sec .ln { flex: 1; height: 1px; background: var(--line); }
  .rd-sec .uz { font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); white-space: nowrap; }

  .rd-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 11px; }
  @media (max-width: 820px) { .rd-grid { grid-template-columns: 1fr; } }
  .rd-card { display: grid; grid-template-columns: 54px minmax(0, 1fr); grid-auto-rows: min-content; gap: 4px 14px; align-content: start;
    text-align: left; border: 1px solid var(--line); border-radius: 16px; background: var(--paper);
    padding: 15px 16px 13px; min-width: 0; transition: border-color .16s, transform .16s, box-shadow .16s; }
  .rd-card:hover { border-color: var(--line-strong); transform: translateY(-2px); box-shadow: var(--shadow); }
  .rd-card.on { border-color: var(--ink); box-shadow: 0 0 0 1px var(--ink); }

  /* the station picture — a small painted scene of its own, not a logo */
  .rd-art { grid-row: 1 / span 3; width: 54px; height: 54px; border-radius: 15px; border: 1px solid var(--line);
    background: var(--paper-2); flex: none; overflow: hidden; position: relative;
    box-shadow: 0 4px 12px -6px rgba(0,0,0,.45); transition: transform .18s var(--ease), box-shadow .18s var(--ease); }
  .rd-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .rd-card:hover .rd-art { transform: scale(1.05) rotate(-1.5deg); box-shadow: 0 8px 18px -7px rgba(0,0,0,.5); }
  .rd-card.on .rd-art { border-color: var(--ink); box-shadow: 0 0 0 2px var(--ink), 0 6px 16px -7px rgba(0,0,0,.5); }

  .rd-top { display: flex; align-items: center; gap: 9px; }
  .rd-cc { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; border: 1px solid var(--line-strong); border-radius: 5px;
    padding: 2px 6px; color: var(--ink-3); }
  .rd-pace { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  /* A saved station has to LOOK saved. The star used to be an outline in both
     states and "on" only darkened the stroke — to exactly the colour :hover
     already gave it, so right after clicking, with the cursor still on the
     star, nothing appeared to happen at all. Now it fills in. */
  .rd-fav { margin-left: auto; border: none; background: none; cursor: pointer; color: var(--ink-4); padding: 3px; line-height: 0;
    transition: color .15s, transform .15s var(--ease); }
  .rd-fav svg { transition: fill .18s; }
  .rd-fav:hover { color: var(--ink-2); transform: scale(1.12); }
  .rd-fav.on { color: var(--ink); }
  .rd-fav.on svg { fill: currentColor; }
  .rd-fav:active { transform: scale(.88); }
  .rd-fav.on { animation: favPop .28s var(--ease); }
  @keyframes favPop { 0% { transform: scale(1) } 45% { transform: scale(1.3) } 100% { transform: scale(1) } }
  .rd-card b.t { margin-top: 3px; font-family: var(--font-display); font-size: 17.5px; font-weight: 700; letter-spacing: -.018em; }
  .rd-body { grid-column: 2; }
  .rd-card p { margin-top: 5px; font-size: 13.5px; color: var(--ink-3); line-height: 1.55; }
  .rd-card .uzl { margin-top: 5px; font-size: 12.5px; color: var(--ink-4); line-height: 1.5; }
  .rd-foot { grid-column: 1 / -1; margin-top: 13px; padding-top: 12px; border-top: 1px solid var(--line);
    display: flex; align-items: center; gap: 10px; }
  /* the button */
  .rd-play { position: relative; overflow: hidden; display: inline-flex; align-items: center; gap: 9px;
    border: 1px solid var(--ink); background: var(--ink); color: var(--inv);
    border-radius: 100px; padding: 9px 18px 9px 14px; font-size: 13px; font-weight: 600; cursor: pointer;
    transition: transform .16s var(--ease), box-shadow .16s var(--ease), background .16s, color .16s; }
  .rd-play::before { content: ""; position: absolute; inset: 0; left: -120%; width: 55%;
    background: linear-gradient(105deg, transparent, rgba(255,255,255,.22), transparent);
    transform: skewX(-18deg); transition: left .55s var(--ease); }
  .rd-play:hover { transform: translateY(-1px); box-shadow: 0 8px 20px -8px rgba(0,0,0,.45); }
  .rd-play:hover::before { left: 150%; }
  .rd-play:active { transform: scale(.97); }
  .rd-play.ghost { background: var(--paper); color: var(--ink); }
  .rd-play.ghost:hover { box-shadow: 0 8px 20px -10px rgba(0,0,0,.3); }
  /* playing: the triangle gives way to a live meter */
  .rd-meter { display: inline-flex; align-items: flex-end; gap: 2.5px; height: 13px; width: 15px; }
  .rd-meter i { width: 3px; border-radius: 2px; background: currentColor; height: 4px;
    animation: rdM .95s ease-in-out infinite; }
  .rd-meter i:nth-child(2) { animation-delay: .18s } .rd-meter i:nth-child(3) { animation-delay: .36s }
  @keyframes rdM { 0%,100% { height: 4px } 50% { height: 13px } }
  .rd-meta { margin-left: auto; font-family: var(--font-mono); font-size: 9.5px; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-4); text-decoration: none; }
  .rd-meta:hover { color: var(--ink); }

  /* the card is now a door: the blurb is trimmed to three lines and the whole
     of it opens the panel, where the station gets its full say */
  .rd-card { cursor: pointer; }
  .rd-card p { display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .rd-more { grid-column: 2; margin-top: 7px; display: inline-flex; align-items: center; gap: 4px;
    font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase; color: var(--ink-4); }
  .rd-card:hover .rd-more { color: var(--ink-2); }

  /* ---- station panel: a door on the right, a drawer from the floor on phones ---- */
  .sp-scrim { position: fixed; inset: 0; z-index: 90; background: rgba(8,8,10,.42); backdrop-filter: blur(3px);
    opacity: 0; transition: opacity .28s var(--ease); }
  .sp-scrim.on { opacity: 1; }
  .sp { position: fixed; z-index: 91; top: 0; right: 0; bottom: 0; width: min(430px, 100vw);
    background: var(--paper); border-left: 1px solid var(--line); display: flex; flex-direction: column;
    transform: translateX(100%); transition: transform .34s var(--ease); box-shadow: -24px 0 60px -30px rgba(0,0,0,.5); }
  .sp.on { transform: translateX(0); }
  .sp-head { position: relative; padding: 22px 22px 18px; border-bottom: 1px solid var(--line); flex: none; }
  .sp-x { position: absolute; right: 14px; top: 14px; border: 1px solid var(--line-strong); background: var(--paper);
    border-radius: 100px; width: 32px; height: 32px; display: grid; place-items: center; cursor: pointer; color: var(--ink-3); }
  .sp-x:hover { color: var(--ink); border-color: var(--ink); }
  .sp-art { display: block; width: 92px; height: 92px; border-radius: 22px; border: 1px solid var(--line); overflow: hidden;
    box-shadow: 0 10px 26px -12px rgba(0,0,0,.5); }
  .sp-art img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .sp-name { margin-top: 15px; font-family: var(--font-display); font-size: 27px; font-weight: 700; letter-spacing: -.028em; line-height: 1.08; }
  .sp-tags { margin-top: 11px; display: flex; gap: 7px; flex-wrap: wrap; }
  .sp-tag { font-family: var(--font-mono); font-size: 9px; letter-spacing: .12em; text-transform: uppercase;
    border: 1px solid var(--line-strong); border-radius: 6px; padding: 4px 8px; color: var(--ink-3); }
  .sp-tag.live { border-color: var(--ink); color: var(--ink); display: inline-flex; align-items: center; gap: 6px; }
  .sp-tag.live i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
  .sp-body { padding: 20px 22px 26px; overflow-y: auto; flex: 1; -webkit-overflow-scrolling: touch; }
  .sp-lb { font-family: var(--font-mono); font-size: 9px; letter-spacing: .13em; text-transform: uppercase; color: var(--ink-4); margin-bottom: 8px; }
  .sp-en { font-size: 14.5px; line-height: 1.68; color: var(--ink-2); }
  .sp-uz { margin-top: 16px; padding-top: 16px; border-top: 1px dashed var(--line-strong); font-size: 13.5px; line-height: 1.62; color: var(--ink-3); }
  .sp-facts { margin-top: 22px; border-top: 1px solid var(--line); }
  .sp-fact { display: flex; gap: 14px; padding: 11px 0; border-bottom: 1px solid var(--line); font-size: 13px; }
  .sp-fact span { color: var(--ink-4); width: 104px; flex: none; font-size: 12px; }
  .sp-fact b { font-weight: 600; }
  .sp-foot { flex: none; padding: 16px 22px calc(18px + env(safe-area-inset-bottom)); border-top: 1px solid var(--line);
    display: flex; align-items: center; gap: 10px; background: var(--paper); }
  .sp-play { flex: 1; display: inline-flex; align-items: center; justify-content: center; gap: 9px;
    border: 1px solid var(--ink); background: var(--ink); color: var(--inv); border-radius: 100px;
    padding: 13px 20px; font-size: 14px; font-weight: 600; cursor: pointer; transition: transform .16s var(--ease); }
  .sp-play:active { transform: scale(.97); }
  .sp-play.ghost { background: var(--paper); color: var(--ink); }
  .sp-ic { border: 1px solid var(--line-strong); background: var(--paper); border-radius: 100px; width: 46px; height: 46px;
    display: grid; place-items: center; cursor: pointer; color: var(--ink-3); flex: none; }
  .sp-ic:hover { color: var(--ink-2); border-color: var(--line-strong); }
  .sp-ic.on { color: var(--ink); border-color: var(--ink); }
  .sp-ic.on svg { fill: currentColor; }
  .sp-ic svg { transition: fill .18s; }
  .sp-site { display: inline-flex; align-items: center; gap: 5px; margin-top: 18px; font-family: var(--font-mono);
    font-size: 9.5px; letter-spacing: .1em; text-transform: uppercase; color: var(--ink-4); text-decoration: none; }
  .sp-site:hover { color: var(--ink); }
  .sp-grab { display: none; }

  /* phones: the panel comes up from the floor instead */
  @media (max-width: 820px) {
    .sp { top: auto; left: 0; right: 0; bottom: 0; width: 100%; max-height: 88vh; border-left: none;
      border-top: 1px solid var(--line); border-radius: 22px 22px 0 0;
      transform: translateY(100%); box-shadow: 0 -24px 60px -30px rgba(0,0,0,.5); }
    .sp.on { transform: translateY(0); }
    .sp-grab { display: block; width: 40px; height: 4px; border-radius: 3px; background: var(--line-strong);
      margin: 10px auto 0; flex: none; }
    .sp-head { padding-top: 16px; }
    .sp-art { display: block; width: 76px; height: 76px; border-radius: 19px; }
    .sp-name { font-size: 24px; }
  }
  @media (prefers-reduced-motion: reduce) { .sp, .sp-scrim { transition: none; } }

  .rd-empty { border: 1.5px dashed var(--line-strong); border-radius: 14px; padding: 26px; text-align: center; color: var(--ink-3); font-size: 14px; }
  .rd-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; }
  @media (max-width: 720px) { .rd-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
  .rd-stat { border: 1px solid var(--line); border-radius: 13px; background: var(--paper); padding: 13px 15px; }
  .rd-stat b { display: block; font-family: var(--font-display); font-size: 26px; font-weight: 700; letter-spacing: -.02em; }
  .rd-stat span { display: block; font-family: var(--font-mono); font-size: 9px; letter-spacing: .13em; text-transform: uppercase; color: var(--ink-4); margin-top: 3px; }
  .rd-bars { margin-top: 12px; display: flex; flex-direction: column; gap: 8px; }
  .rd-brow { display: grid; grid-template-columns: 150px minmax(0, 1fr) 64px; gap: 11px; align-items: center; font-size: 13px; }
  @media (max-width: 560px) { .rd-brow { grid-template-columns: 110px minmax(0,1fr) 56px; font-size: 12.5px; } }
  .rd-brow .tr { height: 8px; border-radius: 100px; background: var(--paper-3); overflow: hidden; }
  .rd-brow .tr i { display: block; height: 100%; background: var(--ink); }
  .rd-brow .v { font-family: var(--font-mono); font-size: 11px; color: var(--ink-3); text-align: right; }
  .rd-note { margin-top: 26px; border-left: 2px solid var(--ink); padding: 4px 0 4px 16px; font-size: 14px; line-height: 1.68; color: var(--ink-2); max-width: 68ch; }
`;

function RadioPage() {
  const t = useT();
  const lang = useLang();
  const r = useRadio();
  const [view, setView] = useState<RadioView>("listen");
  const uz = lang === "uz";

  /* The panel keeps two pieces of state on purpose: `sel` is which station it
     is showing, `shown` is whether it has slid in. Closing flips `shown` first
     and clears `sel` when the slide has finished, so the panel animates OUT
     instead of vanishing. */
  const [sel, setSel] = useState<Station | null>(null);
  const [shown, setShown] = useState(false);
  const openPanel = useCallback((s: Station) => {
    setSel(s); sfx.tap();
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
  }, []);
  const closePanel = useCallback(() => {
    setShown(false);
    window.setTimeout(() => setSel(null), 340);
  }, []);
  useEffect(() => {
    if (!sel) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") closePanel(); };
    window.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", esc); document.body.style.overflow = prev; };
  }, [sel, closePanel]);

  const st = r?.state || null;
  const cur = r?.station || null;
  const byBand = useMemo(() => BANDS.map((b) => ({ band: b, list: STATIONS.filter((s) => s.band === b) })), []);
  const favList = STATIONS.filter((s) => r?.isFav(s.id));

  /* the panel opens itself the first time a station starts, once per station */
  const capDismissed = useRef(false);
  const capStation = useRef<string | null>(null);

  /* a new station may auto-open its panel again */
  useEffect(() => {
    const id = cur?.id || null;
    if (capStation.current === id) return;
    capStation.current = id;
    capDismissed.current = false;
  }, [cur?.id]);

  /* Pressing play opens that station's panel on the right. Close it and it
     stays closed until the next station. */
  useEffect(() => {
    if (r?.playing && cur && !capDismissed.current) {
      capDismissed.current = true;
      setSel(cur);
      requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    }
  }, [r?.playing, cur]);

  const card = (s: Station) => {
    const live = cur?.id === s.id;
    return (
      <div className={`rd-card ${live ? "on" : ""}`} key={s.id} role="button" tabIndex={0}
        aria-label={s.name} onClick={() => openPanel(s)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openPanel(s); } }}>
        <span className="rd-art" aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.art} alt="" loading="lazy" decoding="async" />
        </span>
        <div className="rd-top">
          <span className="rd-cc">{s.cc}</span>
          <span className="rd-pace">{s.codec} · {t(s.pace === "slow" ? "easy to follow" : s.pace === "steady" ? "steady" : "quick")}</span>
          <button type="button" className={`rd-fav ${r?.isFav(s.id) ? "on" : ""}`} aria-label={t("Favourite")}
            onClick={(e) => { e.stopPropagation(); r?.fav(s.id); sfx.tap(); }}>
            <Star size={16} />
          </button>
        </div>
        <div className="rd-body">
          <b className="t">{s.name}</b>
          <p>{s.en}</p>
          {uz && <div className="uzl">{s.uz}</div>}
          <span className="rd-more">{t("Read more")} <ChevronRight size={11} /></span>
        </div>
        <div className="rd-foot">
          <button type="button" className={`rd-play ${live && r?.playing ? "ghost" : ""}`}
            onClick={(e) => { e.stopPropagation(); live ? r?.toggle() : r?.play(s); }}>
            {live && r?.playing
              ? <><span className="rd-meter" aria-hidden><i /><i /><i /></span>{t("Playing")}</>
              : <><Play size={14} />{t("Listen")}</>}
          </button>
          <a className="rd-meta" href={s.home} target="_blank" rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}>{t("station site")} ↗</a>
        </div>
      </div>
    );
  };

  const heads: Record<RadioView, { h: string; p: string }> = {
    listen: { h: t("English radio, live"), p: t("Real stations, grouped by what the listening is for. Press play and the station follows you around the app — the little bar at the top keeps it going while you study.") },
    favourites: { h: t("Your stations"), p: t("The ones you keep coming back to. Saved to your account, so they are here on your phone too.") },
    stats: { h: t("Your listening"), p: t("How long the radio has actually been on, day by day. Ten minutes earns XP, up to an hour a day.") },
  };
  const H = heads[view];

  return (
    <RadioShell
      active={view}
      counts={{ stations: STATIONS.length, favourites: (st?.favourites || []).length, today: st ? fmtMin(st.today) : undefined }}
      onSelect={(v) => { setView(v); sfx.tap(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
    >
      <main className="wrap py-8 lg:py-10" style={{ ["--w" as string]: "1080px" }}>
        <style>{CSS}</style>

        <header className="rd-head" style={{ display: "flex", alignItems: "flex-end", gap: 16, flexWrap: "wrap", marginBottom: 6 }}>
          <div style={{ minWidth: 0 }}>
            <div className="eyebrow"><span className="rule" />{t("Radio")} · {view === "listen" ? t("Listen") : view === "favourites" ? t("Favourites") : t("Results")}</div>
            <h1>{H.h}</h1>
            <p>{H.p}</p>
          </div>
          <span style={{ flex: 1 }} />
          <div className="rd-chips">
            <span className="rd-chip"><Clock size={13} />{t("Today")} <b>{fmtMin(st?.today || 0)}</b></span>
            <span className="rd-chip">{t("All time")} <b>{fmtMin(st?.total || 0)}</b></span>
          </div>
        </header>

        {view === "listen" && byBand.map(({ band, list }) => (
          <section key={band}>
            <div className="rd-sec">
              <h2>{BAND_EN[band as Band]}</h2>
              <span className="ln" />
              {uz && <span className="uz">{BAND_UZ[band as Band]}</span>}
            </div>
            <div className="rd-grid">{list.map(card)}</div>
          </section>
        ))}

        {view === "favourites" && (
          favList.length === 0
            ? <div className="rd-empty" style={{ marginTop: 18 }}>{t("No favourites yet. Tap the star on a station and it will wait for you here.")}</div>
            : <div className="rd-grid" style={{ marginTop: 18 }}>{favList.map(card)}</div>
        )}

        {view === "stats" && (
          <>
            <div className="rd-stats" style={{ marginTop: 18 }}>
              <div className="rd-stat"><b>{fmtMin(st?.today || 0)}</b><span>{t("today")}</span></div>
              <div className="rd-stat"><b>{fmtMin(st?.total || 0)}</b><span>{t("all time")}</span></div>
              <div className="rd-stat"><b>{st?.days.length || 0}</b><span>{t("days with radio")}</span></div>
              <div className="rd-stat"><b>{Math.min(Math.floor((st?.today || 0) / 600), 6) * 4}</b><span>{t("xp from radio today")}</span></div>
            </div>

            <div className="rd-sec"><h2>{t("Most listened")}</h2><span className="ln" /></div>
            {!st || st.top.length === 0 ? (
              <div className="rd-empty">{t("Nothing yet. Put a station on while you work — it counts from the first half minute.")}</div>
            ) : (
              <div className="rd-bars">
                {st.top.map((row) => {
                  const max = Math.max(...st.top.map((x) => x.seconds));
                  return (
                    <div className="rd-brow" key={row.station}>
                      <span>{stationById(row.station)?.name || row.station}</span>
                      <span className="tr"><i style={{ width: `${Math.round((row.seconds / max) * 100)}%` }} /></span>
                      <span className="v">{fmtMin(row.seconds)}</span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="rd-note">
              {t("Twenty minutes a day of not-quite-understanding trains an ear faster than an hour with subtitles. Start with the learner station, move to the news when the bulletins stop feeling fast, and keep the music on for the days you only want English in the background.")}
            </div>
          </>
        )}
        {/* the station panel — slides in from the right, up from the floor on phones */}
        {sel && (() => {
          const live = cur?.id === sel.id;
          const playing = live && !!r?.playing;
          const paceEn = sel.pace === "slow" ? t("easy to follow") : sel.pace === "steady" ? t("steady") : t("quick");
          return (
            <>
              <div className={`sp-scrim ${shown ? "on" : ""}`} onClick={closePanel} aria-hidden />
              <aside className={`sp ${shown ? "on" : ""}`} role="dialog" aria-modal="true" aria-label={sel.name}>
                <span className="sp-grab" aria-hidden />
                <div className="sp-head">
                  <button type="button" className="sp-x" onClick={closePanel} aria-label={t("Close")}><X size={15} /></button>
                  <span className="sp-art" aria-hidden>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={sel.art} alt="" />
                  </span>
                  <div className="sp-name">{sel.name}</div>
                  <div className="sp-tags">
                    {playing && <span className="sp-tag live"><i />{t("live")}</span>}
                    <span className="sp-tag">{sel.cc}</span>
                    <span className="sp-tag">{sel.codec}</span>
                    <span className="sp-tag">{paceEn}</span>
                  </div>
                </div>

                <div className="sp-body">
                  <div className="sp-lb">{t("What you will hear")}</div>
                  <p className="sp-en">{sel.en}</p>
                  <p className="sp-uz">{sel.uz}</p>

                  <div className="sp-facts">
                    <div className="sp-fact"><span>{t("Band")}</span><b>{BAND_EN[sel.band]}</b></div>
                    <div className="sp-fact"><span>{t("Country")}</span><b>{sel.cc}</b></div>
                    <div className="sp-fact"><span>{t("Stream")}</span><b>{sel.codec}</b></div>
                    <div className="sp-fact"><span>{t("Pace")}</span><b>{paceEn}</b></div>
                  </div>

                  <a className="sp-site" href={sel.home} target="_blank" rel="noopener noreferrer">{t("station site")} ↗</a>
                </div>

                <div className="sp-foot">
                  <button type="button" className={`sp-play ${playing ? "ghost" : ""}`}
                    onClick={() => (live ? r?.toggle() : r?.play(sel))}>
                    {playing ? <><Pause size={15} />{t("Pause")}</> : <><Play size={15} />{t("Listen")}</>}
                  </button>
                  <button type="button" className={`sp-ic ${r?.isFav(sel.id) ? "on" : ""}`}
                    aria-label={t("Favourite")} onClick={() => { r?.fav(sel.id); sfx.tap(); }}><Star size={17} /></button>
                </div>
              </aside>
            </>
          );
        })()}
      </main>
    </RadioShell>
  );
}

export default function Page() { return <Guard><RadioPage /></Guard>; }
