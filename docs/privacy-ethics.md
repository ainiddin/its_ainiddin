# T2 — Content, Privacy and Ethical Review

## 1. Content inventory (all three languages)

Every visible string lives in `public/assets/i18n/en.json`, `ru.json` and `kk.json` under the same key.
`npm test` fails if a key is missing in any language.

| Page | Sections | EN | RU | KK | Source of facts |
|---|---|---|---|---|---|
| Home | Hero, intro, section tiles, quick facts | ✓ | ✓ | ✓ | My answers (Exchange 01) |
| Education | KBTU, schools, subjects | ✓ | ✓ | ✓ | My answers |
| Projects | KeyFive WMS, finance tracker, Decentrathon | ✓ | ✓ | ✓ | My answers + WMS README |
| Life | Hobbies, achievements, activities | ✓ | ✓ | ✓ | My answers |
| Plans | Work and money, business, IT as a boost | ✓ | ✓ | ✓ | My answers (rewritten neutrally) |
| Contact | Links, form, validation messages, privacy statement | ✓ | ✓ | ✓ | My answers |
| 404 | Error text, link home | ✓ | ✓ | ✓ | — |
| Metadata | `<title>`, meta description per page | ✓ | ✓ | ✓ | — |

## 2. Assets: source, owner, licence

| Item | Source | Owner | Licence / permission |
|---|---|---|---|
| Doodle illustrations (`assets/img/*.svg`, inline SVG) | Drawn as SVG code for this project | Me (Yessirkep Ainiddin) | Own work, MIT with the code |
| Favicon (`assets/img/favicon.svg`) | Drawn as SVG code for this project | Me | Own work |
| Font *Inter* | Google Fonts | Rasmus Andersson | SIL Open Font License 1.1 |
| KeyFive WMS description | https://github.com/ainiddin/WMS README | Me and my course team | Public repository; only facts from the README |
| Photographs | none used | — | — |
| Certificates / documents | none published | — | — |

No other person's name, photo or work is published. Teammates of the WMS and hackathon projects are not named.

## 3. Classification of personal details

| Detail | Class | Reason |
|---|---|---|
| Full name, university, faculty, programme, year | Public | Required by the assignment |
| School names (Kargaly Specialised Gymnasium No. 2 for Gifted Children, Almaty region; School No. 125, Almaty) | Public | Required; no class or teacher names |
| Subjects studied | Public | Required; **grades omitted** |
| Hobbies (gym, table tennis, anime, dramas, films) | Public | My choice |
| Math competitions, regional table-tennis win | Public | True; no certificates or exact ranks published |
| Working as a math tutor | Public | My choice; no employer name |
| Starting a scarf-selling business | Public | My choice; no shop name, suppliers or prices |
| Hackathon projects (Decentrathon 5.0 / 6.0) | Public (names only) | Code and ideas are shared with a team → confidential |
| Finance tracker | Public (description only) | Personal tool, no link, no data |
| Email, GitHub, LinkedIn, Telegram username | Public | Chosen contact channels |
| Personal academic-status and financial details shared during planning | **Omitted** (not repeated here) | Related to grades and finances |
| Phone number, home address, ID / IIN, documents, grades | **Omitted** | Forbidden by the assignment and unnecessary |
| Photos of myself | **Omitted** (v1) | Not needed; can be added later |
| Private photos / sensitive content | **Omitted** | No authenticated area exists, so nothing private is stored on the server |

## 4. Privacy and ethical risk assessment

| Risk | Assessment | Control |
|---|---|---|
| **Oversharing** | A personal site invites too much detail (finances, work history, location). | Classification table above; personal academic/financial details were removed; only city-level location. |
| **Copyright** | Copied images, icons or text would violate licences. | All graphics drawn as SVG code by me; Inter is OFL; no third-party photos. |
| **False claims** | AI tools tend to add impressive but untrue achievements (“won”, “led”, “expert”). | Every sentence traced to my own answers; hackathons stated as participation, not wins; no skill levels or numbers invented. |
| **Bias in generated text** | AI text may sound boastful, gendered or culturally one-sided, and translations may shift meaning. | I reviewed the tone in all three languages; my opinions about study and money are written as personal views, not general truths. |
| **Account security** | Hosting, GitHub and email accounts could be hijacked and the site defaced. | Unique passwords and 2FA on GitHub and email; InfinityFree password not stored in the repo; FTP not used over plain text (File Manager over HTTPS). |
| **Spam from a published email** | Public email can be harvested by bots. | The form uses `mailto:` (no server), the email address is assembled at runtime; Telegram and LinkedIn are alternatives. |

## 5. Contact method

The Contact page offers LinkedIn, GitHub, Telegram (@Aind06) and a form that opens the visitor's own
email client. No phone number or address is shown. Nothing typed into the form is sent to or stored on
any server.

> **Note for the student:** the address `esirkepainiddin200631@gmail.com` contains digits that may reveal a
> date of birth. If so, consider creating a separate address for the site, or keep only Telegram/LinkedIn.
