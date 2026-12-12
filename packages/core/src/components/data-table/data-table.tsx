import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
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
  selection: any[];
  row?: any;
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

  /** Property used to identify rows for selection. */
  @Prop() dataKey: string = null;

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

  /** Emitted when row selection changes. */
  @Event({ composed: false }) rowSelectionChange: EventEmitter<DataTableSelectionEvent>;

  /** Emitted when the page changes. */
  @Event({ composed: false }) pageChange: EventEmitter<{
    page: number;
    rows: number;
    first: number;
    pageCount: number;
  }>;

  @State() private filterValues: Record<string, string> = {};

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

  private rowId(row: any, index: number): any {
    return this.dataKey ? this.valueAt(row, this.dataKey) : index;
  }

  private isSelected(row: any, index: number): boolean {
    const id = this.rowId(row, index);
    return (this.selection || []).some(
      (item, itemIndex) => this.rowId(item, itemIndex) === id
    );
  }

  private toggleRow(row: any, index: number, event?: Event) {
    event?.stopPropagation();
    if (!this.selectionMode) return;
    const id = this.rowId(row, index);
    const current = this.selection || [];
    let next: any[];
    if (this.selectionMode === "single") {
      next = current.some((item, i) => this.rowId(item, i) === id) ? [] : [row];
    } else {
      next = current.some((item, i) => this.rowId(item, i) === id)
        ? current.filter((item, i) => this.rowId(item, i) !== id)
        : [...current, row];
    }
    this.selection = next;
    this.rowSelectionChange.emit({ selection: next, row });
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
                  <th class="any-data-table-selection-cell" scope="col">
                    <span class="any-sr-only">Select</span>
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
                this.visibleRows.map((row, rowIndex) => {
                  const selected = this.isSelected(row, rowIndex);
                  const rowPT = this.section("row", { row, selected, rowIndex });
                  return (
                    <tr
                      {...rowPT.attrs}
                      part={classNames("row", rowPT.part)}
                      class={classNames(
                        "any-data-table-row",
                        selected && "any-data-table-row-selected",
                        rowPT.class
                      )}
                      onClick={(event) => {
                        if (
                          (event.target as HTMLElement).closest(
                            "input, any-checkbox"
                          )
                        )
                          return;
                        this.toggleRow(row, rowIndex);
                      }}
                    >
                      {showSelection && (
                        <td class="any-data-table-selection-cell">
                          <any-checkbox
                            binary
                            checked={selected}
                            pt={{
                              input: {
                                "aria-label": `Select row ${rowIndex + 1}`,
                              },
                            }}
                            onValueChange={(event) =>
                              this.toggleRow(row, rowIndex, event)
                            }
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
              {!this.loading && !this.visibleRows.length && (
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
