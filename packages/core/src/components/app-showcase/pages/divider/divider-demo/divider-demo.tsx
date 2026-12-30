import { Component, Host, Prop, State, h } from "@stencil/core";

const ALIGN_OPTIONS = [
  { label: "Left", value: "left" },
  { label: "Center", value: "center" },
  { label: "Right", value: "right" },
];

const TYPES = ["solid", "dashed", "dotted"] as const;

@Component({
  tag: "divider-demo",
  shadow: false,
  scoped: true,
})
export class DividerDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** content section */
  @State() align: "left" | "center" | "right" = "center";

  private get code(): any {
    switch (this.textId) {
      case "content":
        return {
          basic: `<any-divider align="center"><span>Or continue with</span></any-divider>`,
          html: `<div class="full-card divider-demo-panel">
  <any-select-button id="align" aria-label="Content position" allow-empty="false"></any-select-button>
  <div class="divider-demo-form">
    <any-button label="Sign in with email" icon="fa-solid:envelope"></any-button>
    <any-divider id="divider" align="center">
      <span>Or continue with</span>
    </any-divider>
    <any-button label="Sign in with a passkey" icon="fa-solid:key" style-class="any-button-outlined"></any-button>
  </div>
  <p id="state" class="divider-demo-state"></p>
</div>`,
          javascript: `const select = document.getElementById("align");
const divider = document.getElementById("divider");
const state = document.getElementById("state");

select.options = [
  { label: "Left", value: "left" },
  { label: "Center", value: "center" },
  { label: "Right", value: "right" },
];
select.value = "center";

const show = (align) => {
  divider.align = align;
  // the separator is named by its content: "Or continue with"
  state.textContent = \`align="\${align}", named "\${divider.shadowRoot.querySelector("[role=separator]").getAttribute("aria-label")}"\`;
};
select.addEventListener("valueChange", (event) => show(event.detail.value));
show(select.value);`,
        };
      case "type":
        return {
          basic: `<any-divider type="dashed"></any-divider>`,
          html: `<div class="full-card divider-demo-stack">
  <any-divider type="solid" align="center"><span>solid</span></any-divider>
  <any-divider type="dashed" align="center"><span>dashed</span></any-divider>
  <any-divider type="dotted" align="center"><span>dotted</span></any-divider>
  <any-divider style="--dividerColor: var(--primary-color); --dividerWidth: 3px"></any-divider>
</div>`,
          javascript: `// type is the line style; --dividerColor and --dividerWidth color and thicken it.
const divider = document.createElement("any-divider");
divider.type = "dotted";
divider.style.setProperty("--dividerColor", "var(--primary-color)");
divider.style.setProperty("--dividerWidth", "3px");
document.querySelector(".divider-demo-stack").append(divider);`,
        };
      case "vertical":
        return {
          basic: `<any-divider layout="vertical"></any-divider>`,
          html: `<div class="full-card divider-demo-stack">
  <nav class="divider-demo-row" aria-label="Footer">
    <a href="#">Docs</a>
    <any-divider layout="vertical"></any-divider>
    <a href="#">Changelog</a>
    <any-divider layout="vertical"></any-divider>
    <a href="#">GitHub</a>
  </nav>
  <div class="divider-demo-split">
    <p>Sign in with the email and password of your account.</p>
    <any-divider layout="vertical"><strong>OR</strong></any-divider>
    <p>Use a passkey saved on this device or on your phone.</p>
  </div>
</div>`,
          javascript: `// A vertical divider stretches to the height of the flex row it sits in.
const row = document.querySelector(".divider-demo-row");
const divider = document.createElement("any-divider");
divider.layout = "vertical";
row.insertBefore(divider, row.lastElementChild);`,
        };
      default:
        return {
          basic: `<any-divider></any-divider>`,
          html: `<div class="full-card divider-demo-text">
  <p>Every component is a standard custom element, so it works in any framework or without one.</p>
  <any-divider></any-divider>
  <p>Themes are CSS custom properties: change a seed token and every component follows.</p>
  <any-divider></any-divider>
  <p>Pass Through reaches every part of a component without a stylesheet of its own.</p>
</div>`,
          javascript: `// A separator between two paragraphs.
const divider = document.createElement("any-divider");
document.querySelector(".divider-demo-text p").after(divider);`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "content":
        return (
          <div class="full-card divider-demo-panel">
            <any-select-button
              ariaLabel="Content position"
              options={ALIGN_OPTIONS}
              value={this.align}
              allowEmpty={false}
              onValueChange={(event: CustomEvent<{ value: "left" | "center" | "right" }>) => (this.align = event.detail.value)}
            ></any-select-button>
            <div class="divider-demo-form">
              <any-button label="Sign in with email" icon="fa-solid:envelope"></any-button>
              <any-divider align={this.align}>
                <span>Or continue with</span>
              </any-divider>
              <any-button label="Sign in with a passkey" icon="fa-solid:key" styleClass="any-button-outlined"></any-button>
            </div>
            <p class="divider-demo-state">
              align="{this.align}", named "Or continue with"
            </p>
          </div>
        );
      case "type":
        return (
          <div class="full-card divider-demo-stack">
            {TYPES.map((type) => (
              <any-divider type={type} align="center">
                <span>{type}</span>
              </any-divider>
            ))}
            <any-divider anyStyle={{ "--dividerColor": "var(--primary-color)", "--dividerWidth": "3px" }}></any-divider>
          </div>
        );
      case "vertical":
        return (
          <div class="full-card divider-demo-stack">
            <nav class="divider-demo-row" aria-label="Footer">
              <a href="#" onClick={(event) => event.preventDefault()}>
                Docs
              </a>
              <any-divider layout="vertical"></any-divider>
              <a href="#" onClick={(event) => event.preventDefault()}>
                Changelog
              </a>
              <any-divider layout="vertical"></any-divider>
              <a href="#" onClick={(event) => event.preventDefault()}>
                GitHub
              </a>
            </nav>
            <div class="divider-demo-split">
              <p>Sign in with the email and password of your account.</p>
              <any-divider layout="vertical">
                <strong>OR</strong>
              </any-divider>
              <p>Use a passkey saved on this device or on your phone.</p>
            </div>
          </div>
        );
      default:
        return (
          <div class="full-card divider-demo-text">
            <p>Every component is a standard custom element, so it works in any framework or without one.</p>
            <any-divider></any-divider>
            <p>Themes are CSS custom properties: change a seed token and every component follows.</p>
            <any-divider></any-divider>
            <p>Pass Through reaches every part of a component without a stylesheet of its own.</p>
          </div>
        );
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          {this.renderDemo()}
          <app-code code={this.code} selector="any-divider"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "content":
        return (
          <p>
            Content in the default slot sits on the line: <code>align</code> places it at the <code>left</code> (the
            start of the line), <code>center</code> or <code>right</code>. The separator is named by the text of its
            content, or by <code>ariaLabel</code>.
          </p>
        );
      case "type":
        return (
          <p>
            <code>type</code> draws a <code>solid</code>, <code>dashed</code> or <code>dotted</code> line;{" "}
            <code>--dividerColor</code>, <code>--dividerWidth</code> and <code>--dividerSpacing</code> set its color,
            thickness and the room around it.
          </p>
        );
      case "vertical":
        return (
          <p>
            <code>layout="vertical"</code> separates items in a row and stretches to the row's height. Its content is
            placed with <code>top</code>, <code>center</code> (the default) or <code>bottom</code>.
          </p>
        );
      default:
        return (
          <p>
            A divider separates content with a line. It is a <code>separator</code> with{" "}
            <code>aria-orientation</code> and never takes the focus.
          </p>
        );
    }
  }
}
