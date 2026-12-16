import { Component, Host, Prop, State, h } from "@stencil/core";

const SEVERITIES = ["primary", "secondary", "success", "info", "warn", "danger", "contrast"] as const;

const ORDERS = [
  { id: "#1042", customer: "Ada Lovelace", total: "$120.00", status: "Paid" },
  { id: "#1043", customer: "Grace Hopper", total: "$89.50", status: "Pending" },
  { id: "#1044", customer: "Linus Torvalds", total: "$42.00", status: "Refunded" },
  { id: "#1045", customer: "Margaret Hamilton", total: "$310.25", status: "Failed" },
];

const STATUS_SEVERITY: Record<string, (typeof SEVERITIES)[number]> = {
  Paid: "success",
  Pending: "warn",
  Refunded: "info",
  Failed: "danger",
};

@Component({
  tag: "tag-demo",
  shadow: false,
  scoped: true,
})
export class TagDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() statusFilter = "All";

  private columns = [
    { field: "id", header: "Order" },
    { field: "customer", header: "Customer" },
    { field: "total", header: "Total", align: "right" as const },
    {
      field: "status",
      header: "Status",
      body: (row: any) => (
        <any-tag value={row.status} severity={STATUS_SEVERITY[row.status]} rounded></any-tag>
      ),
    },
  ];

  private get code(): any {
    switch (this.textId) {
      case "severity":
        return {
          basic: `<any-tag value="Success" severity="success"></any-tag>`,
          html: `<div class="full-card tag-demo-row">
  <any-tag value="Primary" severity="primary"></any-tag>
  <any-tag value="Secondary" severity="secondary"></any-tag>
  <any-tag value="Success" severity="success"></any-tag>
  <any-tag value="Info" severity="info"></any-tag>
  <any-tag value="Warn" severity="warn"></any-tag>
  <any-tag value="Danger" severity="danger"></any-tag>
  <any-tag value="Contrast" severity="contrast"></any-tag>
</div>`,
          javascript: `const row = document.querySelector(".tag-demo-row");
const severities = ["primary", "secondary", "success", "info", "warn", "danger", "contrast"];
row.replaceChildren(
  ...severities.map((severity) => {
    const tag = document.createElement("any-tag");
    tag.severity = severity;
    tag.value = severity[0].toUpperCase() + severity.slice(1);
    return tag;
  })
);`,
        };
      case "pill":
        return {
          basic: `<any-tag value="Verified" icon="fa-solid:check" rounded></any-tag>`,
          html: `<div class="full-card tag-demo-row">
  <any-tag value="Verified" severity="success" icon="fa-solid:check" rounded></any-tag>
  <any-tag value="Beta" severity="info" icon="fa-solid:flask" rounded></any-tag>
  <any-tag value="Deprecated" severity="warn" icon="fa-solid:exclamation-triangle" rounded></any-tag>
  <any-tag value="Blocked" severity="danger" icon="fa-solid:ban"></any-tag>
</div>`,
          javascript: `const tag = document.createElement("any-tag");
tag.value = "Verified";
tag.severity = "success";
tag.icon = "fa-solid:check"; // any Iconify icon
tag.rounded = true;
document.querySelector(".tag-demo-row").append(tag);`,
        };
      case "template":
        return {
          basic: `<any-tag severity="contrast"><strong>v0.9</strong> released</any-tag>`,
          html: `<div class="full-card tag-demo-row">
  <any-tag severity="contrast"><strong>v0.9</strong>&nbsp;released</any-tag>
  <any-tag severity="success" rounded>
    <span class="tag-demo-dot"></span>&nbsp;Online
  </any-tag>
</div>`,
          javascript: `// Slotted content replaces the value; style it from your own stylesheet.
const tag = document.createElement("any-tag");
tag.severity = "success";
tag.rounded = true;
tag.innerHTML = '<span class="tag-demo-dot"></span>&nbsp;Online';
document.querySelector(".tag-demo-row").append(tag);`,
        };
      case "table":
        return {
          basic: `<any-data-table></any-data-table>`,
          html: `<div class="full-card">
  <any-data-table id="orders" data-key="id"></any-data-table>
</div>`,
          javascript: `const severity = { Paid: "success", Pending: "warn", Refunded: "info", Failed: "danger" };
const table = document.querySelector("#orders");
table.columns = [
  { field: "id", header: "Order" },
  { field: "customer", header: "Customer" },
  { field: "total", header: "Total", align: "right" },
  {
    field: "status",
    header: "Status",
    // A body template can return a DOM node, such as a Tag.
    body: (row) => {
      const tag = document.createElement("any-tag");
      tag.value = row.status;
      tag.severity = severity[row.status];
      tag.rounded = true;
      return tag;
    },
  },
];
table.value = [
  { id: "#1042", customer: "Ada Lovelace", total: "$120.00", status: "Paid" },
  { id: "#1043", customer: "Grace Hopper", total: "$89.50", status: "Pending" },
  { id: "#1044", customer: "Linus Torvalds", total: "$42.00", status: "Refunded" },
  { id: "#1045", customer: "Margaret Hamilton", total: "$310.25", status: "Failed" },
];`,
        };
      default:
        return {
          basic: `<any-tag value="New"></any-tag>`,
          html: `<div class="full-card tag-demo-row">
  <any-tag value="New"></any-tag>
  <any-tag value="Draft" severity="secondary"></any-tag>
</div>`,
          javascript: `const tag = document.querySelector("any-tag");
tag.value = "New";
tag.severity = "primary";`,
        };
    }
  }

  private describe() {
    switch (this.textId) {
      case "severity":
        return (
          <p>
            <code>severity</code> sets the color: <code>primary</code>, <code>secondary</code>,{" "}
            <code>success</code>, <code>info</code>, <code>warn</code>, <code>danger</code> and{" "}
            <code>contrast</code>. Tags use a tinted background with a deeper text color, so every
            severity stays readable in light and dark themes.
          </p>
        );
      case "pill":
        return (
          <p>
            <code>rounded</code> gives the tag pill corners and <code>icon</code> shows any Iconify
            icon before the value.
          </p>
        );
      case "template":
        return (
          <p>
            Content placed inside the tag replaces <code>value</code>, for example a status dot or
            emphasized text.
          </p>
        );
      case "table":
        return (
          <p>
            Tags make statuses scannable in a DataTable: a column <code>body</code> template
            returns an <code>any-tag</code>, as a DOM node in plain JavaScript or as JSX. Filter the
            rows by status below.
          </p>
        );
      default:
        return (
          <p>
            Tag is a small label for a status or a category. Set its text with <code>value</code>;
            the default severity is <code>primary</code>.
          </p>
        );
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "severity":
        return (
          <div class="tag-demo-row">
            {SEVERITIES.map((severity) => (
              <any-tag value={severity[0].toUpperCase() + severity.slice(1)} severity={severity}></any-tag>
            ))}
          </div>
        );
      case "pill":
        return (
          <div class="tag-demo-row">
            <any-tag value="Verified" severity="success" icon="fa-solid:check" rounded></any-tag>
            <any-tag value="Beta" severity="info" icon="fa-solid:flask" rounded></any-tag>
            <any-tag value="Deprecated" severity="warn" icon="fa-solid:exclamation-triangle" rounded></any-tag>
            <any-tag value="Blocked" severity="danger" icon="fa-solid:ban"></any-tag>
          </div>
        );
      case "template":
        return (
          <div class="tag-demo-row">
            <any-tag severity="contrast">
              <strong>v0.9</strong>&nbsp;released
            </any-tag>
            <any-tag severity="success" rounded>
              <span class="tag-demo-dot"></span>&nbsp;Online
            </any-tag>
          </div>
        );
      case "table": {
        const rows =
          this.statusFilter === "All" ? ORDERS : ORDERS.filter((row) => row.status === this.statusFilter);
        return [
          <any-select-button
            class="tag-demo-filter"
            ariaLabel="Status filter"
            allowEmpty={false}
            options={["All", "Paid", "Pending", "Refunded", "Failed"].map((status) => ({ label: status, value: status }))}
            value={this.statusFilter}
            onValueChange={(event) => (this.statusFilter = event.detail.value)}
          ></any-select-button>,
          <any-data-table dataKey="id" columns={this.columns} value={rows}></any-data-table>,
          <p class="select-button-demo-state">
            Showing {rows.length} of {ORDERS.length} orders ({this.statusFilter})
          </p>,
        ];
      }
      default:
        return (
          <div class="tag-demo-row">
            <any-tag value="New"></any-tag>
            <any-tag value="Draft" severity="secondary"></any-tag>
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
          <div class={`full-card tag-demo-stack${this.textId === "table" ? " tag-demo-stack-wide" : ""}`}>
            {this.renderDemo()}
          </div>
          <app-code code={this.code} selector="any-tag"></app-code>
        </section>
      </Host>
    );
  }
}
