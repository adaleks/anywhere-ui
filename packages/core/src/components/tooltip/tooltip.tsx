import {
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
import { config } from "../../global/config";
import {
  classNames,
  getPT,
  mergeStyles,
  splitPT,
} from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { OverlayController } from "../../utils/overlay";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { LongPressController, isTouchPointer } from "../../utils/long-press";
import type { AnyTooltipPassThroughOptions } from "./tooltip-pt";

let tooltipIds = 0;

/** Focus that follows a touch this soon is the tap's, not the keyboard's. */
const TOUCH_FOCUS_MS = 800;

/**
 * Elements that act on a tap themselves (a long press shows their tooltip). A
 * plain focusable element (`tabindex="0"` on a help icon) has no tap action, so
 * a tap shows its tooltip.
 */
const INTERACTIVE = [
  "button",
  "a[href]",
  "input",
  "select",
  "textarea",
  '[contenteditable="true"]',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="menuitem"]',
].join(", ");

/**
 * Tooltip displays a short description while a trigger is hovered or focused.
 * In mobile mode (`deviceMode`) there is no hover: a tap on the trigger shows
 * it, or a long press when the trigger is itself interactive (a button or a
 * link keeps its own tap); a tap elsewhere or `touchHideDelay` hides it.
 *
 * The default slot is the trigger. The `content` slot can be used for rich
 * content; otherwise use the `content` prop.
 *
 * @slot - Trigger content.
 * @slot content - Custom tooltip content.
 *
 * @part root - The host element.
 * @part panel - The tooltip panel.
 * @part content - The tooltip content.
 */
@Component({
  tag: "any-tooltip",
  styleUrl: "tooltip.scss",
  shadow: true,
})
export class AnyTooltip {
  private overlay?: OverlayController;
  private trigger?: HTMLElement;
  private panelElement?: HTMLElement;
  private showTimer?: number;
  private hideTimer?: number;
  private readonly tooltipId = `any-tooltip-${++tooltipIds}`;
  private isUnstyled = false;
  private lastTouchTime = 0;
  private outsideListening = false;
  /**
   * Mobile touch on the trigger: a long press shows the tooltip of an
   * interactive trigger (and swallows its click), a tap toggles the tooltip of
   * a trigger without its own tap action.
   */
  private readonly longPress = new LongPressController({
    enabled: () => this.isMobile,
    canPress: () => !this.disabled,
    timed: () => this.triggerIsInteractive,
    onTouch: () => (this.lastTouchTime = Date.now()),
    onLongPress: () => this.showFromTouch(),
    onTap: () => {
      if (this.triggerIsInteractive) return;
      if (this.isVisible) this.hideNow();
      else this.showFromTouch();
    },
  });

  @Element() element: HTMLElement;

  /**
   * Plain text tooltip content.
   */
  @Prop() content: string = null;

  /**
   * Optional external trigger. Defaults to the host element.
   */
  @Prop() target: HTMLElement = null;

  /**
   * Preferred tooltip side.
   */
  @Prop() position: "top" | "bottom" | "left" | "right" = "top";

  /**
   * Delay before showing the tooltip.
   */
  @Prop() showDelay: number = 0;

  /**
   * Delay before hiding the tooltip.
   */
  @Prop() hideDelay: number = 0;

  /**
   * Mobile: how long (ms) a tooltip shown by a tap or a long press stays
   * visible; `0` keeps it until a tap elsewhere.
   */
  @Prop() touchHideDelay: number = 3000;

  /**
   * Disables the tooltip.
   */
  @Prop() disabled: boolean = false;

  /**
   * Inline style of the tooltip panel.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the tooltip panel.
   */
  @Prop() styleClass: string = null;

  /**
   * Style class of the content area.
   */
  @Prop() contentStyleClass: string = null;

  /**
   * Accessible label for the tooltip.
   */
  @Prop() ariaLabel: string = null;

  /**
   * Pass Through options for the tooltip sections.
   */
  @Prop() pt?: AnyTooltipPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile behaviour: `mobile` shows the tooltip on a tap (a long
   * press on an interactive trigger) instead of on hover; `desktop` keeps hover
   * and focus and `auto` follows the viewport and touch input. Inherits the
   * closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Whether the tooltip is currently visible.
   */
  @State() isVisible: boolean = false;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  /**
   * Emitted when the tooltip becomes visible.
   */
  @Event() aOnShow: EventEmitter<void>;

  /**
   * Emitted when the tooltip becomes hidden.
   */
  @Event() aOnHide: EventEmitter<void>;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  connectedCallback() {
    this.deviceModeController.connect();
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    this.trigger =
      this.target ??
      this.element.querySelector<HTMLElement>(
        'button, a[href], input, select, textarea, [tabindex]'
      ) ??
      (Array.from(this.element.children).find(
        (child) => (child as HTMLElement).slot !== "content"
      ) as HTMLElement) ??
      this.element;
    if (this.panelElement) {
      this.overlay = new OverlayController({
        panel: this.panelElement,
        anchor: this.trigger,
        portal: false,
        placement: this.position,
        offset: 4,
        autoFocus: false,
        focusTrap: false,
        scrollLock: false,
        dismissOnOutsideClick: false,
        dismissOnEscape: true,
        onOpen: () => {
          this.isVisible = true;
          this.trigger?.setAttribute("aria-describedby", this.tooltipId);
          this.aOnShow.emit();
        },
        onClose: () => {
          this.isVisible = false;
          this.trigger?.removeAttribute("aria-describedby");
          this.listenOutside(false);
          this.aOnHide.emit();
        },
      });
    }
    this.bindTrigger();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.clearTimers();
    this.listenOutside(false);
    this.unbindTrigger();
    this.overlay?.destroy();
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.resolvedDeviceMode = mode;
    // a tooltip shown by one presentation's gesture does not carry over
    this.longPress.cancel();
    this.hideNow();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("position")
  positionChanged(position: "top" | "bottom" | "left" | "right") {
    this.overlay?.setPlacement(position);
  }

  @Watch("disabled")
  disabledChanged(disabled: boolean) {
    if (disabled) {
      this.longPress.cancel();
      this.hideNow();
    }
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Shows the tooltip (after `showDelay`). */
  @Method()
  async open(): Promise<void> {
    if (this.disabled) return;
    this.clearTimers();
    if (this.showDelay > 0) {
      this.showTimer = window.setTimeout(() => this.overlay?.open(), this.showDelay);
    } else {
      this.overlay?.open();
    }
  }

  /**
   * Shows the tooltip (after `showDelay`).
   * @deprecated Use `open()`; this name is removed in 1.0.0.
   */
  @Method()
  async show(): Promise<void> {
    return this.open();
  }

  /**
   * Hides the tooltip (after `hideDelay`).
   * @deprecated Use `close()`; this name is removed in 1.0.0.
   */
  @Method()
  async hide(): Promise<void> {
    return this.close();
  }

  /** Hides the tooltip (after `hideDelay`). */
  @Method()
  async close(): Promise<void> {
    this.clearTimers();
    if (this.hideDelay > 0) {
      this.hideTimer = window.setTimeout(() => this.overlay?.close(), this.hideDelay);
    } else {
      this.overlay?.close();
    }
  }

  private hideNow() {
    this.clearTimers();
    this.overlay?.close();
  }

  /**
   * Mobile: shows the tooltip after a tap or a long press, until a tap
   * elsewhere or `touchHideDelay`.
   */
  private showFromTouch() {
    if (this.disabled) return;
    this.clearTimers();
    this.overlay?.open();
    this.listenOutside(true);
    if (this.touchHideDelay > 0) {
      this.hideTimer = window.setTimeout(() => this.overlay?.close(), this.touchHideDelay);
    }
  }

  private clearTimers() {
    if (this.showTimer) {
      window.clearTimeout(this.showTimer);
      this.showTimer = undefined;
    }
    if (this.hideTimer) {
      window.clearTimeout(this.hideTimer);
      this.hideTimer = undefined;
    }
  }

  /** Whether the trigger acts on a tap itself (a button, a link, a field…). */
  private get triggerIsInteractive() {
    const trigger = this.trigger;
    if (!trigger || trigger === this.element) return false;
    return trigger.matches(INTERACTIVE) || !!trigger.shadowRoot?.querySelector(INTERACTIVE);
  }

  private readonly onPointerEnter = (event: PointerEvent) => {
    // On a touch screen hover does not exist: taps and long presses decide.
    if (this.isMobile && isTouchPointer(event)) return;
    this.open();
  };

  private readonly onPointerLeave = (event: PointerEvent) => {
    if (this.isMobile && isTouchPointer(event)) return;
    this.close();
  };

  /** Mobile: a tap anywhere else hides the tooltip. */
  private readonly onOutsidePointerDown = (event: PointerEvent) => {
    const path = event.composedPath();
    if (this.trigger && path.includes(this.trigger)) return;
    if (path.includes(this.element)) return;
    this.hideNow();
  };

  private listenOutside(listen: boolean) {
    if (listen === this.outsideListening) return;
    this.outsideListening = listen;
    if (listen) document.addEventListener("pointerdown", this.onOutsidePointerDown, true);
    else document.removeEventListener("pointerdown", this.onOutsidePointerDown, true);
  }

  private readonly onFocusIn = () => {
    // A tap focuses an interactive trigger: that tap is not a request for help.
    if (this.isMobile && Date.now() - this.lastTouchTime < TOUCH_FOCUS_MS) return;
    this.open();
  };

  private readonly onFocusOut = () => {
    // a tooltip shown by a touch hides on its own timer or on a tap elsewhere
    if (this.outsideListening) return;
    this.close();
  };

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Escape") {
      this.hideNow();
    }
  };

  private bindTrigger() {
    if (!this.trigger) return;
    this.trigger.addEventListener("pointerenter", this.onPointerEnter);
    this.trigger.addEventListener("pointerleave", this.onPointerLeave);
    this.longPress.attach(this.trigger);
    this.trigger.addEventListener("focusin", this.onFocusIn);
    this.trigger.addEventListener("focusout", this.onFocusOut);
    this.trigger.addEventListener("keydown", this.onKeyDown);
  }

  private unbindTrigger() {
    if (!this.trigger) return;
    this.trigger.removeEventListener("pointerenter", this.onPointerEnter);
    this.trigger.removeEventListener("pointerleave", this.onPointerLeave);
    this.longPress.detach();
    this.trigger.removeEventListener("focusin", this.onFocusIn);
    this.trigger.removeEventListener("focusout", this.onFocusOut);
    this.trigger.removeEventListener("keydown", this.onKeyDown);
    this.trigger = undefined;
  }

  render() {
    const ptContext = {
      props: this,
      state: {
        visible: this.isVisible,
        disabled: this.disabled,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("tooltip", "root", this.pt, ptContext, globalPT));
    const panelPT = splitPT(
      getPT("tooltip", "panel", this.pt, ptContext, globalPT)
    );
    const contentPT = splitPT(
      getPT("tooltip", "content", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-tooltip-host",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
      >
        <slot />
        <div
          {...panelPT.attrs}
          ref={(element) => (this.panelElement = element)}
          id={this.tooltipId}
          part={classNames("panel", panelPT.part)}
          class={classNames(
            "any-tooltip",
            this.styleClass,
            panelPT.class
          )}
          style={mergeStyles(
            this.anyStyle,
            panelPT.style
          )}
          hidden={!this.isVisible}
          role="tooltip"
          aria-label={this.ariaLabel}
        >
          <div
            {...contentPT.attrs}
            part={classNames("content", contentPT.part)}
            class={classNames(
              "any-tooltip-content",
              this.contentStyleClass,
              contentPT.class
            )}
            style={contentPT.style}
          >
            <slot name="content">{this.content}</slot>
          </div>
        </div>
      </Host>
    );
  }
}
