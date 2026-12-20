# any-autocomplete



<!-- Auto Generated Below -->


## Overview

AutoComplete/Combobox with free-text search, local or async suggestions,
optional custom values and overlay navigation. In mobile mode (`deviceMode`)
the field opens a full-screen search: the search input stays at the top, above
the on-screen keyboard, with touch-sized suggestions below it.

## Properties

| Property            | Attribute             | Description                                                                                                                                                                                                                                                                                 | Type                                                   | Default                                     |
| ------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------- |
| `allowCustom`       | `allow-custom`        | Allow a custom value that is not one of the options.                                                                                                                                                                                                                                        | `boolean`                                              | `false`                                     |
| `anyStyle`          | `any-style`           | Inline style for the root.                                                                                                                                                                                                                                                                  | `any`                                                  | `null`                                      |
| `closeLabel`        | `close-label`         | Accessible label of the close button of the mobile full-screen search.                                                                                                                                                                                                                      | `string`                                               | `"Close"`                                   |
| `delay`             | `delay`               | Debounce delay in milliseconds for the query event.                                                                                                                                                                                                                                         | `number`                                               | `0`                                         |
| `deviceMode`        | `device-mode`         | Desktop or mobile presentation: `mobile` opens a full-screen search with the input at the top and touch-sized suggestions, `desktop` the anchored panel and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`                      | `undefined`                                 |
| `disabled`          | `disabled`            | Whether the component is disabled.                                                                                                                                                                                                                                                          | `boolean`                                              | `false`                                     |
| `emptyMessage`      | `empty-message`       | Message shown when no suggestions match.                                                                                                                                                                                                                                                    | `string`                                               | `"No results"`                              |
| `externalStyles`    | --                    | External styles applied to shadow parts.                                                                                                                                                                                                                                                    | `AnywhereStyle[]`                                      | `null`                                      |
| `filter`            | `filter`              | Whether local options are filtered by the typed query.                                                                                                                                                                                                                                      | `boolean`                                              | `true`                                      |
| `filterMatchMode`   | `filter-match-mode`   | Filter mode used for local options.                                                                                                                                                                                                                                                         | `"contains" \| "endsWith" \| "equals" \| "startsWith"` | `"contains"`                                |
| `header`            | `header`              | Title of the mobile full-screen search, also its accessible name. Falls back to the placeholder.                                                                                                                                                                                            | `string`                                               | `undefined`                                 |
| `helperText`        | `helper-text`         | Helper or error message.                                                                                                                                                                                                                                                                    | `string`                                               | `undefined`                                 |
| `hideAnimation`     | `hide-animation`      | Overlay hide animation name.                                                                                                                                                                                                                                                                | `string`                                               | `"fadeScaleOut"`                            |
| `inputId`           | `input-id`            | Input id used by labels and aria-describedby.                                                                                                                                                                                                                                               | `string`                                               | `` `any-ac-${autocompleteIds.current++}` `` |
| `invalid`           | `invalid`             | Whether the field is invalid.                                                                                                                                                                                                                                                               | `boolean`                                              | `false`                                     |
| `loading`           | `loading`             | Whether suggestions are loading.                                                                                                                                                                                                                                                            | `boolean`                                              | `false`                                     |
| `minLength`         | `min-length`          | Minimum typed characters before suggestions are shown.                                                                                                                                                                                                                                      | `number`                                               | `0`                                         |
| `name`              | `name`                | Form field name.                                                                                                                                                                                                                                                                            | `string`                                               | `this.inputId`                              |
| `optionLabel`       | `option-label`        | Name of the label field of an option.                                                                                                                                                                                                                                                       | `string`                                               | `"label"`                                   |
| `optionValue`       | `option-value`        | Name of the value field of an option.                                                                                                                                                                                                                                                       | `string`                                               | `"value"`                                   |
| `options`           | --                    | Suggestions shown in the overlay.                                                                                                                                                                                                                                                           | `any[]`                                                | `[]`                                        |
| `panelScrollHeight` | `panel-scroll-height` | Height of the suggestions list.                                                                                                                                                                                                                                                             | `string`                                               | `"200px"`                                   |
| `placeholder`       | `placeholder`         | Placeholder text for the input.                                                                                                                                                                                                                                                             | `string`                                               | `""`                                        |
| `pt`                | --                    | Pass Through options.                                                                                                                                                                                                                                                                       | `AnyAutocompletePassThroughOptions`                    | `null`                                      |
| `readonly`          | `readonly`            | Whether the input is read-only.                                                                                                                                                                                                                                                             | `boolean`                                              | `false`                                     |
| `required`          | `required`            | Whether the field is required.                                                                                                                                                                                                                                                              | `boolean`                                              | `false`                                     |
| `showAnimation`     | `show-animation`      | Overlay show animation name.                                                                                                                                                                                                                                                                | `string`                                               | `"fadeScaleIn"`                             |
| `showClear`         | `show-clear`          | Show a clear button when there is a value.                                                                                                                                                                                                                                                  | `boolean`                                              | `false`                                     |
| `styleClass`        | `style-class`         | Style class for the root.                                                                                                                                                                                                                                                                   | `string`                                               | `null`                                      |
| `unstyled`          | `unstyled`            | Global unstyled mode.                                                                                                                                                                                                                                                                       | `boolean`                                              | `undefined`                                 |
| `value`             | `value`               | Controlled selected value.                                                                                                                                                                                                                                                                  | `any`                                                  | `null`                                      |


## Events

| Event         | Description                                                 | Type                              |
| ------------- | ----------------------------------------------------------- | --------------------------------- |
| `aOnBlur`     | Emitted when the input loses focus.                         | `CustomEvent<FocusEvent>`         |
| `aOnClear`    | Emitted when the clear button is used.                      | `CustomEvent<void>`               |
| `aOnFocus`    | Emitted when the input receives focus.                      | `CustomEvent<FocusEvent>`         |
| `aOnQuery`    | Emitted with the current typed query for async suggestions. | `CustomEvent<{ query: string; }>` |
| `valueChange` | Emitted when the selected value changes.                    | `CustomEvent<any>`                |


## Shadow Parts

| Part        | Description                                                    |
| ----------- | -------------------------------------------------------------- |
| `"empty"`   | The empty results state.                                       |
| `"helper"`  | Helper or error text.                                          |
| `"input"`   | The text input.                                                |
| `"loading"` | The loading state.                                             |
| `"panel"`   | The suggestions overlay panel.                                 |
| `"root"`    | The component root.                                            |
| `"search"`  | Mobile: the search input at the top of the full-screen search. |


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


## Dependencies

### Depends on

- [any-overlay](../overlay)
- [any-listbox](../listbox)

### Graph
```mermaid
graph TD;
  any-autocomplete --> any-overlay
  any-autocomplete --> any-listbox
  any-listbox --> any-checkbox
  any-listbox --> any-ripple-effect
  any-listbox --> any-input-text
  any-listbox --> any-virtual-scroller
  style any-autocomplete fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
