import {
  AttachInternals,
  Component,
  ComponentInterface,
  Element,
  Event,
  EventEmitter,
  Host,
  /*Listen,*/
  Prop,
  State,
  Watch,
  forceUpdate,
  h,
} from "@stencil/core";

import { RadioGroupChangeEventDetail } from "./radio-group-inteface";
import { config } from "../../global/config";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import type { AnyRadioGroupPassThroughOptions } from "./radio-group-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { setFormValue } from "../../utils/helpers";

/**
 * RadioGroup holds a set of `any-radio-button` children and keeps the selected value; it is the form
 * control (it submits the value under `name`) and its `disabled`, `readonly`, `required`, `invalid`
 * and `helperText` apply to the whole group.
 *
 * @part root - The radio group host.
 * @part helper - Helper or error message below the radio buttons.
 */
@Component({
  tag: "any-radio-group",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "radio-group.scss",
  // The radio buttons stay light DOM children (slotted): a framework owns them,
  // and the server sends the group as Declarative Shadow DOM, so hydrating
  // does not touch the light DOM.
  shadow: true,
})
export class RadioGroup implements ComponentInterface {
  private inputId = `any-rg-${radioGroupIds++}`;
  private labelId = `${this.inputId}-lbl`;
  private label?: HTMLElement | null;

  @Element() element!: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /**
   * If `true`, the radios can be deselected.
   */
  @Prop() allowEmptySelection = false;

  /**
   * The name of the control, which is submitted with the form data.
   */
  @Prop() name: string = this.inputId;

  /** Disables every radio button of the group and leaves the group out of the form data. */
  @Prop() disabled: boolean = false;

  /** Keeps the selection: the radio buttons cannot change the value. */
  @Prop() readonly: boolean = false;

  /** When present, a radio button must be selected (`aria-required`). */
  @Prop() required: boolean = false;

  /** Marks the group as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the radio buttons. */
  @Prop() helperText: string;

  /**
   * the value of the radio group.
   */
  @Prop({ mutable: true }) value?: any | null;

  /**
   * Pass Through options for the radio group.
   */
  @Prop() pt?: AnyRadioGroupPassThroughOptions = null;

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
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation of the radio buttons in the group, which
   * inherit it: `mobile` uses the touch sizes, `desktop` the theme sizes and
   * `auto` follows the viewport and touch input. Inherits the closest
   * ancestor's `deviceMode`, then the global `deviceMode` config.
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

  private isUnstyled = false;

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** The radio buttons read the group's disabled and readonly state while they render. */
  @Watch("disabled")
  @Watch("readonly")
  lockedChanged() {
    for (const radio of this.getRadios()) forceUpdate(radio);
  }

  @Watch("value")
  valueChanged(value: any | undefined) {
    this.setRadioTabindex(value);

    this.valueChange.emit({ value });
  }

  /**
   * Emitted when the value has changed.
   */
  @Event() valueChange!: EventEmitter<RadioGroupChangeEventDetail>;

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  componentDidLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    this.setRadioTabindex(this.value);
    // radio buttons that rendered before the group loaded have not seen its initial state
    if (this.disabled || this.readonly) this.lockedChanged();
  }

  private setRadioTabindex = (value: any | undefined) => {
    const radios = this.getRadios();

    // Get the first radio that is not disabled and the checked one
    const first = radios.find((radio) => !radio.disabled);
    const checked = radios.find(
      (radio) => radio.value === value && !radio.disabled
    );

    if (!first && !checked) {
      return;
    }

    // If an enabled checked radio exists, set it to be the focusable radio
    // otherwise we default to focus the first radio
    // const focusable = checked || first;

    // for (const radio of radios) {
    //   const tabindex = radio === focusable ? 0 : -1;
    //   radio.setButtonTabindex(tabindex);
    // }
  };

  private getRadios(): HTMLAnyRadioButtonElement[] {
    return Array.from(this.element.querySelectorAll("any-radio-button"));
  }

  private onClick = (ev: Event) => {
    ev.preventDefault();
    if (this.disabled || this.readonly) return;

    const selectedRadio =
      ev.target && (ev.target as HTMLElement).closest("any-radio-button");

    if (selectedRadio && !selectedRadio.readonly) {
      const currentValue = this.value;
      const newValue = selectedRadio.value;
      if (newValue !== currentValue && !selectedRadio.disabled) {
        this.value = newValue;
      } else if (this.allowEmptySelection) {
        this.value = undefined;
      }
      selectedRadio.setFocus(ev);
    }
  };

  render() {
    const { name, labelId, label } = this;
    setFormValue(
      this.internals,
      name,
      this.value === null || this.value === undefined ? "" : String(this.value),
      this.disabled
    );
    const rootPT = splitPT(
      getPT(
        "radio-group",
        "root",
        this.pt,
        {
          props: this,
          state: { value: this.value, deviceMode: this.resolvedDeviceMode },
          instance: this,
        },
        config.get("pt", {})
      )
    );
    const helperPT = splitPT(
      getPT(
        "radio-group",
        "helper",
        this.pt,
        {
          props: this,
          state: { value: this.value, deviceMode: this.resolvedDeviceMode },
          instance: this,
        },
        config.get("pt", {})
      )
    );

    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-radio-group",
          this.isUnstyled && "any-unstyled",
          this.styleClass,
          rootPT.class
        )}
        style={mergeStyles(this.anyStyle, rootPT.style)}
        role="radiogroup"
        aria-labelledby={label ? labelId : null}
        aria-disabled={this.disabled ? "true" : undefined}
        aria-readonly={this.readonly ? "true" : undefined}
        aria-required={this.required ? "true" : undefined}
        aria-invalid={this.invalid ? "true" : undefined}
        // the helper text sits in the shadow root, which aria-describedby on the host cannot reach
        aria-description={this.helperText || undefined}
        onClick={this.onClick}
        name={name}
      >
        <slot />
        {this.helperText && (
          <small
            {...helperPT.attrs}
            part={classNames("helper", helperPT.part)}
            class={classNames("any-radio-group-helper", this.invalid && "any-invalid-helper", helperPT.class)}
            style={helperPT.style}
            aria-hidden="true"
          >
            {this.helperText}
          </small>
        )}
      </Host>
    );
  }
}

let radioGroupIds = 0;
