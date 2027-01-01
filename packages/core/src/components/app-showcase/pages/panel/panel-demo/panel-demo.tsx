import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "panel-demo",
  shadow: false,
  scoped: true,
})
export class PanelDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** toggleable section */
  @State() collapsed = false;

  /** actions section: the last action */
  @State() action = "No action yet";

  /** controlled section */
  @State() controlledCollapsed = true;
  @State() locked = false;

  private get code(): any {
    switch (this.textId) {
      case "toggleable":
        return {
          basic: `<any-panel header="Filters" toggleable></any-panel>`,
          html: `<div class="full-card panel-demo-center">
  <any-panel id="panel" class="panel-demo-panel" header="Filters" toggleable>
    <p>Show only the orders placed this month, shipped to Serbia, with a total above $50.</p>
  </any-panel>
  <p id="state" class="panel-demo-state">Expanded</p>
</div>`,
          javascript: `const panel = document.getElementById("panel");
const state = document.getElementById("state");

// collapsedChange reports what the user did with the toggle button
panel.addEventListener("collapsedChange", (event) => {
  state.textContent = event.detail ? "Collapsed" : "Expanded";
});`,
        };
      case "actions":
        return {
          basic: `<any-panel header="Report">
  <any-button slot="icons" label="Refresh" style-class="any-button-text"></any-button>
  <p>Content</p>
  <div slot="footer">Updated today</div>
</any-panel>`,
          html: `<div class="full-card panel-demo-center">
  <any-panel class="panel-demo-panel" header="Monthly report" toggleable>
    <any-button slot="icons" id="refresh" label="Refresh" style-class="any-button-text"></any-button>
    <any-button slot="icons" id="export" label="Export" style-class="any-button-text"></any-button>
    <p>Orders grew by 12% and the average basket by $4 compared with last month.</p>
    <span slot="footer" class="panel-demo-muted">Updated today at 9:00</span>
  </any-panel>
  <p id="state" class="panel-demo-state">No action yet</p>
</div>`,
          javascript: `const state = document.getElementById("state");

document.getElementById("refresh").addEventListener("click", () => {
  state.textContent = "Report refreshed";
});
document.getElementById("export").addEventListener("click", () => {
  state.textContent = "Report exported as CSV";
});`,
        };
      case "header":
        return {
          basic: `<any-panel>
  <h3 slot="header">Shipping</h3>
  <p>Content</p>
</any-panel>`,
          html: `<div class="full-card panel-demo-center">
  <any-panel class="panel-demo-panel" toggleable>
    <span slot="header" class="panel-demo-header">
      <h3>Shipping</h3>
      <any-tag value="3 parcels" severity="info"></any-tag>
    </span>
    <ul class="panel-demo-list">
      <li>Belgrade <span>Delivered</span></li>
      <li>Novi Sad <span>In transit</span></li>
      <li>Niš <span>Preparing</span></li>
    </ul>
  </any-panel>
</div>`,
          javascript: `// The header slot takes markup: a heading puts the panel in the page's outline,
// and the toggle button is named by it.
const panel = document.querySelector("any-panel");
const button = panel.shadowRoot.querySelector("[part~=toggleButton]");
console.log(button.getAttribute("aria-labelledby")); // the title's id`,
        };
      case "controlled":
        return {
          basic: `<any-panel header="Advanced options" toggleable collapsed></any-panel>`,
          html: `<div class="full-card panel-demo-center">
  <div class="panel-demo-controls">
    <any-button id="toggle" label="Toggle"></any-button>
    <any-checkbox id="lock" label="Lock the toggle (disabled)"></any-checkbox>
  </div>
  <any-panel id="panel" class="panel-demo-panel" header="Advanced options" toggleable collapsed>
    <p>Retry failed webhooks three times, then notify the owner of the store.</p>
  </any-panel>
  <p id="state" class="panel-demo-state">collapsed: true, disabled: false</p>
</div>`,
          javascript: `const panel = document.getElementById("panel");
const lock = document.getElementById("lock");
const state = document.getElementById("state");
const show = () => {
  state.textContent = \`collapsed: \${panel.collapsed}, disabled: \${panel.disabled}\`;
};

// toggle() does what the button does; it does nothing while the panel is disabled
document.getElementById("toggle").addEventListener("click", () => panel.toggle());
panel.addEventListener("collapsedChange", show);
lock.addEventListener("valueChange", (event) => {
  panel.disabled = event.detail.checked;
  show();
});`,
        };
      default:
        return {
          basic: `<any-panel header="Header">
  <p>Content</p>
</any-panel>`,
          html: `<div class="full-card panel-demo-center">
  <any-panel class="panel-demo-panel" header="About AnywhereUI">
    <p>
      Web components that work in any framework or without one, themed with CSS custom
      properties and styled through Pass Through.
    </p>
  </any-panel>
</div>`,
          javascript: `// header is plain text; the content goes in the default slot.
const panel = document.createElement("any-panel");
panel.header = "About AnywhereUI";
const text = document.createElement("p");
text.textContent = "Web components that work in any framework or without one.";
panel.append(text);
document.querySelector(".panel-demo-center").append(panel);`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "toggleable":
        return (
          <div class="full-card panel-demo-center">
            <any-panel
              class="panel-demo-panel"
              header="Filters"
              toggleable
              collapsed={this.collapsed}
              onCollapsedChange={(event: CustomEvent<boolean>) => (this.collapsed = event.detail)}
            >
              <p>Show only the orders placed this month, shipped to Serbia, with a total above $50.</p>
            </any-panel>
            <p class="panel-demo-state">{this.collapsed ? "Collapsed" : "Expanded"}</p>
          </div>
        );
      case "actions":
        return (
          <div class="full-card panel-demo-center">
            <any-panel class="panel-demo-panel" header="Monthly report" toggleable>
              <any-button
                slot="icons"
                label="Refresh"
                styleClass="any-button-text"
                onClick={() => (this.action = "Report refreshed")}
              ></any-button>
              <any-button
                slot="icons"
                label="Export"
                styleClass="any-button-text"
                onClick={() => (this.action = "Report exported as CSV")}
              ></any-button>
              <p>Orders grew by 12% and the average basket by $4 compared with last month.</p>
              <span slot="footer" class="panel-demo-muted">
                Updated today at 9:00
              </span>
            </any-panel>
            <p class="panel-demo-state">{this.action}</p>
          </div>
        );
      case "header":
        return (
          <div class="full-card panel-demo-center">
            <any-panel class="panel-demo-panel" toggleable>
              <span slot="header" class="panel-demo-header">
                <h3>Shipping</h3>
                <any-tag value="3 parcels" severity="info"></any-tag>
              </span>
              <ul class="panel-demo-list">
                <li>
                  Belgrade <span>Delivered</span>
                </li>
                <li>
                  Novi Sad <span>In transit</span>
                </li>
                <li>
                  Niš <span>Preparing</span>
                </li>
              </ul>
            </any-panel>
          </div>
        );
      case "controlled":
        return (
          <div class="full-card panel-demo-center">
            <div class="panel-demo-controls">
              <any-button
                label="Toggle"
                onClick={() =>
                  (document.querySelector("#panel-controlled") as HTMLAnyPanelElement)?.toggle()
                }
              ></any-button>
              <any-checkbox
                label="Lock the toggle (disabled)"
                checked={this.locked}
                onValueChange={(event: CustomEvent<{ checked: boolean }>) => (this.locked = event.detail.checked)}
              ></any-checkbox>
            </div>
            <any-panel
              id="panel-controlled"
              class="panel-demo-panel"
              header="Advanced options"
              toggleable
              disabled={this.locked}
              collapsed={this.controlledCollapsed}
              onCollapsedChange={(event: CustomEvent<boolean>) => (this.controlledCollapsed = event.detail)}
            >
              <p>Retry failed webhooks three times, then notify the owner of the store.</p>
            </any-panel>
            <p class="panel-demo-state">
              collapsed: {String(this.controlledCollapsed)}, disabled: {String(this.locked)}
            </p>
          </div>
        );
      default:
        return (
          <div class="full-card panel-demo-center">
            <any-panel class="panel-demo-panel" header="About AnywhereUI">
              <p>
                Web components that work in any framework or without one, themed with CSS custom properties and styled
                through Pass Through.
              </p>
            </any-panel>
          </div>
        );
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          {this.renderDemo()}
          <app-code code={this.code} selector="any-panel"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "toggleable":
        return (
          <p>
            <code>toggleable</code> adds a button that collapses and expands the content, with{" "}
            <code>aria-expanded</code> and <code>aria-controls</code>. <code>collapsed</code> is the state and{" "}
            <code>collapsedChange</code> reports what the user did; the height animates, or not with reduced motion.
          </p>
        );
      case "actions":
        return (
          <p>
            The <code>icons</code> slot puts actions in the header, before the toggle button, and the{" "}
            <code>footer</code> slot collapses with the content.
          </p>
        );
      case "header":
        return (
          <p>
            The <code>header</code> slot takes markup and replaces the prop: a heading puts the panel in the page's
            outline, and the toggle button and the content region are named by it.
          </p>
        );
      case "controlled":
        return (
          <p>
            <code>toggle()</code> does what the button does. <code>disabled</code> locks the toggle (the button and{" "}
            <code>toggle()</code>) while the content stays usable; setting <code>collapsed</code> still works.
          </p>
        );
      default:
        return (
          <p>
            A panel is a container with a header. <code>header</code> is the title as plain text and the default slot
            holds the content.
          </p>
        );
    }
  }
}
