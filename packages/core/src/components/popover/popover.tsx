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
import type { OverlayPlacement } from "../../utils/overlay";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { OverlayDismissReason } from "../overlay/overlay";
import type { AnyPopoverPassThroughOptions } from "./popover-pt";
import { containComponentEvents } from "../../utils/events";

let popoverIds = 0;

/** Sections of the mobile bottom sheet, forwarded to `any-overlay`. */
const SHEET_SECTIONS = ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"];

/**
 * Popover displays interactive content anchored to a trigger. In mobile mode
 * (`deviceMode`) it opens in a bottom sheet instead, with a header, a close
 * button and a backdrop; a swipe down, the backdrop and Escape close it.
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
  private loaded = false;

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
   * Whether clicking outside (in mobile mode: tapping the backdrop) closes the
   * popover.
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
   * Accessible label for the popover. In mobile mode it is also the title of
   * the bottom sheet when `header` is not set.
   */
  @Prop() ariaLabel: string = null;

  /**
   * Mobile: title of the bottom sheet, which also names it for assistive
   * technology. Falls back to `ariaLabel`.
   */
  @Prop() header: string = null;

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
   * Desktop or mobile presentation: `mobile` opens the content in a bottom
   * sheet instead of the anchored panel; `desktop` keeps the anchored panel and
   * `auto` follows the viewport and touch input. Inherits the closest
   * ancestor's `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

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
    this.trigger =
      this.target ??
      (this.element.querySelector<HTMLElement>('[slot="trigger"]') ||
        undefined);
    this.bindTrigger();
    this.loaded = true;
    this.ensureOverlay();
  }

  componentDidRender() {
    if (this.loaded) this.ensureOverlay();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
    this.unbindTrigger();
    this.overlay?.destroy();
    this.overlay = undefined;
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  /** Switches the presentation; an open popover moves to the new one. */
  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    if (mode === "mobile") {
      // The sheet replaces the anchored panel: drop its controller without
      // emitting a close.
      this.overlay?.destroy();
      this.overlay = undefined;
      this.panelElement = undefined;
    }
    this.resolvedDeviceMode = mode;
  }

  /** Creates the anchored panel's controller once the panel is rendered. */
  private ensureOverlay() {
    if (this.overlay || this.isMobile || !this.panelElement) return;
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
    if (this.visible) {
      this.overlay.open();
    }
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("visible")
  visibleChanged(visible: boolean) {
    // In mobile mode the sheet follows `visible` through any-overlay.
    if (!this.overlay) {
      this.trigger?.setAttribute("aria-expanded", String(visible));
      return;
    }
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

  /**
   * Opens the popover.
   * @deprecated Use `open()`; this name is removed in 1.0.0.
   */
  @Method()
  async show(): Promise<void> {
    return this.open();
  }

  /** Opens the popover. */
  @Method()
  async open(): Promise<void> {
    if (this.overlay) this.overlay.open();
    else if (this.isMobile) this.setSheetVisible(true);
  }

  /** Closes the popover. */
  @Method()
  async close(): Promise<void> {
    if (this.overlay) this.overlay.close();
    else if (this.isMobile) this.setSheetVisible(false);
  }

  /** Toggles the popover. */
  @Method()
  async toggle(): Promise<void> {
    if (this.overlay) this.overlay.toggle();
    else if (this.isMobile) this.setSheetVisible(!this.visible);
  }

  /** Opens or closes the mobile sheet (the anchored panel uses its controller). */
  private setSheetVisible(visible: boolean) {
    if (visible === this.visible) return;
    this.visible = visible;
    this.visibleChange.emit(visible);
  }

  /** The sheet asks to close; the popover's options decide. */
  private onSheetDismiss = (event: CustomEvent<{ reason: OverlayDismissReason }>) => {
    event.stopPropagation();
    const reason = event.detail?.reason;
    const allowed =
      reason === "backdrop"
        ? this.dismissable
        : reason === "escape"
          ? this.closeOnEscape
          : true;
    if (allowed) this.setSheetVisible(false);
  };

  /** any-overlay's own events stay inside; the popover emits its own. */
  private stopOverlayEvent = (event: Event) => event.stopPropagation();

  private readonly onTriggerClick = (event: MouseEvent) => {
    event.preventDefault();
    this.toggle();
  };

  private readonly onTriggerKeyDown = (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      this.toggle();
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

  private renderSheet(ptContext: any, globalPT: any, contentPT: any) {
    const sheetPT = Object.fromEntries(
      SHEET_SECTIONS.map((section) => [
        section,
        getPT("popover", section, this.pt, ptContext, globalPT),
      ])
    );
    return (
      <any-overlay
        visible={this.visible}
        deviceMode="mobile"
        mobilePresentation="sheet"
        header={this.header ?? this.ariaLabel ?? undefined}
        showClose={true}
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
        <div
          {...contentPT.attrs}
          id={this.popoverId}
          part={classNames("content", contentPT.part)}
          class={classNames(
            "any-popover-content",
            "any-popover-sheet-content",
            this.contentStyleClass,
            contentPT.class
          )}
          style={contentPT.style}
        >
          <slot />
        </div>
      </any-overlay>
    );
  }

  private renderPanel(panelPT: any, contentPT: any) {
    return (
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
    );
  }

  render() {
    const ptContext = {
      props: this,
      state: { visible: this.visible, deviceMode: this.resolvedDeviceMode },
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
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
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
        {this.isMobile
          ? this.renderSheet(ptContext, globalPT, contentPT)
          : this.renderPanel(panelPT, contentPT)}
      </Host>
    );
  }
}
