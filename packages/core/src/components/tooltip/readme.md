# any-tooltip



<!-- Auto Generated Below -->


## Overview

Tooltip displays a short description while a trigger is hovered or focused.

The default slot is the trigger. The `content` slot can be used for rich
content; otherwise use the `content` prop.

## Properties

| Property            | Attribute             | Description                                                             | Type                                     | Default     |
| ------------------- | --------------------- | ----------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| `anyStyle`          | `any-style`           | Inline style of the tooltip panel.                                      | `any`                                    | `null`      |
| `ariaLabel`         | `aria-label`          | Accessible label for the tooltip.                                       | `string`                                 | `null`      |
| `content`           | `content`             | Plain text tooltip content.                                             | `string`                                 | `null`      |
| `contentStyleClass` | `content-style-class` | Style class of the content area.                                        | `string`                                 | `null`      |
| `disabled`          | `disabled`            | Disables the tooltip.                                                   | `boolean`                                | `false`     |
| `externalStyles`    | --                    | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`                        | `null`      |
| `hideDelay`         | `hide-delay`          | Delay before hiding the tooltip.                                        | `number`                                 | `0`         |
| `position`          | `position`            | Preferred tooltip side.                                                 | `"bottom" \| "left" \| "right" \| "top"` | `"top"`     |
| `pt`                | --                    | Pass Through options for the tooltip sections.                          | `AnyTooltipPassThroughOptions`           | `null`      |
| `showDelay`         | `show-delay`          | Delay before showing the tooltip.                                       | `number`                                 | `0`         |
| `styleClass`        | `style-class`         | Style class of the tooltip panel.                                       | `string`                                 | `null`      |
| `target`            | --                    | Optional external trigger. Defaults to the host element.                | `HTMLElement`                            | `null`      |
| `unstyled`          | `unstyled`            | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                                | `undefined` |


## Events

| Event     | Description                               | Type                |
| --------- | ----------------------------------------- | ------------------- |
| `aOnHide` | Emitted when the tooltip becomes hidden.  | `CustomEvent<void>` |
| `aOnShow` | Emitted when the tooltip becomes visible. | `CustomEvent<void>` |


## Methods

### `hide() => Promise<void>`

Hides the tooltip.

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

Shows the tooltip.

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description             |
| ----------- | ----------------------- |
|             | Trigger content.        |
| `"content"` | Custom tooltip content. |


## Shadow Parts

| Part        | Description          |
| ----------- | -------------------- |
| `"content"` | The tooltip content. |
| `"panel"`   | The tooltip panel.   |
| `"root"`    | The host element.    |


## Dependencies

### Used by

 - [tooltip-basic](../app-showcase/pages/tooltip/tooltip-basic)
 - [tooltip-examples](../app-showcase/pages/tooltip/tooltip-examples)
 - [tooltip-positions](../app-showcase/pages/tooltip/tooltip-positions)

### Graph
```mermaid
graph TD;
  tooltip-basic --> any-tooltip
  tooltip-examples --> any-tooltip
  tooltip-positions --> any-tooltip
  style any-tooltip fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
