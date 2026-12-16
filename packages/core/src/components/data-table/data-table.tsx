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
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyDataTablePassThroughOptions } from "./data-table-pt";
import { AGGREGATE_LABELS, computeAggregate, formatAggregate } from "./data-table-aggregate";
import type { DataTableAggregate } from "./data-table-aggregate";
import {
  FILTER_MATCH_MODE_LABELS,
  defaultMatchMode,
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

export interface DataTableColumn {
  field?: string;
  header: string;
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
  width?: string;
  align?: "left" | "center" | "right";
  /**
   * Custom cell content: text, a DOM node (for example an `any-tag` created
   * with `document.createElement`) or, in JSX/TSX, a virtual node.
   */
  body?: (row: any, column: DataTableColumn) => any;
}

let dataTableIds = 0;

export interface DataTableSortEvent {
  field: string;
  order: 1 | -1;
}

export interface DataTableSelectionEvent {
  /** The complete selection after the change. */
  selection: any[];
  /** The toggled row, for `type: "row"`. */
  row?: any;
  /** The rows affected by a select-all or clear, for `type: "all"` / `"clear"`. */
  rows?: any[];
  /** Whether the affected rows were selected (`true`) or unselected (`false`). */
  selected?: boolean;
  /** What caused the change. */
  type?: "row" | "all" | "clear";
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

  /** Rows to render. */
  @Prop() value: any[] = [];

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

  /** Enables single or multiple row selection. */
  @Prop() selectionMode: "single" | "multiple" = null;

  /** Selected rows. */
  @Prop({ mutable: true }) selection: any[] = [];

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
  @Event({ composed: false }) sortChange: EventEmitter<DataTableSortEvent>;

  /**
   * Emitted when row selection changes: a row toggle, the select-all checkbox,
   * `selectAll()` or `clearSelection()`. `type` tells them apart.
   */
  @Event({ composed: false }) rowSelectionChange: EventEmitter<DataTableSelectionEvent>;

  /** Emitted when the selection is cleared through `clearSelection()`. */
  @Event({ composed: false }) aOnSelectionClear: EventEmitter<DataTableSelectionClearEvent>;

  /** Emitted when the page changes. */
  @Event({ composed: false }) pageChange: EventEmitter<{
    page: number;
    rows: number;
    first: number;
    pageCount: number;
  }>;

  /**
   * Emitted when a column filter changes from the filter row, a filter menu,
   * `setFilter()` or `clearFilters()`.
   */
  @Event({ composed: false }) filterChange: EventEmitter<DataTableFilterEvent>;

  /** Emitted when the column chooser or `setColumnVisible()` shows or hides a column. */
  @Event({ composed: false }) columnVisibilityChange: EventEmitter<DataTableColumnVisibilityEvent>;

  /** Index (within the visible rows) of the row that owns the roving tab stop. */
  @State() private focusedRowIndex = 0;

  /** Field of the column whose filter menu is open. */
  @State() private menuField: string = null;

  /** The filter being edited in the open menu; applied with "Apply". */
  @State() private menuDraft: DataTableFilterMeta = null;

  /** Whether the column chooser panel is open. */
  @State() private chooserOpen = false;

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

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasToolbarSlot = !!this.element.querySelector(":scope > [slot='toolbar']");
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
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
    if (this.pendingMenuOpen && this.menuPanel && this.menuAnchor) {
      this.pendingMenuOpen = false;
      this.menuOverlay?.destroy();
      this.menuOverlay = this.openPopup(this.menuPanel, this.menuAnchor, "bottom-start", () => {
        this.menuField = null;
        this.menuDraft = null;
      });
      this.focusMenuEditor();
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
    if (first?.inputFocus) await first.inputFocus();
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
    const input = panel.querySelector<HTMLElement>(".any-data-table-filter-menu-value input");
    (input ?? panel).focus();
  }

  disconnectedCallback() {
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
    }
  }

  /** Stable id of a column: `key`, then `field`, then `header`. */
  private columnKey(column: DataTableColumn): string {
    return column.key ?? column.field ?? column.header;
  }

  private get columnList(): DataTableColumn[] {
    return Array.isArray(this.columns) ? this.columns : [];
  }

  /** The rendered columns. At least one column always stays visible. */
  private get visibleColumns(): DataTableColumn[] {
    const hidden = new Set(Array.isArray(this.hiddenColumns) ? this.hiddenColumns : []);
    const visible = this.columnList.filter((column) => !hidden.has(this.columnKey(column)));
    return visible.length ? visible : this.columnList.slice(0, 1);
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
        matchesFilter(this.valueAt(row, column.field), meta)
      );
    });
  }

  /** Replaces one column filter (or removes it with `null`) and emits `filterChange`. */
  private updateFilter(field: string, meta: DataTableFilterMeta | null) {
    const next = { ...this.filterMap };
    if (meta) next[field] = meta;
    else delete next[field];
    this.filters = next;
    this.filterChange.emit({
      filters: next,
      field,
      filteredCount: this.filteredRows.length,
    });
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
    const column = this.columnList.find((item) => item.field === field);
    const mode = matchMode ?? (column ? this.filterOf(column).matchMode : "contains");
    this.updateFilter(field, value === null || value === undefined ? null : { value, matchMode: mode });
  }

  /** Clears every column filter and emits `filterChange`. The global filter is kept. */
  @Method()
  async clearFilters(): Promise<void> {
    this.menuOverlay?.close();
    this.filters = {};
    this.filterChange.emit({ filters: {}, filteredCount: this.filteredRows.length });
  }

  private showsFilterMenu(column: DataTableColumn): boolean {
    return !!column.filter && (this.filterDisplay === "menu" || !!column.showFilterMenu);
  }

  private openFilterMenu(column: DataTableColumn, anchor: HTMLElement) {
    if (this.menuField === column.field && this.menuOverlay?.isOpen) {
      this.menuOverlay.close();
      return;
    }
    this.menuOverlay?.close();
    const current = this.filterOf(column);
    this.menuField = column.field;
    this.menuDraft = {
      matchMode: current.matchMode,
      value: Array.isArray(current.value) ? [...current.value] : current.value,
    };
    this.menuAnchor = anchor;
    this.pendingMenuOpen = true;
  }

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
  }

  private clearMenu() {
    if (this.menuField) this.updateFilter(this.menuField, null);
    this.menuOverlay?.close();
  }

  private onMenuKeyDown = (event: KeyboardEvent) => {
    if (event.key !== "Enter") return;
    const path = event.composedPath() as HTMLElement[];
    if (path[0]?.tagName !== "INPUT") return;
    if (path.some((element) => element?.tagName === "ANY-DROPDOWN")) return;
    event.preventDefault();
    this.applyMenu();
  };

  private get sortedRows(): any[] {
    if (!this.sortField) return this.filteredRows;
    const field = this.sortField;
    const order = this.sortOrder || 1;
    return [...this.filteredRows].sort((a, b) => {
      const left = this.valueAt(a, field);
      const right = this.valueAt(b, field);
      if (left == null && right == null) return 0;
      if (left == null) return 1;
      if (right == null) return -1;
      return String(left).localeCompare(String(right), undefined, {
        numeric: true,
        sensitivity: "base",
      }) * order;
    });
  }

  private get pageCount(): number {
    return Math.max(1, Math.ceil(this.sortedRows.length / Math.max(1, this.rows)));
  }

  private get visibleRows(): any[] {
    if (!this.paginator) return this.sortedRows;
    const page = Math.min(this.pageCount, Math.max(1, this.page));
    const start = (page - 1) * Math.max(1, this.rows);
    return this.sortedRows.slice(start, start + this.rows);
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

  private toggleRow(row: any, originalEvent?: Event) {
    if (!this.selectionMode) return;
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
    this.toggleAll(true);
  }

  /**
   * Clears the selection and emits `rowSelectionChange` (`type: "clear"`) and
   * `aOnSelectionClear`. Does nothing when nothing is selected.
   */
  @Method()
  async clearSelection(): Promise<void> {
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

  private rowLabel(row: any, rowIndex: number): string {
    const first = this.visibleColumns[0];
    const text = first ? this.cellText(row, first).trim() : "";
    return text ? `Select ${text}` : `Select row ${rowIndex + 1}`;
  }

  private isInteractiveTarget(event: Event): boolean {
    const target = event.target as HTMLElement;
    return !!target?.closest?.(
      "input, button, a, select, textarea, any-checkbox, any-button, any-input-text, [data-any-no-select]"
    );
  }

  private onRowKeyDown(event: KeyboardEvent, row: any, rowIndex: number) {
    if (event.target !== event.currentTarget) return;
    const rows = Array.from(
      this.element.shadowRoot?.querySelectorAll<HTMLElement>(".any-data-table-row") || []
    );
    let nextIndex: number = null;
    switch (event.key) {
      case " ":
      case "Enter":
        event.preventDefault();
        this.toggleRow(row, event);
        return;
      case "ArrowDown":
        nextIndex = Math.min(rows.length - 1, rowIndex + 1);
        break;
      case "ArrowUp":
        nextIndex = Math.max(0, rowIndex - 1);
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = rows.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    this.focusedRowIndex = nextIndex;
    rows[nextIndex]?.focus();
  }

  private toggleSort(column: DataTableColumn) {
    if (!column.sortable) return;
    const field = column.field;
    if (this.sortField === field) {
      this.sortOrder = this.sortOrder === 1 ? -1 : 1;
    } else {
      this.sortField = field;
      this.sortOrder = 1;
    }
    this.sortChange.emit({ field, order: this.sortOrder });
  }

  private changePage(event: CustomEvent) {
    this.page = event.detail.page;
    this.rows = event.detail.rows;
    this.focusedRowIndex = 0;
    this.pageChange.emit(event.detail);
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
   * The value editor for a filter: one input, a from/to pair for `between`,
   * or a checkbox list for `in` (menu only).
   */
  private renderValueEditor(
    column: DataTableColumn,
    meta: DataTableFilterMeta,
    context: "row" | "menu",
    onChange: (value: any) => void
  ) {
    const header = column.header;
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
    if (!isFilterActive(meta)) return "Any";
    const labels = (meta.value as any[]).map(
      (value) =>
        column.filterOptions?.find((option) => option.value === value)?.label ?? String(value)
    );
    return labels.length > 2 ? `${labels.length} selected` : labels.join(", ");
  }

  /** The filter input of a column in the filter row. */
  private renderRowFilter(column: DataTableColumn) {
    const meta = this.filterOf(column);
    if (meta.matchMode === "in") {
      // A checkbox list does not fit in a header cell: summarise it and edit it in the menu.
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
      this.updateFilter(column.field, { matchMode: meta.matchMode, value })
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

  private renderFilterMenu() {
    const column = this.columnList.find((item) => item.field === this.menuField);
    const draft = this.menuDraft;
    const menuPT = this.section("filterMenu", { column, filter: draft });
    const modes = column ? matchModesFor(column) : [];
    return (
      <div
        {...menuPT.attrs}
        ref={(element) => (this.menuPanel = element)}
        id={`${this.tableId}-filter-menu`}
        part={classNames("filterMenu", menuPT.part)}
        class={classNames("any-data-table-filter-menu", menuPT.class)}
        style={menuPT.style}
        role="dialog"
        aria-label={column ? `Filter ${column.header}` : "Filter"}
        hidden={!column}
        onKeyDown={this.onMenuKeyDown}
      >
        {column && draft && [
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
          <div class="any-data-table-filter-menu-footer">
            <any-button
              label="Clear"
              styleClass="any-button-secondary any-button-outlined"
              onAOnClick={() => this.clearMenu()}
            ></any-button>
            <any-button label="Apply" onAOnClick={() => this.applyMenu()}></any-button>
          </div>,
        ]}
      </div>
    );
  }

  private renderToolbar(visibleColumns: DataTableColumn[]) {
    if (!this.showColumnChooser && !this.hasToolbarSlot) return null;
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
        {this.showColumnChooser && (
        <any-button
          {...buttonPT.attrs}
          part={classNames("columnChooserButton", buttonPT.part)}
          class={classNames("any-data-table-column-chooser-button", buttonPT.class)}
          label={`Columns (${visibleColumns.length}/${total})`}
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

  private renderColumnChooser(visibleColumns: DataTableColumn[]) {
    if (!this.showColumnChooser) return null;
    const chooserPT = this.section("columnChooser", { open: this.chooserOpen });
    const hideable = this.columnList.filter((column) => column.hideable !== false);
    const lastVisible = visibleColumns.length <= 1;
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
          </div>,
          <any-button
            class="any-data-table-column-chooser-reset"
            label="Show all"
            styleClass="any-button-secondary any-button-outlined"
            disabled={visibleColumns.length === this.columnList.length}
            onAOnClick={() => this.showAllColumns()}
          ></any-button>,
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

  private renderFooter(visibleColumns: DataTableColumn[], showSelection: boolean) {
    if (!visibleColumns.some((column) => column.footer != null || column.aggregate)) {
      return null;
    }
    const footerPT = this.section("footer");
    const rows = this.aggregateScope === "page" ? this.visibleRows : this.sortedRows;
    return (
      <tfoot
        {...footerPT.attrs}
        part={classNames("footer", footerPT.part)}
        class={classNames("any-data-table-foot", footerPT.class)}
        style={footerPT.style}
      >
        <tr>
          {showSelection && <td class="any-data-table-selection-cell any-data-table-footer-cell"></td>}
          {visibleColumns.map((column) => {
            const footerCellPT = this.section("footerCell", { column, rows });
            return (
              <td
                {...footerCellPT.attrs}
                part={classNames("footerCell", footerCellPT.part)}
                class={classNames("any-data-table-footer-cell", footerCellPT.class)}
                style={mergeStyles({ textAlign: column.align }, footerCellPT.style)}
              >
                {this.footerContent(column, rows)}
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
    const widths = ["72%", "54%", "86%", "63%", "45%"];
    return Array.from({ length: this.skeletonRowCount }, (_, rowIndex) => {
      const loadingPT = this.section("loading", { rowIndex });
      return (
        <tr
          {...loadingPT.attrs}
          part={classNames("loading", loadingPT.part)}
          class={classNames("any-data-table-loading-row", loadingPT.class)}
          style={loadingPT.style}
          aria-hidden="true"
        >
          {showSelection && (
            <td class="any-data-table-selection-cell">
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
              class="any-data-table-cell any-data-table-loading-cell"
              style={{ textAlign: column.align }}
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
    });
  }

  private renderEmpty(colspan: number) {
    const emptyPT = this.section("empty");
    const filtered = this.hasActiveFilters && (this.value || []).length > 0;
    const content = this.renderEmptyContent(filtered);
    return (
      <tr>
        <td
          {...emptyPT.attrs}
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
    const showSelection = !!this.selectionMode;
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
    const tabRow = Math.min(this.focusedRowIndex, Math.max(0, visibleRows.length - 1));
    const visibleColumns = this.visibleColumns;
    const colspan = visibleColumns.length + (showSelection ? 1 : 0);
    const hasFilters =
      this.filterDisplay !== "menu" && visibleColumns.some((column) => column.filter);
    const filteredCount = this.sortedRows.length;

    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-element",
          "any-component",
          this.isUnstyled && "any-unstyled",
          `any-data-table-${this.density || "comfortable"}`,
          rootPT.class,
          this.styleClass
        )}
        style={rootPT.style || this.anyStyle}
      >
        {this.renderToolbar(visibleColumns)}
        <div
          {...containerPT.attrs}
          part={classNames("container", containerPT.part)}
          class={classNames(
            "any-data-table-container",
            this.scrollable && "any-data-table-scrollable",
            containerPT.class
          )}
          style={{
            maxHeight: this.scrollable ? this.scrollViewportHeight : undefined,
          }}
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
          >
            <thead
              {...headerPT.attrs}
              part={classNames("header", headerPT.part)}
              class={classNames("any-data-table-head", headerPT.class)}
            >
              <tr>
                {showSelection && (
                  <th
                    {...selectAllPT.attrs}
                    part={classNames("selectAll", selectAllPT.part)}
                    class={classNames(
                      "any-data-table-selection-cell",
                      "any-data-table-select-all",
                      selectAllPT.class
                    )}
                    style={selectAllPT.style}
                    scope="col"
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
                {visibleColumns.map((column) => {
                  const headerCellPT = this.section("headerCell", {
                    column,
                  });
                  const headerContentPT = this.section("headerContent", {
                    column,
                  });
                  const sortIconPT = this.section("sortIcon", { column });
                  const active = this.sortField === column.field;
                  return (
                    <th
                      {...headerCellPT.attrs}
                      part={classNames("headerCell", headerCellPT.part)}
                      class={classNames("any-data-table-header-cell", headerCellPT.class)}
                      scope="col"
                      style={{ width: column.width, textAlign: column.align }}
                      aria-sort={
                        active
                          ? this.sortOrder === 1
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
                            onClick={() => this.toggleSort(column)}
                          >
                            <span>{column.header}</span>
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
                                    active &&
                                      this.sortOrder === 1 &&
                                      "any-data-table-sort-arrow-active"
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
                                    active &&
                                      this.sortOrder === -1 &&
                                      "any-data-table-sort-arrow-active"
                                  )}
                                  aria-hidden="true"
                                >
                                  <path d="M7 14l5 5 5-5" />
                                </svg>
                              </span>
                            </span>
                          </button>
                        ) : (
                          <span>{column.header}</span>
                        )}
                        {this.showsFilterMenu(column) &&
                          this.renderFilterMenuButton(column)}
                      </div>
                    </th>
                  );
                })}
              </tr>
              {hasFilters && (
                <tr class="any-data-table-filter-row">
                  {showSelection && <th class="any-data-table-selection-cell"></th>}
                  {visibleColumns.map((column) => {
                    const filterPT = this.section("filter", {
                      column,
                      filter: column.filter ? this.filterOf(column) : null,
                    });
                    return (
                      <th class="any-data-table-filter-cell" scope="col">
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
            >
              {this.loading && this.renderLoadingRows(visibleColumns, showSelection)}
              {!this.loading &&
                visibleRows.map((row, rowIndex) => {
                  const selected = this.isSelected(row, keys);
                  const rowPT = this.section("row", { row, selected, rowIndex });
                  const selectionPT = this.section("selection", {
                    row,
                    selected,
                    rowIndex,
                  });
                  return (
                    <tr
                      {...rowPT.attrs}
                      part={classNames("row", rowPT.part)}
                      class={classNames(
                        "any-data-table-row",
                        showSelection && "any-data-table-row-selectable",
                        selected && "any-data-table-row-selected",
                        rowPT.class
                      )}
                      data-row-index={rowIndex}
                      tabindex={
                        showSelection ? (rowIndex === tabRow ? 0 : -1) : undefined
                      }
                      aria-selected={showSelection ? String(selected) : undefined}
                      onFocus={(event) => {
                        if (showSelection && event.target === event.currentTarget) {
                          this.focusedRowIndex = rowIndex;
                        }
                      }}
                      onKeyDown={(event) => {
                        if (showSelection) this.onRowKeyDown(event, row, rowIndex);
                      }}
                      onClick={(event) => {
                        if (this.isInteractiveTarget(event)) return;
                        this.toggleRow(row, event);
                      }}
                    >
                      {showSelection && (
                        <td
                          {...selectionPT.attrs}
                          part={classNames("selection", selectionPT.part)}
                          class={classNames(
                            "any-data-table-selection-cell",
                            selectionPT.class
                          )}
                          style={selectionPT.style}
                        >
                          <any-checkbox
                            binary
                            checked={selected}
                            anyTabIndex={-1}
                            pt={{
                              input: {
                                "aria-label": this.rowLabel(row, rowIndex),
                              },
                            }}
                            onValueChange={this.onRowCheckboxChange}
                          ></any-checkbox>
                        </td>
                      )}
                      {visibleColumns.map((column) => {
                        const cellPT = this.section("cell", {
                          row,
                          column,
                          rowIndex,
                        });
                        return (
                          <td
                            {...cellPT.attrs}
                            part={classNames("cell", cellPT.part)}
                            class={classNames("any-data-table-cell", cellPT.class)}
                            style={{ textAlign: column.align }}
                          >
                            {column.body
                              ? this.renderBody(column.body(row, column))
                              : this.cellText(row, column)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              {!this.loading && !visibleRows.length && this.renderEmpty(colspan)}
            </tbody>
            {this.renderFooter(visibleColumns, showSelection)}
          </table>
        </div>
        <span class="any-sr-only any-data-table-loading-status" aria-live="polite">
          {this.loading ? "Loading rows…" : ""}
        </span>
        {showSelection && (
          <span class="any-sr-only" aria-live="polite">
            {`${keys.size} ${keys.size === 1 ? "row" : "rows"} selected`}
          </span>
        )}
        <span class="any-sr-only any-data-table-filter-status" aria-live="polite">
          {this.hasActiveFilters
            ? `${filteredCount} ${filteredCount === 1 ? "row matches" : "rows match"} the filters`
            : ""}
        </span>
        {this.renderFilterMenu()}
        {this.renderColumnChooser(visibleColumns)}
        {this.paginator && (
          <div
            {...paginatorPT.attrs}
            part={classNames("paginator", paginatorPT.part)}
            class={classNames("any-data-table-paginator", paginatorPT.class)}
          >
            <any-paginator
              totalRecords={this.sortedRows.length}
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
