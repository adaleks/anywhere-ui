---
name: new-component
description: Scaffold and fully wire a new AnywhereUI `any-*` Web Component — Stencil source, SCSS, PT options, spec + e2e tests, showcase demo/view/route/sidebar/metadata, Pass Through registry, examples playground section, Svelte wrapper and Angular example registration. Use when the user asks to add/create a new component.
argument-hint: <kebab-name> [category]
---

# New AnywhereUI component

Argument: `$ARGUMENTS` → `<name>` in kebab-case without the `any-` prefix (e.g. `color-picker`),
optional showcase category (`Form`, `Data`, `Panel`, `Overlay`, `Menu`, `Messages`, `Misc` — check the
existing values in `packages/core/src/app/data/components-meta.js`).

Derived names: tag `any-<name>`, class `Any<Pascal>`, folder `packages/core/src/components/<name>/`,
demo tag `<name>-demo`, view `src/app/views/<Pascal>/`, route `/<name>`.

## 0. Before writing code

1. Pick the closest existing component as the template and read it fully (the reference for the
   current rules is `autocomplete` — commit `038e65c` touched every file this skill lists; run
   `git show --stat 038e65c` to see the full set). Overlay-style: `dropdown`/`autocomplete`;
   modal: `dialog`/`drawer`; data: `data-table`/`tree`; simple: `badge`/`skeleton`.
2. Confirm the public API (props, events, methods, parts) with the user if it is not obvious.
3. Check the Node version is 26 (`node -v`).

## 1. Core component (`packages/core/src/components/<name>/`)

- `<name>.tsx` — `@Component({ tag: "any-<name>", styleUrl: "<name>.scss", shadow: true })`, root
  wrapper classes `any-element any-component any-<name>`, JSDoc on **every** prop/event (they become
  readme + `docs.json`), `@part` tags in the class JSDoc for every exposed part.
- Shared props every component gets: `anyStyle`, `styleClass`, `pt`, `unstyled`, `externalStyles`
  (see `utils/pt.ts` `getPT/splitPT/classNames/mergeStyles`, `utils/styles.ts applyShadowStyles`).
- Form controls also get: `value` (mutable) + `valueChange`, `disabled`, `readonly`, `required`,
  `invalid`, `helperText`, `name`, `inputId`, `aOnFocus`/`aOnBlur`; wire `aria-invalid` and
  `aria-describedby`; make it form-associated (`formAssociated: true`, `@AttachInternals()
  internals`, `setFormValue(this.internals, name, value, disabled)` from `utils/helpers` in
  `render()`) and add it to `utils/test/form-associated.e2e.ts`; never append elements to the host's
  light DOM.
- **Disabled means disabled end-to-end**: block opening, selection, keyboard, clear and public methods.
- Anchored panels → `any-overlay` with `showAnimation="fadeScaleIn"` / `hideAnimation="fadeScaleOut"`.
  Modal surfaces → `OverlayController` / `overlayStack` (`utils/overlay.ts`).
- Reuse primitives (`any-input-text`, `any-button`, `any-checkbox`, `any-listbox`…), never native ones.
- Guard browser APIs (`ResizeObserver`, `IntersectionObserver`, `localStorage`) and clean up timers and
  observers in `disconnectedCallback`.
- `<name>-pt.ts` — `Any<Pascal>PassThroughOptions extends PTOptions` with one documented `PTSection`
  per part.
- `<name>.scss` — `@import "../../themes/anywhere.globals.scss";` (+ `../input-text/input-text.scss`
  for inputs); only theme tokens (`--inputBgColor`, `--inputBorder`, `--inputPadding`,
  `--inputFocusBorderColor`, `--inputIconColor`, `--text-color`…), a `:host(.any-unstyled)` reset,
  `@media (prefers-reduced-motion: reduce)` rules, dark theme must look intentional.
- Mobile mode: add the tag to `src/app/data/mobile-support.js` (`planned` + milestone, or `supported`).
  When `supported`: `@Prop() deviceMode?: DeviceMode` resolved with `DeviceModeController`
  (`utils/device-mode.ts`, host attribute `data-any-device-mode`; pass `() => this.element` so the
  component inherits an ancestor's mode, and call `overrideChanged()` from the `deviceMode` watcher;
  copy `any-button` / `any-input-text`), sizes through the mobile tokens
  (`themes/anywhere.mobile.scss`) and the `any-mobile` / `any-touch-target` / `any-safe-area-padding`
  mixins, mobile-only PT parts marked `mobile: true` in `pass-through-sections.js`, and an `unstyled`
  reset that also covers the mobile presentation.
- If it is a form control with v-model, add it to `vueComponentModels` (and the Angular
  `valueAccessorConfigs`) in `packages/core/stencil.config.ts`.

## 2. Tests

- `test/<name>.spec.tsx` — Vitest via `@stencil/vitest`, `render("<any-<name>></any-<name>>")` with an
  HTML **string**, props via `setProps()`. Cover render, main event, disabled, empty state.
- `test/<name>.e2e.ts` — Playwright via `@stencil/playwright`, with `test` imported from
  `../../../utils/test/playwright` (the shared fixture; a Vitest guard checks it): `page.setContent`, wait for
  `toHaveClass(/hydrated/)`, set props with `page.evaluate(Object.assign…)`. Cover the happy path,
  keyboard, disabled (regression), empty/loading, and a 320px viewport when layout matters.
- `test/<name>.mobile.e2e.ts` (when the mobile mode is `supported`) — runs in the `mobile` Playwright
  project (emulated phone, touch). Start with `setMobileContent(page, html)` from `utils/test/mobile.ts`;
  cover tap, the mobile presentation, disabled, keyboard and `unstyled`.

## 3. Showcase (`packages/core/src/`)

- Demo: `components/app-showcase/pages/<name>/<name>-demo/<name>-demo.tsx` (`shadow: false,
  scoped: true`, props `textId`/`textTitle`). Per section id return `code = { basic, html, javascript }`:
  `basic` = minimal tag, `html` = full wrapper example (never identical to basic), `javascript` =
  executable code with real data, DOM lookup and event/API calls — no `...`. Each section renders
  `app-docsectiontext` with a title and description, a visible state/event line, and form controls are
  centered at 18rem. **Basic is the first section**; at least 4 sections total.
- View: `app/views/<Pascal>/<Pascal>.html` (`<app-doc id="app-doc" docTitle header description
  github-page>`) and `<Pascal>.js` (extends `AbstractView`, sets `apiDocs = ["any-<name>"]` and `docs`
  with `{ id, label, component: "<name>-demo" }`).
- Route + import in `app/App.js`; sidebar link `<a href="/<name>" class="nav__link" data-link>` in
  `index.html` in the right category; `COMPONENTS` entry in `app/data/components-meta.js`
  (`name, path, category, icon: "fa-solid:…", description`); a `new` entry for the route in
  `app/data/changes.js` (version of the open milestone, the issue), which badges it in the sidebar,
  and the `## [Unreleased]` section of `CHANGELOG.md`, which shows it as coming soon in the release
  notes: `GITHUB_TOKEN=$(gh auth token) npm run changelog:unreleased -- --closes <issue>`
  (`npm run audit:changelog` checks it).
- PT: sections in `app/data/pass-through-sections.js`, a demo with real data in `app/data/pt-demos.js`,
  and **always** an inline `.pt-mock` anatomy (never the real element, also for simple controls) in
  `components/app-showcase/doc/app-pt-demo/app-pt-demo.tsx` (tag added to the mock list in
  `renderPreview()` + a `mockMarkup()` branch) and `app-pt-demo.mock.scss`; every PT section marked with
  `data-pt-section` and styled like the real component. `audit:pt` enforces this.
- Demo-specific styles go to `app/scss/_demo.scss` (compiled into the tracked `app/css/app.css`).
- Overlays must sit above the showcase topbar; no horizontal scroll at 320–768px.

## 4. Frameworks and examples

- `npm run build.core` → regenerates `components.d.ts`, `docs.json`, readmes, Angular/React/Vue proxies
  (never edit those by hand).
- Svelte: `packages/svelte/src/lib/components/Any<Pascal>.svelte` (copy a sibling wrapper) + export in
  `packages/svelte/src/lib/index.ts`; mention it in `packages/svelte/README.md`.
- Examples: section in `packages/examples/shared/sections.js` (`id, title, tag, description, model,
  initial, events, options[]` — every public prop needs a control or must be explicitly skipped in
  `scripts/audit-example-api.mjs`; a curated option must be a public prop, with choices the prop
  accepts, or be marked `demo: true` when only the preview reads it). When the demo needs children, a trigger button or value
  conversions, add a tree to `packages/examples/shared/previews.js`; every chapter renders it
  through its own binding, so there is no per-framework demo code. Events are logged from the
  generated API automatically. A value/checked component also goes into `vueComponentModels` and
  the Angular value accessors in `stencil.config.ts`.
- Update the guard scripts' component lists if they are hard-coded (`scripts/audit-*.mjs`) and the
  component counts in `README.md`, `packages/core/README.md`, `packages/examples/README.md`.
- `npm run sync:examples`.

## 5. Verify

Run `/preflight` (or the commands in AGENTS.md → acceptance checklist). Then check the page visually in
light and dark at http://127.0.0.1:3333/<name> (desktop and 375px). Leave everything uncommitted and
summarise what was added; ask before `/ship`.
