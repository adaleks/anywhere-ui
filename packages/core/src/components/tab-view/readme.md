# any-tab-view



<!-- Auto Generated Below -->


## Overview

TabView groups content into tabs: each `any-tab-panel` child is a tab, its
`header` the tab title. The tab list follows the WAI-ARIA tabs pattern: it
is one tab stop, Arrow Left/Right (skipping disabled tabs), Home and End
move to a tab and open it, Enter and Space open the focused tab.
In mobile mode (`deviceMode`) the tabs are touch-sized, the tab list scrolls
sideways with fade edges where tabs are cut off, the active tab is scrolled
into view, and `swipeable` lets a sideways swipe on the panels move to the
next or previous tab without blocking vertical scrolling.

## Properties

| Property         | Attribute      | Description                                                                                                                                                                                                                                                                                                                                      | Type                              | Default     |
| ---------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------- | ----------- |
| `activeIndex`    | `active-index` | Index of the active tab to change selected tab programmatically.                                                                                                                                                                                                                                                                                 | `number`                          | `0`         |
| `anyStyle`       | `any-style`    | Inline style of the component.                                                                                                                                                                                                                                                                                                                   | `any`                             | `null`      |
| `deviceMode`     | `device-mode`  | Desktop or mobile presentation: `mobile` uses touch-sized tabs, a tab list that scrolls sideways with fade edges and keeps the active tab in view, and honours `swipeable`; `desktop` keeps the compact tabs and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined` |
| `externalStyles` | --             | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                                       | `AnywhereStyle[]`                 | `null`      |
| `pt`             | --             | Pass Through options for the tab view sections.                                                                                                                                                                                                                                                                                                  | `AnyTabViewPassThroughOptions`    | `null`      |
| `styleClass`     | `style-class`  | Style class of the component.                                                                                                                                                                                                                                                                                                                    | `string`                          | `null`      |
| `swipeable`      | `swipeable`    | Mobile: a sideways swipe on the panels moves to the next or previous enabled tab. Vertical scrolling keeps working (the panels only claim sideways moves), and a swipe that starts inside a sideways scrolling element is left to that element.                                                                                                  | `boolean`                         | `false`     |
| `unstyled`       | `unstyled`     | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                          | `boolean`                         | `undefined` |


## Events

| Event          | Description                                                                                                    | Type                              |
| -------------- | -------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `aOnTabChange` | Emitted when the user opens a tab (a click, the keyboard or a swipe); not when `activeIndex` is set from code. | `CustomEvent<TabViewChangeEvent>` |


## Slots

| Slot | Description                   |
| ---- | ----------------------------- |
|      | The `any-tab-panel` elements. |


## Shadow Parts

| Part        | Description                                         |
| ----------- | --------------------------------------------------- |
| `"any-ink"` | Deprecated: use `ink`; removed in 1.0.0.            |
| `"ink"`     | The ripple ink of a tab (from `any-ripple-effect`). |
| `"nav"`     | The tab navigation list.                            |
| `"navLink"` | The clickable tab.                                  |
| `"panel"`   | The panels container.                               |
| `"root"`    | The component root.                                 |
| `"tab"`     | A tab list item.                                    |
| `"title"`   | The tab title.                                      |


## Dependencies

### Depends on

- [any-ripple-effect](../ripple-effect)

### Graph
```mermaid
graph TD;
  any-tab-view --> any-ripple-effect
  style any-tab-view fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
