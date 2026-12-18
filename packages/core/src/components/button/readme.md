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

| Event      | Description                                  | Type               |
| ---------- | -------------------------------------------- | ------------------ |
| `aOnBlur`  | Callback to execute when button loses focus. | `CustomEvent<any>` |
| `aOnClick` | Callback to execute when button is clicked.  | `CustomEvent<any>` |
| `aOnFocus` | Callback to execute when button is focused.  | `CustomEvent<any>` |


## Methods

### `getButtonRef() => Promise<HTMLButtonElement>`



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

| Part                 | Description                     |
| -------------------- | ------------------------------- |
| `"any-button"`       | The native button element.      |
| `"any-button-label"` | The label element.              |
| `"badge"`            | The badge element.              |
| `"content"`          | The custom content span.        |
| `"icon"`             | The icon element.               |
| `"label"`            | The label element.              |
| `"loadingIcon"`      | The icon element while loading. |
| `"root"`             | The native button element.      |


## Dependencies

### Used by

 - [any-confirm-dialog](../confirm-dialog)
 - [any-data-table](../data-table)
 - [any-input-number](../input-number)
 - [app-code](../app-showcase/doc/app-code)
 - [app-device-preview](../app-showcase/doc/app-device-preview)
 - [app-doc](../app-showcase/doc/app-doc)
 - [badge-inline](../app-showcase/pages/badge/badge-inline)
 - [button-badges](../app-showcase/pages/button/button-badges)
 - [button-basic](../app-showcase/pages/button/button-basic)
 - [button-icon-styles](../app-showcase/pages/button/button-icon-styles)
 - [button-mobile](../app-showcase/pages/button/button-mobile)
 - [button-severities](../app-showcase/pages/button/button-severities)
 - [button-sizes](../app-showcase/pages/button/button-sizes)
 - [button-styles](../app-showcase/pages/button/button-styles)
 - [button-templating](../app-showcase/pages/button/button-templating)
 - [chip-demo](../app-showcase/pages/chip/chip-demo)
 - [confirm-dialog-basic](../app-showcase/pages/confirm-dialog/confirm-dialog-basic)
 - [confirm-dialog-controlled](../app-showcase/pages/confirm-dialog/confirm-dialog-controlled)
 - [confirm-dialog-danger](../app-showcase/pages/confirm-dialog/confirm-dialog-danger)
 - [confirm-dialog-labels](../app-showcase/pages/confirm-dialog/confirm-dialog-labels)
 - [confirm-dialog-mobile](../app-showcase/pages/confirm-dialog/confirm-dialog-mobile)
 - [data-table-columns](../app-showcase/pages/data-table/data-table-columns)
 - [data-table-export](../app-showcase/pages/data-table/data-table-export)
 - [data-table-filter-menu](../app-showcase/pages/data-table/data-table-filter-menu)
 - [data-table-loading](../app-showcase/pages/data-table/data-table-loading)
 - [data-table-persist](../app-showcase/pages/data-table/data-table-persist)
 - [data-table-select-all](../app-showcase/pages/data-table/data-table-select-all)
 - [date-picker-p1-demo](../app-showcase/pages/date-picker/date-picker-p1-demo)
 - [dialog-basic](../app-showcase/pages/dialog/dialog-basic)
 - [dialog-examples](../app-showcase/pages/dialog/dialog-examples)
 - [dialog-mobile](../app-showcase/pages/dialog/dialog-mobile)
 - [dialog-positions](../app-showcase/pages/dialog/dialog-positions)
 - [drawer-basic](../app-showcase/pages/drawer/drawer-basic)
 - [drawer-examples](../app-showcase/pages/drawer/drawer-examples)
 - [drawer-positions](../app-showcase/pages/drawer/drawer-positions)
 - [popover-basic](../app-showcase/pages/popover/popover-basic)
 - [popover-examples](../app-showcase/pages/popover/popover-examples)
 - [popover-positions](../app-showcase/pages/popover/popover-positions)
 - [progress-bar-animated](../app-showcase/pages/progress-bar/progress-bar-animated)
 - [tab-view-programmatic](../app-showcase/pages/tab-view/tab-view-programmatic)
 - [toast-basic](../app-showcase/pages/toast/toast-basic)
 - [toast-examples](../app-showcase/pages/toast/toast-examples)
 - [toast-positions](../app-showcase/pages/toast/toast-positions)
 - [tooltip-basic](../app-showcase/pages/tooltip/tooltip-basic)
 - [tooltip-examples](../app-showcase/pages/tooltip/tooltip-examples)
 - [tooltip-positions](../app-showcase/pages/tooltip/tooltip-positions)

### Depends on

- [any-badge](../badge)
- [any-ripple-effect](../ripple-effect)

### Graph
```mermaid
graph TD;
  any-button --> any-badge
  any-button --> any-ripple-effect
  any-confirm-dialog --> any-button
  any-data-table --> any-button
  any-input-number --> any-button
  app-code --> any-button
  app-device-preview --> any-button
  app-doc --> any-button
  badge-inline --> any-button
  button-badges --> any-button
  button-basic --> any-button
  button-icon-styles --> any-button
  button-mobile --> any-button
  button-severities --> any-button
  button-sizes --> any-button
  button-styles --> any-button
  button-templating --> any-button
  chip-demo --> any-button
  confirm-dialog-basic --> any-button
  confirm-dialog-controlled --> any-button
  confirm-dialog-danger --> any-button
  confirm-dialog-labels --> any-button
  confirm-dialog-mobile --> any-button
  data-table-columns --> any-button
  data-table-export --> any-button
  data-table-filter-menu --> any-button
  data-table-loading --> any-button
  data-table-persist --> any-button
  data-table-select-all --> any-button
  date-picker-p1-demo --> any-button
  dialog-basic --> any-button
  dialog-examples --> any-button
  dialog-mobile --> any-button
  dialog-positions --> any-button
  drawer-basic --> any-button
  drawer-examples --> any-button
  drawer-positions --> any-button
  popover-basic --> any-button
  popover-examples --> any-button
  popover-positions --> any-button
  progress-bar-animated --> any-button
  tab-view-programmatic --> any-button
  toast-basic --> any-button
  toast-examples --> any-button
  toast-positions --> any-button
  tooltip-basic --> any-button
  tooltip-examples --> any-button
  tooltip-positions --> any-button
  style any-button fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
