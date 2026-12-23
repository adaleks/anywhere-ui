# any-tag



<!-- Auto Generated Below -->


## Overview

Tag is a small label that shows a status or a category.

In mobile mode (`deviceMode`) the text and padding are larger, so the label
stays legible on a phone.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                        | Type                                                                                  | Default     |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the tag.                                                                                                                                                                                           | `any`                                                                                 | `null`      |
| `deviceMode`     | `device-mode` | Presentation: `mobile` uses larger text and padding, `desktop` the compact tag and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`                                                     | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                  | `AnywhereStyle[]`                                                                     | `null`      |
| `icon`           | `icon`        | Iconify icon shown before the value, for example `fa-solid:check`.                                                                                                                                                 | `string`                                                                              | `null`      |
| `pt`             | --            | Pass Through options for the tag sections.                                                                                                                                                                         | `AnyTagPassThroughOptions`                                                            | `null`      |
| `rounded`        | `rounded`     | Uses fully rounded (pill) corners.                                                                                                                                                                                 | `boolean`                                                                             | `false`     |
| `severity`       | `severity`    | Color of the tag; every severity is readable in light and dark themes.                                                                                                                                             | `"contrast" \| "danger" \| "info" \| "primary" \| "secondary" \| "success" \| "warn"` | `"primary"` |
| `styleClass`     | `style-class` | Style class of the tag.                                                                                                                                                                                            | `string`                                                                              | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                            | `boolean`                                                                             | `undefined` |
| `value`          | `value`       | Text of the tag.                                                                                                                                                                                                   | `string`                                                                              | `null`      |


## Slots

| Slot | Description                              |
| ---- | ---------------------------------------- |
|      | Custom content shown instead of `value`. |


## Shadow Parts

| Part      | Description                       |
| --------- | --------------------------------- |
| `"icon"`  | The icon.                         |
| `"label"` | The value or the slotted content. |
| `"root"`  | The tag element.                  |


## CSS Custom Properties

| Name                | Description                              |
| ------------------- | ---------------------------------------- |
| `--tagBg`           | Background of the tag.                   |
| `--tagBorderRadius` | Corner radius of the tag.                |
| `--tagColor`        | Base color of the tag; set per severity. |
| `--tagFontSize`     | Font size of the tag.                    |
| `--tagPadding`      | Padding of the tag.                      |
| `--tagTextColor`    | Text color of the tag.                   |


----------------------------------------------

*Built with love by **AdaleksTech!***
