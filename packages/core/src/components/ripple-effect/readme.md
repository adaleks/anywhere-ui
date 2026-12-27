# any-ripple-effect



<!-- Auto Generated Below -->


## Overview

RippleEffect adds an ink ripple to its parent element.

A mouse or pen starts the ripple on press. A finger starts it after a short
rest (or at once when it lifts sooner), and a touch that moves or scrolls
shows none, so the ripple never fires while the page scrolls and never
delays the tap. In mobile mode (`deviceMode`) the ink stays while a finger
holds the element and fades when it lifts.

The ink takes the text color (`currentColor`) of the element it decorates,
so it shows on filled, text and outlined surfaces in light and dark themes;
set the `--rippleColor` custom property on the element or an ancestor to
choose the color.

The ripple is short press feedback, so it also plays when the system asks
for reduced motion (`prefers-reduced-motion`); turn it off everywhere with
the `rippleEffect: false` config.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                                                                                              | Type                                | Default     |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the component.                                                                                                                                                                                                                                                                                           | `any`                               | `null`      |
| `deviceMode`     | `device-mode` | Presentation: in `mobile` the ink stays while a finger holds the element and fades when it lifts; `desktop` plays the ripple once and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. A touch never ripples during a scroll in any mode. | `"auto" \| "desktop" \| "mobile"`   | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                               | `AnywhereStyle[]`                   | `null`      |
| `pt`             | --            | Pass Through options for the ripple sections.                                                                                                                                                                                                                                                                            | `AnyRippleEffectPassThroughOptions` | `null`      |
| `styleClass`     | `style-class` | Style class of the component.                                                                                                                                                                                                                                                                                            | `any`                               | `null`      |
| `type`           | `type`        | Sets the type of ripple-effect: `bounded` starts at the pointer, `unbounded` from the parent's corner.                                                                                                                                                                                                                   | `"bounded" \| "unbounded"`          | `"bounded"` |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                  | `boolean`                           | `undefined` |


## Shadow Parts

| Part        | Description                              |
| ----------- | ---------------------------------------- |
| `"any-ink"` | Deprecated: use `ink`; removed in 1.0.0. |
| `"ink"`     | The ripple ink element.                  |
| `"root"`    | The ripple host.                         |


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
