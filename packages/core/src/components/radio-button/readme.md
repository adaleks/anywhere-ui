# any-radio-button



<!-- Auto Generated Below -->


## Properties

| Property          | Attribute           | Description                                                               | Type                               | Default                            |
| ----------------- | ------------------- | ------------------------------------------------------------------------- | ---------------------------------- | ---------------------------------- |
| `anyStyle`        | `any-style`         | Inline style of the component.                                            | `any`                              | `null`                             |
| `anyTabIndex`     | `any-tab-index`     | Index of the element in tabbing order                                     | `number`                           | `0`                                |
| `disabled`        | `disabled`          | When present, it specifies that the element should be disabled.           | `boolean`                          | `false`                            |
| `externalStyles`  | --                  | External styles adopted into this component's shadow root.                | `AnywhereStyle[]`                  | `null`                             |
| `helperText`      | `helper-text`       | Helper or error message shown below the radio button.                     | `string`                           | `undefined`                        |
| `inputId`         | `input-id`          | Identifier of the focus input to match a label defined for the component. | `string`                           | `` `any-rb-${radiobuttonIds++}` `` |
| `invalid`         | `invalid`           | Marks the radio button as invalid and styles the helper text as an error. | `boolean`                          | `false`                            |
| `label`           | `label`             | Label of the radiobutton.                                                 | `string`                           | `null`                             |
| `labelStyleClass` | `label-style-class` | Style class of the label.                                                 | `string`                           | `null`                             |
| `name`            | `name`              | The name of the control, which is submitted with the form data.           | `string`                           | `this.inputId`                     |
| `pt`              | --                  | Pass Through options for the radio button sections.                       | `AnyRadioButtonPassThroughOptions` | `null`                             |
| `required`        | `required`          | When present, the radio button is required.                               | `boolean`                          | `false`                            |
| `styleClass`      | `style-class`       | Style class of the component.                                             | `any`                              | `null`                             |
| `unstyled`        | `unstyled`          | Removes the default styles. Falls back to the global `unstyled` config.   | `boolean`                          | `undefined`                        |
| `value`           | `value`             | the value of the radio.                                                   | `any`                              | `undefined`                        |


## Events

| Event       | Description                                              | Type               |
| ----------- | -------------------------------------------------------- | ------------------ |
| `aOnBlur`   | Callback to invoke when the radio button loses focus.    | `CustomEvent<any>` |
| `aOnFocus`  | Callback to invoke when the radio button receives focus. | `CustomEvent<any>` |
| `aOnSelect` | Callback to invoke on radio button select.               | `CustomEvent<any>` |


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


## Dependencies

### Used by

 - [data-table-density](../app-showcase/pages/data-table/data-table-density)
 - [radio-button-basic](../app-showcase/pages/radio-button/radio-button-basic)
 - [radio-button-dynamic](../app-showcase/pages/radio-button/radio-button-dynamic)

### Graph
```mermaid
graph TD;
  data-table-density --> any-radio-button
  radio-button-basic --> any-radio-button
  radio-button-dynamic --> any-radio-button
  style any-radio-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
