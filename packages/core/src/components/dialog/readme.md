# any-dialog



<!-- Auto Generated Below -->


## Overview

Dialog is a modal or non-modal window positioned over the page. In mobile
mode (`deviceMode`) it opens as a bottom sheet or full screen
(`mobilePresentation`) with the footer pinned below the content.

## Properties

| Property             | Attribute             | Description                                                                                                                                                                                                                                                                                              | Type                              | Default              |
| -------------------- | --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------------------- |
| `anyStyle`           | `any-style`           | Inline style of the dialog panel.                                                                                                                                                                                                                                                                        | `any`                             | `null`               |
| `ariaLabel`          | `aria-label`          | Accessible label for the dialog.                                                                                                                                                                                                                                                                         | `string`                          | `null`               |
| `ariaLabelledBy`     | `aria-labelled-by`    | ID of the element that labels the dialog.                                                                                                                                                                                                                                                                | `string`                          | `null`               |
| `blockScroll`        | `block-scroll`        | Whether the page is locked while the dialog is open.                                                                                                                                                                                                                                                     | `boolean`                         | `true`               |
| `closable`           | `closable`            | Whether the header close button is shown.                                                                                                                                                                                                                                                                | `boolean`                         | `true`               |
| `closeOnEscape`      | `close-on-escape`     | Whether Escape closes the dialog.                                                                                                                                                                                                                                                                        | `boolean`                         | `true`               |
| `contentStyleClass`  | `content-style-class` | Style class of the content area.                                                                                                                                                                                                                                                                         | `string`                          | `null`               |
| `deviceMode`         | `device-mode`         | Desktop or mobile presentation: `mobile` opens the dialog as a bottom sheet or full screen (`mobilePresentation`), always modal; `desktop` keeps the centered window and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`          |
| `dismissableMask`    | `dismissable-mask`    | Whether the backdrop closes the dialog.                                                                                                                                                                                                                                                                  | `boolean`                         | `true`               |
| `externalStyles`     | --                    | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                               | `AnywhereStyle[]`                 | `null`               |
| `header`             | `header`              | Dialog title. The `header` slot can be used for custom markup.                                                                                                                                                                                                                                           | `string`                          | `null`               |
| `headerStyleClass`   | `header-style-class`  | Style class of the header.                                                                                                                                                                                                                                                                               | `string`                          | `null`               |
| `height`             | `height`              | Maximum height of the dialog.                                                                                                                                                                                                                                                                            | `string`                          | `"auto"`             |
| `maskStyleClass`     | `mask-style-class`    | Style class of the backdrop.                                                                                                                                                                                                                                                                             | `string`                          | `null`               |
| `mobilePresentation` | `mobile-presentation` | Mobile presentation: `sheet` slides up from the bottom and fits its content (swipe down to close when `closable`); `fullscreen` covers the screen, for long forms.                                                                                                                                       | `"fullscreen" \| "sheet"`         | `"sheet"`            |
| `modal`              | `modal`               | Whether the dialog is modal (focus trap and scroll lock).                                                                                                                                                                                                                                                | `boolean`                         | `true`               |
| `position`           | `position`            | Position of the dialog in the viewport.                                                                                                                                                                                                                                                                  | `"bottom" \| "center" \| "top"`   | `"center"`           |
| `pt`                 | --                    | Pass Through options for the dialog sections.                                                                                                                                                                                                                                                            | `AnyDialogPassThroughOptions`     | `null`               |
| `showHeader`         | `show-header`         | Whether the header is rendered.                                                                                                                                                                                                                                                                          | `boolean`                         | `true`               |
| `styleClass`         | `style-class`         | Style class of the dialog panel.                                                                                                                                                                                                                                                                         | `string`                          | `null`               |
| `unstyled`           | `unstyled`            | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                  | `boolean`                         | `undefined`          |
| `visible`            | `visible`             | Whether the dialog is visible.                                                                                                                                                                                                                                                                           | `boolean`                         | `false`              |
| `width`              | `width`               | Width of the dialog, for example `32rem` or `min(90vw, 48rem)`.                                                                                                                                                                                                                                          | `string`                          | `"min(90vw, 32rem)"` |


## Events

| Event           | Description                               | Type                   |
| --------------- | ----------------------------------------- | ---------------------- |
| `aOnHide`       | Emitted after the dialog becomes hidden.  | `CustomEvent<void>`    |
| `aOnShow`       | Emitted after the dialog becomes visible. | `CustomEvent<void>`    |
| `visibleChange` | Emitted when visibility changes.          | `CustomEvent<boolean>` |


## Methods

### `close() => Promise<void>`

Closes the dialog.

#### Returns

Type: `Promise<void>`



### `open() => Promise<void>`

Opens the dialog.

#### Returns

Type: `Promise<void>`



### `toggle() => Promise<void>`

Toggles the dialog.

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description            |
| ---------- | ---------------------- |
|            | The default slot       |
| `"footer"` | Custom footer content. |
| `"header"` | Custom header content. |


## Shadow Parts

| Part            | Description              |
| --------------- | ------------------------ |
| `"closeButton"` | The close button.        |
| `"content"`     | The content area.        |
| `"footer"`      | The footer.              |
| `"header"`      | The header.              |
| `"mask"`        | The backdrop.            |
| `"panel"`       | The dialog panel.        |
| `"root"`        | The host element.        |
| `"title"`       | The header title.        |
| `"wrapper"`     | The positioning wrapper. |


## Dependencies

### Used by

 - [any-confirm-dialog](../confirm-dialog)
 - [dialog-basic](../app-showcase/pages/dialog/dialog-basic)
 - [dialog-examples](../app-showcase/pages/dialog/dialog-examples)
 - [dialog-mobile](../app-showcase/pages/dialog/dialog-mobile)
 - [dialog-positions](../app-showcase/pages/dialog/dialog-positions)

### Depends on

- [any-overlay](../overlay)

### Graph
```mermaid
graph TD;
  any-dialog --> any-overlay
  any-confirm-dialog --> any-dialog
  dialog-basic --> any-dialog
  dialog-examples --> any-dialog
  dialog-mobile --> any-dialog
  dialog-positions --> any-dialog
  style any-dialog fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
