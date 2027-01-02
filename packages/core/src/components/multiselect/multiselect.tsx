import {
  AttrDeserialize,
  AttachInternals,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
  Listen,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { loadIcons } from "../../utils/load-icons";
import Iconify from "@iconify/iconify";
import { setFormValue } from "../../utils/helpers";
import { isEmpty } from "../../utils/lang";
import { ObjectUtils } from "../../utils/objectutils";
import { config } from "../../global/config";
import { TranslationKeys } from "../../utils/translation-keys";
import { findAndReplaceInnerHtml } from "../../utils/utils";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyMultiselectPassThroughOptions } from "./multiselect-pt";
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
import { parseJsonAttribute } from "../../utils/json-attribute";

/**
 * Detail of the MultiSelect panel events (`aOnPanelShow`, `aOnPanelHide`, ...): the event of
 * the inner `any-overlay`, whose own detail is the `OverlayAnimationDetail`.
 */
export type MultiSelectPanelEvent = CustomEvent<OverlayAnimationDetail>;

/** Detail of the MultiSelect `valueChange` event. */
export interface MultiSelectChangeEvent {
  /** The event that changed the value (`null` for a change without one). */
  originalEvent: Event | null;
  /** The selected values. */
  value: any[];
}

/** Pass Through sections forwarded to the mobile sheet of `any-overlay`. */
const SHEET_SECTIONS = [
  "backdrop",
  "sheet",
  "sheetHandle",
  "sheetHeader",
  "sheetContent",
  "sheetFooter",
] as const;

/** Rows of chips the mobile field shows before the rest collapse into "+N". */
const MOBILE_CHIP_ROWS = 2;

const parseValue = (value: any) => {
  if (value == null) {
    return undefined;
  }
  if (Array.isArray(value)) {
    return value.join(",");
  }
  return value.toString();
};

/**
 * MultiSelect is used to select multiple items from a collection.
 * In mobile mode (`deviceMode`) the options open in a bottom sheet with the
 * filter and "select all" at the top and a Done button below, and the selected
 * values show as chips that wrap in the field.
 *
 * @slot item - Custom content for an option row in the list.
 * @slot selectedItem - Custom content for the chip of a selected option.
 * @part chip - The root of each selected value's chip (`any-chip`) in the chip display.
 * @part ink - The ripple ink of an option (from the inner `any-listbox`).
 * @part root - Component root.
 * @part label - Selected values label.
 * @part trigger - Trigger container.
 * @part panel - Overlay panel.
 * @part fieldLabel - The label of the field (`label` is the part of the shown value).
 * @part fieldStart - The holder of the `fieldStart` slot inside the box.
 * @part fieldEnd - The holder of the `fieldEnd` slot inside the box.
 * @slot fieldStart - An icon or a button inside the box, before the text.
 * @slot fieldEnd - An icon or a button inside the box, after the text.
 */
@Component({
  tag: "any-multiselect",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "multiselect.scss",
  shadow: true,
})
export class AnyMultiselect {
  // private multiselectWrapper: HTMLElement;
  public lbValue: any = [];
  public valuesAsString: string;
  public _translations = config.get("translations") || {};
  private textInput?: HTMLInputElement;
  private chipResizeObserver?: ResizeObserver;
  private selectedItem: any = null;
  private hasItemSlot: boolean;
  // private hasSelectedItemSlot: boolean;

  @Element() private element: HTMLElement;


  @AttachInternals() internals: ElementInternals;

  private isUnstyled = false;

  /** Whether the panel is open; `visibleChange` reports every change. */
  @Prop({ mutable: true }) visible: boolean = false;

  private openedAt = 0;
  /** The panel was opened from the keyboard: focus the list once it shows. */
  private focusListOnShow = false;
  @State() focus: boolean;

  /**
   * Inline style of the element
   */
  @Prop() anyStyle?: any = null;

  /**
   * Pass Through options for the multiselect sections.
   */
  @Prop() pt?: AnyMultiselectPassThroughOptions = null;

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
   * with touch-sized rows and shows the selected values as chips that wrap,
   * `desktop` uses the anchored panel and `auto` follows the viewport and touch
   * input. Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Title of the mobile bottom sheet, also its accessible name. Falls back to
   * the placeholder.
   */
  @Prop() header?: string;

  /** Accessible label of the close button in the mobile sheet header. */
  @Prop() closeLabel: string = "Close";

  /** Label of the button that closes the mobile sheet after choosing. */
  @Prop() doneLabel: string = "Done";

  /** Which of the slots inside the box have content. */
  @State() fieldSlots: FieldSlots = emptyFieldSlots();

  private readonly fieldSlotsController = new FieldSlotsController(
    () => this.element,
    (slots) => (this.fieldSlots = slots)
  );

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** `<attribute>="false"` turns these default-true props off in HTML too (#446). */
  private readonly falseAttributes = new FalseAttributes(() => this.element, this, ["checkbox", "filter", "showToggleAll"]);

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
   * Index of the element in tabbing order
   */
  @Prop() anyTabIndex?: number = 0;

  /**
   * Icon class of the dropdown clear icon
   */
  @Prop() clearIcon?: string = "fa-solid:times";

  /**
   * When specified, allows selecting items with checkboxes
   */
  @Prop({ mutable: true }) checkbox: boolean = true;

  /**
   * When present, it specifies that the element should be disabled
   */
  @Prop() disabled: boolean = false;

  /**
   * Icon class of the dropdown icon
   */
  @Prop() dropdownIcon?: string = "fa-solid:chevron-down";

  /**
   * When specified, displays a filter input at header
   */
  @Prop({ mutable: true }) filter: boolean = true;

  /**
   * Whether to display options as grouped when nested options are provided
   */
  @Prop() group: boolean = false;

  /**
   * Identifier of the focus input to match a label defined for the component.
   */
  @Prop() inputId: string = `any-ms-${multiselectIds++}`;

  /**
   * Name of the dropdown input.
   */
  @Prop() name: string = this.inputId;

  /**
   * A property to uniquely identify a value in options
   */
  @Prop() dataKey: string = null;

  /**
   * Label of the field: it names the field for screen readers and stands above it, or in it with
   * `floatLabel`.
   */
  @Prop() label: string = null;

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
   * Default text to display when no option is selected
   */
  @Prop() placeholder?: string = null;

  /**
   * When specified, allows selecting items with checkboxes
   */
  @Prop() defaultLabel: string = this._translations?.[TranslationKeys.CHOOSE];

  /**
   * Name of the options field of an option group.
   */
  @Prop() optionGroupChildren: string = "items";

  /**
   * Name of the label field of an option
   */
  @Prop() optionLabel: string = "label";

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
   * Name of the value field of an option
   */
  @Prop() optionValue: string = "value";

  /**
   * Height of the viewport in pixels, a scrollbar is defined if height of list exceeds this value
   */
  @Prop() panelScrollHeight?: string = "200px";

  /**
   * When present, it specifies that the element value cannot be changed
   */
  @Prop() readonly: boolean = false;

  /** When present, the multiselect is required. */
  @Prop() required: boolean = false;

  /** Marks the multiselect as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the multiselect. */
  @Prop() helperText: string;

  /**
   * When present, list virtual scroller is enabled
   */
  @Prop() virtualScroll: boolean = false;

  /**
   * Keyframe name for the show animation.
   */
  @Prop() showAnimation?: string = "fadeScaleIn";

  /**
   * Transition options for the hide animation.
   */
  @Prop() hideAnimation?: string = "fadeScaleOut";

  /**
   * Value of the dropdown list
   */
  @Prop({ mutable: true }) value?: any = null;

  /**
   * Whether header checkbox is shown in multiple mode
   */
  @Prop({ mutable: true }) showToggleAll: boolean = true;

  /**
   * Callback to invoke when value of dropdown changes
   */
  @Event() valueChange?: EventEmitter<MultiSelectChangeEvent>;

  /** Emitted when the panel opens (`true`) or closes (`false`). */
  @Event() visibleChange: EventEmitter<boolean>;

  /**
   * When enabled, a clear icon is displayed to clear the value
   */
  @Prop() showClear?: boolean = false;

  /**
   * How the selected values are shown: a comma separated list, or removable
   * chips (Backspace removes the last chip while the field has focus). In mobile
   * mode the values always show as chips that wrap; they are changed in the sheet.
   */
  @Prop() display: "comma" | "chip" = "comma";

  /**
   * Callback to invoke when dropdown overlay gets visible
   */
  @Event() aOnPanelShow?: EventEmitter<MultiSelectPanelEvent>;

  /**
   * Callback to invoke when dropdown overlay before gets visible
   */
  @Event() aOnPanelShowStart?: EventEmitter<MultiSelectPanelEvent>;

  /**
   * Callback to invoke when dropdown overlay gets hidden
   */
  @Event() aOnPanelHide?: EventEmitter<MultiSelectPanelEvent>;

  /**
   * Callback to invoke when dropdown overlay before gets hidden
   */
  @Event() aOnPanelHideStart?: EventEmitter<MultiSelectPanelEvent>;

  /**
   * Callback to invoke when dropdown gets focus
   */
  @Event() aOnFocus?: EventEmitter<FocusEvent>;

  /**
   * Callback to invoke when dropdown loses focus
   */
  @Event() aOnBlur?: EventEmitter<FocusEvent>;

  /**
   * Callback to invoke when component is clicked
   */
  @Event() aOnClick?: EventEmitter<MouseEvent>;

  // the options can arrive after the value: a framework sets its props once the element
  // started (React after hydration), so the label follows either of them
  @Watch("options")
  @Watch("value")
  valueChanged() {
    this.updateLabel();
    this.selectedItem = this.value?.length;
    if (this.selectedItem && this.showClear) {
      const clearElement = this.element.shadowRoot.querySelector(
        ".any-multiselect-clear-icon"
      );
      if (clearElement)
        clearElement.innerHTML = Iconify.renderHTML(this.clearIcon, {});
    }
  }

  @Watch("visible")
  visibleChanged(opened: boolean) {
    if (opened) this.openedAt = Date.now();
    this.visibleChange.emit(opened);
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
    this.falseAttributes.disconnect();
    this.deviceModeController.disconnect();
    this.fieldSlotsController.disconnect();
    this.chipResizeObserver?.disconnect();
    this.chipResizeObserver = undefined;
  }

  componentDidRender() {
    this.fitChips();
  }

  /**
   * Mobile: keeps the chips to MOBILE_CHIP_ROWS rows. The chips that do not fit
   * are hidden and counted in a "+N" chip; measured from the rendered layout, so
   * it follows the field width, the label lengths and the font.
   */
  private fitChips() {
    const list = this.element.shadowRoot?.querySelector(
      ".any-multiselect-chip-list"
    ) as HTMLElement;
    const more = list?.querySelector(".any-multiselect-chip-more") as HTMLElement;
    if (!list || !more) {
      this.chipResizeObserver?.disconnect();
      this.chipResizeObserver = undefined;
      return;
    }
    if (!this.chipResizeObserver && typeof ResizeObserver !== "undefined") {
      let width = list.clientWidth;
      this.chipResizeObserver = new ResizeObserver(() => {
        if (list.clientWidth === width) return;
        width = list.clientWidth;
        this.fitChips();
      });
      this.chipResizeObserver.observe(list);
    }
    const chips = Array.from(
      list.querySelectorAll(".any-multiselect-chip")
    ) as HTMLElement[];
    chips.forEach((chip) => (chip.style.display = ""));
    more.style.display = "none";
    const rows = Array.from(new Set(chips.map((chip) => chip.offsetTop)));
    if (rows.length <= MOBILE_CHIP_ROWS) return;

    const lastRow = rows[MOBILE_CHIP_ROWS - 1];
    let visible = chips.filter((chip) => chip.offsetTop <= lastRow).length;
    const show = () => {
      chips.forEach((chip, index) => (chip.style.display = index < visible ? "" : "none"));
      const hidden = chips.length - visible;
      more.textContent = `+${hidden}`;
      more.title = `${hidden} more selected`;
    };
    more.style.display = "";
    show();
    // The counter needs room on the last row too.
    while (visible > 0 && more.offsetTop > lastRow) {
      visible--;
      show();
    }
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
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    if (this.selectedItem)
      if (this.showClear) {
        const multiselectClearElement = this.element.shadowRoot.querySelector(
          ".any-multiselect-clear-icon"
        );
        multiselectClearElement.innerHTML = Iconify.renderHTML(
          this.clearIcon,
          {}
        );
      }
    // this.multiselectWrapper = this.element.shadowRoot.querySelector(
    //   ".any-multiselect"
    // ) as HTMLElement;
  }

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasItemSlot = !!this.element.querySelector('[slot="item"]');
    // this.hasSelectedItemSlot = !!this.element.querySelector(
    //   '[slot="selectedItem"]'
    // );
    this.loadIcons();
    this.updateLabel();
  }

  async loadIcons() {
    await loadIcons([this.dropdownIcon, this.clearIcon]).catch((err) => {
      console.error("Failed to load icons:", err.missing);
    });
    const dropdownTriggerElement = this.element.shadowRoot.querySelector(
      ".any-dropdown-trigger-icon"
    );

    dropdownTriggerElement.innerHTML = Iconify.renderHTML(
      this.dropdownIcon,
      {}
    );
  }

  private handleElementClick(e) {
    if (this.disabled || this.readonly) return;
    const multiselectClearElement = this.element.shadowRoot.querySelector(
      ".any-multiselect-clear-icon"
    );

    // Removing a chip must not toggle the panel.
    if (
      e
        .composedPath()
        .some((node) => (node as HTMLElement).classList?.contains("any-chip-remove-icon"))
    ) {
      return;
    }
    if (!e.composedPath().includes(multiselectClearElement)) {
      const overlayElement = this.element.shadowRoot.querySelector(
        "any-overlay"
      ) as HTMLElement;
      if (!e.composedPath().includes(overlayElement)) {
        this.visible = !this.visible;
      }
      if (!this.visible) this.textInput.focus();
    } else {
      this.visible = false;
    }
  }

  @Listen("click", { target: "document" })
  handleClick(e: MouseEvent) {
    if (this.readonly) return;
    if (e.target === this.element) {
      this.aOnClick.emit(e);
    }
    this.handleOutsideClick(e);
  }

  handleOutsideClick = (event: MouseEvent) => {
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

  /** The sheet asks to close (backdrop, swipe, Escape or the close button). */
  private onOverlayDismiss() {
    this.visible = false;
  }

  /** The Done button of the mobile sheet. */
  private onDoneClick() {
    this.visible = false;
    this.textInput?.focus();
  }

  private onValueChangeCallback(event: CustomEvent) {
    // The inner listbox's event is composed: keep it inside, the multiselect
    // emits its own valueChange below.
    event.stopPropagation();
    if (!event.detail.value || isEmpty(event.detail.originalEvent)) return;
    this.value = event.detail.value;
    this.updateLabel();
    this.valueChange.emit({
      originalEvent: event.detail.originalEvent,
      value: this.value,
    });
  }

  updateLabel() {
    if (
      this.value &&
      this.options &&
      this.value.length
      // && this.displaySelectedLabel
    ) {
      let label = "";
      for (let i = 0; i < this.value.length; i++) {
        let itemLabel = this.findLabelByValue(this.value[i]);
        if (itemLabel) {
          if (label.length > 0) {
            label = label + ", ";
          }
          label = label + itemLabel;
        }
      }

      // if (
      //   this.value.length <= this.maxSelectedLabels ||
      //   this.selectedItemsLabel === "ellipsis"
      // ) {
      this.valuesAsString = label;
      // } else {
      //   let pattern = /{(.*?)}/;
      //   if (pattern.test(this.selectedItemsLabel)) {
      //     this.valuesAsString = this.selectedItemsLabel.replace(
      //       this.selectedItemsLabel.match(pattern)[0],
      //       this.value.length + ""
      //     );
      //   } else {
      //     this.valuesAsString = this.selectedItemsLabel;
      //   }
      // }
    } else {
      this.valuesAsString = this.placeholder || this.defaultLabel;
      // this.valuesAsString = this.defaultLabel;
    }
  }

  findLabelByValue(val: any): string {
    // a value can come before its options (see valueChanged)
    const options = Array.isArray(this.options) ? this.options : [];
    if (this.group) {
      let label = null;

      for (let i = 0; i < options.length; i++) {
        let subOptions = this.getOptionGroupChildren(options[i]);
        if (subOptions) {
          label = this.searchLabelByValue(val, subOptions);

          if (label) {
            break;
          }
        }
      }

      return label;
    } else {
      return this.searchLabelByValue(val, options);
    }
  }

  getOptionGroupChildren(optionGroup: any) {
    return this.optionGroupChildren
      ? ObjectUtils.resolveFieldData(optionGroup, this.optionGroupChildren)
      : optionGroup.items;
  }

  searchLabelByValue(val: any, options: any[]): string {
    let label = null;

    for (let i = 0; i < options.length; i++) {
      let option = options[i];
      let optionValue = this.getOptionValue(option);

      if (
        (val == null && optionValue == null) ||
        ObjectUtils.equals(val, optionValue, this.dataKey)
      ) {
        label = this.getOptionLabel(option);
        break;
      }
    }

    return label;
  }

  getOptionValue(option: any) {
    return this.optionValue
      ? ObjectUtils.resolveFieldData(option, this.optionValue)
      : !this.optionLabel && option && option.value !== undefined
      ? option.value
      : option;
  }

  getOptionLabel(option: any) {
    return this.optionLabel
      ? ObjectUtils.resolveFieldData(option, this.optionLabel)
      : option && option.label != undefined
      ? option.label
      : option;
  }

  onOverlayShowStart(e: CustomEvent) {
    // On a phone a focused filter would raise the keyboard over the options.
    const listbox = this.element.shadowRoot.querySelector(
      "any-listbox"
    ) as HTMLAnyListboxElement;
    if (this.filter && !this.isMobile) {
      listbox.setFilterInputFocus();
    } else if (this.focusListOnShow) {
      // Opened from the keyboard: the list takes the focus.
      listbox.setFocus();
    }
    this.focusListOnShow = false;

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

  onFocusCallback(e: FocusEvent) {
    if (this.readonly) return;
    this.focus = true;

    this.aOnFocus.emit(e);
  }

  onFocusOutCallback(e: FocusEvent) {
    if (this.readonly) return;
    this.focus = false;

    this.aOnBlur.emit(e);
  }

  /** Removes one selected value, as a chip remove or Backspace does. */
  private removeValue(item: any, event: Event) {
    if (this.disabled || this.readonly || !Array.isArray(this.value)) return;
    this.value = this.value.filter(
      (current) => !ObjectUtils.equals(current, item, this.dataKey)
    );
    this.valueChange.emit({ originalEvent: event, value: this.value });
  }

  /**
   * Keyboard on the closed field: Arrow Down, Space, Enter or Alt+Arrow Down
   * open the panel and move the focus into the list (or its filter), where the
   * listbox handles the keys. Escape or Alt+Arrow Up anywhere in the panel
   * closes it and returns the focus to the field.
   */
  private onRootKeyDown = (event: KeyboardEvent) => {
    if (this.disabled || this.readonly) return;
    const open = this.visible;
    if (!open) {
      if (event.target !== this.textInput) return;
      const opens =
        event.key === "ArrowDown" || event.key === " " || event.key === "Enter";
      if (!opens) return;
      event.preventDefault();
      this.focusListOnShow = true;
      this.visible = true;
      return;
    }
    if (event.key === "Escape" || (event.altKey && event.key === "ArrowUp")) {
      event.preventDefault();
      event.stopPropagation();
      this.visible = false;
      this.textInput?.focus();
    } else if (event.key === "Tab") {
      // Tab moves between the field, the filter and the list; the panel
      // closes once the focus leaves the multiselect.
      setTimeout(() => {
        if (!this.element.matches(":focus-within")) this.visible = false;
      });
    }
  };

  private onInputKeyDown(event: KeyboardEvent) {
    if (
      event.key === "Backspace" &&
      this.display === "chip" &&
      !this.visible &&
      Array.isArray(this.value) &&
      this.value.length
    ) {
      event.preventDefault();
      this.removeValue(this.value[this.value.length - 1], event);
    }
  }

  private renderChips() {
    // Mobile chips are not removable: their icon is no touch target, and the
    // sheet is where the values change.
    const removable = !this.disabled && !this.readonly && !this.isMobile;
    const chips = (this.value as any[]).map((item) => {
      const label = this.findLabelByValue(item) ?? String(item);
      return (
        <any-chip
          key={String(item)}
          class="any-multiselect-chip"
          exportparts="root: chip"
          label={label}
          removable={removable}
          anyTabIndex={-1}
          onAOnRemove={(event: CustomEvent) => {
            event.preventDefault();
            this.removeValue(item, event.detail.originalEvent);
          }}
        ></any-chip>
      );
    });
    if (!this.isMobile) return chips;
    // Filled in by fitChips() when the chips need more than two rows.
    return [
      ...chips,
      <span
        key="any-multiselect-chip-more"
        class="any-multiselect-chip-more"
        style={{ display: "none" }}
      ></span>,
    ];
  }

  onClearClick(_e: MouseEvent) {
    this.value = [];
    this.focus = false;
    this.valueChange.emit({ originalEvent: _e, value: [] });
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

  render() {
    const {
      disabled,
      anyStyle,
      focus,
      readonly,
      element,
      name,
      value,
      filter,
      checkbox,
      valuesAsString,
      defaultLabel,
      placeholder,
      dataKey,
      options,
    } = this;

    setFormValue(this.internals, name, value ? parseValue(value) : "", disabled);

    const ptContext = {
      props: this,
      state: {
        disabled,
        focus: this.focus,
        opened: this.visible,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("multiselect", "root", this.pt, ptContext, globalPT)
    );
    const labelPT = splitPT(
      getPT("multiselect", "label", this.pt, ptContext, globalPT)
    );
    const triggerPT = splitPT(
      getPT("multiselect", "trigger", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("multiselect", "panel", this.pt, ptContext, globalPT)
    );
    const fieldPT = (section: string) => splitPT(getPT("multiselect", section, this.pt, ptContext, globalPT));
    const fieldLabel = {
      label: this.label,
      floatLabel: this.floatLabel,
      id: `${this.inputId}-label`,
      htmlFor: this.inputId,
      part: "fieldLabel",
      pt: fieldPT("fieldLabel"),
      focus: () => this.textInput?.focus(),
    };
    const mobile = this.isMobile;
    const sheetPT = mobile
      ? Object.fromEntries(
          SHEET_SECTIONS.map((section) => [
            section,
            getPT("multiselect", section, this.pt, ptContext, globalPT),
          ])
        )
      : undefined;
    const chips = this.display === "chip" || mobile;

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
              filled: Array.isArray(value) && value.length > 0,
              opened: this.visible,
            })
          )}
        >
          {renderFloatLabel(fieldLabel)}
          {renderFieldSlot("fieldStart", this.fieldSlots, fieldPT("fieldStart"))}
          <div
            {...rootPT.attrs}
            part={classNames("root", rootPT.part)}
            class={classNames(
              "any-component any-multiselect any-corner-all",
              this.invalid && "any-invalid",
              disabled && "any-disabled",
              focus && "any-focus",
              this.styleClass,
              rootPT.class
            )}
            style={mergeStyles(anyStyle, rootPT.style)}
            onClick={(e) => this.handleElementClick(e)}
            onKeyDown={this.onRootKeyDown}
          >
            <div class="any-hidden-accessible">
              <input
                type="text"
                ref={(el) => (this.textInput = el as HTMLInputElement)}
                // the combobox the focus returns to after the sheet or the panel closes;
                // nothing is typed here, so a phone must not raise its keyboard (#460)
                inputMode="none"
                tabindex={this.anyTabIndex}
                id={this.inputId}
                name={name}
                required={this.required}
                role="combobox"
                aria-haspopup="listbox"
                aria-expanded={this.visible ? "true" : "false"}
                aria-label={this.label ? undefined : this.placeholder ?? this.defaultLabel ?? undefined}
                aria-invalid={this.invalid ? "true" : undefined}
                aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
                onKeyDown={(e) => this.onInputKeyDown(e)}
                onFocus={(e) => {
                  this.onFocusCallback(e);
                }}
                onBlur={(e) => {
                  this.onFocusOutCallback(e);
                }}
              />
            </div>
            <div class={"any-multiselect-label-container"}>
              <div
                {...labelPT.attrs}
                part={classNames("label", labelPT.part)}
                class={classNames(
                  "any-multiselect-label any-field-control",
                  chips && "any-multiselect-label-chips",
                  !(Array.isArray(value) && value.length) && "any-field-placeholder",
                  (valuesAsString === defaultLabel ||
                    valuesAsString === placeholder) &&
                    "any-placeholder",
                  labelPT.class
                )}
                style={labelPT.style}
              >
                {chips && Array.isArray(value) && value.length && options
                  ? <span class="any-multiselect-chip-list">{this.renderChips()}</span>
                  : (
                    <span class="any-multiselect-label-text">
                      {this.valuesAsString || (this.label ? "\u00a0" : undefined)}
                    </span>
                  )}
              </div>
            </div>
            {this.showClear && (
              <i
                class="any-multiselect-clear-icon iconify"
                style={{ display: this.selectedItem ? "block" : "none" }}
                onClick={(e) => this.onClearClick(e)}
              ></i>
            )}
            <div
              {...triggerPT.attrs}
              part={classNames("trigger", triggerPT.part)}
              class={classNames(
                "any-multiselect-trigger any-state-default any-corner-right",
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
                mobile && this.virtualScroll && "any-multiselect-sheet-fill"
              )}
              style={mergeStyles(
                !this.virtualScroll && !mobile
                  ? { "max-height": this.panelScrollHeight }
                  : undefined,
                panelPT.style
              )}
              target={this.element}
              visible={this.visible}
              deviceMode={this.resolvedDeviceMode}
              header={
                mobile
                  ? this.header ?? this.label ?? this.placeholder ?? this.defaultLabel ?? undefined
                  : undefined
              }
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
                disabled={disabled}
                readonly={readonly}
                options={options}
                optionLabel={this.optionLabel}
                optionValue={this.optionValue}
                value={value}
                multiple={true}
                checkbox={checkbox}
                filter={filter}
                dataKey={dataKey}
                showToggleAll={this.showToggleAll}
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
              {mobile && (
                <div slot="footer" class="any-multiselect-sheet-footer">
                  <any-button
                    class="any-multiselect-done"
                    label={this.doneLabel}
                    onClick={() => this.onDoneClick()}
                  ></any-button>
                </div>
              )}
            </any-overlay>
          </div>
          {renderFieldSlot("fieldEnd", this.fieldSlots, fieldPT("fieldEnd"))}
        </div>
        {this.helperText && (
          <small
            id={`${this.inputId}-helper`}
            class={classNames("any-multiselect-helper", this.invalid && "any-invalid-helper")}
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}

let multiselectIds = 0;
