# any-radio-group



<!-- Auto Generated Below -->


## Properties

| Property              | Attribute               | Description                                                                                                                                                                                                                                                                      | Type                              | Default        |
| --------------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------------- |
| `allowEmptySelection` | `allow-empty-selection` | If `true`, the radios can be deselected.                                                                                                                                                                                                                                         | `boolean`                         | `false`        |
| `anyStyle`            | `any-style`             | Inline style of the component.                                                                                                                                                                                                                                                   | `any`                             | `null`         |
| `deviceMode`          | `device-mode`           | Desktop or mobile presentation of the radio buttons in the group, which inherit it: `mobile` uses the touch sizes, `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`    |
| `externalStyles`      | --                      | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                                | `AnywhereStyle[]`                 | `null`         |
| `name`                | `name`                  | The name of the control, which is submitted with the form data.                                                                                                                                                                                                                  | `string`                          | `this.inputId` |
| `pt`                  | --                      | Pass Through options for the radio group.                                                                                                                                                                                                                                        | `AnyRadioGroupPassThroughOptions` | `null`         |
| `styleClass`          | `style-class`           | Style class of the component.                                                                                                                                                                                                                                                    | `any`                             | `null`         |
| `unstyled`            | `unstyled`              | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                          | `boolean`                         | `undefined`    |
| `value`               | `value`                 | the value of the radio group.                                                                                                                                                                                                                                                    | `any`                             | `undefined`    |


## Events

| Event         | Description                         | Type                                            |
| ------------- | ----------------------------------- | ----------------------------------------------- |
| `valueChange` | Emitted when the value has changed. | `CustomEvent<RadioGroupChangeEventDetail<any>>` |


## Slots

| Slot | Description      |
| ---- | ---------------- |
|      | The default slot |


## Shadow Parts

| Part     | Description           |
| -------- | --------------------- |
| `"root"` | The radio group host. |


----------------------------------------------

*Built with love by **AdaleksTech!***
