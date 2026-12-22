# any-drawer



<!-- Auto Generated Below -->


## Overview

Drawer is a panel displayed from an edge of the screen. In mobile mode
(`deviceMode`) a `bottom` drawer opens as the shared bottom sheet (handle,
drag to resize, swipe down to close) and a `left`, `right` or `top` drawer
fits the screen, respects the safe areas and closes with a swipe towards
its edge.

## Properties

| Property            | Attribute             | Description                                                                                                                                                                                                                                                                                                                                | Type                                     | Default     |
| ------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------- | ----------- |
| `anyStyle`          | `any-style`           | Inline style of the drawer panel.                                                                                                                                                                                                                                                                                                          | `any`                                    | `null`      |
| `ariaLabel`         | `aria-label`          | Accessible label for the drawer.                                                                                                                                                                                                                                                                                                           | `string`                                 | `null`      |
| `ariaLabelledBy`    | `aria-labelled-by`    | ID of the element that labels the drawer.                                                                                                                                                                                                                                                                                                  | `string`                                 | `null`      |
| `blockScroll`       | `block-scroll`        | Whether the page is locked while the drawer is open.                                                                                                                                                                                                                                                                                       | `boolean`                                | `true`      |
| `closable`          | `closable`            | Whether the header close button is shown. In mobile mode it also allows closing the drawer with a swipe.                                                                                                                                                                                                                                   | `boolean`                                | `true`      |
| `closeOnEscape`     | `close-on-escape`     | Whether Escape closes the drawer.                                                                                                                                                                                                                                                                                                          | `boolean`                                | `true`      |
| `contentStyleClass` | `content-style-class` | Style class of the content area.                                                                                                                                                                                                                                                                                                           | `string`                                 | `null`      |
| `deviceMode`        | `device-mode`         | Desktop or mobile presentation: in `mobile` a `bottom` drawer opens as a bottom sheet and the other positions fit the screen and close with a swipe towards their edge; `desktop` keeps the edge panel and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`        | `undefined` |
| `dismissableMask`   | `dismissable-mask`    | Whether the backdrop closes the drawer.                                                                                                                                                                                                                                                                                                    | `boolean`                                | `true`      |
| `externalStyles`    | --                    | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                                 | `AnywhereStyle[]`                        | `null`      |
| `header`            | `header`              | Header title. The `header` slot can be used for custom markup.                                                                                                                                                                                                                                                                             | `string`                                 | `null`      |
| `headerStyleClass`  | `header-style-class`  | Style class of the header.                                                                                                                                                                                                                                                                                                                 | `string`                                 | `null`      |
| `maskStyleClass`    | `mask-style-class`    | Style class of the backdrop.                                                                                                                                                                                                                                                                                                               | `string`                                 | `null`      |
| `modal`             | `modal`               | Whether the drawer is modal (focus trap and scroll lock). The mobile bottom sheet is always modal.                                                                                                                                                                                                                                         | `boolean`                                | `true`      |
| `position`          | `position`            | Edge of the screen the drawer opens from. In mobile mode a `bottom` drawer opens as a bottom sheet.                                                                                                                                                                                                                                        | `"bottom" \| "left" \| "right" \| "top"` | `"right"`   |
| `pt`                | --                    | Pass Through options for the drawer sections.                                                                                                                                                                                                                                                                                              | `AnyDrawerPassThroughOptions`            | `null`      |
| `showHeader`        | `show-header`         | Whether the header is rendered.                                                                                                                                                                                                                                                                                                            | `boolean`                                | `true`      |
| `size`              | `size`                | Width for left/right drawers or height for top/bottom drawers. In mobile mode a side drawer is at most as wide as the screen and the bottom sheet fits its content.                                                                                                                                                                        | `string`                                 | `"20rem"`   |
| `styleClass`        | `style-class`         | Style class of the drawer panel.                                                                                                                                                                                                                                                                                                           | `string`                                 | `null`      |
| `unstyled`          | `unstyled`            | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                    | `boolean`                                | `undefined` |
| `visible`           | `visible`             | Whether the drawer is visible.                                                                                                                                                                                                                                                                                                             | `boolean`                                | `false`     |


## Events

| Event           | Description                               | Type                   |
| --------------- | ----------------------------------------- | ---------------------- |
| `aOnHide`       | Emitted after the drawer becomes hidden.  | `CustomEvent<void>`    |
| `aOnShow`       | Emitted after the drawer becomes visible. | `CustomEvent<void>`    |
| `visibleChange` | Emitted when visibility changes.          | `CustomEvent<boolean>` |


## Methods

### `close() => Promise<void>`

Closes the drawer.

#### Returns

Type: `Promise<void>`



### `open() => Promise<void>`

Opens the drawer.

#### Returns

Type: `Promise<void>`



### `toggle() => Promise<void>`

Toggles the drawer.

#### Returns

Type: `Promise<void>`




## Slots

| Slot       | Description            |
| ---------- | ---------------------- |
|            | The default slot       |
| `"footer"` | Custom footer content. |
| `"header"` | Custom header content. |


## Shadow Parts

| Part            | Description       |
| --------------- | ----------------- |
| `"closeButton"` | The close button. |
| `"content"`     | The content area. |
| `"footer"`      | The footer.       |
| `"header"`      | The header.       |
| `"mask"`        | The backdrop.     |
| `"panel"`       | The drawer panel. |
| `"root"`        | The host element. |
| `"title"`       | The header title. |


## Dependencies

### Depends on

- [any-overlay](../overlay)

### Graph
```mermaid
graph TD;
  any-drawer --> any-overlay
  style any-drawer fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
