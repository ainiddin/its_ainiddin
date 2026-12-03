# Yessirkep Ainiddin — personal website

Trilingual (Қазақша / Русский / English) personal website — KBTU, Software Engineering, **TSIS #01**.
Static HTML + CSS + vanilla JavaScript, hosted for free on InfinityFree over HTTPS.

- **Live:** https://_your-subdomain_.freedev.app *(filled in after deployment)*
- **Design system:** “Vibrant Bento & Soft Neo-Brutalism” (`docs/design.md` §5)

## Pages

Home · Education · Projects · Life · Plans · Contact (+ privacy statement) · 404.
Every page has the language switcher ҚАЗ / РУС / ENG; the choice is kept in the URL (`?lang=`) and in
`localStorage`.

## Repository

```
public/                 release → InfinityFree htdocs/
  *.html                page structure with data-i18n keys (English fallback)
  .htaccess             HTTPS redirect, 404, security headers, caching
  assets/i18n/*.json    all texts: kk.json, ru.json, en.json
  assets/js/            boot.js, i18n.js, main.js, contact.js
  assets/css/style.css  tokens + bento grid
  assets/img/           favicon + doodle SVGs (own work)
  assets/fonts/         Inter (SIL OFL 1.1)
tests/check.mjs         static checks (npm test)
tests/e2e.py            browser tests (Playwright + Chrome)
docs/                   requirements, privacy/ethics, design, UML, testing, AI evidence, reflection
AGENTS.md               instructions for AI coding agents
```

## Commands

| Command | What it does |
|---|---|
| `npm test` | Static checks: same keys in all 3 languages, no untranslated values, links/assets exist, metadata, alt text, safe external links, no inline scripts, no phone numbers |
| `npm run serve` | Local server on http://localhost:8080 |
| `python tests/e2e.py` | Browser tests T-01…T-15 against the local server (needs `pip install playwright` and Google Chrome); saves screenshots to `docs/evidence/screenshots/` |
| `python tests/e2e.py https://<subdomain>.freedev.app` | Same tests against the deployed site |

No build step: what is in `public/` is exactly what is deployed.

## Deploy (InfinityFree)

1. InfinityFree → Create Account → choose a free subdomain (e.g. `ainiddin.freedev.app`).
2. SSL Certificates → issue the free certificate for the subdomain and wait until it is active.
3. File Manager → open `htdocs/` → delete the default `index2.html` → upload **the contents** of `public/`
   (including the hidden `.htaccess`).
4. Open `https://<subdomain>` and run `python tests/e2e.py https://<subdomain>`.

## Adding or changing text

1. Add/change the key in **all three** `public/assets/i18n/*.json` files.
2. Put `data-i18n="the.key"` (or `data-i18n-attr="aria-label:the.key"`) on the element, with the English text inline.
3. `npm test`.

## Licences

Code: MIT (`LICENSE`). Personal texts: © Yessirkep Ainiddin. Font: Inter, SIL OFL 1.1
(`public/assets/fonts/LICENSE-Inter.txt`). Illustrations: own work. No third-party JS/CSS libraries are shipped.
