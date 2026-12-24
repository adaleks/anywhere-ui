import { Component, Host, Prop, State, h } from "@stencil/core";
import type { PaginatorPageChangeEvent } from "../../../../paginator/paginator";

@Component({
  tag: "paginator-mobile",
  styleUrl: "paginator-mobile.scss",
  shadow: false,
  scoped: true,
})
export class PaginatorMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() page = 1;

  @State() rows = 10;

  code: any = {
    basic: `<any-paginator device-mode="mobile" total-records="120"></any-paginator>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <div class="paginator-phone">
    <any-paginator
      id="orders-pages"
      device-mode="mobile"
      total-records="120"
      rows="10"
      show-current-page-report
    ></any-paginator>
  </div>
  <p>Showing page <span id="orders-page">1</span>, <span id="orders-rows">10</span> rows per page</p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// The compact bar on phones, the page links elsewhere.
setDeviceMode("auto");

const paginator = document.getElementById("orders-pages");
const page = document.getElementById("orders-page");
const rows = document.getElementById("orders-rows");

paginator.rowsPerPageOptions = [10, 25, 50];
paginator.pageStatusTemplate = "Page {page} of {pageCount}";

// previous / next, or a rows-per-page value picked in the sheet
paginator.addEventListener("pageChange", (event) => {
  page.textContent = String(event.detail.page);
  rows.textContent = String(event.detail.rows);
});`,
  };

  private readonly onPageChange = (event: CustomEvent<PaginatorPageChangeEvent>) => {
    this.page = event.detail.page;
    this.rows = event.detail.rows;
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the paginator is a compact bar: previous, the{" "}
              <code>pageStatusTemplate</code> status ("Page 2 of 12") and next
              as touch-sized buttons. The rows-per-page button opens its choices
              in a bottom sheet titled <code>rowsPerPageLabel</code>, and the
              report moves below the bar. A DataTable in mobile mode passes its
              mode on to its paginator.
            </p>
          </app-docsectiontext>
          <div class="full-card paginator-mobile">
            <div class="paginator-mobile__phone">
              <any-paginator
                deviceMode="mobile"
                totalRecords={120}
                page={this.page}
                rows={this.rows}
                rowsPerPageOptions={[10, 25, 50]}
                showCurrentPageReport={true}
                onPageChange={this.onPageChange}
              ></any-paginator>
            </div>
            <p class="paginator-mobile__state">
              Showing page <strong>{this.page}</strong>, <strong>{this.rows}</strong> rows per page
            </p>
          </div>
          <app-code code={this.code} selector="paginator-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
