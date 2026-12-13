import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "paginator-basic",
  styleUrl: "paginator-basic.scss",
  shadow: false,
  scoped: true,
})
export class PaginatorBasic {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() page = 1;

  public code: any = {
    basic: `<any-paginator total-records="42" rows="5"></any-paginator>`,
    html: `<div class="full-card">
  <any-paginator total-records="42" rows="5"></any-paginator>
</div>`,
    javascript: `const paginator = document.querySelector("any-paginator");
paginator.totalRecords = 42;
paginator.rows = 5;
paginator.page = 2;

paginator.addEventListener("pageChange", (event) => {
  console.log("page", event.detail.page, "of", event.detail.pageCount);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>Paginator renders the current page, page links and navigation buttons for a known total number of records.</p>
          </app-docsectiontext>
          <div class="full-card paginator-demo">
          <any-paginator
            totalRecords={42}
            rows={5}
            page={this.page}
            onPageChange={(event) => (this.page = event.detail.page)}
          ></any-paginator>
          <p class="paginator-state">Page {this.page} of 9</p>
        </div>
        <app-code
          code={this.code}
          selector="paginator-basic"
        ></app-code>
              </section>
      </Host>
    );
  }
}
