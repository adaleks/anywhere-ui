# any-tree-table



<!-- Auto Generated Below -->


## Overview

TreeTable shows hierarchical data in columns: rows expand and collapse,
children can load when a row first expands, and rows can be selected one at
a time, several at a time or with checkboxes, where a parent shows a partial
state while only some of its children are checked. Sorting orders the
siblings at every level and filtering keeps the ancestors of every match, so
the hierarchy stays intact. It is a `treegrid`: the arrow keys move between
rows and expand or collapse them.

In mobile mode (`deviceMode`) the rows, toggles and checkboxes are
touch-sized, the indentation is compact so deep levels still fit a 320px
screen, the table scrolls sideways when its columns do not fit, and a
pressed row gets feedback instead of a hover state.

## Properties

| Property             | Attribute              | Description                                                                                                                                                                                                                                                     | Type                                    | Default                        |
| -------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------ |
| `anyStyle`           | `any-style`            | Inline style of the host.                                                                                                                                                                                                                                       | `any`                                   | `null`                         |
| `columns`            | `columns`              | The columns, in order.                                                                                                                                                                                                                                          | `TreeTableColumn[]`                     | `[]`                           |
| `deviceMode`         | `device-mode`          | Presentation: `mobile` uses touch-sized rows, toggles and checkboxes with a compact indentation, `desktop` the compact rows and `auto` follows the viewport and touch input. Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config. | `"auto" \| "desktop" \| "mobile"`       | `undefined`                    |
| `disabled`           | `disabled`             | Disables the whole table: nothing expands, collapses, sorts, filters or gets selected.                                                                                                                                                                          | `boolean`                               | `false`                        |
| `emptyFilterMessage` | `empty-filter-message` | Message shown when no row matches the filters.                                                                                                                                                                                                                  | `string`                                | `"No matching records found."` |
| `emptyMessage`       | `empty-message`        | Message shown when there are no rows.                                                                                                                                                                                                                           | `string`                                | `"No records found."`          |
| `expandedKeys`       | `expanded-keys`        | Keys of the expanded nodes.                                                                                                                                                                                                                                     | `TreeTableKey[]`                        | `[]`                           |
| `externalStyles`     | --                     | External styles adopted into this component's shadow root.                                                                                                                                                                                                      | `AnywhereStyle[]`                       | `null`                         |
| `filterMode`         | `filter-mode`          | How filtering treats the children of a match: `lenient` shows every descendant of a matching row, `strict` filters the descendants too. The ancestors of a match always show, and expand.                                                                       | `"lenient" \| "strict"`                 | `"lenient"`                    |
| `filters`            | `filters`              | Column filters by field (the DataTable filter model): `{ name: { value: "src", matchMode: "contains" } }`. The filter row edits them.                                                                                                                           | `{ [x: string]: DataTableFilterMeta; }` | `{}`                           |
| `globalFilter`       | `global-filter`        | Text searched in every column with a `field`; matching rows keep their ancestors.                                                                                                                                                                               | `string`                                | `""`                           |
| `loading`            | `loading`              | Shows the loading mask over the table and marks it `aria-busy`.                                                                                                                                                                                                 | `boolean`                               | `false`                        |
| `pt`                 | --                     | Pass Through options for the tree table sections.                                                                                                                                                                                                               | `AnyTreeTablePassThroughOptions`        | `null`                         |
| `selectedKeys`       | `selected-keys`        | Keys of the selected nodes (with `checkbox`, every checked node, parents included).                                                                                                                                                                             | `TreeTableKey[]`                        | `[]`                           |
| `selectionMode`      | `selection-mode`       | Selection: one row (`single`), several rows (`multiple`, a click toggles a row) or `checkbox`, where checking a row checks its children and a parent is checked once all of its children are; none when unset.                                                  | `"checkbox" \| "multiple" \| "single"`  | `null`                         |
| `sortField`          | `sort-field`           | Field of the sorted column; the rows keep their order when unset.                                                                                                                                                                                               | `string`                                | `null`                         |
| `sortOrder`          | `sort-order`           | Direction of the sort: `1` ascending, `-1` descending.                                                                                                                                                                                                          | `-1 \| 1`                               | `1`                            |
| `styleClass`         | `style-class`          | Style class of the host.                                                                                                                                                                                                                                        | `string`                                | `null`                         |
| `unstyled`           | `unstyled`             | Removes the default styles. Falls back to the global `unstyled` config.                                                                                                                                                                                         | `boolean`                               | `undefined`                    |
| `value`              | `value`                | The top-level nodes; a node's `children` are shown while it is expanded.                                                                                                                                                                                        | `TreeTableNode[]`                       | `[]`                           |


## Events

| Event                | Description                                                                            | Type                                   |
| -------------------- | -------------------------------------------------------------------------------------- | -------------------------------------- |
| `aOnNodeToggle`      | Emitted when a row expands or collapses; a `leaf: false` node loads its children here. | `CustomEvent<TreeTableToggleEvent>`    |
| `filterChange`       | Emitted when a filter of the filter row changes.                                       | `CustomEvent<TreeTableFilterEvent>`    |
| `selectedKeysChange` | Emitted with the selected keys after the selection changes.                            | `CustomEvent<TreeTableSelectionEvent>` |
| `sortChange`         | Emitted when a column header changes the sort.                                         | `CustomEvent<TreeTableSortEvent>`      |


## Methods

### `collapseAll() => Promise<void>`

Collapses every node.

#### Returns

Type: `Promise<void>`



### `expandAll() => Promise<void>`

Expands every loaded node that has children. Lazy nodes (`leaf: false`) stay collapsed.

#### Returns

Type: `Promise<void>`




## Shadow Parts

| Part            | Description                                         |
| --------------- | --------------------------------------------------- |
| `"body"`        | The table body.                                     |
| `"cell"`        | A body cell.                                        |
| `"container"`   | The scroll container around the table.              |
| `"empty"`       | The row shown when there are no rows to show.       |
| `"filter"`      | A filter input of the filter row.                   |
| `"header"`      | The table head (column headers and the filter row). |
| `"headerCell"`  | A column header cell.                               |
| `"loading"`     | The loading mask over the table (`loading`).        |
| `"root"`        | The host element.                                   |
| `"row"`         | A row (one node).                                   |
| `"rowCheckbox"` | The checkbox of a row (`selectionMode="checkbox"`). |
| `"rowSelected"` | A selected row (together with `row`).               |
| `"rowToggler"`  | The expand/collapse button of a parent row.         |
| `"sortButton"`  | The button of a sortable column header.             |
| `"sortIcon"`    | The sort arrows of a sortable column header.        |
| `"table"`       | The `<table role="treegrid">`.                      |


## CSS Custom Properties

| Name                              | Description                   |
| --------------------------------- | ----------------------------- |
| `--any-tree-table-cell-padding-x` | Horizontal padding of a cell. |
| `--any-tree-table-cell-padding-y` | Vertical padding of a cell.   |
| `--any-tree-table-indent`         | Indentation per level.        |


## Dependencies

### Depends on

- [any-input-number](../input-number)
- [any-input-text](../input-text)
- [any-checkbox](../checkbox)

### Graph
```mermaid
graph TD;
  any-tree-table --> any-input-number
  any-tree-table --> any-input-text
  any-tree-table --> any-checkbox
  any-input-number --> any-input-text
  any-input-number --> any-button
  any-button --> any-badge
  any-button --> any-ripple-effect
  style any-tree-table fill:#f9f,stroke:#333,stroke-width:4px
```

----------------------------------------------

*Built with love by **AdaleksTech!***
