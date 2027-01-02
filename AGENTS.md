# AGENTS.md — AnywhereUI

Guidance for AI coding agents working in this repository.

## What this repo is

AnywhereUI is a suite of rich **Web Components** built with [Stencil](https://stenciljs.com/),
plus framework bindings and a documentation/showcase single-page app.

| Package            | Path                | npm name               | Notes                                                          |
| ------------------ | ------------------- | ---------------------- | -------------------------------------------------------------- |
| Core (components)  | `packages/core`     | `@anywhere-ui/core`    | Stencil library, namespace `anywhere-ui`, tags `any-*`          |
| Angular bindings   | `packages/angular`  | `@anywhere-ui/angular` | Angular 22 library in `projects/anywhere-ui`                    |
| React bindings     | `packages/react`    | `@anywhere-ui/react`   | React 19 wrappers, proxied from core                            |
| Vue bindings       | `packages/vue`      | `@anywhere-ui/vue`     | Vue 3 wrappers, proxied from core                               |
| Migration codemod  | `packages/migrate`  | `@anywhere-ui/migrate` | `npx @anywhere-ui/migrate`: rewrites deprecated names in apps (#410) |

The showcase site (docs, demos, API tables) is built from `packages/core` and published to GitHub Pages.

## Layout (core)

- `packages/core/src/components/<name>/` — one folder per component: `<name>.tsx`, `<name>.scss`,
  `readme.md` (generated), `test/<name>.spec.tsx`, optional `test/<name>.e2e.ts`.
- `packages/core/src/components/app-showcase/` — components used by the docs pages
  (`app-code`, `app-doc`, `app-docapisection`, `app-docapitable`, `app-docsection*`, `app-config`,
  and `pages/<component>/<variant>/` demo wrappers).
- `packages/core/src/app/` — the showcase SPA: `App.js` (hand-written history router, legacy `#/` URLs redirect),
  `views/<Page>/<Page>.html|js`, `data/`, `services/`, `scss/` (compiled to `css/app.css`).
- `packages/core/src/doc/docs.json` — generated API metadata consumed by the docs pages.
- `packages/core/stencil.config.ts` — the **library** build: components, bundles, plugins, `dist`,
  docs and framework-binding output targets, dev server. Production builds leave the showcase demo
  components (every tag under `src/components/app-showcase/**`, collected through `excludeComponents`)
  out of `dist`, the collection and all bindings, so only `any-*` components are published; dev builds
  (`npm start`, Playwright, Vitest) include everything, write only `www` and leave `dist`,
  `dist/components` and the bindings to the production build.
- `packages/core/stencil.showcase.config.ts` — the **showcase** build: the same config with every
  component and only the `www` output target (deployed to GitHub Pages).
- `packages/core/src/themes/` — SCSS themes; `src/global/` — global script.
- `packages/core/hydrate/` — the server-side rendering module (`dist-hydrate-script`, production
  builds only; git-ignored, published as `@anywhere-ui/core/hydrate`). Core's `package.json` has an
  `exports` map (`.`, `./hydrate`, `./loader`, `./dist/components`, the React JSX types and `./*` for
  every other file) because Node's ES module resolution cannot import the `hydrate` folder without
  it; add an entry there for a new folder entry point. The package has no `"type": "module"` (its
  CommonJS files use `.js`), so `scripts/mark-esm.mjs` runs after `stencil build` and writes a
  `{ "type": "module" }` `package.json` into the ES module folders (`dist/esm`, `dist/components`,
  `dist/collection`) plus `loader/index.mjs`; `exports` sends `import` of `.` to `dist/esm/index.js`
  and of `./loader` to `loader/index.mjs`. Without it Node parses every module twice and prints
  `MODULE_TYPELESS_PACKAGE_JSON`, which `npm run test:ssr` and `test:ssr:apps` fail on.
- `packages/core/www/` — build output of the showcase (git-ignored).
- `packages/core/css/` and `packages/core/tailwind/` — the Tailwind CSS integration (#389), published
  and listed in `exports`: `css/tailwind.css` (v4 theme bridge: the seeds from `--color-primary-*`,
  `--color-surface-*`, `--radius-md`, `--font-sans` and the app's `dark` variant),
  `css/tailwind-utilities.css` (the `any-*` utilities alone) and `tailwind/index.js` (the v3 plugin,
  CommonJS, `index.d.ts` next to it). `css/tailwind-parts.css` and `tailwind/parts.js` (the
  `part-<name>:` variants) are generated from `docs.json` by `scripts/tailwind-parts.mjs` in the
  `build` script; `audit:packages` fails when they are stale. `utils/test/tailwind.spec.ts` (Vitest)
  and `tailwind.e2e.ts` compile real stylesheets with the `tailwindcss` (v4), `@tailwindcss/node` and
  `tailwindcss-v3` devDependencies. `css/bootstrap.css` and `css/bulma.css` (#390) are plain CSS
  theme bridges (the seeds from the framework's own variables, which switch with its dark mode, so
  the bridge needs no dark rules of its own except Bulma's `color-scheme`); `css-frameworks.e2e.ts`
  compares each component with the framework's native element on the same page, using the
  `bootstrap` and `bulma` devDependencies.

## Toolchain

- Node **26.0.0** (`.nvmrc`), npm **11** workspaces. `engines.node >= 22.22.3`.
  Angular 22 and lerna 10 require Node `^22.22.3 || ^24.15 || >=26`, so use Node 26.
- **Stencil 4.45**, `@stencil/sass` 3.3, Sass 1.108, TypeScript **6.0**.
- **Angular 22.3** (all `@angular/*`, ng-packagr 22), React **19.3**, Vue **3.5** (+ vue-router 5).
- Tests: **Vitest** via `@stencil/vitest` (`stencil-test`, `vitest.config.mts`, jsdom env).

## Commands (repository root)

| Command                            | What it does                                                                 |
| ---------------------------------- | ---------------------------------------------------------------------------- |
| `npm install`                      | Install all workspaces                                                        |
| `npm start`                        | `npm -w @anywhere-ui/core run start`: Stencil dev watch+serve on **http://127.0.0.1:3333** + `sass --watch` for the showcase CSS |
| `npm run build`                    | `build.core` then `build.framework-bindings` (sequential per package)         |
| `npm run build.core`               | Library build (`stencil build --docs`: `dist`, proxies, docs, readmes) then `build.showcase` |
| `npm run build.showcase`           | Production showcase site only (`stencil.showcase.config.ts` → `www/`)          |
| `npm run build.framework-bindings` | Builds `@anywhere-ui/angular`, then `react`, then `vue`                        |
| `npm run build.watch`              | Stencil dev watch+serve only                                                  |
| `npm run build-doc-json`           | Regenerates `src/doc/docs.json`                                               |
| `npm test`                         | Spec tests via `stencil-test` (Stencil dev build + Vitest), then the codemod's `node --test` tests (`packages/migrate`) |
| `npm run test:e2e`                 | Browser tests via Playwright (`@stencil/playwright`)                           |
| `npm run test:e2e:changed`         | Repeats (10×) the e2e tests the branch affects compared with `origin/main` (changed `*.e2e.ts`, the tests of changed components and their showcase demos, the tests of changed `utils/<x>.ts`), then runs them once with slow frames (`--base <ref>`, `--repeat <n>`, `--slow-frames <ms>`, `--list`) |
| `npm run test:ssr`                 | After `build.core`: renders every component with `hydrate` (Declarative Shadow DOM) and hydrates the page in Chromium |
| `npm run test:ssr:apps`            | After `npm run build`: builds and serves the framework SSR apps in `packages/ssr/*` (Next.js, Nuxt, Angular, SvelteKit) and checks the server HTML, the page without JavaScript, hydration (no mismatch, no client re-render) and events |
| `npm run generate`                 | Scaffold a component (bash script, needs bash)                                |

Root scripts intentionally use **npm workspaces**, not `lerna run`: `lerna run start` starts the
Stencil dev server but it never accepts connections (reproduced with lerna 10.1.3). Lerna 10 is kept
only for version/publish workflows (`lerna.json`, `nx.json`).

## Remotes and workflow

| Remote | URL | Purpose |
| ------ | --- | ------- |
| `origin` | `git@github.com:adaleks/anywhere-ui.git` | main repository — push branches here |
| `fork`   | `git@github.com:gjovanovicst/anywhere-ui.git` | archive/backup only, not part of the workflow |

Both remotes use SSH (the maintainer's key is registered), so no PAT/credential helper is needed for
`git push`. `gh`/`gh pr` still authenticate with their own token.

`main` is protected (changes must arrive through a pull request): create a branch, push it to `origin`
and open a PR against `main` (`gh pr create --base main`). Do not push directly to `main`.

### Commit / push / merge approval (mandatory)

The maintainer approves every remote step, so never run one on your own initiative:

1. implement and verify the change locally, leaving it **uncommitted**;
2. **ask** whether to commit and push — only after an explicit yes, commit, push the branch and open
   the PR;
3. stop again and **ask** whether to merge — only after an explicit yes, merge the PR.

This also applies to small or generated changes (changelog refreshes, version bumps, docs fixes).


## Changelog and releases

- The changelog is generated from **issues**, grouped by label. `scripts/changelog-unreleased.mjs`
  reads `.grenrc.json` (`groupBy`, `ignoreIssuesWith`) and takes the closed, non-PR issues of the
  **open (next) milestone**: the lowest open one that `CHANGELOG.md` does not list as released (a
  released milestone left open is skipped with a warning; close it at the release). Pull requests
  are ignored, so every release-note-worthy change needs an issue in that milestone.
- Preview while a release is in progress:

  ```bash
  GITHUB_TOKEN=$(gh auth token) npm run changelog:unreleased
  ```

  It rewrites only the `## [Unreleased]` section of `CHANGELOG.md` (idempotent); `--dry-run` prints the
  section without touching the file. A token is read from `GITHUB_TOKEN`/`GREN_GITHUB_TOKEN` or
  `gh auth token`.
- **The next release is always visible** (like the `changes.js` badges): every PR keeps the committed
  `## [Unreleased]` section current, and `npm run audit:changelog` (`changelog-unreleased.mjs
  --check`, the CI job "Changelog lists the next release" on every PR) fails when the section is
  missing, belongs to another milestone or does not list exactly the milestone's closed issues plus
  the ones the PR closes. A PR closes its issue only when it merges, so the script also lists the
  open issues of the milestone the branch closes: `Closes #n` (close, fix, resolve) in its commits
  since `origin/main`, in the PR description on GitHub Actions, or `-- --closes n` before the commit
  exists. Run `GITHUB_TOKEN=$(gh auth token) npm run changelog:unreleased` (with `-- --closes n`)
  in every PR and commit `CHANGELOG.md` with it; a PR without an issue still needs the refresh when
  something else closed in the meantime. A milestone without closed issues gets the section with
  "Nothing has closed in this milestone yet." The preview deploy (`.github/workflows/deploy.yml`,
  every push to `main`) also runs `changelog:unreleased` before the showcase build; a GitHub API
  failure there keeps the committed section and does not fail the deploy.
- Release: `GITHUB_TOKEN=$(gh auth token) npm run generate-changelog` renders the dated
  `## [vX.Y.Z](…/tree/vX.Y.Z)` section from the same issues, replaces `Unreleased` and opens the
  `## [Unreleased]` section of the following open milestone at once. Then tag, push the tag, commit
  `CHANGELOG.md` and `gh release create`.
- Before the release PR, run `npm run sync:examples` so the examples' package versions and displayed
  version follow `@anywhere-ui/core`.
- The showcase **release notes** page (`/release-notes`, `src/app/views/ReleaseNotes/`) follows
  `CHANGELOG.md`, which the showcase build copies into `www`: every version in the changelog is
  listed with its features and fixes, so closing issues in the milestone (the preview deploy
  refreshes `Unreleased`) and `generate-changelog` at the release are all the upkeep it needs. The story
  of a release (title, summary, highlights with an icon, a link and optional media) comes from
  `src/app/data/release-notes.js`, newest first; a version without an entry still shows, with
  "AnywhereUI X" and a summary counted from its changes. `## [Unreleased]` belongs to its milestone
  (the comment the script writes under the heading): an upcoming "AnywhereUI X.Y.Z" with "Coming
  soon", with the curated story when the milestone has one; without a milestone it goes to the oldest
  curated version the changelog does not list yet, or shows as "Next". The production site is built
  only at a release (`deploy_production`), so `scripts/docs.js --live-changelog` sets
  `<meta name="any-ui-changelog-live">` and its release notes read the Unreleased section of
  `CHANGELOG.md` on `main` from `raw.githubusercontent.com` (`withLiveUnreleased`), unless that
  milestone is already released there; a failed request keeps the bundled changelog. The dev server,
  Playwright and the preview leave the meta empty.
  `npm run audit:showcase` fails when the version in `packages/core/package.json` has no entry, so
  the release PR adds it (with the version bump); screenshots are
  `src/assets/images/release-notes/<name>-light.webp` / `-dark.webp` (1600×1000, showcase-only, not
  in the npm package). The home page's "New in" strip shows the first four highlights of the newest
  curated version. `app-doc/test/release-notes.spec.ts` covers these cases.
- **What changed** (#407): `src/app/data/changes.js` lists, per showcase route, the changes a reader
  of the page should notice (`{ path, version, type, text, issue }`, `type` `new`, `updated` or
  `breaking`); the renames come from the sets of `src/app/data/deprecated-api.js` (#419; the
  audits read them through `scripts/deprecated-api.mjs`): per set, component and kind a
  deprecation in the set's minor (`deprecationChanges()`) and, once its major removed the names, a
  `breaking` removal there (`removalChanges()`; 0.13.0 → 1.0.0, #386). The sidebar and the
  `/components` cards show one badge (Breaking, New, Updated; deprecations are listed, not badged),
  a component page lists its changes under the header (`app-doc`), a guide page in its
  `<div data-page-changes></div>` and the release notes add "Deprecations and breaking changes" per
  version (`app/page-changes.js`). Only the release line of the footer version
  (`packages/core/package.json`) and newer ones show, newer ones as upcoming, so entries stay as
  history and the badges expire on their own one release later. Add a `new` entry with a new
  component or guide page and an `updated` one for a feature its page should point out;
  `npm run audit:showcase` checks the routes, sidebar links, types, versions, issues and that the
  page lists its changes. `app-doc/test/page-changes.spec.ts` and `page-changes.e2e.ts` cover it.
- **Migrating to 1.0** (#384): the guide `/migration` (`src/app/views/Migration/`) renders its rename
  tables from the sets of `deprecated-api.js` (`app/migration-guide.js`), so a rename listed there
  shows in the guide on its own, with the event names in each framework's syntax: the main tables
  list the 1.0 set (`guideSet()`, `#events`, `#parts`, `#members`) and "Deprecated since 1.0"
  (`#deprecations`, `data-migration-later`) every 1.x set, a table per kind under
  `#<kind>-<version>` (`#members-1-2-0`). `src/app/data/migration.js`
  adds only what a table cannot derive: a note on a rename and which members are methods. Get
  Started, the deprecations of a page ("How to migrate", the `anchor` of `DEPRECATION_CHANGES`) and
  the release notes link to it; the core README's "Migrating to 1.0" section has the steps.
  `npm run audit:showcase` fails when a note names no rename, `MEMBER_METHODS` disagrees with
  `docs.json`, the page lacks a kind's section or table, or a rename of the 1.0 set is missing
  from the core README's tables. #386 turned the guide from a draft into its 1.0 form (the old
  names are gone). `app-doc/test/migration.spec.ts` and `migration.e2e.ts` cover it, and
  `deprecation-sets.spec.ts` takes a test 1.2.0 set through the audit, the guide, the page
  changes, the release notes, the codemod and a simulated 2.0.0 that removes it.
- **Migration codemod** (#410): `packages/migrate` (`@anywhere-ui/migrate`, zero dependencies,
  `npx @anywhere-ui/migrate [paths] [--dry-run|--check|--json]`) rewrites the renamed names in an
  app's files. Its rules, `packages/migrate/src/rules.js`, are generated from the sets of
  `deprecated-api.js` by `codemodReleases()` of `migration.js` (`npm run build:migrate-rules`,
  `scripts/build-migrate-rules.mjs`), one entry per set; the sets stay after their major removed
  the names, so `npx @anywhere-ui/migrate` still migrates a 0.12 app after 1.0.0. A later set's
  entry has `anchors`, so its reports link to its own tables in the guide; `compileRules()`
  indexes rules for `migrateSource(source, file, rules)`, so a test can run its own. It renames on an AnywhereUI
  element (`<any-*>` or a wrapper `Any*`) every name of its component in each framework's attribute
  syntax, in script code only names that belong to AnywhereUI alone (a generic one such as `show()`,
  `isOpened` or `"accept"` is reported, `toast.show()` never), and `::part()` names; it reports the
  light DOM selectors into the inputs, the `--*RGBValue` channels and a missing `deviceMode`
  setting. `ng update @anywhere-ui/angular` runs it: `projects/anywhere-ui/schematics/` (copied by
  the `assets` of `angular.json`) holds `migration.json` (one migration per set's minor and one
  per major that removed a set's names, 1.0.0, so an app on 0.13 gets it too; named in the package's
  `"ng-update"`) and `ng-update/index.cjs`, and the Angular package depends on
  `@anywhere-ui/migrate` (`allowedNonPeerDependencies`). Tests are `packages/migrate/test/*.test.js`:
  fixtures per framework (`<name>.before.<ext>`, the reviewed `.after.<ext>` and `.reports.txt`;
  `npm -w @anywhere-ui/migrate run fixtures` rewrites the last two) and the schematic through
  Angular's `SchematicTestRunner`. `npm run audit:migrate` (CI) fails when the rules are stale, a
  rename has no fixture case, a version differs or the `ng update` wiring is incomplete. A new
  deprecation therefore needs `build:migrate-rules`, a fixture case and, for a new release, a
  migration in `migration.json`.
- `1.1.0` is released (tag `v1.1.0`, all packages on npm `latest`, milestone 1.1.0 closed): TreeTable
  (#277), InputMask, InputOtp, Rating, Message, ProgressSpinner, Avatar/AvatarGroup and Divider,
  and server-rendered object and array props (#339). `1.0.0` (tag `v1.0.0`) froze the API (#387),
  removed the names 0.13.0 deprecated (#386) and made `deviceMode: "auto"` the default (#385); its
  npm publish lost `@anywhere-ui/core` 1.0.0 (the registry burned the version), so 1.0.1 published
  every package again (#436) and the bindings' 1.0.0 versions resolve `^1.0.0` to a newer core. The
  next release is `1.2.0` (milestone 1.2.0), then 1.3.0; they follow semver.
- **Publishing** (#436): `npm run release:publish` (`scripts/publish-packages.mjs`, `-- --dry-run`
  first) publishes core, migrate, react, vue, svelte and angular (`packages/angular/dist/anywhere-ui`)
  in that order, logs npm's full output to `.publish-logs/` (git-ignored), stops at the first
  non-zero exit and waits until the registry serves each version before the next. Never publish
  through a loop that filters or pipes npm's output: that hid core's failed upload in 1.0.0.
- **Versioning** (#387): from 1.0.0 the public API follows semver; the root README's "Versioning"
  section lists what is public (tags, props and their defaults, attributes, events and their
  `detail`, methods, slots, CSS parts, Pass Through sections, seed and mobile tokens,
  `data-any-device-mode`, core's exports and entry points, the bindings' exports, the codemod CLI)
  and what is not (shadow DOM structure and its `any-*` classes, undocumented custom properties,
  private members, `docs.json`, the visual design). CONTRIBUTING.md has the rules for a PR. Before
  changing a public name or default, check which release the change targets: a patch only fixes, a
  minor adds and deprecates, a major removes, renames, changes defaults or event details and raises
  minimum versions. A breaking change outside a major goes into an issue for the next major
  instead. A deprecation keeps the old name working next to the new one, marks it `@deprecated`
  with the replacement in the text and lists the rename in the set of its minor in
  `deprecated-api.js` (#419: `{ deprecatedIn, removedIn, issues, events, parts, members }`, one set
  per release, 0.13.0 → 1.0.0 the first); the next major removes the name and adds
  `removalIssue` to the set, which turns its entries into breaking changes. `audit:api`
  (`deprecationProblems()` in `scripts/deprecated-api.mjs`) fails on a `@deprecated` name no set
  lists, on a listed name that is gone or unmarked before its major, on a removed name that comes
  back and on a set that is not a minor's, not removed by the next major or still open after it.
  A new deprecation also needs `build:migrate-rules`, a codemod fixture case and, for the first
  one of a minor, a migration in `migration.json`.
- GitHub release titles use the `AnywhereUI <version>` form (for example `AnywhereUI 0.9.0`), not the raw tag.
- Do **not** re-add `github-release-notes` (gren): it depends on `npm@6`, which lands in
  `node_modules/npm` and shadows the workflow's npm on GitHub Actions, breaking `npm -w …`.

## Generated files — do not edit by hand

`stencil build` rewrites all of these:

- `packages/core/src/components.d.ts`
- `packages/core/src/doc/docs.json` (contains build timestamp + compiler versions, so every build dirties it)
- `packages/core/src/components/**/readme.md`
- `packages/angular/projects/anywhere-ui/src/lib/directives/proxies.ts` + `directives/index.ts` (`DIRECTIVES`)
- `packages/react/src/components.ts` + `components.server.ts` (the React server wrappers; the
  hand-written `next.ts` and `next-client.ts` next to them are the `/next` and `/next-client` entries)
- `packages/vue/src/proxies.ts`

Outside `stencil build`: `packages/core/css/tailwind-parts.css` and `tailwind/parts.js`
(`scripts/tailwind-parts.mjs`) and the showcase's `src/app/tailwind/sample.css`
(`scripts/build-tailwind-sample.mjs`, tracked because the dev server Playwright starts runs no npm
script; `audit:showcase` fails when it is stale), and the codemod's `packages/migrate/src/rules.js`
(`npm run build:migrate-rules`; `audit:migrate` fails when it is stale).

Change the component sources or `stencil.config.ts` and rebuild instead. `src/components.d.ts` lists
every component (the showcase build runs last in `build.core` and the dev server writes the same
file); the bindings list only `any-*` components, which `npm run audit:packages` checks in CI.

## Package contents and size budget

- Only ES2017+ output is built (no `buildEs5`; Stencil 4 dropped the legacy browsers). The classic
  CDN entry `dist/anywhere-ui/anywhere-ui.js` (the `unpkg` file) is a small shim from
  `packages/core/cdn/` that loads `anywhere-ui.esm.js` as a module.
- `npm run audit:packages` runs `npm pack --dry-run` for `@anywhere-ui/core` after a build and fails
  above the budget in `scripts/audit-packages.mjs` (tarball, unpacked size, file count). When a change
  legitimately needs more, raise the budget in that PR and say why in the PR text.

## Component conventions

- Tag `any-<name>`, `shadow: true`, `styleUrl: "<name>.scss"`, class `Any<Name>`, root wrapper
  `any-element` + `any-component`, CSS classes prefixed `any-`. CSS shadow parts are named after the
  Pass Through sections (`part={classNames("item", sections.item.part)}`; a state adds a part next to
  the section's, such as `boxChecked` or `rootFocused`, and a forwarded part keeps the child's name:
  `exportparts="ink"`) and listed with `@part` in the class JSDoc. 1.0.0 removed the older `any-*`
  aliases (#386; `src/app/data/deprecated-api.js` keeps the renames for the guide and the codemod):
  `npm run audit:pt` and `audit:api` fail on any `any-*` part or an undocumented one. Every
  documented part must be rendered, which `npm run audit:pt` checks, and the JSDoc must sit directly above `@Component` (a helper
  between them takes the comment, and the readme, `docs.json` and API tables lose the
  overview and the parts).
- Props are documented with JSDoc comments — these become the generated readmes and `docs.json`.
- Member names (#394): a surface has `open()` / `close()` (and `toggle()`), never `show()` /
  `hide()`, and a `visible` state with `visibleChange`; a focus method is `setFocus()`, the inner native element is
  `getNativeElement()`, and every component has `anyStyle`, `styleClass`, `pt`, `unstyled`,
  `externalStyles` and `deviceMode` (`npm run audit:api` checks them). 1.0.0 removed the members
  0.13.0 renamed (#386, listed in the 1.0 set of `src/app/data/deprecated-api.js`), and a
  `@deprecated` member, event or part must be listed in a set that is not removed yet (#419):
  `audit:api` fails on an unlisted one and on an old name that comes back.
- Never name a component method or prop after an `HTMLElement`/`Object` member (`remove`, `focus`,
  `click`, `valueOf`, …): Stencil proxies members onto the host, so a private `remove()` replaced
  `Element.remove()` and the vdom could no longer unmount the element. This covers private fields
  too: in `dist/components` the instance is the host element, so a field such as `id` sets the
  host's attribute in the constructor and `document.createElement()` throws (`npm run test:ssr`
  creates every element to catch it). Props starting with `on` (`onLabel`) are treated as event
  listeners and break the React wrappers.
- **Mobile mode**: components choose a desktop or mobile presentation through `deviceMode`
  (`auto | mobile | desktop`; global config, `setDeviceMode()`, or a per-component prop that wins).
  Use the shared resolver in `utils/device-mode.ts` (`DeviceModeController`) — never add a
  `matchMedia` listener per component. The resolved mode is exposed as `data-any-device-mode` on
  `<html>` and on the host (not `device-mode`, which is the prop's own attribute) and as
  `state.deviceMode` in the PT context. The global default is `auto` since 1.0.0 (#385,
  `DEFAULT_DEVICE_MODE`): a desktop e2e test that narrows the viewport to 768px or less gets the
  mobile presentation, so a test about the desktop layout at that width sets `deviceMode="desktop"`.
  A component without its own `deviceMode` inherits the closest ancestor's (a component prop, a
  `device-mode` attribute on any element, or a portaled panel's `data-any-device-mode`), so buttons
  and inputs inside a mobile dialog follow it: pass the host as the controller's third argument and
  call `overrideChanged()` from the `deviceMode` watcher. Mobile styles that are not tokens go under
  `:host([data-any-device-mode="mobile"]:not(.any-unstyled))`, so `unstyled` drops them.
- **Seed tokens** (#388) are the public theming contract: `--any-primary-50…950` and
  `--any-primary-contrast`, `--any-surface-0…950`, `--any-text`, `--any-text-emphasis`,
  `--any-text-muted`, `--any-border`, `--any-content-bg`, `--any-field-bg`, `--any-field-border`,
  `--any-highlight-bg`/`-text`, `--any-focus-color`, `--any-error`, `--any-radius`,
  `--any-font-family`, plus the structural seeds (#459): `--any-density` (a padding multiplier:
  theme tokens and component paddings use `calc(<value> * var(--any-density, 1))`, never inside a
  mobile or `unstyled` block), `--any-border-width`, `--any-field-border-width` and
  `--any-field-radius` (the field style: outlined, filled `0 0 2px`, underlined `0 0 1px`),
  `--any-radius-lg` (containers), `--any-font-size` (`--fontSize` is its alias),
  `--any-font-family-heading`, and the optional `--any-font-weight-heading` and
  `--any-shadow-1/2/3` (raised, anchored overlay, modal), which components read with their own
  value as the fallback, so a theme without them keeps today's look. The kit themes (Haven, Ledger,
  Poster, Atelier, light and dark) set only seeds and `@include any-theme-components(<mode>)` from
  `themes/anywhere.theme-kit.scss`, which derives the component tokens the default theme still
  writes as light literals; contrast e2e tests loop over `SHOWCASE_THEMES`
  (`utils/test/themes.ts`, read from `app/data/themes.js`), so a new theme is covered once it is
  listed there. Every theme sets the color seeds; `themes/anywhere.tokens.scss` (imported before the
  themes) derives the missing primary steps with `color-mix()` / relative `hsl(from …)` and keeps the
  older names (`--primaryColor`, `--surface-border`, `--text-color`, `--inputBorder`, …) as aliases
  of the seeds, so a theme sets the seed and never the alias. Custom properties resolve where they
  are declared, so seeds are overridden on `:root` after the AnywhereUI stylesheet. Component styles
  read colors and radii through tokens (`color-mix(in srgb, var(--token) N%, transparent)` instead of
  the `--*RGBValue` triplets and `--primary-color-h/s/l` channels, removed in 1.0.0); `npm run audit:tokens`
  fails on those, and checks that every seed is listed
  in `src/app/data/seed-tokens.js` (the Theming page), that themes do not set an alias and that a
  `var(--name, fallback)` in a component reads a property something declares (otherwise the fallback
  always wins: validation errors read an undeclared `--error-color` until #395; deliberate hooks are
  listed in `HOOKS`). Invalid borders and error text use `var(--any-error, #e4677e)` (the default
  theme's value as the fallback, for a page without the theme stylesheet).
- **Cascade layers** (#389): the `anywhere-ui-component-layers` style plugin in `stencil.config.ts`
  wraps the global stylesheet and every shadow component's CSS in `@layer anywhere-ui` (after the
  order statement `@layer anywhere-ui, anywhere-ui-unstyled;`), and `UNSTYLED_RESET` in
  `utils/styles.ts` is in `anywhere-ui-unstyled`. Everything adopted later (`externalStyles`,
  `adoptStyles()`) is unlayered and wins over both, so a Pass Through class beats the component's
  look whatever its specificity. A state that hides something must therefore use `!important`
  (layered `!important` beats every later layer): the global stylesheet hides `:host [hidden]`, and
  Dialog/Drawer hide their closed mask and wrapper and an empty footer that way; do the same for a
  new hidden state a `pt` class could reach. `adoptStyles()` drops a `base` layer (Tailwind's
  preflight) and registers `@property` rules on the document (Chromium ignores them in shadow roots).
- **Mobile tokens** live in `themes/anywhere.mobile.scss` (`$any-mobile-tokens`): size tokens switch to
  touch values in a mobile scope and back to the theme's desktop values in a desktop scope. Read
  sizes through tokens, use `--anyTouchTarget` and the `any-mobile` / `any-touch-target` /
  `any-safe-area-padding` mixins, and never `env(safe-area-inset-*)` directly (the device preview
  simulates the insets through `--anySafeArea*`). `npm run audit:mobile` guards this.
- **Mobile sheets**: in mobile mode `any-overlay` presents a bottom sheet or full screen (focus trap,
  scroll lock, drag to resize between the content and the full height, swipe/backdrop/Escape). It only emits `aOnDismiss`; the owner closes it by setting
  `visible`. Owners pass `deviceMode` and `header`, spread `MOBILE_SHEET_SECTIONS` into their PT sections
  and forward them to the overlay's `pt` (a full-screen-only owner such as AutoComplete forwards just
  `sheet`, `sheetHeader`, `sheetContent`, plus `sheetFooter` when it fills the `footer` slot, as its
  multiple selection does with Done); a slotted `autofocus` element takes the sheet's initial focus
  (see `utils/overlay.md`). When the sheet closes, the owner returns the focus to its control without
  raising the on-screen keyboard (#460): a focused text field must be read-only or have
  `inputmode="none"`, otherwise the keyboard flashes; `trackFocus()` / `focusTrail()` from
  `utils/test/mobile.ts` check it in a `*.mobile.e2e.ts` test.
- **Disabled buttons and the host's click** (#458): the browser retargets a click on a disabled
  `<button>` in a shadow root to the host, so page listeners on the element would still run. A
  component that is a button stops it with `DisabledClickGuard` from `utils/disabled-click.ts`
  (Button, also while `loading`). It does not help a form-associated element: Chromium skips the
  listeners of a disabled one and still tells its ancestors.
- **Touch long press**: a component that acts on a resting finger uses `LongPressController` from
  `utils/long-press.ts` (Tooltip shows its text, ContextMenu opens its action sheet) instead of its own
  pointer timers: it cancels a press that moves (a scroll), swallows the click and the tap's focus
  after a long press, and keeps the browser's own context menu and text selection out of the way.
- **Collapsible content and slot checks**: a container that collapses (Panel, Fieldset) animates a
  wrapper's `grid-template-rows` between `0fr` and `1fr`, makes the collapsed content `inert` and
  follows the animation with `CollapseController` from `utils/collapse.ts` (it marks the expanded
  content settled, so popups inside may overflow, also without a transition under reduced motion).
  A component that hides an empty section reads which named slots have content with
  `filledSlots()` / `observeSlots()` from `utils/slots.ts` (Card, Panel, Toolbar) instead of its own
  `MutationObserver`. A container whose arrow keys move between slotted controls (Toolbar) walks
  them with `getFocusableElements()` from `utils/overlay.ts` (across slots and open shadow roots, in
  Tab order, without disabled or hidden ones), keeps every Tab stop and leaves a key alone when the
  control uses it itself (a text field, a select, a slider, or a handler that called
  `preventDefault()`).
- **Splitter** (#430): the gutter belongs to the `any-splitter-panel` before it, so the Tab order, `aria-controls`
  and the server HTML need nothing in the page's light DOM. `any-splitter` owns the sizes and hands every
  panel its place through the `@internal` prop `placement`; `splitter-layout.ts` has the arithmetic (no DOM
  state), which a panel uses itself until the splitter has run (server rendering). A panel's `size` is only
  the start size and is never written back: React sets every prop again on each render, which would undo
  the user's resize.
- **Tailwind CSS page** (`/tailwind`, `src/app/views/Tailwind/`): a guide plus a live sample in an
  iframe, `src/app/tailwind/sample.html` (Tailwind v4 with the bridge and a headless Dialog styled
  through PT classes), whose CSS is compiled from `sample.input.css`. With `?showcase=1` it follows
  the showcase theme over `postMessage` (`Tailwind.js` sends the dark mode and the computed
  `--any-primary-*` on every `data-theme`/`style` change of `<html>`; the `showcase` palette uses
  them as `--color-primary-*`), and `?dark=1` sets the dark class before the first paint; run
  `node packages/core/scripts/build-tailwind-sample.mjs` after changing either file.
- **CSS frameworks page** (`/css-frameworks`, `src/app/views/CssFrameworks/`): the Bootstrap and Bulma
  mappings and two samples, `src/app/frameworks/bootstrap.html` and `bulma.html` (the framework's
  markup next to AnywhereUI components; `frameworks/sample.js` follows the showcase's dark mode with
  `?showcase=1`). The showcase copies the frameworks' CSS from `node_modules` and the bridges (`css/`)
  into `www` (`showcaseOutputTarget.copy` in `stencil.config.ts`).
- **Showcase routing**: routes are history paths (`/components`, not `/#/components`). `scripts/docs.js` writes the deployed project base into `<meta name="any-ui-base">` and emits `www/404.html` for GitHub Pages deep links. Route changes scroll to the top unless the URL has a real anchor hash; never use `location.hash` for routes. Old `#/` links convert on startup.
- **Device preview**: `app-device-preview` renders a showcase route in an iframe inside a phone/tablet
  frame (`?embed=1` hides the showcase chrome, `section=` scrolls to a demo, `safe-*` sets
  `--anySafeArea*`; the frame raises `mobileBreakpoint` so `auto` behaves like on a touch device). It is
  the "Mobile" tab of every `supported` component and the gallery on `/mobile`; the settings panel's
  Device mode (`anywhereDeviceMode` in localStorage) switches the whole showcase. `compact` drops the
  toolbar, keeps the frame at every width and loads the iframe lazily (the live phone on the home
  page). `section=` waits for a demo section that `app-doc` renders after the view and keeps it
  aligned while the page above it grows.
- **Mobile e2e tests** are `test/<name>.mobile.e2e.ts`; Playwright runs them only in the `mobile`
  project (Pixel 7 emulation: touch, `isMobile`, 412px) and every other `*.e2e.ts` only in `desktop`.
- **Server-side rendering**: `@anywhere-ui/core/hydrate` (`renderToString`) runs every component on the
  server, where `window` and `document` exist but are Stencil's mock DOM. Keep browser-only work
  (focus, scroll lock, measuring, `matchMedia`, observers) behind `Build.isBrowser` (as
  `utils/overlay.ts` does) or in lifecycle code that only runs in the browser; never use `:scope`
  in a selector that runs while a component loads (use `directChild()` from `utils/helpers`); a
  component without shadow DOM that has light DOM children must render a `<slot />`, or the server
  marks the children `hidden`. Never add elements to a shadow component's light DOM (the page or a
  framework owns it and compares it while hydrating: React reported a mismatch for the old hidden
  form input), and keep every `dist/components` module importable in plain Node (load a library
  that touches `document` at import time with a dynamic `import()` in browser-only code, as
  VirtualScroller does with Clusterize.js). `npm run test:ssr` guards all of this.
  The hydrate module only sees attributes, so an object or array prop that holds the data a
  component renders (`options`, `items`, `nodes`, a DataTable's `value`) reads JSON from its
  attribute (#339): `@AttrDeserialize("<prop>")` returning `parseJsonAttribute(value, <default>)`
  from `utils/json-attribute.ts`. That gives the prop an attribute in `docs.json`, which
  `scripts/ssr-json-props.mjs` (`isJsonProp()`) reads, and the bindings' server integrations then
  write the prop's value as JSON (React's server wrappers set it as a property before the render).
  A new one needs a sample in `JSON_SAMPLES` of `scripts/test-ssr.mjs`, which fails otherwise. A
  component must also take such a prop after the others: a framework sets the props only once the
  element started (React after hydration), so watch it (`@Watch("options")` next to `value`, as
  Dropdown and MultiSelect do) and never assume it is set in `componentWillLoad`. Functions,
  elements and dates stay browser-only.
- **Form controls are form-associated**: `formAssociated: true`, `@AttachInternals() internals`,
  and `setFormValue(this.internals, name, value, disabled)` from `utils/helpers` in `render()`; the
  entry is submitted under the `name` prop and left out while disabled. Specs read it with
  `recordFormValues()`/`formValue()` from `utils/test/form.ts` (jsdom has no `setFormValue`);
  `utils/test/form-associated.e2e.ts` checks real `FormData`. RadioGroup is the form control of its
  radio buttons (its `disabled`, `readonly`, `required`, `invalid` and `helperText` apply to all of
  them); DatePicker submits the native date input formats (`YYYY-MM-DD`, a range as `start,end`).
  InputText, InputNumber and InputTextarea (#340) are shadow components (`delegatesFocus`) with their
  native field in the shadow root: they also hand its constraint validation to the host
  (`setFormValidity()`, so a `required` empty field still blocks the submit), give it the text of a
  `<label for>` that points to the host (`externalLabelText()`; a label outside cannot point into
  the shadow root, so `inputId` only serves the `label` prop) and have `setFocus()` /
  `getNativeElement()`. InputNumber submits the number, not the formatted text, and forwards the
  inner InputText's `wrapper`, `label`, `inputHolder` and `input` parts; a width set on its host
  reaches the input. Page CSS cannot reach inside any more: style them through their parts.
  Password (#391) renders its own native `<input type="password">` with the shared skin (like
  AutoComplete and DatePicker: InputText is always `type="text"`, and `aria-describedby` cannot
  cross into another shadow root to name the strength text) and follows the same rules; its texts
  default to the `translations` config (`passwordPrompt`, `weak`, `medium`, `strong`, `showPassword`).
  InputMask (#424) renders its own native input the same way; its mask engine
  (`components/input-mask/mask.ts`, no DOM) keeps the typed characters as a prefix of the mask's
  tokens and maps every edit (typing, paste, Backspace over a literal, an IME composition, which it
  fits when it ends) to them, and it reports `required` and an incomplete mask to the form itself
  (`valueMissing` / `patternMismatch` with the browser's own messages), because the native field
  always holds the drawn mask while it has the focus. InputOtp (#425) follows the same rules with one
  native input per cell (no gaps between the typed cells; a paste or a one-time-code autofill into
  any cell fills them all); both write their native fields' text only through their own code in
  the browser (`value={Build.isBrowser ? undefined : text}`), since a render that set it while an
  input method composed would end the composition, and share `nativeValidationMessage()` from
  `utils/helpers`. Rating (#426) is a radio group of stars (`role="radio"`, a roving tab stop) that
  reports `required` itself.
- **Label and icons of the form fields** (#431): InputText, InputNumber (through its inner InputText),
  InputTextarea (label only), Password, InputMask, AutoComplete, DatePicker, Dropdown and MultiSelect
  share `utils/form-field.tsx` (`FieldSlotsController`, `fieldClasses()`, `renderStaticLabel()`,
  `renderFloatLabel()`, `renderFieldSlot()`) and `components/input-text/form-field.scss`
  (`input-text.scss` imports it with the skin, `input-skin.scss`; a control without a label and slots
  in its box, such as Rating, imports the skin alone). A new field
  puts `fieldClasses()` on the row around its box (`any-field-row` when the row exists only for
  this, then it is `display: contents` while unused), `any-field-control` on the padded element
  with the text and sets `--any-field-end-inset` to the room its own buttons take at the end. The
  floating label is CSS only (focus, `any-field-filled`, `any-field-open`, `:has(:autofill)`), so the
  server HTML already has it in place; `floatLabelAnimation` (`slide`, `fade`, `none`) only adds a
  class, and reduced motion turns the slide into a fade. `floatLabel` is `boolean | "over" | "in" | "on"`; an attribute
  arrives as its text, so read it through `floatLabelVariant()`. The label's part is `label`, except
  in Dropdown and MultiSelect (`fieldLabel`: their `label` is the shown value). The showcase
  sections "Float label" and "Icons in the field" of all nine pages are `form-field-demo`.
- **Boolean attributes of form controls** (#446): Stencil reads a boolean attribute of a
  form-associated element as HTML does for a native field, so any string, `"false"` too, is `true`.
  A boolean prop that defaults to `true` on such a component is therefore `mutable` and listed in
  its `FalseAttributes` (`utils/false-attributes.ts`, connected in `connectedCallback`), which turns
  it off for the attribute `"false"` when the component connects and on every later attribute
  change (a `MutationObserver`); a property set keeps its value. `npm run audit:api` fails for a
  default-true boolean of a form-associated component that is not listed.
- Events use `@Event()` with the defaults (bubbling, `composed`) and a typed detail (an exported
  interface, never `any`). Names (#381): `<prop>Change` for two-way state (`valueChange`,
  `visibleChange`, `pageChange`), `aOn<Action>` for everything else (`aOnFocus`, `aOnRowClick`). A
  component that renders `any-*` children calls `containComponentEvents(this.element.shadowRoot)`
  from `utils/events.ts` in `componentDidLoad`, so their events stay inside it (a DataTable reports
  one `pageChange`, not also its Paginator's); a new event name goes into `COMPONENT_EVENTS` there.
  1.0.0 removed the old names 0.13.0 emitted next to the new ones (#386; the 1.0 set of
  `src/app/data/deprecated-api.js` keeps the renames), so every event follows the convention
  (`npm run audit:api` checks names, `composed`, details and that no old name comes back). Vue `v-model` mappings live in `vueComponentModels` in `stencil.config.ts` and
  must match the emitted event name (`valueChange`) and target prop (`value` / `checked`).
- Tests: `test/<name>.spec.tsx` using `render()` from `@stencil/vitest`; browser tests are
  `test/<name>.e2e.ts` and run with Playwright (`npm run test:e2e`).
- Adding a showcase page touches: a demo component under `app-showcase/pages/`, a view under
  `src/app/views/`, a route in `src/app/App.js`, and a sidebar link in `src/index.html`.
- The showcase stylesheet hides `<html>` (`visibility: hidden`) to avoid a flash of unstyled content;
  `src/app/App.js` reveals it after boot. Keep that in mind when the page renders blank.

## Binding packages and output-target versions

The generated wrapper APIs depend on the installed output-target versions, so keep
`stencil.config.ts` and `packages/core/package.json` in sync:

- `@stencil/react-output-target@1.x` → `reactOutputTarget({ outDir })`, requires the
  `dist-custom-elements` output target with `generateTypeDeclarations: true`. Generated wrappers import
  `@stencil/react-output-target/runtime`, so that package must be a dependency of `packages/react`, and
  the React tsconfig needs `"moduleResolution": "bundler"`.
- React SSR: `reactOutputTarget` also gets `hydrateModule: "@anywhere-ui/core/hydrate"` and
  `clientModule: "@anywhere-ui/react/next-client"`, which generates `components.server.ts`.
  `@anywhere-ui/react/next` (`next.ts`) re-exports it plus VirtualScroller
  (`excludeServerSideRenderingFor`). The custom elements are defined when the wrappers load, before
  React hydrates, so a component that renders into its light DOM would make React report a
  mismatch: `next-client.ts` wraps the `scoped` components (VirtualScroller renders after
  hydration; the inputs became shadow components in #340, so their slotted children hydrate like
  any other). A new `scoped` component needs an entry there (`audit:packages` checks it); prefer
  `shadow: true`.
- `@stencil/vue-output-target@0.15` → `vueOutputTarget({ componentCorePackage, proxiesFile, componentModels,
  includeImportCustomElements: true, customElementsDir: "dist/components" })`: every wrapper imports and
  defines its element from `dist/components` (like Angular and React), so no lazy loader runs and the
  `AnywhereUIVue` plugin only applies the config. The Vue examples app relies on this (it does not call
  `defineCustomElements()`).
  Generated proxies import `@stencil/vue-output-target/runtime` and `vue-router` types, so both are
  dependencies of `packages/vue` (vue-router is a peer of the output target).
- Vue SSR: the Nuxt module `@anywhere-ui/vue/nuxt` (`packages/vue/src/nuxt.ts`) registers a renderer
  plugin (`nuxt-renderer.ts`) that passes the HTML Nuxt rendered through `@anywhere-ui/core/hydrate`;
  pages keep the regular wrappers. The output target's own `hydrateModule` option is not used: it is
  deprecated, needs Vue's runtime compiler and still made Vue report hydration mismatches. Vue's
  server renderer writes camelCase props as lowercase attributes (`helpertext`), so the plugin renames
  them from `src/ssr-metadata.ts` (git-ignored, generated from `docs.json` by
  `packages/vue/scripts/ssr-metadata.mjs` on every Vue build). Vue's server renderer drops objects,
  so `vueOutputTarget` gets `ssrPropModule: "./ssr-prop"` (#339): the wrappers write every prop
  Stencil does not read as a plain attribute through `src/ssr-prop.ts`, which marks an object as
  JSON, and the renderer keeps it for the props in `JSON_ATTRIBUTES` (`ssr-metadata.ts`) and drops
  it for any other (`pt`). Vue compares every child while
  hydrating, so a component without shadow DOM (only VirtualScroller since #340) only
  server-renders without children; with children it goes in `<ClientOnly>` and the plugin logs an
  `[anywhere-ui]` warning otherwise (`test:ssr:apps` fails on it). The smoke apps render an
  InputText with a `slot="start"` child on the server to keep it that way.
- `@stencil/angular-output-target@1.6` → `angularOutputTarget({ componentCorePackage, directivesProxyFile,
  directivesArrayFile, valueAccessorConfigs, outputType: "standalone", customElementsDir:
  "dist/components" })`. The wrappers and value accessors are standalone and import
  `defineCustomElement` from `@anywhere-ui/core/dist/components/any-*.js`, so no loader runs.
  `AnywhereUiModule` (hand-written) imports and re-exports `DIRECTIVES` plus the value accessors;
  `provideAnywhereUI()` is the standalone setup. Angular SSR: the secondary entry
  `@anywhere-ui/angular/ssr` (`projects/anywhere-ui/ssr/`, listed in the project `package.json`
  `exports`, which the `@angular/build:library` builder reads) has
  `provideAnywhereUIServerRendering()` (a `BEFORE_APP_SERIALIZED` callback that writes the inputs
  the wrappers set as properties as attributes, from `ssr/ssr-metadata.ts`, git-ignored and
  generated from `docs.json` by `scripts/ssr-metadata.mjs` on every build) and `renderAnywhereUI()`
  for `server.ts` (the hydrate module). Angular hydration (`NG0500`) has the same limit as Vue: a
  component without shadow DOM that has children renders in the browser only (`@defer`), and the
  provider warns otherwise. The generated `@Output`s are never emitted on
  purpose: emitting would call `(event)` template handlers twice.
- `@stencil/types-output-target@1.x` → `typesOutputTarget({ svelteTypesPath, reactTypesPath })`: the Svelte
  element types for `packages/svelte` and `dist/types/react-native-types.d.ts`, the JSX types for using the
  `any-*` tags directly in React 19 (documented in the React README; apps import the file by its
  `dist/types` path from a `.d.ts` file, which core's `exports` map lists).
- Svelte SSR (`packages/svelte`, hand-written wrappers): `internal/AnyElement.svelte` sets props as
  properties in effects, which never run on the server, so in the server render it writes the string,
  number and boolean props as attributes and the JSON props (#339, `JSON_PROPS`) as JSON (names from
  `src/lib/internal/ssr-metadata.ts`, git-ignored, generated from `docs.json` by
  `scripts/ssr-metadata.mjs` on every build; a false HTML boolean attribute such as `disabled` is
  left out, because Svelte would write it as present). Angular's
  `provideAnywhereUIServerRendering()` writes them the same way (`JSON_PROPS` of its
  `ssr/ssr-metadata.ts`).
  `@anywhere-ui/svelte/kit` (`src/lib/kit.ts`) has the `handleAnywhereUI` hook, which passes the page
  SvelteKit rendered through the hydrate module, and `renderAnywhereUI(html)`. Svelte has the same
  limit as Vue and Angular, but worse: in production a failed hydration silently renders the whole
  page again, so a component without shadow DOM that has children renders in the browser only and
  the hook warns otherwise. That is only VirtualScroller (it gets its item template as a child);
  `test:ssr:apps` fails when hydration removes a server-rendered component.
- **Page-wide runtime state**: the lazy `dist` build and `dist/components` each bundle their own copy
  of the core modules, and apps can load both (`setDeviceMode` from `@anywhere-ui/core` with the
  React/Angular/Svelte wrappers). The global config, the device-mode listeners and the `toast`
  store therefore live on `globalThis.__anywhereUI` through `utils/shared.ts`; put any new
  module-level singleton there too (`utils/test/shared.spec.ts` simulates two builds).
- The Angular library uses the modern `@angular/build:library` builder; its `package.json` must expose
  `"exports": { ".": "./src/public-api.ts" }` and list `@anywhere-ui/*` as `peerDependencies`.

## Environment notes for this Windows machine

- **Node 26** is installed via nvm-windows (`nvm use 26.0.0`). If `ci`/`cargo` style errors appear about
  Node engines, the shell is still on the old Node 20.
- **npm cache**: keep it inside the workspace (`npm install --cache ./.npm-cache`) — the agent sandbox
  cannot write to `%LOCALAPPDATA%\npm-cache` (`EPERM`).
- **Lifecycle scripts / child processes**: when process spawning is restricted, install with
  `npm install --ignore-scripts` and set `PUPPETEER_SKIP_DOWNLOAD=1`. Use a normal terminal for a full
  install when native or Puppeteer dependencies are needed.
- **Stencil / Sass / ng-packagr workers**: they fork helper processes. If forking is blocked
  (`spawn EPERM`), add `--maxWorkers=0` to Stencil commands.
- **Headless browsers**: Chromium/Edge cannot run under the restricted sandbox; use full process
  permissions to take screenshots.
- **Line endings**: the history mixes CRLF and LF; whole-file diffs are often only EOL churn. Use
  `git diff --ignore-all-space` before assuming a real change.
- `src/app/css/app.css` is **tracked** although it is compiled from `src/app/scss/app.scss`;
  `npm start` watches and rewrites it.

## Testing notes

- `npm test` runs **Vitest** through `stencil-test` (`@stencil/vitest` + `stencilVitestPlugin`), then
  `vitest.config.mts` defines a single `spec` project with the `jsdom` DOM environment.
- 61 spec files, 69 tests, all green (the Playwright e2e suite adds 62 browser tests). Write a spec as:

  ```tsx
  import { describe, it, expect, render } from "@stencil/vitest";
  import "../my-component"; // side-effect import: registers the element

  describe("my-component", () => {
    it("renders", async () => {
      const { root, setProps, waitForChanges } = await render("<my-component></my-component>");
      await setProps({ label: "Hi" });
      expect(root.shadowRoot.querySelector(".label").textContent).toBe("Hi");
    });
  });
  ```

- Render with an HTML **string**, not JSX: `render(<my-component />)` produced
  `Invalid vNode child undefined` with this Stencil/Vite combination. Attributes that map to props are
  set with `setProps()` (attribute-at-construction triggers a `$instanceValues$` error in the jsdom env).
- Spec and e2e files are excluded from the library build (`packages/core/tsconfig.json`), so the Stencil
  build does not type-check them.
- Components tolerate missing props/browser APIs in the spec environment (guards for `ResizeObserver`,
  `IntersectionObserver`, missing `target`, missing nested component refs, unavailable `localStorage`,
  `getAssetPath` without a loader base), and intervals/observers are cleaned up in `disconnectedCallback`.
- E2E tests run with **Playwright** through `@stencil/playwright`:
  `npm run test:e2e` (config in `packages/core/playwright.config.ts`, specs are `*.e2e.ts`).
  The config starts/reuses the Stencil dev server and the specs use `page.setContent()` plus locator
  assertions (`await expect(page.locator("any-x")).toHaveClass(/hydrated/)`).
- Every `*.e2e.ts` imports `test` from `src/utils/test/playwright.ts` (`@stencil/playwright`'s
  `test`, or `appTest` for tests that open showcase routes with `page.goto()`), never straight from
  `@stencil/playwright` or `@playwright/test`; `utils/test/e2e-fixture.spec.ts` (Vitest) fails
  otherwise. The fixture carries the **slow-frames mode**: `E2E_SLOW_FRAMES=<ms>` runs every
  `requestAnimationFrame` callback that much later, so work a component defers to a frame (a render,
  a focus or selection after an open, a measurement) lands after the input that follows it. It found
  #361 at once, where repetition had not, and across the suite the modal overlays' lost open focus,
  TabView's arrow keys moving on from the wrong tab, `any-overlay` losing its panel and its
  `aOnShowStart`/`aOnShow` when reopened right after a close, DataTable's row editor without focus
  and Menubar closing a submenu when the sheet it left finished closing. The whole suite passes in this mode; keep it
  that way. In this mode `playwright.config.ts` gives waits more time (`expect` 15s, a test 60s),
  because every render is slower on purpose; a state that never arrives still fails.
- Two adapter quirks are handled in `playwright.config.ts`: `STENCIL_ENTRY_PATH` is set to
  `./build/anywhere-ui` after `createConfig()` (the adapter derives it from the production library
  config, which has no `www` target) and
  `use.baseURL` is `http://127.0.0.1:3333` (Stencil's default `devServer.address` is `0.0.0.0`, which a
  browser cannot load).
- Playwright browsers: `npx playwright install chromium`. On this sandboxed machine set
  `PLAYWRIGHT_BROWSERS_PATH=<repo>/.playwright-browsers` (the default `%LOCALAPPDATA%\ms-playwright` is
  not writable).
- Locally `npm run test:e2e` reuses an already running dev server, so start `npm start` first
  (Playwright's own webServer start-up is unreliable on this Windows box, while CI starts it fine).
- `.github/workflows/test.yml` runs Vitest and Playwright for every PR and push to `main`. On a PR the
  "E2E tests affected by the PR (repeated)" job also runs `npm run test:e2e:changed`: every test the
  PR affects runs 10 times (fewer, but at least 3, when a PR touches so many tests that the run would
  pass ~3000 test runs). A flaky test then gets many chances to fail on its PR instead of on `main`
  later, but repetition only raises the odds: the #358 race failed about once in 75 CI runs, which
  10 repetitions catch about one time in eight. The job then runs the affected tests once with slow
  frames (50ms), which exposes deferred-frame races on purpose. Run it locally before opening a PR
  (dev server running); `main` is the last line of defence, not the place to find these.
- **Timing-sensitive tests are deterministic.** A test that acts right after an open, an animation,
  a deferred frame or a timer must not depend on the runner being fast or slow: slow the deferred
  step down on purpose (patch `requestAnimationFrame` or the timer in `page.addInitScript`/
  `page.evaluate`, as the AutoComplete test "keys typed before the open finished are kept" does) or
  wait for the state the step produces, never a fixed `waitForTimeout` that only usually suffices.
  Playwright runs without retries on purpose: a retry would turn these bugs green.

## Known pre-existing issues

- Sass 1.108 warns that `@import` is deprecated and will be removed in Dart Sass 3. The theme files still
  use `@import`; the deprecation warnings are silenced in `stencil.config.ts` and the `sass` scripts.
- `src/index.html` loads Iconify, Prism and DocSearch from CDNs, so the showcase needs network access.
- The showcase `app/` folder keeps its browser-ready `.js` files (views, `Cities.js`, `CacheService.js`);
  the duplicate compiled `.js` files next to `.ts` sources elsewhere were removed because Vite resolves
  `.js` before `.ts` and shadowed the TypeScript modules in tests.

## Skills worth loading

- `context7-mcp` — up-to-date Stencil / Angular / Vue / React API answers (resolve library first).
- `diagnose-windows-sandbox-acl` — when file access is unexpectedly denied on Windows.
- The `office*` skills are irrelevant to this repository.
## Showcase / component acceptance checklist

Before opening a PR that adds or changes a showcase component, verify all of the
following. `npm run audit:showcase` enforces the static parts.

- [ ] `COMPONENTS` metadata entry with the final category and icon.
- [ ] Route in `src/app/App.js` and an exact sidebar link in `src/index.html`.
- [ ] `src/app/views/<Name>` page plus at least 4 `On this page` feature sections.
- [ ] Feature and API tabs resolve from `docs.json`; PT sections exist in
      `pass-through-sections.js` (and a useful `PT_DEMOS` entry when possible).
- [ ] An examples section in `packages/examples/shared/sections.js`, rendered by
      all five framework playgrounds, covered by `test.examples`. Every curated option is a public
      prop with choices the prop accepts (or `demo: true` when only the preview reads it) and every
      listed event is emitted; `audit:examples` checks both directions.
- [ ] `unstyled` has a visible reset in the component SCSS (`:host(.any-unstyled)`).
- [ ] Overlay z-index sits above the showcase topbar; top/edge overlays stay visible.
- [ ] No horizontal page/content scroll at 320–768px, including Drawer content and docs tabs.
- [ ] HTML and JavaScript code tabs are present where the demo uses an API/event.
- [ ] Light and dark themes both look intentional; reduced-motion rules exist.
- [ ] The component is listed in `src/app/data/mobile-support.js`; if its mobile mode is `supported`:
      mobile PT sections, `unstyled` reset, `test/<name>.mobile.e2e.ts`, a "mobile" showcase section, a
      `deviceMode` examples option and a light/dark check in the device preview.
- [ ] `npm run audit:showcase`, `npm run audit:demo-code`, `npm run audit:pt`, `npm run audit:inputs`, `npm run audit:mobile`, `npm run audit:packages`, `npm run audit:svelte`, `npm run audit:examples`, `npm run audit:api`, `npm run audit:tokens`, `npm run audit:migrate`, `npm run audit:changelog`, `npm run test.examples`, `npm run test:pt`, `npm run test:ssr`, `npm run test:ssr:apps`,
      `npm test` and the affected Playwright tests pass.
## Component polish rules

These are mandatory for every new component and showcase section:

- **Time follows the locale.** DatePicker time controls must use the locale 12h/24h convention (AM/PM where applicable) and expose an explicit `hourFormat` override; never hardcode 24h.
- **Validation demos use real content.** A validation demo must show a label, options, placeholder or value so the control has the normal width and is not an empty shell; validation sections are centered like every other form demo.
- **Disabled means disabled end-to-end.** A disabled component must block opening, selection, keyboard activation, clearing and API calls from every entry point. Add a regression test for it.
- **New components ship styled and visually checked.** Component SCSS must import the shared theme/input skin or define it from tokens; showcase form controls must be centered and 18rem wide like their siblings. Verify the rendered control in light and dark before merge; `audit:inputs` guards the stylesheet side.
- **Form controls share validation semantics.** Expose `invalid`, `helperText` and `required` consistently, wire `aria-invalid`/`aria-describedby`, and style helper/error text with the shared error tokens in light and dark.
- **Reuse the package primitives.** Do not use native inputs, checkboxes, selects or buttons when an `any-*` component exists. Use `any-input-text`, `any-checkbox`, `any-dropdown`, `any-button`, etc. Inside the components `audit:inputs` (`scripts/audit-native-controls.mjs`, #472) fails on a native control without a listed reason; a control that replaces one forwards its box under the section's name (`exportparts="root: timeSelect"`, the section's Pass Through as its `pt.root`).
- **Form controls use the shared input skin.** Inputs, selects and dropdown labels must use `any-inputtext` and the `--inputBgColor`, `--inputBorder`, `--inputPadding`, `--inputFocusBorderColor` and `--inputIconColor` tokens. No hardcoded light-theme colors; `audit:inputs` guards this.
- **Anchored overlays use `any-overlay`.** Dropdown, MultiSelect, DatePicker and future anchored selects must render `any-overlay` with `showAnimation`/`hideAnimation` instead of custom panels. The default is `fadeScaleIn` / `fadeScaleOut`; grow, rotate, fade and slide variants are supported.
- **PT anatomy previews always use inline mocks.** Every component — simple controls (Button, Checkbox, Slider, SelectButton…) as well as overlay, menu, table and tree components — renders a `.pt-mock` anatomy in `app-pt-demo.tsx` (+ `app-pt-demo.mock.scss`), never the real `any-*` element. Each PT section is marked by `data-pt-section`, so all parts are visible at once without depending on open state or lifecycle, and the mock looks like the real component in light and dark. Add the tag to the mock list in `renderPreview()`; `audit:pt` fails for a PT tag without a mock or with an unmarked section.
- **Basic is always the first section.** The Basic demo comes first in every On this page list; additional feature sections follow it.
- **Form demos are centered and compact.** Demo inputs use the same width as Dropdown/MultiSelect and sit centered in the showcase card.
- **Modal overlays use `OverlayController`.** Dialog, Drawer and other modal surfaces use `OverlayController`/`overlayStack` for portal, focus, Escape and scroll lock. Anchored dropdown-style panels use `any-overlay`.
- **Basic and HTML tabs are different artifacts.** `basic` is the minimal copy-paste tag; `html` is the full surrounding example with wrapper, real attributes and content. They must never be identical.
- **Demo JavaScript must be executable.** Every `javascript` code tab needs the actual data, DOM lookup and event/API call needed to reproduce the example, like the older Dropdown/Checkbox demos. No `...` placeholders or empty strings for audited components.
- **PT previews must be non-empty and complete.** Every component uses an inline anatomy mock with all sections marked; `audit:pt` and `test:pt` guard every page, and `test:pt` checks that hovering each section highlights a specific part, that the part is actually visible (non-zero size and opacity), and that it does not fall back to the whole component.
- **Pass Through demos need real data.** A PT demo with an empty tag (`<any-tree></any-tree>`) is not acceptable; seed nodes, items, columns or rows so the preview shows the component.
- **Every demo needs a heading and description.** The showcase audit enforces `app-docsectiontext` with a title and non-empty text.
- **State must be controlled and visible.** Selection, dates, filters, pagination and expansion should have a visible state line or event output in the demo.
- **Test the disabled, empty, loading, mobile and keyboard paths**, not only the happy path.
- **A component's mobile mode ships complete.** Every public component declares its mobile status in
  `src/app/data/mobile-support.js` (`planned` with a milestone, or `supported`). A `supported` component
  resolves `deviceMode` with `DeviceModeController`, lists its mobile-only Pass Through parts (`mobile: true`
  in `pass-through-sections.js`, drawn by the mobile view of the `.pt-mock` behind the PT Desktop/Mobile
  switch), keeps its `:host(.any-unstyled)` reset for the mobile presentation, ships
  `test/<name>.mobile.e2e.ts` (run by the `mobile` Playwright project: emulated phone, touch; use
  `setMobileContent()` from `utils/test/mobile.ts`, and cover `unstyled`), a "mobile" showcase section, a
  `deviceMode` examples option, and is checked in the device preview in light and dark.
  `npm run audit:mobile`, `audit:pt` and `test:pt` guard this.
