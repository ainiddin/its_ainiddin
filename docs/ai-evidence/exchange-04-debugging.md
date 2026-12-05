# Exchange 04 — Upload, live testing and debugging

- **Tool:** Claude Code (CLI, Windows) · **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
- **Date:** 2026-12-05
- **Phase:** Testing / debugging
- **Context given to the agent:** `tests/e2e.py`, `public/.htaccess`, `docs/testing.md`, the live URL.

## Prompts (exact)

> поставил

(the agent found the password file still contained the placeholder, stopped the hanging upload and asked me
to save it again)

> сохранил и закрыл

## Response (summary — complete text in `03_AI_Evidence.pdf`)

1. Verified the FTP login before uploading (lesson from the first hang), added a per-file timeout and
   uploaded 29/29 files; removed InfinityFree's `index2.html`.
2. `curl` got empty replies; the agent recognised InfinityFree's anti-bot protection and checked the site in
   real Chrome instead → 200 over HTTPS.
3. Ran `python tests/e2e.py https://ainiddin.freedev.app` → **all tests stopped** (defect D-08).
4. Fixed it, re-ran → T-15 failed (defect D-09). Fixed it, re-ran → **19/19 passed**, log saved to
   `docs/evidence/e2e-live-2026-12-05.txt`.
5. Checked HTTP→HTTPS redirect, all six security headers and that `README.md` returns 403.
6. Updated `README.md` and `docs/testing.md`, committed.

## Debugging details

| Defect | Root cause found by the agent | Fix | Why the site was not changed |
|---|---|---|---|
| D-08: every test stopped with `EvalError … 'unsafe-eval'` | Live `.htaccess` sends a strict CSP; Playwright's `wait_for_function("…")` evaluates a string. Locally there were no headers, so it never appeared. | `bypass_csp=True` for test browser contexts only | The CSP is correct and protects visitors; header verified separately |
| D-09: T-15 (no JavaScript) failed | Without JS InfinityFree returns its `aes.js` check page, not the site | Test gets the `__test` cookie with JS on, then checks the page with JS off | Hosting limitation, recorded honestly in D-09 |

## Verification sources

`docs/evidence/e2e-live-2026-12-05.txt` (19 passed, 0 failed), response headers read in Chrome, `npm test`.

## Student evaluation

Useful: real debugging — the agent did not change the site to make tests pass; it found that both failures
were caused by the test setup (CSP vs. `eval`) and by the hosting's anti-bot page, fixed the tests and
recorded the limitation (D-08, D-09). Wrong: the first upload hung because the password file still had the
placeholder; the agent then added a login check and timeouts. Verified: 19/19 live, response headers,
HTTP→HTTPS redirect, 403 for project files.
