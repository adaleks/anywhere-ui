import { Component, Host, Prop, State, h } from "@stencil/core";

const MODES = ["desktop", "mobile"] as const;

@Component({
  tag: "input-textarea-mobile",
  styleUrl: "input-textarea-mobile.scss",
  shadow: false,
  scoped: true,
})
export class InputTextareaMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() value = "";

  code: any = {
    basic: `<any-input-textarea rows="3" device-mode="mobile"></any-input-textarea>`,

    html: `<form class="feedback" device-mode="mobile">
  <any-input-textarea
    id="feedback"
    label="Feedback"
    rows="3"
    float-label="true"
    auto-resize="true"
  ></any-input-textarea>
</form>
<p>Characters: <span id="feedback-count">0</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch sizes on phones and tablets, the theme sizes elsewhere.
setDeviceMode("auto");

const feedback = document.getElementById("feedback");
const count = document.getElementById("feedback-count");
feedback.addEventListener("valueChange", (event) => {
  count.textContent = String((event.detail.value ?? "").length);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the textarea uses the touch padding, 16px text
              (no zoom on iOS) and a taller line height for longer text; auto
              resize keeps working. Set <code>deviceMode</code> on the
              textarea, on an ancestor or globally.
            </p>
          </app-docsectiontext>
          <div class="full-card device-compare">
            {MODES.map((mode) => (
              <div class="device-compare__pane" data-mode={mode}>
                <span class="device-compare__caption">
                  {mode === "mobile" ? "Mobile" : "Desktop"}
                </span>
                <div class="device-compare__field">
                  <any-input-textarea
                    deviceMode={mode}
                    label="Feedback"
                    floatLabel={true}
                    rows={3}
                    autoResize={true}
                    value={this.value}
                    onValueChange={(event) => (this.value = event.detail?.value ?? "")}
                  ></any-input-textarea>
                </div>
              </div>
            ))}
            <p class="device-compare__state">
              Characters: <strong>{this.value.length}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="input-textarea-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
