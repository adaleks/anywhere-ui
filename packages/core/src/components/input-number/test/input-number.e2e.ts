import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-input-number", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-input-number></any-input-number>");

    await expect(page.locator("any-input-number")).toHaveClass(/hydrated/);
  });

  test("spinner buttons emit valueChange", async ({ page }) => {
    await page.setContent(
      '<any-input-number value="5" step="5" show-buttons="true"></any-input-number>'
    );
    await expect(page.locator("any-input-number")).toHaveClass(/hydrated/);

    await page.evaluate(() => {
      (window as any).__values = [];
      document
        .querySelector("any-input-number")!
        .addEventListener("valueChange", (event: any) => {
          (window as any).__values.push(event.detail.value);
        });
    });

    await page
      .locator("any-input-number .any-inputnumber-button-up any-button")
      .click();

    await expect
      .poll(() => page.evaluate(() => (window as any).__values))
      .toEqual([10]);
    await expect(page.locator("any-input-number")).toHaveJSProperty("value", 10);

    await page
      .locator("any-input-number .any-inputnumber-button-down any-button")
      .click();

    await expect
      .poll(() => page.evaluate(() => (window as any).__values))
      .toEqual([10, 5]);
    await expect(page.locator("any-input-number")).toHaveJSProperty("value", 5);
  });

  test("shows invalid border and helperText", async ({ page }) => {
    await page.setContent(
      '<any-input-number invalid helper-text="This value is not valid"></any-input-number>'
    );
    const picker = page.locator("any-input-number");
    await expect(picker).toHaveClass(/hydrated/);
    await expect(picker.locator(".any-inputtext")).toHaveCSS(
      "border-color",
      // --any-error of the default theme (#e4677e)
      "rgb(228, 103, 126)"
    );
    await expect(picker).toContainText("This value is not valid");
  });

  // Mobile and IME keyboards, autofill and fill() change the input without
  // keypress events; the model and valueChange must follow them too, and the
  // inner field's raw-text valueChange must not reach listeners of the host.
  test("input without keypress updates the value and emits only number events", async ({ page }) => {
    await page.setContent('<any-input-number value="5"></any-input-number>');
    await expect(page.locator("any-input-number")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (window as any).__events = [];
      document.querySelector("any-input-number")!.addEventListener("valueChange", (event: any) => {
        (window as any).__events.push({ target: event.target.localName, value: event.detail?.value });
      });
    });

    const input = page.locator('any-input-number input:not([type="hidden"])');
    await input.fill("42");
    await expect(page.locator("any-input-number")).toHaveJSProperty("value", 42);
    await input.blur();

    const events = await page.evaluate(() => (window as any).__events);
    expect(events).toEqual([{ target: "any-input-number", value: 42 }]);
  });

  test("typed digits emit valueChange once per change", async ({ page }) => {
    await page.setContent('<any-input-number></any-input-number>');
    await expect(page.locator("any-input-number")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (window as any).__values = [];
      document.querySelector("any-input-number")!.addEventListener("valueChange", (event: any) => {
        (window as any).__values.push(event.detail?.value);
      });
    });

    const input = page.locator('any-input-number input:not([type="hidden"])');
    await input.pressSequentially("12");
    await input.blur();

    await expect.poll(() => page.evaluate(() => (window as any).__values)).toEqual([1, 12]);
    await expect(page.locator("any-input-number")).toHaveJSProperty("value", 12);
  });

  for (const layout of ["stacked", "horizontal", "vertical"]) {
    test(`${layout} spinner buttons fill their slot`, async ({ page }) => {
      await page.setContent(
        `<any-input-number value="5" show-buttons="true" button-layout="${layout}"></any-input-number>`
      );
      await expect(page.locator("any-input-number")).toHaveClass(/hydrated/);
      // Without a theme the field is ~20px; a taller field gives each stacked
      // half more room than the icon needs, so filling is measurable.
      await page.evaluate(() => ((document.querySelector("any-input-number") as any).inputStyle = { height: "60px" }));
      await page.waitForTimeout(100);
      const box = (selector: string) =>
        page.locator(selector).evaluate((element) => {
          const rect = element.getBoundingClientRect();
          return { width: Math.round(rect.width), height: Math.round(rect.height) };
        });
      const slots = page.locator("any-input-number .any-inputnumber-button");
      await expect(slots).toHaveCount(2);
      for (const index of [0, 1]) {
        const slot = slots.nth(index);
        const slotBox = await slot.evaluate((element) => {
          const rect = element.getBoundingClientRect();
          return { width: Math.round(rect.width), height: Math.round(rect.height) };
        });
        const buttonBox = await slot.locator(".any-button").evaluate((element) => {
          const rect = element.getBoundingClientRect();
          return { width: Math.round(rect.width), height: Math.round(rect.height) };
        });
        expect(buttonBox.height).toBe(slotBox.height);
        if (layout === "vertical") expect(buttonBox.width).toBe(slotBox.width);
      }
      if (layout === "horizontal") {
        const input = await box("any-input-number input:not([type=hidden])");
        const button = await slots.first().locator(".any-button").evaluate((element) => Math.round(element.getBoundingClientRect().height));
        expect(button).toBe(input.height);
      }
    });
  }
});
