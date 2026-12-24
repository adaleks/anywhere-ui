import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("vs-lazy", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<vs-lazy></vs-lazy>");

    await expect(page.locator("vs-lazy")).toHaveClass(/hydrated/);
  });
});
