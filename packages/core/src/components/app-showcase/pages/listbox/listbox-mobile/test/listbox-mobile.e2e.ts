import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("listbox-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<listbox-mobile></listbox-mobile>");

    await expect(page.locator("listbox-mobile")).toHaveClass(/hydrated/);
  });
});
