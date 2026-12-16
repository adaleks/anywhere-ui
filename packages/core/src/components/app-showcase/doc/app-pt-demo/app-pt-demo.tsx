import {
  Component,
  Element,
  Host,
  Prop,
  Watch,
  h,
} from "@stencil/core";

interface PtSection {
  name: string;
  description: string;
}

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

  activeSection: string = "";
  private previewHost!: HTMLElement;
  private target: HTMLElement | null = null;
  private highlighted: HTMLElement | null = null;
  private previousOutline = "";
  private previousOutlineOffset = "";
  private previousOpacity = "";
  private renderedTag: string = "";
  private setupDoneFor: string = "";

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
  tagChanged() {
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

    if (["any-dialog", "any-drawer", "any-toast", "any-confirm-dialog", "any-popover", "any-tooltip", "any-dropdown", "any-multiselect", "any-listbox", "any-accordion", "any-tab-view", "any-autocomplete", "any-date-picker", "any-contextmenu", "any-button", "any-input-text", "any-input-textarea", "any-input-number", "any-checkbox", "any-radio-button", "any-input-switch", "any-skeleton", "any-ripple-effect", "any-virtual-scroller", "any-progress-bar", "any-tree", "any-data-table", "any-menu", "any-menubar", "any-breadcrumb"].includes(this.tag)) {
      this.previewHost.innerHTML = this.mockMarkup(this.tag);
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

  private mockMarkup(tag: string) {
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
          <div class="pt-mock-autocomplete__input" data-pt-section="input">Search a framework</div>
          <div class="pt-mock-autocomplete__panel" data-pt-section="panel">
            <div class="pt-mock-autocomplete__item">React</div>
            <div class="pt-mock-autocomplete__item">Vue</div>
            <div class="pt-mock-autocomplete__item">Angular</div>
            <div class="pt-mock-autocomplete__loading" data-pt-section="loading">Loading…</div>
            <div class="pt-mock-autocomplete__empty" data-pt-section="empty">No results</div>
          </div>
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-date-picker") {
      return `
        <div class="pt-mock pt-mock-datepicker" data-pt-section="root">
          <div class="pt-mock-datepicker__input" data-pt-section="input">Jun 10, 2024 <span>▾</span></div>
          <div class="pt-mock-datepicker__panel" data-pt-section="panel">
            <div class="pt-mock-datepicker__presets" data-pt-section="presets">
              <button type="button" data-pt-section="presetButton">Last 7 days</button>
              <button type="button" data-pt-section="presetButton">This month</button>
            </div>
            <div class="pt-mock-datepicker__header" data-pt-section="header">
              <button type="button" class="pt-mock-datepicker__nav" data-pt-section="navButton">‹</button>
              <span class="pt-mock-datepicker__title" data-pt-section="title">June 2024</span>
              <button type="button" class="pt-mock-datepicker__nav" data-pt-section="navButton">›</button>
            </div>
            <div class="pt-mock-datepicker__table" data-pt-section="table">
              <span class="pt-mock-datepicker__weekday" data-pt-section="weekday">Mo</span>
              <span class="pt-mock-datepicker__weekday" data-pt-section="weekday">Tu</span>
              <span class="pt-mock-datepicker__weekday" data-pt-section="weekday">We</span>
              <span class="pt-mock-datepicker__weekday" data-pt-section="weekday">Th</span>
              <span class="pt-mock-datepicker__weekday" data-pt-section="weekday">Fr</span>
              <span class="pt-mock-datepicker__day pt-mock-datepicker__day--range" data-pt-section="day">9</span>
              <span class="pt-mock-datepicker__day pt-mock-datepicker__day--selected" data-pt-section="daySelected">10</span>
              <span class="pt-mock-datepicker__day pt-mock-datepicker__day--range" data-pt-section="dayRange">11</span>
              <span class="pt-mock-datepicker__day" data-pt-section="day">12</span>
              <span class="pt-mock-datepicker__day">13</span>
              <span class="pt-mock-datepicker__day">14</span>
              <span class="pt-mock-datepicker__day">15</span>
              <span class="pt-mock-datepicker__day">16</span>
              <span class="pt-mock-datepicker__day">17</span>
              <span class="pt-mock-datepicker__day">18</span>
              <span class="pt-mock-datepicker__day">19</span>
              <span class="pt-mock-datepicker__day">20</span>
              <span class="pt-mock-datepicker__day">21</span>
            </div>
            <div class="pt-mock-datepicker__grid">
              <button type="button" data-pt-section="monthButton">June</button>
              <button type="button" data-pt-section="yearButton">2024</button>
            </div>
            <div class="pt-mock-datepicker__time" data-pt-section="time">
              <span>Time</span>
              <select aria-label="Hour" data-pt-section="timeSelect"><option>09</option></select>
              <span>:</span>
              <select aria-label="Minute" data-pt-section="timeSelect"><option>30</option></select>
            </div>
            <div class="pt-mock-datepicker__footer" data-pt-section="footer">
              <button type="button" data-pt-section="todayButton">Today</button>
              <button type="button" data-pt-section="clearButton">Clear</button>
            </div>
          </div>
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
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
          <input class="pt-mock-switch__native" type="checkbox" data-pt-section="input" checked />
          <span class="pt-mock-switch__slider" data-pt-section="slider">
            <span class="pt-mock-switch__knob"></span>
          </span>
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-input-number") {
      return `
        <div class="pt-mock pt-mock-number" data-pt-section="root">
          <div class="pt-mock-number__field">42</div>
          <div class="pt-mock-number__buttons" data-pt-section="buttonGroup">
            <button type="button" class="pt-mock-number__button" data-pt-section="upButton">▲</button>
            <button type="button" class="pt-mock-number__button" data-pt-section="downButton">▼</button>
          </div>
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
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
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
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
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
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
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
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
              <input class="pt-mock-input__field" data-pt-section="input" value="hello@example.com" readonly />
              <span class="pt-mock-input__icon" data-pt-section="iconRight">✓</span>
            </div>
          </div>
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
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
          <div class="pt-mock-datatable__container" data-pt-section="container">
            <div class="pt-mock-datatable__table" data-pt-section="table">
              <div class="pt-mock-datatable__header" data-pt-section="header">
                <div class="pt-mock-datatable__cell" data-pt-section="headerCell">
                  <span class="pt-mock-datatable__selection" data-pt-section="selectAll">☐</span>
                  <span data-pt-section="headerContent">Name <span data-pt-section="sortIcon">↕</span></span>
                  <span class="pt-mock-datatable__filter" data-pt-section="filter">Filter</span>
                </div>
                <div class="pt-mock-datatable__cell">
                  <span data-pt-section="headerContent">Status</span>
                  <span class="pt-mock-datatable__filter-button" data-pt-section="filterMenuButton">⏷</span>
                </div>
              </div>
              <div class="pt-mock-datatable__body" data-pt-section="body">
                <div class="pt-mock-datatable__row" data-pt-section="row">
                  <div class="pt-mock-datatable__cell" data-pt-section="cell">
                    <span class="pt-mock-datatable__selection" data-pt-section="selection">☑</span> Report.pdf
                  </div>
                  <div class="pt-mock-datatable__cell">Ready</div>
                </div>
                <div class="pt-mock-datatable__row">
                  <div class="pt-mock-datatable__cell"><span class="pt-mock-datatable__selection">☐</span> Invoice.pdf</div>
                  <div class="pt-mock-datatable__cell">Pending</div>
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
          <div class="pt-mock-select__control">
            <span class="pt-mock-select__label" data-pt-section="label">React</span>
            <span class="pt-mock-select__trigger" data-pt-section="trigger">▾</span>
          </div>
          <div class="pt-mock-select__panel" data-pt-section="panel">
            <div class="pt-mock-select__header">Filter options</div>
            <div class="pt-mock-select__option pt-mock-select__option--active">React <span>✓</span></div>
            <div class="pt-mock-select__option">Vue</div>
            <div class="pt-mock-select__option">Angular</div>
            <div class="pt-mock-select__option">Svelte</div>
          </div>
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
          <span class="pt-mock-helper" data-pt-section="helper">Helper or error message</span>
        </div>`;
    }
    if (tag === "any-multiselect") {
      return `
        <div class="pt-mock pt-mock-select" data-pt-section="root">
          <div class="pt-mock-select__control">
            <span class="pt-mock-select__label" data-pt-section="label">
              <span class="pt-mock-select__chip">React</span>
              <span class="pt-mock-select__chip">Vue</span>
            </span>
            <span class="pt-mock-select__trigger" data-pt-section="trigger">▾</span>
          </div>
          <div class="pt-mock-select__panel" data-pt-section="panel">
            <div class="pt-mock-select__header">Select frameworks</div>
            <div class="pt-mock-select__option"><span class="pt-mock-select__check">✓</span> React</div>
            <div class="pt-mock-select__option"><span class="pt-mock-select__check">✓</span> Vue</div>
            <div class="pt-mock-select__option"><span class="pt-mock-select__check"></span> Angular</div>
            <div class="pt-mock-select__option"><span class="pt-mock-select__check"></span> Svelte</div>
          </div>
          <div class="pt-mock-datepicker__inline" data-pt-section="inline">Inline calendar</div>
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
    this.previousOutline = part.style.outline;
    this.previousOutlineOffset = part.style.outlineOffset;
    this.previousOpacity = part.style.opacity;
    if (getComputedStyle(part).opacity === "0") {
      part.style.opacity = "1";
    }
    part.setAttribute("data-pt-highlight", section);
    part.style.outline = "2px dashed var(--pt-highlight-color, #ff9800)";
    part.style.outlineOffset = "3px";
  }

  private clearHighlight() {
    if (this.highlighted) {
      this.highlighted.style.outline = this.previousOutline;
      this.highlighted.style.outlineOffset = this.previousOutlineOffset;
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
          <div class={`pt-demo__preview full-card `} ref={(el) => (this.previewHost = el)}></div>
          <aside class="pt-demo__sections surface-card border-1 border-round p-3">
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
                <span class="pt-demo__section-name">{section.name}</span>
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
