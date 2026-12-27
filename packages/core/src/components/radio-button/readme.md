# any-radio-button



<!-- Auto Generated Below -->


## Properties

| Property          | Attribute           | Description                                                                                                                                                                                                                                                                                  | Type                               | Default                            |
| ----------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------- |
| `anyStyle`        | `any-style`         | Inline style of the component.                                                                                                                                                                                                                                                               | `any`                              | `null`                             |
| `anyTabIndex`     | `any-tab-index`     | Index of the element in tabbing order                                                                                                                                                                                                                                                        | `number`                           | `0`                                |
| `deviceMode`      | `device-mode`       | Desktop or mobile presentation: `mobile` uses the touch sizes (a larger box with a 44px hit area and a touch-sized label row), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`  | `undefined`                        |
| `disabled`        | `disabled`          | When present, it specifies that the element should be disabled. A disabled `any-radio-group` disables every radio button in it.                                                                                                                                                              | `boolean`                          | `false`                            |
| `externalStyles`  | --                  | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                   | `AnywhereStyle[]`                  | `null`                             |
| `helperText`      | `helper-text`       | Helper or error message shown below the radio button.                                                                                                                                                                                                                                        | `string`                           | `undefined`                        |
| `inputId`         | `input-id`          | Identifier of the focus input to match a label defined for the component.                                                                                                                                                                                                                    | `string`                           | `` `any-rb-${radiobuttonIds++}` `` |
| `invalid`         | `invalid`           | Marks the radio button as invalid and styles the helper text as an error.                                                                                                                                                                                                                    | `boolean`                          | `false`                            |
| `label`           | `label`             | Label of the radiobutton.                                                                                                                                                                                                                                                                    | `string`                           | `null`                             |
| `labelStyleClass` | `label-style-class` | Style class of the label.                                                                                                                                                                                                                                                                    | `string`                           | `null`                             |
| `name`            | `name`              | The name of the control, which is submitted with the form data.                                                                                                                                                                                                                              | `string`                           | `this.inputId`                     |
| `pt`              | --                  | Pass Through options for the radio button sections.                                                                                                                                                                                                                                          | `AnyRadioButtonPassThroughOptions` | `null`                             |
| `readonly`        | `readonly`          | Keeps the radio button from being selected by the user. A read-only `any-radio-group` makes every radio button in it read-only.                                                                                                                                                              | `boolean`                          | `false`                            |
| `required`        | `required`          | When present, the radio button is required.                                                                                                                                                                                                                                                  | `boolean`                          | `false`                            |
| `styleClass`      | `style-class`       | Style class of the component.                                                                                                                                                                                                                                                                | `any`                              | `null`                             |
| `unstyled`        | `unstyled`          | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                      | `boolean`                          | `undefined`                        |
| `value`           | `value`             | the value of the radio.                                                                                                                                                                                                                                                                      | `any`                              | `undefined`                        |


## Events

| Event       | Description                                              | Type                      |
| ----------- | -------------------------------------------------------- | ------------------------- |
| `aOnBlur`   | Callback to invoke when the radio button loses focus.    | `CustomEvent<FocusEvent>` |
| `aOnFocus`  | Callback to invoke when the radio button receives focus. | `CustomEvent<FocusEvent>` |
| `aOnSelect` | Callback to invoke on radio button select.               | `CustomEvent<MouseEvent>` |


## Methods

### `setFocus(ev: any) => Promise<void>`

Applies focus.

#### Parameters

| Name | Type  | Description |
| ---- | ----- | ----------- |
| `ev` | `any` |             |

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part      | Description             |
| --------- | ----------------------- |
| `"box"`   | The visual radio box.   |
| `"icon"`  | The inner radio icon.   |
| `"input"` | The native radio input. |
| `"label"` | The label.              |
| `"root"`  | The component root.     |


----------------------------------------------

*Built with love by **AdaleksTech!***
