# any-fieldset



<!-- Auto Generated Below -->


## Overview

Fieldset groups related content, usually form controls, under a legend: a
native `<fieldset>` (a `group` named by its `<legend>`) with the `legend`
prop or slot.

With `toggleable` the legend is a button that collapses and expands the
content: `collapsed` is the state, `collapsedChange` reports a change the
user made (the legend or `toggle()`). The button has `aria-expanded` and
`aria-controls` like Accordion's headers and is named by the legend text;
collapsed content is `inert`. The collapse animates its height, and skips it
with reduced motion.

The `<fieldset>` is in the shadow root, so it does not disable or validate
the controls slotted into it: set `disabled` on the controls themselves.

In mobile mode (`deviceMode`) the legend button reaches the touch target
and the content has more room.

## Properties

| Property         | Attribute     | Description                                                                                                                                                                                                                               | Type                              | Default     |
| ---------------- | ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ----------- |
| `anyStyle`       | `any-style`   | Inline style of the fieldset.                                                                                                                                                                                                             | `any`                             | `null`      |
| `collapsed`      | `collapsed`   | Whether the content is collapsed (only with `toggleable`).                                                                                                                                                                                | `boolean`                         | `false`     |
| `deviceMode`     | `device-mode` | Presentation: `mobile` uses a touch-sized legend button and more room, `desktop` the compact fieldset and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `externalStyles` | --            | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                         | `AnywhereStyle[]`                 | `null`      |
| `legend`         | `legend`      | Legend of the fieldset as plain text. The `legend` slot replaces it.                                                                                                                                                                      | `string`                          | `null`      |
| `pt`             | --            | Pass Through options for the fieldset sections.                                                                                                                                                                                           | `AnyFieldsetPassThroughOptions`   | `null`      |
| `styleClass`     | `style-class` | Style class of the fieldset.                                                                                                                                                                                                              | `string`                          | `null`      |
| `toggleable`     | `toggleable`  | Turns the legend into a button that collapses and expands the content.                                                                                                                                                                    | `boolean`                         | `false`     |
| `unstyled`       | `unstyled`    | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                   | `boolean`                         | `undefined` |


## Events

| Event             | Description                                                                             | Type                   |
| ----------------- | --------------------------------------------------------------------------------------- | ---------------------- |
| `collapsedChange` | Emitted with the new `collapsed` state when the user collapses or expands the fieldset. | `CustomEvent<boolean>` |


## Methods

### `toggle() => Promise<void>`

Collapses an expanded fieldset or expands a collapsed one and emits
`collapsedChange`. Does nothing unless the fieldset is `toggleable`.

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description                                  |
| ---------- | -------------------------------------------- |
|            | The content of the fieldset.                 |
| `"legend"` | The legend text; replaces the `legend` prop. |


## Shadow Parts

| Part             | Description                                                       |
| ---------------- | ----------------------------------------------------------------- |
| `"content"`      | The content.                                                      |
| `"legend"`       | The native `<legend>` element.                                    |
| `"legendLabel"`  | The legend text.                                                  |
| `"root"`         | The native `<fieldset>` element.                                  |
| `"toggleButton"` | The button in the legend that collapses and expands the fieldset. |
| `"toggleIcon"`   | The chevron in the toggle button.                                 |


## CSS Custom Properties

| Name                    | Description                         |
| ----------------------- | ----------------------------------- |
| `--fieldsetBg`          | Background of the fieldset.         |
| `--fieldsetBorder`      | Border of the fieldset.             |
| `--fieldsetColor`       | Color of the content text.          |
| `--fieldsetDuration`    | Duration of the collapse animation. |
| `--fieldsetLegendBg`    | Background of the legend.           |
| `--fieldsetLegendColor` | Color of the legend.                |
| `--fieldsetPadding`     | Padding of the content.             |
| `--fieldsetRadius`      | Corner radius of the fieldset.      |


----------------------------------------------

*Built with love by **AdaleksTech!***
