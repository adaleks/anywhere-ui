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

Dropdown and MultiSelect expose a controlled `isOpened` prop. DatePicker uses `visible` and
`onVisibleChange`:

```tsx
const [open, setOpen] = React.useState(false);
const [dateOpen, setDateOpen] = React.useState(false);

<AnyDropdown isOpened={open} placeholder="Select a framework" />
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

## License

MIT © [Adaleks Technology](https://github.com/adaleks)
