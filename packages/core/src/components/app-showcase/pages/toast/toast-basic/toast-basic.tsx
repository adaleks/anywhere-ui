import { Component, Host, h } from "@stencil/core";
import { toast } from "../../../../../utils/toast";

@Component({
  tag: "toast-basic",
  styleUrl: "toast-basic.scss",
  shadow: false,
  scoped: true,
})
export class ToastBasic {
  public code: any = {
    basic: `<any-toast></any-toast>`,
    html: `<div class="full-card"><any-toast></any-toast></div>`,
    javascript: `import { toast } from "@anywhere-ui/core";

toast.show({
  severity: "success",
  summary: "Saved",
  detail: "Your changes were saved.",
  life: 3000,
});`,
  };

  private show(
    severity: "success" | "info" | "warning" | "error",
    summary: string
  ) {
    toast.clear();
    toast.show({
      severity,
      summary,
      detail: "This message is rendered by <any-toast>.",
      life: 3000,
    });
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              Toast messages are queued in the shared store and rendered by one
              <code>&lt;any-toast&gt;</code> instance. Messages auto-dismiss and
              can be closed manually.
            </p>
          </app-docsectiontext>
          <div class="full-card toast-actions">
            <any-button
              label="Success"
              onClick={() => this.show("success", "Saved")}
            ></any-button>
            <any-button
              label="Info"
              onClick={() => this.show("info", "Heads up")}
            ></any-button>
            <any-button
              label="Warning"
              onClick={() => this.show("warning", "Check this")}
            ></any-button>
            <any-button
              label="Error"
              onClick={() => this.show("error", "Something failed")}
            ></any-button>
          </div>

          <app-code code={this.code} selector="toast-basic"></app-code>
        </section>
      </Host>
    );
  }
}
