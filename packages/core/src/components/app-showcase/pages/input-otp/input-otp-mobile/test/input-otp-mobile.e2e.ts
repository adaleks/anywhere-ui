import { expect } from "@playwright/test";
import { test } from "../../../../../../utils/test/playwright";

test.describe("input-otp-mobile", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<input-otp-mobile></input-otp-mobile>");

    await expect(page.locator("input-otp-mobile")).toHaveClass(/hydrated/);
  });
});
