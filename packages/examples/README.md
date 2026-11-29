# AnywhereUI examples

Small framework examples that consume the **local workspace packages** (`@anywhere-ui/core`,
`@anywhere-ui/angular`, `@anywhere-ui/react`, `@anywhere-ui/vue`) and render the same set of
components: all 14 core components (button, input text, input textarea, input number, input switch,
checkbox, radio button, dropdown, listbox, multiselect, tab view, virtual scroller, badge and ripple
effect), plus a theme switcher and live value outputs.

| Example | Stack | Dev server |
| ------- | ----- | ---------- |
| `vanilla` | plain HTML + TypeScript + Vite | http://localhost:3101 |
| `react` | React 19 + Vite | http://localhost:3102 |
| `vue` | Vue 3 + Vite | http://localhost:3103 |
| `angular` | Angular 22 (standalone + NgModule proxies) | http://localhost:3104 |
| `svelte` | Svelte 5 (wrapper components) | http://localhost:3105 |

## Running

The examples link to the local packages, so build the core and the bindings first:

```bash
npm install
npm run build            # core + framework bindings
npm run example:vanilla  # or example:react / example:vue / example:angular / example:svelte
```

Build every example at once:

```bash
npm run build.examples
```

## Notes

- The Vite examples import `@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css` for the theme tokens
  and register the elements with `defineCustomElements()` (React/Vue via their wrappers).
- The Angular example bootstraps the Stencil loader **outside** the Angular bundle via
  `public/bootstrap-elements.js`. Bundling the loader duplicates the Stencil runtime and makes the
  lazy entries fail with an `externalRuntime` error, so `scripts/sync-core.mjs` copies the loader and
  `dist/esm` chunks into `public/` before `ng serve` / `ng build`.
- `npm run build` in the repository root is required after changing the library before the examples
  pick up the new output.
- The Svelte example uses the wrapper components from `@anywhere-ui/svelte` (`bind:value` /
  `bind:checked`), so it needs the Svelte package to be built as well.
