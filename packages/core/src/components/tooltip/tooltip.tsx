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
import type { AnyTooltipPassThroughOptions } from "./tooltip-pt";

let tooltipIds = 0;

/**
 * Tooltip displays a short description while a trigger is hovered or focused.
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
   * Whether the tooltip is currently visible.
   */
  @State() isVisible: boolean = false;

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
          this.aOnHide.emit();
        },
      });
    }
    this.bindTrigger();
  }

  disconnectedCallback() {
    this.clearTimers();
    this.unbindTrigger();
    this.overlay?.destroy();
  }

  @Watch("position")
  positionChanged(position: "top" | "bottom" | "left" | "right") {
    this.overlay?.setPlacement(position);
  }

  @Watch("disabled")
  disabledChanged(disabled: boolean) {
    if (disabled) this.hideNow();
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

  private readonly onPointerEnter = () => {
    this.show();
  };

  private readonly onPointerLeave = () => {
    this.hide();
  };

  private readonly onFocusIn = () => {
    this.show();
  };

  private readonly onFocusOut = () => {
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
    this.trigger.addEventListener("focusin", this.onFocusIn);
    this.trigger.addEventListener("focusout", this.onFocusOut);
    this.trigger.addEventListener("keydown", this.onKeyDown);
  }

  private unbindTrigger() {
    if (!this.trigger) return;
    this.trigger.removeEventListener("pointerenter", this.onPointerEnter);
    this.trigger.removeEventListener("pointerleave", this.onPointerLeave);
    this.trigger.removeEventListener("focusin", this.onFocusIn);
    this.trigger.removeEventListener("focusout", this.onFocusOut);
    this.trigger.removeEventListener("keydown", this.onKeyDown);
    this.trigger = undefined;
  }

  render() {
    const ptContext = {
      props: this,
      state: { visible: this.isVisible, disabled: this.disabled },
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
