import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "rating-demo",
  shadow: false,
  scoped: true,
})
export class RatingDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  @State() value: number | null = null;
  /** stars section */
  @State() score: number | null = 7;
  /** cancel section */
  @State() kept: number | null = 4;
  /** icons section */
  @State() hearts: number | null = 3;
  /** form section */
  @State() status = "Rate your stay and send the review.";

  private get code(): any {
    switch (this.textId) {
      case "stars":
        return {
          basic: `<any-rating stars="10" value="7"></any-rating>`,
          html: `<div class="full-card rating-demo-panel">
  <label for="score">How likely are you to recommend us?</label>
  <any-rating id="score" name="score" stars="10" value="7"></any-rating>
  <p id="state" class="rating-demo-state">Score: 7 of 10</p>
</div>`,
          javascript: `const score = document.getElementById("score");
const state = document.getElementById("state");

score.addEventListener("valueChange", (event) => {
  state.textContent = event.detail === null ? "Score: none" : \`Score: \${event.detail} of 10\`;
});`,
        };
      case "cancel":
        return {
          basic: `<any-rating value="4" cancel="false"></any-rating>`,
          html: `<div class="full-card rating-demo-grid">
  <label for="kept">Picking again keeps the score</label>
  <any-rating id="kept" value="4" cancel="false"></any-rating>

  <label for="average">Average of 128 reviews</label>
  <any-rating id="average" value="4" readonly></any-rating>
</div>`,
          javascript: `const kept = document.getElementById("kept");
const average = document.getElementById("average");

// cancel = false: the current star, Backspace and Delete no longer clear the score
kept.addEventListener("valueChange", (event) => console.log("score", event.detail));
// readonly shows a score that cannot change, and still takes the focus
console.log(average.value); // 4`,
        };
      case "icons":
        return {
          basic: `<any-rating selected-icon="fa-solid:heart" unselected-icon="fa-regular:heart"></any-rating>`,
          html: `<style>
  #hearts::part(starSelected) {
    color: #e11d48;
  }
</style>
<div class="full-card rating-demo-panel">
  <label for="hearts">How much did you like it?</label>
  <any-rating id="hearts" value="3" selected-icon="fa-solid:heart" unselected-icon="fa-regular:heart"></any-rating>
  <p id="state" class="rating-demo-state">Hearts: 3</p>
</div>`,
          javascript: `const hearts = document.getElementById("hearts");
const state = document.getElementById("state");

// any Iconify icon; the starSelected part takes its own color
hearts.addEventListener("valueChange", (event) => {
  state.textContent = \`Hearts: \${event.detail ?? 0}\`;
});`,
        };
      case "form":
        return {
          basic: `<any-rating name="stay" required></any-rating>`,
          html: `<form id="review" class="full-card rating-demo-panel">
  <label for="stay">Your stay</label>
  <any-rating id="stay" name="stay" required></any-rating>
  <any-button type="submit" label="Send review"></any-button>
  <p id="status" class="rating-demo-state">Rate your stay and send the review.</p>
</form>`,
          javascript: `const form = document.getElementById("review");
const status = document.getElementById("status");

// required keeps an unrated form from submitting, as a native control does
form.addEventListener("submit", (event) => {
  event.preventDefault();
  status.textContent = \`Sent: \${new FormData(form).get("stay")} of 5 stars\`;
});`,
        };
      case "disabled":
        return {
          basic: `<any-rating value="3" disabled></any-rating>`,
          html: `<div class="full-card rating-demo-panel">
  <label for="disabled-rating">Disabled</label>
  <any-rating id="disabled-rating" value="3" disabled></any-rating>
</div>`,
          javascript: `const rating = document.getElementById("disabled-rating");

// a disabled rating takes no click, key or focus and is left out of the form
rating.disabled = true;
console.log(rating.value); // 3`,
        };
      default:
        return {
          basic: `<any-rating></any-rating>`,
          html: `<div class="full-card rating-demo-panel">
  <label for="rating">Rating</label>
  <any-rating id="rating" name="rating"></any-rating>
  <p id="state" class="rating-demo-state">Value: none</p>
</div>`,
          javascript: `const rating = document.getElementById("rating");
const state = document.getElementById("state");

rating.addEventListener("valueChange", (event) => {
  state.textContent = \`Value: \${event.detail ?? "none"}\`;
});`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "stars":
        return (
          <div class="full-card rating-demo-panel">
            <label htmlFor="rating-stars">How likely are you to recommend us?</label>
            <any-rating
              id="rating-stars"
              name="score"
              stars={10}
              value={this.score}
              onValueChange={(event: CustomEvent<number | null>) => (this.score = event.detail)}
            ></any-rating>
            <p class="rating-demo-state">
              Score: <strong>{this.score === null ? "none" : `${this.score} of 10`}</strong>
            </p>
          </div>
        );
      case "cancel":
        return (
          <div class="full-card rating-demo-grid">
            <label htmlFor="rating-kept">Picking again keeps the score</label>
            <any-rating
              id="rating-kept"
              value={this.kept}
              cancel={false}
              onValueChange={(event: CustomEvent<number | null>) => (this.kept = event.detail)}
            ></any-rating>
            <p class="rating-demo-state">
              Score: <strong>{this.kept}</strong>
            </p>
            <label htmlFor="rating-average">Average of 128 reviews</label>
            <any-rating id="rating-average" value={4} readonly></any-rating>
          </div>
        );
      case "icons":
        return (
          <div class="full-card rating-demo-panel">
            <label htmlFor="rating-hearts">How much did you like it?</label>
            <any-rating
              id="rating-hearts"
              class="rating-demo-hearts"
              value={this.hearts}
              selectedIcon="fa-solid:heart"
              unselectedIcon="fa-regular:heart"
              onValueChange={(event: CustomEvent<number | null>) => (this.hearts = event.detail)}
            ></any-rating>
            <p class="rating-demo-state">
              Hearts: <strong>{this.hearts ?? 0}</strong>
            </p>
          </div>
        );
      case "form":
        return (
          <form
            class="full-card rating-demo-panel"
            onSubmit={(event) => {
              event.preventDefault();
              this.status = `Sent: ${new FormData(event.target as HTMLFormElement).get("stay")} of 5 stars`;
            }}
          >
            <label htmlFor="rating-stay">Your stay</label>
            <any-rating id="rating-stay" name="stay" required></any-rating>
            <any-button type="submit" label="Send review"></any-button>
            <p class="rating-demo-state">{this.status}</p>
          </form>
        );
      case "disabled":
        return (
          <div class="full-card rating-demo-panel">
            <label htmlFor="rating-disabled">Disabled</label>
            <any-rating id="rating-disabled" value={3} disabled></any-rating>
          </div>
        );
      default:
        return (
          <div class="full-card rating-demo-panel">
            <label htmlFor="rating-basic">Rating</label>
            <any-rating
              id="rating-basic"
              name="rating"
              value={this.value}
              onValueChange={(event: CustomEvent<number | null>) => (this.value = event.detail)}
            ></any-rating>
            <p class="rating-demo-state">
              Value: <strong>{this.value ?? "none"}</strong>
            </p>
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
          <app-code code={this.code} selector="any-rating"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "stars":
        return (
          <p>
            <code>stars</code> sets the number of stars. A value outside the range is clamped to it and a fraction is
            rounded; a digit key picks that star directly.
          </p>
        );
      case "cancel":
        return (
          <p>
            By default picking the current star again, Backspace, Delete or 0 clears the score. With{" "}
            <code>cancel="false"</code> a score stays once picked; <code>readonly</code> shows a score that cannot change.
          </p>
        );
      case "icons":
        return (
          <p>
            <code>selectedIcon</code> and <code>unselectedIcon</code> take Iconify names instead of the built-in star.
            The selected stars follow the theme's primary color, and the <code>starSelected</code> part can give
            them their own.
          </p>
        );
      case "form":
        return (
          <p>
            Rating is a form control: it submits the score under <code>name</code> and <code>required</code> keeps the
            form from submitting until a star is picked.
          </p>
        );
      case "disabled":
        return (
          <p>
            A <code>disabled</code> rating takes no click, key or focus and is left out of the form.
          </p>
        );
      default:
        return (
          <p>
            Rating takes a score from 1 to 5. Click or tap a star; the stars form a radio group, so Tab reaches them once
            and the arrow keys, Home and End change the score. Hovering previews it.
          </p>
        );
    }
  }
}
