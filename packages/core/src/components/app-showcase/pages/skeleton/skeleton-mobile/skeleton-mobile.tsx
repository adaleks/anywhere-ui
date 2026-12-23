import { Component, Host, Prop, State, h } from "@stencil/core";

@Component({
  tag: "skeleton-mobile",
  styleUrl: "skeleton-mobile.scss",
  shadow: false,
  scoped: true,
})
export class SkeletonMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() loaded = false;

  code: any = {
    basic: `<any-skeleton shape="text" device-mode="mobile"></any-skeleton>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <div id="profile" style="width: 18rem">
    <any-skeleton shape="circle" width="3rem" device-mode="mobile"></any-skeleton>
    <any-skeleton shape="text" width="60%" device-mode="mobile"></any-skeleton>
    <any-skeleton shape="text" device-mode="mobile"></any-skeleton>
    <any-skeleton shape="text" width="80%" device-mode="mobile"></any-skeleton>
  </div>
  <any-button id="load" label="Load profile"></any-button>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Text lines sized for the 16px mobile text on phones and tablets.
setDeviceMode("auto");

const profile = document.getElementById("profile");

document.getElementById("load").addEventListener("click", () => {
  profile.innerHTML = "<strong>Ana Petrović</strong><p>Product designer in Belgrade, building calm interfaces for busy people.</p>";
});`,
  };

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode a <code>text</code> skeleton without its own{" "}
              <code>height</code> is as tall as a line of the 16px mobile text,
              so the content that replaces it does not make the layout jump.
              Other shapes keep the sizes you give them.
            </p>
          </app-docsectiontext>
          <div class="full-card skeleton-mobile">
            <div class="skeleton-mobile__card">
              {this.loaded ? (
                <div class="skeleton-mobile__profile">
                  <span class="skeleton-mobile__avatar" aria-hidden="true">AP</span>
                  <div>
                    <strong>Ana Petrović</strong>
                    <p>Product designer in Belgrade, building calm interfaces for busy people.</p>
                  </div>
                </div>
              ) : (
                <div class="skeleton-mobile__profile" aria-busy="true">
                  <any-skeleton shape="circle" width="3rem" deviceMode="mobile"></any-skeleton>
                  <div class="skeleton-mobile__lines">
                    <any-skeleton shape="text" width="60%" deviceMode="mobile"></any-skeleton>
                    <any-skeleton shape="text" deviceMode="mobile"></any-skeleton>
                    <any-skeleton shape="text" width="80%" deviceMode="mobile"></any-skeleton>
                  </div>
                </div>
              )}
            </div>
            <any-button
              label={this.loaded ? "Show placeholder" : "Load profile"}
              onClick={() => (this.loaded = !this.loaded)}
            ></any-button>
            <p class="skeleton-mobile__state">
              Profile: <strong>{this.loaded ? "loaded" : "loading"}</strong>
            </p>
          </div>
          <app-code code={this.code} selector="skeleton-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
