import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "popover-examples",
  styleUrl: "popover-examples.scss",
  shadow: false,
  scoped: true,
})
export class PopoverExamples {
  @Prop() textId: string = "form";
  @State() targetEl?: HTMLElement;

  public code: any = {
    basic: `<any-popover><button slot="trigger">Open</button><p>Content</p></any-popover>`,
    html: `<any-popover>
  <any-button slot="trigger" label="Edit name"></any-button>
  <div class="field">
    <label>Name</label>
    <any-input-text value="Ada Lovelace"></any-input-text>
  </div>
</any-popover>`,
    javascript: `const popover = document.querySelector("any-popover");\npopover.show();`,
  };

  render() {
    const variant = this.textId || "form";
    return (
      <Host>
        <section class="py-4">
          {variant === "target" ? (
            <app-docsectiontext textId={variant} textTitle="External target">
              <p>
                Anchor the popover to a separate element with the{" "}
                <code>target</code> property.
              </p>
            </app-docsectiontext>
          ) : variant === "persistent" ? (
            <app-docsectiontext textId={variant} textTitle="Persistent">
              <p>
                Set <code>dismissable="false"</code> when the panel should stay
                open until an explicit action closes it.
              </p>
            </app-docsectiontext>
          ) : variant === "dismissable" ? (
            <app-docsectiontext textId={variant} textTitle="Dismissable">
              <p>
                Clicking outside closes the popover, while Escape closes it when
                focus is inside the panel.
              </p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Form">
              <p>
                Popovers can host compact forms. Labels sit above inputs and the
                panel closes from its action button.
              </p>
            </app-docsectiontext>
          )}
          <div class="full-card popover-example">
            {variant === "target" ? (
              <div class="api-row">
                <button
                  type="button"
                  class="api-target"
                  ref={(el) => (this.targetEl = el)}
                >
                  External trigger
                </button>
                <any-popover target={this.targetEl} position="bottom">
                  <p>Anchored to the external button.</p>
                </any-popover>
              </div>
            ) : variant === "persistent" ? (
              <any-popover position="bottom" dismissable={false}>
                <any-button slot="trigger" label="Persistent popover"></any-button>
                <p>This panel ignores outside clicks.</p>
              </any-popover>
            ) : variant === "dismissable" ? (
              <any-popover position="bottom">
                <any-button slot="trigger" label="Dismissable"></any-button>
                <p>Click outside this panel to dismiss it.</p>
              </any-popover>
            ) : (
              <any-popover position="bottom-start">
                <any-button slot="trigger" label="Edit name"></any-button>
                <div class="popover-form">
                  <div class="field">
                    <label>Name</label>
                    <any-input-text value="Ada Lovelace"></any-input-text>
                  </div>
                  <any-button label="Save"></any-button>
                </div>
              </any-popover>
            )}
          </div>
          <app-code code={this.code} selector="popover-examples"></app-code>
        </section>
      </Host>
    );
  }
}
