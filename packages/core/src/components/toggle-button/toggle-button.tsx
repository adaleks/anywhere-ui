import {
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
import Iconify from "@iconify/iconify";
import { config } from "../../global/config";
import { loadIcons } from "../../utils/load-icons";
import { setFormValue } from "../../utils/helpers";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import type { AnyToggleButtonPassThroughOptions } from "./toggle-button-pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";

const toggleButtonIds = { current: 0 };

export interface ToggleButtonChangeEvent {
  /** The new state. */
  checked: boolean;
  /** The click or key event that caused the change. */
  originalEvent: Event;
}

/**
 * ToggleButton is a button with an on and an off state, each with its own
 * label and icon.
 *
 * @slot - Custom content that replaces the icon and the label.
 * @part root - The native button.
 * @part icon - The state icon.
 * @part label - The state label.
 * @part helper - Helper or error text.
 */
@Component({
  tag: "any-toggle-button",
  // submits its value with a surrounding <form> through ElementInternals
  formAssociated: true,
  styleUrl: "toggle-button.scss",
  shadow: true,
})
export class AnyToggleButton {
  @Element() element: HTMLElement;

  @AttachInternals() internals: ElementInternals;

  /** Whether the button is on. */
  @Prop({ mutable: true }) checked: boolean = false;

  /** Label shown in the on state. */
  @Prop() checkedLabel: string = "Yes";

  /** Label shown in the off state. */
  @Prop() uncheckedLabel: string = "No";

  /** Iconify icon shown in the on state, e.g. `fa-solid:check`. */
  @Prop() checkedIcon: string = null;

  /** Iconify icon shown in the off state, e.g. `fa-solid:times`. */
  @Prop() uncheckedIcon: string = null;

  /** Position of the icon relative to the label. */
  @Prop() iconPos: "left" | "right" = "left";

  /** Size of the button. */
  @Prop() size: "small" | "normal" | "large" = "normal";

  /** Id of the native button, used by labels and `aria-describedby`. */
  @Prop() inputId: string = `any-tb-${toggleButtonIds.current++}`;

  /** Form field name of the hidden input. */
  @Prop() name: string = this.inputId;

  /** Disables the button: it cannot be focused, clicked or toggled. */
  @Prop() disabled: boolean = false;

  /** Keeps the button focusable but prevents toggling. */
  @Prop() readonly: boolean = false;

  /** Marks the field as required. */
  @Prop() required: boolean = false;

  /** Marks the field as invalid and styles the helper text as an error. */
  @Prop() invalid: boolean = false;

  /** Helper or error message shown below the button. */
  @Prop() helperText: string;

  /** Accessible name when the label alone is not descriptive. */
  @Prop() ariaLabel: string = null;

  /** Id of the element that labels the button. */
  @Prop() ariaLabelledBy: string = null;

  /** Tab index of the native button. */
  @Prop() anyTabIndex: number = 0;

  /** Inline style of the button. */
  @Prop() anyStyle: any = null;

  /** Style class of the button. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the toggle button sections. */
  @Prop() pt?: AnyToggleButtonPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px touch target and 16px text; hover colours are left out because a tap would leave them stuck),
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

  /** Emitted when the user toggles the button. */
  @Event() valueChange: EventEmitter<ToggleButtonChangeEvent>;

  /** Emitted when the button receives focus. */
  @Event() aOnFocus: EventEmitter<FocusEvent>;

  /** Emitted when the button loses focus. */
  @Event() aOnBlur: EventEmitter<FocusEvent>;

  private button: HTMLButtonElement;
  private isUnstyled = false;
  private hasDefaultSlot = false;
  private renderedIcon: string = null;

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasDefaultSlot = Array.from(this.element.childNodes).some(
      (node) =>
        (node.nodeType === Node.ELEMENT_NODE && !(node as Element).hasAttribute("slot")) ||
        (node.nodeType === Node.TEXT_NODE && !!node.textContent.trim())
    );
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  componentDidRender() {
    this.renderIcon();
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Moves focus to the button. */
  @Method()
  async setFocus(): Promise<void> {
    if (!this.disabled) this.button?.focus();
  }

  private get currentIcon(): string {
    return this.checked ? this.checkedIcon : this.uncheckedIcon;
  }

  private async renderIcon() {
    const icon = this.currentIcon;
    const target = this.element.shadowRoot?.querySelector<HTMLElement>(".any-togglebutton-icon");
    if (!icon || !target || this.renderedIcon === icon) return;
    this.renderedIcon = icon;
    try {
      await loadIcons([icon]);
      // The state may have changed while the icon was loading.
      if (this.currentIcon === icon) target.innerHTML = Iconify.renderHTML(icon, {});
    } catch {
      this.renderedIcon = null;
    }
  }

  private onClick = (event: MouseEvent) => {
    if (this.disabled || this.readonly) return;
    this.checked = !this.checked;
    this.valueChange.emit({ checked: this.checked, originalEvent: event });
  };

  render() {
    const checked = !!this.checked;
    const icon = this.currentIcon;
    const label = checked ? this.checkedLabel : this.uncheckedLabel;
    const helperId = this.helperText ? `${this.inputId}-helper` : undefined;
    const ptContext = {
      props: this,
      state: {
        checked,
        disabled: this.disabled,
        invalid: this.invalid,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("toggle-button", "root", this.pt, ptContext, globalPT));
    const iconPT = splitPT(getPT("toggle-button", "icon", this.pt, ptContext, globalPT));
    const labelPT = splitPT(getPT("toggle-button", "label", this.pt, ptContext, globalPT));
    const helperPT = splitPT(getPT("toggle-button", "helper", this.pt, ptContext, globalPT));

    if (icon !== this.renderedIcon) this.renderedIcon = null;
    setFormValue(this.internals, this.name, checked ? "true" : "", this.disabled);

    return (
      <Host
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <button
          {...rootPT.attrs}
          ref={(el) => (this.button = el as HTMLButtonElement)}
          part={classNames("root", rootPT.part)}
          id={this.inputId}
          type="button"
          class={classNames(
            "any-togglebutton any-component",
            checked && "any-togglebutton-checked",
            this.size === "small" && "any-togglebutton-sm",
            this.size === "large" && "any-togglebutton-lg",
            this.invalid && "any-invalid",
            this.disabled && "any-disabled",
            this.readonly && "any-readonly",
            this.styleClass,
            rootPT.class
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
          disabled={this.disabled}
          tabindex={this.anyTabIndex}
          aria-pressed={checked ? "true" : "false"}
          aria-label={this.ariaLabel || undefined}
          aria-labelledby={this.ariaLabelledBy || undefined}
          aria-invalid={this.invalid ? "true" : undefined}
          aria-required={this.required ? "true" : undefined}
          aria-describedby={helperId}
          onClick={this.onClick}
          onFocus={(event) => this.aOnFocus.emit(event)}
          onBlur={(event) => this.aOnBlur.emit(event)}
        >
          {this.hasDefaultSlot ? (
            <slot />
          ) : (
            [
              icon && (
                <span
                  {...iconPT.attrs}
                  key={`icon-${icon}`}
                  part={classNames("icon", iconPT.part)}
                  class={classNames(
                    "any-togglebutton-icon",
                    label && `any-togglebutton-icon-${this.iconPos === "right" ? "right" : "left"}`,
                    iconPT.class
                  )}
                  style={iconPT.style}
                  aria-hidden="true"
                ></span>
              ),
              label && (
                <span
                  {...labelPT.attrs}
                  part={classNames("label", labelPT.part)}
                  class={classNames("any-togglebutton-label", labelPT.class)}
                  style={labelPT.style}
                >
                  {label}
                </span>
              ),
            ]
          )}
        </button>
        {this.helperText && (
          <small
            {...helperPT.attrs}
            part={classNames("helper", helperPT.part)}
            id={helperId}
            class={classNames(
              "any-togglebutton-helper",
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
