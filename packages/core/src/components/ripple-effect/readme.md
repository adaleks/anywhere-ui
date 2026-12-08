# any-ripple-effect



<!-- Auto Generated Below -->


## Overview

RippleEffect adds an ink ripple to its parent element.

## Properties

| Property         | Attribute   | Description                                                             | Type                                | Default     |
| ---------------- | ----------- | ----------------------------------------------------------------------- | ----------------------------------- | ----------- |
| `anyStyle`       | `any-style` | Inline style of the component.                                          | `any`                               | `null`      |
| `externalStyles` | --          | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`                   | `null`      |
| `pt`             | --          | Pass Through options for the ripple sections.                           | `AnyRippleEffectPassThroughOptions` | `null`      |
| `type`           | `type`      | Sets the type of ripple-effect:                                         | `"bounded" \| "unbounded"`          | `"bounded"` |
| `unstyled`       | `unstyled`  | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                           | `undefined` |


## Shadow Parts

| Part        | Description             |
| ----------- | ----------------------- |
| `"any-ink"` | The ripple ink element. |
| `"ink"`     | The ripple ink element. |
| `"root"`    | The ripple host.        |


## Dependencies

### Used by

 - [any-button](../button)
 - [any-listbox](../listbox)
 - [any-tab-view](../tab-view)
 - [ripple-effect-basic](../app-showcase/pages/ripple-effect/ripple-effect-basic)

### Graph
```mermaid
graph TD;
  any-button --> any-ripple-effect
  any-listbox --> any-ripple-effect
  any-tab-view --> any-ripple-effect
  ripple-effect-basic --> any-ripple-effect
  style any-ripple-effect fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
