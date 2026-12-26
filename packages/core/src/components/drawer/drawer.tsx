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
import { directChild } from "../../utils/helpers";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { OverlayController } from "../../utils/overlay";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { OverlayDismissReason } from "../overlay/overlay";
import type { AnyDrawerPassThroughOptions } from "./drawer-pt";
import { containComponentEvents } from "../../utils/events";

/** Sections of the mobile bottom sheet, forwarded to `any-overlay`. */
const SHEET_SECTIONS = [
  "backdrop",
  "sheet",
  "sheetHandle",
  "sheetHeader",
  "sheetContent",
  "sheetFooter",
];

/** A swipe of the mobile panel towards its edge. */
interface DrawerSwipe {
  id: number;
  startX: number;
  startY: number;
  /** Set once the finger moved far enough in the closing axis. */
  active: boolean;
  /** Distance towards the edge (px, never negative). */
  offset: number;
  /** Last sample, for the release velocity (px/ms, + = towards the edge). */
  last: number;
  lastTime: number;
  velocity: number;
}

/**
 * Drawer is a panel displayed from an edge of the screen. In mobile mode
 * (`deviceMode`) a `bottom` drawer opens as the shared bottom sheet (handle,
 * drag to resize, swipe down to close) and a `left`, `right` or `top` drawer
 * fits the screen, respects the safe areas and closes with a swipe towards
 * its edge.
 *
 * @slot header - Custom header content.
 * @slot footer - Custom footer content.
 *
 * @part root - The host element.
 * @part mask - The backdrop.
 * @part panel - The drawer panel.
 * @part header - The header.
 * @part title - The header title.
 * @part closeButton - The close button.
 * @part content - The content area.
 * @part footer - The footer.
 */
@Component({
  tag: "any-drawer",
  styleUrl: "drawer.scss",
  shadow: true,
})
export class AnyDrawer {
  private overlay?: OverlayController;
  private panelElement?: HTMLElement;
  private contentElement?: HTMLElement;
  private isUnstyled = false;
  private swipe?: DrawerSwipe;

  @Element() element: HTMLElement;

  /**
   * Whether the drawer is visible.
   */
  @Prop({ mutable: true }) visible: boolean = false;

  /**
   * Header title. The `header` slot can be used for custom markup.
   */
  @Prop() header: string = null;

  /**
   * Edge of the screen the drawer opens from. In mobile mode a `bottom`
   * drawer opens as a bottom sheet.
   */
  @Prop() position: "left" | "right" | "top" | "bottom" = "right";

  /**
   * Width for left/right drawers or height for top/bottom drawers. In mobile
   * mode a side drawer is at most as wide as the screen and the bottom sheet
   * fits its content.
   */
  @Prop() size: string = "20rem";

  /**
   * Whether the drawer is modal (focus trap and scroll lock). The mobile bottom
   * sheet is always modal.
   */
  @Prop() modal: boolean = true;

  /**
   * Whether the backdrop closes the drawer.
   */
  @Prop() dismissableMask: boolean = true;

  /**
   * Whether Escape closes the drawer.
   */
  @Prop() closeOnEscape: boolean = true;

  /**
   * Whether the header close button is shown. In mobile mode it also allows
   * closing the drawer with a swipe.
   */
  @Prop() closable: boolean = true;

  /**
   * Whether the header is rendered.
   */
  @Prop() showHeader: boolean = true;

  /**
   * Whether the page is locked while the drawer is open.
   */
  @Prop() blockScroll: boolean = true;

  /**
   * Inline style of the drawer panel.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the drawer panel.
   */
  @Prop() styleClass: string = null;

  /**
   * Style class of the backdrop.
   */
  @Prop() maskStyleClass: string = null;

  /**
   * Style class of the content area.
   */
  @Prop() contentStyleClass: string = null;

  /**
   * Style class of the header.
   */
  @Prop() headerStyleClass: string = null;

  /**
   * Accessible label for the drawer.
   */
  @Prop() ariaLabel: string = null;

  /**
   * ID of the element that labels the drawer.
   */
  @Prop() ariaLabelledBy: string = null;

  /**
   * Pass Through options for the drawer sections.
   */
  @Prop() pt?: AnyDrawerPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: in `mobile` a `bottom` drawer opens as a
   * bottom sheet and the other positions fit the screen and close with a swipe
   * towards their edge; `desktop` keeps the edge panel and `auto` follows the
   * viewport and touch input. Inherits the closest ancestor's `deviceMode`,
   * then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** Whether the `footer` slot has content (the `<slot>` keeps `:empty` from matching). */
  @State() hasFooter = false;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  /**
   * Emitted when visibility changes.
   */
  @Event({ eventName: "visibleChange" }) visibleChange: EventEmitter<boolean>;

  /**
   * Emitted after the drawer becomes visible.
   */
  @Event() aOnShow: EventEmitter<void>;

  /**
   * Emitted after the drawer becomes hidden.
   */
  @Event() aOnHide: EventEmitter<void>;

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    this.hasFooter = !!directChild(this.element, '[slot="footer"]');
  }

  private onFooterSlotChange = (event: Event) => {
    const slot = event.target as HTMLSlotElement;
    this.hasFooter = slot.assignedNodes({ flatten: true }).some(
      (node) => node.nodeType === 1 || !!node.textContent?.trim()
    );
  };

  connectedCallback() {
    this.deviceModeController.connect();
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    this.ensureOverlay();
  }

  componentDidRender() {
    this.ensureOverlay();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.overlay?.destroy();
    this.overlay = undefined;
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  /** Whether the drawer is presented by the shared bottom sheet. */
  private get usesSheet() {
    return this.isMobile && this.position === "bottom";
  }

  /** Switches the presentation; an open drawer moves to the new one. */
  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    this.resolvedDeviceMode = mode;
    this.syncPresentation();
  }

  @Watch("position")
  positionChanged() {
    this.syncPresentation();
  }

  /**
   * The bottom sheet replaces the edge panel: drop the panel's controller
   * (scroll lock, focus trap) without emitting a close. The panel's controller
   * is created again once the panel renders.
   */
  private syncPresentation() {
    this.resetSwipe();
    if (!this.usesSheet || !this.overlay) return;
    this.overlay.destroy();
    this.overlay = undefined;
    this.panelElement = undefined;
    this.contentElement = undefined;
  }

  /** Creates the edge panel's controller once the panel is rendered. */
  private ensureOverlay() {
    if (this.overlay || this.usesSheet || !this.panelElement) return;
    this.overlay = new OverlayController({
      panel: this.panelElement,
      portal: false,
      baseZIndex: 1200,
      modal: this.modal,
      focusTrap: this.modal,
      autoFocus: this.modal,
      scrollLock: this.modal && this.blockScroll,
      dismissOnEscape: this.closeOnEscape,
      dismissOnOutsideClick: this.dismissableMask,
      closeDelay: 160,
      onOpen: () => {
        if (!this.visible) {
          this.visible = true;
          this.visibleChange.emit(true);
        }
        this.aOnShow.emit();
      },
      onClose: () => {
        this.resetSwipe();
        if (this.visible) {
          this.visible = false;
          this.visibleChange.emit(false);
        }
        this.aOnHide.emit();
      },
    });
    if (this.visible) {
      this.overlay.open();
      if (this.modal) this.focusFirst();
    }
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("visible")
  visibleChanged(visible: boolean) {
    // In the bottom sheet any-overlay follows `visible`.
    if (!this.overlay) return;
    if (visible) {
      this.resetSwipe();
      this.overlay.open();
      if (this.modal) this.focusFirst();
    } else {
      this.overlay.close();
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

  /** Opens the drawer. */
  @Method()
  async open(): Promise<void> {
    if (!this.visible) {
      this.visible = true;
      this.visibleChange.emit(true);
    }
    this.overlay?.open();
  }

  /** Closes the drawer. */
  @Method()
  async close(): Promise<void> {
    if (this.overlay) this.overlay.close();
    else this.hide();
  }

  /** Toggles the drawer. */
  @Method()
  async toggle(): Promise<void> {
    if (this.overlay) this.overlay.toggle();
    else if (this.visible) this.hide();
    else await this.open();
  }

  /** Closes the bottom sheet (the edge panel closes through its controller). */
  private hide() {
    if (!this.visible) return;
    this.visible = false;
    this.visibleChange.emit(false);
  }

  private closeFromButton = (event: MouseEvent) => {
    event.preventDefault();
    this.overlay?.close();
  };

  /** The sheet asks to close; the drawer's own options decide. */
  private onSheetDismiss = (event: CustomEvent<{ reason: OverlayDismissReason }>) => {
    event.stopPropagation();
    const reason = event.detail?.reason;
    const allowed =
      reason === "backdrop"
        ? this.dismissableMask
        : reason === "escape"
          ? this.closeOnEscape
          : this.closable;
    if (allowed) this.hide();
  };

  /** any-overlay's own events stay inside; the drawer emits its own. */
  private stopOverlayEvent = (event: Event) => event.stopPropagation();

  /** The axis and direction a mobile panel closes in: +1 towards its edge. */
  private get swipeAxis(): { axis: "x" | "y"; sign: 1 | -1 } {
    switch (this.position) {
      case "left":
        return { axis: "x", sign: -1 };
      case "top":
        return { axis: "y", sign: -1 };
      default:
        return { axis: "x", sign: 1 };
    }
  }

  /**
   * A finger on a mobile side drawer may swipe it towards its edge to close it,
   * when `closable` allows it. A top drawer's content scrolls vertically, so
   * it swipes from its header, its footer or the grab strip at its bottom edge.
   */
  private onSwipeStart = (event: PointerEvent) => {
    if (!this.isMobile || this.usesSheet || !this.closable) return;
    if (event.pointerType === "mouse" || !event.isPrimary || this.swipe) return;
    if (
      this.position === "top" &&
      this.contentElement &&
      event.composedPath().includes(this.contentElement)
    ) {
      return;
    }
    this.swipe = {
      id: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      offset: 0,
      last: 0,
      lastTime: event.timeStamp,
      velocity: 0,
    };
  };

  private onSwipeMove = (event: PointerEvent) => {
    const swipe = this.swipe;
    const panel = this.panelElement;
    if (!swipe || swipe.id !== event.pointerId || !panel) return;
    const { axis, sign } = this.swipeAxis;
    const dx = event.clientX - swipe.startX;
    const dy = event.clientY - swipe.startY;
    if (!swipe.active) {
      if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
      // A move along the other axis (scrolling the content) is not a swipe.
      const horizontal = Math.abs(dx) > Math.abs(dy);
      if (horizontal !== (axis === "x")) {
        this.swipe = undefined;
        return;
      }
      swipe.active = true;
      panel.setPointerCapture?.(event.pointerId);
      panel.classList.add("any-drawer-dragging");
    }
    const toward = (axis === "x" ? dx : dy) * sign;
    const dt = event.timeStamp - swipe.lastTime;
    if (dt > 0) swipe.velocity = (toward - swipe.last) / dt;
    swipe.last = toward;
    swipe.lastTime = event.timeStamp;
    swipe.offset = Math.max(0, toward);
    this.translatePanel(swipe.offset);
  };

  private onSwipeEnd = (event: PointerEvent) => {
    const swipe = this.swipe;
    const panel = this.panelElement;
    if (!swipe || swipe.id !== event.pointerId) return;
    this.swipe = undefined;
    if (!swipe.active || !panel) return;
    panel.classList.remove("any-drawer-dragging");
    const extent = this.swipeAxis.axis === "x" ? panel.offsetWidth : panel.offsetHeight;
    const velocity = event.timeStamp - swipe.lastTime > 100 ? 0 : swipe.velocity;
    const pushed = swipe.offset > Math.min(120, extent * 0.3);
    const flicked = velocity > 0.5 && swipe.offset > 24;
    if (event.type !== "pointercancel" && (pushed || flicked)) {
      // Slide out from where the finger left it, then close.
      panel.classList.add("any-drawer-settling");
      this.translatePanel(extent);
      this.overlay?.close();
      return;
    }
    panel.classList.add("any-drawer-settling");
    this.translatePanel(0);
  };

  /** Moves the panel `offset` px towards its edge (0 clears it). */
  private translatePanel(offset: number) {
    const panel = this.panelElement;
    if (!panel) return;
    if (offset <= 0) {
      panel.style.removeProperty("transform");
      return;
    }
    const { axis, sign } = this.swipeAxis;
    const distance = `${offset * sign}px`;
    panel.style.setProperty(
      "transform",
      axis === "x" ? `translateX(${distance})` : `translateY(${distance})`
    );
  }

  /** Drops a swipe in progress and the panel's swipe styles. */
  private resetSwipe() {
    this.swipe = undefined;
    const panel = this.panelElement;
    if (!panel) return;
    panel.classList.remove("any-drawer-dragging", "any-drawer-settling");
    panel.style.removeProperty("transform");
  }

  private onPanelTransitionEnd = (event: TransitionEvent) => {
    if (event.target === this.panelElement && event.propertyName === "transform") {
      this.panelElement.classList.remove("any-drawer-settling");
    }
  };

  private focusFirst() {
    const focus = () => {
      const target =
        this.panelElement?.querySelector<HTMLElement>(
          "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])"
        ) ?? this.panelElement;
      target?.focus();
    };
    window.requestAnimationFrame(focus);
    window.setTimeout(focus, 60);
  }

  private renderSheet(ptContext: any, globalPT: any, rootPT: any) {
    const contentPT = splitPT(
      getPT("drawer", "content", this.pt, ptContext, globalPT)
    );
    const sheetPT = Object.fromEntries(
      SHEET_SECTIONS.map((section) => [
        section,
        getPT("drawer", section, this.pt, ptContext, globalPT),
      ])
    );
    const header = this.showHeader ? this.header ?? undefined : undefined;
    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-drawer-host",
          "any-drawer-host-sheet",
          this.visible && "any-drawer-open",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
      >
        <any-overlay
          visible={this.visible}
          deviceMode="mobile"
          mobilePresentation="sheet"
          header={header}
          showClose={this.showHeader && this.closable}
          unstyled={this.isUnstyled}
          pt={sheetPT}
          onAOnDismiss={this.onSheetDismiss}
          onAOnShowStart={this.stopOverlayEvent}
          onAOnHideStart={this.stopOverlayEvent}
          onAOnShow={(event) => {
            event.stopPropagation();
            this.aOnShow.emit();
          }}
          onAOnHide={(event) => {
            event.stopPropagation();
            this.aOnHide.emit();
          }}
        >
          {this.showHeader && (
            <slot name="header" slot="header">
              {this.header}
            </slot>
          )}
          <div
            {...contentPT.attrs}
            part={classNames("content", contentPT.part)}
            class={classNames(
              "any-drawer-content",
              "any-drawer-sheet-content",
              this.contentStyleClass,
              contentPT.class
            )}
            style={contentPT.style}
          >
            <slot />
          </div>
          <slot name="footer" slot="footer" />
        </any-overlay>
      </Host>
    );
  }

  render() {
    const ptContext = {
      props: this,
      state: {
        visible: this.visible,
        modal: this.modal,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("drawer", "root", this.pt, ptContext, globalPT));
    if (this.usesSheet) return this.renderSheet(ptContext, globalPT, rootPT);
    const maskPT = splitPT(getPT("drawer", "mask", this.pt, ptContext, globalPT));
    const panelPT = splitPT(
      getPT("drawer", "panel", this.pt, ptContext, globalPT)
    );
    const headerPT = splitPT(
      getPT("drawer", "header", this.pt, ptContext, globalPT)
    );
    const titlePT = splitPT(
      getPT("drawer", "title", this.pt, ptContext, globalPT)
    );
    const closeButtonPT = splitPT(
      getPT("drawer", "closeButton", this.pt, ptContext, globalPT)
    );
    const contentPT = splitPT(
      getPT("drawer", "content", this.pt, ptContext, globalPT)
    );
    const footerPT = splitPT(
      getPT("drawer", "footer", this.pt, ptContext, globalPT)
    );

    const horizontal = this.position === "left" || this.position === "right";
    // On a phone an edge panel never grows past the screen.
    const extent = this.isMobile ? `min(100%, ${this.size})` : this.size;
    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-drawer-host",
          this.visible && "any-drawer-open",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
      >
        <div
          {...maskPT.attrs}
          part={classNames("mask", maskPT.part)}
          class={classNames(
            "any-drawer-mask",
            this.modal ? "any-drawer-mask-modal" : "any-drawer-mask-passive",
            this.maskStyleClass,
            maskPT.class
          )}
          style={maskPT.style}
        />
        <div
          {...panelPT.attrs}
          ref={(element) => (this.panelElement = element)}
          part={classNames("panel", panelPT.part)}
          class={classNames(
            "any-drawer",
            `any-drawer-${this.position}`,
            this.styleClass,
            panelPT.class
          )}
          style={mergeStyles(
            horizontal ? { width: extent } : { height: extent },
            this.anyStyle,
            panelPT.style
          )}
          role="dialog"
          aria-modal={this.modal ? "true" : undefined}
          aria-label={this.ariaLabel ?? this.header ?? "Drawer"}
          aria-labelledby={this.ariaLabelledBy}
          onPointerDown={this.onSwipeStart}
          onPointerMove={this.onSwipeMove}
          onPointerUp={this.onSwipeEnd}
          onPointerCancel={this.onSwipeEnd}
          onTransitionEnd={this.onPanelTransitionEnd}
        >
          {this.showHeader && (
            <div
              {...headerPT.attrs}
              part={classNames("header", headerPT.part)}
              class={classNames(
                "any-drawer-header",
                this.headerStyleClass,
                headerPT.class
              )}
              style={headerPT.style}
            >
              <div
                {...titlePT.attrs}
                part={classNames("title", titlePT.part)}
                class={classNames("any-drawer-title", titlePT.class)}
                style={titlePT.style}
              >
                <slot name="header">{this.header}</slot>
              </div>
              {this.closable && (
                <button
                  {...closeButtonPT.attrs}
                  part={classNames("closeButton", closeButtonPT.part)}
                  class={classNames("any-drawer-close", closeButtonPT.class)}
                  style={closeButtonPT.style}
                  type="button"
                  aria-label="Close"
                  onClick={this.closeFromButton}
                >
                  <span aria-hidden="true">×</span>
                </button>
              )}
            </div>
          )}
          <div
            {...contentPT.attrs}
            ref={(element) => (this.contentElement = element)}
            part={classNames("content", contentPT.part)}
            class={classNames(
              "any-drawer-content",
              this.contentStyleClass,
              contentPT.class
            )}
            style={contentPT.style}
          >
            <slot />
          </div>
          <div
            {...footerPT.attrs}
            part={classNames("footer", footerPT.part)}
            class={classNames(
              "any-drawer-footer",
              !this.hasFooter && "any-drawer-footer-empty",
              footerPT.class
            )}
            style={footerPT.style}
          >
            <slot name="footer" onSlotchange={this.onFooterSlotChange} />
          </div>
        </div>
      </Host>
    );
  }
}
