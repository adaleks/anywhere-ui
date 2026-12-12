import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "paginator-controlled",
  styleUrl: "paginator-controlled.scss",
  shadow: false,
  scoped: true,
})
export class PaginatorControlled {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() page = 1;

  public code: any = {
    basic: `<any-paginator totalRecords="60" rows="10" [page]="page"></any-paginator>`,
    html: `<any-paginator
  totalRecords="60"
  rows="10"
  [page]="page"
  (aOnPageChange)="page = $event.detail.page"
></any-paginator>`,
    javascript: `const paginator = document.querySelector("any-paginator");
paginator.page = 3;
paginator.addEventListener("pageChange", (event) => {
  page = event.detail.page;
});`,
  };

  private go(delta: number) {
    this.page = Math.min(6, Math.max(1, this.page + delta));
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>The page property can be controlled from application state; every user change emits pageChange.</p>
          </app-docsectiontext>
          <div class="full-card paginator-demo">
          <any-paginator
            totalRecords={60}
            rows={10}
            page={this.page}
            onPageChange={(event) => (this.page = event.detail.page)}
          ></any-paginator>
          <div class="paginator-controls">
            <button type="button" onClick={() => this.go(-1)} disabled={this.page === 1}>
              Previous
            </button>
            <span class="paginator-state">Controlled page: {this.page}</span>
            <button type="button" onClick={() => this.go(1)} disabled={this.page === 6}>
              Next
            </button>
          </div>
        </div>
        <app-code
          code={this.code}
          selector="paginator-controlled"
        ></app-code>
              </section>
      </Host>
    );
  }
}
