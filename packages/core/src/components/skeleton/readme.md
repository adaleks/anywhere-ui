# any-skeleton



<!-- Auto Generated Below -->


## Overview

Skeleton is a placeholder shown while content loads.

In mobile mode (`deviceMode`) a `text` line without its own `height` is as
tall as a line of the larger mobile text, so the placeholder matches the
content that replaces it.

## Properties

| Property               | Attribute                | Description                                                                                                                                                                                                                                 | Type                                       | Default       |
| ---------------------- | ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------- |
| `animation`            | `animation`              | Animation style.                                                                                                                                                                                                                            | `"none" \| "pulse" \| "shimmer" \| "wave"` | `"shimmer"`   |
| `anyStyle`             | `any-style`              |                                                                                                                                                                                                                                             | `any`                                      | `null`        |
| `borderRadius`         | `border-radius`          | Border radius override.                                                                                                                                                                                                                     | `string`                                   | `null`        |
| `deviceMode`           | `device-mode`            | Presentation: `mobile` sizes `text` lines for the larger mobile text, `desktop` keeps the compact lines and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`          | `undefined`   |
| `externalStyles`       | --                       |                                                                                                                                                                                                                                             | `AnywhereStyle[]`                          | `null`        |
| `height`               | `height`                 | Height of the skeleton. Without one it is `1rem`, and a mobile `text` line is `1.25rem`; a circle always uses `width`.                                                                                                                      | `string`                                   | `null`        |
| `pt`                   | --                       |                                                                                                                                                                                                                                             | `AnySkeletonPassThroughOptions`            | `null`        |
| `respectReducedMotion` | `respect-reduced-motion` | Respect the OS reduced-motion preference.                                                                                                                                                                                                   | `boolean`                                  | `false`       |
| `shape`                | `shape`                  | Shape of the skeleton.                                                                                                                                                                                                                      | `"circle" \| "rectangle" \| "text"`        | `"rectangle"` |
| `styleClass`           | `style-class`            |                                                                                                                                                                                                                                             | `string`                                   | `null`        |
| `unstyled`             | `unstyled`               |                                                                                                                                                                                                                                             | `boolean`                                  | `undefined`   |
| `width`                | `width`                  | Width of the skeleton.                                                                                                                                                                                                                      | `string`                                   | `"100%"`      |


## Shadow Parts

| Part      | Description            |
| --------- | ---------------------- |
| `"root"`  | The skeleton host.     |
| `"shape"` | The placeholder shape. |


## Dependencies

### Used by

 - [any-data-table](../data-table)

### Graph
```mermaid
graph TD;
  any-data-table --> any-skeleton
  style any-skeleton fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
