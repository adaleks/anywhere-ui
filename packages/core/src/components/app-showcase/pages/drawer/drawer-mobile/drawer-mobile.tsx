import { Component, Host, Prop, State, h } from "@stencil/core";

type Panel = "menu" | "filters";

const SECTIONS = ["Home", "Orders", "Customers", "Settings"];

const FILTERS = [
  { id: "stock", label: "In stock" },
  { id: "sale", label: "On sale" },
  { id: "shipping", label: "Free shipping" },
];

@Component({
  tag: "drawer-mobile",
  styleUrl: "drawer-mobile.scss",
  shadow: false,
  scoped: true,
})
export class DrawerMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() open: Panel | null = null;

  @State() section = "Home";

  @State() filters: string[] = ["stock"];

  @State() applied = "In stock";

  @State() lastClose = "none";

  code: any = {
    basic: `<any-drawer header="Menu" position="left" device-mode="mobile">Content</any-drawer>`,

    html: `<div class="full-card flex justify-content-center gap-2">
  <any-button id="open-menu" label="Menu" icon="fa-solid:bars"></any-button>
  <any-button id="open-filters" label="Filters" style-class="any-button-outlined"></any-button>
</div>
<any-drawer id="menu" header="Menu" position="left" device-mode="mobile">
  <any-button class="menu-link" label="Home" style-class="any-button-text"></any-button>
  <any-button class="menu-link" label="Orders" style-class="any-button-text"></any-button>
  <any-button class="menu-link" label="Settings" style-class="any-button-text"></any-button>
</any-drawer>
<any-drawer id="filters" header="Filters" position="bottom" device-mode="mobile">
  <any-checkbox class="filter" binary label="In stock" checked></any-checkbox>
  <any-checkbox class="filter" binary label="On sale"></any-checkbox>
  <div slot="footer">
    <any-button id="filters-apply" label="Apply"></any-button>
  </div>
</any-drawer>
<p>Section: <span id="menu-section">Home</span> · Filters: <span id="filters-applied">In stock</span></p>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// The mobile presentation on phones and tablets, the edge panel elsewhere.
setDeviceMode("auto");

const menu = document.getElementById("menu");
const filters = document.getElementById("filters");

document.getElementById("open-menu").addEventListener("click", () => (menu.visible = true));
document.getElementById("open-filters").addEventListener("click", () => (filters.visible = true));

menu.querySelectorAll(".menu-link").forEach((link) => {
  link.addEventListener("click", () => {
    document.getElementById("menu-section").textContent = link.label;
    menu.close();
  });
});

document.getElementById("filters-apply").addEventListener("click", () => {
  const checked = [...filters.querySelectorAll(".filter")].filter((filter) => filter.checked);
  document.getElementById("filters-applied").textContent =
    checked.map((filter) => filter.label).join(", ") || "none";
  filters.close();
});

menu.addEventListener("visibleChange", (event) => {
  if (!event.detail) console.log("menu closed (button, swipe, backdrop or Escape)");
});`,
  };

  private close(panel: Panel) {
    this.lastClose = panel === "menu" ? "side drawer" : "bottom sheet";
    this.open = null;
  }

  private toggleFilter(id: string, checked: boolean) {
    this.filters = checked
      ? [...this.filters.filter((filter) => filter !== id), id]
      : this.filters.filter((filter) => filter !== id);
  }

  private apply() {
    const labels = FILTERS.filter((filter) => this.filters.includes(filter.id)).map(
      (filter) => filter.label
    );
    this.applied = labels.join(", ") || "none";
    this.close("filters");
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode a <code>left</code>, <code>right</code> or{" "}
              <code>top</code> drawer is at most as wide as the screen, keeps
              clear of the notch and the home indicator and closes with a swipe
              towards its edge. A <code>bottom</code> drawer opens as the shared
              bottom sheet: drag its handle to expand it, swipe it down to close
              it, and its footer stays pinned below the content. The close
              button, swipes, the backdrop and Escape follow{" "}
              <code>closable</code>, <code>dismissableMask</code> and{" "}
              <code>closeOnEscape</code>.
            </p>
          </app-docsectiontext>
          <div class="full-card drawer-mobile">
            <div class="drawer-mobile__buttons">
              <any-button
                label="Menu"
                icon="fa-solid:bars"
                onClick={() => (this.open = "menu")}
              ></any-button>
              <any-button
                label="Filters"
                styleClass="any-button-outlined"
                onClick={() => (this.open = "filters")}
              ></any-button>
            </div>
            <any-drawer
              header="Menu"
              position="left"
              deviceMode="mobile"
              visible={this.open === "menu"}
              onVisibleChange={(event) => {
                if (!event.detail && this.open === "menu") this.close("menu");
              }}
            >
              <ul class="drawer-mobile__nav">
                {SECTIONS.map((section) => (
                  <li>
                    <any-button
                      label={section}
                      styleClass={
                        section === this.section ? "any-button-outlined" : "any-button-text"
                      }
                      onClick={() => {
                        this.section = section;
                        this.close("menu");
                      }}
                    ></any-button>
                  </li>
                ))}
              </ul>
            </any-drawer>
            <any-drawer
              header="Filters"
              position="bottom"
              deviceMode="mobile"
              visible={this.open === "filters"}
              onVisibleChange={(event) => {
                if (!event.detail && this.open === "filters") this.close("filters");
              }}
            >
              <div class="drawer-mobile__filters">
                {FILTERS.map((filter) => (
                  <any-checkbox
                    label={filter.label}
                    binary={true}
                    checked={this.filters.includes(filter.id)}
                    onValueChange={(event) =>
                      this.toggleFilter(filter.id, !!event.detail?.checked)
                    }
                  ></any-checkbox>
                ))}
              </div>
              <div slot="footer" class="drawer-mobile__actions">
                <any-button
                  label="Reset"
                  styleClass="any-button-text"
                  onClick={() => (this.filters = [])}
                ></any-button>
                <any-button label="Apply" onClick={() => this.apply()}></any-button>
              </div>
            </any-drawer>
            <p class="drawer-mobile__state">
              Section: <strong>{this.section}</strong> · Filters:{" "}
              <strong>{this.applied}</strong> · Last closed:{" "}
              <strong>{this.lastClose}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="drawer-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
