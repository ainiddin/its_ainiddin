# AGENTS.md — instructions for AI coding agents

## Scope
Trilingual (Kazakh `kk`, Russian `ru`, English `en`) static personal website of Yessirkep Ainiddin
(KBTU, SITE, Information Systems, 3rd year). Course: Software Engineering, TSIS #01.
Requirements: `docs/requirements.md` (FR-xx, NFR-xx, US-xx, AC-xx). Design: `docs/design.md`.
Privacy rules: `docs/privacy-ethics.md`.

## Repository map
- `public/` — the release; its contents are uploaded to InfinityFree `htdocs/`.
  - `*.html` — structure only, every visible string has `data-i18n="key"` (English fallback text inline).
  - `assets/i18n/{kk,ru,en}.json` — ALL visible text. Same keys in all three files.
  - `assets/js/i18n.js` (language engine), `main.js` (entry), `contact.js` (form).
  - `assets/css/style.css` — design tokens on `:root`, bento grid, components.
  - `.htaccess` — HTTPS redirect, 404, security headers.
- `tests/check.mjs` — automated consistency checks (no dependencies).
- `docs/` — report sources, UML (`docs/diagrams/*.mmd`, `*.puml`), AI evidence.

## Commands
- `npm test` — run `tests/check.mjs` (key parity, missing keys, links, assets, metadata, alt text).
- `npm run serve` — local server at http://localhost:8080 (`python -m http.server` in `public/`).

## Conventions
- Plain HTML5 + CSS + vanilla ES modules. No frameworks, no build step, no npm runtime dependencies.
- Insert translated text with `textContent` only. Never `innerHTML` with data.
- New text → add the key to all three JSON files in the same commit.
- Colours only via CSS custom properties (`--navy`, `--blue`, `--lime`, `--pink`, `--paper`, `--white`).
  No shadows, no borders on cards, radius 28px, pills `999px`.
- External links: `target="_blank" rel="noopener noreferrer"`.
- Respect `prefers-reduced-motion`.

## Content rules (hard)
- Never invent facts, achievements, numbers or skills. Only what is in `docs/ai-evidence/exchange-01-planning.md`.
- Never publish phone, address, grades, documents, ID numbers, personal academic/financial details, teammates' names,
  or details/links of hackathon projects.

## Acceptance
A change is done when `npm test` passes and the related AC in `docs/requirements.md` holds in
Chrome desktop and a 360 px mobile viewport in all three languages.
