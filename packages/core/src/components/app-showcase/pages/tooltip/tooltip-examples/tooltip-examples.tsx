import { Component, Element, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "tooltip-examples",
  styleUrl: "tooltip-examples.scss",
  shadow: false,
  scoped: true,
})
export class TooltipExamples {
  @Element() element: HTMLElement;
  @Prop() textId: string = "delays";
  @State() targetEl?: HTMLElement;

  public code: any = {
    basic: `<any-tooltip content="Helpful text"><button>Hover me</button></any-tooltip>`,
    html: `<any-tooltip content="Delayed help" showDelay="500" hideDelay="200">
  <any-button label="Delayed"></any-button>
</any-tooltip>`,
    javascript: `const tooltip = document.querySelector("any-tooltip");\ntooltip.open();\ntooltip.close();`,
  };

  private tooltip(): any {
    return this.element.querySelector("any-tooltip");
  }

  render() {
    const variant = this.textId || "delays";
    return (
      <Host>
        <section class="py-4">
          {variant === "api" ? (
            <app-docsectiontext textId={variant} textTitle="API">
              <p>
                Call <code>open()</code> and <code>close()</code> to control the
                tooltip programmatically, for example from a keyboard shortcut.
              </p>
            </app-docsectiontext>
          ) : variant === "target" ? (
            <app-docsectiontext textId={variant} textTitle="External target">
              <p>
                Use <code>target</code> to anchor the tooltip to an element
                outside the tooltip host.
              </p>
            </app-docsectiontext>
          ) : variant === "disabled" ? (
            <app-docsectiontext textId={variant} textTitle="Disabled">
              <p>
                A disabled tooltip never opens, but its trigger remains fully
                interactive and accessible.
              </p>
            </app-docsectiontext>
          ) : variant === "rich" ? (
            <app-docsectiontext textId={variant} textTitle="Rich content">
              <p>
                The content slot accepts markup, not only plain text. Keep the
                content short so it stays readable on small screens.
              </p>
            </app-docsectiontext>
          ) : (
            <app-docsectiontext textId={variant} textTitle="Delays">
              <p>
                Control how long the pointer must rest before showing and how
                long the tooltip remains after leave.
              </p>
            </app-docsectiontext>
          )}
          <div class="full-card tooltip-example">
            {variant === "api" ? (
              <div class="api-row">
                <any-tooltip content="Controlled tooltip">
                  <span class="api-target">Programmatic trigger</span>
                </any-tooltip>
                <any-button label="Show" onClick={() => this.tooltip()?.open()}></any-button>
                <any-button label="Hide" onClick={() => this.tooltip()?.close()}></any-button>
              </div>
            ) : variant === "target" ? (
              <div class="api-row">
                <button
                  type="button"
                  class="api-target"
                  ref={(el) => (this.targetEl = el)}
                >
                  External trigger
                </button>
                <any-tooltip content="Anchored externally" target={this.targetEl}>
                  <span></span>
                </any-tooltip>
              </div>
            ) : variant === "disabled" ? (
              <any-tooltip content="Never shown" disabled={true}>
                <any-button label="Disabled tooltip"></any-button>
              </any-tooltip>
            ) : variant === "rich" ? (
              <any-tooltip>
                <any-button label="Rich tooltip"></any-button>
                <div slot="content">
                  <strong>Keyboard shortcut</strong>
                  <p>Use Ctrl + K to open the command palette.</p>
                </div>
              </any-tooltip>
            ) : (
              <any-tooltip content="Delayed help" showDelay={500} hideDelay={200}>
                <any-button label="Delayed tooltip"></any-button>
              </any-tooltip>
            )}
          </div>
          <app-code code={this.code} selector="tooltip-examples"></app-code>
        </section>
      </Host>
    );
  }
}
