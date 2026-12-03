# Exchange 02 — Implementation, testing and debugging (same agent turn as Prompt 2)

- **Tool:** Claude Code (CLI, Windows) · **Model:** Claude Opus 5.5 · **Date:** 2026-12-03
- **Prompt:** Prompt 2 of Exchange 01 (answers + design system) and, mid-turn:
  > если что скажи примерно какие фотографий нужны типа в школе в универе там где работаю и тд

## What the agent produced (first usable output = commit `f81c4ce`)

1. Requirements, privacy review, design, UML **before** code (commit `4c1f9ef`).
2. Static site: 6 pages + 404, `i18n.js` language engine, kk/ru/en JSON, bento CSS from my design system,
   doodle SVGs, contact form with `mailto:`, `.htaccess` with HTTPS + CSP.
3. `tests/check.mjs` (163 checks) and `tests/e2e.py` (19 Playwright tests) — all passing.

## Problems found during the turn and how they were fixed (debugging)

| Problem | Found by | Fix |
|---|---|---|
| Privacy text claimed “no cookies”, but InfinityFree sets an anti-bot cookie | agent's hosting knowledge | text corrected in 3 languages |
| Headings broke mid-word, doodle covered text, invisible pink-on-pink doodle, empty blue cards | agent read its own screenshots | CSS sizes, layout spans, card colours |
| e2e: deliberate 404 counted as console error; `inner_text` returns CSS-uppercased text | failing tests | test fixed, not the site |
| e2e checker trusted? | mutation test (4 deliberate bugs → 4 failures) | — |

## Student evaluation

*(to be filled in by the student: verify texts in all three languages, check that every fact is true,
note what you changed yourself)*
