# any-divider



<!-- Auto Generated Below -->


## Overview

Divider separates content: a horizontal line between sections, or a
vertical one between items in a row, optionally with content (text, an
icon) on the line.

Its root is a `role="separator"` with `aria-orientation`. The children of
a separator are presentational, so a divider with content is named by
`ariaLabel` or else by the text of its content.

`align` places the content: `left`, `center` or `right` on a horizontal
divider (`left` is the start of the line, the right side in a right-to-left
page), `top`, `center` or `bottom` on a vertical one; by default at the
start of a horizontal line and in the middle of a vertical one. The line is
`--dividerColor` and `--dividerWidth` thick; `--dividerSpacing` is the
room around it.

In mobile mode (`deviceMode`) the divider leaves more room around it and
its content is larger, to match the mobile text.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                           | Type                                                 | Default        |
| ---------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | -------------- |
| `align`          | `align`       | Position of the content: `left`, `center` or `right` for a horizontal divider, `top`, `center` or `bottom` for a vertical one. Defaults to `left` (horizontal) and `center` (vertical).                                                               | `"bottom" \| "center" \| "left" \| "right" \| "top"` | `null`         |
| `anyStyle`       | `any-style`   | Inline style of the divider.                                                                                                                                                                                                                          | `any`                                                | `null`         |
| `ariaLabel`      | `aria-label`  | Accessible name of the separator. Defaults to the text of its content.                                                                                                                                                                                | `string`                                             | `null`         |
| `deviceMode`     | `device-mode` | Presentation: `mobile` leaves more room around the divider and uses larger content, `desktop` the compact divider and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`                    | `undefined`    |
| `externalStyles` | --            | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                     | `AnywhereStyle[]`                                    | `null`         |
| `layout`         | `layout`      | Direction of the line: `horizontal` between sections, `vertical` between items in a row.                                                                                                                                                              | `"horizontal" \| "vertical"`                         | `"horizontal"` |
| `pt`             | --            | Pass Through options for the divider sections.                                                                                                                                                                                                        | `AnyDividerPassThroughOptions`                       | `null`         |
| `styleClass`     | `style-class` | Style class of the divider.                                                                                                                                                                                                                           | `string`                                             | `null`         |
| `type`           | `type`        | Style of the line: `solid`, `dashed` or `dotted`.                                                                                                                                                                                                     | `"dashed" \| "dotted" \| "solid"`                    | `"solid"`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                               | `boolean`                                            | `undefined`    |


## Slots

| Slot | Description                                            |
| ---- | ------------------------------------------------------ |
|      | Content shown on the line, such as a label or an icon. |


## Shadow Parts

| Part        | Description                                                        |
| ----------- | ------------------------------------------------------------------ |
| `"content"` | The slotted content.                                               |
| `"line"`    | The lines before and after the content (one line without content). |
| `"root"`    | The separator element.                                             |


## CSS Custom Properties

| Name               | Description                                                                        |
| ------------------ | ---------------------------------------------------------------------------------- |
| `--dividerColor`   | Color of the line.                                                                 |
| `--dividerInset`   | Length of the line before content at the start, or after content at the end.       |
| `--dividerSpacing` | Room around the divider (above and below a horizontal one, beside a vertical one). |
| `--dividerWidth`   | Thickness of the line.                                                             |


----------------------------------------------

*Built with love by **AdaleksTech!***
