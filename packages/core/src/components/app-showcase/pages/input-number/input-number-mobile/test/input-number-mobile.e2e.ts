import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("input-number-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<input-number-mobile></input-number-mobile>");

    await expect(page.locator("input-number-mobile")).toHaveClass(/hydrated/);
  });

  test("the spinner buttons update the value in both panes", async ({ page }) => {
    await page.setContent("<input-number-mobile></input-number-mobile>");
    const state = page.locator("input-number-mobile .device-compare__state");
    await expect(state).toContainText("Guests: 2");

    for (const mode of ["desktop", "mobile"]) {
      const up = page
        .locator(`input-number-mobile .device-compare__pane[data-mode="${mode}"] .any-inputnumber-button-up any-button button`)
        .first();
      await up.click();
    }
    // valueChange carries { originalEvent, value }: the demo must not store the whole detail.
    await expect(state).toContainText("Guests: 4");
    await expect(state).not.toContainText("NaN");
    await expect(page.locator("input-number-mobile any-input-text input").first()).toHaveValue("4");
  });
});
