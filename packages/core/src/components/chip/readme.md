# any-chip



<!-- Auto Generated Below -->


## Overview

Chip shows a compact value, such as a selected item or an applied filter,
optionally with an icon or image and a remove action.

In mobile mode (`deviceMode`) the text is larger and the remove button gets
a touch-sized hit area that does not make the chip bigger.

## Properties

| Property          | Attribute           | Description                                                                                                                                                                                                                             | Type                              | Default                   |
| ----------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------- |
| `anyStyle`        | `any-style`         | Inline style of the chip.                                                                                                                                                                                                               | `any`                             | `null`                    |
| `anyTabIndex`     | `any-tab-index`     | Tab index of the remove button; use `-1` when a parent handles the keyboard.                                                                                                                                                            | `number`                          | `0`                       |
| `deviceMode`      | `device-mode`       | Presentation: `mobile` uses larger text and a touch-sized remove button, `desktop` the compact chip and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`               |
| `disabled`        | `disabled`          | Disables the chip: it cannot be removed and its remove button is not focusable.                                                                                                                                                         | `boolean`                         | `false`                   |
| `externalStyles`  | --                  | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                       | `AnywhereStyle[]`                 | `null`                    |
| `icon`            | `icon`              | Iconify icon shown before the label, for example `fa-solid:user`.                                                                                                                                                                       | `string`                          | `null`                    |
| `image`           | `image`             | URL of an image (such as an avatar) shown before the label.                                                                                                                                                                             | `string`                          | `null`                    |
| `imageAlt`        | `image-alt`         | Alternative text of the image; empty by default because the label names the chip.                                                                                                                                                       | `string`                          | `""`                      |
| `label`           | `label`             | Text of the chip.                                                                                                                                                                                                                       | `string`                          | `null`                    |
| `pt`              | --                  | Pass Through options for the chip sections.                                                                                                                                                                                             | `AnyChipPassThroughOptions`       | `null`                    |
| `removable`       | `removable`         | Shows a remove button; activating it emits `aOnRemove`.                                                                                                                                                                                 | `boolean`                         | `false`                   |
| `removeAriaLabel` | `remove-aria-label` | Accessible name of the remove button. Defaults to "Remove" followed by the label.                                                                                                                                                       | `string`                          | `null`                    |
| `removeIcon`      | `remove-icon`       | Iconify icon of the remove button.                                                                                                                                                                                                      | `string`                          | `"fa-solid:times-circle"` |
| `styleClass`      | `style-class`       | Style class of the chip.                                                                                                                                                                                                                | `string`                          | `null`                    |
| `unstyled`        | `unstyled`          | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                 | `boolean`                         | `undefined`               |


## Events

| Event       | Description                                                                                                                                                                                                        | Type                           |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------ |
| `aOnRemove` | Emitted when the remove button is clicked or activated with Enter, Space, Backspace or Delete. The chip hides itself unless the event is cancelled with `preventDefault()`, for example when a list re-renders it. | `CustomEvent<ChipRemoveEvent>` |


## Slots

| Slot | Description                                |
| ---- | ------------------------------------------ |
|      | Custom content shown instead of the label. |


## Shadow Parts

| Part           | Description                       |
| -------------- | --------------------------------- |
| `"icon"`       | The icon.                         |
| `"image"`      | The image.                        |
| `"label"`      | The label or the slotted content. |
| `"removeIcon"` | The remove button.                |
| `"root"`       | The chip element.                 |


## CSS Custom Properties

| Name                 | Description                         |
| -------------------- | ----------------------------------- |
| `--chipBg`           | Background of the chip.             |
| `--chipBorderRadius` | Corner radius of the chip.          |
| `--chipImageSize`    | Width and height of the chip image. |
| `--chipMinHeight`    | Minimum height of the chip.         |
| `--chipPadding`      | Padding of the chip.                |
| `--chipTextColor`    | Text color of the chip.             |


## Dependencies

### Used by

 - [any-autocomplete](../autocomplete)
 - [any-data-table](../data-table)
 - [any-multiselect](../multiselect)

### Graph
```mermaid
graph TD;
  any-autocomplete --> any-chip
  any-data-table --> any-chip
  any-multiselect --> any-chip
  style any-chip fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
