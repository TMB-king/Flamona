# Flamona Next — module port conventions (READ FIRST)

You are porting one legacy Flamona module (a huge standalone .html page in `/root/flamona/`)
into this Next.js 15 App Router + TypeScript (strict) + Tailwind app at `/root/flamona/flamona-next/`.

## Hard rules
- Write ONLY inside your assigned directories: `src/app/(app)/<module>/**` and `src/components/<module>/**`
  (plus, if truly needed, a new file under `src/lib/<module>.ts`). NEVER edit shared files
  (layout.tsx, AppShell.tsx, store.tsx, globals.css, Icons.tsx, edge.ts, package.json, tsconfig, tailwind config).
  If you need a new icon, define it locally in your own component file using the same SVG style
  (viewBox 24, stroke currentColor, strokeWidth 1.7).
- TypeScript strict must pass. No `any` leaks in exported APIs (internal `any` is tolerated where the
  server payload is loose, but type what you can).
- NO new npm dependencies unless absolutely unavoidable (e.g. ElevenLabs client for speaking). If you
  need one, add it to `package.json` dependencies with a caret version AND note it at the top of your
  page file in a comment. Prefer runtime `import()` from a pinned CDN only if the official package
  cannot work.
- Pages are client components: start with `"use client"`.
- Do NOT render Nav / Footer / Guard / sidebars — the `(app)/layout.tsx` already wraps every page in
  the unified AppShell sidebar + auth guard. Your page returns `<main>` content only.
- Layout inside the shell: wrap page content in `<main className="wrap py-8 lg:py-10">…</main>`
  (`.wrap` = centered max-width container). Full-bleed experiences (the chat, the call screen) may use
  `<main className="h-[calc(100vh-0px)] …">` style layouts instead — keep them inside the content area,
  never fixed over the sidebar (sidebar is z-40; do not exceed z-30 for your UI, modals may use z-50 but
  must sit `lg:left-[--shell-pad]`... simplest: give modals `position:fixed inset-0 z-50` — acceptable).

## Design system (monochrome — "ink on paper"; NO colours)
Tokens (CSS vars, also Tailwind colors): `paper, paper-2, paper-3, surface, line, line-strong, ink, ink-2, ink-3, ink-4, inv, good, bad`.
Fonts: `font-display` (Fraunces, headings), `font-sans` (Inter), `font-mono` (JetBrains Mono, labels).
Ready classes from globals.css: `.wrap .eyebrow .label .btn .btn-primary .btn-ghost .btn-sm .btn-lg .card .card-hover .pill .chip .hr .meter .speak`.
Patterns to copy (open `src/app/(app)/dashboard/page.tsx` and `src/app/(app)/study/page.tsx` for reference):
- Page header:
  `<div className="eyebrow"><span className="rule" />Practice</div>`
  `<h1 className="mt-3 font-display text-[clamp(30px,4.5vw,46px)] font-semibold tracking-tightest leading-none">Listening</h1>`
- Cards: `<div className="card p-6">`, stat labels via `.label`, big numbers via `font-display text-[34px] font-semibold`.
- Buttons: `.btn .btn-primary` / `.btn-ghost`; small: add `.btn-sm`.
- Progress: `<div className="meter"><i style={{width: pct+"%"}}/></div>`.
- Only `--good` / `--bad` for right/wrong feedback. Everything else stays monochrome.
- Dark mode is automatic via tokens — never hardcode hex colours.

## Data / backend (same Supabase project as legacy — keep contracts IDENTICAL)
- `import { supabase } from "@/lib/supabase/client"` — the shared browser client (auth session lives here).
- `import { invokeEdge, edgeFetch, readSse, authToken } from "@/lib/edge"`:
  - `invokeEdge(name, body)` → `{ data, error }` — use for every edge function the legacy page calls
    (it attaches the user's JWT exactly like legacy `sb.functions.invoke(..., {headers:{Authorization}})`).
  - `edgeFetch(name, body, signal?)` → raw `Response` — for streaming endpoints (flamona_chat SSE).
  - `readSse(res, onData)` — helper that walks `data:` lines.
- The user + XP/streak/etc: `import { useVocab } from "@/lib/store"` →
  `{ user, state, addXp, isOwner, isPro, access, level }` etc. Award XP where legacy did.
- Read the legacy page's inline JS carefully to find: edge function names, action names, request/response
  shapes, localStorage keys (KEEP the same keys so users don't lose progress), and XP rules.
- Legacy helper library `/root/flamona/vw.js` + `/root/flamona/vw-extra.js` contains shared helpers
  (e.g. `VW.mockSave/mockList/mockGet/mockDelete/mockRecordingUrl`, quota helpers). Port the ones your
  module needs into `src/lib/<module>.ts` as typed functions using `supabase()` / `invokeEdge`.
- Supabase env vars are `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` (already configured).

## Quality bar
- The module must be feature-complete vs legacy unless a feature is impossible here; if you must cut
  something, leave a `// TODO(port):` comment explaining what and why.
- Loading, empty and error states for every fetch. Never an unstyled white screen.
- Mobile-first responsive; test layouts mentally at 360px and 1440px.
- English UI text, same tone as legacy.
- When done, write a short `PORT_NOTES.md` inside your module's app directory: what works, what was cut,
  which edge functions are used, any new deps.
