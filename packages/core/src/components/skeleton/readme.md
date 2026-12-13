# any-skeleton



<!-- Auto Generated Below -->


## Properties

| Property               | Attribute                | Description                               | Type                                       | Default       |
| ---------------------- | ------------------------ | ----------------------------------------- | ------------------------------------------ | ------------- |
| `animation`            | `animation`              | Animation style.                          | `"none" \| "pulse" \| "shimmer" \| "wave"` | `"shimmer"`   |
| `anyStyle`             | `any-style`              |                                           | `any`                                      | `null`        |
| `borderRadius`         | `border-radius`          | Border radius override.                   | `string`                                   | `null`        |
| `externalStyles`       | --                       |                                           | `AnywhereStyle[]`                          | `null`        |
| `height`               | `height`                 | Height of the skeleton.                   | `string`                                   | `"1rem"`      |
| `pt`                   | --                       |                                           | `AnySkeletonPassThroughOptions`            | `null`        |
| `respectReducedMotion` | `respect-reduced-motion` | Respect the OS reduced-motion preference. | `boolean`                                  | `false`       |
| `shape`                | `shape`                  | Shape of the skeleton.                    | `"circle" \| "rectangle" \| "text"`        | `"rectangle"` |
| `styleClass`           | `style-class`            |                                           | `string`                                   | `null`        |
| `unstyled`             | `unstyled`               |                                           | `boolean`                                  | `undefined`   |
| `width`                | `width`                  | Width of the skeleton.                    | `string`                                   | `"100%"`      |


## Dependencies

### Used by

 - [data-table-loading](../app-showcase/pages/data-table/data-table-loading)
 - [skeleton-animation](../app-showcase/pages/skeleton/skeleton-animation)
 - [skeleton-basic](../app-showcase/pages/skeleton/skeleton-basic)
 - [skeleton-shapes](../app-showcase/pages/skeleton/skeleton-shapes)
 - [skeleton-sizes](../app-showcase/pages/skeleton/skeleton-sizes)

### Graph
```mermaid
graph TD;
  data-table-loading --> any-skeleton
  skeleton-animation --> any-skeleton
  skeleton-basic --> any-skeleton
  skeleton-shapes --> any-skeleton
  skeleton-sizes --> any-skeleton
  style any-skeleton fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
