import { Component, Host, Prop, State, h } from "@stencil/core";

const SEVERITIES = [
  { severity: "success", text: "Your profile was saved." },
  { severity: "info", text: "Changes are saved as you type." },
  { severity: "warning", text: "Your trial ends in 3 days." },
  { severity: "error", text: "The payment could not be processed." },
  { severity: "secondary", text: "This page was last updated on 2 March." },
  { severity: "contrast", text: "Maintenance tonight from 22:00 to 23:00." },
] as const;

@Component({
  tag: "message-demo",
  shadow: false,
  scoped: true,
})
export class MessageDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  /** closable section: whether the notice is shown and what closed it last */
  @State() noticeVisible = true;
  @State() lastClose = "nothing yet";
  @State() savedVisible = false;
  @State() saves = 0;

  /** form section */
  @State() email = "";
  @State() submitted = false;

  private get code(): any {
    switch (this.textId) {
      case "severity":
        return {
          basic: `<any-message severity="success" text="Your profile was saved."></any-message>`,
          html: `<div class="full-card message-demo-stack">
  <any-message severity="success" text="Your profile was saved."></any-message>
  <any-message severity="info" text="Changes are saved as you type."></any-message>
  <any-message severity="warning" text="Your trial ends in 3 days."></any-message>
  <any-message severity="error" text="The payment could not be processed."></any-message>
  <any-message severity="secondary" text="This page was last updated on 2 March."></any-message>
  <any-message severity="contrast" text="Maintenance tonight from 22:00 to 23:00."></any-message>
</div>`,
          javascript: `const stack = document.querySelector(".message-demo-stack");
const messages = [
  ["success", "Your profile was saved."],
  ["info", "Changes are saved as you type."],
  ["warning", "Your trial ends in 3 days."],
  ["error", "The payment could not be processed."],
  ["secondary", "This page was last updated on 2 March."],
  ["contrast", "Maintenance tonight from 22:00 to 23:00."],
];
stack.replaceChildren(
  ...messages.map(([severity, text]) => {
    const message = document.createElement("any-message");
    message.severity = severity;
    message.text = text;
    return message;
  })
);`,
        };
      case "content":
        return {
          basic: `<any-message severity="info" icon="fa-solid:lightbulb">Press <kbd>/</kbd> to search.</any-message>`,
          html: `<div class="full-card message-demo-stack">
  <any-message severity="info" icon="fa-solid:lightbulb">
    Press <kbd>/</kbd> anywhere to search the documentation.
  </any-message>
  <any-message severity="error">
    <strong>3 fields need your attention:</strong>
    <ul class="message-demo-list">
      <li>Email is required.</li>
      <li>The password needs 8 characters.</li>
      <li>Accept the terms to continue.</li>
    </ul>
  </any-message>
  <any-message severity="secondary" show-icon="false" text="A message without an icon."></any-message>
</div>`,
          javascript: `// Content placed inside the message replaces its text; icon takes any Iconify icon.
const message = document.createElement("any-message");
message.severity = "info";
message.icon = "fa-solid:lightbulb";
message.innerHTML = "Press <kbd>/</kbd> anywhere to search the documentation.";
document.querySelector(".message-demo-stack").append(message);

// showIcon hides the icon
document.querySelector('any-message[severity="secondary"]').showIcon = false;`,
        };
      case "closable":
        return {
          basic: `<any-message severity="warning" text="Your trial ends in 3 days." closable></any-message>`,
          html: `<div class="full-card message-demo-stack">
  <any-message id="trial" severity="warning" text="Your trial ends in 3 days." closable></any-message>
  <any-button id="show-trial" label="Show the notice again"></any-button>
  <any-message id="saved" severity="success" text="Saved." life="3000" visible="false"></any-message>
  <any-button id="save" label="Save"></any-button>
  <p class="message-demo-state" id="state">Closed by: nothing yet</p>
</div>`,
          javascript: `const trial = document.getElementById("trial");
const saved = document.getElementById("saved");
const state = document.getElementById("state");

// aOnClose tells what closed it: the button, its life or a close() call
for (const message of [trial, saved]) {
  message.addEventListener("aOnClose", (event) => {
    state.textContent = "Closed by: " + message.id + " (" + event.detail.reason + ")";
  });
}

document.getElementById("show-trial").addEventListener("click", () => trial.open());

// the saved message closes on its own after life (3s), waiting while pointed at
document.getElementById("save").addEventListener("click", () => {
  saved.visible = false;
  saved.visible = true;
});`,
        };
      case "form":
        return {
          basic: `<any-message severity="error" text="Enter a valid email address."></any-message>`,
          html: `<form id="signup" class="full-card message-demo-form" novalidate>
  <div class="message-demo-field">
    <label for="email">Email</label>
    <any-input-text id="email" name="email" placeholder="you@example.com" required></any-input-text>
  </div>
  <any-message id="email-error" severity="error" text="Enter a valid email address." visible="false"></any-message>
  <any-button type="submit" label="Sign up"></any-button>
</form>`,
          javascript: `const form = document.getElementById("signup");
const email = document.getElementById("email");
const error = document.getElementById("email-error");

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const valid = /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(email.value ?? "");
  email.invalid = !valid;
  // role="alert": a screen reader announces the error as it appears
  error.visible = !valid;
  if (valid) form.reset();
});
email.addEventListener("valueChange", () => {
  email.invalid = false;
  error.visible = false;
});`,
        };
      default:
        return {
          basic: `<any-message text="Changes are saved as you type."></any-message>`,
          html: `<div class="full-card message-demo-stack">
  <any-message text="Changes are saved as you type."></any-message>
</div>`,
          javascript: `const message = document.querySelector("any-message");
message.text = "Changes are saved as you type.";
message.severity = "info";`,
        };
    }
  }

  private describe() {
    switch (this.textId) {
      case "severity":
        return (
          <p>
            <code>severity</code> sets the color and the icon: <code>success</code>, <code>info</code>,{" "}
            <code>warning</code>, <code>error</code>, <code>secondary</code> and <code>contrast</code>,
            the same values as Toast. Every severity keeps a 4.5:1 contrast in light and dark themes.{" "}
            <code>error</code> and <code>warning</code> are announced at once (<code>role="alert"</code>),
            the others politely (<code>role="status"</code>).
          </p>
        );
      case "content":
        return (
          <p>
            Content placed inside the message replaces <code>text</code>, so it can hold emphasis,
            links or a list. <code>icon</code> takes any Iconify icon instead of the severity's, and{" "}
            <code>showIcon</code> set to <code>false</code> leaves it out.
          </p>
        );
      case "closable":
        return (
          <p>
            <code>closable</code> adds a close button, <code>life</code> closes the message on its own
            after that many milliseconds (it waits while the pointer or the focus is on it). Closing sets{" "}
            <code>visible</code> to <code>false</code> and emits <code>visibleChange</code> and{" "}
            <code>aOnClose</code> with what closed it; <code>open()</code> or <code>visible</code> shows
            it again.
          </p>
        );
      case "form":
        return (
          <p>
            In a form, a message under a field explains what went wrong. Toggle it with{" "}
            <code>visible</code> next to the field's <code>invalid</code>; submit with an empty or
            malformed address.
          </p>
        );
      default:
        return (
          <p>
            Message shows an inline note where it is placed: a hint, a validation summary or the result
            of an action. Set its text with <code>text</code>; the default severity is{" "}
            <code>info</code>.
          </p>
        );
    }
  }

  private submit = (event: Event) => {
    event.preventDefault();
    this.submitted = true;
  };

  private get emailValid() {
    return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.email);
  }

  private renderDemo() {
    switch (this.textId) {
      case "severity":
        return SEVERITIES.map(({ severity, text }) => <any-message severity={severity} text={text}></any-message>);
      case "content":
        return [
          <any-message severity="info" icon="fa-solid:lightbulb">
            Press <kbd>/</kbd> anywhere to search the documentation.
          </any-message>,
          <any-message severity="error">
            <strong>3 fields need your attention:</strong>
            <ul class="message-demo-list">
              <li>Email is required.</li>
              <li>The password needs 8 characters.</li>
              <li>Accept the terms to continue.</li>
            </ul>
          </any-message>,
          <any-message severity="secondary" showIcon={false} text="A message without an icon."></any-message>,
        ];
      case "closable":
        return [
          <any-message
            severity="warning"
            text="Your trial ends in 3 days."
            closable
            visible={this.noticeVisible}
            onVisibleChange={(event) => (this.noticeVisible = event.detail)}
            onAOnClose={(event) => (this.lastClose = `the notice (${event.detail.reason})`)}
          ></any-message>,
          <any-button
            label="Show the notice again"
            styleClass="any-button-outlined"
            disabled={this.noticeVisible}
            onClick={() => (this.noticeVisible = true)}
          ></any-button>,
          <any-message
            severity="success"
            text={`Saved (${this.saves}).`}
            life={3000}
            visible={this.savedVisible}
            onVisibleChange={(event) => (this.savedVisible = event.detail)}
            onAOnClose={(event) => (this.lastClose = `the saved message (${event.detail.reason})`)}
          ></any-message>,
          <any-button
            label="Save"
            icon="fa-solid:save"
            onClick={() => {
              this.saves++;
              this.savedVisible = false;
              requestAnimationFrame(() => (this.savedVisible = true));
            }}
          ></any-button>,
          <p class="message-demo-state">Closed by: {this.lastClose}</p>,
        ];
      case "form": {
        const showError = this.submitted && !this.emailValid;
        return (
          <form class="message-demo-form" noValidate onSubmit={this.submit}>
            <div class="message-demo-field">
              <label htmlFor="message-demo-email">Email</label>
              <any-input-text
                id="message-demo-email"
                placeholder="you@example.com"
                value={this.email}
                required
                invalid={showError}
                onValueChange={(event) => {
                  this.email = event.detail ?? "";
                  this.submitted = false;
                }}
              ></any-input-text>
            </div>
            <any-message severity="error" text="Enter a valid email address." visible={showError}></any-message>
            <any-button type="submit" label="Sign up"></any-button>
            <p class="message-demo-state">
              {this.submitted ? (this.emailValid ? `Signed up as ${this.email}` : "Not sent: the email is invalid") : "Not submitted"}
            </p>
          </form>
        );
      }
      default:
        return <any-message text="Changes are saved as you type."></any-message>;
    }
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          <div class="full-card message-demo-stack">{this.renderDemo()}</div>
          <app-code code={this.code} selector="any-message"></app-code>
        </section>
      </Host>
    );
  }
}
