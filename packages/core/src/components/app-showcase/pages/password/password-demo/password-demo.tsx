import { Component, Host, Prop, State, h } from "@stencil/core";

/** The requirements of the footer demo: a label and the test a password passes. */
const REQUIREMENTS = [
  { id: "lower", label: "A lower case letter", test: (value: string) => /[a-z]/.test(value) },
  { id: "upper", label: "An upper case letter", test: (value: string) => /[A-Z]/.test(value) },
  { id: "digit", label: "A digit", test: (value: string) => /[0-9]/.test(value) },
  { id: "length", label: "At least 8 characters", test: (value: string) => value.length >= 8 },
];

/** The component's default patterns, to show the strength next to the field. */
const MEDIUM = /^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})/;
const STRONG = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})/;
const strengthOf = (value: string) =>
  !value ? "none" : STRONG.test(value) ? "strong" : MEDIUM.test(value) ? "medium" : "weak";

@Component({
  tag: "password-demo",
  shadow: false,
  scoped: true,
})
export class PasswordDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;
  @State() value = "";
  @State() shown = false;

  private get code(): any {
    if (this.textId === "toggle-mask") {
      return {
        basic: `<any-password toggle-mask></any-password>`,
        html: `<form class="full-card">
  <label for="login-password">Password</label>
  <any-password
    id="login-password"
    name="password"
    toggle-mask
    autocomplete="current-password"
  ></any-password>
  <p>Length: <span id="login-password-length">0</span></p>
</form>`,
        javascript: `const password = document.getElementById("login-password");
const length = document.getElementById("login-password-length");
password.addEventListener("valueChange", (event) => {
  length.textContent = String(event.detail.length);
});
// the button's label comes from the translations; a prop overrides it
password.toggleLabel = "Show password";`,
      };
    }
    if (this.textId === "feedback") {
      return {
        basic: `<any-password feedback></any-password>`,
        html: `<div class="full-card">
  <any-password
    id="new-password"
    feedback
    toggle-mask
    placeholder="Choose a password"
  ></any-password>
  <p>Strength: <span id="new-password-strength">none</span></p>
</div>`,
        javascript: `// the component's default patterns, to show the strength next to the field
const medium = /^(((?=.*[a-z])(?=.*[A-Z]))|((?=.*[a-z])(?=.*[0-9]))|((?=.*[A-Z])(?=.*[0-9])))(?=.{6,})/;
const strong = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.{8,})/;

const password = document.getElementById("new-password");
const output = document.getElementById("new-password-strength");
password.addEventListener("valueChange", (event) => {
  const value = event.detail;
  output.textContent = !value ? "none" : strong.test(value) ? "strong" : medium.test(value) ? "medium" : "weak";
});`,
      };
    }
    if (this.textId === "requirements") {
      return {
        basic: `<any-password feedback>
  <ul slot="footer">
    <li>At least 8 characters</li>
  </ul>
</any-password>`,
        html: `<div class="full-card">
  <any-password id="signup-password" feedback toggle-mask placeholder="Choose a password">
    <ul slot="footer" class="password-requirements">
      <li data-rule="lower">A lower case letter</li>
      <li data-rule="upper">An upper case letter</li>
      <li data-rule="digit">A digit</li>
      <li data-rule="length">At least 8 characters</li>
    </ul>
  </any-password>
  <p>Met: <span id="signup-password-met">0 of 4</span></p>
</div>`,
        javascript: `const rules = {
  lower: (value) => /[a-z]/.test(value),
  upper: (value) => /[A-Z]/.test(value),
  digit: (value) => /[0-9]/.test(value),
  length: (value) => value.length >= 8,
};

const password = document.getElementById("signup-password");
const items = password.querySelectorAll("[data-rule]");
const met = document.getElementById("signup-password-met");
password.addEventListener("valueChange", (event) => {
  let count = 0;
  items.forEach((item) => {
    const passed = rules[item.dataset.rule](event.detail);
    item.classList.toggle("met", passed);
    if (passed) count++;
  });
  met.textContent = count + " of " + items.length;
});`,
      };
    }
    if (this.textId === "disabled") {
      return {
        basic: `<any-password disabled value="s3cret"></any-password>`,
        html: `<div class="full-card">
  <any-password id="disabled-password" disabled toggle-mask feedback value="s3cret"></any-password>
</div>`,
        javascript: `const password = document.getElementById("disabled-password");
// typing, the show/hide button, the strength panel and setFocus() do nothing
password.setFocus();
console.log(document.activeElement === password); // false`,
      };
    }
    return {
      basic: `<any-password></any-password>`,
      html: `<div class="full-card">
  <any-password id="password" name="password" placeholder="Password"></any-password>
  <p>Length: <span id="password-length">0</span></p>
</div>`,
      javascript: `const password = document.getElementById("password");
const length = document.getElementById("password-length");
password.addEventListener("valueChange", (event) => {
  length.textContent = String(event.detail.length);
});`,
    };
  }

  private describe() {
    if (this.textId === "toggle-mask") {
      return (
        <p>
          <code>toggleMask</code> adds a button that shows or hides the password. It is a toggle
          (<code>aria-pressed</code>) with an accessible label from the <code>showPassword</code>{" "}
          translation (<code>toggleLabel</code> overrides it); a click keeps the focus in the field.
          Set <code>autocomplete</code> so password managers know what to fill.
        </p>
      );
    }
    if (this.textId === "feedback") {
      return (
        <p>
          With <code>feedback</code> a panel under the focused field rates the password: weak,
          medium or strong, with a meter and a text announced politely to screen readers. Escape
          closes the panel. <code>mediumRegex</code> and <code>strongRegex</code> change the rules,
          the <code>*Label</code> props or the translations the texts.
        </p>
      );
    }
    if (this.textId === "requirements") {
      return (
        <p>
          The <code>footer</code> slot shows content under the meter, such as the requirements of a
          new password; mark the ones the typed value meets in a <code>valueChange</code> listener.
        </p>
      );
    }
    if (this.textId === "disabled") {
      return (
        <p>
          A disabled password blocks typing, the show/hide button, the strength panel and{" "}
          <code>setFocus()</code>, and is left out of the submitted form.
        </p>
      );
    }
    return (
      <p>
        Password is a masked field. It is form-associated: inside a <code>&lt;form&gt;</code> it
        submits its value under <code>name</code>.
      </p>
    );
  }

  private renderField() {
    const onValueChange = (event: CustomEvent<string>) => (this.value = event.detail ?? "");
    if (this.textId === "toggle-mask") {
      return [
        <any-password
          toggleMask
          name="password"
          autocomplete="current-password"
          placeholder="Password"
          value={this.value}
          onValueChange={onValueChange}
        ></any-password>,
        <p class="select-button-demo-state">
          Length: <strong>{this.value.length}</strong>
        </p>,
      ];
    }
    if (this.textId === "feedback") {
      return [
        <any-password
          feedback
          toggleMask
          placeholder="Choose a password"
          value={this.value}
          onValueChange={onValueChange}
        ></any-password>,
        <p class="select-button-demo-state">
          Strength: <strong>{strengthOf(this.value)}</strong>
        </p>,
      ];
    }
    if (this.textId === "requirements") {
      const met = REQUIREMENTS.filter((rule) => rule.test(this.value)).length;
      return [
        <any-password
          feedback
          toggleMask
          placeholder="Choose a password"
          value={this.value}
          onValueChange={onValueChange}
        >
          <ul slot="footer" class="password-requirements">
            {REQUIREMENTS.map((rule) => (
              <li data-rule={rule.id} class={rule.test(this.value) ? "met" : undefined}>
                {rule.label}
              </li>
            ))}
          </ul>
        </any-password>,
        <p class="select-button-demo-state">
          Met: <strong>{met} of {REQUIREMENTS.length}</strong>
        </p>,
      ];
    }
    if (this.textId === "disabled") {
      return <any-password disabled toggleMask feedback value="s3cret"></any-password>;
    }
    return [
      <any-password
        name="password"
        placeholder="Password"
        value={this.value}
        onValueChange={onValueChange}
      ></any-password>,
      <p class="select-button-demo-state">
        Length: <strong>{this.value.length}</strong>
      </p>,
    ];
  }

  render() {
    return (
      <Host>
        <section class="py-4">
          <app-docsectiontext textTitle={this.textTitle} textId={this.textId}>
            {this.describe()}
          </app-docsectiontext>
          <div class="full-card">
            <div class="select-button-demo-stack">{this.renderField()}</div>
          </div>
          <app-code code={this.code} selector="password-demo"></app-code>
        </section>
      </Host>
    );
  }
}
