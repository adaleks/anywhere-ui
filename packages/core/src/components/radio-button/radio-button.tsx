import {
  Component,
  Host,
  h,
  Prop,
  Element,
  State,
  EventEmitter,
  Event,
  Method,
  Watch,
} from "@stencil/core";

import {
  addEventListener,
  // getAriaLabel,
  removeEventListener,
} from "../../utils/helpers";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyRadioButtonPassThroughOptions } from "./radio-button-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";

/**
 * @part root - The component root.
 * @part input - The native radio input.
 * @part box - The visual radio box.
 * @part icon - The inner radio icon.
 * @part label - The label.
 */
@Component({
  tag: "any-radio-button",
  styleUrl: "radio-button.scss",
  shadow: true,
})
export class RadioButton {
  @Element() private element: HTMLElement;

  private radiobutton: HTMLElement | null = null;
  private nativeInput!: HTMLInputElement;
  private radioGroup: HTMLAnyRadioGroupElement | null = null;
  private isUnstyled = false;

  /**
   * If `true`, the radio is focused.
   */
  @State() focused: boolean = false;

  /**
   * If `true`, the radio is selected.
   */
  @State() checked: boolean = false;

  /**
   * the value of the radio.
   */
  @Prop() value?: any | null;

  /**
   * Identifier of the focus input to match a label defined for the component.
   */
  @Prop() inputId: string = `any-rb-${radiobuttonIds++}`;

  /**
   * Label of the radiobutton.
   */
  @Prop() label: string = null;

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: any = null;

  /**
   * Style class of the label.
   */
  @Prop() labelStyleClass: string = null;

  /**
   * Pass Through options for the radio button sections.
   */
  @Prop() pt?: AnyRadioButtonPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a larger box with a 44px hit area and a touch-sized label row),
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
   * When present, it specifies that the element should be disabled. A disabled `any-radio-group`
   * disables every radio button in it.
   */
  @Prop() disabled: boolean = false;

  /**
   * Keeps the radio button from being selected by the user. A read-only `any-radio-group` makes
   * every radio button in it read-only.
   */
  @Prop() readonly: boolean = false;

  /**
   * The name of the control, which is submitted with the form data.
   */
  @Prop() name: string = this.inputId;

  /** When present, the radio button is required. */
  @Prop() required: boolean = false;

  /** Marks the radio button as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the radio button. */
  @Prop() helperText: string;

  /**
   * Index of the element in tabbing order
   */
  @Prop() anyTabIndex?: number = 0;

  /**
   * Callback to invoke on radio button select.
   */
  @Event() aOnSelect?: EventEmitter<MouseEvent>;

  /**
   * Callback to invoke when the radio button receives focus.
   */
  @Event() aOnFocus?: EventEmitter<FocusEvent>;

  /**
   * Callback to invoke when the radio button loses focus.
   */
  @Event() aOnBlur?: EventEmitter<FocusEvent>;

  /**
   * Applies focus.
   */
  @Method()
  async setFocus(ev: any) {
    ev.stopPropagation();
    ev.preventDefault();

    this.radiobutton.focus();
  }

  connectedCallback() {
    this.deviceModeController.connect();
    if (this.value === undefined) {
      this.value = this.inputId;
    }
    const radioGroup = (this.radioGroup =
      this.element.closest("any-radio-group"));
    if (radioGroup) {
      this.updateState();
      addEventListener(radioGroup, "valueChange", this.updateState);
    }
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    const radioGroup = this.radioGroup;
    if (radioGroup) {
      removeEventListener(radioGroup, "valueChange", this.updateState);
      this.radioGroup = null;
    }
  }

  private updateState = () => {
    if (this.radioGroup) {
      this.checked = this.radioGroup.value === this.value;
    }
  };

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    this.radiobutton = this.element.shadowRoot.querySelector(
      "input[type='radio']"
    ) as HTMLElement;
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

  /** Disabled by itself or by its group. */
  private get isDisabled() {
    return this.disabled || !!this.radioGroup?.disabled;
  }

  /** Read-only by itself or by its group. */
  private get isReadonly() {
    return this.readonly || !!this.radioGroup?.readonly;
  }

  onClick(event, focus: boolean) {
    event.preventDefault();

    if (this.isDisabled || this.isReadonly) {
      return;
    }

    this.checked = this.nativeInput.checked;

    this.aOnSelect.emit(event);

    if (focus) {
      this.radiobutton.focus();
    }
  }

  onFocus(e) {
    this.focused = true;
    this.aOnFocus.emit(e);
  }

  onBlur(e) {
    this.focused = false;
    this.aOnBlur.emit(e);
  }

  render() {
    const { checked, focused } = this;
    const disabled = this.isDisabled;

    const ptContext = {
      props: this,
      state: { checked, focused, disabled, deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("radio-button", "root", this.pt, ptContext, globalPT)
    );
    const inputPT = splitPT(
      getPT("radio-button", "input", this.pt, ptContext, globalPT)
    );
    const boxPT = splitPT(
      getPT("radio-button", "box", this.pt, ptContext, globalPT)
    );
    const iconPT = splitPT(
      getPT("radio-button", "icon", this.pt, ptContext, globalPT)
    );
    const labelPT = splitPT(
      getPT("radio-button", "label", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div class="any-element any-element-flex">
          <div
            {...rootPT.attrs}
            part={classNames("root", rootPT.part)}
            style={mergeStyles(this.anyStyle, rootPT.style)}
            class={classNames(
              "any-radiobutton any-component",
              this.invalid && "any-invalid",
              this.styleClass,
              checked && "any-radiobutton-checked",
              focused && "any-radiobutton-focused",
              disabled && "any-radiobutton-disabled",
              rootPT.class
            )}
            role="radio"
          >
            <div class="any-hidden-accessible">
              <input
                {...inputPT.attrs}
                part={classNames("input", inputPT.part)}
                class={inputPT.class}
                style={inputPT.style}
                type="radio"
                id={this.inputId}
                name={this.name}
                checked={checked}
                disabled={disabled}
                value={this.value}
                aria-checked={`${checked}`}
                required={this.required}
                aria-invalid={this.invalid ? "true" : undefined}
                aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
                tabindex={this.anyTabIndex}
                onFocus={(e) => {
                  this.onFocus(e);
                }}
                onBlur={(e) => {
                  this.onBlur(e);
                }}
                ref={(nativeEl) =>
                  (this.nativeInput = nativeEl as HTMLInputElement)
                }
              />
            </div>
            <div
              {...boxPT.attrs}
              part={classNames("box", boxPT.part)}
              class={classNames(
                "any-radiobutton-box",
                checked && "any-highlight",
                focused && "any-focus",
                disabled && "any-disabled",
                boxPT.class
              )}
              style={boxPT.style}
              onClick={(e) => {
                this.onClick(e, true);
              }}
            >
              <span
                {...iconPT.attrs}
                part={classNames("icon", iconPT.part)}
                class={classNames("any-radiobutton-icon", iconPT.class)}
                style={iconPT.style}
              ></span>
            </div>
          </div>
          <label
            {...labelPT.attrs}
            part={classNames("label", labelPT.part)}
            class={classNames(
              "any-radiobutton-label",
              this.labelStyleClass,
              checked && "any-radiobutton-label-active",
              focused && "any-radiobutton-label-focus",
              disabled && "any-disabled",
              labelPT.class
            )}
            style={labelPT.style}
            onClick={(e) => {
              this.onClick(e, true);
            }}
          >
            {this.label}
          </label>
        </div>
        {this.helperText && (
          <small
            id={`${this.inputId}-helper`}
            class={classNames("any-radiobutton-helper", this.invalid && "any-invalid-helper")}
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}

let radiobuttonIds = 0;
