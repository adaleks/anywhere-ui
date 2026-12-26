# any-data-table



<!-- Auto Generated Below -->


## Properties

| Property                | Attribute                  | Description                                                                                                                                                                                                                                                                                                                                                                                        | Type                                                     | Default                        |
| ----------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------- | ------------------------------ |
| `aggregateScope`        | `aggregate-scope`          | Rows the footer aggregates are computed from: every row matching the filters (`filtered`) or the rows of the current page (`page`).                                                                                                                                                                                                                                                                | `"filtered" \| "page"`                                   | `"filtered"`                   |
| `anyStyle`              | `any-style`                | Inline style of the component.                                                                                                                                                                                                                                                                                                                                                                     | `any`                                                    | `null`                         |
| `columnOrder`           | --                         | Column keys in display order; columns not listed keep their place after them.                                                                                                                                                                                                                                                                                                                      | `string[]`                                               | `[]`                           |
| `columnResizeMode`      | `column-resize-mode`       | `fit` keeps the table width: a column grows by shrinking its neighbour. `expand` changes only the column, and the table scrolls when it gets wider.                                                                                                                                                                                                                                                | `"expand" \| "fit"`                                      | `"fit"`                        |
| `columnWidths`          | --                         | Column widths in pixels by column key, set when columns are resized.                                                                                                                                                                                                                                                                                                                               | `number \| string`                                       | `{}`                           |
| `columns`               | --                         | Column definitions.                                                                                                                                                                                                                                                                                                                                                                                | `DataTableColumn[]`                                      | `[]`                           |
| `contextMenuSelection`  | `context-menu-selection`   | The row a context menu was opened for; it stays highlighted until cleared.                                                                                                                                                                                                                                                                                                                         | `any`                                                    | `null`                         |
| `csvSeparator`          | `csv-separator`            | Field separator of `exportCSV()`.                                                                                                                                                                                                                                                                                                                                                                  | `string`                                                 | `","`                          |
| `dataKey`               | `data-key`                 | Property used to identify rows for selection. Set it when the row objects can be replaced (e.g. after reloading `value`); without it rows are matched by object identity.                                                                                                                                                                                                                          | `string`                                                 | `null`                         |
| `density`               | `density`                  | Row height and cell padding.                                                                                                                                                                                                                                                                                                                                                                       | `"comfortable" \| "compact" \| "spacious"`               | `"comfortable"`                |
| `deviceMode`            | `device-mode`              | Desktop or mobile presentation: in `mobile` mode the table follows `mobileLayout` (cards or a sideways-scrolling table), its controls are touch-sized and its paginator is the compact mobile one; `desktop` shows the table and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config.                                   | `"auto" \| "desktop" \| "mobile"`                        | `undefined`                    |
| `disabled`              | `disabled`                 | Disables the table: no editing, selection, sorting, filtering, paging or resizing and reordering, from the pointer, the keyboard or the methods.                                                                                                                                                                                                                                                   | `boolean`                                                | `false`                        |
| `editMode`              | `edit-mode`                | Inline editing of the columns with an `editor`. `cell` edits one cell at a time: click it, or press Enter or F2 on a focused cell; Tab saves and moves to the next editable cell. `row` edits every editable cell of a row through the `rowEditor` column's Edit, Save and Cancel buttons. Enter saves, Escape cancels, and a saved row is replaced by an edited copy in `value` (`editComplete`). | `"cell" \| "row"`                                        | `null`                         |
| `emptyFilterMessage`    | `empty-filter-message`     | Message shown when rows exist but none match the filters. Column filters can then be cleared from the empty state.                                                                                                                                                                                                                                                                                 | `string`                                                 | `"No rows match the filters."` |
| `emptyMessage`          | `empty-message`            | Message shown when there are no rows.                                                                                                                                                                                                                                                                                                                                                              | `string`                                                 | `"No records found."`          |
| `expandableRowGroups`   | `expandable-row-groups`    | Lets the group headers collapse and expand their rows.                                                                                                                                                                                                                                                                                                                                             | `boolean`                                                | `false`                        |
| `expandedRowGroups`     | --                         | Expanded group values when `expandableRowGroups` is set; `null` expands every group.                                                                                                                                                                                                                                                                                                               | `any[]`                                                  | `null`                         |
| `expandedRows`          | --                         | Rows whose `rowExpansion` content is shown (matched like the selection).                                                                                                                                                                                                                                                                                                                           | `any[]`                                                  | `[]`                           |
| `exportFilename`        | `export-filename`          | File name of `exportCSV()` (`.csv` is added).                                                                                                                                                                                                                                                                                                                                                      | `string`                                                 | `"data"`                       |
| `externalStyles`        | --                         | External styles adopted into this component's shadow root.                                                                                                                                                                                                                                                                                                                                         | `AnywhereStyle[]`                                        | `null`                         |
| `filterDelay`           | `filter-delay`             | Milliseconds the filter row waits after the last keystroke before it applies a text or numeric filter. Defaults to 300 in `lazy` mode and 0 (immediate) otherwise.                                                                                                                                                                                                                                 | `number`                                                 | `null`                         |
| `filterDisplay`         | `filter-display`           | Where filterable columns are edited: an input row below the header (`row`) or a menu button in each header cell (`menu`). A column can add the menu to the row with `showFilterMenu`.                                                                                                                                                                                                              | `"menu" \| "row"`                                        | `"row"`                        |
| `filters`               | --                         | Column filters by field: `{ value, matchMode }`. Updated by the filter row, the filter menus, `setFilter()` and `clearFilters()`.                                                                                                                                                                                                                                                                  | `{ [x: string]: DataTableFilterMeta; }`                  | `{}`                           |
| `globalFilter`          | `global-filter`            | Global filter applied to the visible columns.                                                                                                                                                                                                                                                                                                                                                      | `string`                                                 | `""`                           |
| `groupFooter`           | --                         | Content of a row after each group, for example a subtotal.                                                                                                                                                                                                                                                                                                                                         | `(group: any, rows: any[]) => any`                       | `null`                         |
| `groupHeader`           | --                         | Content of a group header: defaults to the group value and its row count.                                                                                                                                                                                                                                                                                                                          | `(group: any, rows: any[]) => any`                       | `null`                         |
| `groupRowsBy`           | `group-rows-by`            | Field that groups consecutive rows under a group header row. The rows are sorted by it first.                                                                                                                                                                                                                                                                                                      | `string`                                                 | `null`                         |
| `hiddenColumns`         | --                         | Keys (see `DataTableColumn.key`) of the columns that are not rendered. Updated by the column chooser and `setColumnVisible()`. At least one column always stays visible.                                                                                                                                                                                                                           | `string[]`                                               | `[]`                           |
| `lazy`                  | `lazy`                     | Server-side mode: `value` holds only the current page, the table does not sort, filter or slice it, and every page, sort or filter change emits `lazyLoad` (once after load as well). Set `totalRecords` for the paginator.                                                                                                                                                                        | `boolean`                                                | `false`                        |
| `loading`               | `loading`                  | Loading state: Skeleton rows replace the body and the table is marked `aria-busy`.                                                                                                                                                                                                                                                                                                                 | `boolean`                                                | `false`                        |
| `loadingRows`           | `loading-rows`             | Number of Skeleton rows shown while loading. Defaults to the page size (at most 10) with the paginator, otherwise 5.                                                                                                                                                                                                                                                                               | `number`                                                 | `null`                         |
| `mobileLayout`          | `mobile-layout`            | Mobile: `stack` shows every row as a card of label/value lines (the column headers become the labels; the select-all checkbox moves to a bar above the cards); `scroll` keeps the table, scrolling sideways with its first data column (and the expander or drag handle before it) pinned, unless a column sets `frozen`.                                                                          | `"scroll" \| "stack"`                                    | `"stack"`                      |
| `multiSortMeta`         | --                         | Sorted columns in priority order when `sortMode` is `multiple`.                                                                                                                                                                                                                                                                                                                                    | `DataTableSortMeta[]`                                    | `[]`                           |
| `page`                  | `page`                     | Current page, 1-based.                                                                                                                                                                                                                                                                                                                                                                             | `number`                                                 | `1`                            |
| `paginator`             | `paginator`                | Enables the paginator below the table.                                                                                                                                                                                                                                                                                                                                                             | `boolean`                                                | `false`                        |
| `pt`                    | --                         | Pass Through options for the data table sections.                                                                                                                                                                                                                                                                                                                                                  | `AnyDataTablePassThroughOptions`                         | `null`                         |
| `readonly`              | `readonly`                 | Shows the data without editing: no editor opens from any entry point.                                                                                                                                                                                                                                                                                                                              | `boolean`                                                | `false`                        |
| `reorderableColumns`    | `reorderable-columns`      | Lets the user move columns by dragging their headers, or with Alt+Arrow Left/Right on a focused header. Pinned and control columns stay put.                                                                                                                                                                                                                                                       | `boolean`                                                | `false`                        |
| `resizableColumns`      | `resizable-columns`        | Adds a resizer to each header cell (pointer or Arrow Left/Right on the focused resizer). Widths are kept in `columnWidths`.                                                                                                                                                                                                                                                                        | `boolean`                                                | `false`                        |
| `rowClass`              | --                         | Extra classes of a body row. Rows live in the shadow root, so style the classes through `externalStyles` (or use `rowStyle`).                                                                                                                                                                                                                                                                      | `(row: any, rowIndex: number) => string`                 | `null`                         |
| `rowExpansion`          | --                         | Content below an expanded row: text, a DOM node or, in JSX/TSX, a virtual node. Add a column with `expander: true` for the toggle.                                                                                                                                                                                                                                                                 | `(row: any, rowIndex: number) => any`                    | `null`                         |
| `rowStyle`              | --                         | Inline style of a body row.                                                                                                                                                                                                                                                                                                                                                                        | `(row: any, rowIndex: number) => Record<string, string>` | `null`                         |
| `rows`                  | `rows`                     | Rows per page when pagination is enabled.                                                                                                                                                                                                                                                                                                                                                          | `number`                                                 | `10`                           |
| `scrollViewportHeight`  | `scroll-viewport-height`   | Max height of the scroll container when scrollable is enabled.                                                                                                                                                                                                                                                                                                                                     | `string`                                                 | `"20rem"`                      |
| `scrollable`            | `scrollable`               | Enables a fixed-height scroll container with a sticky header.                                                                                                                                                                                                                                                                                                                                      | `boolean`                                                | `false`                        |
| `selectAllScope`        | `select-all-scope`         | Rows toggled by the select-all checkbox and `selectAll()`: every row that matches the current filters (`filtered`) or only the rows of the current page (`page`).                                                                                                                                                                                                                                  | `"filtered" \| "page"`                                   | `"filtered"`                   |
| `selection`             | --                         | Selected rows, or `{ row, field }` cells when `selectionMode` is `cell`.                                                                                                                                                                                                                                                                                                                           | `any[]`                                                  | `[]`                           |
| `selectionMode`         | `selection-mode`           | Row selection (`single` or `multiple`, where Shift+click selects a range) or `cell` selection, which also moves the keyboard focus cell by cell (arrow keys, Home/End, Ctrl+Home/End; Ctrl+click toggles a cell, Shift+click or Shift+arrow selects a block).                                                                                                                                      | `"cell" \| "multiple" \| "single"`                       | `null`                         |
| `showColumnChooser`     | `show-column-chooser`      | Shows a "Columns" button above the table to show and hide columns.                                                                                                                                                                                                                                                                                                                                 | `boolean`                                                | `false`                        |
| `showCurrentPageReport` | `show-current-page-report` | Shows the current page report in the paginator.                                                                                                                                                                                                                                                                                                                                                    | `boolean`                                                | `false`                        |
| `showFilterChips`       | `show-filter-chips`        | Shows the active column filters as removable chips above the table, with "Clear all".                                                                                                                                                                                                                                                                                                              | `boolean`                                                | `false`                        |
| `showSelectAll`         | `show-select-all`          | Shows the select-all checkbox in the header when `selectionMode` is `multiple`.                                                                                                                                                                                                                                                                                                                    | `boolean`                                                | `true`                         |
| `sortField`             | `sort-field`               | Field used for sorting.                                                                                                                                                                                                                                                                                                                                                                            | `string`                                                 | `null`                         |
| `sortMode`              | `sort-mode`                | `single` sorts by one column (`sortField`/`sortOrder`). `multiple` sorts by every column in `multiSortMeta`: a click sorts by that column alone, Ctrl/Meta+click adds it, flips it, then removes it.                                                                                                                                                                                               | `"multiple" \| "single"`                                 | `"single"`                     |
| `sortOrder`             | `sort-order`               | Sort direction: 1 ascending, -1 descending.                                                                                                                                                                                                                                                                                                                                                        | `-1 \| 1`                                                | `1`                            |
| `stateKey`              | `state-key`                | Saves page, rows, sorting, filters, the global filter and hidden columns under this key in `stateStorage` and restores them on load.                                                                                                                                                                                                                                                               | `string`                                                 | `null`                         |
| `stateStorage`          | `state-storage`            | Where `stateKey` keeps the state: `localStorage` or `sessionStorage`.                                                                                                                                                                                                                                                                                                                              | `"local" \| "session"`                                   | `"local"`                      |
| `stripedRows`           | `striped-rows`             | Alternates the background of the body rows.                                                                                                                                                                                                                                                                                                                                                        | `boolean`                                                | `false`                        |
| `styleClass`            | `style-class`              | Style class of the component.                                                                                                                                                                                                                                                                                                                                                                      | `string`                                                 | `null`                         |
| `totalRecords`          | `total-records`            | Total number of rows on the server in `lazy` mode. Defaults to `value.length`.                                                                                                                                                                                                                                                                                                                     | `number`                                                 | `null`                         |
| `unstyled`              | `unstyled`                 | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                                                                                                                                                            | `boolean`                                                | `undefined`                    |
| `value`                 | --                         | Rows to render. Row reordering replaces it with the reordered array.                                                                                                                                                                                                                                                                                                                               | `any[]`                                                  | `[]`                           |
| `virtualRowHeight`      | `virtual-row-height`       | Height of a row in pixels with `virtualScroll`. Measured from the first row when not set.                                                                                                                                                                                                                                                                                                          | `number`                                                 | `null`                         |
| `virtualScroll`         | `virtual-scroll`           | Renders only the rows in view (and a few around them) in a scroll container of `scrollViewportHeight`, for large data sets. Every row has the same height and keeps its text on one line; the paginator is not used. With `lazy`, rows load in blocks of `rows` as they scroll into view (set `totalRecords`). Row groups and row expansion render without virtualization.                         | `boolean`                                                | `false`                        |


## Events

| Event                    | Description                                                                                                                                                                           | Type                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `aOnColumnReorder`       | Emitted after a column was moved by dragging its header or with the keyboard.                                                                                                         | `CustomEvent<DataTableColumnReorderEvent>`                                       |
| `aOnColumnResize`        | Emitted when a column resize ends (pointer released, or each key press).                                                                                                              | `CustomEvent<DataTableColumnResizeEvent>`                                        |
| `aOnEditCancel`          | An edit was cancelled (Escape, the Cancel button or `cancelEdit()`).                                                                                                                  | `CustomEvent<DataTableEditEvent>`                                                |
| `aOnEditComplete`        | A valid edit is saved: `newRow` replaces the row in `value`. Call `preventDefault()` to reject it; the editor then stays open.                                                        | `CustomEvent<DataTableEditCompleteEvent>`                                        |
| `aOnEditInit`            | A cell or row editor opened (`editMode`).                                                                                                                                             | `CustomEvent<DataTableEditEvent>`                                                |
| `aOnLazyLoad`            | `lazy` mode: emitted after load and whenever the page, rows, sorting or filters change. Load the requested page into `value` and set `totalRecords`.                                  | `CustomEvent<DataTableLazyLoadEvent>`                                            |
| `aOnRowClick`            | Emitted when a body row is clicked (not on a button, link or input inside it).                                                                                                        | `CustomEvent<DataTableRowEvent>`                                                 |
| `aOnRowContextMenu`      | Emitted on a right-click or the context menu key on a row. Call `originalEvent.preventDefault()` and open a menu at `x`/`y`.                                                          | `CustomEvent<DataTableRowContextMenuEvent>`                                      |
| `aOnRowDblClick`         | Emitted when a body row is double-clicked.                                                                                                                                            | `CustomEvent<DataTableRowEvent>`                                                 |
| `aOnRowGroupToggle`      | Emitted when a row group is expanded or collapsed.                                                                                                                                    | `CustomEvent<DataTableRowGroupToggleEvent>`                                      |
| `aOnRowReorder`          | Emitted after a row was moved with its drag handle or the keyboard.                                                                                                                   | `CustomEvent<DataTableRowReorderEvent>`                                          |
| `aOnRowToggle`           | Emitted when a row is expanded or collapsed.                                                                                                                                          | `CustomEvent<DataTableRowToggleEvent>`                                           |
| `aOnSelectionClear`      | Emitted when the selection is cleared through `clearSelection()`.                                                                                                                     | `CustomEvent<DataTableSelectionClearEvent>`                                      |
| `aOnStateRestore`        | Emitted after load when `stateKey` restored a saved state, so the page can sync its own controls (for example a global search input).                                                 | `CustomEvent<DataTableState>`                                                    |
| `cellSelectionChange`    | Emitted when the cell selection changes (`selectionMode="cell"`).                                                                                                                     | `CustomEvent<DataTableCellSelectionEvent>`                                       |
| `columnReorder`          | <span style="color:red">**[DEPRECATED]**</span> Use `aOnColumnReorder`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnColumnReorder`, emitted with it until 1.0.0.   | `CustomEvent<DataTableColumnReorderEvent>`                                       |
| `columnResize`           | <span style="color:red">**[DEPRECATED]**</span> Use `aOnColumnResize`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnColumnResize`, emitted with it until 1.0.0.     | `CustomEvent<DataTableColumnResizeEvent>`                                        |
| `columnVisibilityChange` | Emitted when the column chooser or `setColumnVisible()` shows or hides a column.                                                                                                      | `CustomEvent<DataTableColumnVisibilityEvent>`                                    |
| `editCancel`             | <span style="color:red">**[DEPRECATED]**</span> Use `aOnEditCancel`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnEditCancel`, emitted with it until 1.0.0.         | `CustomEvent<DataTableEditEvent>`                                                |
| `editComplete`           | <span style="color:red">**[DEPRECATED]**</span> Use `aOnEditComplete`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnEditComplete`, emitted with it until 1.0.0.     | `CustomEvent<DataTableEditCompleteEvent>`                                        |
| `editInit`               | <span style="color:red">**[DEPRECATED]**</span> Use `aOnEditInit`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnEditInit`, emitted with it until 1.0.0.             | `CustomEvent<DataTableEditEvent>`                                                |
| `filterChange`           | Emitted when a column filter changes from the filter row, a filter menu, `setFilter()` or `clearFilters()`.                                                                           | `CustomEvent<DataTableFilterEvent>`                                              |
| `lazyLoad`               | <span style="color:red">**[DEPRECATED]**</span> Use `aOnLazyLoad`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnLazyLoad`, emitted with it until 1.0.0.             | `CustomEvent<DataTableLazyLoadEvent>`                                            |
| `pageChange`             | Emitted when the page changes.                                                                                                                                                        | `CustomEvent<{ page: number; rows: number; first: number; pageCount: number; }>` |
| `rowClick`               | <span style="color:red">**[DEPRECATED]**</span> Use `aOnRowClick`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnRowClick`, emitted with it until 1.0.0.             | `CustomEvent<DataTableRowEvent>`                                                 |
| `rowContextMenu`         | <span style="color:red">**[DEPRECATED]**</span> Use `aOnRowContextMenu`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnRowContextMenu`, emitted with it until 1.0.0. | `CustomEvent<DataTableRowContextMenuEvent>`                                      |
| `rowDblClick`            | <span style="color:red">**[DEPRECATED]**</span> Use `aOnRowDblClick`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnRowDblClick`, emitted with it until 1.0.0.       | `CustomEvent<DataTableRowEvent>`                                                 |
| `rowGroupToggle`         | <span style="color:red">**[DEPRECATED]**</span> Use `aOnRowGroupToggle`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnRowGroupToggle`, emitted with it until 1.0.0. | `CustomEvent<DataTableRowGroupToggleEvent>`                                      |
| `rowReorder`             | <span style="color:red">**[DEPRECATED]**</span> Use `aOnRowReorder`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnRowReorder`, emitted with it until 1.0.0.         | `CustomEvent<DataTableRowReorderEvent>`                                          |
| `rowSelectionChange`     | Emitted when row selection changes: a row toggle, the select-all checkbox, `selectAll()` or `clearSelection()`. `type` tells them apart.                                              | `CustomEvent<DataTableSelectionEvent>`                                           |
| `rowToggle`              | <span style="color:red">**[DEPRECATED]**</span> Use `aOnRowToggle`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnRowToggle`, emitted with it until 1.0.0.           | `CustomEvent<DataTableRowToggleEvent>`                                           |
| `sortChange`             | Emitted when sorting changes.                                                                                                                                                         | `CustomEvent<DataTableSortEvent>`                                                |
| `stateRestore`           | <span style="color:red">**[DEPRECATED]**</span> Use `aOnStateRestore`; this name is removed in 1.0.0.<br/><br/>Deprecated name of `aOnStateRestore`, emitted with it until 1.0.0.     | `CustomEvent<DataTableState>`                                                    |
| `virtualRangeChange`     | Virtual scrolling rendered another range of rows (`virtualScroll`).                                                                                                                   | `CustomEvent<DataTableVirtualRangeEvent>`                                        |


## Methods

### `cancelEdit() => Promise<void>`

Closes the open editor without saving and emits `editCancel`.

#### Returns

Type: `Promise<void>`



### `clearFilters() => Promise<void>`

Clears every column filter and emits `filterChange`. The global filter is kept.

#### Returns

Type: `Promise<void>`



### `clearSelection() => Promise<void>`

Clears the selection and emits `rowSelectionChange` (`type: "clear"`) and
`aOnSelectionClear`. Does nothing when nothing is selected.

#### Returns

Type: `Promise<void>`



### `clearState() => Promise<void>`

Removes the state saved under `stateKey`. The current state is kept.

#### Returns

Type: `Promise<void>`



### `exportCSV(options?: DataTableExportOptions) => Promise<string>`

Exports the rows as CSV: the visible columns in their order (without
selection, expander, handle and row editor columns, and columns with
`exportable: false`), every filtered and sorted row (the loaded rows in
`lazy` mode), or only the selected ones. Saves `<exportFilename>.csv`
unless `download` is `false`, and resolves to the CSV text.

#### Parameters

| Name      | Type                     | Description |
| --------- | ------------------------ | ----------- |
| `options` | `DataTableExportOptions` |             |

#### Returns

Type: `Promise<string>`



### `getState() => Promise<DataTableState>`

Returns the current page, rows, sorting, filters, hidden columns, column
widths and column order.

#### Returns

Type: `Promise<DataTableState>`



### `print() => Promise<void>`

Prints the table on its own: every filtered and sorted row (the loaded
rows in `lazy` mode) without the paginator, toolbar and filter row, and
without the rest of the page. Resolves when the print dialog has opened.

#### Returns

Type: `Promise<void>`



### `reload() => Promise<void>`

`lazy` mode: emits `lazyLoad` again for the current page, sorting and
filters, for example after the data changed on the server or when the
listener was attached after the first request.

#### Returns

Type: `Promise<void>`



### `saveEdit() => Promise<boolean>`

Saves the open editor and emits `editComplete`. Resolves `false` when a
value is invalid or the event was prevented (the editor stays open).

#### Returns

Type: `Promise<boolean>`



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

| Name        | Type                                                                                                                                                                    | Description |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `field`     | `string`                                                                                                                                                                |             |
| `value`     | `any`                                                                                                                                                                   |             |
| `matchMode` | `"contains" \| "equals" \| "startsWith" \| "endsWith" \| "gt" \| "gte" \| "lt" \| "lte" \| "in" \| "between" \| "dateIs" \| "dateIsNot" \| "dateBefore" \| "dateAfter"` |             |

#### Returns

Type: `Promise<void>`



### `startEdit(row: any, field?: string) => Promise<boolean>`

Opens the editor of a row (`editMode="row"`) or of one of its cells
(`editMode="cell"`, `field` required). An open editor is saved first.
Resolves `false` when editing is off or blocked (`readonly`, `disabled`,
column `editable`), or when the open editor is invalid.

#### Parameters

| Name    | Type     | Description |
| ------- | -------- | ----------- |
| `row`   | `any`    |             |
| `field` | `string` |             |

#### Returns

Type: `Promise<boolean>`




## Slots

| Slot        | Description                                                                                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `"empty"`   | Custom empty state shown in place of the icon and `emptyMessage` when there are no rows. When rows exist but the filters hide them all, `emptyFilterMessage` is shown instead. |
| `"toolbar"` | Content at the start of the toolbar above the table, next to the column chooser button.                                                                                        |


## Shadow Parts

| Part                    | Description                                                                |
| ----------------------- | -------------------------------------------------------------------------- |
| `"body"`                | Table body.                                                                |
| `"cell"`                | Body cell.                                                                 |
| `"cellLabel"`           | Mobile stack layout: the column label at the start of a cell.              |
| `"columnChooser"`       | Column chooser panel.                                                      |
| `"columnChooserButton"` | Columns button.                                                            |
| `"columnResizer"`       | The resize handle at the end of a header cell (`resizableColumns`).        |
| `"container"`           | Horizontal scroll container.                                               |
| `"editor"`              | The editor in an edited cell (`editMode`, column `editor`).                |
| `"empty"`               | Empty state.                                                               |
| `"filter"`              | Filter row field of a column.                                              |
| `"filterButton"`        | Toolbar button that opens the column filter list (mobile stack layout).    |
| `"filterChip"`          | One active filter chip.                                                    |
| `"filterChips"`         | The bar of active filter chips (`showFilterChips`).                        |
| `"filterMenu"`          | Filter menu panel.                                                         |
| `"filterMenuButton"`    | Header filter menu button.                                                 |
| `"footer"`              | Table foot.                                                                |
| `"footerCell"`          | Footer cell with aggregate.                                                |
| `"header"`              | Table head.                                                                |
| `"headerCell"`          | Header cell.                                                               |
| `"headerContent"`       | Header content.                                                            |
| `"headerGroup"`         | A header cell above several columns (column `group`).                      |
| `"loading"`             | Skeleton row while loading.                                                |
| `"paginator"`           | Paginator wrapper.                                                         |
| `"root"`                | Table host.                                                                |
| `"row"`                 | Body row.                                                                  |
| `"rowEditorCancel"`     | The Cancel button of an edited row.                                        |
| `"rowEditorInit"`       | The Edit button of a row (column `rowEditor`).                             |
| `"rowEditorSave"`       | The Save button of an edited row.                                          |
| `"rowExpansion"`        | The row below an expanded row that holds the `rowExpansion` content.       |
| `"rowGroupFooter"`      | The row after a row group (`groupFooter`).                                 |
| `"rowGroupHeader"`      | The header row of a row group (`groupRowsBy`).                             |
| `"rowReorderHandle"`    | The drag handle of a row (column with `rowReorder: true`).                 |
| `"rowToggler"`          | The expand/collapse button of a row (column with `expander: true`).        |
| `"selectAll"`           | Select-all header cell.                                                    |
| `"selection"`           | Row selection cell.                                                        |
| `"sortBadge"`           | The sort priority number of a column in a multiple sort.                   |
| `"sortButton"`          | Toolbar button that opens the sort sheet (mobile stack layout).            |
| `"sortIcon"`            | Sort indicator.                                                            |
| `"stackHeader"`         | Mobile stack layout: the bar above the cards with the select-all checkbox. |
| `"table"`               | Table element.                                                             |
| `"toolbar"`             | Toolbar above the table.                                                   |


## Dependencies

### Depends on

- [any-input-number](../input-number)
- [any-input-text](../input-text)
- [any-date-picker](../date-picker)
- [any-listbox](../listbox)
- [any-button](../button)
- [any-dropdown](../dropdown)
- [any-chip](../chip)
- [any-overlay](../overlay)
- [any-checkbox](../checkbox)
- [any-skeleton](../skeleton)
- [any-paginator](../paginator)

### Graph
```mermaid
graph TD;
  any-data-table --> any-input-number
  any-data-table --> any-input-text
  any-data-table --> any-date-picker
  any-data-table --> any-listbox
  any-data-table --> any-button
  any-data-table --> any-dropdown
  any-data-table --> any-chip
  any-data-table --> any-overlay
  any-data-table --> any-checkbox
  any-data-table --> any-skeleton
  any-data-table --> any-paginator
  any-input-number --> any-input-text
  any-input-number --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  any-date-picker --> any-button
  any-date-picker --> any-overlay
  any-listbox --> any-checkbox
  any-listbox --> any-ripple-effect
  any-listbox --> any-input-text
  any-listbox --> any-virtual-scroller
  any-dropdown --> any-overlay
  any-dropdown --> any-listbox
  any-paginator --> any-overlay
  any-paginator --> any-listbox
  style any-data-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
