import { Component, Host, Prop, State, h } from "@stencil/core";

const FILTERS = ["Free shipping", "In stock", "Rating 4+", "Under $50", "Waterproof", "New arrivals"];

@Component({
  tag: "chip-mobile",
  styleUrl: "chip-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ChipMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() filters: string[] = [...FILTERS];

  @State() lastRemoved = "";

  code: any = {
    basic: `<any-chip label="In stock" device-mode="mobile" removable></any-chip>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <div id="filters" class="flex flex-wrap gap-2" style="width: 18rem">
    <any-chip label="Free shipping" device-mode="mobile" removable></any-chip>
    <any-chip label="In stock" device-mode="mobile" removable></any-chip>
    <any-chip label="Rating 4+" device-mode="mobile" removable></any-chip>
    <any-chip label="Under $50" device-mode="mobile" removable></any-chip>
    <any-chip label="Waterproof" device-mode="mobile" removable></any-chip>
    <any-chip label="New arrivals" device-mode="mobile" removable></any-chip>
  </div>
  <p>Filters applied: <span id="filter-count">6</span></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Touch-sized remove buttons on phones and tablets, compact chips elsewhere.
setDeviceMode("auto");

const filters = document.getElementById("filters");
const count = document.getElementById("filter-count");

filters.addEventListener("aOnRemove", () => {
  // the chip hides itself; count the ones still shown
  requestAnimationFrame(() => {
    count.textContent = String(filters.querySelectorAll("any-chip:not([hidden])").length);
  });
});`,
  };

  private remove(event: CustomEvent, label: string) {
    // the list renders the chips: keep the element and drop the filter instead
    event.preventDefault();
    this.filters = this.filters.filter((filter) => filter !== label);
    this.lastRemoved = label;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the chip text is larger and the remove button has
              a 44px touch area that overlaps the chip's padding instead of
              making the chip bigger. Chips wrap onto new lines in a narrow
              container, and a long label ends with an ellipsis instead of
              widening the page. Enter, Space, Backspace or Delete still remove
              a focused chip.
            </p>
          </app-docsectiontext>
          <div class="full-card chip-mobile">
            <div class="chip-mobile__list">
              {this.filters.map((filter) => (
                <any-chip
                  key={filter}
                  label={filter}
                  deviceMode="mobile"
                  removable={true}
                  onAOnRemove={(event) => this.remove(event, filter)}
                ></any-chip>
              ))}
            </div>
            <p class="chip-mobile__state">
              Filters applied: <strong>{this.filters.length}</strong>
              {this.lastRemoved && <span> · removed: <strong>{this.lastRemoved}</strong></span>}
            </p>
            <any-button
              label="Reset filters"
              styleClass="any-button-outlined"
              disabled={this.filters.length === FILTERS.length}
              onClick={() => {
                this.filters = [...FILTERS];
                this.lastRemoved = "";
              }}
            ></any-button>
          </div>
          <app-code code={this.code} selector="chip-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
