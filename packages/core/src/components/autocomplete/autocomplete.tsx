import {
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
import { renderHiddenInput } from "../../utils/helpers";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import type { AnyAutocompletePassThroughOptions } from "./autocomplete-pt";

const autocompleteIds = { current: 0 };

/**
 * AutoComplete/Combobox with free-text search, local or async suggestions,
 * optional custom values and overlay navigation.
 *
 * @part root - The component root.
 * @part input - The text input.
 * @part panel - The suggestions overlay panel.
 * @part loading - The loading state.
 * @part empty - The empty results state.
 * @part helper - Helper or error text.
 */
@Component({
  tag: "any-autocomplete",
  styleUrl: "autocomplete.scss",
  shadow: true,
})
export class AnyAutocomplete {
  @Element() element: HTMLElement;

  /** Suggestions shown in the overlay. */
  @Prop() options: any[] = [];

  /** Name of the label field of an option. */
  @Prop() optionLabel: string = "label";

  /** Name of the value field of an option. */
  @Prop() optionValue: string = "value";

  /** Controlled selected value. */
  @Prop({ mutable: true }) value: any = null;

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
  @Prop() filter: boolean = true;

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

  private isUnstyled = false;
  private listbox: HTMLElement;
  private input: HTMLInputElement;
  private queryTimer: number;
  private blurTimer: number;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.syncInputValue();
    this.hasItemSlot = !!this.element.querySelector('[slot="item"]');
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  componentDidUpdate() {
    if (this.isOpened && this.activeIndex >= 0) this.highlightActive();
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
  disabledChanged() {
    if (this.disabled) this.close();
  }

  private get filteredOptions(): any[] {
    const options = this.options ?? [];
    if (!this.filter || !this.inputValue) return options;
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
    if (this.inputValue.length < this.minLength) {
      this.close();
      return;
    }
    if (!this.isOpened) this.activeIndex = -1;
    this.isOpened = true;
  }

  private close() {
    this.isOpened = false;
    this.activeIndex = -1;
    this.clearActiveHighlight();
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
    this.emitQuery();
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
    if (this.inputValue.length >= this.minLength) {
      this.isOpened = true;
    }
  }

  private handleBlur(event: FocusEvent) {
    this.aOnBlur.emit(event);
    window.clearTimeout(this.blurTimer);
    this.blurTimer = window.setTimeout(() => {
      if (this.allowCustom) this.commitCustom();
      this.close();
    }, 130);
  }

  private commitCustom() {
    const value = this.inputValue.trim();
    if (!value) return;
    const exists = (this.options ?? []).some(
      (option) => String(get(this.optionLabel.split("."), option)) === value
    );
    if (exists) return;
    this.value = value;
    this.valueChange.emit(value);
  }

  private selectOption(option: any) {
    if (!option) return;
    this.value = get(this.optionValue.split("."), option);
    this.inputValue = String(get(this.optionLabel.split("."), option));
    this.valueChange.emit(this.value);
    this.close();
  }

  private onListboxValueChange(event: CustomEvent<{ value: any }>) {
    event.stopPropagation();
    const option = (this.options ?? []).find(
      (item) => get(this.optionValue.split("."), item) === event.detail?.value
    );
    this.selectOption(option);
  }

  private clear(event: Event) {
    event.stopPropagation();
    this.value = null;
    this.inputValue = "";
    this.valueChange.emit(null);
    this.aOnClear.emit();
    this.close();
    this.input?.focus();
  }

  private handleKeyDown(event: KeyboardEvent) {
    if (this.disabled || this.readonly) return;
    if (event.key === "Escape") {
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
        this.close();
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

  @Listen("keydown", { target: "document" })
  handleDocumentKeyDown(event: KeyboardEvent) {
    if (this.isOpened && event.key === "Escape") this.close();
  }

  @Listen("click", { target: "document" })
  handleDocumentClick(event: MouseEvent) {
    if (!this.isOpened) return;
    if (!event.composedPath().includes(this.element)) this.close();
  }

  render() {
    const ptContext = {
      props: this,
      state: {
        disabled: this.disabled,
        opened: this.isOpened,
        invalid: this.invalid,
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
    const options = this.filteredOptions;
    const panelId = `${this.inputId}-panel`;

    renderHiddenInput(
      true,
      this.element,
      this.name,
      this.value === null || this.value === undefined ? "" : String(this.value),
      this.disabled
    );

    return (
      <Host class={this.isUnstyled ? "any-unstyled" : undefined}>
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-element any-component any-autocomplete",
            this.invalid && "any-invalid",
            this.styleClass,
            rootPT.class
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          <div class="any-autocomplete-input-wrap">
            <input
              {...inputPT.attrs}
              part={classNames("input", inputPT.part)}
              ref={(el) => (this.input = el as HTMLInputElement)}
              id={this.inputId}
              name={this.name}
              class={classNames(
                "any-autocomplete-input any-inputtext any-corner-all",
                this.invalid && "any-invalid",
                inputPT.class
              )}
              style={inputPT.style}
              type="text"
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={`${this.isOpened}`}
              aria-controls={this.isOpened ? panelId : undefined}
              aria-invalid={this.invalid ? "true" : undefined}
              aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
              aria-label={this.placeholder || "Search"}
              placeholder={this.placeholder}
              value={this.inputValue}
              disabled={this.disabled}
              readOnly={this.readonly}
              required={this.required}
              onInput={(event) => this.handleInput(event)}
              onFocus={(event) => this.handleFocus(event)}
              onBlur={(event) => this.handleBlur(event)}
              onKeyDown={(event) => this.handleKeyDown(event)}
            />
            {this.showClear && this.inputValue && (
              <span
                class="any-autocomplete-clear"
                role="button"
                aria-label="Clear"
                onClick={(event) => this.clear(event)}
              >
                ×
              </span>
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
          >
            <div
              {...panelPT.attrs}
              part={classNames("panel", panelPT.part)}
              id={panelId}
              class={classNames("any-autocomplete-panel", panelPT.class)}
              style={panelPT.style}
            >
              {this.loading ? (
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
                  value={this.value}
                  filter={false}
                  disabled={this.disabled}
                  readonly={this.readonly}
                  scrollerHeight={this.panelScrollHeight}
                  emptyMessage={this.emptyMessage}
                  onValueChange={(event: CustomEvent) => this.onListboxValueChange(event)}
                >
                  {this.hasItemSlot && (
                    <div slot="item" innerHTML={this.getContent("item")}></div>
                  )}
                </any-listbox>
              )}
            </div>
          </any-overlay>
        </div>
      </Host>
    );
  }
}
