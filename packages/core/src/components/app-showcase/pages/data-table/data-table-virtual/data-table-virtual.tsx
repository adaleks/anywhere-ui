import { Component, Host, Prop, State, h } from "@stencil/core";
import { VIRTUAL_COLUMNS, VIRTUAL_ROWS } from "../demo-data";

@Component({
  tag: "data-table-virtual",
  shadow: false,
  scoped: true,
})
export class DataTableVirtual {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() search = "";
  @State() range = { first: 0, last: 0, total: VIRTUAL_ROWS.length };
  @State() selected = 0;

  public code: any = {
    basic: `<any-data-table virtual-scroll></any-data-table>`,
    html: `<div class="full-card">
  <any-input-text id="people-search" placeholder="Filter 10,000 people…"></any-input-text>
  <any-data-table id="people" virtual-scroll scroll-viewport-height="24rem"
    selection-mode="multiple" data-key="id"></any-data-table>
  <p id="virtual-state">Rendering rows 1–20 of 10,000 · 0 selected</p>
</div>`,
    javascript: `const firstNames = ["Ada", "Grace", "Linus", "Margaret", "Alan", "Barbara", "Dennis", "Frances", "Ken", "Radia"];
const lastNames = ["Lovelace", "Hopper", "Torvalds", "Hamilton", "Turing", "Liskov", "Ritchie", "Allen", "Thompson", "Perlman"];
const cities = ["Belgrade", "Berlin", "Lisbon", "Oslo", "Toronto", "Austin", "Kyoto"];
const people = Array.from({ length: 10000 }, (_, index) => ({
  id: index + 1,
  name: \`\${firstNames[index % 10]} \${lastNames[Math.floor(index / 10) % 10]}\`,
  city: cities[(index * 7) % cities.length],
  score: (index * 37) % 101,
}));

const table = document.querySelector("#people");
const search = document.querySelector("#people-search");
const state = document.querySelector("#virtual-state");
table.columns = [
  { field: "id", header: "ID", sortable: true, align: "right", width: "6rem" },
  { field: "name", header: "Name", sortable: true },
  { field: "city", header: "City", sortable: true },
  { field: "score", header: "Score", sortable: true, align: "right" },
];
table.value = people;

let range = { first: 0, last: 0, total: people.length };
let selected = 0;
const render = () =>
  (state.textContent = \`Rendering rows \${range.first + 1}–\${range.last} of \${range.total.toLocaleString()} · \${selected} selected\`);

// Only the rows in view (and a few around them) are in the DOM.
table.addEventListener("virtualRangeChange", (event) => {
  range = event.detail;
  render();
});
table.addEventListener("rowSelectionChange", (event) => {
  selected = event.detail.selection.length;
  render();
});
search.addEventListener("valueChange", (event) => {
  table.globalFilter = event.detail || "";
});`,
  };

  render() {
    const { first, last, total } = this.range;
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>virtualScroll</code> renders only the rows in view, and a few around them,
              so 10,000 rows scroll smoothly. Every row has the same height (measured from the
              first row, or <code>virtualRowHeight</code>) and keeps its text on one line.
              Sorting, filtering and selection work on all rows; the arrow keys, Page Up/Down
              and Home/End move through rows that are not rendered yet, and screen readers hear
              each row's position through <code>aria-rowindex</code>.{" "}
              <code>virtualRangeChange</code> reports the rendered range.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-input-text
              class="any-data-table-demo-filter"
              value={this.search}
              inputStyle={{ width: "100%" }}
              placeholder="Filter 10,000 people…"
              onValueChange={(event) => (this.search = event.detail || "")}
            ></any-input-text>
            <any-data-table
              virtualScroll
              scrollViewportHeight="24rem"
              selectionMode="multiple"
              dataKey="id"
              columns={VIRTUAL_COLUMNS}
              value={VIRTUAL_ROWS}
              globalFilter={this.search}
              onVirtualRangeChange={(event) => (this.range = event.detail)}
              onRowSelectionChange={(event) => (this.selected = event.detail.selection.length)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Rendering rows {total ? first + 1 : 0}–{last} of {total.toLocaleString("en-US")} ·{" "}
              {this.selected} selected
            </p>
          </div>
          <app-code code={this.code} selector="data-table-virtual"></app-code>
        </section>
      </Host>
    );
  }
}
