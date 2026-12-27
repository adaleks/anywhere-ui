# any-popover



<!-- Auto Generated Below -->


## Overview

Popover displays interactive content anchored to a trigger. In mobile mode
(`deviceMode`) it opens in a bottom sheet instead, with a header, a close
button and a backdrop; a swipe down, the backdrop and Escape close it.

Use a `trigger` slot or the `target` prop. The default slot is the content.

## Properties

| Property            | Attribute             | Description                                                                                                                                                                                                                                                                        | Type                                                                                                                                                                 | Default          |
| ------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `anyStyle`          | `any-style`           | Inline style of the popover panel.                                                                                                                                                                                                                                                 | `any`                                                                                                                                                                | `null`           |
| `ariaLabel`         | `aria-label`          | Accessible label for the popover. In mobile mode it is also the title of the bottom sheet when `header` is not set.                                                                                                                                                                | `string`                                                                                                                                                             | `null`           |
| `closeOnEscape`     | `close-on-escape`     | Whether Escape closes the popover.                                                                                                                                                                                                                                                 | `boolean`                                                                                                                                                            | `true`           |
| `contentStyleClass` | `content-style-class` | Style class of the content area.                                                                                                                                                                                                                                                   | `string`                                                                                                                                                             | `null`           |
| `deviceMode`        | `device-mode`         | Desktop or mobile presentation: `mobile` opens the content in a bottom sheet instead of the anchored panel; `desktop` keeps the anchored panel and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`                                                                                                                                    | `undefined`      |
| `dismissable`       | `dismissable`         | Whether clicking outside (in mobile mode: tapping the backdrop) closes the popover.                                                                                                                                                                                                | `boolean`                                                                                                                                                            | `true`           |
| `externalStyles`    | --                    | External styles adopted into this component's shadow root.                                                                                                                                                                                                                         | `AnywhereStyle[]`                                                                                                                                                    | `null`           |
| `header`            | `header`              | Mobile: title of the bottom sheet, which also names it for assistive technology. Falls back to `ariaLabel`.                                                                                                                                                                        | `string`                                                                                                                                                             | `null`           |
| `position`          | `position`            | Preferred placement relative to the trigger.                                                                                                                                                                                                                                       | `"bottom" \| "bottom-end" \| "bottom-start" \| "left" \| "left-end" \| "left-start" \| "right" \| "right-end" \| "right-start" \| "top" \| "top-end" \| "top-start"` | `"bottom-start"` |
| `pt`                | --                    | Pass Through options for the popover sections.                                                                                                                                                                                                                                     | `AnyPopoverPassThroughOptions`                                                                                                                                       | `null`           |
| `styleClass`        | `style-class`         | Style class of the popover panel.                                                                                                                                                                                                                                                  | `string`                                                                                                                                                             | `null`           |
| `target`            | --                    | Optional external trigger. Defaults to the element with `slot="trigger"`.                                                                                                                                                                                                          | `HTMLElement`                                                                                                                                                        | `null`           |
| `unstyled`          | `unstyled`            | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                            | `boolean`                                                                                                                                                            | `undefined`      |
| `visible`           | `visible`             | Whether the popover is visible.                                                                                                                                                                                                                                                    | `boolean`                                                                                                                                                            | `false`          |


## Events

| Event           | Description                                | Type                   |
| --------------- | ------------------------------------------ | ---------------------- |
| `aOnHide`       | Emitted after the popover becomes hidden.  | `CustomEvent<void>`    |
| `aOnShow`       | Emitted after the popover becomes visible. | `CustomEvent<void>`    |
| `visibleChange` | Emitted when visibility changes.           | `CustomEvent<boolean>` |


## Methods

### `close() => Promise<void>`

Closes the popover.

#### Returns

Type: `Promise<void>`



### `open() => Promise<void>`

Opens the popover.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

<span style="color:red">**[DEPRECATED]**</span> Use `open()`; this name is removed in 1.0.0.<br/><br/>Opens the popover.

#### Returns

Type: `Promise<void>`



### `toggle() => Promise<void>`

Toggles the popover.

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                     |
| ----------- | ------------------------------- |
|             | Popover content.                |
| `"trigger"` | Element that opens the popover. |


## Shadow Parts

| Part        | Description          |
| ----------- | -------------------- |
| `"content"` | The content area.    |
| `"panel"`   | The popover panel.   |
| `"root"`    | The host element.    |
| `"trigger"` | The trigger wrapper. |


## Dependencies

### Depends on

- [any-overlay](../overlay)

### Graph
```mermaid
graph TD;
  any-popover --> any-overlay
  style any-popover fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
