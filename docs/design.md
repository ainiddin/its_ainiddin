# T3 — Software Design

## 1. Sitemap

```mermaid
flowchart TD
    H[Home<br/>index.html] --> E[Education<br/>education.html]
    H --> P[Projects<br/>projects.html]
    H --> L[Life<br/>life.html]
    H --> F[Plans<br/>plans.html]
    H --> C[Contact + Privacy<br/>contact.html]
    C --> PR[#privacy section]
    X[Any unknown URL] --> N[404.html] --> H
```

Every page has the same header (logo → Home, 6 menu links, language switcher ҚАЗ/РУС/ENG) and the same
footer (privacy link, GitHub link, year). Source: `docs/diagrams/sitemap.mmd`.

## 2. Low-fidelity wireframes

### Desktop (≥ 1024 px) — Home, 4-column bento grid

```
+--------------------------------------------------------------------------+
| AY.  Home Education Projects Life Plans Contact        [ҚАЗ][РУС][ENG]   |
+--------------------------------------------------------------------------+
| +-------------------------------------+ +----------------+ +-----------+ |
| | HI, I'M AINIDDIN            (navy)  | | KBTU · SITE    | | doodle    | |
| | Information Systems, 3rd year       | | (blue)         | | (pink)    | |
| | short intro ...      [CONTACT ME]   | +----------------+ +-----------+ |
| +-------------------------------------+ +----------------------------+   |
| +----------------+ +----------------+ | MATH TUTOR · BUSINESS (lime) |   |
| | EDUCATION ->   | | PROJECTS ->    | +----------------------------+   |
| +----------------+ +----------------+ +--------------+ +-------------+ |
| | LIFE ->        | | PLANS ->       | | quick facts  | | CONTACT ->  | |
+--------------------------------------------------------------------------+
| Privacy · GitHub · © 2026                                                 |
+--------------------------------------------------------------------------+
```

### Mobile (≤ 640 px) — one column, collapsible menu

```
+---------------------------+
| AY.     [ҚАЗ|РУС|ENG] [≡] |
+---------------------------+
| HI, I'M AINIDDIN   (navy) |
| intro ...                 |
| [CONTACT ME]              |
+---------------------------+
| KBTU · SITE        (blue) |
+---------------------------+
| doodle             (pink) |
+---------------------------+
| EDUCATION ->              |
+---------------------------+
| PROJECTS ->               |
+---------------------------+
| ...                       |
+---------------------------+
| footer                    |
+---------------------------+
```

Inner pages use the same grid: a wide navy title card, then content cards (2 columns on tablets,
1 column on phones). Contact page: links card + form card + privacy card.

## 3. Architecture

Static multi-page site, no build step, no server code:

```
public/                    ← uploaded to InfinityFree htdocs/
├── index.html, education.html, projects.html, life.html, plans.html, contact.html, 404.html
├── .htaccess              ← HTTPS redirect, 404 page, security headers, caching
└── assets/
    ├── css/style.css      ← design tokens + bento grid + components
    ├── js/i18n.js         ← language detection, loading, applying (ES module)
    ├── js/main.js         ← entry: starts i18n, mobile menu, reveal animation
    ├── js/contact.js      ← contact form validation + mailto
    ├── i18n/{kk,ru,en}.json  ← all visible text
    └── img/*.svg          ← favicon and doodles
```

- **Page structure:** each HTML file contains only semantic structure (`header`, `nav`, `main`, `section`,
  `article`, `footer`) and `data-i18n="key"` attributes. English text is written in the HTML as a fallback.
- **Navigation:** a plain `<nav>` with real `<a href>` links, `aria-current="page"` on the active link. Below
  768 px a `<button aria-expanded>` shows and hides the menu.
- **Language switching mechanism** (see `diagrams/sequence-language-switch.mmd`):
  1. `i18n.js` picks the language: `?lang=` in the URL → `localStorage` → browser language → `en`.
  2. It fetches `assets/i18n/<lang>.json` and writes each value with `textContent` (never `innerHTML`)
     into elements with `data-i18n`; `data-i18n-attr="aria-label:key;placeholder:key"` fills attributes.
  3. It sets `<html lang>`, `document.title`, `<meta name="description">`, marks the active switcher
     button with `aria-pressed`, adds `?lang=` to all internal links (so the visitor never loses the
     language) and updates the URL with `history.replaceState`.
  4. If loading fails, the English HTML stays visible (graceful degradation).
- **Storage approach:** no database. Content = versioned JSON files in Git. The only browser storage is
  one `localStorage` key `lang` (wrapped in `try/catch`). The contact form stores nothing; it builds a
  `mailto:` link.

## 4. Design decisions and trade-offs

| # | Decision | Alternatives | Why | Trade-off |
|---|---|---|---|---|
| D-01 | Client-side translation from JSON (`data-i18n`) | Three copies of every page (`/kk/`, `/ru/`, `/en/`); PHP templates | One HTML per page → structure stays identical in all languages; content separated from presentation; no build step for InfinityFree | Search engines and no-JS visitors see English only; a short invisible moment while the JSON loads (hidden by `html.i18n-loading`, max 1.5 s) |
| D-02 | `mailto:` contact form instead of a server form | PHP `mail()`; third-party form service (Formspree) | InfinityFree free plan blocks `mail()`; third-party services would receive visitor data → privacy risk | The visitor needs an email client; the message is not delivered automatically. Telegram/LinkedIn are offered as alternatives |
| D-03 | Vanilla JS + one CSS file, no framework | Tailwind / Bootstrap / React | Tiny pages, fast on mobile, nothing to update, easy to explain line by line | More CSS written by hand; no component library |
| D-04 | No authentication | Login area with private photos | Optional in the brief; a cosmetic login earns nothing and adds risk; I do not need private content | No private section |

## 5. Visual design system — “Vibrant Bento & Soft Neo-Brutalism” (my specification, verbatim)

> ### 1. Сетка и геометрия (Bento Grid)
> - **Layout:** Модульная сетка (CSS Grid) из независимых карточек-блоков на сплошном светлом или темном фоне страницы.
> - **Скругления (Border Radius):** Крупные, выраженные скругления для всех карточек (`rounded-3xl` / `24px–32px`). Для кнопок-пилюль используй полное скругление (`rounded-full`).
> - **Отступы (Gaps):** Минимальные и равномерные зазоры между карточками (`gap-2` или `gap-3` / `8px–12px`), создающие эффект плотно упакованного ланч-бокса.
> - **Границы и тени:** Никаких теней (`box-shadow: none`) и никаких черных обводок (`border: none`). Разделение блоков происходит исключительно за счет контраста фоновых цветов.
>
> ### 2. Цветовая палитра (Color Tokens)
> - **Primary Dark (Deep Navy):** `#051329` · **Primary Blue (Electric Blue):** `#2575FC` · **Accent Lime:** `#D4E815` (строго для главных CTA-кнопок и точечных акцентов) · **Accent Pink:** `#FF2E7E` · **Neutral Light:** `#F8F9FA` / `#FFFFFF`
>
> ### 3. Типографика (Swiss Neo-Grotesque)
> - `Inter`, `Manrope`, `Helvetica Neue`; заголовки UPPERCASE, `tracking-tight`, `leading-none`, по левому/нижнему краю; основной текст контрастный по размеру, много «воздуха».
>
> ### 4. Графика и иллюстрации
> - Наивный диджитал-арт / doodle-style `<svg>` в цветах палитры (`#FF2E7E`, `#1A7F37`), с краю карточек с обрезкой (`overflow-hidden`).

**Accessibility adjustments to the palette** (measured contrast): white on the specified Blue `#2575FC`
is only 4.18:1, and the small uppercase labels on blue cards (with 85% opacity) were 3.44:1 — found in the
agentic review (Exchange 07, finding 3). The site therefore uses Blue darkened by 6% — `#236EED`, white
4.64:1 — so all text sizes pass WCAG AA. On Pink and Lime cards the text is Navy (5.2:1 and 13:1);
white on Navy = 18:1.

## 6. Reuse and licences

| Reused component | Use | Licence |
|---|---|---|
| Inter font (Google Fonts) | All text, Latin + Cyrillic + Cyrillic-ext (Kazakh letters) | SIL OFL 1.1 |
| Mermaid syntax (diagrams in docs only) | UML sources, rendered by GitHub | MIT (not shipped with the site) |

No JavaScript or CSS libraries are shipped. Project code: MIT licence (`LICENSE`).

## 7. UML

- Sequence diagram — language switching: `docs/diagrams/sequence-language-switch.mmd`
- Sequence diagram — contact form: `docs/diagrams/sequence-contact.mmd`
- Use-case diagram: `docs/diagrams/use-case.puml` (PlantUML)
- Component/class diagram — front-end modules: `docs/diagrams/components.mmd`
