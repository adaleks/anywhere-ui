import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("button-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<button-mobile></button-mobile>");

    await expect(page.locator("button-mobile")).toHaveClass(/hydrated/);
  });
});
