import { expect } from "@playwright/test";
import { test } from "./playwright";

// The form controls are form-associated custom elements: they hand their value
// to the surrounding <form> through ElementInternals and add nothing to their
// light DOM (a framework owns it and compares it while hydrating SSR markup).
const FORM = `
  <form id="form">
    <any-checkbox name="agree" value="yes" checked></any-checkbox>
    <any-checkbox name="later" value="yes"></any-checkbox>
    <any-checkbox name="locked" value="yes" checked disabled></any-checkbox>
    <any-input-switch name="notify" checked></any-input-switch>
    <any-toggle-button name="bold" checked></any-toggle-button>
    <any-slider name="volume" value="40"></any-slider>
    <any-select-button name="period"></any-select-button>
    <any-dropdown name="city"></any-dropdown>
    <any-multiselect name="cities"></any-multiselect>
    <any-listbox name="color"></any-listbox>
    <any-autocomplete name="query"></any-autocomplete>
    <any-date-picker name="when"></any-date-picker>
    <any-date-picker name="stay" selection-mode="range"></any-date-picker>
    <any-radio-group name="size" value="m">
      <any-radio-button value="s" label="Small"></any-radio-button>
      <any-radio-button value="m" label="Medium"></any-radio-button>
    </any-radio-group>
    <any-input-text name="email" value="ada@example.com"></any-input-text>
    <any-input-number name="guests" value="1200"></any-input-number>
    <any-input-textarea name="bio" value="Engines"></any-input-textarea>
    <any-password name="secret" value="s3cret"></any-password>
    <any-input-mask name="phone" mask="(999) 999-9999" value="5551234567"></any-input-mask>
    <any-input-otp name="code" length="4" value="2468"></any-input-otp>
    <any-rating name="score" value="4"></any-rating>
  </form>
`;

const CITIES = [
  { label: "Belgrade", value: "bg" },
  { label: "Novi Sad", value: "ns" },
  { label: "Nis", value: "ni" },
];

const formData = (page) =>
  page.evaluate(() => Object.fromEntries(new FormData(document.querySelector("form"))));

test.describe("form-associated controls", () => {
  test.beforeEach(async ({ page }) => {
    await page.setContent(FORM);
    await page.evaluate((cities) => {
      const set = (selector: string, props: object) => Object.assign(document.querySelector(selector), props);
      set("any-select-button", { options: ["day", "week"], value: "week" });
      set("any-dropdown", { options: cities, value: "ns" });
      set("any-multiselect", { options: cities, value: ["bg", "ni"] });
      set("any-listbox", { options: cities, value: "bg" });
      set("any-autocomplete", { value: "Ada" });
      set("any-date-picker[name='when']", { value: new Date(2024, 5, 3) });
      set("any-date-picker[name='stay']", { value: [new Date(2024, 5, 1), new Date(2024, 5, 7)] });
    }, CITIES);
    for (const host of await page.locator("form > *").all()) {
      await expect(host).toHaveClass(/hydrated/);
    }
  });

  test("submit their values with the form and add nothing to the light DOM", async ({ page }) => {
    await expect.poll(() => formData(page)).toEqual({
      agree: "yes",
      later: "",
      notify: "true",
      bold: "true",
      volume: "40",
      period: "week",
      city: "ns",
      cities: "bg,ni",
      color: "bg",
      query: "Ada",
      size: "m",
      when: "2024-06-03",
      stay: "2024-06-01,2024-06-07",
      email: "ada@example.com",
      // the number, not the formatted "1,200"
      guests: "1200",
      bio: "Engines",
      secret: "s3cret",
      phone: "(555) 123-4567",
      code: "2468",
      score: "4",
    });
    // the disabled checkbox is left out; no hidden <input> in any host
    // (light DOM only: Playwright locators would also count the shadow inputs)
    expect(await page.evaluate(() => document.querySelector("form").querySelectorAll("input").length)).toBe(0);
  });

  test("update the form data when the user changes them", async ({ page }) => {
    await page.locator("any-checkbox[name='later'] .any-checkbox-box").click();
    await page.locator("any-radio-button[value='s']").click();
    const when = page.locator("any-date-picker[name='when']");
    await when.locator(".any-date-picker-input").click();
    await when.locator(".any-date-picker-day").filter({ hasText: /^15$/ }).first().click();
    await expect.poll(() => formData(page)).toMatchObject({ later: "yes", size: "s", when: "2024-06-15" });

    // the inputs keep their native field in the shadow root
    await page.locator("any-input-text[name='email'] input").fill("grace@example.com");
    await page.locator("any-input-textarea[name='bio'] textarea").fill("Compilers");
    await page.locator("any-password[name='secret'] input").fill("Abc12345");
    const phone = page.locator("any-input-mask[name='phone'] input");
    await phone.fill("");
    await phone.pressSequentially("2125550100");
    const code = page.locator("any-input-otp[name='code'] input").first();
    await code.focus();
    await page.keyboard.insertText("1357");
    await page.locator("any-rating[name='score'] [role='radio']").nth(1).click();
    const guests = page.locator("any-input-number[name='guests'] input");
    await guests.fill("");
    await guests.pressSequentially("42");
    await guests.blur();
    await expect
      .poll(() => formData(page))
      .toMatchObject({ email: "grace@example.com", bio: "Compilers", guests: "42", secret: "Abc12345", phone: "(212) 555-0100", code: "1357", score: "2" });

    // disabling a control takes it out of the form data
    await page.evaluate(() => Object.assign(document.querySelector("any-slider"), { disabled: true }));
    await expect.poll(async () => "volume" in (await formData(page))).toBe(false);

    // so does a disabled <fieldset> around it
    await page.evaluate(() => {
      const fieldset = document.createElement("fieldset");
      fieldset.disabled = true;
      fieldset.append(document.querySelector("any-dropdown"));
      document.querySelector("form").append(fieldset);
    });
    await expect.poll(async () => "city" in (await formData(page))).toBe(false);
  });
});

test.describe("form-associated inputs", () => {
  test("a required empty input keeps the form from submitting, as a native one does", async ({ page }) => {
    await page.setContent(`
      <form>
        <any-input-text name="name" required></any-input-text>
        <any-input-number name="age" required></any-input-number>
        <any-input-textarea name="note" required></any-input-textarea>
        <any-password name="secret" required></any-password>
        <any-input-mask name="phone" mask="999-9999" required></any-input-mask>
        <any-input-otp name="code" length="4" required></any-input-otp>
        <any-rating name="score" required></any-rating>
      </form>
    `);
    for (const host of await page.locator("form > *").all()) {
      await expect(host).toHaveClass(/hydrated/);
    }
    // a form-associated host matches :invalid while its ElementInternals report it invalid
    const invalid = () =>
      page.evaluate(() => Array.from(document.querySelectorAll("form > :invalid")).map((host) => host.localName));
    await expect.poll(invalid).toEqual(["any-input-text", "any-input-number", "any-input-textarea", "any-password", "any-input-mask", "any-input-otp", "any-rating"]);
    expect(await page.evaluate(() => document.querySelector("form").checkValidity())).toBe(false);

    await page.locator("form > any-input-text input").fill("Ada");
    await page.locator("any-input-number input").pressSequentially("36");
    await page.locator("any-input-textarea textarea").fill("Hi");
    await page.locator("any-password input").fill("s3cret");
    // an incomplete mask still keeps the form from submitting
    await page.locator("any-input-mask input").pressSequentially("555");
    await expect.poll(invalid).toEqual(["any-input-mask", "any-input-otp", "any-rating"]);
    await page.locator("any-input-mask input").pressSequentially("1234");
    // a code shorter than its length too
    await page.locator("any-input-otp input").first().focus();
    await page.keyboard.type("12");
    await expect.poll(invalid).toEqual(["any-input-otp", "any-rating"]);
    await page.keyboard.type("34");
    await expect.poll(invalid).toEqual(["any-rating"]);
    await page.locator("any-rating [role='radio']").nth(3).click();
    await expect.poll(invalid).toEqual([]);
    expect(await page.evaluate(() => document.querySelector("form").checkValidity())).toBe(true);
  });

  test("a label outside points to the host: it names the native field and focuses it", async ({ page }) => {
    await page.setContent(`
      <label for="email">Email</label>
      <any-input-text id="email"></any-input-text>
      <label for="guests">Guests</label>
      <any-input-number id="guests"></any-input-number>
      <label>Bio <any-input-textarea id="bio"></any-input-textarea></label>
      <label for="secret">Password</label>
      <any-password id="secret" toggle-mask></any-password>
      <label for="phone">Phone</label>
      <any-input-mask id="phone" mask="(999) 999-9999"></any-input-mask>
    `);
    for (const host of await page.locator("any-input-text, any-input-number, any-input-textarea, any-password, any-input-mask").all()) {
      await expect(host).toHaveClass(/hydrated/);
    }
    await expect(page.getByRole("textbox", { name: "Email" })).toHaveCount(1);
    await expect(page.getByRole("textbox", { name: "Guests" })).toHaveCount(1);
    await expect(page.getByRole("textbox", { name: "Bio" })).toHaveCount(1);
    await expect(page.getByRole("textbox", { name: "Phone" })).toHaveCount(1);

    const focused = () =>
      page.evaluate(() => {
        let element = document.activeElement;
        while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement;
        return element?.localName;
      });
    await page.locator("label[for='email']").click();
    expect(await focused()).toBe("input");
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("email");
    await page.locator("label[for='guests']").click();
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("guests");
    expect(await focused()).toBe("input");
    // a password field has no textbox role: its input carries the label's text
    await expect(page.locator("any-password input")).toHaveAttribute("aria-label", "Password");
    await page.locator("label[for='secret']").click();
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("secret");
    expect(await focused()).toBe("input");
  });
});
