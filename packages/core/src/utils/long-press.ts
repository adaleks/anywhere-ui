/** How long a finger has to rest on an element for a long press. */
export const LONG_PRESS_MS = 500;
/** How far a finger may move before a press stops counting as one (a scroll). */
export const PRESS_SLOP_PX = 10;
/** How long the click that follows a long press is swallowed. */
const CLICK_SUPPRESS_MS = 400;

export interface LongPressPoint {
  /** Viewport x of the press. */
  x: number;
  /** Viewport y of the press. */
  y: number;
}

export interface LongPressOptions {
  /** Whether touch presses are handled at all (usually: the mobile mode). */
  enabled: () => boolean;
  /**
   * Whether this press may start (for example: not disabled, not on the menu
   * the element itself shows). Default: always.
   */
  canPress?: (event: PointerEvent) => boolean;
  /**
   * Whether a press waits for a long press. A press that does not (a trigger
   * without its own tap action) only reports taps. Default: always.
   */
  timed?: () => boolean;
  /** A finger rested on the element for `LONG_PRESS_MS` without moving. */
  onLongPress: (point: LongPressPoint) => void;
  /** A finger lifted before the long press, without moving (a tap). */
  onTap?: (event: PointerEvent) => void;
  /** Any touch on the element went down or up (while `enabled`). */
  onTouch?: () => void;
}

/** Whether a pointer event is a finger or a pen (not a mouse). */
export const isTouchPointer = (event: PointerEvent) =>
  event.pointerType === "touch" || event.pointerType === "pen";

/**
 * Touch long-press detection on one element, shared by the components that act
 * on a resting finger (Tooltip shows its text, ContextMenu opens its actions).
 *
 * A press starts on a primary touch `pointerdown`, is cancelled by moving more
 * than `PRESS_SLOP_PX` (a scroll) or by `pointercancel`, and fires
 * `onLongPress` after `LONG_PRESS_MS`. The click that a long press produces is
 * swallowed (it would activate the element), and the browser's own long-press
 * behaviour (its context menu, text selection) is prevented while a timed press
 * is down.
 */
export class LongPressController {
  private element?: HTMLElement;
  private press?: {
    id: number;
    x: number;
    y: number;
    timer?: number;
    timed: boolean;
    longPressed: boolean;
  };
  private suppressClick = false;
  private suppressTimer?: number;

  constructor(private readonly options: LongPressOptions) {}

  /** Starts listening on `element` (and stops listening on the previous one). */
  attach(element: HTMLElement | undefined) {
    if (element === this.element) return;
    this.detach();
    if (!element) return;
    this.element = element;
    element.addEventListener("pointerdown", this.onPointerDown);
    element.addEventListener("pointermove", this.onPointerMove);
    element.addEventListener("pointerup", this.onPointerUp);
    element.addEventListener("pointercancel", this.onPointerCancel);
    element.addEventListener("touchend", this.onTouchEnd, { passive: false });
    element.addEventListener("click", this.onClick, true);
    element.addEventListener("contextmenu", this.onContextMenu);
    element.addEventListener("selectstart", this.onSelectStart);
  }

  /** Stops listening and forgets any press in progress. */
  detach() {
    this.cancel();
    if (this.suppressTimer) window.clearTimeout(this.suppressTimer);
    this.suppressTimer = undefined;
    this.suppressClick = false;
    const element = this.element;
    if (!element) return;
    this.element = undefined;
    element.removeEventListener("pointerdown", this.onPointerDown);
    element.removeEventListener("pointermove", this.onPointerMove);
    element.removeEventListener("pointerup", this.onPointerUp);
    element.removeEventListener("pointercancel", this.onPointerCancel);
    element.removeEventListener("touchend", this.onTouchEnd);
    element.removeEventListener("click", this.onClick, true);
    element.removeEventListener("contextmenu", this.onContextMenu);
    element.removeEventListener("selectstart", this.onSelectStart);
  }

  /** Forgets the press in progress (a mode switch, a disabled owner). */
  cancel() {
    if (this.press?.timer) window.clearTimeout(this.press.timer);
    this.press = undefined;
  }

  /** Whether a press is down or its click is still being swallowed. */
  get active() {
    return !!this.press || this.suppressClick;
  }

  /**
   * Fires the long press of the press in progress now: for a browser that
   * reports a resting finger itself (a `contextmenu` event) before the timer.
   * Returns false when no timed press is down.
   */
  fire(): boolean {
    const press = this.press;
    if (!press?.timed) return false;
    if (!press.longPressed) this.longPress();
    return true;
  }

  private longPress() {
    const press = this.press;
    if (!press) return;
    if (press.timer) window.clearTimeout(press.timer);
    press.timer = undefined;
    press.longPressed = true;
    this.suppressClick = true;
    this.options.onLongPress({ x: press.x, y: press.y });
  }

  private readonly onPointerDown = (event: PointerEvent) => {
    if (!this.options.enabled() || !isTouchPointer(event) || !event.isPrimary) return;
    // a long press is not always followed by a click: never swallow a later tap
    this.suppressClick = false;
    this.options.onTouch?.();
    this.cancel();
    if (this.options.canPress && !this.options.canPress(event)) return;
    const timed = this.options.timed ? this.options.timed() : true;
    this.press = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      timed,
      longPressed: false,
    };
    if (timed) this.press.timer = window.setTimeout(() => this.longPress(), LONG_PRESS_MS);
  };

  private readonly onPointerMove = (event: PointerEvent) => {
    const press = this.press;
    if (!press || press.id !== event.pointerId || press.longPressed) return;
    if (Math.hypot(event.clientX - press.x, event.clientY - press.y) > PRESS_SLOP_PX) {
      this.cancel();
    }
  };

  private readonly onPointerUp = (event: PointerEvent) => {
    const press = this.press;
    if (!press || press.id !== event.pointerId) return;
    this.options.onTouch?.();
    this.cancel();
    if (press.longPressed) {
      // the click (if the browser sends one) follows right away; never keep
      // swallowing later clicks or Enter on the element
      this.endClickSuppression();
      return;
    }
    this.options.onTap?.(event);
  };

  private readonly onPointerCancel = () => {
    if (this.press?.longPressed) this.endClickSuppression();
    this.cancel();
  };

  private endClickSuppression() {
    if (this.suppressTimer) window.clearTimeout(this.suppressTimer);
    this.suppressTimer = window.setTimeout(() => {
      this.suppressClick = false;
      this.suppressTimer = undefined;
    }, CLICK_SUPPRESS_MS);
  }

  /**
   * The finger that made a long press lifts: no tap follows it, so the browser
   * must not send the mouse events and the focus a tap gets (the focus would
   * land on the element under the finger, behind whatever the press opened).
   */
  private readonly onTouchEnd = (event: TouchEvent) => {
    if (this.suppressClick && event.cancelable) event.preventDefault();
  };

  /** The click a long press produces would activate the element: swallow it. */
  private readonly onClick = (event: MouseEvent) => {
    if (!this.suppressClick) return;
    this.suppressClick = false;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  /** A long press must not open the browser's own context menu. */
  private readonly onContextMenu = (event: Event) => {
    if (this.options.enabled() && this.active) event.preventDefault();
  };

  /** Nor start a text selection under a resting finger. */
  private readonly onSelectStart = (event: Event) => {
    if (this.press?.timed || this.suppressClick) event.preventDefault();
  };
}
