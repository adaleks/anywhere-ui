# any-input-text



<!-- Auto Generated Below -->


## Overview

The InputText component is a wrapper to the HTML input element with custom styling and additional
functionality. The native input lives in the shadow root: the component is a form-associated
custom element that submits its value under `name`, and a `<label for>` outside it points to the
host's `id` (the host forwards the focus to the input and gives it the label's text).

## Properties

| Property              | Attribute               | Description                                                                                                                                                                                                                                                                                                                                                                                                                  | Type                                | Default                              |
| --------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------ |
| `aTitle`              | `a-title`               | Title text of the input text.                                                                                                                                                                                                                                                                                                                                                                                                | `string`                            | `undefined`                          |
| `anyStyle`            | `any-style`             | Inline style of the component.                                                                                                                                                                                                                                                                                                                                                                                               | `any`                               | `null`                               |
| `anyTabIndex`         | `any-tab-index`         | Specifies tab order of the element.                                                                                                                                                                                                                                                                                                                                                                                          | `string`                            | `undefined`                          |
| `autocomplete`        | `autocomplete`          | Used to define a string that autocomplete attribute the current element.                                                                                                                                                                                                                                                                                                                                                     | `string`                            | `undefined`                          |
| `deviceMode`          | `device-mode`           | Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px touch target and 16px text, which keeps iOS from zooming into the input), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config.                                                                                                                | `"auto" \| "desktop" \| "mobile"`   | `undefined`                          |
| `disabled`            | `disabled`              | When present, it specifies that the element should be disabled                                                                                                                                                                                                                                                                                                                                                               | `boolean`                           | `false`                              |
| `externalStyles`      | --                      | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                                                                                                                   | `AnywhereStyle[]`                   | `null`                               |
| `floatLabel`          | `float-label`           | Floats the label: it lies in the empty field like a placeholder and moves out of the way on focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave about 1.25rem there, `on` on its top border and `in` inside a taller box. A variant by name and the `fieldStart` and `fieldEnd` slots make the field fill the width of the element; `true` keeps the width of the native input. | `"in" \| "on" \| "over" \| boolean` | `false`                              |
| `floatLabelAnimation` | `float-label-animation` | How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`. With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing` set the duration and the easing.                                                                                                                                                                                                  | `"fade" \| "none" \| "slide"`       | `"slide"`                            |
| `helperText`          | `helper-text`           | Helper or error message shown below the input.                                                                                                                                                                                                                                                                                                                                                                               | `string`                            | `undefined`                          |
| `inputClass`          | `input-class`           | Inline style of the element                                                                                                                                                                                                                                                                                                                                                                                                  | `string`                            | `null`                               |
| `inputHolderClass`    | `input-holder-class`    | The class of input holder element                                                                                                                                                                                                                                                                                                                                                                                            | `string`                            | `null`                               |
| `inputId`             | `input-id`              | Id of the native input inside the shadow root, which the label of the `label` prop points to. A `<label for>` outside the component points to the host's `id` instead.                                                                                                                                                                                                                                                       | `string`                            | `` `any-input-text-${inputIds++}` `` |
| `inputStyle`          | `input-style`           | Inline style of the element                                                                                                                                                                                                                                                                                                                                                                                                  | `any`                               | `null`                               |
| `inputWrapperClass`   | `input-wrapper-class`   | The class of input wrapper element                                                                                                                                                                                                                                                                                                                                                                                           | `string`                            | `null`                               |
| `invalid`             | `invalid`               | Marks the input as invalid and styles the helper text as an error.                                                                                                                                                                                                                                                                                                                                                           | `boolean`                           | `false`                              |
| `label`               | `label`                 | Label of the input text                                                                                                                                                                                                                                                                                                                                                                                                      | `string`                            | `null`                               |
| `leftIconClass`       | `left-icon-class`       | The class of left icon wrapper element                                                                                                                                                                                                                                                                                                                                                                                       | `string`                            | `null`                               |
| `maxlength`           | `maxlength`             | Maximum number of character allows in the input field.                                                                                                                                                                                                                                                                                                                                                                       | `number`                            | `undefined`                          |
| `name`                | `name`                  | Name of the input text: the form field the value is submitted under.                                                                                                                                                                                                                                                                                                                                                         | `string`                            | `this.inputId`                       |
| `placeholder`         | `placeholder`           | Default text to display when no value in input text                                                                                                                                                                                                                                                                                                                                                                          | `string`                            | `null`                               |
| `pt`                  | --                      | Pass Through options for the input text sections.                                                                                                                                                                                                                                                                                                                                                                            | `AnyInputTextPassThroughOptions`    | `null`                               |
| `readonly`            | `readonly`              | When present, it specifies that the element value cannot be changed                                                                                                                                                                                                                                                                                                                                                          | `boolean`                           | `false`                              |
| `required`            | `required`              | When present, it specifies that an input field is required.                                                                                                                                                                                                                                                                                                                                                                  | `boolean`                           | `undefined`                          |
| `rightIconClass`      | `right-icon-class`      | The class of right icon wrapper element                                                                                                                                                                                                                                                                                                                                                                                      | `string`                            | `null`                               |
| `size`                | `size`                  | Size of the input field.                                                                                                                                                                                                                                                                                                                                                                                                     | `number`                            | `undefined`                          |
| `styleClass`          | `style-class`           | Style class of the component.                                                                                                                                                                                                                                                                                                                                                                                                | `any`                               | `null`                               |
| `unstyled`            | `unstyled`              | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                                                                                                      | `boolean`                           | `undefined`                          |
| `value`               | `value`                 | Value of the input text                                                                                                                                                                                                                                                                                                                                                                                                      | `string`                            | `null`                               |


## Events

| Event         | Description                                         | Type                  |
| ------------- | --------------------------------------------------- | --------------------- |
| `valueChange` | Callback to invoke when value of input text changes | `CustomEvent<string>` |


## Methods

### `getNativeElement() => Promise<HTMLInputElement | null>`

Returns the native `<input>` element inside the shadow root.

#### Returns

Type: `Promise<HTMLInputElement>`



### `setFocus() => Promise<void>`

Moves the focus to the native input.

#### Returns

Type: `Promise<void>`




## Slots

| Slot           | Description                                                   |
| -------------- | ------------------------------------------------------------- |
| `"end"`        | Slot for content to be placed at the end of the input.        |
| `"fieldEnd"`   | An icon or a button inside the box, after the text.           |
| `"fieldStart"` | An icon or a button inside the box, before the text.          |
| `"iconLeft"`   | Slot for an icon to be placed on the left side of the input.  |
| `"iconRight"`  | Slot for an icon to be placed on the right side of the input. |
| `"start"`      | Slot for content to be placed at the start of the input.      |


## Shadow Parts

| Part            | Description                                           |
| --------------- | ----------------------------------------------------- |
| `"fieldEnd"`    | The holder of the `fieldEnd` slot inside the box.     |
| `"fieldStart"`  | The holder of the `fieldStart` slot inside the box.   |
| `"iconLeft"`    | The left icon wrapper.                                |
| `"iconRight"`   | The right icon wrapper.                               |
| `"input"`       | The main input text element.                          |
| `"inputHolder"` | The wrapper of the input and its start and end slots. |
| `"label"`       | The label.                                            |
| `"root"`        | The component root.                                   |
| `"wrapper"`     | The input wrapper.                                    |


## CSS Custom Properties

| Name                          | Description                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--inputBgColor`              | The background color of the input field.                                                                                   |
| `--inputBorder`               | The border of the input field.                                                                                             |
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
 - [any-input-number](../input-number)
 - [any-listbox](../listbox)
 - [any-tree-table](../tree-table)

### Graph
```mermaid
graph TD;
  any-data-table --> any-input-text
  any-input-number --> any-input-text
  any-listbox --> any-input-text
  any-tree-table --> any-input-text
  style any-input-text fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
