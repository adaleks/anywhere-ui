---
name: preflight
description: Run AnywhereUI's acceptance checks (core build, showcase/PT/inputs/packages/svelte/examples audits, Vitest, PT preview test, Playwright e2e, examples interaction test) in the right order and report a pass/fail table. Use before opening a PR, after a component change, or when the user asks to verify/test everything.
argument-hint: "[quick|full|<component>]"
---

# Preflight checks

Scope from `$ARGUMENTS`:
- `quick` (default when nothing is given and only one component changed): build + static audits +
  Vitest + that component's e2e.
- `full`: everything below — what CI (`.github/workflows/test.yml`) plus the acceptance checklist run.
- `<component>`: like `quick`, scoped to that component.

Run from the repository root. Run steps sequentially, keep going after a failure, and capture the tail
of every failing output.

## 0. Environment
- `node -v` must be 26.x. If not, stop and ask the user to run `nvm use 26.0.0`.
- If spawning fails with `spawn EPERM`, retry Stencil with `--maxWorkers=0` (see AGENTS.md).

## 1. Build (generates docs.json/proxies the audits read)
- `npm run build.core`
- full: `npm run build.framework-bindings`, `npm -w @anywhere-ui/svelte run check`

## 2. Static audits (fast, no server)
`npm run audit:showcase` · `npm run audit:demo-code` · `npm run audit:pt` · `npm run audit:inputs` ·
`npm run audit:packages` · `npm run audit:svelte` · `npm run audit:examples` · `npm run audit:api` · `npm run audit:tokens` ·
`npm run audit:migrate` · `npm run audit:changelog` (GitHub API: `GITHUB_TOKEN=$(gh auth token)`)

## 3. Unit tests
`npm test` (Vitest via stencil-test, then the `@anywhere-ui/migrate` codemod tests).

## 4. Browser checks — need the dev server on http://127.0.0.1:3333
- Check with `curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:3333/`. If it is not up, start
  `npm start` **in the background** (run_in_background) and wait until it answers; stop only that
  process at the end, never a server the user started.
- `npm run test:pt`
- e2e: `npm run test:e2e` (full) or, from `packages/core`, `npx playwright test src/components/<name>`.
- Always (quick and full): `npm run test:e2e:changed` — repeats the tests the branch affects 10× and
  runs them once with slow frames, as the PR job does, so a timing bug shows up before the PR
  (`--list` shows the selection).
  Browsers live in `.playwright-browsers` (`PLAYWRIGHT_BROWSERS_PATH`, set in settings.local.json).

## 5. Examples (full only)
`npm run sync:examples` → `npm run build.examples.site` → `npm run test.examples`.

## Report
A table: check · result (✅/❌/⏭ skipped) · note. For each failure: the command, the relevant error
lines and the likely cause/fix. Mention unrelated dirty generated files (`docs.json` timestamp) rather
than treating them as failures. Do not commit anything.
