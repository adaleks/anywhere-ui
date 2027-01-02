# @anywhere-ui/svelte

Svelte 5 bindings for [AnywhereUI](https://github.com/adaleks/anywhere-ui). Every public AnywhereUI
component has a wrapper component with Svelte-native props, events and bindings. Raw `any-*` tags
remain available for custom markup with the generated native types.

## Documentation

- [Component showcase and API docs](https://adaleks.github.io/anywhere-ui-showcase-production/)
- [Interactive Svelte examples](https://adaleks.github.io/anywhere-ui-examples-production/svelte/)

## Install

```bash
npm install @anywhere-ui/svelte @anywhere-ui/core
```

## Setup

Register the custom elements once, before mounting the app:

```ts
import { mount } from "svelte";
import { setupAnywhereUISvelte } from "@anywhere-ui/svelte";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import App from "./App.svelte";

await setupAnywhereUISvelte();

mount(App, { target: document.getElementById("app")! });
```

## Usage

```svelte
<script lang="ts">
  import {
    AnyButton,
    AnyCheckbox,
    AnyDropdown,
    AnyInputText,
  } from "@anywhere-ui/svelte";

  let name = $state("");
  let accepted = $state(false);
  let framework = $state(null);

  const options = [
    { label: "Angular", value: "angular" },
    { label: "React", value: "react" },
    { label: "Vue", value: "vue" },
    { label: "Svelte", value: "svelte" },
  ];
</script>

<AnyInputText label="Name" bind:value={name} />
<AnyCheckbox binary label="Accept terms" bind:checked={accepted} />
<AnyDropdown placeholder="Framework" {options} bind:value={framework} />
<AnyButton label="Save" onAOnClick={() => console.log(name, accepted, framework)} />
```

Every wrapper supports:

- `bind:value` (or `bind:checked` for the boolean controls)
- `bind:visible` for `AnyDialog`, `AnyDrawer`, `AnyConfirmDialog` and `AnyPopover`
- `onValueChange` callback when you need the raw `CustomEvent`
- normal attributes such as `class`, `id`, `style` and ARIA attributes
- every component prop, including ones a wrapper does not list (`styleClass`, `anyStyle`, `pt`,
  `helperText`, …), applied as a DOM property; array/object props (`options`, `items`) too
- `on<Event>` callbacks for any component event (`onAOnFocus`, `onPageChange`, …)

## Components

`AnyAutocomplete`, `AnySelectButton`, `AnyToggleButton`, `AnySlider`, `AnyRating`, `AnyButton`, `AnyInputText`, `AnyInputTextarea`, `AnyInputNumber`, `AnyPassword`, `AnyInputMask`, `AnyInputOtp`, `AnyInputSwitch`, `AnyCheckbox`,
`AnyRadioGroup`, `AnyRadioButton`, `AnyDropdown`, `AnyListbox`, `AnyMultiselect`, `AnyDatePicker`,
`AnyTabView`, `AnyTabPanel`, `AnyVirtualScroller`, `AnyAvatar`, `AnyAvatarGroup`, `AnyBadge`, `AnyTag`, `AnyChip`, `AnyRippleEffect`, `AnyDialog`,
`AnyDrawer`, `AnyTooltip`, `AnyPopover`, `AnyMenu`, `AnyMenubar`, `AnyBreadcrumb`, `AnyContextmenu`,
`AnyMessage`, `AnyToast`, `AnyAccordion`, `AnyAccordionPanel`, `AnyDivider`, `AnyCard`, `AnyPanel`, `AnyFieldset`, `AnyToolbar`, `AnySplitter`, `AnySplitterPanel`, `AnyTree`, `AnyTreeTable`, `AnyDataTable`, `AnyPaginator`,
`AnyProgressBar`, `AnyProgressSpinner`, `AnySkeleton` and `AnyConfirmDialog`.

The form fields take `label`, `floatLabel` (`"over"`, `"on"`, `"in"`) and children for their
`fieldStart` and `fieldEnd` slots; spread the slot attribute, since a static `slot="…"` under a
component is Svelte's own slot:

```svelte
<AnyInputText bind:value={city} label="City" floatLabel="on">
  <i {...{ slot: "fieldStart" }} class="iconify" data-icon="fa-solid:map-marker-alt"></i>
</AnyInputText>
```

`AnyPassword`, `AnyInputMask` and `AnyInputOtp` support `bind:value`; its `footer` snippet fills the strength panel's `footer` slot
(a requirements list, for example):

```svelte
<AnyPassword bind:value={password} feedback toggleMask>
  {#snippet footer()}
    <ul>
      <li>At least 8 characters</li>
    </ul>
  {/snippet}
</AnyPassword>
```

`AnyCard` takes the title and subtitle as the `header` and `subtitle` props; its `media` snippet
fills the card's `header` slot (an image above the body; give it `width: 100%`) and its `footer`
snippet the `footer` slot. For markup in the `title` or `subtitle` slot, spread the attribute
(`<h3 {...{ slot: "title" }}>Order #1042</h3>`), since a static `slot="…"` under a component is
Svelte's own slot:

```svelte
<AnyCard header="Bamboo Watch" subtitle="Accessories">
  {#snippet media()}
    <img src="/bamboo-watch.jpg" alt="Bamboo watch" style="width: 100%" />
  {/snippet}
  <p>A light watch with a bamboo case.</p>
  {#snippet footer()}
    <AnyButton label="Add to cart" />
  {/snippet}
</AnyCard>
```

`AnyPanel` and `AnyFieldset` support `bind:collapsed` (with `toggleable`); the panel's `icons` and
`footer` snippets fill its `icons` and `footer` slots:

```svelte
<AnyPanel header="Filters" toggleable bind:collapsed>
  {#snippet icons()}
    <AnyButton label="Reset" styleClass="any-button-text" />
  {/snippet}
  <p>The filters.</p>
</AnyPanel>
```

`AnyToolbar`'s `start`, `center` and `end` snippets fill its groups (children without a snippet
join the start group); each control in a snippet is its own item of the group:

```svelte
<AnyToolbar ariaLabel="Files">
  {#snippet start()}
    <AnyButton label="New" />
    <AnyButton label="Open" styleClass="any-button-outlined" />
  {/snippet}
  {#snippet end()}
    <AnyButton label="Share" />
  {/snippet}
</AnyToolbar>
```

`AnySplitter` divides its space between its `AnySplitterPanel` children; `onAOnResizeEnd` gets the
new sizes, and `stateKey` keeps them for the next visit:

```svelte
<AnySplitter stateKey="files" style="height: 20rem" onAOnResizeEnd={(event) => (sizes = event.detail.sizes)}>
  <AnySplitterPanel size={30} minSize={20}>Files</AnySplitterPanel>
  <AnySplitterPanel minSize={30}>Preview</AnySplitterPanel>
</AnySplitter>
```

`AnyDatePicker` supports `bind:value` and `bind:visible`, and its children can fill the
`footer` slot (`<div slot="footer">…</div>`); `AnyConfirmDialog` supports
`bind:visible`. `AnyDropdown` and `AnyMultiSelect` support `bind:value` and `bind:visible` too,
and have `open()` / `close()` methods. Overlay animation names are shared (`showAnimation` / `hideAnimation`, default
`fadeScaleIn` / `fadeScaleOut`).

## Tailwind CSS

With Tailwind CSS v4, import `@anywhere-ui/core/css/tailwind.css` after `tailwindcss` in your
stylesheet and the components take your theme's primary color, surfaces, radius and dark mode (v3:
the `@anywhere-ui/core/tailwind` plugin); `bg-any-primary`, `rounded-any`, `part-root:` and the other
utilities work in your markup. For Tailwind classes in Pass Through options, bring the stylesheet into
the components once, with `adoptStyles()` (from `@anywhere-ui/core/dist/components`, the build the
wrappers use, so the lazy loader stays out of the bundle):

```ts
// +layout.svelte (Vite)
import { adoptStyles } from "@anywhere-ui/core/dist/components";
import tailwind from "../app.css?inline";
adoptStyles(tailwind);
```

See the [core README](https://github.com/adaleks/anywhere-ui/tree/main/packages/core#tailwind-css)
and the [Tailwind CSS page](https://adaleks.github.io/anywhere-ui-showcase-production/tailwind).

## Server-side rendering (SvelteKit)

The wrappers render on the server: their string, number and boolean props are written as the
components' attributes, and the object and array props that hold a component's data (`options`,
`items`, `nodes`, a DataTable's `value` and `columns`) as JSON attributes. Add the `handle` hook from `@anywhere-ui/svelte/kit` and every component in
the page SvelteKit renders comes out with its markup and styles as Declarative Shadow DOM
(`@anywhere-ui/core/hydrate`), so the page looks right before any JavaScript runs; the components
hydrate in the browser.

```ts
// src/hooks.server.ts
export { handleAnywhereUI as handle } from "@anywhere-ui/svelte/kit";

// or together with your own hooks
import { sequence } from "@sveltejs/kit/hooks";
import { handleAnywhereUI } from "@anywhere-ui/svelte/kit";

export const handle = sequence(handleAnywhereUI, myHandle);
```

Register the elements and load the theme in the root layout (registering does nothing on the
server):

```svelte
<!-- src/routes/+layout.svelte -->
<script lang="ts">
  import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
  import { setupAnywhereUISvelte } from "@anywhere-ui/svelte";

  let { children } = $props();
  setupAnywhereUISvelte();
</script>

{@render children()}
```

Another server can pass a rendered page through `renderAnywhereUI(html)` from the same entry.

- Other objects (`pt`, `anyStyle`) and functions (`rowClass`, a menu item's `command`) reach the
  components when they hydrate in the browser; overlays and modals render closed on the server.
- `AnyVirtualScroller` has no shadow DOM and renders its rows into its light DOM, around the item
  template it gets as a child, which Svelte cannot hydrate: it would render the whole page again.
  Render it in the browser only; the hook logs an `[anywhere-ui]` warning otherwise. Every other
  component hydrates with its children, such as a raw `<any-input-text>` with a `slot="start"`
  child (Svelte takes a `slot` attribute under a wrapper component as its own slot):

  ```svelte
  <script lang="ts">
    import { onMount } from "svelte";
    let mounted = $state(false);
    onMount(() => (mounted = true));
  </script>

  {#if mounted}
    <AnyVirtualScroller {items} itemSize={32} />
  {/if}
  ```

- `@sveltejs/kit` is an optional peer dependency: only the `/kit` entry needs it.

## Upgrading to 1.0

0.13.0 renamed the events, CSS parts, props and methods that did not follow the conventions and kept
the old names working; 1.0.0 removes them. `npx @anywhere-ui/migrate` rewrites them in your `.svelte` files
(`onSlideEnd` → `onAOnSlideEnd`, `bind:isOpened` → `bind:visible`, `on:nodeExpand` →
`on:aOnNodeToggle`) and lists what needs a hand; `--dry-run` shows the changes first. See the
[Migrating to 1.0 guide](https://adaleks.github.io/anywhere-ui-showcase-production/migration).

## Typing the raw custom elements

The wrapper components ship their own prop types. If you also use the raw `any-*` tags in a Svelte
template, import the generated native types once (for example in `src/main.ts`):

```ts
import "@anywhere-ui/svelte/native-types";
```

The file is generated by `@stencil/types-output-target` during the core build.
