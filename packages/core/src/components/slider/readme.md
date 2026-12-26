# any-slider



<!-- Auto Generated Below -->


## Overview

Slider picks a number, or a range with two handles, by dragging, clicking
the track or using the keyboard.

## Properties

| Property         | Attribute          | Description                                                                                                                                                                                                                                                                                                                                                       | Type                              | Default                               |
| ---------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------- |
| `anyStyle`       | `any-style`        | Inline style of the slider.                                                                                                                                                                                                                                                                                                                                       | `any`                             | `null`                                |
| `ariaLabel`      | `aria-label`       | Accessible name of the slider; range handles add "start" and "end".                                                                                                                                                                                                                                                                                               | `string`                          | `null`                                |
| `ariaLabelledBy` | `aria-labelled-by` | Id of the element that labels the slider.                                                                                                                                                                                                                                                                                                                         | `string`                          | `null`                                |
| `deviceMode`     | `device-mode`      | Desktop or mobile presentation: `mobile` uses the touch sizes (a larger handle with a 44px hit area, a 44px tall row and, unless `tooltip` is set, a value bubble above the finger while dragging), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`                           |
| `disabled`       | `disabled`         | Disables the slider: no focus, dragging, clicks, keys or `setFocus()`.                                                                                                                                                                                                                                                                                            | `boolean`                         | `false`                               |
| `externalStyles` | --                 | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                                                                                                                 | `AnywhereStyle[]`                 | `null`                                |
| `helperText`     | `helper-text`      | Helper or error message shown below the slider.                                                                                                                                                                                                                                                                                                                   | `string`                          | `undefined`                           |
| `inputId`        | `input-id`         | Id of the first handle, used by labels and `aria-describedby`.                                                                                                                                                                                                                                                                                                    | `string`                          | `` `any-sl-${sliderIds.current++}` `` |
| `invalid`        | `invalid`          | Marks the field as invalid and styles the helper text as an error.                                                                                                                                                                                                                                                                                                | `boolean`                         | `false`                               |
| `max`            | `max`              | Largest value.                                                                                                                                                                                                                                                                                                                                                    | `number`                          | `100`                                 |
| `min`            | `min`              | Smallest value.                                                                                                                                                                                                                                                                                                                                                   | `number`                          | `0`                                   |
| `name`           | `name`             | Form field name of the hidden input.                                                                                                                                                                                                                                                                                                                              | `string`                          | `this.inputId`                        |
| `orientation`    | `orientation`      | Orientation of the slider. A vertical slider is `12rem` high unless styled.                                                                                                                                                                                                                                                                                       | `"horizontal" \| "vertical"`      | `"horizontal"`                        |
| `pt`             | --                 | Pass Through options for the slider sections.                                                                                                                                                                                                                                                                                                                     | `AnySliderPassThroughOptions`     | `null`                                |
| `range`          | `range`            | Selects a range with two handles that cannot cross.                                                                                                                                                                                                                                                                                                               | `boolean`                         | `false`                               |
| `readonly`       | `readonly`         | Keeps the handles focusable but the value cannot change.                                                                                                                                                                                                                                                                                                          | `boolean`                         | `false`                               |
| `required`       | `required`         | Marks the field as required.                                                                                                                                                                                                                                                                                                                                      | `boolean`                         | `false`                               |
| `showTicks`      | `show-ticks`       | Draws a tick at every step (up to 50 ticks).                                                                                                                                                                                                                                                                                                                      | `boolean`                         | `false`                               |
| `step`           | `step`             | Step between values; decimals such as `0.1` are supported.                                                                                                                                                                                                                                                                                                        | `number`                          | `1`                                   |
| `styleClass`     | `style-class`      | Style class of the slider.                                                                                                                                                                                                                                                                                                                                        | `string`                          | `null`                                |
| `tooltip`        | `tooltip`          | When the value label above a handle is shown.                                                                                                                                                                                                                                                                                                                     | `"active" \| "always" \| "none"`  | `"none"`                              |
| `unstyled`       | `unstyled`         | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                                           | `boolean`                         | `undefined`                           |
| `value`          | `value`            | Selected value: a number, or `[start, end]` when `range` is set.                                                                                                                                                                                                                                                                                                  | `number \| number[]`              | `null`                                |
| `valueFormat`    | --                 | Formats the value for the tooltip and `aria-valuetext`.                                                                                                                                                                                                                                                                                                           | `(value: number) => string`       | `null`                                |


## Events

| Event         | Description                                                                                                                                                               | Type                             |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| `aOnBlur`     | Emitted when a handle loses focus.                                                                                                                                        | `CustomEvent<FocusEvent>`        |
| `aOnFocus`    | Emitted when a handle receives focus.                                                                                                                                     | `CustomEvent<FocusEvent>`        |
| `aOnSlideEnd` | Emitted once when a drag or a key press ends.                                                                                                                             | `CustomEvent<SliderChangeEvent>` |
| `slideEnd`    | <span style="color:red">**[DEPRECATED]**</span> Use `aOnSlideEnd`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnSlideEnd`, emitted with it until 1.0.0. | `CustomEvent<SliderChangeEvent>` |
| `valueChange` | Emitted on every change while dragging, clicking or using the keyboard.                                                                                                   | `CustomEvent<SliderChangeEvent>` |


## Methods

### `setFocus() => Promise<void>`

Moves focus to the first handle.

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part        | Description                   |
| ----------- | ----------------------------- |
| `"handle"`  | Each draggable handle.        |
| `"helper"`  | Helper or error text.         |
| `"range"`   | The filled part of the track. |
| `"root"`    | The slider host wrapper.      |
| `"tick"`    | Each tick mark.               |
| `"tooltip"` | The value label of a handle.  |
| `"track"`   | The full track.               |


## CSS Custom Properties

| Name                     | Description                      |
| ------------------------ | -------------------------------- |
| `--sliderHandleBg`       | Background of a handle.          |
| `--sliderHandleBorder`   | Border of a handle.              |
| `--sliderHandleHoverBg`  | Background of a handle on hover. |
| `--sliderHandleSize`     | Width and height of a handle.    |
| `--sliderRangeBg`        | Background of the filled range.  |
| `--sliderTrackBg`        | Background of the track.         |
| `--sliderTrackSize`      | Thickness of the track.          |
| `--sliderVerticalHeight` | Height of a vertical slider.     |


----------------------------------------------

*Built with love by **AdaleksTech!***
