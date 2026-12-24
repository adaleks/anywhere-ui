import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("dropdown-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<dropdown-mobile></dropdown-mobile>");

    await expect(page.locator("dropdown-mobile")).toHaveClass(/hydrated/);
  });
});
