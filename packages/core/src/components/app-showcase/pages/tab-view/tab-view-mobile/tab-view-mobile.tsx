import { Component, Host, Prop, State, h } from "@stencil/core";

const TABS = [
  {
    header: "Overview",
    text: "A lightweight rain jacket that packs into its own pocket, with taped seams and a two-way zip.",
  },
  {
    header: "Specifications",
    text: "Weight 240 g, 2.5-layer membrane, 20,000 mm waterproof rating, recycled nylon shell.",
  },
  {
    header: "Reviews",
    text: "4.6 out of 5 from 312 reviews: customers praise the fit and how small it packs.",
  },
  {
    header: "Shipping",
    text: "Free delivery in 2–4 working days; express delivery arrives the next working day.",
  },
  {
    header: "Returns",
    text: "Return it unworn within 30 days for a full refund; the return label is in the box.",
  },
];

@Component({
  tag: "tab-view-mobile",
  styleUrl: "tab-view-mobile.scss",
  shadow: false,
  scoped: true,
})
export class TabViewMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() active = TABS[0].header;

  code: any = {
    basic: `<any-tab-view device-mode="mobile" swipeable></any-tab-view>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <any-tab-view id="product-tabs" device-mode="mobile" swipeable>
    <any-tab-panel header="Overview"><p>A lightweight rain jacket…</p></any-tab-panel>
    <any-tab-panel header="Specifications"><p>Weight 240 g…</p></any-tab-panel>
    <any-tab-panel header="Reviews"><p>4.6 out of 5…</p></any-tab-panel>
    <any-tab-panel header="Shipping"><p>Free delivery…</p></any-tab-panel>
    <any-tab-panel header="Returns"><p>Return it unworn…</p></any-tab-panel>
  </any-tab-view>
  <p>Active tab: <span id="product-tab">Overview</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch-sized, scrolling tabs on phones and tablets, compact tabs elsewhere.
setDeviceMode("auto");

const tabs = document.getElementById("product-tabs");
const output = document.getElementById("product-tab");
const headers = [...tabs.querySelectorAll("any-tab-panel")].map((panel) => panel.header);

// a tap, the keyboard or a sideways swipe on the panels
tabs.addEventListener("aOnTabChange", (event) => {
  output.textContent = headers[event.detail.index];
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the tabs are touch-sized and the tab list scrolls
              sideways: the ends where tabs are cut off fade out, and the active
              tab is always scrolled into view. With <code>swipeable</code> a
              sideways swipe on the panels opens the next or previous tab, while
              vertical scrolling keeps working. Arrow Left/Right, Home and End
              move between tabs from a keyboard.
            </p>
          </app-docsectiontext>
          <div class="full-card tab-view-mobile">
            <div class="tab-view-mobile__card">
              <any-tab-view
                deviceMode="mobile"
                swipeable={true}
                onAOnTabChange={(event) =>
                  (this.active = TABS[event.detail.index]?.header ?? "")
                }
              >
                {TABS.map((tab) => (
                  <any-tab-panel header={tab.header}>
                    <p>{tab.text}</p>
                  </any-tab-panel>
                ))}
              </any-tab-view>
            </div>
            <p class="tab-view-mobile__state">
              Active tab: <strong>{this.active}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="tab-view-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
