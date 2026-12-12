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
    basic: `<any-paginator totalRecords="87" rows="10" showCurrentPageReport></any-paginator>`,
    html: `<any-paginator
  totalRecords="87"
  rows="10"
  showCurrentPageReport
  currentPageReportTemplate="{first}–{last} of {totalRecords}"
></any-paginator>`,
    javascript: `const paginator = document.querySelector("any-paginator");
paginator.showCurrentPageReport = true;
paginator.currentPageReportTemplate = "{first}–{last} of {totalRecords}";`,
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
