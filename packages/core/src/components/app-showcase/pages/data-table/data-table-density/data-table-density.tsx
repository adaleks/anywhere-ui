import { Component, Host, Prop, State, h } from "@stencil/core";
import { DEMO_COLUMNS, DEMO_ROWS } from "../demo-data";

const COLUMNS = DEMO_COLUMNS.map(({ filter, ...column }) => column);

type Density = "compact" | "comfortable" | "spacious";

const DENSITIES: Density[] = ["compact", "comfortable", "spacious"];

@Component({
  tag: "data-table-density",
  shadow: false,
  scoped: true,
})
export class DataTableDensity {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() density: Density = "compact";
  @State() striped = true;

  public code: any = {
    basic: `<any-data-table density="compact" striped-rows></any-data-table>`,
    html: `<div class="full-card">
  <div class="data-table-select-all-toolbar">
    <any-radio-group id="density" name="density" value="compact">
      <div class="data-table-density-options">
        <any-radio-button value="compact" label="Compact"></any-radio-button>
        <any-radio-button value="comfortable" label="Comfortable"></any-radio-button>
        <any-radio-button value="spacious" label="Spacious"></any-radio-button>
      </div>
    </any-radio-group>
    <any-checkbox id="striped" binary checked label="Striped rows"></any-checkbox>
  </div>
  <any-data-table id="people" density="compact" striped-rows></any-data-table>
  <p id="density-state">Density: compact, striped rows: on</p>
</div>`,
    javascript: `const table = document.querySelector("#people");
table.columns = [
  { field: "name", header: "Name", sortable: true },
  { field: "role", header: "Role", sortable: true },
  { field: "status", header: "Status", align: "right" },
];
table.value = [
  { name: "Ada Lovelace", role: "Engineer", status: "Active" },
  { name: "Grace Hopper", role: "Admiral", status: "Active" },
  { name: "Linus Torvalds", role: "Engineer", status: "Away" },
  { name: "Margaret Hamilton", role: "Scientist", status: "Active" },
  { name: "Alan Turing", role: "Scientist", status: "Away" },
  { name: "Katherine Johnson", role: "Scientist", status: "Active" },
];

const state = document.querySelector("#density-state");
const render = () => {
  state.textContent = \`Density: \${table.density}, striped rows: \${table.stripedRows ? "on" : "off"}\`;
};
document.querySelector("#density").addEventListener("valueChange", (event) => {
  table.density = event.detail.value; // "compact" | "comfortable" | "spacious"
  render();
});
document.querySelector("#striped").addEventListener("valueChange", (event) => {
  table.stripedRows = event.detail.checked;
  render();
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>density</code> sets the row height and cell padding: <code>compact</code>{" "}
              for dense data, <code>comfortable</code> (default) or <code>spacious</code>.{" "}
              <code>stripedRows</code> alternates the row background. Both are driven by CSS
              custom properties such as <code>--any-data-table-cell-padding-y</code> and{" "}
              <code>--any-data-table-stripe-bg</code>, so a theme can tune them.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-select-all-toolbar">
              <any-radio-group
                name="data-table-density"
                value={this.density}
                onValueChange={(event) => {
                  if (DENSITIES.includes(event.detail.value)) this.density = event.detail.value;
                }}
              >
                <div class="data-table-density-options">
                  <any-radio-button value="compact" label="Compact"></any-radio-button>
                  <any-radio-button value="comfortable" label="Comfortable"></any-radio-button>
                  <any-radio-button value="spacious" label="Spacious"></any-radio-button>
                </div>
              </any-radio-group>
              <any-checkbox
                binary
                label="Striped rows"
                checked={this.striped}
                onValueChange={(event) => (this.striped = event.detail.checked)}
              ></any-checkbox>
            </div>
            <any-data-table
              columns={COLUMNS}
              value={DEMO_ROWS}
              density={this.density}
              stripedRows={this.striped}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Density: {this.density}, striped rows: {this.striped ? "on" : "off"}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-density"></app-code>
        </section>
      </Host>
    );
  }
}
