import {
  AttrDeserialize,
  AttachInternals,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Listen,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { findAndReplaceInnerHtml, get } from "../../utils/utils";
import { isEqual } from "../../utils/lang";
import { setFormValue } from "../../utils/helpers";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import type { AnyAutocompletePassThroughOptions } from "./autocomplete-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { FalseAttributes } from "../../utils/false-attributes";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";
import {
  emptyFieldSlots,
  fieldClasses,
  FieldSlots,
  FieldSlotsController,
  renderFieldSlot,
  renderFloatLabel,
  renderStaticLabel,
} from "../../utils/form-field";

/** Pass Through sections forwarded to the full-screen search of `any-overlay`. */
const SHEET_SECTIONS = ["sheet", "sheetHeader", "sheetContent", "sheetFooter"] as const;

/** Rows of chips the mobile field shows before the rest collapse into "+N". */
const MOBILE_CHIP_ROWS = 2;

const autocompleteIds = { current: 0 };

/** Writes `value` into an input whose text differs from it. */
function syncInputElement(input: HTMLInputElement | undefined, value: string) {
  if (input && input.value !== value) input.value = value;
}

/**
 * AutoComplete/Combobox with free-text search, local or async suggestions,
 * optional custom values and overlay navigation. With `multiple` the chosen
 * options show as chips in the field; `dropdown` adds a button that lists the
 * suggestions without typing. In mobile mode (`deviceMode`) the field opens a
 * full-screen search: the search input stays at the top, above the on-screen
 * keyboard, with touch-sized suggestions below it.
 *
 * @part root - The component root.
 * @part input - The text input.
 * @part container - Multiple selection: the field box with the chips and the input.
 * @part chip - Multiple selection: the chip of a chosen option (in the field and the mobile search).
 * @part dropdownButton - The button that shows the suggestions without typing (`dropdown`).
 * @part searchChips - Mobile, multiple selection: the chosen chips above the suggestions.
 * @part panel - The suggestions overlay panel.
 * @part loading - The loading state.
 * @part empty - The empty results state.
 * @part helper - Helper or error text.
 * @part search - Mobile: the search input at the top of the full-screen search.
 * @part label - The label of the field (`label`).
 * @part fieldStart - The holder of the `fieldStart` slot inside the box.
 * @part fieldEnd - The holder of the `fieldEnd` slot inside the box.
 * @slot fieldStart - An icon or a button inside the box, before the text.
 * @slot fieldEnd - An icon or a button inside the box, after the text.
 */
@Component({
  tag: "any-autocomplete",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "autocomplete.scss",
  shadow: true,
})
export class AnyAutocomplete {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** Suggestions shown in the overlay. */
  @Prop() options: any[] = [];

  /** Reads `options` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("options")
  protected optionsFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /** Name of the label field of an option. */
  @Prop() optionLabel: string = "label";

  /** Name of the value field of an option. */
  @Prop() optionValue: string = "value";

  /**
   * Controlled selected value: the option value, or with `multiple` an array of
   * option values (a custom value is the typed text).
   */
  @Prop({ mutable: true }) value: any = null;

  /**
   * Multiple selection: the value is an array and every chosen option shows as
   * a chip in the field, before the query input. A suggestion that is already
   * chosen is marked in the list and choosing it again removes it. Backspace in
   * an empty query removes the last chip; Arrow Left and Right move through the
   * chips and Backspace or Delete removes the active one. With `allowCustom`,
   * Enter adds the typed text. In mobile mode the search stays open while
   * options are picked, shows the chips above the suggestions and closes with
   * Done.
   */
  @Prop() multiple: boolean = false;

  /**
   * Shows a button in the field that opens the suggestions without typing (it
   * ignores `minLength`).
   */
  @Prop() dropdown: boolean = false;

  /**
   * What the dropdown button lists: `blank` every option (`aOnQuery` gets an
   * empty query), `current` the suggestions for the typed text.
   */
  @Prop() dropdownMode: "blank" | "current" = "blank";

  /** Accessible label of the dropdown button. */
  @Prop() dropdownLabel: string = "Show suggestions";

  /** Mobile, multiple selection: the label of the button that closes the search. */
  @Prop() doneLabel: string = "Done";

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

  /** Placeholder text for the input. */
  @Prop() placeholder: string = "";

  /** Input id used by labels and aria-describedby. */
  @Prop() inputId: string = `any-ac-${autocompleteIds.current++}`;

  /** Form field name. */
  @Prop() name: string = this.inputId;

  /** Whether the component is disabled. */
  @Prop() disabled: boolean = false;

  /** Whether the input is read-only. */
  @Prop() readonly: boolean = false;

  /** Whether the field is required. */
  @Prop() required: boolean = false;

  /** Whether the field is invalid. */
  @Prop() invalid: boolean = false;

  /** Helper or error message. */
  @Prop() helperText: string;

  /** Allow a custom value that is not one of the options. */
  @Prop() allowCustom: boolean = false;

  /** Minimum typed characters before suggestions are shown. */
  @Prop() minLength: number = 0;

  /** Debounce delay in milliseconds for the query event. */
  @Prop() delay: number = 0;

  /** Filter mode used for local options. */
  @Prop() filterMatchMode: "contains" | "startsWith" | "endsWith" | "equals" = "contains";

  /** Whether local options are filtered by the typed query. */
  @Prop({ mutable: true }) filter: boolean = true;

  /** Whether suggestions are loading. */
  @Prop() loading: boolean = false;

  /** Message shown when no suggestions match. */
  @Prop() emptyMessage: string = "No results";

  /** Show a clear button when there is a value. */
  @Prop() showClear: boolean = false;

  /** Overlay show animation name. */
  @Prop() showAnimation: string = "fadeScaleIn";

  /** Overlay hide animation name. */
  @Prop() hideAnimation: string = "fadeScaleOut";

  /** Height of the suggestions list. */
  @Prop() panelScrollHeight: string = "200px";

  /** Inline style for the root. */
  @Prop() anyStyle: any = null;

  /** Style class for the root. */
  @Prop() styleClass: string = null;

  /** Pass Through options. */
  @Prop() pt?: AnyAutocompletePassThroughOptions = null;

  /** Global unstyled mode. */
  @Prop() unstyled?: boolean = undefined;

  /** External styles applied to shadow parts. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` opens a full-screen search with the
   * input at the top and touch-sized suggestions, `desktop` the anchored panel
   * and `auto` follows the viewport and touch input. Inherits the closest
   * ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Title of the mobile full-screen search, also its accessible name. Falls back
   * to the placeholder.
   */
  @Prop() header?: string;

  /** Accessible label of the close button of the mobile full-screen search. */
  @Prop() closeLabel: string = "Close";

  /** Emitted when the selected value changes. */
  @Event() valueChange: EventEmitter<any>;

  /** Emitted with the current typed query for async suggestions. */
  @Event() aOnQuery: EventEmitter<{ query: string }>;

  /** Emitted when the input receives focus. */
  @Event() aOnFocus: EventEmitter<FocusEvent>;

  /** Emitted when the input loses focus. */
  @Event() aOnBlur: EventEmitter<FocusEvent>;

  /** Emitted when the clear button is used. */
  @Event() aOnClear: EventEmitter<void>;

  @State() inputValue: string = "";
  @State() isOpened: boolean = false;
  @State() activeIndex: number = -1;
  @State() hasItemSlot: boolean = false;
  /** Which of the slots inside the box have content. */
  @State() fieldSlots: FieldSlots = emptyFieldSlots();

  private readonly fieldSlotsController = new FieldSlotsController(
    () => this.element,
    (slots) => (this.fieldSlots = slots)
  );

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";
  /** Multiple selection: the chip the arrow keys made active (-1: the input). */
  @State() activeChip: number = -1;
  /**
   * The suggestions were opened with the dropdown button: `blank` lists every
   * option; both skip `minLength`. Typing returns to the regular suggestions.
   */
  @State() dropdownSource: "blank" | "current" | null = null;

  /** `<attribute>="false"` turns these default-true props off in HTML too (#446). */
  private readonly falseAttributes = new FalseAttributes(() => this.element, this, ["filter"]);

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => {
      // A presentation change closes the open panel or search.
      if (mode !== this.resolvedDeviceMode && this.isOpened) this.close();
      this.resolvedDeviceMode = mode;
    },
    () => this.element
  );

  private searchInput?: HTMLInputElement;

  private isUnstyled = false;
  private listbox: HTMLElement;
  private input: HTMLInputElement;
  private queryTimer: number;
  private blurTimer: number;
  /** Labels of the chosen options, for chips whose option left `options` (async). */
  private chosenLabels = new Map<any, string>();
  private chipResizeObserver?: ResizeObserver;
  /** The field box size the chips were last fitted to. */
  private fittedSize = "";
  /** The focused input was replaced by a `multiple` change: focus the new one. */
  private refocusInput = false;
  /** The `multiple` the field was last rendered with. */
  private renderedMultiple: boolean;
  /** The text the field input was last rendered with. */
  private renderedFieldValue = "";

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

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.syncInputValue();
    this.hasItemSlot = !!this.element.querySelector('[slot="item"]');
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  componentDidUpdate() {
    if (this.isOpened && this.activeIndex >= 0) this.highlightActive();
  }

  componentWillRender() {
    // `multiple` moves the input into (or out of) the chip box, so it is
    // rendered anew: a focused input gets the focus back once it is there.
    this.refocusInput =
      this.renderedMultiple !== this.multiple &&
      !!this.input &&
      this.element.shadowRoot?.activeElement === this.input;
  }

  componentDidRender() {
    this.renderedMultiple = this.multiple;
    // A query the component sets while the render of an input event is still
    // pending (a pick right after typing) equals the last rendered value, so
    // the vdom leaves the element alone: write what was rendered.
    syncInputElement(this.input, this.renderedFieldValue);
    syncInputElement(this.searchInput, this.inputValue);
    this.fitChips();
    if (this.refocusInput) {
      this.refocusInput = false;
      this.input?.focus();
    }
  }

  componentWillUnmount() {
    window.clearTimeout(this.queryTimer);
    window.clearTimeout(this.blurTimer);
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  @Watch("value")
  valueChanged() {
    this.syncInputValue();
    this.hasItemSlot = !!this.element.querySelector('[slot="item"]');
  }

  @Watch("disabled")
  @Watch("readonly")
  disabledChanged() {
    if (this.disabled || this.readonly) {
      this.activeChip = -1;
      this.dismissSearch();
    }
  }

  @Watch("multiple")
  multipleChanged() {
    this.activeChip = -1;
    this.close();
    // single: the field shows the value's label; multiple: the query starts empty
    if (this.multiple) this.inputValue = "";
    else this.syncInputValue();
  }

  /** The chosen values (multiple selection); a single value counts as one. */
  private get selectedValues(): any[] {
    const value = this.value;
    if (Array.isArray(value)) return value;
    return value === null || value === undefined || value === "" ? [] : [value];
  }

  private optionValueOf(option: any) {
    return get(this.optionValue.split("."), option);
  }

  private optionLabelOf(option: any): string {
    return String(get(this.optionLabel.split("."), option) ?? "");
  }

  /** The label of a chosen value: its option, the label it was chosen with, or the value. */
  private labelOf(value: any): string {
    const option = (this.options ?? []).find((item) => isEqual(this.optionValueOf(item), value));
    if (option) return this.optionLabelOf(option);
    return this.chosenLabels.get(value) ?? String(value);
  }

  private isChosen(value: any) {
    return this.selectedValues.some((item) => isEqual(item, value));
  }

  /** Suggestions shown although the query is shorter than `minLength`. */
  private get showsSuggestions() {
    return this.dropdownSource !== null || this.inputValue.length >= this.minLength;
  }

  private get filteredOptions(): any[] {
    const options = this.options ?? [];
    if (!this.filter || !this.inputValue || this.dropdownSource === "blank") return options;
    const query = this.inputValue.toLocaleLowerCase();
    return options.filter((option) => {
      const label = String(get(this.optionLabel.split("."), option) ?? "").toLocaleLowerCase();
      if (this.filterMatchMode === "startsWith") return label.startsWith(query);
      if (this.filterMatchMode === "endsWith") return label.endsWith(query);
      if (this.filterMatchMode === "equals") return label === query;
      return label.includes(query);
    });
  }

  private syncInputValue() {
    // multiple: the input holds the query, the value shows as chips
    if (this.multiple) return;
    if (this.value === null || this.value === undefined || this.value === "") {
      this.inputValue = "";
      return;
    }
    const option = (this.options ?? []).find(
      (item) => get(this.optionValue.split("."), item) === this.value
    );
    this.inputValue = option
      ? String(get(this.optionLabel.split("."), option))
      : String(this.value);
  }

  private open() {
    if (this.disabled || this.readonly) return;
    if (this.isMobile) {
      this.openSearch();
      return;
    }
    if (!this.showsSuggestions) {
      this.close();
      return;
    }
    if (!this.isOpened) this.activeIndex = -1;
    this.isOpened = true;
  }

  private close() {
    this.isOpened = false;
    this.activeIndex = -1;
    this.dropdownSource = null;
    this.clearActiveHighlight();
  }

  /** Mobile: opens the full-screen search, its query starting from the field text. */
  private openSearch() {
    if (this.disabled || this.readonly || this.isOpened) return;
    this.activeIndex = -1;
    this.isOpened = true;
  }

  /**
   * Closes without choosing (on a phone: the close button, Escape, back): the
   * mobile field shows the current value again.
   */
  private dismissSearch() {
    if (!this.isOpened) return;
    this.close();
    if (!this.isMobile) return;
    // multiple: every pick is already applied, the next search starts empty
    if (this.multiple) this.inputValue = "";
    else this.syncInputValue();
  }

  /**
   * The dropdown button: lists the suggestions without typing (`blank`: every
   * option, `current`: those for the typed text), or closes the open panel.
   * Its mousedown keeps the focus in the input, so the panel does not close
   * on blur first.
   */
  private onDropdownClick(event: MouseEvent) {
    event.stopPropagation();
    if (this.disabled || this.readonly) return;
    if (this.isOpened && !this.isMobile) {
      this.close();
      return;
    }
    window.clearTimeout(this.queryTimer);
    const source = this.dropdownMode === "current" ? "current" : "blank";
    this.dropdownSource = source;
    this.aOnQuery.emit({ query: source === "blank" ? "" : this.inputValue });
    if (this.isMobile) {
      this.openSearch();
      return;
    }
    this.activeIndex = -1;
    this.clearActiveHighlight();
    this.isOpened = true;
    this.input?.focus();
  }

  /**
   * Mobile: the search input takes the focus (its `autofocus` tells the sheet);
   * the text it starts from is selected, so typing replaces it. Selecting
   * waits a frame for the input to render; with a hardware keyboard the user
   * may have typed by then, and selecting would let the next key replace what
   * was typed ("an" became "n"), so only the untouched start text is selected.
   */
  private onSearchShowStart() {
    if (!this.isMobile) return;
    const startText = this.inputValue;
    requestAnimationFrame(() => {
      const input = this.searchInput;
      if (input && input.value === startText && this.inputValue === startText) input.select();
    });
  }

  /** Mobile: tapping the field opens the search. */
  private handleTriggerClick() {
    if (this.isMobile) this.openSearch();
  }

  /**
   * Multiple selection: a click on the field box (not on a chip) focuses the
   * input, or on a phone opens the search.
   */
  private onContainerClick(event: MouseEvent) {
    if (this.disabled) return;
    const onChip = (event.composedPath() as Element[]).some(
      (node) => node.tagName === "ANY-CHIP"
    );
    if (this.isMobile) {
      this.openSearch();
      return;
    }
    if (!onChip && event.target !== this.input) this.input?.focus();
  }

  /** Mobile: Enter, Space and Arrow Down on the field open the search. */
  private handleTriggerKeyDown(event: KeyboardEvent) {
    if (this.disabled || this.readonly) return;
    if (event.key === "Enter" || event.key === " " || event.key === "ArrowDown") {
      event.preventDefault();
      this.openSearch();
    }
  }

  private emitQuery() {
    window.clearTimeout(this.queryTimer);
    if (this.inputValue.length < this.minLength) return;
    if (this.delay > 0) {
      this.queryTimer = window.setTimeout(() => {
        this.aOnQuery.emit({ query: this.inputValue });
      }, this.delay);
    } else {
      this.aOnQuery.emit({ query: this.inputValue });
    }
  }

  private handleInput(event: Event) {
    if (this.disabled || this.readonly) return;
    this.inputValue = (event.target as HTMLInputElement).value;
    this.activeIndex = -1;
    this.activeChip = -1;
    this.dropdownSource = null;
    this.emitQuery();
    // The full-screen search stays open while the query is edited.
    if (this.isMobile) {
      this.clearActiveHighlight();
      return;
    }
    if (this.inputValue.length >= this.minLength) {
      this.isOpened = true;
    } else {
      this.close();
    }
    this.clearActiveHighlight();
  }

  private handleFocus(event: FocusEvent) {
    if (this.disabled || this.readonly) return;
    window.clearTimeout(this.blurTimer);
    this.aOnFocus.emit(event);
    // On a phone the field opens the search only when tapped.
    if (this.isMobile) return;
    if (this.showsSuggestions) {
      this.isOpened = true;
    }
  }

  private handleBlur(event: FocusEvent) {
    this.aOnBlur.emit(event);
    window.clearTimeout(this.blurTimer);
    this.activeChip = -1;
    // The focus moved into the full-screen search, which closes on its own terms.
    if (this.isMobile) return;
    this.blurTimer = window.setTimeout(() => {
      // multiple: a custom value is added with Enter, not by leaving the field
      if (this.allowCustom && !this.multiple) this.commitCustom();
      this.close();
    }, 130);
  }

  private commitCustom() {
    const value = this.inputValue.trim();
    if (!value) return;
    if (this.multiple) {
      this.addCustom(value);
      return;
    }
    const exists = (this.options ?? []).some(
      (option) => String(get(this.optionLabel.split("."), option)) === value
    );
    if (exists) return;
    this.value = value;
    this.valueChange.emit(value);
  }

  /**
   * Multiple selection: adds the typed text, or the option it names, as a
   * chip; the query empties.
   */
  private addCustom(text: string) {
    const option = (this.options ?? []).find(
      (item) => this.optionLabelOf(item).toLocaleLowerCase() === text.toLocaleLowerCase()
    );
    const value = option ? this.optionValueOf(option) : text;
    if (!this.isChosen(value)) {
      this.chosenLabels.set(value, option ? this.optionLabelOf(option) : text);
      this.setValues([...this.selectedValues, value]);
    }
    this.inputValue = "";
    this.emitQuery();
  }

  private setValues(values: any[]) {
    this.value = values;
    this.valueChange.emit(values);
  }

  /**
   * Multiple selection: adds an option, or removes it when it is already
   * chosen. On a desktop the query empties and the input keeps the focus
   * (the list stays open while `minLength` allows); on a phone the search
   * stays as it is, so several suggestions can be picked.
   */
  private toggleOption(option: any) {
    if (!option || this.disabled || this.readonly) return;
    const value = this.optionValueOf(option);
    if (this.isChosen(value)) {
      this.setValues(this.selectedValues.filter((item) => !isEqual(item, value)));
    } else {
      this.chosenLabels.set(value, this.optionLabelOf(option));
      this.setValues([...this.selectedValues, value]);
    }
    if (this.isMobile) return;
    this.inputValue = "";
    this.dropdownSource = null;
    this.activeIndex = -1;
    this.clearActiveHighlight();
    this.emitQuery();
    if (!this.showsSuggestions) this.close();
    this.input?.focus();
  }

  /** Multiple selection: removes the chip at `index`. */
  private removeChip(index: number) {
    if (this.disabled || this.readonly) return;
    const values = this.selectedValues;
    if (index < 0 || index >= values.length) return;
    this.setValues(values.filter((_, position) => position !== index));
  }

  private selectOption(option: any) {
    if (!option) return;
    if (this.multiple) {
      this.toggleOption(option);
      return;
    }
    this.value = get(this.optionValue.split("."), option);
    this.inputValue = String(get(this.optionLabel.split("."), option));
    this.valueChange.emit(this.value);
    this.close();
  }

  private onListboxValueChange(event: CustomEvent<{ value: any }>) {
    event.stopPropagation();
    // multiple: the clicks are handled in onPanelClickCapture
    if (this.multiple) return;
    // The listbox also reports the value this component hands it (a value set
    // from code): only a different value is a choice.
    if (isEqual(event.detail?.value, this.value)) return;
    const option = (this.options ?? []).find(
      (item) => get(this.optionValue.split("."), item) === event.detail?.value
    );
    this.selectOption(option);
  }

  /**
   * A tap or click on the option that is already the value: the listbox keeps
   * its selection and reports nothing, so the choice is confirmed here (the
   * field shows its label again and the panel or search closes). Runs in the
   * capture phase, before the listbox updates its value.
   */
  private onPanelClickCapture(event: MouseEvent) {
    const item = (event.composedPath() as Element[]).find((node) =>
      node.classList?.contains("any-listbox-item")
    );
    if (!item) return;
    if (this.multiple) {
      // The listbox only shows which options are chosen; the click toggles one
      // here and never reaches the listbox.
      event.stopPropagation();
      event.preventDefault();
      this.toggleOption(this.optionOfItem(item as HTMLElement));
      return;
    }
    if (this.value === null || this.value === undefined) return;
    const option = this.optionOfItem(item as HTMLElement);
    if (!option || !isEqual(get(this.optionValue.split("."), option), this.value)) return;
    this.inputValue = String(get(this.optionLabel.split("."), option));
    this.close();
  }

  /**
   * The option a listbox item shows. The list may still show the suggestions
   * of an earlier query (its render follows the query a frame later), so the
   * item's position counts only when its label matches; otherwise the option
   * is found by the label.
   */
  private optionOfItem(item: HTMLElement) {
    const label = item.getAttribute("aria-label");
    const index = Array.from(this.listboxItems()).indexOf(item);
    const atIndex = this.filteredOptions[index];
    if (atIndex && this.optionLabelOf(atIndex) === label) return atIndex;
    return (this.options ?? []).find((option) => this.optionLabelOf(option) === label);
  }

  /** Mobile: empties the search query; the value stays until a choice is made. */
  private clearQuery() {
    this.inputValue = "";
    this.activeIndex = -1;
    this.clearActiveHighlight();
    this.emitQuery();
    this.searchInput?.focus();
  }

  private clear(event: Event) {
    event.stopPropagation();
    if (this.disabled || this.readonly) return;
    this.value = this.multiple ? [] : null;
    this.inputValue = "";
    this.activeChip = -1;
    this.valueChange.emit(this.value);
    this.aOnClear.emit();
    this.close();
    this.input?.focus();
  }

  /**
   * Multiple selection: Arrow Left/Right move through the chips (from the
   * start of the query), Backspace or Delete remove the active chip and
   * Backspace in an empty query removes the last one. Returns whether the key
   * was handled.
   */
  private handleChipKeys(event: KeyboardEvent): boolean {
    const count = this.selectedValues.length;
    const input = event.target as HTMLInputElement;
    const atStart = input.selectionStart === 0 && input.selectionEnd === 0;
    const active = this.activeChip;
    if (event.key === "ArrowLeft" && count && (active >= 0 || atStart)) {
      this.activeChip = active < 0 ? count - 1 : Math.max(0, active - 1);
    } else if (event.key === "ArrowRight" && active >= 0) {
      this.activeChip = active + 1 >= count ? -1 : active + 1;
    } else if ((event.key === "Backspace" || event.key === "Delete") && active >= 0) {
      this.removeChip(active);
      const left = count - 1;
      this.activeChip =
        event.key === "Backspace" ? (left ? Math.max(0, active - 1) : -1) : active < left ? active : -1;
    } else if (event.key === "Backspace" && count && !this.inputValue) {
      this.removeChip(count - 1);
    } else {
      if (active >= 0 && event.key !== "Shift") this.activeChip = -1;
      return false;
    }
    event.preventDefault();
    return true;
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (this.disabled || this.readonly) return;
    if (this.multiple && this.handleChipKeys(event)) return;
    if (event.key === "Escape") {
      if (this.isMobile) {
        event.preventDefault();
        this.dismissSearch();
        return;
      }
      this.close();
      return;
    }
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      this.open();
      const items = this.filteredOptions;
      if (!items.length) return;
      const direction = event.key === "ArrowDown" ? 1 : -1;
      this.activeIndex = Math.max(
        0,
        Math.min(items.length - 1, this.activeIndex + direction)
      );
      this.highlightActive();
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      if (this.isOpened && this.activeIndex >= 0) {
        const option = this.filteredOptions[this.activeIndex];
        if (option) {
          this.selectOption(option);
        } else {
          const item = this.listboxItems()[this.activeIndex] as HTMLElement;
          item?.click();
        }
      } else if (this.allowCustom) {
        this.commitCustom();
        // multiple: the field stays ready for the next value
        if (!this.multiple) this.close();
      }
    }
  }

  private listboxItems(): NodeListOf<HTMLElement> {
    return (
      this.listbox?.shadowRoot?.querySelectorAll(
        ".any-listbox-item"
      ) as NodeListOf<HTMLElement>
    ) ?? ([] as unknown as NodeListOf<HTMLElement>);
  }

  private highlightActive() {
    const items = this.listboxItems();
    items.forEach((item, index) => {
      item.style.backgroundColor =
        index === this.activeIndex ? "var(--surface-hover)" : "";
    });
  }

  private getContent(slot: string, itemData?: any) {
    const node = this.element
      .querySelector(`[slot="${slot}"]`)
      ?.cloneNode(true) as HTMLElement;
    if (!node) return "";
    return itemData
      ? findAndReplaceInnerHtml(node, itemData).innerHTML
      : node.innerHTML;
  }
  private clearActiveHighlight() {
    this.listboxItems().forEach((item) => {
      item.style.backgroundColor = "";
    });
  }

  /**
   * Mobile, multiple selection: keeps the field's chips to MOBILE_CHIP_ROWS
   * rows. The chips that do not fit are hidden and counted in a "+N" chip;
   * measured from the rendered layout, so it follows the field width, the
   * label lengths and the font.
   */
  private fitChips() {
    const list = this.element.shadowRoot?.querySelector(
      ".any-autocomplete-field-chips"
    ) as HTMLElement;
    const more = list?.querySelector(".any-autocomplete-chip-more") as HTMLElement;
    if (!list || !more) {
      this.chipResizeObserver?.disconnect();
      this.chipResizeObserver = undefined;
      return;
    }
    // The chip list has no box of its own (display: contents), so the field box
    // is watched: a new width, or a new height after a fit (chips that rendered
    // their labels late), fits the chips again.
    const box = list.parentElement;
    if (!this.chipResizeObserver && typeof ResizeObserver !== "undefined" && box) {
      this.chipResizeObserver = new ResizeObserver(() => {
        if (`${box.clientWidth}x${box.clientHeight}` !== this.fittedSize) this.fitChips();
      });
      this.chipResizeObserver.observe(box);
    }
    try {
      this.fitChipRows(list, more);
    } finally {
      if (box) this.fittedSize = `${box.clientWidth}x${box.clientHeight}`;
    }
  }

  private fitChipRows(list: HTMLElement, more: HTMLElement) {
    const chips = Array.from(list.querySelectorAll(".any-autocomplete-chip")) as HTMLElement[];
    chips.forEach((chip) => (chip.style.display = ""));
    more.style.display = "none";
    // The field centres its items, so a row is told by the middle of an item.
    // A row grows a little when the taller "+N" counter or the query input
    // joins it, so an item still belongs to the last shown row up to halfway
    // to the first hidden one.
    const middle = (element: HTMLElement) => element.offsetTop + element.offsetHeight / 2;
    const rows = Array.from(new Set(chips.map((chip) => Math.round(middle(chip)))));
    if (rows.length <= MOBILE_CHIP_ROWS) return;

    const limit = (rows[MOBILE_CHIP_ROWS - 1] + rows[MOBILE_CHIP_ROWS]) / 2;
    let visible = chips.filter((chip) => middle(chip) < limit).length;
    const show = () => {
      chips.forEach((chip, index) => (chip.style.display = index < visible ? "" : "none"));
      const hidden = chips.length - visible;
      more.textContent = `+${hidden}`;
      more.title = `${hidden} more selected`;
    };
    more.style.display = "";
    show();
    // The counter needs room on the last row too.
    while (visible > 0 && middle(more) >= limit) {
      visible--;
      show();
    }
  }

  /**
   * Multiple selection: the chips of the chosen values. `field` chips sit in
   * the field (removable on a desktop, a summary on a phone, where the search
   * changes them); `search` chips sit above the mobile suggestions.
   */
  private renderChips(place: "field" | "search", chipPT: ReturnType<typeof splitPT>) {
    const values = this.selectedValues;
    const mobile = this.isMobile;
    const removable =
      !this.disabled && !this.readonly && (place === "search" || !mobile);
    // the chips of the input that has the keyboard: the field's on a desktop, the search's on a phone
    const keyboardPlace = mobile ? "search" : "field";
    const chips = values.map((value, index) => {
      const label = this.labelOf(value);
      return (
        <any-chip
          {...chipPT.attrs}
          key={`${place}-${String(value)}`}
          id={`${this.inputId}-${place}-chip-${index}`}
          part={classNames("chip", chipPT.part)}
          class={classNames(
            "any-autocomplete-chip",
            place === keyboardPlace && index === this.activeChip && "any-autocomplete-chip-active",
            chipPT.class
          )}
          style={chipPT.style}
          role="option"
          aria-selected="true"
          aria-setsize={values.length}
          aria-posinset={index + 1}
          label={label}
          removable={removable}
          removeAriaLabel={`Remove ${label}`}
          anyTabIndex={-1}
          deviceMode={this.resolvedDeviceMode}
          unstyled={this.isUnstyled}
          onAOnRemove={(event: CustomEvent) => {
            // the value changes here; the chip goes away with it
            event.preventDefault();
            event.stopPropagation();
            this.removeChip(index);
          }}
        ></any-chip>
      );
    });
    if (place === "search" || !mobile) return chips;
    // Filled in by fitChips() when the chips need more than two rows.
    return [
      ...chips,
      <span
        key="any-autocomplete-chip-more"
        class="any-autocomplete-chip-more"
        style={{ display: "none" }}
      ></span>,
    ];
  }

  @Listen("keydown", { target: "document" })
  handleDocumentKeyDown(event: KeyboardEvent) {
    // The full-screen search handles Escape itself.
    if (this.isOpened && !this.isMobile && event.key === "Escape") this.close();
  }

  @Listen("click", { target: "document" })
  handleDocumentClick(event: MouseEvent) {
    if (!this.isOpened || this.isMobile) return;
    if (!event.composedPath().includes(this.element)) this.close();
  }

  render() {
    const ptContext = {
      props: this,
      state: {
        disabled: this.disabled,
        opened: this.isOpened,
        invalid: this.invalid,
        multiple: this.multiple,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("autocomplete", "root", this.pt, ptContext, globalPT));
    const inputPT = splitPT(getPT("autocomplete", "input", this.pt, ptContext, globalPT));
    const panelPT = splitPT(getPT("autocomplete", "panel", this.pt, ptContext, globalPT));
    const loadingPT = splitPT(getPT("autocomplete", "loading", this.pt, ptContext, globalPT));
    const emptyPT = splitPT(getPT("autocomplete", "empty", this.pt, ptContext, globalPT));
    const helperPT = splitPT(getPT("autocomplete", "helper", this.pt, ptContext, globalPT));
    const searchPT = splitPT(getPT("autocomplete", "search", this.pt, ptContext, globalPT));
    const containerPT = splitPT(getPT("autocomplete", "container", this.pt, ptContext, globalPT));
    const chipPT = splitPT(getPT("autocomplete", "chip", this.pt, ptContext, globalPT));
    const dropdownPT = splitPT(
      getPT("autocomplete", "dropdownButton", this.pt, ptContext, globalPT)
    );
    const searchChipsPT = splitPT(
      getPT("autocomplete", "searchChips", this.pt, ptContext, globalPT)
    );
    const mobile = this.isMobile;
    const sheetPT = mobile
      ? Object.fromEntries(
          SHEET_SECTIONS.map((section) => [
            section,
            getPT("autocomplete", section, this.pt, ptContext, globalPT),
          ])
        )
      : undefined;
    // On a phone the search shows suggestions once the query is long enough.
    const showSuggestions = !mobile || this.showsSuggestions;
    const options = this.filteredOptions;
    const panelId = `${this.inputId}-panel`;
    const header = this.header ?? (this.label || this.placeholder || "Search");
    const multiple = this.multiple;
    const values = this.selectedValues;
    const locked = this.disabled || this.readonly;
    // a phone's multiple field shows only the chips; the query is in the search
    this.renderedFieldValue = mobile && multiple ? "" : this.inputValue;
    const hasClear =
      this.showClear && !locked && (multiple ? values.length > 0 || !!this.inputValue : !!this.inputValue);
    // the chip the arrow keys made active, announced through the input
    const activeChipId = (place: "field" | "search") =>
      multiple && this.activeChip >= 0 && (place === "search") === mobile
        ? `${this.inputId}-${place}-chip-${this.activeChip}`
        : undefined;

    setFormValue(
      this.internals,
      this.name,
      multiple
        ? values.join(",")
        : this.value === null || this.value === undefined
          ? ""
          : String(this.value),
      this.disabled
    );

    const fieldPT = (name: string) => splitPT(getPT("autocomplete", name, this.pt, ptContext, globalPT));
    const label = {
      label: this.label,
      floatLabel: this.floatLabel,
      htmlFor: this.inputId,
      pt: fieldPT("label"),
      focus: () => this.input?.focus(),
    };

    const fieldInput = (
      <input
        {...inputPT.attrs}
        part={classNames("input", inputPT.part)}
        ref={(el) => (this.input = el as HTMLInputElement)}
        id={this.inputId}
        name={this.name}
        class={classNames(
          "any-autocomplete-input",
          multiple ? "any-autocomplete-multiple-input any-field-query" : "any-inputtext any-corner-all any-field-control",
          !multiple && this.invalid && "any-invalid",
          inputPT.class
        )}
        style={inputPT.style}
        type="text"
        role="combobox"
        aria-autocomplete={mobile ? undefined : "list"}
        aria-haspopup={mobile ? "dialog" : undefined}
        aria-expanded={`${this.isOpened}`}
        aria-controls={this.isOpened && !mobile ? panelId : undefined}
        aria-activedescendant={activeChipId("field")}
        aria-invalid={this.invalid ? "true" : undefined}
        aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
        aria-label={this.label ? undefined : this.placeholder || "Search"}
        // multiple: the placeholder only while no option is chosen
        placeholder={multiple && values.length ? undefined : this.placeholder}
        value={this.renderedFieldValue}
        disabled={this.disabled}
        // On a phone the field opens the search instead of the keyboard.
        readOnly={this.readonly || mobile}
        inputMode={mobile ? "none" : undefined}
        required={this.required && !(multiple && values.length)}
        onInput={(event) => this.handleInput(event)}
        onFocus={(event) => this.handleFocus(event)}
        onBlur={(event) => this.handleBlur(event)}
        onClick={() => this.handleTriggerClick()}
        onKeyDown={(event) =>
          mobile ? this.handleTriggerKeyDown(event) : this.handleKeyDown(event)
        }
      />
    );

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-element any-component any-autocomplete",
            this.invalid && "any-invalid",
            multiple && "any-autocomplete-multiple-mode",
            this.dropdown && "any-autocomplete-has-dropdown",
            hasClear && "any-autocomplete-has-clear",
            this.styleClass,
            rootPT.class
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          {renderStaticLabel(label)}
          <div
            class={classNames(
              "any-autocomplete-input-wrap",
              fieldClasses({
                label: this.label,
                floatLabel: this.floatLabel,
                animation: this.floatLabelAnimation,
                slots: this.fieldSlots,
                filled: !!this.inputValue || values.length > 0,
                opened: this.isOpened,
              })
            )}
          >
            {renderFloatLabel(label)}
            {renderFieldSlot("fieldStart", this.fieldSlots, fieldPT("fieldStart"))}
            {multiple ? (
              <div
                {...containerPT.attrs}
                part={classNames("container", containerPT.part)}
                class={classNames(
                  "any-autocomplete-container any-inputtext any-corner-all any-field-control",
                  this.invalid && "any-invalid",
                  this.disabled && "any-disabled",
                  containerPT.class
                )}
                style={containerPT.style}
                onClick={(event) => this.onContainerClick(event)}
              >
                {values.length > 0 && (
                  <div
                    class="any-autocomplete-chips any-autocomplete-field-chips"
                    role="listbox"
                    aria-orientation="horizontal"
                    aria-label={`${header}: selected`}
                    // a click on a chip keeps the focus where it is
                    onMouseDown={(event) => event.preventDefault()}
                  >
                    {this.renderChips("field", chipPT)}
                  </div>
                )}
                {fieldInput}
              </div>
            ) : (
              fieldInput
            )}
            {renderFieldSlot("fieldEnd", this.fieldSlots, fieldPT("fieldEnd"))}
            {hasClear && (
              <span
                class="any-autocomplete-clear"
                role="button"
                aria-label="Clear"
                onClick={(event) => this.clear(event)}
              >
                ×
              </span>
            )}
            {this.dropdown && (
              <button
                {...dropdownPT.attrs}
                type="button"
                part={classNames("dropdownButton", dropdownPT.part)}
                class={classNames("any-autocomplete-dropdown", dropdownPT.class)}
                style={dropdownPT.style}
                aria-label={this.dropdownLabel}
                aria-haspopup={mobile ? "dialog" : "listbox"}
                aria-expanded={`${this.isOpened}`}
                // the input keeps the focus; Arrow Down opens the list from the keyboard
                tabIndex={-1}
                disabled={locked}
                onMouseDown={(event) => event.preventDefault()}
                onClick={(event) => this.onDropdownClick(event)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </button>
            )}
          </div>
          {this.helperText && (
            <small
              {...helperPT.attrs}
              part={classNames("helper", helperPT.part)}
              id={`${this.inputId}-helper`}
              class={classNames(
                "any-autocomplete-helper",
                this.invalid && "any-invalid-helper",
                helperPT.class
              )}
              style={helperPT.style}
            >
              {this.helperText}
            </small>
          )}
          <any-overlay
            target={this.element}
            visible={this.isOpened}
            showAnimation={this.showAnimation}
            hideAnimation={this.hideAnimation}
            deviceMode={this.resolvedDeviceMode}
            mobilePresentation="fullscreen"
            header={mobile ? header : undefined}
            closeLabel={this.closeLabel}
            pt={sheetPT}
            unstyled={mobile ? this.isUnstyled : undefined}
            onAOnDismiss={() => this.dismissSearch()}
            onAOnShowStart={() => this.onSearchShowStart()}
          >
            {mobile && (
              <div class="any-autocomplete-search">
                <div class="any-autocomplete-search-field">
                <input
                  {...searchPT.attrs}
                  part={classNames("search", searchPT.part)}
                  ref={(el) => (this.searchInput = el as HTMLInputElement)}
                  class={classNames(
                    "any-autocomplete-search-input any-inputtext any-corner-all",
                    searchPT.class
                  )}
                  style={searchPT.style}
                  type="search"
                  autoFocus={true}
                  enterKeyHint="search"
                  role="combobox"
                  aria-autocomplete="list"
                  aria-expanded={showSuggestions && options.length ? "true" : "false"}
                  aria-controls={panelId}
                  aria-activedescendant={activeChipId("search")}
                  aria-label={header}
                  placeholder={this.placeholder}
                  value={this.inputValue}
                  onInput={(event) => this.handleInput(event)}
                  onKeyDown={(event) => this.handleKeyDown(event)}
                />
                {this.isOpened && this.inputValue && (
                  <span
                    class="any-autocomplete-clear any-autocomplete-search-clear"
                    role="button"
                    aria-label="Clear search"
                    // Keeps the focus (and the on-screen keyboard) in the search.
                    onPointerDown={(event) => event.preventDefault()}
                    onClick={() => this.clearQuery()}
                  >
                    ×
                  </span>
                )}
                </div>
                {multiple && values.length > 0 && (
                  <div
                    {...searchChipsPT.attrs}
                    part={classNames("searchChips", searchChipsPT.part)}
                    class={classNames(
                      "any-autocomplete-chips any-autocomplete-search-chips",
                      searchChipsPT.class
                    )}
                    style={searchChipsPT.style}
                    role="listbox"
                    aria-orientation="horizontal"
                    aria-label={`${header}: selected`}
                    // removing a chip keeps the focus (and the keyboard) in the search
                    onPointerDown={(event) => event.preventDefault()}
                  >
                    {this.renderChips("search", chipPT)}
                  </div>
                )}
              </div>
            )}
            <div
              {...panelPT.attrs}
              part={classNames("panel", panelPT.part)}
              id={panelId}
              class={classNames("any-autocomplete-panel", panelPT.class)}
              style={panelPT.style}
              onClickCapture={(event) => this.onPanelClickCapture(event)}
            >
              {!showSuggestions ? null : this.loading ? (
                <div
                  {...loadingPT.attrs}
                  part={classNames("loading", loadingPT.part)}
                  class={classNames("any-autocomplete-loading", loadingPT.class)}
                  style={loadingPT.style}
                >
                  Loading…
                </div>
              ) : options.length === 0 ? (
                <div
                  {...emptyPT.attrs}
                  part={classNames("empty", emptyPT.part)}
                  class={classNames("any-autocomplete-empty", emptyPT.class)}
                  style={emptyPT.style}
                >
                  {this.emptyMessage}
                </div>
              ) : (
                <any-listbox
                  ref={(el) => (this.listbox = el as HTMLElement)}
                  options={options}
                  optionLabel={this.optionLabel}
                  optionValue={this.optionValue}
                  value={multiple ? values : this.value}
                  multiple={multiple}
                  metaKeySelection={false}
                  filter={false}
                  disabled={this.disabled}
                  readonly={this.readonly}
                  // The full-screen search scrolls the list ("none", not null: a
                  // null prop gives way to the listbox default).
                  scrollerHeight={mobile ? "none" : this.panelScrollHeight}
                  checkmark={mobile || multiple}
                  emptyMessage={this.emptyMessage}
                  onValueChange={(event: CustomEvent) => this.onListboxValueChange(event)}
                >
                  {this.hasItemSlot && (
                    <div slot="item" innerHTML={this.getContent("item")}></div>
                  )}
                </any-listbox>
              )}
            </div>
            {mobile && multiple && (
              <div slot="footer" class="any-autocomplete-search-footer">
                <any-button
                  class="any-autocomplete-done"
                  label={this.doneLabel}
                  deviceMode="mobile"
                  unstyled={this.isUnstyled}
                  onClick={() => this.dismissSearch()}
                ></any-button>
              </div>
            )}
          </any-overlay>
        </div>
      </Host>
    );
  }
}
