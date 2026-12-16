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
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyDataTablePassThroughOptions } from "./data-table-pt";

export interface DataTableColumn {
  field?: string;
  header: string;
  sortable?: boolean;
  filter?: boolean;
  width?: string;
  align?: "left" | "center" | "right";
  body?: (row: any, column: DataTableColumn) => any;
}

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

export interface DataTableSelectionClearEvent {
  /** The selection before it was cleared. */
  previous: any[];
}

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

  /** Global filter applied to all columns. */
  @Prop({ mutable: true }) globalFilter: string = "";

  /** Field used for sorting. */
  @Prop({ mutable: true }) sortField: string = null;

  /** Sort direction: 1 ascending, -1 descending. */
  @Prop({ mutable: true }) sortOrder: 1 | -1 = 1;

  /** Loading state. */
  @Prop() loading: boolean = false;

  /** Enables a fixed-height scroll container with a sticky header. */
  @Prop() scrollable: boolean = false;

  /** Max height of the scroll container when scrollable is enabled. */
  @Prop() scrollViewportHeight: string = "20rem";

  /** Message shown when there are no rows. */
  @Prop() emptyMessage: string = "No records found.";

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

  @State() private filterValues: Record<string, string> = {};

  /** Index (within the visible rows) of the row that owns the roving tab stop. */
  @State() private focusedRowIndex = 0;

  private isUnstyled = false;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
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

  @Watch("globalFilter")
  @Watch("filterValues")
  protected filtersChanged() {
    this.page = 1;
    this.focusedRowIndex = 0;
  }

  private get sourceRows(): any[] {
    return Array.isArray(this.value) ? this.value : [];
  }

  private get filteredRows(): any[] {
    const global = (this.globalFilter || "").trim().toLowerCase();
    return this.sourceRows.filter((row) => {
      const matchesGlobal =
        !global ||
        this.columns.some((column) =>
          this.cellText(row, column).toLowerCase().includes(global)
        );
      if (!matchesGlobal) return false;
      return this.columns.every((column) => {
        const filter = (this.filterValues[column.field] || "").trim().toLowerCase();
        return (
          !filter ||
          this.cellText(row, column).toLowerCase().includes(filter)
        );
      });
    });
  }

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
    const first = this.columns[0];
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

  render() {
    const rootPT = this.section("root");
    const containerPT = this.section("container");
    const tablePT = this.section("table");
    const headerPT = this.section("header");
    const bodyPT = this.section("body");
    const loadingPT = this.section("loading");
    const emptyPT = this.section("empty");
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
    const colspan = this.columns.length + (showSelection ? 1 : 0);
    const hasFilters = this.columns.some((column) => column.filter);

    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-element",
          "any-component",
          this.isUnstyled && "any-unstyled",
          rootPT.class,
          this.styleClass
        )}
        style={rootPT.style || this.anyStyle}
      >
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
            class={classNames("any-data-table", tablePT.class)}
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
                {this.columns.map((column) => {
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
                      </div>
                    </th>
                  );
                })}
              </tr>
              {hasFilters && (
                <tr class="any-data-table-filter-row">
                  {showSelection && <th class="any-data-table-selection-cell"></th>}
                  {this.columns.map((column) => {
                    const filterPT = this.section("filter", { column });
                    return (
                      <th class="any-data-table-filter-cell" scope="col">
                        {column.filter ? (
                          <any-input-text
                            {...filterPT.attrs}
                            part={classNames("filter", filterPT.part)}
                            class={classNames(
                              "any-data-table-filter",
                              filterPT.class
                            )}
                            value={this.filterValues[column.field] || ""}
                            inputStyle={{ width: "100%" }}
                            placeholder={`Filter ${column.header}`}
                            pt={{
                              input: {
                                "aria-label": `Filter ${column.header}`,
                              },
                            }}
                            onValueChange={(event) => {
                              this.filterValues = {
                                ...this.filterValues,
                                [column.field]: event.detail || "",
                              };
                            }}
                          ></any-input-text>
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
              {this.loading && (
                <tr>
                  <td
                    {...loadingPT.attrs}
                    part={classNames("loading", loadingPT.part)}
                    class={classNames("any-data-table-state", loadingPT.class)}
                    colSpan={colspan}
                  >
                    Loading…
                  </td>
                </tr>
              )}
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
                      {this.columns.map((column) => {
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
                              ? column.body(row, column)
                              : this.cellText(row, column)}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              {!this.loading && !visibleRows.length && (
                <tr>
                  <td
                    {...emptyPT.attrs}
                    part={classNames("empty", emptyPT.part)}
                    class={classNames("any-data-table-state", emptyPT.class)}
                    colSpan={colspan}
                  >
                    {this.emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {showSelection && (
          <span class="any-sr-only" aria-live="polite">
            {`${keys.size} ${keys.size === 1 ? "row" : "rows"} selected`}
          </span>
        )}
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
