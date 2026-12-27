# any-virtual-scroller



<!-- Auto Generated Below -->


## Overview

Virtual Scroller renders large collections efficiently by keeping only the visible rows in the DOM.

In mobile mode (`deviceMode`) the list scrolls with momentum and keeps its
scroll to itself (no scroll chaining into the page), and every row is at
least `--anyTouchTarget` tall; the row height is measured, so `itemSize`
smaller than that grows to it.

## Properties

| Property           | Attribute            | Description                                                                                                                                                                                                                                                                                                          | Type                                   | Default     |
| ------------------ | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------- | ----------- |
| `anyStyle`         | `any-style`          | Inline style of the component                                                                                                                                                                                                                                                                                        | `any`                                  | `null`      |
| `contentElemClass` | `content-elem-class` | Class name of the content element where items will be rendered                                                                                                                                                                                                                                                       | `string`                               | `null`      |
| `contentElemTag`   | `content-elem-tag`   | Tag name of content element whwre items will be rendered                                                                                                                                                                                                                                                             | `string`                               | `"div"`     |
| `delay`            | `delay`              | Threshold in milliseconds to delay lazy loading during scrolling                                                                                                                                                                                                                                                     | `number`                               | `250`       |
| `deviceMode`       | `device-mode`        | Presentation: `mobile` uses momentum scrolling contained in the list and touch-sized rows, `desktop` the compact rows and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config.                                                            | `"auto" \| "desktop" \| "mobile"`      | `undefined` |
| `emptyMessage`     | `empty-message`      | Text of the placeholder shown when there are no items.                                                                                                                                                                                                                                                               | `string`                               | `"No Data"` |
| `itemElemClass`    | `item-elem-class`    | Class name of the item element                                                                                                                                                                                                                                                                                       | `string`                               | `null`      |
| `itemSize`         | `item-size`          | Height of an item in the list                                                                                                                                                                                                                                                                                        | `number`                               | `null`      |
| `itemTag`          | `item-tag`           | Tag name for supporting elements: spacing extra rows, empty-data row. It will be determined by itself once data provided, so it's optional. But if your data is not provided during initialization - it is better to specify this option because otherwise plugin will be unable to correctly render empty-data row. | `string`                               | `"div"`     |
| `items`            | --                   | An array of objects to display                                                                                                                                                                                                                                                                                       | `any[]`                                | `[]`        |
| `lazy`             | `lazy`               | Defines if data is loaded and interacted with in lazy manner                                                                                                                                                                                                                                                         | `boolean`                              | `false`     |
| `noDataText`       | `no-data-text`       | <span style="color:red">**[DEPRECATED]**</span> Use `emptyMessage`; this name is removed in 1.0.0.<br/><br/>Text of the placeholder shown when there are no items.                                                                                                                                                   | `string`                               | `undefined` |
| `pt`               | --                   | Pass Through options for the virtual scroller sections.                                                                                                                                                                                                                                                              | `AnyVirtualScrollerPassThroughOptions` | `null`      |
| `rowsPerPage`      | `rows-per-page`      | Number of rows to display per page                                                                                                                                                                                                                                                                                   | `number`                               | `null`      |
| `scrollElemClass`  | `scroll-elem-class`  | Class name of the scroll element                                                                                                                                                                                                                                                                                     | `string`                               | `null`      |
| `scrollerHeight`   | `scroller-height`    | Max height of the content area in inline mode                                                                                                                                                                                                                                                                        | `any`                                  | `null`      |
| `styleClass`       | `style-class`        | Inline style of the component                                                                                                                                                                                                                                                                                        | `string`                               | `null`      |
| `unstyled`         | `unstyled`           | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                              | `boolean`                              | `undefined` |


## Events

| Event                  | Description                                                                                                                                                                                 | Type                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `aOnClusterChange`     | Will be called right after replacing previous cluster with new one                                                                                                                          | `CustomEvent<VirtualScrollerRangeEvent>`             |
| `aOnClusterWillChange` | Will be called right before replacing previous cluster with new one                                                                                                                         | `CustomEvent<VirtualScrollerClusterWillChangeEvent>` |
| `aOnItemClick`         | Callback when item is clicked                                                                                                                                                               | `CustomEvent<VirtualScrollerItemClickEvent>`         |
| `aOnLazyLoad`          | Callback to invoke in lazy mode to load new data                                                                                                                                            | `CustomEvent<VirtualScrollerRangeEvent>`             |
| `aOnScrollProgress`    | Will be called on scrolling. Returns progress position                                                                                                                                      | `CustomEvent<VirtualScrollerScrollProgressEvent>`    |
| `clusterChanged`       | <span style="color:red">**[DEPRECATED]**</span> Use `aOnClusterChange`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnClusterChange`, emitted with it until 1.0.0.         | `CustomEvent<VirtualScrollerRangeEvent>`             |
| `clusterWillChange`    | <span style="color:red">**[DEPRECATED]**</span> Use `aOnClusterWillChange`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnClusterWillChange`, emitted with it until 1.0.0. | `CustomEvent<VirtualScrollerClusterWillChangeEvent>` |
| `scrollingProgress`    | <span style="color:red">**[DEPRECATED]**</span> Use `aOnScrollProgress`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnScrollProgress`, emitted with it until 1.0.0.       | `CustomEvent<VirtualScrollerScrollProgressEvent>`    |


## Slots

| Slot            | Description                                                                      |
| --------------- | -------------------------------------------------------------------------------- |
| `"footer"`      | Content rendered below the list.                                                 |
| `"header"`      | Content rendered above the list.                                                 |
| `"item"`        | Template for a single row; the #=item.field# placeholders are replaced per item. |
| `"loadingItem"` | Row placeholder rendered while a lazy page is loading.                           |


## Shadow Parts

| Part         | Description        |
| ------------ | ------------------ |
| `"content"`  | Content container. |
| `"footer"`   | Footer region.     |
| `"header"`   | Header region.     |
| `"root"`     | Component root.    |
| `"scroller"` | Scroll container.  |


## Dependencies

### Used by

 - [any-listbox](../listbox)

### Graph
```mermaid
graph TD;
  any-listbox --> any-virtual-scroller
  style any-virtual-scroller fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
