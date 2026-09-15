# Flamona · Lifelong Learning

**An English-speaking world, built in Uzbekistan.** Live at [flamona.app](https://flamona.app).

Flamona is not a course. It is a place to live in English every day: a road of lessons with games and chests, an AI tutor inside every lesson, a morning newspaper, live radio, an exam hall with our own IELTS papers, friends — and a clock that gives your days an order. Two interface languages (Uzbek and English), Uzbek patterns and culture at the centre.

This folder is the whole product: **Next.js 15 (App Router) · React 19 · TypeScript (strict) · Tailwind · Supabase**. Current version: see `package.json` (`9.22.x`, September 2026).

## What is inside

| Area | Route(s) | What it does |
|---|---|---|
| Landing, intro, placement | `/`, `/intro`, `/placement` | the manifesto, a placement test A1–C2 |
| The Road | `/lessons`, `/lesson` | Lifelong Learning road — 89 lessons (A1–A2), a table + 3 games + 5 questions + a chest per stop, checkpoint tests |
| Flamona AI | `/chat`, inside every lesson | three tiers (Fast · Wise · Genius), in Uzbek or English, aware of the learner's level, streak and last mistakes |
| The Exam Hall | `/mock`, `/speaking`, `/write`, `/test` | our own IELTS papers: Reading, Listening (multi-voice AI audio), Speaking mock with an AI examiner, Writing coach with model answers |
| The Newspaper, Cinema, Radio | `/lamp`, `/listening`, `/radio`, `/articles` | The Lamp (one issue every morning, three levels), listening videos with dictation, 25 live radio stations with subtitles, articles read aloud |
| Words | `/study`, `/review`, `/quiz`, `/library`, `/bookmarks` | 800-word dataset (EN/UZ), Leitner spaced review, quizzes, native-speaker audio |
| The Square | `/people`, `/messages`, `/u` | friends, messages, communities |
| The Clock | `/clock` | Pomodoro, a countdown to your target, your life in weeks |
| You | `/dashboard`, `/profile`, `/planning`, `/achievements`, `/pricing` | progress, streak, XP, plans (Free · Standard · Pro · Ultra) |
| Owner | `/admin`, `/prt` | admin tools, the pitch deck |

`/karaoke` and `/arena` exist in the tree but are archived and owner-gated; learners see them under `/soon`.

## Architecture

- **`src/app`** — routes. `(app)/` is the signed-in shell (sidebar, guards); `/clock`, `/lesson`, `/intro`, `/placement` sit outside it on purpose.
- **`src/lib/store.tsx`** — the typed React context that owns auth, progress, XP/streak, spaced repetition, plans, prefs and cloud sync. Everything else reads it through `useVocab()`.
- **`src/lib/progress.ts`** — where the learner stands on the road; localStorage answers instantly, Supabase (`road_progress`) keeps it safe and follows the account.
- **`src/lib/i18n*`** — UI strings keyed by their English text, per-module dictionaries merged into one.
- **`src/components`** — shell, guards, lesson exercises, the modules (`study/`, `speaking/`, `write/`, `radio/`, `listening/`, `mock/`, `articles/`, `chat/`).
- **`supabase/schema.sql`** — tables, RLS policies and RPCs (`profiles`, `user_state`, `road_progress`, mocks, messages, `prt_stats`, `mark_email_verified`…). Storage buckets hold word audio, radio art and the release bundles.
- **`data/words.json`** — the vocabulary dataset.

Secrets never live in this repo. The browser only holds the Supabase publishable key (`NEXT_PUBLIC_*`); AI keys stay in Supabase edge functions.

## Run locally

```bash
npm install
cp .env.local.example .env.local     # NEXT_PUBLIC_SUPABASE_URL / _ANON_KEY
npm run dev                          # http://localhost:3000
npm run typecheck && npm run build   # what CI would do
```

## Deploy

Production runs on Vercel. `setup.sh` is the install step: it downloads the release bundle (`build/fn-bundle.tar.gz` in Supabase Storage), unpacks it, checks a few invariants (archived modules still sealed, no preview hacks) and installs. A release is: bump `package.json`, build, bundle, upload, deploy.

## House rules

- Monochrome: paper and ink. One yellow strip (email verification) is the only colour, on purpose.
- Never claim a feature that is not shipped; anything planned carries a date.
- Only content we own or that is out of copyright goes in.
- Numbers on the pitch deck are read from the database, never typed in.

See `CONVENTIONS.md` for code conventions.
