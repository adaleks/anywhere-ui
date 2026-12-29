---
name: release
description: Cut an AnywhereUI release (e.g. 0.9.0) — milestone/issue check, version bump, examples sync, changelog generation from issues, release PR, tag, GitHub release and npm publish — stopping for maintainer approval before every remote or irreversible step.
argument-hint: <version>
disable-model-invocation: true
---

# Release `$ARGUMENTS`

Read the "Changelog and releases" section of AGENTS.md first and check the last release PR for the
exact file set (`git show --stat fd313f8` = `chore(release): prepare 0.8.0`).

1. **Preconditions**: on an up-to-date `main`, clean tree, Node 26, `gh auth status` ok, CI green on
   `main`. The milestone for the version exists and all its issues are closed
   (`gh issue list --milestone "<version>" --state open` must be empty) — list open ones and stop.
2. **Preview notes**: `GITHUB_TOKEN=$(gh auth token) npm run changelog:unreleased -- --dry-run`; show it
   and flag merged PRs that have no issue in the milestone (they would be missing from the notes).
3. **Branch** `release/<version>`; bump versions of all packages consistently (core, angular, react,
   vue, svelte, migrate, examples — mirror the previous release commit; the Angular package's
   `@anywhere-ui/migrate` dependency follows, `audit:migrate` checks it), run `npm run sync:examples`, update
   version mentions in READMEs, `npm run build` and `/preflight full`.
4. **Changelog**: `GITHUB_TOKEN=$(gh auth token) npm run generate-changelog` (replaces `Unreleased` with
   the dated, tag-linked section). Review the diff. The version needs its story in
   `packages/core/src/app/data/release-notes.js` (title, summary, highlights, screenshots; the showcase
   `/release-notes` page lists the changes from `CHANGELOG.md` by itself): `audit:showcase` fails after
   the version bump until it is there, so write it in the same PR. Check that every page-worthy
   change of the release has its entry in `packages/core/src/app/data/changes.js` (the sidebar
   badges and the page lists); the version bump itself turns the "upcoming" marks off. A release
   that deprecates or removes public names updates `src/app/data/deprecated-api.js` (the migration
   guide `/migration` and the core README tables follow it; `audit:showcase` checks the README),
   runs `npm run build:migrate-rules`, adds the new names to a codemod fixture and, for a new set
   of renames, a migration for the version in
   `packages/angular/projects/anywhere-ui/schematics/migration.json` (`audit:migrate` checks all
   three).
5. **Gate** — ask to commit (`chore(release): prepare <version>`), push and open the release PR. Then
   ask again to merge it.
6. **Gate** — ask to tag and publish: `git tag v<version>` on the merge commit, `git push origin
   v<version>`, `gh release create v<version> --title "AnywhereUI <version>" --notes-file <section>`; npm publish of the packages only
   if the user confirms the exact command (publishing is irreversible). `@anywhere-ui/migrate`
   (`packages/migrate`, published from its folder) goes out before `@anywhere-ui/angular`, which
   depends on it; its first publish needs `--access public`.
   Then close the version's milestone (ask; `gh api -X PATCH repos/adaleks/anywhere-ui/milestones/<n> -f state=closed`):
   the preview deploy's `changelog:unreleased` takes the lowest open milestone as the next release.
7. Afterwards update the "`0.x` is released / next release" line in AGENTS.md (via a docs PR — ask).

Do not re-add `github-release-notes` (gren).
