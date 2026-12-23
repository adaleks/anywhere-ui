# any-breadcrumb



<!-- Auto Generated Below -->


## Overview

Breadcrumb displays the current page location in a hierarchy.

In mobile mode (`deviceMode`) the trail stays on one line: with more than
three items the middle ones collapse into an overflow button that lists
them in a bottom sheet, long labels are truncated, and the links are
touch-sized.

## Properties

| Property         | Attribute        | Description                                                                                                                                                                                                                                                                                                                                                                                     | Type                              | Default        |
| ---------------- | ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------------- |
| `anyStyle`       | `any-style`      | Inline style of the breadcrumb.                                                                                                                                                                                                                                                                                                                                                                 | `any`                             | `null`         |
| `ariaLabel`      | `aria-label`     | Accessible label for the navigation landmark.                                                                                                                                                                                                                                                                                                                                                   | `string`                          | `"Breadcrumb"` |
| `deviceMode`     | `device-mode`    | Desktop or mobile presentation: `mobile` keeps the trail on one line, collapses the middle items into an overflow button with a bottom sheet (when there are more than three), truncates long labels and uses touch-sized links; `desktop` shows every item and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`    |
| `externalStyles` | --               | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                                                                                      | `AnywhereStyle[]`                 | `null`         |
| `items`          | --               | Breadcrumb items.                                                                                                                                                                                                                                                                                                                                                                               | `MenuItem[]`                      | `[]`           |
| `overflowLabel`  | `overflow-label` | Mobile: accessible name of the overflow button and title of the sheet that lists the collapsed middle items.                                                                                                                                                                                                                                                                                    | `string`                          | `"More pages"` |
| `pt`             | --               | Pass Through options for the breadcrumb sections.                                                                                                                                                                                                                                                                                                                                               | `AnyBreadcrumbPassThroughOptions` | `null`         |
| `separator`      | `separator`      | Separator between items.                                                                                                                                                                                                                                                                                                                                                                        | `string`                          | `"/"`          |
| `styleClass`     | `style-class`    | Style class of the breadcrumb.                                                                                                                                                                                                                                                                                                                                                                  | `string`                          | `null`         |
| `unstyled`       | `unstyled`       | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                                                                         | `boolean`                         | `undefined`    |


## Events

| Event           | Description                                                    | Type                                |
| --------------- | -------------------------------------------------------------- | ----------------------------------- |
| `aOnItemSelect` | Emitted when an item is selected (also from the mobile sheet). | `CustomEvent<MenuItemCommandEvent>` |


## Shadow Parts

| Part          | Description                                               |
| ------------- | --------------------------------------------------------- |
| `"icon"`      | The optional icon.                                        |
| `"item"`      | An item wrapper.                                          |
| `"label"`     | The label.                                                |
| `"link"`      | The item link.                                            |
| `"list"`      | The ordered list.                                         |
| `"overflow"`  | Mobile: the button that opens the collapsed middle items. |
| `"root"`      | The host element.                                         |
| `"separator"` | The separator.                                            |


## Dependencies

### Depends on

- [any-overlay](../overlay)
- [any-menu](../menu)

### Graph
```mermaid
graph TD;
  any-breadcrumb --> any-overlay
  any-breadcrumb --> any-menu
  style any-breadcrumb fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
