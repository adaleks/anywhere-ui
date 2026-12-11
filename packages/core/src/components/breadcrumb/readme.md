# any-breadcrumb



<!-- Auto Generated Below -->


## Overview

Breadcrumb displays the current page location in a hierarchy.

## Properties

| Property         | Attribute     | Description                                                             | Type                              | Default        |
| ---------------- | ------------- | ----------------------------------------------------------------------- | --------------------------------- | -------------- |
| `anyStyle`       | `any-style`   | Inline style of the breadcrumb.                                         | `any`                             | `null`         |
| `ariaLabel`      | `aria-label`  | Accessible label for the navigation landmark.                           | `string`                          | `"Breadcrumb"` |
| `externalStyles` | --            | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`                 | `null`         |
| `items`          | --            | Breadcrumb items.                                                       | `MenuItem[]`                      | `[]`           |
| `pt`             | --            | Pass Through options for the breadcrumb sections.                       | `AnyBreadcrumbPassThroughOptions` | `null`         |
| `separator`      | `separator`   | Separator between items.                                                | `string`                          | `"/"`          |
| `styleClass`     | `style-class` | Style class of the breadcrumb.                                          | `string`                          | `null`         |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                         | `undefined`    |


## Events

| Event           | Description                       | Type                                |
| --------------- | --------------------------------- | ----------------------------------- |
| `aOnItemSelect` | Emitted when an item is selected. | `CustomEvent<MenuItemCommandEvent>` |


## Shadow Parts

| Part          | Description        |
| ------------- | ------------------ |
| `"icon"`      | The optional icon. |
| `"item"`      | An item wrapper.   |
| `"label"`     | The label.         |
| `"link"`      | The item link.     |
| `"list"`      | The ordered list.  |
| `"root"`      | The host element.  |
| `"separator"` | The separator.     |


## Dependencies

### Used by

 - [breadcrumb-basic](../app-showcase/pages/breadcrumb/breadcrumb-basic)
 - [breadcrumb-examples](../app-showcase/pages/breadcrumb/breadcrumb-examples)
 - [breadcrumb-icons](../app-showcase/pages/breadcrumb/breadcrumb-icons)

### Graph
```mermaid
graph TD;
  breadcrumb-basic --> any-breadcrumb
  breadcrumb-examples --> any-breadcrumb
  breadcrumb-icons --> any-breadcrumb
  style any-breadcrumb fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
