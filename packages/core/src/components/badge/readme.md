# any-badge-overlay



<!-- Auto Generated Below -->


## Overview

Badge is a small status indicator for another element.

## Properties

| Property         | Attribute     | Description | Type                         | Default     |
| ---------------- | ------------- | ----------- | ---------------------------- | ----------- |
| `anyStyle`       | `any-style`   |             | `any`                        | `null`      |
| `externalStyles` | --            |             | `AnywhereStyle[]`            | `null`      |
| `pt`             | --            |             | `AnyBadgePassThroughOptions` | `null`      |
| `severity`       | `severity`    |             | `string`                     | `null`      |
| `size`           | `size`        |             | `string`                     | `null`      |
| `styleClass`     | `style-class` |             | `string`                     | `null`      |
| `unstyled`       | `unstyled`    |             | `boolean`                    | `undefined` |
| `value`          | `value`       |             | `string`                     | `null`      |


## Shadow Parts

| Part          | Description        |
| ------------- | ------------------ |
| `"any-badge"` | The badge element. |
| `"root"`      | The badge host.    |


## Dependencies

### Used by

 - [any-button](../button)
 - [badge-numbers](../app-showcase/pages/badge/badge-numbers)
 - [badge-positioned](../app-showcase/pages/badge/badge-positioned)
 - [badge-sizes](../app-showcase/pages/badge/badge-sizes)

### Graph
```mermaid
graph TD;
  any-button --> any-badge
  badge-numbers --> any-badge
  badge-positioned --> any-badge
  badge-sizes --> any-badge
  style any-badge fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
