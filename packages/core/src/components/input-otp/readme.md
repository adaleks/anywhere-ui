# any-input-otp



<!-- Auto Generated Below -->


## Overview

InputOtp takes a one-time code, such as a sign-in or verification code: `length` cells of one
character each that act as one form control. Typing moves to the next cell and Backspace back;
the arrow keys, Home and End move between the cells; a paste, or the code a phone offers from a
text message (`autocomplete="one-time-code"` on the first cell), fills every cell at once.
`integerOnly` takes digits only and opens the number pad, and `mask` shows dots instead of the
characters.

The cells have no gaps: a cell after the typed characters passes the focus to the first empty
one, and removing a character moves the ones after it back. `value` is the code; a code shorter
than `length` is reported to the form as not matching the format.

It is a form-associated custom element: inside a `<form>` it submits the code under `name`, and a
`<label for>` outside it points to the host's `id` (it names the group and focuses the first empty
cell).

## Properties

| Property         | Attribute      | Description                                                                                                                                                                                                                                                   | Type                              | Default                                |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------------------------------------- |
| `anyStyle`       | `any-style`    | Inline style of the component.                                                                                                                                                                                                                                | `any`                             | `null`                                 |
| `autocomplete`   | `autocomplete` | The `autocomplete` attribute of the first cell. `one-time-code` lets the phone offer the code from a text message.                                                                                                                                            | `string`                          | `"one-time-code"`                      |
| `cellLabel`      | `cell-label`   | Accessible label of each cell; `{0}` is its position and `{1}` the length. Defaults to the `otpCharacter` translation ("Character 1 of 6").                                                                                                                   | `string`                          | `undefined`                            |
| `deviceMode`     | `device-mode`  | Desktop or mobile presentation: `mobile` uses larger cells (3rem, above the 44px touch target), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`                            |
| `disabled`       | `disabled`     | Disables every cell.                                                                                                                                                                                                                                          | `boolean`                         | `false`                                |
| `externalStyles` | --             | External styles adopted into this component's shadow root.                                                                                                                                                                                                    | `AnywhereStyle[]`                 | `null`                                 |
| `helperText`     | `helper-text`  | Helper or error message shown below the cells.                                                                                                                                                                                                                | `string`                          | `undefined`                            |
| `integerOnly`    | `integer-only` | Takes digits only and opens the number pad on phones.                                                                                                                                                                                                         | `boolean`                         | `false`                                |
| `invalid`        | `invalid`      | Marks the code as invalid and styles the helper text as an error.                                                                                                                                                                                             | `boolean`                         | `false`                                |
| `length`         | `length`       | The number of cells.                                                                                                                                                                                                                                          | `number`                          | `4`                                    |
| `mask`           | `mask`         | Shows dots instead of the characters.                                                                                                                                                                                                                         | `boolean`                         | `false`                                |
| `name`           | `name`         | Name of the form field the code is submitted under.                                                                                                                                                                                                           | `string`                          | `` `any-input-otp-${inputOtpIds++}` `` |
| `pt`             | --             | Pass Through options for the code input sections.                                                                                                                                                                                                             | `AnyInputOtpPassThroughOptions`   | `null`                                 |
| `readonly`       | `readonly`     | The code cannot be changed; the cells still take the focus.                                                                                                                                                                                                   | `boolean`                         | `false`                                |
| `required`       | `required`     | The code must be filled in before the form is submitted.                                                                                                                                                                                                      | `boolean`                         | `false`                                |
| `styleClass`     | `style-class`  | Style class of the component.                                                                                                                                                                                                                                 | `string`                          | `null`                                 |
| `unstyled`       | `unstyled`     | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                       | `boolean`                         | `undefined`                            |
| `value`          | `value`        | The code, up to `length` characters.                                                                                                                                                                                                                          | `string`                          | `null`                                 |


## Events

| Event         | Description                                             | Type                                 |
| ------------- | ------------------------------------------------------- | ------------------------------------ |
| `aOnBlur`     | Emitted when the focus leaves the cells.                | `CustomEvent<FocusEvent>`            |
| `aOnComplete` | Emitted when the typing or a paste fills the last cell. | `CustomEvent<InputOtpCompleteEvent>` |
| `aOnFocus`    | Emitted when the focus enters the cells.                | `CustomEvent<FocusEvent>`            |
| `valueChange` | Emitted when the code changes.                          | `CustomEvent<string>`                |


## Methods

### `getNativeElement() => Promise<HTMLInputElement | null>`

Returns the first cell's native `<input>` element.

#### Returns

Type: `Promise<HTMLInputElement>`



### `setFocus() => Promise<void>`

Moves the focus to the first empty cell (the last one when the code is complete).

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part       | Description                                   |
| ---------- | --------------------------------------------- |
| `"cell"`   | Every cell, a native input for one character. |
| `"helper"` | Helper or error text.                         |
| `"root"`   | The group of cells.                           |


## CSS Custom Properties

| Name                          | Description                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--anyInputOtpCellSize`       | Width and height of a cell.                                                                                                |
| `--anyInputOtpGap`            | Space between the cells.                                                                                                   |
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
