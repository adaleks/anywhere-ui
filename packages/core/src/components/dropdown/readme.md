# AnyDropdown



<!-- Auto Generated Below -->


## Overview

Dropdown, also known as Select, is used to choose an item from a collection of options.
In mobile mode (`deviceMode`) the options open in a bottom sheet.

## Properties

| Property              | Attribute               | Description                                                                                                                                                                                                                                                             | Type                                | Default                         |
| --------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------- |
| `anyStyle`            | `any-style`             | Inline style of the element.                                                                                                                                                                                                                                            | `any`                               | `null`                          |
| `anyTabIndex`         | `any-tab-index`         | Index of the element in tabbing order.                                                                                                                                                                                                                                  | `number`                            | `0`                             |
| `appendTo`            | `append-to`             | Where the options panel is shown: `self` next to the dropdown, `body` in the browser's top layer, so a scroll container (a table cell, a dialog body) does not clip it.                                                                                                 | `"body" \| "self"`                  | `"self"`                        |
| `ariaLabel`           | `aria-label`            | Accessible name of a dropdown without a visible `label`.                                                                                                                                                                                                                | `string`                            | `null`                          |
| `autoZIndex`          | `auto-z-index`          | Whether to automatically manage layering.                                                                                                                                                                                                                               | `boolean`                           | `true`                          |
| `baseZIndex`          | `base-z-index`          | Base zIndex value to use in layering.                                                                                                                                                                                                                                   | `string`                            | `"0"`                           |
| `clearIcon`           | `clear-icon`            | Icon class of the dropdown clear icon.                                                                                                                                                                                                                                  | `string`                            | `"fa-solid:times"`              |
| `closeLabel`          | `close-label`           | Accessible label of the close button in the mobile sheet header.                                                                                                                                                                                                        | `string`                            | `"Close"`                       |
| `deviceMode`          | `device-mode`           | Desktop or mobile presentation: `mobile` opens the options in a bottom sheet with touch-sized rows, `desktop` in the anchored panel and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`   | `undefined`                     |
| `disabled`            | `disabled`              | When present, it specifies that the element should be disabled.                                                                                                                                                                                                         | `boolean`                           | `false`                         |
| `dropdownIcon`        | `dropdown-icon`         | Icon class of the dropdown icon.                                                                                                                                                                                                                                        | `string`                            | `"fa-solid:chevron-down"`       |
| `externalStyles`      | --                      | External styles adopted into this component's shadow root.                                                                                                                                                                                                              | `AnywhereStyle[]`                   | `null`                          |
| `filter`              | `filter`                | When specified, displays a filter input at header.                                                                                                                                                                                                                      | `boolean`                           | `false`                         |
| `floatLabel`          | `float-label`           | Floats the label: it lies in the empty field like a placeholder and moves out of the way on focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave about 1.25rem there, `on` on its top border and `in` inside a taller box.  | `"in" \| "on" \| "over" \| boolean` | `false`                         |
| `floatLabelAnimation` | `float-label-animation` | How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`. With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing` set the duration and the easing.                                             | `"fade" \| "none" \| "slide"`       | `"slide"`                       |
| `header`              | `header`                | Title of the mobile bottom sheet, also its accessible name. Falls back to the placeholder.                                                                                                                                                                              | `string`                            | `undefined`                     |
| `helperText`          | `helper-text`           | Helper or error message shown below the dropdown.                                                                                                                                                                                                                       | `string`                            | `undefined`                     |
| `hideAnimation`       | `hide-animation`        | Transition options of the hide animation.                                                                                                                                                                                                                               | `string`                            | `"fadeScaleOut"`                |
| `inputId`             | `input-id`              | Identifier of the focus input to match a label defined for the component.                                                                                                                                                                                               | `string`                            | `` `any-dd-${dropdownIds++}` `` |
| `invalid`             | `invalid`               | Marks the dropdown as invalid and styles the helper text as an error.                                                                                                                                                                                                   | `boolean`                           | `false`                         |
| `label`               | `label`                 | Label of the field: it names the field for screen readers and stands above it, or in it with `floatLabel`.                                                                                                                                                              | `string`                            | `null`                          |
| `name`                | `name`                  | Name of the dropdown input.                                                                                                                                                                                                                                             | `string`                            | `this.inputId`                  |
| `optionLabel`         | `option-label`          | Name of the label field of an option                                                                                                                                                                                                                                    | `string`                            | `"label"`                       |
| `optionValue`         | `option-value`          | Name of the value field of an option.                                                                                                                                                                                                                                   | `string`                            | `"value"`                       |
| `options`             | `options`               | An array of objects to display as the available options.                                                                                                                                                                                                                | `any[]`                             | `null`                          |
| `panelScrollHeight`   | `panel-scroll-height`   | Height of the viewport in pixels, a scrollbar is defined if height of list exceeds this value.                                                                                                                                                                          | `string`                            | `"200px"`                       |
| `placeholder`         | `placeholder`           | Default text to display when no option is selected.                                                                                                                                                                                                                     | `string`                            | `null`                          |
| `pt`                  | --                      | Pass Through options for the dropdown sections.                                                                                                                                                                                                                         | `AnyDropdownPassThroughOptions`     | `null`                          |
| `readonly`            | `readonly`              | When present, it specifies that the element value cannot be changed.                                                                                                                                                                                                    | `boolean`                           | `false`                         |
| `required`            | `required`              | When present, the dropdown is required.                                                                                                                                                                                                                                 | `boolean`                           | `false`                         |
| `showAnimation`       | `show-animation`        | Keyframe name the show animation.                                                                                                                                                                                                                                       | `string`                            | `"fadeScaleIn"`                 |
| `showClear`           | `show-clear`            | When enabled, a clear icon is displayed to clear the value.                                                                                                                                                                                                             | `boolean`                           | `false`                         |
| `styleClass`          | `style-class`           | Style class of the component.                                                                                                                                                                                                                                           | `any`                               | `null`                          |
| `unstyled`            | `unstyled`              | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                 | `boolean`                           | `undefined`                     |
| `value`               | `value`                 | Value of the dropdown list.                                                                                                                                                                                                                                             | `any`                               | `null`                          |
| `virtualScroll`       | `virtual-scroll`        | When present, list virtual scroller is enabled.                                                                                                                                                                                                                         | `boolean`                           | `false`                         |
| `visible`             | `visible`               | Whether the panel is open; `visibleChange` reports every change.                                                                                                                                                                                                        | `boolean`                           | `false`                         |


## Events

| Event               | Description                                                   | Type                                               |
| ------------------- | ------------------------------------------------------------- | -------------------------------------------------- |
| `aOnBlur`           | Callback to invoke when dropdown loses focus.                 | `CustomEvent<FocusEvent>`                          |
| `aOnClick`          | Callback to invoke when component is clicked.                 | `CustomEvent<MouseEvent>`                          |
| `aOnFocus`          | Callback to invoke when dropdown gets focus.                  | `CustomEvent<FocusEvent>`                          |
| `aOnPanelHide`      | Callback to invoke when dropdown overlay gets hidden.         | `CustomEvent<CustomEvent<OverlayAnimationDetail>>` |
| `aOnPanelHideStart` | Callback to invoke when dropdown overlay before gets hidden.  | `CustomEvent<CustomEvent<OverlayAnimationDetail>>` |
| `aOnPanelShow`      | Callback to invoke when dropdown overlay gets visible.        | `CustomEvent<CustomEvent<OverlayAnimationDetail>>` |
| `aOnPanelShowStart` | Callback to invoke when dropdown overlay before gets visible. | `CustomEvent<CustomEvent<OverlayAnimationDetail>>` |
| `valueChange`       | Callback to invoke when value of dropdown changes.            | `CustomEvent<DropdownChangeEvent>`                 |
| `visibleChange`     | Emitted when the panel opens (`true`) or closes (`false`).    | `CustomEvent<boolean>`                             |


## Methods

### `close() => Promise<void>`

Closes the overlay.

#### Returns

Type: `Promise<void>`



### `open() => Promise<void>`

Opens the overlay.

#### Returns

Type: `Promise<void>`




## Slots

| Slot             | Description                                                                                                                             |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| `"fieldEnd"`     | An icon or a button inside the box, after the text.                                                                                     |
| `"fieldStart"`   | An icon or a button inside the box, before the text.                                                                                    |
| `"item"`         | Represents individual items in the dropdown list. Use this slot to customize the appearance of each item in the list.                   |
| `"selectedItem"` | Represents the currently selected item in the dropdown. Use this slot to customize the appearance of the selected item in the dropdown. |


## Shadow Parts

| Part            | Description                                                       |
| --------------- | ----------------------------------------------------------------- |
| `"fieldEnd"`    | The holder of the `fieldEnd` slot inside the box.                 |
| `"fieldLabel"`  | The label of the field (`label` is the part of the shown value).  |
| `"fieldStart"`  | The holder of the `fieldStart` slot inside the box.               |
| `"ink"`         | The ripple ink of an option (from the inner `any-listbox`).       |
| `"label"`       | Selected value label.                                             |
| `"panel"`       | Overlay panel.                                                    |
| `"root"`        | Component root.                                                   |
| `"rootFocused"` | The root while the dropdown has the focus (together with `root`). |
| `"trigger"`     | Trigger container.                                                |


## CSS Custom Properties

| Name                          | Description                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--inputBgColor`              | The background color of the input field.                                                                                   |
| `--inputBorder`               | The border of the input field.                                                                                             |
| `--inputDropdownIconColor`    | The color of the dropdown icon.                                                                                            |
| `--inputErrorBorder`          | The border of the input field in case of an error.                                                                         |
| `--inputErrorBorderColor`     | The border color of the input field in case of an error, using the --errorColor variable.                                  |
| `--inputFilledBg`             | The background color of the input field when filled.                                                                       |
| `--inputFilledFocusBg`        | The background color of the input field when filled and focused.                                                           |
| `--inputFilledHoverBg`        | The background color of the input field when filled and hovered.                                                           |
| `--inputFocusBorderColor`     | The border color of the input field on focus, using the --primaryColor variable.                                           |
| `--inputHoverBorderColor`     | The border color of the input field on hover, using the --primaryColor variable.                                           |
| `--inputIconColor`            | The color of icons within the input field, using the --textColor variable.                                                 |
| `--inputPadding`              | The padding of the input field.                                                                                            |
| `--inputPlaceholderTextColor` | The text color of the input field placeholder.                                                                             |
| `--inputTextColor`            | The text color of the input field, using the --textColor variable.                                                         |
| `--inputTransition`           | The transition effect for the input field, involving border color and box shadow, using the --transitionDuration variable. |


## Dependencies

### Used by

 - [any-data-table](../data-table)
 - [any-date-picker](../date-picker)
 - [any-paginator](../paginator)

### Depends on

- [any-overlay](../overlay)
- [any-listbox](../listbox)

### Graph
```mermaid
graph TD;
  any-dropdown --> any-overlay
  any-dropdown --> any-listbox
  any-listbox --> any-checkbox
  any-listbox --> any-ripple-effect
  any-listbox --> any-input-text
  any-listbox --> any-virtual-scroller
  any-data-table --> any-dropdown
  any-date-picker --> any-dropdown
  any-paginator --> any-dropdown
  style any-dropdown fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
