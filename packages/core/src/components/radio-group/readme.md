# any-radio-group



<!-- Auto Generated Below -->


## Properties

| Property              | Attribute               | Description                                                             | Type                              | Default        |
| --------------------- | ----------------------- | ----------------------------------------------------------------------- | --------------------------------- | -------------- |
| `allowEmptySelection` | `allow-empty-selection` | If `true`, the radios can be deselected.                                | `boolean`                         | `false`        |
| `name`                | `name`                  | The name of the control, which is submitted with the form data.         | `string`                          | `this.inputId` |
| `pt`                  | --                      | Pass Through options for the radio group.                               | `AnyRadioGroupPassThroughOptions` | `null`         |
| `unstyled`            | `unstyled`              | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                         | `undefined`    |
| `value`               | `value`                 | the value of the radio group.                                           | `any`                             | `undefined`    |


## Events

| Event         | Description                         | Type                                            |
| ------------- | ----------------------------------- | ----------------------------------------------- |
| `valueChange` | Emitted when the value has changed. | `CustomEvent<RadioGroupChangeEventDetail<any>>` |


## Shadow Parts

| Part     | Description           |
| -------- | --------------------- |
| `"root"` | The radio group host. |


----------------------------------------------

*Built with love by **AdaleksTech!***
