# any-toolbar



<!-- Auto Generated Below -->


## Overview

Toolbar is a horizontal bar of actions: buttons, fields and other controls
in three groups, `start`, `center` and `end`. Content without a slot joins
the start group. A group without content is left out, and a toolbar with
nothing in it is not shown.

The bar is a `role="toolbar"` named by `ariaLabel`. Every control keeps its
own Tab stop, and Left and Right (and Home and End) also move the focus
between the toolbar's controls in their Tab order, wrapping at the ends and
skipping disabled and hidden ones. A control that uses those keys itself,
such as a text field, a dropdown or a slider, keeps them.

A toolbar wider than its container never overflows the page: by default
(`overflow="wrap"`) the groups and their controls wrap onto more rows,
and `overflow="scroll"` keeps one row that scrolls sideways inside the
toolbar. The look follows the tokens `--toolbarBg`, `--toolbarColor`,
`--toolbarBorder`, `--toolbarRadius`, `--toolbarPadding` and
`--toolbarGap`. In mobile mode (`deviceMode`) the controls inside follow
it (touch-sized buttons) and the gaps grow.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                                                                          | Type                              | Default     |
| ---------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the toolbar.                                                                                                                                                                                                                                                         | `any`                             | `null`      |
| `ariaLabel`      | `aria-label`  | Accessible name of the toolbar, such as "Text formatting". Name every toolbar when a page has more than one.                                                                                                                                                                         | `string`                          | `null`      |
| `deviceMode`     | `device-mode` | Presentation: `mobile` gives the controls inside touch sizes (they follow the toolbar) and more room between them, `desktop` the regular toolbar and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                                                    | `AnywhereStyle[]`                 | `null`      |
| `overflow`       | `overflow`    | How the toolbar fits when its controls are wider than its container: `wrap` moves groups and controls onto more rows, `scroll` keeps one row that scrolls sideways inside the toolbar.                                                                                               | `"scroll" \| "wrap"`              | `"wrap"`    |
| `pt`             | --            | Pass Through options for the toolbar sections.                                                                                                                                                                                                                                       | `AnyToolbarPassThroughOptions`    | `null`      |
| `styleClass`     | `style-class` | Style class of the toolbar.                                                                                                                                                                                                                                                          | `string`                          | `null`      |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                              | `boolean`                         | `undefined` |


## Slots

| Slot       | Description                                                              |
| ---------- | ------------------------------------------------------------------------ |
|            | Content without a slot, shown in the start group after the `start` slot. |
| `"center"` | Controls in the middle of the toolbar.                                   |
| `"end"`    | Controls at the end of the toolbar.                                      |
| `"start"`  | Controls at the start of the toolbar.                                    |


## Shadow Parts

| Part       | Description                             |
| ---------- | --------------------------------------- |
| `"center"` | The group in the middle.                |
| `"end"`    | The group at the end.                   |
| `"root"`   | The toolbar element (`role="toolbar"`). |
| `"start"`  | The group at the start.                 |


## CSS Custom Properties

| Name               | Description                                                  |
| ------------------ | ------------------------------------------------------------ |
| `--toolbarBg`      | Background of the toolbar.                                   |
| `--toolbarBorder`  | Border of the toolbar.                                       |
| `--toolbarColor`   | Color of the text in the toolbar.                            |
| `--toolbarGap`     | Room between the groups and between the controls in a group. |
| `--toolbarPadding` | Padding around the groups.                                   |
| `--toolbarRadius`  | Corner radius of the toolbar.                                |


----------------------------------------------

*Built with love by **AdaleksTech!***
