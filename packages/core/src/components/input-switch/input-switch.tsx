import {
  AttachInternals,
  Component,
  Host,
  h,
  Element,
  Event,
  EventEmitter,
  State,
  Prop,
  Watch,
} from "@stencil/core";

import { setFormValue } from "../../utils/helpers";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyInputSwitchPassThroughOptions } from "./input-switch-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";

/** Detail of the InputSwitch `valueChange` event. */
export interface InputSwitchChangeEvent {
  /** The click or key press that toggled the switch. */
  originalEvent: Event;
  /** Whether the switch is on now. */
  checked: boolean;
}

/**
 * InputSwitch is used to select a boolean value.
 *
 * @part root - The component root.
 * @part input - The native checkbox input.
 * @part slider - The visual slider.
 */
@Component({
  tag: "any-input-switch",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "input-switch.scss",
  shadow: true,
})
export class InputSwitch {
  private inputswitch: HTMLElement | null = null;
  private value: any = false;
  private isUnstyled = false;

  @Element() private element: HTMLElement;


  @AttachInternals() internals: ElementInternals;

  @State() focused: boolean = false;

  /**
   * Identifier of the focus input to match a label defined for the component.
   */
  @Prop() inputId: string = `any-isw-${inputSwitchIds++}`;

  /**
   * Name of the checkbox group.
   */
  @Prop() name: string = this.inputId;

  /** When present, the switch is required. */
  @Prop() required: boolean = false;

  /** Marks the switch as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the switch. */
  @Prop() helperText: string;

  /**
   * If `true`, the input-switch is selected.
   */
  @Prop({ mutable: true }) checked: boolean = false;

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: any = null;

  /**
   * When present, it specifies that the element should be disabled.
   */
  @Prop() disabled: boolean = false;

  /**
   * When present, it specifies that the component cannot be edited.
   */
  @Prop() readonly: boolean = false;

  /**
   * Value in checked state.
   */
  @Prop() trueValue: any = true;

  /**
   * Value in unchecked state.
   */
  @Prop() falseValue: any = false;

  /**
   * Index of the element in tabbing order
   */
  @Prop() anyTabIndex?: number = 0;

  /**
   * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
   */
  @Prop() ariaLabelledBy?: string = null;

  /**
   * Establishes relationships between the component and label(s) where its value should be one or more element IDs.
   * @deprecated Use `ariaLabelledBy`; this name is removed in 1.0.0.
   */
  @Prop() ariaLabeledBy?: string = null;

  /**
   * Pass Through options for the input switch sections.
   */
  @Prop() pt?: AnyInputSwitchPassThroughOptions = null;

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
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a larger track and thumb with a 44px hit area),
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
   * Callback to invoke when value of dropdown changes.
   */
  @Event() valueChange?: EventEmitter<InputSwitchChangeEvent>;

  /**
   * Emitted when the toggle has focus.
   */
  @Event() aOnFocus?: EventEmitter<void>;

  /**
   * Emitted when the toggle loses focus.
   */
  @Event() aOnBlur?: EventEmitter<void>;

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
    this.inputswitch = this.element.shadowRoot.querySelector(
      "input[type='checkbox']"
    ) as HTMLInputElement;

    this.value = this.checked ? this.trueValue : this.falseValue;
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
      const inputChecked = event.target.checked;
      this.updateValue(event, inputChecked);
    }
  }

  onClick(event: Event) {
    // The hidden native input handles its own change and the click bubbles to
    // this handler; avoid toggling a second time.
    if ((event.target as HTMLElement)?.tagName === "INPUT") {
      return;
    }
    if (!this.disabled && !this.readonly) {
      event.preventDefault();
      this.toggle(event);
      this.inputswitch.focus();
    }
  }

  updateValue(event: Event, value: boolean) {
    this.value = value ? this.trueValue : this.falseValue;
    this.checked = value;
    // this.onModelChange(this.modelValue);
    this.valueChange.emit({
      originalEvent: event,
      checked: this.checked,
    });
  }

  toggle(event: Event) {
    this.updateValue(event, !this.isChecked());
  }

  isChecked() {
    return this.checked;
  }

  render() {
    const { checked, disabled, element, name, value } = this;

    // derived from `checked`: `value` is only synced after the first render
    setFormValue(this.internals, name, checked ? String(this.trueValue) : "", disabled);

    const ptContext = {
      props: this,
      state: {
        checked,
        focused: this.focused,
        disabled,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("input-switch", "root", this.pt, ptContext, globalPT)
    );
    const inputPT = splitPT(
      getPT("input-switch", "input", this.pt, ptContext, globalPT)
    );
    const sliderPT = splitPT(
      getPT("input-switch", "slider", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        class={this.isUnstyled ? "any-unstyled" : undefined}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div class="any-element">
          <div
            {...rootPT.attrs}
            part={classNames("root", rootPT.part)}
            class={classNames(
              "any-inputswitch any-component",
              this.invalid && "any-invalid",
              checked && "any-inputswitch-checked",
              this.focused && "any-focus",
              disabled && "any-disabled",
              rootPT.class
            )}
            style={mergeStyles(this.anyStyle, rootPT.style)}
            onClick={(e) => {
              this.onClick(e);
            }}
            onKeyDown={(e: KeyboardEvent) => {
              if (e.key === "Enter") this.onClick(e);
            }}
          >
            <div class="any-hidden-accessible">
              <input
                {...inputPT.attrs}
                part={classNames("input", inputPT.part)}
                class={inputPT.class}
                style={inputPT.style}
                type="checkbox"
                tabindex={this.anyTabIndex}
                aria-labelledby={this.ariaLabelledBy ?? this.ariaLabeledBy ?? undefined}
                role="switch"
                id={this.inputId}
                name={this.name}
                checked={checked}
                disabled={this.disabled}
                value={this.value}
                aria-checked={`${checked}`}
                required={this.required}
                aria-invalid={this.invalid ? "true" : undefined}
                aria-describedby={this.helperText ? `${this.inputId}-helper` : undefined}
                onFocus={() => {
                  this.onFocus();
                }}
                onBlur={() => {
                  this.onBlur();
                }}
                onChange={(e) => {
                  this.handleChange(e);
                }}
                onClick={(e) => {
                  e.stopPropagation();
                }}
              />
            </div>
            <span
              {...sliderPT.attrs}
              part={classNames("slider", sliderPT.part)}
              class={classNames("any-inputswitch-slider", sliderPT.class)}
              style={sliderPT.style}
            ></span>
          </div>
          {this.helperText && (
            <small
              id={`${this.inputId}-helper`}
              class={classNames("any-inputswitch-helper", this.invalid && "any-invalid-helper")}
            >
              {this.helperText}
            </small>
          )}
        </div>
      </Host>
    );
  }
}

let inputSwitchIds = 0;
