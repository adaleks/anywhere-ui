import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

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
      "rgb(220, 53, 69)"
    );
    await expect(picker).toContainText("This value is not valid");
  });});
