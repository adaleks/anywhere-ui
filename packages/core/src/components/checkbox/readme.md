# any-checkbox



<!-- Auto Generated Below -->


## Overview

Checkbox is an extension to the standard checkbox element with theming.

## Properties

| Property          | Attribute           | Description                                                                                                                                                                                                                                                                                  | Type                              | Default                         |
| ----------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------- |
| `anyStyle`        | `any-style`         | Inline style of the component.                                                                                                                                                                                                                                                               | `any`                             | `null`                          |
| `anyTabIndex`     | `any-tab-index`     | Index of the element in tabbing order                                                                                                                                                                                                                                                        | `number`                          | `0`                             |
| `binary`          | `binary`            | Allows to select a boolean value instead of multiple values.                                                                                                                                                                                                                                 | `boolean`                         | `false`                         |
| `checkboxIcon`    | `checkbox-icon`     | Icon class of the checkbox icon.                                                                                                                                                                                                                                                             | `string`                          | `"fa-solid:check"`              |
| `checked`         | `checked`           | If `true`, the checkbox is selected.                                                                                                                                                                                                                                                         | `boolean`                         | `false`                         |
| `deviceMode`      | `device-mode`       | Desktop or mobile presentation: `mobile` uses the touch sizes (a larger box with a 44px hit area and a touch-sized label row), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`                     |
| `disabled`        | `disabled`          | When present, it specifies that the element should be disabled.                                                                                                                                                                                                                              | `boolean`                         | `false`                         |
| `externalStyles`  | --                  | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                                            | `AnywhereStyle[]`                 | `null`                          |
| `helperText`      | `helper-text`       | Helper or error message shown below the checkbox.                                                                                                                                                                                                                                            | `string`                          | `undefined`                     |
| `indeterminate`   | `indeterminate`     | Shows the mixed (indeterminate) state while the checkbox is not checked, e.g. for a "select all" checkbox when only some items are selected. A user toggle clears it and checks the checkbox.                                                                                                | `boolean`                         | `false`                         |
| `inputId`         | `input-id`          | Identifier of the focus input to match a label defined for the component.                                                                                                                                                                                                                    | `string`                          | `` `any-cb-${checkboxIds++}` `` |
| `invalid`         | `invalid`           | Marks the checkbox as invalid and styles the helper text as an error.                                                                                                                                                                                                                        | `boolean`                         | `false`                         |
| `label`           | `label`             | Label of the checkbox.                                                                                                                                                                                                                                                                       | `string`                          | `null`                          |
| `labelStyleClass` | `label-style-class` | Style class of the label.                                                                                                                                                                                                                                                                    | `string`                          | `null`                          |
| `name`            | `name`              | Name of the checkbox group.                                                                                                                                                                                                                                                                  | `string`                          | `this.inputId`                  |
| `pt`              | --                  | Pass Through options for the checkbox sections.                                                                                                                                                                                                                                              | `AnyCheckboxPassThroughOptions`   | `null`                          |
| `readonly`        | `readonly`          | When present, it specifies that the component cannot be edited.                                                                                                                                                                                                                              | `boolean`                         | `false`                         |
| `required`        | `required`          | When present, the checkbox is required.                                                                                                                                                                                                                                                      | `boolean`                         | `false`                         |
| `styleClass`      | `style-class`       | Style class of the component.                                                                                                                                                                                                                                                                | `any`                             | `null`                          |
| `unstyled`        | `unstyled`          | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                      | `boolean`                         | `undefined`                     |
| `value`           | `value`             | The value of the checkbox does not mean if it's checked or not, use the `checked` property for that.  The value of a checkbox is analogous to the value of an `<input type="checkbox">`, it's only used when the checkbox participates in a native `<form>`.                                 | `any`                             | `"on"`                          |


## Events

| Event         | Description                                                                                                | Type                               |
| ------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| `aOnBlur`     | Emitted when the toggle loses focus.                                                                       | `CustomEvent<void>`                |
| `aOnFocus`    | Emitted when the toggle has focus.                                                                         | `CustomEvent<void>`                |
| `valueChange` | Emitted when the box is checked or unchecked: `checked` and, for a `binary` box, the new state as `value`. | `CustomEvent<CheckboxChangeEvent>` |


## Methods

### `inputFocus() => Promise<void>`

Focuses on the checkbox element.

#### Returns

Type: `Promise<void>`




## Slots

| Slot      | Description                                                                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `"label"` | Represents the label or content associated with the checkbox. Use this slot to provide descriptive text or additional content that accompanies the checkbox. |


## Shadow Parts

| Part                           | Description                                                                                                    |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `"any-checkbox-box"`           | This refers to the actual checkmark symbol within the checkbox, indicating the checked state of the component. |
| `"any-checkbox-box-highlight"` | This represents the container that encapsulates the checkbox mark and its associated visual elements.          |
| `"box"`                        | The visual checkbox box.                                                                                       |
| `"icon"`                       | The check icon.                                                                                                |
| `"input"`                      | The native checkbox input.                                                                                     |
| `"label"`                      | The label.                                                                                                     |
| `"root"`                       | The component root.                                                                                            |


## CSS Custom Properties

| Name                               | Description                                                   |
| ---------------------------------- | ------------------------------------------------------------- |
| `--checkboxActiveBg`               | The background color of the checkbox when active.             |
| `--checkboxActiveBorderColor`      | The border color of the checkbox when active.                 |
| `--checkboxActiveHoverBg`          | The background color of the checkbox when active and hovered. |
| `--checkboxActiveHoverBorderColor` | The border color of the checkbox when active and hovered.     |
| `--checkboxBorder`                 | The border of the checkbox.                                   |
| `--checkboxHeight`                 | The height of the checkbox.                                   |
| `--checkboxIconActiveColor`        | The color of the checkbox icon when active.                   |
| `--checkboxIconActiveHoverColor`   | The color of the checkbox icon when active and hovered.       |
| `--checkboxIconFontSize`           | The font size of the checkbox icon.                           |
| `--checkboxWidth`                  | The width of the checkbox.                                    |


## Dependencies

### Used by

 - [any-data-table](../data-table)
 - [any-listbox](../listbox)
 - [any-tree](../tree)

### Graph
```mermaid
graph TD;
  any-data-table --> any-checkbox
  any-listbox --> any-checkbox
  any-tree --> any-checkbox
  style any-checkbox fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
