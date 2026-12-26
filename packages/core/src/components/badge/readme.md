# any-badge-overlay



<!-- Auto Generated Below -->


## Overview

Badge is a small status indicator for another element.

In mobile mode (`deviceMode`) its size and text come from the mobile tokens
(`--badgeHeight`, `--badgeMinWidth`, `--badgeFontSize`), so a count stays
legible on a phone.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                             | Type                                                          | Default     |
| ---------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the badge element.                                                                                                                                                                                      | `any`                                                         | `null`      |
| `deviceMode`     | `device-mode` | Presentation: `mobile` uses the larger mobile badge size, `desktop` the compact one and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`                             | `undefined` |
| `dot`            | `dot`         | Renders the badge as a small dot without text, even when it has a value, for example an unread indicator. The value stays the accessible label.                                                                         | `boolean`                                                     | `false`     |
| `externalStyles` | --            | Extra stylesheets applied inside the shadow root.                                                                                                                                                                       | `AnywhereStyle[]`                                             | `null`      |
| `pt`             | --            | Pass Through options of the badge sections.                                                                                                                                                                             | `AnyBadgePassThroughOptions`                                  | `null`      |
| `severity`       | `severity`    | Color of the badge; omit it for the primary color.                                                                                                                                                                      | `"danger" \| "info" \| "secondary" \| "success" \| "warning"` | `null`      |
| `size`           | `size`        | Size of the badge; omit it for the default size.                                                                                                                                                                        | `"large" \| "xlarge"`                                         | `null`      |
| `styleClass`     | `style-class` | Style class of the badge element.                                                                                                                                                                                       | `string`                                                      | `null`      |
| `unstyled`       | `unstyled`    | Removes the component styles so they can be supplied from outside.                                                                                                                                                      | `boolean`                                                     | `undefined` |
| `value`          | `value`       | Text of the badge, usually a count. A badge without a value renders as a dot.                                                                                                                                           | `string`                                                      | `null`      |


## Shadow Parts

| Part          | Description                                    |
| ------------- | ---------------------------------------------- |
| `"any-badge"` | Deprecated: use `badge`; removed in 1.0.0.     |
| `"badge"`     | The badge element with the value (or the dot). |
| `"root"`      | The badge host.                                |


## Dependencies

### Used by

 - [any-button](../button)

### Graph
```mermaid
graph TD;
  any-button --> any-badge
  style any-badge fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
