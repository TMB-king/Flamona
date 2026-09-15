# Flamona AI chat — port notes

Route: `/chat` (full-height chat layout inside the app shell — history panel · transcript · pinned composer).
Source of truth: legacy `flamona.html` (+ `vw.js` planner/chat helpers, `goals.js` goal metadata, `flamona_chat` and `gemini_token` edge functions).

## What works (parity with legacy)

- **Streaming chat** against the `flamona_chat` edge function via `edgeFetch` + `readSse`
  (`{ messages, stream: true, model, project? }` → Anthropic SSE passthrough). The smooth
  typewriter reveal, the blinking cursor and the three-dot "thinking" state are ported.
- **Three model tiers** — Flamona Fast (`claude-sonnet-5`), Wise (`claude-opus-4-8`),
  Genius (`claude-fable-5`). Choice persists under the same localStorage key `flamona_model`.
- **Monthly token quota** — rpc `ai_token_balance` feeds the model menu (`N tokens left` /
  "Out of tokens" + locked tier, refreshed on open and after every reply); a 402 `no_tokens`
  from the edge function renders the same exhausted-state message as legacy. Owner is never locked.
- **Image attachments (vision)** — up to 4 images, ≤5MB each, via button or paste; sent as
  Anthropic `{type:'image', source:{type:'base64', media_type, data}}` blocks, previewed as chips
  and inside the sent bubble.
- **Conversation history** — same storage as legacy: cloud-only, table `flamona_chats`, one JSONB
  doc per user `{ chats, projects, curId }`, upsert `onConflict: user_id`, debounced ~900ms,
  images stripped before save, `saved*` card flags persisted. New chat / open / rename / delete /
  search, title from the first message (40 chars).
- **Markdown rendering** — a small safe markdown→React renderer (no `dangerouslySetInnerHTML`,
  no deps): fenced code, GitHub tables (scroll inside the bubble), headings, hr, bullet/numbered
  lists, inline code, bold, italic, and http(s) links (links are new vs legacy, per spec).
- **Proposal cards** — fenced `flamona-todos` / `flamona-plan` / `flamona-target` / `flamona-health`
  blocks are stripped from the prose and drawn as cards; while streaming an open block shows the
  "Creating…" shimmer. Save writes exactly where legacy wrote:
  - to-dos → insert into `todos` (`source:'ai'`, validated due_date/priority) — `VW.todos.add` contract;
  - study plan → archive the active row then insert into `study_plans` — `VW.studyPlan.create` contract;
  - target → recomputed diff, then rpc `onboarding_save` / `goal_targets_set` (goal metadata ported from `goals.js`);
  - health → recomputed diff, then upsert `health_targets` (built-ins clamped, custom add/remove, 12-cap).
  Saved state survives reloads/devices (persisted on the message in the DB doc).
- **Cut-off answers** — `message_delta.stop_reason === 'max_tokens'` and unterminated fenced
  blocks are detected; the "Continue the answer" card streams the remainder into the *same*
  message with the legacy throwaway continuation instruction (never stored, never shown).
- **Access gate** — rpc `speaking_quota`: owner or `flamona_ai` flag; otherwise the
  "not enabled for your account" screen. (Fails open on rpc errors — the edge function enforces.)
- **Slash picker** — typing `/` opens the book → unit picker (from `src/lib/data.ts` BOOKS) and
  attaches the unit's word list as a context chip, prefixed to the sent message like legacy.
- **Deep links** — `?q=todo` / `?q=plan` prefill the same Uzbek planner prompts, then clean the URL.
- Copy-answer button with "Copied" toast, per-message hover actions, mobile history drawer,
  empty/loading/error states, dark mode via tokens, monochrome design system throughout.

## Cut / stubbed (all marked `TODO(port)` in code)

- **Voice (the two `gemini_token` calls)** — legacy called `gemini_token` with
  `{mode:'classroom'}` twice: to mint short-lived Gemini Live ephemeral tokens for
  (1) read-aloud TTS of an answer (already disabled in the legacy UI) and (2) the streaming
  dictation mic in the composer. Both require the `@google/genai` browser SDK loaded at runtime
  from a CDN plus Web Audio plumbing; the mic button is omitted for now. A typed
  `geminiToken()` helper is ready in `src/lib/chat.ts`.
- **Project pages** (Claude-style instructions + knowledge + icon picker). The `projects` array in
  the DB doc is preserved verbatim on every save, chats keep their `projectId`, and a chat that
  belongs to a project still sends the project's instructions/knowledge with every message —
  only the project management UI (create/rename/knowledge editing) is not ported.
- "Move chat to project" (needs the project UI above).

## Edge functions / RPCs / tables used

- edge: `flamona_chat` (streaming; also metering + 402 quota). `gemini_token` stubbed.
- rpc: `ai_token_balance`, `speaking_quota`, `onboarding_get`, `onboarding_save`, `goal_targets_set`.
- tables: `flamona_chats`, `todos`, `study_plans`, `health_targets`.

## Files

- `src/app/(app)/chat/page.tsx` — page (state, streaming, persistence, composer, gate).
- `src/components/chat/Markdown.tsx` — safe markdown→React renderer.
- `src/components/chat/ProposalCards.tsx` — todos/plan/target/health + creating/cut cards.
- `src/components/chat/ModelPicker.tsx` — tier menu with token balances.
- chat history now lives in the module sidebar (`src/components/ModuleSide.tsx` sections); search + rename/delete moved to the chat top bar.
- `src/components/chat/Modal.tsx` — in-app confirm/prompt.
- `src/lib/chat.ts` — all backend contracts + proposal diff logic (typed).

## New dependencies

None.

## Known caveats

- The proposal cards link to `/planning` and `/health`; those legacy modules are not in this
  app yet — the links will 404 until their ports land (kept so the URLs match the legacy IA).
- XP: legacy chat awarded no XP; none awarded here either.
