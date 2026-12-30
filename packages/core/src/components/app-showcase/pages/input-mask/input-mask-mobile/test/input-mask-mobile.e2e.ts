import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("input-mask-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<input-mask-mobile></input-mask-mobile>");

    await expect(page.locator("input-mask-mobile")).toHaveClass(/hydrated/);
  });
});
