import {
  AttrDeserialize,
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
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import { LongPressController } from "../../utils/long-press";
import type { MenuItem, MenuItemCommandEvent } from "../../utils/menu-model";
import type { AnyContextMenuPassThroughOptions } from "./contextmenu-pt";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";

/** Sections of the mobile action sheet, forwarded to `any-overlay`. */
const SHEET_SECTIONS = ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"];

/**
 * ContextMenu opens a menu at the pointer position, usually on right click.
 * In mobile mode (`deviceMode`) a long press on the trigger (or a right click,
 * or Shift+F10) opens the items in a bottom action sheet, where submenus open
 * in place (drill-down).
 *
 * @slot - The trigger area.
 *
 * @part root - The host element.
 * @part panel - The overlay panel.
 */
@Component({
  tag: "any-contextmenu",
  styleUrl: "contextmenu.scss",
  shadow: true,
})
export class AnyContextMenu {
  private overlay?: OverlayController;
  private panelElement?: HTMLElement;
  /** The menu in the desktop panel. */
  private panelMenu?: HTMLAnyMenuElement;
  /** The menu in the mobile action sheet. */
  private sheetMenu?: HTMLAnyMenuElement;
  private sheetElement?: HTMLElement;
  private trigger?: HTMLElement;
  private isUnstyled = false;
  private loaded = false;

  @Element() element: HTMLElement;

  /**
   * Menu items.
   */
  @Prop() items: MenuItem[] = [];

  /** Reads `items` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("items")
  protected itemsFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /**
   * Optional external trigger. Defaults to the host element.
   */
  @Prop() target: HTMLElement = null;

  /**
   * Disables the context menu.
   */
  @Prop() disabled: boolean = false;

  /**
   * Inline style of the panel.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the panel.
   */
  @Prop() styleClass: string = null;

  /**
   * Mobile: title of the action sheet (and its accessible name).
   */
  @Prop() header: string = "Actions";

  /**
   * Mobile: accessible name of the back item that returns from an opened
   * submenu.
   */
  @Prop() backLabel: string = "Back";

  /**
   * Pass Through options for the context menu sections.
   */
  @Prop() pt?: AnyContextMenuPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` opens the items in a bottom action
   * sheet on a long press (submenus drill down in place); `desktop` opens the
   * menu at the pointer and `auto` follows the viewport and touch input.
   * Inherits the closest ancestor's `deviceMode`, then the global `deviceMode`
   * config.
   */
  @Prop() deviceMode?: DeviceMode;

  /**
   * Emitted when an item is selected.
   */
  @Event() aOnItemSelect: EventEmitter<MenuItemCommandEvent>;

  /**
   * Emitted after the context menu becomes visible.
   */
  @Event() aOnShow: EventEmitter<void>;

  /**
   * Emitted after the context menu becomes hidden.
   */
  @Event() aOnHide: EventEmitter<void>;

  /** Desktop: whether the panel at the pointer is open. */
  @State() visible: boolean = false;

  /** Mobile: whether the action sheet is open. */
  @State() sheetVisible: boolean = false;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  /** Mobile: a finger resting on the trigger opens the action sheet. */
  private readonly longPress = new LongPressController({
    enabled: () => this.isMobile,
    // the host is the default trigger: presses on its own sheet are not for it
    canPress: (event) =>
      !this.disabled && !(this.sheetElement && event.composedPath().includes(this.sheetElement)),
    onLongPress: () => this.openSheet(),
  });

  connectedCallback() {
    this.deviceModeController.connect();
    // a reconnected element binds its trigger again
    if (this.loaded) this.bindTrigger();
  }

  componentWillLoad() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
  }

  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, {
      unstyled: this.isUnstyled,
      styles: this.externalStyles,
    });
    this.loaded = true;
    this.bindTrigger();
  }

  componentDidRender() {
    this.syncOverlay();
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

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    // a menu opened by one presentation's gesture does not carry over
    this.longPress.cancel();
    this.overlay?.close();
    this.sheetVisible = false;
    this.resolvedDeviceMode = mode;
  }

  /** The desktop panel exists only in desktop mode: keep its controller in step. */
  private syncOverlay() {
    const panel = this.isMobile ? undefined : this.panelElement;
    if (this.overlay && this.overlay.element === panel) return;
    this.overlay?.destroy();
    this.overlay = undefined;
    if (!panel) return;
    this.overlay = new OverlayController({
      panel,
      portal: false,
      autoFocus: true,
      focusTrap: false,
      scrollLock: false,
      dismissOnEscape: true,
      dismissOnOutsideClick: true,
      onOpen: () => {
        this.visible = true;
        this.aOnShow.emit();
      },
      onClose: () => {
        this.visible = false;
        this.aOnHide.emit();
      },
    });
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  @Watch("disabled")
  disabledChanged(disabled: boolean) {
    if (!disabled) return;
    this.longPress.cancel();
    this.overlay?.close();
    this.sheetVisible = false;
  }

  @Watch("target")
  targetChanged() {
    if (!this.trigger) return;
    this.unbindTrigger();
    this.bindTrigger();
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
   * Opens the menu at viewport coordinates. In mobile mode it opens the action
   * sheet (the coordinates are not used).
   */
  @Method()
  async openAt(x: number, y: number): Promise<void> {
    if (this.disabled) return;
    if (this.isMobile) {
      this.openSheet();
      return;
    }
    this.overlay?.open();
    window.requestAnimationFrame(() => this.positionAt(x, y));
  }

  /** Closes the context menu. */
  @Method()
  async close(): Promise<void> {
    this.overlay?.close();
    this.sheetVisible = false;
  }

  private openSheet() {
    if (this.disabled) return;
    this.sheetVisible = true;
  }

  private readonly onItemSelect = (event: CustomEvent<MenuItemCommandEvent>) => {
    event.stopPropagation();
    this.aOnItemSelect.emit(event.detail);
    this.close();
  };

  private readonly onContextMenu = (event: MouseEvent) => {
    if (this.disabled) return;
    if (this.panelElement?.contains(event.target as Node)) return;
    if (this.sheetElement && event.composedPath().includes(this.sheetElement)) {
      // a long press inside the open sheet: no browser menu, nothing to open
      event.preventDefault();
      return;
    }
    if (this.isMobile) {
      event.preventDefault();
      // a browser that reports the resting finger itself (Chrome on Android):
      // that press is the long press, and its click is swallowed
      if (!this.longPress.fire()) this.openSheet();
      return;
    }
    event.preventDefault();
    this.openAt(event.clientX, event.clientY);
  };

  private readonly onKeyDown = (event: KeyboardEvent) => {
    if (this.disabled) return;
    if ((event.key === "F10" && event.shiftKey) || event.key === "ContextMenu") {
      const rect = this.trigger?.getBoundingClientRect();
      if (!rect) return;
      event.preventDefault();
      this.openAt(rect.left, rect.bottom);
    }
  };

  /** The sheet asks to close (swipe, backdrop, Escape, close button). */
  private readonly onSheetDismiss = (event: CustomEvent) => {
    event.stopPropagation();
    this.sheetVisible = false;
  };

  /** any-overlay's own start events stay inside the context menu. */
  private readonly stopOverlayEvent = (event: Event) => event.stopPropagation();

  private readonly onSheetShow = (event: Event) => {
    event.stopPropagation();
    this.sheetMenu?.setFocus();
    this.aOnShow.emit();
  };

  private readonly onSheetHide = (event: Event) => {
    event.stopPropagation();
    // the next opening starts at the root items
    this.sheetMenu?.closeSubmenus();
    this.aOnHide.emit();
  };

  private bindTrigger() {
    const trigger = this.target ?? this.element;
    if (this.trigger === trigger) return;
    this.unbindTrigger();
    this.trigger = trigger;
    // the long press listens first, so its contextmenu handling sees the press
    this.longPress.attach(trigger);
    trigger.addEventListener("contextmenu", this.onContextMenu);
    trigger.addEventListener("keydown", this.onKeyDown);
  }

  private unbindTrigger() {
    if (!this.trigger) return;
    this.longPress.detach();
    this.trigger.removeEventListener("contextmenu", this.onContextMenu);
    this.trigger.removeEventListener("keydown", this.onKeyDown);
    this.trigger = undefined;
  }

  private positionAt(x: number, y: number) {
    if (!this.panelElement) return;
    const rect = this.panelElement.getBoundingClientRect();
    const padding = 8;
    const left = Math.max(
      padding,
      Math.min(x, window.innerWidth - rect.width - padding)
    );
    const top = Math.max(
      padding,
      Math.min(y, window.innerHeight - rect.height - padding)
    );
    this.panelElement.style.left = `${left}px`;
    this.panelElement.style.top = `${top}px`;
    this.panelMenu?.setFocus?.();
  }

  private renderMenu(mobile: boolean) {
    return (
      <any-menu
        // separate refs: the menu of the presentation that unmounts reports null
        // after the new one has mounted
        ref={(element) => {
          if (mobile) this.sheetMenu = element;
          else this.panelMenu = element;
        }}
        items={this.items}
        deviceMode={this.resolvedDeviceMode}
        ariaLabel={mobile ? this.header : null}
        backLabel={this.backLabel}
        unstyled={this.isUnstyled}
        onAOnItemSelect={this.onItemSelect}
      />
    );
  }

  private renderSheet(ptContext: any, globalPT: any) {
    const sheetPT = Object.fromEntries(
      SHEET_SECTIONS.map((section) => [
        section,
        getPT("contextmenu", section, this.pt, ptContext, globalPT),
      ])
    );
    return (
      <any-overlay
        ref={(element) => (this.sheetElement = element)}
        visible={this.sheetVisible}
        deviceMode="mobile"
        mobilePresentation="sheet"
        header={this.header}
        showClose={true}
        unstyled={this.isUnstyled}
        pt={sheetPT}
        onAOnDismiss={this.onSheetDismiss}
        onAOnShowStart={this.stopOverlayEvent}
        onAOnHideStart={this.stopOverlayEvent}
        onAOnShow={this.onSheetShow}
        onAOnHide={this.onSheetHide}
      >
        {this.renderMenu(true)}
      </any-overlay>
    );
  }

  render() {
    const ptContext = {
      props: this,
      state: {
        visible: this.isMobile ? this.sheetVisible : this.visible,
        deviceMode: this.resolvedDeviceMode,
      },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const rootPT = splitPT(
      getPT("contextmenu", "root", this.pt, ptContext, globalPT)
    );
    const panelPT = splitPT(
      getPT("contextmenu", "panel", this.pt, ptContext, globalPT)
    );

    return (
      <Host
        {...rootPT.attrs}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part={classNames("root", rootPT.part)}
        class={classNames(
          "any-contextmenu-host",
          this.isUnstyled && "any-unstyled",
          rootPT.class
        )}
      >
        <slot />
        {this.isMobile ? (
          this.renderSheet(ptContext, globalPT)
        ) : (
          <div
            {...panelPT.attrs}
            ref={(element) => (this.panelElement = element)}
            part={classNames("panel", panelPT.part)}
            class={classNames(
              "any-contextmenu-panel",
              this.styleClass,
              panelPT.class
            )}
            style={mergeStyles(this.anyStyle, panelPT.style)}
            hidden={!this.visible}
          >
            {this.renderMenu(false)}
          </div>
        )}
      </Host>
    );
  }
}
