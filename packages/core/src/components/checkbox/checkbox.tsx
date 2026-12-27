import {
  AttachInternals,
  Component,
  Host,
  h,
  Prop,
  Element,
  Event,
  EventEmitter,
  State,
  Watch,
  Method,
} from "@stencil/core";

import Iconify from "@iconify/iconify";
import { loadIcons } from "../../utils/load-icons";
import { setFormValue } from "../../utils/helpers";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyCheckboxPassThroughOptions } from "./checkbox-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";

/** Detail of the Checkbox `valueChange` event. */
export interface CheckboxChangeEvent {
  /** Whether the box is checked now. */
  checked: boolean;
  /** `binary`: the new checked state; otherwise the checkbox's `value`. */
  value: any;
}

/**
 * Checkbox is an extension to the standard checkbox element with theming.
 *
 * @part root - The component root.
 * @part input - The native checkbox input.
 * @part box - The visual checkbox box.
 * @part boxChecked - The box while it is checked or indeterminate (together with `box`).
 * @part icon - The check icon.
 * @part label - The label.
 * @part any-checkbox-box - Deprecated: use `box`; the unchecked box, removed in 1.0.0.
 * @part any-checkbox-box-highlight - Deprecated: use `boxChecked`; removed in 1.0.0.
 * @slot label - Represents the label or content associated with the checkbox.
 *   Use this slot to provide descriptive text or additional content that accompanies the checkbox.
 */
@Component({
  tag: "any-checkbox",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "checkbox.scss",
  shadow: true,
})
export class AnyCheckbox {
  @Element() private element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  @State() focused: boolean = false;

  checkbox: HTMLElement | null = null;

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Index of the element in tabbing order
   */
  @Prop() anyTabIndex?: number = 0;

  /**
   * Allows to select a boolean value instead of multiple values.
   */
  @Prop() binary: boolean = false;

  /**
   * If `true`, the checkbox is selected.
   */
  @Prop({ mutable: true }) checked: boolean = false;

  /**
   * Shows the mixed (indeterminate) state while the checkbox is not checked,
   * e.g. for a "select all" checkbox when only some items are selected.
   * A user toggle clears it and checks the checkbox.
   */
  @Prop({ mutable: true }) indeterminate: boolean = false;

  /**
   * Icon class of the checkbox icon.
   */
  @Prop() checkboxIcon: string = "fa-solid:check";

  /**
   * When present, it specifies that the element should be disabled.
   */
  @Prop() disabled: boolean = false;

  /**
   * Identifier of the focus input to match a label defined for the component.
   */
  @Prop() inputId: string = `any-cb-${checkboxIds++}`;

  /**
   * Label of the checkbox.
   */
  @Prop() label: string = null;

  /**
   * Style class of the label.
   */
  @Prop() labelStyleClass: string = null;

  /**
   * Pass Through options for the checkbox sections.
   */
  @Prop() pt?: AnyCheckboxPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a larger
   * box with a 44px hit area and a touch-sized label row), `desktop` the theme
   * sizes and `auto` follows the viewport and touch input. Inherits the
   * closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  /**
   * Name of the checkbox group.
   */
  @Prop() name: string = this.inputId;

  /** When present, the checkbox is required. */
  @Prop() required: boolean = false;

  /** Marks the checkbox as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the checkbox. */
  @Prop() helperText: string;

  /**
   * When present, it specifies that the component cannot be edited.
   */
  @Prop() readonly: boolean = false;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: any = null;

  /**
   * The value of the checkbox does not mean if it's checked or not, use the `checked`
   * property for that.
   *
   * The value of a checkbox is analogous to the value of an `<input type="checkbox">`,
   * it's only used when the checkbox participates in a native `<form>`.
   */
  @Prop({ mutable: true }) value: any = "on";

  /**
   * Emitted when the box is checked or unchecked: `checked` and, for a `binary` box, the new state as `value`.
   */
  @Event() valueChange?: EventEmitter<CheckboxChangeEvent>;

  /**
   * Emitted when the toggle has focus.
   */
  @Event() aOnFocus?: EventEmitter<void>;

  /**
   * Emitted when the toggle loses focus.
   */
  @Event() aOnBlur?: EventEmitter<void>;

  @Watch("checked")
  checkedChanged(isChecked: boolean) {
    let value = this.value;
    if (this.binary) {
      value = isChecked;
      this.value = isChecked;
    }
    this.valueChange.emit({
      checked: isChecked,
      value: value,
    });
  }

  @Watch("checkboxIcon")
  checkboxIconChanged() {
    this.loadIcons();
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  private destroyed = false;

  private isUnstyled = false;

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.loadIcons();
  }

  connectedCallback() {
    this.destroyed = false;
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.destroyed = true;
    this.deviceModeController.disconnect();
  }

  componentDidLoad() {
    this.checkbox = this.element.shadowRoot.querySelector(
      "input[type='checkbox']"
    ) as HTMLElement;
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  async loadIcons() {
    await loadIcons([this.checkboxIcon]).catch((err) => {
      console.error("Failed to load icons:", err.missing);
    });
    // The icon request is asynchronous: the host element may already be gone
    // when it settles (page teardown, fast unmount, detached component), in
    // which case Stencil's @Element() getter throws.
    if (this.destroyed) {
      return;
    }
    let checkboxElement: HTMLElement = null;
    try {
      checkboxElement = this.element?.shadowRoot?.querySelector(
        ".any-checkbox-icon"
      ) as HTMLElement;
    } catch {
      return;
    }
    if (checkboxElement) {
      checkboxElement.innerHTML = Iconify.renderHTML(this.checkboxIcon, {});
    }
  }

  onClick(event, focus: boolean) {
    event.preventDefault();

    if (this.disabled || this.readonly) {
      return;
    }

    this.indeterminate = false;
    this.checked = !this.checked;

    if (focus) {
      this.checkbox.focus();
    }
  }

  onFocus() {
    this.focused = true;
    this.aOnFocus.emit();
  }

  onBlur() {
    this.focused = false;
    this.aOnBlur.emit();
  }

  handleChange(event) {
    if (!this.readonly) {
      this.indeterminate = false;
      this.checked = event.target.checked;
    }
  }

  /** Moves the focus to the checkbox. */
  @Method()
  async setFocus() {
    this.checkbox.focus();
  }

  /**
   * Moves the focus to the checkbox.
   * @deprecated Use `setFocus()`; this name is removed in 1.0.0.
   */
  @Method()
  async inputFocus() {
    return this.setFocus();
  }

  render() {
    const { checked, disabled, element, name, value } = this;
    const mixed = !checked && !!this.indeterminate;

    setFormValue(this.internals, name, checked ? value : "", disabled);

    const ptContext = {
      props: this,
      state: {
        checked,
        indeterminate: mixed,
        focused: this.focused,
        disabled,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = getPT("checkbox", "root", this.pt, ptContext, globalPT);
    const inputPT = getPT("checkbox", "input", this.pt, ptContext, globalPT);
    const boxPT = getPT("checkbox", "box", this.pt, ptContext, globalPT);
    const iconPT = getPT("checkbox", "icon", this.pt, ptContext, globalPT);
    const labelPT = getPT("checkbox", "label", this.pt, ptContext, globalPT);

    const {
      class: rootClass,
      style: rootStyle,
      part: rootPart,
      ...rootAttrs
    } = rootPT;
    const {
      class: inputClass,
      style: inputStyle,
      part: inputPart,
      ...inputAttrs
    } = inputPT;
    const {
      class: boxClass,
      style: boxStyle,
      part: boxPart,
      ...boxAttrs
    } = boxPT;
    const {
      class: iconClass,
      style: iconStyle,
      part: iconPart,
      ...iconAttrs
    } = iconPT;
    const {
      class: labelClass,
      style: labelStyle,
      part: labelPart,
      ...labelAttrs
    } = labelPT;

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...rootAttrs}
          part={classNames("root", rootPart)}
          class={classNames("any-element any-element-flex", rootClass)}
          style={rootStyle}
        >
          <div
            class={
              "any-checkbox any-component" +
              (this.styleClass ? " " + this.styleClass : "") +
              (this.invalid ? " any-invalid" : "") +
              (checked ? " any-checkbox-checked" : "") +
              (mixed ? " any-checkbox-indeterminate" : "") +
              (this.focused ? " any-checkbox-focused" : "") +
              (disabled ? " any-checkbox-disabled" : "")
            }
            style={this.anyStyle}
          >
            <div class="any-hidden-accessible">
              <input
                {...inputAttrs}
                type="checkbox"
                id={this.inputId}
                name={this.name}
                ref={(el) => {
                  if (el) el.indeterminate = mixed;
                }}
                checked={checked}
                disabled={disabled}
                value={this.value}
                aria-checked={mixed ? "mixed" : `${checked}`}
                required={this.required}
                aria-invalid={this.invalid ? "true" : undefined}
                aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
                tabindex={this.anyTabIndex}
                part={classNames("input", inputPart)}
                class={inputClass}
                style={inputStyle}
                onFocus={() => {
                  this.onFocus();
                }}
                onBlur={() => {
                  this.onBlur();
                }}
                onChange={(e) => {
                  this.handleChange(e);
                }}
              />
              <slot name="label" />
            </div>
            <div
              {...boxAttrs}
              part={classNames(
                "box",
                (checked || mixed) && "boxChecked",
                checked || mixed ? "any-checkbox-box-highlight" : "any-checkbox-box",
                boxPart
              )}
              class={classNames(
                "any-checkbox-box",
                (checked || mixed) && "any-highlight",
                this.focused && "any-focus",
                disabled && "any-disabled",
                boxClass
              )}
              style={boxStyle}
              onClick={(e) => {
                this.onClick(e, true);
              }}
            >
              <span
                {...iconAttrs}
                part={classNames("icon", iconPart)}
                class={classNames("any-checkbox-icon iconify", iconClass)}
                style={mergeStyles(
                  { visibility: checked ? "visible" : "hidden" },
                  iconStyle
                )}
              ></span>
              {mixed && (
                <span
                  class="any-checkbox-indeterminate-icon"
                  aria-hidden="true"
                ></span>
              )}
            </div>
          </div>
          {this.label && (
            <label
              {...labelAttrs}
              onClick={(e) => {
                this.onClick(e, true);
              }}
              htmlFor={this.inputId}
              part={classNames("label", labelPart)}
              class={classNames(
                "any-checkbox-label",
                this.labelStyleClass,
                checked && "any-checkbox-label-active",
                this.focused && "any-checkbox-label-focus",
                disabled && "any-disabled",
                labelClass
              )}
              style={labelStyle}
            >
              {this.label}
            </label>
          )}
        </div>
        {this.helperText && (
          <small
            id={`${this.inputId}-helper`}
            class={classNames("any-checkbox-helper", this.invalid && "any-invalid-helper")}
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}

let checkboxIds = 0;
