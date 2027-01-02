# any-paginator



<!-- Auto Generated Below -->


## Overview

Paginator splits a long list of records into pages.

In mobile mode (`deviceMode`) it shows a compact bar: previous, the
"Page X of Y" status and next as touch-sized controls, with the
rows-per-page choice in a bottom sheet.

## Properties

| Property                    | Attribute                      | Description                                                                                                                                                                                                                                                                                                                                                             | Type                              | Default                                 |
| --------------------------- | ------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | --------------------------------------- |
| `anyStyle`                  | `any-style`                    | Inline style of the component.                                                                                                                                                                                                                                                                                                                                          | `any`                             | `null`                                  |
| `currentPageReportTemplate` | `current-page-report-template` | Report template. Supports {first}, {last}, {totalRecords}, {page} and {pageCount}.                                                                                                                                                                                                                                                                                      | `string`                          | `"{first} to {last} of {totalRecords}"` |
| `deviceMode`                | `device-mode`                  | Desktop or mobile presentation: `mobile` shows previous, the page status (`pageStatusTemplate`) and next as touch-sized controls and picks the rows per page in a bottom sheet; `desktop` shows the page links and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode` (a mobile DataTable), then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"` | `undefined`                             |
| `disabled`                  | `disabled`                     | Disables all paginator controls.                                                                                                                                                                                                                                                                                                                                        | `boolean`                         | `false`                                 |
| `externalStyles`            | --                             | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                                                              | `AnywhereStyle[]`                 | `null`                                  |
| `maxPageLinks`              | `max-page-links`               | Maximum number of numbered page buttons to render.                                                                                                                                                                                                                                                                                                                      | `number`                          | `5`                                     |
| `page`                      | `page`                         | Current page, starting at 1.                                                                                                                                                                                                                                                                                                                                            | `number`                          | `1`                                     |
| `pageStatusTemplate`        | `page-status-template`         | Mobile: the status between the previous and next buttons. Supports {page}, {pageCount}, {first}, {last} and {totalRecords}.                                                                                                                                                                                                                                             | `string`                          | `"Page {page} of {pageCount}"`          |
| `pt`                        | --                             | Pass Through options for the paginator sections.                                                                                                                                                                                                                                                                                                                        | `AnyPaginatorPassThroughOptions`  | `null`                                  |
| `rows`                      | `rows`                         | Number of rows per page.                                                                                                                                                                                                                                                                                                                                                | `number`                          | `10`                                    |
| `rowsPerPageLabel`          | `rows-per-page-label`          | Label of the rows-per-page choice; in mobile mode also the title of its sheet.                                                                                                                                                                                                                                                                                          | `string`                          | `"Rows per page"`                       |
| `rowsPerPageOptions`        | `rows-per-page-options`        | Available rows-per-page values.                                                                                                                                                                                                                                                                                                                                         | `number[]`                        | `[10, 20, 50]`                          |
| `showCurrentPageReport`     | `show-current-page-report`     | Shows the "1 to 10 of 100" report.                                                                                                                                                                                                                                                                                                                                      | `boolean`                         | `false`                                 |
| `showPageLinks`             | `show-page-links`              | Shows the numbered page buttons.                                                                                                                                                                                                                                                                                                                                        | `boolean`                         | `true`                                  |
| `showRowsPerPage`           | `show-rows-per-page`           | Shows the rows-per-page selector.                                                                                                                                                                                                                                                                                                                                       | `boolean`                         | `true`                                  |
| `styleClass`                | `style-class`                  | Style class of the component.                                                                                                                                                                                                                                                                                                                                           | `string`                          | `null`                                  |
| `totalRecords`              | `total-records`                | Total number of records.                                                                                                                                                                                                                                                                                                                                                | `number`                          | `0`                                     |
| `unstyled`                  | `unstyled`                     | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                                                 | `boolean`                         | `undefined`                             |


## Events

| Event        | Description                                           | Type                                    |
| ------------ | ----------------------------------------------------- | --------------------------------------- |
| `pageChange` | Emitted when the page or rows-per-page value changes. | `CustomEvent<PaginatorPageChangeEvent>` |


## Shadow Parts

| Part                    | Description                                                               |
| ----------------------- | ------------------------------------------------------------------------- |
| `"container"`           | The controls container.                                                   |
| `"current"`             | The active page-number button (desktop).                                  |
| `"first"`               | The first-page button (desktop).                                          |
| `"last"`                | The last-page button (desktop).                                           |
| `"next"`                | The next-page button.                                                     |
| `"page"`                | A page-number button (desktop).                                           |
| `"pageStatus"`          | Mobile: the "Page X of Y" status between previous and next.               |
| `"pages"`               | The page-number list (desktop).                                           |
| `"previous"`            | The previous-page button.                                                 |
| `"report"`              | The current-page report.                                                  |
| `"root"`                | The host element.                                                         |
| `"rowsPerPage"`         | The rows-per-page container.                                              |
| `"rowsPerPageDropdown"` | The rows-per-page select; in mobile mode the button that opens its sheet. |


## Dependencies

### Used by

 - [any-data-table](../data-table)

### Depends on

- [any-overlay](../overlay)
- [any-listbox](../listbox)
- [any-dropdown](../dropdown)

### Graph
```mermaid
graph TD;
  any-paginator --> any-overlay
  any-paginator --> any-listbox
  any-paginator --> any-dropdown
  any-listbox --> any-checkbox
  any-listbox --> any-ripple-effect
  any-listbox --> any-input-text
  any-listbox --> any-virtual-scroller
  any-dropdown --> any-overlay
  any-dropdown --> any-listbox
  any-data-table --> any-paginator
  style any-paginator fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
