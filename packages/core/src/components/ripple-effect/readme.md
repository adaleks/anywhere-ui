# any-ripple-effect



<!-- Auto Generated Below -->


## Overview

RippleEffect adds an ink ripple to its parent element.

A mouse or pen starts the ripple on press. A finger starts it after a short
rest (or at once when it lifts sooner), and a touch that moves or scrolls
shows none, so the ripple never fires while the page scrolls and never
delays the tap. In mobile mode (`deviceMode`) the ink stays while a finger
holds the element and fades when it lifts.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                                                                                              | Type                                | Default     |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the component.                                                                                                                                                                                                                                                                                           | `any`                               | `null`      |
| `deviceMode`     | `device-mode` | Presentation: in `mobile` the ink stays while a finger holds the element and fades when it lifts; `desktop` plays the ripple once and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. A touch never ripples during a scroll in any mode. | `"auto" \| "desktop" \| "mobile"`   | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                               | `AnywhereStyle[]`                   | `null`      |
| `pt`             | --            | Pass Through options for the ripple sections.                                                                                                                                                                                                                                                                            | `AnyRippleEffectPassThroughOptions` | `null`      |
| `type`           | `type`        | Sets the type of ripple-effect: `bounded` starts at the pointer, `unbounded` from the parent's corner.                                                                                                                                                                                                                   | `"bounded" \| "unbounded"`          | `"bounded"` |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                  | `boolean`                           | `undefined` |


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

### Graph
```mermaid
graph TD;
  any-button --> any-ripple-effect
  any-listbox --> any-ripple-effect
  any-tab-view --> any-ripple-effect
  style any-ripple-effect fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
