import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-toast", () => {
  test("shows and dismisses a message", async ({ page }) => {
    await page.setContent("<any-toast></any-toast>");
    await expect(page.locator("any-toast")).toHaveClass(/hydrated/);

    await page.evaluate(() => {
      (document.querySelector("any-toast") as any).show({
        summary: "Saved",
        detail: "Your changes were saved.",
        severity: "success",
        life: 0,
      });
    });

    await expect(page.locator("any-toast .any-toast-message")).toBeVisible();
    await expect(page.locator("any-toast .any-toast-summary")).toHaveText(
      "Saved"
    );
    await expect(page.locator("any-toast .any-toast-detail")).toHaveText(
      "Your changes were saved."
    );

    await page.locator("any-toast .any-toast-close").click();
    await expect(page.locator("any-toast .any-toast-message")).toHaveCount(0);
  });

  test("auto-dismisses and respects the position", async ({ page }) => {
    await page.setContent('<any-toast position="bottom-left"></any-toast>');
    await expect(page.locator("any-toast")).toHaveClass(/hydrated/);
    await expect(
      page.locator("any-toast .any-toast-container")
    ).toHaveClass(/any-toast-container-bottom-left/);

    await page.evaluate(() => {
      (document.querySelector("any-toast") as any).show({
        summary: "Temporary",
        life: 150,
      });
    });
    await expect(page.locator("any-toast .any-toast-message")).toBeVisible();
    await expect(page.locator("any-toast .any-toast-message")).toHaveCount(0, {
      timeout: 2000,
    });
  });
});
