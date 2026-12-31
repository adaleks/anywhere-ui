# @anywhere-ui/react

React 18/19 bindings for [AnywhereUI](https://github.com/adaleks/anywhere-ui). The wrappers pass objects, arrays and functions as properties and expose typed event props.

## Documentation

- [Component showcase and API docs](https://adaleks.github.io/anywhere-ui-showcase-production/)
- [Interactive React examples](https://adaleks.github.io/anywhere-ui-examples-production/react/)

## Install

```bash
npm install @anywhere-ui/react
```

## Setup

Register the custom elements and load the core styles before rendering the app:

```tsx
import React from "react";
import { createRoot } from "react-dom/client";
import { setupAnywhereUIReact } from "@anywhere-ui/react";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import App from "./App";

setupAnywhereUIReact();

createRoot(document.getElementById("root")!).render(<App />);
```

`setupAnywhereUIReact()` also accepts the global AnywhereUI config:

```tsx
setupAnywhereUIReact({
  rippleEffect: false,
});
```

| Config         | Type    | Default | Description                                             |
| -------------- | ------- | ------- | ------------------------------------------------------- |
| `rippleEffect` | boolean | `true`  | Adds the ripple effect to the components.               |
| `unstyled`     | boolean | `false` | Disables component styling so you can supply your own.  |
| `pt`           | object  | —       | Global Pass Through options keyed by component section. |

## Usage

```tsx
import { AnyButton, AnyCheckbox, AnyInputText } from "@anywhere-ui/react";

export function Form() {
  const [name, setName] = React.useState("");
  const [accepted, setAccepted] = React.useState(false);

  return (
    <>
      <AnyInputText
        label="Name"
        value={name}
        onValueChange={(event) => setName(event.detail)}
      />
      <AnyCheckbox
        label="Accept terms"
        checked={accepted}
        onValueChange={(event) => setAccepted(event.detail)}
      />
      <AnyButton label="Save" onAOnClick={() => save(name, accepted)} />
    </>
  );
}
```

## Overlays

Dropdown, MultiSelect and DatePicker expose a controlled `visible` prop and
`onVisibleChange`:

```tsx
const [open, setOpen] = React.useState(false);
const [dateOpen, setDateOpen] = React.useState(false);

<AnyDropdown
  visible={open}
  onVisibleChange={(event) => setOpen(event.detail)}
  placeholder="Select a framework"
/>
<AnyDatePicker
  visible={dateOpen}
  onVisibleChange={(event) => setDateOpen(event.detail)}
/>
```

The wrappers also forward the core `open()` and `close()` methods through component refs.
`showAnimation` and `hideAnimation` accept the shared animation names (default
`fadeScaleIn` / `fadeScaleOut`).

## Events

Custom events are exposed as `on<EventName>` props, for example:

- `onAOnClick`
- `onValueChange`
- `onVisibleChange`
- `onAOnItemSelect`

The event payload is available on `event.detail`.

Since 0.13.0 every event name is `<prop>Change` or `aOn<Action>` (`onAOnRowClick`, `onAOnSlideEnd`); the
old names (`onRowClick`, `onSlideEnd`, …), which 0.13 still emitted, are gone in 1.0.0. The renames are listed in the
[core README](../core/README.md#events); `npx @anywhere-ui/migrate` rewrites them in your components
(and the renamed parts, props and methods), see [`@anywhere-ui/migrate`](../migrate/README.md).

## React 19 without the wrappers

React 19 passes objects, arrays and functions to custom elements as properties and listens to their
custom events, so the `any-*` tags also work directly in JSX. `@anywhere-ui/core` ships the JSX types
for them; only `@anywhere-ui/core` is needed.

1. Define the elements before the first render. Import them from `dist/components`, so the bundle
   contains only the components you use (or call `defineCustomElements()` from the same folder to
   register all of them):

   ```tsx
   import { defineCustomElement as defineDropdown } from "@anywhere-ui/core/dist/components/any-dropdown.js";
   import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";

   defineDropdown();
   ```

2. Add the JSX types once, in a `.d.ts` file of your app (for example `src/anywhere-ui.d.ts`; a
   `.d.ts` file keeps the import out of the JavaScript bundle):

   ```ts
   import "@anywhere-ui/core/dist/types/react-native-types";
   ```

3. Use the tags. Event props are `on` plus the exact event name (`onvalueChange`, `onaOnClick`),
   because React 19 listens to the name as written:

   ```tsx
   import type { AnyDropdownCustomEvent } from "@anywhere-ui/core";

   const cities = [{ name: "Rome", code: "RM" }, { name: "Paris", code: "PRS" }];

   export function CityPicker() {
     const [city, setCity] = React.useState<string | null>(null);
     return (
       <any-dropdown
         options={cities}
         optionLabel="name"
         optionValue="code"
         value={city}
         onvalueChange={(event: AnyDropdownCustomEvent<any>) => setCity(event.detail.value)}
       />
     );
   }
   ```

Prefer the wrappers when you support React 18 (it sets every prop as a string attribute on custom
elements), want the `onValueChange`-style event names, or call component methods through refs with
typed wrapper components. The wrappers and the plain tags can be mixed in one app. The
[React examples](https://adaleks.github.io/anywhere-ui-examples-production/react/?native) run every
component both ways (`?native` switches to the plain tags).

## Tailwind CSS

With Tailwind CSS v4, import `@anywhere-ui/core/css/tailwind.css` after `tailwindcss` in your
stylesheet and the components take your theme's primary color, surfaces, radius and dark mode (v3:
the `@anywhere-ui/core/tailwind` plugin); `bg-any-primary`, `rounded-any`, `part-root:` and the other
utilities work in your markup. For Tailwind classes in Pass Through options, bring the stylesheet into
the components once, with `adoptStyles()` (from `@anywhere-ui/core/dist/components`, the build the
wrappers use, so the lazy loader stays out of the bundle):

```ts
// Vite
import { adoptStyles } from "@anywhere-ui/core/dist/components";
import tailwind from "./index.css?inline";
adoptStyles(tailwind);

// Next.js: in a client component, the stylesheets the page links
useEffect(() => {
  adoptStyles(...document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'));
}, []);
```

See the [core README](https://github.com/adaleks/anywhere-ui/tree/main/packages/core#tailwind-css)
and the [Tailwind CSS page](https://adaleks.github.io/anywhere-ui-showcase-production/tailwind).

## Server-side rendering (Next.js)

`@anywhere-ui/react/next` has the same components for React server components (the Next.js App
Router). On the server every component is rendered with `@anywhere-ui/core/hydrate`, shadow
components as Declarative Shadow DOM, so the HTML Next.js sends already shows them with their
styles; in the browser they hydrate into the regular wrappers.

```tsx
// app/layout.tsx
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";

// app/page.tsx (a server component)
import { AnyButton, AnyCheckbox, AnyInputText } from "@anywhere-ui/react/next";

export default function Page() {
  return (
    <form>
      <AnyInputText name="name" label="Name" value="Ada" />
      <AnyCheckbox name="terms" label="Accept the terms" checked />
      <AnyButton label="Save" />
    </form>
  );
}
```

Client components (`"use client"`) import from `@anywhere-ui/react/next` as well and use state and
events as usual (`onAOnClick`, `onValueChange`).

- Object and array props (`options`, `items`, a DataTable's `value` and `columns`) reach the server
  render: the server wrappers set them on the element before it renders, so it draws their data.
- Overlays and modals render closed on the server and open in the browser.
- VirtualScroller renders in the browser after hydration (it builds its rows around the children
  you pass). Every other component hydrates with the children you pass, such as an icon in
  `AnyInputText`'s `slot="start"`: the inputs keep their field in the shadow root, so React's
  children stay React's.
- The Next.js smoke app in this repository (`packages/ssr/next`) is built, served and checked in CI
  by `npm run test:ssr:apps`.

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
