import { Component, Host, Prop, h } from "@stencil/core";

@Component({
  tag: "progress-spinner-mobile",
  styleUrl: "progress-spinner-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ProgressSpinnerMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  code: any = {
    basic: `<any-progress-spinner device-mode="mobile"></any-progress-spinner>`,

    html: `<div class="full-card flex align-items-center justify-content-center gap-3">
  <any-progress-spinner device-mode="desktop" aria-label="Loading on desktop"></any-progress-spinner>
  <any-progress-spinner device-mode="mobile" aria-label="Loading on a phone"></any-progress-spinner>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// A 3rem spinner on phones and tablets, 2.5rem on the desktop.
setDeviceMode("auto");

const spinner = document.querySelector("any-progress-spinner");
console.log(spinner.getAttribute("data-any-device-mode"));`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the spinner is 3rem instead of 2.5rem, to sit with the larger mobile text, in light and
              dark themes. A size the app sets with <code>--progressSpinnerSize</code> wins in both modes.
            </p>
          </app-docsectiontext>
          <div class="full-card progress-spinner-mobile">
            <figure class="progress-spinner-mobile__item">
              <any-progress-spinner deviceMode="desktop" ariaLabel="Loading on desktop"></any-progress-spinner>
              <figcaption>Desktop, 2.5rem</figcaption>
            </figure>
            <figure class="progress-spinner-mobile__item">
              <any-progress-spinner deviceMode="mobile" ariaLabel="Loading on a phone"></any-progress-spinner>
              <figcaption>Mobile, 3rem</figcaption>
            </figure>
          </div>
          <app-code code={this.code} selector="progress-spinner-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
