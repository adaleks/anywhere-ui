import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("message-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<message-mobile></message-mobile>");

    await expect(page.locator("message-mobile")).toHaveClass(/hydrated/);
  });
});
