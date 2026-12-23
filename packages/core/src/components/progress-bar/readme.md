# any-progress-bar



<!-- Auto Generated Below -->


## Overview

ProgressBar shows the progress of a task, determinate or indeterminate.

In mobile mode (`deviceMode`) the track is thicker and the label and value
use the larger mobile text.

## Properties

| Property               | Attribute                | Description                                                                                                                                                                                                                | Type                               | Default         |
| ---------------------- | ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | --------------- |
| `animated`             | `animated`               | Animates the stripes.                                                                                                                                                                                                      | `boolean`                          | `false`         |
| `anyStyle`             | `any-style`              |                                                                                                                                                                                                                            | `any`                              | `null`          |
| `deviceMode`           | `device-mode`            | Presentation: `mobile` uses a thicker track and larger text, `desktop` the compact bar and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`  | `undefined`     |
| `externalStyles`       | --                       |                                                                                                                                                                                                                            | `AnywhereStyle[]`                  | `null`          |
| `label`                | `label`                  | Optional label above the bar.                                                                                                                                                                                              | `string`                           | `null`          |
| `max`                  | `max`                    | Maximum value.                                                                                                                                                                                                             | `number`                           | `100`           |
| `mode`                 | `mode`                   | Determinate or indeterminate.                                                                                                                                                                                              | `"determinate" \| "indeterminate"` | `"determinate"` |
| `pt`                   | --                       |                                                                                                                                                                                                                            | `AnyProgressBarPassThroughOptions` | `null`          |
| `respectReducedMotion` | `respect-reduced-motion` | Respect the OS reduced-motion preference.                                                                                                                                                                                  | `boolean`                          | `false`         |
| `showValue`            | `show-value`             | Shows the numeric value.                                                                                                                                                                                                   | `boolean`                          | `true`          |
| `striped`              | `striped`                | Adds diagonal stripes to the fill.                                                                                                                                                                                         | `boolean`                          | `false`         |
| `styleClass`           | `style-class`            |                                                                                                                                                                                                                            | `string`                           | `null`          |
| `unit`                 | `unit`                   | Unit suffix.                                                                                                                                                                                                               | `string`                           | `"%"`           |
| `unstyled`             | `unstyled`               |                                                                                                                                                                                                                            | `boolean`                          | `undefined`     |
| `value`                | `value`                  | Current value.                                                                                                                                                                                                             | `number`                           | `0`             |


## Shadow Parts

| Part      | Description                   |
| --------- | ----------------------------- |
| `"root"`  | The progress bar host.        |
| `"track"` | The track.                    |
| `"value"` | The filled part of the track. |


----------------------------------------------

*Built with love by **AdaleksTech!***
