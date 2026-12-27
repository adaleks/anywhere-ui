import { directChild } from "../../utils/helpers";
import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { OverlayController } from "../../utils/overlay";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyDataTablePassThroughOptions } from "./data-table-pt";
import { AGGREGATE_LABELS, computeAggregate, formatAggregate } from "./data-table-aggregate";
import type { DataTableAggregate } from "./data-table-aggregate";
import { csvField, downloadCsv, markPrint, unmarkPrint } from "./data-table-export";

/** The sheet sections of `any-overlay` the table forwards (mobile sort, filter and column sheets). */
/** The "No sorting" choice of the mobile sort sheet (listbox values are `field:order`). */
const NO_SORT = "__none";

const SHEET_SECTIONS = ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent", "sheetFooter"];
import {
  FILTER_MATCH_MODE_LABELS,
  defaultMatchMode,
  describeFilter,
  isFilterActive,
  matchModesFor,
  matchesFilter,
} from "./data-table-filter";
import type {
  DataTableFilterEvent,
  DataTableFilterMatchMode,
  DataTableFilterMeta,
  DataTableFilterOption,
  DataTableFilterType,
  DataTableFilters,
} from "./data-table-filter";
import { containComponentEvents, emitRenamed } from "../../utils/events";

export interface DataTableColumn {
  field?: string;
  /** Header text. Expander and drag-handle columns may leave it out. */
  header?: string;
  sortable?: boolean;
  /** Makes the column filterable (filter row input and/or filter menu). */
  filter?: boolean;
  /** How the filter value is edited and compared. Default `text`. */
  filterType?: DataTableFilterType;
  /** Initial operator. Default `contains` for text and `equals` for numeric columns. */
  filterMatchMode?: DataTableFilterMatchMode;
  /** Operators offered in the filter menu. Defaults depend on `filterType`. */
  filterMatchModes?: DataTableFilterMatchMode[];
  /** Options for the `in` operator; adds it to the default operators. */
  filterOptions?: DataTableFilterOption[];
  /** Placeholder of the filter input. */
  filterPlaceholder?: string;
  /** Shows the filter menu button in the header even when `filterDisplay` is `row`. */
  showFilterMenu?: boolean;
  /**
   * Stable id of the column for `hiddenColumns` and the column chooser.
   * Defaults to `field`, then `header`.
   */
  key?: string;
  /** Whether the column chooser lists the column so it can be hidden. Default `true`. */
  hideable?: boolean;
  /** Footer text, or the label shown before the aggregate. */
  footer?: string;
  /**
   * Footer aggregate over the rows in `aggregateScope`: `count`, `sum`,
   * `average`, `min`, `max` or a function `(rows, field) => value`.
   */
  aggregate?: DataTableAggregate;
  /** Formats the aggregate value. Defaults to locale number formatting. */
  aggregateFormat?: (value: any, column: DataTableColumn) => string;
  /**
   * Custom comparator for sorting this column: receives the two cell values
   * and their rows and returns a negative, zero or positive number for
   * ascending order. Empty values are always sorted last.
   */
  sortCompare?: (left: any, right: any, rowA: any, rowB: any) => number;
  width?: string;
  /**
   * Smallest width in pixels: kept when the table is narrower than its columns
   * (it scrolls instead) and when resizing. Default 48 for resizing.
   */
  minWidth?: number;
  /** Largest width in pixels when resizing. */
  maxWidth?: number;
  /** Whether the column can be resized when `resizableColumns` is set. Default `true`. */
  resizable?: boolean;
  /** Whether the column can be moved when `reorderableColumns` is set. Default `true`. */
  reorderable?: boolean;
  /**
   * Keeps the column in view while the table scrolls horizontally: `start`
   * (or `true`) pins it to the left edge, `end` to the right edge. Pinned
   * columns move to that edge of the table.
   */
  frozen?: boolean | "start" | "end";
  /**
   * Header group(s) above the column header: consecutive columns with the
   * same group share one header cell. An array nests groups, outermost first.
   */
  group?: string | string[];
  align?: "left" | "center" | "right";
  /**
   * Custom cell content: text, a DOM node (for example an `any-tag` created
   * with `document.createElement`) or, in JSX/TSX, a virtual node.
   */
  body?: (row: any, column: DataTableColumn) => any;
  /**
   * Renders a toggle that expands the row's `rowExpansion` content below it.
   * The column needs no `field`.
   */
  expander?: boolean;
  /**
   * Renders a drag handle that reorders the rows in `value` (pointer, or
   * Arrow Up/Down on the focused handle). The column needs no `field`.
   */
  rowReorder?: boolean;
  /**
   * Renders the Edit button of a row, and Save and Cancel while the row is
   * edited (`editMode="row"`). The column needs no `field`.
   */
  rowEditor?: boolean;
  /**
   * Makes the column's cells editable when `editMode` is set: a built-in
   * editor (`text`, `number`, `dropdown`, `date`, `checkbox`) or a function
   * that returns custom editor content (text, a DOM node or, in JSX/TSX, a
   * virtual node) from a `DataTableEditorContext`. Needs `field`.
   */
  editor?: DataTableEditorType | ((context: DataTableEditorContext) => any);
  /**
   * Properties set on the built-in editor element, for example `options` of
   * the `dropdown` editor, `mode`/`currency` of `number` or `dateFormat` of `date`.
   */
  editorProps?: Record<string, any>;
  /** Whether a row's cell in this column can be edited. Default: every row. */
  editable?: (row: any) => boolean;
  /** Blocks saving an empty value ("Header is required"). */
  required?: boolean;
  /**
   * Validates an edited value: return an error message to block saving (it
   * is shown under the editor and announced), or nothing when the value is valid.
   */
  validator?: (value: any, row: any, column: DataTableColumn) => string | null | undefined | void;
  /** `false` leaves the column out of `exportCSV()`. Control columns are never exported. */
  exportable?: boolean;
  /** Header of the column in the exported file. Defaults to `header`, then `field`. */
  exportHeader?: string;
  /**
   * Text of a cell in the exported file, from the cell value. Defaults to the
   * value itself (dates as `YYYY-MM-DD`, arrays joined with `; `).
   */
  exportFormatter?: (value: any, row: any, column: DataTableColumn) => any;
}

export interface DataTableRowEvent {
  row: any;
  /** Index of the row among the rendered rows of the page. */
  rowIndex: number;
  originalEvent: Event;
}

export interface DataTableRowContextMenuEvent extends DataTableRowEvent {
  /**
   * Where to open a menu: the pointer, or the row's bottom-left corner when
   * the menu was opened from the keyboard. Pass to `any-contextmenu`'s `openAt()`.
   */
  x: number;
  y: number;
}

/** A selected cell (`selectionMode="cell"`): the row and the column key. */
export interface DataTableCellSelection {
  row: any;
  field: string;
}

export interface DataTableCellSelectionEvent {
  /** Every selected cell after the change. */
  selection: DataTableCellSelection[];
  /** The cell that was clicked or activated. */
  cell: DataTableCellSelection;
  /** Whether that cell is now selected. */
  selected: boolean;
  originalEvent?: Event;
}

export interface DataTableRowToggleEvent {
  row: any;
  expanded: boolean;
  /** Every expanded row after the change. */
  expandedRows: any[];
  originalEvent?: Event;
}

export interface DataTableRowGroupToggleEvent {
  /** The `groupRowsBy` value of the group. */
  group: any;
  expanded: boolean;
  /** Every expanded group value after the change. */
  expandedRowGroups: any[];
  originalEvent?: Event;
}

export interface DataTableRowReorderEvent {
  row: any;
  /** Index in `value` before the move. */
  dragIndex: number;
  /** Index in `value` after the move. */
  dropIndex: number;
  /** The reordered rows (also set as `value`). */
  value: any[];
  originalEvent?: Event;
}

/** A built-in cell editor (column `editor`). */
export type DataTableEditorType = "text" | "number" | "dropdown" | "date" | "checkbox";

/** What a custom editor function (column `editor`) receives. */
export interface DataTableEditorContext {
  row: any;
  /** Index of the row among the rendered rows of the page. */
  rowIndex: number;
  column: DataTableColumn;
  field: string;
  /** The edited value (not saved yet). */
  value: any;
  /** The validation error of the value, or `null`. */
  error: string | null;
  /** Updates the edited value. */
  setValue: (value: any) => void;
  /** Saves the edit: the cell, or the whole row in row mode. */
  save: () => void;
  /** Cancels the edit. */
  cancel: () => void;
}

export interface DataTableEditEvent {
  /** The `editMode`: `cell` or `row`. */
  mode: "cell" | "row";
  /** The row as it was before the edit. */
  row: any;
  /** Index of the row among the rendered rows of the page. */
  rowIndex: number;
  /** The edited column's field (cell mode). */
  field?: string;
  originalEvent?: Event;
}

export interface DataTableEditCompleteEvent extends DataTableEditEvent {
  /** The edited copy of the row (`row` itself when nothing changed). */
  newRow: any;
  /** The changed fields and their new values. */
  changes: Record<string, any>;
  /** The rows after the edit (set as `value` unless the event is prevented). */
  value: any[];
}

/** Options of `exportCSV()`. */
export interface DataTableExportOptions {
  /**
   * Only the selected rows (with `selectionMode="cell"`, the rows that hold a
   * selected cell).
   */
  selectionOnly?: boolean;
  /** File name, `.csv` is added. Defaults to `exportFilename`. */
  filename?: string;
  /** Field separator. Defaults to `csvSeparator`. */
  separator?: string;
  /** Saves the file. Default `true`; with `false` the method only returns the text. */
  download?: boolean;
}

/** Detail of `virtualRangeChange`: the rows virtual scrolling renders. */
export interface DataTableVirtualRangeEvent {
  /** Index of the first rendered row (0-based). */
  first: number;
  /** Index after the last rendered row. */
  last: number;
  /** Number of rows the scroll height stands for. */
  total: number;
}

/** Rows rendered before virtual scrolling has measured the viewport. */
const VIRTUAL_INITIAL_ROWS = 30;
/** Rows rendered above and below the viewport. */
const VIRTUAL_OVERSCAN = 6;
/** Row height used until the first row has been measured. */
const VIRTUAL_DEFAULT_ROW_HEIGHT = 40;

/** Equal values for the editor: dates by time, objects by content. */
function sameEditValue(a: any, b: any): boolean {
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (a === b) return true;
  if (a && b && typeof a === "object" && typeof b === "object") {
    return JSON.stringify(a) === JSON.stringify(b);
  }
  return false;
}

let dataTableIds = 0;

export interface DataTableSortMeta {
  field: string;
  order: 1 | -1;
}

export interface DataTableSortEvent {
  /**
   * The column whose header was activated; `null` when the mobile sort sheet
   * removed the sort.
   */
  field: string;
  /**
   * Its new direction; `null` when Ctrl/Meta+click removed it from a
   * multiple sort.
   */
  order: 1 | -1 | null;
  /** Every sorted column in priority order (`sortMode="multiple"`). */
  multiSortMeta?: DataTableSortMeta[];
}

/** The request emitted by `lazyLoad`: what the server should return. */
export interface DataTableLazyLoadEvent {
  /** Index of the first row of the page (0-based). */
  first: number;
  /** Rows per page. */
  rows: number;
  /** Page, 1-based. */
  page: number;
  /** Sorted field (the first one in `multiSortMeta` with `sortMode="multiple"`). */
  sortField: string | null;
  /** Direction of `sortField`. */
  sortOrder: 1 | -1;
  /** Every sorted column in priority order. */
  multiSortMeta: DataTableSortMeta[];
  /** Active column filters by field. */
  filters: DataTableFilters;
  /** The global filter text. */
  globalFilter: string;
}

/** The table state saved by `stateKey` and returned by `getState()`. */
export interface DataTableState {
  page: number;
  rows: number;
  sortField: string | null;
  sortOrder: 1 | -1;
  multiSortMeta: DataTableSortMeta[];
  filters: DataTableFilters;
  globalFilter: string;
  hiddenColumns: string[];
  /** Resized column widths in pixels, by column key. */
  columnWidths: Record<string, number>;
  /** Column keys in display order after reordering. */
  columnOrder: string[];
}

export interface DataTableColumnResizeEvent {
  /** Key of the resized column. */
  column: string;
  /** Its new width in pixels. */
  width: number;
  /** Every stored width after the change (also set as `columnWidths`). */
  columnWidths: Record<string, number>;
  originalEvent?: Event;
}

export interface DataTableColumnReorderEvent {
  /** Key of the moved column. */
  column: string;
  /** Index in the column order before the move. */
  dragIndex: number;
  /** Index in the column order after the move. */
  dropIndex: number;
  /** Column keys in the new order (also set as `columnOrder`). */
  columnOrder: string[];
  originalEvent?: Event;
}

type HeaderCell =
  | { type: "leaf"; column: DataTableColumn; rowSpan: number }
  | { type: "group"; label: string; colSpan: number; columns: DataTableColumn[] };

/** Restores `Date` values that `JSON.stringify` turned into ISO strings. */
const reviveDates = (_key: string, value: any) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(value)
    ? new Date(value)
    : value;

/**
 * Orders two cell values: numbers and dates numerically, booleans false
 * first, everything else as text with numeric collation.
 */
const compareSortValues = (left: any, right: any): number => {
  if (typeof left === "number" && typeof right === "number") return left - right;
  if (left instanceof Date && right instanceof Date) return left.getTime() - right.getTime();
  if (typeof left === "boolean" && typeof right === "boolean") return Number(left) - Number(right);
  return String(left).localeCompare(String(right), undefined, {
    numeric: true,
    sensitivity: "base",
  });
};

export interface DataTableSelectionEvent {
  /** The complete selection after the change. */
  selection: any[];
  /** The toggled row, for `type: "row"`. */
  row?: any;
  /** The rows affected by a select-all or clear, for `type: "all"` / `"clear"`. */
  rows?: any[];
  /** Whether the affected rows were selected (`true`) or unselected (`false`). */
  selected?: boolean;
  /** What caused the change: a row toggle, a Shift range, select-all or a clear. */
  type?: "row" | "range" | "all" | "clear";
  /** The DOM event that triggered the change, when it came from user input. */
  originalEvent?: Event;
}

export interface DataTableColumnVisibilityEvent {
  /** Keys of the hidden columns after the change. */
  hiddenColumns: string[];
  /** The column that changed; absent when every column was shown again. */
  column?: string;
  /** Whether that column is now visible. */
  visible: boolean;
}

export interface DataTableSelectionClearEvent {
  /** The selection before it was cleared. */
  previous: any[];
}

/**
 * @part filterChips - The bar of active filter chips (`showFilterChips`).
 * @part filterChip - One active filter chip.
 * @part sortBadge - The sort priority number of a column in a multiple sort.
 * @part rowToggler - The expand/collapse button of a row (column with `expander: true`).
 * @part rowExpansion - The row below an expanded row that holds the `rowExpansion` content.
 * @part rowGroupHeader - The header row of a row group (`groupRowsBy`).
 * @part rowGroupFooter - The row after a row group (`groupFooter`).
 * @part rowReorderHandle - The drag handle of a row (column with `rowReorder: true`).
 * @part headerGroup - A header cell above several columns (column `group`).
 * @part columnResizer - The resize handle at the end of a header cell (`resizableColumns`).
 * @part editor - The editor in an edited cell (`editMode`, column `editor`).
 * @part rowEditorInit - The Edit button of a row (column `rowEditor`).
 * @part rowEditorSave - The Save button of an edited row.
 * @part rowEditorCancel - The Cancel button of an edited row.
 * @part cellLabel - Mobile stack layout: the column label at the start of a cell.
 * @part stackHeader - Mobile stack layout: the bar above the cards with the select-all checkbox.
 * @part filterMenuButton - Header filter menu button.
 * @part filterMenu - Filter menu panel.
 * @part toolbar - Toolbar above the table.
 * @part columnChooserButton - Columns button.
 * @part sortButton - Toolbar button that opens the sort sheet (mobile stack layout).
 * @part filterButton - Toolbar button that opens the column filter list (mobile stack layout).
 * @part columnChooser - Column chooser panel.
 * @part row - Body row.
 * @part selection - Row selection cell.
 * @part cell - Body cell.
 * @part headerCell - Header cell.
 * @part headerContent - Header content.
 * @part sortIcon - Sort indicator.
 * @part footer - Table foot.
 * @part footerCell - Footer cell with aggregate.
 * @part loading - Skeleton row while loading.
 * @part empty - Empty state.
 * @part root - Table host.
 * @part container - Horizontal scroll container.
 * @part table - Table element.
 * @part header - Table head.
 * @part selectAll - Select-all header cell.
 * @part filter - Filter row field of a column.
 * @part body - Table body.
 * @part paginator - Paginator wrapper.
 * @slot toolbar - Content at the start of the toolbar above the table, next to the column chooser button.
 * @slot empty - Custom empty state shown in place of the icon and `emptyMessage` when there are no rows.
 * When rows exist but the filters hide them all, `emptyFilterMessage` is shown instead.
 */
@Component({
  tag: "any-data-table",
  styleUrl: "data-table.scss",
  shadow: true,
})
export class DataTable {
  @Element() private element: HTMLElement;

  /** Rows to render. Row reordering replaces it with the reordered array. */
  @Prop({ mutable: true }) value: any[] = [];

  /** Column definitions. */
  @Prop() columns: DataTableColumn[] = [];

  /** Rows per page when pagination is enabled. */
  @Prop({ mutable: true }) rows: number = 10;

  /** Current page, 1-based. */
  @Prop({ mutable: true }) page: number = 1;

  /** Enables the paginator below the table. */
  @Prop() paginator: boolean = false;

  /** Shows the current page report in the paginator. */
  @Prop() showCurrentPageReport: boolean = false;

  /**
   * Row selection (`single` or `multiple`, where Shift+click selects a
   * range) or `cell` selection, which also moves the keyboard focus cell by
   * cell (arrow keys, Home/End, Ctrl+Home/End; Ctrl+click toggles a cell,
   * Shift+click or Shift+arrow selects a block).
   */
  @Prop() selectionMode: "single" | "multiple" | "cell" = null;

  /** Selected rows, or `{ row, field }` cells when `selectionMode` is `cell`. */
  @Prop({ mutable: true }) selection: any[] = [];

  /**
   * Extra classes of a body row. Rows live in the shadow root, so style the
   * classes through `externalStyles` (or use `rowStyle`).
   */
  @Prop() rowClass: (row: any, rowIndex: number) => string = null;

  /** Inline style of a body row. */
  @Prop() rowStyle: (row: any, rowIndex: number) => Record<string, string> = null;

  /** Rows whose `rowExpansion` content is shown (matched like the selection). */
  @Prop({ mutable: true }) expandedRows: any[] = [];

  /**
   * Content below an expanded row: text, a DOM node or, in JSX/TSX, a virtual
   * node. Add a column with `expander: true` for the toggle.
   */
  @Prop() rowExpansion: (row: any, rowIndex: number) => any = null;

  /**
   * Field that groups consecutive rows under a group header row. The rows are
   * sorted by it first.
   */
  @Prop() groupRowsBy: string = null;

  /** Content of a group header: defaults to the group value and its row count. */
  @Prop() groupHeader: (group: any, rows: any[]) => any = null;

  /** Content of a row after each group, for example a subtotal. */
  @Prop() groupFooter: (group: any, rows: any[]) => any = null;

  /** Lets the group headers collapse and expand their rows. */
  @Prop() expandableRowGroups: boolean = false;

  /**
   * Expanded group values when `expandableRowGroups` is set; `null` expands
   * every group.
   */
  @Prop({ mutable: true }) expandedRowGroups: any[] = null;

  /** The row a context menu was opened for; it stays highlighted until cleared. */
  @Prop({ mutable: true }) contextMenuSelection: any = null;

  /**
   * Adds a resizer to each header cell (pointer or Arrow Left/Right on the
   * focused resizer). Widths are kept in `columnWidths`.
   */
  @Prop() resizableColumns: boolean = false;

  /**
   * `fit` keeps the table width: a column grows by shrinking its neighbour.
   * `expand` changes only the column, and the table scrolls when it gets wider.
   */
  @Prop() columnResizeMode: "fit" | "expand" = "fit";

  /** Column widths in pixels by column key, set when columns are resized. */
  @Prop({ mutable: true }) columnWidths: Record<string, number> = {};

  /**
   * Lets the user move columns by dragging their headers, or with
   * Alt+Arrow Left/Right on a focused header. Pinned and control columns stay put.
   */
  @Prop() reorderableColumns: boolean = false;

  /** Column keys in display order; columns not listed keep their place after them. */
  @Prop({ mutable: true }) columnOrder: string[] = [];

  /**
   * Inline editing of the columns with an `editor`. `cell` edits one cell at
   * a time: click it, or press Enter or F2 on a focused cell; Tab saves and
   * moves to the next editable cell. `row` edits every editable cell of a row
   * through the `rowEditor` column's Edit, Save and Cancel buttons. Enter
   * saves, Escape cancels, and a saved row is replaced by an edited copy in
   * `value` (`editComplete`).
   */
  @Prop() editMode: "cell" | "row" = null;

  /** Shows the data without editing: no editor opens from any entry point. */
  @Prop() readonly: boolean = false;

  /**
   * Disables the table: no editing, selection, sorting, filtering, paging or
   * resizing and reordering, from the pointer, the keyboard or the methods.
   */
  @Prop() disabled: boolean = false;

  /**
   * Property used to identify rows for selection. Set it when the row objects
   * can be replaced (e.g. after reloading `value`); without it rows are matched
   * by object identity.
   */
  @Prop() dataKey: string = null;

  /** Shows the select-all checkbox in the header when `selectionMode` is `multiple`. */
  @Prop() showSelectAll: boolean = true;

  /**
   * Rows toggled by the select-all checkbox and `selectAll()`: every row that
   * matches the current filters (`filtered`) or only the rows of the current page (`page`).
   */
  @Prop() selectAllScope: "filtered" | "page" = "filtered";

  /** Global filter applied to the visible columns. */
  @Prop({ mutable: true }) globalFilter: string = "";

  /**
   * Column filters by field: `{ value, matchMode }`. Updated by the filter row,
   * the filter menus, `setFilter()` and `clearFilters()`.
   */
  @Prop({ mutable: true }) filters: DataTableFilters = {};

  /**
   * Where filterable columns are edited: an input row below the header (`row`)
   * or a menu button in each header cell (`menu`). A column can add the menu
   * to the row with `showFilterMenu`.
   */
  @Prop() filterDisplay: "row" | "menu" = "row";

  /**
   * Keys (see `DataTableColumn.key`) of the columns that are not rendered.
   * Updated by the column chooser and `setColumnVisible()`. At least one
   * column always stays visible.
   */
  @Prop({ mutable: true }) hiddenColumns: string[] = [];

  /** Shows a "Columns" button above the table to show and hide columns. */
  @Prop() showColumnChooser: boolean = false;

  /**
   * Rows the footer aggregates are computed from: every row matching the
   * filters (`filtered`) or the rows of the current page (`page`).
   */
  @Prop() aggregateScope: "filtered" | "page" = "filtered";

  /** Field used for sorting. */
  @Prop({ mutable: true }) sortField: string = null;

  /** Sort direction: 1 ascending, -1 descending. */
  @Prop({ mutable: true }) sortOrder: 1 | -1 = 1;

  /**
   * `single` sorts by one column (`sortField`/`sortOrder`). `multiple` sorts by
   * every column in `multiSortMeta`: a click sorts by that column alone,
   * Ctrl/Meta+click adds it, flips it, then removes it.
   */
  @Prop() sortMode: "single" | "multiple" = "single";

  /** Sorted columns in priority order when `sortMode` is `multiple`. */
  @Prop({ mutable: true }) multiSortMeta: DataTableSortMeta[] = [];

  /**
   * Server-side mode: `value` holds only the current page, the table does not
   * sort, filter or slice it, and every page, sort or filter change emits
   * `lazyLoad` (once after load as well). Set `totalRecords` for the paginator.
   */
  @Prop() lazy: boolean = false;

  /** Total number of rows on the server in `lazy` mode. Defaults to `value.length`. */
  @Prop() totalRecords: number = null;

  /**
   * Milliseconds the filter row waits after the last keystroke before it
   * applies a text or numeric filter. Defaults to 300 in `lazy` mode and 0
   * (immediate) otherwise.
   */
  @Prop() filterDelay: number = null;

  /** Shows the active column filters as removable chips above the table, with "Clear all". */
  @Prop() showFilterChips: boolean = false;

  /**
   * Saves page, rows, sorting, filters, the global filter and hidden columns
   * under this key in `stateStorage` and restores them on load.
   */
  @Prop() stateKey: string = null;

  /** Where `stateKey` keeps the state: `localStorage` or `sessionStorage`. */
  @Prop() stateStorage: "local" | "session" = "local";

  /** Loading state: Skeleton rows replace the body and the table is marked `aria-busy`. */
  @Prop() loading: boolean = false;

  /**
   * Number of Skeleton rows shown while loading. Defaults to the page size (at most 10)
   * with the paginator, otherwise 5.
   */
  @Prop() loadingRows: number = null;

  /** Row height and cell padding. */
  @Prop({ reflect: true }) density: "compact" | "comfortable" | "spacious" = "comfortable";

  /** Alternates the background of the body rows. */
  @Prop() stripedRows: boolean = false;

  /** Enables a fixed-height scroll container with a sticky header. */
  @Prop() scrollable: boolean = false;

  /** Max height of the scroll container when scrollable is enabled. */
  @Prop() scrollViewportHeight: string = "20rem";

  /**
   * Renders only the rows in view (and a few around them) in a scroll
   * container of `scrollViewportHeight`, for large data sets. Every row has
   * the same height and keeps its text on one line; the paginator is not
   * used. With `lazy`, rows load in blocks of `rows` as they scroll into
   * view (set `totalRecords`). Row groups and row expansion render without
   * virtualization.
   */
  @Prop() virtualScroll: boolean = false;

  /** Height of a row in pixels with `virtualScroll`. Measured from the first row when not set. */
  @Prop() virtualRowHeight: number = null;

  /**
   * Desktop or mobile presentation: in `mobile` mode the table follows
   * `mobileLayout` (cards or a sideways-scrolling table), its controls are
   * touch-sized and its paginator is the compact mobile one; `desktop` shows
   * the table and `auto` follows the viewport and touch input. Inherits the
   * closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Mobile: `stack` shows every row as a card of label/value lines (the column
   * headers become the labels; the select-all checkbox moves to a bar above
   * the cards); `scroll` keeps the table, scrolling sideways with its first
   * data column (and the expander or drag handle before it) pinned, unless a
   * column sets `frozen`.
   */
  @Prop() mobileLayout: "stack" | "scroll" = "stack";

  /** File name of `exportCSV()` (`.csv` is added). */
  @Prop() exportFilename: string = "data";

  /** Field separator of `exportCSV()`. */
  @Prop() csvSeparator: string = ",";

  /** Message shown when there are no rows. */
  @Prop() emptyMessage: string = "No records found.";

  /**
   * Message shown when rows exist but none match the filters. Column filters can then be
   * cleared from the empty state.
   */
  @Prop() emptyFilterMessage: string = "No rows match the filters.";

  /** Inline style of the component. */
  @Prop() anyStyle: any = null;

  /** Style class of the component. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the data table sections. */
  @Prop() pt?: AnyDataTablePassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /** Emitted when sorting changes. */
  @Event() sortChange: EventEmitter<DataTableSortEvent>;

  /**
   * Emitted when row selection changes: a row toggle, the select-all checkbox,
   * `selectAll()` or `clearSelection()`. `type` tells them apart.
   */
  @Event() rowSelectionChange: EventEmitter<DataTableSelectionEvent>;

  /** Emitted when the selection is cleared through `clearSelection()`. */
  @Event() aOnSelectionClear: EventEmitter<DataTableSelectionClearEvent>;

  /** Emitted when the page changes. */
  @Event() pageChange: EventEmitter<{
    page: number;
    rows: number;
    first: number;
    pageCount: number;
  }>;

  /**
   * Emitted when a column filter changes from the filter row, a filter menu,
   * `setFilter()` or `clearFilters()`.
   */
  @Event() filterChange: EventEmitter<DataTableFilterEvent>;

  /** Emitted when the column chooser or `setColumnVisible()` shows or hides a column. */
  @Event() columnVisibilityChange: EventEmitter<DataTableColumnVisibilityEvent>;

  /**
   * `lazy` mode: emitted after load and whenever the page, rows, sorting or
   * filters change. Load the requested page into `value` and set `totalRecords`.
   */
  @Event() aOnLazyLoad: EventEmitter<DataTableLazyLoadEvent>;

  /**
   * Deprecated name of `aOnLazyLoad`, emitted with it until 1.0.0.
   * @deprecated Use `aOnLazyLoad`; this name is removed in 1.0.0.
   */
  @Event() lazyLoad: EventEmitter<DataTableLazyLoadEvent>;

  /**
   * Emitted after load when `stateKey` restored a saved state, so the page can
   * sync its own controls (for example a global search input).
   */
  @Event() aOnStateRestore: EventEmitter<DataTableState>;

  /**
   * Deprecated name of `aOnStateRestore`, emitted with it until 1.0.0.
   * @deprecated Use `aOnStateRestore`; this name is removed in 1.0.0.
   */
  @Event() stateRestore: EventEmitter<DataTableState>;

  /** Emitted when a body row is clicked (not on a button, link or input inside it). */
  @Event() aOnRowClick: EventEmitter<DataTableRowEvent>;

  /**
   * Deprecated name of `aOnRowClick`, emitted with it until 1.0.0.
   * @deprecated Use `aOnRowClick`; this name is removed in 1.0.0.
   */
  @Event() rowClick: EventEmitter<DataTableRowEvent>;

  /** Emitted when a body row is double-clicked. */
  @Event() aOnRowDblClick: EventEmitter<DataTableRowEvent>;

  /**
   * Deprecated name of `aOnRowDblClick`, emitted with it until 1.0.0.
   * @deprecated Use `aOnRowDblClick`; this name is removed in 1.0.0.
   */
  @Event() rowDblClick: EventEmitter<DataTableRowEvent>;

  /**
   * Emitted on a right-click or the context menu key on a row. Call
   * `originalEvent.preventDefault()` and open a menu at `x`/`y`.
   */
  @Event() aOnRowContextMenu: EventEmitter<DataTableRowContextMenuEvent>;

  /**
   * Deprecated name of `aOnRowContextMenu`, emitted with it until 1.0.0.
   * @deprecated Use `aOnRowContextMenu`; this name is removed in 1.0.0.
   */
  @Event() rowContextMenu: EventEmitter<DataTableRowContextMenuEvent>;

  /** Emitted when the cell selection changes (`selectionMode="cell"`). */
  @Event() cellSelectionChange: EventEmitter<DataTableCellSelectionEvent>;

  /** Emitted when a row is expanded or collapsed. */
  @Event() aOnRowToggle: EventEmitter<DataTableRowToggleEvent>;

  /**
   * Deprecated name of `aOnRowToggle`, emitted with it until 1.0.0.
   * @deprecated Use `aOnRowToggle`; this name is removed in 1.0.0.
   */
  @Event() rowToggle: EventEmitter<DataTableRowToggleEvent>;

  /** Emitted when a row group is expanded or collapsed. */
  @Event() aOnRowGroupToggle: EventEmitter<DataTableRowGroupToggleEvent>;

  /**
   * Deprecated name of `aOnRowGroupToggle`, emitted with it until 1.0.0.
   * @deprecated Use `aOnRowGroupToggle`; this name is removed in 1.0.0.
   */
  @Event() rowGroupToggle: EventEmitter<DataTableRowGroupToggleEvent>;

  /** Emitted after a row was moved with its drag handle or the keyboard. */
  @Event() aOnRowReorder: EventEmitter<DataTableRowReorderEvent>;

  /**
   * Deprecated name of `aOnRowReorder`, emitted with it until 1.0.0.
   * @deprecated Use `aOnRowReorder`; this name is removed in 1.0.0.
   */
  @Event() rowReorder: EventEmitter<DataTableRowReorderEvent>;

  /** Emitted when a column resize ends (pointer released, or each key press). */
  @Event() aOnColumnResize: EventEmitter<DataTableColumnResizeEvent>;

  /**
   * Deprecated name of `aOnColumnResize`, emitted with it until 1.0.0.
   * @deprecated Use `aOnColumnResize`; this name is removed in 1.0.0.
   */
  @Event() columnResize: EventEmitter<DataTableColumnResizeEvent>;

  /** Emitted after a column was moved by dragging its header or with the keyboard. */
  @Event() aOnColumnReorder: EventEmitter<DataTableColumnReorderEvent>;

  /**
   * Deprecated name of `aOnColumnReorder`, emitted with it until 1.0.0.
   * @deprecated Use `aOnColumnReorder`; this name is removed in 1.0.0.
   */
  @Event() columnReorder: EventEmitter<DataTableColumnReorderEvent>;

  /** A cell or row editor opened (`editMode`). */
  @Event() aOnEditInit: EventEmitter<DataTableEditEvent>;

  /**
   * Deprecated name of `aOnEditInit`, emitted with it until 1.0.0.
   * @deprecated Use `aOnEditInit`; this name is removed in 1.0.0.
   */
  @Event() editInit: EventEmitter<DataTableEditEvent>;

  /**
   * A valid edit is saved: `newRow` replaces the row in `value`. Call
   * `preventDefault()` to reject it; the editor then stays open.
   */
  @Event() aOnEditComplete: EventEmitter<DataTableEditCompleteEvent>;

  /**
   * Deprecated name of `aOnEditComplete`, emitted with it until 1.0.0.
   * @deprecated Use `aOnEditComplete`; this name is removed in 1.0.0.
   */
  @Event() editComplete: EventEmitter<DataTableEditCompleteEvent>;

  /** An edit was cancelled (Escape, the Cancel button or `cancelEdit()`). */
  @Event() aOnEditCancel: EventEmitter<DataTableEditEvent>;

  /**
   * Deprecated name of `aOnEditCancel`, emitted with it until 1.0.0.
   * @deprecated Use `aOnEditCancel`; this name is removed in 1.0.0.
   */
  @Event() editCancel: EventEmitter<DataTableEditEvent>;

  /** Virtual scrolling rendered another range of rows (`virtualScroll`). */
  @Event() virtualRangeChange: EventEmitter<DataTableVirtualRangeEvent>;

  /** Index (within the visible rows) of the row that owns the roving tab stop. */
  @State() private focusedRowIndex = 0;

  /** The cell that owns the roving tab stop in cell selection mode. */
  @State() private focusedCell = { row: 0, col: 0 };

  /** Where a dragged row would land: a visible row index and its side. */
  @State() private dropIndicator: { index: number; after: boolean } = null;

  /** The visible index of the row being dragged. */
  @State() private draggingIndex: number = null;

  /** Text for the polite live region (sorting, paging, moved rows). */
  @State() private announcement = "";

  /** Measured sticky offsets (px) of pinned columns, by column key. */
  @State() private frozenOffsets: Record<string, number> = {};

  /** Where a dragged column would land. */
  @State() private columnDropIndicator: { key: string; after: boolean } = null;

  /** The key of the column being dragged. */
  @State() private draggingColumn: string = null;

  /** Field of the column whose filter menu is open. */
  @State() private menuField: string = null;

  /** The filter being edited in the open menu; applied with "Apply". */
  @State() private menuDraft: DataTableFilterMeta = null;

  /** Whether the column chooser panel is open. */
  @State() private chooserOpen = false;

  /** Mobile: the bottom sheet that is open (sort, the filter list, one filter, columns). */
  @State() private mobileSheet: "sort" | "filters" | "filter" | "columns" | null = null;

  /** Mobile: the button that opened the sheet, focused again when it closes. */
  private sheetAnchor: HTMLElement = null;

  /** Mobile: the sheet content changed while open; focus its first control after the render. */
  private pendingSheetFocus = false;

  private sheetContent: HTMLElement;

  private readonly tableId = `any-data-table-${dataTableIds++}`;
  private menuPanel: HTMLElement;
  private menuAnchor: HTMLElement;
  private menuOverlay: OverlayController;
  private pendingMenuOpen = false;
  private chooserPanel: HTMLElement;
  private chooserAnchor: HTMLElement;
  private chooserOverlay: OverlayController;
  private pendingChooserOpen = false;

  private isUnstyled = false;
  private hasToolbarSlot = false;
  /** Filter row values typed but not applied yet (`filterDelay`). */
  private rowDrafts = new Map<string, DataTableFilterMeta>();
  private rowTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private lazyTimer: ReturnType<typeof setTimeout> = null;
  private lastLazyRequest: string = null;
  private restoredState: DataTableState = null;
  /** Key of the last toggled row: the start of a Shift+click range. */
  private selectionAnchor: any = undefined;
  /** The last selected cell: the corner of a Shift block. */
  private cellAnchor: DataTableCellSelection = null;
  /** Whether Shift was held when the pointer went down on a row. */
  private pointerShift = false;
  private drag: { row: any; startY: number; active: boolean } = null;
  /** A row (and its part) to focus after the next render. */
  private pendingFocus: { row: any; handle: boolean } = null;
  private resizeDrag: { column: DataTableColumn; startX: number; base: Record<string, number> } = null;
  private columnDrag: { key: string; startX: number; active: boolean } = null;
  private suppressHeaderClick = false;
  /** The open editor: its row, the cell (cell mode), edited values and errors. */
  @State() private editing: {
    row: any;
    field?: string;
    draft: Record<string, any>;
    errors: Record<string, string>;
  } = null;
  /** Field whose editor takes focus after the next render. */
  private pendingEditorFocus: string = null;
  /** Cell (cell mode) or Edit button (row mode) to focus after an editor closed. */
  private pendingEditFocus: { row: any; field?: string } = null;
  private outsidePointerWatched = false;
  private saveTimer: ReturnType<typeof setTimeout> = null;
  /** A column header to focus after the next render (keyboard reordering). */
  private pendingHeaderFocus: string = null;
  /** Pinned-column layout of the current render. */
  private frozenInfo: { sides: Map<string, "start" | "end">; startEdge: string; endEdge: string } = null;
  private tableElement: HTMLTableElement;
  private tableObserver: ResizeObserver;
  private containerElement: HTMLElement;
  /** Rows virtual scrolling renders: `[start, end)` of the visible rows. */
  @State() private virtualRange = { start: 0, end: VIRTUAL_INITIAL_ROWS };
  /** Row height measured from the first row (`virtualRowHeight` not set). */
  @State() private measuredRowHeight: number = null;
  /** `print()` renders every filtered row until the print dialog closes. */
  @State() private printing = false;
  /** Lazy virtual scrolling: changes whenever a block of rows loads. */
  @State() private virtualPagesVersion = 0;
  /** Lazy virtual scrolling: the loaded blocks by page (1-based). */
  private virtualPages = new Map<number, any[]>();
  /** Lazy virtual scrolling: the page whose rows the next `value` holds. */
  private virtualRequested: number = null;
  private virtualRowsCache: { version: number; total: number; rows: any[] } = null;
  private virtualFrame: number = null;
  private lastVirtualRange: string = null;
  /** A row (and cell) to focus once virtual scrolling has rendered it. */
  private pendingVirtualFocus: { row: number; col?: number } = null;
  /** Header rows above the body, for `aria-rowindex`. */
  private headRowCount = 1;
  private printMarks: Element[] = [];
  private renderWaiters: (() => void)[] = [];

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasToolbarSlot = !!directChild(this.element, "[slot='toolbar']");
    this.restoreState();
    if (this.lazyVirtual && this.sourceRows.length) {
      this.virtualPages.set(Math.max(1, this.page || 1), this.sourceRows);
    }
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    if (this.restoredState) emitRenamed(this.aOnStateRestore, this.stateRestore, this.restoredState);
    this.restoredState = null;
    this.scheduleLazyLoad();
    // Pinned offsets follow the column widths when the table resizes.
    if (typeof ResizeObserver !== "undefined" && this.tableElement) {
      this.tableObserver = new ResizeObserver(() => this.measureFrozen());
      this.tableObserver.observe(this.tableElement);
    }
  }

  private get storage(): Storage | null {
    try {
      if (typeof window === "undefined") return null;
      return this.stateStorage === "session" ? window.sessionStorage : window.localStorage;
    } catch {
      return null;
    }
  }

  /**
   * Applies the state saved under `stateKey` (before the first render, or when
   * `stateKey` is set later). Returns whether a state was found.
   */
  private restoreState(): boolean {
    if (!this.stateKey) return false;
    let state: Partial<DataTableState>;
    try {
      const raw = this.storage?.getItem(this.stateKey);
      state = raw ? JSON.parse(raw, reviveDates) : null;
    } catch {
      state = null;
    }
    if (!state || typeof state !== "object") return false;
    // Filters first: changing them resets the page, which comes last.
    if (state.filters && typeof state.filters === "object") this.filters = state.filters;
    if (typeof state.globalFilter === "string") this.globalFilter = state.globalFilter;
    if (Array.isArray(state.hiddenColumns)) this.hiddenColumns = state.hiddenColumns;
    if (state.columnWidths && typeof state.columnWidths === "object") {
      this.columnWidths = state.columnWidths;
    }
    if (Array.isArray(state.columnOrder)) this.columnOrder = state.columnOrder;
    if ("sortField" in state) this.sortField = state.sortField ?? null;
    if (state.sortOrder === 1 || state.sortOrder === -1) this.sortOrder = state.sortOrder;
    if (Array.isArray(state.multiSortMeta)) this.multiSortMeta = state.multiSortMeta;
    if (Number.isFinite(state.rows) && state.rows >= 1) this.rows = state.rows;
    if (Number.isFinite(state.page) && state.page >= 1) this.page = state.page;
    this.restoredState = this.currentState();
    return true;
  }

  @Watch("stateKey")
  protected stateKeyChanged() {
    if (!this.stateKey) return;
    // A key set after load: restore what it holds, or start saving under it.
    if (this.restoreState()) {
      const restored = this.restoredState;
      this.restoredState = null;
      emitRenamed(this.aOnStateRestore, this.stateRestore, restored);
    } else {
      this.saveState();
    }
  }

  private currentState(): DataTableState {
    return {
      page: this.page,
      rows: this.rows,
      sortField: this.sortField ?? null,
      sortOrder: this.sortOrder === -1 ? -1 : 1,
      multiSortMeta: (Array.isArray(this.multiSortMeta) ? this.multiSortMeta : []).map((meta) => ({
        ...meta,
      })),
      filters: { ...this.filterMap },
      globalFilter: this.globalFilter || "",
      hiddenColumns: [...(this.hiddenColumns || [])],
      columnWidths: { ...(this.columnWidths || {}) },
      columnOrder: [...(Array.isArray(this.columnOrder) ? this.columnOrder : [])],
    };
  }

  /**
   * Returns the current page, rows, sorting, filters, hidden columns, column
   * widths and column order.
   */
  @Method()
  async getState(): Promise<DataTableState> {
    return this.currentState();
  }

  /** Removes the state saved under `stateKey`. The current state is kept. */
  @Method()
  async clearState(): Promise<void> {
    if (!this.stateKey) return;
    try {
      this.storage?.removeItem(this.stateKey);
    } catch {
      // Storage can be unavailable (privacy mode, sandboxed frames).
    }
  }

  @Watch("page")
  @Watch("rows")
  @Watch("sortField")
  @Watch("sortOrder")
  @Watch("sortMode")
  @Watch("multiSortMeta")
  @Watch("filters")
  @Watch("globalFilter")
  @Watch("hiddenColumns")
  @Watch("columnWidths")
  @Watch("columnOrder")
  @Watch("lazy")
  protected stateChanged() {
    this.saveState();
    this.scheduleLazyLoad();
  }

  private saveState() {
    if (!this.stateKey) return;
    try {
      this.storage?.setItem(this.stateKey, JSON.stringify(this.currentState()));
    } catch {
      // Quota exceeded or storage unavailable: the table keeps working.
    }
  }

  private lazyRequest(): DataTableLazyLoadEvent {
    const rows = Math.max(1, this.rows || 1);
    const page = Math.max(1, this.page || 1);
    const metas = this.sortMetas.map((meta) => ({ ...meta }));
    return {
      first: (page - 1) * rows,
      rows,
      page,
      sortField: metas[0]?.field ?? null,
      sortOrder: metas[0]?.order ?? 1,
      multiSortMeta: metas,
      filters: Object.fromEntries(
        this.activeFilters.map(({ column, meta }) => [column.field, meta])
      ),
      globalFilter: (this.globalFilter || "").trim(),
    };
  }

  /**
   * Emits `lazyLoad` on the next task, so several changes in one turn (a
   * filter that resets the page) make one request. A request equal to the
   * last one is not repeated.
   */
  private scheduleLazyLoad() {
    if (!this.lazy) return;
    clearTimeout(this.lazyTimer);
    this.lazyTimer = setTimeout(() => {
      this.lazyTimer = null;
      if (!this.lazy || !this.element.isConnected) return;
      const request = this.lazyRequest();
      const key = JSON.stringify(request);
      if (key === this.lastLazyRequest) return;
      this.lastLazyRequest = key;
      // Lazy virtual scrolling: the next `value` holds this page.
      if (this.lazyVirtual) this.virtualRequested = request.page;
      emitRenamed(this.aOnLazyLoad, this.lazyLoad, request);
    }, 0);
  }

  /**
   * `lazy` mode: emits `lazyLoad` again for the current page, sorting and
   * filters, for example after the data changed on the server or when the
   * listener was attached after the first request.
   */
  @Method()
  async reload(): Promise<void> {
    if (!this.lazy) return;
    this.lastLazyRequest = null;
    if (this.lazyVirtual) {
      this.clearVirtualPages();
      this.queueVirtualLoad();
      return;
    }
    this.scheduleLazyLoad();
  }

  private get effectiveFilterDelay(): number {
    const delay = this.filterDelay ?? (this.lazy ? 300 : 0);
    return Number.isFinite(delay) && delay > 0 ? delay : 0;
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  componentDidRender() {
    this.measureFrozen();
    if (this.virtualActive) {
      this.measureVirtualRow();
      this.updateVirtualRange();
      this.focusPendingVirtualRow();
    }
    if (this.renderWaiters.length) {
      const waiters = this.renderWaiters;
      this.renderWaiters = [];
      waiters.forEach((resolve) => resolve());
    }
    // Keep the request until the editor is in the DOM: a render that started before
    // the edit opened can finish (after its children loaded) once `editing` is set,
    // and consuming the request there lost the focus.
    if (this.pendingEditorFocus && this.editing && this.editorOf(this.pendingEditorFocus)) {
      const field = this.pendingEditorFocus;
      this.pendingEditorFocus = null;
      this.focusEditor(field);
    }
    if (this.pendingEditFocus && !this.editing) {
      const { row, field } = this.pendingEditFocus;
      this.pendingEditFocus = null;
      this.focusAfterEdit(row, field);
    }
    if (this.pendingHeaderFocus) {
      const key = this.pendingHeaderFocus;
      this.pendingHeaderFocus = null;
      const th = Array.from(
        this.element.shadowRoot?.querySelectorAll<HTMLElement>("th[data-column-key]") ?? []
      ).find((cell) => cell.getAttribute("data-column-key") === key);
      (th?.querySelector<HTMLElement>(".any-data-table-sort") ?? th)?.focus();
    }
    if (this.pendingFocus) {
      const { row, handle } = this.pendingFocus;
      this.pendingFocus = null;
      const index = this.visibleRows.indexOf(row);
      const tr = this.element.shadowRoot?.querySelector<HTMLElement>(
        `.any-data-table-row[data-row-index="${index}"]`
      );
      const target = handle ? tr?.querySelector<HTMLElement>(".any-data-table-row-handle") : tr;
      if (index >= 0 && !handle) this.focusedRowIndex = index;
      target?.focus();
    }
    if (this.pendingMenuOpen && this.menuPanel && this.menuAnchor) {
      this.pendingMenuOpen = false;
      this.menuOverlay?.destroy();
      this.menuOverlay = this.openPopup(this.menuPanel, this.menuAnchor, "bottom-start", () => {
        this.menuField = null;
        this.menuDraft = null;
      });
      this.focusMenuEditor();
    }
    if (this.pendingSheetFocus && this.mobileSheet) {
      this.pendingSheetFocus = false;
      this.focusSheet();
    }
    if (this.pendingChooserOpen && this.chooserPanel && this.chooserAnchor) {
      this.pendingChooserOpen = false;
      this.chooserOverlay?.destroy();
      this.chooserOverlay = this.openPopup(this.chooserPanel, this.chooserAnchor, "bottom-end", () => {
        this.chooserOpen = false;
      });
      this.focusChooser();
    }
  }

  /**
   * Opens a non-modal popup panel (filter menu, column chooser) next to its
   * button. The panel stays in the shadow root but is fixed-positioned, so the
   * table's scroll container does not clip it.
   */
  private openPopup(
    panel: HTMLElement,
    anchor: HTMLElement,
    placement: "bottom-start" | "bottom-end",
    onClosed: () => void
  ): OverlayController {
    panel.style.display = "";
    const overlay = new OverlayController({
      panel,
      anchor,
      portal: false,
      placement,
      offset: 4,
      autoFocus: false,
      // The controller would restore focus to the table host (the document's
      // active element), not the button inside the shadow root.
      restoreFocus: false,
      onClose: () => {
        const active = this.element.shadowRoot?.activeElement;
        onClosed();
        // Return focus to the button unless the user moved it elsewhere.
        if (anchor?.isConnected && (!active || panel.contains(active))) {
          this.focusButton(anchor);
        }
      },
    });
    overlay.open();
    return overlay;
  }

  /** Focuses a native button or the inner button of an `any-button`. */
  private focusButton(element: HTMLElement) {
    const inner = element.shadowRoot?.querySelector<HTMLElement>("button");
    (inner ?? element).focus();
  }

  private async focusChooser() {
    const panel = this.chooserPanel;
    const overlay = this.chooserOverlay;
    const first = panel?.querySelector<any>("any-checkbox:not([disabled])") ?? panel?.querySelector<any>("any-checkbox");
    await first?.componentOnReady?.().catch(() => undefined);
    if (!overlay?.isOpen || overlay !== this.chooserOverlay) return;
    if (first?.setFocus) await first.setFocus();
    else panel?.focus();
  }

  /**
   * Moves focus into the open menu: the value input, or the panel itself for
   * the option list. The editors may still be hydrating on the first open.
   */
  private async focusMenuEditor() {
    const panel = this.menuPanel;
    const overlay = this.menuOverlay;
    const ready = (element: any) => element?.componentOnReady?.().catch(() => undefined);
    const editors = Array.from(
      panel?.querySelectorAll(".any-data-table-filter-menu-value *") ?? []
    ).filter((element) => element.tagName.startsWith("ANY-"));
    await Promise.all(editors.map(ready));
    if (!overlay?.isOpen || overlay !== this.menuOverlay) return;
    // A date filter: the calendar's focusable day.
    const day = panel
      .querySelector("any-date-picker")
      ?.shadowRoot?.querySelector<HTMLElement>("[data-date][tabindex='0']");
    const input = day ? null : await this.menuValueInput(panel);
    if (!overlay?.isOpen || overlay !== this.menuOverlay) return;
    (day ?? input ?? panel).focus();
  }

  /**
   * The native input of a filter menu's value editor: InputText and InputNumber
   * keep it in their shadow root and hand it out through `getNativeElement()`.
   */
  private async menuValueInput(container: ParentNode): Promise<HTMLElement | null> {
    const editor = container.querySelector<any>(
      ".any-data-table-filter-menu-value any-input-text, .any-data-table-filter-menu-value any-input-number"
    );
    if (typeof editor?.getNativeElement === "function") {
      return (await editor.getNativeElement().catch(() => null)) ?? null;
    }
    return container.querySelector<HTMLElement>(".any-data-table-filter-menu-value input");
  }

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("mobileLayout")
  mobileLayoutChanged() {
    this.closeHeaderPanels();
    // a card is taller than a table row: virtual scrolling measures again
    this.measuredRowHeight = null;
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.closeHeaderPanels();
    this.measuredRowHeight = null;
    this.resolvedDeviceMode = mode;
  }

  /** The other layout has other header buttons: close what they opened. */
  private closeHeaderPanels() {
    this.menuOverlay?.close();
    this.chooserOverlay?.close();
    this.closeSheet(false);
    this.stopColumnDrag();
    this.resizeDrag = null;
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  /** Mobile stack layout: every row is a card of label/value lines. */
  private get stacked() {
    return this.isMobile && this.mobileLayout !== "scroll";
  }

  /**
   * Mobile scroll layout: the first data column is pinned together with the
   * control columns before it (expander, drag handle), so the order stays;
   * nothing is pinned automatically when a column pins itself (`frozen`).
   */
  private get autoFrozenColumns(): Set<DataTableColumn> {
    const pinned = new Set<DataTableColumn>();
    if (!this.isMobile || this.mobileLayout !== "scroll") return pinned;
    if (this.columnList.some((column) => column.frozen)) return pinned;
    const hidden = new Set(Array.isArray(this.hiddenColumns) ? this.hiddenColumns : []);
    for (const column of this.orderedColumns) {
      if (hidden.has(this.columnKey(column))) continue;
      pinned.add(column);
      if (!this.isControlColumn(column)) return pinned;
    }
    // only control columns: nothing to keep in view
    return new Set();
  }

  /** The label of a data column in a stacked cell. */
  private stackLabel(column: DataTableColumn): string {
    return column.header ?? column.field ?? "";
  }

  /** Stack layout: a cell's content after its column label. */
  private stackedCell(label: string, content: any, state: Record<string, unknown>) {
    const labelPT = this.section("cellLabel", state);
    return [
      <span
        {...labelPT.attrs}
        part={classNames("cellLabel", labelPT.part)}
        class={classNames("any-data-table-cell-label", labelPT.class)}
        style={labelPT.style}
      >
        {label}
      </span>,
      <div class="any-data-table-cell-value">{content}</div>,
    ];
  }

  /** Stack layout: explicit roles, as the cards no longer display as a table. */
  private stackRole(kind: "table" | "rowgroup" | "row" | "cell") {
    if (!this.stacked) return {};
    if (kind === "table") return { role: this.cellNavigation ? "grid" : "table" };
    if (kind === "cell") return { role: this.cellNavigation ? "gridcell" : "cell" };
    return { role: kind };
  }

  connectedCallback() {
    this.deviceModeController.connect();
    // A disabled table takes no input: stop it before any inner handler.
    ["pointerdown", "mousedown", "click", "dblclick", "keydown", "contextmenu"].forEach((type) =>
      this.element.addEventListener(type, this.blockWhenDisabled, true)
    );
  }

  @Watch("disabled")
  @Watch("readonly")
  @Watch("editMode")
  editingLockChanged() {
    if (this.editing && !this.canEdit) this.closeEditor();
    if (this.disabled) {
      this.menuOverlay?.close();
      this.chooserOverlay?.close();
      this.closeSheet(false);
      this.stopColumnDrag();
      this.resizeDrag = null;
    }
  }

  @Watch("value")
  editedRowReplaced() {
    // Lazy virtual scrolling keeps the other loaded blocks: `value` is one of them.
    const rows = this.lazyVirtual ? this.visibleRows : this.sourceRows;
    if (this.editing && !rows.some((row) => this.sameRow(row, this.editing.row))) {
      this.closeEditor();
    }
  }

  /** Lazy virtual scrolling: `value` is the block of the last request. */
  @Watch("value")
  protected virtualValueChanged() {
    if (!this.lazyVirtual) return;
    const page = this.virtualRequested ?? Math.max(1, this.page || 1);
    this.virtualRequested = null;
    this.virtualPages.set(page, this.sourceRows);
    this.virtualPagesVersion++;
    this.queueVirtualLoad();
  }

  /** The order, the matching rows or the block size changed: start over at the top. */
  @Watch("sortField")
  @Watch("sortOrder")
  @Watch("sortMode")
  @Watch("multiSortMeta")
  @Watch("filters")
  @Watch("globalFilter")
  @Watch("rows")
  @Watch("lazy")
  @Watch("virtualScroll")
  protected virtualDataReset() {
    if (!this.virtualScroll && !this.virtualPages.size) return;
    this.clearVirtualPages();
    if (this.containerElement) this.containerElement.scrollTop = 0;
    this.virtualRange = { start: 0, end: Math.max(VIRTUAL_INITIAL_ROWS, this.virtualRange.end - this.virtualRange.start) };
    this.pendingVirtualFocus = null;
    // The request scheduled by the same change reads the page when it is sent.
    if (this.lazyVirtual && this.page !== 1) this.page = 1;
    this.queueVirtualLoad();
  }

  @Watch("density")
  @Watch("virtualRowHeight")
  protected virtualRowHeightChanged() {
    this.measuredRowHeight = null;
  }

  /** Disabled: swallow pointer and key input (Tab still moves focus on). */
  private blockWhenDisabled = (event: Event) => {
    if (!this.disabled) return;
    if (event.type === "keydown" && (event as KeyboardEvent).key === "Tab") return;
    event.preventDefault();
    event.stopPropagation();
  };

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    ["pointerdown", "mousedown", "click", "dblclick", "keydown", "contextmenu"].forEach((type) =>
      this.element.removeEventListener(type, this.blockWhenDisabled, true)
    );
    this.watchOutsidePointer(false);
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    if (this.virtualFrame !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(this.virtualFrame);
    }
    this.virtualFrame = null;
    unmarkPrint(this.printMarks);
    this.printMarks = [];
    this.tableObserver?.disconnect();
    this.tableObserver = undefined;
    this.stopColumnDrag();
    this.resizeDrag = null;
    clearTimeout(this.lazyTimer);
    this.lazyTimer = null;
    this.lastLazyRequest = null;
    this.rowTimers.forEach((timer) => clearTimeout(timer));
    this.rowTimers.clear();
    this.rowDrafts.clear();
    this.menuOverlay?.destroy();
    this.menuOverlay = undefined;
    this.chooserOverlay?.destroy();
    this.chooserOverlay = undefined;
  }

  @Watch("columns")
  protected columnsChanged() {
    // Close the filter menu of a column that no longer exists.
    if (this.menuField && !this.columns?.some((column) => column.field === this.menuField)) {
      this.menuOverlay?.close();
      if (this.mobileSheet === "filter") this.closeSheet(false);
    }
  }

  /** Stable id of a column: `key`, then `field`, then `header`. */
  private columnKey(column: DataTableColumn): string {
    return (
      column.key ??
      column.field ??
      column.header ??
      (column.expander
        ? "__expander"
        : column.rowReorder
          ? "__reorder"
          : column.rowEditor
            ? "__rowEditor"
            : undefined)
    );
  }

  /** Expander, drag-handle and row-editor columns: no data, never hidden or filtered. */
  private isControlColumn(column: DataTableColumn): boolean {
    return !!(column.expander || column.rowReorder || column.rowEditor);
  }

  private get columnList(): DataTableColumn[] {
    return Array.isArray(this.columns) ? this.columns : [];
  }

  /** The columns in display order (`columnOrder`), hidden ones included. */
  private get orderedColumns(): DataTableColumn[] {
    const list = this.columnList;
    const order = Array.isArray(this.columnOrder) ? this.columnOrder : [];
    if (!order.length) return list;
    const rank = new Map(order.map((key, index) => [key, index]));
    return list
      .map((column, index) => ({
        column,
        rank: rank.get(this.columnKey(column)) ?? order.length + index,
      }))
      .sort((a, b) => a.rank - b.rank)
      .map((item) => item.column);
  }

  private frozenSide(column: DataTableColumn): "start" | "end" | null {
    // the cards of the stack layout have no columns to pin
    if (!column || this.stacked) return null;
    const frozen = column.frozen;
    if (!frozen) return this.autoFrozenColumns.has(column) ? "start" : null;
    return frozen === "end" ? "end" : "start";
  }

  /**
   * The rendered columns, pinned ones moved to their edge. At least one column
   * always stays visible.
   */
  private get visibleColumns(): DataTableColumn[] {
    const hidden = new Set(Array.isArray(this.hiddenColumns) ? this.hiddenColumns : []);
    const ordered = this.orderedColumns;
    const visible = ordered.filter((column) => !hidden.has(this.columnKey(column)));
    const list = visible.length ? visible : ordered.slice(0, 1);
    const start = list.filter((column) => this.frozenSide(column) === "start");
    const end = list.filter((column) => this.frozenSide(column) === "end");
    if (!start.length && !end.length) return list;
    return [...start, ...list.filter((column) => !this.frozenSide(column)), ...end];
  }

  /* ---------- Pinned columns ---------- */

  private computeFrozenInfo(columns: DataTableColumn[]) {
    const sides = new Map<string, "start" | "end">();
    let startEdge: string = null;
    let endEdge: string = null;
    columns.forEach((column) => {
      const side = this.frozenSide(column);
      if (!side) return;
      const key = this.columnKey(column);
      sides.set(key, side);
      if (side === "start") startEdge = key;
      else if (!endEdge) endEdge = key;
    });
    if (startEdge && this.rowSelection) sides.set("__selection", "start");
    return { sides, startEdge, endEdge };
  }

  /** Class and sticky offset of a cell in a pinned column. */
  private frozenCell(key: string): { class: string; style: Record<string, string> } {
    const side = this.frozenInfo?.sides.get(key);
    if (!side) return { class: null, style: {} };
    const offset = this.frozenOffsets[key];
    return {
      class: classNames(
        "any-data-table-frozen",
        key === this.frozenInfo.startEdge && "any-data-table-frozen-start-edge",
        key === this.frozenInfo.endEdge && "any-data-table-frozen-end-edge"
      ),
      style: offset == null ? {} : { [side === "start" ? "left" : "right"]: `${offset}px` },
    };
  }

  /** Measures header widths and updates the sticky offsets of pinned columns. */
  private measureFrozen() {
    const root = this.element.shadowRoot;
    const sides = this.frozenInfo?.sides;
    if (!root || !sides || !sides.size) {
      if (Object.keys(this.frozenOffsets).length) this.frozenOffsets = {};
      return;
    }
    const widths = new Map<string, number>();
    root.querySelectorAll<HTMLElement>("th[data-column-key]").forEach((th) => {
      widths.set(th.getAttribute("data-column-key"), th.getBoundingClientRect().width);
    });
    const next: Record<string, number> = {};
    const columns = this.visibleColumns;
    let left = 0;
    if (sides.get("__selection")) {
      next.__selection = 0;
      left = root.querySelector<HTMLElement>(".any-data-table-select-all")?.getBoundingClientRect().width ?? 0;
    }
    columns
      .filter((column) => this.frozenSide(column) === "start")
      .forEach((column) => {
        const key = this.columnKey(column);
        next[key] = Math.round(left);
        left += widths.get(key) ?? 0;
      });
    let right = 0;
    columns
      .filter((column) => this.frozenSide(column) === "end")
      .reverse()
      .forEach((column) => {
        const key = this.columnKey(column);
        next[key] = Math.round(right);
        right += widths.get(key) ?? 0;
      });
    if (JSON.stringify(next) !== JSON.stringify(this.frozenOffsets)) this.frozenOffsets = next;
  }

  /* ---------- Column resizing ---------- */

  private storedWidth(column: DataTableColumn): number {
    const width = this.columnWidths?.[this.columnKey(column)];
    return Number.isFinite(width) ? width : null;
  }

  private widthLimits(column: DataTableColumn) {
    const min = Number.isFinite(column.minWidth) ? column.minWidth : 48;
    const max = Number.isFinite(column.maxWidth) ? Math.max(min, column.maxWidth) : Infinity;
    return { min, max };
  }

  /** Current widths: the stored width of each visible column, else its measured width. */
  private currentWidths(): Record<string, number> {
    const measured: Record<string, number> = {};
    this.element.shadowRoot?.querySelectorAll<HTMLElement>("th[data-column-key]").forEach((th) => {
      measured[th.getAttribute("data-column-key")] = Math.round(th.getBoundingClientRect().width);
    });
    const widths = { ...(this.columnWidths || {}) };
    this.visibleColumns.forEach((column) => {
      const key = this.columnKey(column);
      if (!Number.isFinite(widths[key])) widths[key] = measured[key] ?? 0;
    });
    return widths;
  }

  /**
   * Applies a width change. In `fit` mode the next column gives or takes the
   * difference, so the table keeps its width.
   */
  private resizeBy(column: DataTableColumn, delta: number, base: Record<string, number>) {
    const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
    const widths = { ...base };
    const key = this.columnKey(column);
    const start = widths[key] ?? 0;
    const limits = this.widthLimits(column);
    let width = clamp(start + delta, limits.min, limits.max);
    if (this.columnResizeMode === "fit") {
      const columns = this.visibleColumns;
      const next = columns[columns.indexOf(column) + 1];
      if (next) {
        const nextKey = this.columnKey(next);
        const nextLimits = this.widthLimits(next);
        const nextStart = widths[nextKey] ?? 0;
        const wanted = nextStart - (width - start);
        const nextWidth = clamp(wanted, nextLimits.min, nextLimits.max);
        // What the neighbour could not take stays with this column.
        width = clamp(width + (wanted - nextWidth), limits.min, limits.max);
        widths[nextKey] = Math.round(nextWidth);
      }
    }
    widths[key] = Math.round(width);
    return widths;
  }

  private emitResize(column: DataTableColumn, originalEvent?: Event) {
    const key = this.columnKey(column);
    emitRenamed(this.aOnColumnResize, this.columnResize, {
      column: key,
      width: this.columnWidths[key],
      columnWidths: { ...this.columnWidths },
      originalEvent,
    });
  }

  private onResizerPointerDown(event: PointerEvent, column: DataTableColumn) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.resizeDrag = { column, startX: event.clientX, base: this.currentWidths() };
  }

  private onResizerPointerMove(event: PointerEvent) {
    const drag = this.resizeDrag;
    if (!drag) return;
    this.columnWidths = this.resizeBy(drag.column, event.clientX - drag.startX, drag.base);
  }

  private onResizerPointerUp(event: PointerEvent) {
    const drag = this.resizeDrag;
    this.resizeDrag = null;
    if (drag && event.clientX !== drag.startX) this.emitResize(drag.column, event);
  }

  private onResizerKeyDown(event: KeyboardEvent, column: DataTableColumn) {
    const step = event.shiftKey ? 32 : 8;
    const base = this.currentWidths();
    const current = base[this.columnKey(column)] ?? 0;
    const { min, max } = this.widthLimits(column);
    let delta: number;
    switch (event.key) {
      case "ArrowRight":
        delta = step;
        break;
      case "ArrowLeft":
        delta = -step;
        break;
      case "Home":
        delta = min - current;
        break;
      case "End":
        if (!Number.isFinite(max)) return;
        delta = max - current;
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
    this.columnWidths = this.resizeBy(column, delta, base);
    this.emitResize(column, event);
  }

  /* ---------- Column reordering ---------- */

  private canReorder(column: DataTableColumn): boolean {
    return (
      this.reorderableColumns &&
      !!column &&
      column.reorderable !== false &&
      !this.isControlColumn(column) &&
      !this.frozenSide(column)
    );
  }

  /** Moves a column before or after another one and emits `columnReorder`. */
  private moveColumn(key: string, targetKey: string, after: boolean, originalEvent?: Event) {
    const order = this.orderedColumns.map((column) => this.columnKey(column));
    const from = order.indexOf(key);
    if (from < 0 || key === targetKey || order.indexOf(targetKey) < 0) return false;
    order.splice(from, 1);
    let to = order.indexOf(targetKey);
    if (after) to += 1;
    order.splice(to, 0, key);
    if (to === from) return false;
    this.columnOrder = order;
    emitRenamed(this.aOnColumnReorder, this.columnReorder, { column: key, dragIndex: from, dropIndex: to, columnOrder: order, originalEvent });
    const columns = this.visibleColumns;
    const index = columns.findIndex((column) => this.columnKey(column) === key);
    const header = columns[index]?.header ?? key;
    this.announce(`${header} moved to position ${index + 1} of ${columns.length}`);
    return true;
  }

  private onHeaderPointerDown(event: PointerEvent, column: DataTableColumn) {
    if (event.button !== 0 || !this.canReorder(column)) return;
    const target = event.target as HTMLElement;
    if (target?.closest?.(".any-data-table-column-resizer, .any-data-table-filter-menu-button")) return;
    this.stopColumnDrag();
    this.columnDrag = { key: this.columnKey(column), startX: event.clientX, active: false };
    window.addEventListener("pointermove", this.onColumnDragMove);
    window.addEventListener("pointerup", this.onColumnDragEnd);
    window.addEventListener("pointercancel", this.onColumnDragCancel);
  }

  private onColumnDragMove = (event: PointerEvent) => {
    const drag = this.columnDrag;
    if (!drag) return;
    if (!drag.active && Math.abs(event.clientX - drag.startX) < 6) return;
    if (!drag.active) {
      drag.active = true;
      this.draggingColumn = drag.key;
    }
    event.preventDefault();
    const root = this.element.shadowRoot as ShadowRoot & {
      elementFromPoint?: (x: number, y: number) => Element;
    };
    const th = (root?.elementFromPoint?.(event.clientX, event.clientY) as HTMLElement)?.closest?.(
      "th[data-column-key]"
    ) as HTMLElement;
    const key = th?.getAttribute("data-column-key");
    const column = key && this.visibleColumns.find((item) => this.columnKey(item) === key);
    if (!column || key === drag.key || !this.canReorder(column)) {
      if (this.columnDropIndicator) this.columnDropIndicator = null;
      return;
    }
    const rect = th.getBoundingClientRect();
    const after = event.clientX > rect.left + rect.width / 2;
    if (this.columnDropIndicator?.key !== key || this.columnDropIndicator?.after !== after) {
      this.columnDropIndicator = { key, after };
    }
  };

  private onColumnDragEnd = (event: PointerEvent) => {
    const drag = this.columnDrag;
    const drop = this.columnDropIndicator;
    this.stopColumnDrag();
    if (!drag?.active) return;
    // The click that follows the drag must not sort the column.
    this.suppressHeaderClick = true;
    setTimeout(() => (this.suppressHeaderClick = false), 0);
    if (drop) this.moveColumn(drag.key, drop.key, drop.after, event);
  };

  private onColumnDragCancel = () => this.stopColumnDrag();

  private stopColumnDrag() {
    if (typeof window !== "undefined") {
      window.removeEventListener("pointermove", this.onColumnDragMove);
      window.removeEventListener("pointerup", this.onColumnDragEnd);
      window.removeEventListener("pointercancel", this.onColumnDragCancel);
    }
    this.columnDrag = null;
    if (this.columnDropIndicator) this.columnDropIndicator = null;
    if (this.draggingColumn) this.draggingColumn = null;
  }

  /** Alt+Arrow Left/Right on a focused header moves the column one place. */
  private onHeaderKeyDown(event: KeyboardEvent, column: DataTableColumn) {
    if (!event.altKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    if (!this.canReorder(column)) return;
    const columns = this.visibleColumns;
    const index = columns.indexOf(column);
    const target = columns[index + (event.key === "ArrowRight" ? 1 : -1)];
    if (!target || !this.canReorder(target)) return;
    event.preventDefault();
    const key = this.columnKey(column);
    if (this.moveColumn(key, this.columnKey(target), event.key === "ArrowRight", event)) {
      this.pendingHeaderFocus = key;
    }
  }

  /* ---------- Grouped headers ---------- */

  private groupPath(column: DataTableColumn): string[] {
    const group = column.group;
    if (group == null || group === "") return [];
    return (Array.isArray(group) ? group : [group]).filter((item) => item != null && item !== "");
  }

  /**
   * Header rows: group cells span consecutive columns with the same group
   * path, and a column header spans the rows below its last group.
   */
  private headerRows(columns: DataTableColumn[]): HeaderCell[][] {
    const paths = columns.map((column) => this.groupPath(column));
    const depth = Math.max(0, ...paths.map((path) => path.length));
    const rows: HeaderCell[][] = [];
    for (let level = 0; level <= depth; level++) {
      const row: HeaderCell[] = [];
      let previousKey: string = null;
      columns.forEach((column, index) => {
        const path = paths[index];
        if (path.length === level) {
          row.push({ type: "leaf", column, rowSpan: depth - level + 1 });
          previousKey = null;
        } else if (path.length > level) {
          const key = path.slice(0, level + 1).join("\u0000");
          const last = row[row.length - 1];
          if (last?.type === "group" && previousKey === key) {
            last.colSpan += 1;
            last.columns.push(column);
          } else {
            row.push({ type: "group", label: path[level], colSpan: 1, columns: [column] });
          }
          previousKey = key;
        } else {
          previousKey = null;
        }
      });
      rows.push(row);
    }
    return rows;
  }

  private isColumnVisible(column: DataTableColumn): boolean {
    return this.visibleColumns.includes(column);
  }

  private updateHiddenColumns(hiddenColumns: string[], column?: string, visible = true) {
    this.hiddenColumns = hiddenColumns;
    this.columnVisibilityChange.emit({ hiddenColumns, column, visible });
  }

  /**
   * Shows or hides a column by key (see `DataTableColumn.key`) and emits
   * `columnVisibilityChange`. The last visible column cannot be hidden.
   */
  @Method()
  async setColumnVisible(key: string, visible: boolean): Promise<void> {
    if (this.disabled) return;
    const column = this.columnList.find((item) => this.columnKey(item) === key);
    if (!column || this.isColumnVisible(column) === visible) return;
    if (!visible && this.visibleColumns.length <= 1) return;
    const hidden = (this.hiddenColumns || []).filter((item) => item !== key);
    this.updateHiddenColumns(visible ? hidden : [...hidden, key], key, visible);
  }

  private showAllColumns() {
    if (!(this.hiddenColumns || []).length) return;
    this.updateHiddenColumns([], undefined, true);
  }

  private toggleChooser(anchor: HTMLElement) {
    if (this.isMobile) {
      this.openSheet("columns", anchor);
      return;
    }
    if (this.chooserOverlay?.isOpen) {
      this.chooserOverlay.close();
      return;
    }
    this.chooserAnchor = anchor;
    this.chooserOpen = true;
    this.pendingChooserOpen = true;
  }

  /** any-checkbox echoes programmatic changes, so compare with the live state. */
  private onChooserChange = (event: CustomEvent) => {
    event.stopPropagation();
    const key = (event.target as HTMLElement)?.getAttribute?.("data-column-key");
    const column = this.columnList.find((item) => this.columnKey(item) === key);
    if (!column || !!event.detail?.checked === this.isColumnVisible(column)) return;
    this.setColumnVisible(key, !!event.detail.checked);
  };

  @Watch("globalFilter")
  @Watch("filters")
  protected filtersChanged() {
    this.page = 1;
    this.focusedRowIndex = 0;
  }

  private get sourceRows(): any[] {
    return Array.isArray(this.value) ? this.value : [];
  }

  private get filterMap(): DataTableFilters {
    return this.filters && typeof this.filters === "object" ? this.filters : {};
  }

  /** The column's filter with its match mode resolved. */
  private filterOf(column: DataTableColumn): DataTableFilterMeta {
    const meta = this.filterMap[column.field];
    const matchMode = meta?.matchMode ?? defaultMatchMode(column);
    return { value: meta?.value ?? this.emptyFilterValue(matchMode), matchMode };
  }

  private emptyFilterValue(matchMode: DataTableFilterMatchMode): any {
    if (matchMode === "in") return [];
    if (matchMode === "between") return [null, null];
    return null;
  }

  /** Columns with an active filter, with their resolved filters. */
  private get activeFilters(): { column: DataTableColumn; meta: DataTableFilterMeta }[] {
    return this.columnList
      .filter((column) => column.field && this.filterMap[column.field])
      .map((column) => ({ column, meta: this.filterOf(column) }))
      .filter(({ meta }) => isFilterActive(meta));
  }

  private get hasActiveFilters(): boolean {
    return !!(this.globalFilter || "").trim() || this.activeFilters.length > 0;
  }

  private get filteredRows(): any[] {
    // In lazy mode the server already filtered `value`.
    if (this.lazy) return this.sourceRows;
    const global = (this.globalFilter || "").trim().toLowerCase();
    const active = this.activeFilters;
    // The global filter searches what the user can see.
    const visibleColumns = this.visibleColumns;
    return this.sourceRows.filter((row) => {
      const matchesGlobal =
        !global ||
        visibleColumns.some((column) =>
          this.cellText(row, column).toLowerCase().includes(global)
        );
      if (!matchesGlobal) return false;
      return active.every(({ column, meta }) =>
        matchesFilter(this.valueAt(row, column.field), meta, column.filterType)
      );
    });
  }

  /**
   * Rows matching the filters: counted locally, or the server's
   * `totalRecords` in lazy mode.
   */
  private get filteredCount(): number {
    if (!this.lazy) return this.filteredRows.length;
    return Number.isFinite(this.totalRecords) ? this.totalRecords : this.sourceRows.length;
  }

  /** Replaces one column filter (or removes it with `null`) and emits `filterChange`. */
  private updateFilter(field: string, meta: DataTableFilterMeta | null) {
    this.discardRowDraft(field);
    const next = { ...this.filterMap };
    if (meta) next[field] = meta;
    else delete next[field];
    this.filters = next;
    this.filterChange.emit({
      filters: next,
      field,
      filteredCount: this.filteredCount,
    });
  }

  private discardRowDraft(field: string) {
    clearTimeout(this.rowTimers.get(field));
    this.rowTimers.delete(field);
    this.rowDrafts.delete(field);
  }

  /**
   * Applies a filter row value now, or after `filterDelay` for typed text and
   * numbers. The draft keeps the typed value on screen until then.
   */
  private changeRowFilter(column: DataTableColumn, meta: DataTableFilterMeta, value: any) {
    const field = column.field;
    const next = { matchMode: meta.matchMode, value };
    const delay = this.effectiveFilterDelay;
    if (!delay) {
      this.updateFilter(field, next);
      return;
    }
    this.rowDrafts.set(field, next);
    clearTimeout(this.rowTimers.get(field));
    this.rowTimers.set(
      field,
      setTimeout(() => {
        const draft = this.rowDrafts.get(field);
        this.rowTimers.delete(field);
        if (draft) this.updateFilter(field, draft);
      }, delay)
    );
  }

  /**
   * Sets the filter of a column. Pass `null` or an empty value to clear it.
   * `matchMode` defaults to the column's current operator.
   */
  @Method()
  async setFilter(
    field: string,
    value: any,
    matchMode?: DataTableFilterMatchMode
  ): Promise<void> {
    if (this.disabled) return;
    const column = this.columnList.find((item) => item.field === field);
    const mode = matchMode ?? (column ? this.filterOf(column).matchMode : "contains");
    this.updateFilter(field, value === null || value === undefined ? null : { value, matchMode: mode });
  }

  /** Clears every column filter and emits `filterChange`. The global filter is kept. */
  @Method()
  async clearFilters(): Promise<void> {
    if (this.disabled) return;
    this.menuOverlay?.close();
    Array.from(this.rowDrafts.keys()).forEach((field) => this.discardRowDraft(field));
    this.filters = {};
    this.filterChange.emit({ filters: {}, filteredCount: this.filteredCount });
  }

  private showsFilterMenu(column: DataTableColumn): boolean {
    return !!column.filter && (this.filterDisplay === "menu" || !!column.showFilterMenu);
  }

  private openFilterMenu(column: DataTableColumn, anchor: HTMLElement) {
    if (this.isMobile) {
      this.startMenuDraft(column);
      this.openSheet("filter", anchor);
      return;
    }
    if (this.menuField === column.field && this.menuOverlay?.isOpen) {
      this.menuOverlay.close();
      return;
    }
    this.menuOverlay?.close();
    this.startMenuDraft(column);
    this.menuAnchor = anchor;
    this.pendingMenuOpen = true;
  }

  /** The filter menu edits a copy of the column's filter until Apply. */
  private startMenuDraft(column: DataTableColumn) {
    const current = this.filterOf(column);
    this.menuField = column.field;
    this.menuDraft = {
      matchMode: current.matchMode,
      value: Array.isArray(current.value) ? [...current.value] : current.value,
    };
  }

  /* ---------- Mobile sheets ---------- */

  /** Mobile: opens a sheet (a second tap on its button closes it). */
  private openSheet(sheet: "sort" | "filters" | "filter" | "columns", anchor: HTMLElement) {
    if (this.disabled) return;
    if (this.mobileSheet === sheet && anchor === this.sheetAnchor && sheet !== "filter") {
      this.closeSheet();
      return;
    }
    if (this.mobileSheet && this.mobileSheet !== sheet) this.pendingSheetFocus = true;
    this.sheetAnchor = anchor;
    this.chooserOpen = sheet === "columns";
    if (sheet !== "filter") {
      this.menuField = null;
      this.menuDraft = null;
    }
    this.mobileSheet = sheet;
  }

  /** Mobile: the filter list opens one column's filter in the same sheet. */
  private showSheetFilter(column: DataTableColumn) {
    this.startMenuDraft(column);
    this.pendingSheetFocus = true;
    this.mobileSheet = "filter";
  }

  private closeSheet(restoreFocus = true) {
    if (!this.mobileSheet) return;
    this.mobileSheet = null;
    this.menuField = null;
    this.menuDraft = null;
    this.chooserOpen = false;
    const anchor = this.sheetAnchor;
    this.sheetAnchor = null;
    if (restoreFocus && anchor?.isConnected) this.focusButton(anchor);
  }

  /** The sheet asks to close (swipe, backdrop, Escape, close button). */
  private readonly onSheetDismiss = (event: CustomEvent) => {
    event.stopPropagation();
    this.closeSheet();
  };

  /** any-overlay's own events stay inside the table. */
  private readonly stopOverlayEvent = (event: Event) => event.stopPropagation();

  private readonly onSheetShow = (event: Event) => {
    event.stopPropagation();
    this.focusSheet();
  };

  /** Focuses the first control of the sheet: a list, a filter editor or a checkbox. */
  private async focusSheet() {
    const content = this.sheetContent;
    if (!content || !this.mobileSheet) return;
    const ready = (element: any) => element?.componentOnReady?.().catch(() => undefined);
    const components = Array.from(content.querySelectorAll("*")).filter((element) =>
      element.tagName.startsWith("ANY-")
    );
    await Promise.all(components.map(ready));
    if (!this.mobileSheet || !content.isConnected) return;
    const listbox = content.querySelector<any>("any-listbox");
    if (listbox?.setFocus) {
      await listbox.setFocus();
      return;
    }
    const checkbox = content.querySelector<any>("any-checkbox:not([disabled])");
    if (checkbox?.setFocus) {
      await checkbox.setFocus();
      return;
    }
    const day = content
      .querySelector("any-date-picker")
      ?.shadowRoot?.querySelector<HTMLElement>("[data-date][tabindex='0']");
    const input = day ? null : await this.menuValueInput(content);
    if (!this.mobileSheet || !content.isConnected) return;
    (day ?? input)?.focus();
  }

  private get sortableColumns(): DataTableColumn[] {
    return this.visibleColumns.filter((column) => column.sortable && column.field);
  }

  private get filterableColumns(): DataTableColumn[] {
    return this.visibleColumns.filter((column) => column.filter && column.field);
  }

  /** Mobile sort sheet: one column and direction (a multiple sort keeps one column). */
  private applySheetSort(value: string) {
    if (value === NO_SORT) {
      if (this.sortMode === "multiple") this.multiSortMeta = [];
      else this.sortField = null;
      this.sortChange.emit({ field: null, order: null, ...(this.sortMode === "multiple" ? { multiSortMeta: [] } : {}) });
      this.announce("Sorting removed");
      return;
    }
    const separator = value.lastIndexOf(":");
    const field = value.slice(0, separator);
    const order: 1 | -1 = value.slice(separator + 1) === "-1" ? -1 : 1;
    const column = this.columnList.find((item) => item.field === field);
    if (!column) return;
    if (this.sortMode === "multiple") {
      const next = [{ field, order }];
      this.multiSortMeta = next;
      this.sortChange.emit({ field, order, multiSortMeta: next });
    } else {
      this.sortField = field;
      this.sortOrder = order;
      this.sortChange.emit({ field, order });
    }
    this.announce(`Sorted by ${column.header}, ${order === 1 ? "ascending" : "descending"}`);
  }

  /** A tap on a list item closes the sheet, also on the current value (no valueChange). */
  private readonly onSortSheetClick = (event: MouseEvent) => {
    const path = event.composedPath() as Element[];
    if (path.some((node) => node.classList?.contains("any-listbox-item"))) this.closeSheet();
  };

  private changeDraftMatchMode(matchMode: DataTableFilterMatchMode) {
    if (!this.menuDraft || matchMode === this.menuDraft.matchMode) return;
    const previous = this.menuDraft.value;
    let value = this.emptyFilterValue(matchMode);
    // Keep a single value when switching between single-value operators.
    if (value === null && !Array.isArray(previous)) value = previous;
    this.menuDraft = { matchMode, value };
  }

  private applyMenu() {
    const column = this.columnList.find((item) => item.field === this.menuField);
    if (column && this.menuDraft) {
      this.updateFilter(column.field, isFilterActive(this.menuDraft) ? { ...this.menuDraft } : null);
    }
    this.menuOverlay?.close();
    this.closeSheet();
  }

  private clearMenu() {
    if (this.menuField) this.updateFilter(this.menuField, null);
    this.menuOverlay?.close();
    this.closeSheet();
  }

  private onMenuKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter") return;
    const path = event.composedPath() as HTMLElement[];
    if (path[0]?.tagName !== "INPUT") return;
    if (path.some((element) => element?.tagName === "ANY-DROPDOWN")) return;
    event.preventDefault();
    this.applyMenu();
  };

  /** The active sort: `multiSortMeta` in multiple mode, otherwise `sortField`. */
  private get sortMetas(): DataTableSortMeta[] {
    if (this.sortMode === "multiple") {
      return (Array.isArray(this.multiSortMeta) ? this.multiSortMeta : []).filter(
        (meta) => meta?.field
      );
    }
    return this.sortField ? [{ field: this.sortField, order: this.sortOrder === -1 ? -1 : 1 }] : [];
  }

  private compareBy(a: any, b: any, meta: DataTableSortMeta): number {
    const left = this.valueAt(a, meta.field);
    const right = this.valueAt(b, meta.field);
    const empty = (value: any) => value === null || value === undefined || value === "";
    // Empty values go last in both directions.
    if (empty(left) || empty(right)) return empty(left) === empty(right) ? 0 : empty(left) ? 1 : -1;
    const column = this.columnList.find((item) => item.field === meta.field);
    const result = column?.sortCompare
      ? column.sortCompare(left, right, a, b)
      : compareSortValues(left, right);
    return (Number(result) || 0) * (meta.order === -1 ? -1 : 1);
  }

  private get sortedRows(): any[] {
    // Grouped rows sort by the group field first, so each group is contiguous.
    const metas = this.groupRowsBy
      ? [
          {
            field: this.groupRowsBy,
            order: this.sortMetas.find((meta) => meta.field === this.groupRowsBy)?.order ?? 1,
          },
          ...this.sortMetas.filter((meta) => meta.field !== this.groupRowsBy),
        ]
      : this.sortMetas;
    // In lazy mode the server already sorted `value`.
    if (this.lazy || !metas.length) return this.filteredRows;
    return [...this.filteredRows].sort((a, b) => {
      for (const meta of metas) {
        const result = this.compareBy(a, b, meta);
        if (result) return result;
      }
      return 0;
    });
  }

  /** Rows the paginator pages through. */
  private get totalRows(): number {
    return this.lazy ? this.filteredCount : this.sortedRows.length;
  }

  private get pageCount(): number {
    return Math.max(1, Math.ceil(this.totalRows / Math.max(1, this.rows)));
  }

  private get visibleRows(): any[] {
    // Lazy virtual scrolling: every row of `totalRecords`, loaded or not.
    if (this.lazyVirtual) return this.lazyVirtualRows;
    // In lazy mode `value` is the current page; virtual scrolling and print show every row.
    if (!this.paginator || this.lazy || this.virtualActive || this.printing) return this.sortedRows;
    const page = Math.min(this.pageCount, Math.max(1, this.page));
    const start = (page - 1) * Math.max(1, this.rows);
    return this.sortedRows.slice(start, start + this.rows);
  }

  // ---------------------------------------------------------------- Virtual scrolling

  /** `virtualScroll` applies: not with row groups or row expansion. */
  private get virtualData(): boolean {
    return this.virtualScroll && !this.groupRowsBy && !this.rowExpansion;
  }

  /** Only the rows in view are rendered (always every row while printing). */
  private get virtualActive(): boolean {
    return this.virtualData && !this.printing;
  }

  /** Lazy virtual scrolling: rows load in blocks of `rows` as they come into view. */
  private get lazyVirtual(): boolean {
    return this.lazy && this.virtualData;
  }

  private get virtualRowHeightPx(): number {
    if (this.virtualRowHeight > 0) return this.virtualRowHeight;
    return this.measuredRowHeight > 0 ? this.measuredRowHeight : VIRTUAL_DEFAULT_ROW_HEIGHT;
  }

  private get virtualBlockSize(): number {
    return Math.max(1, Math.floor(this.rows) || 1);
  }

  /**
   * Lazy virtual scrolling: an array as long as `totalRecords` with the
   * loaded blocks in place and holes for the rows that are not loaded.
   */
  private get lazyVirtualRows(): any[] {
    const total =
      Number.isFinite(this.totalRecords) && this.totalRecords >= 0 ? Math.floor(this.totalRecords) : null;
    const version = this.virtualPagesVersion;
    const cache = this.virtualRowsCache;
    if (cache && cache.version === version && cache.total === total) return cache.rows;
    const size = this.virtualBlockSize;
    let length = total ?? 0;
    if (total === null) {
      this.virtualPages.forEach((rows, page) => {
        length = Math.max(length, (page - 1) * size + rows.length);
      });
    }
    const out = new Array(length);
    this.virtualPages.forEach((rows, page) => {
      const offset = (page - 1) * size;
      rows.forEach((row, index) => {
        if (offset + index < length) out[offset + index] = row;
      });
    });
    this.virtualRowsCache = { version, total, rows: out };
    return out;
  }

  private clearVirtualPages() {
    this.virtualPages.clear();
    this.virtualRequested = null;
    this.virtualPagesVersion++;
  }

  /** The rendered range, kept inside the rows. */
  private virtualWindow(total = this.visibleRows.length): { start: number; end: number } {
    const count = Math.max(1, this.virtualRange.end - this.virtualRange.start);
    const end = Math.min(total, this.virtualRange.end);
    const start = Math.max(0, Math.min(this.virtualRange.start, end - (end < this.virtualRange.end ? count : 0)));
    return { start, end };
  }

  private measureVirtualRow() {
    if (this.virtualRowHeight > 0 || this.measuredRowHeight) return;
    const tr = this.element.shadowRoot?.querySelector<HTMLElement>(
      ".any-data-table-row:not(.any-data-table-row-editing)"
    );
    const height = tr?.getBoundingClientRect().height;
    if (height > 0) this.measuredRowHeight = Math.round(height * 100) / 100;
  }

  /** Rows of the viewport below the sticky header. */
  private virtualViewport(): { top: number; height: number } {
    const container = this.containerElement;
    const head = this.tableElement?.tHead?.offsetHeight || 0;
    const rowHeight = this.virtualRowHeightPx;
    if (!container || !(container.clientHeight > 0)) {
      return { top: 0, height: VIRTUAL_INITIAL_ROWS * rowHeight };
    }
    return {
      top: Math.max(0, container.scrollTop),
      height: Math.max(rowHeight, container.clientHeight - head),
    };
  }

  private onContainerScroll = () => {
    if (!this.virtualActive || this.virtualFrame !== null) return;
    if (typeof requestAnimationFrame !== "function") {
      this.updateVirtualRange();
      return;
    }
    this.virtualFrame = requestAnimationFrame(() => {
      this.virtualFrame = null;
      this.updateVirtualRange();
    });
  };

  /** Renders the rows of the viewport and loads missing blocks (lazy). */
  private updateVirtualRange() {
    if (!this.virtualActive) return;
    const rowHeight = this.virtualRowHeightPx;
    const total = this.visibleRows.length;
    let start: number;
    let end: number;
    if (this.containerElement && !(this.containerElement.clientHeight > 0)) {
      // Not laid out (hidden, or no layout engine): keep the range in the rows.
      ({ start, end } = this.virtualWindow(total));
    } else {
      const { top, height } = this.virtualViewport();
      start = Math.max(0, Math.min(total, Math.floor(top / rowHeight) - VIRTUAL_OVERSCAN));
      end = Math.max(start, Math.min(total, Math.ceil((top + height) / rowHeight) + VIRTUAL_OVERSCAN));
    }
    if (start !== this.virtualRange.start || end !== this.virtualRange.end) {
      this.virtualRange = { start, end };
    }
    this.queueVirtualLoad();
    const key = `${start}:${end}:${total}`;
    if (key !== this.lastVirtualRange) {
      this.lastVirtualRange = key;
      this.virtualRangeChange.emit({ first: start, last: end, total });
    }
  }

  /** Lazy virtual scrolling: requests the first block in view that is not loaded yet. */
  private queueVirtualLoad() {
    if (!this.lazyVirtual || this.printing || this.virtualRequested !== null || this.lazyTimer) return;
    const size = this.virtualBlockSize;
    const total = this.visibleRows.length;
    const { start, end } = this.virtualWindow(total);
    const firstPage = Math.floor(start / size) + 1;
    const lastPage = Math.max(firstPage, Math.floor(Math.max(start, end - 1) / size) + 1);
    const knownTotal = Number.isFinite(this.totalRecords);
    for (let page = firstPage; page <= lastPage; page++) {
      if (this.virtualPages.has(page)) continue;
      if (page > 1 && knownTotal && (page - 1) * size >= total) break;
      this.lastLazyRequest = null;
      // The page watcher schedules the request.
      if (this.page !== page) this.page = page;
      else this.scheduleLazyLoad();
      return;
    }
  }

  /** Rows a Page Up/Page Down moves by. */
  private get virtualPageStep(): number {
    return Math.max(1, Math.floor(this.virtualViewport().height / this.virtualRowHeightPx) - 1);
  }

  /**
   * Scrolls row `index` into view. Returns `false` when it is not rendered
   * yet: `focus` then moves to it after the next render.
   */
  private revealRow(index: number, focus: { row: number; col?: number }): boolean {
    const container = this.containerElement;
    const rowHeight = this.virtualRowHeightPx;
    if (container && container.clientHeight > 0) {
      const { height } = this.virtualViewport();
      const top = index * rowHeight;
      if (top < container.scrollTop) container.scrollTop = top;
      else if (top + rowHeight > container.scrollTop + height) {
        container.scrollTop = top + rowHeight - height;
      }
    }
    const rendered = this.element.shadowRoot?.querySelector(
      `.any-data-table-row[data-row-index="${index}"]`
    );
    if (rendered && index >= this.virtualRange.start && index < this.virtualRange.end) return true;
    this.pendingVirtualFocus = focus;
    if (!container || !(container.clientHeight > 0)) {
      const count = Math.max(1, this.virtualRange.end - this.virtualRange.start);
      const start = Math.max(0, index - Math.floor(count / 2));
      this.virtualRange = { start, end: start + count };
    }
    this.updateVirtualRange();
    return false;
  }

  private focusPendingVirtualRow() {
    if (!this.pendingVirtualFocus) return;
    const { row, col } = this.pendingVirtualFocus;
    const tr = this.element.shadowRoot?.querySelector<HTMLElement>(
      `.any-data-table-row[data-row-index="${row}"]`
    );
    if (!tr) return;
    this.pendingVirtualFocus = null;
    const target =
      col === undefined ? tr : tr.querySelector<HTMLElement>(`td[data-col-index="${col}"]`);
    target?.focus({ preventScroll: true });
  }

  // ---------------------------------------------------------------- Export and print

  /** Columns `exportCSV()` writes: the visible data columns in their order. */
  private get exportColumns(): DataTableColumn[] {
    return this.visibleColumns.filter(
      (column) =>
        !this.isControlColumn(column) &&
        column.exportable !== false &&
        (column.field || column.exportFormatter)
    );
  }

  /** Rows `exportCSV()` writes: every filtered and sorted row (the loaded ones in lazy mode). */
  private exportRows(selectionOnly: boolean): any[] {
    // `filter` drops the holes of lazy virtual scrolling.
    const rows = this.lazy ? this.visibleRows.filter(() => true) : this.sortedRows;
    if (!selectionOnly) return rows;
    if (this.cellMode) {
      const cells = this.selectionArray as DataTableCellSelection[];
      return rows.filter((row) => cells.some((cell) => this.sameRow(cell?.row, row)));
    }
    const keys = this.selectedKeys();
    const selected = rows.filter((row) => keys.has(this.rowKey(row)));
    if (this.lazy) {
      // Selected rows of pages that are not loaded follow in selection order.
      const written = new Set(selected.map((row) => this.rowKey(row)));
      this.selectionArray.forEach((row) => {
        if (!written.has(this.rowKey(row))) selected.push(row);
      });
    }
    return selected;
  }

  /**
   * Exports the rows as CSV: the visible columns in their order (without
   * selection, expander, handle and row editor columns, and columns with
   * `exportable: false`), every filtered and sorted row (the loaded rows in
   * `lazy` mode), or only the selected ones. Saves `<exportFilename>.csv`
   * unless `download` is `false`, and resolves to the CSV text.
   */
  @Method()
  async exportCSV(options: DataTableExportOptions = {}): Promise<string> {
    const separator = options.separator || this.csvSeparator || ",";
    const columns = this.exportColumns;
    const lines = [
      columns
        .map((column) => csvField(column.exportHeader ?? column.header ?? column.field ?? "", separator))
        .join(separator),
    ];
    this.exportRows(!!options.selectionOnly).forEach((row) => {
      lines.push(
        columns
          .map((column) => {
            const value = this.valueAt(row, column.field);
            return csvField(
              column.exportFormatter ? column.exportFormatter(value, row, column) : value,
              separator
            );
          })
          .join(separator)
      );
    });
    const csv = lines.join("\r\n");
    if (options.download !== false) downloadCsv(csv, options.filename || this.exportFilename || "data");
    return csv;
  }

  /**
   * Prints the table on its own: every filtered and sorted row (the loaded
   * rows in `lazy` mode) without the paginator, toolbar and filter row, and
   * without the rest of the page. Resolves when the print dialog has opened.
   */
  @Method()
  async print(): Promise<void> {
    if (typeof window === "undefined" || typeof window.print !== "function" || this.printing) return;
    this.printing = true;
    await new Promise<void>((resolve) => this.renderWaiters.push(resolve));
    this.printMarks = markPrint(this.element);
    const done = () => {
      window.removeEventListener("afterprint", done);
      unmarkPrint(this.printMarks);
      this.printMarks = [];
      this.printing = false;
    };
    window.addEventListener("afterprint", done);
    try {
      window.print();
    } catch {
      done();
    }
  }

  private valueAt(row: any, field: string): any {
    if (!row || !field) return undefined;
    return field.split(".").reduce((value, key) => value?.[key], row);
  }

  private cellText(row: any, column: DataTableColumn): string {
    const value = this.valueAt(row, column.field);
    return value == null ? "" : String(value);
  }

  /**
   * Stable identity of a row: the `dataKey` value when set, otherwise the row
   * object itself. Never the render index, which changes with sorting,
   * filtering and pagination.
   */
  private rowKey(row: any): any {
    return this.dataKey ? this.valueAt(row, this.dataKey) : row;
  }

  private get selectionArray(): any[] {
    return Array.isArray(this.selection) ? this.selection : [];
  }

  private selectedKeys(): Set<any> {
    return new Set(this.selectionArray.map((row) => this.rowKey(row)));
  }

  private isSelected(row: any, keys: Set<any> = this.selectedKeys()): boolean {
    return keys.has(this.rowKey(row));
  }

  /** Rows the select-all checkbox and `selectAll()` act on. */
  private get selectAllRows(): any[] {
    return this.selectAllScope === "page" ? this.visibleRows : this.sortedRows;
  }

  private selectAllState(keys: Set<any> = this.selectedKeys()) {
    const scope = this.selectionMode === "multiple" ? this.selectAllRows : [];
    const selected = scope.filter((row) => keys.has(this.rowKey(row))).length;
    const all = scope.length > 0 && selected === scope.length;
    return { scope, all, some: selected > 0 && !all };
  }

  private emitSelection(detail: DataTableSelectionEvent) {
    this.selection = detail.selection;
    this.rowSelectionChange.emit(detail);
  }

  /** Row selection with checkboxes (`single` or `multiple`). */
  private get rowSelection(): boolean {
    return this.selectionMode === "single" || this.selectionMode === "multiple";
  }

  private get cellMode(): boolean {
    return this.selectionMode === "cell";
  }

  private toggleRow(row: any, originalEvent?: Event) {
    if (!this.rowSelection) return;
    // Checkbox changes arrive as CustomEvents: use the Shift key of the pointer.
    const shift =
      originalEvent && "shiftKey" in originalEvent
        ? (originalEvent as MouseEvent).shiftKey
        : this.pointerShift;
    this.pointerShift = false;
    if (shift && this.selectionMode === "multiple" && this.selectRange(row, originalEvent)) return;
    this.selectionAnchor = this.rowKey(row);
    const keys = this.selectedKeys();
    const key = this.rowKey(row);
    const selected = !keys.has(key);
    let next: any[];
    if (this.selectionMode === "single") {
      next = selected ? [row] : [];
    } else {
      next = selected
        ? [...this.selectionArray, row]
        : this.selectionArray.filter((item) => this.rowKey(item) !== key);
    }
    this.emitSelection({ selection: next, row, selected, type: "row", originalEvent });
  }

  /**
   * Shift+click / Shift+Space: selects every row between the last toggled row
   * and this one (in the sorted, filtered order), keeping the selection.
   */
  private selectRange(row: any, originalEvent?: Event): boolean {
    const rows = this.sortedRows;
    const from = rows.findIndex((item) => this.rowKey(item) === this.selectionAnchor);
    const to = rows.findIndex((item) => this.rowKey(item) === this.rowKey(row));
    if (from < 0 || to < 0) return false;
    const range = rows.slice(Math.min(from, to), Math.max(from, to) + 1);
    const keys = this.selectedKeys();
    const next = [...this.selectionArray, ...range.filter((item) => !keys.has(this.rowKey(item)))];
    this.emitSelection({ selection: next, row, rows: range, selected: true, type: "range", originalEvent });
    return true;
  }

  private sameRow(a: any, b: any): boolean {
    return a !== undefined && b !== undefined && this.rowKey(a) === this.rowKey(b);
  }

  private isCellSelected(row: any, column: DataTableColumn): boolean {
    const field = this.columnKey(column);
    return this.selectionArray.some((cell) => cell?.field === field && this.sameRow(cell.row, row));
  }

  /**
   * Cell selection: a click selects one cell, Ctrl/Meta+click toggles a cell,
   * Shift selects the block between the last selected cell and this one.
   */
  private selectCell(row: any, column: DataTableColumn, originalEvent?: Event) {
    if (!this.cellMode) return;
    const field = this.columnKey(column);
    const cell = { row, field };
    const modifiers = (originalEvent ?? {}) as KeyboardEvent;
    const cells = this.selectionArray.filter((item) => item && "field" in item && "row" in item);
    let next: DataTableCellSelection[] = null;
    let selected = true;
    if (modifiers.shiftKey && this.cellAnchor) {
      const rows = this.sortedRows;
      const keys = this.visibleColumns.map((item) => this.columnKey(item));
      const r1 = rows.findIndex((item) => this.sameRow(item, this.cellAnchor.row));
      const r2 = rows.findIndex((item) => this.sameRow(item, row));
      const c1 = keys.indexOf(this.cellAnchor.field);
      const c2 = keys.indexOf(field);
      if (r1 >= 0 && r2 >= 0 && c1 >= 0 && c2 >= 0) {
        next = [];
        for (let r = Math.min(r1, r2); r <= Math.max(r1, r2); r++) {
          for (let c = Math.min(c1, c2); c <= Math.max(c1, c2); c++) {
            next.push({ row: rows[r], field: keys[c] });
          }
        }
      }
    }
    if (!next && (modifiers.ctrlKey || modifiers.metaKey)) {
      selected = !this.isCellSelected(row, column);
      next = selected
        ? [...cells, cell]
        : cells.filter((item) => !(item.field === field && this.sameRow(item.row, row)));
      this.cellAnchor = cell;
    }
    if (!next) {
      next = [cell];
      this.cellAnchor = cell;
    }
    this.selection = next;
    this.cellSelectionChange.emit({ selection: next, cell, selected, originalEvent });
  }

  /* ---------- Row expansion ---------- */

  private isExpanded(row: any): boolean {
    return (Array.isArray(this.expandedRows) ? this.expandedRows : []).some((item) =>
      this.sameRow(item, row)
    );
  }

  private toggleExpansion(row: any, originalEvent?: Event) {
    const expanded = !this.isExpanded(row);
    const current = Array.isArray(this.expandedRows) ? this.expandedRows : [];
    const next = expanded ? [...current, row] : current.filter((item) => !this.sameRow(item, row));
    this.expandedRows = next;
    emitRenamed(this.aOnRowToggle, this.rowToggle, { row, expanded, expandedRows: next, originalEvent });
  }

  /* ---------- Row groups ---------- */

  private groupValue(row: any): any {
    return this.valueAt(row, this.groupRowsBy);
  }

  /** Comparable form of a group value (dates by time). */
  private groupKey(value: any): any {
    return value instanceof Date ? value.getTime() : value;
  }

  private isGroupExpanded(value: any): boolean {
    if (!this.expandableRowGroups || !Array.isArray(this.expandedRowGroups)) return true;
    const key = this.groupKey(value);
    return this.expandedRowGroups.some((item) => this.groupKey(item) === key);
  }

  private toggleGroup(value: any, originalEvent?: Event) {
    const key = this.groupKey(value);
    const all: any[] = [];
    for (const row of this.sortedRows) {
      const group = this.groupValue(row);
      if (!all.some((item) => this.groupKey(item) === this.groupKey(group))) all.push(group);
    }
    const current = Array.isArray(this.expandedRowGroups) ? this.expandedRowGroups : all;
    const expanded = !this.isGroupExpanded(value);
    const next = expanded
      ? [...current, value]
      : current.filter((item) => this.groupKey(item) !== key);
    this.expandedRowGroups = next;
    emitRenamed(this.aOnRowGroupToggle, this.rowGroupToggle, { group: value, expanded, expandedRowGroups: next, originalEvent });
  }

  /* ---------- Row reordering ---------- */

  /** Moves `row` before or after `target` in `value` and emits `rowReorder`. */
  private moveRow(row: any, target: any, after: boolean, originalEvent?: Event): boolean {
    const value = this.sourceRows;
    const from = value.indexOf(row);
    let to = value.indexOf(target);
    if (from < 0 || to < 0 || row === target) return false;
    if (after) to += 1;
    if (from < to) to -= 1;
    if (to === from) return false;
    const next = [...value];
    next.splice(from, 1);
    next.splice(to, 0, row);
    this.value = next;
    emitRenamed(this.aOnRowReorder, this.rowReorder, { row, dragIndex: from, dropIndex: to, value: next, originalEvent });
    this.announce(`${this.rowName(row, from)} moved to position ${to + 1} of ${next.length}`);
    return true;
  }

  /** Keyboard reordering: one step up or down in the displayed order. */
  private moveRowBy(row: any, delta: number, originalEvent: Event, handle: boolean) {
    const order = this.sortedRows;
    const index = order.indexOf(row);
    const target = order[index + delta];
    if (index < 0 || target === undefined) return;
    if (this.moveRow(row, target, delta > 0, originalEvent)) {
      this.pendingFocus = { row, handle };
    }
  }

  private onHandlePointerDown(event: PointerEvent, row: any) {
    if (event.button !== 0) return;
    event.preventDefault();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    this.drag = { row, startY: event.clientY, active: false };
  }

  private onHandlePointerMove(event: PointerEvent) {
    const drag = this.drag;
    if (!drag) return;
    if (!drag.active && Math.abs(event.clientY - drag.startY) < 4) return;
    drag.active = true;
    this.draggingIndex = this.visibleRows.indexOf(drag.row);
    const root = this.element.shadowRoot as ShadowRoot & { elementFromPoint?: (x: number, y: number) => Element };
    const under = root?.elementFromPoint?.(event.clientX, event.clientY) as HTMLElement;
    const tr = under?.closest?.("tr.any-data-table-row") as HTMLElement;
    if (!tr) {
      this.dropIndicator = null;
      return;
    }
    const rect = tr.getBoundingClientRect();
    const index = Number(tr.getAttribute("data-row-index"));
    const after = event.clientY > rect.top + rect.height / 2;
    if (this.dropIndicator?.index !== index || this.dropIndicator?.after !== after) {
      this.dropIndicator = { index, after };
    }
  }

  private onHandlePointerUp(event: PointerEvent) {
    const drag = this.drag;
    const drop = this.dropIndicator;
    this.endDrag();
    if (!drag?.active || !drop) return;
    const target = this.visibleRows[drop.index];
    if (target !== undefined) this.moveRow(drag.row, target, drop.after, event);
  }

  private endDrag() {
    this.drag = null;
    this.dropIndicator = null;
    this.draggingIndex = null;
  }

  private onHandleKeyDown(event: KeyboardEvent, row: any) {
    if (event.key === "Escape" && this.drag) {
      event.stopPropagation();
      this.endDrag();
      return;
    }
    if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
    event.preventDefault();
    event.stopPropagation();
    this.moveRowBy(row, event.key === "ArrowUp" ? -1 : 1, event, true);
  }

  /* ---------- Row events ---------- */

  private onRowClick(event: MouseEvent, row: any, rowIndex: number) {
    if (this.isInteractiveTarget(event)) return;
    emitRenamed(this.aOnRowClick, this.rowClick, { row, rowIndex, originalEvent: event });
    // A click that opens a cell editor does not toggle the row.
    const editCell = (event.target as HTMLElement)?.closest?.(".any-data-table-cell-editable");
    if (this.rowSelection && !editCell) this.toggleRow(row, event);
  }

  private onRowDblClick(event: MouseEvent, row: any, rowIndex: number) {
    if (this.isInteractiveTarget(event)) return;
    emitRenamed(this.aOnRowDblClick, this.rowDblClick, { row, rowIndex, originalEvent: event });
  }

  private onRowContextMenu(event: MouseEvent, row: any, rowIndex: number) {
    this.contextMenuSelection = row;
    let x = event.clientX;
    let y = event.clientY;
    // The context menu key reports no pointer position: anchor to the row.
    if (!x && !y) {
      const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      x = rect.left + 16;
      y = rect.bottom;
    }
    emitRenamed(this.aOnRowContextMenu, this.rowContextMenu, { row, rowIndex, originalEvent: event, x, y });
  }

  /** Shift+click selects a range: keep the browser from selecting text. */
  private onRowMouseDown(event: MouseEvent) {
    this.pointerShift = event.shiftKey;
    if (event.shiftKey && (this.selectionMode === "multiple" || this.cellMode)) {
      event.preventDefault();
    }
  }

  private announce(text: string) {
    // Re-announce identical text by clearing it first.
    this.announcement = this.announcement === text ? `${text}\u00a0` : text;
  }

  /* ---------- Editing ---------- */

  /** Editing is on and not blocked by `readonly` or `disabled`. */
  private get canEdit(): boolean {
    return (this.editMode === "cell" || this.editMode === "row") && !this.readonly && !this.disabled;
  }

  /** Cells take focus and arrow keys: cell selection or cell editing. */
  private get cellNavigation(): boolean {
    return this.cellMode || this.editMode === "cell";
  }

  private isEditableCell(row: any, column: DataTableColumn): boolean {
    if (!this.canEdit || !column?.editor || !column.field || this.isControlColumn(column)) {
      return false;
    }
    return typeof column.editable === "function" ? !!column.editable(row) : true;
  }

  private isEditingRow(row: any): boolean {
    return !!this.editing && this.sameRow(this.editing.row, row);
  }

  private isEditingCell(row: any, column: DataTableColumn): boolean {
    if (!column.field || !this.isEditingRow(row)) return false;
    return this.editMode === "row"
      ? column.field in this.editing.draft
      : this.editing.field === column.field;
  }

  /** Rows the user sees: the page, without rows of collapsed groups. */
  private get editableRowOrder(): any[] {
    const rows = this.visibleRows;
    if (!this.groupRowsBy) return rows;
    return rows.filter((row) => this.isGroupExpanded(this.groupValue(row)));
  }

  /** Opens the editor of a cell (cell mode) or a row (row mode). */
  private startEditing(row: any, field?: string, originalEvent?: Event): boolean {
    if (!this.canEdit || row === undefined) return false;
    const columns = this.visibleColumns.filter((column) => this.isEditableCell(row, column));
    const targets =
      this.editMode === "row" ? columns : columns.filter((column) => column.field === field);
    if (!targets.length) return false;
    if (this.editing) {
      if (
        this.isEditingRow(row) &&
        (this.editMode === "row" || this.editing.field === targets[0].field)
      ) {
        return true;
      }
      // One editor at a time: the open one is saved first (and stays when invalid).
      if (!this.saveEditing(originalEvent)) return false;
      row = this.pendingEditFocus && this.sameRow(this.pendingEditFocus.row, row)
        ? this.pendingEditFocus.row
        : row;
      this.pendingEditFocus = null;
    }
    const draft: Record<string, any> = {};
    targets.forEach((column) => (draft[column.field] = this.valueAt(row, column.field)));
    const cellField = this.editMode === "cell" ? targets[0].field : undefined;
    this.editing = { row, field: cellField, draft, errors: {} };
    this.pendingEditorFocus =
      this.editMode === "row" && field && field in draft ? field : targets[0].field;
    this.watchOutsidePointer(this.editMode === "cell");
    emitRenamed(this.aOnEditInit, this.editInit, {
      mode: this.editMode,
      row,
      rowIndex: this.visibleRows.indexOf(row),
      field: cellField,
      originalEvent,
    });
    return true;
  }

  private validateValue(column: DataTableColumn, value: any, row: any): string | null {
    if (!column) return null;
    const empty =
      value === null ||
      value === undefined ||
      (typeof value === "string" && !value.trim()) ||
      (typeof value === "number" && Number.isNaN(value));
    if (column.required && empty) return `${column.header ?? column.field} is required`;
    const result = column.validator?.(value, row, column);
    return typeof result === "string" && result ? result : null;
  }

  private setDraft(field: string, value: any) {
    const editing = this.editing;
    if (!editing) return;
    const errors = { ...editing.errors };
    // A shown error is re-checked while the user fixes the value.
    if (errors[field]) {
      const column = this.columnList.find((item) => item.field === field);
      const error = this.validateValue(column, value, editing.row);
      if (error) errors[field] = error;
      else delete errors[field];
    }
    this.editing = { ...editing, draft: { ...editing.draft, [field]: value }, errors };
  }

  /** A copy of `row` with `field` (a dot path) set to `value`. */
  private withValue(row: any, field: string, value: any): any {
    const [key, ...rest] = field.split(".");
    const base = row && typeof row === "object" ? row : {};
    return {
      ...base,
      [key]: rest.length ? this.withValue(base[key], rest.join("."), value) : value,
    };
  }

  /**
   * Validates and saves the open editor. Returns `false` when it stays open:
   * a value is invalid, or `editComplete` was prevented.
   */
  private saveEditing(originalEvent?: Event, refocus = false): boolean {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    const editing = this.editing;
    if (!editing) return true;
    const { row } = editing;
    const errors: Record<string, string> = {};
    Object.keys(editing.draft).forEach((field) => {
      const column = this.columnList.find((item) => item.field === field);
      const error = this.validateValue(column, editing.draft[field], row);
      if (error) errors[field] = error;
    });
    const invalid = Object.keys(errors);
    if (invalid.length) {
      this.editing = { ...editing, errors };
      this.pendingEditorFocus = invalid[0];
      this.announce(errors[invalid[0]]);
      return false;
    }
    const changes: Record<string, any> = {};
    let newRow = row;
    Object.keys(editing.draft).forEach((field) => {
      const value = editing.draft[field];
      if (sameEditValue(value, this.valueAt(row, field))) return;
      changes[field] = value;
      newRow = this.withValue(newRow, field, value);
    });
    const changed = Object.keys(changes).length > 0;
    // Lazy virtual scrolling: the edited row may belong to another loaded block.
    const block = this.lazyVirtual ? this.virtualBlockOf(row) : null;
    const source = block ? block.rows : this.sourceRows;
    let index = source.indexOf(row);
    if (index < 0) index = source.findIndex((item) => this.sameRow(item, row));
    const value =
      changed && index >= 0 ? source.map((item, i) => (i === index ? newRow : item)) : source;
    const rowIndex = this.visibleRows.indexOf(row);
    const event = emitRenamed(this.aOnEditComplete, this.editComplete, {
      mode: this.editMode,
      row,
      rowIndex,
      field: editing.field,
      newRow,
      changes,
      value,
      originalEvent,
    });
    if (event.defaultPrevented) return false;
    this.closeEditor(refocus ? { row: newRow, field: editing.field } : undefined);
    if (changed && index >= 0) {
      if (block) {
        this.virtualPages.set(block.page, value);
        this.virtualPagesVersion++;
        // `value` is the block of the current page; other blocks change in place.
        if (block.page === Math.max(1, this.page || 1)) {
          this.virtualRequested = block.page;
          this.value = value;
        }
      } else {
        this.value = value;
      }
      this.replaceRowReferences(row, newRow);
    }
    this.announce(changed ? `${this.rowName(newRow, rowIndex)} saved` : "No changes");
    return true;
  }

  /** Lazy virtual scrolling: the loaded block that holds `row`. */
  private virtualBlockOf(row: any): { page: number; rows: any[] } | null {
    for (const [page, rows] of this.virtualPages) {
      if (rows.some((item) => item === row || this.sameRow(item, row))) return { page, rows };
    }
    return null;
  }

  private cancelEditing(originalEvent?: Event, refocus = false) {
    const editing = this.editing;
    if (!editing) return;
    this.closeEditor(refocus ? { row: editing.row, field: editing.field } : undefined);
    emitRenamed(this.aOnEditCancel, this.editCancel, {
      mode: this.editMode,
      row: editing.row,
      rowIndex: this.visibleRows.indexOf(editing.row),
      field: editing.field,
      originalEvent,
    });
    this.announce("Edit cancelled");
  }

  private closeEditor(focus?: { row: any; field?: string }) {
    clearTimeout(this.saveTimer);
    this.saveTimer = null;
    this.editing = null;
    this.pendingEditorFocus = null;
    this.watchOutsidePointer(false);
    this.pendingEditFocus = focus ?? null;
  }

  /** Saves after the editor finished handling its own event (a pick in a list). */
  private saveSoon(originalEvent?: Event) {
    clearTimeout(this.saveTimer);
    const editing = this.editing;
    this.saveTimer = setTimeout(() => {
      this.saveTimer = null;
      if (this.editing === editing || this.editing?.row === editing?.row) {
        this.saveEditing(originalEvent, true);
      }
    });
  }

  /** The edited copy keeps the row's selection, expansion and anchors. */
  private replaceRowReferences(previous: any, next: any) {
    const swap = (item: any) => (item === previous ? next : item);
    if (Array.isArray(this.selection)) {
      if (this.cellMode) {
        if (this.selection.some((cell) => cell?.row === previous)) {
          this.selection = this.selection.map((cell) =>
            cell?.row === previous ? { ...cell, row: next } : cell
          );
        }
      } else if (this.selection.includes(previous)) {
        this.selection = this.selection.map(swap);
      }
    } else if ((this.selection as any) === previous) {
      this.selection = next;
    }
    if (Array.isArray(this.expandedRows) && this.expandedRows.includes(previous)) {
      this.expandedRows = this.expandedRows.map(swap);
    }
    if (this.contextMenuSelection === previous) this.contextMenuSelection = next;
    if (this.selectionAnchor === previous) this.selectionAnchor = next;
    if (this.cellAnchor?.row === previous) this.cellAnchor = { ...this.cellAnchor, row: next };
  }

  private watchOutsidePointer(on: boolean) {
    if (on === this.outsidePointerWatched || typeof document === "undefined") return;
    this.outsidePointerWatched = on;
    if (on) document.addEventListener("pointerdown", this.onOutsidePointer, true);
    else document.removeEventListener("pointerdown", this.onOutsidePointer, true);
  }

  /** Cell mode: a press outside the edited cell saves it (it stays open when invalid). */
  private onOutsidePointer = (event: PointerEvent) => {
    if (!this.editing || this.editMode !== "cell") return;
    const cell = this.element.shadowRoot?.querySelector(".any-data-table-cell-editing");
    if (cell && event.composedPath().includes(cell)) return;
    this.saveEditing(event);
  };

  /** Enter saves, Escape cancels; in cell mode Tab moves to the next editable cell. */
  private onEditorKeyDown(event: KeyboardEvent, row: any, column: DataTableColumn) {
    // The editor used the key itself (an open list or calendar).
    if (event.defaultPrevented || event.isComposing) return;
    switch (event.key) {
      case "Enter":
        if (event.shiftKey || event.altKey || event.ctrlKey || event.metaKey) return;
        event.preventDefault();
        this.saveEditing(event, true);
        return;
      case "Escape":
        event.preventDefault();
        this.cancelEditing(event, true);
        return;
      case "Tab":
        if (this.editMode !== "cell") return;
        event.preventDefault();
        this.editNextCell(row, column, event.shiftKey ? -1 : 1, event);
        return;
    }
  }

  /** Tab in cell mode: save, then edit the next (or previous) editable cell. */
  private editNextCell(row: any, column: DataTableColumn, delta: number, event: Event) {
    const rows = this.editableRowOrder;
    const columns = this.visibleColumns;
    let r = rows.indexOf(row);
    let c = columns.indexOf(column);
    let target: { row: any; field: string } = null;
    while (r >= 0 && r < rows.length) {
      c += delta;
      if (c < 0 || c >= columns.length) {
        r += delta;
        c = delta > 0 ? -1 : columns.length;
        continue;
      }
      if (this.isEditableCell(rows[r], columns[c])) {
        target = { row: rows[r], field: columns[c].field };
        break;
      }
    }
    if (!this.saveEditing(event, true)) return;
    if (!target) return;
    // The next cell may be in the row that was just saved (now an edited copy).
    const next =
      this.pendingEditFocus && target.row === row ? this.pendingEditFocus.row : target.row;
    this.pendingEditFocus = null;
    this.startEditing(next, target.field, event);
  }

  /** The rendered editor element of `field`, if its cell is in edit mode. */
  private editorOf(field: string): HTMLElement | null {
    const cells = Array.from(
      this.element.shadowRoot?.querySelectorAll<HTMLElement>(".any-data-table-cell-editing") ?? []
    );
    const cell = cells.find((item) => item.getAttribute("data-field") === field);
    return cell?.querySelector<HTMLElement>(".any-data-table-editor > *") ?? null;
  }

  /** Focuses the editor of `field` (its inner input once it has rendered). */
  private async focusEditor(field: string) {
    const editor = this.editorOf(field);
    if (!editor) return;
    await (editor as any).componentOnReady?.().catch(() => undefined);
    if (!editor.isConnected) return;
    const selector =
      "input:not([type='hidden']):not([tabindex='-1']):not([disabled]), textarea, select, button:not([tabindex='-1']), [tabindex='0']";
    // InputText, InputNumber and InputTextarea hand out their native field
    const native: HTMLElement | null = /^any-input-(text|number|textarea)$/.test(editor.localName)
      ? await (editor as any).getNativeElement?.().catch(() => null)
      : null;
    if (!editor.isConnected) return;
    const inner =
      native ??
      editor.shadowRoot?.querySelector<HTMLElement>(selector) ??
      editor.querySelector<HTMLElement>(selector) ??
      (editor.matches(selector) ? editor : null);
    if (!inner) return;
    inner.focus();
    if (inner instanceof HTMLInputElement && ["text", "search", ""].includes(inner.type)) {
      inner.select();
    }
  }

  /** After an editor closed: the cell (cell mode) or the row's Edit button. */
  private focusAfterEdit(row: any, field?: string) {
    const index = this.visibleRows.findIndex((item) => this.sameRow(item, row));
    if (index < 0) return;
    const tr = this.element.shadowRoot?.querySelector<HTMLElement>(
      `.any-data-table-row[data-row-index="${index}"]`
    );
    if (!tr) return;
    if (this.editMode === "row" || !field) {
      tr.querySelector<HTMLElement>(".any-data-table-row-editor-init")?.focus();
      return;
    }
    const col = this.visibleColumns.findIndex((column) => column.field === field);
    if (col >= 0) this.focusCell(index, col);
  }

  /**
   * Opens the editor of a row (`editMode="row"`) or of one of its cells
   * (`editMode="cell"`, `field` required). An open editor is saved first.
   * Resolves `false` when editing is off or blocked (`readonly`, `disabled`,
   * column `editable`), or when the open editor is invalid.
   */
  @Method()
  async startEdit(row: any, field?: string): Promise<boolean> {
    const source = this.sourceRows;
    const target = source.includes(row) ? row : source.find((item) => this.sameRow(item, row));
    return this.startEditing(target, field);
  }

  /**
   * Saves the open editor and emits `editComplete`. Resolves `false` when a
   * value is invalid or the event was prevented (the editor stays open).
   */
  @Method()
  async saveEdit(): Promise<boolean> {
    if (this.disabled) return false;
    return this.saveEditing();
  }

  /** Closes the open editor without saving and emits `editCancel`. */
  @Method()
  async cancelEdit(): Promise<void> {
    this.cancelEditing();
  }

  /* ---------- Cell navigation ---------- */

  private focusCell(row: number, col: number) {
    this.focusedCell = { row, col };
    if (this.virtualActive && !this.revealRow(row, { row, col })) return;
    const td = this.element.shadowRoot?.querySelector<HTMLElement>(
      `.any-data-table-row[data-row-index="${row}"] > td[data-col-index="${col}"]`
    );
    td?.focus();
  }

  private onCellKeyDown(
    event: KeyboardEvent,
    row: any,
    rowIndex: number,
    column: DataTableColumn,
    colIndex: number
  ) {
    if (event.target !== event.currentTarget) return;
    // Virtual scrolling moves through every row, rendered or not.
    const virtual = this.virtualActive;
    const rendered = virtual
      ? null
      : Array.from(
          this.element.shadowRoot?.querySelectorAll<HTMLElement>(".any-data-table-row") || []
        ).map((tr) => Number(tr.getAttribute("data-row-index")));
    const count = virtual ? this.visibleRows.length : rendered.length;
    const position = virtual ? rowIndex : rendered.indexOf(rowIndex);
    const lastCol = this.visibleColumns.length - 1;
    let r = position;
    let c = colIndex;
    switch (event.key) {
      case "ArrowRight":
        c = Math.min(lastCol, c + 1);
        break;
      case "ArrowLeft":
        c = Math.max(0, c - 1);
        break;
      case "ArrowDown":
        r = Math.min(count - 1, r + 1);
        break;
      case "ArrowUp":
        r = Math.max(0, r - 1);
        break;
      case "PageDown":
      case "PageUp":
        if (!virtual) return;
        r = Math.min(count - 1, Math.max(0, r + (event.key === "PageDown" ? 1 : -1) * this.virtualPageStep));
        break;
      case "Home":
        if (event.ctrlKey || event.metaKey) r = 0;
        c = 0;
        break;
      case "End":
        if (event.ctrlKey || event.metaKey) r = count - 1;
        c = lastCol;
        break;
      case "F2":
      case "Enter":
        if (this.editMode === "cell" && this.isEditableCell(row, column)) {
          event.preventDefault();
          this.startEditing(row, column.field, event);
          return;
        }
        if (event.key === "F2") return;
      // falls through
      case " ":
        event.preventDefault();
        if (column.expander) this.toggleExpansion(row, event);
        else this.selectCell(row, column, event);
        return;
      default:
        return;
    }
    event.preventDefault();
    const nextIndex = virtual ? r : rendered[r];
    if (nextIndex === undefined || nextIndex < 0) return;
    this.focusCell(nextIndex, c);
    // Shift+arrow grows the block from the anchor cell.
    if (event.shiftKey && event.key.startsWith("Arrow")) {
      const nextRow = this.visibleRows[nextIndex];
      const nextColumn = this.visibleColumns[c];
      if (!this.cellAnchor) this.cellAnchor = { row, field: this.columnKey(column) };
      if (nextRow !== undefined && nextColumn) this.selectCell(nextRow, nextColumn, event);
    }
  }

  private toggleAll(selected: boolean, originalEvent?: Event) {
    if (this.selectionMode !== "multiple") return;
    const scope = this.selectAllRows;
    if (!scope.length) return;
    const keys = this.selectedKeys();
    let next: any[];
    if (selected) {
      next = [
        ...this.selectionArray,
        ...scope.filter((row) => !keys.has(this.rowKey(row))),
      ];
    } else {
      const scopeKeys = new Set(scope.map((row) => this.rowKey(row)));
      next = this.selectionArray.filter((row) => !scopeKeys.has(this.rowKey(row)));
    }
    this.emitSelection({ selection: next, rows: scope, selected, type: "all", originalEvent });
  }

  /**
   * Selects every row in the select-all scope (see `selectAllScope`), keeping
   * rows that are already selected. Only works when `selectionMode` is `multiple`.
   */
  @Method()
  async selectAll(): Promise<void> {
    if (this.disabled) return;
    this.toggleAll(true);
  }

  /**
   * Clears the selection and emits `rowSelectionChange` (`type: "clear"`) and
   * `aOnSelectionClear`. Does nothing when nothing is selected.
   */
  @Method()
  async clearSelection(): Promise<void> {
    if (this.disabled) return;
    const previous = this.selectionArray;
    if (!previous.length) return;
    this.emitSelection({ selection: [], rows: previous, selected: false, type: "clear" });
    this.aOnSelectionClear.emit({ previous });
  }

  /**
   * Row checkboxes are reused across pages/sorts and any-checkbox emits
   * `valueChange` from a @Watch when the table updates `checked` (possibly
   * before this render's listener is attached). The row is therefore resolved
   * from the DOM at event time, and programmatic echoes are ignored.
   */
  private onRowCheckboxChange = (event: CustomEvent) => {
    event.stopPropagation();
    const tr = (event.target as HTMLElement)?.closest?.("tr");
    const row = this.visibleRows[Number(tr?.getAttribute("data-row-index"))];
    if (row === undefined) return;
    if (event.detail?.checked === this.isSelected(row)) return;
    this.toggleRow(row, event);
  };

  private onSelectAllChange = (event: CustomEvent) => {
    event.stopPropagation();
    if (event.detail?.checked === this.selectAllState().all) return;
    this.toggleAll(event.detail.checked, event);
  };

  /** A short name of a row for labels: its first text column, or its position. */
  private rowName(row: any, rowIndex: number): string {
    const first = this.visibleColumns.find((column) => column.field);
    const text = first ? this.cellText(row, first).trim() : "";
    return text || `row ${rowIndex + 1}`;
  }

  private rowLabel(row: any, rowIndex: number): string {
    return `Select ${this.rowName(row, rowIndex)}`;
  }

  private isInteractiveTarget(event: Event): boolean {
    const target = event.target as HTMLElement;
    return !!target?.closest?.(
      "input, button, a, select, textarea, any-checkbox, any-button, any-input-text, any-input-number, any-dropdown, any-date-picker, .any-data-table-editor, [data-any-no-select]"
    );
  }

  private onRowKeyDown(event: KeyboardEvent, row: any) {
    if (event.target !== event.currentTarget) return;
    // Only rendered rows: collapsed groups leave gaps in the indexes. Virtual
    // scrolling moves through every row, rendered or not.
    const virtual = this.virtualActive;
    const rows = virtual
      ? []
      : Array.from(
          this.element.shadowRoot?.querySelectorAll<HTMLElement>(".any-data-table-row") || []
        );
    const count = virtual ? this.visibleRows.length : rows.length;
    const position = virtual
      ? Number((event.currentTarget as HTMLElement).getAttribute("data-row-index"))
      : rows.indexOf(event.currentTarget as HTMLElement);
    const expandable = this.visibleColumns.some((column) => column.expander);
    let next: number = null;
    switch (event.key) {
      case " ":
      case "Enter":
        event.preventDefault();
        if (this.rowSelection) this.toggleRow(row, event);
        else if (expandable) this.toggleExpansion(row, event);
        return;
      case "ArrowRight":
      case "ArrowLeft":
        if (!expandable || this.isExpanded(row) === (event.key === "ArrowRight")) return;
        event.preventDefault();
        this.toggleExpansion(row, event);
        return;
      case "ArrowDown":
      case "ArrowUp": {
        const delta = event.key === "ArrowDown" ? 1 : -1;
        if (event.altKey) {
          if (!this.visibleColumns.some((column) => column.rowReorder)) return;
          event.preventDefault();
          this.moveRowBy(row, delta, event, false);
          return;
        }
        next = Math.min(count - 1, Math.max(0, position + delta));
        break;
      }
      case "PageDown":
      case "PageUp":
        if (!virtual) return;
        next = Math.min(
          count - 1,
          Math.max(0, position + (event.key === "PageDown" ? 1 : -1) * this.virtualPageStep)
        );
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    if (virtual) {
      if (next < 0) return;
      this.focusedRowIndex = next;
      if (!this.revealRow(next, { row: next })) return;
      this.element.shadowRoot
        ?.querySelector<HTMLElement>(`.any-data-table-row[data-row-index="${next}"]`)
        ?.focus();
      return;
    }
    const target = rows[next];
    if (!target) return;
    this.focusedRowIndex = Number(target.getAttribute("data-row-index"));
    target.focus();
  }

  private toggleSort(column: DataTableColumn, event?: MouseEvent) {
    if (!column.sortable) return;
    const field = column.field;
    if (this.sortMode === "multiple") {
      const metas = this.sortMetas;
      const index = metas.findIndex((meta) => meta.field === field);
      let next: DataTableSortMeta[];
      if (event?.ctrlKey || event?.metaKey) {
        // Add the column, flip it, then remove it.
        if (index < 0) next = [...metas, { field, order: 1 }];
        else if (metas[index].order === 1) {
          next = metas.map((meta, i) => (i === index ? { field, order: -1 } : meta));
        } else next = metas.filter((_, i) => i !== index);
      } else {
        next = [{ field, order: index >= 0 && metas[index].order === 1 ? -1 : 1 }];
      }
      this.multiSortMeta = next;
      const meta = next.find((item) => item.field === field);
      this.sortChange.emit({ field, order: meta ? meta.order : null, multiSortMeta: next });
      this.announce(
        meta
          ? `Sorted by ${column.header}, ${meta.order === 1 ? "ascending" : "descending"}`
          : `${column.header} removed from the sort`
      );
      return;
    }
    if (this.sortField === field) {
      this.sortOrder = this.sortOrder === 1 ? -1 : 1;
    } else {
      this.sortField = field;
      this.sortOrder = 1;
    }
    this.sortChange.emit({ field, order: this.sortOrder });
    this.announce(`Sorted by ${column.header}, ${this.sortOrder === 1 ? "ascending" : "descending"}`);
  }

  private changePage(event: CustomEvent) {
    this.page = event.detail.page;
    this.rows = event.detail.rows;
    this.focusedRowIndex = 0;
    this.focusedCell = { row: 0, col: this.focusedCell.col };
    this.pageChange.emit(event.detail);
    this.announce(`Page ${event.detail.page} of ${event.detail.pageCount ?? this.pageCount}`);
  }

  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(
      getPT(
        "data-table",
        name,
        this.pt,
        { props: this, state, instance: this },
        config.get("pt", {})
      )
    );
  }

  /** Renders a body template result; DOM nodes are mounted as they are. */
  private renderBody(content: any) {
    if (typeof Node !== "undefined" && content instanceof Node) {
      return (
        <span
          class="any-data-table-cell-content"
          ref={(el) => {
            if (el && el.firstChild !== content) el.replaceChildren(content);
          }}
        ></span>
      );
    }
    return content;
  }

  private renderFilterIcon() {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M4 5h16l-6 7.5V18l-4 2v-7.5z" />
      </svg>
    );
  }

  /** One value input of a column filter (text or numeric). */
  private renderValueInput(
    column: DataTableColumn,
    value: any,
    label: string,
    placeholder: string,
    onValue: (value: any) => void
  ) {
    if (column.filterType === "numeric") {
      const number = value === null || value === undefined || value === "" ? null : Number(value);
      return (
        <any-input-number
          class="any-data-table-filter"
          value={Number.isFinite(number) ? number : null}
          useGrouping={false}
          maxFractionDigits={10}
          placeholder={placeholder}
          aTitle={label}
          inputStyle={{ width: "100%" }}
          onAOnInput={(event: CustomEvent) => {
            event.stopPropagation();
            const next = event.detail?.value;
            onValue(next === null || next === undefined || next === "" ? null : Number(next));
          }}
          onValueChange={(event: CustomEvent) => event.stopPropagation()}
        ></any-input-number>
      );
    }
    return (
      <any-input-text
        class="any-data-table-filter"
        value={value ?? ""}
        inputStyle={{ width: "100%" }}
        placeholder={placeholder}
        pt={{ input: { "aria-label": label } }}
        onValueChange={(event: CustomEvent) => {
          event.stopPropagation();
          onValue(event.detail || null);
        }}
      ></any-input-text>
    );
  }

  /**
   * A date filter editor: an inline calendar in the filter menu (one day, or a
   * from–to range for `between`). Inline, it cannot be clipped by the table.
   */
  private renderDateInput(
    value: any,
    label: string,
    selectionMode: "single" | "range",
    onValue: (value: any) => void
  ) {
    return (
      <any-date-picker
        class="any-data-table-filter-date"
        inline
        showButtonBar={false}
        value={value ?? null}
        selectionMode={selectionMode}
        ariaLabel={label}
        onValueChange={(event: CustomEvent) => {
          event.stopPropagation();
          const next = event.detail;
          if (selectionMode === "range") {
            const [from, to] = Array.isArray(next) ? next : [null, null];
            onValue([from ?? null, to ?? null]);
          } else {
            onValue(next ?? null);
          }
        }}
        onVisibleChange={(event: CustomEvent) => event.stopPropagation()}
      ></any-date-picker>
    );
  }

  /**
   * The value editor for a filter: one input, a from/to pair for `between`
   * (one range calendar for dates), or a checkbox list for `in` (menu only).
   */
  private renderValueEditor(
    column: DataTableColumn,
    meta: DataTableFilterMeta,
    context: "row" | "menu",
    onChange: (value: any) => void
  ) {
    const header = column.header;
    if (column.filterType === "date") {
      if (meta.matchMode === "between") {
        const range = (Array.isArray(meta.value) ? meta.value : []).filter(
          (item) => item !== null && item !== undefined && item !== ""
        );
        return this.renderDateInput(range.length ? range : null, `${header} between`, "range", onChange);
      }
      return this.renderDateInput(meta.value, `${header} date`, "single", onChange);
    }
    if (meta.matchMode === "between") {
      const [from, to] = Array.isArray(meta.value) ? meta.value : [null, null];
      return (
        <div class="any-data-table-filter-range">
          {this.renderValueInput(column, from, `${header} from`, "From", (value) =>
            onChange([value, to])
          )}
          {this.renderValueInput(column, to, `${header} to`, "To", (value) =>
            onChange([from, value])
          )}
        </div>
      );
    }
    if (meta.matchMode === "in") {
      return (
        <any-listbox
          class="any-data-table-filter-options"
          options={column.filterOptions || []}
          value={Array.isArray(meta.value) ? meta.value : []}
          multiple
          checkbox
          showToggleAll={false}
          scrollerHeight="12rem"
          listStyle={{ maxHeight: "12rem" }}
          onValueChange={(event: CustomEvent) => {
            event.stopPropagation();
            const next = event.detail?.value;
            onChange(Array.isArray(next) ? [...next] : []);
          }}
        ></any-listbox>
      );
    }
    const placeholder =
      column.filterPlaceholder ?? (context === "row" ? `Filter ${header}` : "Value");
    return this.renderValueInput(
      column,
      meta.value,
      context === "row" ? `Filter ${header}` : `${header} value`,
      placeholder,
      onChange
    );
  }

  private filterSummary(column: DataTableColumn, meta: DataTableFilterMeta): string {
    if (!isFilterActive(meta)) return column.filterType === "date" ? "Any date" : "Any";
    return describeFilter(meta, column);
  }

  /** The filter input of a column in the filter row. */
  private renderRowFilter(column: DataTableColumn) {
    const meta = this.rowDrafts.get(column.field) ?? this.filterOf(column);
    if (meta.matchMode === "in" || column.filterType === "date") {
      // A checkbox list or a calendar does not fit in a header cell (and the
      // table would clip a calendar popup): summarise it and edit it in the menu.
      return (
        <any-button
          class="any-data-table-filter-summary"
          label={this.filterSummary(column, meta)}
          styleClass="any-button-secondary any-button-outlined"
          pt={{
            root: {
              "aria-label": `Filter ${column.header}: ${this.filterSummary(column, meta)}`,
              "aria-haspopup": "dialog",
              "aria-expanded": String(this.menuField === column.field),
            },
          }}
          onAOnClick={(event: CustomEvent) =>
            this.openFilterMenu(column, event.currentTarget as HTMLElement)
          }
        ></any-button>
      );
    }
    return this.renderValueEditor(column, meta, "row", (value) =>
      this.changeRowFilter(column, meta, value)
    );
  }

  private renderFilterMenuButton(column: DataTableColumn) {
    const buttonPT = this.section("filterMenuButton", { column });
    const active = isFilterActive(this.filterOf(column)) && !!this.filterMap[column.field];
    const open = this.menuField === column.field;
    return (
      <button
        {...buttonPT.attrs}
        type="button"
        part={classNames("filterMenuButton", buttonPT.part)}
        class={classNames(
          "any-data-table-filter-menu-button",
          active && "any-data-table-filter-menu-button-active",
          open && "any-data-table-filter-menu-button-open",
          buttonPT.class
        )}
        style={buttonPT.style}
        aria-label={`Filter ${column.header}${active ? " (active)" : ""}`}
        aria-haspopup="dialog"
        aria-expanded={String(open)}
        aria-controls={`${this.tableId}-filter-menu`}
        onClick={(event) =>
          this.openFilterMenu(column, event.currentTarget as HTMLElement)
        }
      >
        {this.renderFilterIcon()}
      </button>
    );
  }

  /** The match mode and value editor of the filter menu (popup or sheet). */
  private renderFilterMenuBody(column: DataTableColumn, draft: DataTableFilterMeta) {
    const modes = matchModesFor(column);
    return [
      modes.length > 1 && (
        <any-dropdown
          class="any-data-table-filter-match-mode"
          options={modes.map((mode) => ({
            label: FILTER_MATCH_MODE_LABELS[mode],
            value: mode,
          }))}
          value={draft.matchMode}
          anyStyle={{ width: "100%" }}
          onValueChange={(event: CustomEvent) => {
            event.stopPropagation();
            const mode = event.detail?.value;
            if (mode) this.changeDraftMatchMode(mode);
          }}
        ></any-dropdown>
      ),
      <div class="any-data-table-filter-menu-value">
        {this.renderValueEditor(column, draft, "menu", (value) => {
          this.menuDraft = { ...this.menuDraft, value };
        })}
      </div>,
    ];
  }

  private renderFilterMenuActions() {
    return [
      <any-button
        label="Clear"
        styleClass="any-button-secondary any-button-outlined"
        onAOnClick={() => this.clearMenu()}
      ></any-button>,
      <any-button label="Apply" onAOnClick={() => this.applyMenu()}></any-button>,
    ];
  }

  private renderFilterMenu() {
    // mobile: the filter opens in the table's sheet
    if (this.isMobile) return null;
    const column = this.columnList.find((item) => item.field === this.menuField);
    const draft = this.menuDraft;
    const menuPT = this.section("filterMenu", { column, filter: draft });
    return (
      <div
        {...menuPT.attrs}
        ref={(element) => (this.menuPanel = element)}
        id={`${this.tableId}-filter-menu`}
        part={classNames("filterMenu", menuPT.part)}
        class={classNames(
          "any-data-table-filter-menu",
          column?.filterType === "date" && "any-data-table-filter-menu-date",
          menuPT.class
        )}
        style={menuPT.style}
        role="dialog"
        aria-label={column ? `Filter ${column.header}` : "Filter"}
        hidden={!column}
        onKeyDown={this.onMenuKeyDown}
      >
        {column && draft && [
          ...this.renderFilterMenuBody(column, draft),
          <div class="any-data-table-filter-menu-footer">{this.renderFilterMenuActions()}</div>,
        ]}
      </div>
    );
  }

  private renderFilterChips() {
    const active = this.showFilterChips ? this.activeFilters : [];
    if (!active.length) return null;
    const chipsPT = this.section("filterChips", { filters: this.filterMap });
    return (
      <div
        {...chipsPT.attrs}
        part={classNames("filterChips", chipsPT.part)}
        class={classNames("any-data-table-filter-chips", chipsPT.class)}
        style={chipsPT.style}
        role="group"
        aria-label="Active filters"
      >
        {active.map(({ column, meta }) => {
          const chipPT = this.section("filterChip", { column, filter: meta });
          const text = `${column.header}: ${describeFilter(meta, column)}`;
          return (
            <any-chip
              {...chipPT.attrs}
              key={column.field}
              part={classNames("filterChip", chipPT.part)}
              class={classNames("any-data-table-filter-chip", chipPT.class)}
              style={chipPT.style}
              label={text}
              removable
              removeAriaLabel={`Remove filter ${column.header}`}
              onAOnRemove={(event: CustomEvent) => {
                // The chip list re-renders; the chip must not hide itself.
                event.preventDefault();
                event.stopPropagation();
                this.updateFilter(column.field, null);
              }}
            ></any-chip>
          );
        })}
        {active.length > 1 && (
          <any-button
            class="any-data-table-filter-chips-clear"
            label="Clear all"
            styleClass="any-button-text any-button-sm"
            onAOnClick={() => this.clearFilters()}
          ></any-button>
        )}
      </div>
    );
  }

  private renderToolbar(visibleColumns: DataTableColumn[]) {
    // the stack layout has no header: sorting and filtering move to the toolbar
    const sortable = this.stacked ? this.sortableColumns : [];
    const filterable = this.stacked ? this.filterableColumns : [];
    if (!this.showColumnChooser && !this.hasToolbarSlot && !sortable.length && !filterable.length) {
      return null;
    }
    const toolbarPT = this.section("toolbar");
    const buttonPT = this.section("columnChooserButton", { open: this.chooserOpen });
    const total = this.columnList.length;
    return (
      <div
        {...toolbarPT.attrs}
        part={classNames("toolbar", toolbarPT.part)}
        class={classNames("any-data-table-toolbar", toolbarPT.class)}
        style={toolbarPT.style}
      >
        <div class="any-data-table-toolbar-start">
          <slot name="toolbar" />
        </div>
        {(sortable.length > 0 || filterable.length > 0) && (
          <div class="any-data-table-toolbar-actions">
            {sortable.length > 0 && this.renderSortButton()}
            {filterable.length > 0 && this.renderFilterButton()}
          </div>
        )}
        {this.showColumnChooser && (
        <any-button
          {...buttonPT.attrs}
          part={classNames("columnChooserButton", buttonPT.part)}
          class={classNames("any-data-table-column-chooser-button", buttonPT.class)}
          label={
            // mobile: a short label beside Sort and Filter, the count once columns are hidden
            this.isMobile
              ? visibleColumns.length < total
                ? `Columns ${visibleColumns.length}/${total}`
                : "Columns"
              : `Columns (${visibleColumns.length}/${total})`
          }
          styleClass="any-button-secondary any-button-outlined"
          pt={{
            root: {
              "aria-label": `Columns: ${visibleColumns.length} of ${total} shown`,
              "aria-haspopup": "dialog",
              "aria-expanded": String(this.chooserOpen),
              "aria-controls": `${this.tableId}-column-chooser`,
            },
          }}
          onAOnClick={(event: CustomEvent) =>
            this.toggleChooser(event.currentTarget as HTMLElement)
          }
        ></any-button>
        )}
      </div>
    );
  }

  /** Mobile stack layout: opens the sort sheet. */
  private renderSortButton() {
    const meta = this.sortMetas[0];
    const column = meta && this.columnList.find((item) => item.field === meta.field);
    const sortPT = this.section("sortButton", { sortMeta: meta, open: this.mobileSheet === "sort" });
    const current = column ? `${column.header}, ${meta.order === 1 ? "ascending" : "descending"}` : "none";
    return (
      <any-button
        {...sortPT.attrs}
        part={classNames("sortButton", sortPT.part)}
        class={classNames("any-data-table-sort-button", sortPT.class)}
        style={sortPT.style}
        label={column ? `Sort: ${column.header} ${meta.order === 1 ? "↑" : "↓"}` : "Sort"}
        styleClass="any-button-secondary any-button-outlined"
        disabled={this.disabled}
        pt={{
          root: {
            "aria-label": `Sort, current: ${current}`,
            "aria-haspopup": "dialog",
            "aria-expanded": String(this.mobileSheet === "sort"),
          },
        }}
        onAOnClick={(event: CustomEvent) => this.openSheet("sort", event.currentTarget as HTMLElement)}
      ></any-button>
    );
  }

  /** Mobile stack layout: opens the list of column filters. */
  private renderFilterButton() {
    const active = this.activeFilters.length;
    const open = this.mobileSheet === "filters" || this.mobileSheet === "filter";
    const filterPT = this.section("filterButton", { active, open });
    return (
      <any-button
        {...filterPT.attrs}
        part={classNames("filterButton", filterPT.part)}
        class={classNames("any-data-table-filter-button", filterPT.class)}
        style={filterPT.style}
        label={active ? `Filter (${active})` : "Filter"}
        styleClass="any-button-secondary any-button-outlined"
        disabled={this.disabled}
        pt={{
          root: {
            "aria-label": active ? `Filter, ${active} active` : "Filter",
            "aria-haspopup": "dialog",
            "aria-expanded": String(open),
          },
        }}
        onAOnClick={(event: CustomEvent) => this.openSheet("filters", event.currentTarget as HTMLElement)}
      ></any-button>
    );
  }

  /**
   * Mobile: one bottom sheet for sorting, the filter list, a column's filter
   * and the column chooser (`any-overlay`, its sections forwarded).
   */
  private renderMobileSheet(visibleColumns: DataTableColumn[]) {
    if (!this.isMobile) return null;
    const sheet = this.mobileSheet;
    const globalPT = config.get("pt", {});
    const context = { props: this, state: { sheet }, instance: this };
    const sheetPT = Object.fromEntries(
      SHEET_SECTIONS.map((section) => [section, getPT("data-table", section, this.pt, context, globalPT)])
    );
    const column = sheet === "filter" ? this.columnList.find((item) => item.field === this.menuField) : null;
    let header = "Filter";
    let content: any = null;
    let footer: any = null;
    if (sheet === "sort") {
      header = "Sort by";
      const metas = this.sortMetas;
      const current = metas[0] ? `${metas[0].field}:${metas[0].order === -1 ? -1 : 1}` : null;
      const options = [
        ...(metas.length ? [{ label: "No sorting", value: NO_SORT }] : []),
        ...this.sortableColumns.flatMap((item) => [
          { label: `${item.header}, ascending`, value: `${item.field}:1` },
          { label: `${item.header}, descending`, value: `${item.field}:-1` },
        ]),
      ];
      content = (
        <any-listbox
          key="sort"
          class="any-data-table-sheet-list"
          options={options}
          value={current}
          deviceMode="mobile"
          checkmark={true}
          scrollerHeight="none"
          ariaLabel="Sort by"
          unstyled={this.isUnstyled}
          onValueChange={(event: CustomEvent<{ value: any }>) => {
            event.stopPropagation();
            if (event.detail?.value != null) this.applySheetSort(String(event.detail.value));
            this.closeSheet();
          }}
          onClick={this.onSortSheetClick}
        ></any-listbox>
      );
    } else if (sheet === "filters") {
      const options = this.filterableColumns.map((item) => {
        const meta = this.filterMap[item.field];
        const active = isFilterActive(meta);
        return {
          label: active ? `${item.header}: ${describeFilter(meta, item)}` : item.header,
          value: item.field,
        };
      });
      content = (
        <any-listbox
          key="filters"
          class="any-data-table-sheet-list"
          options={options}
          value={null}
          deviceMode="mobile"
          scrollerHeight="none"
          ariaLabel="Filter by column"
          unstyled={this.isUnstyled}
          onValueChange={(event: CustomEvent<{ value: any }>) => {
            event.stopPropagation();
            const picked = this.columnList.find((item) => item.field === event.detail?.value);
            if (picked) this.showSheetFilter(picked);
          }}
        ></any-listbox>
      );
      if (this.activeFilters.length) {
        footer = (
          <any-button
            label="Clear all"
            styleClass="any-button-secondary any-button-outlined"
            onAOnClick={() => {
              this.clearFilters();
              this.closeSheet();
            }}
          ></any-button>
        );
      }
    } else if (sheet === "filter" && column && this.menuDraft) {
      header = `Filter ${column.header}`;
      const menuPT = this.section("filterMenu", { column, filter: this.menuDraft });
      content = (
        <div
          {...menuPT.attrs}
          key="filter"
          id={`${this.tableId}-filter-menu`}
          part={classNames("filterMenu", menuPT.part)}
          class={classNames("any-data-table-filter-menu-sheet", menuPT.class)}
          style={menuPT.style}
          onKeyDown={this.onMenuKeyDown}
        >
          {this.renderFilterMenuBody(column, this.menuDraft)}
        </div>
      );
      footer = this.renderFilterMenuActions();
    } else if (sheet === "columns") {
      header = "Columns";
      const chooserPT = this.section("columnChooser", { open: true });
      content = (
        <div
          {...chooserPT.attrs}
          key="columns"
          id={`${this.tableId}-column-chooser`}
          part={classNames("columnChooser", chooserPT.part)}
          class={classNames("any-data-table-column-chooser-sheet", chooserPT.class)}
          style={chooserPT.style}
        >
          {this.renderChooserList(visibleColumns)}
        </div>
      );
      footer = this.renderChooserReset(visibleColumns);
    }
    return (
      <any-overlay
        visible={!!sheet}
        deviceMode="mobile"
        mobilePresentation="sheet"
        header={header}
        showClose={true}
        unstyled={this.isUnstyled}
        pt={sheetPT}
        onAOnDismiss={this.onSheetDismiss}
        onAOnShowStart={this.stopOverlayEvent}
        onAOnHideStart={this.stopOverlayEvent}
        onAOnShow={this.onSheetShow}
        onAOnHide={this.stopOverlayEvent}
      >
        <div class="any-data-table-sheet" ref={(element) => (this.sheetContent = element)}>
          {content}
        </div>
        {footer && (
          <div slot="footer" class="any-data-table-sheet-footer">
            {footer}
          </div>
        )}
      </any-overlay>
    );
  }

  /** The column checkboxes of the chooser (popup or sheet). */
  private renderChooserList(visibleColumns: DataTableColumn[]) {
    const hideable = this.orderedColumns.filter(
      (column) => column.hideable !== false && !this.isControlColumn(column)
    );
    const lastVisible = visibleColumns.length <= 1;
    return (
      <div class="any-data-table-column-chooser-list" role="group" aria-label="Visible columns">
        {hideable.map((column) => {
          const key = this.columnKey(column);
          const visible = visibleColumns.includes(column);
          return (
            <any-checkbox
              key={key}
              data-column-key={key}
              binary
              label={column.header}
              checked={visible}
              disabled={visible && lastVisible}
              onValueChange={this.onChooserChange}
            ></any-checkbox>
          );
        })}
      </div>
    );
  }

  private renderChooserReset(visibleColumns: DataTableColumn[]) {
    return (
      <any-button
        class="any-data-table-column-chooser-reset"
        label="Show all"
        styleClass="any-button-secondary any-button-outlined"
        disabled={visibleColumns.length === this.columnList.length}
        onAOnClick={() => this.showAllColumns()}
      ></any-button>
    );
  }

  private renderColumnChooser(visibleColumns: DataTableColumn[]) {
    // mobile: the chooser opens in the table's sheet
    if (!this.showColumnChooser || this.isMobile) return null;
    const chooserPT = this.section("columnChooser", { open: this.chooserOpen });
    return (
      <div
        {...chooserPT.attrs}
        ref={(element) => (this.chooserPanel = element)}
        id={`${this.tableId}-column-chooser`}
        part={classNames("columnChooser", chooserPT.part)}
        class={classNames("any-data-table-column-chooser", chooserPT.class)}
        style={chooserPT.style}
        role="dialog"
        aria-label="Choose columns"
        hidden={!this.chooserOpen}
      >
        {this.chooserOpen && [
          this.renderChooserList(visibleColumns),
          this.renderChooserReset(visibleColumns),
        ]}
      </div>
    );
  }

  private footerContent(column: DataTableColumn, rows: any[]) {
    if (!column.aggregate) return column.footer ?? "";
    const value = computeAggregate(column.aggregate, rows, column.field, (row) =>
      this.valueAt(row, column.field)
    );
    const label =
      column.footer ??
      (typeof column.aggregate === "string" ? AGGREGATE_LABELS[column.aggregate] : "");
    const text = column.aggregateFormat
      ? column.aggregateFormat(value, column)
      : formatAggregate(value);
    return [
      label && <span class="any-data-table-footer-label">{label}</span>,
      <span class="any-data-table-footer-value">{text}</span>,
    ];
  }

  /** The data rows that are rendered: rows of collapsed groups are left out. */
  private get renderedRows(): { row: any; index: number }[] {
    if (this.virtualActive) {
      const visibleRows = this.visibleRows;
      const { start, end } = this.virtualWindow(visibleRows.length);
      const out: { row: any; index: number }[] = [];
      for (let index = start; index < end; index++) {
        if (index in visibleRows) out.push({ row: visibleRows[index], index });
      }
      return out;
    }
    const rows = this.visibleRows.map((row, index) => ({ row, index }));
    if (!this.groupRowsBy || !this.expandableRowGroups) return rows;
    return rows.filter(({ row }) => this.isGroupExpanded(this.groupValue(row)));
  }

  /** Every filtered row of a group (the page's rows in lazy mode). */
  private groupRows(value: any): any[] {
    const key = this.groupKey(value);
    return this.sortedRows.filter((row) => this.groupKey(this.groupValue(row)) === key);
  }

  private renderGroupHeader(value: any, colspan: number) {
    const expandable = this.expandableRowGroups;
    const expanded = this.isGroupExpanded(value);
    const rows = this.groupRows(value);
    const label = value == null || value === "" ? "(empty)" : value instanceof Date ? value.toLocaleDateString() : String(value);
    const groupHeaderPT = this.section("rowGroupHeader", { group: value, expanded, rows });
    const content = this.groupHeader
      ? this.renderBody(this.groupHeader(value, rows))
      : [
          <span class="any-data-table-row-group-label">{label}</span>,
          <span class="any-data-table-row-group-count">{rows.length}</span>,
        ];
    return (
      <tr
        {...groupHeaderPT.attrs}
        part={classNames("rowGroupHeader", groupHeaderPT.part)}
        class={classNames("any-data-table-row-group-header", groupHeaderPT.class)}
        style={groupHeaderPT.style}
        {...this.stackRole("row")}
      >
        <td colSpan={colspan} class="any-data-table-row-group-cell" {...this.stackRole("cell")}>
          {expandable ? (
            <button
              type="button"
              class="any-data-table-row-group-toggle"
              aria-expanded={String(expanded)}
              aria-label={`${expanded ? "Collapse" : "Expand"} group ${label}, ${rows.length} ${rows.length === 1 ? "row" : "rows"}`}
              onClick={(event) => this.toggleGroup(value, event)}
            >
              {this.renderChevron(expanded)}
            </button>
          ) : null}
          <span class="any-data-table-row-group-content">{content}</span>
        </td>
      </tr>
    );
  }

  private renderGroupFooter(value: any, colspan: number) {
    if (!this.groupFooter || !this.isGroupExpanded(value)) return null;
    const rows = this.groupRows(value);
    const groupFooterPT = this.section("rowGroupFooter", { group: value, rows });
    return (
      <tr
        {...groupFooterPT.attrs}
        part={classNames("rowGroupFooter", groupFooterPT.part)}
        class={classNames("any-data-table-row-group-footer", groupFooterPT.class)}
        style={groupFooterPT.style}
        {...this.stackRole("row")}
      >
        <td colSpan={colspan} {...this.stackRole("cell")}>
          {this.renderBody(this.groupFooter(value, rows))}
        </td>
      </tr>
    );
  }

  private renderChevron(expanded: boolean) {
    return (
      <svg
        class={classNames("any-data-table-chevron", expanded && "any-data-table-chevron-open")}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M9 6l6 6-6 6" />
      </svg>
    );
  }

  /** Content of an expander or drag-handle cell. */
  /** The Edit button of a row, or Save and Cancel while the row is edited. */
  private renderRowEditor(row: any, rowIndex: number) {
    const name = this.rowName(row, rowIndex);
    const tabindex = this.cellNavigation ? -1 : undefined;
    if (this.editMode === "row" && this.isEditingRow(row)) {
      const savePT = this.section("rowEditorSave", { row, rowIndex });
      const cancelPT = this.section("rowEditorCancel", { row, rowIndex });
      return (
        <span
          class="any-data-table-row-editor"
          onKeyDown={(event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            event.preventDefault();
            this.cancelEditing(event, true);
          }}
        >
          <button
            type="button"
            {...savePT.attrs}
            part={classNames("rowEditorSave", savePT.part)}
            class={classNames(
              "any-data-table-row-editor-button",
              "any-data-table-row-editor-save",
              savePT.class
            )}
            style={savePT.style}
            tabindex={tabindex}
            aria-label={`Save ${name}`}
            onClick={(event) => {
              event.stopPropagation();
              this.saveEditing(event, true);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          </button>
          <button
            type="button"
            {...cancelPT.attrs}
            part={classNames("rowEditorCancel", cancelPT.part)}
            class={classNames(
              "any-data-table-row-editor-button",
              "any-data-table-row-editor-cancel",
              cancelPT.class
            )}
            style={cancelPT.style}
            tabindex={tabindex}
            aria-label={`Cancel editing ${name}`}
            onClick={(event) => {
              event.stopPropagation();
              this.cancelEditing(event, true);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true">
              <path d="M7 7l10 10M17 7L7 17" />
            </svg>
          </button>
        </span>
      );
    }
    const initPT = this.section("rowEditorInit", { row, rowIndex });
    const blocked =
      this.editMode !== "row" ||
      !this.visibleColumns.some((column) => this.isEditableCell(row, column));
    return (
      <button
        type="button"
        {...initPT.attrs}
        part={classNames("rowEditorInit", initPT.part)}
        class={classNames(
          "any-data-table-row-editor-button",
          "any-data-table-row-editor-init",
          initPT.class
        )}
        style={initPT.style}
        tabindex={tabindex}
        disabled={blocked}
        aria-label={`Edit ${name}`}
        onClick={(event) => {
          event.stopPropagation();
          this.startEditing(row, undefined, event);
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 20h4L19 9l-4-4L4 16z" />
          <path d="M13.5 6.5l4 4" />
        </svg>
      </button>
    );
  }

  /** The editor of a cell: a built-in `any-*` control or a custom one. */
  private renderEditor(row: any, rowIndex: number, column: DataTableColumn) {
    const editing = this.editing;
    const field = column.field;
    const value = editing.draft[field];
    const error = editing.errors[field] ?? null;
    const label = `${column.header ?? field}`;
    const editorPT = this.section("editor", { row, column, rowIndex, invalid: !!error });
    const setValue = (next: any) => this.setDraft(field, next);
    const props = column.editorProps || {};
    const cellMode = this.editMode === "cell";
    const helper = error ?? undefined;
    let content: any;
    if (typeof column.editor === "function") {
      content = this.renderBody(
        column.editor({
          row,
          rowIndex,
          column,
          field,
          value,
          error,
          setValue,
          save: () => this.saveEditing(undefined, true),
          cancel: () => this.cancelEditing(undefined, true),
        })
      );
    } else if (column.editor === "number") {
      const number = typeof value === "number" ? value : value === null || value === undefined || value === "" ? null : Number(value);
      content = (
        <any-input-number
          value={Number.isFinite(number) ? number : null}
          aTitle={label}
          inputStyle={{ width: "100%" }}
          invalid={!!error}
          helperText={helper}
          {...props}
          onAOnInput={(event: CustomEvent) => {
            event.stopPropagation();
            const next = event.detail?.value;
            setValue(next === null || next === undefined || next === "" ? null : Number(next));
          }}
          onValueChange={(event: CustomEvent) => event.stopPropagation()}
        ></any-input-number>
      );
    } else if (column.editor === "dropdown") {
      content = (
        <any-dropdown
          value={value ?? null}
          appendTo="body"
          anyStyle={{ width: "100%" }}
          invalid={!!error}
          helperText={helper}
          pt={{ root: { "aria-label": label } }}
          {...props}
          onValueChange={(event: CustomEvent) => {
            event.stopPropagation();
            setValue(event.detail?.value ?? null);
            const origin: Event = event.detail?.originalEvent;
            // A picked option saves the cell; arrow keys only change the value.
            if (cellMode && origin && origin.type !== "keydown") this.saveSoon(origin);
          }}
        ></any-dropdown>
      );
    } else if (column.editor === "date") {
      content = (
        <any-date-picker
          value={value ?? null}
          appendTo="body"
          ariaLabel={label}
          invalid={!!error}
          helperText={helper}
          {...props}
          onValueChange={(event: CustomEvent) => {
            event.stopPropagation();
            setValue(event.detail ?? null);
          }}
          onVisibleChange={(event: CustomEvent) => {
            event.stopPropagation();
            // The calendar closed after a pick: save the cell.
            if (
              cellMode &&
              event.detail === false &&
              this.editing &&
              !sameEditValue(this.editing.draft[field], this.valueAt(row, field))
            ) {
              this.saveSoon(event);
            }
          }}
        ></any-date-picker>
      );
    } else if (column.editor === "checkbox") {
      content = (
        <any-checkbox
          binary
          checked={!!value}
          invalid={!!error}
          helperText={helper}
          pt={{ input: { "aria-label": label } }}
          {...props}
          onValueChange={(event: CustomEvent) => {
            event.stopPropagation();
            const next = !!event.detail?.checked;
            // any-checkbox also reports the `checked` the table set.
            if (next === !!this.editing?.draft[field]) return;
            setValue(next);
            if (cellMode) this.saveSoon(event);
          }}
        ></any-checkbox>
      );
    } else {
      content = (
        <any-input-text
          value={value ?? ""}
          inputStyle={{ width: "100%" }}
          invalid={!!error}
          helperText={helper}
          pt={{ input: { "aria-label": label } }}
          {...props}
          onValueChange={(event: CustomEvent) => {
            event.stopPropagation();
            setValue(event.detail ?? "");
          }}
        ></any-input-text>
      );
    }
    return (
      <div
        {...editorPT.attrs}
        part={classNames("editor", editorPT.part)}
        class={classNames(
          "any-data-table-editor",
          error && "any-data-table-editor-invalid",
          editorPT.class
        )}
        style={editorPT.style}
      >
        {content}
        {error && typeof column.editor === "function" && (
          <small class="any-data-table-editor-error">{error}</small>
        )}
      </div>
    );
  }

  private renderControlCell(column: DataTableColumn, row: any, rowIndex: number) {
    if (column.rowEditor) return this.renderRowEditor(row, rowIndex);
    const name = this.rowName(row, rowIndex);
    if (column.expander) {
      const expanded = this.isExpanded(row);
      const togglerPT = this.section("rowToggler", { row, rowIndex, expanded });
      return (
        <button
          type="button"
          {...togglerPT.attrs}
          part={classNames("rowToggler", togglerPT.part)}
          class={classNames("any-data-table-row-toggler", togglerPT.class)}
          style={togglerPT.style}
          tabindex={this.cellNavigation ? -1 : undefined}
          aria-expanded={String(expanded)}
          aria-label={`${expanded ? "Collapse" : "Expand"} ${name}`}
          onClick={(event) => {
            event.stopPropagation();
            this.toggleExpansion(row, event);
          }}
        >
          {this.renderChevron(expanded)}
        </button>
      );
    }
    const handlePT = this.section("rowReorderHandle", { row, rowIndex });
    return (
      <span
        {...handlePT.attrs}
        part={classNames("rowReorderHandle", handlePT.part)}
        class={classNames("any-data-table-row-handle", handlePT.class)}
        style={handlePT.style}
        role="button"
        tabindex={this.cellNavigation ? -1 : 0}
        aria-label={`Move ${name}`}
        aria-roledescription="drag handle"
        aria-describedby="any-data-table-reorder-help"
        data-any-no-select
        onPointerDown={(event) => this.onHandlePointerDown(event, row)}
        onPointerMove={(event) => this.onHandlePointerMove(event)}
        onPointerUp={(event) => this.onHandlePointerUp(event)}
        onPointerCancel={() => this.endDrag()}
        onKeyDown={(event) => this.onHandleKeyDown(event, row)}
      >
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle cx="9" cy="6" r="1.6" />
          <circle cx="15" cy="6" r="1.6" />
          <circle cx="9" cy="12" r="1.6" />
          <circle cx="15" cy="12" r="1.6" />
          <circle cx="9" cy="18" r="1.6" />
          <circle cx="15" cy="18" r="1.6" />
        </svg>
      </span>
    );
  }

  private renderRowCheckbox(row: any, rowIndex: number, selected: boolean) {
    return (
      <any-checkbox
        binary
        checked={selected}
        anyTabIndex={-1}
        pt={{ input: { "aria-label": this.rowLabel(row, rowIndex) } }}
        onValueChange={this.onRowCheckboxChange}
      ></any-checkbox>
    );
  }

  /** What a body cell shows: a control, its editor, the column's `body` or the text. */
  private cellContent(
    row: any,
    rowIndex: number,
    column: DataTableColumn,
    control: boolean,
    editing: boolean
  ) {
    if (control) return this.renderControlCell(column, row, rowIndex);
    if (editing) return this.renderEditor(row, rowIndex, column);
    return column.body ? this.renderBody(column.body(row, column)) : this.cellText(row, column);
  }

  private renderBodyRows(
    visibleColumns: DataTableColumn[],
    showSelection: boolean,
    keys: Set<any>,
    colspan: number
  ) {
    const rendered = this.renderedRows;
    const indexes = rendered.map((item) => item.index);
    const tabRow = indexes.includes(this.focusedRowIndex) ? this.focusedRowIndex : indexes[0];
    const tabCellRow = indexes.includes(this.focusedCell.row) ? this.focusedCell.row : indexes[0];
    const tabCellCol = Math.min(this.focusedCell.col, visibleColumns.length - 1);
    const rowFocusable =
      showSelection || visibleColumns.some((column) => this.isControlColumn(column));
    const out = [];
    const grouped = !!this.groupRowsBy;
    const visibleRows = this.visibleRows;
    let previousGroup: any = undefined;
    let first = true;
    // Virtual scrolling renders a window of rows between two spacers.
    const virtual = this.virtualActive;
    const { start, end } = virtual
      ? this.virtualWindow(visibleRows.length)
      : { start: 0, end: visibleRows.length };
    const rowHeight =
      virtual && (this.virtualRowHeight > 0 || this.measuredRowHeight) ? this.virtualRowHeightPx : null;
    if (virtual && start > 0) {
      out.push(this.renderVirtualSpacer("top", start * this.virtualRowHeightPx, colspan));
    }

    for (let rowIndex = start; rowIndex < end; rowIndex++) {
      if (!(rowIndex in visibleRows)) {
        // Lazy virtual scrolling: a row that is not loaded yet.
        if (virtual) {
          out.push(this.renderSkeletonRow(rowIndex, visibleColumns, showSelection, rowHeight));
        }
        continue;
      }
      const row = visibleRows[rowIndex];
      if (grouped) {
        const value = this.groupValue(row);
        const key = this.groupKey(value);
        if (first || key !== this.groupKey(previousGroup)) {
          if (!first) out.push(this.renderGroupFooter(previousGroup, colspan));
          out.push(this.renderGroupHeader(value, colspan));
          previousGroup = value;
          first = false;
        }
        if (!this.isGroupExpanded(value)) continue;
      }
      const selected = showSelection && this.isSelected(row, keys);
      const expanded = this.isExpanded(row);
      const rowPT = this.section("row", { row, selected, rowIndex, expanded });
      const selectionPT = this.section("selection", { row, selected, rowIndex });
      const drop = this.dropIndicator?.index === rowIndex ? this.dropIndicator : null;
      out.push(
        <tr
          {...rowPT.attrs}
          part={classNames("row", rowPT.part)}
          class={classNames(
            "any-data-table-row",
            showSelection && "any-data-table-row-selectable",
            selected && "any-data-table-row-selected",
            this.sameRow(this.contextMenuSelection, row) && "any-data-table-row-contextmenu",
            this.draggingIndex === rowIndex && "any-data-table-row-dragging",
            this.editMode === "row" && this.isEditingRow(row) && "any-data-table-row-editing",
            drop && (drop.after ? "any-data-table-row-drop-after" : "any-data-table-row-drop-before"),
            this.rowClass?.(row, rowIndex),
            rowPT.class
          )}
          style={mergeStyles(
            this.rowStyle?.(row, rowIndex) || undefined,
            rowHeight ? { height: `${rowHeight}px` } : undefined,
            rowPT.style
          )}
          key={virtual ? `row-${rowIndex}` : undefined}
          {...this.stackRole("row")}
          data-row-index={rowIndex}
          aria-rowindex={virtual ? this.headRowCount + rowIndex + 1 : undefined}
          tabindex={rowFocusable && !this.cellNavigation ? (rowIndex === tabRow ? 0 : -1) : undefined}
          aria-selected={showSelection ? String(selected) : undefined}
          aria-expanded={
            visibleColumns.some((column) => column.expander) ? String(expanded) : undefined
          }
          onFocus={(event) => {
            if (event.target === event.currentTarget) this.focusedRowIndex = rowIndex;
          }}
          onKeyDown={(event) => {
            if (rowFocusable && !this.cellNavigation) this.onRowKeyDown(event, row);
          }}
          onMouseDown={(event) => this.onRowMouseDown(event)}
          onClick={(event) => this.onRowClick(event, row, rowIndex)}
          onDblClick={(event) => this.onRowDblClick(event, row, rowIndex)}
          onContextMenu={(event) => this.onRowContextMenu(event, row, rowIndex)}
        >
          {showSelection && (
            <td
              {...selectionPT.attrs}
              part={classNames("selection", selectionPT.part)}
              class={classNames(
                "any-data-table-selection-cell",
                this.frozenCell("__selection").class,
                selectionPT.class
              )}
              style={mergeStyles(this.frozenCell("__selection").style, selectionPT.style)}
              {...this.stackRole("cell")}
            >
              {this.renderRowCheckbox(row, rowIndex, selected)}
            </td>
          )}
          {visibleColumns.map((column, colIndex) => {
            const control = this.isControlColumn(column);
            const cellSelected = this.cellMode && !control && this.isCellSelected(row, column);
            const editable = !control && this.isEditableCell(row, column);
            const editing = editable && this.isEditingCell(row, column);
            const cellPT = this.section("cell", {
              row,
              column,
              rowIndex,
              selected: cellSelected,
              editing,
            });
            const frozen = this.frozenCell(this.columnKey(column));
            return (
              <td
                {...cellPT.attrs}
                part={classNames("cell", cellPT.part)}
                class={classNames(
                  "any-data-table-cell",
                  control && "any-data-table-control-cell",
                  column.rowEditor && "any-data-table-row-editor-cell",
                  this.cellMode && !control && "any-data-table-cell-selectable",
                  cellSelected && "any-data-table-cell-selected",
                  this.editMode === "cell" && editable && !editing && "any-data-table-cell-editable",
                  editing && "any-data-table-cell-editing",
                  frozen.class,
                  cellPT.class
                )}
                style={mergeStyles({ textAlign: column.align, ...frozen.style }, cellPT.style)}
                data-col-index={colIndex}
                {...this.stackRole("cell")}
                data-field={editing ? column.field : undefined}
                tabindex={
                  this.cellNavigation
                    ? rowIndex === tabCellRow && colIndex === tabCellCol
                      ? 0
                      : -1
                    : undefined
                }
                aria-selected={this.cellMode && !control ? String(cellSelected) : undefined}
                onFocus={(event) => {
                  if (this.cellNavigation && event.target === event.currentTarget) {
                    this.focusedCell = { row: rowIndex, col: colIndex };
                  }
                }}
                onKeyDown={(event) => {
                  if (editing) this.onEditorKeyDown(event, row, column);
                  else if (this.cellNavigation) {
                    this.onCellKeyDown(event, row, rowIndex, column, colIndex);
                  }
                }}
                onClick={(event) => {
                  if (control || this.isInteractiveTarget(event)) return;
                  const modified = event.shiftKey || event.ctrlKey || event.metaKey;
                  if (this.editMode === "cell" && editable && !editing && !modified) {
                    this.focusedCell = { row: rowIndex, col: colIndex };
                    this.startEditing(row, column.field, event);
                    return;
                  }
                  if (!this.cellMode) return;
                  // Shift+mousedown is prevented (no text selection), so focus here.
                  (event.currentTarget as HTMLElement).focus();
                  this.selectCell(row, column, event);
                }}
              >
                {this.stacked && !control
                  ? this.stackedCell(this.stackLabel(column), this.cellContent(row, rowIndex, column, control, editing), {
                      row,
                      rowIndex,
                      column,
                    })
                  : this.cellContent(row, rowIndex, column, control, editing)}
              </td>
            );
          })}
        </tr>
      );
      if (expanded && this.rowExpansion) {
        const expansionPT = this.section("rowExpansion", { row, rowIndex });
        out.push(
          <tr
            {...expansionPT.attrs}
            part={classNames("rowExpansion", expansionPT.part)}
            class={classNames("any-data-table-row-expansion", expansionPT.class)}
            style={expansionPT.style}
            {...this.stackRole("row")}
          >
            <td colSpan={colspan} {...this.stackRole("cell")}>
              {this.renderBody(this.rowExpansion(row, rowIndex))}
            </td>
          </tr>
        );
      }
    }
    if (grouped && !first) out.push(this.renderGroupFooter(previousGroup, colspan));
    if (virtual && end < visibleRows.length) {
      out.push(
        this.renderVirtualSpacer("bottom", (visibleRows.length - end) * this.virtualRowHeightPx, colspan)
      );
    }
    return out;
  }

  /** Keeps the scroll height of the rows virtual scrolling does not render. */
  private renderVirtualSpacer(position: "top" | "bottom", height: number, colspan: number) {
    return (
      <tr
        key={`spacer-${position}`}
        class="any-data-table-virtual-spacer"
        aria-hidden="true"
        style={{ height: `${height}px` }}
      >
        <td colSpan={colspan}></td>
      </tr>
    );
  }

  /** A column's header cell: sort, filter menu button and resizer. */
  private renderLeafHeader(
    column: DataTableColumn,
    sortMetas: DataTableSortMeta[],
    rowSpan: number,
    last: boolean
  ) {
    const headerCellPT = this.section("headerCell", {
      column,
    });
    const headerContentPT = this.section("headerContent", {
      column,
    });
    const sortIndex = column.sortable
      ? sortMetas.findIndex((meta) => meta.field === column.field)
      : -1;
    const sortMeta = sortMetas[sortIndex];
    const active = sortIndex >= 0;
    const order = sortMeta?.order;
    const sortIconPT = this.section("sortIcon", { column, order, sortIndex });
    const sortBadgePT = this.section("sortBadge", { column, order, sortIndex });
    const showBadge = active && sortMetas.length > 1;
    const key = this.columnKey(column);
    const frozen = this.frozenCell(key);
    const reorderable = this.canReorder(column);
    const stored = this.storedWidth(column);
    const drop = this.columnDropIndicator?.key === key ? this.columnDropIndicator : null;
    return (
      <th
        {...headerCellPT.attrs}
        part={classNames("headerCell", headerCellPT.part)}
        class={classNames(
          "any-data-table-header-cell",
          frozen.class,
          reorderable && "any-data-table-header-reorderable",
          this.draggingColumn === key && "any-data-table-header-dragging",
          drop && (drop.after ? "any-data-table-header-drop-after" : "any-data-table-header-drop-before"),
          headerCellPT.class
        )}
        scope="col"
        rowSpan={rowSpan > 1 ? rowSpan : undefined}
        data-column-key={key}
        tabindex={reorderable && !column.sortable ? 0 : undefined}
        aria-describedby={reorderable ? "any-data-table-column-reorder-help" : undefined}
        style={mergeStyles(
          {
            width: stored != null ? `${stored}px` : column.width,
            minWidth: Number.isFinite(column.minWidth) ? `${column.minWidth}px` : undefined,
            maxWidth: Number.isFinite(column.maxWidth) ? `${column.maxWidth}px` : undefined,
            textAlign: column.align,
          },
          frozen.style
        )}
        onPointerDown={(event) => this.onHeaderPointerDown(event, column)}
        onClickCapture={(event) => {
          if (!this.suppressHeaderClick) return;
          this.suppressHeaderClick = false;
          event.preventDefault();
          event.stopPropagation();
        }}
        onKeyDown={(event) => this.onHeaderKeyDown(event, column)}
        aria-sort={
          // ARIA allows one sorted header: the primary sort column.
          sortIndex === 0
            ? order === 1
              ? "ascending"
              : "descending"
            : column.sortable
              ? "none"
              : undefined
        }
      >
        <div
          {...headerContentPT.attrs}
          part={classNames("headerContent", headerContentPT.part)}
          class={classNames(
            "any-data-table-header-content",
            column.align === "right" && "any-data-table-header-content-right",
            column.align === "center" && "any-data-table-header-content-center",
            headerContentPT.class
          )}
        >
          {column.sortable ? (
            <button
              type="button"
              class="any-data-table-sort"
              aria-describedby={reorderable ? "any-data-table-column-reorder-help" : undefined}
              onClick={(event) => this.toggleSort(column, event)}
            >
              <span>{column.header}</span>
              {showBadge && (
                <span
                  {...sortBadgePT.attrs}
                  part={classNames("sortBadge", sortBadgePT.part)}
                  class={classNames("any-data-table-sort-badge", sortBadgePT.class)}
                  style={sortBadgePT.style}
                >
                  <span aria-hidden="true">{sortIndex + 1}</span>
                  <span class="any-sr-only">
                    {`, sort ${sortIndex + 1} of ${sortMetas.length}, ${
                      order === 1 ? "ascending" : "descending"
                    }`}
                  </span>
                </span>
              )}
              <span
                {...sortIconPT.attrs}
                part={classNames("sortIcon", sortIconPT.part)}
                class={classNames(
                  "any-data-table-sort-icon",
                  active && "any-data-table-sort-icon-active",
                  sortIconPT.class
                )}
                aria-hidden="true"
              >
                <span class="any-data-table-sort-arrows">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class={classNames(
                      "any-data-table-sort-up",
                      active && order === 1 && "any-data-table-sort-arrow-active"
                    )}
                    aria-hidden="true"
                  >
                    <path d="M7 10l5-5 5 5" />
                  </svg>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class={classNames(
                      "any-data-table-sort-down",
                      active && order === -1 && "any-data-table-sort-arrow-active"
                    )}
                    aria-hidden="true"
                  >
                    <path d="M7 14l5 5 5-5" />
                  </svg>
                </span>
              </span>
            </button>
          ) : column.header || !this.isControlColumn(column) ? (
            <span>{column.header}</span>
          ) : (
            <span class="any-sr-only">
              {column.expander ? "Row details" : column.rowEditor ? "Edit" : "Reorder"}
            </span>
          )}
          {this.showsFilterMenu(column) &&
            this.renderFilterMenuButton(column)}
        </div>
        {this.renderResizer(column, last)}
      </th>
    );
  }

  /** A header cell above several columns (`group`). */
  private renderColumnGroupCell(cell: Extract<HeaderCell, { type: "group" }>) {
    const groupPT = this.section("headerGroup", { group: cell.label, columns: cell.columns });
    const sides = cell.columns.map((column) => this.frozenSide(column));
    // A group over pinned columns only is pinned with them.
    const side = sides.every((item) => item === "start")
      ? "start"
      : sides.every((item) => item === "end")
        ? "end"
        : null;
    const anchor = side === "start" ? cell.columns[0] : cell.columns[cell.columns.length - 1];
    const offset = side ? this.frozenOffsets[this.columnKey(anchor)] : null;
    return (
      <th
        {...groupPT.attrs}
        part={classNames("headerGroup", groupPT.part)}
        class={classNames(
          "any-data-table-header-cell",
          "any-data-table-header-group",
          side && "any-data-table-frozen",
          groupPT.class
        )}
        style={mergeStyles(
          side && offset != null ? { [side === "start" ? "left" : "right"]: `${offset}px` } : {},
          groupPT.style
        )}
        colSpan={cell.colSpan}
        scope="colgroup"
      >
        {cell.label}
      </th>
    );
  }

  private renderResizer(column: DataTableColumn, last: boolean) {
    if (!this.resizableColumns || column.resizable === false) return null;
    // In fit mode the last column has no neighbour to give width to.
    if (this.columnResizeMode === "fit" && last) return null;
    const width = this.storedWidth(column);
    const { min, max } = this.widthLimits(column);
    const resizerPT = this.section("columnResizer", { column, width });
    return (
      <span
        {...resizerPT.attrs}
        part={classNames("columnResizer", resizerPT.part)}
        class={classNames("any-data-table-column-resizer", resizerPT.class)}
        style={resizerPT.style}
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize ${column.header || this.columnKey(column)} column`}
        aria-valuenow={width != null ? Math.round(width) : undefined}
        aria-valuemin={min}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        tabindex={0}
        onPointerDown={(event) => this.onResizerPointerDown(event, column)}
        onPointerMove={(event) => this.onResizerPointerMove(event)}
        onPointerUp={(event) => this.onResizerPointerUp(event)}
        onPointerCancel={() => (this.resizeDrag = null)}
        onKeyDown={(event) => this.onResizerKeyDown(event, column)}
        onClick={(event) => event.stopPropagation()}
      ></span>
    );
  }

  /** Column widths for `table-layout: fixed` once columns have stored widths. */
  private renderColGroup(columns: DataTableColumn[], showSelection: boolean) {
    if (!columns.some((column) => this.storedWidth(column) != null)) return null;
    return (
      <colgroup>
        {showSelection && <col class="any-data-table-selection-col" />}
        {columns.map((column) => {
          const stored = this.storedWidth(column);
          return <col style={{ width: stored != null ? `${stored}px` : column.width }} />;
        })}
      </colgroup>
    );
  }

  /** Inline table sizing: fixed layout with stored widths, a set width in `expand` mode. */
  private tableStyle(columns: DataTableColumn[], showSelection: boolean): Record<string, string> {
    const widths = columns.map((column) => this.storedWidth(column));
    if (!widths.some((width) => width != null)) {
      // Auto layout squeezes columns to the container: keep their minimum widths.
      const mins = columns.map((column) => (Number.isFinite(column.minWidth) ? column.minWidth : 0));
      const sum = mins.reduce((total, width) => total + width, 0);
      if (!sum) return {};
      return { minWidth: showSelection ? `max(36rem, calc(${sum}px + 3rem))` : `max(36rem, ${sum}px)` };
    }
    const style: Record<string, string> = { tableLayout: "fixed" };
    if (this.columnResizeMode === "expand" && widths.every((width) => width != null)) {
      const sum = widths.reduce((total, width) => total + width, 0);
      style.width = showSelection ? `calc(${sum}px + 3rem)` : `${sum}px`;
      style.minWidth = "0";
    }
    return style;
  }

  private renderFooter(visibleColumns: DataTableColumn[], showSelection: boolean) {
    if (!visibleColumns.some((column) => column.footer != null || column.aggregate)) {
      return null;
    }
    const footerPT = this.section("footer");
    // `filter` drops the holes of lazy virtual scrolling.
    const rows =
      this.aggregateScope === "page" ? this.visibleRows.filter(() => true) : this.sortedRows;
    return (
      <tfoot
        {...footerPT.attrs}
        part={classNames("footer", footerPT.part)}
        class={classNames("any-data-table-foot", footerPT.class)}
        style={footerPT.style}
        {...this.stackRole("rowgroup")}
      >
        <tr {...this.stackRole("row")}>
          {showSelection && !this.stacked && (
            <td
              class={classNames(
                "any-data-table-selection-cell",
                "any-data-table-footer-cell",
                this.frozenCell("__selection").class
              )}
              style={this.frozenCell("__selection").style}
            ></td>
          )}
          {visibleColumns.map((column) => {
            // the stacked summary card lists only the columns with a footer
            if (this.stacked && column.footer == null && !column.aggregate) return null;
            const footerCellPT = this.section("footerCell", { column, rows });
            return (
              <td
                {...footerCellPT.attrs}
                part={classNames("footerCell", footerCellPT.part)}
                class={classNames(
                  "any-data-table-footer-cell",
                  this.frozenCell(this.columnKey(column)).class,
                  footerCellPT.class
                )}
                style={mergeStyles(
                  { textAlign: column.align, ...this.frozenCell(this.columnKey(column)).style },
                  footerCellPT.style
                )}
                {...this.stackRole("cell")}
              >
                {this.stacked
                  ? this.stackedCell(this.stackLabel(column), this.footerContent(column, rows), {
                      column,
                      rowIndex: null,
                      row: null,
                    })
                  : this.footerContent(column, rows)}
              </td>
            );
          })}
        </tr>
      </tfoot>
    );
  }

  private get skeletonRowCount(): number {
    if (this.loadingRows > 0) return Math.floor(this.loadingRows);
    return this.paginator ? Math.max(1, Math.min(this.rows || 5, 10)) : 5;
  }

  private renderLoadingRows(visibleColumns: DataTableColumn[], showSelection: boolean) {
    return Array.from({ length: this.skeletonRowCount }, (_, rowIndex) =>
      this.renderSkeletonRow(rowIndex, visibleColumns, showSelection)
    );
  }

  /**
   * A Skeleton row: in the loading state, or for a row lazy virtual
   * scrolling has not loaded yet (`placeholderHeight` set, or `null` before
   * the row height is known).
   */
  private renderSkeletonRow(
    rowIndex: number,
    visibleColumns: DataTableColumn[],
    showSelection: boolean,
    placeholderHeight?: number | null
  ) {
    const widths = ["72%", "54%", "86%", "63%", "45%"];
    const placeholder = placeholderHeight !== undefined;
    {
      const loadingPT = this.section("loading", { rowIndex });
      return (
        <tr
          {...loadingPT.attrs}
          part={classNames("loading", loadingPT.part)}
          class={classNames(
            "any-data-table-loading-row",
            placeholder && "any-data-table-row-placeholder",
            loadingPT.class
          )}
          style={mergeStyles(
            placeholderHeight ? { height: `${placeholderHeight}px` } : undefined,
            loadingPT.style
          )}
          key={placeholder ? `placeholder-${rowIndex}` : undefined}
          data-placeholder-index={placeholder ? rowIndex : undefined}
          aria-hidden="true"
        >
          {showSelection && (
            <td
              class={classNames("any-data-table-selection-cell", this.frozenCell("__selection").class)}
              style={this.frozenCell("__selection").style}
            >
              <any-skeleton
                width="1.1rem"
                height="1.1rem"
                borderRadius="4px"
                respectReducedMotion
              ></any-skeleton>
            </td>
          )}
          {visibleColumns.map((column, columnIndex) => (
            <td
              class={classNames(
                "any-data-table-cell",
                "any-data-table-loading-cell",
                this.frozenCell(this.columnKey(column)).class
              )}
              style={{ textAlign: column.align, ...this.frozenCell(this.columnKey(column)).style }}
            >
              <any-skeleton
                class={classNames(
                  "any-data-table-skeleton",
                  column.align === "right" && "any-data-table-skeleton-right",
                  column.align === "center" && "any-data-table-skeleton-center"
                )}
                width={widths[(rowIndex + columnIndex) % widths.length]}
                height="0.9rem"
                respectReducedMotion
              ></any-skeleton>
            </td>
          ))}
        </tr>
      );
    }
  }

  private renderEmpty(colspan: number) {
    const emptyPT = this.section("empty");
    // Lazy tables only get the filtered rows, so any active filter explains an empty page.
    const filtered = this.hasActiveFilters && (this.lazy || (this.value || []).length > 0);
    const content = this.renderEmptyContent(filtered);
    return (
      <tr {...this.stackRole("row")}>
        <td
          {...emptyPT.attrs}
          {...this.stackRole("cell")}
          part={classNames("empty", emptyPT.part)}
          class={classNames("any-data-table-state", "any-data-table-empty", emptyPT.class)}
          style={emptyPT.style}
          colSpan={colspan}
        >
          <div class="any-data-table-empty-viewport">
            {filtered ? content : <slot name="empty">{content}</slot>}
          </div>
        </td>
      </tr>
    );
  }

  private renderEmptyContent(filtered: boolean) {
    return (
      <div class="any-data-table-empty-content">
        <svg
          class="any-data-table-empty-icon"
          viewBox="0 0 24 24"
          width="28"
          height="28"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          {filtered ? (
            <path d="M4 5h16l-6 7.5V19l-4-2v-4.5z" />
          ) : (
            <path d="M3 13l3-7h12l3 7v5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1zM3 13h5l1 2h6l1-2h5" />
          )}
        </svg>
        <span class="any-data-table-empty-message">
          {filtered ? this.emptyFilterMessage : this.emptyMessage}
        </span>
        {filtered && this.activeFilters.length > 0 && (
          <any-button
            class="any-data-table-empty-clear"
            label="Clear filters"
            styleClass="any-button-text any-button-sm"
            onAOnClick={() => this.clearFilters()}
          ></any-button>
        )}
      </div>
    );
  }

  render() {
    const rootPT = this.section("root");
    const containerPT = this.section("container");
    const tablePT = this.section("table");
    const headerPT = this.section("header");
    const bodyPT = this.section("body");
    const paginatorPT = this.section("paginator");
    const showSelection = this.rowSelection;
    const multiple = this.selectionMode === "multiple";
    const keys = this.selectedKeys();
    const visibleRows = this.visibleRows;
    const {
      scope: scopeRows,
      all: allSelected,
      some: someSelected,
    } = this.selectAllState(keys);
    const selectAllPT = this.section("selectAll", {
      checked: allSelected,
      indeterminate: someSelected,
    });
    const stackHeaderPT = this.section("stackHeader", {
      checked: allSelected,
      indeterminate: someSelected,
    });
    const visibleColumns = this.visibleColumns;
    const colspan = visibleColumns.length + (showSelection ? 1 : 0);
    const hasFilters =
      this.filterDisplay !== "menu" && visibleColumns.some((column) => column.filter);
    const filteredCount = this.filteredCount;
    const sortMetas = this.sortMetas;
    this.frozenInfo = this.computeFrozenInfo(visibleColumns);
    const selectionFrozen = this.frozenCell("__selection");
    const headerRows = this.headerRows(visibleColumns);
    this.headRowCount = headerRows.length + (hasFilters ? 1 : 0);
    const virtual = this.virtualActive;
    // Lazy virtual scrolling keeps its rows (and their placeholders) while a block loads.
    const showLoading = this.loading && !(this.lazyVirtual && visibleRows.length > 0);

    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-element",
          "any-component",
          this.isUnstyled && "any-unstyled",
          `any-data-table-${this.density || "comfortable"}`,
          this.disabled && "any-data-table-disabled",
          this.stacked && "any-data-table-stack",
          this.isMobile && !this.stacked && "any-data-table-mobile-scroll",
          rootPT.class,
          this.styleClass
        )}
        style={rootPT.style || this.anyStyle}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        {this.renderToolbar(visibleColumns)}
        {this.renderFilterChips()}
        {this.stacked && showSelection && multiple && this.showSelectAll && (
          <div
            {...stackHeaderPT.attrs}
            part={classNames("stackHeader", stackHeaderPT.part)}
            class={classNames("any-data-table-stack-header", stackHeaderPT.class)}
            style={stackHeaderPT.style}
          >
            <any-checkbox
              binary
              checked={allSelected}
              indeterminate={someSelected}
              disabled={this.loading || !scopeRows.length}
              label={this.selectAllScope === "page" ? "Select all on this page" : "Select all"}
              onValueChange={this.onSelectAllChange}
            ></any-checkbox>
          </div>
        )}
        <div
          {...containerPT.attrs}
          part={classNames("container", containerPT.part)}
          class={classNames(
            "any-data-table-container",
            (this.scrollable || this.virtualScroll) && "any-data-table-scrollable",
            virtual && "any-data-table-virtual",
            containerPT.class
          )}
          style={{
            maxHeight:
              this.scrollable || this.virtualScroll ? this.scrollViewportHeight : undefined,
          }}
          ref={(element) => (this.containerElement = element)}
          onScroll={this.onContainerScroll}
        >
          <table
            {...tablePT.attrs}
            part={classNames("table", tablePT.part)}
            class={classNames(
              "any-data-table",
              this.stripedRows && "any-data-table-striped",
              tablePT.class
            )}
            aria-busy={this.loading ? "true" : undefined}
            aria-disabled={this.disabled ? "true" : undefined}
            aria-readonly={this.cellNavigation && this.readonly ? "true" : undefined}
            role={this.cellNavigation ? "grid" : this.stacked ? "table" : undefined}
            aria-multiselectable={this.cellMode ? "true" : undefined}
            aria-rowcount={virtual ? this.headRowCount + visibleRows.length : undefined}
            style={mergeStyles(this.tableStyle(visibleColumns, showSelection), tablePT.style)}
            ref={(element) => (this.tableElement = element)}
          >
            {this.renderColGroup(visibleColumns, showSelection)}
            <thead
              {...headerPT.attrs}
              part={classNames("header", headerPT.part)}
              class={classNames("any-data-table-head", headerPT.class)}
            >
              {headerRows.map((cells, level) => (
              <tr class={classNames(headerRows.length > 1 && "any-data-table-header-row")}>
                {level === 0 && showSelection && (
                  <th
                    {...selectAllPT.attrs}
                    part={classNames("selectAll", selectAllPT.part)}
                    class={classNames(
                      "any-data-table-selection-cell",
                      "any-data-table-select-all",
                      selectionFrozen.class,
                      selectAllPT.class
                    )}
                    style={mergeStyles(selectionFrozen.style, selectAllPT.style)}
                    scope="col"
                    rowSpan={headerRows.length > 1 ? headerRows.length : undefined}
                  >
                    {multiple && this.showSelectAll ? (
                      <any-checkbox
                        binary
                        checked={allSelected}
                        indeterminate={someSelected}
                        disabled={this.loading || !scopeRows.length}
                        pt={{
                          input: {
                            "aria-label":
                              this.selectAllScope === "page"
                                ? "Select all rows on this page"
                                : "Select all rows",
                          },
                        }}
                        onValueChange={this.onSelectAllChange}
                      ></any-checkbox>
                    ) : (
                      <span class="any-sr-only">Select</span>
                    )}
                  </th>
                )}
                {cells.map((cell) =>
                  cell.type === "group"
                    ? this.renderColumnGroupCell(cell)
                    : this.renderLeafHeader(
                        cell.column,
                        sortMetas,
                        cell.rowSpan,
                        cell.column === visibleColumns[visibleColumns.length - 1]
                      )
                )}
              </tr>
              ))}
              {hasFilters && (
                <tr class="any-data-table-filter-row">
                  {showSelection && (
                    <th
                      class={classNames("any-data-table-selection-cell", selectionFrozen.class)}
                      style={selectionFrozen.style}
                    ></th>
                  )}
                  {visibleColumns.map((column) => {
                    const filterPT = this.section("filter", {
                      column,
                      filter: column.filter ? this.filterOf(column) : null,
                    });
                    return (
                      <th
                        class={classNames(
                          "any-data-table-filter-cell",
                          this.frozenCell(this.columnKey(column)).class
                        )}
                        style={this.frozenCell(this.columnKey(column)).style}
                        scope="col"
                      >
                        {column.filter ? (
                          <div
                            {...filterPT.attrs}
                            part={classNames("filter", filterPT.part)}
                            class={classNames(
                              "any-data-table-filter-field",
                              filterPT.class
                            )}
                            style={filterPT.style}
                          >
                            {this.renderRowFilter(column)}
                          </div>
                        ) : null}
                      </th>
                    );
                  })}
                </tr>
              )}
            </thead>
            <tbody
              {...bodyPT.attrs}
              part={classNames("body", bodyPT.part)}
              class={classNames("any-data-table-body", bodyPT.class)}
              {...this.stackRole("rowgroup")}
            >
              {showLoading && this.renderLoadingRows(visibleColumns, showSelection)}
              {!showLoading &&
                this.renderBodyRows(visibleColumns, showSelection, keys, colspan)}
              {!showLoading && !visibleRows.length && this.renderEmpty(colspan)}
            </tbody>
            {this.renderFooter(visibleColumns, showSelection)}
          </table>
        </div>
        <span class="any-sr-only any-data-table-loading-status" aria-live="polite">
          {this.loading ? "Loading rows…" : ""}
        </span>
        {(showSelection || this.cellMode) && (
          <span class="any-sr-only" aria-live="polite">
            {this.cellMode
              ? `${this.selectionArray.length} ${this.selectionArray.length === 1 ? "cell" : "cells"} selected`
              : `${keys.size} ${keys.size === 1 ? "row" : "rows"} selected`}
          </span>
        )}
        <span class="any-sr-only any-data-table-announcement" aria-live="polite">
          {this.announcement}
        </span>
        {visibleColumns.some((column) => this.canReorder(column)) && (
          <span id="any-data-table-column-reorder-help" class="any-sr-only">
            Press Alt+Arrow Left or Alt+Arrow Right to move the column.
          </span>
        )}
        {visibleColumns.some((column) => column.rowReorder) && (
          <span id="any-data-table-reorder-help" class="any-sr-only">
            Press Arrow Up or Arrow Down to move the row.
          </span>
        )}
        <span class="any-sr-only any-data-table-filter-status" aria-live="polite">
          {this.hasActiveFilters
            ? `${filteredCount} ${filteredCount === 1 ? "row matches" : "rows match"} the filters`
            : ""}
        </span>
        {this.renderFilterMenu()}
        {this.renderColumnChooser(visibleColumns)}
        {this.renderMobileSheet(visibleColumns)}
        {this.paginator && !this.virtualData && !this.printing && (
          <div
            {...paginatorPT.attrs}
            part={classNames("paginator", paginatorPT.part)}
            class={classNames("any-data-table-paginator", paginatorPT.class)}
          >
            <any-paginator
              deviceMode={this.resolvedDeviceMode}
              totalRecords={this.totalRows}
              rows={this.rows}
              page={this.page}
              showCurrentPageReport={this.showCurrentPageReport}
              onPageChange={(event) => this.changePage(event)}
            ></any-paginator>
          </div>
        )}
      </Host>
    );
  }
}
