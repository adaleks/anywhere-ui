import { Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";

/** Sections of the mobile sheet, forwarded to the dialog. */
const SHEET_SECTIONS = ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent", "sheetFooter"];

@Component({ tag: "any-confirm-dialog", styleUrl: "confirm-dialog.scss", shadow: true })
export class ConfirmDialog {
  @Element() element: HTMLElement;
  @Prop({ mutable: true }) visible: boolean = false;
  @Prop() header: string = "Confirm";
  @Prop() message: string = "Are you sure?";
  @Prop() acceptLabel: string = "Accept";
  @Prop() rejectLabel: string = "Cancel";
  @Prop() severity: "primary" | "danger" = "primary";
  @Prop() unstyled?: boolean = undefined;
  @Prop() externalStyles?: AnywhereStyle[] = null;
  @Prop() pt?: any = null;
  /**
   * Desktop or mobile presentation: `mobile` opens the confirmation as a bottom
   * sheet with full-width actions, `desktop` as the centered dialog and `auto`
   * follows the viewport and touch input. Inherits the closest ancestor's
   * `deviceMode`, then the global `deviceMode` config.
   */
  @Prop() deviceMode?: DeviceMode;
  @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";
  private readonly deviceModeController = new DeviceModeController(
    () => this.deviceMode,
    (mode) => (this.resolvedDeviceMode = mode),
    () => this.element
  );
  @Event({ composed: false }) accept: EventEmitter<void>;
  @Event({ composed: false }) reject: EventEmitter<void>;
  @Event({ composed: false }) visibleChange: EventEmitter<boolean>;
  private isUnstyled = false;
  connectedCallback() { this.deviceModeController.connect(); }
  disconnectedCallback() { this.deviceModeController.disconnect(); }
  @Watch("deviceMode")
  deviceModeChanged() { this.deviceModeController.overrideChanged(); }
  componentWillLoad() { this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false); }
  componentDidLoad() { applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles }); }
  @Watch("unstyled")
  unstyledChanged() {
    this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }
  private section(name: string) {
    return splitPT(getPT("confirm-dialog", name, this.pt, this.ptContext, config.get("pt", {})));
  }

  private get ptContext() {
    return { props: this, state: { deviceMode: this.resolvedDeviceMode }, instance: this };
  }

  /** PT of the underlying dialog: `dialog` styles its root, the sheet sections its mobile sheet. */
  private dialogPT(dialogPT: ReturnType<typeof splitPT>) {
    const passThrough: Record<string, unknown> = {};
    if (dialogPT.class || dialogPT.style) passThrough.root = dialogPT;
    for (const name of SHEET_SECTIONS) {
      const section = getPT("confirm-dialog", name, this.pt, this.ptContext, config.get("pt", {}));
      if (section) passThrough[name] = section;
    }
    return Object.keys(passThrough).length ? passThrough : null;
  }

  private close() { this.visible = false; this.visibleChange.emit(false); }
  render() {
    const rootPT = this.section("root");
    const dialogPT = this.section("dialog");
    const actionsPT = this.section("actions");
    const acceptPT = this.section("accept");
    const rejectPT = this.section("reject");
    return (
      <Host
        {...rootPT.attrs}
        part={classNames("root", rootPT.part)}
        {...this.deviceModeController.hostAttributes(this.resolvedDeviceMode)}
        class={classNames(this.isUnstyled && "any-unstyled", rootPT.class)}
        style={rootPT.style}
      >
        <any-dialog
          {...dialogPT.attrs}
          header={this.header}
          visible={this.visible}
          deviceMode={this.resolvedDeviceMode}
          unstyled={this.isUnstyled}
          pt={this.dialogPT(dialogPT)}
          onVisibleChange={(event) => {
            // The inner dialog's event is composed: keep it inside, the
            // confirm dialog emits its own visibleChange.
            event.stopPropagation();
            if (!event.detail) this.close();
          }}
        >
          <p>{this.message}</p>
          <div
            {...actionsPT.attrs}
            slot="footer"
            part={classNames("actions", actionsPT.part)}
            class={classNames("any-confirm-actions", actionsPT.class)}
            style={actionsPT.style}
          >
            <any-button
              {...rejectPT.attrs}
              label={this.rejectLabel}
              styleClass="any-button-text"
              ripple={false}
              pt={rejectPT.class || rejectPT.style ? { root: rejectPT } : null}
              onClick={() => { this.reject.emit(); this.close(); }}
            ></any-button>
            <any-button
              {...acceptPT.attrs}
              label={this.acceptLabel}
              class={this.severity === "danger" ? "any-confirm-danger" : undefined}
              styleClass={this.severity === "danger" ? "any-confirm-danger" : undefined}
              ripple={false}
              pt={acceptPT.class || acceptPT.style ? { root: acceptPT } : null}
              onClick={() => { this.accept.emit(); this.close(); }}
            ></any-button>
          </div>
        </any-dialog>
      </Host>
    );
  }
}
