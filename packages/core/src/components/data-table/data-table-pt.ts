import type { PTOptions, PTSection } from "../../utils/pt";

/**
 * Pass Through options for the data table.
 */
export interface AnyDataTablePassThroughOptions extends PTOptions {
  /** The table host. */
  root?: PTSection;
  /** The horizontal scroll container. */
  container?: PTSection;
  /** The table element. */
  table?: PTSection;
  /** The table head. */
  header?: PTSection;
  /** A header cell. */
  headerCell?: PTSection;
  /** Header content wrapper. */
  headerContent?: PTSection;
  /** Sort icon. */
  sortIcon?: PTSection;
  /** The sort priority number of a column in a multiple sort. */
  sortBadge?: PTSection;
  /** The filter field of a column in the filter row (input, range or summary). */
  filter?: PTSection;
  /** The filter menu button in a header cell. */
  filterMenuButton?: PTSection;
  /** The filter menu panel (match mode, value and Clear/Apply). */
  filterMenu?: PTSection;
  /** The toolbar above the table (holds the column chooser button). */
  toolbar?: PTSection;
  /** The bar of active filter chips (`showFilterChips`). */
  filterChips?: PTSection;
  /** One active filter chip. */
  filterChip?: PTSection;
  /** The "Columns" button that opens the column chooser. */
  columnChooserButton?: PTSection;
  /** The column chooser panel. */
  columnChooser?: PTSection;
  /** The table foot. */
  footer?: PTSection;
  /** A footer cell (footer text and aggregate). */
  footerCell?: PTSection;
  /** The table body. */
  body?: PTSection;
  /** A body row. */
  row?: PTSection;
  /** A body cell. */
  cell?: PTSection;
  /** The expand/collapse button of a row (column with `expander: true`). */
  rowToggler?: PTSection;
  /** The row below an expanded row that holds the `rowExpansion` content. */
  rowExpansion?: PTSection;
  /** The header row of a row group (`groupRowsBy`). */
  rowGroupHeader?: PTSection;
  /** The row after a row group (`groupFooter`). */
  rowGroupFooter?: PTSection;
  /** The drag handle of a row (column with `rowReorder: true`). */
  rowReorderHandle?: PTSection;
  /** A header cell above several columns (column `group`). */
  headerGroup?: PTSection;
  /** The resize handle at the end of a header cell (`resizableColumns`). */
  columnResizer?: PTSection;
  /** The editor wrapper in an edited cell (`editMode`). */
  editor?: PTSection;
  /** The Edit button of a row (column `rowEditor`). */
  rowEditorInit?: PTSection;
  /** The Save button of an edited row. */
  rowEditorSave?: PTSection;
  /** The Cancel button of an edited row. */
  rowEditorCancel?: PTSection;
  /** The selection cell/checkbox of a body row. */
  selection?: PTSection;
  /** The header cell holding the select-all checkbox. */
  selectAll?: PTSection;
  /** Loading state. */
  loading?: PTSection;
  /** Empty state. */
  empty?: PTSection;
  /** The paginator wrapper. */
  paginator?: PTSection;
  /** Mobile stack layout: the column label at the start of a cell. */
  cellLabel?: PTSection;
  /** Mobile stack layout: the bar above the cards with the select-all checkbox. */
  stackHeader?: PTSection;
  /** Mobile stack layout: the toolbar button that opens the sort sheet. */
  sortButton?: PTSection;
  /** Mobile stack layout: the toolbar button that opens the column filter list. */
  filterButton?: PTSection;
  /** Mobile: dimmed layer behind the sort, filter or column sheet. */
  backdrop?: PTSection;
  /** Mobile: the bottom sheet (sorting, filters, one filter, columns). */
  sheet?: PTSection;
  /** Mobile: drag handle of the sheet. */
  sheetHandle?: PTSection;
  /** Mobile: header with the sheet title and the close button. */
  sheetHeader?: PTSection;
  /** Mobile: scrollable content of the sheet. */
  sheetContent?: PTSection;
  /** Mobile: the sheet actions (Apply/Clear, Clear all, Show all). */
  sheetFooter?: PTSection;
}
