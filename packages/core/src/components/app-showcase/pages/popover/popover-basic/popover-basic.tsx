import { Component, Host, h } from "@stencil/core";

@Component({
  tag: "popover-basic",
  styleUrl: "popover-basic.scss",
  shadow: false,
  scoped: true,
})
export class PopoverBasic {
  public code: any = {
    basic: `<any-popover><button slot="trigger">Open</button><p>Content</p></any-popover>`,
    html: `<any-popover>
  <any-button slot="trigger" label="Open popover"></any-button>
  <p>Popover content with <a href="#">a link</a>.</p>
</any-popover>

<any-popover position="bottom" dismissable="true">
  <any-button slot="trigger" label="Dismissable"></any-button>
  <p>Click outside or press Escape to close.</p>
</any-popover>`,
    javascript: `const popover = document.querySelector("any-popover");

popover.show();
popover.addEventListener("visibleChange", (event) => {
  console.log("popover visible:", event.detail);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textId="basic" textTitle="Basic">
            <p>
              Popover is a click-driven panel anchored to its trigger. It closes
              on outside pointer interaction and Escape.
            </p>
          </app-docsectiontext>
          <div class="full-card popover-row">
            <any-popover>
              <any-button slot="trigger" label="Open popover"></any-button>
              <p>
                Popover content with <a href="#">a link</a>.
              </p>
            </any-popover>
            <any-popover position="bottom">
              <any-button
                slot="trigger"
                label="Dismissable"
              ></any-button>
              <p>Click outside or press Escape to close.</p>
            </any-popover>
          </div>
          <app-code code={this.code} selector="popover-basic"></app-code>
        </section>
      </Host>
    );
  }
}
