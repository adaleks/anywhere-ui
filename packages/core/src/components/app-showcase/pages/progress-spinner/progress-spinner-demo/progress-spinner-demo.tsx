import { Component, Host, Prop, State, h } from "@stencil/core";

const ORDERS = [
  { id: "A-1042", customer: "Ada Lovelace", total: "€128.00" },
  { id: "A-1043", customer: "Alan Turing", total: "€54.50" },
  { id: "A-1044", customer: "Grace Hopper", total: "€310.20" },
];

/** How long the loading demo waits, in ms. */
const LOAD_TIME = 1500;

@Component({
  tag: "progress-spinner-demo",
  shadow: false,
  scoped: true,
})
export class ProgressSpinnerDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** loading section */
  @State() status: "idle" | "loading" | "loaded" = "idle";
  @State() loads = 0;

  private timer: ReturnType<typeof setTimeout> = null;

  disconnectedCallback() {
    clearTimeout(this.timer);
  }

  private load = () => {
    if (this.status === "loading") return;
    this.status = "loading";
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      this.status = "loaded";
      this.loads++;
    }, LOAD_TIME);
  };

  private get code(): any {
    switch (this.textId) {
      case "appearance":
        return {
          basic: `<any-progress-spinner stroke-width="6" style="--progressSpinnerSize: 1.5rem"></any-progress-spinner>`,
          html: `<div class="full-card progress-spinner-demo-row">
  <any-progress-spinner stroke-width="6" style="--progressSpinnerSize: 1.5rem"></any-progress-spinner>
  <any-progress-spinner></any-progress-spinner>
  <any-progress-spinner stroke-width="2" style="--progressSpinnerSize: 4rem"></any-progress-spinner>
  <any-progress-spinner
    style="--progressSpinnerColor: var(--successButtonBg); --progressSpinnerTrackColor: transparent"
  ></any-progress-spinner>
</div>`,
          javascript: `// Size and colors are custom properties, the ring's thickness is strokeWidth.
const spinner = document.createElement("any-progress-spinner");
spinner.strokeWidth = 6;
spinner.style.setProperty("--progressSpinnerSize", "1.5rem");
spinner.style.setProperty("--progressSpinnerColor", "var(--successButtonBg)");
document.querySelector(".progress-spinner-demo-row").append(spinner);`,
        };
      case "speed":
        return {
          basic: `<any-progress-spinner animation-duration="1s"></any-progress-spinner>`,
          html: `<div class="full-card progress-spinner-demo-row">
  <figure class="progress-spinner-demo-item">
    <any-progress-spinner animation-duration="1s"></any-progress-spinner>
    <figcaption>1s</figcaption>
  </figure>
  <figure class="progress-spinner-demo-item">
    <any-progress-spinner></any-progress-spinner>
    <figcaption>2s (default)</figcaption>
  </figure>
  <figure class="progress-spinner-demo-item">
    <any-progress-spinner animation-duration="4s"></any-progress-spinner>
    <figcaption>4s</figcaption>
  </figure>
</div>`,
          javascript: `// One turn of the arc takes animationDuration; under reduced motion it turns 2.5 times slower.
const spinner = document.querySelector("any-progress-spinner");
spinner.animationDuration = "1s";
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
console.log(reduced ? "a slow turn, the arc keeps its length" : "the arc grows and shrinks");`,
        };
      case "loading":
        return {
          basic: `<any-progress-spinner aria-label="Loading the orders"></any-progress-spinner>`,
          html: `<div class="full-card progress-spinner-demo-panel">
  <any-button id="load-orders" label="Load orders" icon="fa-solid:sync"></any-button>
  <div id="orders" class="progress-spinner-demo-result" aria-live="polite">
    <any-progress-spinner aria-label="Loading the orders" hidden></any-progress-spinner>
    <ul class="progress-spinner-demo-list"></ul>
  </div>
</div>`,
          javascript: `const orders = [
  { id: "A-1042", customer: "Ada Lovelace", total: "€128.00" },
  { id: "A-1043", customer: "Alan Turing", total: "€54.50" },
  { id: "A-1044", customer: "Grace Hopper", total: "€310.20" },
];
const button = document.getElementById("load-orders");
const spinner = document.querySelector("#orders any-progress-spinner");
const list = document.querySelector("#orders ul");

button.addEventListener("click", () => {
  button.disabled = true;
  spinner.hidden = false;
  list.replaceChildren();
  setTimeout(() => {
    spinner.hidden = true;
    button.disabled = false;
    list.replaceChildren(
      ...orders.map((order) => {
        const item = document.createElement("li");
        item.textContent = \`\${order.id} · \${order.customer} · \${order.total}\`;
        return item;
      })
    );
  }, ${LOAD_TIME});
});`,
        };
      default:
        return {
          basic: `<any-progress-spinner></any-progress-spinner>`,
          html: `<div class="full-card progress-spinner-demo-row">
  <any-progress-spinner aria-label="Loading the report"></any-progress-spinner>
  <span class="progress-spinner-demo-state">Loading the report</span>
</div>`,
          javascript: `const spinner = document.createElement("any-progress-spinner");
spinner.ariaLabel = "Loading the report";
document.querySelector(".progress-spinner-demo-row").prepend(spinner);`,
        };
    }
  }

  private describe() {
    switch (this.textId) {
      case "appearance":
        return (
          <p>
            <code>--progressSpinnerSize</code> sets the size (2.5rem by default; on the element, in CSS or through{" "}
            <code>anyStyle</code>), <code>strokeWidth</code> the ring's thickness in units of its 48×48 view box, and{" "}
            <code>--progressSpinnerColor</code> and <code>--progressSpinnerTrackColor</code> the colors.
          </p>
        );
      case "speed":
        return (
          <p>
            <code>animationDuration</code> is the time of one turn (2s by default). Under{" "}
            <code>prefers-reduced-motion</code> the arc keeps its length and the spinner turns 2.5 times slower.
          </p>
        );
      case "loading":
        return (
          <p>
            Show the spinner where the content will appear and name it after the work with <code>ariaLabel</code>. It is
            a <code>progressbar</code> with <code>aria-busy="true"</code> and never takes the focus.
          </p>
        );
      default:
        return (
          <p>
            A spinner for work whose length is unknown. It is named "Loading" (the <code>loading</code> translation)
            unless <code>ariaLabel</code> says more; use ProgressBar when the progress can be measured.
          </p>
        );
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "appearance":
        return (
          <div class="full-card progress-spinner-demo-row">
            <figure class="progress-spinner-demo-item">
              <any-progress-spinner strokeWidth={6} anyStyle={{ "--progressSpinnerSize": "1.5rem" }}></any-progress-spinner>
              <figcaption>1.5rem, stroke 6</figcaption>
            </figure>
            <figure class="progress-spinner-demo-item">
              <any-progress-spinner></any-progress-spinner>
              <figcaption>Default</figcaption>
            </figure>
            <figure class="progress-spinner-demo-item">
              <any-progress-spinner strokeWidth={2} anyStyle={{ "--progressSpinnerSize": "4rem" }}></any-progress-spinner>
              <figcaption>4rem, stroke 2</figcaption>
            </figure>
            <figure class="progress-spinner-demo-item">
              <any-progress-spinner
                anyStyle={{
                  "--progressSpinnerColor": "var(--successButtonBg)",
                  "--progressSpinnerTrackColor": "transparent",
                }}
              ></any-progress-spinner>
              <figcaption>Custom color, no ring</figcaption>
            </figure>
          </div>
        );
      case "speed":
        return (
          <div class="full-card progress-spinner-demo-row">
            {[
              ["1s", "1s"],
              ["2s", "2s (default)"],
              ["4s", "4s"],
            ].map(([duration, caption]) => (
              <figure class="progress-spinner-demo-item">
                <any-progress-spinner animationDuration={duration}></any-progress-spinner>
                <figcaption>{caption}</figcaption>
              </figure>
            ))}
          </div>
        );
      case "loading":
        return (
          <div class="full-card progress-spinner-demo-panel">
            <any-button
              label={this.status === "loaded" ? "Reload orders" : "Load orders"}
              icon="fa-solid:sync"
              disabled={this.status === "loading"}
              onClick={this.load}
            ></any-button>
            <div class="progress-spinner-demo-result" aria-live="polite">
              {this.status === "loading" && <any-progress-spinner ariaLabel="Loading the orders"></any-progress-spinner>}
              {this.status === "loaded" && (
                <ul class="progress-spinner-demo-list">
                  {ORDERS.map((order) => (
                    <li>
                      <strong>{order.id}</strong>
                      <span>{order.customer}</span>
                      <span>{order.total}</span>
                    </li>
                  ))}
                </ul>
              )}
              {this.status === "idle" && <span class="progress-spinner-demo-state">No orders loaded</span>}
            </div>
            <p class="progress-spinner-demo-state">
              {this.status === "loading"
                ? "Loading…"
                : this.status === "loaded"
                  ? `Loaded ${ORDERS.length} orders (${this.loads} ${this.loads === 1 ? "time" : "times"})`
                  : "Idle"}
            </p>
          </div>
        );
      default:
        return (
          <div class="full-card progress-spinner-demo-row">
            <any-progress-spinner ariaLabel="Loading the report"></any-progress-spinner>
            <span class="progress-spinner-demo-state">Loading the report</span>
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
          <app-code code={this.code} selector="any-progress-spinner"></app-code>
        </section>
      </Host>
    );
  }
}
