# any-splitter-panel



<!-- Auto Generated Below -->


## Overview

A panel of `any-splitter`: its content, which scrolls when it is larger than
the panel, and the gutter to the next panel. Without its own `pt`,
`unstyled` or `deviceMode` it uses the splitter's.

## Properties

| Property          | Attribute           | Description                                                                                                                                                                                                    | Type                              | Default     |
| ----------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- |
| `anyStyle`        | `any-style`         | Inline style of the content area.                                                                                                                                                                              | `any`                             | `null`      |
| `deviceMode`      | `device-mode`       | Desktop or mobile presentation of the gutter and the components inside. Inherits the splitter's `deviceMode`, then the global `deviceMode` config; the splitter's mode decides whether the panels are stacked. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `externalStyles`  | --                  | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                              | `AnywhereStyle[]`                 | `null`      |
| `gutterAriaLabel` | `gutter-aria-label` | Accessible name of the gutter after the panel, such as "Resize the file list". Defaults to the `resizePanel` translation with the panel's position.                                                            | `string`                          | `null`      |
| `minSize`         | `min-size`          | The smallest size in percent a gutter can give the panel.                                                                                                                                                      | `number`                          | `0`         |
| `pt`              | --                  | Pass Through options for the panel sections. Falls back to the splitter's `pt`.                                                                                                                                | `AnySplitterPassThroughOptions`   | `null`      |
| `size`            | `size`              | Start size in percent. Panels without one share the room the others leave. Resizing does not change it; setting a new size applies it.                                                                         | `number`                          | `null`      |
| `styleClass`      | `style-class`       | Style class of the content area.                                                                                                                                                                               | `string`                          | `null`      |
| `unstyled`        | `unstyled`          | Removes the default styles. Falls back to the splitter's `unstyled`, then the global `unstyled` config.                                                                                                        | `boolean`                         | `undefined` |


## Slots

| Slot | Description        |
| ---- | ------------------ |
|      | The panel content. |


## Shadow Parts

| Part             | Description                                                               |
| ---------------- | ------------------------------------------------------------------------- |
| `"gutter"`       | The gutter after the panel (`role="separator"`); the last panel has none. |
| `"gutterHandle"` | The handle in the middle of the gutter.                                   |
| `"panel"`        | The content area.                                                         |


----------------------------------------------

*Built with love by **AdaleksTech!***
