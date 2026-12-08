import { Component, h, Host, Prop } from "@stencil/core";

interface PtSection {
  name: string;
  description: string;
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

  private get componentName(): string {
    return (this.tag || "").replace(/^any-/, "");
  }

  private get code() {
    const section = this.sections[0]?.name || "root";
    return {
      javascript: `
setupConfig({
  pt: {
    ${this.componentName}: {
      ${section}: {
        class: "my-${this.componentName}-${section}",
      },
    },
  },
});

// or per instance
document.querySelector("${this.tag}").pt = {
  ${section}: { class: "my-${this.componentName}-${section}" },
};
`,
    };
  }

  render() {
    return (
      <Host>
        <div class="pt-reference">
          <h2>Pass Through</h2>
          <p>
            Style the semantic sections of <code>{this.tag}</code> without
            replacing its markup. Values can be objects or functions receiving{" "}
            <code>{`{ props, state, instance }`}</code>.
          </p>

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
                  </td>
                  <td>{section.description}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div class="pt-reference__note">
            Inside shadow DOM, inline <code>style</code> works directly; use{" "}
            <code>externalStyles</code> or <code>::part(name)</code> for classes.
          </div>

          <app-code code={this.code} selector="pt-reference"></app-code>
        </div>
      </Host>
    );
  }
}
