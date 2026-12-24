import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-ripple-effect", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-ripple-effect></any-ripple-effect>");

    await expect(page.locator("any-ripple-effect")).toHaveClass(/hydrated/);
  });

  test("clears a stale ink when its parent receives focus", async ({ page }) => {
    await page.setContent(
      '<button id="host"><any-ripple-effect></any-ripple-effect></button>'
    );
    await expect(page.locator("any-ripple-effect")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      const ripple = document.querySelector("any-ripple-effect") as any;
      ripple.shadowRoot.querySelector(".any-ink").classList.add("any-ink-active");
      document.querySelector("#host").dispatchEvent(
        new FocusEvent("focusin", { bubbles: true, composed: true })
      );
    });
    await expect(page.locator("any-ripple-effect .any-ink")).not.toHaveClass(/any-ink-active/);
  });});
