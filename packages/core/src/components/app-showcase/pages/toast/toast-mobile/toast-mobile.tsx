import { Component, Host, Prop, State, h } from "@stencil/core";
import { toast } from "../../../../../utils/toast";
import type { ToastMessage } from "../../../../../utils/toast";

const GROUP = "mobile";

const MESSAGES: ToastMessage[] = [
  { severity: "success", summary: "Photo uploaded", detail: "IMG_2024.jpg is now in your album." },
  { severity: "info", summary: "New comment", detail: "Ana replied to your post." },
  { severity: "warning", summary: "Storage almost full", detail: "You have 200 MB left." },
  { severity: "error", summary: "Upload failed", detail: "Check your connection and try again." },
];

@Component({
  tag: "toast-mobile",
  styleUrl: "toast-mobile.scss",
  shadow: false,
  scoped: true,
})
export class ToastMobile {
  @Prop() textId: string;

  @Prop() textTitle: string;

  @State() position: "top-center" | "bottom-center" = "bottom-center";

  @State() onScreen = 0;

  @State() queued = 0;

  private next = 0;

  private unsubscribe?: () => void;

  code: any = {
    basic: `<any-toast device-mode="mobile" position="bottom-center"></any-toast>`,

    html: `<div class="full-card flex flex-column align-items-center gap-3">
  <div class="flex flex-wrap justify-content-center gap-2">
    <any-button id="show-one" label="Show a message"></any-button>
    <any-button id="show-five" label="Show five" style-class="any-button-secondary"></any-button>
  </div>
  <p>Messages: <span id="toast-count">0</span></p>
</div>

<any-toast id="phone-toast" device-mode="mobile" position="bottom-center" mobile-stack-limit="3"></any-toast>`,

    javascript: `import { setDeviceMode, toast } from "@anywhere-ui/core";

// Full-width messages with swipe to dismiss on phones and tablets.
setDeviceMode("auto");

const count = document.getElementById("toast-count");
const messages = [
  { severity: "success", summary: "Photo uploaded", detail: "IMG_2024.jpg is now in your album." },
  { severity: "info", summary: "New comment", detail: "Ana replied to your post." },
  { severity: "warning", summary: "Storage almost full", detail: "You have 200 MB left." },
  { severity: "error", summary: "Upload failed", detail: "Check your connection and try again." },
];
let next = 0;

const showNext = () => toast.show({ ...messages[next++ % messages.length], life: 6000 });

document.getElementById("show-one").addEventListener("click", showNext);
document.getElementById("show-five").addEventListener("click", () => {
  for (let i = 0; i < 5; i++) showNext();
});

// at most three messages are on screen; the rest wait their turn
toast.subscribe((list) => (count.textContent = String(list.length)));`,
  };

  connectedCallback() {
    this.unsubscribe = toast.subscribe((messages) => {
      const own = messages.filter((message) => message.group === GROUP);
      this.onScreen = Math.min(own.length, 3);
      this.queued = Math.max(0, own.length - 3);
    });
  }

  disconnectedCallback() {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }

  private show(count = 1) {
    for (let i = 0; i < count; i++) {
      toast.show({ ...MESSAGES[this.next++ % MESSAGES.length], group: GROUP, life: 6000 });
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            <p>
              In mobile mode the messages span the screen width at the top or
              bottom edge (by <code>position</code>) and keep clear of the notch
              and the home indicator. The close button has a touch-sized hit
              area, a sideways swipe dismisses a message, and a finger resting
              on it holds its <code>life</code>. At most{" "}
              <code>mobileStackLimit</code> messages (3) are on screen at once,
              so the stack never covers the page; the newest stay visible and
              the others appear as they close.
            </p>
            <p>
              This demo renders its own <code>any-toast</code> with{" "}
              <code>group="mobile"</code>, so its messages stay out of the
              other renderer on the page.
            </p>
          </app-docsectiontext>
          <div class="full-card toast-mobile">
            <div class="toast-mobile__actions">
              <any-button label="Show a message" onClick={() => this.show()}></any-button>
              <any-button
                label="Show five"
                styleClass="any-button-secondary"
                onClick={() => this.show(5)}
              ></any-button>
              <any-button
                label={this.position === "bottom-center" ? "Move to top" : "Move to bottom"}
                styleClass="any-button-outlined"
                onClick={() =>
                  (this.position =
                    this.position === "bottom-center" ? "top-center" : "bottom-center")
                }
              ></any-button>
            </div>
            <p class="toast-mobile__state">
              On screen: <strong>{this.onScreen}</strong> · waiting:{" "}
              <strong>{this.queued}</strong> · position: <strong>{this.position}</strong>
            </p>
          </div>
          <any-toast
            group={GROUP}
            deviceMode="mobile"
            position={this.position}
            mobileStackLimit={3}
          ></any-toast>
          <app-code code={this.code} selector="toast-mobile"></app-code>
        </section>
      </Host>
    );
  }
}
