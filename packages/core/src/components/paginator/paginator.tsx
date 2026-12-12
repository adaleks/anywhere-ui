import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Prop,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyPaginatorPassThroughOptions } from "./paginator-pt";

/** Emitted when the page or rows-per-page value changes. */
export interface PaginatorPageChangeEvent {
  /** Current page, 1-based. */
  page: number;
  /** Zero-based index of the first record. */
  first: number;
  /** Number of rows per page. */
  rows: number;
  /** Total number of pages. */
  pageCount: number;
}

@Component({
  tag: "any-paginator",
  styleUrl: "paginator.scss",
  shadow: true,
})
export class Paginator {
  @Element() private element: HTMLElement;

  /** Current page, starting at 1. */
  @Prop({ mutable: true }) page: number = 1;

  /** Number of rows per page. */
  @Prop({ mutable: true }) rows: number = 10;

  /** Total number of records. */
  @Prop() totalRecords: number = 0;

  /** Available rows-per-page values. */
  @Prop() rowsPerPageOptions: number[] = [10, 20, 50];

  /** Shows the rows-per-page selector. */
  @Prop() showRowsPerPage: boolean = true;

  /** Shows the numbered page buttons. */
  @Prop() showPageLinks: boolean = true;

  /** Maximum number of numbered page buttons to render. */
  @Prop() maxPageLinks: number = 5;

  /** Shows the "1 to 10 of 100" report. */
  @Prop() showCurrentPageReport: boolean = false;

  /** Report template. Supports {first}, {last}, {totalRecords} and {page}. */
  @Prop() currentPageReportTemplate: string =
    "{first} to {last} of {totalRecords}";

  /** Disables all paginator controls. */
  @Prop() disabled: boolean = false;

  /** Inline style of the component. */
  @Prop() anyStyle: any = null;

  /** Style class of the component. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the paginator sections. */
  @Prop() pt?: AnyPaginatorPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles adopted into this component's shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /** Emitted when the page or rows-per-page value changes. */
  @Event({ composed: false }) pageChange: EventEmitter<PaginatorPageChangeEvent>;

  private isUnstyled = false;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.clampPage();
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

  @Watch("page")
  @Watch("rows")
  @Watch("totalRecords")
  protected valueChanged() {
    this.clampPage();
  }

  /** Total number of pages, at least one. */
  get pageCount(): number {
    const total = Math.max(0, Number(this.totalRecords) || 0);
    const rows = Math.max(1, Number(this.rows) || 1);
    return Math.max(1, Math.ceil(total / rows));
  }

  /** Zero-based index of the first record on the current page. */
  get first(): number {
    return (this.page - 1) * Math.max(1, Number(this.rows) || 1);
  }

  private pageWindowSize(): number {
    return Math.max(3, Math.floor(Number(this.maxPageLinks) || 5));
  }

  private clampPage() {
    const page = Math.min(
      this.pageCount,
      Math.max(1, Math.floor(Number(this.page) || 1))
    );
    if (page !== this.page) {
      this.page = page;
    }
  }

  private changePage(page: number) {
    if (this.disabled) return;
    const next = Math.min(this.pageCount, Math.max(1, page));
    if (next === this.page) return;
    this.page = next;
    this.emitChange();
  }

  private changeRows(value: number) {
    if (this.disabled) return;
    const rows = Math.max(1, Number(value) || 1);
    if (rows === this.rows) return;
    this.rows = rows;
    this.page = 1;
    this.emitChange();
  }

  private emitChange() {
    this.pageChange.emit({
      page: this.page,
      first: this.first,
      rows: this.rows,
      pageCount: this.pageCount,
    });
  }

  private pageItems(): number[] {
    const count = this.pageCount;
    const max = this.pageWindowSize();
    if (count <= max) {
      return Array.from({ length: count }, (_, index) => index + 1);
    }
    let start = Math.max(1, this.page - Math.floor(max / 2));
    let end = Math.min(count, start + max - 1);
    start = Math.max(1, end - max + 1);
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }

  private report(): string {
    const total = Math.max(0, Number(this.totalRecords) || 0);
    const first = total === 0 ? 0 : this.first + 1;
    const last = Math.min(total, this.first + this.rows);
    return (this.currentPageReportTemplate || "")
      .replace(/\{first\}/g, String(first))
      .replace(/\{last\}/g, String(last))
      .replace(/\{totalRecords\}/g, String(total))
      .replace(/\{page\}/g, String(this.page));
  }

  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(
      getPT(
        "paginator",
        name,
        this.pt,
        { props: this, state, instance: this },
        config.get("pt", {})
      )
    );
  }

  private rowsOptions(): number[] {
    const values = [
      ...(this.rowsPerPageOptions || []),
      this.rows,
    ].filter((value) => Number.isFinite(value) && value > 0);
    return Array.from(new Set(values)).sort((a, b) => a - b);
  }

  private icon(direction: "first" | "previous" | "next" | "last") {
    const paths = {
      first: "M15 18l-6-6 6-6M5 6v12",
      previous: "M15 18l-6-6 6-6",
      next: "M9 18l6-6-6-6",
      last: "M9 18l6-6-6-6M19 6v12",
    };
    return (
      <svg
        class="any-paginator-icon"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d={paths[direction]} />
      </svg>
    );
  }

  render() {
    const rootPT = this.section("root");
    const containerPT = this.section("container");
    const firstPT = this.section("first");
    const previousPT = this.section("previous");
    const pagesPT = this.section("pages");
    const nextPT = this.section("next");
    const lastPT = this.section("last");
    const rowsPT = this.section("rowsPerPage");
    const rowsDropdownPT = this.section("rowsPerPageDropdown");
    const reportPT = this.section("report");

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
          class={classNames("any-paginator", containerPT.class)}
          role="navigation"
          aria-label="Pagination"
        >
          <button
            {...firstPT.attrs}
            part={classNames("first", firstPT.part)}
            class={classNames("any-paginator-first", firstPT.class)}
            type="button"
            title="First page"
            aria-label="First page"
            disabled={this.disabled || this.page === 1}
            onClick={() => this.changePage(1)}
          >
            {this.icon("first")}
          </button>

          <button
            {...previousPT.attrs}
            part={classNames("previous", previousPT.part)}
            class={classNames("any-paginator-prev", previousPT.class)}
            type="button"
            title="Previous page"
            aria-label="Previous page"
            disabled={this.disabled || this.page === 1}
            onClick={() => this.changePage(this.page - 1)}
          >
            {this.icon("previous")}
          </button>

          {this.showPageLinks && (
            <div
              {...pagesPT.attrs}
              part={classNames("pages", pagesPT.part)}
              class={classNames("any-paginator-pages", pagesPT.class)}
            >
              {this.pageItems().map((page) => {
                const pagePT = this.section("page", { page, active: page === this.page });
                const currentPT = this.section("current", { page });
                const active = page === this.page;
                return (
                  <button
                    {...pagePT.attrs}
                    {...(active ? currentPT.attrs : {})}
                    part={classNames(
                      "page",
                      pagePT.part,
                      active ? "current" : undefined,
                      active ? currentPT.part : undefined
                    )}
                    class={classNames(
                      "any-paginator-page",
                      pagePT.class,
                      active && "any-paginator-page-active",
                      active ? currentPT.class : undefined
                    )}
                    type="button"
                    aria-label={`Page ${page}`}
                    aria-current={active ? "page" : undefined}
                    disabled={this.disabled}
                    onClick={() => this.changePage(page)}
                  >
                    {page}
                  </button>
                );
              })}
            </div>
          )}

          <button
            {...nextPT.attrs}
            part={classNames("next", nextPT.part)}
            class={classNames("any-paginator-next", nextPT.class)}
            type="button"
            title="Next page"
            aria-label="Next page"
            disabled={this.disabled || this.page === this.pageCount}
            onClick={() => this.changePage(this.page + 1)}
          >
            {this.icon("next")}
          </button>

          <button
            {...lastPT.attrs}
            part={classNames("last", lastPT.part)}
            class={classNames("any-paginator-last", lastPT.class)}
            type="button"
            title="Last page"
            aria-label="Last page"
            disabled={this.disabled || this.page === this.pageCount}
            onClick={() => this.changePage(this.pageCount)}
          >
            {this.icon("last")}
          </button>

          {this.showRowsPerPage && (
            <label
              {...rowsPT.attrs}
              part={classNames("rowsPerPage", rowsPT.part)}
              class={classNames("any-paginator-rows", rowsPT.class)}
            >
              <span class="any-paginator-rows-label">Rows per page</span>
              <select
                {...rowsDropdownPT.attrs}
                part={classNames("rowsPerPageDropdown", rowsDropdownPT.part)}
                class={classNames(
                  "any-paginator-rows-select",
                  rowsDropdownPT.class
                )}
                aria-label="Rows per page"
                disabled={this.disabled}
                onChange={(event) =>
                  this.changeRows(
                    Number((event.currentTarget as HTMLSelectElement).value)
                  )
                }
              >
                {this.rowsOptions().map((value) => (
                  <option key={value} value={value} selected={value === this.rows}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          )}

          {this.showCurrentPageReport && (
            <span
              {...reportPT.attrs}
              part={classNames("report", reportPT.part)}
              class={classNames("any-paginator-report", reportPT.class)}
              aria-live="polite"
            >
              {this.report()}
            </span>
          )}
        </div>
      </Host>
    );
  }
}
