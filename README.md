# AnywhereUI

[![npm version](https://img.shields.io/npm/v/@anywhere-ui/core/latest.svg)](https://www.npmjs.com/package/@anywhere-ui/core)
[![npm downloads](https://img.shields.io/npm/dm/@anywhere-ui/core.svg)](https://www.npmjs.com/package/@anywhere-ui/core)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Tests](https://github.com/adaleks/anywhere-ui/actions/workflows/test.yml/badge.svg?branch=main)](https://github.com/adaleks/anywhere-ui/actions/workflows/test.yml)

**Rich Web Components. Any Framework.**

AnywhereUI is a set of customizable [Web Components](https://www.webcomponents.org/introduction)
built with [Stencil](https://stenciljs.com/), with thin bindings for Angular, React, Vue and Svelte.
Style it once with CSS variables and use it everywhere — no framework lock-in.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/showcase-dark.png">
  <img src="assets/readme/showcase-light.png" alt="AnywhereUI showcase: landing page with live components, themes and framework bindings">
</picture>

- **Live demo:** [production](https://adaleks.github.io/anywhere-ui-showcase-production/) ·
  [preview](https://adaleks.github.io/anywhere-ui-showcase-preview/)
- **Documentation:** [Get Started](https://adaleks.github.io/anywhere-ui-showcase-production/setup),
  [Components](https://adaleks.github.io/anywhere-ui-showcase-production/components),
  [Theming](https://adaleks.github.io/anywhere-ui-showcase-production/theming)
- **What's new:** [Release notes](https://adaleks.github.io/anywhere-ui-showcase-production/release-notes) with the highlights of every version ·
  [CHANGELOG.md](CHANGELOG.md)

## Features

- Framework agnostic Web Components — use them in Angular, React, Vue, Svelte or plain HTML
- 51 components: Message, ProgressSpinner, Avatar, Divider, Card, Panel, Fieldset, Toolbar, Splitter, InputMask, InputOtp, Rating, AutoComplete, Password, DatePicker, SelectButton, ToggleButton, Slider, Tag, Chip, DataTable, TreeTable, Tree, Accordion, TabView, Dropdown, MultiSelect, overlays, navigation and more
- [Mobile mode](#mobile-mode) for every component: bottom sheets, action sheets, stacked DataTable cards,
  full-screen search, touch targets and safe areas, switched with one `deviceMode` setting
- [Server-side rendering](#server-side-rendering) with Declarative Shadow DOM, ready for Next.js, Nuxt,
  Angular SSR and SvelteKit
- Form-associated controls: inputs, selects, switches and pickers submit with a plain `<form>` and `FormData`,
  and share `invalid`, `helperText` and `required`
- Shared `any-overlay` engine with automatic positioning, flip and selectable open/close animations
- Inputs themed through shared `--input*` tokens in light and dark mode
- Theming through CSS variables and shadow parts: 8 color themes, light and dark modes
- [Tailwind CSS](#tailwind-css) v4 and v3: a theme bridge, `any-*` utilities, a `part-<name>:` variant
  and Tailwind classes in Pass Through options
- [Bootstrap and Bulma](#bootstrap-and-bulma) theme bridges: the components follow the framework's colors,
  radius, font and dark mode
- Pass Through (`pt`) and fully unstyled modes
- Accessible, keyboard friendly and written in TypeScript
- Small bindings for Angular, React, Vue and Svelte on top of the same core; React 19 apps can also use the
  `any-*` tags directly with typed JSX

## Packages

| Project     | Package                                                                      | Version                                                                                                                        | Links                                     |
| ----------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------- |
| **Core**    | [`@anywhere-ui/core`](https://www.npmjs.com/package/@anywhere-ui/core)       | [![version](https://img.shields.io/npm/v/@anywhere-ui/core/latest.svg)](https://www.npmjs.com/package/@anywhere-ui/core)       | [`README.md`](packages/core/README.md)    |
| **Angular** | [`@anywhere-ui/angular`](https://www.npmjs.com/package/@anywhere-ui/angular) | [![version](https://img.shields.io/npm/v/@anywhere-ui/angular/latest.svg)](https://www.npmjs.com/package/@anywhere-ui/angular) | [`README.md`](packages/angular/README.md) |
| **React**   | [`@anywhere-ui/react`](https://www.npmjs.com/package/@anywhere-ui/react)     | [![version](https://img.shields.io/npm/v/@anywhere-ui/react/latest.svg)](https://www.npmjs.com/package/@anywhere-ui/react)     | [`README.md`](packages/react/README.md)   |
| **Vue**     | [`@anywhere-ui/vue`](https://www.npmjs.com/package/@anywhere-ui/vue)         | [![version](https://img.shields.io/npm/v/@anywhere-ui/vue/latest.svg)](https://www.npmjs.com/package/@anywhere-ui/vue)         | [`README.md`](packages/vue/README.md)     |
| **Svelte**  | [`@anywhere-ui/svelte`](https://www.npmjs.com/package/@anywhere-ui/svelte)   | [![version](https://img.shields.io/npm/v/@anywhere-ui/svelte/latest.svg)](https://www.npmjs.com/package/@anywhere-ui/svelte)   | [`README.md`](packages/svelte/README.md)  |
| **Migrate** | [`@anywhere-ui/migrate`](https://www.npmjs.com/package/@anywhere-ui/migrate) | [![version](https://img.shields.io/npm/v/@anywhere-ui/migrate/latest.svg)](https://www.npmjs.com/package/@anywhere-ui/migrate) | [`README.md`](packages/migrate/README.md) |

## Quick start

### Vanilla / any bundler

```bash
npm i @anywhere-ui/core
```

```js
import { defineCustomElements } from "@anywhere-ui/core/loader";

defineCustomElements();
```

```html
<any-button label="Hello" icon="fa-solid:hand"></any-button>
```

### Angular

```bash
npm i @anywhere-ui/core @anywhere-ui/angular
```

```ts
// main.ts: standalone app
import { bootstrapApplication } from "@angular/platform-browser";
import { provideAnywhereUI } from "@anywhere-ui/angular";

bootstrapApplication(App, { providers: [provideAnywhereUI()] });

// app.ts: import the components (and value accessors) a template uses
@Component({
  selector: "app-root",
  imports: [FormsModule, AnyInputText, TextValueAccessor],
  template: `<any-input-text [(ngModel)]="value" placeholder="Type here"></any-input-text>`,
})
export class App {
  value = "";
}
```

NgModule apps import `AnywhereUiModule.forRoot()` instead. See the
[Angular README](packages/angular/projects/anywhere-ui/README.md) for forms (including Signal Forms)
and events.

### React

```bash
npm i @anywhere-ui/core @anywhere-ui/react
```

```tsx
import { setupAnywhereUIReact, AnyButton } from "@anywhere-ui/react";

setupAnywhereUIReact();

export const App = () => <AnyButton label="Hello" />;
```

React 19 can also use the `any-*` tags directly, without the wrappers: `@anywhere-ui/core` ships
their JSX types (see the [React README](packages/react/README.md#react-19-without-the-wrappers)).

### Vue

```bash
npm i @anywhere-ui/core @anywhere-ui/vue
```

```vue
<script setup lang="ts">
import { AnyButton } from "@anywhere-ui/vue";
</script>

<template>
  <AnyButton label="Hello" />
</template>
```

Each wrapper defines its custom element when it is imported, so the bundle contains only the
components you use; the optional `AnywhereUIVue` plugin applies the global config.

### Svelte

```bash
npm i @anywhere-ui/core @anywhere-ui/svelte
```

```ts
// main.ts
import { setupAnywhereUISvelte } from "@anywhere-ui/svelte";

setupAnywhereUISvelte();
```

```svelte
<script lang="ts">
  import { AnyButton } from "@anywhere-ui/svelte";
</script>

<AnyButton label="Hello" />
```
## Theming

Components consume the theme through a few seed tokens, so you can override just what you need:

```css
:root,
:root[data-theme] {
  --any-primary-500: #16a34a;
  --any-primary-600: #12823b; /* hover */
  --any-primary-700: #0f6b31; /* active */
  --any-radius: 6px;
}
```

AnywhereUI ships 16 named themes (`data-theme` on `<html>`): the violet, purple and Bootstrap
palettes, and four that change shape, density, type and elevation as well as color: Haven (soft
modern), Ledger (compact corporate), Poster (bold editorial) and Atelier (elegant minimal), each in
light and dark. Structural seeds (`--any-density`, `--any-border-width`, `--any-field-border-width`,
`--any-radius-lg`, `--any-font-family-heading`, `--any-shadow-1` … `3`) let your own theme do the
same. The showcase adds surface presets, design themes (Material / Sharp / Soft) and typography
styles. See the
[Theming page](https://adaleks.github.io/anywhere-ui-showcase-production/theming) for the full token list,
or the theme sources in [`packages/core/src/themes`](packages/core/src/themes).

## Tailwind CSS

The components can take their colors, radius, font and dark mode from your Tailwind theme:

```css
/* Tailwind CSS v4 */
@layer theme, base, anywhere-ui, components, utilities;
@import "tailwindcss";
@import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
@import "@anywhere-ui/core/css/tailwind.css";
```

Tailwind CSS v3 uses the plugin `require("@anywhere-ui/core/tailwind")`. Both add utilities for the
AnywhereUI tokens (`bg-any-primary`, `text-any-muted`, `rounded-any`, …) and a `part-<name>:`
variant, and `adoptStyles()` brings your stylesheet into the components for Tailwind classes in Pass
Through options. See the [core README](packages/core/README.md#tailwind-css) and the
[Tailwind CSS page](https://adaleks.github.io/anywhere-ui-showcase-production/tailwind).

## Bootstrap and Bulma

Apps built with Bootstrap 5.3 or Bulma 1.x load one more stylesheet after the framework and AnywhereUI,
and the components follow the framework's theme and dark mode:

```css
@import "@anywhere-ui/core/css/bootstrap.css"; /* or */
@import "@anywhere-ui/core/css/bulma.css";
```

See the [core README](packages/core/README.md#bootstrap-and-bulma) and the
[CSS frameworks page](https://adaleks.github.io/anywhere-ui-showcase-production/css-frameworks).

## Mobile mode

Every component has a desktop and a touch presentation with the same element, props, events and Pass Through
sections. Menus open as action sheets, selects and pickers as bottom sheets you can drag between the content
and the full height, DataTable becomes stacked cards, AutoComplete searches full screen, and touch targets and
safe areas follow the mobile tokens.

```js
import { setupConfig, setDeviceMode } from "@anywhere-ui/core";

setupConfig({ deviceMode: "auto", mobileBreakpoint: 768 }); // phones and touch-only devices
setDeviceMode("mobile"); // or switch at runtime; a component's own device-mode attribute wins
```

`auto` is the default since 1.0.0; `setupConfig({ deviceMode: "desktop" })` keeps the desktop presentation
everywhere. See the
[Mobile Mode guide](https://adaleks.github.io/anywhere-ui-showcase-production/mobile) for the sheets, the tokens and a live device preview of every component.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/readme/mobile-dark.png">
  <img src="assets/readme/mobile-light.png" alt="AnywhereUI mobile mode: DataTable stacked cards, a ContextMenu action sheet and the AutoComplete full-screen search on phones">
</picture>

## Server-side rendering

`@anywhere-ui/core/hydrate` renders every component to Declarative Shadow DOM, so the server HTML is styled
before JavaScript runs and hydrates without a mismatch. Each binding ships the integration for its framework:

| Framework   | Setup                                                                                                    |
| ----------- | -------------------------------------------------------------------------------------------------------- |
| Next.js     | import the components from `@anywhere-ui/react/next` ([React README](packages/react/README.md))           |
| Nuxt        | `modules: ["@anywhere-ui/vue/nuxt"]` ([Vue README](packages/vue/README.md))                               |
| Angular SSR | `provideAnywhereUIServerRendering()` from `@anywhere-ui/angular/ssr` ([Angular README](packages/angular/README.md)) |
| SvelteKit   | `export { handleAnywhereUI as handle } from "@anywhere-ui/svelte/kit"` ([Svelte README](packages/svelte/README.md)) |

## Migrating to 1.0

0.13.0, the 1.0 release candidate, renamed events, CSS parts, props and methods and kept their old
names next to the new ones; 1.0.0 removes the old names and makes `deviceMode: "auto"` the default. The
[Migrating to 1.0 guide](https://adaleks.github.io/anywhere-ui-showcase-production/migration) lists
every rename and the other changes from 0.12; the
[core README](packages/core/README.md#migrating-to-10) has the steps. A codemod rewrites the renames
in your files, in every framework's syntax, and lists what needs a hand
([`@anywhere-ui/migrate`](packages/migrate/README.md)):

```sh
npx @anywhere-ui/migrate --dry-run   # then without --dry-run to write the changes
ng update @anywhere-ui/angular       # Angular: runs it as a migration of the update
```

## Versioning

From 1.0.0 AnywhereUI follows [semantic versioning](https://semver.org/). All packages
(`@anywhere-ui/core`, `angular`, `react`, `vue`, `svelte` and `migrate`) are released together with
the same version.

**The public API** is what semver covers:

- the custom element tags (`any-*`) and their props, attributes, events (names and `detail`
  types), methods and slots, and the props' default values;
- the CSS parts (`::part()`) and the Pass Through sections (`pt` keys) with the context they get;
- the seed tokens (`--any-primary-*`, `--any-surface-*`, `--any-text`, …, listed on the
  [Theming page](https://adaleks.github.io/anywhere-ui-showcase-production/theming)) and the
  documented theme variables, the mobile tokens and the `data-any-device-mode` attribute;
- the exported functions, types and objects of `@anywhere-ui/core` (`setupConfig`,
  `setDeviceMode`, `setMobileBreakpoint`, `adoptStyles`, `toast`, …) and its documented entry
  points (`/hydrate`, `/loader`, `/dist/components`, the CSS files);
- the exports of the binding packages (`@anywhere-ui/angular` and `/ssr`, `@anywhere-ui/react`,
  `/next` and `/next-client`, `@anywhere-ui/vue` and `/nuxt`, `@anywhere-ui/svelte` and `/kit`)
  and the `@anywhere-ui/migrate` command line.

**Not public**, and free to change in any release: the DOM structure inside a shadow root, the
`any-*` classes there, undocumented custom properties, private members (and anything not in the
generated API docs), `docs.json` and the look of a component (spacing, colours and animations follow
the design; restyle through parts, `pt` and tokens rather than inner selectors).

**What a release may change:**

| Release | Example | May contain |
| ------- | ------- | ----------- |
| Patch | 1.0.1 | bug fixes that keep the public API |
| Minor | 1.1.0 | new components, props, events, parts, tokens and options; deprecations |
| Major | 2.0.0 | removals and renames, changed defaults or event details, higher minimum versions of Node and the frameworks |

**Deprecations:** a minor release can deprecate a public name. The old name keeps working next to
its replacement until the next major release removes it; it is marked `@deprecated` in the types,
listed under "Deprecations and breaking changes" in the
[release notes](https://adaleks.github.io/anywhere-ui-showcase-production/release-notes), on its
component page and under "Deprecated since 1.0" in the
[migration guide](https://adaleks.github.io/anywhere-ui-showcase-production/migration#deprecations),
and `npx @anywhere-ui/migrate` (or `ng update @anywhere-ui/angular`) renames it. A
major release then lists the removal as a breaking change. See [CONTRIBUTING.md](CONTRIBUTING.md#versioning-and-the-public-api)
for what this means for a pull request.

## Components

`AutoComplete` · `Checkbox` · `Dropdown` · `InputSwitch` · `InputText` · `InputTextarea` · `InputNumber` · `Password` · `InputMask` · `InputOtp` · `Rating` ·
`DatePicker` · `Listbox` · `MultiSelect` · `RadioButton` · `SelectButton` · `Slider` · `ToggleButton` ·
`Button` · `VirtualScroller` · `Paginator` · `ConfirmDialog` · `Skeleton` · `ProgressBar` · `Accordion` ·
`Tree` · `DataTable` · `TreeTable` · `TabView` · `Badge` · `Tag` · `Chip` · `RippleEffect` · `Dialog` · `Drawer` ·
`Tooltip` · `Popover` · `Menu` · `Menubar` · `Breadcrumb` · `ContextMenu` · `Toast` · `Message` ·
`ProgressSpinner` · `Avatar` · `AvatarGroup` · `Divider`

Every component is documented with live examples, an API table, events, CSS custom properties and
shadow parts:

![Component documentation](assets/readme/docs-dark.png)

## Examples

Every binding has an interactive playground with live options and an event debug log under
[`packages/examples`](packages/examples): `npm run example:react`, `example:vue`, `example:angular`,
`example:svelte` or `example:vanilla`.

The assembled multi-framework site is live at
[examples preview](https://adaleks.github.io/anywhere-ui-examples-preview/) and
[examples production](https://adaleks.github.io/anywhere-ui-examples-production/):

[Vanilla](https://adaleks.github.io/anywhere-ui-examples-preview/vanilla/) ·
[React](https://adaleks.github.io/anywhere-ui-examples-preview/react/) ·
[Vue](https://adaleks.github.io/anywhere-ui-examples-preview/vue/) ·
[Angular](https://adaleks.github.io/anywhere-ui-examples-preview/angular/) ·
[Svelte](https://adaleks.github.io/anywhere-ui-examples-preview/svelte/)

## Development

Requirements: **Node.js >= 22.22.3** (the repository uses Node 26 via `.nvmrc`) and npm 11 workspaces.

```bash
npm install        # install all workspaces
npm start          # Stencil dev server + Sass watch on http://127.0.0.1:3333
npm run build      # production build of the core and the framework bindings
npm test           # unit tests (Vitest via @stencil/vitest)
npm run test:e2e   # browser tests (Playwright via @stencil/playwright)
npm run test:e2e:changed  # repeats the e2e tests your branch affects (catches timing bugs)
```

The showcase app lives in `packages/core` (`src/app`, `src/components/app-showcase`), while the
component sources and themes live in `packages/core/src/components` and `packages/core/src/themes`.

## Contributing

Issues and pull requests are welcome. `main` is protected: create a branch, push it and open a PR.
Please add tests for component changes and run `npm test` before opening the PR. For repository
conventions and the release workflow, see [AGENTS.md](AGENTS.md).

## License

[MIT](LICENSE)
