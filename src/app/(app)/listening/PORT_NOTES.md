# Listening module — port notes

Ported from `/root/flamona/listening.html` (legacy standalone page, ~4.8k lines).

## Routes

| Route | What it is |
| --- | --- |
| `/listening` | Library: progress strip (`overview`), **Videos / Saved / Transcript** tabs, search + level/status filters, video cards (thumb, duration, watch bar, saved/like badges, completed), dictation tile list with per-audio best %. Deep link: `/listening?view=saved` / `?view=transcript`. |
| `/listening/[id]` | Watch view: YouTube (IFrame API, native UI shielded + cropped) or uploaded `<video>` behind one custom control bar (play/seek/±5s, line prev/replay/next, CC + Aa caption size, rate cycle, volume, fullscreen), live caption overlay, synced transcript with auto-scroll + click-to-seek, Notes tab (autosave + image → notes), Vocab tab (per-clip saved words with highlights + Meaning popup), like/save/share, AI summary, in-player 6-type comprehension quiz with quiz-lock (video + transcript blurred and paused), practice test modal, watch-progress persistence, **Discuss → `/speaking?discuss=<id>`**. Shortcuts: Space, ←/→, `,`/`.`, `R`. |
| `/listening/dictation/[id]` | Dictation room: hidden audio engine (off-screen YT iframe or `<video>`), random piece (1/2/3/5 min), full-dictation or fill-the-gaps mode, 3/5/10/15 listens with 5s breaks, 0.75×/1× speed, 2-min check timer with the **spoken coach instruction (listen_tts, cached)**, photo-of-handwriting OCR into the pad, word-level LCS diff result (mistakes panel, your text vs real transcript, gap corrections), "Advice from AI" (`dict_advice`), side-by-side layout toggle. |

## Files

- `src/lib/listening.ts` — types, edge wrappers (`lsApi`/`ltApi`/`vocabApi`), `ttsUrl` (with the legacy localStorage cache), the word-diff engine (`shNorm`/`shEq`/`shDiff`/`wordMarks` — ported verbatim: contractions, 1-letter forgiveness on long words, hyphen join/split repair), `pickChunk`/`buildGaps`/`chunkText`, `dictBest`, YT API loader, `imageToB64`.
- `src/components/listening/PlayerFrame.tsx` — both player engines + controls + caption + quiz-lock overlay (imperative `PlayerHandle`).
- `src/components/listening/QuizCard.tsx` — in-player quiz (`listening_api quiz_get`): mcq / tf / gap / vocab / order / short, with pending-build polling.
- `src/components/listening/PracticeTestModal.tsx` — the 18-question test (`listening_tasks_api`): **Part 1 — Multiple choice, Part 2 — True or False, Part 3 — Fill in the blank** (identical section labels), server-side scoring + XP, local `addXp` mirror when awarded, "Best: X%" prefill from `get`.

## Edge functions used (contracts identical to legacy)

- `listening_api`: `list`, `overview`, `get`, `transcribe` (+ 5s poll while pending, "already being generated" notice on `busy`), `quiz_get`, `summary_get` (poll, hides quietly on failure), `dict_advice`, `like_toggle`, `save_toggle` (optimistic + revert), `image_note` (paid — `ai_locked` → upsell), `notes_save`, `progress_save` (20s flush, delta seconds, completed at ≥90% of >30s).
- `listening_tasks_api`: `get`, `quiz_get`, `quiz_submit`.
- `listen_tts`: `{ text, voice: "Kore" }` for the dictation coach instructions.
- `vocab_api`: `lookup` / `list` / `unlink` with `clipId` (per-user `listening_vocab` links; global meaning cache untouched).

## localStorage keys (kept IDENTICAL — progress carries over)

`vw_dict_<videoId>` (dictation best %), `vw_dict_split`, `vw_listen_cap`, `vw_listen_capsize`, `vw_listen_panel`, `vw_tts_<len>_<slug>` (signed TTS URL, 6-day expiry). Keys of cut features (`vw_shadow_*`, `vw_listen_vt`, `vw_listen_bubble_pos`) are left untouched on disk.

## XP rules (as legacy)

- Dictation: **+1 XP only for a NEW best ≥60%** per audio (`vw_dict_<id>`), result line shows "beat your best (N%) to earn XP" otherwise.
- Practice test: XP computed and persisted server-side (`user_state.xp`); mirrored locally with `addXp(d.xp)` only when `awarded` (first pass), exactly like legacy.
- In-player comprehension quiz: no XP (same as legacy).

## Gating (as legacy v13/v14 free-tier rules)

Watching, transcripts, the quiz, the AI summary and dict advice are free (server enforces). `image_note` is paid — an `ai_locked` reply opens the Pro upsell. The **Transcript (dictation) button inside the player** is gated client-side like legacy `practiceGateL()`; the port uses `isPro() || isOwner()` from the store (legacy used `VW.hasAI()`, which also honoured a `flamona_ai` flag the Next store does not carry — closest available equivalent). Dictation tiles opened from the library's Transcript tab are ungated, matching legacy.

## Cut vs legacy (deliberate, with reasons)

- `// TODO(port)` **Shadowing** (line-by-line + non-stop flow drills): depends on Web Speech API live recognition + MediaRecorder + fullscreen drill bar (~700 lines). Its localStorage keys (`vw_shadow_<id>`) are untouched so nothing is lost for a future port.
- `// TODO(port)` **Practice Summary / Speaking tabs + vocab test** in the practice window: legacy ships them **frozen** (`PRACTICE_ON = false`, Done button hidden). The port enables the window with the required **Test** (Part 1/2/3); Summary/Speaking (AI-graded, mic recording upload to `retellings`) and the local vocab test (`vw_listen_vt`) are not ported.
- **Class mode** (`?class=<uuid>`, material filtering, class rail): My class is not in the Next app; the library filters out `material_id` rows exactly like legacy's non-class view.
- Floating note card (press N), screen lock, phone fullscreen-rotate hacks, Media Session / background-playback watchdog, theme cross-fade: legacy chrome tied to the old standalone shell; the AppShell handles theme, and these are cosmetic/mobile-web niceties.
- Highlight marker colours (c0..c5 hues) → one monochrome marker style, per the design system ("no colours beyond good/bad"). Gold stars → ink-coloured stars.

## Risks / notes

- **No build was run** (per task constraints) — code was hand-checked for strict TS, but a `next build` should be run before shipping.
- The YouTube IFrame API is loaded from youtube.com at runtime; the crop/shield trick mirrors legacy but YouTube layout changes could shift the ±80px crop.
- `useParams` (client) is used for `[id]` routes; pages are fully client-rendered like the rest of the app.
- No new npm dependencies.
