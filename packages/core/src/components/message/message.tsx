import { Component, Element, Event, EventEmitter, Host, Method, Prop, State, Watch, h } from "@stencil/core";
import Iconify from "@iconify/iconify";
import { config } from "../../global/config";
import { loadIcons } from "../../utils/load-icons";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { containComponentEvents } from "../../utils/events";
import { TranslationKeys } from "../../utils/translation-keys";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import type { AnyMessagePassThroughOptions } from "./message-pt";

/** The severities of a message: the same values as a Toast message. */
export type MessageSeverity = "success" | "info" | "warning" | "error" | "secondary" | "contrast";

/** Detail of `aOnClose`: what closed the message. */
export interface MessageCloseEvent {
  /** `button`: the close button; `life`: its `life` ran out; `method`: a `close()` call. */
  reason: "button" | "life" | "method";
}

const DEFAULT_ICONS: Record<MessageSeverity, string> = {
  success: "fa-solid:check-circle",
  info: "fa-solid:info-circle",
  warning: "fa-solid:exclamation-triangle",
  error: "fa-solid:times-circle",
  secondary: "fa-solid:info-circle",
  contrast: "fa-solid:info-circle",
};

const SEVERITIES = Object.keys(DEFAULT_ICONS) as MessageSeverity[];

/**
 * Message shows an inline note in the layout of a form or a page: a hint, a
 * validation summary or the result of an action. Unlike Toast it stays where it
 * is placed until it is closed.
 *
 * `error` and `warning` messages are announced at once (`role="alert"`), the
 * others politely (`role="status"`).
 *
 * In mobile mode (`deviceMode`) the text and padding are larger and the close
 * button is touch-sized.
 *
 * @slot - Custom content shown instead of `text`.
 * @part root - The message box.
 * @part icon - The severity icon.
 * @part content - The text or the slotted content.
 * @part closeButton - The close button (`closable`).
 */
@Component({
  tag: "any-message",
  styleUrl: "message.scss",
  shadow: true,
})
export class AnyMessage {
  @Element() element: HTMLElement;

  /** Color and icon of the message; every severity is readable in light and dark themes. */
  @Prop({ reflect: true }) severity: MessageSeverity = "info";

  /** Text of the message. Content placed inside the element replaces it. */
  @Prop() text: string = null;

  /** Iconify icon shown before the text, for example `fa-solid:bell`. Defaults to the severity's icon. */
  @Prop() icon: string = null;

  /** Shows the icon. */
  @Prop() showIcon: boolean = true;

  /** Shows a close button that hides the message. */
  @Prop() closable: boolean = false;

  /** Accessible label of the close button. Defaults to the `close` translation. */
  @Prop() closeAriaLabel: string = undefined;

  /** Milliseconds after which the message closes on its own; it waits while pointed at or focused. */
  @Prop() life: number = null;

  /** Whether the message is shown. Closing it sets `false`; set `true` (or call `open()`) to show it again. */
  @Prop({ mutable: true, reflect: true }) visible: boolean = true;

  /** Inline style of the message box. */
  @Prop() anyStyle: any = null;

  /** Style class of the message box. */
  @Prop() styleClass: string = null;

  /** Pass Through options for the message sections. */
  @Prop() pt?: AnyMessagePassThroughOptions = null;

  /** Removes the default styles. Falls back to the global `unstyled` config. */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root. The global
   * `externalStyles` config is applied as well.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Presentation: `mobile` uses larger text and padding and a touch-sized close
   * button, `desktop` the compact message and `auto` follows the viewport and
   * touch input. Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /** Emitted when the message is shown or hidden, with the new `visible`. */
  @Event({ eventName: "visibleChange" }) visibleChange: EventEmitter<boolean>;

  /** Emitted when the message closes, with what closed it. */
  @Event({ eventName: "aOnClose" }) aOnClose: EventEmitter<MessageCloseEvent>;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );

  private isUnstyled = false;
  private hasDefaultSlot = false;
  private lifeTimer: ReturnType<typeof setTimeout> = null;
  private lifeEnd = 0;
  private lifeLeft = 0;
  private paused = false;

  connectedCallback() {
    this.deviceModeController.connect();
    if (this.lifeLeft > 0) this.startLife(this.lifeLeft);
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    // keep what is left of the life, so a message moved in the page goes on counting
    if (this.lifeTimer) this.lifeLeft = Math.max(0, this.lifeEnd - Date.now());
    this.stopLife();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasDefaultSlot = Array.from(this.element.childNodes).some(
      (node) =>
        (node.nodeType === Node.ELEMENT_NODE && !(node as Element).hasAttribute("slot")) ||
        (node.nodeType === Node.TEXT_NODE && !!node.textContent.trim())
    );
    this.resetLife();
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    // the close button's own events stay inside the message
    containComponentEvents(this.element.shadowRoot);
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

  @Watch("life")
  lifeChanged() {
    this.resetLife();
  }

  @Watch("visible")
  visibleChanged(visible: boolean) {
    this.resetLife();
    this.visibleChange.emit(!!visible);
  }

  /** Shows the message (again); its `life` starts over. */
  @Method()
  async open(): Promise<void> {
    this.visible = true;
  }

  /** Hides the message, as its close button does. */
  @Method()
  async close(): Promise<void> {
    this.dismiss("method");
  }

  private dismiss(reason: MessageCloseEvent["reason"]) {
    if (!this.visible) return;
    this.visible = false;
    this.aOnClose.emit({ reason });
  }

  private resetLife() {
    this.stopLife();
    this.lifeLeft = this.visible && this.life > 0 ? this.life : 0;
    if (this.lifeLeft > 0 && !this.paused && this.element.isConnected) this.startLife(this.lifeLeft);
  }

  private startLife(duration: number) {
    this.stopLife();
    this.lifeEnd = Date.now() + duration;
    this.lifeTimer = setTimeout(() => {
      this.lifeTimer = null;
      this.lifeLeft = 0;
      this.dismiss("life");
    }, duration);
  }

  private stopLife() {
    if (this.lifeTimer) clearTimeout(this.lifeTimer);
    this.lifeTimer = null;
  }

  // A reader must not lose the text while pointing at it or working in it (WCAG 2.2.1).
  private pause = () => {
    if (this.paused) return;
    this.paused = true;
    if (this.lifeTimer) {
      this.lifeLeft = Math.max(0, this.lifeEnd - Date.now());
      this.stopLife();
    }
  };

  private resume = () => {
    if (!this.paused || this.element.matches(":hover") || this.element.matches(":focus-within")) return;
    this.paused = false;
    if (this.visible && this.lifeLeft > 0) this.startLife(this.lifeLeft);
  };

  private get iconName() {
    const severity = SEVERITIES.includes(this.severity) ? this.severity : "info";
    return this.icon || DEFAULT_ICONS[severity];
  }

  private async renderIcon() {
    const icon = this.iconName;
    const target = this.element.shadowRoot?.querySelector<HTMLElement>(".any-message-icon");
    if (!target || target.dataset.icon === icon) return;
    target.dataset.icon = icon;
    try {
      await loadIcons([icon]);
      if (this.iconName === icon && target.dataset.icon === icon) target.innerHTML = Iconify.renderHTML(icon, {});
    } catch {
      delete target.dataset.icon;
    }
  }

  render() {
    const severity = SEVERITIES.includes(this.severity) ? this.severity : "info";
    const ptContext = {
      props: this,
      state: { severity, visible: this.visible, deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("message", "root", this.pt, ptContext, globalPT));
    const iconPT = splitPT(getPT("message", "icon", this.pt, ptContext, globalPT));
    const contentPT = splitPT(getPT("message", "content", this.pt, ptContext, globalPT));
    const closePT = splitPT(getPT("message", "closeButton", this.pt, ptContext, globalPT));
    const closeLabel =
      this.closeAriaLabel ?? config.get("translations", {})?.[TranslationKeys.CLOSE] ?? "Close";

    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames("any-element", this.isUnstyled && "any-unstyled", !this.visible && "any-message-hidden")}
        onMouseEnter={this.pause}
        onMouseLeave={this.resume}
        onFocusin={this.pause}
        onFocusout={() => requestAnimationFrame(this.resume)}
      >
        {this.visible && (
          <div
            {...rootPT.attrs}
            part={classNames("root", rootPT.part)}
            class={classNames(
              "any-message any-component",
              `any-message-${severity}`,
              this.closable && "any-message-closable",
              this.styleClass,
              rootPT.class
            )}
            style={mergeStyles(this.anyStyle, rootPT.style)}
            role={severity === "error" || severity === "warning" ? "alert" : "status"}
          >
            {this.showIcon && (
              <span
                {...iconPT.attrs}
                part={classNames("icon", iconPT.part)}
                class={classNames("any-message-icon", iconPT.class)}
                style={iconPT.style}
                aria-hidden="true"
              ></span>
            )}
            <div
              {...contentPT.attrs}
              part={classNames("content", contentPT.part)}
              class={classNames("any-message-content", contentPT.class)}
              style={contentPT.style}
            >
              {this.hasDefaultSlot ? <slot></slot> : this.text}
            </div>
            {this.closable && (
              <any-button
                {...closePT.attrs}
                part={classNames("closeButton", closePT.part)}
                class={classNames("any-message-close", closePT.class)}
                style={closePT.style}
                styleClass="any-button-text any-button-rounded"
                icon="fa-solid:times"
                ripple={false}
                unstyled={this.isUnstyled}
                deviceMode={this.resolvedDeviceMode}
                pt={{ root: { "aria-label": closeLabel } }}
                onClick={() => this.dismiss("button")}
              ></any-button>
            )}
          </div>
        )}
      </Host>
    );
  }
}
