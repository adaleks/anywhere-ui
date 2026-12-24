import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("paginator-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<paginator-mobile></paginator-mobile>");

    await expect(page.locator("paginator-mobile")).toHaveClass(/hydrated/);
  });
});
