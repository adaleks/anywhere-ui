import { Component, Element, Event, EventEmitter, Host, Prop, State, Watch, h } from "@stencil/core";
import { config } from "../../global/config";
import { DeviceMode, DeviceModeController, ResolvedDeviceMode } from "../../utils/device-mode";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";
import { containComponentEvents, emitRenamed } from "../../utils/events";

/** Sections of the mobile sheet, forwarded to the dialog. */
const SHEET_SECTIONS = ["backdrop", "sheet", "sheetHandle", "sheetHeader", "sheetContent", "sheetFooter"];

/**
 * ConfirmDialog asks the user to confirm or cancel an action in a modal dialog with an accept
 * and a reject button. In mobile mode (`deviceMode`) it opens as a bottom sheet with
 * full-width actions.
 *
 * @part root - Confirm dialog host.
 * @part actions - Footer actions.
 */
@Component({ tag: "any-confirm-dialog", styleUrl: "confirm-dialog.scss", shadow: true })
export class ConfirmDialog {
  @Element() element: HTMLElement;
  /** Shows the confirmation; set back to false when it closes. */
  @Prop({ mutable: true }) visible: boolean = false;
  /** Title of the confirmation. */
  @Prop() header: string = "Confirm";
  /** Question shown to the user. */
  @Prop() message: string = "Are you sure?";
  /** Label of the accept button. */
  @Prop() acceptLabel: string = "Accept";
  /** Label of the reject button. */
  @Prop() rejectLabel: string = "Cancel";
  /** `danger` styles the accept button as a destructive action. */
  @Prop() severity: "primary" | "danger" = "primary";
  /** Style class of the dialog panel. */
  @Prop() styleClass: string = null;
  /** Inline style of the dialog panel. */
  @Prop() anyStyle: any = null;
  /** Removes the component styles so they can be supplied from outside. */
  @Prop() unstyled?: boolean = undefined;
  /** Extra stylesheets applied inside the shadow root. */
  @Prop() externalStyles?: AnywhereStyle[] = null;
  /** Pass Through options of the confirmation sections. */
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
  /** Emitted when the user clicks the accept button. */
  @Event() aOnAccept: EventEmitter<void>;

  /**
   * Deprecated name of `aOnAccept`, emitted with it until 1.0.0.
   * @deprecated Use `aOnAccept`; this name is removed in 1.0.0.
   */
  @Event() accept: EventEmitter<void>;
  /** Emitted when the user clicks the reject button. */
  @Event() aOnReject: EventEmitter<void>;

  /**
   * Deprecated name of `aOnReject`, emitted with it until 1.0.0.
   * @deprecated Use `aOnReject`; this name is removed in 1.0.0.
   */
  @Event() reject: EventEmitter<void>;
  /** Emitted with `false` when the confirmation closes: accept, reject, Escape, the backdrop or a swipe. */
  @Event() visibleChange: EventEmitter<boolean>;
  private isUnstyled = false;
  connectedCallback() { this.deviceModeController.connect(); }
  disconnectedCallback() { this.deviceModeController.disconnect(); }
  @Watch("deviceMode")
  deviceModeChanged() { this.deviceModeController.overrideChanged(); }
  componentWillLoad() { this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false); }
  componentDidLoad() {
    // keep the events of the any-* components rendered here inside this component
    containComponentEvents(this.element.shadowRoot);
    applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles });
  }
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
          styleClass={this.styleClass}
          anyStyle={this.anyStyle}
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
              onClick={() => { emitRenamed(this.aOnReject, this.reject); this.close(); }}
            ></any-button>
            <any-button
              {...acceptPT.attrs}
              label={this.acceptLabel}
              class={this.severity === "danger" ? "any-confirm-danger" : undefined}
              styleClass={this.severity === "danger" ? "any-confirm-danger" : undefined}
              ripple={false}
              pt={acceptPT.class || acceptPT.style ? { root: acceptPT } : null}
              onClick={() => { emitRenamed(this.aOnAccept, this.accept); this.close(); }}
            ></any-button>
          </div>
        </any-dialog>
      </Host>
    );
  }
}
