# any-overlay



<!-- Auto Generated Below -->


## Overview

Overlay panel used by Dropdown, MultiSelect, AutoComplete, DatePicker and the
other anchored selects. On desktop it is anchored to `target`; in mobile mode
(`deviceMode`) it opens as a bottom sheet, or full screen, with a backdrop, a
drag handle, focus trap, focus restore, Escape and scroll lock. Dragging the
handle or header resizes the sheet between two heights: its content height
and the full height (a sheet whose content already fills the screen has only
the full one); dragging down from the content height dismisses it. The owner keeps `visible` in sync and closes the sheet when it
receives `aOnDismiss`. The sheet takes the focus when it opens, unless a
slotted element has the `autofocus` attribute (a search field, for example).

## Properties

| Property             | Attribute             | Description                                                                                                                                                                                                                                                                     | Type                              | Default          |
| -------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | ---------------- |
| `anyStyle`           | `any-style`           | Inline style of the panel (the sheet in mobile mode).                                                                                                                                                                                                                           | `any`                             | `null`           |
| `appendTo`           | `append-to`           | Where the desktop panel is shown: `self` positions it next to the target inside the page, `body` lifts it into the browser's top layer (fixed to the viewport), so a scroll container such as a table cell or a dialog body does not clip it. The mobile sheet is always fixed. | `"body" \| "self"`                | `"self"`         |
| `autoZIndex`         | `auto-z-index`        | Whether to automatically manage layering                                                                                                                                                                                                                                        | `boolean`                         | `true`           |
| `baseZIndex`         | `base-z-index`        | Base zIndex value to use in layering                                                                                                                                                                                                                                            | `string`                          | `"0"`            |
| `closeLabel`         | `close-label`         | Accessible label of the close button in the mobile sheet header.                                                                                                                                                                                                                | `string`                          | `"Close"`        |
| `deviceMode`         | `device-mode`         | Desktop or mobile presentation: `auto` follows the viewport and touch input, `mobile` opens a bottom sheet (or full screen, see `mobilePresentation`), `desktop` keeps the anchored panel. Falls back to the global `deviceMode` config.                                        | `"auto" \| "desktop" \| "mobile"` | `undefined`      |
| `externalStyles`     | --                    | Extra stylesheets adopted by the shadow root.                                                                                                                                                                                                                                   | `AnywhereStyle[]`                 | `null`           |
| `header`             | `header`              | Title shown in the mobile sheet header; also the accessible name of the sheet.                                                                                                                                                                                                  | `string`                          | `undefined`      |
| `hideAnimation`      | `hide-animation`      | Transition options for the hide animation.                                                                                                                                                                                                                                      | `string`                          | `"fadeScaleOut"` |
| `mobilePresentation` | `mobile-presentation` | Mobile presentation: `sheet` slides up from the bottom and fits its content (up to most of the screen); `fullscreen` covers the whole screen and shows a close button in its header.                                                                                            | `"fullscreen" \| "sheet"`         | `"sheet"`        |
| `pt`                 | --                    | Pass Through options for the mobile sections: `backdrop`, `sheet`, `sheetHandle`, `sheetHeader`, `sheetContent` and `sheetFooter`.                                                                                                                                              | `AnyOverlayPassThroughOptions`    | `undefined`      |
| `showAnimation`      | `show-animation`      | Keyframe name for the show animation.                                                                                                                                                                                                                                           | `string`                          | `"fadeScaleIn"`  |
| `showClose`          | `show-close`          | Shows the close button in the mobile sheet header. By default only the full-screen presentation shows it; `false` hides it there too.                                                                                                                                           | `boolean`                         | `undefined`      |
| `styleClass`         | `style-class`         | Style class of the panel (the sheet in mobile mode).                                                                                                                                                                                                                            | `any`                             | `null`           |
| `target`             | `target`              | The target element to attach the dropdown to.                                                                                                                                                                                                                                   | `any`                             | `undefined`      |
| `unstyled`           | `unstyled`            | Removes the default look of the mobile sheet (colors, radius, shadow, handle bar) and keeps its behaviour. Falls back to the global `unstyled` config.                                                                                                                          | `boolean`                         | `undefined`      |
| `visible`            | `visible`             | Whether the dropdown is currently visible or hidden.                                                                                                                                                                                                                            | `boolean`                         | `false`          |


## Events

| Event          | Description                                                                                                                                                                  | Type                                                                          |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| `aOnDismiss`   | Mobile: the user dismissed the sheet with a backdrop tap, a swipe down, the Escape key or the full-screen close button. The owner closes it by setting `visible` to `false`. | `CustomEvent<{ reason: OverlayDismissReason; }>`                              |
| `aOnHide`      | Callback to invoke when the dropdown overlay becomes hidden.                                                                                                                 | `CustomEvent<AnimationEvent \| { presentation: OverlayMobilePresentation; }>` |
| `aOnHideStart` | Callback to invoke when the dropdown overlay is about to become hidden.                                                                                                      | `CustomEvent<AnimationEvent \| { presentation: OverlayMobilePresentation; }>` |
| `aOnShow`      | Callback to invoke when the dropdown overlay becomes visible.                                                                                                                | `CustomEvent<AnimationEvent \| { presentation: OverlayMobilePresentation; }>` |
| `aOnShowStart` | Callback to invoke when the dropdown overlay is about to become visible.                                                                                                     | `CustomEvent<AnimationEvent \| { presentation: OverlayMobilePresentation; }>` |


## Slots

| Slot       | Description                                                |
| ---------- | ---------------------------------------------------------- |
|            | The panel content.                                         |
| `"footer"` | Mobile: actions pinned below the scrollable sheet content. |
| `"header"` | Mobile: custom title markup of the sheet header.           |


## Shadow Parts

| Part             | Description                                                       |
| ---------------- | ----------------------------------------------------------------- |
| `"backdrop"`     | Mobile: the dimmed layer behind the sheet.                        |
| `"sheet"`        | Mobile: the bottom sheet or full-screen surface.                  |
| `"sheetContent"` | Mobile: the scrollable content area.                              |
| `"sheetFooter"`  | Mobile: the footer below the content (only with a `footer` slot). |
| `"sheetHandle"`  | Mobile: the drag handle of the sheet.                             |
| `"sheetHeader"`  | Mobile: the header with the sheet title.                          |


## Dependencies

### Used by

 - [any-autocomplete](../autocomplete)
 - [any-breadcrumb](../breadcrumb)
 - [any-contextmenu](../contextmenu)
 - [any-data-table](../data-table)
 - [any-date-picker](../date-picker)
 - [any-dialog](../dialog)
 - [any-drawer](../drawer)
 - [any-dropdown](../dropdown)
 - [any-menubar](../menubar)
 - [any-multiselect](../multiselect)
 - [any-paginator](../paginator)
 - [any-password](../password)
 - [any-popover](../popover)

### Graph
```mermaid
graph TD;
  any-autocomplete --> any-overlay
  any-breadcrumb --> any-overlay
  any-contextmenu --> any-overlay
  any-data-table --> any-overlay
  any-date-picker --> any-overlay
  any-dialog --> any-overlay
  any-drawer --> any-overlay
  any-dropdown --> any-overlay
  any-menubar --> any-overlay
  any-multiselect --> any-overlay
  any-paginator --> any-overlay
  any-password --> any-overlay
  any-popover --> any-overlay
  style any-overlay fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
