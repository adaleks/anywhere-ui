import {
  Component,
  Element,
  Host,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";

interface PtSection {
  name: string;
  description: string;
  /** Drawn only by the mobile view of the mock (behind the Desktop/Mobile switch). */
  mobile?: boolean;
}

type PtDevice = "desktop" | "mobile";

/**
 * Generic live Pass Through demo: component preview + section list with
 * part highlighting.
 */
@Component({
  tag: "app-pt-demo",
  styleUrl: "app-pt-demo.scss",
  shadow: false,
  scoped: false,
})
export class AppPtDemo {
  @Element() element: HTMLElement;

  @Prop() tag!: string;
  @Prop() sections: PtSection[] = [];
  @Prop() demo: {
    html?: string;
    selector?: string;
    props?: Record<string, any>;
    setup?: (target: HTMLElement) => void;
  } = null;

  /** Desktop or mobile view of the anatomy mock; shown when a section is mobile-only. */
  @State() device: PtDevice = "desktop";

  activeSection: string = "";
  private previewHost!: HTMLElement;
  private target: HTMLElement | null = null;
  private highlighted: HTMLElement | null = null;
  private stage!: HTMLElement;
  private highlightBox!: HTMLElement;
  private previousOpacity = "";
  private renderedTag: string = "";
  private setupDoneFor: string = "";

  componentWillLoad() {
    this.device = this.defaultDevice();
  }

  componentDidLoad() {
    this.renderPreview();
    this.runDemoSetup();
  }

  componentDidUpdate() {
    if (this.tag !== this.renderedTag) {
      this.renderPreview();
      this.runDemoSetup();
    }
  }

  @Watch("tag")
  @Watch("sections")
  tagChanged() {
    this.device = this.defaultDevice();
    this.renderPreview();
  }

  private get hasMobileSections() {
    return (this.sections || []).some((section) => section.mobile);
  }

  /** Desktop first; mobile when every section belongs to the mobile presentation. */
  private defaultDevice(): PtDevice {
    const sections = this.sections || [];
    return sections.length && sections.every((section) => section.mobile) ? "mobile" : "desktop";
  }

  private setDevice(device: PtDevice) {
    if (device === this.device) return;
    this.device = device;
    this.renderPreview();
  }

  @Watch("demo")
  demoChanged() {
    this.renderPreview();
  }

  private renderPreview() {
    if (!this.previewHost || !this.tag) {
      return;
    }
    this.clearHighlight();
    this.renderedTag = this.tag;

    if (["any-dialog", "any-drawer", "any-toast", "any-confirm-dialog", "any-popover", "any-tooltip", "any-dropdown", "any-multiselect", "any-listbox", "any-accordion", "any-tab-view", "any-autocomplete", "any-date-picker", "any-contextmenu", "any-button", "any-input-text", "any-password", "any-input-textarea", "any-input-number", "any-checkbox", "any-radio-button", "any-input-switch", "any-skeleton", "any-ripple-effect", "any-virtual-scroller", "any-progress-bar", "any-tree", "any-tree-table", "any-data-table", "any-menu", "any-menubar", "any-breadcrumb", "any-radio-group", "any-badge", "any-paginator", "any-select-button", "any-toggle-button", "any-slider", "any-tag", "any-chip", "any-message", "any-progress-spinner", "any-avatar", "any-avatar-group", "any-divider", "any-card", "any-panel", "any-fieldset", "any-toolbar", "any-splitter", "any-input-mask", "any-input-otp", "any-rating", "any-overlay"].includes(this.tag)) {
      this.previewHost.innerHTML =
        this.hasMobileSections && this.device === "mobile"
          ? this.mobileMockMarkup(this.tag)
          : this.mockMarkup(this.tag);
      this.target = this.previewHost.querySelector(".pt-mock") as HTMLElement;
      return;
    }

    this.previewHost.innerHTML =
      this.demo?.html || `<${this.tag}></${this.tag}>`;
    const selector = this.demo?.selector || this.tag;
    this.target = this.previewHost.querySelector(selector) as HTMLElement;

    if (this.target) {
      // Some components set height: 100%; keep the preview compact.
      this.target.style.height = "auto";
    }

    if (this.target && this.demo?.props) {
      Object.assign(this.target, this.demo.props);
    }
    this.demo?.setup?.(this.target);
  }

  private runDemoSetup() {
    if (!this.previewHost || !this.tag || this.setupDoneFor === this.tag) {
      return;
    }
    const target = this.previewHost.querySelector(
      this.demo?.selector || this.tag
    ) as HTMLElement;
    if (!target) return;
    this.setupDoneFor = this.tag;
    this.demo?.setup?.(target);
  }

  /**
   * Mobile view of the anatomy: a phone screen with the component's bottom
   * sheet, marking the shared sheet sections (MOBILE_SHEET_SECTIONS).
   */
  private mobileMockMarkup(tag: string) {
    if (tag === "any-dialog" || tag === "any-confirm-dialog" || tag === "any-drawer") {
      return this.mobileDialogMockMarkup(tag);
    }
    if (tag === "any-multiselect") {
      return this.mobileMultiselectMockMarkup();
    }
    if (tag === "any-popover") {
      return this.mobilePopoverMockMarkup();
    }
    if (tag === "any-autocomplete") {
      return this.mobileAutocompleteMockMarkup();
    }
    if (tag === "any-date-picker") {
      return this.mobileDatePickerMockMarkup();
    }
    if (tag === "any-menu" || tag === "any-menubar") {
      return this.mobileMenuMockMarkup(tag === "any-menubar");
    }
    if (tag === "any-contextmenu") {
      return this.mobileContextMenuMockMarkup();
    }
    if (tag === "any-breadcrumb") {
      return this.mobileBreadcrumbMockMarkup();
    }
    if (tag === "any-paginator") {
      return this.mobilePaginatorMockMarkup();
    }
    if (tag === "any-data-table") {
      return this.mobileDataTableMockMarkup();
    }
    const title = tag === "any-overlay" ? "Choose a city" : "Select an option";
    const options = tag === "any-overlay"
      ? ["Belgrade", "Novi Sad", "Nis", "Kragujevac"]
      : ["React", "Vue", "Angular", "Svelte"];
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen">
          <div class="pt-mock-phone__page" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">${title}${
              tag === "any-overlay" ? "" : '<span class="pt-mock-sheet__close" aria-hidden="true">×</span>'
            }</div>
            <div class="pt-mock-sheet__content" data-pt-section="sheetContent">
              ${options
                .map(
                  (option, index) =>
                    `<div class="pt-mock-select__option${index === 0 ? " pt-mock-select__option--active" : ""}">${option}${index === 0 ? " <span>✓</span>" : ""}</div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>`;
  }

  /**
   * Mobile view of a date picker: the calendar in a bottom sheet with touch-sized
   * days and Today, Clear and Done pinned in the sheet footer.
   */
  private mobileDatePickerMockMarkup() {
    const weekdays = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    const days = Array.from({ length: 21 }, (_, index) => index + 9);
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen">
          <div class="pt-mock-phone__page" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">Choose a date<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content pt-mock-sheet__calendar" data-pt-section="sheetContent">
              <div class="pt-mock-sheet__calendar-title"><span>‹</span>June 2024<span>›</span></div>
              <div class="pt-mock-sheet__calendar-grid">
                ${weekdays.map((day) => `<span class="pt-mock-sheet__calendar-weekday">${day}</span>`).join("")}
                ${days
                  .map(
                    (day) =>
                      `<span class="pt-mock-sheet__calendar-day${day === 10 ? " pt-mock-sheet__calendar-day--selected" : ""}">${day}</span>`
                  )
                  .join("")}
              </div>
            </div>
            <div class="pt-mock-sheet__footer pt-mock-sheet__footer--calendar" data-pt-section="sheetFooter">
              <span class="pt-mock-sheet__action">Today</span>
              <span class="pt-mock-sheet__action">Clear</span>
              <span class="pt-mock-sheet__action pt-mock-sheet__action--primary" data-pt-section="doneButton">Done</span>
            </div>
          </div>
        </div>
      </div>`;
  }

  /**
   * Mobile view of an autocomplete with multiple selection: a full-screen
   * search with the search input at the top, the chosen chips under it, the
   * matching suggestions below and Done in the footer.
   */
  private mobileAutocompleteMockMarkup() {
    const suggestions = ["Serbia", "Slovakia", "Slovenia", "Spain"];
    const chosen = ["Serbia", "Slovenia"];
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen">
          <div class="pt-mock-sheet pt-mock-sheet--fullscreen" data-pt-section="sheet">
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">Choose countries<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content" data-pt-section="sheetContent">
              <div class="pt-mock-sheet__filter pt-mock-sheet__search pt-mock-sheet__search--chips">
                <span class="pt-mock-input" data-pt-section="search">S</span>
                <div class="pt-mock-autocomplete__chips pt-mock-autocomplete__chips--search" data-pt-section="searchChips">
                  <span class="pt-mock-autocomplete__chip">Serbia <span aria-hidden="true">×</span></span>
                  <span class="pt-mock-autocomplete__chip">Slovenia <span aria-hidden="true">×</span></span>
                </div>
              </div>
              ${suggestions
                .map((option) => {
                  const active = chosen.includes(option);
                  return `<div class="pt-mock-select__option${active ? " pt-mock-select__option--active" : ""}">${option}${active ? " <span>✓</span>" : ""}</div>`;
                })
                .join("")}
            </div>
            <div class="pt-mock-sheet__footer" data-pt-section="sheetFooter"><span class="pt-mock-sheet__action pt-mock-sheet__action--primary pt-mock-sheet__action--block">Done</span></div>
          </div>
        </div>
      </div>`;
  }

  /** Mobile view of a popover: its content in a bottom sheet titled by `header`. */
  private mobilePopoverMockMarkup() {
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen">
          <div class="pt-mock-phone__page" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">Share<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content pt-mock-sheet__content--text" data-pt-section="sheetContent">
              <span class="pt-mock-input">https://example.com/report</span>
              <p>Anyone with the link can view the report.</p>
            </div>
          </div>
        </div>
      </div>`;
  }

  /**
   * Mobile view of a menu: an opened submenu replaces the list in place with a
   * back item (drill-down). A menubar collapses behind its menu button and shows
   * the same list in a bottom sheet.
   */
  private mobileMenuMockMarkup(menubar: boolean) {
    const list = `
      <div class="pt-mock-mobile-menu">
        <div class="pt-mock-mobile-menu__item pt-mock-mobile-menu__back" data-pt-section="back"><span aria-hidden="true">‹</span> ${menubar ? "File" : "Open recent"}</div>
        ${(menubar ? ["New", "Open…", "Save"] : ["Project A", "Project B", "Project C"])
          .map((label) => `<div class="pt-mock-mobile-menu__item">${label}</div>`)
          .join("")}
      </div>`;
    if (!menubar) {
      return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen pt-mock-phone__screen--top">
          <div class="pt-mock-phone__bar"><strong>Files</strong></div>
          ${list}
        </div>
      </div>`;
    }
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen">
          <div class="pt-mock-phone__bar">
            <strong>Editor</strong>
            <span class="pt-mock-phone__menu-button" data-pt-section="menuButton" aria-hidden="true">☰</span>
          </div>
          <div class="pt-mock-phone__page pt-mock-phone__page--below-bar" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">Menu<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content" data-pt-section="sheetContent">${list}</div>
          </div>
        </div>
      </div>`;
  }

  /**
   * Mobile view of a context menu: a long press on a list row opens its actions
   * in a bottom sheet titled by `header`.
   */
  private mobileContextMenuMockMarkup() {
    const files = ["Budget 2026.xlsx", "Roadmap.pdf", "Team notes.md"];
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen pt-mock-phone__screen--top">
          <div class="pt-mock-phone__bar"><strong>Files</strong></div>
          <div class="pt-mock-mobile-menu" aria-hidden="true">
            ${files
              .map(
                (file, index) =>
                  `<div class="pt-mock-mobile-menu__item${index === 1 ? " pt-mock-mobile-menu__item--pressed" : ""}">${file}</div>`
              )
              .join("")}
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">File actions<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content" data-pt-section="sheetContent">
              <div class="pt-mock-mobile-menu">
                ${["Open", "Share ›", "Rename", "Delete"]
                  .map((label) => `<div class="pt-mock-mobile-menu__item">${label}</div>`)
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  /**
   * Mobile view of a breadcrumb: one line with the first item, the overflow
   * button and the current page; the button lists the middle items in a sheet.
   */
  private mobileBreadcrumbMockMarkup() {
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen pt-mock-phone__screen--top">
          <div class="pt-mock-phone__bar"><strong>Shop</strong></div>
          <div class="pt-mock-breadcrumb pt-mock-breadcrumb--mobile" aria-hidden="true">
            <ol class="pt-mock-breadcrumb__list">
              <li class="pt-mock-breadcrumb__item">
                <span class="pt-mock-breadcrumb__link">Home</span>
                <span class="pt-mock-breadcrumb__separator">/</span>
              </li>
              <li class="pt-mock-breadcrumb__item">
                <span class="pt-mock-breadcrumb__overflow" data-pt-section="overflow">…</span>
                <span class="pt-mock-breadcrumb__separator">/</span>
              </li>
              <li class="pt-mock-breadcrumb__item pt-mock-breadcrumb__item--current">
                <span class="pt-mock-breadcrumb__link">ThinkPad X1 Carbon Gen 13</span>
              </li>
            </ol>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">More pages<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content" data-pt-section="sheetContent">
              <div class="pt-mock-mobile-menu">
                ${["Electronics", "Computers", "Laptops"]
                  .map((label) => `<div class="pt-mock-mobile-menu__item">${label}</div>`)
                  .join("")}
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  /**
   * Mobile view of a data table (stack layout): the Sort and Filter buttons,
   * the select-all bar, then every row as a card whose controls share the first
   * line and whose values carry their column label; a column's filter is open
   * in the sheet.
   */
  private mobileDataTableMockMarkup() {
    const line = (label: string, value: string) =>
      `<div class="pt-mock-datatable-card__line"><span class="pt-mock-datatable-card__label">${label}</span>` +
      `<span class="pt-mock-datatable-card__value">${value}</span></div>`;
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen pt-mock-phone__screen--top">
          <div class="pt-mock-phone__bar"><strong>Files</strong></div>
          <div class="pt-mock-datatable pt-mock-datatable--mobile" data-pt-section="root">
            <div class="pt-mock-datatable-mobile-toolbar">
              <span class="pt-mock-datatable-mobile-toolbar__button" data-pt-section="sortButton">Sort: Name ↑</span>
              <span class="pt-mock-datatable-mobile-toolbar__button" data-pt-section="filterButton">Filter (1)</span>
            </div>
            <div class="pt-mock-datatable-stack-header" data-pt-section="stackHeader">
              <span class="pt-mock-datatable__selection">−</span> Select all
            </div>
            <div class="pt-mock-datatable__container" data-pt-section="container">
              <div class="pt-mock-datatable__body" data-pt-section="body">
                <div class="pt-mock-datatable-card pt-mock-datatable-card--selected" data-pt-section="row">
                  <div class="pt-mock-datatable-card__controls">
                    <span class="pt-mock-datatable__selection" data-pt-section="selection">✓</span>
                    <span class="pt-mock-datatable__toggler" data-pt-section="rowToggler">›</span>
                    <span class="pt-mock-datatable__row-editor" data-pt-section="rowEditorInit">✎</span>
                  </div>
                  <div class="pt-mock-datatable-card__line" data-pt-section="cell">
                    <span class="pt-mock-datatable-card__label" data-pt-section="cellLabel">Name</span>
                    <span class="pt-mock-datatable-card__value">Report.pdf</span>
                  </div>
                  ${line("Status", "Ready")}${line("Size", "2 MB")}
                </div>
                <div class="pt-mock-datatable-card">
                  <div class="pt-mock-datatable-card__controls">
                    <span class="pt-mock-datatable__selection"></span>
                    <span class="pt-mock-datatable__toggler">›</span>
                    <span class="pt-mock-datatable__row-editor">✎</span>
                  </div>
                  ${line("Name", "Invoice.pdf")}${line("Status", "Pending")}${line("Size", "1 MB")}
                </div>
              </div>
            </div>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">Filter Size<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content pt-mock-datatable-sheet" data-pt-section="sheetContent">
              <span class="pt-mock-input">Greater than ▾</span>
              <span class="pt-mock-input">1 MB</span>
            </div>
            <div class="pt-mock-sheet__footer pt-mock-sheet__footer--split" data-pt-section="sheetFooter"><span class="pt-mock-sheet__action">Clear</span><span class="pt-mock-sheet__action pt-mock-sheet__action--primary">Apply</span></div>
          </div>
        </div>
      </div>`;
  }

  /**
   * Mobile view of a paginator: a list on a phone with the compact bar below it
   * (previous, the page status, next; rows per page and the report) and the
   * rows-per-page sheet open.
   */
  private mobilePaginatorMockMarkup() {
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen pt-mock-phone__screen--top">
          <div class="pt-mock-phone__bar"><strong>Orders</strong></div>
          <div class="pt-mock-mobile-menu" aria-hidden="true">
            ${["#1042 · Shipped", "#1041 · Paid", "#1040 · Shipped"]
              .map((label) => `<div class="pt-mock-mobile-menu__item">${label}</div>`)
              .join("")}
          </div>
          <div class="pt-mock-paginator pt-mock-paginator--mobile" data-pt-section="root">
            <div class="pt-mock-paginator__container" data-pt-section="container">
              <div class="pt-mock-paginator__bar">
                <span class="pt-mock-paginator__button" data-pt-section="previous">‹</span>
                <span class="pt-mock-paginator__status" data-pt-section="pageStatus">Page 2 of 12</span>
                <span class="pt-mock-paginator__button" data-pt-section="next">›</span>
              </div>
              <div class="pt-mock-paginator__meta">
                <span class="pt-mock-paginator__rows" data-pt-section="rowsPerPage">
                  <span class="pt-mock-paginator__dropdown" data-pt-section="rowsPerPageDropdown">Rows per page <strong>10</strong> ▾</span>
                </span>
                <span class="pt-mock-paginator__report" data-pt-section="report">11 to 20 of 120</span>
              </div>
            </div>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">Rows per page<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content" data-pt-section="sheetContent">
              ${[10, 25, 50]
                .map(
                  (value, index) =>
                    `<div class="pt-mock-select__option${index === 0 ? " pt-mock-select__option--active" : ""}">${value}${index === 0 ? " <span>✓</span>" : ""}</div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </div>`;
  }

  /** Mobile view of a multiselect: filter and select all, checkbox rows and a Done footer. */
  private mobileMultiselectMockMarkup() {
    const options = [
      ["React", true],
      ["Vue", true],
      ["Angular", false],
      ["Svelte", false],
    ];
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen">
          <div class="pt-mock-phone__page" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">Select frameworks<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content" data-pt-section="sheetContent">
              <div class="pt-mock-sheet__filter"><span class="pt-mock-select__check"></span><span class="pt-mock-input">Filter…</span></div>
              ${options
                .map(
                  ([option, checked]) =>
                    `<div class="pt-mock-select__option"><span class="pt-mock-select__check">${checked ? "✓" : ""}</span> ${option}</div>`
                )
                .join("")}
            </div>
            <div class="pt-mock-sheet__footer" data-pt-section="sheetFooter"><span class="pt-mock-sheet__action pt-mock-sheet__action--primary pt-mock-sheet__action--block">Done</span></div>
          </div>
        </div>
      </div>`;
  }

  /**
   * Mobile view of a dialog, or of a bottom drawer: a bottom sheet with content
   * and a pinned footer.
   */
  private mobileDialogMockMarkup(tag: string) {
    const confirm = tag === "any-confirm-dialog";
    const drawer = tag === "any-drawer";
    const title = confirm ? "Delete file?" : drawer ? "Filters" : "Edit profile";
    const content = confirm
      ? "<p>This cannot be undone.</p>"
      : drawer
        ? '<div class="pt-mock-select__option"><span class="pt-mock-select__check">✓</span> In stock</div><div class="pt-mock-select__option"><span class="pt-mock-select__check"></span> On sale</div>'
        : '<span class="pt-mock-input">Ana</span><p>Shown on your public profile.</p>';
    const actions = confirm
      ? '<span class="pt-mock-sheet__action">Cancel</span><span class="pt-mock-sheet__action pt-mock-sheet__action--danger">Delete</span>'
      : drawer
        ? '<span class="pt-mock-sheet__action">Reset</span><span class="pt-mock-sheet__action pt-mock-sheet__action--primary">Apply</span>'
        : '<span class="pt-mock-sheet__action">Cancel</span><span class="pt-mock-sheet__action pt-mock-sheet__action--primary">Save</span>';
    return `
      <div class="pt-mock pt-mock-phone">
        <div class="pt-mock-phone__screen">
          <div class="pt-mock-phone__page" aria-hidden="true">
            <span></span><span></span><span></span>
          </div>
          <div class="pt-mock-sheet__backdrop" data-pt-section="backdrop"></div>
          <div class="pt-mock-sheet" data-pt-section="sheet">
            <div class="pt-mock-sheet__handle" data-pt-section="sheetHandle"><span></span></div>
            <div class="pt-mock-sheet__header" data-pt-section="sheetHeader">${title}<span class="pt-mock-sheet__close" aria-hidden="true">×</span></div>
            <div class="pt-mock-sheet__content pt-mock-sheet__content--text" data-pt-section="sheetContent">${content}</div>
            <div class="pt-mock-sheet__footer${confirm ? " pt-mock-sheet__footer--split" : ""}" data-pt-section="sheetFooter">${actions}</div>
          </div>
        </div>
      </div>`;
  }

  private mockMarkup(tag: string) {
    if (tag === "any-overlay") {
      return `
        <div class="pt-mock pt-mock-select">
          <div class="pt-mock-select__control">
            <span class="pt-mock-select__label">Belgrade</span>
            <span class="pt-mock-select__trigger">▾</span>
          </div>
          <div class="pt-mock-select__panel">
            <div class="pt-mock-select__option pt-mock-select__option--active">Belgrade <span>✓</span></div>
            <div class="pt-mock-select__option">Novi Sad</div>
            <div class="pt-mock-select__option">Nis</div>
          </div>
          <span class="pt-mock-helper">Desktop: anchored panel. Switch to Mobile for the sheet.</span>
        </div>`;
    }
    if (tag === "any-confirm-dialog") {
      return `
        <div class="pt-mock pt-mock-dialog" data-pt-section="root">
          <div class="pt-mock__mask" data-pt-section="mask"></div>
          <div class="pt-mock__wrapper">
            <div class="pt-mock__panel" data-pt-section="dialog">
              <div class="pt-mock__header" data-pt-section="header">
                <strong>Delete workspace</strong>
                <button type="button">×</button>
              </div>
              <div class="pt-mock__content">
                <p>This permanently deletes the workspace and all files.</p>
              </div>
              <div class="pt-mock__footer" data-pt-section="actions">
                <span class="pt-mock__button" data-pt-section="reject">Keep</span>
                <span class="pt-mock__button pt-mock__button--primary" data-pt-section="accept">Delete</span>
              </div>
            </div>
          </div>
        </div>`;
    }
    if (tag === "any-popover" || tag === "any-tooltip") {
      const tooltip = tag === "any-tooltip";
      return `
        <div class="pt-mock pt-mock-popover" data-pt-section="root">
          ${tooltip ? "" : '<span class="pt-mock__button" data-pt-section="trigger">Hover me</span>'}
          <div class="pt-mock__panel" data-pt-section="panel">
            <div class="pt-mock__content" data-pt-section="content">
              <strong>${tooltip ? "Tooltip title" : "Popover content"}</strong>
              <p>${tooltip ? "Short helper text." : "Build any panel from this content slot."}</p>
            </div>
            ${tooltip ? "" : '<span class="pt-mock__arrow" data-pt-section="arrow"></span>'}
          </div>
        </div>`;
    }
    if (tag === "any-toast") {
      return `
        <div class="pt-mock pt-mock-toast" data-pt-section="root">
          <div class="pt-mock__stack" data-pt-section="container">
            <div class="pt-mock__toast" data-pt-section="message">
              <span class="pt-mock__toast-icon" data-pt-section="icon"></span>
              <div data-pt-section="content">
                <strong data-pt-section="summary">Saved</strong>
                <p data-pt-section="detail">Your changes were saved.</p>
              </div>
              <button type="button" data-pt-section="closeButton">×</button>
            </div>
          </div>
        </div>`;
    }
    if (tag === "any-contextmenu") {
      return `
        <div class="pt-mock pt-mock-contextmenu" data-pt-section="root">
          <div class="pt-mock-contextmenu__panel" data-pt-section="panel">
            <div class="pt-mock-contextmenu__item">Copy</div>
            <div class="pt-mock-contextmenu__item">Paste</div>
            <div class="pt-mock-contextmenu__item">Delete</div>
          </div>
        </div>`;
    }
    if (tag === "any-autocomplete") {
      return `
        <div class="pt-mock pt-mock-autocomplete" data-pt-section="root">
          <span class="pt-mock-field-label" data-pt-section="label">Frameworks</span>
          <div class="pt-mock-autocomplete__input pt-mock-autocomplete__container" data-pt-section="container">
            <span class="pt-mock-field-slot" data-pt-section="fieldStart" aria-hidden="true">⌕</span>
            <span class="pt-mock-autocomplete__chip" data-pt-section="chip">React <span aria-hidden="true">×</span></span>
            <span class="pt-mock-autocomplete__chip">Svelte <span aria-hidden="true">×</span></span>
            <span class="pt-mock-autocomplete__query" data-pt-section="input">Vu</span>
            <span class="pt-mock-field-slot" data-pt-section="fieldEnd" aria-hidden="true">ⓘ</span>
            <span class="pt-mock-autocomplete__dropdown" data-pt-section="dropdownButton" aria-hidden="true">▾</span>
          </div>
          <div class="pt-mock-autocomplete__panel" data-pt-section="panel">
            <div class="pt-mock-autocomplete__item pt-mock-autocomplete__item--chosen">React <span>✓</span></div>
            <div class="pt-mock-autocomplete__item">Vue</div>
            <div class="pt-mock-autocomplete__item">Angular</div>
            <div class="pt-mock-autocomplete__loading" data-pt-section="loading">Loading…</div>
            <div class="pt-mock-autocomplete__empty" data-pt-section="empty">No results</div>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-date-picker") {
      return `
        <div class="pt-mock pt-mock-datepicker" data-pt-section="root">
          <span class="pt-mock-field-label" data-pt-section="label">Departure</span>
          <div class="pt-mock-datepicker__input" data-pt-section="input"><span class="pt-mock-field-slot" data-pt-section="fieldStart" aria-hidden="true">⌕</span><span class="pt-mock-field-text">Jun 10, 2024</span><span class="pt-mock-field-slot" data-pt-section="fieldEnd" aria-hidden="true">ⓘ</span><span>▾</span></div>
          <div class="pt-mock-datepicker__panel" data-pt-section="panel">
            <div class="pt-mock-datepicker__presets" data-pt-section="presets">
              <button type="button" data-pt-section="presetButton">Last 7 days</button>
              <button type="button" data-pt-section="presetButton">This month</button>
            </div>
            <div class="pt-mock-datepicker__groups" data-pt-section="groups">
            <div class="pt-mock-datepicker__group" data-pt-section="group">
            <div class="pt-mock-datepicker__header" data-pt-section="header">
              <button type="button" class="pt-mock-datepicker__nav" data-pt-section="navButton">‹</button>
              <span class="pt-mock-datepicker__title" data-pt-section="title">June 2024</span>
              <button type="button" class="pt-mock-datepicker__nav" data-pt-section="navButton">›</button>
            </div>
            <div class="pt-mock-datepicker__table" data-pt-section="table">
              <span class="pt-mock-datepicker__weekday pt-mock-datepicker__week" data-pt-section="weekHeader">Wk</span>
              <span class="pt-mock-datepicker__weekday" data-pt-section="weekday">Mo</span>
              <span class="pt-mock-datepicker__weekday">Tu</span>
              <span class="pt-mock-datepicker__weekday">We</span>
              <span class="pt-mock-datepicker__weekday">Th</span>
              <span class="pt-mock-datepicker__weekday">Fr</span>
              <span class="pt-mock-datepicker__weekday">Sa</span>
              <span class="pt-mock-datepicker__weekday">Su</span>
              <span class="pt-mock-datepicker__week" data-pt-section="weekNumber">24</span>
              <span class="pt-mock-datepicker__day pt-mock-datepicker__day--selected" data-pt-section="daySelected">10</span>
              <span class="pt-mock-datepicker__day pt-mock-datepicker__day--range" data-pt-section="dayRange">11</span>
              <span class="pt-mock-datepicker__day pt-mock-datepicker__day--range">12</span>
              <span class="pt-mock-datepicker__day">13</span>
              <span class="pt-mock-datepicker__day" data-pt-section="day">14</span>
              <span class="pt-mock-datepicker__day">15</span>
              <span class="pt-mock-datepicker__day">16</span>
              <span class="pt-mock-datepicker__week">25</span>
              <span class="pt-mock-datepicker__day">17</span>
              <span class="pt-mock-datepicker__day">18</span>
              <span class="pt-mock-datepicker__day">19</span>
              <span class="pt-mock-datepicker__day">20</span>
              <span class="pt-mock-datepicker__day">21</span>
              <span class="pt-mock-datepicker__day">22</span>
              <span class="pt-mock-datepicker__day">23</span>
            </div>
            </div>
            </div>
            <div class="pt-mock-datepicker__grid">
              <button type="button" data-pt-section="monthButton">June</button>
              <button type="button" data-pt-section="yearButton">2024</button>
            </div>
            <div class="pt-mock-datepicker__time" data-pt-section="time">
              <span>Time</span>
              <span class="pt-mock-datepicker__time-select" data-pt-section="timeSelect">09 <i aria-hidden="true"></i></span>
              <span>:</span>
              <span class="pt-mock-datepicker__time-select" data-pt-section="timeSelect">30 <i aria-hidden="true"></i></span>
            </div>
            <div class="pt-mock-datepicker__footer" data-pt-section="footer">
              <button type="button" data-pt-section="todayButton">Today</button>
              <button type="button" data-pt-section="clearButton">Clear</button>
            </div>
            <div class="pt-mock-datepicker__footer-content" data-pt-section="footerContent">Footer slot: deliveries arrive before noon.</div>
          </div>
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-message") {
      return `
        <div class="pt-mock pt-mock-message" data-pt-section="root">
          <span class="pt-mock-message__icon" data-pt-section="icon">!</span>
          <span class="pt-mock-message__content" data-pt-section="content">Your trial ends in 3 days.</span>
          <span class="pt-mock-message__close" data-pt-section="closeButton">×</span>
        </div>`;
    }
    if (tag === "any-tag") {
      return `
        <span class="pt-mock pt-mock-tag" data-pt-section="root">
          <span class="pt-mock-tag__icon" data-pt-section="icon">✓</span>
          <span data-pt-section="label">Paid</span>
        </span>`;
    }
    if (tag === "any-chip") {
      return `
        <div class="pt-mock pt-mock-chips">
          <span class="pt-mock-chip" data-pt-section="root">
            <span class="pt-mock-chip__image" data-pt-section="image">AL</span>
            <span data-pt-section="label">Ada Lovelace</span>
            <span class="pt-mock-chip__remove" data-pt-section="removeIcon">×</span>
          </span>
          <span class="pt-mock-chip">
            <span class="pt-mock-chip__icon" data-pt-section="icon">★</span>
            <span>Favorites</span>
          </span>
        </div>`;
    }
    if (tag === "any-select-button") {
      return `
        <div class="pt-mock pt-mock-selectbutton" data-pt-section="root">
          <div class="pt-mock-selectbutton__group">
            <span class="pt-mock-selectbutton__button">Day</span>
            <span class="pt-mock-selectbutton__button pt-mock-selectbutton__button--active" data-pt-section="button">Week</span>
            <span class="pt-mock-selectbutton__button">Month</span>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Pick a period</span>
        </div>`;
    }
    if (tag === "any-toggle-button") {
      return `
        <div class="pt-mock pt-mock-togglebutton" data-pt-section="root">
          <span class="pt-mock-togglebutton__button">
            <span class="pt-mock-togglebutton__icon" data-pt-section="icon">✓</span>
            <span data-pt-section="label">Subscribed</span>
          </span>
          <span class="pt-mock-helper" data-pt-section="helper">You can unsubscribe at any time</span>
        </div>`;
    }
    if (tag === "any-slider") {
      const ticks = Array.from(
        { length: 11 },
        (_, index) =>
          `<span class="pt-mock-slider__tick${index >= 2 && index <= 7 ? " pt-mock-slider__tick--active" : ""}" style="left: ${index * 10}%"${index === 5 ? ' data-pt-section="tick"' : ""}></span>`
      ).join("");
      return `
        <div class="pt-mock pt-mock-slider" data-pt-section="root">
          <div class="pt-mock-slider__track" data-pt-section="track">
            ${ticks}
            <span class="pt-mock-slider__range" data-pt-section="range"></span>
            <span class="pt-mock-slider__handle" style="left: 20%">
              <span class="pt-mock-slider__tooltip">20</span>
            </span>
            <span class="pt-mock-slider__handle" style="left: 70%" data-pt-section="handle">
              <span class="pt-mock-slider__tooltip" data-pt-section="tooltip">70</span>
            </span>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Drag either handle</span>
        </div>`;
    }
    if (tag === "any-radio-group") {
      return `
        <div class="pt-mock pt-mock-radiogroup" data-pt-section="root">
          <span class="pt-mock-radio">
            <span class="pt-mock-radio__box"><span class="pt-mock-radio__icon"></span></span>
            <span class="pt-mock-radio__label">One</span>
          </span>
          <span class="pt-mock-radio">
            <span class="pt-mock-radio__box pt-mock-radio__box--empty"></span>
            <span class="pt-mock-radio__label">Two</span>
          </span>
          <span class="pt-mock-helper" data-pt-section="helper">Pick one option</span>
        </div>`;
    }
    if (tag === "any-panel") {
      return `
        <div class="pt-mock pt-mock-panel" data-pt-section="root">
          <div class="pt-mock-panel__header" data-pt-section="header">
            <span class="pt-mock-panel__title" data-pt-section="title">Monthly report</span>
            <span class="pt-mock-panel__icons" data-pt-section="icons"><span class="pt-mock-panel__action">Export</span></span>
            <span class="pt-mock-panel__toggle" data-pt-section="toggleButton"><span class="pt-mock-panel__chevron" data-pt-section="toggleIcon"><svg viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg></span></span>
          </div>
          <div class="pt-mock-panel__content" data-pt-section="content">Orders grew by 12% compared with last month.</div>
          <div class="pt-mock-panel__footer" data-pt-section="footer">Updated today</div>
        </div>`;
    }
    if (tag === "any-toolbar") {
      return `
        <div class="pt-mock pt-mock-toolbar" data-pt-section="root">
          <div class="pt-mock-toolbar__group" data-pt-section="start">
            <span class="pt-mock-card__button">New</span>
            <span class="pt-mock-card__button pt-mock-card__button--outlined">Open</span>
          </div>
          <div class="pt-mock-toolbar__group pt-mock-toolbar__center" data-pt-section="center">Report</div>
          <div class="pt-mock-toolbar__group pt-mock-toolbar__end" data-pt-section="end">
            <span class="pt-mock-card__button">Share</span>
          </div>
        </div>`;
    }
    if (tag === "any-splitter") {
      return `
        <div class="pt-mock pt-mock-splitter" data-pt-section="root">
          <div class="pt-mock-splitter__panel pt-mock-splitter__panel--small" data-pt-section="panel">Folders</div>
          <div class="pt-mock-splitter__gutter" data-pt-section="gutter">
            <span class="pt-mock-splitter__handle" data-pt-section="gutterHandle"></span>
          </div>
          <div class="pt-mock-splitter__panel">Messages</div>
        </div>`;
    }
    if (tag === "any-fieldset") {
      return `
        <div class="pt-mock pt-mock-fieldset" data-pt-section="root">
          <span class="pt-mock-fieldset__legend" data-pt-section="legend">
            <span class="pt-mock-fieldset__toggle" data-pt-section="toggleButton">
              <span class="pt-mock-fieldset__chevron" data-pt-section="toggleIcon"><svg viewBox="0 0 16 16" width="1em" height="1em" aria-hidden="true"><path d="M3.5 6 8 10.5 12.5 6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
              <span class="pt-mock-fieldset__label" data-pt-section="legendLabel">Shipping address</span>
            </span>
          </span>
          <div class="pt-mock-fieldset__content" data-pt-section="content">
            <span class="pt-mock-fieldset__field-label">City</span>
            <span class="pt-mock-fieldset__input">Belgrade</span>
          </div>
        </div>`;
    }
    if (tag === "any-card") {
      return `
        <div class="pt-mock pt-mock-card" data-pt-section="root">
          <div class="pt-mock-card__header" data-pt-section="header">
            <img class="pt-mock-card__img" src="assets/images/product/bamboo-watch.jpg" alt="" />
          </div>
          <div class="pt-mock-card__body" data-pt-section="body">
            <div class="pt-mock-card__caption" data-pt-section="caption">
              <div class="pt-mock-card__title" data-pt-section="title">Bamboo Watch</div>
              <div class="pt-mock-card__subtitle" data-pt-section="subtitle">Accessories</div>
            </div>
            <div class="pt-mock-card__content" data-pt-section="content">A light watch with a bamboo case.</div>
            <div class="pt-mock-card__footer" data-pt-section="footer">
              <span class="pt-mock-card__button">Add to cart</span>
              <span class="pt-mock-card__button pt-mock-card__button--outlined">Save</span>
            </div>
          </div>
        </div>`;
    }
    if (tag === "any-divider") {
      return `
        <div class="pt-mock pt-mock-divider" data-pt-section="root">
          <span class="pt-mock-divider__line" data-pt-section="line"></span>
          <span class="pt-mock-divider__content" data-pt-section="content">Or continue with</span>
          <span class="pt-mock-divider__line"></span>
        </div>`;
    }
    if (tag === "any-avatar") {
      // the root, image and badge on one avatar; a label and an icon avatar show the other content
      return `
        <div class="pt-mock pt-mock-avatar">
          <span class="pt-mock-avatar__item pt-mock-avatar__item--circle" data-pt-section="root">
            <img class="pt-mock-avatar__img" data-pt-section="image" src="assets/images/avatar/person-1.svg" alt="" />
            <span class="pt-mock-avatar__badge" data-pt-section="badge"><span class="pt-mock-avatar__badge-value">4</span></span>
          </span>
          <span class="pt-mock-avatar__item"><span class="pt-mock-avatar__label" data-pt-section="label">MN</span></span>
          <span class="pt-mock-avatar__item pt-mock-avatar__item--circle"><span class="pt-mock-avatar__icon" data-pt-section="icon"><svg viewBox="0 0 448 512" aria-hidden="true"><path fill="currentColor" d="M224 256a128 128 0 1 0 0-256 128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3 0 498.7 13.3 512 29.7 512h388.6c16.4 0 29.7-13.3 29.7-29.7 0-98.5-79.8-178.3-178.3-178.3z"/></svg></span></span>
        </div>`;
    }
    if (tag === "any-avatar-group") {
      return `
        <div class="pt-mock pt-mock-avatargroup" data-pt-section="root">
          <span class="pt-mock-avatar__item pt-mock-avatar__item--circle"><img class="pt-mock-avatar__img" src="assets/images/avatar/person-1.svg" alt="" /></span>
          <span class="pt-mock-avatar__item pt-mock-avatar__item--circle"><img class="pt-mock-avatar__img" src="assets/images/avatar/person-2.svg" alt="" /></span>
          <span class="pt-mock-avatar__item pt-mock-avatar__item--circle"><span class="pt-mock-avatar__label">SI</span></span>
          <span class="pt-mock-avatar__item pt-mock-avatar__item--circle" data-pt-section="overflow"><span class="pt-mock-avatar__label">+2</span></span>
        </div>`;
    }
    if (tag === "any-badge") {
      return `<span class="pt-mock pt-mock-badge" data-pt-section="root"><span class="pt-mock-badge__value" data-pt-section="badge">3</span></span>`;
    }
    if (tag === "any-paginator") {
      return `
        <div class="pt-mock pt-mock-paginator" data-pt-section="root">
          <div class="pt-mock-paginator__container" data-pt-section="container">
            <span class="pt-mock-paginator__button" data-pt-section="first">«</span>
            <span class="pt-mock-paginator__button" data-pt-section="previous">‹</span>
            <span class="pt-mock-paginator__pages" data-pt-section="pages">
              <span class="pt-mock-paginator__button" data-pt-section="page">1</span>
              <span class="pt-mock-paginator__button pt-mock-paginator__button--active" data-pt-section="current">2</span>
              <span class="pt-mock-paginator__button">3</span>
            </span>
            <span class="pt-mock-paginator__button" data-pt-section="next">›</span>
            <span class="pt-mock-paginator__button" data-pt-section="last">»</span>
            <span class="pt-mock-paginator__rows" data-pt-section="rowsPerPage">
              <span class="pt-mock-paginator__dropdown" data-pt-section="rowsPerPageDropdown">10 ▾</span>
            </span>
            <span class="pt-mock-paginator__report" data-pt-section="report">11 – 20 of 42</span>
          </div>
        </div>`;
    }
    if (tag === "any-button") {
      return `
        <div class="pt-mock pt-mock-button" data-pt-section="root">
          <span class="pt-mock-button__content" data-pt-section="content">
            <span class="pt-mock-button__icon" data-pt-section="icon">★</span>
            <span data-pt-section="label">Save changes</span>
            <span class="pt-mock-button__loading" data-pt-section="loadingIcon">◌</span>
            <span class="pt-mock-button__badge" data-pt-section="badge">3</span>
          </span>
        </div>`;
    }
    if (tag === "any-ripple-effect") {
      return `
        <div class="pt-mock pt-mock-ripple" data-pt-section="root">
          <span class="pt-ripple-host pt-mock-ripple__host">Click me</span>
          <span class="pt-mock-ripple__ink" data-pt-section="ink"></span>
        </div>`;
    }
    if (tag === "any-skeleton") {
      return `
        <div class="pt-mock pt-mock-skeleton" data-pt-section="root">
          <div class="pt-mock-skeleton__shape" data-pt-section="shape"></div>
        </div>`;
    }
    if (tag === "any-input-switch") {
      return `
        <div class="pt-mock pt-mock-switch" data-pt-section="root">
          <span class="pt-mock-switch__control">
            <input class="pt-mock-switch__native" type="checkbox" data-pt-section="input" checked />
            <span class="pt-mock-switch__slider" data-pt-section="slider">
              <span class="pt-mock-switch__knob"></span>
            </span>
          </span>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-input-number") {
      return `
        <div class="pt-mock pt-mock-number" data-pt-section="root">
          <span class="pt-mock-field-label" data-pt-section="label">Weight</span>
          <div class="pt-mock-number__field pt-mock-number__field--slots"><span class="pt-mock-field-slot" data-pt-section="fieldStart" aria-hidden="true">⌕</span><span>42</span><span class="pt-mock-field-slot" data-pt-section="fieldEnd" aria-hidden="true">ⓘ</span></div>
          <div class="pt-mock-number__buttons" data-pt-section="buttonGroup">
            <button type="button" class="pt-mock-number__button" data-pt-section="upButton">▲</button>
            <button type="button" class="pt-mock-number__button" data-pt-section="downButton">▼</button>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-checkbox") {
      return `
        <div class="pt-mock pt-mock-check" data-pt-section="root">
          <input class="pt-mock-check__native" type="checkbox" data-pt-section="input" checked />
          <span class="pt-mock-check__box" data-pt-section="box">
            <span class="pt-mock-check__icon" data-pt-section="icon">✓</span>
          </span>
          <span class="pt-mock-check__label" data-pt-section="label">Accept terms</span>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-radio-button") {
      return `
        <div class="pt-mock pt-mock-radio" data-pt-section="root">
          <input class="pt-mock-radio__native" type="radio" data-pt-section="input" checked />
          <span class="pt-mock-radio__box" data-pt-section="box">
            <span class="pt-mock-radio__icon" data-pt-section="icon"></span>
          </span>
          <span class="pt-mock-radio__label" data-pt-section="label">Option one</span>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-input-textarea") {
      return `
        <div class="pt-mock pt-mock-textarea" data-pt-section="root">
          <div class="pt-mock-textarea__wrapper" data-pt-section="wrapper">
            <span class="pt-mock-textarea__label" data-pt-section="label">Description</span>
            <textarea class="pt-mock-textarea__field" data-pt-section="textarea" rows="4" readonly>A short project description.</textarea>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-rating") {
      const star = `<svg viewBox="0 0 24 24" width="1em" height="1em"><path d="M12 2.5l2.94 5.96 6.58.96-4.76 4.64 1.12 6.55L12 17.52l-5.88 3.09 1.12-6.55L2.48 9.42l6.58-.96L12 2.5z" /></svg>`;
      const stars = [1, 2, 3, 4, 5]
        .map(
          (value) =>
            `<span class="pt-mock-rating__star${value <= 3 ? " pt-mock-rating__star--on" : ""}" ${value === 1 ? 'data-pt-section="star"' : ""}><span class="pt-mock-rating__icon" ${value === 1 ? 'data-pt-section="icon"' : ""}>${star}</span></span>`,
        )
        .join("");
      return `
        <div class="pt-mock pt-mock-rating" data-pt-section="root">
          <div class="pt-mock-rating__stars">${stars}</div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-input-otp") {
      const cells = ["2", "4", "6", "8", "", ""]
        .map((char, index) => `<input class="pt-mock-otp__cell" ${index === 0 ? 'data-pt-section="cell"' : ""} value="${char}" readonly />`)
        .join("");
      return `
        <div class="pt-mock pt-mock-otp" data-pt-section="root">
          <div class="pt-mock-otp__cells">${cells}</div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-input-mask") {
      return `
        <div class="pt-mock pt-mock-input" data-pt-section="root">
          <span class="pt-mock-field-label" data-pt-section="label">Phone</span>
          <div class="pt-mock-input__control">
            <span class="pt-mock-field-slot" data-pt-section="fieldStart" aria-hidden="true">⌕</span>
            <input class="pt-mock-input__field" data-pt-section="input" value="(555) 123-4567" readonly />
            <span class="pt-mock-field-slot" data-pt-section="fieldEnd" aria-hidden="true">ⓘ</span>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-password") {
      return `
        <div class="pt-mock pt-mock-input pt-mock-password" data-pt-section="root">
          <span class="pt-mock-field-label" data-pt-section="label">Password</span>
          <div class="pt-mock-input__control">
            <span class="pt-mock-field-slot" data-pt-section="fieldStart" aria-hidden="true">⌕</span>
            <input class="pt-mock-input__field" data-pt-section="input" type="password" value="Abc123" readonly />
            <span class="pt-mock-field-slot" data-pt-section="fieldEnd" aria-hidden="true">ⓘ</span>
            <span class="pt-mock-password__toggle" data-pt-section="toggle" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg></span>
          </div>
          <div class="pt-mock-password__panel" data-pt-section="panel">
            <div class="pt-mock-password__meter" data-pt-section="meter">
              <div class="pt-mock-password__meter-label" data-pt-section="meterLabel"></div>
            </div>
            <div class="pt-mock-password__info" data-pt-section="info">Medium</div>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-input-text") {
      return `
        <div class="pt-mock pt-mock-input" data-pt-section="root">
          <div class="pt-mock-input__wrapper" data-pt-section="wrapper">
            <span class="pt-mock-input__label" data-pt-section="label">Email address</span>
            <div class="pt-mock-input__control">
              <span class="pt-mock-input__icon" data-pt-section="iconLeft">@</span>
              <span class="pt-mock-input__box">
              <span class="pt-mock-field-slot" data-pt-section="fieldStart" aria-hidden="true">⌕</span>
              <input class="pt-mock-input__field" data-pt-section="input" value="hello@example.com" readonly />
              <span class="pt-mock-field-slot" data-pt-section="fieldEnd" aria-hidden="true">ⓘ</span>
              </span>
              <span class="pt-mock-input__icon" data-pt-section="iconRight">✓</span>
            </div>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-virtual-scroller") {
      return `
        <div class="pt-mock pt-mock-scroller" data-pt-section="root">
          <div class="pt-mock-scroller__header" data-pt-section="header">Header</div>
          <div class="pt-mock-scroller__scroller" data-pt-section="scroller">
            <div class="pt-mock-scroller__content" data-pt-section="content">
              ${Array.from({ length: 6 }, (_, index) => `<div class="pt-mock-scroller__row">Row ${index + 1}</div>`).join("")}
            </div>
          </div>
          <div class="pt-mock-scroller__footer" data-pt-section="footer">Footer</div>
        </div>`;
    }
    if (tag === "any-progress-bar") {
      return `
        <div class="pt-mock pt-mock-progress" data-pt-section="root">
          <span class="pt-mock-progress__label" data-pt-section="label">Uploading files</span>
          <div class="pt-mock-progress__track" data-pt-section="track">
            <div class="pt-mock-progress__value" data-pt-section="value"></div>
          </div>
        </div>`;
    }
    if (tag === "any-progress-spinner") {
      return `
        <div class="pt-mock pt-mock-spinner" data-pt-section="root">
          <svg class="pt-mock-spinner__svg" data-pt-section="svg" viewBox="0 0 48 48" aria-hidden="true">
            <circle class="pt-mock-spinner__track" data-pt-section="track" cx="24" cy="24" r="20" fill="none" stroke-width="5"></circle>
            <circle class="pt-mock-spinner__circle" data-pt-section="circle" cx="24" cy="24" r="20" fill="none" stroke-width="5" stroke-linecap="round" stroke-dasharray="70 150"></circle>
          </svg>
        </div>`;
    }
    if (tag === "any-breadcrumb") {
      return `
        <div class="pt-mock pt-mock-breadcrumb" data-pt-section="root">
          <ol class="pt-mock-breadcrumb__list" data-pt-section="list">
            <li class="pt-mock-breadcrumb__item" data-pt-section="item">
              <span class="pt-mock-breadcrumb__link" data-pt-section="link">
                <span class="pt-mock-breadcrumb__icon" data-pt-section="icon">⌂</span>
                <span data-pt-section="label">Home</span>
              </span>
              <span class="pt-mock-breadcrumb__separator" data-pt-section="separator">/</span>
            </li>
            <li class="pt-mock-breadcrumb__item">
              <span class="pt-mock-breadcrumb__link">
                <span>Components</span>
              </span>
              <span class="pt-mock-breadcrumb__separator">/</span>
            </li>
            <li class="pt-mock-breadcrumb__item"><span class="pt-mock-breadcrumb__link">Breadcrumb</span></li>
          </ol>
        </div>`;
    }
    if (tag === "any-tree-table") {
      return `
        <div class="pt-mock pt-mock-treetable" data-pt-section="root">
          <div class="pt-mock-treetable__container" data-pt-section="container">
            <div class="pt-mock-treetable__table" data-pt-section="table">
              <div class="pt-mock-treetable__header" data-pt-section="header">
                <div class="pt-mock-treetable__row pt-mock-treetable__row--head">
                  <div class="pt-mock-treetable__cell" data-pt-section="headerCell">
                    <span class="pt-mock-treetable__sort" data-pt-section="sortButton">Name <span class="pt-mock-treetable__sort-icon" data-pt-section="sortIcon">↕</span></span>
                  </div>
                  <div class="pt-mock-treetable__cell pt-mock-treetable__cell--right">Size (KB)</div>
                </div>
                <div class="pt-mock-treetable__row pt-mock-treetable__row--filter">
                  <div class="pt-mock-treetable__cell"><span class="pt-mock-treetable__filter" data-pt-section="filter">Search names</span></div>
                  <div class="pt-mock-treetable__cell"></div>
                </div>
              </div>
              <div class="pt-mock-treetable__body" data-pt-section="body">
                <div class="pt-mock-treetable__row" data-pt-section="row">
                  <div class="pt-mock-treetable__cell" data-pt-section="cell">
                    <span class="pt-mock-treetable__toggler" data-pt-section="rowToggler">⌄</span>
                    <span class="pt-mock-treetable__checkbox pt-mock-treetable__checkbox--partial" data-pt-section="rowCheckbox">–</span>
                    src
                  </div>
                  <div class="pt-mock-treetable__cell pt-mock-treetable__cell--right">16</div>
                </div>
                <div class="pt-mock-treetable__row pt-mock-treetable__row--selected">
                  <div class="pt-mock-treetable__cell pt-mock-treetable__cell--child">
                    <span class="pt-mock-treetable__spacer"></span>
                    <span class="pt-mock-treetable__checkbox pt-mock-treetable__checkbox--checked">✓</span>
                    main.ts
                  </div>
                  <div class="pt-mock-treetable__cell pt-mock-treetable__cell--right">2</div>
                </div>
                <div class="pt-mock-treetable__row">
                  <div class="pt-mock-treetable__cell pt-mock-treetable__cell--child">
                    <span class="pt-mock-treetable__spacer"></span>
                    <span class="pt-mock-treetable__checkbox"></span>
                    router.ts
                  </div>
                  <div class="pt-mock-treetable__cell pt-mock-treetable__cell--right">5</div>
                </div>
                <div class="pt-mock-treetable__empty" data-pt-section="empty">No records found.</div>
              </div>
            </div>
            <div class="pt-mock-treetable__loading" data-pt-section="loading"><span class="pt-mock-treetable__spinner"></span> Loading</div>
          </div>
        </div>`;
    }
    if (tag === "any-tree") {
      return `
        <div class="pt-mock pt-mock-tree" data-pt-section="root">
          <div class="pt-mock-tree__tree" data-pt-section="tree">
            <div class="pt-mock-tree__node" data-pt-section="node">
              <div class="pt-mock-tree__content" data-pt-section="nodeContent">
                <button class="pt-mock-tree__toggle" type="button" data-pt-section="toggle">▾</button>
                <span class="pt-mock-tree__checkbox" data-pt-section="checkbox">✓</span>
                <span data-pt-section="label">Documents</span>
              </div>
              <div class="pt-mock-tree__group" data-pt-section="group">
                <div class="pt-mock-tree__node">
                  <div class="pt-mock-tree__content">
                    <button class="pt-mock-tree__toggle" type="button">▸</button>
                    <span class="pt-mock-tree__checkbox"></span>
                    <span>Reports</span>
                  </div>
                </div>
              </div>
            </div>
            <div class="pt-mock-tree__loading" data-pt-section="loading">Loading nodes…</div>
          </div>
        </div>`;
    }
    if (tag === "any-data-table") {
      return `
        <div class="pt-mock pt-mock-datatable" data-pt-section="root">
          <div class="pt-mock-datatable__toolbar" data-pt-section="toolbar">
            <span class="pt-mock-datatable__filter" data-pt-section="columnChooserButton">Columns (2/2) ▾</span>
          </div>
          <div class="pt-mock-datatable__chips" data-pt-section="filterChips">
            <span class="pt-mock-datatable__chip" data-pt-section="filterChip">Status: = Ready ×</span>
            <span class="pt-mock-datatable__chip">Size: 1 – 5 ×</span>
            <span class="pt-mock-datatable__filter-actions">Clear all</span>
          </div>
          <div class="pt-mock-datatable__container" data-pt-section="container">
            <div class="pt-mock-datatable__table" data-pt-section="table">
              <div class="pt-mock-datatable__header-group" data-pt-section="headerGroup">File details</div>
              <div class="pt-mock-datatable__header" data-pt-section="header">
                <div class="pt-mock-datatable__cell" data-pt-section="headerCell">
                  <span class="pt-mock-datatable__selection" data-pt-section="selectAll">☐</span>
                  <span data-pt-section="headerContent">Name <span class="pt-mock-datatable__sort-badge" data-pt-section="sortBadge">1</span> <span data-pt-section="sortIcon">↕</span></span>
                  <span class="pt-mock-datatable__filter" data-pt-section="filter">Filter</span>
                  <span class="pt-mock-datatable__resizer" data-pt-section="columnResizer"></span>
                </div>
                <div class="pt-mock-datatable__cell">
                  <span data-pt-section="headerContent">Status</span>
                  <span class="pt-mock-datatable__filter-button" data-pt-section="filterMenuButton">⏷</span>
                </div>
              </div>
              <div class="pt-mock-datatable__body" data-pt-section="body">
                <div class="pt-mock-datatable__group" data-pt-section="rowGroupHeader">
                  <span class="pt-mock-datatable__toggler">⌄</span> Documents
                  <span class="pt-mock-datatable__sort-badge">2</span>
                </div>
                <div class="pt-mock-datatable__row" data-pt-section="row">
                  <div class="pt-mock-datatable__cell" data-pt-section="cell">
                    <span class="pt-mock-datatable__handle" data-pt-section="rowReorderHandle">⠿</span>
                    <span class="pt-mock-datatable__toggler" data-pt-section="rowToggler">⌄</span>
                    <span class="pt-mock-datatable__selection" data-pt-section="selection">☑</span> Report.pdf
                  </div>
                  <div class="pt-mock-datatable__cell">
                    Ready
                    <span class="pt-mock-datatable__row-editor" data-pt-section="rowEditorInit">✎</span>
                  </div>
                </div>
                <div class="pt-mock-datatable__expansion" data-pt-section="rowExpansion">
                  2 pages · signed by Ada
                </div>
                <div class="pt-mock-datatable__row">
                  <div class="pt-mock-datatable__cell">
                    <span class="pt-mock-datatable__handle">⠿</span>
                    <span class="pt-mock-datatable__toggler">›</span>
                    <span class="pt-mock-datatable__selection">☐</span> Invoice.pdf
                  </div>
                  <div class="pt-mock-datatable__cell pt-mock-datatable__cell--editing">
                    <span class="pt-mock-datatable__editor" data-pt-section="editor">Pending ▾</span>
                    <span class="pt-mock-datatable__row-editor" data-pt-section="rowEditorSave">✓</span>
                    <span class="pt-mock-datatable__row-editor" data-pt-section="rowEditorCancel">✕</span>
                  </div>
                </div>
                <div class="pt-mock-datatable__group-footer" data-pt-section="rowGroupFooter">
                  2 documents
                </div>
                <div class="pt-mock-datatable__state pt-mock-datatable__skeleton" data-pt-section="loading"><span></span><span></span></div>
                <div class="pt-mock-datatable__state" data-pt-section="empty">No records found</div>
              </div>
              <div class="pt-mock-datatable__header pt-mock-datatable__foot" data-pt-section="footer">
                <div class="pt-mock-datatable__cell" data-pt-section="footerCell">Count 2</div>
                <div class="pt-mock-datatable__cell">—</div>
              </div>
            </div>
          </div>
          <div class="pt-mock-datatable__paginator" data-pt-section="paginator">‹ 1 2 3 ›</div>
          <div class="pt-mock-datatable__filter-menu" data-pt-section="filterMenu">
            <span class="pt-mock-datatable__filter">Status · Equals ▾</span>
            <span class="pt-mock-datatable__filter">Ready</span>
            <span class="pt-mock-datatable__filter-actions">Clear · Apply</span>
          </div>
          <div class="pt-mock-datatable__filter-menu" data-pt-section="columnChooser">
            <span>☑ Name</span>
            <span>☐ Status</span>
            <span class="pt-mock-datatable__filter-actions">Show all</span>
          </div>
        </div>`;
    }
    if (tag === "any-menu" || tag === "any-menubar") {
      const menubar = tag === "any-menubar";
      return `
        <div class="pt-mock ${menubar ? "pt-mock-menubar" : "pt-mock-menu"}" data-pt-section="root">
          <div class="pt-mock-menu__list" data-pt-section="list">
            <div class="pt-mock-menu__item" data-pt-section="item">
              <span class="pt-mock-menu__link" data-pt-section="itemLink">
                <span class="pt-mock-menu__icon" data-pt-section="icon">★</span>
                <span data-pt-section="label">New file</span>
              </span>
            </div>
            <div class="pt-mock-menu__separator" data-pt-section="separator"></div>
            <div class="pt-mock-menu__item">
              <span class="pt-mock-menu__link">
                <span class="pt-mock-menu__icon">≡</span>
                <span>Open recent</span>
                <span class="pt-mock-menu__arrow">▸</span>
              </span>
              <div class="pt-mock-menu__submenu" data-pt-section="submenu">
                <div class="pt-mock-menu__link">Project A</div>
                <div class="pt-mock-menu__link">Project B</div>
              </div>
            </div>
          </div>
        </div>`;
    }
    if (tag === "any-dropdown") {
      return `
        <div class="pt-mock pt-mock-select" data-pt-section="root">
          <span class="pt-mock-field-label" data-pt-section="fieldLabel">Framework</span>
          <div class="pt-mock-select__control">
            <span class="pt-mock-field-slot" data-pt-section="fieldStart" aria-hidden="true">⌕</span>
            <span class="pt-mock-select__label" data-pt-section="label">React</span>
            <span class="pt-mock-field-slot" data-pt-section="fieldEnd" aria-hidden="true">ⓘ</span>
            <span class="pt-mock-select__trigger" data-pt-section="trigger">▾</span>
          </div>
          <div class="pt-mock-select__panel" data-pt-section="panel">
            <div class="pt-mock-select__header">Filter options</div>
            <div class="pt-mock-select__option pt-mock-select__option--active">React <span>✓</span></div>
            <div class="pt-mock-select__option">Vue</div>
            <div class="pt-mock-select__option">Angular</div>
            <div class="pt-mock-select__option">Svelte</div>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-multiselect") {
      return `
        <div class="pt-mock pt-mock-select" data-pt-section="root">
          <span class="pt-mock-field-label" data-pt-section="fieldLabel">Framework</span>
          <div class="pt-mock-select__control">
            <span class="pt-mock-field-slot" data-pt-section="fieldStart" aria-hidden="true">⌕</span>
            <span class="pt-mock-select__label" data-pt-section="label">
              <span class="pt-mock-select__chip">React</span>
              <span class="pt-mock-select__chip">Vue</span>
            </span>
            <span class="pt-mock-field-slot" data-pt-section="fieldEnd" aria-hidden="true">ⓘ</span>
            <span class="pt-mock-select__trigger" data-pt-section="trigger">▾</span>
          </div>
          <div class="pt-mock-select__panel" data-pt-section="panel">
            <div class="pt-mock-select__header">Select frameworks</div>
            <div class="pt-mock-select__option"><span class="pt-mock-select__check">✓</span> React</div>
            <div class="pt-mock-select__option"><span class="pt-mock-select__check">✓</span> Vue</div>
            <div class="pt-mock-select__option"><span class="pt-mock-select__check"></span> Angular</div>
            <div class="pt-mock-select__option"><span class="pt-mock-select__check"></span> Svelte</div>
          </div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-listbox") {
      return `
        <div class="pt-mock pt-mock-listbox" data-pt-section="root">
          <div class="pt-mock-listbox__header" data-pt-section="header">
            <span class="pt-mock-listbox__filter">Filter…</span>
            <span class="pt-mock-listbox__all">☑ Select all</span>
          </div>
          <div class="pt-mock-listbox__list" data-pt-section="list">
            <div class="pt-mock-listbox__group" data-pt-section="group">Frameworks</div>
            <div class="pt-mock-listbox__item pt-mock-listbox__item--active" data-pt-section="item">React</div>
            <div class="pt-mock-listbox__item">Vue</div>
            <div class="pt-mock-listbox__item">Angular</div>
          </div>
          <div class="pt-mock-listbox__empty" data-pt-section="empty">No results found</div>
          <span class="pt-mock-helper pt-mock-listbox__helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-accordion") {
      return `
        <div class="pt-mock pt-mock-accordion" data-pt-section="root">
          <div class="pt-mock-accordion__panel" data-pt-section="panel">
            <div class="pt-mock-accordion__header" data-pt-section="header">
              <span class="pt-mock-accordion__title" data-pt-section="title">First panel</span>
              <span class="pt-mock-accordion__icon" data-pt-section="toggleIcon">−</span>
            </div>
            <div class="pt-mock-accordion__content" data-pt-section="content">
              The content of the expanded panel is visible here.
            </div>
          </div>
          <div class="pt-mock-accordion__panel">
            <div class="pt-mock-accordion__header">
              <span class="pt-mock-accordion__title">Second panel</span>
              <span class="pt-mock-accordion__icon">+</span>
            </div>
          </div>
        </div>`;
    }
    if (tag === "any-tab-view") {
      return `
        <div class="pt-mock pt-mock-tabview" data-pt-section="root">
          <div class="pt-mock-tabview__nav" data-pt-section="nav">
            <div class="pt-mock-tabview__tab pt-mock-tabview__tab--active" data-pt-section="tab">
              <span class="pt-mock-tabview__link" data-pt-section="navLink">
                <span data-pt-section="title">Overview</span>
              </span>
            </div>
            <div class="pt-mock-tabview__tab">
              <span class="pt-mock-tabview__link"><span>Details</span></span>
            </div>
          </div>
          <div class="pt-mock-tabview__panel" data-pt-section="panel">
            The selected tab panel content.
          </div>
        </div>`;
    }
    const drawer = tag === "any-drawer";
    return `
      <div class="pt-mock ${drawer ? "pt-mock-drawer" : "pt-mock-dialog"}" data-pt-section="root">
        <div class="pt-mock__mask" data-pt-section="mask"></div>
        ${drawer ? "" : '<div class="pt-mock__wrapper" data-pt-section="wrapper">'}
        <div class="pt-mock__panel" data-pt-section="panel">
          <div class="pt-mock__header" data-pt-section="header">
            <strong data-pt-section="title">${drawer ? "Filters" : "Settings"}</strong>
            <button type="button" data-pt-section="closeButton">×</button>
          </div>
          <div class="pt-mock__content" data-pt-section="content">
            <span class="pt-mock__line"></span>
            <span class="pt-mock__line pt-mock__line--short"></span>
          </div>
          <div class="pt-mock__footer" data-pt-section="footer">
            <span class="pt-mock__button">Cancel</span>
            <span class="pt-mock__button pt-mock__button--primary">Save</span>
          </div>
        </div>
        ${drawer ? "" : "</div>"}
      </div>`;
  }

  private setActive(section: string) {
    const mobile = !!(this.sections || []).find((item) => item.name === section)?.mobile;
    if (this.hasMobileSections) this.setDevice(mobile ? "mobile" : "desktop");
    this.clearHighlight();
    this.activeSection = section;
    this.syncActiveClasses(section);
    this.highlightSection(section);
  }

  private syncActiveClasses(section: string) {
    this.element
      .querySelectorAll(".pt-demo__section")
      .forEach((el) =>
        el.classList.toggle(
          "pt-demo__section--active",
          el.getAttribute("data-section") === section
        )
      );
  }

  private findPart(root: ParentNode | null | undefined, section: string): HTMLElement | null {
    if (!root) return null;
    const base = (this.tag || "").replace(/^any-/, "");
    const selectors = [
      `[data-pt-section="${section}"]`,
      `[part~="${section}"]`,
      `.any-${section}`,
      `.any-${base}-${section}`,
      ...(section === "toggleIcon" ? [".any-accordion-icon", ".any-tree-toggle"] : []),
    ].join(",");
    if (root instanceof HTMLElement && root.matches(selectors)) {
      return root;
    }
    const direct = root.querySelector(selectors) as HTMLElement | null;
    if (direct) return direct;
    for (const element of Array.from(root.querySelectorAll("*"))) {
      if (element.shadowRoot) {
        const nested = this.findPart(element.shadowRoot, section);
        if (nested) return nested;
      }
    }
    return null;
  }

  private highlightSection(section: string) {
    if (!this.previewHost) {
      return;
    }

    const part =
      this.findPart(this.previewHost, section) ??
      (this.previewHost.querySelector(this.demo?.selector || this.tag) as HTMLElement | null);

    if (!part || part === this.highlighted) {
      return;
    }

    this.highlighted = part;
    this.previousOpacity = part.style.opacity;
    if (getComputedStyle(part).opacity === "0") {
      part.style.opacity = "1";
    }
    part.setAttribute("data-pt-highlight", section);
    this.positionHighlight();
  }

  /**
   * Draws the highlight as a box over the stage instead of an outline on the
   * part, so overflow: hidden ancestors (mock panels, accordions, dialogs)
   * cannot clip it and sibling layers cannot cover it.
   */
  private positionHighlight() {
    const box = this.highlightBox;
    if (!box || !this.stage) return;
    const part = this.highlighted;
    const rect = part ? this.visibleRect(part) : null;
    if (!rect || (!rect.width && !rect.height)) {
      box.hidden = true;
      return;
    }
    const stage = this.stage.getBoundingClientRect();
    const gap = 3;
    const min = 8;
    const width = Math.max(rect.width + gap * 2, min);
    const height = Math.max(rect.height + gap * 2, min);
    const left = rect.left + rect.width / 2 - width / 2 - stage.left;
    const top = rect.top + rect.height / 2 - height / 2 - stage.top;
    // Keep the box inside the stage so its border is never cut off.
    const clampedLeft = Math.max(0, Math.min(left, stage.width - width));
    const clampedTop = Math.max(0, Math.min(top, stage.height - height));
    box.style.left = `${clampedLeft}px`;
    box.style.top = `${clampedTop}px`;
    box.style.width = `${Math.min(width, stage.width)}px`;
    box.style.height = `${Math.min(height, stage.height)}px`;
    box.hidden = false;
  }

  /** The part's rectangle cut to the scrolling/clipping ancestors that hide its overflow. */
  private visibleRect(part: HTMLElement) {
    const r = part.getBoundingClientRect();
    let left = r.left;
    let top = r.top;
    let right = r.right;
    let bottom = r.bottom;
    let node: Node | null = part.parentNode;
    while (node && node !== this.stage) {
      if (node instanceof ShadowRoot) {
        node = node.host;
        continue;
      }
      if (node instanceof HTMLElement) {
        const style = getComputedStyle(node);
        if (/(auto|scroll|hidden|clip)/.test(style.overflowX + style.overflowY)) {
          const clip = node.getBoundingClientRect();
          left = Math.max(left, clip.left);
          top = Math.max(top, clip.top);
          right = Math.min(right, clip.right);
          bottom = Math.min(bottom, clip.bottom);
        }
      }
      node = node.parentNode;
    }
    const width = Math.max(0, right - left);
    const height = Math.max(0, bottom - top);
    return { left, top, width, height };
  }

  private clearHighlight() {
    if (this.highlightBox) this.highlightBox.hidden = true;
    if (this.highlighted) {
      this.highlighted.style.opacity = this.previousOpacity;
      this.highlighted.removeAttribute("data-pt-highlight");
      this.highlighted = null;
    }
    this.activeSection = "";
    this.syncActiveClasses("");
  }

  private get code() {
    const component = (this.tag || "").replace(/^any-/, "");
    const section = this.sections?.[0]?.name || "root";
    return {
      javascript: `
const element = document.querySelector("${this.tag}");

element.pt = {
  ${section}: {
    style: { outline: "2px solid var(--primaryColor)" },
  },
};
`,
    };
  }

  render() {
    return (
      <Host>
        <div class="pt-demo">
          <div class="pt-demo__stage" ref={(el) => (this.stage = el)}>
            <div
              class="pt-demo__preview full-card"
              ref={(el) => (this.previewHost = el)}
              onScroll={() => this.positionHighlight()}
            ></div>
            <span
              class="pt-demo__highlight"
              ref={(el) => (this.highlightBox = el)}
              aria-hidden="true"
              hidden
            ></span>
          </div>
          <aside class="pt-demo__sections surface-card border-1 border-round p-3">
            {this.hasMobileSections && (
              <div class="pt-demo__devices" role="group" aria-label="Preview presentation">
                {(["desktop", "mobile"] as PtDevice[]).map((device) => (
                  <button
                    type="button"
                    data-pt-device={device}
                    class={{
                      "pt-demo__device": true,
                      "pt-demo__device--active": this.device === device,
                    }}
                    aria-pressed={this.device === device ? "true" : "false"}
                    onClick={() => this.setDevice(device)}
                  >
                    {device === "desktop" ? "Desktop" : "Mobile"}
                  </button>
                ))}
              </div>
            )}
            <div class="pt-demo__title">PT sections</div>
            {(this.sections || []).map((section) => (
              <button
                type="button"
                data-section={section.name}
                class={{
                  "pt-demo__section": true,
                  "pt-demo__section--active":
                    this.activeSection === section.name,
                }}
                onMouseEnter={() => this.setActive(section.name)}
                onMouseLeave={() => this.clearHighlight()}
                onFocus={() => this.setActive(section.name)}
                onBlur={() => this.clearHighlight()}
              >
                <span class="pt-demo__section-name">
                  {section.name}
                  {section.mobile && <span class="pt-demo__section-badge">mobile</span>}
                </span>
                <span class="pt-demo__section-hint">
                  {section.description}
                </span>
              </button>
            ))}
          </aside>
        </div>
        <app-code code={this.code} selector="pt-demo"></app-code>
      </Host>
    );
  }
}
