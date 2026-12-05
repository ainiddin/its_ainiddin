# Exchange 07 — Agentic code review

- **Tool:** Claude Code (CLI, Windows) · **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
- **Date:** 2026-12-05
- **Phase:** Review
- **Context given to the agent:** `docs/requirements.md`, `AGENTS.md` (repository map), `docs/privacy-ethics.md`.

## Prompts (exact)

> Проведи ревью кода сайта по требованиям (docs/requirements.md), безопасности, доступности и поддерживаемости. Карта репозитория в AGENTS.md, правила приватности в docs/privacy-ethics.md. Дай список находок с файлом и строкой. Ничего не меняй сам — я решу, какие находки принять, какие исправить по-своему и какие отклонить

> 1, 2, 3, 4, 6 — принять

> реши сам остальные

## Findings and decisions

Each finding was verified before reporting (live experiment, contrast calculation or exact line).
I accepted 1, 2, 3, 4 and 6. While fixing 3 the agent found its own suggestion did not work and offered two
alternatives; the choice for 3 and the decisions for 5, 7, 8 and 9 I delegated to the agent and accepted its
reasoning below.

| # | Finding (file:line) | Evidence | Decision | Result / reason |
|---|---|---|---|---|
| 1 | If `main.js` fails, all cards are invisible and the mobile menu is unreachable (`boot.js:8`, `style.css:415, 453`) | Live site with `main.js` blocked: card `opacity 0`, menu hidden at 360 px, toggle dead | **Accepted** | `boot.js` drops the `js` class after 2 s unless `main.js` marked `js-ready`; toggle shown only with JS. Re-test: cards visible, menu open |
| 2 | 5 section `aria-label`s not translated (`contact/education/index/plans/projects.html:58/68`) | grep; screen readers read English on kk/ru pages | **Accepted** | Keys added in 3 languages; new `check.mjs` rule caught exactly these 5 before the fix, 170/170 after |
| 3 | Small labels on blue cards 3.44:1 (< 4.5:1) (`style.css:266`, blue cards) | Contrast calculation | **Corrected** | Agent's first suggestion (remove opacity) was **wrong**: white on `#2575FC` is still 4.18:1, and no palette colour reaches 4.5:1. Fixed instead by darkening `--blue` 6% to `#236EED` + no opacity on blue-card labels → 4.64:1 measured in Chrome |
| 4 | JS/CSS cached 7 days without versioned URLs (`.htaccess:37–38`) | Release just deployed would mix new HTML with stale JS | **Accepted (corrected method)** | `?v=` suggestion would not reach ES module imports, so HTML/CSS/JS/JSON now revalidate on every visit (cheap 304) |
| 5 | NFR-06 Lighthouse never run (`testing.md:48`) | Empty T-20 row | **Accepted** | Live mobile audit: Performance 98, Accessibility 100, Best practices 100, SEO 91 |
| 6 | Footer “Source code” links to the profile, not the repo (7 pages) | grep | **Accepted** | Points to `github.com/ainiddin/its_ainiddin` |
| 7 | `boot.js` accepts any `?lang=` → short English flash (`boot.js:12`) | Found during refactoring | **Accepted** | Same supported-language order as `i18n.js`; verified `?lang=xx` + stored `ru` hides the page while loading |
| 8 | Form errors may be announced twice (`aria-live` on fields + `role="status"`) (`contact.html:75–88`) | Reasoning only, not tested with a real screen reader | **Rejected** | Unverified; per-field live regions also announce when an error disappears while typing. Removing working feedback without a screen-reader test is riskier than keeping it |
| 9 | Email address contains digits that may be a birth date (`contact.js:6`) | Already noted in `privacy-ethics.md:68` | **Rejected** | It is the contact address I chose for the site; changing a personal address is an owner decision, not a code fix. Risk stays documented |

Totals: accepted 6 (1, 2, 4, 5, 6, 7), corrected 1 (3; 4 also changed method), rejected 2 (8, 9).

## Verification after the fixes (commit `e141083`)

`npm test` 170/170 · `e2e` 19/19 locally and on the live site (`docs/evidence/e2e-live-2026-12-05.txt`) ·
Lighthouse report in `docs/evidence/lighthouse/`.

## Student evaluation

Useful: findings came with evidence (live experiment for #1, contrast numbers for #3), and the new
`check.mjs` rule prevents #2 from coming back. Wrong: the agent's first fix for #3 (remove opacity) would
not have passed WCAG, and its `?v=` idea for #4 would not reach ES-module imports — both caught by
re-measuring before committing, so I record #3 as a corrected suggestion. I rejected #8 (not tested with a
real screen reader) and #9 (my chosen contact address). I delegated part of the decisions to the agent;
I reviewed its reasons and agree with them. Verified: 170/170, 19/19 live, Lighthouse 98/100/100/91.
