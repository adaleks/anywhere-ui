# any-tooltip



<!-- Auto Generated Below -->


## Overview

Tooltip displays a short description while a trigger is hovered or focused.
In mobile mode (`deviceMode`) there is no hover: a tap on the trigger shows
it, or a long press when the trigger is itself interactive (a button or a
link keeps its own tap); a tap elsewhere or `touchHideDelay` hides it.

The default slot is the trigger. The `content` slot can be used for rich
content; otherwise use the `content` prop.

## Properties

| Property            | Attribute             | Description                                                                                                                                                                                                                                                                                        | Type                                     | Default     |
| ------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ----------- |
| `anyStyle`          | `any-style`           | Inline style of the tooltip panel.                                                                                                                                                                                                                                                                 | `any`                                    | `null`      |
| `ariaLabel`         | `aria-label`          | Accessible label for the tooltip.                                                                                                                                                                                                                                                                  | `string`                                 | `null`      |
| `content`           | `content`             | Plain text tooltip content.                                                                                                                                                                                                                                                                        | `string`                                 | `null`      |
| `contentStyleClass` | `content-style-class` | Style class of the content area.                                                                                                                                                                                                                                                                   | `string`                                 | `null`      |
| `deviceMode`        | `device-mode`         | Desktop or mobile behaviour: `mobile` shows the tooltip on a tap (a long press on an interactive trigger) instead of on hover; `desktop` keeps hover and focus and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`        | `undefined` |
| `disabled`          | `disabled`            | Disables the tooltip.                                                                                                                                                                                                                                                                              | `boolean`                                | `false`     |
| `externalStyles`    | --                    | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                         | `AnywhereStyle[]`                        | `null`      |
| `hideDelay`         | `hide-delay`          | Delay before hiding the tooltip.                                                                                                                                                                                                                                                                   | `number`                                 | `0`         |
| `position`          | `position`            | Preferred tooltip side.                                                                                                                                                                                                                                                                            | `"bottom" \| "left" \| "right" \| "top"` | `"top"`     |
| `pt`                | --                    | Pass Through options for the tooltip sections.                                                                                                                                                                                                                                                     | `AnyTooltipPassThroughOptions`           | `null`      |
| `showDelay`         | `show-delay`          | Delay before showing the tooltip.                                                                                                                                                                                                                                                                  | `number`                                 | `0`         |
| `styleClass`        | `style-class`         | Style class of the tooltip panel.                                                                                                                                                                                                                                                                  | `string`                                 | `null`      |
| `target`            | --                    | Optional external trigger. Defaults to the host element.                                                                                                                                                                                                                                           | `HTMLElement`                            | `null`      |
| `touchHideDelay`    | `touch-hide-delay`    | Mobile: how long (ms) a tooltip shown by a tap or a long press stays visible; `0` keeps it until a tap elsewhere.                                                                                                                                                                                  | `number`                                 | `3000`      |
| `unstyled`          | `unstyled`            | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                            | `boolean`                                | `undefined` |


## Events

| Event     | Description                               | Type                |
| --------- | ----------------------------------------- | ------------------- |
| `aOnHide` | Emitted when the tooltip becomes hidden.  | `CustomEvent<void>` |
| `aOnShow` | Emitted when the tooltip becomes visible. | `CustomEvent<void>` |


## Methods

### `close() => Promise<void>`

Hides the tooltip (after `hideDelay`).

#### Returns

Type: `Promise<void>`



### `hide() => Promise<void>`

<span style="color:red">**[DEPRECATED]**</span> Use `close()`; this name is removed in 1.0.0.<br/><br/>Hides the tooltip (after `hideDelay`).

#### Returns

Type: `Promise<void>`



### `open() => Promise<void>`

Shows the tooltip (after `showDelay`).

#### Returns

Type: `Promise<void>`



### `show() => Promise<void>`

<span style="color:red">**[DEPRECATED]**</span> Use `open()`; this name is removed in 1.0.0.<br/><br/>Shows the tooltip (after `showDelay`).

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description             |
| ----------- | ----------------------- |
|             | Trigger content.        |
| `"content"` | Custom tooltip content. |


## Shadow Parts

| Part        | Description          |
| ----------- | -------------------- |
| `"content"` | The tooltip content. |
| `"panel"`   | The tooltip panel.   |
| `"root"`    | The host element.    |


----------------------------------------------

*Built with love by **AdaleksTech!***
