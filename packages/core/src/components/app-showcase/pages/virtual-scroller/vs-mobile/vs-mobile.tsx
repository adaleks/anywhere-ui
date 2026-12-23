import { Component, Host, Prop, State, h } from "@stencil/core";

const TOTAL = 5000;
const FIRST = ["Ana", "Marko", "Jelena", "Luka", "Mila", "Nikola", "Sara", "Petar", "Ivana", "Stefan"];
const LAST = ["Petrović", "Jovanović", "Nikolić", "Ilić", "Marković", "Đorđević", "Stojanović", "Pavlović"];

/** Contact `index`, the same on every visit (the "server" the lazy list loads from). */
const contact = (index: number) => {
  const first = FIRST[index % FIRST.length];
  const last = LAST[Math.floor(index / FIRST.length) % LAST.length];
  return {
    name: `${first} ${last}`,
    initials: `${first[0]}${last[0]}`,
    phone: `+381 6${index % 10} ${String(100000 + ((index * 7919) % 900000)).replace(/(\d{3})(\d{3})/, "$1 $2")}`,
  };
};

@Component({
  tag: "vs-mobile",
  styleUrl: "vs-mobile.scss",
  shadow: false,
  scoped: true,
})
export class VsMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() items: any[] = Array.from({ length: TOTAL });

  @State() loaded = 0;

  @State() lastPage: number = null;

  @State() opened: string = null;

  code: any = {
    basic: `<any-virtual-scroller lazy="true" scroller-height="22rem" item-size="56" device-mode="mobile">
  <div slot="item">#=item.name#</div>
  <div slot="loadingItem">Loading…</div>
</any-virtual-scroller>`,

    html: `<div class="full-card">
  <any-virtual-scroller id="contacts" lazy="true" scroller-height="22rem" item-size="56" device-mode="mobile">
    <div slot="item">
      <div class="contact">
        <span class="contact__avatar">#=item.initials#</span>
        <span class="contact__name">#=item.name#</span>
        <span class="contact__phone">#=item.phone#</span>
      </div>
    </div>
    <div slot="loadingItem">
      <div class="contact contact--loading">Loading…</div>
    </div>
  </any-virtual-scroller>
  <p>Rows loaded: <strong id="contacts-state">0</strong></p>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Momentum scrolling that stays in the list on phones and tablets.
setDeviceMode("auto");

const total = 5000;
const first = ["Ana", "Marko", "Jelena", "Luka", "Mila"];
const last = ["Petrović", "Jovanović", "Nikolić", "Ilić"];
const contact = (index) => {
  const name = first[index % first.length] + " " + last[index % last.length];
  return { name, initials: name.split(" ").map((part) => part[0]).join(""), phone: "+381 60 " + (100000 + index) };
};

const scroller = document.getElementById("contacts");
const state = document.getElementById("contacts-state");
let loaded = 0;
scroller.items = Array.from({ length: total });

// Emitted once a fling settles, for the page it settled on.
scroller.addEventListener("aOnLazyLoad", (event) => {
  const { first: start, rows } = event.detail;
  setTimeout(() => {
    const next = [...scroller.items];
    for (let index = start; index < Math.min(start + rows, total); index++) {
      if (!next[index]) loaded++;
      next[index] = contact(index);
    }
    scroller.items = next;
    state.textContent = String(loaded);
  }, 400);
});

scroller.addEventListener("aOnItemClick", (event) => {
  console.log("opened", scroller.items[event.detail.index]?.name);
});`,
  };

  private onLazyLoad = (event: CustomEvent) => {
    const { first, rows } = event.detail;
    this.lastPage = first;
    window.setTimeout(() => {
      const next = [...this.items];
      let added = 0;
      for (let index = first; index < Math.min(first + rows, TOTAL); index++) {
        if (!next[index]) added++;
        next[index] = contact(index);
      }
      this.loaded += added;
      this.items = next;
    }, 400);
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the list scrolls with momentum and keeps the
              scroll to itself: reaching its end does not drag the page along.
              Every row is at least a touch target tall, and a lazy list asks
              for its page once a fling settles, so a fast swipe through
              thousands of rows loads only the page it stops on.
            </p>
          </app-docsectiontext>
          <div class="full-card vs-mobile">
            <any-virtual-scroller
              class="vs-mobile__list"
              scrollerHeight="22rem"
              itemSize={56}
              lazy={true}
              deviceMode="mobile"
              items={this.items}
              onAOnLazyLoad={this.onLazyLoad}
              onAOnItemClick={(event) => (this.opened = this.items[event.detail.index]?.name ?? null)}
            >
              <div slot="header">Contacts</div>
              <div slot="item">
                <div class="contact">
                  <span class="contact__avatar">#=item.initials#</span>
                  <span class="contact__name">#=item.name#</span>
                  <span class="contact__phone">#=item.phone#</span>
                </div>
              </div>
              <div slot="loadingItem">
                <div class="contact contact--loading">
                  <span class="contact__avatar"></span>
                  <span class="contact__name">Loading…</span>
                </div>
              </div>
            </any-virtual-scroller>
            <p class="vs-mobile__state">
              Rows loaded: <strong>{this.loaded}</strong> of {TOTAL}
              {this.lastPage !== null && <span> · last page from row {this.lastPage}</span>}
              <br />
              Opened: <strong>{this.opened ?? "none"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="vs-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
