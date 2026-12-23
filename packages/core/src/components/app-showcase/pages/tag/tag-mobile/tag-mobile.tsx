import { Component, Host, Prop, State, h } from "@stencil/core";

const STATUSES: { value: string; severity: "info" | "warn" | "success" | "danger"; icon: string }[] = [
  { value: "Ordered", severity: "info", icon: "fa-solid:receipt" },
  { value: "Packing", severity: "warn", icon: "fa-solid:box" },
  { value: "Shipped", severity: "success", icon: "fa-solid:truck" },
  { value: "Returned", severity: "danger", icon: "fa-solid:undo" },
];

@Component({
  tag: "tag-mobile",
  styleUrl: "tag-mobile.scss",
  shadow: false,
  scoped: true,
})
export class TagMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() step = 0;

  code: any = {
    basic: `<any-tag value="Shipped" severity="success" device-mode="mobile"></any-tag>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <p>Order #1042 <any-tag id="order-status" value="Ordered" severity="info" icon="fa-solid:receipt" device-mode="mobile"></any-tag></p>
  <any-button id="next-status" label="Next status"></any-button>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Larger tags on phones and tablets, compact ones elsewhere.
setDeviceMode("auto");

const statuses = [
  { value: "Ordered", severity: "info", icon: "fa-solid:receipt" },
  { value: "Packing", severity: "warn", icon: "fa-solid:box" },
  { value: "Shipped", severity: "success", icon: "fa-solid:truck" },
  { value: "Returned", severity: "danger", icon: "fa-solid:undo" },
];
const tag = document.getElementById("order-status");
let step = 0;

document.getElementById("next-status").addEventListener("click", () => {
  step = (step + 1) % statuses.length;
  Object.assign(tag, statuses[step]);
});`,
  };

  render() {
    const status = STATUSES[this.step];
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode a tag uses larger text and padding, so a status
              stays legible on a phone in light and dark themes. An app can
              still set <code>--tagFontSize</code> and <code>--tagPadding</code>{" "}
              on the element.
            </p>
          </app-docsectiontext>
          <div class="full-card tag-mobile">
            <div class="tag-mobile__compare">
              <span class="tag-mobile__label">Desktop</span>
              <any-tag value={status.value} severity={status.severity} icon={status.icon} deviceMode="desktop"></any-tag>
              <span class="tag-mobile__label">Mobile</span>
              <any-tag value={status.value} severity={status.severity} icon={status.icon} deviceMode="mobile"></any-tag>
            </div>
            <any-button
              label="Next status"
              onClick={() => (this.step = (this.step + 1) % STATUSES.length)}
            ></any-button>
            <p class="tag-mobile__state">
              Order #1042: <strong>{status.value}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="tag-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
