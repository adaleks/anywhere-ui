# any-input-switch



<!-- Auto Generated Below -->


## Overview

InputSwitch is used to select a boolean value.

## Properties

| Property         | Attribute          | Description                                                                                                                                                                                                                                                                  | Type                               | Default                             |
| ---------------- | ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------- |
| `anyStyle`       | `any-style`        | Inline style of the component.                                                                                                                                                                                                                                               | `any`                              | `null`                              |
| `anyTabIndex`    | `any-tab-index`    | Index of the element in tabbing order                                                                                                                                                                                                                                        | `number`                           | `0`                                 |
| `ariaLabeledBy`  | `aria-labeled-by`  | <span style="color:red">**[DEPRECATED]**</span> Use `ariaLabelledBy`; this name is removed in 1.0.0.<br/><br/>Establishes relationships between the component and label(s) where its value should be one or more element IDs.                                                | `string`                           | `null`                              |
| `ariaLabelledBy` | `aria-labelled-by` | Establishes relationships between the component and label(s) where its value should be one or more element IDs.                                                                                                                                                              | `string`                           | `null`                              |
| `checked`        | `checked`          | If `true`, the input-switch is selected.                                                                                                                                                                                                                                     | `boolean`                          | `false`                             |
| `deviceMode`     | `device-mode`      | Desktop or mobile presentation: `mobile` uses the touch sizes (a larger track and thumb with a 44px hit area), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`  | `undefined`                         |
| `disabled`       | `disabled`         | When present, it specifies that the element should be disabled.                                                                                                                                                                                                              | `boolean`                          | `false`                             |
| `externalStyles` | --                 | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                            | `AnywhereStyle[]`                  | `null`                              |
| `falseValue`     | `false-value`      | Value in unchecked state.                                                                                                                                                                                                                                                    | `any`                              | `false`                             |
| `helperText`     | `helper-text`      | Helper or error message shown below the switch.                                                                                                                                                                                                                              | `string`                           | `undefined`                         |
| `inputId`        | `input-id`         | Identifier of the focus input to match a label defined for the component.                                                                                                                                                                                                    | `string`                           | `` `any-isw-${inputSwitchIds++}` `` |
| `invalid`        | `invalid`          | Marks the switch as invalid and styles the helper text as an error.                                                                                                                                                                                                          | `boolean`                          | `false`                             |
| `name`           | `name`             | Name of the checkbox group.                                                                                                                                                                                                                                                  | `string`                           | `this.inputId`                      |
| `pt`             | --                 | Pass Through options for the input switch sections.                                                                                                                                                                                                                          | `AnyInputSwitchPassThroughOptions` | `null`                              |
| `readonly`       | `readonly`         | When present, it specifies that the component cannot be edited.                                                                                                                                                                                                              | `boolean`                          | `false`                             |
| `required`       | `required`         | When present, the switch is required.                                                                                                                                                                                                                                        | `boolean`                          | `false`                             |
| `styleClass`     | `style-class`      | Style class of the component.                                                                                                                                                                                                                                                | `any`                              | `null`                              |
| `trueValue`      | `true-value`       | Value in checked state.                                                                                                                                                                                                                                                      | `any`                              | `true`                              |
| `unstyled`       | `unstyled`         | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                      | `boolean`                          | `undefined`                         |


## Events

| Event         | Description                                        | Type                                  |
| ------------- | -------------------------------------------------- | ------------------------------------- |
| `aOnBlur`     | Emitted when the toggle loses focus.               | `CustomEvent<void>`                   |
| `aOnFocus`    | Emitted when the toggle has focus.                 | `CustomEvent<void>`                   |
| `valueChange` | Callback to invoke when value of dropdown changes. | `CustomEvent<InputSwitchChangeEvent>` |


## Shadow Parts

| Part       | Description                |
| ---------- | -------------------------- |
| `"input"`  | The native checkbox input. |
| `"root"`   | The component root.        |
| `"slider"` | The visual slider.         |


## CSS Custom Properties

| Name                              | Description                                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `--inputSwitchBorderRadius`       | The border radius of the input switch.                                                                                   |
| `--inputSwitchHandleBorderRadius` | The border radius of the input switch handle.                                                                            |
| `--inputSwitchHandleHeight`       | The height of the input switch handle.                                                                                   |
| `--inputSwitchHandleOffBg`        | The background color of the input switch handle when in the off state.                                                   |
| `--inputSwitchHandleOnBg`         | The background color of the input switch handle when in the on state.                                                    |
| `--inputSwitchHandleWidth`        | The width of the input switch handle.                                                                                    |
| `--inputSwitchHeight`             | The height of the input switch.                                                                                          |
| `--inputSwitchSliderOffBg`        | The background color of the input switch slider when in the off state.                                                   |
| `--inputSwitchSliderOffHoverBg`   | The background color of the input switch slider when in the off state and hovered.                                       |
| `--inputSwitchSliderOnBg`         | The background color of the input switch slider when in the on state, using the --primaryColor variable.                 |
| `--inputSwitchSliderOnHoverBg`    | The background color of the input switch slider when in the on state and hovered, using the --primaryDarkColor variable. |
| `--inputSwitchSliderPadding`      | The padding of the input switch slider.                                                                                  |
| `--inputSwitchWidth`              | The width of the input switch.                                                                                           |


----------------------------------------------

*Built with love by **AdaleksTech!***
