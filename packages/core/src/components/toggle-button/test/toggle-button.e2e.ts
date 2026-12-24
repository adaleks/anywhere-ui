import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-toggle-button", () => {
  test("toggles with the mouse and the keyboard", async ({ page }) => {
    await page.setContent(
      '<any-toggle-button checked-label="Subscribed" unchecked-label="Subscribe" checked-icon="fa-solid:check"></any-toggle-button>'
    );
    const toggle = page.locator("any-toggle-button");
    await expect(toggle).toHaveClass(/hydrated/);
    const button = toggle.getByRole("button");
    await expect(button).toHaveText("Subscribe");
    await expect(button).toHaveAttribute("aria-pressed", "false");

    await button.click();
    await expect(button).toHaveText("Subscribed");
    await expect(button).toHaveAttribute("aria-pressed", "true");
    await expect(toggle.locator(".any-togglebutton-icon svg")).toBeVisible();

    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await expect(toggle.locator(".any-togglebutton-icon")).toHaveCount(0);
  });

  test("does not toggle when disabled", async ({ page }) => {
    await page.setContent("<any-toggle-button disabled></any-toggle-button>");
    const toggle = page.locator("any-toggle-button");
    await expect(toggle).toHaveClass(/hydrated/);
    const button = toggle.getByRole("button");
    await expect(button).toBeDisabled();
    await button.click({ force: true });
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(button).toHaveAttribute("aria-pressed", "false");
  });
});
