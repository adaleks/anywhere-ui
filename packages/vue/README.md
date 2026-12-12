# @anywhere-ui/vue

Vue 3 bindings for [AnywhereUI](https://github.com/adaleks/anywhere-ui). The plugin registers every Web Component as a Vue component and adds typed props, `v-model` and event handling.

## Documentation

- [Component showcase and API docs](https://adaleks.github.io/anywhere-ui-showcase-production/)
- [Interactive Vue examples](https://adaleks.github.io/anywhere-ui-examples-production/vue/)

## Install

```bash
npm install @anywhere-ui/vue @anywhere-ui/core
```

## Setup

```ts
import { createApp } from "vue";
import { AnywhereUIVue } from "@anywhere-ui/vue";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import App from "./App.vue";

const app = createApp(App);

app.use(AnywhereUIVue as any);
app.mount("#app");
```

The plugin accepts the global AnywhereUI config as a second argument:

```ts
app.use(AnywhereUIVue as any, {
  rippleEffect: false,
});
```

| Config         | Type    | Default | Description                               |
| -------------- | ------- | ------- | ----------------------------------------- |
| `rippleEffect` | boolean | `true`  | Adds the ripple effect to the components. |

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

## Events

Bind custom events with Vue's `@` syntax, for example `@a-on-click`, `@value-change`, `@visible-change` and `@a-on-item-select`.

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
