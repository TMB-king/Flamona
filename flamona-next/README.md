# Flamona 2.0 — Next.js rebuild

A from-scratch rebuild of Flamona as a modern **Next.js 14 (App Router) + TypeScript + Tailwind + Supabase** application, with an **evolved, still-monochrome** visual identity. Same product, same real data and backend — rebuilt at a higher level of craft.

## See it first (no install)
Open **`preview.html`** in any browser. It's a self-contained mock of the new landing page with working **dark-mode** and **typeface** toggles — the fastest way to feel the design.

## Design evolution (modern, not colourful)
- **Strictly monochrome.** The palette has no hue — only warm *paper* (`#fbfaf7`) and near-black *ink* (`#16161a`), plus a refined gray ramp. Dark mode is a deep, soft ink. The only non-neutrals are quiet success/danger tones reserved for quiz feedback.
- **Typography, refreshed.** Display moves from Cormorant to **Fraunces** (an optical serif with more character at large sizes); text is **Inter**; labels use **JetBrains Mono**. Users can switch the global typeface live.
- **Texture & motion.** A subtle paper-grain overlay, a masked grid field behind the hero, scroll-reveal animations, count-up stats, and an expand/flip interaction model. All motion respects `prefers-reduced-motion`.
- **Token-driven.** Every colour, radius, shadow and font is a CSS variable mapped into Tailwind, so the whole system retints from one place.

## Tech & architecture
- **Next.js 14 App Router**, **React 18**, **TypeScript (strict)**, **Tailwind CSS**.
- **Supabase** for auth (email + password), Postgres (RLS-protected `profiles` & `user_state`), avatar storage, and secure leaderboard/device RPCs — the *same* backend contract as the original build.
- All product logic (XP & levels, daily streaks, Leitner spaced-repetition, bookmarks, 3-day trial / paywall, prefs, cloud sync) is ported into a typed React context: `src/lib/store.tsx`.
- The real **800-word dataset** (Book 5 & Book 6, EN/UZ definitions, examples, CEFR) lives in `data/words.json`, typed through `src/lib/data.ts`.

## Pages
`/` landing · `/auth` login+register · `/dashboard` · `/study` (reader + flashcards) · `/quiz` · `/review` (SRS) · `/library` · `/bookmarks` · `/achievements` · `/pricing` · `/profile` · `/admin` (owner-only).

## Run locally
```bash
npm install
cp .env.local.example .env.local   # already points at the original Supabase project
npm run dev                         # http://localhost:3000
```
Production: `npm run build && npm start`.

### Backend setup (only for a fresh Supabase project)
The included `.env.local.example` already targets the original Flamona Supabase project, so auth and data work out of the box. To stand up your own: create a project, paste your URL + anon key into `.env.local`, then run **`supabase/schema.sql`** in the Supabase SQL editor (it creates the tables, RLS policies, leaderboard/device RPCs, the signup trigger and the `avatars` bucket).

## Project structure
```
data/words.json          real 800-word dataset
src/app/                  all routes (App Router)
src/components/           Nav, Footer, WordCard, Speaker, Reveal, CountUp, Icons, Guard, Brand
src/lib/                  store.tsx (logic+auth), data.ts, types.ts, audio.ts, supabase/client.ts
supabase/schema.sql       Postgres schema + RLS + RPCs
preview.html             no-build visual preview
```

> Note: this project was authored in an environment without npm registry access, so `npm install`/`npm run build` were not run here. Imports, exports, the data schema and structure were verified statically; run `npm install && npm run build` locally to produce the production bundle.
