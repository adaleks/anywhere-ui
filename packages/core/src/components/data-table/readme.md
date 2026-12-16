# any-data-table



<!-- Auto Generated Below -->


## Properties

| Property                | Attribute                  | Description                                                                                                                                                               | Type                             | Default               |
| ----------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------- |
| `anyStyle`              | `any-style`                | Inline style of the component.                                                                                                                                            | `any`                            | `null`                |
| `columns`               | --                         | Column definitions.                                                                                                                                                       | `DataTableColumn[]`              | `[]`                  |
| `dataKey`               | `data-key`                 | Property used to identify rows for selection. Set it when the row objects can be replaced (e.g. after reloading `value`); without it rows are matched by object identity. | `string`                         | `null`                |
| `emptyMessage`          | `empty-message`            | Message shown when there are no rows.                                                                                                                                     | `string`                         | `"No records found."` |
| `externalStyles`        | --                         | External styles adopted into this component's shadow root.                                                                                                                | `AnywhereStyle[]`                | `null`                |
| `globalFilter`          | `global-filter`            | Global filter applied to all columns.                                                                                                                                     | `string`                         | `""`                  |
| `loading`               | `loading`                  | Loading state.                                                                                                                                                            | `boolean`                        | `false`               |
| `page`                  | `page`                     | Current page, 1-based.                                                                                                                                                    | `number`                         | `1`                   |
| `paginator`             | `paginator`                | Enables the paginator below the table.                                                                                                                                    | `boolean`                        | `false`               |
| `pt`                    | --                         | Pass Through options for the data table sections.                                                                                                                         | `AnyDataTablePassThroughOptions` | `null`                |
| `rows`                  | `rows`                     | Rows per page when pagination is enabled.                                                                                                                                 | `number`                         | `10`                  |
| `scrollViewportHeight`  | `scroll-viewport-height`   | Max height of the scroll container when scrollable is enabled.                                                                                                            | `string`                         | `"20rem"`             |
| `scrollable`            | `scrollable`               | Enables a fixed-height scroll container with a sticky header.                                                                                                             | `boolean`                        | `false`               |
| `selectAllScope`        | `select-all-scope`         | Rows toggled by the select-all checkbox and `selectAll()`: every row that matches the current filters (`filtered`) or only the rows of the current page (`page`).         | `"filtered" \| "page"`           | `"filtered"`          |
| `selection`             | --                         | Selected rows.                                                                                                                                                            | `any[]`                          | `[]`                  |
| `selectionMode`         | `selection-mode`           | Enables single or multiple row selection.                                                                                                                                 | `"multiple" \| "single"`         | `null`                |
| `showCurrentPageReport` | `show-current-page-report` | Shows the current page report in the paginator.                                                                                                                           | `boolean`                        | `false`               |
| `showSelectAll`         | `show-select-all`          | Shows the select-all checkbox in the header when `selectionMode` is `multiple`.                                                                                           | `boolean`                        | `true`                |
| `sortField`             | `sort-field`               | Field used for sorting.                                                                                                                                                   | `string`                         | `null`                |
| `sortOrder`             | `sort-order`               | Sort direction: 1 ascending, -1 descending.                                                                                                                               | `-1 \| 1`                        | `1`                   |
| `styleClass`            | `style-class`              | Style class of the component.                                                                                                                                             | `string`                         | `null`                |
| `unstyled`              | `unstyled`                 | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                   | `boolean`                        | `undefined`           |
| `value`                 | --                         | Rows to render.                                                                                                                                                           | `any[]`                          | `[]`                  |


## Events

| Event                | Description                                                                                                                              | Type                                                                             |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `aOnSelectionClear`  | Emitted when the selection is cleared through `clearSelection()`.                                                                        | `CustomEvent<DataTableSelectionClearEvent>`                                      |
| `pageChange`         | Emitted when the page changes.                                                                                                           | `CustomEvent<{ page: number; rows: number; first: number; pageCount: number; }>` |
| `rowSelectionChange` | Emitted when row selection changes: a row toggle, the select-all checkbox, `selectAll()` or `clearSelection()`. `type` tells them apart. | `CustomEvent<DataTableSelectionEvent>`                                           |
| `sortChange`         | Emitted when sorting changes.                                                                                                            | `CustomEvent<DataTableSortEvent>`                                                |


## Methods

### `clearSelection() => Promise<void>`

Clears the selection and emits `rowSelectionChange` (`type: "clear"`) and
`aOnSelectionClear`. Does nothing when nothing is selected.

#### Returns

Type: `Promise<void>`



### `selectAll() => Promise<void>`

Selects every row in the select-all scope (see `selectAllScope`), keeping
rows that are already selected. Only works when `selectionMode` is `multiple`.

#### Returns

Type: `Promise<void>`




## Dependencies

### Used by

 - [data-table-basic](../app-showcase/pages/data-table/data-table-basic)
 - [data-table-filtering](../app-showcase/pages/data-table/data-table-filtering)
 - [data-table-loading](../app-showcase/pages/data-table/data-table-loading)
 - [data-table-pagination](../app-showcase/pages/data-table/data-table-pagination)
 - [data-table-scrollable](../app-showcase/pages/data-table/data-table-scrollable)
 - [data-table-select-all](../app-showcase/pages/data-table/data-table-select-all)
 - [data-table-selection](../app-showcase/pages/data-table/data-table-selection)
 - [data-table-sorting](../app-showcase/pages/data-table/data-table-sorting)
 - [data-table-templates](../app-showcase/pages/data-table/data-table-templates)

### Depends on

- [any-checkbox](../checkbox)
- [any-input-text](../input-text)
- [any-paginator](../paginator)

### Graph
```mermaid
graph TD;
  any-data-table --> any-checkbox
  any-data-table --> any-input-text
  any-data-table --> any-paginator
  data-table-basic --> any-data-table
  data-table-filtering --> any-data-table
  data-table-loading --> any-data-table
  data-table-pagination --> any-data-table
  data-table-scrollable --> any-data-table
  data-table-select-all --> any-data-table
  data-table-selection --> any-data-table
  data-table-sorting --> any-data-table
  data-table-templates --> any-data-table
  style any-data-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
