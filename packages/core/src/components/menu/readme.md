# any-menu



<!-- Auto Generated Below -->


## Overview

Menu displays a vertical or horizontal list of commands and nested submenus.

## Properties

| Property         | Attribute     | Description                                                             | Type                         | Default      |
| ---------------- | ------------- | ----------------------------------------------------------------------- | ---------------------------- | ------------ |
| `anyStyle`       | `any-style`   | Inline style of the menu.                                               | `any`                        | `null`       |
| `ariaLabel`      | `aria-label`  | Accessible label for the menu.                                          | `string`                     | `null`       |
| `externalStyles` | --            | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`            | `null`       |
| `items`          | --            | Menu items. Items can contain nested `items` for submenus.              | `MenuItem[]`                 | `[]`         |
| `orientation`    | `orientation` | Root menu orientation; submenus always open vertically.                 | `"horizontal" \| "vertical"` | `"vertical"` |
| `pt`             | --            | Pass Through options for the menu sections.                             | `AnyMenuPassThroughOptions`  | `null`       |
| `styleClass`     | `style-class` | Style class of the menu.                                                | `string`                     | `null`       |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                    | `undefined`  |


## Events

| Event           | Description                       | Type                                |
| --------------- | --------------------------------- | ----------------------------------- |
| `aOnItemSelect` | Emitted when an item is selected. | `CustomEvent<MenuItemCommandEvent>` |


## Methods

### `closeSubmenus() => Promise<void>`

Closes all open submenus.

#### Returns

Type: `Promise<void>`



### `focusFirst() => Promise<void>`

Focuses the first enabled root item.

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part          | Description             |
| ------------- | ----------------------- |
| `"icon"`      | The optional item icon. |
| `"item"`      | A menu item.            |
| `"itemLink"`  | The item button.        |
| `"label"`     | The item label.         |
| `"list"`      | The menu list.          |
| `"root"`      | The host element.       |
| `"separator"` | A separator item.       |
| `"submenu"`   | The submenu container.  |


## Dependencies

### Used by

 - [any-contextmenu](../contextmenu)
 - [any-menubar](../menubar)
 - [menu-basic](../app-showcase/pages/menu/menu-basic)
 - [menu-examples](../app-showcase/pages/menu/menu-examples)
 - [menu-nested](../app-showcase/pages/menu/menu-nested)

### Graph
```mermaid
graph TD;
  any-contextmenu --> any-menu
  any-menubar --> any-menu
  menu-basic --> any-menu
  menu-examples --> any-menu
  menu-nested --> any-menu
  style any-menu fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
