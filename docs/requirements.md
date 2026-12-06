# T1 — Requirements Baseline and Agile Plan

Project: personal website of **Yessirkep Ainiddin** (KBTU, SITE, Information Systems, 3rd year).
Baseline version: 1.0 · Date: 2026-12-03 · Written **before** any site code was generated.

## 1. Vision

A small, fast, trilingual (Kazakh / Russian / English) personal website that presents my education,
skills, projects, interests and plans honestly, works on phones and desktops, and is hosted for free on
InfinityFree over HTTPS.

## 2. Target audience and user goals

| Audience | What they want |
|---|---|
| Course teacher / teaching assistants | Check the required content, the three languages and the engineering evidence |
| Potential employers and project partners | Understand quickly who I am, what I can build, and how to reach me |
| Students and math pupils | See my background, contact me about lessons or projects |
| Kazakh-, Russian- and English-speaking visitors | Read the whole site in their own language |

## 3. Scope

**In scope:** 6 public pages (Home, Education, Projects, Life, Plans, Contact) + a 404 page; language
switcher on every page; contact form that opens the visitor's own email client; privacy statement;
responsive layout; light animations; automated consistency checks.

**Exclusions (out of scope):** authentication and private areas; any backend database; blog / CMS;
analytics, cookies or tracking; names of other people, or their photos without consent; grades, phone number, home address,
documents or ID numbers; source code or details of confidential hackathon projects.

## 4. Constraints

- Hosting: InfinityFree free plan + free subdomain, HTTPS. Nothing may be purchased.
- Free plan limits: PHP `mail()` is not usable for outgoing mail → the contact form must work without a server.
- Deadline: 2026-12-06 23:59:59. Individual work; every claim on the site must be true.
- Plain HTML5, CSS3, vanilla JavaScript (no build step) so the release is a simple upload of `public/`.

## 5. Risks

| ID | Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|---|
| R-01 | Oversharing personal data | Medium | High | Privacy classification table (T2), review before every deploy |
| R-02 | AI-generated text invents facts | High | High | Only facts given by me; every page reviewed against my answers |
| R-03 | Poor Kazakh/Russian translation | Medium | Medium | I review all three JSON files myself; automated key-parity check |
| R-04 | InfinityFree outage or slow DNS for a new subdomain | Medium | High | Deploy early (Dec 4), keep source backup on GitHub, record limitations |
| R-05 | JavaScript fails → page not translated | Low | Medium | English text is present in HTML; site stays usable without JS |
| R-06 | Deadline pressure | High | High | Prioritised backlog, two short iterations |

## 6. Functional requirements

| ID | Requirement | Priority |
|---|---|---|
| FR-01 | The Home page shows my name, study programme, a short introduction and links to all sections. | Must |
| FR-02 | Every page has a language switcher (ҚАЗ / РУС / ENG) that translates the current page without leaving it. | Must |
| FR-03 | The chosen language is kept when navigating between pages and after reload (URL `?lang=` + local storage). | Must |
| FR-04 | The Education page presents KBTU (SITE, Information Systems, 3rd year) and both previous schools. | Must |
| FR-05 | The Education page lists completed school/university subjects with an accurate one-line description each (no grades). | Must |
| FR-06 | The Projects page describes the KeyFive WMS project with a link to its public repository, the personal finance tracker, and hackathon participation without confidential details. | Must |
| FR-07 | The Life page presents hobbies, achievements and extracurricular activities (business, table tennis). | Must |
| FR-08 | The Plans page presents my future study and career plans. | Must |
| FR-09 | The Contact page lists professional links and a contact form; the form validates input and opens the visitor's email client with a prefilled message. | Must |
| FR-10 | Validation messages of the form appear in the current language next to the invalid field. | Must |
| FR-11 | A short privacy statement is reachable from every page (footer link to Contact#privacy). | Must |
| FR-12 | On narrow screens the navigation collapses into a menu button that opens and closes the menu. | Must |
| FR-13 | A custom 404 page in three languages leads the visitor back to the Home page. | Should |

## 7. Non-functional requirements

| ID | Category | Requirement (measurable) |
|---|---|---|
| NFR-01 | Responsiveness | Pages render without horizontal scrolling from 320 px to 1920 px width; bento grid switches 4 → 2 → 1 columns. |
| NFR-02 | Usability | Every main page is reachable in one click from any page; language change takes one click. |
| NFR-03 | Accessibility | WCAG 2.1 AA target: landmarks, skip link, visible focus, keyboard-only operation, alt text on informative images, text contrast ≥ 4.5:1 (≥ 3:1 for large text), `prefers-reduced-motion` respected. |
| NFR-04 | Privacy | No phone, address, grades, documents or ID numbers; no cookies, analytics or trackers; form data is never sent to or stored on a server. |
| NFR-05 | Security | HTTPS enforced by `.htaccess` redirect; security headers (CSP, X-Content-Type-Options, Referrer-Policy, frame-ancestors); no secrets in the repository; translated text inserted with `textContent` only; external links use `rel="noopener noreferrer"`. |
| NFR-06 | Performance | No frameworks; each page's own HTML+CSS+JS+JSON ≤ 100 KB (fonts excluded); Lighthouse mobile Performance ≥ 90. |
| NFR-07 | Maintainability | All visible text lives in `assets/i18n/{kk,ru,en}.json`; one stylesheet with colour tokens; `npm test` checks key parity, missing keys, links and metadata. |
| NFR-08 | Compatibility | Works in current Chrome, Edge, Firefox and mobile Safari/Chrome. |
| NFR-09 | Internationalisation | UTF-8 everywhere; `<html lang>` matches the chosen language (`kk`, `ru`, `en`); Kazakh letters (ә ғ қ ң ө ұ ү һ і) render correctly on the deployed site. |

## 8. User stories and acceptance criteria

**US-01** — As an employer, I want to see who Ainiddin is at a glance, so that I can decide whether to read further.
- **AC-01** Given the Home page is opened on a desktop, When it loads, Then my name, programme, a one-line introduction and links to all sections are visible without scrolling.

**US-02** — As a Kazakh-speaking visitor, I want to switch the site to Kazakh, so that I can read it in my language.
- **AC-02** Given any main page in English, When I press “ҚАЗ”, Then all visible text, the page title and meta description change to Kazakh, `<html lang="kk">` is set and the URL contains `?lang=kk`.
- **AC-03** Given I selected Russian, When I open another page from the menu or reload, Then that page is shown in Russian.

**US-03** — As a teacher, I want to see my education and completed subjects, so that I can verify the required content.
- **AC-04** Given the Education page, When it is shown, Then KBTU / SITE / Information Systems / 3rd year, both previous schools and at least 5 subjects with descriptions are displayed, with no grades.

**US-04** — As a project partner, I want to see real projects, so that I can judge my skills.
- **AC-05** Given the Projects page, When I activate the WMS repository link, Then GitHub opens in a new tab and the link has `rel="noopener noreferrer"`.
- **AC-06** Given the Projects page, When I read the hackathon card, Then Decentrathon 5.0 and 6.0 are named without links or confidential details.

**US-05** — As a mobile visitor, I want the site to fit my phone, so that I can read it comfortably.
- **AC-07** Given a 360 px wide screen, When I open any page, Then there is no horizontal scroll and the menu is behind a button that opens and closes it.

**US-06** — As a visitor, I want to send a message, so that I can contact Ainiddin without searching for his address.
- **AC-08** Given the contact form, When I submit with an empty name, an invalid email or a message shorter than 10 characters, Then an error in the current language appears next to each invalid field and focus moves to the first one.
- **AC-09** Given valid input, When I submit, Then my email client opens with the subject and message prefilled, and no request is sent to any server.

**US-07** — As a keyboard or screen-reader user, I want to navigate without a mouse, so that the site is accessible.
- **AC-10** Given keyboard-only use, When I press Tab from the top of a page, Then a “skip to content” link appears first and every interactive element shows a visible focus outline; informative images have alt text.

**US-08** — As a visitor who mistyped a URL, I want a helpful error page, so that I am not stuck.
- **AC-11** Given a non-existing URL on the site, When it opens, Then a translated 404 page with a link to Home is shown.

**US-09** — As the site owner, I want my private data protected, so that publishing the site is safe.
- **AC-12** Given any page, When it is inspected, Then no phone number, address, grades or documents appear, and the privacy statement is one click away.

## 9. Prioritised backlog

| # | Item | Covers | Priority | Iteration |
|---|---|---|---|---|
| 1 | Requirements, privacy review, design + UML | T1–T3 | Must | 1 |
| 2 | Page skeletons, bento layout, tokens | FR-01, NFR-01 | Must | 1 |
| 3 | i18n engine + kk/ru/en JSON | FR-02, FR-03, NFR-09 | Must | 1 |
| 4 | Education, Projects, Life, Plans content | FR-04–FR-08 | Must | 1 |
| 5 | Contact form with validation, privacy statement | FR-09–FR-11 | Must | 2 |
| 6 | Mobile menu, accessibility pass, reduced motion | FR-12, NFR-03 | Must | 2 |
| 7 | 404 page, `.htaccess` (HTTPS, headers) | FR-13, NFR-05 | Should | 2 |
| 8 | Automated checks, manual tests, agentic review fixes | T6, T7 | Must | 2 |
| 9 | Deploy to InfinityFree, launch evidence, reflection | T8 | Must | 2 |
| 10 | Extra language (e.g. Turkish) | — | Won't (this release) | — |

## 10. Iterations and supervision checkpoints

| Iteration | Dates | Goal |
|---|---|---|
| 1 | 2026-12-03 | Requirements, design, first working trilingual version (local) |
| 2 | 2026-12-04 – 12-06 | Contact form, accessibility, tests, agentic review, deployment, report |

| Checkpoint | Date | Feedback received | What changed |
|---|---|---|---|
| #01 Requirements | — | No supervision session was held for this checkpoint | Nothing changed from teacher feedback; self-review against the checkpoint list instead |
| #02 Design | — | No supervision session was held for this checkpoint | Nothing changed from teacher feedback; self-review against the checkpoint list instead |
| #03 Prototype | — | No supervision session was held for this checkpoint | Nothing changed from teacher feedback; self-review against the checkpoint list instead |
| #04 Quality | — | No supervision session was held for this checkpoint | Nothing changed from teacher feedback; self-review against the checkpoint list instead |
| #05 Launch | — | No supervision session was held for this checkpoint | Nothing changed from teacher feedback; self-review against the checkpoint list instead |
