import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Listen,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { OverlayController, prefersReducedMotion } from "../../utils/overlay";
import { classNames, getPT, mergeStyles, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { getNodeIndex } from "../../utils/utils";
import type { AnyOverlayPassThroughOptions } from "./overlay-pt";

/** How the overlay is shown in mobile mode. */
export type OverlayMobilePresentation = "sheet" | "fullscreen";

/** What dismissed the mobile sheet. */
export type OverlayDismissReason = "backdrop" | "swipe" | "escape" | "close";

/**
 * Detail of the overlay's show and hide events: the panel's `animationstart` or
 * `animationend` event on the desktop, `{ presentation }` for the mobile sheet.
 */
export type OverlayAnimationDetail = AnimationEvent | { presentation: OverlayMobilePresentation };

/** Duration of the sheet enter/leave transition, in milliseconds. */
const SHEET_TRANSITION_MS = 220;

let sheetIds = 0;

/**
 * Overlay panel used by Dropdown, MultiSelect, AutoComplete, DatePicker and the
 * other anchored selects. On desktop it is anchored to `target`; in mobile mode
 * (`deviceMode`) it opens as a bottom sheet, or full screen, with a backdrop, a
 * drag handle, focus trap, focus restore, Escape and scroll lock. Dragging the
 * handle or header resizes the sheet between two heights: its content height
 * and the full height (a sheet whose content already fills the screen has only
 * the full one); dragging down from the content height dismisses it. The owner keeps `visible` in sync and closes the sheet when it
 * receives `aOnDismiss`. The sheet takes the focus when it opens, unless a
 * slotted element has the `autofocus` attribute (a search field, for example).
 *
 * @slot - The panel content.
 * @slot header - Mobile: custom title markup of the sheet header.
 * @slot footer - Mobile: actions pinned below the scrollable sheet content.
 * @part backdrop - Mobile: the dimmed layer behind the sheet.
 * @part sheet - Mobile: the bottom sheet or full-screen surface.
 * @part sheetHandle - Mobile: the drag handle of the sheet.
 * @part sheetHeader - Mobile: the header with the sheet title.
 * @part sheetContent - Mobile: the scrollable content area.
 * @part sheetFooter - Mobile: the footer below the content (only with a `footer` slot).
 */
@Component({
  tag: "any-overlay",
  styleUrl: "overlay.scss",
  shadow: true,
})
export class AnyOverlay {
  private openDown: boolean = true;
  private positionLeft: number = 0;
  private minWidth: number = 0;

  @Element() element: HTMLElement;

  @State() positionTop: number = 0;

  @State() showPanel: boolean = false;

  /** Whether the mobile sheet is rendered (open or animating out). */
  @State() showSheet: boolean = false;

  /** The resolved presentation: `mobile` (sheet) or `desktop` (anchored panel). */
  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** Whether the `footer` slot has content (the sheet footer is shown). */
  @State() hasFooter: boolean = false;

  /**
   * Whether to automatically manage layering
   */
  @Prop() autoZIndex?: boolean = true;

  /**
   * Base zIndex value to use in layering
   */
  @Prop() baseZIndex?: string = "0";

  /**
   * The target element to attach the dropdown to.
   */
  @Prop() target: any;

  /**
   * Keyframe name for the show animation.
   */
  @Prop() showAnimation?: string = "fadeScaleIn";

  /**
   * Transition options for the hide animation.
   */
  @Prop() hideAnimation?: string = "fadeScaleOut";

  /**
   * Whether the dropdown is currently visible or hidden.
   */
  @Prop() visible: boolean = false;

  /**
   * Desktop or mobile presentation: `auto` follows the viewport and touch input,
   * `mobile` opens a bottom sheet (or full screen, see `mobilePresentation`),
   * `desktop` keeps the anchored panel. Falls back to the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Mobile presentation: `sheet` slides up from the bottom and fits its content
   * (up to most of the screen); `fullscreen` covers the whole screen and shows a
   * close button in its header.
   */
  @Prop() mobilePresentation: OverlayMobilePresentation = "sheet";

  /**
   * Title shown in the mobile sheet header; also the accessible name of the sheet.
   */
  @Prop() header?: string;

  /** Accessible label of the close button in the mobile sheet header. */
  @Prop() closeLabel: string = "Close";

  /**
   * Shows the close button in the mobile sheet header. By default only the
   * full-screen presentation shows it; `false` hides it there too.
   */
  @Prop() showClose?: boolean;

  /**
   * Pass Through options for the mobile sections: `backdrop`, `sheet`,
   * `sheetHandle`, `sheetHeader`, `sheetContent` and `sheetFooter`.
   */
  @Prop() pt?: AnyOverlayPassThroughOptions;

  /**
   * Removes the default look of the mobile sheet (colors, radius, shadow, handle
   * bar) and keeps its behaviour. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * Inline style of the panel (the sheet in mobile mode).
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the panel (the sheet in mobile mode).
   */
  @Prop() styleClass: any = null;

  /** Extra stylesheets adopted by the shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Where the desktop panel is shown: `self` positions it next to the target
   * inside the page, `body` lifts it into the browser's top layer (fixed to the
   * viewport), so a scroll container such as a table cell or a dialog body does
   * not clip it. The mobile sheet is always fixed.
   */
  @Prop() appendTo: "self" | "body" = "self";

  /**
   * Callback to invoke when the dropdown overlay becomes visible.
   */
  @Event() aOnShow?: EventEmitter<OverlayAnimationDetail>;

  /**
   * Callback to invoke when the dropdown overlay is about to become visible.
   */
  @Event() aOnShowStart?: EventEmitter<OverlayAnimationDetail>;

  /**
   * Callback to invoke when the dropdown overlay becomes hidden.
   */
  @Event() aOnHide?: EventEmitter<OverlayAnimationDetail>;

  /**
   * Callback to invoke when the dropdown overlay is about to become hidden.
   */
  @Event() aOnHideStart?: EventEmitter<OverlayAnimationDetail>;

  /**
   * Mobile: the user dismissed the sheet with a backdrop tap, a swipe down, the
   * Escape key or the full-screen close button. The owner closes it by setting
   * `visible` to `false`.
   */
  @Event() aOnDismiss: EventEmitter<{ reason: OverlayDismissReason }>;

  private readonly sheetId = `any-overlay-sheet-${++sheetIds}`;
  private isUnstyled = false;
  private sheetRoot?: HTMLElement;
  private sheetElement?: HTMLElement;
  private sheetController?: OverlayController;
  private pendingSheetOpen = false;
  private showTimer?: number;
  private snapTimer?: number;
  private drag?: {
    id: number;
    startY: number;
    /** Sheet height when the drag started, and its two detents. */
    startHeight: number;
    natural: number;
    full: number;
    /** Current height and the distance the sheet is pushed below it. */
    height: number;
    offset: number;
    /** Last pointer sample, for the release velocity (px/ms, + = down). */
    lastY: number;
    lastTime: number;
    velocity: number;
  };
  private snapHeightTimer?: number;
  private viewport?: VisualViewport;
  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  @Watch("visible")
  visibleChanged(visible: boolean) {
    if (this.isMobile) {
      if (visible) this.openSheet();
      else this.closeSheet();
      return;
    }
    if (visible) {
      this.animatePanelAppearance("open");
    } else {
      this.animatePanelAppearance("close");
    }
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("unstyled")
  @Watch("externalStyles")
  stylesChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  @Listen("resize", { target: "window" })
  handleViewportSizeChange(_event: Event) {
    if (this.isMobile) return;
    this.calculatePosition();
    this.calculateSize();
  }

  @Listen("scroll", { target: "window" })
  handleScroll(_ev: Event) {
    if (this.isMobile) return;
    this.calculatePosition();
    this.calculateSize();
  }

  /** The panel lives in the top layer, fixed to the viewport. */
  private get inTopLayer(): boolean {
    return this.appendTo === "body" && !this.isMobile;
  }

  /** A fixed panel follows its target when any ancestor scrolls. */
  private onAncestorScroll = () => {
    if (this.showPanel) this.calculatePosition();
  };

  private showTopLayer() {
    if (!this.inTopLayer) return;
    const host = this.element as HTMLElement & { showPopover?: () => void };
    try {
      if (host.showPopover && !host.matches(":popover-open")) host.showPopover();
    } catch {
      // Not connected or no popover support: stays fixed in place.
    }
    document.addEventListener("scroll", this.onAncestorScroll, true);
  }

  private hideTopLayer() {
    document.removeEventListener("scroll", this.onAncestorScroll, true);
    const host = this.element as HTMLElement & { hidePopover?: () => void };
    try {
      if (host.hidePopover && host.matches(":popover-open")) host.hidePopover();
    } catch {
      // Already hidden.
    }
  }

  connectedCallback() {
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.clearTimers();
    this.pendingSheetOpen = false;
    this.sheetController?.destroy();
    this.sheetController = undefined;
    this.unwatchKeyboard();
    this.hideTopLayer();
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    if (!this.visible) return;
    if (this.isMobile) this.openSheet();
    else this.animatePanelAppearance("open");
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    if (!this.target) return;
    const targetRect = this.target.getBoundingClientRect();
    this.positionTop = targetRect.height;
  }

  componentDidRender() {
    if (this.pendingSheetOpen && this.sheetRoot) {
      this.startSheet();
    }
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    const wasOpen = this.visible && !!this.element.shadowRoot;
    if (wasOpen && this.isMobile) {
      this.closeSheet(true);
    } else if (wasOpen) {
      this.showPanel = false;
    }
    this.resolvedDeviceMode = mode;
    if (mode === "mobile") this.element.style.zIndex = "";
    if (wasOpen) {
      if (mode === "mobile") this.openSheet();
      else this.animatePanelAppearance("open");
    }
  }

  calculatePosition() {
    const overlayPanel = this.element.shadowRoot.querySelector(
      ".any-overlay"
    ) as HTMLElement;

    if (!overlayPanel) {
      // Top layer: start below the target until the panel can be measured.
      if (this.inTopLayer && this.target) {
        const rect = this.target.getBoundingClientRect();
        this.positionTop = rect.bottom;
        this.positionLeft = rect.left;
      }
      return;
    }

    const targetElement = this.target;
    if (!targetElement) return;
    const targetRect = targetElement.getBoundingClientRect();
    const overlayHeight = overlayPanel.offsetHeight;
    const availableSpace = window.innerHeight - targetRect.bottom;

    if (this.inTopLayer) {
      // Viewport coordinates: open up only when there is more room above.
      const up = availableSpace < overlayHeight && targetRect.top > availableSpace;
      this.openDown = !up;
      overlayPanel.classList.toggle("direction-up", up);
      overlayPanel.classList.toggle("direction-down", !up);
      this.positionTop = up ? targetRect.top - overlayHeight : targetRect.bottom;
      const width = Math.max(overlayPanel.offsetWidth, targetElement.offsetWidth || 0);
      this.positionLeft = Math.max(
        0,
        Math.min(targetRect.left, window.innerWidth - width)
      );
      return;
    }

    if (availableSpace < overlayHeight) {
      this.openDown = false;
      overlayPanel.classList.remove("direction-down");
      overlayPanel.classList.add("direction-up");
      this.positionTop = -overlayHeight;
    } else {
      this.openDown = true;
      overlayPanel.classList.remove("direction-up");
      overlayPanel.classList.add("direction-down");
      this.positionTop = targetRect.height;
    }
  }

  calculateSize() {
    if (!this.target) return;
    this.minWidth = this.target.offsetWidth;
  }

  /**
   * Panel appearance animation definition
   *
   * @private
   * @param {string} action
   * @memberof AnyDropdown
   */
  private animatePanelAppearance(action: string) {
    const overlayPanel = this.element.shadowRoot.querySelector(
      ".any-overlay"
    ) as HTMLElement;
    if (action === "open") {
      if (!overlayPanel) {
        window.requestAnimationFrame(() => {
          if (!this.visible || this.isMobile) return;
          this.showTopLayer();
          this.calculatePosition();
          this.calculateSize();
          this.showPanel = true;
          this.animatePanelAppearance("open");
        });
      } else {
        if (!this.showPanel) {
          // The hide animation ended between this open and the visible change
          // that started it: the panel is still in the DOM, but the render
          // that removes it is pending. Keep it, placed as on a first open.
          this.showTopLayer();
          this.calculatePosition();
          this.calculateSize();
          this.showPanel = true;
        } else if (this.inTopLayer) {
          this.showTopLayer();
          this.calculatePosition();
        }
        document.removeEventListener("animationend", () => {});
        overlayPanel.classList.remove(this.hideAnimation + "-animation");
        // Reopened in the frame it was closed in, the panel never started its
        // hide animation: re-adding the show animation would leave the computed
        // animation unchanged, so it would not run again and neither
        // animationstart nor animationend (aOnShowStart, aOnShow) would come.
        // Apply the style without it first, so every open starts it over.
        overlayPanel.classList.remove(this.showAnimation + "-animation");
        void getComputedStyle(overlayPanel).animationName;
        overlayPanel.classList.add(this.showAnimation + "-animation");
        // overlayPanel.style.zIndex = this.baseZIndex ;
        if (this.openDown) {
          overlayPanel.classList.add("direction-down");
        } else {
          overlayPanel.classList.add("direction-up");
        }
        this.element.style.zIndex = this.autoZIndex
          ? (1090 + getNodeIndex(this.element)).toString()
          : this.baseZIndex;
      }
    } else {
      if (!overlayPanel) {
        this.showPanel = false;
        this.hideTopLayer();
        return;
      }
      overlayPanel.classList.remove(this.showAnimation + "-animation");
      overlayPanel.classList.add(this.hideAnimation + "-animation");
      document.removeEventListener("animationstart", () => {});
      overlayPanel.addEventListener(
        "animationend",
        () => {
          if (this.visible) return;
          this.showPanel = false;
          this.hideTopLayer();
          if (!this.target || this.inTopLayer) return;
          const targetRect = this.target.getBoundingClientRect();
          if (!this.openDown) {
            this.positionTop = targetRect.height;
          } else {
            const overlayHeight = overlayPanel.offsetHeight;
            this.positionTop = -overlayHeight;
          }
        },
        false
      );
    }
  }

  private openSheet() {
    if (this.sheetController?.isOpen || this.pendingSheetOpen) return;
    if (this.sheetController) {
      // Reopened while the leave transition was still running.
      this.sheetController.destroy();
      this.sheetController = undefined;
    }
    this.clearTimers();
    this.aOnShowStart.emit({ presentation: this.mobilePresentation });
    this.pendingSheetOpen = true;
    if (this.showSheet && this.sheetRoot) {
      this.startSheet();
    } else {
      this.showSheet = true;
    }
  }

  private startSheet() {
    this.pendingSheetOpen = false;
    this.sheetElement?.style.removeProperty("--any-sheet-offset");
    this.resetSheetHeight();
    const controller = new OverlayController({
      panel: this.sheetRoot,
      portal: false,
      scrollLock: true,
      focusTrap: true,
      autoFocus: true,
      // A slotted [autofocus] element (an owner's search field) takes the
      // focus; otherwise the sheet itself, so no control is activated by surprise.
      initialFocus: () =>
        (this.element.querySelector("[autofocus]") as HTMLElement) ?? this.sheetElement,
      restoreFocus: true,
      dismissOnEscape: true,
      dismissOnOutsideClick: false,
      baseZIndex: 1200,
      closeDelay: SHEET_TRANSITION_MS,
      onRequestClose: () => this.dismiss("escape"),
      onClose: () => {
        if (this.sheetController === controller) this.sheetController = undefined;
        this.unwatchKeyboard();
        if (this.pendingSheetOpen || this.sheetController) return;
        this.showSheet = false;
        this.aOnHide.emit({ presentation: this.mobilePresentation });
      },
    });
    this.sheetController = controller;
    controller.open();
    this.watchKeyboard();
    this.showTimer = window.setTimeout(
      () => this.aOnShow.emit({ presentation: this.mobilePresentation }),
      prefersReducedMotion() ? 0 : SHEET_TRANSITION_MS
    );
  }

  private closeSheet(immediate = false) {
    this.clearTimers();
    if (this.pendingSheetOpen) {
      this.pendingSheetOpen = false;
      this.showSheet = false;
      return;
    }
    const controller = this.sheetController;
    if (!controller?.isOpen) return;
    this.drag = undefined;
    this.aOnHideStart.emit({ presentation: this.mobilePresentation });
    if (immediate) {
      this.sheetController = undefined;
      controller.destroy();
      this.showSheet = false;
      return;
    }
    controller.close();
  }

  private dismiss(reason: OverlayDismissReason) {
    if (!this.sheetController?.isOpen) return;
    this.aOnDismiss.emit({ reason });
    // Snap a dragged sheet back when the owner keeps it open.
    window.clearTimeout(this.snapTimer);
    this.snapTimer = window.setTimeout(() => {
      if (this.visible && this.sheetController?.isOpen) {
        this.sheetElement?.style.setProperty("--any-sheet-offset", "0px");
      }
    }, 300);
  }

  /**
   * Keeps the sheet above the on-screen keyboard: the layout viewport does not
   * shrink when the keyboard opens, the visual viewport does.
   */
  private watchKeyboard() {
    const viewport = window.visualViewport;
    if (!viewport || this.viewport) return;
    this.viewport = viewport;
    viewport.addEventListener("resize", this.updateKeyboardInset);
    viewport.addEventListener("scroll", this.updateKeyboardInset);
    this.updateKeyboardInset();
  }

  private unwatchKeyboard() {
    this.viewport?.removeEventListener("resize", this.updateKeyboardInset);
    this.viewport?.removeEventListener("scroll", this.updateKeyboardInset);
    this.viewport = undefined;
    this.sheetRoot?.style.removeProperty("--any-keyboard-inset");
  }

  private updateKeyboardInset = () => {
    const viewport = this.viewport;
    if (!viewport || !this.sheetRoot) return;
    const inset = Math.max(0, Math.round(window.innerHeight - viewport.height - viewport.offsetTop));
    this.sheetRoot.style.setProperty("--any-keyboard-inset", `${inset}px`);
  };

  private onFooterSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    this.hasFooter = slot
      .assignedNodes({ flatten: true })
      .some((node) => node.nodeType === Node.ELEMENT_NODE || !!node.textContent?.trim());
  };

  private clearTimers() {
    window.clearTimeout(this.showTimer);
    window.clearTimeout(this.snapTimer);
    window.clearTimeout(this.snapHeightTimer);
  }

  /** Back to the content height (a new opening starts there). */
  private resetSheetHeight() {
    window.clearTimeout(this.snapHeightTimer);
    this.sheetElement?.style.removeProperty("height");
    this.sheetElement?.classList.remove("any-overlay-sheet-snapping");
  }

  /** The two heights the sheet rests at: its content height and the full one. */
  private measureDetents(sheet: HTMLElement) {
    const inline = sheet.style.height;
    sheet.style.height = "";
    const natural = sheet.offsetHeight;
    // max-height caps 100%: the tallest the sheet may be.
    sheet.style.height = "100%";
    const full = Math.max(natural, sheet.offsetHeight);
    sheet.style.height = inline;
    return { natural, full };
  }

  /** Animates the sheet to one of its heights and keeps it there. */
  private snapSheet(expanded: boolean, natural: number, full: number) {
    const sheet = this.sheetElement;
    if (!sheet) return;
    window.clearTimeout(this.snapHeightTimer);
    sheet.classList.add("any-overlay-sheet-snapping");
    sheet.style.height = (expanded ? full : natural) + "px";
    sheet.style.setProperty("--any-sheet-offset", "0px");
    this.snapHeightTimer = window.setTimeout(() => {
      sheet.classList.remove("any-overlay-sheet-snapping");
      // Expanded follows the screen (rotation, keyboard); collapsed follows the content.
      if (expanded) sheet.style.height = "100%";
      else sheet.style.removeProperty("height");
    }, 240);
  }

  private onDragStart = (event: PointerEvent) => {
    if (this.mobilePresentation !== "sheet" || !this.sheetElement) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    // A press on a control in the header (the close button) is a click, not a
    // drag: capturing the pointer would send the click to the header instead.
    const origin = event.composedPath()[0] as Element;
    if (origin?.closest?.("button, a, input, select, textarea, [role='button']")) return;
    const sheet = this.sheetElement;
    window.clearTimeout(this.snapHeightTimer);
    sheet.classList.remove("any-overlay-sheet-snapping");
    const { natural, full } = this.measureDetents(sheet);
    const startHeight = sheet.offsetHeight;
    this.drag = {
      id: event.pointerId,
      startY: event.clientY,
      startHeight,
      natural,
      full,
      height: startHeight,
      offset: 0,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
    };
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    sheet.classList.add("any-overlay-sheet-dragging");
  };

  private onDragMove = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    const dt = event.timeStamp - drag.lastTime;
    if (dt > 0) drag.velocity = (event.clientY - drag.lastY) / dt;
    drag.lastY = event.clientY;
    drag.lastTime = event.timeStamp;

    const dy = event.clientY - drag.startY;
    if (drag.full - drag.natural <= 1) {
      // Nothing to grow into: the sheet only slides down.
      drag.offset = Math.max(0, dy);
    } else {
      // The height follows the finger between the two heights; below the
      // content height the sheet slides down (towards dismissing).
      const height = Math.min(drag.full, drag.startHeight - dy);
      drag.height = Math.max(drag.natural, height);
      drag.offset = Math.max(0, drag.natural - height);
      this.sheetElement?.style.setProperty("height", drag.height + "px");
    }
    this.sheetElement?.style.setProperty("--any-sheet-offset", `${drag.offset}px`);
  };

  private onDragEnd = (event: PointerEvent) => {
    const drag = this.drag;
    if (!drag || drag.id !== event.pointerId) return;
    this.drag = undefined;
    this.sheetElement?.classList.remove("any-overlay-sheet-dragging");
    // A pause before lifting the finger is no flick.
    const velocity = event.timeStamp - drag.lastTime > 100 ? 0 : drag.velocity;
    const fromNatural = drag.startHeight <= drag.natural + 1;
    const pushedDown = drag.offset > Math.min(120, drag.natural * 0.3);
    const flickedDown = fromNatural && velocity > 0.5 && drag.offset > 24;
    if (pushedDown || flickedDown) {
      this.dismiss("swipe");
      return;
    }
    if (drag.full - drag.natural <= 1) {
      this.sheetElement?.style.setProperty("--any-sheet-offset", "0px");
      return;
    }
    // A flick decides by its direction; a slow drag moves to the next height
    // in its direction once it went far enough, otherwise it snaps back.
    const threshold = Math.min(64, (drag.full - drag.natural) / 4);
    const grown = drag.height - drag.startHeight;
    const startedExpanded = drag.startHeight > (drag.natural + drag.full) / 2;
    const expand =
      velocity < -0.5
        ? true
        : velocity > 0.5
        ? false
        : grown > threshold
        ? true
        : grown < -threshold
        ? false
        : startedExpanded;
    this.snapSheet(expand, drag.natural, drag.full);
  };

  onAnimationEndCallback(e: AnimationEvent) {
    // console.log('event anim', e);
    if (e.animationName === this.showAnimation) {
      this.aOnShow.emit(e);
    }
    if (e.animationName === this.hideAnimation) {
      this.aOnHide.emit(e);
    }
  }

  onAnimationStartCallback(e: AnimationEvent) {
    if (e.animationName === this.showAnimation) {
      this.aOnShowStart.emit(e);
    }
    if (e.animationName === this.hideAnimation) {
      this.aOnHideStart.emit(e);
    }
  }

  private renderSheet() {
    const ptContext = {
      props: this,
      state: {
        deviceMode: this.resolvedDeviceMode,
        presentation: this.mobilePresentation,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const section = (name: string) =>
      splitPT(getPT("overlay", name, this.pt, ptContext, globalPT));
    const backdropPT = section("backdrop");
    const sheetPT = section("sheet");
    const handlePT = section("sheetHandle");
    const headerPT = section("sheetHeader");
    const contentPT = section("sheetContent");
    const footerPT = section("sheetFooter");
    const fullscreen = this.mobilePresentation === "fullscreen";
    const showClose = this.showClose ?? fullscreen;
    const titleId = `${this.sheetId}-title`;
    const drag = fullscreen
      ? {}
      : {
          onPointerDown: this.onDragStart,
          onPointerMove: this.onDragMove,
          onPointerUp: this.onDragEnd,
          onPointerCancel: this.onDragEnd,
        };

    return (
      <div
        class="any-overlay-sheet-root"
        ref={(el) => (this.sheetRoot = el)}
      >
        <div
          {...backdropPT.attrs}
          part={classNames("backdrop", backdropPT.part)}
          class={classNames("any-overlay-backdrop", backdropPT.class)}
          style={backdropPT.style}
          aria-hidden="true"
          onClick={() => this.dismiss("backdrop")}
        ></div>
        <div
          {...sheetPT.attrs}
          part={classNames("sheet", sheetPT.part)}
          class={classNames(
            "any-overlay-sheet",
            fullscreen && "any-overlay-sheet-fullscreen",
            this.styleClass,
            sheetPT.class
          )}
          style={mergeStyles(this.anyStyle, sheetPT.style)}
          role="dialog"
          aria-modal="true"
          aria-labelledby={this.header ? titleId : undefined}
          tabindex="-1"
          ref={(el) => (this.sheetElement = el)}
        >
          {!fullscreen && (
            <div
              {...handlePT.attrs}
              part={classNames("sheetHandle", handlePT.part)}
              class={classNames("any-overlay-sheet-handle", handlePT.class)}
              style={handlePT.style}
              aria-hidden="true"
              {...drag}
            ></div>
          )}
          {(this.header || fullscreen || showClose) && (
            <div
              {...headerPT.attrs}
              part={classNames("sheetHeader", headerPT.part)}
              class={classNames("any-overlay-sheet-header", headerPT.class)}
              style={headerPT.style}
              {...drag}
            >
              <span class="any-overlay-sheet-title" id={titleId}>
                <slot name="header">{this.header}</slot>
              </span>
              {showClose && (
                <button
                  type="button"
                  class="any-overlay-sheet-close"
                  aria-label={this.closeLabel}
                  onClick={() => this.dismiss("close")}
                >
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
          )}
          <div
            {...contentPT.attrs}
            part={classNames("sheetContent", contentPT.part)}
            class={classNames("any-overlay-sheet-content", contentPT.class)}
            style={contentPT.style}
          >
            <slot></slot>
          </div>
          <div
            {...footerPT.attrs}
            part={classNames("sheetFooter", footerPT.part)}
            class={classNames("any-overlay-sheet-footer", footerPT.class)}
            style={footerPT.style}
            hidden={!this.hasFooter}
          >
            <slot name="footer" onSlotchange={this.onFooterSlotChange}></slot>
          </div>
        </div>
      </div>
    );
  }

  render() {
    const hostClass = classNames(this.isUnstyled && "any-unstyled");
    const modeAttributes = this.deviceModeController.hostAttributes(
      this.resolvedDeviceMode
    );
    if (this.isMobile) {
      return (
        <Host class={hostClass} {...modeAttributes}>
          {this.showSheet && this.renderSheet()}
        </Host>
      );
    }
    return (
      <Host
        class={hostClass}
        {...modeAttributes}
        {...(this.appendTo === "body" ? { popover: "manual" } : {})}
        style={{
          top: this.positionTop + "px",
          left: this.positionLeft + "px",
          minWidth: this.minWidth + "px",
        }}
      >
        {this.showPanel && (
          <div
            class={classNames("any-element any-component any-overlay", this.styleClass)}
            style={this.anyStyle}
            onAnimationEnd={(e) => this.onAnimationEndCallback(e)}
            onAnimationStart={(e) => this.onAnimationStartCallback(e)}
          >
            <slot></slot>
          </div>
        )}
      </Host>
    );
  }
}
