# T6 — Testing, Security and Quality

## 1. Test environment

| Item | Local (iteration 1) | Deployed (iteration 2) |
|---|---|---|
| Date | 2026-12-03 | 2026-12-05 (https://ainiddin.freedev.app) |
| Server | `python -m http.server` (Python 3.14) | InfinityFree, Apache, HTTPS |
| Browser | Google Chrome (Playwright, headless) | Chrome desktop, phone browser of the tester |
| Viewports | 1280×800, 768, 360, 320 px | same + real phone |
| Commit | `f81c4ce` | *(final tag)* |

Automated suites:
- `npm test` → `tests/check.mjs`: **163 checks, 163 passed** (key parity, untranslated values, Kazakh letters,
  metadata, one `<h1>`, skip link, unique ids, alt text, safe external links, internal links/assets, anchors,
  no inline scripts/handlers (CSP), no phone numbers, no grades/scholarship, no placeholders, no `innerHTML`).
  The checker itself was verified by a mutation test: deleting a Kazakh key, leaving an English value,
  removing `rel` and breaking an image path produced exactly 4 failures.
- `python tests/e2e.py` → **19 browser tests, 19 passed** (log: `evidence/e2e-local-2026-12-03.txt`).
- `python tests/e2e.py https://ainiddin.freedev.app` → **19 browser tests, 19 passed** on the deployed site
  (log: `evidence/e2e-live-2026-12-05.txt`); after the photos (v1.1) **21/21** (log: `evidence/e2e-live-2026-12-06.txt`). Also checked on the live site: `http://` redirects to `https://`;
  CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy and Permissions-Policy headers are sent;
  project files such as `README.md` return 403.

## 2. Test cases

| ID | Area | Steps | Expected | Local | Deployed |
|---|---|---|---|---|---|
| T-01 | Navigation | Click each menu link from Home | Page opens, current link marked `aria-current` | Pass | |
| T-02 | Language switching | On Education press ҚАЗ | Text, title, meta, `lang="kk"`, `?lang=kk` | Pass | |
| T-03 | Language persistence | Choose RU, go to Projects, open Life without `?lang` | Both in Russian | Pass | |
| T-04 | Three languages | Open 6 pages × 3 languages | All load with correct `lang` | Pass | |
| T-05 | Encoding / Kazakh letters | Check `ә ғ қ ң ө ұ ү һ і` with Inter | Rendered with Inter, no boxes | Pass | |
| T-06 | Links | Inspect WMS link | `target=_blank`, `rel=noopener noreferrer` | Pass | |
| T-07 | Form validation | Submit empty name, bad email, short message (RU) | 3 Russian errors, focus on name, `aria-invalid` | Pass | |
| T-08 | Form + i18n | Switch to ҚАЗ with errors visible | Errors re-translated | Pass | |
| T-09 | Form success / privacy | Submit valid data | Status message, no HTTP request | Pass | |
| T-10 | Error handling | Open `/no-such-page.html` | HTTP 404, translated 404 page with Home link | Pass (status) | |
| T-11 | Accessibility (keyboard) | Press Tab once | Skip link focused with visible outline | Pass | |
| T-12 | Robustness | Watch console on all desktop tests | No errors | Pass | |
| T-13 | Responsive | 18 page/language combos at 360, 320, 768 px | No horizontal scroll | Pass | |
| T-14 | Mobile menu | Tap ≡, then Escape | Opens, `aria-expanded=true`, closes | Pass | |
| T-15 | No JavaScript | Disable JS | English content + visible menu; form submit disabled | Pass | |
| T-16 | Browser compatibility | Open in Edge and Firefox | Same layout and behaviour | Pass (live, 2026-12-05): Edge 158 and Firefox 151, 18/18 page×language loads at 1280 and 360 px, language switch, form errors, mobile menu | Safari not available on Windows → limitation |
| T-17 | HTTPS | Open `http://` URL | Redirect to `https://`, valid certificate | Pass (live, 2026-12-05) | |
| T-18 | Security headers | Read response headers in Chrome (InfinityFree blocks `curl`) | CSP, nosniff, Referrer-Policy, X-Frame-Options | Pass (live, 2026-12-05) | + HSTS, Permissions-Policy |
| T-19 | Deployed assets | Run `tests/e2e.py https://…` | All tests pass on the host | Pass, 19/19 | `evidence/e2e-live-2026-12-05.txt` |
| T-20 | Lighthouse | Mobile audit of Home | Performance ≥ 90, Accessibility ≥ 95 | Pass: Perf 98, A11y 100, Best practices 100, SEO 91 | Lighthouse 12.6.0, `evidence/lighthouse/` |
| T-21 | Photos | `tests/e2e.py`: open Home, Education, Projects, Life in Kazakh at 1280 and 360 px | All 8 photos load, have translated `alt`, card ≥ 200 px high | Pass (local + live, 2026-12-06) | Added after D-16; fails on the D-16 bug (mutation check) |

## 3. Requirements traceability

| AC | Requirement(s) | Test(s) | Result (local 12-03 → live 12-05) |
|---|---|---|---|
| AC-01 | FR-01, NFR-02 | T-01, screenshot `desktop-index-en.png` | Pass → Pass |
| AC-02 | FR-02, NFR-09 | T-02, T-04 | Pass → Pass |
| AC-03 | FR-03 | T-03 | Pass → Pass |
| AC-04 | FR-04, FR-05 | `check.mjs` (keys), screenshot `desktop-education-kk.png` | Pass → Pass |
| AC-05 | FR-06, NFR-05 | T-06, `check.mjs` (external links) | Pass → Pass |
| AC-06 | FR-06, NFR-04 | Manual review of Projects page in 3 languages | Pass → Pass |
| AC-07 | FR-12, NFR-01 | T-13, T-14 | Pass → Pass |
| AC-08 | FR-09, FR-10 | T-07, T-08 | Pass → Pass |
| AC-09 | FR-09, NFR-04 | T-09 (+ manual on a phone after deploy) | Pass → Pass |
| AC-10 | NFR-03 | T-11, T-21, `check.mjs` (alt translated, skip link, one h1) | Pass → Pass |
| AC-11 | FR-13 | T-10 | Pass → Pass |
| AC-12 | FR-11, NFR-04 | `check.mjs` (phone, grades), footer link on every page | Pass → Pass |
| — | NFR-05 | T-17, T-18, `check.mjs` (no inline script, no innerHTML) | Pass (live) |
| — | NFR-06 | T-20 (Lighthouse) | Pass: Performance 98 |
| — | NFR-07 | `npm test` (170 checks incl. translated `aria-label`) | Pass |
| — | NFR-08 | T-16 | Pass: Chrome, Edge, Firefox (Safari not tested) |

## 4. Defects found and corrected

| # | Found by | Defect | Correction | Commit |
|---|---|---|---|---|
| D-01 | Screenshot review | Long headings broke mid-word in narrow cards (“EDUCATIO/N”, “МАМАНДАНДЫР/ЫЛҒАН”) | Smaller tile/h3 sizes; school cards made 2 columns wide | `f81c4ce` |
| D-02 | Screenshot review (360 px) | Scarf doodle covered text on the lime card | Extra bottom padding for cards with a corner doodle on phones | `f81c4ce` |
| D-03 | Screenshot review | Pink paddle doodle invisible on a pink card (Life) | Card colours swapped | `f81c4ce` |
| D-04 | Content review | Privacy text said “no cookies”, but InfinityFree's anti-bot system sets its own cookie | Text changed to “no cookies of its own” + hosting cookie disclosed (3 languages) | `f81c4ce` |
| D-05 | Design review | Without JS the form would submit data into the URL (GET) | Submit button disabled in HTML, enabled by JS | `f81c4ce` |
| D-06 | Code review | On language change the email address in Contact was replaced by the hint text | `data-i18n` removed from the element before writing the address | `f81c4ce` |
| D-07 | E2E test (test defect) | 404 test counted its own deliberate 404 + `/favicon.ico` request as console errors | Test filters requests made by the 404 test itself | `f81c4ce` |
| D-08 | E2E test on live site (test defect) | All tests stopped: the live CSP (no `'unsafe-eval'`) blocked Playwright's string-based `wait_for_function`; locally there were no headers, so it was not seen | Test browser contexts use `bypass_csp`; visitors still get the CSP (header verified) | `9152995` |
| D-09 | E2E test on live site (test defect) | T-15 failed: without JS InfinityFree returns its anti-bot JS check instead of the page | Test first gets the hosting's `__test` cookie with JS on, then checks the page with JS off. Limitation: real no-JS visitors cannot pass the hosting's check | `9152995` |
| D-10 | Agentic review #1 (verified live) | If `main.js` fails, all cards stay invisible and the mobile menu is unreachable | `boot.js` drops the `js` class after 2 s unless `main.js` ran; menu button only with JS | `e141083` |
| D-11 | Agentic review #2 | 5 section `aria-label`s were English in all languages | Translated; new `check.mjs` rule (caught exactly these 5) | `e141083` |
| D-12 | Agentic review #3 | Labels on blue cards 3.44:1 (< 4.5:1) | `--blue` `#2575FC` → `#236EED`, no opacity on blue-card labels → 4.64:1 | `e141083` |
| D-13 | Agentic review #4 | JS/CSS cached 7 days → a new release could run with stale JS | HTML/CSS/JS/JSON revalidated on every visit | `e141083` |
| D-14 | Agentic review #6 | Footer “Source code” linked to the profile, not the repository | Link to `github.com/ainiddin/its_ainiddin` on 7 pages | `e141083` |
| D-15 | Refactoring / review #7 | `boot.js` accepted any `?lang=` → short English flash | Only kk/ru/en accepted, same order as `i18n.js` | `e141083` |
| D-16 | Screenshot review (390 px, photos v1.1) | On phones every photo card collapsed to 0 px: the later mobile rule `.card { min-height: 0 }` overrode `.card--photo` | `.card.card--photo` (higher specificity) after it; new test T-21 | see git log |
| D-17 | Screenshot review (photos v1.1) | Home “Quick facts” heading broke mid-word in Kazakh (“ҚЫСҚАШ/А”) in a one-column card | Same heading size as the section tiles (D-01 rule) | see git log |

### Lighthouse notes (T-20)

Remaining warnings are known and accepted: *Avoid redirects* (InfinityFree's anti-bot redirect `?i=1`, hosting
limitation), *efficient cache policy* (deliberate since review finding 4: HTML/CSS/JS/JSON revalidate so a
release is never mixed with stale JS), *HTTP/2* (hosting), *hreflang* (relative URLs; minor SEO), and
*label-content-name-mismatch* on the logo (“AY.” vs. its full-name label; does not lower the score) —
next improvement.

## 5. Manual user testing (with another person)

Done on the deployed site (v1.1, with photos), 2026-12-06.

| Field | Value |
|---|---|
| Tester | Another person (not named, privacy) |
| Device / browser | Phone browser (model not recorded) |
| Date | 2026-12-06 |
| Tasks given | 1) find where Ainiddin studies; 2) switch to Kazakh and open Projects; 3) send a message; 4) read the privacy statement on a phone |
| Observations | All four tasks were completed without help |
| Defects found | None reported |
| Corrections made | None needed. Separately, I reviewed all Kazakh and Russian texts myself on the live site (2026-12-06): no changes needed |

## 6. Security and dependability review

| Topic | Status |
|---|---|
| HTTPS | `.htaccess` 301 redirect + HSTS; InfinityFree free SSL certificate. Verify with T-17. |
| Input validation | Client-side only (no server input exists). Length limits, email pattern, `maxlength` attributes; values URL-encoded into `mailto:`. |
| XSS | All text written with `textContent`; translations are static files under my control; CSP `script-src 'self'` blocks inline/injected scripts. |
| Secrets | None exist in the code. Hosting/GitHub passwords are not in the repository; `.env` is git-ignored. |
| Authentication | Not used (D-04 in `design.md`); no private content on the server. |
| Graceful failure | No JS → English content + menu; `main.js` fails to load → after 2 s cards and menu are shown (review finding 1); translation load error → English stays, console warning; unknown URL → 404 page. |
| Backup | Source in Git (local + GitHub remote); release = `public/` folder, re-uploadable at any time. |
| Third parties | None at runtime (font self-hosted). |
