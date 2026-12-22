# any-menubar



<!-- Auto Generated Below -->


## Overview

Menubar is a horizontal menu with nested submenus. In mobile mode
(`deviceMode`) it collapses behind a menu button that opens the items in a
bottom sheet, where submenus open in place (drill-down).

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                                                                                                | Type                              | Default     |
| ---------------- | ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the menu.                                                                                                                                                                                                                                                                                                  | `any`                             | `null`      |
| `ariaLabel`      | `aria-label`  | Accessible label for the menubar.                                                                                                                                                                                                                                                                                          | `string`                          | `null`      |
| `backLabel`      | `back-label`  | Mobile: accessible name of the back item that returns from an opened submenu.                                                                                                                                                                                                                                              | `string`                          | `"Back"`    |
| `deviceMode`     | `device-mode` | Desktop or mobile presentation: `mobile` collapses the items behind a menu button that opens them in a bottom sheet (submenus drill down in place); `desktop` keeps the horizontal bar and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                 | `AnywhereStyle[]`                 | `null`      |
| `header`         | `header`      | Mobile: title of the menu sheet and accessible name of the menu button. Falls back to `ariaLabel`, then to "Menu".                                                                                                                                                                                                         | `string`                          | `null`      |
| `items`          | --            | Menu items. Items can contain nested `items` for submenus.                                                                                                                                                                                                                                                                 | `MenuItem[]`                      | `[]`        |
| `pt`             | --            | Pass Through options forwarded to the menu sections.                                                                                                                                                                                                                                                                       | `AnyMenubarPassThroughOptions`    | `null`      |
| `styleClass`     | `style-class` | Style class of the menu.                                                                                                                                                                                                                                                                                                   | `string`                          | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                    | `boolean`                         | `undefined` |


## Events

| Event           | Description                       | Type                                |
| --------------- | --------------------------------- | ----------------------------------- |
| `aOnItemSelect` | Emitted when an item is selected. | `CustomEvent<MenuItemCommandEvent>` |


## Shadow Parts

| Part           | Description                                   |
| -------------- | --------------------------------------------- |
| `"menuButton"` | Mobile: the button that opens the menu sheet. |
| `"root"`       | The host element.                             |


## Dependencies

### Depends on

- [any-menu](../menu)
- [any-overlay](../overlay)

### Graph
```mermaid
graph TD;
  any-menubar --> any-menu
  any-menubar --> any-overlay
  style any-menubar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
