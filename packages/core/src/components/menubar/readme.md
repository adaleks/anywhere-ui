# any-menubar



<!-- Auto Generated Below -->


## Overview

Menubar is a horizontal menu with nested submenus.

## Properties

| Property         | Attribute     | Description                                                             | Type                           | Default     |
| ---------------- | ------------- | ----------------------------------------------------------------------- | ------------------------------ | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the menu.                                               | `any`                          | `null`      |
| `ariaLabel`      | `aria-label`  | Accessible label for the menubar.                                       | `string`                       | `null`      |
| `externalStyles` | --            | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`              | `null`      |
| `items`          | --            | Menu items. Items can contain nested `items` for submenus.              | `MenuItem[]`                   | `[]`        |
| `pt`             | --            | Pass Through options forwarded to the menu sections.                    | `AnyMenubarPassThroughOptions` | `null`      |
| `styleClass`     | `style-class` | Style class of the menu.                                                | `string`                       | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                      | `undefined` |


## Events

| Event           | Description                       | Type                                |
| --------------- | --------------------------------- | ----------------------------------- |
| `aOnItemSelect` | Emitted when an item is selected. | `CustomEvent<MenuItemCommandEvent>` |


## Shadow Parts

| Part     | Description       |
| -------- | ----------------- |
| `"root"` | The host element. |


## Dependencies

### Used by

 - [menubar-basic](../app-showcase/pages/menubar/menubar-basic)
 - [menubar-commands](../app-showcase/pages/menubar/menubar-commands)
 - [menubar-examples](../app-showcase/pages/menubar/menubar-examples)

### Depends on

- [any-menu](../menu)

### Graph
```mermaid
graph TD;
  any-menubar --> any-menu
  menubar-basic --> any-menubar
  menubar-commands --> any-menubar
  menubar-examples --> any-menubar
  style any-menubar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
