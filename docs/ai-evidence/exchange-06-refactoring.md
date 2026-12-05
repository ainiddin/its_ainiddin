# Exchange 06 — Refactoring the JavaScript

- **Tool:** Claude Code (CLI, Windows) · **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
- **Date:** 2026-12-05
- **Phase:** Refactoring
- **Context given to the agent (context engineering):** the four files, `docs/requirements.md`, `AGENTS.md`
  rules, and explicit constraints (no behaviour change, all 3 languages, tests before and after).

## Prompt (exact)

> Сделай рефакторинг JavaScript в public/assets/js/ (i18n.js, main.js, contact.js, boot.js). Контекст: требования в docs/requirements.md, правила кода в AGENTS.md (чистый ES-модули, без фреймворков, только textContent). Ограничения: поведение сайта не должно измениться, все 3 языка остаются, npm test и python tests/e2e.py должны проходить до и после. Покажи, что именно изменил и почему, и зафиксируй в отдельном коммите

## Response (summary — complete text in `03_AI_Evidence.pdf`)

Baseline first: `npm test` 163/163, `e2e` 19/19. Then, in commit `2980d43`:

| File | Change | Reason |
|---|---|---|
| `i18n.js` | `apply()` split into `translateText`, `translateAttributes`, `translateMeta`, `markCurrentLanguage` | one function did four jobs |
| `i18n.js` | `detectLanguage()` = first supported of [URL, storage, browser] | three copied `if`s; priority now visible in one place |
| `i18n.js` | `reveal()` helper | loading-class removal was duplicated |
| `i18n.js` | removed `currentLanguage()` and `current`; `SUPPORTED` not exported | dead code (no callers) |
| `contact.js` | `FIELDS` list used by read / render / validate | field list was written three times |
| `contact.js` | `RULES` table, keys built as `form.error.<field>.<problem>` | three near-identical if/else blocks |
| `contact.js` | `SUMMARY` constant, `showEmailAddress()` | repeated string; unrelated job inside the form setup |
| `boot.js` | comment only | classic script cannot import the module |
| `main.js` | unchanged | already one small function per job |

## Verification

- After: `npm test` 163/163, `e2e` 19/19 locally and on https://ainiddin.freedev.app.
- Old vs. new `validate()` compared on **432 input combinations → 0 differences**, including the order of
  error keys (it decides which field gets focus).
- Not changed because it would change behaviour: `boot.js` accepted any `?lang=` value → reported and fixed
  later as review finding 7 (Exchange 07).

## Student evaluation

Useful: the refactoring was measured, not just described — same tests before and after, and a 432-case
comparison of the old and new validation, including the order of errors. It also reported a behaviour issue
(`?lang=` in `boot.js`) instead of silently changing behaviour. Weak: the gain is modest because the code
was already small; `boot.js` still duplicates the language rule because it cannot import a module.
Verified: 163/163, 19/19 locally and live.
