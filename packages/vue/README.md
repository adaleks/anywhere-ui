# @anywhere-ui/vue

Vue 3 bindings for [AnywhereUI](https://github.com/adaleks/anywhere-ui). Every Web Component has a Vue wrapper with typed props, `v-model` and event handling; a wrapper defines its custom element when it is imported, so the bundle contains only the components you use.

## Documentation

- [Component showcase and API docs](https://adaleks.github.io/anywhere-ui-showcase-production/)
- [Interactive Vue examples](https://adaleks.github.io/anywhere-ui-examples-production/vue/)

## Install

```bash
npm install @anywhere-ui/vue @anywhere-ui/core
```

## Setup

Load the core styles once and import the wrappers you use (see [Usage](#usage)); nothing has to be
registered:

```ts
import { createApp } from "vue";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import App from "./App.vue";

createApp(App).mount("#app");
```

The optional `AnywhereUIVue` plugin applies the global AnywhereUI config:

```ts
import { AnywhereUIVue } from "@anywhere-ui/vue";

app.use(AnywhereUIVue as any, {
  rippleEffect: false,
});
```

| Config         | Type    | Default | Description                                             |
| -------------- | ------- | ------- | ------------------------------------------------------- |
| `rippleEffect` | boolean | `true`  | Adds the ripple effect to the components.               |
| `unstyled`     | boolean | `false` | Disables component styling so you can supply your own.  |
| `pt`           | object  | —       | Global Pass Through options keyed by component section. |

## Usage

```vue
<script setup lang="ts">
import { ref } from "vue";
import { AnyButton, AnyCheckbox, AnyInputText } from "@anywhere-ui/vue";

const name = ref("");
const accepted = ref(false);
</script>

<template>
  <AnyInputText v-model="name" label="Name" />
  <AnyCheckbox
    :checked="accepted"
    label="Accept terms"
    @value-change="accepted = $event.detail"
  />
  <AnyButton label="Save" @a-on-click="save" />
</template>
```

## Overlays

Dropdown, MultiSelect and DatePicker expose a controlled `visible` prop with `visibleChange`;
they also have `open()` / `close()` methods:

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(false);
const dateOpen = ref(false);
</script>

<template>
  <AnyDropdown :visible="open" @visible-change="open = $event.detail" placeholder="Select a framework" />
  <AnyDatePicker :visible="dateOpen" @visible-change="dateOpen = $event.detail" />
</template>
```

`showAnimation` and `hideAnimation` accept the shared animation names (default
`fadeScaleIn` / `fadeScaleOut`).

## Events

Bind custom events with Vue's `@` syntax, for example `@a-on-click`, `@value-change`, `@visible-change` and `@a-on-item-select`.

## Plain `<any-*>` tags

The wrappers define their own elements. To use the plain tags in templates as well, register the
elements once (all of them, or one by one with `defineCustomElement` from
`@anywhere-ui/core/dist/components/any-<name>.js`) and tell Vue they are custom elements:

```ts
import { defineCustomElements } from "@anywhere-ui/core/dist/components/index.js";

defineCustomElements();
```

```ts
// vite.config.ts
vue({ template: { compilerOptions: { isCustomElement: (tag) => tag.startsWith("any-") } } });
```

## Tailwind CSS

With Tailwind CSS v4, import `@anywhere-ui/core/css/tailwind.css` after `tailwindcss` in your
stylesheet and the components take your theme's primary color, surfaces, radius and dark mode (v3:
the `@anywhere-ui/core/tailwind` plugin); `bg-any-primary`, `rounded-any`, `part-root:` and the other
utilities work in your markup. For Tailwind classes in Pass Through options, bring the stylesheet into
the components once, with `adoptStyles()` (from `@anywhere-ui/core/dist/components`, the build the
wrappers use, so the lazy loader stays out of the bundle):

```ts
// main.ts (Vite)
import { adoptStyles } from "@anywhere-ui/core/dist/components";
import tailwind from "./style.css?inline";
adoptStyles(tailwind);
```

See the [core README](https://github.com/adaleks/anywhere-ui/tree/main/packages/core#tailwind-css)
and the [Tailwind CSS page](https://adaleks.github.io/anywhere-ui-showcase-production/tailwind).

## Server-side rendering (Nuxt)

Add the `@anywhere-ui/vue/nuxt` module and keep using the wrappers from `@anywhere-ui/vue`:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ["@anywhere-ui/vue/nuxt"],
  css: ["@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css"],
});
```

```vue
<script setup lang="ts">
import { AnyButton, AnyInputText } from "@anywhere-ui/vue";

const name = ref("Ada");
</script>

<template>
  <AnyInputText v-model="name" label="Name" helper-text="Rendered on the server" />
  <AnyButton label="Save" />
</template>
```

The module passes the HTML Nuxt renders through `@anywhere-ui/core/hydrate`, so every component
arrives as Declarative Shadow DOM with its styles and the page looks right before any JavaScript
runs; in the browser the wrappers hydrate it, with `v-model` and events as usual. It also tells the
Vue compiler that plain `<any-*>` tags are custom elements. The client bundle does not include the
hydrate module.

- The object and array props that hold a component's data (`options`, `items`, `nodes`, a
  DataTable's `value` and `columns`) are written as JSON attributes, which the server render reads,
  so it draws the data. Other objects (`pt`, `anyStyle`) and functions (`rowClass`, a menu item's
  `command`) are applied when the component hydrates.
- Overlays and modals render closed on the server and open in the browser.
- VirtualScroller has no shadow DOM: it renders its rows around its item template in the light DOM,
  which Vue cannot hydrate, so put it in `<ClientOnly>`. The server logs an `[anywhere-ui]` warning
  when it is not. Every other component, InputText with a `slot="start"` element included,
  server-renders and hydrates with its children.
- The Nuxt smoke app in this repository (`packages/ssr/nuxt`) is built, served and checked in CI
  by `npm run test:ssr:apps`.

## Upgrading to 1.0

0.13.0 renamed the events, CSS parts, props and methods that did not follow the conventions and kept
the old names working; 1.0.0 removes them. `npx @anywhere-ui/migrate` rewrites them in your `.vue` files
(`@row-click` → `@a-on-row-click`, `:is-opened` → `:visible`, `::part(any-button)` → `::part(root)`)
and lists what needs a hand; `--dry-run` shows the changes first. See the
[Migrating to 1.0 guide](https://adaleks.github.io/anywhere-ui-showcase-production/migration).

## Upgrading from 0.11

Up to 0.11 the `AnywhereUIVue` plugin loaded every component through the lazy loader. The wrappers
now define their elements from `@anywhere-ui/core/dist/components`, and the plugin only applies the
config. If you use the plain `<any-*>` tags without importing their wrappers, add the
`defineCustomElements()` call above.

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
