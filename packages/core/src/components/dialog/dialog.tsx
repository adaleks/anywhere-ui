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
import { directChild } from "../../utils/helpers";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { OverlayDismissReason, OverlayMobilePresentation } from "../overlay/overlay";
import type { AnyDialogPassThroughOptions } from "./dialog-pt";
import { containComponentEvents } from "../../utils/events";

/** Sections of the mobile sheet, forwarded to `any-overlay`. */
const SHEET_SECTIONS = [
  "backdrop",
  "sheet",
  "sheetHandle",
  "sheetHeader",
  "sheetContent",
  "sheetFooter",
];

/**
 * Dialog is a modal or non-modal window positioned over the page. In mobile
 * mode (`deviceMode`) it opens as a bottom sheet or full screen
 * (`mobilePresentation`) with the footer pinned below the content.
 *
 * @slot header - Custom header content.
 * @slot footer - Custom footer content.
 *
 * @part root - The host element.
 * @part mask - The backdrop.
 * @part wrapper - The positioning wrapper.
 * @part panel - The dialog panel.
 * @part header - The header.
 * @part title - The header title.
 * @part closeButton - The close button.
 * @part content - The content area.
 * @part footer - The footer.
 */
@Component({
  tag: "any-dialog",
  styleUrl: "dialog.scss",
  shadow: true,
})
export class AnyDialog {
  private overlay?: OverlayController;
  private panelElement?: HTMLElement;
  private isUnstyled = false;

  @Element() element: HTMLElement;

  /**
   * Whether the dialog is visible.
   */
  @Prop({ mutable: true }) visible: boolean = false;

  /**
   * Dialog title. The `header` slot can be used for custom markup.
   */
  @Prop() header: string = null;

  /**
   * Whether the dialog is modal (focus trap and scroll lock).
   */
  @Prop() modal: boolean = true;

  /**
   * Whether the backdrop closes the dialog.
   */
  @Prop() dismissableMask: boolean = true;

  /**
   * Whether Escape closes the dialog.
   */
  @Prop() closeOnEscape: boolean = true;

  /**
   * Whether the header close button is shown.
   */
  @Prop() closable: boolean = true;

  /**
   * Whether the header is rendered.
   */
  @Prop() showHeader: boolean = true;

  /**
   * Whether the page is locked while the dialog is open.
   */
  @Prop() blockScroll: boolean = true;

  /**
   * Width of the dialog, for example `32rem` or `min(90vw, 48rem)`.
   */
  @Prop() width: string = "min(90vw, 32rem)";

  /**
   * Maximum height of the dialog.
   */
  @Prop() height: string = "auto";

  /**
   * Position of the dialog in the viewport.
   */
  @Prop() position: "center" | "top" | "bottom" = "center";

  /**
   * Inline style of the dialog panel.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the dialog panel.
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
   * Accessible label for the dialog.
   */
  @Prop() ariaLabel: string = null;

  /**
   * ID of the element that labels the dialog.
   */
  @Prop() ariaLabelledBy: string = null;

  /**
   * Pass Through options for the dialog sections.
   */
  @Prop() pt?: AnyDialogPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` opens the dialog as a bottom sheet
   * or full screen (`mobilePresentation`), always modal; `desktop` keeps the
   * centered window and `auto` follows the viewport and touch input. Inherits
   * the closest ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Mobile presentation: `sheet` slides up from the bottom and fits its content
   * (swipe down to close when `closable`); `fullscreen` covers the screen, for
   * long forms.
   */
  @Prop() mobilePresentation: OverlayMobilePresentation = "sheet";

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
   * Emitted after the dialog becomes visible.
   */
  @Event() aOnShow: EventEmitter<void>;

  /**
   * Emitted after the dialog becomes hidden.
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

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  /** Switches the presentation; an open dialog moves to the new one. */
  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    if (mode === "mobile") {
      // The window is replaced by the sheet: drop its controller (scroll lock,
      // focus trap) without emitting a close.
      this.overlay?.destroy();
      this.overlay = undefined;
      this.panelElement = undefined;
    }
    this.resolvedDeviceMode = mode;
  }

  /** Creates the desktop window's controller once its panel is rendered. */
  private ensureOverlay() {
    if (this.overlay || this.isMobile || !this.panelElement) return;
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
        if (this.visible) {
          this.visible = false;
          this.visibleChange.emit(false);
        }
        this.resetButtonRipples();
        this.aOnHide.emit();
      },
    });
    if (this.visible) {
      this.overlay.open();
      if (this.modal) this.focusFirst();
    }
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.overlay?.destroy();
    this.overlay = undefined;
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("visible")
  visibleChanged(visible: boolean) {
    // In mobile mode the sheet follows `visible` through any-overlay.
    if (!this.overlay) return;
    if (visible) {
      this.overlay.open();
      if (this.modal) this.focusFirst();
    } else {
      this.overlay.close();
      this.resetButtonRipples();
    }
  }

  private resetButtonRipples() {
    this.element.querySelectorAll("any-button").forEach((button: any) => {
      button.resetRipple?.();
    });
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Opens the dialog. */
  @Method()
  async open(): Promise<void> {
    if (!this.visible) {
      this.visible = true;
      this.visibleChange.emit(true);
    }
    this.overlay?.open();
  }

  /** Closes the dialog. */
  @Method()
  async close(): Promise<void> {
    if (this.overlay) this.overlay.close();
    else this.hide();
  }

  /** Toggles the dialog. */
  @Method()
  async toggle(): Promise<void> {
    if (this.overlay) this.overlay.toggle();
    else if (this.visible) this.hide();
    else await this.open();
  }

  /** Closes the mobile sheet (the desktop window closes through its controller). */
  private hide() {
    if (!this.visible) return;
    this.visible = false;
    this.visibleChange.emit(false);
    this.resetButtonRipples();
  }

  private closeFromButton = (event: MouseEvent) => {
    event.preventDefault();
    this.overlay?.close();
  };

  /** The sheet asks to close; the dialog's own options decide. */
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

  /** any-overlay's own events stay inside; the dialog emits its own. */
  private stopOverlayEvent = (event: Event) => event.stopPropagation();

  private renderSheet(ptContext: any, globalPT: any, rootPT: any) {
    const contentPT = splitPT(
      getPT("dialog", "content", this.pt, ptContext, globalPT)
    );
    const sheetPT = Object.fromEntries(
      SHEET_SECTIONS.map((section) => [
        section,
        getPT("dialog", section, this.pt, ptContext, globalPT),
      ])
    );
    const header = this.showHeader ? this.header ?? undefined : undefined;
    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-dialog-host",
          this.visible && "any-dialog-open",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
      >
        <any-overlay
          visible={this.visible}
          deviceMode="mobile"
          mobilePresentation={this.mobilePresentation}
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
              "any-dialog-content",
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
    const rootPT = splitPT(getPT("dialog", "root", this.pt, ptContext, globalPT));
    if (this.isMobile) return this.renderSheet(ptContext, globalPT, rootPT);
    const maskPT = splitPT(getPT("dialog", "mask", this.pt, ptContext, globalPT));
    const wrapperPT = splitPT(
      getPT("dialog", "wrapper", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("dialog", "panel", this.pt, ptContext, globalPT)
    );
    const headerPT = splitPT(
      getPT("dialog", "header", this.pt, ptContext, globalPT)
    );
    const titlePT = splitPT(
      getPT("dialog", "title", this.pt, ptContext, globalPT)
    );
    const closeButtonPT = splitPT(
      getPT("dialog", "closeButton", this.pt, ptContext, globalPT)
    );
    const contentPT = splitPT(
      getPT("dialog", "content", this.pt, ptContext, globalPT)
    );
    const footerPT = splitPT(
      getPT("dialog", "footer", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-dialog-host",
          this.visible && "any-dialog-open",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
      >
        <div
          {...maskPT.attrs}
          part={classNames("mask", maskPT.part)}
          class={classNames(
            "any-dialog-mask",
            this.modal ? "any-dialog-mask-modal" : "any-dialog-mask-passive",
            this.maskStyleClass,
            maskPT.class
          )}
          style={maskPT.style}
        />
        <div
          {...wrapperPT.attrs}
          part={classNames("wrapper", wrapperPT.part)}
          class={classNames("any-dialog-wrapper", wrapperPT.class)}
          style={wrapperPT.style}
        >
          <div
            {...panelPT.attrs}
            ref={(element) => (this.panelElement = element)}
            part={classNames("panel", panelPT.part)}
            class={classNames(
              "any-dialog",
              `any-dialog-${this.position}`,
              this.styleClass,
              panelPT.class
            )}
            style={mergeStyles(
              {
                width: this.width,
                ...(this.height && this.height !== "auto"
                  ? { maxHeight: this.height }
                  : {}),
              },
              this.anyStyle,
              panelPT.style
            )}
            role="dialog"
            aria-modal={this.modal ? "true" : undefined}
            aria-label={this.ariaLabel ?? this.header ?? "Dialog"}
            aria-labelledby={this.ariaLabelledBy}
          >
            {this.showHeader && (
              <div
                {...headerPT.attrs}
                part={classNames("header", headerPT.part)}
                class={classNames(
                  "any-dialog-header",
                  this.headerStyleClass,
                  headerPT.class
                )}
                style={headerPT.style}
              >
                <div
                  {...titlePT.attrs}
                  part={classNames("title", titlePT.part)}
                  class={classNames("any-dialog-title", titlePT.class)}
                  style={titlePT.style}
                >
                  <slot name="header">{this.header}</slot>
                </div>
                {this.closable && (
                  <button
                    {...closeButtonPT.attrs}
                    part={classNames("closeButton", closeButtonPT.part)}
                    class={classNames(
                      "any-dialog-close",
                      closeButtonPT.class
                    )}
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
              part={classNames("content", contentPT.part)}
              class={classNames(
                "any-dialog-content",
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
                "any-dialog-footer",
                !this.hasFooter && "any-dialog-footer-empty",
                footerPT.class
              )}
              style={footerPT.style}
            >
              <slot name="footer" onSlotchange={this.onFooterSlotChange} />
            </div>
          </div>
        </div>
      </Host>
    );
  }
}
