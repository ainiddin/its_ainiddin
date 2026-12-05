# Exchange 03 — Deployment planning (InfinityFree)

- **Tool:** Claude Code (CLI, Windows) · **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
- **Date:** 2026-12-05
- **Phase:** Deployment / testing
- **Context given to the agent:** the repository (README deploy section, `.htaccess`, `public/`), project memory
  with the assignment rules.

## Prompt (exact)

> давай начнём с деплоя на InfinityFree

Follow-up prompts in the same exchange (exact): «ну я уже создал аккаунт», «посмотри буфер там нет вкладки
Accounts», «посмотри теперь», «не могу найти FTP details посмотри буфер».

## Response (summary — complete text in `03_AI_Evidence.pdf`)

1. Ran `npm test` first (163/163) and inspected the release: 29 files, 268 KB, contact form uses `mailto:`,
   so no PHP or database is needed.
2. Explained that it cannot create the hosting account for me (my login, captcha) and split the work:
   I create the account, subdomain and SSL; it uploads and verifies.
3. Wrote an FTP upload script (`curl`) that reads credentials from a local file outside the repository,
   so the hosting password never appears in the chat or in git.
4. Read my screenshots (saved from the clipboard with PowerShell, because image paste did not work in my
   terminal) and found a mistake: I had added a paid domain `ainiddin.com` that I do not own
   (“Hosted on: Not Found”). It told me to create a free subdomain instead → `ainiddin.freedev.app`.
5. Checked DNS from outside (`185.27.134.129`) before uploading.

## Problems found

| Problem | Found by | Change |
|---|---|---|
| Wrong domain (`ainiddin.com`, not owned) in the SSL section | agent read my screenshot | created free subdomain `ainiddin.freedev.app` |
| Agent's instructions used old menu names (“Accounts”, “FTP Details”) | my screenshots of the new panel | agent corrected to “Hosting Accounts” / “Account Details” |
| Image paste does not work in the terminal | me | agent saved clipboard images with PowerShell |

## Verification sources

`nslookup ainiddin.freedev.app`, InfinityFree panel screenshots, `npm test` output.

## Student evaluation

Useful: the agent split the work honestly (what only I can do vs. what it can do) and kept my hosting password
out of the chat and git with a local credentials file. It found my mistake with the paid `ainiddin.com`
domain from a screenshot. Wrong: its menu names (“Accounts”, “FTP Details”) did not match the current
InfinityFree panel, so I had to send screenshots. Verified: DNS answer, panel screenshots.
