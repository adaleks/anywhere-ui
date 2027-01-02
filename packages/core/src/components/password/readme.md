# any-password



<!-- Auto Generated Below -->


## Overview

Password is a password field with an optional show/hide button (`toggleMask`) and a strength
meter (`feedback`). The meter shows in a panel under the field while it has the focus, with a
`footer` slot for a list of requirements; in mobile mode it shows inline under the field. It is a
form-associated custom element: inside a `<form>` it submits its value under `name`, and a
`<label for>` outside it points to the host's `id`.

## Properties

| Property              | Attribute               | Description                                                                                                                                                                                                                                                                                                                                               | Type                                | Default                                                                                      |
| --------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------- |
| `anyStyle`            | `any-style`             | Inline style of the component.                                                                                                                                                                                                                                                                                                                            | `any`                               | `null`                                                                                       |
| `autocomplete`        | `autocomplete`          | The `autocomplete` attribute of the input, which tells password managers what the field is: `current-password` for a sign-in form, `new-password` for a new one. Defaults to `new-password` with `feedback` and `current-password` without it.                                                                                                            | `string`                            | `undefined`                                                                                  |
| `deviceMode`          | `device-mode`           | Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px field and show/hide button) and shows the strength inline under the field instead of a floating panel, `desktop` the theme sizes and the panel, and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`   | `undefined`                                                                                  |
| `disabled`            | `disabled`              | Disables the field, the show/hide button and the strength panel.                                                                                                                                                                                                                                                                                          | `boolean`                           | `false`                                                                                      |
| `externalStyles`      | --                      | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                                                | `AnywhereStyle[]`                   | `null`                                                                                       |
| `feedback`            | `feedback`              | Shows the strength of the typed password: a meter and a text in a panel under the field while it has the focus (inline under the field in mobile mode).                                                                                                                                                                                                   | `boolean`                           | `false`                                                                                      |
| `floatLabel`          | `float-label`           | Floats the label: it lies in the empty field like a placeholder and moves out of the way on focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave about 1.25rem there, `on` on its top border and `in` inside a taller box.                                                                                    | `"in" \| "on" \| "over" \| boolean` | `false`                                                                                      |
| `floatLabelAnimation` | `float-label-animation` | How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`. With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing` set the duration and the easing.                                                                                                                               | `"fade" \| "none" \| "slide"`       | `"slide"`                                                                                    |
| `helperText`          | `helper-text`           | Helper or error message shown below the field.                                                                                                                                                                                                                                                                                                            | `string`                            | `undefined`                                                                                  |
| `hideAnimation`       | `hide-animation`        | Hide animation of the strength panel.                                                                                                                                                                                                                                                                                                                     | `string`                            | `"fadeScaleOut"`                                                                             |
| `inputId`             | `input-id`              | Id of the native input inside the shadow root. A `<label for>` outside the component points to the host's `id` instead.                                                                                                                                                                                                                                   | `string`                            | `` `any-password-${passwordIds++}` ``                                                        |
| `invalid`             | `invalid`               | Marks the field as invalid and styles the helper text as an error.                                                                                                                                                                                                                                                                                        | `boolean`                           | `false`                                                                                      |
| `label`               | `label`                 | Label of the field: it names the field for screen readers and stands above it, or in it with `floatLabel`.                                                                                                                                                                                                                                                | `string`                            | `null`                                                                                       |
| `maxlength`           | `maxlength`             | Maximum number of characters.                                                                                                                                                                                                                                                                                                                             | `number`                            | `undefined`                                                                                  |
| `mediumLabel`         | `medium-label`          | Text of a medium password. Defaults to the `medium` translation.                                                                                                                                                                                                                                                                                          | `string`                            | `undefined`                                                                                  |
| `mediumRegex`         | `medium-regex`          | Pattern a medium password matches. The default asks for two of lower case, upper case and digits, and at least 6 characters.                                                                                                                                                                                                                              | `string`                            | `"^(((?=.*[a-z])(?=.*[A-Z]))\|((?=.*[a-z])(?=.*[0-9]))\|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})"` |
| `name`                | `name`                  | Name of the form field the password is submitted under.                                                                                                                                                                                                                                                                                                   | `string`                            | `this.inputId`                                                                               |
| `placeholder`         | `placeholder`           | Text shown in the empty field.                                                                                                                                                                                                                                                                                                                            | `string`                            | `null`                                                                                       |
| `promptLabel`         | `prompt-label`          | Text shown before anything is typed. Defaults to the `passwordPrompt` translation.                                                                                                                                                                                                                                                                        | `string`                            | `undefined`                                                                                  |
| `pt`                  | --                      | Pass Through options for the password sections.                                                                                                                                                                                                                                                                                                           | `AnyPasswordPassThroughOptions`     | `null`                                                                                       |
| `readonly`            | `readonly`              | The password cannot be changed; the show/hide button still works.                                                                                                                                                                                                                                                                                         | `boolean`                           | `false`                                                                                      |
| `required`            | `required`              | The field must be filled before the form is submitted.                                                                                                                                                                                                                                                                                                    | `boolean`                           | `false`                                                                                      |
| `showAnimation`       | `show-animation`        | Show animation of the strength panel.                                                                                                                                                                                                                                                                                                                     | `string`                            | `"fadeScaleIn"`                                                                              |
| `strongLabel`         | `strong-label`          | Text of a strong password. Defaults to the `strong` translation.                                                                                                                                                                                                                                                                                          | `string`                            | `undefined`                                                                                  |
| `strongRegex`         | `strong-regex`          | Pattern a strong password matches. The default asks for lower case, upper case and a digit, and at least 8 characters.                                                                                                                                                                                                                                    | `string`                            | `"^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})"`                                              |
| `styleClass`          | `style-class`           | Style class of the component.                                                                                                                                                                                                                                                                                                                             | `string`                            | `null`                                                                                       |
| `toggleLabel`         | `toggle-label`          | Accessible label of the show/hide button (`aria-pressed` tells whether the password is shown). Defaults to the `showPassword` translation.                                                                                                                                                                                                                | `string`                            | `undefined`                                                                                  |
| `toggleMask`          | `toggle-mask`           | Shows a button in the field that shows or hides the password.                                                                                                                                                                                                                                                                                             | `boolean`                           | `false`                                                                                      |
| `unstyled`            | `unstyled`              | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                                   | `boolean`                           | `undefined`                                                                                  |
| `value`               | `value`                 | The password.                                                                                                                                                                                                                                                                                                                                             | `string`                            | `null`                                                                                       |
| `weakLabel`           | `weak-label`            | Text of a weak password. Defaults to the `weak` translation.                                                                                                                                                                                                                                                                                              | `string`                            | `undefined`                                                                                  |


## Events

| Event         | Description                                | Type                      |
| ------------- | ------------------------------------------ | ------------------------- |
| `aOnBlur`     | Emitted when the input loses the focus.    | `CustomEvent<FocusEvent>` |
| `aOnFocus`    | Emitted when the input receives the focus. | `CustomEvent<FocusEvent>` |
| `valueChange` | Emitted when the password changes.         | `CustomEvent<string>`     |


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

| Slot           | Description                                                       |
| -------------- | ----------------------------------------------------------------- |
| `"fieldEnd"`   | An icon or a button inside the box, after the text.               |
| `"fieldStart"` | An icon or a button inside the box, before the text.              |
| `"footer"`     | Content under the strength meter, such as a list of requirements. |


## Shadow Parts

| Part           | Description                                                                                  |
| -------------- | -------------------------------------------------------------------------------------------- |
| `"fieldEnd"`   | The holder of the `fieldEnd` slot inside the box.                                            |
| `"fieldStart"` | The holder of the `fieldStart` slot inside the box.                                          |
| `"helper"`     | Helper or error text.                                                                        |
| `"info"`       | The strength text (the prompt before anything is typed).                                     |
| `"input"`      | The password input.                                                                          |
| `"label"`      | The label of the field (`label`).                                                            |
| `"meter"`      | The track of the strength meter.                                                             |
| `"meterLabel"` | The filled part of the meter, sized and colored by the strength.                             |
| `"panel"`      | The strength feedback: a floating panel, inline under the field in mobile mode (`feedback`). |
| `"root"`       | The component root.                                                                          |
| `"toggle"`     | The show/hide button in the field (`toggleMask`).                                            |


## CSS Custom Properties

| Name                          | Description                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--anyPasswordMedium`         | Color of the meter for a medium password.                                                                                  |
| `--anyPasswordStrong`         | Color of the meter for a strong password.                                                                                  |
| `--anyPasswordWeak`           | Color of the meter for a weak password.                                                                                    |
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

### Depends on

- [any-button](../button)
- [any-overlay](../overlay)

### Graph
```mermaid
graph TD;
  any-password --> any-button
  any-password --> any-overlay
  any-button --> any-badge
  any-button --> any-ripple-effect
  style any-password fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
