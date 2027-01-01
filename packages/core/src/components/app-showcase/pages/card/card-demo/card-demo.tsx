import { Component, Host, Prop, State, h } from "@stencil/core";

const PLANS = [
  { id: "starter", name: "Starter", price: "$0 per month", text: "For a personal project: every component, the themes and the docs." },
  {
    id: "team",
    name: "Team",
    price: "$12 per month",
    text: "For a product team: everything in Starter, plus priority answers on issues and a shared theme.",
  },
  { id: "enterprise", name: "Enterprise", price: "Custom pricing", text: "For a company: a support contract and a review of your design system." },
];

@Component({
  tag: "card-demo",
  shadow: false,
  scoped: true,
})
export class CardDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** media section: the last action */
  @State() action = "No action yet";

  /** slots section: whether the order is saved */
  @State() saved = false;

  /** grid section */
  @State() plan = "team";

  private get code(): any {
    switch (this.textId) {
      case "media":
        return {
          basic: `<any-card header="Bamboo Watch" subtitle="Accessories">
  <img slot="header" src="assets/images/product/bamboo-watch.jpg" alt="Bamboo watch" />
  <p>A light watch with a bamboo case.</p>
  <any-button slot="footer" label="Add to cart"></any-button>
</any-card>`,
          html: `<div class="full-card card-demo-center">
  <any-card id="product" class="card-demo-card" header="Bamboo Watch" subtitle="Accessories · $65">
    <img slot="header" src="assets/images/product/bamboo-watch.jpg" alt="A watch with a bamboo case and a leather strap" />
    <p>A light everyday watch with a bamboo case, a leather strap and a quartz movement.</p>
    <any-button slot="footer" id="add" label="Add to cart" icon="fa-solid:shopping-cart"></any-button>
    <any-button slot="footer" id="save" label="Save" style-class="any-button-outlined"></any-button>
  </any-card>
  <p id="state" class="card-demo-state">No action yet</p>
</div>`,
          javascript: `const state = document.getElementById("state");

document.getElementById("add").addEventListener("click", () => {
  state.textContent = "Bamboo Watch added to the cart";
});
document.getElementById("save").addEventListener("click", () => {
  state.textContent = "Bamboo Watch saved for later";
});`,
        };
      case "slots":
        return {
          basic: `<any-card>
  <h3 slot="title">Order #1042</h3>
  <span slot="subtitle">Placed on 2 January</span>
  <p>3 items, shipped to Belgrade.</p>
</any-card>`,
          html: `<div class="full-card card-demo-center">
  <any-card id="order" class="card-demo-card">
    <h3 slot="title">Order #1042</h3>
    <span slot="subtitle" class="card-demo-subtitle">
      Placed on 2 January <any-tag id="status" value="Pending" severity="warn"></any-tag>
    </span>
    <ul class="card-demo-list">
      <li>Bamboo Watch <span>$65</span></li>
      <li>Blue Band <span>$79</span></li>
      <li>Galaxy Earrings <span>$34</span></li>
    </ul>
    <any-button slot="footer" id="confirm" label="Confirm order"></any-button>
  </any-card>
  <p id="state" class="card-demo-state">Order #1042 is pending</p>
</div>`,
          javascript: `const status = document.getElementById("status");
const state = document.getElementById("state");

document.getElementById("confirm").addEventListener("click", () => {
  status.value = "Confirmed";
  status.severity = "success";
  state.textContent = "Order #1042 is confirmed";
});`,
        };
      case "grid":
        return {
          basic: `<div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr)); gap: 1rem">
  <any-card header="Starter" subtitle="$0"><p>For a personal project.</p></any-card>
  <any-card header="Team" subtitle="$12"><p>For a product team.</p></any-card>
</div>`,
          html: `<div class="full-card">
  <div id="plans" class="card-demo-grid"></div>
  <p id="state" class="card-demo-state">Selected plan: Team</p>
</div>`,
          javascript: `const plans = [
  { id: "starter", name: "Starter", price: "$0 per month", text: "For a personal project: every component, the themes and the docs." },
  { id: "team", name: "Team", price: "$12 per month", text: "For a product team: everything in Starter, plus priority answers on issues and a shared theme." },
  { id: "enterprise", name: "Enterprise", price: "Custom pricing", text: "For a company: a support contract and a review of your design system." },
];
const grid = document.getElementById("plans");
const state = document.getElementById("state");
let selected = "team";

const render = () => {
  grid.replaceChildren(
    ...plans.map((plan) => {
      // cards in a grid row stretch to the same height, so the footers line up
      const card = document.createElement("any-card");
      card.header = plan.name;
      card.subtitle = plan.price;
      const text = document.createElement("p");
      text.textContent = plan.text;
      const button = document.createElement("any-button");
      button.slot = "footer";
      button.label = plan.id === selected ? "Current plan" : "Choose " + plan.name;
      button.disabled = plan.id === selected;
      button.addEventListener("click", () => {
        selected = plan.id;
        state.textContent = "Selected plan: " + plan.name;
        render();
      });
      card.append(text, button);
      return card;
    }),
  );
};
render();`,
        };
      case "tokens":
        return {
          basic: `<any-card header="Tokens" style="--cardRadius: 1rem; --cardShadow: none"></any-card>`,
          html: `<div class="full-card card-demo-row">
  <any-card class="card-demo-card" header="Flat" subtitle="No shadow, a primary border"
    style="--cardShadow: none; --cardBorder: 1px solid var(--primary-color)">
    <p>Tokens set on the card change its look without a stylesheet of its own.</p>
  </any-card>
  <any-card class="card-demo-card" header="Raised" subtitle="Rounder corners, a deeper shadow"
    style="--cardRadius: 1rem; --cardShadow: 0 12px 32px rgb(0 0 0 / 14%); --cardBorder: 0">
    <p>A 1rem radius and a deeper shadow lift the card off the page.</p>
  </any-card>
  <any-card class="card-demo-card" header="Tinted" subtitle="A highlight background"
    style="--cardBg: var(--any-highlight-bg); --cardColor: var(--any-highlight-text); --cardTitleColor: var(--any-highlight-text); --cardSubtitleColor: var(--any-highlight-text)">
    <p>Seed tokens keep it right in light and dark themes.</p>
  </any-card>
</div>`,
          javascript: `// Tokens are custom properties: set them on one card, a container or :root.
const card = document.querySelector("any-card");
card.style.setProperty("--cardRadius", "1rem");
card.style.setProperty("--cardPadding", "1.5rem");
card.style.setProperty("--cardShadow", "none");`,
        };
      default:
        return {
          basic: `<any-card header="Simple card">
  <p>Content of the card.</p>
</any-card>`,
          html: `<div class="full-card card-demo-center">
  <any-card class="card-demo-card" header="Simple card" subtitle="Card subtitle">
    <p>
      A card groups related content: a title, a subtitle and the content, in a padded panel with a
      border and a soft shadow.
    </p>
  </any-card>
</div>`,
          javascript: `// header and subtitle are plain text; the content goes in the default slot.
const card = document.createElement("any-card");
card.header = "Simple card";
card.subtitle = "Card subtitle";
const text = document.createElement("p");
text.textContent = "Content of the card.";
card.append(text);
document.querySelector(".card-demo-center").append(card);`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "media":
        return (
          <div class="full-card card-demo-center">
            <any-card class="card-demo-card" header="Bamboo Watch" subtitle="Accessories · $65">
              <img
                slot="header"
                src="assets/images/product/bamboo-watch.jpg"
                alt="A watch with a bamboo case and a leather strap"
              />
              <p>A light everyday watch with a bamboo case, a leather strap and a quartz movement.</p>
              <any-button
                slot="footer"
                label="Add to cart"
                icon="fa-solid:shopping-cart"
                onClick={() => (this.action = "Bamboo Watch added to the cart")}
              ></any-button>
              <any-button
                slot="footer"
                label="Save"
                styleClass="any-button-outlined"
                onClick={() => (this.action = "Bamboo Watch saved for later")}
              ></any-button>
            </any-card>
            <p class="card-demo-state">{this.action}</p>
          </div>
        );
      case "slots":
        return (
          <div class="full-card card-demo-center">
            <any-card class="card-demo-card">
              <h3 slot="title">Order #1042</h3>
              <span slot="subtitle" class="card-demo-subtitle">
                Placed on 2 January{" "}
                <any-tag
                  value={this.saved ? "Confirmed" : "Pending"}
                  severity={this.saved ? "success" : "warn"}
                ></any-tag>
              </span>
              <ul class="card-demo-list">
                <li>
                  Bamboo Watch <span>$65</span>
                </li>
                <li>
                  Blue Band <span>$79</span>
                </li>
                <li>
                  Galaxy Earrings <span>$34</span>
                </li>
              </ul>
              <any-button
                slot="footer"
                label={this.saved ? "Confirmed" : "Confirm order"}
                disabled={this.saved}
                onClick={() => (this.saved = true)}
              ></any-button>
              <any-button
                slot="footer"
                label="Reset"
                styleClass="any-button-text"
                onClick={() => (this.saved = false)}
              ></any-button>
            </any-card>
            <p class="card-demo-state">Order #1042 is {this.saved ? "confirmed" : "pending"}</p>
          </div>
        );
      case "grid":
        return (
          <div class="full-card">
            <div class="card-demo-grid">
              {PLANS.map((plan) => (
                <any-card header={plan.name} subtitle={plan.price}>
                  <p>{plan.text}</p>
                  <any-button
                    slot="footer"
                    label={plan.id === this.plan ? "Current plan" : `Choose ${plan.name}`}
                    disabled={plan.id === this.plan}
                    styleClass={plan.id === this.plan ? undefined : "any-button-outlined"}
                    onClick={() => (this.plan = plan.id)}
                  ></any-button>
                </any-card>
              ))}
            </div>
            <p class="card-demo-state">Selected plan: {PLANS.find((plan) => plan.id === this.plan).name}</p>
          </div>
        );
      case "tokens":
        return (
          <div class="full-card card-demo-row">
            <any-card
              class="card-demo-card"
              header="Flat"
              subtitle="No shadow, a primary border"
              anyStyle={{ "--cardShadow": "none", "--cardBorder": "1px solid var(--primary-color)" }}
            >
              <p>Tokens set on the card change its look without a stylesheet of its own.</p>
            </any-card>
            <any-card
              class="card-demo-card"
              header="Raised"
              subtitle="Rounder corners, a deeper shadow"
              anyStyle={{ "--cardRadius": "1rem", "--cardShadow": "0 12px 32px rgb(0 0 0 / 14%)", "--cardBorder": "0" }}
            >
              <p>A 1rem radius and a deeper shadow lift the card off the page.</p>
            </any-card>
            <any-card
              class="card-demo-card"
              header="Tinted"
              subtitle="A highlight background"
              anyStyle={{
                "--cardBg": "var(--any-highlight-bg)",
                "--cardColor": "var(--any-highlight-text)",
                "--cardTitleColor": "var(--any-highlight-text)",
                "--cardSubtitleColor": "var(--any-highlight-text)",
              }}
            >
              <p>Seed tokens keep it right in light and dark themes.</p>
            </any-card>
          </div>
        );
      default:
        return (
          <div class="full-card card-demo-center">
            <any-card class="card-demo-card" header="Simple card" subtitle="Card subtitle">
              <p>
                A card groups related content: a title, a subtitle and the content, in a padded panel with a border
                and a soft shadow.
              </p>
            </any-card>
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
          <app-code code={this.code} selector="any-card"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "media":
        return (
          <p>
            The <code>header</code> slot puts media such as an image above the body, edge to edge under the rounded
            corners, and the <code>footer</code> slot holds actions. A section without content is left out.
          </p>
        );
      case "slots":
        return (
          <p>
            The <code>title</code> and <code>subtitle</code> slots take markup and win over the props: slot a heading
            to put the card in the page's outline, or a Tag next to the subtitle. Card adds no roles and no tab stop,
            so the content keeps its own keyboard order.
          </p>
        );
      case "grid":
        return (
          <p>
            A card fills the height of its grid cell and its footer stays at the bottom, so the actions of cards in a
            row line up whatever the length of their content.
          </p>
        );
      case "tokens":
        return (
          <p>
            <code>--cardBg</code>, <code>--cardColor</code>, <code>--cardTitleColor</code>,{" "}
            <code>--cardSubtitleColor</code>, <code>--cardBorder</code>, <code>--cardRadius</code>,{" "}
            <code>--cardShadow</code>, <code>--cardPadding</code> and <code>--cardGap</code> change the look; they
            default to the seed tokens, so a card follows the theme in light and dark.
          </p>
        );
      default:
        return (
          <p>
            A card is a content container. <code>header</code> and <code>subtitle</code> are plain text for the title
            and the subtitle, and the default slot holds the content.
          </p>
        );
    }
  }
}
