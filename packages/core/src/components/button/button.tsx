import {
  Component,
  Host,
  h,
  Prop,
  Element,
  Event,
  EventEmitter,
  Watch,
  Method,
  State,
} from "@stencil/core";
import Iconify from "@iconify/iconify";
import { loadIcons } from "../../utils/load-icons";
import { hasShadowDom } from "../../utils/helpers";
import { waitForElm } from "../../utils/utils";
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { AnyButtonPassThroughOptions } from "./button-pt";
import { containComponentEvents } from "../../utils/events";

/**
 * Button is an extension to the standard button element with icons and theming.
 *
 * @slot content - Custom content rendered inside the button.
 * @part root - The native button element.
 * @part content - The custom content span.
 * @part label - The label element.
 * @part icon - The icon element.
 * @part loadingIcon - The icon element while loading.
 * @part badge - The badge element.
 * @part ink - The ripple ink (from `any-ripple-effect`).
 * @part any-button - Deprecated: use `root`; removed in 1.0.0.
 * @part any-button-label - Deprecated: use `label`; removed in 1.0.0.
 * @part any-ink - Deprecated: use `ink`; removed in 1.0.0.
 */
@Component({
  tag: "any-button",
  styleUrl: "button.scss",
  shadow: true,
})
export class AnyButton {
  private hasContentSlot: boolean = false;

  private isUnstyled = false;

  @Element() private element: HTMLElement;

  /**
   * Type of the button.
   */
  @Prop() type: "button" | "submit" | "reset" = "button";

  /**
   * Text of the button.
   */
  @Prop() label: string = null;

  /**
   * When present, it specifies that the component should be disabled.
   */
  @Prop() disabled: boolean = false;

  /** Enables the ripple ink effect on click. */
  @Prop() ripple: boolean = true;

  /**
   * Style class of the element.
   */
  @Prop() styleClass: string = null;

  /**
   * Name of the icon.
   */
  @Prop() icon: string = null;

  /**
   * Position of the icon, valid values are "left" and "right".
   */
  @Prop() iconPos: "left" | "right" | "top" | "bottom" = "left";

  /**
   * Width of the icon
   */
  @Prop() iconWidth: number = null;

  /**
   * Height of the icon
   */
  @Prop() iconHeight: number = null;

  /**
   * Value of the badge.
   */
  @Prop() badge: string = null;

  /**
   * Style class of the badge.
   */
  @Prop() badgeClass: string = null;

  /**
   * Icon to display in loading state.
   */
  @Prop() loadingIcon: string = "fa-solid:spinner";

  /**
   * Style class of the icon element
   */
  @Prop() loadingIconStyleClass: string = "any-spin";

  /**
   * Whether the button is in loading state.
   */
  @Prop() loading: boolean = false;

  /**
   * Inline style of the element.
   */
  @Prop() anyStyle?: any = null;

  /**
   * Pass Through options for the button sections.
   */
  @Prop() pt?: AnyButtonPassThroughOptions = null;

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
   * Desktop or mobile presentation: `mobile` uses the touch sizes (a 44px touch
   * target and 16px text), `desktop` the theme sizes and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`, then
   * the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  /**
   * Callback to execute when button is clicked.
   */
  @Event() aOnClick?: EventEmitter<MouseEvent>;

  /**
   * Callback to execute when button is focused.
   */
  @Event() aOnFocus?: EventEmitter<FocusEvent>;

  /**
   * Callback to execute when button loses focus.
   */
  @Event() aOnBlur?: EventEmitter<FocusEvent>;

  // a new icon (a show/hide toggle) is loaded and rendered like the first one
  @Watch("icon")
  iconChanged() {
    this.loadIcons();
  }

  @Watch("loading")
  valueChanged() {
    waitForElm(this.element.shadowRoot, ".any-button-icon").then(
      (icon: HTMLElement) => {
        this.renderIcon(icon);
      }
    );
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Returns the native `<button>` element inside the shadow root. */
  @Method()
  async getNativeElement(): Promise<HTMLButtonElement | null> {
    return this.element.shadowRoot.querySelector("button");
  }

  /**
   * Returns the native `<button>` element inside the shadow root.
   * @deprecated Use `getNativeElement()`; this name is removed in 1.0.0.
   */
  @Method()
  async getButtonRef(): Promise<HTMLButtonElement | null> {
    return this.getNativeElement();
  }

  /**
   * Initializes the component before it is rendered.
   *
   * No parameters.
   *
   * No return value.
   */
  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasContentSlot = !!this.element.querySelector('[slot="content"]');
    this.loadIcons();
  }

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /**
   * Asynchronously loads icons and renders them.
   *
   * @return {Promise<void>} - A promise that resolves when the icons are loaded and rendered.
   */
  async loadIcons() {
    await loadIcons([this.icon, this.loadingIcon]).catch((err) => {
      console.error("Failed to load icons:", err.missing);
    });
    waitForElm(this.element.shadowRoot, ".any-button-icon").then(
      (icon: HTMLElement) => {
        this.renderIcon(icon);
      }
    );
  }

  /**
   * Renders an icon using the provided HTMLElement.
   *
   * @param icon - The HTMLElement to render the icon into.
   */
  renderIcon(icon: HTMLElement): void {
    icon.innerHTML = Iconify.renderHTML(
      this.loading ? this.loadingIcon : this.icon,
      {
        width: this.iconWidth,
        height: this.iconHeight,
      }
    );
  }

  /** Clears any in-flight ripple animation. */
  @Method()
  async resetRipple(): Promise<void> {
    const ripple = this.element.shadowRoot.querySelector("any-ripple-effect") as any;
    ripple?.reset?.();
    ripple?.shadowRoot
      ?.querySelector(".any-ink")
      ?.classList.remove("any-ink-active");
  }

  private handleClick = (ev: Event) => {
    if (this.type !== "button") {
      if (hasShadowDom(this.element)) {
        // this button wants to specifically submit a form
        // climb up the dom to see if we're in a <form>
        // and if so, then use JS to submit it
        const form = this.element.closest("form");
        if (form) {
          ev.preventDefault();

          const fakeButton = document.createElement("button");
          fakeButton.type = this.type;
          fakeButton.style.display = "none";
          form.appendChild(fakeButton);
          fakeButton.click();
          fakeButton.remove();
        }
      }
    }
    this.aOnClick.emit(ev as MouseEvent);
  };

  /**
   * Retrieves the content of a specified slot.
   *
   * @param {string} slot - The name of the slot to retrieve content from.
   * @return {string} The HTML content of the specified slot.
   */
  private getContent(slot: string) {
    const node = this.element
      .querySelector('[slot="' + slot + '"]')
      .cloneNode(true) as HTMLElement;

    return node.innerHTML;
  }

  render() {
    const ptContext = {
      props: this,
      state: {
        disabled: this.disabled,
        loading: this.loading,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("button", "root", this.pt, ptContext, globalPT));
    const contentPT = splitPT(
      getPT("button", "content", this.pt, ptContext, globalPT)
    );
    const labelPT = splitPT(
      getPT("button", "label", this.pt, ptContext, globalPT)
    );
    const iconPT = splitPT(getPT("button", "icon", this.pt, ptContext, globalPT));
    const loadingIconPT = splitPT(
      getPT("button", "loadingIcon", this.pt, ptContext, globalPT)
    );
    const badgePT = splitPT(
      getPT("button", "badge", this.pt, ptContext, globalPT)
    );

    const iconAttrs = this.loading
      ? { ...iconPT.attrs, ...loadingIconPT.attrs }
      : iconPT.attrs;
    const iconStyle = this.loading
      ? mergeStyles(iconPT.style, loadingIconPT.style)
      : iconPT.style;
    const iconPart = classNames(
      "icon",
      this.loading && "loadingIcon",
      iconPT.part,
      this.loading && loadingIconPT.part
    );
    const iconClass = classNames(
      "any-button-icon",
      this.iconPos === "left" && this.label && "any-button-icon-left",
      this.iconPos === "right" && this.label && "any-button-icon-right",
      this.iconPos === "top" && this.label && "any-button-icon-top",
      this.iconPos === "bottom" && this.label && "any-button-icon-bottom",
      this.loading && "any-button-loading-icon",
      this.loading && this.loadingIconStyleClass,
      iconPT.class,
      this.loading && loadingIconPT.class
    );

    return (
      <Host
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
      >
        <div style={{ display: "none" }}>
          <slot name="content" />
        </div>
        <button
          {...rootPT.attrs}
          part={classNames("root", "any-button", rootPT.part)}
          type={this.type}
          style={mergeStyles(this.anyStyle, rootPT.style)}
          class={classNames(
            "any-button any-component",
            (this.disabled || this.loading) && "any-disabled",
            this.styleClass,
            (this.iconPos === "top" || this.iconPos === "bottom") &&
              this.label &&
              "any-button-vertical",
            this.icon && !this.label && !this.badge && "any-button-icon-only",
            rootPT.class
          )}
          disabled={this.disabled || this.loading}
          onClick={(e) => this.handleClick(e)}
          onBlur={(e) => this.aOnBlur.emit(e)}
          onFocus={(e) => this.aOnFocus.emit(e)}
        >
          {this.hasContentSlot && (
            <span
              {...contentPT.attrs}
              part={classNames("content", contentPT.part)}
              class={classNames("any-button-content", contentPT.class)}
              style={contentPT.style}
              innerHTML={this.getContent("content")}
            ></span>
          )}
          {(this.icon || (this.loading && !this.hasContentSlot)) && (
            <span
              {...iconAttrs}
              aria-hidden="true"
              part={iconPart}
              class={iconClass}
              style={iconStyle}
            ></span>
          )}
          {!this.hasContentSlot &&
            (this.label ? (
              <span
                {...labelPT.attrs}
                part={classNames("label", "any-button-label", labelPT.part)}
                class={classNames("any-button-label", labelPT.class)}
                style={labelPT.style}
              >
                {this.label}
              </span>
            ) : (
              <span
                {...labelPT.attrs}
                part={classNames("label", "any-button-label", labelPT.part)}
                class={classNames("any-button-label", labelPT.class)}
                style={labelPT.style}
              >
                &nbsp;
              </span>
            ))}
          {!this.hasContentSlot && this.badge && (
            <any-badge
              {...badgePT.attrs}
              part={classNames("badge", badgePT.part)}
              class={badgePT.class}
              style={badgePT.style}
              value={this.badge}
              styleClass={this.badgeClass}
            ></any-badge>
          )}
          <any-ripple-effect exportparts="ink, any-ink"></any-ripple-effect>
        </button>
      </Host>
    );
  }
}
