import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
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
import type { AnyChipPassThroughOptions } from "./chip-pt";

export interface ChipRemoveEvent {
  /** The label of the removed chip. */
  label: string;
  /** The click or key event that removed the chip. */
  originalEvent: Event;
}

const REMOVE_KEYS = ["Enter", " ", "Backspace", "Delete"];

/**
 * Chip shows a compact value, such as a selected item or an applied filter,
 * optionally with an icon or image and a remove action.
 *
 * In mobile mode (`deviceMode`) the text is larger and the remove button gets
 * a touch-sized hit area that does not make the chip bigger.
 *
 * @slot - Custom content shown instead of the label.
 * @part root - The chip element.
 * @part image - The image.
 * @part icon - The icon.
 * @part label - The label or the slotted content.
 * @part removeIcon - The remove button.
 */
@Component({
  tag: "any-chip",
  styleUrl: "chip.scss",
  shadow: true,
})
export class AnyChip {
  @Element() element: HTMLElement;

  /** Text of the chip. */
  @Prop() label: string = null;

  /** Iconify icon shown before the label, for example `fa-solid:user`. */
  @Prop() icon: string = null;

  /** URL of an image (such as an avatar) shown before the label. */
  @Prop() image: string = null;

  /** Alternative text of the image; empty by default because the label names the chip. */
  @Prop() imageAlt: string = "";

  /** Shows a remove button; activating it emits `aOnRemove`. */
  @Prop() removable: boolean = false;

  /** Iconify icon of the remove button. */
  @Prop() removeIcon: string = "fa-solid:times-circle";

  /** Accessible name of the remove button. Defaults to "Remove" followed by the label. */
  @Prop() removeAriaLabel: string = null;

  /** Disables the chip: it cannot be removed and its remove button is not focusable. */
  @Prop() disabled: boolean = false;

  /** Tab index of the remove button; use `-1` when a parent handles the keyboard. */
  @Prop() anyTabIndex: number = 0;

  /**
   * Presentation: `mobile` uses larger text and a touch-sized remove button,
   * `desktop` the compact chip and `auto` follows the viewport and touch
   * input. Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Inline style of the chip. */
  @Prop() anyStyle: any = null;

  /** Style class of the chip. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the chip sections. */
  @Prop() pt?: AnyChipPassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Emitted when the remove button is clicked or activated with Enter,
   * Space, Backspace or Delete. The chip hides itself unless the event is
   * cancelled with `preventDefault()`, for example when a list re-renders it.
   */
  @Event({ cancelable: true }) aOnRemove: EventEmitter<ChipRemoveEvent>;

  /** Set once the chip removed itself. */
  @State() removed: boolean = false;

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
    this.renderIcon(".any-chip-icon", this.icon);
    this.renderIcon(".any-chip-remove-icon", this.removable ? this.removeIcon : null);
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  private async renderIcon(selector: string, icon: string) {
    const target = this.element.shadowRoot?.querySelector<HTMLElement>(selector);
    if (!icon || !target || target.dataset.icon === icon) return;
    target.dataset.icon = icon;
    try {
      await loadIcons([icon]);
      if (target.dataset.icon === icon) target.innerHTML = Iconify.renderHTML(icon, {});
    } catch {
      delete target.dataset.icon;
    }
  }

  private removeChip(event: Event) {
    if (this.disabled || !this.removable) return;
    event.preventDefault();
    event.stopPropagation();
    const removeEvent = this.aOnRemove.emit({ label: this.label, originalEvent: event });
    if (!removeEvent.defaultPrevented) this.removed = true;
  }

  private onRemoveKeyDown = (event: KeyboardEvent) => {
    if (REMOVE_KEYS.includes(event.key)) this.removeChip(event);
  };

  render() {
    const ptContext = {
      props: this,
      state: {
        disabled: this.disabled,
        removable: this.removable,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const section = (name: string) => splitPT(getPT("chip", name, this.pt, ptContext, globalPT));
    const rootPT = section("root");
    const imagePT = section("image");
    const iconPT = section("icon");
    const labelPT = section("label");
    const removePT = section("removeIcon");

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled")}
        hidden={this.removed}
      >
        <span
          {...rootPT.attrs}
          part={classNames("root", rootPT.part)}
          class={classNames(
            "any-chip any-component",
            this.image && "any-chip-image",
            this.removable && "any-chip-removable",
            this.disabled && "any-disabled",
            this.styleClass,
            rootPT.class
          )}
          style={mergeStyles(this.anyStyle, rootPT.style)}
          aria-disabled={this.disabled ? "true" : undefined}
        >
          {this.image && (
            <img
              {...imagePT.attrs}
              part={classNames("image", imagePT.part)}
              class={classNames("any-chip-img", imagePT.class)}
              style={imagePT.style}
              src={this.image}
              alt={this.imageAlt}
            />
          )}
          {!this.image && this.icon && (
            <span
              {...iconPT.attrs}
              part={classNames("icon", iconPT.part)}
              class={classNames("any-chip-icon", iconPT.class)}
              style={iconPT.style}
              aria-hidden="true"
            ></span>
          )}
          <span
            {...labelPT.attrs}
            part={classNames("label", labelPT.part)}
            class={classNames("any-chip-label", labelPT.class)}
            style={labelPT.style}
          >
            {this.hasDefaultSlot ? <slot></slot> : this.label}
          </span>
          {this.removable && (
            <span
              {...removePT.attrs}
              part={classNames("removeIcon", removePT.part)}
              class={classNames("any-chip-remove-icon", removePT.class)}
              style={removePT.style}
              role="button"
              tabindex={this.disabled ? -1 : this.anyTabIndex}
              aria-label={this.removeAriaLabel || `Remove ${this.label ?? ""}`.trim()}
              aria-disabled={this.disabled ? "true" : undefined}
              onClick={(event) => this.removeChip(event)}
              onKeyDown={this.onRemoveKeyDown}
            ></span>
          )}
        </span>
      </Host>
    );
  }
}
