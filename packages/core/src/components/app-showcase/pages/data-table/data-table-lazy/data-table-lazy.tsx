import { Component, Host, Prop, State, h } from "@stencil/core";
import { LAZY_COLUMNS, describeFilters, describeSort, fetchLazyPage } from "../demo-data";

@Component({
  tag: "data-table-lazy",
  shadow: false,
  scoped: true,
})
export class DataTableLazy {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() rows: any[] = [];
  @State() total = 0;
  @State() loading = true;
  @State() request = "waiting for the first request";
  private requestId = 0;

  public code: any = {
    basic: `<any-data-table lazy paginator rows="5"></any-data-table>`,
    html: `<div class="full-card">
  <any-data-table id="customers" lazy paginator rows="5" show-current-page-report
    filter-delay="400"></any-data-table>
  <p id="lazy-state">Request: page 1 · 5 rows · sort none · filters none</p>
</div>`,
    javascript: `// A fake server: 120 customers, filtered, sorted and paged on request.
const roles = ["Engineer", "Designer", "Manager", "Analyst"];
const customers = Array.from({ length: 120 }, (_, index) => ({
  id: index + 1,
  name: \`Customer \${String(index + 1).padStart(3, "0")}\`,
  role: roles[index % roles.length],
  orders: (index * 7) % 50,
}));

const matches = (cell, { value, matchMode }) => {
  if (matchMode === "in") return value.includes(cell);
  if (matchMode === "gte") return cell >= value;
  return String(cell).toLowerCase().includes(String(value).toLowerCase());
};

function fetchPage({ first, rows, sortField, sortOrder, filters }) {
  return new Promise((resolve) => {
    setTimeout(() => {
      let result = customers.filter((row) =>
        Object.entries(filters).every(([field, meta]) => matches(row[field], meta))
      );
      if (sortField) {
        result = [...result].sort(
          (a, b) => (a[sortField] > b[sortField] ? 1 : a[sortField] < b[sortField] ? -1 : 0) * sortOrder
        );
      }
      resolve({ rows: result.slice(first, first + rows), total: result.length });
    }, 450);
  });
}

const table = document.querySelector("#customers");
const state = document.querySelector("#lazy-state");
table.columns = [
  { field: "id", header: "ID", sortable: true, align: "right", width: "5rem" },
  { field: "name", header: "Name", sortable: true, filter: true },
  {
    field: "role",
    header: "Role",
    sortable: true,
    filter: true,
    filterOptions: roles.map((role) => ({ label: role, value: role })),
  },
  {
    field: "orders",
    header: "Orders",
    sortable: true,
    filter: true,
    filterType: "numeric",
    filterMatchMode: "gte",
    filterPlaceholder: "At least",
    align: "right",
  },
];

let latest = 0;
// Emitted after load and on every page, sort or filter change.
table.addEventListener("aOnLazyLoad", async (event) => {
  const request = event.detail;
  const id = ++latest;
  state.textContent = \`Request: page \${request.page} · \${request.rows} rows · sort \${request.sortField ?? "none"} · filters \${JSON.stringify(request.filters)}\`;
  table.loading = true;
  const { rows, total } = await fetchPage(request);
  if (id !== latest) return; // a newer request is on its way
  table.value = rows;
  table.totalRecords = total;
  table.loading = false;
});`,
  };

  private async load(request: any) {
    const id = ++this.requestId;
    this.loading = true;
    this.request = `page ${request.page} · ${request.rows} rows · sort ${describeSort(
      request.multiSortMeta
    )} · filters ${describeFilters(request.filters)}`;
    const { rows, total } = await fetchLazyPage(request);
    // Ignore a response that a newer request has overtaken.
    if (id !== this.requestId) return;
    this.rows = rows;
    this.total = total;
    this.loading = false;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              With <code>lazy</code> the table leaves paging, sorting and filtering to the
              server: <code>value</code> holds only the current page and{" "}
              <code>totalRecords</code> sizes the paginator. The table emits{" "}
              <code>aOnLazyLoad</code> after load and on every page, sort or filter change, and
              typing in the filter row waits <code>filterDelay</code> milliseconds (300 by
              default in lazy mode) before it asks again.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <any-data-table
              lazy
              paginator
              rows={5}
              showCurrentPageReport
              filterDelay={400}
              columns={LAZY_COLUMNS}
              value={this.rows}
              totalRecords={this.total}
              loading={this.loading}
              loadingRows={5}
              onAOnLazyLoad={(event) => this.load(event.detail)}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              Request: {this.request} — {this.loading ? "loading…" : `${this.total} matching rows`}
            </p>
          </div>
          <app-code code={this.code} selector="data-table-lazy"></app-code>
        </section>
      </Host>
    );
  }
}
