import { Component, Host, Prop, State, h } from "@stencil/core";
import { EXPORT_COLUMNS, EXPORT_ROWS } from "../demo-data";

@Component({
  tag: "data-table-export",
  shadow: false,
  scoped: true,
})
export class DataTableExport {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() selection: any[] = [];
  @State() preview = "";
  @State() action = "nothing exported yet";
  private table: HTMLAnyDataTableElement;

  public code: any = {
    basic: `<any-data-table export-filename="employees"></any-data-table>`,
    html: `<div class="full-card">
  <div class="data-table-filter-toolbar">
    <any-button id="export" label="Export CSV" icon="fa-solid:file-csv"></any-button>
    <any-button id="export-selected" label="Export selected" style-class="any-button-secondary any-button-outlined"></any-button>
    <any-button id="print" label="Print" icon="fa-solid:print" style-class="any-button-secondary any-button-outlined"></any-button>
  </div>
  <any-data-table id="employees" export-filename="employees" selection-mode="multiple"
    data-key="id" paginator rows="4"></any-data-table>
  <pre id="csv-preview"></pre>
</div>`,
    javascript: `const formatSalary = (value) =>
  value.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const formatDay = (date) =>
  date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

const table = document.querySelector("#employees");
const preview = document.querySelector("#csv-preview");
table.columns = [
  { field: "id", header: "#", exportHeader: "Employee ID", align: "right", width: "4rem" },
  { field: "name", header: "Name", sortable: true, filter: true },
  { field: "team", header: "Team", sortable: true },
  // The cell shows "$82,000", the file gets 82000.
  { field: "salary", header: "Salary", sortable: true, align: "right", body: (row) => formatSalary(row.salary) },
  // Dates are written as YYYY-MM-DD.
  { field: "start", header: "Start date", sortable: true, body: (row) => formatDay(row.start) },
  {
    field: "remote",
    header: "Remote",
    body: (row) => (row.remote ? "Yes" : "No"),
    exportFormatter: (value) => (value ? "yes" : "no"),
  },
];
table.value = [
  { id: 1, name: "Ada Lovelace", team: "Core, Infra", salary: 82000, start: new Date(2018, 4, 14), remote: true },
  { id: 2, name: "Grace Hopper", team: "Compilers", salary: 91000, start: new Date(2019, 8, 2), remote: false },
  { id: 3, name: "Linus Torvalds", team: "Kernel", salary: 76000, start: new Date(2020, 0, 20), remote: true },
  { id: 4, name: 'Margaret "Maggie" Hamilton', team: "Flight software", salary: 99000, start: new Date(2021, 6, 5), remote: false },
  { id: 5, name: "Alan Turing", team: "Research", salary: 88000, start: new Date(2017, 2, 1), remote: true },
  { id: 6, name: "Barbara Liskov", team: "Core, Languages", salary: 95000, start: new Date(2016, 10, 7), remote: false },
];

// Every filtered and sorted row is exported, not only the current page.
const showPreview = async () => {
  preview.textContent = await table.exportCSV({ download: false });
};
["sortChange", "filterChange", "rowSelectionChange"].forEach((name) =>
  table.addEventListener(name, showPreview)
);
showPreview();

document.querySelector("#export").addEventListener("aOnClick", () => table.exportCSV());
document.querySelector("#export-selected").addEventListener("aOnClick", () =>
  table.exportCSV({ selectionOnly: true, filename: "selected-employees" })
);
// Prints the table alone, with every filtered row.
document.querySelector("#print").addEventListener("aOnClick", () => table.print());`,
  };

  componentDidLoad() {
    this.refreshPreview();
  }

  private async refreshPreview() {
    if (!this.table) return;
    // Wait for the table to apply the change that triggered the refresh.
    await new Promise((resolve) => setTimeout(resolve));
    this.preview = await this.table.exportCSV({ download: false });
  }

  private async exportAll() {
    const csv = await this.table?.exportCSV();
    this.action = `employees.csv, ${Math.max(0, csv.split("\r\n").length - 1)} rows`;
  }

  private async exportSelected() {
    const csv = await this.table?.exportCSV({ selectionOnly: true, filename: "selected-employees" });
    this.action = `selected-employees.csv, ${Math.max(0, csv.split("\r\n").length - 1)} rows`;
  }

  private async printTable() {
    this.action = "print dialog opened";
    await this.table?.print();
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              <code>exportCSV()</code> saves the visible columns in their order and every
              filtered and sorted row (not only the current page); with{" "}
              <code>selectionOnly</code> only the selected rows. A column's{" "}
              <code>exportFormatter</code> writes plain values where <code>body</code> shows
              formatted ones, <code>exportHeader</code> renames it and{" "}
              <code>exportable: false</code> leaves it out. Pass <code>download: false</code> to
              get the text only. <code>print()</code> prints the table on its own with every
              filtered row, without the paginator, toolbar and filter row.
            </p>
          </app-docsectiontext>
          <div class="full-card">
            <div class="data-table-filter-toolbar">
              <any-button
                label="Export CSV"
                icon="fa-solid:file-csv"
                onAOnClick={() => this.exportAll()}
              ></any-button>
              <any-button
                label="Export selected"
                styleClass="any-button-secondary any-button-outlined"
                disabled={!this.selection.length}
                onAOnClick={() => this.exportSelected()}
              ></any-button>
              <any-button
                label="Print"
                icon="fa-solid:print"
                styleClass="any-button-secondary any-button-outlined"
                onAOnClick={() => this.printTable()}
              ></any-button>
            </div>
            <any-data-table
              ref={(element) => (this.table = element)}
              exportFilename="employees"
              selectionMode="multiple"
              dataKey="id"
              paginator
              rows={4}
              columns={EXPORT_COLUMNS}
              value={EXPORT_ROWS}
              selection={this.selection}
              onRowSelectionChange={(event) => {
                this.selection = event.detail.selection;
                this.refreshPreview();
              }}
              onSortChange={() => this.refreshPreview()}
              onFilterChange={() => this.refreshPreview()}
            ></any-data-table>
            <p class="any-data-table-demo-state">
              {this.selection.length} selected · last action: {this.action}
            </p>
            <pre class="data-table-export-preview" aria-label="CSV preview">
              {this.preview}
            </pre>
          </div>
          <app-code code={this.code} selector="data-table-export"></app-code>
        </section>
      </Host>
    );
  }
}
