# any-panel



<!-- Auto Generated Below -->


## Overview

Panel is a container with a header: a title (the `header` prop or slot),
actions in the `icons` slot, the content and an optional footer.

With `toggleable` a button at the end of the header collapses and expands
the content and the footer: `collapsed` is the state, `collapsedChange`
reports a change the user made (the button or `toggle()`). The button has
`aria-expanded` and `aria-controls` like Accordion's headers, is named by the
title, and the content is a `region` named by the title; collapsed content is
`inert`. The collapse animates its height, and skips it with reduced motion.
`disabled` locks the toggle: the button cannot be focused or activated and
`toggle()` does nothing, while the content stays usable.

In mobile mode (`deviceMode`) the header is roomier and the toggle button
reaches the touch target.

## Properties

| Property          | Attribute           | Description                                                                                                                                                                                                                                   | Type                              | Default     |
| ----------------- | ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- |
| `anyStyle`        | `any-style`         | Inline style of the panel.                                                                                                                                                                                                                    | `any`                             | `null`      |
| `collapsed`       | `collapsed`         | Whether the content is collapsed (only with `toggleable`).                                                                                                                                                                                    | `boolean`                         | `false`     |
| `deviceMode`      | `device-mode`       | Presentation: `mobile` uses a roomier header and a touch-sized toggle button, `desktop` the compact panel and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `disabled`        | `disabled`          | Locks the toggle: the button cannot be focused or activated and `toggle()` does nothing. The content stays usable.                                                                                                                            | `boolean`                         | `false`     |
| `externalStyles`  | --                  | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                             | `AnywhereStyle[]`                 | `null`      |
| `header`          | `header`            | Title of the panel as plain text. The `header` slot replaces it.                                                                                                                                                                              | `string`                          | `null`      |
| `pt`              | --                  | Pass Through options for the panel sections.                                                                                                                                                                                                  | `AnyPanelPassThroughOptions`      | `null`      |
| `styleClass`      | `style-class`       | Style class of the panel.                                                                                                                                                                                                                     | `string`                          | `null`      |
| `toggleAriaLabel` | `toggle-aria-label` | Accessible name of the toggle button when the panel has no title. Defaults to the `toggle` translation.                                                                                                                                       | `string`                          | `null`      |
| `toggleable`      | `toggleable`        | Shows a button in the header that collapses and expands the content.                                                                                                                                                                          | `boolean`                         | `false`     |
| `unstyled`        | `unstyled`          | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                       | `boolean`                         | `undefined` |


## Events

| Event             | Description                                                                          | Type                   |
| ----------------- | ------------------------------------------------------------------------------------ | ---------------------- |
| `collapsedChange` | Emitted with the new `collapsed` state when the user collapses or expands the panel. | `CustomEvent<boolean>` |


## Methods

### `toggle() => Promise<void>`

Collapses an expanded panel or expands a collapsed one and emits
`collapsedChange`. Does nothing unless the panel is `toggleable`, or while
it is `disabled`.

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description                                      |
| ---------- | ------------------------------------------------ |
|            | The content of the panel.                        |
| `"footer"` | The footer, collapsed with the content.          |
| `"header"` | The title; replaces the `header` prop.           |
| `"icons"`  | Actions in the header, before the toggle button. |


## Shadow Parts

| Part             | Description                                                 |
| ---------------- | ----------------------------------------------------------- |
| `"content"`      | The content.                                                |
| `"footer"`       | The footer.                                                 |
| `"header"`       | The header with the title, the icons and the toggle button. |
| `"icons"`        | The header actions (the `icons` slot).                      |
| `"root"`         | The panel element.                                          |
| `"title"`        | The title.                                                  |
| `"toggleButton"` | The button that collapses and expands the panel.            |
| `"toggleIcon"`   | The chevron in the toggle button.                           |


## CSS Custom Properties

| Name                    | Description                                        |
| ----------------------- | -------------------------------------------------- |
| `--panelBg`             | Background of the content.                         |
| `--panelBorder`         | Border of the panel and the line under its header. |
| `--panelColor`          | Color of the content text.                         |
| `--panelContentPadding` | Padding of the content and the footer.             |
| `--panelDuration`       | Duration of the collapse animation.                |
| `--panelHeaderBg`       | Background of the header.                          |
| `--panelHeaderColor`    | Color of the title.                                |
| `--panelHeaderPadding`  | Padding of the header.                             |
| `--panelRadius`         | Corner radius of the panel.                        |


----------------------------------------------

*Built with love by **AdaleksTech!***
