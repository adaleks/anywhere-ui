# any-contextmenu



<!-- Auto Generated Below -->


## Overview

ContextMenu opens a menu at the pointer position, usually on right click.
In mobile mode (`deviceMode`) a long press on the trigger (or a right click,
or Shift+F10) opens the items in a bottom action sheet, where submenus open
in place (drill-down).

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                                                                                   | Type                               | Default     |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the panel.                                                                                                                                                                                                                                                                                    | `any`                              | `null`      |
| `backLabel`      | `back-label`  | Mobile: accessible name of the back item that returns from an opened submenu.                                                                                                                                                                                                                                 | `string`                           | `"Back"`    |
| `deviceMode`     | `device-mode` | Desktop or mobile presentation: `mobile` opens the items in a bottom action sheet on a long press (submenus drill down in place); `desktop` opens the menu at the pointer and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`  | `undefined` |
| `disabled`       | `disabled`    | Disables the context menu.                                                                                                                                                                                                                                                                                    | `boolean`                          | `false`     |
| `externalStyles` | --            | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                    | `AnywhereStyle[]`                  | `null`      |
| `header`         | `header`      | Mobile: title of the action sheet (and its accessible name).                                                                                                                                                                                                                                                  | `string`                           | `"Actions"` |
| `items`          | --            | Menu items.                                                                                                                                                                                                                                                                                                   | `MenuItem[]`                       | `[]`        |
| `pt`             | --            | Pass Through options for the context menu sections.                                                                                                                                                                                                                                                           | `AnyContextMenuPassThroughOptions` | `null`      |
| `styleClass`     | `style-class` | Style class of the panel.                                                                                                                                                                                                                                                                                     | `string`                           | `null`      |
| `target`         | --            | Optional external trigger. Defaults to the host element.                                                                                                                                                                                                                                                      | `HTMLElement`                      | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                       | `boolean`                          | `undefined` |


## Events

| Event           | Description                                     | Type                                |
| --------------- | ----------------------------------------------- | ----------------------------------- |
| `aOnHide`       | Emitted after the context menu becomes hidden.  | `CustomEvent<void>`                 |
| `aOnItemSelect` | Emitted when an item is selected.               | `CustomEvent<MenuItemCommandEvent>` |
| `aOnShow`       | Emitted after the context menu becomes visible. | `CustomEvent<void>`                 |


## Methods

### `close() => Promise<void>`

Closes the context menu.

#### Returns

Type: `Promise<void>`



### `openAt(x: number, y: number) => Promise<void>`

Opens the menu at viewport coordinates. In mobile mode it opens the action
sheet (the coordinates are not used).

#### Parameters

| Name | Type     | Description |
| ---- | -------- | ----------- |
| `x`  | `number` |             |
| `y`  | `number` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description       |
| ---- | ----------------- |
|      | The trigger area. |


## Shadow Parts

| Part      | Description        |
| --------- | ------------------ |
| `"panel"` | The overlay panel. |
| `"root"`  | The host element.  |


## Dependencies

### Depends on

- [any-menu](../menu)
- [any-overlay](../overlay)

### Graph
```mermaid
graph TD;
  any-contextmenu --> any-menu
  any-contextmenu --> any-overlay
  style any-contextmenu fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
