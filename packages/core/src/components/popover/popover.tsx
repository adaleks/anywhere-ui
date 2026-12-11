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
import type { OverlayPlacement } from "../../utils/overlay";
import type { AnyPopoverPassThroughOptions } from "./popover-pt";

let popoverIds = 0;

/**
 * Popover displays interactive content anchored to a trigger.
 *
 * Use a `trigger` slot or the `target` prop. The default slot is the content.
 *
 * @slot trigger - Element that opens the popover.
 * @slot - Popover content.
 *
 * @part root - The host element.
 * @part trigger - The trigger wrapper.
 * @part panel - The popover panel.
 * @part content - The content area.
 */
@Component({
  tag: "any-popover",
  styleUrl: "popover.scss",
  shadow: true,
})
export class AnyPopover {
  private overlay?: OverlayController;
  private panelElement?: HTMLElement;
  private trigger?: HTMLElement;
  private readonly popoverId = `any-popover-${++popoverIds}`;
  private isUnstyled = false;

  @Element() element: HTMLElement;

  /**
   * Whether the popover is visible.
   */
  @Prop({ mutable: true }) visible: boolean = false;

  /**
   * Optional external trigger. Defaults to the element with `slot="trigger"`.
   */
  @Prop() target: HTMLElement = null;

  /**
   * Preferred placement relative to the trigger.
   */
  @Prop() position: OverlayPlacement = "bottom-start";

  /**
   * Whether clicking outside closes the popover.
   */
  @Prop() dismissable: boolean = true;

  /**
   * Whether Escape closes the popover.
   */
  @Prop() closeOnEscape: boolean = true;

  /**
   * Inline style of the popover panel.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the popover panel.
   */
  @Prop() styleClass: string = null;

  /**
   * Style class of the content area.
   */
  @Prop() contentStyleClass: string = null;

  /**
   * Accessible label for the popover.
   */
  @Prop() ariaLabel: string = null;

  /**
   * Pass Through options for the popover sections.
   */
  @Prop() pt?: AnyPopoverPassThroughOptions = null;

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
   * Emitted after the popover becomes visible.
   */
  @Event() aOnShow: EventEmitter<void>;

  /**
   * Emitted after the popover becomes hidden.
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
      (this.element.querySelector<HTMLElement>('[slot="trigger"]') ||
        undefined);
    if (this.panelElement) {
      this.overlay = new OverlayController({
        panel: this.panelElement,
        anchor: this.trigger,
        portal: false,
        placement: this.position,
        offset: 8,
        autoFocus: false,
        focusTrap: false,
        scrollLock: false,
        dismissOnOutsideClick: this.dismissable,
        dismissOnEscape: this.closeOnEscape,
        onOpen: () => {
          if (!this.visible) {
            this.visible = true;
            this.visibleChange.emit(true);
          }
          this.trigger?.setAttribute("aria-expanded", "true");
          this.aOnShow.emit();
        },
        onClose: () => {
          if (this.visible) {
            this.visible = false;
            this.visibleChange.emit(false);
          }
          this.trigger?.setAttribute("aria-expanded", "false");
          this.aOnHide.emit();
        },
      });
    }
    this.bindTrigger();
    if (this.visible) {
      this.overlay?.open();
    }
  }

  disconnectedCallback() {
    this.unbindTrigger();
    this.overlay?.destroy();
  }

  @Watch("visible")
  visibleChanged(visible: boolean) {
    if (!this.overlay) return;
    if (visible) this.overlay.open();
    else this.overlay.close();
  }

  @Watch("position")
  positionChanged(position: OverlayPlacement) {
    this.overlay?.setPlacement(position);
  }

  @Watch("dismissable")
  dismissableChanged(dismissable: boolean) {
    this.overlay?.setDismissOnOutsideClick(dismissable);
  }

  @Watch("closeOnEscape")
  closeOnEscapeChanged(closeOnEscape: boolean) {
    this.overlay?.setDismissOnEscape(closeOnEscape);
  }

  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
  }

  /** Opens the popover. */
  @Method()
  async show(): Promise<void> {
    this.overlay?.open();
  }

  /** Closes the popover. */
  @Method()
  async close(): Promise<void> {
    this.overlay?.close();
  }

  /** Toggles the popover. */
  @Method()
  async toggle(): Promise<void> {
    this.overlay?.toggle();
  }

  private readonly onTriggerClick = (event: MouseEvent) => {
    event.preventDefault();
    this.overlay?.toggle();
  };

  private readonly onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.overlay?.toggle();
    }
  };

  private bindTrigger() {
    if (!this.trigger) return;
    this.trigger.setAttribute("aria-haspopup", "dialog");
    this.trigger.setAttribute("aria-controls", this.popoverId);
    this.trigger.setAttribute("aria-expanded", String(this.visible));
    this.trigger.addEventListener("click", this.onTriggerClick);
    this.trigger.addEventListener("keydown", this.onTriggerKeyDown);
  }

  private unbindTrigger() {
    if (!this.trigger) return;
    this.trigger.removeEventListener("click", this.onTriggerClick);
    this.trigger.removeEventListener("keydown", this.onTriggerKeyDown);
    this.trigger.removeAttribute("aria-haspopup");
    this.trigger.removeAttribute("aria-controls");
    this.trigger.removeAttribute("aria-expanded");
    this.trigger = undefined;
  }

  render() {
    const ptContext = {
      props: this,
      state: { visible: this.visible },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(getPT("popover", "root", this.pt, ptContext, globalPT));
    const triggerPT = splitPT(
      getPT("popover", "trigger", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("popover", "panel", this.pt, ptContext, globalPT)
    );
    const contentPT = splitPT(
      getPT("popover", "content", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-popover-host",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
      >
        <span
          {...triggerPT.attrs}
          part={classNames("trigger", triggerPT.part)}
          class={classNames("any-popover-trigger", triggerPT.class)}
          style={triggerPT.style}
        >
          <slot name="trigger" />
        </span>
        <div
          {...panelPT.attrs}
          ref={(element) => (this.panelElement = element)}
          id={this.popoverId}
          part={classNames("panel", panelPT.part)}
          class={classNames("any-popover", this.styleClass, panelPT.class)}
          style={mergeStyles(this.anyStyle, panelPT.style)}
          hidden={!this.visible}
          role="dialog"
          aria-label={this.ariaLabel ?? "Popover"}
        >
          <div
            {...contentPT.attrs}
            part={classNames("content", contentPT.part)}
            class={classNames(
              "any-popover-content",
              this.contentStyleClass,
              contentPT.class
            )}
            style={contentPT.style}
          >
            <slot />
          </div>
        </div>
      </Host>
    );
  }
}
