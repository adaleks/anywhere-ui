# any-menu



<!-- Auto Generated Below -->


## Overview

Menu displays a vertical or horizontal list of commands and nested submenus.
In mobile mode (`deviceMode`) the menu is a vertical list of touch-sized
items and a submenu opens in place (drill-down) with a back item at the top,
instead of a flyout.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                                                                                                       | Type                              | Default      |
| ---------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------ |
| `anyStyle`       | `any-style`   | Inline style of the menu.                                                                                                                                                                                                                                                                                                         | `any`                             | `null`       |
| `ariaLabel`      | `aria-label`  | Accessible label for the menu.                                                                                                                                                                                                                                                                                                    | `string`                          | `null`       |
| `backLabel`      | `back-label`  | Mobile: accessible name of the back item that returns from an opened submenu; the item shows the submenu's label.                                                                                                                                                                                                                 | `string`                          | `"Back"`     |
| `deviceMode`     | `device-mode` | Desktop or mobile presentation: `mobile` shows touch-sized items and opens submenus in place with a back item (drill-down) instead of flyouts, always vertically; `desktop` keeps the flyouts and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`  |
| `externalStyles` | --            | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                        | `AnywhereStyle[]`                 | `null`       |
| `items`          | --            | Menu items. Items can contain nested `items` for submenus.                                                                                                                                                                                                                                                                        | `MenuItem[]`                      | `[]`         |
| `orientation`    | `orientation` | Root menu orientation; submenus always open vertically.                                                                                                                                                                                                                                                                           | `"horizontal" \| "vertical"`      | `"vertical"` |
| `pt`             | --            | Pass Through options for the menu sections.                                                                                                                                                                                                                                                                                       | `AnyMenuPassThroughOptions`       | `null`       |
| `styleClass`     | `style-class` | Style class of the menu.                                                                                                                                                                                                                                                                                                          | `string`                          | `null`       |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                           | `boolean`                         | `undefined`  |


## Events

| Event           | Description                       | Type                                |
| --------------- | --------------------------------- | ----------------------------------- |
| `aOnItemSelect` | Emitted when an item is selected. | `CustomEvent<MenuItemCommandEvent>` |


## Methods

### `closeSubmenus() => Promise<void>`

Closes all open submenus (in mobile mode: returns to the root items).

#### Returns

Type: `Promise<void>`



### `focusFirst() => Promise<void>`

<span style="color:red">**[DEPRECATED]**</span> Use `setFocus()`; this name is removed in 1.0.0.<br/><br/>Focuses the first enabled root item.

#### Returns

Type: `Promise<void>`



### `setFocus() => Promise<void>`

Focuses the first enabled root item.

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part          | Description                                            |
| ------------- | ------------------------------------------------------ |
| `"back"`      | Mobile: the back item at the top of an opened submenu. |
| `"icon"`      | The optional item icon.                                |
| `"item"`      | A menu item.                                           |
| `"itemLink"`  | The item button.                                       |
| `"label"`     | The item label.                                        |
| `"list"`      | The menu list.                                         |
| `"root"`      | The host element.                                      |
| `"separator"` | A separator item.                                      |
| `"submenu"`   | The submenu container.                                 |


## Dependencies

### Used by

 - [any-breadcrumb](../breadcrumb)
 - [any-contextmenu](../contextmenu)
 - [any-menubar](../menubar)

### Graph
```mermaid
graph TD;
  any-breadcrumb --> any-menu
  any-contextmenu --> any-menu
  any-menubar --> any-menu
  style any-menu fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
