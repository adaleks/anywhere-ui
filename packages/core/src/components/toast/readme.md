# any-toast



<!-- Auto Generated Below -->


## Overview

Toast renders messages shown through the shared `toast` store.

In mobile mode (`deviceMode`) the messages span the screen width at the top
or bottom edge (by `position`), keep clear of the safe areas, have a
touch-sized close button and close with a sideways swipe; at most
`mobileStackLimit` messages are shown at once, so the stack never covers
the page.

## Properties

| Property           | Attribute            | Description                                                                                                                                                                                                                                                                   | Type                                                                                              | Default           |
| ------------------ | -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------- |
| `anyStyle`         | `any-style`          | Inline style of the host.                                                                                                                                                                                                                                                     | `any`                                                                                             | `null`            |
| `ariaLabel`        | `aria-label`         | Accessible label for the notification region.                                                                                                                                                                                                                                 | `string`                                                                                          | `"Notifications"` |
| `baseZIndex`       | `base-z-index`       | Base z-index of the toast host.                                                                                                                                                                                                                                               | `number`                                                                                          | `2000`            |
| `deviceMode`       | `device-mode`        | Presentation: `mobile` shows full-width messages with a touch-sized close button and swipe to dismiss; `desktop` keeps the floating stack and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`                                                                 | `undefined`       |
| `externalStyles`   | --                   | External styles adopted into this component's shadow root.                                                                                                                                                                                                                    | `AnywhereStyle[]`                                                                                 | `null`            |
| `group`            | `group`              | Renders only the messages shown with the same `group` (`toast.show({ group, … })`), so a page can have more than one toast renderer. Without a group it renders the messages that have none.                                                                                  | `string`                                                                                          | `undefined`       |
| `maxWidth`         | `max-width`          | Maximum width of each message in desktop mode; mobile messages span the screen width.                                                                                                                                                                                         | `string`                                                                                          | `"24rem"`         |
| `mobileStackLimit` | `mobile-stack-limit` | Mobile: the most messages shown at once (the newest ones); older messages appear as these close. Their `life` keeps running meanwhile.                                                                                                                                        | `number`                                                                                          | `3`               |
| `position`         | `position`           | Screen position of the message stack. In mobile mode the messages span the screen width at the top (`top-*`) or bottom (`bottom-*`) edge.                                                                                                                                     | `"bottom-center" \| "bottom-left" \| "bottom-right" \| "top-center" \| "top-left" \| "top-right"` | `"top-right"`     |
| `pt`               | --                   | Pass Through options for the toast sections.                                                                                                                                                                                                                                  | `AnyToastPassThroughOptions`                                                                      | `null`            |
| `styleClass`       | `style-class`        | Style class of the component.                                                                                                                                                                                                                                                 | `any`                                                                                             | `null`            |
| `unstyled`         | `unstyled`           | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                       | `boolean`                                                                                         | `undefined`       |


## Methods

### `clear() => Promise<void>`

Removes all toasts.

#### Returns

Type: `Promise<void>`



### `show(message: ToastMessage) => Promise<string>`

Shows a toast and returns its id. The message goes to this renderer's
`group` unless it names its own.

#### Parameters

| Name      | Type           | Description |
| --------- | -------------- | ----------- |
| `message` | `ToastMessage` |             |

#### Returns

Type: `Promise<string>`




## Shadow Parts

| Part            | Description          |
| --------------- | -------------------- |
| `"closeButton"` | The close button.    |
| `"container"`   | The message list.    |
| `"content"`     | The text wrapper.    |
| `"detail"`      | The detail line.     |
| `"icon"`        | The severity marker. |
| `"message"`     | A message.           |
| `"root"`        | The host element.    |
| `"summary"`     | The summary line.    |


----------------------------------------------

*Built with love by **AdaleksTech!***
