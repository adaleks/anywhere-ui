import {
  AttrDeserialize,
  AttachInternals,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { findAndReplaceInnerHtml } from "../../utils/utils";
import { directChild, setFormValue } from "../../utils/helpers";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import type { AnySelectButtonPassThroughOptions } from "./select-button-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { FalseAttributes } from "../../utils/false-attributes";
import type { ToggleButtonChangeEvent } from "../toggle-button/toggle-button";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";

const selectButtonIds = { current: 0 };

export interface SelectButtonChangeEvent {
  /** The new value: an option value, `null`, or an array with `multiple`. */
  value: any;
  /** The option that was toggled. */
  option: any;
  /** The click or key event that caused the change. */
  originalEvent: Event;
}

const sameValue = (a: any, b: any): boolean => {
  if (a === b) return true;
  if (a && b && typeof a === "object" && typeof b === "object") {
    try {
      return JSON.stringify(a) === JSON.stringify(b);
    } catch {
      return false;
    }
  }
  return false;
};

/**
 * SelectButton is a segmented group of toggle buttons for choosing one or
 * several options.
 *
 * @slot item - Template for each option. `#=item.<field>#` placeholders are
 * replaced with the option's fields, e.g. `<span slot="item">#=item.label#</span>`.
 * @part root - The button group.
 * @part button - Each option button (an `any-toggle-button`).
 * @part helper - Helper or error text.
 */
@Component({
  tag: "any-select-button",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "select-button.scss",
  shadow: true,
})
export class AnySelectButton {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** Options to choose from: objects or primitive values. */
  @Prop() options: any[] = [];

  /** Reads `options` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("options")
  protected optionsFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /** Name of the label field of an option object. */
  @Prop() optionLabel: string = "label";

  /** Name of the value field of an option object. Without it, the option itself is the value. */
  @Prop() optionValue: string = "value";

  /** Name of the boolean field that disables a single option. */
  @Prop() optionDisabled: string = "disabled";

  /** Name of the field with an Iconify icon for an option, e.g. `fa-solid:list`. */
  @Prop() optionIcon: string = "icon";

  /** Selected value; an array when `multiple` is set. */
  @Prop({ mutable: true }) value: any = null;

  /** Allows selecting several options. */
  @Prop() multiple: boolean = false;

  /** Allows clearing the selection by clicking the selected option again. */
  @Prop({ mutable: true }) allowEmpty: boolean = true;

  /** Size of the buttons. */
  @Prop() size: "small" | "normal" | "large" = "normal";

  /** Id of the group, used by `aria-describedby` for the helper text. */
  @Prop() inputId: string = `any-sb-${selectButtonIds.current++}`;

  /** Form field name of the hidden input. */
  @Prop() name: string = this.inputId;

  /** Disables every option: no focus, clicks, keyboard toggling or `setFocus()`. */
  @Prop() disabled: boolean = false;

  /** Keeps the options focusable but prevents changing the selection. */
  @Prop() readonly: boolean = false;

  /** Marks the field as required. */
  @Prop() required: boolean = false;

  /** Marks the field as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the group. */
  @Prop() helperText: string;

  /** Accessible name of the group. */
  @Prop() ariaLabel: string = null;

  /** Id of the element that labels the group. */
  @Prop() ariaLabelledBy: string = null;

  /** Inline style of the group. */
  @Prop() anyStyle: any = null;

  /** Style class of the group. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the select button sections. */
  @Prop() pt?: AnySelectButtonPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (44px segments that keep their width; when they do not fit, the group scrolls sideways instead of squeezing the labels. The segments inherit the mode),
   * `desktop` the theme sizes and `auto` follows the viewport and touch input.
   * Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** `<attribute>="false"` turns these default-true props off in HTML too (#446). */
  private readonly falseAttributes = new FalseAttributes(() => this.element, this, ["allowEmpty"]);

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  /** Emitted when the user changes the selection. */
  @Event() valueChange: EventEmitter<SelectButtonChangeEvent>;

  /** Emitted when focus enters the group. */
  @Event() aOnFocus: EventEmitter<FocusEvent>;

  /** Emitted when focus leaves the group. */
  @Event() aOnBlur: EventEmitter<FocusEvent>;

  /** Index of the option that holds the tab stop. */
  @State() focusedIndex: number = -1;

  private isUnstyled = false;
  private itemTemplate: HTMLElement = null;

  connectedCallback() {
    this.falseAttributes.connect();
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.falseAttributes.disconnect();
    this.deviceModeController.disconnect();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.itemTemplate = directChild(this.element, "[slot='item']");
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

  @Watch("options")
  optionsChanged() {
    if (this.focusedIndex >= (this.options || []).length) this.focusedIndex = -1;
  }

  /** Moves focus to the selected option, or the first enabled one. */
  @Method()
  async setFocus(): Promise<void> {
    if (this.disabled) return;
    await this.toggleAt(this.tabStopIndex())?.setFocus();
  }

  private isObject(option: any): boolean {
    return option !== null && typeof option === "object";
  }

  private labelOf(option: any): string {
    const label = this.isObject(option) ? option[this.optionLabel] : option;
    return label === null || label === undefined ? "" : String(label);
  }

  private optionValueOf(option: any): any {
    if (this.isObject(option) && this.optionValue && this.optionValue in option) {
      return option[this.optionValue];
    }
    return option;
  }

  private iconOf(option: any): string {
    return (this.isObject(option) && this.optionIcon && option[this.optionIcon]) || null;
  }

  private isOptionDisabled(option: any): boolean {
    return (
      this.disabled ||
      (this.isObject(option) && !!this.optionDisabled && !!option[this.optionDisabled])
    );
  }

  private isSelected(option: any): boolean {
    const value = this.optionValueOf(option);
    if (this.multiple) {
      return Array.isArray(this.value) && this.value.some((item) => sameValue(item, value));
    }
    return this.value !== null && this.value !== undefined && sameValue(this.value, value);
  }

  private enabledIndexes(): number[] {
    return (this.options || [])
      .map((option, index) => (this.isOptionDisabled(option) ? -1 : index))
      .filter((index) => index >= 0);
  }

  private tabStopIndex(): number {
    const enabled = this.enabledIndexes();
    if (!enabled.length) return -1;
    if (enabled.includes(this.focusedIndex)) return this.focusedIndex;
    const selected = enabled.find((index) => this.isSelected(this.options[index]));
    return selected ?? enabled[0];
  }

  private toggleAt(index: number): any {
    if (index < 0) return null;
    return this.element.shadowRoot?.querySelector(`any-toggle-button[data-index="${index}"]`);
  }

  private onToggle(event: CustomEvent<ToggleButtonChangeEvent>, index: number) {
    // The option buttons are an implementation detail: only the group's event leaves.
    event.stopPropagation();
    const toggle = event.target as any;
    const option = this.options[index];
    const selected = this.isSelected(option);
    const restore = () => (toggle.checked = this.isSelected(option));
    if (this.readonly || this.isOptionDisabled(option)) return restore();

    const value = this.optionValueOf(option);
    let next: any;
    if (this.multiple) {
      const current = Array.isArray(this.value) ? this.value : [];
      if (selected && current.length === 1 && !this.allowEmpty) return restore();
      next = selected
        ? current.filter((item) => !sameValue(item, value))
        : [...current, value];
    } else {
      if (selected && !this.allowEmpty) return restore();
      next = selected ? null : value;
    }
    this.value = next;
    this.focusedIndex = index;
    restore();
    this.valueChange.emit({ value: next, option, originalEvent: event.detail?.originalEvent });
  }

  private onKeyDown = (event: KeyboardEvent) => {
    const toggle = (event.target as HTMLElement)?.closest?.("any-toggle-button");
    if (!toggle) return;
    const enabled = this.enabledIndexes();
    if (!enabled.length) return;
    const current = enabled.indexOf(Number(toggle.getAttribute("data-index")));
    let target: number;
    switch (event.key) {
      case "ArrowRight":
      case "ArrowDown":
        target = enabled[(current + 1) % enabled.length];
        break;
      case "ArrowLeft":
      case "ArrowUp":
        target = enabled[(current - 1 + enabled.length) % enabled.length];
        break;
      case "Home":
        target = enabled[0];
        break;
      case "End":
        target = enabled[enabled.length - 1];
        break;
      default:
        return;
    }
    event.preventDefault();
    this.focusedIndex = target;
    this.toggleAt(target)?.setFocus();
  };

  private onFocusIn = (event: FocusEvent) => {
    const related = event.relatedTarget as Node;
    if (related && this.element.shadowRoot.contains(related)) return;
    this.aOnFocus.emit(event);
  };

  private onFocusOut = (event: FocusEvent) => {
    const related = event.relatedTarget as Node;
    if (related && this.element.shadowRoot.contains(related)) return;
    this.focusedIndex = -1;
    this.aOnBlur.emit(event);
  };

  private renderItem(option: any) {
    if (!this.itemTemplate) return null;
    const html = findAndReplaceInnerHtml(
      this.itemTemplate.cloneNode(true) as HTMLElement,
      this.isObject(option) ? option : { label: option, value: option }
    ).innerHTML;
    return <span class="any-selectbutton-item" innerHTML={html}></span>;
  }

  private hiddenValue(): string {
    if (this.multiple) return Array.isArray(this.value) ? this.value.map(String).join(",") : "";
    return this.value === null || this.value === undefined ? "" : String(this.value);
  }

  render() {
    const options = this.options || [];
    const tabStop = this.tabStopIndex();
    const helperId = this.helperText ? `${this.inputId}-helper` : undefined;
    const ptContext = {
      props: this,
      state: {
        disabled: this.disabled,
        invalid: this.invalid,
        value: this.value,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("select-button", "root", this.pt, ptContext, globalPT));
    const helperPT = splitPT(getPT("select-button", "helper", this.pt, ptContext, globalPT));

    setFormValue(this.internals, this.name, this.hiddenValue(), this.disabled);

    return (
      <Host
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          id={this.inputId}
          role="group"
          class={classNames(
            "any-selectbutton any-component",
            this.invalid && "any-invalid",
            this.disabled && "any-disabled",
            this.styleClass,
            rootPT.class
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
          aria-label={this.ariaLabel || undefined}
          aria-labelledby={this.ariaLabelledBy || undefined}
          aria-describedby={helperId}
          aria-invalid={this.invalid ? "true" : undefined}
          aria-disabled={this.disabled ? "true" : undefined}
          onKeyDown={this.onKeyDown}
          onFocusin={this.onFocusIn}
          onFocusout={this.onFocusOut}
        >
          {options.map((option, index) => {
            const selected = this.isSelected(option);
            const disabled = this.isOptionDisabled(option);
            const label = this.labelOf(option);
            const icon = this.iconOf(option);
            const buttonPT = splitPT(
              getPT(
                "select-button",
                "button",
                this.pt,
                { ...ptContext, state: { ...ptContext.state, option, index, selected, disabled } },
                globalPT
              )
            );
            return (
              <any-toggle-button
                {...buttonPT.attrs}
                key={`${index}-${label}`}
                part={classNames("button", buttonPT.part)}
                class={classNames(
                  "any-selectbutton-button",
                  selected && "any-selectbutton-selected",
                  buttonPT.class
                )}
                style={buttonPT.style}
                data-index={index}
                checked={selected}
                checkedLabel={label}
                uncheckedLabel={label}
                checkedIcon={icon}
                uncheckedIcon={icon}
                ariaLabel={!label && icon ? this.optionValueOf(option)?.toString() : null}
                size={this.size}
                disabled={disabled}
                readonly={this.readonly}
                invalid={this.invalid}
                unstyled={this.isUnstyled}
                name={`${this.name}-option-${index}`}
                anyTabIndex={index === tabStop ? 0 : -1}
                onValueChange={(event) => this.onToggle(event, index)}
                onAOnFocus={(event) => event.stopPropagation()}
                onAOnBlur={(event) => event.stopPropagation()}
              >
                {this.renderItem(option)}
              </any-toggle-button>
            );
          })}
        </div>
        {this.helperText && (
          <small
            {...helperPT.attrs}
            part={classNames("helper", helperPT.part)}
            id={helperId}
            class={classNames(
              "any-selectbutton-helper",
              this.invalid && "any-invalid-helper",
              helperPT.class
            )}
            style={helperPT.style}
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}
