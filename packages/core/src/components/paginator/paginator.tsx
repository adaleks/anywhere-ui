import {
  AttrDeserialize,
  Component,
  Element,
  Event,
  EventEmitter,
  Fragment,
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
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { AnyPaginatorPassThroughOptions } from "./paginator-pt";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";

/** Sections of the mobile rows-per-page sheet, forwarded to `any-overlay`. */
const SHEET_SECTIONS = ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"];

type SectionPT = ReturnType<typeof splitPT>;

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

/**
 * Paginator splits a long list of records into pages.
 *
 * In mobile mode (`deviceMode`) it shows a compact bar: previous, the
 * "Page X of Y" status and next as touch-sized controls, with the
 * rows-per-page choice in a bottom sheet.
 *
 * @part root - The host element.
 * @part container - The controls container.
 * @part first - The first-page button (desktop).
 * @part previous - The previous-page button.
 * @part pages - The page-number list (desktop).
 * @part page - A page-number button (desktop).
 * @part current - The active page-number button (desktop).
 * @part next - The next-page button.
 * @part last - The last-page button (desktop).
 * @part rowsPerPage - The rows-per-page container.
 * @part rowsPerPageDropdown - The rows-per-page select; in mobile mode the button that opens its sheet.
 * @part report - The current-page report.
 * @part pageStatus - Mobile: the "Page X of Y" status between previous and next.
 */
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

  /** Reads `rowsPerPageOptions` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("rowsPerPageOptions")
  protected rowsPerPageOptionsFromAttribute(value: string) {
    return parseJsonAttribute(value, [10, 20, 50]);
  }

  /** Shows the rows-per-page selector. */
  @Prop() showRowsPerPage: boolean = true;

  /** Shows the numbered page buttons. */
  @Prop() showPageLinks: boolean = true;

  /** Maximum number of numbered page buttons to render. */
  @Prop() maxPageLinks: number = 5;

  /** Shows the "1 to 10 of 100" report. */
  @Prop() showCurrentPageReport: boolean = false;

  /** Report template. Supports {first}, {last}, {totalRecords}, {page} and {pageCount}. */
  @Prop() currentPageReportTemplate: string =
    "{first} to {last} of {totalRecords}";

  /** Disables all paginator controls. */
  @Prop() disabled: boolean = false;

  /**
   * Mobile: the status between the previous and next buttons. Supports
   * {page}, {pageCount}, {first}, {last} and {totalRecords}.
   */
  @Prop() pageStatusTemplate: string = "Page {page} of {pageCount}";

  /** Label of the rows-per-page choice; in mobile mode also the title of its sheet. */
  @Prop() rowsPerPageLabel: string = "Rows per page";

  /**
   * Desktop or mobile presentation: `mobile` shows previous, the page status
   * (`pageStatusTemplate`) and next as touch-sized controls and picks the rows
   * per page in a bottom sheet; `desktop` shows the page links and `auto`
   * follows the viewport and touch input. Inherits the closest ancestor's
   * `deviceMode` (a mobile DataTable), then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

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
  @Event() pageChange: EventEmitter<PaginatorPageChangeEvent>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** Mobile: whether the rows-per-page sheet is open. */
  @State() sheetVisible: boolean = false;

  private isUnstyled = false;

  private rowsButton?: HTMLButtonElement;

  private sheetListbox?: HTMLAnyListboxElement;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("disabled")
  disabledChanged() {
    if (this.disabled) this.sheetVisible = false;
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.sheetVisible = false;
    this.resolvedDeviceMode = mode;
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.clampPage();
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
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

  /** Fills {first}, {last}, {totalRecords}, {page} and {pageCount} in a template. */
  private fill(template: string): string {
    const total = Math.max(0, Number(this.totalRecords) || 0);
    const first = total === 0 ? 0 : this.first + 1;
    const last = Math.min(total, this.first + this.rows);
    return (template || "")
      .replace(/\{first\}/g, String(first))
      .replace(/\{last\}/g, String(last))
      .replace(/\{totalRecords\}/g, String(total))
      .replace(/\{pageCount\}/g, String(this.pageCount))
      .replace(/\{page\}/g, String(this.page));
  }

  private report(): string {
    return this.fill(this.currentPageReportTemplate);
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  private ptContext(state: Record<string, unknown> = {}) {
    return {
      props: this,
      state: { deviceMode: this.resolvedDeviceMode, sheetVisible: this.sheetVisible, ...state },
      instance: this,
    };
  }

  private section(name: string, state: Record<string, unknown> = {}) {
    return splitPT(
      getPT("paginator", name, this.pt, this.ptContext(state), config.get("pt", {}))
    );
  }

  /** Mobile: a rows-per-page value picked in the sheet. */
  private readonly onSheetValueChange = (event: CustomEvent<{ value: any }>) => {
    event.stopPropagation();
    if (event.detail?.value != null) this.changeRows(Number(event.detail.value));
    this.closeSheet();
  };

  /** Mobile: a tap on the current value closes the sheet too (no valueChange for it). */
  private readonly onSheetClick = (event: MouseEvent) => {
    const path = event.composedPath() as Element[];
    if (path.some((node) => node.classList?.contains("any-listbox-item"))) this.closeSheet();
  };

  private closeSheet() {
    if (!this.sheetVisible) return;
    this.sheetVisible = false;
    this.rowsButton?.focus();
  }

  /** The sheet asks to close (swipe, backdrop, Escape, close button). */
  private readonly onSheetDismiss = (event: CustomEvent) => {
    event.stopPropagation();
    this.closeSheet();
  };

  /** any-overlay's own events stay inside the paginator. */
  private readonly stopOverlayEvent = (event: Event) => event.stopPropagation();

  private readonly onSheetShow = (event: Event) => {
    event.stopPropagation();
    this.sheetListbox?.setFocus();
  };

  private renderMobileControls(
    previousPT: SectionPT,
    nextPT: SectionPT,
    rowsPT: SectionPT,
    rowsDropdownPT: SectionPT,
    reportPT: SectionPT
  ) {
    const statusPT = this.section("pageStatus");
    return (
      <Fragment>
        <div class="any-paginator-mobile-bar">
          <button
            {...previousPT.attrs}
            part={classNames("previous", previousPT.part)}
            class={classNames("any-paginator-prev", previousPT.class)}
            style={previousPT.style}
            type="button"
            aria-label="Previous page"
            disabled={this.disabled || this.page === 1}
            onClick={() => this.changePage(this.page - 1)}
          >
            {this.icon("previous")}
          </button>
          <span
            {...statusPT.attrs}
            part={classNames("pageStatus", statusPT.part)}
            class={classNames("any-paginator-status", statusPT.class)}
            style={statusPT.style}
            aria-live="polite"
          >
            {this.fill(this.pageStatusTemplate)}
          </span>
          <button
            {...nextPT.attrs}
            part={classNames("next", nextPT.part)}
            class={classNames("any-paginator-next", nextPT.class)}
            style={nextPT.style}
            type="button"
            aria-label="Next page"
            disabled={this.disabled || this.page === this.pageCount}
            onClick={() => this.changePage(this.page + 1)}
          >
            {this.icon("next")}
          </button>
        </div>
        {(this.showRowsPerPage || this.showCurrentPageReport) && (
          <div class="any-paginator-mobile-meta">
            {this.showRowsPerPage && (
              <div
                {...rowsPT.attrs}
                part={classNames("rowsPerPage", rowsPT.part)}
                class={classNames("any-paginator-rows", rowsPT.class)}
                style={rowsPT.style}
              >
                <button
                  {...rowsDropdownPT.attrs}
                  ref={(element) => (this.rowsButton = element)}
                  part={classNames("rowsPerPageDropdown", rowsDropdownPT.part)}
                  class={classNames("any-paginator-rows-button", rowsDropdownPT.class)}
                  style={rowsDropdownPT.style}
                  type="button"
                  aria-haspopup="dialog"
                  aria-expanded={`${this.sheetVisible}`}
                  aria-label={`${this.rowsPerPageLabel}: ${this.rows}`}
                  disabled={this.disabled}
                  onClick={() => (this.sheetVisible = true)}
                >
                  <span class="any-paginator-rows-label">{this.rowsPerPageLabel}</span>
                  <span class="any-paginator-rows-value">{this.rows}</span>
                  <svg
                    class="any-paginator-icon any-paginator-rows-chevron"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M6 9l6 6 6-6" />
                  </svg>
                </button>
              </div>
            )}
            {this.showCurrentPageReport && (
              <span
                {...reportPT.attrs}
                part={classNames("report", reportPT.part)}
                class={classNames("any-paginator-report", reportPT.class)}
                style={reportPT.style}
              >
                {this.report()}
              </span>
            )}
          </div>
        )}
      </Fragment>
    );
  }

  private renderSheet() {
    const globalPT = config.get("pt", {});
    const sheetPT = Object.fromEntries(
      SHEET_SECTIONS.map((section) => [
        section,
        getPT("paginator", section, this.pt, this.ptContext(), globalPT),
      ])
    );
    return (
      <any-overlay
        visible={this.sheetVisible}
        deviceMode="mobile"
        mobilePresentation="sheet"
        header={this.rowsPerPageLabel}
        showClose={true}
        unstyled={this.isUnstyled}
        pt={sheetPT}
        onAOnDismiss={this.onSheetDismiss}
        onAOnShowStart={this.stopOverlayEvent}
        onAOnHideStart={this.stopOverlayEvent}
        onAOnShow={this.onSheetShow}
        onAOnHide={this.stopOverlayEvent}
      >
        <any-listbox
          ref={(element) => (this.sheetListbox = element)}
          options={this.rowsOptions().map((value) => ({ label: String(value), value }))}
          value={this.rows}
          deviceMode="mobile"
          checkmark={true}
          scrollerHeight="none"
          ariaLabel={this.rowsPerPageLabel}
          unstyled={this.isUnstyled}
          onValueChange={this.onSheetValueChange}
          onClick={this.onSheetClick}
        />
      </any-overlay>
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
    const mobile = this.isMobile;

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
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...containerPT.attrs}
          part={classNames("container", containerPT.part)}
          class={classNames("any-paginator", containerPT.class)}
          role="navigation"
          aria-label="Pagination"
        >
          {mobile ? (
            this.renderMobileControls(previousPT, nextPT, rowsPT, rowsDropdownPT, reportPT)
          ) : (
            <Fragment>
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
            </Fragment>
          )}
        </div>
        {mobile && this.showRowsPerPage && this.renderSheet()}
      </Host>
    );
  }
}
