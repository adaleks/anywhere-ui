import { Component, h, Host, Prop } from "@stencil/core";

interface PtSection {
  name: string;
  description: string;
  /** Part of the mobile presentation only. */
  mobile?: boolean;
}

/**
 * Reference table for a component's Pass Through sections.
 */
@Component({
  tag: "app-pttable",
  styleUrl: "app-pttable.scss",
  shadow: false,
  scoped: true,
})
export class AppPttable {
  @Prop() tag!: string;
  @Prop() sections: PtSection[] = [];
  @Prop() demo: any = null;

  render() {
    const first = this.sections[0]?.name ?? "root";
    const sample = `<${this.tag}
  pt={{ ${first}: { class: "my-${first}" } }}
></${this.tag}>`;

    return (
      <Host>
        <div class="pt-reference">
          <div class="pt-reference__hero">
            <div>
              <span class="pt-reference__eyebrow">Pass Through</span>
              <h2>Style every semantic section.</h2>
              <p>
                Use <code>pt</code> to target the internal sections of{" "}
                <code>{this.tag}</code> without replacing its markup. Values can
                be objects or functions receiving{" "}
                <code>{`{ props, state, instance }`}</code>.
              </p>
            </div>
            <div class="pt-reference__meta">
              <span class="pt-reference__chip">
                {this.sections.length} sections
              </span>
              <span class="pt-reference__chip">CSS parts</span>
              <span class="pt-reference__chip">Unstyled ready</span>
            </div>
          </div>

          <div class="pt-reference__code">
            <span class="pt-reference__code-label">Usage</span>
            <pre>
              <code>{sample}</code>
            </pre>
          </div>

          <app-pt-demo
            tag={this.tag}
            sections={this.sections}
            demo={this.demo}
          ></app-pt-demo>

          <div class="pt-reference__table-wrap">
            <table class="pt-reference__table">
              <thead>
                <tr>
                  <th>Section</th>
                  <th>Description</th>
                </tr>
              </thead>
              <tbody>
                {this.sections.map((section) => (
                  <tr>
                    <td>
                      <code>{section.name}</code>
                      {section.mobile && (
                        <span class="pt-reference__badge">mobile</span>
                      )}
                    </td>
                    <td>{section.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div class="pt-reference__note">
            Inside shadow DOM, inline <code>style</code> works directly; use{" "}
            <code>externalStyles</code> or <code>::part(name)</code> for classes.
            Use <code>unstyled</code> when your design system owns the entire
            surface.
          </div>
        </div>
      </Host>
    );
  }
}
