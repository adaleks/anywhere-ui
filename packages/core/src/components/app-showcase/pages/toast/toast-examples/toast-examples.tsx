import { Component, Host, Prop, h } from "@stencil/core";
import { toast } from "../../../../../utils/toast";
import type { ToastSeverity } from "../../../../../utils/toast";

@Component({
  tag: "toast-examples",
  styleUrl: "toast-examples.scss",
  shadow: false,
  scoped: true,
})
export class ToastExamples {
  @Prop() textId: string = "sticky";

  private show(life: number, severity: ToastSeverity = "info", closable = true) {
    toast.clear();
    toast.show({
      severity,
      summary: "Notification",
      detail: life === 0 ? "Sticky until dismissed." : "Auto-dismiss message.",
      life,
      closable,
    });
  }

  render() {
    const variant = this.textId || "sticky";
    return (
      <Host>
        <section class="py-4">
          {variant === "severity" ? (
            <app-docsectiontext textId={variant} textTitle="Severity">
              <p>
                Four severities share one renderer: success, info, warning and
                error.
              </p>
            </app-docsectiontext>
          ) : variant === "closable" ? (
            <app-docsectiontext textId={variant} textTitle="Closable">
              <p>
                Set <code>closable="false"</code> for messages that should not
                expose a close button.
              </p>
            </app-docsectiontext>
          ) : variant === "life" ? (
            <app-docsectiontext textId={variant} textTitle="Life">
              <p>
                Set <code>life</code> to control auto-dismiss. Use{" "}
                <code>0</code> to keep the message until the close button is
                pressed.
              </p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Sticky">
              <p>
                Sticky messages remain visible until they are dismissed. They are
                useful for errors that require an explicit acknowledgement.
              </p>
            </app-docsectiontext>
          )}
          <div class="full-card toast-example">
            {variant === "severity" ? (
              <div class="toast-actions">
                <any-button label="Success" onClick={() => this.show(3000, "success")}></any-button>
                <any-button label="Info" onClick={() => this.show(3000, "info")}></any-button>
                <any-button label="Warning" onClick={() => this.show(3000, "warning")}></any-button>
                <any-button label="Error" onClick={() => this.show(3000, "error")}></any-button>
              </div>
            ) : variant === "closable" ? (
              <any-button
                label="Show without close"
                onClick={() => this.show(3000, "info", false)}
              ></any-button>
            ) : variant === "life" ? (
              <any-button label="Show for 1s" onClick={() => this.show(1000)}></any-button>
            ) : (
              <any-button label="Show sticky" onClick={() => this.show(0, "warning")}></any-button>
            )}
          </div>
          <app-code
            code={{
              basic: `<any-toast></any-toast>`,
              html: `<any-toast position="bottom-right"></any-toast>`,
              javascript: `import { toast } from "@anywhere-ui/core";

toast.show({
  severity: "success",
  summary: "Saved",
  detail: "Your changes were saved.",
  life: 3000,
});

toast.show({
  severity: "error",
  summary: "Upload failed",
  detail: "Try again in a moment.",
  life: 5000,
});`,
            }}
            selector="toast-examples"
          ></app-code>
        </section>
      </Host>
    );
  }
}
