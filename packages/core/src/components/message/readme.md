# any-message



<!-- Auto Generated Below -->


## Overview

Message shows an inline note in the layout of a form or a page: a hint, a
validation summary or the result of an action. Unlike Toast it stays where it
is placed until it is closed.

`error` and `warning` messages are announced at once (`role="alert"`), the
others politely (`role="status"`).

In mobile mode (`deviceMode`) the text and padding are larger and the close
button is touch-sized.

## Properties

| Property         | Attribute          | Description                                                                                                                                                                                                                                           | Type                                                                       | Default     |
| ---------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | ----------- |
| `anyStyle`       | `any-style`        | Inline style of the message box.                                                                                                                                                                                                                      | `any`                                                                      | `null`      |
| `closable`       | `closable`         | Shows a close button that hides the message.                                                                                                                                                                                                          | `boolean`                                                                  | `false`     |
| `closeAriaLabel` | `close-aria-label` | Accessible label of the close button. Defaults to the `close` translation.                                                                                                                                                                            | `string`                                                                   | `undefined` |
| `deviceMode`     | `device-mode`      | Presentation: `mobile` uses larger text and padding and a touch-sized close button, `desktop` the compact message and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`                                          | `undefined` |
| `externalStyles` | --                 | External styles adopted into this component's shadow root. The global `externalStyles` config is applied as well.                                                                                                                                     | `AnywhereStyle[]`                                                          | `null`      |
| `icon`           | `icon`             | Iconify icon shown before the text, for example `fa-solid:bell`. Defaults to the severity's icon.                                                                                                                                                     | `string`                                                                   | `null`      |
| `life`           | `life`             | Milliseconds after which the message closes on its own; it waits while pointed at or focused.                                                                                                                                                         | `number`                                                                   | `null`      |
| `pt`             | --                 | Pass Through options for the message sections.                                                                                                                                                                                                        | `AnyMessagePassThroughOptions`                                             | `null`      |
| `severity`       | `severity`         | Color and icon of the message; every severity is readable in light and dark themes.                                                                                                                                                                   | `"contrast" \| "error" \| "info" \| "secondary" \| "success" \| "warning"` | `"info"`    |
| `showIcon`       | `show-icon`        | Shows the icon.                                                                                                                                                                                                                                       | `boolean`                                                                  | `true`      |
| `styleClass`     | `style-class`      | Style class of the message box.                                                                                                                                                                                                                       | `string`                                                                   | `null`      |
| `text`           | `text`             | Text of the message. Content placed inside the element replaces it.                                                                                                                                                                                   | `string`                                                                   | `null`      |
| `unstyled`       | `unstyled`         | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                               | `boolean`                                                                  | `undefined` |
| `visible`        | `visible`          | Whether the message is shown. Closing it sets `false`; set `true` (or call `open()`) to show it again.                                                                                                                                                | `boolean`                                                                  | `true`      |


## Events

| Event           | Description                                                          | Type                             |
| --------------- | -------------------------------------------------------------------- | -------------------------------- |
| `aOnClose`      | Emitted when the message closes, with what closed it.                | `CustomEvent<MessageCloseEvent>` |
| `visibleChange` | Emitted when the message is shown or hidden, with the new `visible`. | `CustomEvent<boolean>`           |


## Methods

### `close() => Promise<void>`

Hides the message, as its close button does.

#### Returns

Type: `Promise<void>`



### `open() => Promise<void>`

Shows the message (again); its `life` starts over.

#### Returns

Type: `Promise<void>`




## Slots

| Slot | Description                             |
| ---- | --------------------------------------- |
|      | Custom content shown instead of `text`. |


## Shadow Parts

| Part            | Description                      |
| --------------- | -------------------------------- |
| `"closeButton"` | The close button (`closable`).   |
| `"content"`     | The text or the slotted content. |
| `"icon"`        | The severity icon.               |
| `"root"`        | The message box.                 |


## CSS Custom Properties

| Name                    | Description                                  |
| ----------------------- | -------------------------------------------- |
| `--messageBg`           | Background of the message.                   |
| `--messageBorderColor`  | Border color of the message.                 |
| `--messageBorderRadius` | Corner radius of the message.                |
| `--messageColor`        | Base color of the message; set per severity. |
| `--messageFontSize`     | Font size of the message.                    |
| `--messagePadding`      | Padding of the message.                      |
| `--messageTextColor`    | Text and icon color of the message.          |


## Dependencies

### Depends on

- [any-button](../button)

### Graph
```mermaid
graph TD;
  any-message --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  style any-message fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
