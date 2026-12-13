import { Component, Element, Event, EventEmitter, Host, Prop, h } from "@stencil/core";
import { config } from "../../global/config";
import { classNames, getPT, splitPT } from "../../utils/pt";
import { applyShadowStyles } from "../../utils/styles";
import type { AnywhereStyle } from "../../utils/styles";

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
  @Event({ composed: false }) accept: EventEmitter<void>;
  @Event({ composed: false }) reject: EventEmitter<void>;
  @Event({ composed: false }) visibleChange: EventEmitter<boolean>;
  private isUnstyled = false;
  componentWillLoad() { this.isUnstyled = this.unstyled ?? config.getBoolean("unstyled", false); }
  componentDidLoad() { applyShadowStyles(this.element, { unstyled: this.isUnstyled, styles: this.externalStyles }); }
  private section(name: string) {
    return splitPT(getPT("confirm-dialog", name, this.pt, { props: this, instance: this }, config.get("pt", {})));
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
        class={classNames(this.isUnstyled && "any-unstyled", rootPT.class)}
        style={rootPT.style}
      >
        <any-dialog
          {...dialogPT.attrs}
          header={this.header}
          visible={this.visible}
          pt={dialogPT.class || dialogPT.style ? { root: dialogPT } : null}
          onVisibleChange={(event) => { if (!event.detail) this.close(); }}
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
