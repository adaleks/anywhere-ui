import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "paginator-rows",
  styleUrl: "paginator-rows.scss",
  shadow: false,
  scoped: true,
})
export class PaginatorRows {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() page = 1;
  @State() rows = 5;

  public code: any = {
    basic: `<any-paginator totalRecords="100" rows="5" rowsPerPageOptions={[5, 10, 20]}></any-paginator>`,
    html: `<any-paginator
  totalRecords="100"
  [rows]="rows"
  [rowsPerPageOptions]="[5, 10, 20]"
  (aOnPageChange)="onPageChange($event)"
></any-paginator>`,
    javascript: `const paginator = document.querySelector("any-paginator");
paginator.rowsPerPageOptions = [5, 10, 20];
paginator.addEventListener("pageChange", (event) => {
  console.log(event.detail.rows, event.detail.page);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>The rows-per-page selector changes the page size and resets the paginator to the first page.</p>
          </app-docsectiontext>
          <div class="full-card paginator-demo">
          <any-paginator
            totalRecords={100}
            rows={this.rows}
            rowsPerPageOptions={[5, 10, 20]}
            onPageChange={(event) => {
              this.page = event.detail.page;
              this.rows = event.detail.rows;
            }}
          ></any-paginator>
          <p class="paginator-state">
            {this.rows} rows · page {this.page} of {Math.ceil(100 / this.rows)}
          </p>
        </div>
        <app-code code={this.code} selector="paginator-rows"></app-code>
              </section>
      </Host>
    );
  }
}
