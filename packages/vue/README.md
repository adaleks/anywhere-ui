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

Dropdown and MultiSelect expose a controlled `isOpened` prop and `open()` / `close()` methods.
DatePicker uses `visible` with `visibleChange`:

```vue
<script setup lang="ts">
import { ref } from "vue";

const open = ref(false);
const dateOpen = ref(false);
</script>

<template>
  <AnyDropdown :is-opened="open" placeholder="Select a framework" />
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

## Upgrading from 0.11

Up to 0.11 the `AnywhereUIVue` plugin loaded every component through the lazy loader. The wrappers
now define their elements from `@anywhere-ui/core/dist/components`, and the plugin only applies the
config. If you use the plain `<any-*>` tags without importing their wrappers, add the
`defineCustomElements()` call above.

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
