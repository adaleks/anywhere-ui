---
name: ship
description: Take the current uncommitted AnywhereUI work through branch → commit → push → pull request → merge, with an explicit maintainer approval before each remote step, and make sure a changelog issue exists in the open milestone. Use when the user says to commit, push, open a PR, or merge.
argument-hint: "[branch-name]"
disable-model-invocation: true
---

# Ship a change (approval-gated)

AGENTS.md makes every remote step need an explicit yes. Never chain steps past a gate.

## 1. Prepare (local, no approval needed)
- `git status` + `git diff --stat`; separate real changes from EOL churn
  (`git diff --ignore-all-space --stat`) and from incidental generated noise.
- Generated files (`components.d.ts`, `docs.json`, readmes, proxies, `component-api.js`) are committed
  **only** when caused by this change's source edits.
- Never stage stray files: `debug.log`, `*.log`, `.tmp-*`, `screenshots/`, `test-results/`,
  `.claude/settings.local.json`.
- If on `main`, propose a branch: `feat/<topic>`, `fix/<topic>`, `docs/<topic>`, `chore/<topic>`
  (or `$ARGUMENTS`).
- Draft a Conventional Commit message (`feat(<scope>): …`, scope = component or area) and the PR body
  (summary, test evidence from `/preflight`, screenshots note).
- Changelog: release notes come from **closed issues in the open milestone**, not PRs. Check
  `gh issue list --milestone "<next>" --state all` for a matching issue; if none, offer to create one
  (needs approval) and reference it with `Closes #N` in the commit message and the PR body.
- Unreleased: `GITHUB_TOKEN=$(gh auth token) npm run changelog:unreleased -- --closes <N>` and commit
  `CHANGELOG.md` with the change, also for a PR without an issue when something else closed in the
  meantime. `npm run audit:changelog` (the CI job "Changelog lists the next release") fails otherwise.

## 2. Gate 1 — ask: "Commit on `<branch>` and push to origin + open a PR?"
Show the file list, commit message and PR title. Only after an explicit yes:
`git switch -c <branch>` → `git add <files>` → `git commit` (end the message with the Co-Authored-By
trailer from the session's attribution instructions) → `git push -u origin <branch>` →
`gh pr create --base main --title … --body …` (end the body with the attribution line).
Report the PR URL and `gh pr checks` status.

## 3. Gate 2 — ask: "Merge PR #N?"
Wait until checks are green (`gh pr checks <N>`), report them, then ask. Only after an explicit yes:
`gh pr merge <N> --merge` (the repo uses merge commits), then `git switch main && git pull`.

Never push to `main`, never force-push, never skip hooks.
