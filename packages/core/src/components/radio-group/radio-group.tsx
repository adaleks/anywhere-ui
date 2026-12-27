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
 * @part root - The radio group host.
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

    const selectedRadio =
      ev.target && (ev.target as HTMLElement).closest("any-radio-button");

    if (selectedRadio) {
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
      false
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
        onClick={this.onClick}
        name={name}
      >
        <slot />
      </Host>
    );
  }
}

let radioGroupIds = 0;
