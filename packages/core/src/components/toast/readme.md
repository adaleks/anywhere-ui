# any-toast



<!-- Auto Generated Below -->


## Overview

Toast renders messages shown through the shared `toast` store.

## Properties

| Property         | Attribute      | Description                                                             | Type                                                                                              | Default           |
| ---------------- | -------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ----------------- |
| `anyStyle`       | `any-style`    | Inline style of the host.                                               | `any`                                                                                             | `null`            |
| `ariaLabel`      | `aria-label`   | Accessible label for the notification region.                           | `string`                                                                                          | `"Notifications"` |
| `baseZIndex`     | `base-z-index` | Base z-index of the toast host.                                         | `number`                                                                                          | `2000`            |
| `externalStyles` | --             | External styles adopted into this component's shadow root.              | `AnywhereStyle[]`                                                                                 | `null`            |
| `maxWidth`       | `max-width`    | Maximum width of each message.                                          | `string`                                                                                          | `"24rem"`         |
| `position`       | `position`     | Screen position of the message stack.                                   | `"bottom-center" \| "bottom-left" \| "bottom-right" \| "top-center" \| "top-left" \| "top-right"` | `"top-right"`     |
| `pt`             | --             | Pass Through options for the toast sections.                            | `AnyToastPassThroughOptions`                                                                      | `null`            |
| `unstyled`       | `unstyled`     | Removes the default styles. Falls back to the global `unstyled` config. | `boolean`                                                                                         | `undefined`       |


## Methods

### `clear() => Promise<void>`

Removes all toasts.

#### Returns

Type: `Promise<void>`



### `show(message: ToastMessage) => Promise<string>`

Shows a toast and returns its id.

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


## Dependencies

### Used by

 - [toast-positions](../app-showcase/pages/toast/toast-positions)

### Graph
```mermaid
graph TD;
  toast-positions --> any-toast
  style any-toast fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
