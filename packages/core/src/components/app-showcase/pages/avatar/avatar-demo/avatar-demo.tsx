import { Component, Host, Prop, State, h } from "@stencil/core";

const PORTRAIT = (index: number) => `assets/images/avatar/person-${index}.svg`;

/** The members of the group demo: a portrait or initials each. */
const MEMBERS = [
  { name: "Mila Novak", image: PORTRAIT(1) },
  { name: "Jonas Berg", image: PORTRAIT(2) },
  { name: "Sara Ilić", label: "SI" },
  { name: "Theo Lang", image: PORTRAIT(4) },
  { name: "Nina Park", image: PORTRAIT(5) },
  { name: "Omar Haddad", label: "OH" },
  { name: "Lena Vogel", image: PORTRAIT(6) },
];

const MAX_OPTIONS = [
  { label: "All", value: 0 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "5", value: 5 },
];

/** An image URL that does not exist, for the fallback demo. */
const MISSING_IMAGE = "assets/images/avatar/missing.png";

@Component({
  tag: "avatar-demo",
  shadow: false,
  scoped: true,
})
export class AvatarDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** fallback section */
  @State() imageUrl: string = MISSING_IMAGE;
  @State() failures: string[] = [];

  /** group section */
  @State() max = 3;

  private onImageError = (event: CustomEvent<{ image: string }>) => {
    this.failures = [...this.failures, event.detail.image];
  };

  private get code(): any {
    switch (this.textId) {
      case "size-shape":
        return {
          basic: `<any-avatar label="MN" size="large" shape="circle"></any-avatar>`,
          html: `<div class="full-card avatar-demo-grid">
  <any-avatar label="MN" aria-label="Mila Novak"></any-avatar>
  <any-avatar label="MN" aria-label="Mila Novak" size="large"></any-avatar>
  <any-avatar label="MN" aria-label="Mila Novak" size="xlarge"></any-avatar>
  <any-avatar icon="fa-solid:user" shape="circle"></any-avatar>
  <any-avatar icon="fa-solid:user" size="large" shape="circle"></any-avatar>
  <any-avatar icon="fa-solid:user" size="xlarge" shape="circle"></any-avatar>
  <any-avatar label="MN" style="--avatarSize: 5rem; --avatarBg: var(--primary-color); --avatarColor: var(--primary-color-text)"></any-avatar>
</div>`,
          javascript: `// size is normal (2rem), large (3rem) or xlarge (4rem); --avatarSize sets any other size.
const avatar = document.createElement("any-avatar");
avatar.label = "MN";
avatar.ariaLabel = "Mila Novak";
avatar.size = "xlarge";
avatar.shape = "circle";
avatar.style.setProperty("--avatarBg", "var(--primary-color)");
avatar.style.setProperty("--avatarColor", "var(--primary-color-text)");
document.querySelector(".avatar-demo-grid").append(avatar);`,
        };
      case "fallback":
        return {
          basic: `<any-avatar image="assets/images/avatar/missing.png" label="JB" aria-label="Jonas Berg"></any-avatar>`,
          html: `<div class="full-card avatar-demo-panel">
  <any-avatar
    id="profile"
    image="${MISSING_IMAGE}"
    label="JB"
    aria-label="Jonas Berg"
    size="xlarge"
    shape="circle"
  ></any-avatar>
  <any-button id="retry" label="Load another image" icon="fa-solid:sync"></any-button>
  <p id="state" class="avatar-demo-state">No image error yet</p>
</div>`,
          javascript: `const avatar = document.getElementById("profile");
const state = document.getElementById("state");

// The image failed: the avatar already shows its label, the page only reports it.
avatar.addEventListener("aOnImageError", (event) => {
  state.textContent = \`Image failed: \${event.detail.image}. Showing the initials.\`;
});

// A new image is tried again.
document.getElementById("retry").addEventListener("click", () => {
  avatar.image = "${PORTRAIT(2)}";
  state.textContent = "Showing the new image";
});`,
        };
      case "badge":
        return {
          basic: `<any-avatar label="MN" aria-label="Mila Novak">
  <any-badge slot="badge" value="4" severity="danger"></any-badge>
</any-avatar>`,
          html: `<div class="full-card avatar-demo-grid">
  <any-avatar image="${PORTRAIT(1)}" image-alt="Mila Novak, 4 unread messages" size="large" shape="circle">
    <any-badge slot="badge" value="4" severity="danger"></any-badge>
  </any-avatar>
  <any-avatar label="SI" aria-label="Sara Ilić, online" size="large">
    <any-badge slot="badge" dot severity="success"></any-badge>
  </any-avatar>
  <any-avatar icon="fa-solid:bell" aria-label="Notifications, 12 new" size="large" shape="circle">
    <any-badge slot="badge" value="12"></any-badge>
  </any-avatar>
</div>`,
          javascript: `// The badge sits on the corner of the box, or of the circle for a round avatar.
const avatar = document.querySelector("any-avatar");
const badge = document.createElement("any-badge");
badge.slot = "badge";
badge.value = "4";
badge.severity = "danger";
avatar.append(badge);
// The badge is not part of the avatar's name: say it in ariaLabel or imageAlt.
avatar.imageAlt = "Mila Novak, 4 unread messages";`,
        };
      case "group":
        return {
          basic: `<any-avatar-group max="3">
  <any-avatar image="${PORTRAIT(1)}" image-alt="Mila Novak" shape="circle"></any-avatar>
  <any-avatar image="${PORTRAIT(2)}" image-alt="Jonas Berg" shape="circle"></any-avatar>
  <any-avatar label="SI" aria-label="Sara Ilić" shape="circle"></any-avatar>
  <any-avatar image="${PORTRAIT(4)}" image-alt="Theo Lang" shape="circle"></any-avatar>
</any-avatar-group>`,
          html: `<div class="full-card avatar-demo-panel">
  <any-select-button id="max" aria-label="Avatars shown" allow-empty="false"></any-select-button>
  <any-avatar-group id="members" max="3" aria-label="Project members">
${MEMBERS.map(
  (member) =>
    `    <any-avatar ${member.image ? `image="${member.image}" image-alt="${member.name}"` : `label="${member.label}" aria-label="${member.name}"`} size="large" shape="circle"></any-avatar>`
).join("\n")}
  </any-avatar-group>
  <p id="state" class="avatar-demo-state"></p>
</div>`,
          javascript: `const group = document.getElementById("members");
const select = document.getElementById("max");
const state = document.getElementById("state");
const count = group.querySelectorAll("any-avatar").length;

select.options = [
  { label: "All", value: 0 },
  { label: "2", value: 2 },
  { label: "3", value: 3 },
  { label: "5", value: 5 },
];
select.value = 3;

const show = (max) => {
  // max = null shows every avatar; otherwise a "+N" avatar counts the rest
  group.max = max || null;
  const shown = max ? Math.min(max, count) : count;
  state.textContent = \`Showing \${shown} of \${count}\${count > shown ? \`, +\${count - shown}\` : ""}\`;
};
select.addEventListener("valueChange", (event) => show(event.detail.value));
show(select.value);`,
        };
      default:
        return {
          basic: `<any-avatar label="MN" aria-label="Mila Novak"></any-avatar>`,
          html: `<div class="full-card avatar-demo-grid">
  <any-avatar image="${PORTRAIT(1)}" image-alt="Mila Novak" size="large"></any-avatar>
  <any-avatar label="MN" aria-label="Mila Novak" size="large"></any-avatar>
  <any-avatar icon="fa-solid:user" size="large"></any-avatar>
</div>`,
          javascript: `// An image wins over the label, the label over the icon.
const avatar = document.createElement("any-avatar");
avatar.image = "${PORTRAIT(1)}";
avatar.imageAlt = "Mila Novak";
avatar.label = "MN";
avatar.size = "large";
document.querySelector(".avatar-demo-grid").append(avatar);`,
        };
    }
  }

  private renderDemo() {
    switch (this.textId) {
      case "size-shape":
        return (
          <div class="full-card avatar-demo-grid">
            {(["normal", "large", "xlarge"] as const).map((size) => (
              <figure class="avatar-demo-item">
                <any-avatar label="MN" ariaLabel="Mila Novak" size={size}></any-avatar>
                <figcaption>{size}</figcaption>
              </figure>
            ))}
            {(["normal", "large", "xlarge"] as const).map((size) => (
              <figure class="avatar-demo-item">
                <any-avatar icon="fa-solid:user" size={size} shape="circle"></any-avatar>
                <figcaption>{size}, circle</figcaption>
              </figure>
            ))}
            <figure class="avatar-demo-item">
              <any-avatar
                label="MN"
                ariaLabel="Mila Novak"
                anyStyle={{
                  "--avatarSize": "5rem",
                  "--avatarBg": "var(--primary-color)",
                  "--avatarColor": "var(--primary-color-text)",
                }}
              ></any-avatar>
              <figcaption>5rem, primary</figcaption>
            </figure>
          </div>
        );
      case "fallback":
        return (
          <div class="full-card avatar-demo-panel">
            <any-avatar
              image={this.imageUrl}
              label="JB"
              ariaLabel="Jonas Berg"
              size="xlarge"
              shape="circle"
              onAOnImageError={this.onImageError}
            ></any-avatar>
            <any-button
              label={this.imageUrl === MISSING_IMAGE ? "Load another image" : "Break the image again"}
              icon="fa-solid:sync"
              onClick={() => (this.imageUrl = this.imageUrl === MISSING_IMAGE ? PORTRAIT(2) : MISSING_IMAGE)}
            ></any-button>
            <p class="avatar-demo-state" aria-live="polite">
              {this.imageUrl !== MISSING_IMAGE
                ? "Showing the image"
                : this.failures.length
                  ? `Image failed: ${this.failures[this.failures.length - 1]}. Showing the initials (${this.failures.length} ${this.failures.length === 1 ? "error" : "errors"}).`
                  : "Loading the image…"}
            </p>
          </div>
        );
      case "badge":
        return (
          <div class="full-card avatar-demo-grid">
            <any-avatar image={PORTRAIT(1)} imageAlt="Mila Novak, 4 unread messages" size="large" shape="circle">
              <any-badge slot="badge" value="4" severity="danger"></any-badge>
            </any-avatar>
            <any-avatar label="SI" ariaLabel="Sara Ilić, online" size="large">
              <any-badge slot="badge" dot severity="success"></any-badge>
            </any-avatar>
            <any-avatar icon="fa-solid:bell" ariaLabel="Notifications, 12 new" size="large" shape="circle">
              <any-badge slot="badge" value="12"></any-badge>
            </any-avatar>
          </div>
        );
      case "group": {
        const shown = this.max ? Math.min(this.max, MEMBERS.length) : MEMBERS.length;
        return (
          <div class="full-card avatar-demo-panel">
            <any-select-button
              ariaLabel="Avatars shown"
              options={MAX_OPTIONS}
              value={this.max}
              allowEmpty={false}
              onValueChange={(event: CustomEvent<{ value: number }>) => (this.max = event.detail.value)}
            ></any-select-button>
            <any-avatar-group max={this.max || null} ariaLabel="Project members">
              {MEMBERS.map((member) =>
                member.image ? (
                  <any-avatar image={member.image} imageAlt={member.name} size="large" shape="circle"></any-avatar>
                ) : (
                  <any-avatar label={member.label} ariaLabel={member.name} size="large" shape="circle"></any-avatar>
                )
              )}
            </any-avatar-group>
            <p class="avatar-demo-state">
              Showing {shown} of {MEMBERS.length}
              {MEMBERS.length > shown ? `, +${MEMBERS.length - shown}` : ""}
            </p>
          </div>
        );
      }
      default:
        return (
          <div class="full-card avatar-demo-grid">
            <figure class="avatar-demo-item">
              <any-avatar image={PORTRAIT(1)} imageAlt="Mila Novak" size="large"></any-avatar>
              <figcaption>Image</figcaption>
            </figure>
            <figure class="avatar-demo-item">
              <any-avatar label="MN" ariaLabel="Mila Novak" size="large"></any-avatar>
              <figcaption>Label</figcaption>
            </figure>
            <figure class="avatar-demo-item">
              <any-avatar icon="fa-solid:user" size="large"></any-avatar>
              <figcaption>Icon</figcaption>
            </figure>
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
          <app-code code={this.code} selector={this.textId === "group" ? "any-avatar-group" : "any-avatar"}></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "size-shape":
        return (
          <p>
            <code>size</code> is <code>normal</code> (2rem), <code>large</code> (3rem) or <code>xlarge</code> (4rem) and{" "}
            <code>shape</code> is <code>square</code> or <code>circle</code>. <code>--avatarSize</code> sets any other
            size (on the element, in CSS or through <code>anyStyle</code>), <code>--avatarBg</code> and{" "}
            <code>--avatarColor</code> the colors; the label and the icon follow the size.
          </p>
        );
      case "fallback":
        return (
          <p>
            An image that fails to load gives way to the label, or to the icon without one, and the avatar emits{" "}
            <code>aOnImageError</code>. A new <code>image</code> is tried again.
          </p>
        );
      case "badge":
        return (
          <p>
            A badge in the <code>badge</code> slot sits on the top corner, of the circle for a round avatar. It is not
            part of the avatar's name, so say what it means in <code>ariaLabel</code> or <code>imageAlt</code>.
          </p>
        );
      case "group":
        return (
          <p>
            <code>any-avatar-group</code> overlaps its avatars with a ring in the background color. With{" "}
            <code>max</code> it shows that many and counts the rest with a "+N" avatar of the first one's size and
            shape, named "3 more" (the <code>moreItems</code> translation). Name the group with <code>ariaLabel</code>.
          </p>
        );
      default:
        return (
          <p>
            An avatar shows an <code>image</code>, a <code>label</code> (initials) or an <code>icon</code>, in that
            order. It is one image for assistive technology, named by <code>ariaLabel</code>, the image's{" "}
            <code>imageAlt</code> or the label, and never takes the focus.
          </p>
        );
    }
  }
}
