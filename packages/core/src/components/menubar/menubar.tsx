import {
  AttrDeserialize,
  Component,
  Element,
  Event,
  EventEmitter,
  Host,
  Prop,
  State,
  Watch,
  h,
} from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import type { AnywhereStyle } from "../../utils/styles";
import {
  DeviceMode,
  DeviceModeController,
  ResolvedDeviceMode,
} from "../../utils/device-mode";
import type { MenuItem, MenuItemCommandEvent } from "../../utils/menu-model";
import type { AnyMenubarPassThroughOptions } from "./menubar-pt";
import { containComponentEvents } from "../../utils/events";
import { parseJsonAttribute } from "../../utils/json-attribute";

/** Sections of the mobile bottom sheet, forwarded to `any-overlay`. */
const SHEET_SECTIONS = ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent"];

/**
 * Menubar is a horizontal menu with nested submenus. In mobile mode
 * (`deviceMode`) it collapses behind a menu button that opens the items in a
 * bottom sheet, where submenus open in place (drill-down).
 *
 * @part root - The host element.
 * @part menuButton - Mobile: the button that opens the menu sheet.
 */
@Component({
  tag: "any-menubar",
  styleUrl: "menubar.scss",
  shadow: true,
})
export class AnyMenubar {
  private menuElement?: HTMLAnyMenuElement;

  @Element() element: HTMLElement;

  /**
   * Menu items. Items can contain nested `items` for submenus.
   */
  @Prop() items: MenuItem[] = [];

  /** Reads `items` from its JSON attribute (server rendering, #339). */
  @AttrDeserialize("items")
  protected itemsFromAttribute(value: string) {
    return parseJsonAttribute(value, []);
  }

  /**
   * Inline style of the menu.
   */
  @Prop() anyStyle: any = null;

  /**
   * Style class of the menu.
   */
  @Prop() styleClass: string = null;

  /**
   * Accessible label for the menubar.
   */
  @Prop() ariaLabel: string = null;

  /**
   * Mobile: title of the menu sheet and accessible name of the menu button.
   * Falls back to `ariaLabel`, then to "Menu".
   */
  @Prop() header: string = null;

  /**
   * Mobile: accessible name of the back item that returns from an opened
   * submenu.
   */
  @Prop() backLabel: string = "Back";

  /**
   * Pass Through options forwarded to the menu sections.
   */
  @Prop() pt?: AnyMenubarPassThroughOptions = null;

  /**
   * Removes the default styles. Falls back to the global `unstyled` config.
   */
  @Prop() unstyled?: boolean = undefined;

  /**
   * External styles adopted into this component's shadow root.
   */
  @Prop() externalStyles?: AnywhereStyle[] = null;

  /**
   * Desktop or mobile presentation: `mobile` collapses the items behind a menu
   * button that opens them in a bottom sheet (submenus drill down in place);
   * `desktop` keeps the horizontal bar and `auto` follows the viewport and touch
   * input. Inherits the closest ancestor's `deviceMode`, then the global
   * `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;

  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";

  /** Mobile: whether the menu sheet is open. */
  @State() sheetVisible = false;

  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => this.applyDeviceMode(mode),
    () => this.element
  );

  /**
   * Emitted when an item is selected.
   */
  @Event() aOnItemSelect: EventEmitter<MenuItemCommandEvent>;

  connectedCallback() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    this.deviceModeController.connect();
  }

  disconnectedCallback() {
    this.deviceModeController.disconnect();
  }

  @Watch("deviceMode")
  deviceModeChanged() {
    this.deviceModeController.overrideChanged();
  }

  private get isMobile() {
    return this.resolvedDeviceMode === "mobile";
  }

  private applyDeviceMode(mode: ResolvedDeviceMode) {
    if (mode === this.resolvedDeviceMode) return;
    // the bar has no sheet: a sheet left open would reappear on the way back
    this.sheetVisible = false;
    this.resolvedDeviceMode = mode;
  }

  private get title() {
    return this.header ?? this.ariaLabel ?? "Menu";
  }

  private readonly onItemSelect = (event: CustomEvent<MenuItemCommandEvent>) => {
    event.stopPropagation();
    this.aOnItemSelect.emit(event.detail);
    if (this.isMobile) this.sheetVisible = false;
  };

  /** The sheet asks to close (swipe, backdrop, Escape, close button). */
  private readonly onSheetDismiss = (event: CustomEvent) => {
    event.stopPropagation();
    this.sheetVisible = false;
  };

  /** any-overlay's own events stay inside the menubar. */
  private readonly stopOverlayEvent = (event: Event) => event.stopPropagation();

  private readonly onSheetShow = (event: Event) => {
    event.stopPropagation();
    this.menuElement?.setFocus();
  };

  private readonly onSheetHide = (event: Event) => {
    event.stopPropagation();
    // A sheet the switch to the bar removed still finishes closing a moment
    // later: by then menuElement is the bar's menu, and its open submenu stays.
    if (!(event.currentTarget as HTMLElement).isConnected) return;
    // the next opening starts at the root items
    this.menuElement?.closeSubmenus();
  };

  private renderMenu(mobile: boolean) {
    return (
      <any-menu
        ref={(element) => (this.menuElement = element)}
        items={this.items}
        orientation={mobile ? "vertical" : "horizontal"}
        deviceMode={this.resolvedDeviceMode}
        anyStyle={this.anyStyle}
        styleClass={this.styleClass}
        ariaLabel={mobile ? this.title : this.ariaLabel}
        backLabel={this.backLabel}
        pt={this.pt}
        unstyled={this.unstyled}
        externalStyles={this.externalStyles}
        onAOnItemSelect={this.onItemSelect}
      />
    );
  }

  private renderMobile(ptContext: any, globalPT: any) {
    const buttonPT = splitPT(
      getPT("menubar", "menuButton", this.pt, ptContext, globalPT)
    );
    const sheetPT = Object.fromEntries(
      SHEET_SECTIONS.map((section) => [
        section,
        getPT("menubar", section, this.pt, ptContext, globalPT),
      ])
    );
    const unstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    return [
      <button
        {...buttonPT.attrs}
        type="button"
        part={classNames("menuButton", buttonPT.part)}
        class={classNames("any-menubar-button", buttonPT.class)}
        style={buttonPT.style}
        aria-label={this.title}
        aria-haspopup="dialog"
        aria-expanded={String(this.sheetVisible)}
        onClick={() => (this.sheetVisible = !this.sheetVisible)}
      >
        <span class="any-menubar-button-icon" aria-hidden="true">
          ☰
        </span>
      </button>,
      <any-overlay
        visible={this.sheetVisible}
        deviceMode="mobile"
        mobilePresentation="sheet"
        header={this.title}
        showClose={true}
        unstyled={unstyled}
        pt={sheetPT}
        onAOnDismiss={this.onSheetDismiss}
        onAOnShowStart={this.stopOverlayEvent}
        onAOnHideStart={this.stopOverlayEvent}
        onAOnShow={this.onSheetShow}
        onAOnHide={this.onSheetHide}
      >
        {this.renderMenu(true)}
      </any-overlay>,
    ];
  }

  render() {
    const ptContext = {
      props: this,
      state: { deviceMode: this.resolvedDeviceMode, visible: this.sheetVisible },
      instance: this,
    };
    const globalPT = config.get("pt", {});
    const unstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    return (
      <Host
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        part="root"
        class={classNames("any-menubar-host", unstyled && "any-unstyled")}
      >
        {this.isMobile
          ? this.renderMobile(ptContext, globalPT)
          : this.renderMenu(false)}
      </Host>
    );
  }
}
