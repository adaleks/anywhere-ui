# any-toggle-button



<!-- Auto Generated Below -->


## Overview

ToggleButton is a button with an on and an off state, each with its own
label and icon.

## Properties

| Property         | Attribute          | Description                                                                                                                                                                                                                                                                                                                       | Type                                | Default                                     |
| ---------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------- |
| `anyStyle`       | `any-style`        | Inline style of the button.                                                                                                                                                                                                                                                                                                       | `any`                               | `null`                                      |
| `anyTabIndex`    | `any-tab-index`    | Tab index of the native button.                                                                                                                                                                                                                                                                                                   | `number`                            | `0`                                         |
| `ariaLabel`      | `aria-label`       | Accessible name when the label alone is not descriptive.                                                                                                                                                                                                                                                                          | `string`                            | `null`                                      |
| `ariaLabelledBy` | `aria-labelled-by` | Id of the element that labels the button.                                                                                                                                                                                                                                                                                         | `string`                            | `null`                                      |
| `checked`        | `checked`          | Whether the button is on.                                                                                                                                                                                                                                                                                                         | `boolean`                           | `false`                                     |
| `checkedIcon`    | `checked-icon`     | Iconify icon shown in the on state, e.g. `fa-solid:check`.                                                                                                                                                                                                                                                                        | `string`                            | `null`                                      |
| `checkedLabel`   | `checked-label`    | Label shown in the on state.                                                                                                                                                                                                                                                                                                      | `string`                            | `"Yes"`                                     |
| `deviceMode`     | `device-mode`      | Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px touch target and 16px text; hover colours are left out because a tap would leave them stuck), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`   | `undefined`                                 |
| `disabled`       | `disabled`         | Disables the button: it cannot be focused, clicked or toggled.                                                                                                                                                                                                                                                                    | `boolean`                           | `false`                                     |
| `externalStyles` | --                 | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                                                                                 | `AnywhereStyle[]`                   | `null`                                      |
| `helperText`     | `helper-text`      | Helper or error message shown below the button.                                                                                                                                                                                                                                                                                   | `string`                            | `undefined`                                 |
| `iconPos`        | `icon-pos`         | Position of the icon relative to the label.                                                                                                                                                                                                                                                                                       | `"left" \| "right"`                 | `"left"`                                    |
| `inputId`        | `input-id`         | Id of the native button, used by labels and `aria-describedby`.                                                                                                                                                                                                                                                                   | `string`                            | `` `any-tb-${toggleButtonIds.current++}` `` |
| `invalid`        | `invalid`          | Marks the field as invalid and styles the helper text as an error.                                                                                                                                                                                                                                                                | `boolean`                           | `false`                                     |
| `name`           | `name`             | Form field name of the hidden input.                                                                                                                                                                                                                                                                                              | `string`                            | `this.inputId`                              |
| `pt`             | --                 | Pass Through options for the toggle button sections.                                                                                                                                                                                                                                                                              | `AnyToggleButtonPassThroughOptions` | `null`                                      |
| `readonly`       | `readonly`         | Keeps the button focusable but prevents toggling.                                                                                                                                                                                                                                                                                 | `boolean`                           | `false`                                     |
| `required`       | `required`         | Marks the field as required.                                                                                                                                                                                                                                                                                                      | `boolean`                           | `false`                                     |
| `size`           | `size`             | Size of the button.                                                                                                                                                                                                                                                                                                               | `"large" \| "normal" \| "small"`    | `"normal"`                                  |
| `styleClass`     | `style-class`      | Style class of the button.                                                                                                                                                                                                                                                                                                        | `string`                            | `null`                                      |
| `uncheckedIcon`  | `unchecked-icon`   | Iconify icon shown in the off state, e.g. `fa-solid:times`.                                                                                                                                                                                                                                                                       | `string`                            | `null`                                      |
| `uncheckedLabel` | `unchecked-label`  | Label shown in the off state.                                                                                                                                                                                                                                                                                                     | `string`                            | `"No"`                                      |
| `unstyled`       | `unstyled`         | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                           | `boolean`                           | `undefined`                                 |


## Events

| Event         | Description                               | Type                                   |
| ------------- | ----------------------------------------- | -------------------------------------- |
| `aOnBlur`     | Emitted when the button loses focus.      | `CustomEvent<FocusEvent>`              |
| `aOnFocus`    | Emitted when the button receives focus.   | `CustomEvent<FocusEvent>`              |
| `valueChange` | Emitted when the user toggles the button. | `CustomEvent<ToggleButtonChangeEvent>` |


## Methods

### `setFocus() => Promise<void>`

Moves focus to the button.

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description                                          |
| ---- | ---------------------------------------------------- |
|      | Custom content that replaces the icon and the label. |


## Shadow Parts

| Part       | Description           |
| ---------- | --------------------- |
| `"helper"` | Helper or error text. |
| `"icon"`   | The state icon.       |
| `"label"`  | The state label.      |
| `"root"`   | The native button.    |


## CSS Custom Properties

| Name                           | Description                           |
| ------------------------------ | ------------------------------------- |
| `--toggleButtonBg`             | Background of the off state.          |
| `--toggleButtonBorder`         | Border of the off state.              |
| `--toggleButtonCheckedBg`      | Background of the on state.           |
| `--toggleButtonCheckedColor`   | Text color of the on state.           |
| `--toggleButtonCheckedHoverBg` | Background of the on state on hover.  |
| `--toggleButtonColor`          | Text color of the off state.          |
| `--toggleButtonHoverBg`        | Background of the off state on hover. |


## Dependencies

### Used by

 - [any-select-button](../select-button)

### Graph
```mermaid
graph TD;
  any-select-button --> any-toggle-button
  style any-toggle-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
