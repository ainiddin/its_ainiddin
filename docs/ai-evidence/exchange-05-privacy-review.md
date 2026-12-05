# Exchange 05 — Privacy review before publishing the repository

- **Tool:** Claude Code (CLI, Windows) · **Model:** Claude Opus 5.5 (`claude-opus-5-5`)
- **Date:** 2026-12-05
- **Phase:** Review
- **Context given to the agent:** the whole repository, `docs/privacy-ethics.md`, `AGENTS.md` content rules.

## Prompt (exact)

> https://github.com/ainiddin/its_ainiddin.git вот репо

## Response (summary — complete text in `03_AI_Evidence.pdf`)

1. Before pushing, checked that the remote was empty and that no secrets were tracked (the FTP password file
   is outside the repository).
2. Searched all tracked files for private data (phone, address, grades, scholarship, ID numbers) and checked
   that the GitHub repository is **public**.
3. Found that `docs/ai-evidence/exchange-01-planning.md` quoted my original prompt word for word, including
   personal academic and financial details that the site itself deliberately omits.
4. Asked me to choose (redact in the repo / publish as is / make the repo private) — **I chose to redact**.
5. Redacted two passages in the public copy, generalised the wording in `privacy-ethics.md` and `AGENTS.md`,
   saved the full prompt outside the repository for this PDF, made a backup bundle, then rewrote the git
   history so old commits do not contain the text, and verified with a search over every commit.
6. Pushed; the first push failed (`curl 55 Connection was reset`), retried with a larger HTTP buffer → success.

## Decision and reason

The assignment requires exact prompts in `03_AI_Evidence.pdf` (sent privately to the instructor), but not in
a public repository. Redacting keeps the evidence complete where it is required and removes oversharing risk
identified in `docs/privacy-ethics.md`.

## Verification sources

`git grep` over `git rev-list --all` → no matches; `git ls-remote origin` = local `main`; GitHub API
`"visibility": "public"`.

## Student evaluation

Useful: before publishing, the agent checked the public repository for private data and found that my own
first prompt, quoted in the evidence, contained personal details that the site deliberately omits. It asked
me instead of deciding itself; I chose redaction. Verified: search over every commit after the history
rewrite found nothing; the full prompt is kept only in this private PDF. Trade-off: rewriting history changed
commit hashes, acceptable because the repository was still empty on GitHub.
