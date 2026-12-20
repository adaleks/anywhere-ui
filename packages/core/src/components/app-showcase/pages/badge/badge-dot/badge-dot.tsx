import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "badge-dot",
  styleUrl: "badge-dot.scss",
  shadow: false,
  scoped: true,
})
export class BadgeDot {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() dot = true;

  public code: any = {
    basic: `<any-badge value="3" dot></any-badge>`,

    html: `<div class="full-card">
  <any-badge-overlay style-class="any-mr-4">
    <i class="iconify" data-width="2rem" data-icon="fa-solid:bell"></i>
    <any-badge id="unread" value="3" severity="danger" dot></any-badge>
  </any-badge-overlay>
  <any-button id="toggle-dot" label="Show count" style-class="any-button-outlined"></any-button>
  <p>dot: <span id="dot-state">true</span></p>
</div>`,

    javascript: `const badge = document.querySelector("#unread");
const button = document.querySelector("#toggle-dot");
const state = document.querySelector("#dot-state");

button.addEventListener("aOnClick", () => {
  badge.dot = !badge.dot;
  button.label = badge.dot ? "Show count" : "Show dot";
  state.textContent = String(badge.dot);
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              The dot property renders the badge as a small dot without text, for example an unread
              indicator. The value is kept as the accessible label, and a badge without a value is a
              dot as well.
            </p>
          </app-docsectiontext>
          <div class="full-card badge-dot-demo">
            <any-badge-overlay styleClass="any-mr-4">
              <i class="iconify" data-width="2rem" data-icon="fa-solid:bell"></i>
              <any-badge value="3" severity="danger" dot={this.dot}></any-badge>
            </any-badge-overlay>
            <any-button
              label={this.dot ? "Show count" : "Show dot"}
              styleClass="any-button-outlined"
              onAOnClick={() => (this.dot = !this.dot)}
            ></any-button>
            <p class="badge-dot-state">
              dot: <code>{String(this.dot)}</code>
            </p>
          </div>
          <app-code code={this.code} selector="badge-dot"></app-code>
        </section>
      </Host>
    );
  }
}
