import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "message-mobile",
  styleUrl: "message-mobile.scss",
  shadow: false,
  scoped: true,
})
export class MessageMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() visible = true;

  @State() closes = 0;

  code: any = {
    basic: `<any-message severity="warning" text="Your session ends in 2 minutes." closable device-mode="mobile"></any-message>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <any-message id="session" severity="warning" text="Your session ends in 2 minutes." closable device-mode="mobile"></any-message>
  <any-button id="show-session" label="Show the warning again"></any-button>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Larger text and a touch-sized close button on phones and tablets.
setDeviceMode("auto");

const message = document.getElementById("session");
document.getElementById("show-session").addEventListener("click", () => message.open());
message.addEventListener("aOnClose", (event) => console.log("closed by", event.detail.reason));`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode a message uses larger text and padding, and its close button is
              touch-sized, in light and dark themes. An app can still set{" "}
              <code>--messageFontSize</code> and <code>--messagePadding</code> on the element.
            </p>
          </app-docsectiontext>
          <div class="full-card message-mobile">
            <div class="message-mobile__compare">
              <span class="message-mobile__label">Desktop</span>
              <any-message
                severity="warning"
                text="Your session ends in 2 minutes."
                closable
                deviceMode="desktop"
                visible={this.visible}
                onVisibleChange={(event) => (this.visible = event.detail)}
                onAOnClose={() => this.closes++}
              ></any-message>
              <span class="message-mobile__label">Mobile</span>
              <any-message
                severity="warning"
                text="Your session ends in 2 minutes."
                closable
                deviceMode="mobile"
                visible={this.visible}
                onVisibleChange={(event) => (this.visible = event.detail)}
                onAOnClose={() => this.closes++}
              ></any-message>
            </div>
            <any-button
              label="Show the warning again"
              disabled={this.visible}
              onClick={() => (this.visible = true)}
            ></any-button>
            <p class="message-mobile__state">
              {this.visible ? "Shown" : "Closed"}, closed {this.closes} {this.closes === 1 ? "time" : "times"}
            </p>
          </div>
          <app-code code={this.code} selector="message-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
