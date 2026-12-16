import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("any-multiselect", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-multiselect></any-multiselect>");

    await expect(page.locator("any-multiselect")).toHaveClass(/hydrated/);
  });

  test("shows invalid border", async ({ page }) => {
    await page.setContent(
      '<any-multiselect invalid helper-text="This value is not valid"></any-multiselect>'
    );
    const picker = page.locator("any-multiselect");
    await expect(picker).toHaveClass(/hydrated/);
    await expect(picker.locator(".any-multiselect")).toHaveCSS(
      "border-color",
      "rgb(220, 53, 69)"
    );
    await expect(picker.locator(".any-multiselect-helper")).toHaveText(
      "This value is not valid"
    );
  });});
