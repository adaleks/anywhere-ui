# any-button



<!-- Auto Generated Below -->


## Overview

Button is an extension to the standard button element with icons and theming.

## Properties

| Property                | Attribute                  | Description                                                                                                                                                                                                                                                      | Type                                     | Default              |
| ----------------------- | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | -------------------- |
| `anyStyle`              | `any-style`                | Inline style of the element.                                                                                                                                                                                                                                     | `any`                                    | `null`               |
| `badge`                 | `badge`                    | Value of the badge.                                                                                                                                                                                                                                              | `string`                                 | `null`               |
| `badgeClass`            | `badge-class`              | Style class of the badge.                                                                                                                                                                                                                                        | `string`                                 | `null`               |
| `deviceMode`            | `device-mode`              | Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px touch target and 16px text), `desktop` the theme sizes and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`        | `undefined`          |
| `disabled`              | `disabled`                 | When present, it specifies that the component should be disabled.                                                                                                                                                                                                | `boolean`                                | `false`              |
| `externalStyles`        | --                         | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                | `AnywhereStyle[]`                        | `null`               |
| `icon`                  | `icon`                     | Name of the icon.                                                                                                                                                                                                                                                | `string`                                 | `null`               |
| `iconHeight`            | `icon-height`              | Height of the icon                                                                                                                                                                                                                                               | `number`                                 | `null`               |
| `iconPos`               | `icon-pos`                 | Position of the icon, valid values are "left" and "right".                                                                                                                                                                                                       | `"bottom" \| "left" \| "right" \| "top"` | `"left"`             |
| `iconWidth`             | `icon-width`               | Width of the icon                                                                                                                                                                                                                                                | `number`                                 | `null`               |
| `label`                 | `label`                    | Text of the button.                                                                                                                                                                                                                                              | `string`                                 | `null`               |
| `loading`               | `loading`                  | Whether the button is in loading state.                                                                                                                                                                                                                          | `boolean`                                | `false`              |
| `loadingIcon`           | `loading-icon`             | Icon to display in loading state.                                                                                                                                                                                                                                | `string`                                 | `"fa-solid:spinner"` |
| `loadingIconStyleClass` | `loading-icon-style-class` | Style class of the icon element                                                                                                                                                                                                                                  | `string`                                 | `"any-spin"`         |
| `pt`                    | --                         | Pass Through options for the button sections.                                                                                                                                                                                                                    | `AnyButtonPassThroughOptions`            | `null`               |
| `ripple`                | `ripple`                   | Enables the ripple ink effect on click.                                                                                                                                                                                                                          | `boolean`                                | `true`               |
| `styleClass`            | `style-class`              | Style class of the element.                                                                                                                                                                                                                                      | `string`                                 | `null`               |
| `type`                  | `type`                     | Type of the button.                                                                                                                                                                                                                                              | `"button" \| "reset" \| "submit"`        | `"button"`           |
| `unstyled`              | `unstyled`                 | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                          | `boolean`                                | `undefined`          |


## Events

| Event      | Description                                  | Type                      |
| ---------- | -------------------------------------------- | ------------------------- |
| `aOnBlur`  | Callback to execute when button loses focus. | `CustomEvent<FocusEvent>` |
| `aOnClick` | Callback to execute when button is clicked.  | `CustomEvent<MouseEvent>` |
| `aOnFocus` | Callback to execute when button is focused.  | `CustomEvent<FocusEvent>` |


## Methods

### `getButtonRef() => Promise<HTMLButtonElement | null>`

<span style="color:red">**[DEPRECATED]**</span> Use `getNativeElement()`; this name is removed in 1.0.0.<br/><br/>Returns the native `<button>` element inside the shadow root.

#### Returns

Type: `Promise<HTMLButtonElement>`



### `getNativeElement() => Promise<HTMLButtonElement | null>`

Returns the native `<button>` element inside the shadow root.

#### Returns

Type: `Promise<HTMLButtonElement>`



### `resetRipple() => Promise<void>`

Clears any in-flight ripple animation.

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                                |
| ----------- | ------------------------------------------ |
| `"content"` | Custom content rendered inside the button. |


## Shadow Parts

| Part                 | Description                                |
| -------------------- | ------------------------------------------ |
| `"any-button"`       | Deprecated: use `root`; removed in 1.0.0.  |
| `"any-button-label"` | Deprecated: use `label`; removed in 1.0.0. |
| `"any-ink"`          | Deprecated: use `ink`; removed in 1.0.0.   |
| `"badge"`            | The badge element.                         |
| `"content"`          | The custom content span.                   |
| `"icon"`             | The icon element.                          |
| `"ink"`              | The ripple ink (from `any-ripple-effect`). |
| `"label"`            | The label element.                         |
| `"loadingIcon"`      | The icon element while loading.            |
| `"root"`             | The native button element.                 |


## Dependencies

### Used by

 - [any-autocomplete](../autocomplete)
 - [any-confirm-dialog](../confirm-dialog)
 - [any-data-table](../data-table)
 - [any-date-picker](../date-picker)
 - [any-input-number](../input-number)
 - [any-multiselect](../multiselect)
 - [any-password](../password)

### Depends on

- [any-badge](../badge)
- [any-ripple-effect](../ripple-effect)

### Graph
```mermaid
graph TD;
  any-button --> any-badge
  any-button --> any-ripple-effect
  any-autocomplete --> any-button
  any-confirm-dialog --> any-button
  any-data-table --> any-button
  any-date-picker --> any-button
  any-input-number --> any-button
  any-multiselect --> any-button
  any-password --> any-button
  style any-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
