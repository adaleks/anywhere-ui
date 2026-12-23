import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "progress-bar-mobile",
  styleUrl: "progress-bar-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ProgressBarMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value = 0;

  @State() running = false;

  private timer?: number;

  code: any = {
    basic: `<any-progress-bar value="40" device-mode="mobile"></any-progress-bar>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <any-progress-bar id="upload" label="Uploading photos" value="0" device-mode="mobile" style="width: 18rem"></any-progress-bar>
  <any-button id="start-upload" label="Upload"></any-button>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A thicker track and larger text on phones and tablets.
setDeviceMode("auto");

const upload = document.getElementById("upload");

document.getElementById("start-upload").addEventListener("click", () => {
  upload.value = 0;
  const timer = setInterval(() => {
    upload.value = Math.min(100, upload.value + 10);
    if (upload.value === 100) clearInterval(timer);
  }, 300);
});`,
  };

  disconnectedCallback() {
    window.clearInterval(this.timer);
  }

  private start() {
    window.clearInterval(this.timer);
    this.value = 0;
    this.running = true;
    this.timer = window.setInterval(() => {
      this.value = Math.min(100, this.value + 10);
      if (this.value === 100) {
        window.clearInterval(this.timer);
        this.running = false;
      }
    }, 300);
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the track is thicker and the label and value use
              the larger mobile text, so progress reads at arm's length. The
              indeterminate bar and the stripes stop moving under{" "}
              <code>prefers-reduced-motion</code>.
            </p>
          </app-docsectiontext>
          <div class="full-card progress-bar-mobile">
            <any-progress-bar
              class="progress-bar-mobile__bar"
              label="Uploading photos"
              value={this.value}
              deviceMode="mobile"
            ></any-progress-bar>
            <any-progress-bar
              class="progress-bar-mobile__bar"
              label="Syncing library"
              mode="indeterminate"
              deviceMode="mobile"
            ></any-progress-bar>
            <any-button
              label={this.running ? "Uploading…" : "Upload"}
              disabled={this.running}
              onClick={() => this.start()}
            ></any-button>
            <p class="progress-bar-mobile__state">
              Upload: <strong>{this.value}%</strong>
            </p>
          </div>
          <app-code code={this.code} selector="progress-bar-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
