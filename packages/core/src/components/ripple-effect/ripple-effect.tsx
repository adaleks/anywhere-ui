import { Component, Host, h, Element, Prop, State, Watch } from "@stencil/core";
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
import { isTouchPointer, PRESS_SLOP_PX } from "../../utils/long-press";
import type { AnyRippleEffectPassThroughOptions } from "./ripple-effect-pt";

/**
 * How long (ms) a finger rests before its ripple starts: a touch that turns
 * into a scroll within this time never shows one. A tap that lifts sooner
 * starts the ripple at once, so it never waits.
 */
const TOUCH_RIPPLE_DELAY_MS = 80;

/** A pointer that pressed the parent and has not started its ripple yet. */
interface PendingPress {
  pointerId: number;
  x: number;
  y: number;
  timer?: number;
}

/**
 * RippleEffect adds an ink ripple to its parent element.
 *
 * A mouse or pen starts the ripple on press. A finger starts it after a short
 * rest (or at once when it lifts sooner), and a touch that moves or scrolls
 * shows none, so the ripple never fires while the page scrolls and never
 * delays the tap. In mobile mode (`deviceMode`) the ink stays while a finger
 * holds the element and fades when it lifts.
 *
 * The ink takes the text color (`currentColor`) of the element it decorates,
 * so it shows on filled, text and outlined surfaces in light and dark themes;
 * set the `--rippleColor` custom property on the element or an ancestor to
 * choose the color.
 *
 * The ripple is short press feedback, so it also plays when the system asks
 * for reduced motion (`prefers-reduced-motion`); turn it off everywhere with
 * the `rippleEffect: false` config.
 *
 * @part root - The ripple host.
 * @part ink - The ripple ink element.
 * @part any-ink - Deprecated: use `ink`; removed in 1.0.0.
 */
@Component({
  tag: "any-ripple-effect",
  styleUrl: "ripple-effect.scss",
  shadow: true,
})
export class RippleEffect {
  private useRippleEffect: boolean = true;

  /** The element the listeners are on (the parent at load time). */
  private target?: HTMLElement;

  private pending?: PendingPress;

  /** The touch whose ink is held (mobile mode) until it lifts. */
  private heldPointer?: number;

  @Element() element: HTMLElement;

  /**
   * Sets the type of ripple-effect: `bounded` starts at the pointer,
   * `unbounded` from the parent's corner.
   */
  @Prop() type: "bounded" | "unbounded" = "bounded";

  /**
   * Presentation: in `mobile` the ink stays while a finger holds the element
   * and fades when it lifts; `desktop` plays the ripple once and `auto`
   * follows the viewport and touch input. Inherits the closest ancestor's
   * `deviceMode`, then the global `deviceMode` config. A touch never ripples
   * during a scroll in any mode.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Inline style of the component.
   */
  @Prop() anyStyle: any = null;

  /**
   * Pass Through options for the ripple sections.
   */
  @Prop() pt?: AnyRippleEffectPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * Style class of the component.
   */
  @Prop() styleClass: any = null;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private isUnstyled = false;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  componentWillLoad() {
    this.isUnstyled =
      this.unstyled ?? config.getBoolean("unstyled", false);
  }

  connectedCallback() {
    this.useRippleEffect = config.getBoolean("rippleEffect", true);
    this.deviceModeController.connect();
    // reattached (moved in the DOM) after the first load
    if (this.element.shadowRoot?.querySelector(".any-ink")) this.attach();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.detach();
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

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    this.attach();
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.resolvedDeviceMode = mode;
    this.release();
  }

  private get ink() {
    return this.element.shadowRoot?.querySelector(".any-ink") as HTMLElement | null;
  }

  private attach() {
    const parent = this.element.parentElement;
    if (!this.useRippleEffect || !parent || this.target === parent) return;
    this.detach();
    this.target = parent;
    parent.style.position = "relative";
    parent.style.overflow = "hidden";
    parent.addEventListener("pointerdown", this.onPointerDown);
    parent.addEventListener("pointermove", this.onPointerMove);
    parent.addEventListener("pointerup", this.onPointerUp);
    parent.addEventListener("pointercancel", this.onPointerCancel);
    parent.addEventListener("pointerleave", this.onPointerCancel);
    this.ink?.addEventListener("animationend", this.onAnimationEnd);
  }

  private detach() {
    this.cancelPending();
    const target = this.target;
    this.target = undefined;
    if (!target) return;
    target.removeEventListener("pointerdown", this.onPointerDown);
    target.removeEventListener("pointermove", this.onPointerMove);
    target.removeEventListener("pointerup", this.onPointerUp);
    target.removeEventListener("pointercancel", this.onPointerCancel);
    target.removeEventListener("pointerleave", this.onPointerCancel);
    this.ink?.removeEventListener("animationend", this.onAnimationEnd);
  }

  private readonly onPointerDown = (event: PointerEvent) => {
    if (!event.isPrimary || event.button > 0) return;
    this.cancelPending();
    if (!isTouchPointer(event)) {
      this.start(event.clientX, event.clientY, false);
      return;
    }
    // wait for the finger to rest: a scroll cancels it first
    const pending: PendingPress = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
    pending.timer = window.setTimeout(() => {
      if (this.pending !== pending) return;
      this.pending = undefined;
      this.start(pending.x, pending.y, this.resolvedDeviceMode === "mobile", pending.pointerId);
    }, TOUCH_RIPPLE_DELAY_MS);
    this.pending = pending;
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    const pending = this.pending;
    if (!pending || pending.pointerId !== event.pointerId) return;
    if (
      Math.abs(event.clientX - pending.x) > PRESS_SLOP_PX ||
      Math.abs(event.clientY - pending.y) > PRESS_SLOP_PX
    ) {
      this.cancelPending();
    }
  };

  private readonly onPointerUp = (event: PointerEvent) => {
    const pending = this.pending;
    if (pending && pending.pointerId === event.pointerId) {
      // a quick tap: ripple now, never later than the tap itself
      this.cancelPending();
      this.start(pending.x, pending.y, false);
      return;
    }
    if (this.heldPointer === event.pointerId) this.release();
  };

  private readonly onPointerCancel = (event: PointerEvent) => {
    if (this.pending?.pointerId === event.pointerId) this.cancelPending();
    if (this.heldPointer === event.pointerId) this.release();
  };

  private readonly onAnimationEnd = (event: AnimationEvent) => {
    const ink = event.currentTarget as HTMLElement;
    // the held ink stays until the finger lifts
    if (ink.classList.contains("any-ink-held")) return;
    ink.classList.remove("any-ink-active", "any-ink-release");
  };

  private cancelPending() {
    if (this.pending?.timer !== undefined) window.clearTimeout(this.pending.timer);
    this.pending = undefined;
  }

  /** Starts the ripple at a viewport point; `hold` keeps it until `release()`. */
  private start(clientX: number, clientY: number, hold: boolean, pointerId?: number) {
    const ink = this.ink;
    const parent = this.target;
    if (!ink || !parent || getComputedStyle(ink).display === "none") return;
    ink.classList.remove("any-ink-active", "any-ink-held", "any-ink-release");
    this.heldPointer = undefined;
    if (!ink.offsetHeight && !ink.offsetWidth) {
      const size = Math.max(parent.offsetWidth, parent.offsetHeight);
      ink.style.height = `${size}px`;
      ink.style.width = `${size}px`;
      this.element.style.height = `${size}px`;
      this.element.style.width = `${size}px`;
    }
    if (this.type === "bounded") {
      const rect = this.element.getBoundingClientRect();
      ink.style.left = `${clientX - rect.left - ink.offsetWidth / 2}px`;
      ink.style.top = `${clientY - rect.top - ink.offsetHeight / 2}px`;
    } else {
      ink.style.left = "0";
      ink.style.top = "0";
    }
    // restart the animation when the same class is added again
    void ink.offsetWidth;
    if (hold) {
      this.heldPointer = pointerId;
      ink.classList.add("any-ink-held");
    } else {
      ink.classList.add("any-ink-active");
    }
  }

  /** Fades a held ink out. */
  private release() {
    this.heldPointer = undefined;
    const ink = this.ink;
    if (!ink?.classList.contains("any-ink-held")) return;
    ink.classList.remove("any-ink-held");
    ink.classList.add("any-ink-release");
  }

  render() {
    const ptContext = {
      props: this,
      state: { type: this.type, deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("ripple-effect", "root", this.pt, ptContext, globalPT)
    );
    const inkPT = splitPT(
      getPT("ripple-effect", "ink", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-ripple any-element",
          this.isUnstyled && "any-unstyled",
          this.styleClass,
          rootPT.class
        )}
        style={mergeStyles(this.anyStyle, rootPT.style)}
      >
        <span
          {...inkPT.attrs}
          part={classNames("ink", "any-ink", inkPT.part)}
          class={classNames("any-ink", inkPT.class)}
          style={inkPT.style}
        ></span>
      </Host>
    );
  }
}
