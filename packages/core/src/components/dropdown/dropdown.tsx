// import Iconify from '@iconify/iconify';
import {
  AttachInternals,
  AttrDeserialize,
  Component,
  Prop,
  State,
  Element,
  h,
  Event,
  EventEmitter,
  Watch,
  Listen,
  Host,
  Method,
} from "@stencil/core";
import { isEmpty, isEqual } from "../../utils/lang";
import Iconify from "@iconify/iconify";
import { loadIcons } from "../../utils/load-icons";
import { findAndReplaceInnerHtml, get } from "../../utils/utils";
import { setFormValue } from "../../utils/helpers";
import { parseJsonAttribute } from "../../utils/json-attribute";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyDropdownPassThroughOptions } from "./dropdown-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { FalseAttributes } from "../../utils/false-attributes";
import { containComponentEvents } from "../../utils/events";
import type { OverlayAnimationDetail } from "../overlay/overlay";
import {
  emptyFieldSlots,
  fieldClasses,
  FieldSlots,
  FieldSlotsController,
  renderFieldSlot,
  renderFloatLabel,
  renderStaticLabel,
} from "../../utils/form-field";

/**
 * Detail of the Dropdown panel events (`aOnPanelShow`, `aOnPanelHide`, ...): the event of
 * the inner `any-overlay`, whose own detail is the `OverlayAnimationDetail`.
 */
export type DropdownPanelEvent = CustomEvent<OverlayAnimationDetail>;

/** Detail of the Dropdown `valueChange` event. */
export interface DropdownChangeEvent {
  /** The event that changed the value (`null` for a change without one, such as `clear()`). */
  originalEvent: Event | null;
  /** The new value. */
  value: any;
}

/** Pass Through sections forwarded to the mobile sheet of `any-overlay`. */
const SHEET_SECTIONS = [
  "backdrop",
  "sheet",
  "sheetHandle",
  "sheetHeader",
  "sheetContent",
] as const;

const parseValue = (value: any) => {
  if (value == null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    return value.join(",");
  }
  return value.toString();
};

/** No value: unlike 0 or false, which an option can have. */
const isBlank = (value: any) => value === null || value === undefined || value === "";

/**
 * Dropdown, also known as Select, is used to choose an item from a collection of options.
 * In mobile mode (`deviceMode`) the options open in a bottom sheet.
 *
 * @part root - Component root.
 * @part label - Selected value label.
 * @part trigger - Trigger container.
 * @part panel - Overlay panel.
 * @part rootFocused - The root while the dropdown has the focus (together with `root`).
 * @part ink - The ripple ink of an option (from the inner `any-listbox`).
 * @part fieldLabel - The label of the field (`label` is the part of the shown value).
 * @part fieldStart - The holder of the `fieldStart` slot inside the box.
 * @part fieldEnd - The holder of the `fieldEnd` slot inside the box.
 * @slot fieldStart - An icon or a button inside the box, before the text.
 * @slot fieldEnd - An icon or a button inside the box, after the text.
 * @slot item - Represents individual items in the dropdown list.
 *   Use this slot to customize the appearance of each item in the list.
 * @slot selectedItem - Represents the currently selected item in the dropdown.
 *   Use this slot to customize the appearance of the selected item in the dropdown.
 */
@Component({
  tag: "any-dropdown",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "dropdown.scss",
  shadow: true,
})
export class AnyDropdown {
  private dropdownWrapper: HTMLElement;
  private selectedOptionLabel: string = null;
  private hasItemSlot: boolean;
  private hasSelectedItemSlot: boolean;
  private selectedItem: any = null;
  private textInput?: HTMLInputElement;
  private typeahead = "";
  private typeaheadTimer: ReturnType<typeof setTimeout>;

  @Element() private element: HTMLElement;


  @AttachInternals() internals: ElementInternals;

  private isUnstyled = false;

  /** Whether the panel is open; `visibleChange` reports every change. */
  @Prop({ mutable: true }) visible: boolean = false;

  private openedAt = 0;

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
   * Name of the label field of an option
   */
  @Prop() optionLabel: string = "label";

  /**
   * Identifier of the focus input to match a label defined for the component.
   */
  @Prop() inputId: string = `any-dd-${dropdownIds++}`;

  /**
   * Name of the dropdown input.
   */
  @Prop() name: string = this.inputId;

  /**
   * When specified, displays a filter input at header.
   */
  @Prop() filter: boolean = false;

  /**
   * Name of the value field of an option.
   */
  @Prop() optionValue: string = "value";

  /**
   * Label of the field: it names the field for screen readers and stands above it, or in it with
   * `floatLabel`.
   */
  @Prop() label: string = null;

  /** Accessible name of a dropdown without a visible `label`. */
  @Prop() ariaLabel: string = null;

  /**
   * Floats the label: it lies in the empty field like a placeholder and moves out of the way on
   * focus or when the field has a value. `over` (the same as `true`) puts it above the box, so leave
   * about 1.25rem there, `on` on its top border and `in` inside a taller box.
   */
  @Prop() floatLabel: boolean | "over" | "in" | "on" = false;

  /**
   * How the floating label moves: `slide` in one movement, `fade` in at its new place, or `none`.
   * With reduced motion `slide` fades too. `--anyFieldLabelDuration` and `--anyFieldLabelEasing`
   * set the duration and the easing.
   */
  @Prop() floatLabelAnimation: "slide" | "fade" | "none" = "slide";

  /**
   * Default text to display when no option is selected.
   */
  @Prop() placeholder?: string = null;

  /**
   * Icon class of the dropdown icon.
   */
  @Prop() dropdownIcon?: string = "fa-solid:chevron-down";

  /**
   * Icon class of the dropdown clear icon.
   */
  @Prop() clearIcon?: string = "fa-solid:times";

  /**
   * Base zIndex value to use in layering.
   */
  @Prop() baseZIndex?: string = "0";

  /**
   * Keyframe name the show animation.
   */
  @Prop() showAnimation?: string = "fadeScaleIn";

  /**
   * Transition options of the hide animation.
   */
  @Prop() hideAnimation?: string = "fadeScaleOut";

  /**
   * Index of the element in tabbing order.
   */
  @Prop() anyTabIndex?: number = 0;

  /**
   * Inline style of the element.
   */
  @Prop() anyStyle?: any = null;

  /**
   * Pass Through options for the dropdown sections.
   */
  @Prop() pt?: AnyDropdownPassThroughOptions = null;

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
   * Desktop or mobile presentation: `mobile` opens the options in a bottom sheet
   * with touch-sized rows, `desktop` in the anchored panel and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`, then
   * the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Title of the mobile bottom sheet, also its accessible name. Falls back to
   * the placeholder.
   */
  @Prop() header?: string;

  /** Accessible label of the close button in the mobile sheet header. */
  @Prop() closeLabel: string = "Close";

  /** Which of the slots inside the box have content. */
  @State() fieldSlots: FieldSlots = emptyFieldSlots();

  private readonly fieldSlotsController = new FieldSlotsController(
    () => this.element,
    (slots) => (this.fieldSlots = slots)
  );

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** Whether the root has the focus: adds the `rootFocused` part. */
  @State() private hasFocus = false;

  /** `<attribute>="false"` turns these default-true props off in HTML too (#446). */
  private readonly falseAttributes = new FalseAttributes(() => this.element, this, ["autoZIndex"]);

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  /**
   * Height of the viewport in pixels, a scrollbar is defined if height of list exceeds this value.
   */
  @Prop() panelScrollHeight?: string = "200px";

  /**
   * When enabled, a clear icon is displayed to clear the value.
   */
  @Prop() showClear?: boolean = false;

  /**
   * Whether to automatically manage layering.
   */
  @Prop({ mutable: true }) autoZIndex?: boolean = true;

  /**
   * Value of the dropdown list.
   */
  @Prop({ mutable: true }) value?: any = null;

  /**
   * When present, it specifies that the element should be disabled.
   */
  @Prop() disabled: boolean = false;

  /**
   * When present, it specifies that the element value cannot be changed.
   */
  @Prop() readonly: boolean = false;

  /** When present, the dropdown is required. */
  @Prop() required: boolean = false;

  /** Marks the dropdown as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the dropdown. */
  @Prop() helperText: string;

  /**
   * When present, list virtual scroller is enabled.
   */
  @Prop() virtualScroll: boolean = false;

  /**
   * Where the options panel is shown: `self` next to the dropdown, `body` in
   * the browser's top layer, so a scroll container (a table cell, a dialog
   * body) does not clip it.
   */
  @Prop() appendTo: "self" | "body" = "self";

  /**
   * Callback to invoke when value of dropdown changes.
   */
  @Event() valueChange?: EventEmitter<DropdownChangeEvent>;

  /** Emitted when the panel opens (`true`) or closes (`false`). */
  @Event() visibleChange: EventEmitter<boolean>;

  /**
   * Callback to invoke when dropdown overlay gets visible.
   */
  @Event() aOnPanelShow?: EventEmitter<DropdownPanelEvent>;

  /**
   * Callback to invoke when dropdown overlay before gets visible.
   */
  @Event() aOnPanelShowStart?: EventEmitter<DropdownPanelEvent>;

  /**
   * Callback to invoke when dropdown overlay gets hidden.
   */
  @Event() aOnPanelHide?: EventEmitter<DropdownPanelEvent>;

  /**
   * Callback to invoke when dropdown overlay before gets hidden.
   */
  @Event() aOnPanelHideStart?: EventEmitter<DropdownPanelEvent>;

  /**
   * Callback to invoke when dropdown gets focus.
   */
  @Event() aOnFocus?: EventEmitter<FocusEvent>;

  /**
   * Callback to invoke when dropdown loses focus.
   */
  @Event() aOnBlur?: EventEmitter<FocusEvent>;

  /**
   * Callback to invoke when component is clicked.
   */
  @Event() aOnClick?: EventEmitter<MouseEvent>;

  // the options can arrive after the value: a framework sets its props once the element
  // started (React after hydration), so the label follows either of them
  @Watch("options")
  @Watch("value")
  valueChanged() {
    if (Array.isArray(this.options)) {
      this.selectedItem = this.options.find((x) =>
        isEqual(x.value, this.value)
      );
      // before the first render there is no label to update yet
      if (!this.element.shadowRoot?.querySelector(".any-dropdown-label")) return;
      if (this.selectedItem && this.showClear) {
        const dropdownClearElement = this.element.shadowRoot.querySelector(
          ".any-dropdown-clear-icon"
        );
        if (dropdownClearElement)
          dropdownClearElement.innerHTML = Iconify.renderHTML(
            this.clearIcon,
            {}
          );
      }
      const labelEl = this.element.shadowRoot.querySelector(
        ".any-dropdown-label"
      ) as HTMLElement;
      if (
        this.selectedItem &&
        get(this.optionLabel.split("."), this.selectedItem) &&
        !this.hasSelectedItemSlot
      ) {
        labelEl.innerHTML = get(this.optionLabel.split("."), this.selectedItem);
        labelEl.classList.remove("any-placeholder");
      }

      if (isBlank(this.value) && !this.selectedItem) {
        labelEl.classList.add("any-placeholder");
        this.selectedOptionLabel = null;
        if (!this.hasSelectedItemSlot && this.placeholder) {
          labelEl.innerHTML = this.placeholder;
        }
      }
    }
  }

  @Listen("click", { target: "document" })
  handleClick(e) {
    // if (this.readonly) return;
    if (e.srcElement === this.element) {
      this.aOnClick.emit(e);
    }
    this.handleClickOutside(e);
  }

  @Watch("visible")
  visibleChanged(opened: boolean) {
    if (opened) this.openedAt = Date.now();
    this.visibleChange.emit(opened);
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("disabled")
  @Watch("readonly")
  lockedChanged() {
    if (this.disabled || this.readonly) this.visible = false;
  }

  connectedCallback() {
    this.falseAttributes.connect();
    this.deviceModeController.connect();
    this.fieldSlotsController.connect();
  }

  disconnectedCallback() {
    clearTimeout(this.typeaheadTimer);
    this.falseAttributes.disconnect();
    this.deviceModeController.disconnect();
    this.fieldSlotsController.disconnect();
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }
  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Opens the overlay. */
  @Method()
  async open(): Promise<void> {
    if (this.disabled || this.readonly) return;
    this.visible = true;
  }

  /** Closes the overlay. */
  @Method()
  async close(): Promise<void> {
    this.visible = false;
  }
  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    if (this.visible) this.openedAt = Date.now();
    this.dropdownWrapper = this.element.shadowRoot.querySelector(
      ".any-dropdown"
    ) as HTMLElement;
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    // const dropdownPanelClone = this.element.shadowRoot.querySelector(
    //   ".any-dropdown-panel-clone"
    // ) as HTMLElement;
    if (!isBlank(this.value)) {
      const labelEl = this.element.shadowRoot.querySelector(
        ".any-dropdown-label"
      ) as HTMLElement;
      if (this.selectedItem)
        if (this.showClear) {
          const dropdownClearElement = this.element.shadowRoot.querySelector(
            ".any-dropdown-clear-icon"
          );
          dropdownClearElement.innerHTML = Iconify.renderHTML(
            this.clearIcon,
            {}
          );
        }
      labelEl.classList.remove("any-placeholder");
      if (
        this.selectedItem &&
        get(this.optionLabel.split("."), this.selectedItem) &&
        !this.hasSelectedItemSlot
      ) {
        labelEl.innerHTML = get(this.optionLabel.split("."), this.selectedItem);
        labelEl.classList.remove("any-placeholder");
        //  this.selectedOptionLabel = label;
      }
    }
    // this.panelHeight = dropdownPanelClone.offsetHeight;
    // dropdownPanelClone.remove();
  }

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasItemSlot = !!this.element.querySelector('[slot="item"]');
    this.hasSelectedItemSlot = !!this.element.querySelector(
      '[slot="selectedItem"]'
    );

    this.loadIcons();
    if (!isBlank(this.value) && Array.isArray(this.options)) {
      this.selectedItem = this.options.find((x) =>
        isEqual(x.value, this.value)
      );
    }
  }

  async loadIcons() {
    await loadIcons([this.dropdownIcon, this.clearIcon]).catch((err) => {
      console.error("Failed to load icons:", err.missing);
    });
    const dropdownTriggerElement = this.element.shadowRoot?.querySelector(
      ".any-dropdown-trigger-icon"
    );
    // The dropdown may be gone (a closed table editor) before the icons load.
    if (!dropdownTriggerElement) return;
    dropdownTriggerElement.innerHTML = Iconify.renderHTML(
      this.dropdownIcon,
      {}
    );
  }

  private handleElementClick(e) {
    if (this.disabled || this.readonly) return;
    const overlay = this.element.shadowRoot.querySelector("any-overlay");
    const path = e.composedPath() as Element[];
    if (this.isMobile && overlay && path.includes(overlay)) {
      // In the sheet only a chosen option closes it; the backdrop, swipe,
      // Escape and the close button arrive as aOnDismiss.
      if (path.some((node) => node.classList?.contains("any-listbox-item"))) {
        this.visible = false;
        // The combobox the tap focused before the sheet opened, which the sheet also
        // returns the focus to when it closes: the focus moves once (#460).
        (this.element.shadowRoot.querySelector(".any-dropdown") as HTMLElement)?.focus();
      }
      return;
    }
    const multiselectClearElement = this.element.shadowRoot.querySelector(
      ".any-dropdown-clear-icon"
    );

    if (!e.composedPath().includes(multiselectClearElement)) {
      const overlayElement = this.element.shadowRoot
        .querySelector("any-listbox")
        .shadowRoot.querySelector(".any-listbox-header") as HTMLElement;
      if (!e.composedPath().includes(overlayElement)) {
        this.visible = !this.visible;
      }
      if (!this.visible) this.dropdownWrapper?.focus();
    } else {
      this.visible = false;
    }

    if (!this.visible) {
      const rippleElements = this.element.shadowRoot
        .querySelector("any-listbox")
        ?.shadowRoot.querySelectorAll("any-ripple-effect");

      rippleElements?.forEach((rippleElement) => {
        rippleElement.shadowRoot
          ?.querySelector(".any-ink")
          ?.classList.remove("any-ink-active");
      });
    }
  }

  handleClickOutside = (event: MouseEvent) => {
    if (Date.now() - this.openedAt < 250) return;
    const overlayElement = this.element.shadowRoot
      .querySelector("any-overlay")
      ?.shadowRoot.querySelector(".any-overlay");
    const clickedElement = event.target as HTMLElement;
    if (
      overlayElement &&
      !overlayElement.contains(clickedElement) &&
      !this.element.contains(clickedElement) &&
      !clickedElement.classList.contains(".any-element")
    ) {
      this.visible = false;
    }
    if (!this.element.contains(clickedElement) && this.textInput) {
      this.textInput.blur();
    }
  };

  onClearClick(_e: MouseEvent) {
    this.value = null;
    this.valueChange.emit({ originalEvent: _e, value: null });
    // this.focus = false;
  }

  private onValueChangeCallback(event) {
    // The inner listbox's event is composed: keep it inside, the dropdown
    // emits its own valueChange below.
    event.stopPropagation();
    if (event.detail.value == null || isEmpty(event.detail.originalEvent)) return;
    // The label of the chosen option (a click or a key in the list).
    const option = (Array.isArray(this.options) ? this.options : []).find((item) =>
      isEqual(this.optionValueOf(item), event.detail.value)
    );
    const label =
      option !== undefined
        ? this.optionLabelOf(option)
        : event.detail.originalEvent.currentTarget?.ariaLabel;
    const labelEl = this.element.shadowRoot.querySelector(
      ".any-dropdown-label"
    ) as HTMLElement;
    this.selectedOptionLabel = label;
    this.value = event.detail.value;
    this.valueChange.emit({
      originalEvent: event.detail.originalEvent,
      value: this.value,
    });
    if (this.selectedOptionLabel) {
      labelEl.classList.remove("any-placeholder");
    } else {
      labelEl.classList.add("any-placeholder");
    }
  }

  private getContent(slot: string, itemData?: any) {
    const node = this.element
      .querySelector('[slot="' + slot + '"]')
      .cloneNode(true) as HTMLElement;

    if (!itemData) {
      return node.innerHTML;
    }
    const newNode = findAndReplaceInnerHtml(node, itemData);

    return newNode.innerHTML;
  }

  private optionValueOf(option: any) {
    if (option === null || typeof option !== "object") return option;
    const value = get(this.optionValue.split("."), option);
    return value === undefined ? option.value : value;
  }

  private optionLabelOf(option: any) {
    if (option === null || typeof option !== "object") return option;
    return get(this.optionLabel.split("."), option);
  }

  /**
   * Keyboard: Arrow Up/Down pick the previous/next option (open or closed), Home
   * and End the first and last one, typed text the option that starts with it;
   * Space or Alt+Arrow Down opens, Enter, Escape and Alt+Arrow Up close the
   * open panel. Enter and Escape on a closed dropdown are left to the page
   * (a form or a table editor), so they are only handled while it is open.
   */
  private onKeyDown = (event: KeyboardEvent) => {
    if (this.disabled || this.readonly) return;
    const listbox = this.element.shadowRoot?.querySelector("any-listbox");
    if (listbox && event.composedPath().includes(listbox)) {
      this.onPanelKeyDown(event);
      return;
    }
    if (this.isMobile) {
      // the sheet has its own keys; on the closed field Space opens it
      if (event.key === " " && !this.visible) {
        event.preventDefault();
        this.visible = true;
      }
      return;
    }
    const open = this.visible;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        event.preventDefault();
        if (event.altKey) {
          this.visible = event.key === "ArrowDown";
          return;
        }
        this.selectByOffset(event.key === "ArrowDown" ? 1 : -1, event);
        return;
      case "Home":
      case "End":
        event.preventDefault();
        this.pick(event.key === "Home" ? this.enabledOptions()[0] : this.enabledOptions().pop(), event);
        return;
      case " ":
        event.preventDefault();
        // a space inside typed text ("New York") belongs to it
        if (this.typeahead && this.enabledOptions().some((option) => this.startsWith(option, `${this.typeahead} `)))
          this.selectByText(" ", event);
        else this.visible = !open;
        return;
      case "Enter":
      case "Escape":
        if (!open) return;
        event.preventDefault();
        this.visible = false;
        return;
      case "Tab":
        if (open) this.visible = false;
        return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      this.selectByText(event.key, event);
    }
  };

  /** Picks the next option whose label starts with the text typed without a pause. */
  private selectByText(key: string, originalEvent: Event) {
    clearTimeout(this.typeaheadTimer);
    this.typeaheadTimer = setTimeout(() => (this.typeahead = ""), 500);
    this.typeahead += key.toLowerCase();
    const options = this.enabledOptions();
    const current = options.findIndex((option) => isEqual(this.optionValueOf(option), this.value));
    // the first letter moves on from the current option, more letters may keep it
    const start = this.typeahead.length === 1 ? current + 1 : Math.max(current, 0);
    for (let step = 0; step < options.length; step++) {
      const option = options[(start + step) % options.length];
      if (!this.startsWith(option, this.typeahead)) continue;
      this.pick(option, originalEvent);
      return;
    }
  }

  private startsWith(option: any, text: string): boolean {
    return String(this.optionLabelOf(option) ?? "").toLowerCase().startsWith(text);
  }

  private enabledOptions(): any[] {
    return (Array.isArray(this.options) ? this.options : []).filter(
      (option) => !(option && typeof option === "object" && option.disabled)
    );
  }

  /**
   * Keys inside the panel (its filter or list): the listbox moves the active
   * option and selects it with Enter/Space; the dropdown then closes. Escape and
   * Alt+Arrow Up close the panel, Tab closes it and lets the focus move on.
   */
  private onPanelKeyDown(event: KeyboardEvent) {
    const close = () => {
      this.visible = false;
      this.dropdownWrapper?.focus();
    };
    switch (event.key) {
      case "Escape":
        event.preventDefault();
        close();
        return;
      case "ArrowUp":
        if (!event.altKey) return;
        event.preventDefault();
        close();
        return;
      case "Enter":
      case " ":
        // A selection the listbox made, or Enter in the filter.
        if (event.defaultPrevented || event.key === "Enter") {
          event.preventDefault();
          close();
        }
        return;
      case "Tab":
        this.visible = false;
        return;
    }
  }

  /** Selects the option `delta` steps from the current one and emits `valueChange`. */
  private selectByOffset(delta: number, originalEvent: Event) {
    const options = this.enabledOptions();
    if (!options.length) return;
    const index = options.findIndex((option) =>
      isEqual(this.optionValueOf(option), this.value)
    );
    const nextIndex =
      index < 0
        ? delta > 0
          ? 0
          : options.length - 1
        : Math.max(0, Math.min(options.length - 1, index + delta));
    this.pick(options[nextIndex], originalEvent);
  }

  /** Selects an option from the keyboard, emits `valueChange` and keeps it in view. */
  private pick(option: any, originalEvent: Event) {
    if (option === undefined || isEqual(this.optionValueOf(option), this.value)) return;
    this.selectedOptionLabel = this.optionLabelOf(option) ?? null;
    this.value = this.optionValueOf(option);
    this.valueChange.emit({ originalEvent, value: this.value });
    if (this.visible) this.scrollListToSelected();
  }

  /** The sheet asks to close (backdrop, swipe, Escape or the close button). */
  private onOverlayDismiss() {
    this.visible = false;
  }

  /**
   * Keeps the selected option in view in the anchored list, without scrolling the page. An
   * opening panel has no size in its first frames, so it waits until the list is laid out.
   */
  private scrollListToSelected() {
    const scroll = () => {
      if (!this.visible || !this.element.isConnected) return;
      const list = this.element.shadowRoot
        ?.querySelector("any-listbox")
        ?.shadowRoot?.querySelector(".any-listbox-list-wrapper") as HTMLElement;
      if (!list) return;
      if (!list.clientHeight) {
        requestAnimationFrame(scroll);
        return;
      }
      const option = list.querySelector(
        ".any-listbox-item.any-highlight, .any-listbox-item[aria-selected='true']"
      );
      if (!option) return;
      const box = list.getBoundingClientRect();
      const row = option.getBoundingClientRect();
      if (row.top < box.top) list.scrollTop -= box.top - row.top;
      else if (row.bottom > box.bottom) list.scrollTop += row.bottom - box.bottom;
    };
    requestAnimationFrame(scroll);
  }

  /** Scrolls the sheet so the selected option is in view. */
  private scrollSheetToSelected() {
    const overlay = this.element.shadowRoot.querySelector("any-overlay");
    const content = overlay?.shadowRoot?.querySelector(
      ".any-overlay-sheet-content"
    ) as HTMLElement;
    const selected = this.element.shadowRoot
      .querySelector("any-listbox")
      ?.shadowRoot?.querySelector(".any-listbox-item.any-highlight") as HTMLElement;
    if (!content || !selected) return;
    const box = content.getBoundingClientRect();
    const row = selected.getBoundingClientRect();
    content.scrollTop += row.top - box.top - (box.height - row.height) / 2;
  }

  onOverlayShowStart(e: CustomEvent) {
    if (this.isMobile) {
      requestAnimationFrame(() => this.scrollSheetToSelected());
    } else {
      this.scrollListToSelected();
    }
    if (this.filter) {
      const listbox = this.element.shadowRoot.querySelector(
        "any-listbox"
      ) as HTMLAnyListboxElement;
      listbox.setFilterInputFocus();
    }

    this.aOnPanelShowStart.emit(e);
  }

  onOverlayHideStart(e: CustomEvent) {
    this.aOnPanelHideStart.emit(e);
  }

  onOverlayHide(e: CustomEvent) {
    this.aOnPanelHide.emit(e);
  }

  onOverlayShow(e: CustomEvent) {
    this.aOnPanelShow.emit(e);
  }

  private syncFocusPart(focused: boolean) {
    // rendered (not set on the element), so a render while focused keeps it
    this.hasFocus = focused;
  }
  onFocusCallback(e: FocusEvent) {
    if (this.readonly) return;
    // console.log("event focus", e.composedPath());
    this.dropdownWrapper.classList.add("any-state-focus");
    this.syncFocusPart(true);

    this.aOnFocus.emit(e);
  }

  onFocusOutCallback(e: FocusEvent) {
    if (this.readonly) return;
    // console.log("event focus out", e);
    this.dropdownWrapper.classList.remove("any-state-focus");
    this.syncFocusPart(false);

    this.aOnBlur.emit(e);
  }

  render() {
    const { disabled, element, name, value } = this;

    setFormValue(this.internals, name, parseValue(value) ?? "", disabled);

    const ptContext = {
      props: this,
      state: {
        disabled,
        opened: this.visible,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("dropdown", "root", this.pt, ptContext, globalPT)
    );
    const labelPT = splitPT(
      getPT("dropdown", "label", this.pt, ptContext, globalPT)
    );
    const triggerPT = splitPT(
      getPT("dropdown", "trigger", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("dropdown", "panel", this.pt, ptContext, globalPT)
    );
    const fieldPT = (section: string) => splitPT(getPT("dropdown", section, this.pt, ptContext, globalPT));
    const fieldLabel = {
      label: this.label,
      floatLabel: this.floatLabel,
      id: `${this.inputId}-label`,
      htmlFor: this.inputId,
      part: "fieldLabel",
      pt: fieldPT("fieldLabel"),
      focus: () => this.dropdownWrapper?.focus(),
    };
    const mobile = this.isMobile;
    const sheetPT = mobile
      ? Object.fromEntries(
          SHEET_SECTIONS.map((section) => [
            section,
            getPT("dropdown", section, this.pt, ptContext, globalPT),
          ])
        )
      : undefined;

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        {renderStaticLabel(fieldLabel)}
        <div
          class={classNames(
            "any-field-row",
            this.showClear && "any-field-clearable",
            fieldClasses({
              label: this.label,
              floatLabel: this.floatLabel,
              animation: this.floatLabelAnimation,
              slots: this.fieldSlots,
              filled: !!this.selectedItem,
              opened: this.visible,
            })
          )}
        >
          {renderFloatLabel(fieldLabel)}
          {renderFieldSlot("fieldStart", this.fieldSlots, fieldPT("fieldStart"))}
          <div
            {...rootPT.attrs}
            part={classNames(
              "root",
              this.hasFocus && "rootFocused",
              rootPT.part
            )}
            style={mergeStyles(this.anyStyle, rootPT.style)}
            class={classNames(
              "any-component any-dropdown any-corner-all",
              this.invalid && "any-invalid",
              disabled && "any-disabled",
              this.styleClass,
              rootPT.class
            )}
            tabindex={this.anyTabIndex}
            role="combobox"
            aria-haspopup="listbox"
            aria-labelledby={this.label ? fieldLabel.id : undefined}
            aria-label={(!this.label && this.ariaLabel) || undefined}
            aria-required={this.required ? "true" : undefined}
            aria-describedby={this.helperText ? `-helper` : undefined}
            aria-expanded={String(!!this.visible)}
            aria-disabled={disabled ? "true" : undefined}
            aria-invalid={this.invalid ? "true" : undefined}
            onFocus={(e) => {
              this.onFocusCallback(e);
            }}
            onBlur={(e) => {
              this.onFocusOutCallback(e);
            }}
            onKeyDown={this.onKeyDown}
            onClick={(e) => this.handleElementClick(e)}
          >
            {this.hasSelectedItemSlot && this.selectedItem ? (
              <span
                {...labelPT.attrs}
                part={classNames("label", labelPT.part)}
                class={classNames(
                  "any-dropdown-label any-inputtext any-corner-all any-placeholder any-field-control",
                  labelPT.class
                )}
                style={labelPT.style}
              >
                <div
                  slot="selectedItem"
                  innerHTML={this.getContent("selectedItem", this.selectedItem)}
                ></div>
              </span>
            ) : (
              <span
                {...labelPT.attrs}
                part={classNames("label", labelPT.part)}
                innerHTML={
                  this.selectedOptionLabel
                    ? this.selectedOptionLabel
                    : // a labeled field without a placeholder keeps its height
                      this.placeholder || (this.label ? "&nbsp;" : this.placeholder)
                }
                class={classNames(
                  "any-dropdown-label any-inputtext any-corner-all any-placeholder any-field-control",
                  !this.selectedOptionLabel && "any-field-placeholder",
                  labelPT.class
                )}
                style={labelPT.style}
              ></span>
            )}
            <div class="any-hidden-accessible">
              <input
                type="text"
                ref={(el) => (this.textInput = el as HTMLInputElement)}
                // nothing is typed here: a phone must not raise its keyboard when the
                // focus returns to it (#460)
                inputMode="none"
                // the combobox around it is the one Tab stop; a click on the label lands
                // here and moves on to it
                tabindex={-1}
                aria-hidden="true"
                id={this.inputId}
                name={name}
                required={this.required}
                aria-invalid={this.invalid ? "true" : undefined}
                aria-describedby={this.helperText ? `-helper` : undefined}
                onFocus={() => this.dropdownWrapper?.focus()}
              />
            </div>
            {this.showClear && (
              <i
                class="any-dropdown-clear-icon iconify"
                style={{ display: this.selectedItem ? "block" : "none" }}
                onClick={(e) => this.onClearClick(e)}
              ></i>
            )}
            <div
              {...triggerPT.attrs}
              part={classNames("trigger", triggerPT.part)}
              class={classNames(
                "any-dropdown-trigger any-state-default any-corner-right",
                triggerPT.class
              )}
              style={triggerPT.style}
              aria-expanded={this.visible}
            >
              <span class="any-dropdown-trigger-icon iconify"></span>
            </div>
            <any-overlay
              {...panelPT.attrs}
              part={classNames("panel", panelPT.part)}
              class={classNames(
                panelPT.class,
                mobile && this.virtualScroll && "any-dropdown-sheet-fill"
              )}
              style={mergeStyles(
                !this.virtualScroll && !mobile
                  ? { "max-height": this.panelScrollHeight }
                  : undefined,
                panelPT.style
              )}
              target={this.element}
              visible={this.visible}
              appendTo={this.appendTo}
              deviceMode={this.resolvedDeviceMode}
              header={mobile ? this.header ?? this.label ?? this.placeholder ?? undefined : undefined}
              showClose={mobile}
              closeLabel={this.closeLabel}
              pt={sheetPT}
              unstyled={mobile ? this.isUnstyled : undefined}
              onAOnDismiss={() => this.onOverlayDismiss()}
              hideAnimation={this.hideAnimation}
              showAnimation={this.showAnimation}
              onAOnShowStart={(e) => this.onOverlayShowStart(e)}
              onAOnHideStart={(e) => this.onOverlayHideStart(e)}
              onAOnHide={(e) => this.onOverlayHide(e)}
              onAOnShow={(e) => this.onOverlayShow(e)}
            >
              <any-listbox
                exportparts="ink"
                name={name}
                disabled={this.disabled}
                readonly={this.readonly}
                options={this.options}
                optionLabel={this.optionLabel}
                optionValue={this.optionValue}
                value={value}
                filter={this.filter}
                checkmark={mobile}
                class={mobile && this.virtualScroll ? "any-listbox-fill" : undefined}
                scrollerHeight={
                  // In the sheet the list has no height of its own: the sheet
                  // content scrolls it ("none", not null: a null prop gives way to
                  // the listbox default before it hydrates), or, with virtual
                  // scroll, it fills the full-height sheet below the filter.
                  mobile
                    ? this.virtualScroll
                      ? "100%"
                      : "none"
                    : this.virtualScroll
                    ? this.panelScrollHeight
                    : undefined
                }
                virtualScroll={this.virtualScroll}
                onValueChange={(ev: any) => this.onValueChangeCallback(ev)}
              >
                {this.hasItemSlot && (
                  <div slot="item" innerHTML={this.getContent("item")}></div>
                )}
              </any-listbox>
            </any-overlay>
          </div>
          {renderFieldSlot("fieldEnd", this.fieldSlots, fieldPT("fieldEnd"))}
        </div>
        {this.helperText && (
          <small
            id={`-helper`}
            class={classNames("any-dropdown-helper", this.invalid && "any-invalid-helper")}
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}
let dropdownIds = 0;
