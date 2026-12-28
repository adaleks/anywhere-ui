import { Component, Host, Prop, State, h } from "@stencil/core";
import { VIRTUAL_COLUMNS, fetchPeopleBlock } from "../demo-data";

@Component({
  tag: "data-table-virtual-lazy",
  shadow: false,
  scoped: true,
})
export class DataTableVirtualLazy {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() block: any[] = [];
  @State() total = 50000;
  @State() requests = 0;
  @State() request = "waiting for the first request";
  @State() range = { first: 0, last: 0 };

  public code: any = {
    basic: `<any-data-table lazy virtual-scroll rows="50"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="server-people" lazy virtual-scroll rows="50" total-records="50000"
    scroll-viewport-height="24rem" data-key="id"></any-data-table>
  <p id="lazy-virtual-state">Requested rows 1–50 · 1 request</p>
</div>`,
    javascript: `// A fake server: 50,000 people, sorted and sliced on request.
const firstNames = ["Ada", "Grace", "Linus", "Margaret", "Alan", "Barbara", "Dennis", "Frances", "Ken", "Radia"];
const lastNames = ["Lovelace", "Hopper", "Torvalds", "Hamilton", "Turing", "Liskov", "Ritchie", "Allen", "Thompson", "Perlman"];
const cities = ["Belgrade", "Berlin", "Lisbon", "Oslo", "Toronto", "Austin", "Kyoto"];
const people = Array.from({ length: 50000 }, (_, index) => ({
  id: index + 1,
  name: \`\${firstNames[index % 10]} \${lastNames[Math.floor(index / 10) % 10]}\`,
  city: cities[(index * 7) % cities.length],
  score: (index * 37) % 101,
}));

function fetchBlock({ first, rows, sortField, sortOrder }) {
  return new Promise((resolve) => {
    setTimeout(() => {
      const sorted = sortField
        ? [...people].sort(
            (a, b) => (a[sortField] > b[sortField] ? 1 : a[sortField] < b[sortField] ? -1 : 0) * sortOrder
          )
        : people;
      resolve({ rows: sorted.slice(first, first + rows), total: people.length });
    }, 350);
  });
}

const table = document.querySelector("#server-people");
const state = document.querySelector("#lazy-virtual-state");
table.columns = [
  { field: "id", header: "ID", sortable: true, align: "right", width: "6rem" },
  { field: "name", header: "Name", sortable: true },
  { field: "city", header: "City", sortable: true },
  { field: "score", header: "Score", sortable: true, align: "right" },
];

let requests = 0;
// One block of \`rows\` per request: the table asks for the next missing block
// in view once the previous one has arrived, and shows Skeleton rows meanwhile.
table.addEventListener("aOnLazyLoad", async (event) => {
  const { first, rows } = event.detail;
  requests += 1;
  state.textContent = \`Requested rows \${first + 1}–\${first + rows} · \${requests} requests\`;
  const block = await fetchBlock(event.detail);
  table.totalRecords = block.total;
  table.value = block.rows;
});`,
  };

  private async load(request: any) {
    this.requests += 1;
    this.request = `rows ${(request.first + 1).toLocaleString("en-US")}–${(
      request.first + request.rows
    ).toLocaleString("en-US")}${request.sortField ? ` sorted by ${request.sortField}` : ""}`;
    const { rows, total } = await fetchPeopleBlock(request);
    this.total = total;
    this.block = rows;
  }

  render() {
    const { first, last } = this.range;
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              With <code>lazy</code> and <code>virtualScroll</code> the rows come from the
              server in blocks of <code>rows</code> as they scroll into view.{" "}
              <code>totalRecords</code> sets the scroll height, <code>aOnLazyLoad</code> asks for
              one block at a time (its <code>first</code> and <code>rows</code>), and the
              block you set as <code>value</code> is kept, so scrolling back needs no new
              request. Rows that are not loaded yet show as Skeleton rows; sorting starts over
              at the top.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              lazy
              virtualScroll
              rows={50}
              totalRecords={this.total}
              scrollViewportHeight="24rem"
              dataKey="id"
              columns={VIRTUAL_COLUMNS}
              value={this.block}
              onAOnLazyLoad={(event) => this.load(event.detail)}
              onVirtualRangeChange={(event) => (this.range = event.detail)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Last request: {this.request} · {this.requests}{" "}
              {this.requests === 1 ? "request" : "requests"} · rendering rows{" "}
              {(first + 1).toLocaleString("en-US")}–{last.toLocaleString("en-US")} of{" "}
              {this.total.toLocaleString("en-US")}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-virtual-lazy"></app-code>
        </section>
      </Host>
    );
  }
}
