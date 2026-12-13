import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({ tag: "progress-bar-animated", shadow: false, scoped: true })
export class ProgressBarAnimated {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() value = 0;
  @State() running = false;
  private timer: any;

  public code: any = {
    basic: `<any-progress-bar value="45" striped animated label="Deploying"></any-progress-bar>`,
    html: `<div class="full-card">
  <any-progress-bar value="45" striped animated label="Deploying"></any-progress-bar>
</div>`,
    javascript: `const bar = document.querySelector("any-progress-bar");
bar.striped = true;
bar.animated = true;
bar.label = "Deploying";

let value = 0;
const timer = setInterval(() => {
  value = Math.min(100, value + 5);
  bar.value = value;
  if (value === 100) clearInterval(timer);
}, 250);`,
  };

  disconnectedCallback() {
    clearInterval(this.timer);
  }

  private start() {
    clearInterval(this.timer);
    this.running = true;
    this.timer = setInterval(() => {
      this.value = Math.min(100, this.value + 4);
      if (this.value >= 100) this.stop();
    }, 250);
  }

  private stop() {
    clearInterval(this.timer);
    this.running = false;
  }

  private reset() {
    this.stop();
    this.value = 0;
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>Animated stripes and a live value make progress feel active without hiding the real value.</p>
          </app-docsectiontext>
          <div class="full-card">
            <any-progress-bar
              value={this.value}
              striped
              animated
              label="Deploying"
            ></any-progress-bar>
            <div class="flex gap-2 mt-3">
              <any-button label={this.running ? "Pause" : "Start"} onClick={() => (this.running ? this.stop() : this.start())}></any-button>
              <any-button label="Reset" styleClass="any-button-text" onClick={() => this.reset()}></any-button>
            </div>
          </div>
          <app-code code={this.code} selector="progress-bar-animated"></app-code>
        </section>
      </Host>
    );
  }
}
