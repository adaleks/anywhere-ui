import {
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Method,
  Prop,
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
import type { AnyDrawerPassThroughOptions } from "./drawer-pt";

/**
 * Drawer is a panel displayed from an edge of the screen.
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
  private isUnstyled = false;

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
   * Edge of the screen the drawer opens from.
   */
  @Prop() position: "left" | "right" | "top" | "bottom" = "right";

  /**
   * Width for left/right drawers or height for top/bottom drawers.
   */
  @Prop() size: string = "20rem";

  /**
   * Whether the drawer is modal (focus trap and scroll lock).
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
   * Whether the header close button is shown.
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
  }

  componentDidLoad() {
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    if (this.panelElement) {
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
          this.aOnHide.emit();
        },
      });
      if (this.visible) {
        this.overlay.open();
        if (this.modal) this.focusFirst();
      }
    }
  }

  disconnectedCallback() {
    this.overlay?.destroy();
  }

  @Watch("visible")
  visibleChanged(visible: boolean) {
    if (!this.overlay) return;
    if (visible) {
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
    this.overlay?.close();
  }

  /** Toggles the drawer. */
  @Method()
  async toggle(): Promise<void> {
    this.overlay?.toggle();
  }

  private closeFromButton = (event: MouseEvent) => {
    event.preventDefault();
    this.overlay?.close();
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

  render() {
    const ptContext = {
      props: this,
      state: { visible: this.visible, modal: this.modal },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("drawer", "root", this.pt, ptContext, globalPT));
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
    return (
      <Host
        {...rootPT.attrs}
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
            horizontal ? { width: this.size } : { height: this.size },
            this.anyStyle,
            panelPT.style
          )}
          role="dialog"
          aria-modal={this.modal ? "true" : undefined}
          aria-label={this.ariaLabel ?? this.header ?? "Drawer"}
          aria-labelledby={this.ariaLabelledBy}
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
            class={classNames("any-drawer-footer", footerPT.class)}
            style={footerPT.style}
          >
            <slot name="footer" />
          </div>
        </div>
      </Host>
    );
  }
}
