import { Component, Host, Prop, h } from "@stencil/core";

const PORTRAIT = (index: number) => `assets/images/avatar/person-${index}.svg`;

@Component({
  tag: "avatar-mobile",
  styleUrl: "avatar-mobile.scss",
  shadow: false,
  scoped: true,
})
export class AvatarMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  code: any = {
    basic: `<any-avatar label="MN" aria-label="Mila Novak" device-mode="mobile"></any-avatar>`,

    html: `<div class="full-card avatar-mobile">
  <any-avatar-group device-mode="desktop" max="3" aria-label="Project members">
    <any-avatar image="${PORTRAIT(1)}" image-alt="Mila Novak" shape="circle"></any-avatar>
    <any-avatar image="${PORTRAIT(2)}" image-alt="Jonas Berg" shape="circle"></any-avatar>
    <any-avatar label="SI" aria-label="Sara Ilić" shape="circle"></any-avatar>
    <any-avatar image="${PORTRAIT(4)}" image-alt="Theo Lang" shape="circle"></any-avatar>
  </any-avatar-group>
  <any-avatar-group device-mode="mobile" max="3" aria-label="Project members">
    <!-- the same avatars: they follow the group's mode -->
  </any-avatar-group>
</div>`,

    javascript: `import { setDeviceMode } from "@anywhere-ui/core";

// Normal avatars are 2.5rem on phones and tablets, 2rem on the desktop.
setDeviceMode("auto");

const avatar = document.querySelector("any-avatar");
console.log(avatar.getAttribute("data-any-device-mode"));`,
  };

  private group(mode: "desktop" | "mobile") {
    return (
      <any-avatar-group deviceMode={mode} max={3} ariaLabel="Project members">
        <any-avatar image={PORTRAIT(1)} imageAlt="Mila Novak" shape="circle"></any-avatar>
        <any-avatar image={PORTRAIT(2)} imageAlt="Jonas Berg" shape="circle"></any-avatar>
        <any-avatar label="SI" ariaLabel="Sara Ilić" shape="circle"></any-avatar>
        <any-avatar image={PORTRAIT(4)} imageAlt="Theo Lang" shape="circle"></any-avatar>
      </any-avatar-group>
    );
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode a normal avatar is 2.5rem instead of 2rem, for list rows on a phone; <code>large</code> and{" "}
              <code>xlarge</code> stay. The avatars of a group and its "+N" avatar follow the group's mode. A size the
              app sets with <code>--avatarSize</code> wins in both modes.
            </p>
          </app-docsectiontext>
          <div class="full-card avatar-mobile">
            <figure class="avatar-mobile__item">
              {this.group("desktop")}
              <figcaption>Desktop, 2rem</figcaption>
            </figure>
            <figure class="avatar-mobile__item">
              {this.group("mobile")}
              <figcaption>Mobile, 2.5rem</figcaption>
            </figure>
          </div>
          <app-code code={this.code} selector="avatar-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
