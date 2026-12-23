import { Component, Element, Host, Prop, State, Watch, h } from "@stencil/core";
import Iconify from "@iconify/iconify";
import { config } from "../../global/config";
import { loadIcons } from "../../utils/load-icons";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { AnyTagPassThroughOptions } from "./tag-pt";

/**
 * Tag is a small label that shows a status or a category.
 *
 * In mobile mode (`deviceMode`) the text and padding are larger, so the label
 * stays legible on a phone.
 *
 * @slot - Custom content shown instead of `value`.
 * @part root - The tag element.
 * @part icon - The icon.
 * @part label - The value or the slotted content.
 */
@Component({
  tag: "any-tag",
  styleUrl: "tag.scss",
  shadow: true,
})
export class AnyTag {
  @Element() element: HTMLElement;

  /** Text of the tag. */
  @Prop() value: string = null;

  /** Color of the tag; every severity is readable in light and dark themes. */
  @Prop({ reflect: true }) severity:
    | "primary"
    | "secondary"
    | "success"
    | "info"
    | "warn"
    | "danger"
    | "contrast" = "primary";

  /** Uses fully rounded (pill) corners. */
  @Prop() rounded: boolean = false;

  /** Iconify icon shown before the value, for example `fa-solid:check`. */
  @Prop() icon: string = null;

  /** Inline style of the tag. */
  @Prop() anyStyle: any = null;

  /** Style class of the tag. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the tag sections. */
  @Prop() pt?: AnyTagPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` uses larger text and padding, `desktop` the
   * compact tag and `auto` follows the viewport and touch input.
   * Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  private isUnstyled = false;
  private hasDefaultSlot = false;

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

  private async renderIcon() {
    const icon = this.icon;
    const target = this.element.shadowRoot?.querySelector<HTMLElement>(".any-tag-icon");
    if (!icon || !target || target.dataset.icon === icon) return;
    target.dataset.icon = icon;
    try {
      await loadIcons([icon]);
      if (this.icon === icon) target.innerHTML = Iconify.renderHTML(icon, {});
    } catch {
      delete target.dataset.icon;
    }
  }

  render() {
    const ptContext = {
      props: this,
      state: { severity: this.severity, deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("tag", "root", this.pt, ptContext, globalPT));
    const iconPT = splitPT(getPT("tag", "icon", this.pt, ptContext, globalPT));
    const labelPT = splitPT(getPT("tag", "label", this.pt, ptContext, globalPT));

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
      >
        <span
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-tag any-component",
            `any-tag-${this.severity || "primary"}`,
            this.rounded && "any-tag-rounded",
            this.styleClass,
            rootPT.class
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
        >
          {this.icon && (
            <span
              {...iconPT.attrs}
              part={classNames("icon", iconPT.part)}
              class={classNames("any-tag-icon", iconPT.class)}
              style={iconPT.style}
              aria-hidden="true"
            ></span>
          )}
          <span
            {...labelPT.attrs}
            part={classNames("label", labelPT.part)}
            class={classNames("any-tag-label", labelPT.class)}
            style={labelPT.style}
          >
            {this.hasDefaultSlot ? <slot></slot> : this.value}
          </span>
        </span>
      </Host>
    );
  }
}
