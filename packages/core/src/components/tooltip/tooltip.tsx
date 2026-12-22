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
import type { AnyTooltipPassThroughOptions } from "./tooltip-pt";

let tooltipIds = 0;

/** How long a finger has to rest on an interactive trigger to show the tooltip. */
const LONG_PRESS_MS = 500;
/** How far a finger may move before a press stops counting as one. */
const PRESS_SLOP_PX = 10;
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
  /** A touch press on the trigger in mobile mode. */
  private press?: {
    id: number;
    x: number;
    y: number;
    timer?: number;
    longPressed: boolean;
  };
  private lastTouchTime = 0;
  /** Swallow the click that follows a long press (it showed the tooltip). */
  private suppressClick = false;
  private suppressTimer?: number;
  private outsideListening = false;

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
    this.cancelPress();
    if (this.suppressTimer) window.clearTimeout(this.suppressTimer);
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
    this.cancelPress();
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
      this.cancelPress();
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

  /** Shows the tooltip. */
  @Method()
  async show(): Promise<void> {
    if (this.disabled) return;
    this.clearTimers();
    if (this.showDelay > 0) {
      this.showTimer = window.setTimeout(() => this.overlay?.open(), this.showDelay);
    } else {
      this.overlay?.open();
    }
  }

  /** Hides the tooltip. */
  @Method()
  async hide(): Promise<void> {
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

  /** Whether a pointer event is a finger or a pen (not a mouse). */
  private static isTouch(event: PointerEvent) {
    return event.pointerType === "touch" || event.pointerType === "pen";
  }

  private readonly onPointerEnter = (event: PointerEvent) => {
    // On a touch screen hover does not exist: taps and long presses decide.
    if (this.isMobile && AnyTooltip.isTouch(event)) return;
    this.show();
  };

  private readonly onPointerLeave = (event: PointerEvent) => {
    if (this.isMobile && AnyTooltip.isTouch(event)) return;
    this.hide();
  };

  private readonly onPointerDown = (event: PointerEvent) => {
    if (!this.isMobile || !AnyTooltip.isTouch(event) || !event.isPrimary) return;
    // a long press is not always followed by a click: never swallow a later tap
    this.suppressClick = false;
    this.lastTouchTime = Date.now();
    this.cancelPress();
    if (this.disabled) return;
    this.press = { id: event.pointerId, x: event.clientX, y: event.clientY, longPressed: false };
    if (this.triggerIsInteractive) {
      // A tap keeps the trigger's own action; resting the finger shows the tooltip.
      this.press.timer = window.setTimeout(() => {
        if (!this.press) return;
        this.press.longPressed = true;
        this.press.timer = undefined;
        this.suppressClick = true;
        this.showFromTouch();
      }, LONG_PRESS_MS);
    }
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    const press = this.press;
    if (!press || press.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > PRESS_SLOP_PX) {
      this.cancelPress();
    }
  };

  private readonly onPointerUp = (event: PointerEvent) => {
    const press = this.press;
    if (!press || press.id !== event.pointerId) return;
    this.lastTouchTime = Date.now();
    this.cancelPress();
    if (press.longPressed) {
      // the click (if the browser sends one) follows right away; never keep
      // swallowing later clicks or Enter on the trigger
      this.endClickSuppression(400);
      return;
    }
    if (this.triggerIsInteractive) return;
    // a tap on a trigger without its own action toggles the tooltip
    if (this.isVisible) this.hideNow();
    else this.showFromTouch();
  };

  private readonly onPointerCancel = () => {
    if (this.press?.longPressed) this.endClickSuppression(400);
    this.cancelPress();
  };

  private endClickSuppression(after: number) {
    if (this.suppressTimer) window.clearTimeout(this.suppressTimer);
    this.suppressTimer = window.setTimeout(() => {
      this.suppressClick = false;
      this.suppressTimer = undefined;
    }, after);
  }

  private cancelPress() {
    if (this.press?.timer) window.clearTimeout(this.press.timer);
    this.press = undefined;
  }

  /** The click a long press produces would activate the trigger: swallow it. */
  private readonly onTriggerClick = (event: MouseEvent) => {
    if (!this.suppressClick) return;
    this.suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  /** A long press must not open the browser's context menu or text selection. */
  private readonly onContextMenu = (event: Event) => {
    if (this.isMobile && (this.press || this.suppressClick)) event.preventDefault();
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
    this.show();
  };

  private readonly onFocusOut = () => {
    // a tooltip shown by a touch hides on its own timer or on a tap elsewhere
    if (this.outsideListening) return;
    this.hide();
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
    this.trigger.addEventListener("pointerdown", this.onPointerDown);
    this.trigger.addEventListener("pointermove", this.onPointerMove);
    this.trigger.addEventListener("pointerup", this.onPointerUp);
    this.trigger.addEventListener("pointercancel", this.onPointerCancel);
    this.trigger.addEventListener("click", this.onTriggerClick, true);
    this.trigger.addEventListener("contextmenu", this.onContextMenu);
    this.trigger.addEventListener("focusin", this.onFocusIn);
    this.trigger.addEventListener("focusout", this.onFocusOut);
    this.trigger.addEventListener("keydown", this.onKeyDown);
  }

  private unbindTrigger() {
    if (!this.trigger) return;
    this.trigger.removeEventListener("pointerenter", this.onPointerEnter);
    this.trigger.removeEventListener("pointerleave", this.onPointerLeave);
    this.trigger.removeEventListener("pointerdown", this.onPointerDown);
    this.trigger.removeEventListener("pointermove", this.onPointerMove);
    this.trigger.removeEventListener("pointerup", this.onPointerUp);
    this.trigger.removeEventListener("pointercancel", this.onPointerCancel);
    this.trigger.removeEventListener("click", this.onTriggerClick, true);
    this.trigger.removeEventListener("contextmenu", this.onContextMenu);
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
