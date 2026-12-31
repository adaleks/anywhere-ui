# any-rating



<!-- Auto Generated Below -->


## Overview

Rating takes a score from 1 to `stars`, shown as a row of stars. A click or a tap picks a star,
and with `cancel` (the default) picking the current star again clears the score.

The stars form a radio group: Tab reaches the group once (the selected star, or the first), the
arrow keys change the score (mirrored right-to-left), Home and End pick the first and the last,
a digit picks that star, and with `cancel` Backspace, Delete and 0 clear it. A pointer hovering a
star previews the score.

The stars are drawn by a built-in icon; `selectedIcon` and `unselectedIcon` take Iconify names
instead (`fa-solid:heart`).

It is a form-associated custom element: inside a `<form>` it submits the score under `name`, and
a `<label for>` outside it points to the host's `id` (it names the group).

## Properties

| Property         | Attribute         | Description                                                                                                                                                                                                                                                        | Type                              | Default                           |
| ---------------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- | --------------------------------- |
| `anyStyle`       | `any-style`       | Inline style of the component.                                                                                                                                                                                                                                     | `any`                             | `null`                            |
| `cancel`         | `cancel`          | Picking the current star again, Backspace, Delete or 0 clears the score. Set `cancel="false"` (or the property to `false`) to keep a score once picked.                                                                                                            | `boolean`                         | `true`                            |
| `deviceMode`     | `device-mode`     | Desktop or mobile presentation: `mobile` gives every star the touch target (44px) and a larger icon, `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`                       |
| `disabled`       | `disabled`        | Disables the stars.                                                                                                                                                                                                                                                | `boolean`                         | `false`                           |
| `externalStyles` | --                | External styles adopted into this component's shadow root.                                                                                                                                                                                                         | `AnywhereStyle[]`                 | `null`                            |
| `helperText`     | `helper-text`     | Helper or error message shown below the stars.                                                                                                                                                                                                                     | `string`                          | `undefined`                       |
| `invalid`        | `invalid`         | Marks the score as invalid and styles the helper text as an error.                                                                                                                                                                                                 | `boolean`                         | `false`                           |
| `name`           | `name`            | Name of the form field the score is submitted under.                                                                                                                                                                                                               | `string`                          | `` `any-rating-${ratingIds++}` `` |
| `pt`             | --                | Pass Through options for the rating sections.                                                                                                                                                                                                                      | `AnyRatingPassThroughOptions`     | `null`                            |
| `readonly`       | `readonly`        | The score cannot be changed; the stars still take the focus.                                                                                                                                                                                                       | `boolean`                         | `false`                           |
| `required`       | `required`        | A score must be picked before the form is submitted.                                                                                                                                                                                                               | `boolean`                         | `false`                           |
| `selectedIcon`   | `selected-icon`   | Iconify icon of a selected star, for example `fa-solid:heart`. Defaults to a built-in star.                                                                                                                                                                        | `string`                          | `null`                            |
| `starLabel`      | `star-label`      | Accessible label of each star; `{0}` is its value and `{1}` the number of stars. Defaults to the `ratingStar` translation ("3 of 5 stars").                                                                                                                        | `string`                          | `undefined`                       |
| `stars`          | `stars`           | The number of stars.                                                                                                                                                                                                                                               | `number`                          | `5`                               |
| `styleClass`     | `style-class`     | Style class of the component.                                                                                                                                                                                                                                      | `string`                          | `null`                            |
| `unselectedIcon` | `unselected-icon` | Iconify icon of an unselected star. Defaults to `selectedIcon`, or the built-in star.                                                                                                                                                                              | `string`                          | `null`                            |
| `unstyled`       | `unstyled`        | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                            | `boolean`                         | `undefined`                       |
| `value`          | `value`           | The score, from 1 to `stars`, or `null` when nothing is picked.                                                                                                                                                                                                    | `number`                          | `null`                            |


## Events

| Event         | Description                                                 | Type                      |
| ------------- | ----------------------------------------------------------- | ------------------------- |
| `aOnBlur`     | Emitted when the focus leaves the stars.                    | `CustomEvent<FocusEvent>` |
| `aOnFocus`    | Emitted when the focus enters the stars.                    | `CustomEvent<FocusEvent>` |
| `valueChange` | Emitted when the score changes (`null` when it is cleared). | `CustomEvent<number>`     |


## Methods

### `setFocus() => Promise<void>`

Moves the focus to the selected star (the first one without a score).

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part             | Description                                    |
| ---------------- | ---------------------------------------------- |
| `"helper"`       | Helper or error text.                          |
| `"icon"`         | The icon inside every star.                    |
| `"root"`         | The group of stars.                            |
| `"star"`         | Every star.                                    |
| `"starSelected"` | A star up to the score (together with `star`). |


## CSS Custom Properties

| Name                          | Description                                                                                                                |
| ----------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `--anyRatingGap`              | Space between the stars.                                                                                                   |
| `--anyRatingIconSize`         | Size of a star's icon.                                                                                                     |
| `--anyRatingStarSize`         | Size of a star's target (the icon and the space around it).                                                                |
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
