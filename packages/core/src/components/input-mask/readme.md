# any-input-mask



<!-- Auto Generated Below -->


## Overview

InputMask is a text field that takes its input in a fixed format, such as a phone number, a date
or an ID. The `mask` has tokens: `9` a digit, `a` a letter and `*` a letter or a digit; every other
character is a literal that the field types itself (`\` before a token makes it a literal), and the
tokens after a `?` are optional.

While the field has the focus it shows the whole mask, with `slotChar` in the empty places;
characters that do not fit are left out, and a paste, an input method or a phone keyboard go
through the same rules (an all-digit mask opens the numeric keyboard). `value` holds the formatted
text, or with `unmask` only the typed characters. When the field loses the focus with an incomplete
mask, `autoClear` empties it; otherwise the incomplete value stays and the field reports it to the
form as not matching the format.

It is a form-associated custom element: inside a `<form>` it submits its value under `name`, and a
`<label for>` outside it points to the host's `id`.

## Properties

| Property              | Attribute               | Description                                                                                                                                                                                                                                                                          | Type                                | Default                                  |
| --------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | ---------------------------------------- |
| `anyStyle`            | `any-style`             | Inline style of the component.                                                                                                                                                                                                                                                       | `any`                               | `null`                                   |
| `autoClear`           | `auto-clear`            | Empties the field when it loses the focus with an incomplete mask; `auto-clear="false"` turns it off.                                                                                                                                                                                | `boolean`                           | `true`                                   |
| `autocomplete`        | `autocomplete`          | The `autocomplete` attribute of the input, such as `tel` or `bday`.                                                                                                                                                                                                                  | `string`                            | `undefined`                              |
| `deviceMode`          | `device-mode`           | Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px field and a 16px text, so iOS does not zoom in), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`   | `undefined`                              |
| `disabled`            | `disabled`              | Disables the field.                                                                                                                                                                                                                                                                  | `boolean`                           | `false`                                  |
| `externalStyles`      | --                      | External styles adopted into this component's shadow root.                                                                                                                                                                                                                           | `AnywhereStyle[]`                   | `null`                                   |
| `floatLabel`          | `float-label`           | Floats the label: it lies in the empty field like a placeholder and moves out of the way on focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave about 1.25rem there, `on` on its top border and `in` inside a taller box.               | `"in" \| "on" \| "over" \| boolean` | `false`                                  |
| `floatLabelAnimation` | `float-label-animation` | How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`. With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing` set the duration and the easing.                                                          | `"fade" \| "none" \| "slide"`       | `"slide"`                                |
| `helperText`          | `helper-text`           | Helper or error message shown below the field.                                                                                                                                                                                                                                       | `string`                            | `undefined`                              |
| `inputId`             | `input-id`              | Id of the native input inside the shadow root. A `<label for>` outside the component points to the host's `id` instead.                                                                                                                                                              | `string`                            | `` `any-input-mask-${inputMaskIds++}` `` |
| `invalid`             | `invalid`               | Marks the field as invalid and styles the helper text as an error.                                                                                                                                                                                                                   | `boolean`                           | `false`                                  |
| `label`               | `label`                 | Label of the field: it names the field for screen readers and stands above it, or in it with `floatLabel`.                                                                                                                                                                           | `string`                            | `null`                                   |
| `mask`                | `mask`                  | The mask: `9` a digit, `a` a letter, `*` a letter or a digit, every other character a literal (`\9` is a literal 9), and the tokens after `?` optional. For example `(999) 999-9999`, `99/99/9999` or `aa-9999? x999`.                                                               | `string`                            | `null`                                   |
| `name`                | `name`                  | Name of the form field the value is submitted under.                                                                                                                                                                                                                                 | `string`                            | `this.inputId`                           |
| `placeholder`         | `placeholder`           | Text shown in the empty field without the focus.                                                                                                                                                                                                                                     | `string`                            | `null`                                   |
| `pt`                  | --                      | Pass Through options for the masked input sections.                                                                                                                                                                                                                                  | `AnyInputMaskPassThroughOptions`    | `null`                                   |
| `readonly`            | `readonly`              | The value cannot be changed.                                                                                                                                                                                                                                                         | `boolean`                           | `false`                                  |
| `required`            | `required`              | The field must be filled before the form is submitted.                                                                                                                                                                                                                               | `boolean`                           | `false`                                  |
| `slotChar`            | `slot-char`             | Character shown in the empty places of the mask while the field has the focus. A longer text gives one character per place, such as `mm/dd/yyyy` for `99/99/9999`.                                                                                                                   | `string`                            | `"_"`                                    |
| `styleClass`          | `style-class`           | Style class of the component.                                                                                                                                                                                                                                                        | `string`                            | `null`                                   |
| `unmask`              | `unmask`                | `value`, `valueChange` and the form value hold only the typed characters, without the literals.                                                                                                                                                                                      | `boolean`                           | `false`                                  |
| `unstyled`            | `unstyled`              | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                              | `boolean`                           | `undefined`                              |
| `value`               | `value`                 | The value: the formatted text up to the last typed character (`(555) 123-4567`), or with `unmask` only the typed characters (`5551234567`). Either form can be set.                                                                                                                  | `string`                            | `null`                                   |


## Events

| Event         | Description                                                               | Type                                  |
| ------------- | ------------------------------------------------------------------------- | ------------------------------------- |
| `aOnBlur`     | Emitted when the input loses the focus.                                   | `CustomEvent<FocusEvent>`             |
| `aOnComplete` | Emitted when the typing fills the last required place of the mask.        | `CustomEvent<InputMaskCompleteEvent>` |
| `aOnFocus`    | Emitted when the input receives the focus.                                | `CustomEvent<FocusEvent>`             |
| `valueChange` | Emitted when the value changes, by typing, a paste, a cut or `autoClear`. | `CustomEvent<string>`                 |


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

| Slot           | Description                                          |
| -------------- | ---------------------------------------------------- |
| `"fieldEnd"`   | An icon or a button inside the box, after the text.  |
| `"fieldStart"` | An icon or a button inside the box, before the text. |


## Shadow Parts

| Part           | Description                                         |
| -------------- | --------------------------------------------------- |
| `"fieldEnd"`   | The holder of the `fieldEnd` slot inside the box.   |
| `"fieldStart"` | The holder of the `fieldStart` slot inside the box. |
| `"helper"`     | Helper or error text.                               |
| `"input"`      | The masked input.                                   |
| `"label"`      | The label of the field (`label`).                   |
| `"root"`       | The component root.                                 |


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


----------------------------------------------

*Built with love by **AdaleksTech!***
