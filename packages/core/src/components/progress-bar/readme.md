# any-progress-bar



<!-- Auto Generated Below -->


## Properties

| Property               | Attribute                | Description                               | Type                               | Default         |
| ---------------------- | ------------------------ | ----------------------------------------- | ---------------------------------- | --------------- |
| `animated`             | `animated`               | Animates the stripes.                     | `boolean`                          | `false`         |
| `anyStyle`             | `any-style`              |                                           | `any`                              | `null`          |
| `externalStyles`       | --                       |                                           | `AnywhereStyle[]`                  | `null`          |
| `label`                | `label`                  | Optional label above the bar.             | `string`                           | `null`          |
| `max`                  | `max`                    | Maximum value.                            | `number`                           | `100`           |
| `mode`                 | `mode`                   | Determinate or indeterminate.             | `"determinate" \| "indeterminate"` | `"determinate"` |
| `pt`                   | --                       |                                           | `AnyProgressBarPassThroughOptions` | `null`          |
| `respectReducedMotion` | `respect-reduced-motion` | Respect the OS reduced-motion preference. | `boolean`                          | `false`         |
| `showValue`            | `show-value`             | Shows the numeric value.                  | `boolean`                          | `true`          |
| `striped`              | `striped`                | Adds diagonal stripes to the fill.        | `boolean`                          | `false`         |
| `styleClass`           | `style-class`            |                                           | `string`                           | `null`          |
| `unit`                 | `unit`                   | Unit suffix.                              | `string`                           | `"%"`           |
| `unstyled`             | `unstyled`               |                                           | `boolean`                          | `undefined`     |
| `value`                | `value`                  | Current value.                            | `number`                           | `0`             |


## Dependencies

### Used by

 - [progress-bar-animated](../app-showcase/pages/progress-bar/progress-bar-animated)
 - [progress-bar-basic](../app-showcase/pages/progress-bar/progress-bar-basic)
 - [progress-bar-custom](../app-showcase/pages/progress-bar/progress-bar-custom)
 - [progress-bar-indeterminate](../app-showcase/pages/progress-bar/progress-bar-indeterminate)
 - [progress-bar-label](../app-showcase/pages/progress-bar/progress-bar-label)

### Graph
```mermaid
graph TD;
  progress-bar-animated --> any-progress-bar
  progress-bar-basic --> any-progress-bar
  progress-bar-custom --> any-progress-bar
  progress-bar-indeterminate --> any-progress-bar
  progress-bar-label --> any-progress-bar
  style any-progress-bar fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
