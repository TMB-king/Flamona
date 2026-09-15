# Articles module — port notes

Ported from legacy `/root/flamona/articles.html` (standalone page, ~3100 lines) into the
Next.js app. The legacy page's own sidebar/topbar/theme chrome was NOT ported — the
unified AppShell provides navigation; the legacy sidebar sections (All articles / Saved)
became content tabs on the list page.

## Files

- `src/lib/articles.ts` — shared data layer: types, fallback article set, edge-function
  wrappers, localStorage stores (highlights, reading position, reading days/streak,
  list cache), legacy one-time migrations, cloud sync (`article_reading` table),
  the `article_tts` driver protocol, toast, shared constants.
- `src/app/(app)/articles/page.tsx` — library: All/Saved tabs, streak + XP strip,
  search (title/excerpt/topic/body), level+topic filter popover, Random picker
  (5s spin), continue-reading strip, cards with like/save/share + per-card reading
  progress + task-score badges + "✓ Read", pagination (12/page), lock & ban overlays,
  progress overlay trigger, legacy `#a=<id>` share-hash redirect.
- `src/app/(app)/articles/[id]/page.tsx` — reader route (cache-first list load,
  loading skeleton, not-found, lock state), `?resume=1` support.
- `src/components/articles/Reader.tsx` — reader: imperative body render (needed for
  the DOM tree-walking highlight/underline code, ported verbatim), select-text →
  Highlight/Meaning floating buttons, tap-highlight → Remove, tap/hover word →
  meaning popover (vocab_api lookup with global cache), right vocab panel with
  unlink, Listen (server audio via article_tts get/gen/enc/finish with busy-polling
  + browser speechSynthesis fallback, 0.85/1/1.15× speed), reading timer
  (stopwatch/countdown presets + custom + beep), text-size & font settings,
  fullscreen toggle, fixed reading-progress bar, reading-position tracking +
  resume + cloud sync, copy/cut/dragstart protection with server strikes
  (`copy_strike`, ban at 3, owner exempt), black shield on blur/visibility loss,
  prev/next article nav, Done → practice window, Escape to leave.
- `src/components/articles/PracticePanel.tsx` — practice window: Summary (AI-graded,
  cheat detection with −20 XP penalty), Speaking retelling (SpeechRecognition
  transcript + MediaRecorder audio uploaded to the `retellings` bucket, AI-graded),
  Test (18 shared questions, sections MCQ/TF/gap, retry), Vocab test (multiple-choice
  two-stage / typing modes over the article's collected words, XP = correct count once
  per mode), best-result prefill (`get` action incl. signed audio URL), split view
  (desktop dock, resizes the article), minimize to a bubble, AI upsell for the two
  paid tabs.
- `src/components/articles/ProgressOverlay.tsx` — full progress view (stats action):
  hero tiles + average ring, per-skill bars, insights, per-article rows with
  drill-down (attempts, deltas, sparkline history, spoken duration, dates).

## Edge functions used (contracts identical to legacy)

- `articles_api` — `list`, `like`, `save`, `copy_strike`
- `article_tasks_api` — `progress`, `stats`, `get`, `quiz_get`, `quiz_submit`,
  `submit_summary`, `submit_retelling` (`ai_locked` → upsell)
- `article_tts` — `get` / `gen` / `enc` / `finish` driver protocol with busy polling
- `vocab_api` — `lookup`, `list`, `unlink` (scoped by `articleId`)

Plus direct Supabase: `article_reading` upsert/select (cloud sync of position, streak
days and highlights, per-article last-write-wins), `retellings` storage bucket
(upload + createSignedUrl).

## localStorage keys (kept IDENTICAL to legacy)

Per-user (suffixed `_<uid>`): `vw_art_cache`, `vw_art_hl`, `vw_art_hl_at`,
`vw_art_pos`, `vw_art_days`, `vw_art_fs`, `vw_art_font`, `vw_art_hl_color`,
`vw_art_sepia` (written by migration only), `vw_hl_reset1`, `vw_reader_pref_mig1`,
`vw_art_theme_mig2`. Global: `vw_art_tmode`, `vw_art_tmin`, `vw_art_tts_rate`,
`vw_art_vt`, `vw_uid` (read as fallback uid). The legacy one-time migrations run
verbatim so users coming from the old page keep their data. Highlight colours keep
the legacy hex values — they are stored data and sync to other devices, so they
could not be tokenised (deliberate monochrome exception, like the good/bad accents).

## XP rules (same as legacy)

Summary/retelling/quiz: server stores the task and adds XP to `user_state`;
client additionally calls `addXp(d.xp)` when `awarded` (mirrors legacy `VW.addXp`).
Cheat verdict: client `addXp(-min(20, xp))` (server also deducts). Vocab test:
`addXp(correctCount)` on first completion per mode. "Read" day + streak is marked
when any practice task completes (`markReadToday`), with the legacy streak toast.

## Cut / changed (with reasons)

- Legacy page sidebar, burger topbar, sidebar collapse — replaced by AppShell (per brief).
- Class mode (`?class=<uuid>`) — belongs to the My-class module; `class_id` is simply
  never sent, so this route always shows the public library. `// TODO(port)` if the
  classroom module later needs a class shelf reader, reuse `Reader` with a scoped list.
- Sepia/yellow reading theme + per-page light/dark toggle — the app theme is
  account-level now (AppShell); sepia would need bespoke non-token colours. The
  `vw_art_sepia` key is still migrated/preserved so legacy keeps working.
- Reading fonts keep legacy keys/values (`serif/sans/rounded/mont/system`) but map to
  stacks available here (Fraunces/Inter/system); Lora/Nunito/Montserrat aren't shipped.
- Vocab-word underlines are monochrome (`--ink-3`) instead of legacy's random 12-colour
  palette (design system rule; underline colours were never persisted anyway).
- Auto-fullscreen on article open — a route navigation can't carry the user gesture;
  the Fullscreen toolbar button remains.
- Draggable mobile settings FAB & draggable minimized-practice bubble — settings
  popover works on mobile; the practice bubble is fixed bottom-right (not draggable).
- Split-view drag-resize — split view exists at the legacy default width
  (`min(460px,44vw)`); `vw_task_panelw` is not written.
- `VW.sfx` / `VW.confetti` on vocab-test completion — no shared sfx helper in this app.
- `practice_consume` free-tier daily gate — dead code in legacy (server always returns
  `limited:false` since "reading is free" v9); not ported.
- Legacy `openProgress()` had no visible trigger left in the legacy page (dead code);
  here the XP card on the list page opens the progress overlay.

## Known risks

- Highlight restore uses the same first-match text search as legacy — long highlights
  spanning block boundaries can fail to re-apply (same behaviour as legacy).
- Copy-strike listeners are active whenever the reader route is open (legacy gated on
  `body.reading`, which is equivalent here since the reader is its own route).
- No new npm dependencies.
