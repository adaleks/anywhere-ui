# any-select-button



<!-- Auto Generated Below -->


## Overview

SelectButton is a segmented group of toggle buttons for choosing one or
several options.

## Properties

| Property         | Attribute          | Description                                                                                                                                                                                                                                                                                                                                                                         | Type                                | Default                                     |
| ---------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------- |
| `allowEmpty`     | `allow-empty`      | Allows clearing the selection by clicking the selected option again.                                                                                                                                                                                                                                                                                                                | `boolean`                           | `true`                                      |
| `anyStyle`       | `any-style`        | Inline style of the group.                                                                                                                                                                                                                                                                                                                                                          | `any`                               | `null`                                      |
| `ariaLabel`      | `aria-label`       | Accessible name of the group.                                                                                                                                                                                                                                                                                                                                                       | `string`                            | `null`                                      |
| `ariaLabelledBy` | `aria-labelled-by` | Id of the element that labels the group.                                                                                                                                                                                                                                                                                                                                            | `string`                            | `null`                                      |
| `deviceMode`     | `device-mode`      | Desktop or mobile presentation: `mobile` uses the touch sizes (44px segments that keep their width; when they do not fit, the group scrolls sideways instead of squeezing the labels. The segments inherit the mode), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`   | `undefined`                                 |
| `disabled`       | `disabled`         | Disables every option: no focus, clicks, keyboard toggling or `setFocus()`.                                                                                                                                                                                                                                                                                                         | `boolean`                           | `false`                                     |
| `externalStyles` | --                 | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                                                                                                                                   | `AnywhereStyle[]`                   | `null`                                      |
| `helperText`     | `helper-text`      | Helper or error message shown below the group.                                                                                                                                                                                                                                                                                                                                      | `string`                            | `undefined`                                 |
| `inputId`        | `input-id`         | Id of the group, used by `aria-describedby` for the helper text.                                                                                                                                                                                                                                                                                                                    | `string`                            | `` `any-sb-${selectButtonIds.current++}` `` |
| `invalid`        | `invalid`          | Marks the field as invalid and styles the helper text as an error.                                                                                                                                                                                                                                                                                                                  | `boolean`                           | `false`                                     |
| `multiple`       | `multiple`         | Allows selecting several options.                                                                                                                                                                                                                                                                                                                                                   | `boolean`                           | `false`                                     |
| `name`           | `name`             | Form field name of the hidden input.                                                                                                                                                                                                                                                                                                                                                | `string`                            | `this.inputId`                              |
| `optionDisabled` | `option-disabled`  | Name of the boolean field that disables a single option.                                                                                                                                                                                                                                                                                                                            | `string`                            | `"disabled"`                                |
| `optionIcon`     | `option-icon`      | Name of the field with an Iconify icon for an option, e.g. `fa-solid:list`.                                                                                                                                                                                                                                                                                                         | `string`                            | `"icon"`                                    |
| `optionLabel`    | `option-label`     | Name of the label field of an option object.                                                                                                                                                                                                                                                                                                                                        | `string`                            | `"label"`                                   |
| `optionValue`    | `option-value`     | Name of the value field of an option object. Without it, the option itself is the value.                                                                                                                                                                                                                                                                                            | `string`                            | `"value"`                                   |
| `options`        | --                 | Options to choose from: objects or primitive values.                                                                                                                                                                                                                                                                                                                                | `any[]`                             | `[]`                                        |
| `pt`             | --                 | Pass Through options for the select button sections.                                                                                                                                                                                                                                                                                                                                | `AnySelectButtonPassThroughOptions` | `null`                                      |
| `readonly`       | `readonly`         | Keeps the options focusable but prevents changing the selection.                                                                                                                                                                                                                                                                                                                    | `boolean`                           | `false`                                     |
| `required`       | `required`         | Marks the field as required.                                                                                                                                                                                                                                                                                                                                                        | `boolean`                           | `false`                                     |
| `size`           | `size`             | Size of the buttons.                                                                                                                                                                                                                                                                                                                                                                | `"large" \| "normal" \| "small"`    | `"normal"`                                  |
| `styleClass`     | `style-class`      | Style class of the group.                                                                                                                                                                                                                                                                                                                                                           | `string`                            | `null`                                      |
| `unstyled`       | `unstyled`         | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                                                             | `boolean`                           | `undefined`                                 |
| `value`          | `value`            | Selected value; an array when `multiple` is set.                                                                                                                                                                                                                                                                                                                                    | `any`                               | `null`                                      |


## Events

| Event         | Description                                  | Type                                   |
| ------------- | -------------------------------------------- | -------------------------------------- |
| `aOnBlur`     | Emitted when focus leaves the group.         | `CustomEvent<FocusEvent>`              |
| `aOnFocus`    | Emitted when focus enters the group.         | `CustomEvent<FocusEvent>`              |
| `valueChange` | Emitted when the user changes the selection. | `CustomEvent<SelectButtonChangeEvent>` |


## Methods

### `setFocus() => Promise<void>`

Moves focus to the selected option, or the first enabled one.

#### Returns

Type: `Promise<void>`




## Slots

| Slot     | Description                                                                                                                                    |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `"item"` | Template for each option. `#=item.<field>#` placeholders are replaced with the option's fields, e.g. `<span slot="item">#=item.label#</span>`. |


## Shadow Parts

| Part       | Description                                  |
| ---------- | -------------------------------------------- |
| `"button"` | Each option button (an `any-toggle-button`). |
| `"helper"` | Helper or error text.                        |
| `"root"`   | The button group.                            |


## Dependencies

### Depends on

- [any-toggle-button](../toggle-button)

### Graph
```mermaid
graph TD;
  any-select-button --> any-toggle-button
  style any-select-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
