# any-data-table



<!-- Auto Generated Below -->


## Properties

| Property                | Attribute                  | Description                                                                                                                                                                           | Type                                       | Default                        |
| ----------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------------------ |
| `aggregateScope`        | `aggregate-scope`          | Rows the footer aggregates are computed from: every row matching the filters (`filtered`) or the rows of the current page (`page`).                                                   | `"filtered" \| "page"`                     | `"filtered"`                   |
| `anyStyle`              | `any-style`                | Inline style of the component.                                                                                                                                                        | `any`                                      | `null`                         |
| `columns`               | --                         | Column definitions.                                                                                                                                                                   | `DataTableColumn[]`                        | `[]`                           |
| `dataKey`               | `data-key`                 | Property used to identify rows for selection. Set it when the row objects can be replaced (e.g. after reloading `value`); without it rows are matched by object identity.             | `string`                                   | `null`                         |
| `density`               | `density`                  | Row height and cell padding.                                                                                                                                                          | `"comfortable" \| "compact" \| "spacious"` | `"comfortable"`                |
| `emptyFilterMessage`    | `empty-filter-message`     | Message shown when rows exist but none match the filters. Column filters can then be cleared from the empty state.                                                                    | `string`                                   | `"No rows match the filters."` |
| `emptyMessage`          | `empty-message`            | Message shown when there are no rows.                                                                                                                                                 | `string`                                   | `"No records found."`          |
| `externalStyles`        | --                         | External styles adopted into this component's shadow root.                                                                                                                            | `AnywhereStyle[]`                          | `null`                         |
| `filterDisplay`         | `filter-display`           | Where filterable columns are edited: an input row below the header (`row`) or a menu button in each header cell (`menu`). A column can add the menu to the row with `showFilterMenu`. | `"menu" \| "row"`                          | `"row"`                        |
| `filters`               | --                         | Column filters by field: `{ value, matchMode }`. Updated by the filter row, the filter menus, `setFilter()` and `clearFilters()`.                                                     | `{ [x: string]: DataTableFilterMeta; }`    | `{}`                           |
| `globalFilter`          | `global-filter`            | Global filter applied to the visible columns.                                                                                                                                         | `string`                                   | `""`                           |
| `hiddenColumns`         | --                         | Keys (see `DataTableColumn.key`) of the columns that are not rendered. Updated by the column chooser and `setColumnVisible()`. At least one column always stays visible.              | `string[]`                                 | `[]`                           |
| `loading`               | `loading`                  | Loading state: Skeleton rows replace the body and the table is marked `aria-busy`.                                                                                                    | `boolean`                                  | `false`                        |
| `loadingRows`           | `loading-rows`             | Number of Skeleton rows shown while loading. Defaults to the page size (at most 10) with the paginator, otherwise 5.                                                                  | `number`                                   | `null`                         |
| `page`                  | `page`                     | Current page, 1-based.                                                                                                                                                                | `number`                                   | `1`                            |
| `paginator`             | `paginator`                | Enables the paginator below the table.                                                                                                                                                | `boolean`                                  | `false`                        |
| `pt`                    | --                         | Pass Through options for the data table sections.                                                                                                                                     | `AnyDataTablePassThroughOptions`           | `null`                         |
| `rows`                  | `rows`                     | Rows per page when pagination is enabled.                                                                                                                                             | `number`                                   | `10`                           |
| `scrollViewportHeight`  | `scroll-viewport-height`   | Max height of the scroll container when scrollable is enabled.                                                                                                                        | `string`                                   | `"20rem"`                      |
| `scrollable`            | `scrollable`               | Enables a fixed-height scroll container with a sticky header.                                                                                                                         | `boolean`                                  | `false`                        |
| `selectAllScope`        | `select-all-scope`         | Rows toggled by the select-all checkbox and `selectAll()`: every row that matches the current filters (`filtered`) or only the rows of the current page (`page`).                     | `"filtered" \| "page"`                     | `"filtered"`                   |
| `selection`             | --                         | Selected rows.                                                                                                                                                                        | `any[]`                                    | `[]`                           |
| `selectionMode`         | `selection-mode`           | Enables single or multiple row selection.                                                                                                                                             | `"multiple" \| "single"`                   | `null`                         |
| `showColumnChooser`     | `show-column-chooser`      | Shows a "Columns" button above the table to show and hide columns.                                                                                                                    | `boolean`                                  | `false`                        |
| `showCurrentPageReport` | `show-current-page-report` | Shows the current page report in the paginator.                                                                                                                                       | `boolean`                                  | `false`                        |
| `showSelectAll`         | `show-select-all`          | Shows the select-all checkbox in the header when `selectionMode` is `multiple`.                                                                                                       | `boolean`                                  | `true`                         |
| `sortField`             | `sort-field`               | Field used for sorting.                                                                                                                                                               | `string`                                   | `null`                         |
| `sortOrder`             | `sort-order`               | Sort direction: 1 ascending, -1 descending.                                                                                                                                           | `-1 \| 1`                                  | `1`                            |
| `stripedRows`           | `striped-rows`             | Alternates the background of the body rows.                                                                                                                                           | `boolean`                                  | `false`                        |
| `styleClass`            | `style-class`              | Style class of the component.                                                                                                                                                         | `string`                                   | `null`                         |
| `unstyled`              | `unstyled`                 | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                               | `boolean`                                  | `undefined`                    |
| `value`                 | --                         | Rows to render.                                                                                                                                                                       | `any[]`                                    | `[]`                           |


## Events

| Event                    | Description                                                                                                                              | Type                                                                             |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `aOnSelectionClear`      | Emitted when the selection is cleared through `clearSelection()`.                                                                        | `CustomEvent<DataTableSelectionClearEvent>`                                      |
| `columnVisibilityChange` | Emitted when the column chooser or `setColumnVisible()` shows or hides a column.                                                         | `CustomEvent<DataTableColumnVisibilityEvent>`                                    |
| `filterChange`           | Emitted when a column filter changes from the filter row, a filter menu, `setFilter()` or `clearFilters()`.                              | `CustomEvent<DataTableFilterEvent>`                                              |
| `pageChange`             | Emitted when the page changes.                                                                                                           | `CustomEvent<{ page: number; rows: number; first: number; pageCount: number; }>` |
| `rowSelectionChange`     | Emitted when row selection changes: a row toggle, the select-all checkbox, `selectAll()` or `clearSelection()`. `type` tells them apart. | `CustomEvent<DataTableSelectionEvent>`                                           |
| `sortChange`             | Emitted when sorting changes.                                                                                                            | `CustomEvent<DataTableSortEvent>`                                                |


## Methods

### `clearFilters() => Promise<void>`

Clears every column filter and emits `filterChange`. The global filter is kept.

#### Returns

Type: `Promise<void>`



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



### `setColumnVisible(key: string, visible: boolean) => Promise<void>`

Shows or hides a column by key (see `DataTableColumn.key`) and emits
`columnVisibilityChange`. The last visible column cannot be hidden.

#### Parameters

| Name      | Type      | Description |
| --------- | --------- | ----------- |
| `key`     | `string`  |             |
| `visible` | `boolean` |             |

#### Returns

Type: `Promise<void>`



### `setFilter(field: string, value: any, matchMode?: DataTableFilterMatchMode) => Promise<void>`

Sets the filter of a column. Pass `null` or an empty value to clear it.
`matchMode` defaults to the column's current operator.

#### Parameters

| Name        | Type                                                                                                          | Description |
| ----------- | ------------------------------------------------------------------------------------------------------------- | ----------- |
| `field`     | `string`                                                                                                      |             |
| `value`     | `any`                                                                                                         |             |
| `matchMode` | `"contains" \| "equals" \| "startsWith" \| "endsWith" \| "gt" \| "gte" \| "lt" \| "lte" \| "in" \| "between"` |             |

#### Returns

Type: `Promise<void>`




## Slots

| Slot        | Description                                                                                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `"empty"`   | Custom empty state shown in place of the icon and `emptyMessage` when there are no rows. When rows exist but the filters hide them all, `emptyFilterMessage` is shown instead. |
| `"toolbar"` | Content at the start of the toolbar above the table, next to the column chooser button.                                                                                        |


## Dependencies

### Used by

 - [data-table-basic](../app-showcase/pages/data-table/data-table-basic)
 - [data-table-columns](../app-showcase/pages/data-table/data-table-columns)
 - [data-table-density](../app-showcase/pages/data-table/data-table-density)
 - [data-table-filter-menu](../app-showcase/pages/data-table/data-table-filter-menu)
 - [data-table-filter-operators](../app-showcase/pages/data-table/data-table-filter-operators)
 - [data-table-filtering](../app-showcase/pages/data-table/data-table-filtering)
 - [data-table-footer](../app-showcase/pages/data-table/data-table-footer)
 - [data-table-loading](../app-showcase/pages/data-table/data-table-loading)
 - [data-table-pagination](../app-showcase/pages/data-table/data-table-pagination)
 - [data-table-scrollable](../app-showcase/pages/data-table/data-table-scrollable)
 - [data-table-select-all](../app-showcase/pages/data-table/data-table-select-all)
 - [data-table-selection](../app-showcase/pages/data-table/data-table-selection)
 - [data-table-sorting](../app-showcase/pages/data-table/data-table-sorting)
 - [data-table-templates](../app-showcase/pages/data-table/data-table-templates)
 - [tag-demo](../app-showcase/pages/tag/tag-demo)

### Depends on

- [any-input-number](../input-number)
- [any-input-text](../input-text)
- [any-listbox](../listbox)
- [any-button](../button)
- [any-dropdown](../dropdown)
- [any-checkbox](../checkbox)
- [any-skeleton](../skeleton)
- [any-paginator](../paginator)

### Graph
```mermaid
graph TD;
  any-data-table --> any-input-number
  any-data-table --> any-input-text
  any-data-table --> any-listbox
  any-data-table --> any-button
  any-data-table --> any-dropdown
  any-data-table --> any-checkbox
  any-data-table --> any-skeleton
  any-data-table --> any-paginator
  any-input-number --> any-input-text
  any-input-number --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  any-listbox --> any-checkbox
  any-listbox --> any-ripple-effect
  any-listbox --> any-input-text
  any-listbox --> any-virtual-scroller
  any-dropdown --> any-overlay
  any-dropdown --> any-listbox
  data-table-basic --> any-data-table
  data-table-columns --> any-data-table
  data-table-density --> any-data-table
  data-table-filter-menu --> any-data-table
  data-table-filter-operators --> any-data-table
  data-table-filtering --> any-data-table
  data-table-footer --> any-data-table
  data-table-loading --> any-data-table
  data-table-pagination --> any-data-table
  data-table-scrollable --> any-data-table
  data-table-select-all --> any-data-table
  data-table-selection --> any-data-table
  data-table-sorting --> any-data-table
  data-table-templates --> any-data-table
  tag-demo --> any-data-table
  style any-data-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
