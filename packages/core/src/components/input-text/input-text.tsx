import {
  Component,
  Host,
  h,
  Prop,
  Event,
  EventEmitter,
  Watch,
  Element,
  Method,
  State,
  AttachInternals,
} from "@stencil/core";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import type { AnyInputTextPassThroughOptions } from "./input-text-pt";
import { externalLabelText, setFormValidity, setFormValue } from "../../utils/helpers";
import { AnywhereStyle, applyShadowStyles } from "../../utils/styles";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";

/**
 * The InputText component is a wrapper to the HTML input element with custom styling and additional
 * functionality. The native input lives in the shadow root: the component is a form-associated
 * custom element that submits its value under `name`, and a `<label for>` outside it points to the
 * host's `id` (the host forwards the focus to the input and gives it the label's text).
 *
 * @part root - The component root.
 * @part wrapper - The input wrapper.
 * @part label - The label.
 * @part input - The main input text element.
 * @part iconLeft - The left icon wrapper.
 * @part iconRight - The right icon wrapper.
 * @part any-inputtext - Deprecated: use `input`; removed in 1.0.0.
 * @part inputHolder - The wrapper of the input and its start and end slots.
 * @slot iconLeft - Slot for an icon to be placed on the left side of the input.
 * @slot start - Slot for content to be placed at the start of the input.
 * @slot end - Slot for content to be placed at the end of the input.
 * @slot iconRight - Slot for an icon to be placed on the right side of the input.
 *
 */
@Component({
  tag: "any-input-text",
  styleUrl: "input-text.scss",
  shadow: { delegatesFocus: true },
  formAssociated: true,
})
export class AnyInputText {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  private nativeInput?: HTMLInputElement;

  /** The text of the `<label>` elements outside the component that point to the host. */
  @State() externalLabel?: string;

  /**
   * Value of the input text
   */
  @Prop({ mutable: true }) value: string = null;

  /**
   * Id of the native input inside the shadow root, which the label of the `label` prop points to.
   * A `<label for>` outside the component points to the host's `id` instead.
   */
  @Prop() inputId: string = `any-input-text-${inputIds++}`;

  /**
   * Name of the input text: the form field the value is submitted under.
   */
  @Prop() name: string = this.inputId;

  /**
   * Label of the input text
   */
  @Prop() label: string = null;

  /**
   * When enabled, the label will have floating effect on input text focus
   */
  @Prop() floatLabel: boolean = false;

  /**
   * The class of input wrapper element
   */
  @Prop() inputWrapperClass: string = null;

  /**
   * The class of input holder element
   */
  @Prop() inputHolderClass: string = null;

  /**
   * When present, it specifies that the element should be disabled
   */
  @Prop() disabled: boolean = false;

  /**
   * When present, it specifies that the element value cannot be changed
   */
  @Prop() readonly: boolean = false;

  /**
   * Default text to display when no value in input text
   */
  @Prop() placeholder: string = null;

  /**
   * The class of right icon wrapper element
   */
  @Prop() rightIconClass: string = null;

  /**
   * The class of left icon wrapper element
   */
  @Prop() leftIconClass: string = null;

  /**
   * Inline style of the element
   */
  @Prop() inputStyle?: any = null;

  /**
   * Inline style of the element
   */
  @Prop() inputClass?: string = null;

  /**
   * Pass Through options for the input text sections.
   */
  @Prop() pt?: AnyInputTextPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: any = null;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Size of the input field.
   */
  @Prop() size: number;

  /**
   * Maximum number of character allows in the input field.
   */
  @Prop() maxlength: number;

  /**
   * Specifies tab order of the element.
   */
  @Prop() anyTabIndex: string;

  /**
   * Title text of the input text.
   */
  @Prop() aTitle: string;

  /**
   * Sets `aria-required` on the input.
   * @deprecated Use `required`, which marks the input as required for the form and for assistive
   * technology; this name is removed in 1.0.0.
   */
  @Prop() anyAriaRequired: boolean;
  /**
   * When present, it specifies that an input field is required.
   */
  @Prop() required: boolean;

  /** Marks the input as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the input. */
  @Prop() helperText: string;

  /**
   * Used to define a string that autocomplete attribute the current element.
   */
  @Prop() autocomplete: string;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px touch
   * target and 16px text, which keeps iOS from zooming into the input),
   * `desktop` the theme sizes and `auto` follows the viewport and touch input.
   * Inherits the closest ancestor's `deviceMode`, then the global `deviceMode` config.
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
   * Callback to invoke when value of input text changes
   */
  @Event() valueChange: EventEmitter<string>;

  @Watch("value")
  valueChanged() {
    const inputEl = this.nativeInput;
    // only update if model and view differ
    if (inputEl && inputEl.value !== (this.value ?? "")) {
      inputEl.value = this.value ?? "";
    }
  }

  /** Returns the native `<input>` element inside the shadow root. */
  @Method()
  async getNativeElement(): Promise<HTMLInputElement | null> {
    return this.nativeInput ?? null;
  }

  /** Moves the focus to the native input. */
  @Method()
  async setFocus(): Promise<void> {
    this.nativeInput?.focus();
  }

  /**
   * Returns the native `<input>` element.
   * @deprecated Use `getNativeElement()`; this name is removed in 1.0.0.
   */
  @Method()
  async getInputRef(): Promise<HTMLInputElement | null> {
    return this.getNativeElement();
  }

  inputChanged(ev: any) {
    let val = ev.target && ev.target.value;
    if (this.value !== val) {
      this.value = val;
      this.valueChange.emit(this.value);
    }
  }

  private isUnstyled = false;

  @Watch("unstyled")
  @Watch("externalStyles")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.applyStyles();
  }

  private applyStyles() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    this.applyStyles();
    this.externalLabel = externalLabelText(this.internals);
  }

  componentDidRender() {
    setFormValidity(this.internals, this.nativeInput);
  }

  render() {
    const ptContext = {
      props: this,
      state: {
        value: this.value,
        disabled: this.disabled,
        readonly: this.readonly,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("input-text", "root", this.pt, ptContext, globalPT)
    );
    const wrapperPT = splitPT(
      getPT("input-text", "wrapper", this.pt, ptContext, globalPT)
    );
    const labelPT = splitPT(
      getPT("input-text", "label", this.pt, ptContext, globalPT)
    );
    const inputPT = splitPT(
      getPT("input-text", "input", this.pt, ptContext, globalPT)
    );
    const iconLeftPT = splitPT(
      getPT("input-text", "iconLeft", this.pt, ptContext, globalPT)
    );
    const iconRightPT = splitPT(
      getPT("input-text", "iconRight", this.pt, ptContext, globalPT)
    );
    setFormValue(this.internals, this.name, this.value, this.disabled);

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames("any-element", this.styleClass, rootPT.class)}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          <div
            {...wrapperPT.attrs}
            part={classNames("wrapper", wrapperPT.part)}
            class={classNames(
              this.floatLabel && "any-float-label",
              this.inputWrapperClass,
              wrapperPT.class
            )}
            style={wrapperPT.style}
          >
            <i
              {...iconLeftPT.attrs}
              part={classNames("iconLeft", iconLeftPT.part)}
              class={classNames(
                this.leftIconClass,
                "iconify",
                iconLeftPT.class
              )}
              style={iconLeftPT.style}
            >
              <slot name="iconLeft" />
            </i>
            {this.label && !this.floatLabel && (
              <label
                {...labelPT.attrs}
                part={classNames("label", labelPT.part)}
                class={labelPT.class}
                style={labelPT.style}
                htmlFor={this.inputId}
              >
                {this.label}
              </label>
            )}
            <span
              part={classNames("inputHolder")}
              class={classNames(
                this.floatLabel && "any-float-label",
                this.inputHolderClass
              )}
            >
              <slot name="start" />
              <input
                {...inputPT.attrs}
                part={classNames("input", "any-inputtext", inputPT.part)}
                id={this.inputId}
                name={this.name}
                disabled={this.disabled}
                readonly={this.readonly}
                placeholder={this.placeholder}
                type="text"
                style={mergeStyles(this.inputStyle, inputPT.style)}
                size={this.size}
                maxlength={this.maxlength}
                tabindex={this.anyTabIndex}
                title={this.aTitle}
                aria-required={this.required || this.anyAriaRequired ? "true" : undefined}
                aria-invalid={this.invalid ? "true" : undefined}
                aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
                aria-label={inputPT.attrs?.["aria-label"] ?? (this.label ? undefined : this.externalLabel)}
                required={this.required}
                autocomplete={this.autocomplete}
                class={classNames(
                  "any-component any-inputtext any-corner-all",
                  this.value && "any-filled",
                  this.invalid && "any-invalid",
                  this.inputClass,
                  inputPT.class
                )}
                value={this.value}
                ref={(el) => (this.nativeInput = el)}
                onInput={this.inputChanged.bind(this)}
              />
              <slot name="end" />
              {this.label && this.floatLabel && (
                <label
                  {...labelPT.attrs}
                  part={classNames("label", labelPT.part)}
                  class={labelPT.class}
                  style={labelPT.style}
                  htmlFor={this.inputId}
                >
                  {this.label}
                </label>
              )}
            </span>
            <i
              {...iconRightPT.attrs}
              part={classNames("iconRight", iconRightPT.part)}
              class={classNames(
                this.rightIconClass,
                "iconify",
                iconRightPT.class
              )}
              style={iconRightPT.style}
            >
              <slot name="iconRight" />
            </i>
          </div>
          {this.helperText && (
            <small
              id={`${this.inputId}-helper`}
              class={classNames("any-input-text-helper", this.invalid && "any-invalid-helper")}
            >
              {this.helperText}
            </small>
          )}
        </div>
      </Host>
    );
  }
}

let inputIds = 0;
