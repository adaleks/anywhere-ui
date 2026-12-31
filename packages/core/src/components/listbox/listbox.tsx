import {
  AttrDeserialize,
  AttachInternals,
  Component,
  Prop,
  h,
  Element,
  Event,
  EventEmitter,
  Watch,
  Host,
  State,
  Method,
  Fragment,
} from "@stencil/core";
import { config } from "../../global/config";
import { isEmpty, isEqual } from "../../utils/lang";
import { SelectChangeEventDetail } from "./listbox-interface";
import { watchForOptions } from "../../utils/watch-options";
import { findAndReplaceInnerHtml, get } from "../../utils/utils";
// import Clusterize from "clusterize.js";
import { setFormValue } from "../../utils/helpers";
import { ObjectUtils } from "../../utils/objectutils";
import { filterService } from "../../utils/filterService";
import Iconify from "@iconify/iconify";
import { loadIcons } from "../../utils/load-icons";
import { TranslationKeys } from "../../utils/translation-keys";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyListboxPassThroughOptions } from "./listbox-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { FalseAttributes } from "../../utils/false-attributes";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";

const parseValue = (value: any) => {
  if (value == null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    return value.join(",");
  }
  return value.toString();
};

const hasSomeParentTheClass = (element, classname) => {
  if (element.className && element.className.split(" ").indexOf(classname) >= 0)
    return true;
  return (
    element.parentNode && hasSomeParentTheClass(element.parentNode, classname)
  );
};

/**
 * ListBox is used to select one or more values from a list of items.
 * It follows the WAI-ARIA listbox pattern: the list is one tab stop
 * (`role="listbox"`) that points at the active option through
 * `aria-activedescendant`; Arrow Up/Down, Home/End and type-ahead move it
 * (disabled options are skipped) and Space/Enter select it.
 * In mobile mode (`deviceMode`) the rows are touch-sized and a single-selection
 * list marks the selected option with a checkmark.
 *
 * @part root - The listbox container.
 * @part header - The header with the filter input, when `filter` is enabled.
 * @part items - The list of options.
 * @part list - The list of options (the same element as `items`).
 * @part item - An option.
 * @part empty - The empty or "no results" message.
 * @part group - The sticky header of an option group when "group" is enabled.
 * @part helper - Helper or error message below the list.
 * @part box - The checkbox box of an option, when `checkbox` is enabled (from `any-checkbox`).
 * @part boxChecked - The checkbox box of a selected option (together with `box`).
 * @part ink - The ripple ink of an option (from `any-ripple-effect`).
 * @slot item - Represents individual items in the listbox.
 *   Use this slot to customize the appearance of each item in the list.
 */
@Component({
  tag: "any-listbox",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "listbox.scss",
  shadow: true,
})
export class AnyListbox {
  private didInit: boolean = false;
  private isUnstyled = false;
  private itemPointerEvent: any = {};
  private mutationO?: MutationObserver;
  private hasItemSlot: boolean = false;
  public optionTouched: boolean = false;
  public _filterValue: string;
  public _options: any[];
  public _translations = config.get("translations") || {};
  // private clusterize: any = null;

  @State() _filteredOptions: any[];

  /**
   * Index of the active (keyboard focused) option in the flat option list,
   * exposed through `aria-activedescendant`; -1 when no option is active.
   */
  @State() focusedIndex: number = -1;

  /** Whether the list has keyboard focus (shows the active option). */
  @State() listFocused: boolean = false;

  private typeahead = "";
  private typeaheadTimer: any = null;

  @Element() private element: HTMLElement;


  @AttachInternals() internals: ElementInternals;

  /**
   * An array of objects to display as the available options.
   */
  @Prop() options: any[] = null;

  /** Reads `options` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("options")
  protected optionsFromAttribute(value: string) {
    return parseJsonAttribute(value, null);
  }

  /**
   * Name of the label field of an option.
   */
  @Prop() optionLabel: string = "label";

  /**
   * Identifier of the focus input to match a label defined for the component.
   */
  @Prop() inputId: string = `any-lb-${listboxIds++}`;

  /**
   * Name of the dropdown input.
   */
  @Prop() name: string = this.inputId;

  /**
   * Name of the value field of an option.
   */
  @Prop() optionValue: string = "value";

  /**
   * Value of the listbox.
   */
  @Prop({ mutable: true }) value?: any = null;

  /**
   * Inline style of the element.
   */
  @Prop() anyStyle: any = null;

  /**
   * Pass Through options for the listbox sections.
   */
  @Prop() pt?: AnyListboxPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: any = null;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses touch-sized rows, a 16px filter
   * and a checkmark on the selected option of a single-selection list, `desktop`
   * the theme sizes and `auto` follows the viewport and touch input. Inherits the
   * closest ancestor's `deviceMode` (a Dropdown or MultiSelect around it), then
   * the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** `<attribute>="false"` turns these default-true props off in HTML too (#446). */
  private readonly falseAttributes = new FalseAttributes(() => this.element, this, ["metaKeySelection", "showToggleAll"]);

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  /**
   * Accessible name of the list (`aria-label` of the `role="listbox"` element).
   */
  @Prop() ariaLabel: string = null;

  /**
   * Inline style of the list element.
   */
  @Prop() listStyle: any = null;

  /**
   * When present, it specifies that the element should be disabled.
   */
  @Prop() disabled: boolean = false;

  /** When present, a value must be selected (`aria-required` on the list). */
  @Prop() required: boolean = false;

  /** Marks the listbox as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the listbox. */
  @Prop() helperText: string;

  /**
   * When present, it specifies that the element value cannot be changed.
   */
  @Prop() readonly: boolean = false;

  /**
   * Max height of the content area in inline mode.
   */
  @Prop() scrollerHeight: string = "200px";

  /**
   * When present, list virtual scroller is enabled.
   */
  @Prop() virtualScroll: boolean = false;

  /**
   * When specified, allows selecting multiple values.
   */
  @Prop() multiple: boolean = false;

  /**
   * When specified, allows selecting items with checkboxes.
   */
  @Prop() checkbox: boolean = false;

  /**
   * Shows a checkmark at the end of the selected options (used by the mobile
   * Dropdown sheet).
   */
  @Prop() checkmark: boolean = false;

  /**
   * A property to uniquely identify a value in options.
   */
  @Prop() dataKey: string = null;

  /**
   * Defines how multiple items can be selected, when true metaKey
   * needs to be pressed to select or unselect an item and when set to false selection
   * of each item can be toggled individually. On touch enabled devices,
   * metaKeySelection is turned off automatically.
   */
  @Prop({ mutable: true }) metaKeySelection: boolean = true;

  /**
   * Whether header checkbox is shown in multiple mode.
   */
  @Prop({ mutable: true }) showToggleAll: boolean = true;

  /**
   * When specified, displays a filter input at header.
   */
  @Prop() filter: boolean = false;

  /**
   * Whether to display options as grouped when nested options are provided.
   */
  @Prop() group: boolean = false;

  /**
   * Name of the disabled field of an option.
   */
  @Prop() optionDisabled: string;

  /**
   * Name of the options field of an option group.
   */
  @Prop() optionGroupChildren: string = "items";

  /**
   * Icon class of the filter search input icon.
   */
  @Prop() searchIcon?: string = "fa-solid:search";

  /**
   * When specified, filter displays with this value.
   */
  @Prop() filterValue?: string = null;

  /**
   * When filtering is enabled, filterBy decides which field or fields (comma separated) to search against.
   */
  @Prop() filterBy: string = null;

  /**
   * Defines how the items are filtered, valid values are "contains" (default) "startsWith", "endsWith", "equals", "notEquals", "in", "lt", "lte", "gt" and "gte".
   */
  @Prop() filterMatchMode: string = "contains";

  /**
   * Locale to use in filtering. The default locale is the host environment's current locale.
   */
  @Prop() filterLocale: string = undefined;

  /**
   * Text to display when there is no data. Defaults to global value in i18n translation configuration.
   */
  @Prop() emptyMessage: string;

  /**
   * Text to display when filtering does not return any results. Defaults to global value in i18n translation configuration.
   */
  @Prop() emptyFilterMessage: string;

  /**
   * Callback to invoke when value of listbox changes
   */
  @Event() valueChange: EventEmitter<SelectChangeEventDetail>;

  @Watch("filterValue")
  setFilterValue(filterValue: string) {
    this._filterValue = filterValue;
    this.activateFilter();
  }

  @Watch("options")
  setOptions(options: any[]) {
    this._options = options;
    if (this.hasFilter()) this.activateFilter();
    if (this.focusedIndex >= this.flatOptions.length) this.focusedIndex = -1;
  }

  @Watch("value")
  valueChanged(newValue: any) {
    if (this.didInit && this.mutationO) {
      this.valueChange.emit({
        originalEvent: this.itemPointerEvent,
        value: newValue,
      });
    }
    if (this.virtualScroll && isEmpty(newValue)) this.onClusterChanged();
  }

  get optionsToRender(): any[] {
    return this._filteredOptions || this._options;
  }

  /** The selectable options in display order (group children flattened). */
  get flatOptions(): any[] {
    const options = this.optionsToRender || [];
    return this.group
      ? options.flatMap((group) => this.getOptionGroupChildren(group) || [])
      : options;
  }

  private optionId(index: number) {
    return `${this.inputId}-option-${index}`;
  }

  get emptyMessageLabel(): string {
    return (
      this.emptyMessage || this._translations[TranslationKeys.EMPTY_MESSAGE]
    );
  }

  get emptyFilterMessageLabel(): string {
    return (
      this.emptyFilterMessage ||
      this._translations[TranslationKeys.EMPTY_FILTER_MESSAGE]
    );
  }

  async connectedCallback() {
    this.falseAttributes.connect();
    this.deviceModeController.connect();
    this.mutationO = watchForOptions(this.element, "li", async () => {});
  }

  disconnectedCallback() {
    this.falseAttributes.disconnect();
    this.deviceModeController.disconnect();
    clearTimeout(this.typeaheadTimer);
    if (this.mutationO) {
      this.mutationO.disconnect();
      this.mutationO = undefined;
    }
  }

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasItemSlot = !!this.element.querySelector('[slot="item"]');

    this.loadIcons();

    this.setOptions(this.options);
    this.setFilterValue(this.filterValue);
  }

  async loadIcons() {
    await loadIcons([this.searchIcon]).catch((err) => {
      console.error("Failed to load icons:", err.missing);
    });
    const listboxSearchInputIcon = this.element.shadowRoot.querySelector(
      ".any-listbox-search-icon"
    );
    if (listboxSearchInputIcon)
      listboxSearchInputIcon.innerHTML = Iconify.renderHTML(
        this.searchIcon,
        {}
      );
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    this.didInit = true;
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

  componentWillRender() {}
  componentWillUpdate() {}

  onClusterChanged() {
    // Virtual rows are plain HTML from the scroller: give them the option
    // semantics of the regular rows, and keep the scroller's list and spacer
    // rows out of the listbox structure.
    const root = this.element.shadowRoot;
    root
      .querySelectorAll(".any-listbox-list-wrapper ul, .clusterize-extra-row, .clusterize-no-data")
      .forEach((node) => node.setAttribute("role", "presentation"));
    let items = root.querySelectorAll(".any-listbox-item");
    for (let i = 0; i < items.length; i++) {
      let item = items[i] as HTMLElement;
      let index = parseInt(item.getAttribute("data-index"));
      const option = this.optionsToRender[index];
      item.setAttribute("aria-label", get(this.optionLabel.split("."), option));
      item.setAttribute("role", "option");
      item.id = this.optionId(index);
      const disabled = option !== undefined && this.isOptionDisabled(option);
      item.classList.toggle("any-disabled", !!disabled);
      if (disabled) item.setAttribute("aria-disabled", "true");
      else item.removeAttribute("aria-disabled");
    }
    this.markVirtualFocus();
    // if (this.value) {
    if (this.multiple && Array.isArray(this.value))
      this.setSelectedVirtualOptionMultiple(this.value);
    else this.setSelectedVirtualOptionSingle(this.value);
    // }
  }

  private itemClick(event: Event, selected: any) {
    if (this.disabled || this.readonly || !selected || this.isOptionDisabled(selected)) {
      return;
    }

    if (this.multiple) {
      if (this.checkbox) this.onOptionClickCheckbox(event, selected);
      else this.onOptionClickMultiple(event, selected);
    } else {
      this.onOptionClickSingle(event, selected);
    }
  }

  /** Whether the option at `index` of the flat list can be activated. */
  private isEnabledAt(index: number) {
    const option = this.flatOptions[index];
    return option !== undefined && !this.isOptionDisabled(option);
  }

  /**
   * The enabled option `delta` steps from `from` (skipping disabled ones),
   * clamped to the list; `from` itself when there is none in that direction.
   */
  private enabledFrom(from: number, delta: number) {
    const count = this.flatOptions.length;
    for (let index = from + delta; index >= 0 && index < count; index += delta) {
      if (this.isEnabledAt(index)) return index;
    }
    return from;
  }

  /** The option a focused list starts from: the first selected, else the first enabled one. */
  private initialIndex() {
    const options = this.flatOptions;
    const selected = options.findIndex(
      (option, index) => this.isEnabledAt(index) && this.isSelected(option)
    );
    return selected >= 0 ? selected : this.enabledFrom(-1, 1);
  }

  private focusOption(index: number) {
    if (index < 0 || index >= this.flatOptions.length) return;
    this.focusedIndex = index;
    if (typeof requestAnimationFrame === "function") {
      requestAnimationFrame(() => this.scrollOptionIntoView(index));
    }
  }

  @Watch("focusedIndex")
  @Watch("listFocused")
  focusChanged() {
    if (this.virtualScroll) this.markVirtualFocus();
  }

  /** Virtual rows are not rendered by this component: mark the active one by hand. */
  private markVirtualFocus() {
    this.element.shadowRoot
      ?.querySelectorAll(".any-listbox-item")
      .forEach((item) =>
        item.classList.toggle(
          "any-listbox-item-focus",
          this.listFocused &&
            parseInt(item.getAttribute("data-index")) === this.focusedIndex
        )
      );
  }

  /**
   * Brings the option into view. A virtual row that is not rendered yet is
   * reached by an estimated jump first; the rows rendered for the new scroll
   * position then give its exact place.
   */
  private scrollOptionIntoView(index: number, retry = true) {
    const root = this.element.shadowRoot;
    if (!root || index !== this.focusedIndex) return;
    const option = root.getElementById(this.optionId(index));
    if (!this.virtualScroll) {
      option?.scrollIntoView?.({ block: "nearest" });
      return;
    }
    const scroller = root.querySelector(
      "[id^='any-virtualscroller-scroll-']"
    ) as HTMLElement;
    if (!scroller) return;
    if (option) {
      const box = scroller.getBoundingClientRect();
      const row = option.getBoundingClientRect();
      if (row.top < box.top) scroller.scrollTop -= box.top - row.top;
      else if (row.bottom > box.bottom) scroller.scrollTop += row.bottom - box.bottom;
      return;
    }
    const sample = root.querySelector(".any-virtual-scroll-item") as HTMLElement;
    if (!sample?.offsetHeight || !retry) return;
    scroller.scrollTop = index * sample.offsetHeight - scroller.clientHeight / 2;
    // The scroller renders the rows of the new position on its scroll event.
    setTimeout(() => this.scrollOptionIntoView(index, false), 50);
  }

  /** Selects (single) or toggles (multiple) the option at `index`. */
  private activateOption(index: number, event: Event) {
    const option = this.flatOptions[index];
    if (this.disabled || this.readonly || !this.isEnabledAt(index)) return;
    if (!this.multiple) {
      this.onOptionClickSingle(event, option);
    } else if (this.checkbox) {
      this.onOptionClickCheckbox(event, option);
    } else {
      this.itemPointerEvent = event;
      if (this.isSelected(option)) this.removeOption(option);
      else this.value = [...(this.value || []), this.getOptionValue(option)];
      if (this.virtualScroll) this.setSelectedVirtualOptionMultiple(this.value);
    }
  }

  private onListFocus = () => {
    this.listFocused = true;
    if (this.focusedIndex < 0 || !this.isEnabledAt(this.focusedIndex)) {
      this.focusOption(this.initialIndex());
    }
  };

  private onListBlur = () => {
    this.listFocused = false;
  };

  /**
   * Keyboard (WAI-ARIA listbox): Arrow Up/Down move the active option,
   * Home/End jump to the first/last one, typing jumps to the next option whose
   * label starts with the typed text, and Space/Enter select it (toggle in a
   * multiple selection). Disabled options are skipped.
   */
  private onListKeyDown = (event: KeyboardEvent) => {
    if (this.disabled) return;
    const count = this.flatOptions.length;
    if (!count) return;
    const current = this.focusedIndex;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        this.focusOption(current < 0 ? this.enabledFrom(-1, 1) : this.enabledFrom(current, 1));
        return;
      case "ArrowUp":
        event.preventDefault();
        this.focusOption(current < 0 ? this.enabledFrom(count, -1) : this.enabledFrom(current, -1));
        return;
      case "Home":
        event.preventDefault();
        this.focusOption(this.enabledFrom(-1, 1));
        return;
      case "End":
        event.preventDefault();
        this.focusOption(this.enabledFrom(count, -1));
        return;
      case " ":
      case "Enter":
        if (current < 0) return;
        event.preventDefault();
        this.activateOption(current, event);
        return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      this.onTypeahead(event.key);
    }
  };

  /** Arrow Down/Up in the filter move into the list (the first or last option). */
  private onFilterKeyDown(event: KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const list = this.element.shadowRoot?.querySelector(
      ".any-listbox-list-wrapper"
    ) as HTMLElement;
    if (!list || this.disabled || !this.flatOptions.length) return;
    event.preventDefault();
    const count = this.flatOptions.length;
    this.focusedIndex =
      event.key === "ArrowDown" ? this.enabledFrom(-1, 1) : this.enabledFrom(count, -1);
    list.focus();
  }

  /** Moves to the next enabled option whose label starts with the typed text. */
  private onTypeahead(key: string) {
    clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = setTimeout(() => (this.typeahead = ""), 500);
    this.typeahead += key.toLowerCase();
    const options = this.flatOptions;
    const count = options.length;
    // A repeated single letter cycles through the matches after the current one.
    const start = this.typeahead.length === 1 ? this.focusedIndex + 1 : Math.max(this.focusedIndex, 0);
    for (let step = 0; step < count; step++) {
      const index = (start + step) % count;
      const label = String(this.getOptionLabel(options[index]) ?? "").toLowerCase();
      if (this.isEnabledAt(index) && label.startsWith(this.typeahead)) {
        this.focusOption(index);
        return;
      }
    }
  }

  private onOptionClickSingle(event: Event, selected: any) {
    let value = null;

    if (selected[this.optionValue]) {
      value = selected[this.optionValue];
    } else {
      value = selected;
    }

    if (this.virtualScroll) {
      this.setSelectedVirtualOptionSingle(value);
    }

    if (!isEqual(value, this.value)) {
      this.itemPointerEvent = event;
      this.value = value;
    }
  }

  private onOptionClickCheckbox(event: any, option: any) {
    if (this.disabled || this.readonly) {
      return;
    }
    this.itemPointerEvent = event;

    let selected = this.isSelected(option);

    if (selected) {
      this.removeOption(option);
    } else {
      const value = this.value ? this.value : [];
      this.value = [...value, this.getOptionValue(option)];
    }

    if (this.virtualScroll) {
      // Call setSelectedVirtualOption with the new value array
      this.setSelectedVirtualOptionMultiple(this.value);
    }
  }

  private onOptionClickMultiple(event: any, option: any) {
    let selected = this.isSelected(option);
    // let valueChanged = false;
    let metaSelection = this.optionTouched ? false : this.metaKeySelection;
    if (metaSelection) {
      let metaKey = event.metaKey || event.ctrlKey;

      if (selected) {
        if (metaKey) {
          this.removeOption(option);
        } else {
          this.value = [this.getOptionValue(option)];
        }
      } else {
        const value = metaKey ? this.value || [] : [];
        this.value = [...value, this.getOptionValue(option)];
        // valueChanged = true;
      }
    } else {
      if (selected) {
        this.removeOption(option);
      } else {
        this.value = [...(this.value || []), this.getOptionValue(option)];
      }
    }

    this.itemPointerEvent = event;

    if (this.virtualScroll)
      // Call setSelectedVirtualOption with the new value array
      this.setSelectedVirtualOptionMultiple(this.value);
  }

  private getContent(slot: string, itemData?: any) {
    const node = this.element
      .querySelector('[slot="' + slot + '"]')
      .cloneNode(true) as HTMLElement;

    if (this.checkbox && this.virtualScroll) {
      const checkbox = document.createElement("any-checkbox");
      checkbox.setAttribute("binnary", "true");
      checkbox.setAttribute("any-tab-index", "-1");
      checkbox.setAttribute("aria-hidden", "true");
      checkbox.style.position = "relative";
      checkbox.style.zIndex = "101";
      node.prepend(checkbox);
    }

    if (!itemData) {
      return node.innerHTML;
    }

    const newNode = findAndReplaceInnerHtml(node, itemData);

    return newNode.innerHTML;
  }

  private setSelectedVirtualOptionSingle(value: any) {
    const selected = this._options.find((x: any) => isEqual(x.value, value));
    let selectedElement = this.element.shadowRoot.querySelector(
      ".any-listbox-item.any-highlight"
    ) as HTMLElement;
    if (selectedElement) {
      selectedElement.classList.remove("any-highlight");
      selectedElement.setAttribute("aria-selected", "false");
    }

    if (selected && get(this.optionLabel.split("."), selected)) {
      const selectedItem = this.element.shadowRoot.querySelector(
        "[aria-label='" + get(this.optionLabel.split("."), selected) + "']"
      ) as HTMLElement;
      if (selectedItem) {
        selectedItem.classList.add("any-highlight");
        selectedItem.setAttribute("aria-selected", "true");
      }
    }
  }

  /**
   * Sets the selected virtual options.
   *
   * @param {any[]} values - The array of values representing the selected options.
   */
  private setSelectedVirtualOptionMultiple(values: any[]): void {
    const optionElementsMap = {};
    const optionLabels = (this.optionsToRender || []).map((option) =>
      get(this.optionLabel.split("."), option)
    );

    // create a map of option elements based on their aria-label
    const optionElements =
      this.element.shadowRoot.querySelectorAll(".any-listbox-item");
    for (let i = 0; i < optionElements.length; i++) {
      const optionLabel = optionElements[i].getAttribute("aria-label");
      if (optionLabels.includes(optionLabel)) {
        optionElementsMap[optionLabel] = optionElements[i];
      }
    }

    // update selected options based on the map
    for (let i = 0; i < this.optionsToRender.length; i++) {
      const option = this.optionsToRender[i];
      const optionLabel = get(this.optionLabel.split("."), option);
      const selectedElement = optionElementsMap[optionLabel];
      if (selectedElement) {
        const selected = values.includes(option.value);
        selectedElement.classList.toggle("any-highlight", selected);
        selectedElement.setAttribute("aria-selected", selected ? "true" : "false");
        // The default row template and a custom item template both may hold a
        // checkbox; virtual rows are plain HTML, so its state is set here.
        const checkbox = selectedElement.querySelector("any-checkbox") as any;
        if (checkbox) checkbox.checked = selected;
      }
    }
  }

  removeOption(option: any): void {
    this.value = this.value.filter(
      (val) =>
        !ObjectUtils.equals(val, this.getOptionValue(option), this.dataKey)
    );
  }

  isSelected(option: any) {
    let selected = false;
    let optionValue = this.getOptionValue(option);

    if (this.multiple) {
      if (this.value) {
        for (let val of this.value) {
          if (ObjectUtils.equals(val, optionValue, this.dataKey)) {
            selected = true;
            break;
          }
        }
      }
    } else {
      selected = ObjectUtils.equals(this.value, optionValue, this.dataKey);
    }

    return selected;
  }

  getOptionValue(option: any) {
    return this.optionValue
      ? ObjectUtils.resolveFieldData(option, this.optionValue)
      : this.optionLabel || option.value === undefined
      ? option
      : option.value;
  }

  getOptionLabel(option: any) {
    return this.optionLabel
      ? ObjectUtils.resolveFieldData(option, this.optionLabel)
      : option.label != undefined
      ? option.label
      : option;
  }

  get allChecked(): boolean {
    let optionsToRender = this.optionsToRender;
    if (!optionsToRender || optionsToRender.length === 0) {
      return false;
    } else {
      let selectedDisabledItemsLength = 0;
      let unselectedDisabledItemsLength = 0;
      let selectedEnabledItemsLength = 0;
      let visibleOptionsLength = this.group ? 0 : this.optionsToRender.length;

      for (let option of optionsToRender) {
        if (!this.group) {
          let disabled = this.isOptionDisabled(option);
          let selected = this.isSelected(option);

          if (disabled) {
            if (selected) selectedDisabledItemsLength++;
            else unselectedDisabledItemsLength++;
          } else {
            if (selected) selectedEnabledItemsLength++;
            else return false;
          }
        } else {
          for (let opt of this.getOptionGroupChildren(option)) {
            let disabled = this.isOptionDisabled(opt);
            let selected = this.isSelected(opt);
            if (disabled) {
              if (selected) selectedDisabledItemsLength++;
              else unselectedDisabledItemsLength++;
            } else {
              if (selected) selectedEnabledItemsLength++;
              else {
                return false;
              }
            }
            visibleOptionsLength++;
          }
        }
      }

      return (
        visibleOptionsLength === selectedDisabledItemsLength ||
        visibleOptionsLength === selectedEnabledItemsLength ||
        (selectedEnabledItemsLength &&
          visibleOptionsLength ===
            selectedEnabledItemsLength +
              unselectedDisabledItemsLength +
              selectedDisabledItemsLength)
      );
    }
  }

  isOptionDisabled(option: any) {
    return this.optionDisabled
      ? ObjectUtils.resolveFieldData(option, this.optionDisabled)
      : option.disabled !== undefined
      ? option.disabled
      : false;
  }

  get toggleAllDisabled(): boolean {
    let optionsToRender = this.optionsToRender;
    if (!optionsToRender || optionsToRender.length === 0) {
      return true;
    } else {
      for (let option of optionsToRender) {
        if (!this.isOptionDisabled(option)) return false;
      }

      return true;
    }
  }

  toggleAll(event: Event) {
    if (this.disabled || this.toggleAllDisabled || this.readonly) {
      return;
    }

    let allChecked = this.allChecked;

    if (allChecked) this.uncheckAll();
    else this.checkAll();

    if (this.virtualScroll) this.setSelectedVirtualOptionMultiple(this.value);
    // this.onModelChange(this.value);
    this.valueChange.emit({ originalEvent: event, value: this.value });
    event.preventDefault();
  }

  checkAll() {
    let optionsToRender = this.optionsToRender;
    let val: any[] = [];

    optionsToRender.forEach((opt) => {
      if (!this.group) {
        let optionDisabled = this.isOptionDisabled(opt);
        if (!optionDisabled || (optionDisabled && this.isSelected(opt))) {
          val.push(this.getOptionValue(opt));
        }
      } else {
        let subOptions = this.getOptionGroupChildren(opt);
        if (subOptions) {
          subOptions.forEach((option) => {
            let optionDisabled = this.isOptionDisabled(option);
            if (
              !optionDisabled ||
              (optionDisabled && this.isSelected(option))
            ) {
              val.push(this.getOptionValue(option));
            }
          });
        }
      }
    });

    this.value = val;
  }

  uncheckAll() {
    let optionsToRender = this.optionsToRender;
    let val: any[] = [];

    optionsToRender.forEach((opt) => {
      if (!this.group) {
        let optionDisabled = this.isOptionDisabled(opt);
        if (optionDisabled && this.isSelected(opt)) {
          val.push(this.getOptionValue(opt));
        }
      } else {
        if (opt.items) {
          opt.items.forEach((option) => {
            let optionDisabled = this.isOptionDisabled(option);
            if (optionDisabled && this.isSelected(option)) {
              val.push(this.getOptionValue(option));
            }
          });
        }
      }
    });

    this.value = val;
  }

  getOptionGroupChildren(optionGroup: any) {
    return this.optionGroupChildren
      ? ObjectUtils.resolveFieldData(optionGroup, this.optionGroupChildren)
      : optionGroup.items;
  }

  hasFilter() {
    return this._filterValue && this._filterValue.trim().length > 0;
  }

  isEmpty() {
    return (
      !this.optionsToRender ||
      (this.optionsToRender && this.optionsToRender.length === 0)
    );
  }

  onFilter(event: CustomEvent) {
    // The filter input's own valueChange is composed: it is not the listbox's.
    event.stopPropagation();
    this._filterValue = event.detail;
    this.activateFilter();
  }

  activateFilter() {
    // The filtered list has other options at the same indexes.
    this.focusedIndex = -1;
    if (this.hasFilter() && this._options) {
      if (this.group) {
        let searchFields: string[] = (
          this.filterBy ||
          this.optionLabel ||
          "label"
        ).split(",");

        let filteredGroups = [];
        for (let optgroup of this._options) {
          let filteredSubOptions = filterService.filter(
            this.getOptionGroupChildren(optgroup),
            searchFields,
            this.filterValue,
            this.filterMatchMode,
            this.filterLocale
          );
          if (filteredSubOptions && filteredSubOptions.length) {
            filteredGroups.push({
              ...optgroup,
              ...{ [this.optionGroupChildren]: filteredSubOptions },
            });
          }
        }

        this._filteredOptions = filteredGroups;
      } else {
        this._filteredOptions = this._options.filter((option) =>
          filterService.filters[this.filterMatchMode](
            this.getOptionLabel(option),
            this._filterValue,
            this.filterLocale
          )
        );
      }
    } else {
      this._filteredOptions = null;
    }
  }

  /**
   * Sets the focus on the filter input element.
   *
   * @return {void}
   */
  @Method()
  async setFilterInputFocus() {
    // The field is in the filter's own shadow root.
    const filter = this.element.shadowRoot.querySelector(
      ".any-listbox-filter-container any-input-text"
    ) as HTMLAnyInputTextElement;
    if (filter) {
      await filter.setFocus();
    }
  }

  /**
   * Moves the focus to the list; the selected (or first enabled) option becomes
   * the active one.
   */
  @Method()
  async setFocus() {
    // A panel that is still opening may not accept the focus yet: retry for a
    // few frames.
    const attempt = (frames: number) => {
      const list = this.element.shadowRoot?.querySelector(
        ".any-listbox-list-wrapper"
      ) as HTMLElement;
      if (!list || this.disabled) return;
      list.focus({ preventScroll: true });
      if (this.element.shadowRoot.activeElement !== list && frames > 0) {
        requestAnimationFrame(() => attempt(frames - 1));
      }
    };
    attempt(30);
  }

  /**
   * Renders a single option row (used both for flat and grouped lists).
   */
  private renderOption(
    option: any,
    key: string | number,
    index: number,
    groupId?: string
  ) {
    const selected = this.isSelected(option);
    const optionDisabled = !!this.isOptionDisabled(option);
    const focused = this.listFocused && index === this.focusedIndex;
    const itemPT = splitPT(
      getPT(
        "listbox",
        "item",
        this.pt,
        {
          props: this,
          state: {
            selected,
            disabled: this.disabled || optionDisabled,
            focused,
          },
          instance: this,
        },
        config.get("pt", {})
      )
    );

    return (
      <li
        {...itemPT.attrs}
        key={key}
        id={this.optionId(index)}
        part={classNames("item", itemPT.part)}
        class={classNames(
          "any-listbox-item",
          selected && "any-highlight",
          optionDisabled && "any-disabled",
          focused && "any-listbox-item-focus",
          itemPT.class
        )}
        style={itemPT.style}
        role="option"
        aria-selected={selected ? "true" : "false"}
        aria-disabled={optionDisabled ? "true" : undefined}
        aria-label={this.getOptionLabel(option)}
        aria-describedby={groupId}
        onClick={(e) => {
          if (!optionDisabled) this.focusedIndex = index;
          this.itemClick(e, option);
        }}
      >
        {this.multiple && this.checkbox && (
          <any-checkbox
            exportparts="box, boxChecked"
            inputId={"cb" + key}
            id={"cb" + key}
            // The option is the control (aria-selected): its checkbox is
            // neither a tab stop nor announced on its own.
            anyTabIndex={-1}
            aria-hidden="true"
            binary={true}
            anyStyle={{ zIndex: 101, position: "relative" }}
            checked={this.isSelected(option)}
          ></any-checkbox>
        )}
        {!this.hasItemSlot ? (
          <div>{this.getOptionLabel(option)}</div>
        ) : (
          <div innerHTML={this.getContent("item", option)}></div>
        )}
        <any-ripple-effect
          exportparts="ink"
          anyStyle={{ zIndex: 100 }}
        ></any-ripple-effect>
      </li>
    );
  }

  render() {
    const {
      disabled,
      element,
      name,
      value,
      checkbox,
      multiple,
      virtualScroll,
      showToggleAll,
      filter,
      allChecked,
    } = this;

    if (!hasSomeParentTheClass(this.element, "any-dropdown-items-wrapper")) {
      setFormValue(this.internals, name, value ? parseValue(value) : "", disabled);
    }

    // Running index of the options in display order (group children flattened).
    let flatIndex = 0;

    const ptContext = {
      props: this,
      state: { disabled, multiple, filter, deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("listbox", "root", this.pt, ptContext, globalPT)
    );
    const headerPT = splitPT(
      getPT("listbox", "header", this.pt, ptContext, globalPT)
    );
    const listPT = splitPT(
      getPT("listbox", "list", this.pt, ptContext, globalPT)
    );
    const groupPT = splitPT(
      getPT("listbox", "group", this.pt, ptContext, globalPT)
    );
    const emptyPT = splitPT(
      getPT("listbox", "empty", this.pt, ptContext, globalPT)
    );
    const helperPT = splitPT(
      getPT("listbox", "helper", this.pt, ptContext, globalPT)
    );
    const helperId = `${this.inputId}-helper`;

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div class="any-element">
          <div style={{ display: "none" }}>
            <slot name="item" />
          </div>
          <div
            {...rootPT.attrs}
            part={classNames("root", rootPT.part)}
            class={classNames(
              "any-component any-listbox any-corner-all",
              disabled && "any-disabled",
              this.invalid && "any-invalid",
              (this.checkmark ||
                (this.isMobile && !this.isUnstyled && !(multiple && checkbox))) &&
                "any-listbox-checkmark",
              this.styleClass,
              rootPT.class
            )}
            style={mergeStyles(this.anyStyle, rootPT.style)}
          >
            {((checkbox && multiple && showToggleAll) || filter) && (
              <div
                {...headerPT.attrs}
                part={classNames("header", headerPT.part)}
                class={classNames("any-listbox-header", headerPT.class)}
                style={headerPT.style}
              >
                {checkbox && multiple && showToggleAll && (
                  <any-checkbox
                    binary={true}
                    checked={allChecked}
                    disabled={this.toggleAllDisabled}
                    onClick={(e) => this.toggleAll(e)}
                  ></any-checkbox>
                )}
                {filter && (
                  <div class="any-listbox-filter-container">
                    <any-input-text
                      inputWrapperClass="any-input-icon-right"
                      inputClass="any-listbox-filter"
                      value={this.filterValue}
                      onValueChange={(e) => this.onFilter(e)}
                      onKeyDown={(e: KeyboardEvent) => this.onFilterKeyDown(e)}
                    >
                      <i slot="iconRight" class="any-listbox-search-icon"></i>
                    </any-input-text>
                  </div>
                )}
              </div>
            )}
            <div
              id="scrollArea"
              class="any-listbox-list-wrapper"
              role="listbox"
              tabindex={disabled ? "-1" : "0"}
              aria-label={this.ariaLabel}
              aria-multiselectable={multiple ? "true" : undefined}
              aria-disabled={disabled ? "true" : undefined}
              aria-readonly={this.readonly ? "true" : undefined}
              aria-required={this.required ? "true" : undefined}
              aria-invalid={this.invalid ? "true" : undefined}
              aria-describedby={this.helperText ? helperId : undefined}
              aria-activedescendant={
                this.focusedIndex >= 0 ? this.optionId(this.focusedIndex) : undefined
              }
              onFocus={this.onListFocus}
              onBlur={this.onListBlur}
              onKeyDown={this.onListKeyDown}
              style={{
                ...{
                  "max-height": this.scrollerHeight
                    ? this.scrollerHeight
                    : "auto",
                },
                ...this.listStyle,
              }}
            >
              {!virtualScroll ? (
                <ul
                  {...listPT.attrs}
                  role="presentation"
                  class={classNames("any-listbox-list", listPT.class)}
                  part={classNames("items", "list", listPT.part)}
                  style={listPT.style}
                >
                  {this.group
                    ? (this.optionsToRender || []).map((groupOption, groupIndex) => (
                        <Fragment>
                          <li
                            {...groupPT.attrs}
                            part={classNames("group", groupPT.part)}
                            class={classNames(
                              "any-listbox-item-group",
                              groupPT.class
                            )}
                            style={groupPT.style}
                            id={`${this.inputId}-group-${groupIndex}`}
                            role="presentation"
                            aria-label={this.getOptionLabel(groupOption)}
                          >
                            {this.getOptionLabel(groupOption)}
                          </li>
                          {this.getOptionGroupChildren(groupOption).map(
                            (option, optionIndex) =>
                              this.renderOption(
                                option,
                                `${groupIndex}-${optionIndex}`,
                                flatIndex++,
                                `${this.inputId}-group-${groupIndex}`
                              )
                          )}
                        </Fragment>
                      ))
                    : (this.optionsToRender || []).map((option, i) =>
                        this.renderOption(option, i, i)
                      )}
                  {this.hasFilter() && this.isEmpty() && (
                    <li
                      {...emptyPT.attrs}
                      part={classNames("empty", emptyPT.part)}
                      role="option"
                      aria-disabled="true"
                      class={classNames(
                        "any-listbox-empty-message",
                        emptyPT.class
                      )}
                      style={emptyPT.style}
                    >
                      {this.emptyFilterMessageLabel}
                    </li>
                  )}
                  {!this.hasFilter() && this.isEmpty() && (
                    <li
                      {...emptyPT.attrs}
                      part={classNames("empty", emptyPT.part)}
                      role="option"
                      aria-disabled="true"
                      class={classNames(
                        "any-listbox-empty-message",
                        emptyPT.class
                      )}
                      style={emptyPT.style}
                    >
                      {this.emptyMessageLabel}
                    </li>
                  )}
                </ul>
              ) : (
                <any-virtual-scroller
                  items={this.optionsToRender}
                  scrollerHeight={this.scrollerHeight}
                  contentElemClass="any-listbox-list"
                  itemElemClass="any-listbox-item"
                  contentElemTag="ul"
                  itemTag="li"
                  emptyMessage={
                    this.hasFilter() && this.isEmpty()
                      ? this.emptyFilterMessageLabel
                      : this.emptyMessageLabel
                  }
                  onAOnClusterChange={() => this.onClusterChanged()}
                  onAOnItemClick={(e) => {
                    const option = this.optionsToRender[e.detail.index];
                    if (option !== undefined && !this.isOptionDisabled(option)) {
                      this.focusedIndex = e.detail.index;
                    }
                    this.itemClick(e.detail.originalEvent, option);
                  }}
                >
                  {this.hasItemSlot ? (
                    <div
                      slot="item"
                      style={{ display: "flex" }}
                      innerHTML={this.getContent("item")}
                    ></div>
                  ) : (
                    <div slot="item" style={{ display: "flex" }}>
                      {multiple && checkbox && (
                        <any-checkbox
                          style={{ position: "relative", zIndex: "101" }}
                          any-tab-index="-1"
                          aria-hidden="true"
                          binary={true}
                        ></any-checkbox>
                      )}
                      <div>#=item.{this.optionLabel}#</div>
                    </div>
                  )}
                </any-virtual-scroller>
              )}
            </div>
          </div>
        </div>
        {this.helperText && (
          <small
            {...helperPT.attrs}
            part={classNames("helper", helperPT.part)}
            id={helperId}
            class={classNames("any-listbox-helper", this.invalid && "any-invalid-helper", helperPT.class)}
            style={helperPT.style}
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}

let listboxIds = 0;
