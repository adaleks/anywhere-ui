import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("input-textarea-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<input-textarea-mobile></input-textarea-mobile>");

    await expect(page.locator("input-textarea-mobile")).toHaveClass(/hydrated/);
  });
});
