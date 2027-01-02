# any-input-textarea



<!-- Auto Generated Below -->


## Overview

The InputTextarea component is a wrapper to the HTML textarea element with custom styling and additional functionality.
The native textarea lives in the shadow root: the component is a form-associated custom element
that submits its value under `name`, and a `<label for>` outside it points to the host's `id`.

## Properties

| Property              | Attribute               | Description                                                                                                                                                                                                                                                                                                      | Type                                 | Default                                     |
| --------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------- |
| `anyStyle`            | `any-style`             | Inline style of the component.                                                                                                                                                                                                                                                                                   | `any`                                | `null`                                      |
| `autoResize`          | `auto-resize`           | When present, textarea size changes as being typed.                                                                                                                                                                                                                                                              | `boolean`                            | `false`                                     |
| `autocapitalize`      | `autocapitalize`        | Indicates whether and how the text value should be automatically capitalized as it is entered/edited by the user. Available options: `"off"`, `"none"`, `"on"`, `"sentences"`, `"words"`, `"characters"`.                                                                                                        | `string`                             | `"none"`                                    |
| `cols`                | `cols`                  | The visible width of the text control, in average character widths. If it is specified, it must be a positive integer.                                                                                                                                                                                           | `number`                             | `undefined`                                 |
| `deviceMode`          | `device-mode`           | Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px touch target and 16px text, which keeps iOS from zooming into the textarea), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`    | `undefined`                                 |
| `disabled`            | `disabled`              | When present, it specifies that the element should be disabled.                                                                                                                                                                                                                                                  | `boolean`                            | `false`                                     |
| `externalStyles`      | --                      | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                       | `AnywhereStyle[]`                    | `null`                                      |
| `floatLabel`          | `float-label`           | Floats the label: it lies in the empty field like a placeholder and moves out of the way on focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave about 1.25rem there, `on` on its top border and `in` inside a taller box.                                           | `"in" \| "on" \| "over" \| boolean`  | `false`                                     |
| `floatLabelAnimation` | `float-label-animation` | How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`. With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing` set the duration and the easing.                                                                                      | `"fade" \| "none" \| "slide"`        | `"slide"`                                   |
| `helperText`          | `helper-text`           | Helper or error message shown below the textarea.                                                                                                                                                                                                                                                                | `string`                             | `undefined`                                 |
| `inputId`             | `input-id`              | Id of the native textarea inside the shadow root, which the label of the `label` prop points to. A `<label for>` outside the component points to the host's `id` instead.                                                                                                                                        | `string`                             | `` `any-input-textarea-${textareaIds++}` `` |
| `inputWrapperClass`   | `input-wrapper-class`   | The class of input wrapper element                                                                                                                                                                                                                                                                               | `string`                             | `null`                                      |
| `invalid`             | `invalid`               | Marks the textarea as invalid and styles the helper text as an error.                                                                                                                                                                                                                                            | `boolean`                            | `false`                                     |
| `label`               | `label`                 | Label of the input text                                                                                                                                                                                                                                                                                          | `string`                             | `null`                                      |
| `name`                | `name`                  | Name of the textarea: the form field the value is submitted under.                                                                                                                                                                                                                                               | `string`                             | `this.inputId`                              |
| `placeholder`         | `placeholder`           | Default text to display when no value in input textarea                                                                                                                                                                                                                                                          | `string`                             | `null`                                      |
| `pt`                  | --                      | Pass Through options for the input textarea sections.                                                                                                                                                                                                                                                            | `AnyInputTextareaPassThroughOptions` | `null`                                      |
| `readonly`            | `readonly`              | When present, it specifies that the element value cannot be changed                                                                                                                                                                                                                                              | `boolean`                            | `false`                                     |
| `required`            | `required`              | When present, it specifies that the textarea is required.                                                                                                                                                                                                                                                        | `boolean`                            | `false`                                     |
| `rows`                | `rows`                  | The number of visible text lines for the control.                                                                                                                                                                                                                                                                | `number`                             | `undefined`                                 |
| `spellcheck`          | `spellcheck`            | If `true`, the element will have its spelling and grammar checked.                                                                                                                                                                                                                                               | `boolean`                            | `false`                                     |
| `styleClass`          | `style-class`           | Style class of the component.                                                                                                                                                                                                                                                                                    | `any`                                | `null`                                      |
| `unstyled`            | `unstyled`              | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                          | `boolean`                            | `undefined`                                 |
| `value`               | `value`                 | The value of the textarea.                                                                                                                                                                                                                                                                                       | `string`                             | `""`                                        |
| `wrap`                | `wrap`                  | Indicates how the control wraps text.                                                                                                                                                                                                                                                                            | `"hard" \| "off" \| "soft"`          | `undefined`                                 |


## Events

| Event         | Description                               | Type                                     |
| ------------- | ----------------------------------------- | ---------------------------------------- |
| `aOnBlur`     | Emitted when the input loses focus.       | `CustomEvent<FocusEvent>`                |
| `aOnFocus`    | Emitted when the input has focus.         | `CustomEvent<FocusEvent>`                |
| `aOnInput`    | Emitted when a keyboard input occurred.   | `CustomEvent<InputEvent>`                |
| `aOnResize`   | Emitted when the input has resized.       | `CustomEvent<TextareaResizeEvent>`       |
| `valueChange` | Emitted when the input value has changed. | `CustomEvent<TextareaChangeEventDetail>` |


## Methods

### `getNativeElement() => Promise<HTMLTextAreaElement>`

Returns the native `<textarea>` element used under the hood.

#### Returns

Type: `Promise<HTMLTextAreaElement>`



### `setFocus() => Promise<void>`

Sets focus on the native `textarea` in `ion-textarea`. Use this method instead of the global
`textarea.focus()`.

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part         | Description           |
| ------------ | --------------------- |
| `"label"`    | The label.            |
| `"root"`     | The component root.   |
| `"textarea"` | The native textarea.  |
| `"wrapper"`  | The textarea wrapper. |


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
