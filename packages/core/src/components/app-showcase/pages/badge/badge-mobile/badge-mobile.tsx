import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "badge-mobile",
  styleUrl: "badge-mobile.scss",
  shadow: false,
  scoped: true,
})
export class BadgeMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() unread = 3;

  code: any = {
    basic: `<any-badge value="3" device-mode="mobile"></any-badge>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <div class="flex align-items-center gap-3">
    <span>Inbox</span>
    <any-badge id="unread" value="3" device-mode="mobile"></any-badge>
    <span>Orders</span>
    <any-badge value="12" severity="success" device-mode="mobile"></any-badge>
    <span>Updates</span>
    <any-badge value="New messages" dot device-mode="mobile"></any-badge>
  </div>
  <any-button id="add-message" label="New message"></any-button>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Larger, legible badges on phones and tablets, compact ones elsewhere.
setDeviceMode("auto");

const unread = document.getElementById("unread");
let count = 3;

document.getElementById("add-message").addEventListener("click", () => {
  count += 1;
  unread.value = String(count);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the badge size and text come from the mobile
              tokens (<code>--badgeHeight</code>, <code>--badgeMinWidth</code>,{" "}
              <code>--badgeFontSize</code>), so a count stays legible next to
              touch-sized controls; a dot grows with them. An app can set the
              tokens to its own mobile values.
            </p>
          </app-docsectiontext>
          <div class="full-card badge-mobile">
            <div class="badge-mobile__row">
              <span>Inbox</span>
              <any-badge value={String(this.unread)} deviceMode="mobile"></any-badge>
              <span>Orders</span>
              <any-badge value="12" severity="success" deviceMode="mobile"></any-badge>
              <span>Updates</span>
              <any-badge value="New messages" dot={true} deviceMode="mobile"></any-badge>
            </div>
            <div class="badge-mobile__actions">
              <any-button label="New message" onClick={() => (this.unread += 1)}></any-button>
              <any-button
                label="Mark all read"
                styleClass="any-button-outlined"
                disabled={this.unread === 0}
                onClick={() => (this.unread = 0)}
              ></any-button>
            </div>
            <p class="badge-mobile__state">
              Unread messages: <strong>{this.unread}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="badge-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
