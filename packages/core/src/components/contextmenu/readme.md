# any-contextmenu



<!-- Auto Generated Below -->


## Overview

ContextMenu opens a menu at the pointer position, usually on right click.

## Properties

| Property         | Attribute     | Description                                                             | Type                               | Default     |
| ---------------- | ------------- | ----------------------------------------------------------------------- | ---------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the panel.                                              | `any`                              | `null`      |
| `disabled`       | `disabled`    | Disables the context menu.                                              | `boolean`                          | `false`     |
| `externalStyles` | --            | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`                  | `null`      |
| `items`          | --            | Menu items.                                                             | `MenuItem[]`                       | `[]`        |
| `pt`             | --            | Pass Through options for the context menu sections.                     | `AnyContextMenuPassThroughOptions` | `null`      |
| `styleClass`     | `style-class` | Style class of the panel.                                               | `string`                           | `null`      |
| `target`         | --            | Optional external trigger. Defaults to the host element.                | `HTMLElement`                      | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                          | `undefined` |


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

Opens the menu at viewport coordinates.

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

### Used by

 - [contextmenu-basic](../app-showcase/pages/contextmenu/contextmenu-basic)
 - [contextmenu-examples](../app-showcase/pages/contextmenu/contextmenu-examples)
 - [contextmenu-table](../app-showcase/pages/contextmenu/contextmenu-table)
 - [data-table-row-events](../app-showcase/pages/data-table/data-table-row-events)

### Depends on

- [any-menu](../menu)

### Graph
```mermaid
graph TD;
  any-contextmenu --> any-menu
  contextmenu-basic --> any-contextmenu
  contextmenu-examples --> any-contextmenu
  contextmenu-table --> any-contextmenu
  data-table-row-events --> any-contextmenu
  style any-contextmenu fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
