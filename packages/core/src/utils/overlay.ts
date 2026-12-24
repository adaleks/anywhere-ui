import { Build } from "@stencil/core";

/**
 * Shared overlay foundation.
 *
 * Components use `OverlayController` instead of re-implementing portal,
 * positioning, focus, dismissal and scroll locking. The helper is framework
 * agnostic and deliberately keeps rendering inside the component; it only
 * controls the panel element.
 *
 * ```ts
 * const controller = new OverlayController({
 *   panel,
 *   anchor,
 *   placement: "bottom-start",
 *   focusTrap: true,
 *   scrollLock: true,
 * });
 * controller.open();
 * // later
 * controller.destroy();
 * ```
 */

export type OverlayPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

export interface OverlayRect {
  top: number;
  left: number;
  width: number;
  height: number;
  right?: number;
  bottom?: number;
}

export interface OverlayViewport {
  width: number;
  height: number;
}

export interface OverlayPosition {
  top: number;
  left: number;
  placement: OverlayPlacement;
}

export interface OverlayPositionOptions {
  placement?: OverlayPlacement;
  offset?: number;
  padding?: number;
}

/** Why an overlay asks to be closed: the Escape key or a pointer outside it. */
export type OverlayCloseReason = "escape" | "outside";

export interface OverlayControllerOptions {
  /** Panel moved into the portal while open. */
  panel: HTMLElement;
  /** Element the panel is positioned against. */
  anchor?: HTMLElement | null;
  /** Portal container; defaults to document.body. */
  appendTo?: HTMLElement | (() => HTMLElement) | null;
  /** Set to false for panels that stay inside the component shadow root. */
  portal?: boolean;
  placement?: OverlayPlacement;
  offset?: number;
  padding?: number;
  modal?: boolean;
  scrollLock?: boolean;
  focusTrap?: boolean;
  autoFocus?: boolean;
  restoreFocus?: boolean;
  dismissOnEscape?: boolean;
  dismissOnOutsideClick?: boolean;
  initialFocus?: HTMLElement | (() => HTMLElement | null) | null;
  baseZIndex?: number;
  autoZIndex?: boolean;
  /** Wait this long for a leave animation before hiding the panel. */
  closeDelay?: number;
  onOpen?: () => void;
  onClose?: () => void;
  /**
   * Controlled dismissal: when set, Escape and outside pointers call this
   * instead of closing, and the owner closes the overlay itself (for example
   * after updating its `visible` prop).
   */
  onRequestClose?: (reason: OverlayCloseReason) => void;
  /**
   * Resolved device mode of the owner. A panel moved into the portal gets it
   * as `data-any-device-mode`, so the mobile tokens still apply outside the host.
   */
  deviceMode?: () => string | null | undefined;
}

// `Build.isBrowser` is false in the server renderer (`hydrate`), which has a
// `window` and `document` of its own: overlays open, focus and lock scrolling
// only in a real browser, so a modal rendered on the server stays closed there.
const isBrowser = () =>
  Build.isBrowser && typeof window !== "undefined" && typeof document !== "undefined";

/** Whether the user asked for reduced motion; overlays then skip their transitions. */
export const prefersReducedMotion = () =>
  isBrowser() &&
  typeof window.matchMedia === "function" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const rectOf = (element: HTMLElement): OverlayRect => {
  const rect = element.getBoundingClientRect();
  return {
    top: rect.top,
    left: rect.left,
    width: rect.width,
    height: rect.height,
    right: rect.right,
    bottom: rect.bottom,
  };
};

const rightOf = (rect: OverlayRect) => rect.right ?? rect.left + rect.width;
const bottomOf = (rect: OverlayRect) => rect.bottom ?? rect.top + rect.height;

/**
 * Places a panel next to an anchor, flipping and shifting it into the viewport.
 * Pure function so the positioning rules can be unit tested without a browser.
 */
export const computeOverlayPosition = (
  anchor: OverlayRect,
  panel: OverlayRect,
  viewport: OverlayViewport,
  options: OverlayPositionOptions = {}
): OverlayPosition => {
  const offset = options.offset ?? 0;
  const padding = options.padding ?? 8;
  const requested = options.placement ?? "bottom-start";
  const [side, explicitAlign] = requested.split("-") as [
    string,
    "start" | "end" | undefined
  ];
  const align = explicitAlign ?? "center";

  const anchorRight = rightOf(anchor);
  const anchorBottom = bottomOf(anchor);
  const fitsVertically = (top: number) =>
    top >= padding && top + panel.height <= viewport.height - padding;
  const fitsHorizontally = (left: number) =>
    left >= padding && left + panel.width <= viewport.width - padding;

  let resolvedSide = side;
  let top = 0;
  let left = 0;

  if (side === "top" || side === "bottom") {
    if (side === "bottom" && !fitsVertically(anchorBottom + offset)) {
      resolvedSide = "top";
    } else if (side === "top" && !fitsVertically(anchor.top - panel.height - offset)) {
      resolvedSide = "bottom";
    }
    top =
      resolvedSide === "bottom"
        ? anchorBottom + offset
        : anchor.top - panel.height - offset;
    left =
      align === "end"
        ? anchorRight - panel.width
        : align === "start"
          ? anchor.left
          : anchor.left + anchor.width / 2 - panel.width / 2;
  } else {
    if (side === "right" && !fitsHorizontally(anchorRight + offset)) {
      resolvedSide = "left";
    } else if (side === "left" && !fitsHorizontally(anchor.left - panel.width - offset)) {
      resolvedSide = "right";
    }
    left =
      resolvedSide === "right"
        ? anchorRight + offset
        : anchor.left - panel.width - offset;
    top =
      align === "end"
        ? anchorBottom - panel.height
        : align === "start"
          ? anchor.top
          : anchor.top + anchor.height / 2 - panel.height / 2;
  }

  const maxLeft = Math.max(padding, viewport.width - panel.width - padding);
  const maxTop = Math.max(padding, viewport.height - panel.height - padding);
  return {
    top: Math.min(Math.max(top, padding), maxTop),
    left: Math.min(Math.max(left, padding), maxLeft),
    placement: `${resolvedSide}${
      align === "start" ? "-start" : align === "end" ? "-end" : ""
    }` as OverlayPlacement,
  };
};

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled]):not([type='hidden'])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  "[tabindex]:not([tabindex='-1'])",
  "[contenteditable='true']",
].join(",");

/**
 * Collects elements in focus order across open shadow roots and slots, so a
 * panel that renders its content through `<slot>` (or nests `any-*`
 * components) still traps focus on the real controls.
 */
const collectFocusable = (root: ParentNode, found: HTMLElement[], seen: Set<Element>) => {
  for (const child of Array.from(root.children ?? [])) {
    const element = child as HTMLElement;
    if (typeof HTMLSlotElement !== "undefined" && element instanceof HTMLSlotElement) {
      const assigned = element.assignedElements?.({ flatten: true }) ?? [];
      for (const node of assigned) visitFocusable(node as HTMLElement, found, seen);
      if (!assigned.length) collectFocusable(element, found, seen);
      continue;
    }
    visitFocusable(element, found, seen);
  }
};

const visitFocusable = (element: HTMLElement, found: HTMLElement[], seen: Set<Element>) => {
  if (seen.has(element)) return;
  seen.add(element);
  if (element.matches?.(FOCUSABLE_SELECTOR)) found.push(element);
  collectFocusable(element.shadowRoot ?? element, found, seen);
};

/** How many frames an overlay keeps trying to move the focus into a panel that is still hidden. */
const FOCUS_RETRY_FRAMES = 30;

/** The focused element, looking inside open shadow roots. */
export const getDeepActiveElement = (): HTMLElement | null => {
  if (!isBrowser()) return null;
  let active = document.activeElement as HTMLElement | null;
  while (active?.shadowRoot?.activeElement) {
    active = active.shadowRoot.activeElement as HTMLElement;
  }
  return active;
};

export const getFocusableElements = (container: HTMLElement): HTMLElement[] => {
  if (!isBrowser() || !container) {
    return [];
  }
  const found: HTMLElement[] = [];
  collectFocusable(container, found, new Set());
  return found.filter(
    (element) => {
      const style = window.getComputedStyle(element);
      return (
        style.display !== "none" &&
        style.visibility !== "hidden" &&
        element.getClientRects().length > 0
      );
    }
  );
};

interface ScrollLockState {
  count: number;
  overflow: string;
  htmlOverflow: string;
  paddingRight: string;
}

const scrollLock: ScrollLockState = {
  count: 0,
  overflow: "",
  htmlOverflow: "",
  paddingRight: "",
};

const lockBodyScroll = () => {
  if (!isBrowser()) return;
  if (scrollLock.count === 0) {
    const body = document.body;
    const scrollbarWidth = Math.max(
      0,
      window.innerWidth - document.documentElement.clientWidth
    );
    scrollLock.overflow = body.style.overflow;
    scrollLock.htmlOverflow = document.documentElement.style.overflow;
    scrollLock.paddingRight = body.style.paddingRight;
    if (scrollbarWidth > 0) {
      const current = parseFloat(window.getComputedStyle(body).paddingRight) || 0;
      body.style.paddingRight = `${current + scrollbarWidth}px`;
    }
    body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
  }
  scrollLock.count += 1;
};

const unlockBodyScroll = () => {
  if (!isBrowser() || scrollLock.count === 0) return;
  scrollLock.count -= 1;
  if (scrollLock.count === 0) {
    document.body.style.overflow = scrollLock.overflow;
    document.documentElement.style.overflow = scrollLock.htmlOverflow;
    document.body.style.paddingRight = scrollLock.paddingRight;
  }
};

const stack: OverlayController[] = [];
let zIndexSeed = 1000;

const topLayer = () => stack[stack.length - 1];

/**
 * Small registry used by all overlay components. It gives every open layer a
 * deterministic z-index and makes Escape close only the topmost layer.
 */
export const overlayStack = {
  get size() {
    return stack.length;
  },
  isTop(controller: OverlayController) {
    return topLayer() === controller;
  },
  nextZIndex(base = 1000) {
    zIndexSeed = Math.max(zIndexSeed, base);
    zIndexSeed += 1;
    return zIndexSeed;
  },
  push(controller: OverlayController) {
    if (!stack.includes(controller)) {
      stack.push(controller);
    }
  },
  remove(controller: OverlayController) {
    const index = stack.indexOf(controller);
    if (index !== -1) {
      stack.splice(index, 1);
    }
  },
  closeTop() {
    return topLayer()?.close();
  },
};

export class OverlayController {
  private readonly panel: HTMLElement;
  private readonly options: OverlayControllerOptions;
  private originalParent: Node | null = null;
  private originalNextSibling: Node | null = null;
  private movedToPortal = false;
  private originalTabIndex: string | null = null;
  private originalDisplay = "";
  private previousFocus: HTMLElement | null = null;
  private isOpenState = false;
  private listenersAttached = false;
  private closeTimer: number | null = null;
  private setDeviceModeAttribute = false;

  constructor(options: OverlayControllerOptions) {
    if (!options.panel) {
      throw new Error("OverlayController requires a panel element");
    }
    this.options = {
      appendTo: () => document.body,
      portal: true,
      placement: "bottom-start",
      offset: 0,
      padding: 8,
      modal: false,
      scrollLock: false,
      focusTrap: false,
      autoFocus: false,
      restoreFocus: true,
      dismissOnEscape: true,
      dismissOnOutsideClick: true,
      autoZIndex: true,
      ...options,
    };
    this.panel = options.panel;
    this.originalDisplay = options.panel.style.display;
  }

  get isOpen() {
    return this.isOpenState;
  }

  get element() {
    return this.panel;
  }

  open() {
    if (this.isOpenState || !isBrowser()) return;
    if (this.closeTimer !== null) {
      window.clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.isOpenState = true;
    const active = getDeepActiveElement();
    this.previousFocus = active && active !== document.body ? active : null;
    this.originalParent = this.panel.parentNode;
    this.originalNextSibling = this.panel.nextSibling;
    this.originalTabIndex = this.panel.getAttribute("tabindex");

    const portal = this.resolvePortal();
    if (portal && this.panel.parentElement !== portal) {
      this.movedToPortal = true;
      portal.appendChild(this.panel);
      const mode = this.options.deviceMode?.();
      if (mode && !this.panel.hasAttribute("data-any-device-mode")) {
        this.panel.setAttribute("data-any-device-mode", mode);
        this.setDeviceModeAttribute = true;
      }
    }

    this.panel.hidden = false;
    this.panel.classList.remove("any-overlay-hidden");
    this.panel.style.display = this.originalDisplay;
    this.panel.setAttribute("data-any-overlay-state", "open");
    this.panel.style.position = "fixed";
    this.panel.style.margin = "0";
    this.panel.style.zIndex = String(
      this.options.autoZIndex
        ? overlayStack.nextZIndex(this.options.baseZIndex ?? 1000)
        : (this.options.baseZIndex ?? 1000)
    );

    if (this.options.modal) {
      this.panel.setAttribute("aria-modal", "true");
    }
    if (!this.panel.hasAttribute("tabindex")) {
      this.panel.setAttribute("tabindex", "-1");
    }

    overlayStack.push(this);
    if (this.options.scrollLock) {
      lockBodyScroll();
    }
    this.attachListeners();
    this.updatePosition();
    if (this.options.autoFocus || this.options.focusTrap) {
      this.focusInitial();
    }
    this.options.onOpen?.();
    if (typeof window.requestAnimationFrame === "function") {
      window.requestAnimationFrame(() => {
        if (this.isOpenState) this.updatePosition();
      });
    }
  }

  close() {
    if (!this.isOpenState) return;
    this.isOpenState = false;
    this.detachListeners();
    this.panel.setAttribute("data-any-overlay-state", "closing");
    if (this.options.scrollLock) {
      unlockBodyScroll();
    }
    overlayStack.remove(this);

    const finish = () => {
      this.panel.hidden = true;
      this.panel.classList.add("any-overlay-hidden");
      this.panel.style.display = "none";
      this.panel.setAttribute("data-any-overlay-state", "closed");
      if (this.setDeviceModeAttribute) {
        this.panel.removeAttribute("data-any-device-mode");
        this.setDeviceModeAttribute = false;
      }
      if (this.originalParent && this.movedToPortal) {
        if (this.originalNextSibling?.parentNode === this.originalParent) {
          this.originalParent.insertBefore(this.panel, this.originalNextSibling);
        } else {
          this.originalParent.appendChild(this.panel);
        }
      }
      if (this.originalTabIndex === null) {
        this.panel.removeAttribute("tabindex");
      } else {
        this.panel.setAttribute("tabindex", this.originalTabIndex);
      }
      if (this.options.restoreFocus && this.previousFocus?.isConnected) {
        this.previousFocus.focus();
      }
      this.previousFocus = null;
      this.originalParent = null;
      this.originalNextSibling = null;
      this.movedToPortal = false;
      this.closeTimer = null;
      this.options.onClose?.();
    };

    const delay = prefersReducedMotion() ? 0 : (this.options.closeDelay ?? 0);
    if (delay > 0) {
      this.closeTimer = window.setTimeout(finish, delay);
    } else {
      finish();
    }
  }

  toggle() {
    if (this.isOpenState) this.close();
    else this.open();
  }

  updatePosition() {
    if (!this.isOpenState || !isBrowser() || !this.options.anchor) return;
    const panelRect = rectOf(this.panel);
    const anchorRect = rectOf(this.options.anchor);
    const position = computeOverlayPosition(
      anchorRect,
      panelRect,
      { width: window.innerWidth, height: window.innerHeight },
      {
        placement: this.options.placement,
        offset: this.options.offset,
        padding: this.options.padding,
      }
    );
    this.panel.style.top = `${position.top}px`;
    this.panel.style.left = `${position.left}px`;
    this.panel.setAttribute("data-any-overlay-placement", position.placement);
  }

  /** Updates the preferred placement and repositions an open panel. */
  setPlacement(placement: OverlayPlacement) {
    this.options.placement = placement;
    this.updatePosition();
  }

  setDismissOnEscape(value: boolean) {
    this.options.dismissOnEscape = value;
  }

  setDismissOnOutsideClick(value: boolean) {
    this.options.dismissOnOutsideClick = value;
  }

  destroy() {
    this.close();
  }

  private resolvePortal(): HTMLElement | null {
    if (this.options.portal === false) {
      return null;
    }
    const appendTo = this.options.appendTo;
    if (typeof appendTo === "function") {
      return appendTo() ?? null;
    }
    return appendTo ?? (isBrowser() ? document.body : null);
  }

  private focusInitial() {
    const explicit = this.options.initialFocus;
    const resolveTarget = () =>
      (typeof explicit === "function" ? explicit() : explicit) ??
      this.panel.querySelector<HTMLElement>("[autofocus]") ??
      getFocusableElements(this.panel)[0] ??
      this.panel;
    const focus = () => {
      const target = resolveTarget();
      if (!this.isOpenState || !target?.isConnected) return false;
      target.focus?.();
      return getDeepActiveElement() === target;
    };
    if (focus()) return;
    const settled = getDeepActiveElement();
    // Component CSS often applies the visible state on a later render, and a
    // slow device needs more frames for it; retry each frame (the target is
    // looked up again: its content may render meanwhile) until the focus lands,
    // for at most FOCUS_RETRY_FRAMES frames. Only while nothing moved focus
    // since: an owner that focuses its own element on open (DatePicker focuses
    // the selected day) must keep it, or the first key goes to the panel.
    if (typeof window.requestAnimationFrame !== "function") return;
    let frames = 0;
    const retry = () => {
      if (!this.isOpenState || getDeepActiveElement() !== settled) return;
      if (focus() || ++frames >= FOCUS_RETRY_FRAMES) return;
      window.requestAnimationFrame(retry);
    };
    window.requestAnimationFrame(retry);
  }

  private focusable(): HTMLElement[] {
    return getFocusableElements(this.panel);
  }

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (!this.isOpenState) return;

    if (event.key === "Escape" && this.options.dismissOnEscape) {
      if (overlayStack.isTop(this)) {
        event.preventDefault();
        this.requestClose("escape");
      }
      return;
    }

    if (event.key !== "Tab" || !this.options.focusTrap) return;
    const elements = this.focusable();
    if (!elements.length) {
      event.preventDefault();
      return;
    }
    const active = getDeepActiveElement();
    const first = elements[0];
    const last = elements[elements.length - 1];
    if (event.shiftKey && (active === first || active === this.panel)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  private readonly onPointerDown = (event: PointerEvent) => {
    if (!this.isOpenState || !this.options.dismissOnOutsideClick) return;
    const path = event.composedPath();
    if (path.includes(this.panel) || (this.options.anchor && path.includes(this.options.anchor))) {
      return;
    }
    this.requestClose("outside");
  };

  private requestClose(reason: OverlayCloseReason) {
    if (this.options.onRequestClose) {
      this.options.onRequestClose(reason);
    } else {
      this.close();
    }
  }

  private readonly onViewportChange = () => {
    this.updatePosition();
  };

  private attachListeners() {
    if (this.listenersAttached) return;
    document.addEventListener("keydown", this.onKeyDown, true);
    document.addEventListener("pointerdown", this.onPointerDown, true);
    window.addEventListener("resize", this.onViewportChange);
    document.addEventListener("scroll", this.onViewportChange, true);
    this.listenersAttached = true;
  }

  private detachListeners() {
    if (!this.listenersAttached) return;
    document.removeEventListener("keydown", this.onKeyDown, true);
    document.removeEventListener("pointerdown", this.onPointerDown, true);
    window.removeEventListener("resize", this.onViewportChange);
    document.removeEventListener("scroll", this.onViewportChange, true);
    this.listenersAttached = false;
  }
}
