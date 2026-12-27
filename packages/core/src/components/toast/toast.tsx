import {
  Component,
  Element,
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
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { isTouchPointer, PRESS_SLOP_PX } from "../../utils/long-press";
import { toast } from "../../utils/toast";
import type { ToastMessage } from "../../utils/toast";
import type { AnyToastPassThroughOptions } from "./toast-pt";

/** Share of the message width a swipe has to cover to dismiss it. */
const SWIPE_DISMISS_RATIO = 0.35;
/** A shorter, fast flick (px per ms) dismisses too. */
const SWIPE_FLING_VELOCITY = 0.5;
/** The shortest flick that counts. */
const SWIPE_FLING_PX = 32;
/** A finger that rested this long (ms) before it lifted did not flick. */
const SWIPE_FLING_REST_MS = 100;
/** How much more sideways than vertical a move has to be to count as a swipe. */
const SWIPE_RATIO = 1.5;

/** A finger on a message in mobile mode. */
interface ToastSwipe {
  pointerId: number;
  messageId: string;
  element: HTMLElement;
  startX: number;
  startY: number;
  /** Decided once after the first few pixels: sideways (swipe) or not (page scroll). */
  horizontal?: boolean;
  dx: number;
  lastX: number;
  lastTime: number;
  velocity: number;
}

/**
 * Toast renders messages shown through the shared `toast` store.
 *
 * In mobile mode (`deviceMode`) the messages span the screen width at the top
 * or bottom edge (by `position`), keep clear of the safe areas, have a
 * touch-sized close button and close with a sideways swipe; at most
 * `mobileStackLimit` messages are shown at once, so the stack never covers
 * the page.
 *
 * @part root - The host element.
 * @part container - The message list.
 * @part message - A message.
 * @part icon - The severity marker.
 * @part content - The text wrapper.
 * @part summary - The summary line.
 * @part detail - The detail line.
 * @part closeButton - The close button.
 */
@Component({
  tag: "any-toast",
  styleUrl: "toast.scss",
  shadow: true,
})
export class AnyToast {
  private unsubscribe?: () => void;
  private isUnstyled = false;
  private swipe?: ToastSwipe;
  /** A swipe that ends over the close button must not also click it: until this time. */
  private swallowClickUntil = 0;

  @Element() element: HTMLElement;

  /**
   * Screen position of the message stack. In mobile mode the messages span
   * the screen width at the top (`top-*`) or bottom (`bottom-*`) edge.
   */
  @Prop() position:
    | "top-right"
    | "top-left"
    | "top-center"
    | "bottom-right"
    | "bottom-left"
    | "bottom-center" = "top-right";

  /**
   * Maximum width of each message in desktop mode; mobile messages span the
   * screen width.
   */
  @Prop() maxWidth: string = "24rem";

  /**
   * Base z-index of the toast host.
   */
  @Prop() baseZIndex: number = 2000;

  /**
   * Accessible label for the notification region.
   */
  @Prop() ariaLabel: string = "Notifications";

  /**
   * Renders only the messages shown with the same `group`
   * (`toast.show({ group, … })`), so a page can have more than one toast
   * renderer. Without a group it renders the messages that have none.
   */
  @Prop() group?: string;

  /**
   * Mobile: the most messages shown at once (the newest ones); older
   * messages appear as these close. Their `life` keeps running meanwhile.
   */
  @Prop() mobileStackLimit: number = 3;

  /**
   * Presentation: `mobile` shows full-width messages with a touch-sized close
   * button and swipe to dismiss; `desktop` keeps the floating stack and `auto`
   * follows the viewport and touch input. Inherits the closest ancestor's
   * `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Inline style of the host.
   */
  @Prop() anyStyle: any = null;

  /**
   * Pass Through options for the toast sections.
   */
  @Prop() pt?: AnyToastPassThroughOptions = null;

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

  @State() messages: ToastMessage[] = [];

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  connectedCallback() {
    this.deviceModeController.connect();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    this.unsubscribe = toast.subscribe((messages) => {
      this.messages = messages;
    });
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.cancelSwipe();
    this.unsubscribe?.();
    this.unsubscribe = undefined;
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

  /**
   * Shows a toast and returns its id. The message goes to this renderer's
   * `group` unless it names its own.
   */
  @Method()
  async show(message: ToastMessage): Promise<string> {
    return toast.show({ group: this.group || undefined, ...message });
  }

  /** Removes all toasts. */
  @Method()
  async clear(): Promise<void> {
    toast.clear();
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.cancelSwipe();
    this.resolvedDeviceMode = mode;
  }

  /** The messages this renderer shows: its group, newest last. */
  private visibleMessages() {
    const group = this.group || undefined;
    const own = this.messages.filter((message) => (message.group || undefined) === group);
    if (!this.isMobile) return own;
    const limit = Math.max(1, Math.floor(this.mobileStackLimit) || 1);
    return own.slice(-limit);
  }

  private close(event: MouseEvent, id: string) {
    event.preventDefault();
    // a pointer click (detail > 0) right after a swipe; keyboard clicks always close
    if (event.detail > 0 && Date.now() < this.swallowClickUntil) return;
    toast.remove(id);
  }

  private onMessagePointerDown(event: PointerEvent, message: ToastMessage) {
    this.swallowClickUntil = 0;
    this.cancelSwipe();
    if (!this.isMobile || !message.id || !isTouchPointer(event) || !event.isPrimary) return;
    const element = event.currentTarget as HTMLElement;
    this.swipe = {
      pointerId: event.pointerId,
      messageId: message.id,
      element,
      startX: event.clientX,
      startY: event.clientY,
      dx: 0,
      lastX: event.clientX,
      lastTime: event.timeStamp,
      velocity: 0,
    };
    // a resting or dragging finger keeps the message on screen
    toast.pause(message.id);
  }

  private onMessagePointerMove(event: PointerEvent, message: ToastMessage) {
    const swipe = this.swipe;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    const dx = event.clientX - swipe.startX;
    const dy = event.clientY - swipe.startY;
    if (swipe.horizontal === undefined) {
      if (Math.abs(dx) < PRESS_SLOP_PX && Math.abs(dy) < PRESS_SLOP_PX) return;
      // decide once: a mostly vertical move is the page's scroll, not a swipe
      swipe.horizontal =
        message.closable !== false && Math.abs(dx) > Math.abs(dy) * SWIPE_RATIO;
      if (!swipe.horizontal) {
        this.endSwipe(false);
        return;
      }
      swipe.element.classList.add("any-toast-message-dragging");
      try {
        swipe.element.setPointerCapture(event.pointerId);
      } catch {
        // the pointer is already gone
      }
    }
    const elapsed = event.timeStamp - swipe.lastTime;
    if (elapsed > 0) swipe.velocity = (event.clientX - swipe.lastX) / elapsed;
    swipe.lastX = event.clientX;
    swipe.lastTime = event.timeStamp;
    swipe.dx = dx;
    const width = swipe.element.offsetWidth || 1;
    swipe.element.style.transform = `translateX(${dx}px)`;
    swipe.element.style.opacity = String(1 - Math.min(1, Math.abs(dx) / width) * 0.7);
  }

  private onMessagePointerUp(event: PointerEvent) {
    const swipe = this.swipe;
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    if (!swipe.horizontal) {
      this.endSwipe(false);
      return;
    }
    // the finger lifts over the close button: it was a swipe, not a tap
    this.swallowClickUntil = Date.now() + 500;
    const width = swipe.element.offsetWidth || 1;
    const far = Math.abs(swipe.dx) >= width * SWIPE_DISMISS_RATIO;
    const moving = event.timeStamp - swipe.lastTime < SWIPE_FLING_REST_MS;
    const fling =
      moving &&
      Math.abs(swipe.dx) >= SWIPE_FLING_PX &&
      Math.abs(swipe.velocity) >= SWIPE_FLING_VELOCITY &&
      Math.sign(swipe.velocity) === Math.sign(swipe.dx);
    this.endSwipe(far || fling);
  }

  /** Ends the current swipe: slides the message out and removes it, or back. */
  private endSwipe(dismiss: boolean) {
    const swipe = this.swipe;
    this.swipe = undefined;
    if (!swipe) return;
    const { element, messageId } = swipe;
    element.classList.remove("any-toast-message-dragging");
    if (!dismiss) {
      element.style.transform = "";
      element.style.opacity = "";
      toast.resume(messageId);
      return;
    }
    const direction = swipe.dx < 0 ? -1 : 1;
    element.style.transform = `translateX(${direction * (element.offsetWidth + 32)}px)`;
    element.style.opacity = "0";
    const duration = parseFloat(getComputedStyle(element).transitionDuration) * 1000 || 0;
    if (duration > 0) {
      window.setTimeout(() => toast.remove(messageId), duration);
    } else {
      toast.remove(messageId);
    }
  }

  private cancelSwipe() {
    if (this.swipe) this.endSwipe(false);
  }

  render() {
    const mobile = this.isMobile;
    const messages = this.visibleMessages();
    const ptContext = {
      props: this,
      state: { count: messages.length, deviceMode: this.resolvedDeviceMode },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const sections = {
      root: splitPT(getPT("toast", "root", this.pt, ptContext, globalPT)),
      container: splitPT(
        getPT("toast", "container", this.pt, ptContext, globalPT)
      ),
      message: splitPT(
        getPT("toast", "message", this.pt, ptContext, globalPT)
      ),
      icon: splitPT(getPT("toast", "icon", this.pt, ptContext, globalPT)),
      content: splitPT(
        getPT("toast", "content", this.pt, ptContext, globalPT)
      ),
      summary: splitPT(
        getPT("toast", "summary", this.pt, ptContext, globalPT)
      ),
      detail: splitPT(
        getPT("toast", "detail", this.pt, ptContext, globalPT)
      ),
      closeButton: splitPT(
        getPT("toast", "closeButton", this.pt, ptContext, globalPT)
      ),
    };

    return (
      <Host
        {...sections.root.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", sections.root.part)}
        class={classNames(
          "any-toast-host",
          `any-toast-${this.position}`,
          this.isUnstyled && "any-unstyled",
          this.styleClass,
          sections.root.class
        )}
        style={mergeStyles(
          { zIndex: String(this.baseZIndex) },
          this.anyStyle,
          sections.root.style
        )}
      >
        <div
          {...sections.container.attrs}
          part={classNames("container", sections.container.part)}
          class={classNames(
            "any-toast-container",
            `any-toast-container-${this.position}`,
            sections.container.class
          )}
          style={sections.container.style}
          role="region"
          aria-label={this.ariaLabel}
          aria-live="polite"
        >
          {messages.map((message) => {
            const severity = message.severity ?? "info";
            return (
              <div
                {...sections.message.attrs}
                key={message.id}
                part={classNames("message", sections.message.part)}
                class={classNames(
                  "any-toast-message",
                  `any-toast-${severity}`,
                  mobile && message.closable !== false && "any-toast-swipeable",
                  sections.message.class
                )}
                style={mergeStyles(
                  mobile ? null : { maxWidth: this.maxWidth },
                  sections.message.style
                )}
                data-severity={severity}
                role={severity === "error" ? "alert" : "status"}
                onPointerDown={(event) => this.onMessagePointerDown(event, message)}
                onPointerMove={(event) => this.onMessagePointerMove(event, message)}
                onPointerUp={(event) => this.onMessagePointerUp(event)}
                onPointerCancel={() => this.cancelSwipe()}
              >
                <span
                  {...sections.icon.attrs}
                  part={classNames("icon", sections.icon.part)}
                  class={classNames(
                    "any-toast-icon",
                    `any-toast-icon-${severity}`,
                    sections.icon.class
                  )}
                  style={sections.icon.style}
                  aria-hidden="true"
                />
                <div
                  {...sections.content.attrs}
                  part={classNames("content", sections.content.part)}
                  class={classNames("any-toast-content", sections.content.class)}
                  style={sections.content.style}
                >
                  {message.summary && (
                    <div
                      {...sections.summary.attrs}
                      part={classNames("summary", sections.summary.part)}
                      class={classNames(
                        "any-toast-summary",
                        sections.summary.class
                      )}
                      style={sections.summary.style}
                    >
                      {message.summary}
                    </div>
                  )}
                  {message.detail && (
                    <div
                      {...sections.detail.attrs}
                      part={classNames("detail", sections.detail.part)}
                      class={classNames(
                        "any-toast-detail",
                        sections.detail.class
                      )}
                      style={sections.detail.style}
                    >
                      {message.detail}
                    </div>
                  )}
                </div>
                {message.closable !== false && (
                  <button
                    {...sections.closeButton.attrs}
                    part={classNames(
                      "closeButton",
                      sections.closeButton.part
                    )}
                    class={classNames(
                      "any-toast-close",
                      sections.closeButton.class
                    )}
                    style={sections.closeButton.style}
                    type="button"
                    aria-label="Close notification"
                    onClick={(event) => this.close(event, message.id ?? "")}
                  >
                    <span aria-hidden="true">×</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </Host>
    );
  }
}
