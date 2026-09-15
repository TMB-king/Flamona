# Speaking — port notes

Ported from legacy `speaking.html` (207KB) + `mock-questions.js` + `mock-report.html`.

## Routes
- `/speaking` — the call screen (SpeakingScreen): free conversation with Flamona (Gemini Live voice),
  IELTS mock mode (Part 1 / Part 1–2 / full), coach mode (`?coach=<mockId>`), video discussion
  (`?discuss=<videoId>` from Listening).
- `/speaking/report/[id]` — full mock report (bands per criterion, mistakes, vocab notes, next steps,
  recording playback/download/delete), replacing legacy `mock-report.html`.

## Backend (identical contracts)
- RPCs: `speaking_quota`, `speaking_log`, `mock_quota`, `mock_start`, `mock_finish`,
  `mock_set_recording`, `mock_delete_recording`, `get_project_prompt`.
- Edge functions: `gemini_token` (ephemeral Live token), `mock_feedback` (Claude grading),
  `listening_api` (discuss flow).
- Storage bucket: `mock-recordings` (3-day retention, `<uid>/<mockId>.webm`).

## New dependency
- `@google/genai` ^2.0.0 (dynamically imported; page degrades gracefully to a
  "voice engine unavailable" state if it cannot load). The legacy ElevenLabs agent id was frozen/unused —
  only the Gemini Live engine is ported.

## Cuts
- See inline `TODO(port)` comments in components.
