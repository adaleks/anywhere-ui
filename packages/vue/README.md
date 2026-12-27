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

- The server only sees attributes: object and array props (`options`, `items`) are applied when the
  component hydrates.
- Overlays and modals render closed on the server and open in the browser.
- InputText, InputNumber, InputTextarea and VirtualScroller have no shadow DOM: they render their
  markup around their children in the light DOM, which Vue cannot hydrate. Without children they
  server-render like the others; with children (VirtualScroller's item template, an InputText
  `slot="start"` element) put them in `<ClientOnly>`. The server logs an `[anywhere-ui]` warning
  when one is not.
- The Nuxt smoke app in this repository (`packages/ssr/nuxt`) is built, served and checked in CI
  by `npm run test:ssr:apps`.

## Upgrading from 0.11

Up to 0.11 the `AnywhereUIVue` plugin loaded every component through the lazy loader. The wrappers
now define their elements from `@anywhere-ui/core/dist/components`, and the plugin only applies the
config. If you use the plain `<any-*>` tags without importing their wrappers, add the
`defineCustomElements()` call above.

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
