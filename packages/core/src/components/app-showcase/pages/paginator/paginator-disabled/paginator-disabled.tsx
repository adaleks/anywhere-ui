import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "paginator-disabled",
  styleUrl: "paginator-disabled.scss",
  shadow: false,
  scoped: true,
})
export class PaginatorDisabled {
  @Prop() textId: string;
  @Prop() textTitle: string;
  public code: any = {
    basic: `<any-paginator totalRecords="42" rows="10" disabled></any-paginator>`,
    html: `<any-paginator totalRecords="42" rows="10" disabled></any-paginator>`,
    javascript: `const paginator = document.querySelector("any-paginator");
paginator.disabled = true;`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>A disabled paginator keeps its layout but blocks page, rows-per-page and navigation changes.</p>
          </app-docsectiontext>
          <div class="full-card paginator-demo">
          <any-paginator totalRecords={42} rows={10} disabled></any-paginator>
        </div>
        <app-code code={this.code} selector="paginator-disabled"></app-code>
              </section>
      </Host>
    );
  }
}
