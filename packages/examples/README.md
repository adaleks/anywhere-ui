# AnywhereUI examples

A multi-framework playground for the AnywhereUI web components. Every framework chapter shows the
same 37 components with:

- a live preview,
- an **Options** panel that toggles the component props on and off,
- an **Events** debug log with the timestamp, event name and payload (and a clear button),
- the current bound value.

The 37 components are Button, InputText, InputTextarea, InputNumber, DatePicker, InputSwitch,
SelectButton, ToggleButton, Slider, Checkbox, RadioButton, Dropdown, Listbox, MultiSelect, TabView, Tree, DataTable, Paginator,
VirtualScroller, Badge, Tag, Chip, RippleEffect, Dialog, Drawer, Tooltip, Popover, Menu, Menubar, Breadcrumb,
ContextMenu, Toast, AutoComplete, Accordion, ConfirmDialog, ProgressBar and Skeleton.

| Chapter | Stack | Dev server | Accent |
| ------- | ----- | ---------- | ------ |
| `vanilla` | plain custom elements + TypeScript + Vite | http://localhost:3101 | purple |
| `react` | React 19 + Vite | http://localhost:3102 | cyan |
| `vue` | Vue 3 + Vite | http://localhost:3103 | green |
| `angular` | Angular 22, custom elements + direct DOM props | http://localhost:3104 | red |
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
