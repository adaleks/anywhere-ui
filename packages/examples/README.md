# AnywhereUI examples

A multi-framework playground for the AnywhereUI web components. Its job is to show every component
with all its props, styles and events, and to make any difference between the framework bindings
visible. Every chapter shows the same 37 components in a full-width layout:

- a sidebar with search and the showcase categories (a dot marks mobile-ready components);
- a top bar to switch the framework (the component stays selected), the theme, the global device
  mode and the preview width;
- the live preview on the theme's own surface;
- an inspector with **Props** (grouped: component, demo, state, mobile, style and Pass Through, and
  every other public prop), **Events** (every event of every component in the preview, with
  counts and a filter) and **State** (what the binding passed next to what the element holds;
  a ≠ row is a binding or component anomaly).

The shell (`shared/playground.js`) is written once in plain DOM. Each chapter is only an adapter
that renders the framework-neutral preview tree (`shared/previews.js`) through its own binding.
The controls come from `shared/sections.js` plus the generated API: a curated option must be a
public prop of the component (choices included), unless it is marked `demo: true` because only the
preview reads it (`itemCount`, `disableSecond`); `npm run audit:examples` enforces this.

Each chapter renders the tree through its binding:

| Chapter | Renders through | Model binding |
| ------- | --------------- | ------------- |
| `vanilla` | plain custom elements (`shared/dom-renderer.js`) | property + `valueChange` |
| `react` | `@anywhere-ui/react` wrappers, `on<Event>` props; `?native` renders the plain `<any-*>` tags without the wrappers (React 19, `on` + the exact event name) | controlled prop + `onValueChange` |
| `vue` | `@anywhere-ui/vue` proxies in a render function | `v-model` (`modelValue`) |
| `angular` | `@anywhere-ui/angular` standalone components (`createComponent`, `setInput`), `provideAnywhereUI()`; `?ngmodule` runs the same playground through `AnywhereUiModule.forRoot()` | input + `(valueChange)` |
| `svelte` | `@anywhere-ui/svelte` wrappers | `bind:value` / `bind:checked` |

The **Binding** select in the toolbar switches between the ways a chapter can set up its binding
(React: wrappers or `?native` tags; Angular: standalone or `?ngmodule`); each choice reloads the same
section with its query.

Props a component changes itself (`mutable` in the API: `value`, `visible`, `isOpened`,
`activeIndex`, …) are read back from the element before every render, like an application that
listens to the component's events, so a framework that re-applies props on each render (React)
never resets them. An inspector edit is the only thing that pushes a new value.

`npm run test.examples` runs every component in every chapter: it must render, report no State
mismatch or binding anomaly, apply `unstyled`, and its scenario (open, select, close, type, click
…) must produce the same state and the same events as in the vanilla chapter. The React chapter
runs twice (wrappers and `?native`), the Angular chapter runs twice (standalone and `?ngmodule`),
and `angular/?forms` checks that `ngModel`, reactive forms and Signal Forms (`[formField]`) read
and write the form components, in a zoneless app, and that a `(valueChange)` template binding fires
once per event.

| Chapter | Stack | Dev server | Accent |
| ------- | ----- | ---------- | ------ |
| `vanilla` | plain custom elements + TypeScript + Vite | http://localhost:3101 | purple |
| `react` | React 19 + Vite | http://localhost:3102 | cyan |
| `vue` | Vue 3 + Vite | http://localhost:3103 | green |
| `angular` | Angular 22 + `@anywhere-ui/angular` | http://localhost:3104 | red |
| `svelte` | Svelte 5 wrappers from `@anywhere-ui/svelte` | http://localhost:3105 | orange |

The shared component metadata, controls and playground styles live in `shared/` and are copied into
each app by `scripts/sync-example-shared.mjs` (runs automatically before `dev`/`build`).

## Development

Build the core and the bindings first, then start a chapter:

```bash
npm install
npm run build
npm run example:react   # or example:vanilla / example:vue / example:angular / example:svelte
```

The Stencil dev server (`npm start`) and the framework examples can run at the same time: the dev
build keeps the production `dist` and `dist-custom-elements` outputs, so the examples keep using the
last `npm run build.core` result while the showcase reloads live.

## Build all chapters

```bash
npm run build.examples      # each app into its own dist folder
```

## Deployment site

`npm run build.examples.site` builds every chapter with a deployment base path and assembles the
landing page plus one folder per framework:

```bash
EXAMPLES_BASE=/anywhere-ui-examples-preview/ npm run build.examples.site
# output: packages/examples/dist-examples
```

GitHub Actions workflow `.github/workflows/deploy-examples.yml` publishes that output:

- `push` to `main` → `anywhere-ui-examples-preview` (`EXAMPLES_DEPLOY_KEY`)
- `release` `v*` → `anywhere-ui-examples-production` (`EXAMPLES_DEPLOY_KEY_PROD`)

Both repositories need to exist and serve GitHub Pages from their default branch.
