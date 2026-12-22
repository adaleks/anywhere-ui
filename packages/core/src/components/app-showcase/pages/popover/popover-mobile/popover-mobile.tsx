import { Component, Host, Prop, State, h } from "@stencil/core";

const LINK = "https://example.com/reports/q3";

@Component({
  tag: "popover-mobile",
  styleUrl: "popover-mobile.scss",
  shadow: false,
  scoped: true,
})
export class PopoverMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() visible = false;

  @State() status = "closed";

  private popover?: HTMLAnyPopoverElement;

  code: any = {
    basic: `<any-popover header="Share" device-mode="mobile">
  <any-button slot="trigger" label="Share"></any-button>
  Content
</any-popover>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <any-popover id="share" header="Share report" device-mode="mobile">
    <any-button slot="trigger" label="Share" icon="fa-solid:share-nodes"></any-button>
    <any-input-text value="https://example.com/reports/q3" readonly></any-input-text>
    <p>Anyone with the link can view the report.</p>
    <any-button id="share-copy" label="Copy link"></any-button>
  </any-popover>
  <p>Popover: <span id="share-status">closed</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A bottom sheet on phones and tablets, an anchored panel elsewhere.
setDeviceMode("auto");

const popover = document.getElementById("share");
const status = document.getElementById("share-status");

popover.addEventListener("visibleChange", (event) => {
  status.textContent = event.detail ? "open" : "closed";
});

document.getElementById("share-copy").addEventListener("click", async () => {
  await navigator.clipboard?.writeText("https://example.com/reports/q3");
  status.textContent = "link copied";
  popover.close();
});`,
  };

  private async copy() {
    try {
      await navigator.clipboard?.writeText(LINK);
    } catch {
      // the demo frame may not allow the clipboard; the state line still shows it
    }
    this.status = "link copied";
    this.popover?.close();
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the popover content opens in the shared bottom
              sheet instead of a small panel next to the trigger, with{" "}
              <code>header</code> as its title, a close button and a backdrop.
              Drag the handle to expand it; a swipe down, the close button and
              (following <code>dismissable</code> and{" "}
              <code>closeOnEscape</code>) the backdrop and Escape close it. The
              slotted content keeps its own focus order.
            </p>
          </app-docsectiontext>
          <div class="full-card popover-mobile">
            <any-popover
              ref={(element) => (this.popover = element)}
              header="Share report"
              deviceMode="mobile"
              visible={this.visible}
              onVisibleChange={(event) => {
                this.visible = event.detail;
                if (event.detail || this.status !== "link copied") {
                  this.status = event.detail ? "open" : "closed";
                }
              }}
            >
              <any-button
                slot="trigger"
                label="Share"
                icon="fa-solid:share-nodes"
              ></any-button>
              <div class="popover-mobile__share">
                <any-input-text
                  value={LINK}
                  readonly={true}
                  inputStyle={{ width: "100%" }}
                ></any-input-text>
                <p>Anyone with the link can view the report.</p>
                <div class="popover-mobile__actions">
                  <any-button
                    label="Copy link"
                    icon="fa-solid:copy"
                    onClick={() => this.copy()}
                  ></any-button>
                </div>
              </div>
            </any-popover>
            <p class="popover-mobile__state">
              Popover: <strong>{this.status}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="popover-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
