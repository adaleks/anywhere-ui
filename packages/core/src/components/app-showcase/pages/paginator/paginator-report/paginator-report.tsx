import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "paginator-report",
  styleUrl: "paginator-report.scss",
  shadow: false,
  scoped: true,
})
export class PaginatorReport {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() page = 2;

  public code: any = {
    basic: `<any-paginator total-records="87" rows="10" show-current-page-report></any-paginator>`,
    html: `<div class="full-card">
  <any-paginator total-records="87" rows="10" show-current-page-report></any-paginator>
</div>`,
    javascript: `const paginator = document.querySelector("any-paginator");
paginator.totalRecords = 87;
paginator.rows = 10;
paginator.page = 2;
paginator.showCurrentPageReport = true;
paginator.currentPageReportTemplate = "{first}–{last} of {totalRecords}";

paginator.addEventListener("pageChange", (event) => {
  console.log(event.detail);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>The optional page report shows which records are visible and how many records exist in total.</p>
          </app-docsectiontext>
          <div class="full-card paginator-demo">
          <any-paginator
            totalRecords={87}
            rows={10}
            page={this.page}
            showCurrentPageReport
            currentPageReportTemplate="{first}–{last} of {totalRecords}"
            onPageChange={(event) => (this.page = event.detail.page)}
          ></any-paginator>
        </div>
        <app-code code={this.code} selector="paginator-report"></app-code>
              </section>
      </Host>
    );
  }
}
