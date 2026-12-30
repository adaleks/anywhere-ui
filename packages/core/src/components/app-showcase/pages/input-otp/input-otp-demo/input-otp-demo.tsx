import { Component, Host, Prop, State, h } from "@stencil/core";

/** The code the "Verification form" section accepts. */
const EXPECTED = "246810";

@Component({
  tag: "input-otp-demo",
  shadow: false,
  scoped: true,
})
export class InputOtpDemo {
  @Prop() textId: string;
  @Prop() textTitle: string;

  @State() value: string = null;
  @State() completed = 0;
  /** verify section */
  @State() status = "Enter the 6-digit code we sent to your phone.";
  @State() invalid = false;

  private get code(): any {
    switch (this.textId) {
      case "integer":
        return {
          basic: `<any-input-otp length="6" integer-only></any-input-otp>`,
          html: `<div class="full-card input-otp-demo-panel">
  <label for="code">Verification code</label>
  <any-input-otp id="code" name="code" length="6" integer-only></any-input-otp>
  <p id="state" class="input-otp-demo-state">Value: empty</p>
</div>`,
          javascript: `const code = document.getElementById("code");
const state = document.getElementById("state");

// digits only, the number pad on phones; a pasted "123 456" fills every cell
code.addEventListener("valueChange", (event) => {
  state.textContent = \`Value: \${event.detail ?? "empty"}\`;
});`,
        };
      case "mask":
        return {
          basic: `<any-input-otp mask integer-only></any-input-otp>`,
          html: `<div class="full-card input-otp-demo-panel">
  <label for="pin">PIN</label>
  <any-input-otp id="pin" name="pin" mask integer-only autocomplete="off"></any-input-otp>
  <p id="state" class="input-otp-demo-state">Digits: 0 of 4</p>
</div>`,
          javascript: `const pin = document.getElementById("pin");
const state = document.getElementById("state");

// mask shows dots; a PIN is not a one-time code, so autocomplete is off
pin.addEventListener("valueChange", (event) => {
  state.textContent = \`Digits: \${(event.detail ?? "").length} of 4\`;
});`,
        };
      case "verify":
        return {
          basic: `<any-input-otp length="6" integer-only required></any-input-otp>`,
          html: `<form id="verify-form" class="full-card input-otp-demo-panel">
  <label for="verify-code">Verification code</label>
  <any-input-otp id="verify-code" name="code" length="6" integer-only required></any-input-otp>
  <any-button type="submit" label="Verify"></any-button>
  <p id="status" class="input-otp-demo-state">Enter the 6-digit code we sent to your phone.</p>
</form>`,
          javascript: `const form = document.getElementById("verify-form");
const code = document.getElementById("verify-code");
const status = document.getElementById("status");

const verify = (value) => {
  const ok = value === "${EXPECTED}";
  code.invalid = !ok;
  code.helperText = ok ? "" : "That code is not right. Try ${EXPECTED}.";
  status.textContent = ok ? "Verified" : "Not verified";
};

// the last digit verifies at once; Enter or the button submits the form
code.addEventListener("aOnComplete", (event) => verify(event.detail.value));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  verify(new FormData(form).get("code"));
});`,
        };
      case "disabled":
        return {
          basic: `<any-input-otp value="1234" disabled></any-input-otp>`,
          html: `<div class="full-card input-otp-demo-grid">
  <label for="disabled-code">Disabled</label>
  <any-input-otp id="disabled-code" value="1234" disabled></any-input-otp>

  <label for="readonly-code">Read only</label>
  <any-input-otp id="readonly-code" value="1234" readonly></any-input-otp>
</div>`,
          javascript: `const disabled = document.getElementById("disabled-code");
const readonly = document.getElementById("readonly-code");

// a disabled code takes no typing and is left out of the form; a read-only one is submitted
console.log(disabled.value, readonly.value); // "1234" "1234"`,
        };
      default:
        return {
          basic: `<any-input-otp></any-input-otp>`,
          html: `<div class="full-card input-otp-demo-panel">
  <label for="otp">Code</label>
  <any-input-otp id="otp" name="otp"></any-input-otp>
  <p id="state" class="input-otp-demo-state">Value: empty</p>
</div>`,
          javascript: `const otp = document.getElementById("otp");
const state = document.getElementById("state");
let completed = 0;

otp.addEventListener("valueChange", (event) => {
  state.textContent = \`Value: \${event.detail ?? "empty"}, completed \${completed} times\`;
});
otp.addEventListener("aOnComplete", (event) => {
  completed += 1;
  state.textContent = \`Value: \${event.detail.value}, completed \${completed} times\`;
});`,
        };
    }
  }

  private verify(value: string | null) {
    const ok = value === EXPECTED;
    this.invalid = !ok;
    this.status = ok ? "Verified" : "Not verified";
  }

  private renderDemo() {
    const onValueChange = (event: CustomEvent<string | null>) => (this.value = event.detail);
    switch (this.textId) {
      case "integer":
        return (
          <div class="full-card input-otp-demo-panel">
            <label htmlFor="input-otp-integer">Verification code</label>
            <any-input-otp id="input-otp-integer" name="code" length={6} integerOnly value={this.value} onValueChange={onValueChange}></any-input-otp>
            <p class="input-otp-demo-state">
              Value: <strong>{this.value ?? "empty"}</strong>
            </p>
          </div>
        );
      case "mask":
        return (
          <div class="full-card input-otp-demo-panel">
            <label htmlFor="input-otp-pin">PIN</label>
            <any-input-otp id="input-otp-pin" name="pin" mask integerOnly autocomplete="off" value={this.value} onValueChange={onValueChange}></any-input-otp>
            <p class="input-otp-demo-state">
              Digits: <strong>{(this.value ?? "").length}</strong> of 4
            </p>
          </div>
        );
      case "verify":
        return (
          <form
            class="full-card input-otp-demo-panel"
            onSubmit={(event) => {
              event.preventDefault();
              this.verify(new FormData(event.target as HTMLFormElement).get("code") as string);
            }}
          >
            <label htmlFor="input-otp-verify">Verification code</label>
            <any-input-otp
              id="input-otp-verify"
              name="code"
              length={6}
              integerOnly
              required
              invalid={this.invalid}
              helperText={this.invalid ? `That code is not right. Try ${EXPECTED}.` : undefined}
              value={this.value}
              onValueChange={(event: CustomEvent<string | null>) => {
                this.value = event.detail;
                if (this.invalid) this.invalid = false;
              }}
              onAOnComplete={(event: CustomEvent<{ value: string }>) => this.verify(event.detail.value)}
            ></any-input-otp>
            <any-button type="submit" label="Verify"></any-button>
            <p class="input-otp-demo-state">{this.status}</p>
          </form>
        );
      case "disabled":
        return (
          <div class="full-card input-otp-demo-grid">
            <label htmlFor="input-otp-disabled">Disabled</label>
            <any-input-otp id="input-otp-disabled" value="1234" disabled></any-input-otp>
            <label htmlFor="input-otp-readonly">Read only</label>
            <any-input-otp id="input-otp-readonly" value="1234" readonly></any-input-otp>
          </div>
        );
      default:
        return (
          <div class="full-card input-otp-demo-panel">
            <label htmlFor="input-otp-basic">Code</label>
            <any-input-otp
              id="input-otp-basic"
              name="otp"
              value={this.value}
              onValueChange={onValueChange}
              onAOnComplete={() => (this.completed += 1)}
            ></any-input-otp>
            <p class="input-otp-demo-state">
              Value: <strong>{this.value ?? "empty"}</strong>, completed {this.completed} times
            </p>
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
          <app-code code={this.code} selector="any-input-otp"></app-code>
        </section>
      </Host>
    );
  }

  private describe() {
    switch (this.textId) {
      case "integer":
        return (
          <p>
            <code>length</code> sets the number of cells and <code>integerOnly</code> takes digits only and opens the
            number pad on phones. A pasted code fills every cell, leaving out spaces and dashes; the first cell has{" "}
            <code>autocomplete="one-time-code"</code>, so a phone offers the code from a text message.
          </p>
        );
      case "mask":
        return (
          <p>
            <code>mask</code> shows dots instead of the characters, for a PIN. Set <code>autocomplete="off"</code> when
            the field is not a one-time code.
          </p>
        );
      case "verify":
        return (
          <p>
            <code>aOnComplete</code> fires when the last cell is filled, a natural moment to verify. Enter submits the
            form, which receives the code under <code>name</code>; <code>required</code> blocks an empty code and a
            shorter code does not match the format.
          </p>
        );
      case "disabled":
        return (
          <p>
            A <code>disabled</code> code takes no typing or focus and is left out of the form; a <code>readonly</code>{" "}
            one can be focused and is submitted, but not changed.
          </p>
        );
      default:
        return (
          <p>
            InputOtp takes a one-time code in cells of one character. Typing moves to the next cell and Backspace back;
            the arrow keys, Home and End move between the cells.
          </p>
        );
    }
  }
}
