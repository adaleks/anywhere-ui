import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-dialog", () => {
  test("opens as a modal, locks scroll and closes from the button", async ({
    page,
  }) => {
    await page.setContent(`
      <any-dialog visible header="Settings">
        <p>Dialog body</p>
      </any-dialog>
    `);
    await expect(page.locator("any-dialog")).toHaveClass(/hydrated/);

    const host = page.locator("any-dialog");
    const panel = page.locator("any-dialog .any-dialog");
    await expect(host).toHaveClass(/any-dialog-open/);
    await expect(panel).toBeVisible();
    await expect(page.locator("any-dialog .any-dialog-header")).toContainText(
      "Settings"
    );
    expect(await page.evaluate(() => document.body.style.overflow)).toBe(
      "hidden"
    );

    await page.locator("any-dialog .any-dialog-close").click();
    await page.waitForTimeout(250);

    await expect(host).not.toHaveClass(/any-dialog-open/);
    await expect(panel).toBeHidden();
    expect(await page.evaluate(() => document.body.style.overflow)).toBe("");
  });

  test("closes on Escape and renders slot content", async ({ page }) => {
    await page.setContent(`
      <any-dialog visible>
        <strong slot="header">Custom header</strong>
        <p>Custom body</p>
      </any-dialog>
    `);
    await expect(page.locator("any-dialog")).toHaveClass(/hydrated/);
    await expect(page.getByText("Custom header")).toBeVisible();
    await expect(page.getByText("Custom body")).toBeVisible();

    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    await expect(page.locator("any-dialog")).not.toHaveClass(
      /any-dialog-open/
    );
  });

  test("clears button ripples when the dialog closes", async ({ page }) => {
    await page.setContent(`
      <any-dialog visible header="Settings">
        <div slot="footer"><any-button label="Cancel"></any-button></div>
      </any-dialog>
    `);
    await expect(page.locator("any-dialog")).toHaveClass(/hydrated/);
    await expect(page.locator("any-dialog any-button")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      const button = document.querySelector("any-dialog any-button") as any;
      const ripple = button.shadowRoot.querySelector("any-ripple-effect");
      ripple.shadowRoot.querySelector(".any-ink").classList.add("any-ink-active");
      (document.querySelector("any-dialog") as any).visible = false;
    });
    await page.waitForTimeout(50);
    const active = await page.evaluate(() => {
      const button = document.querySelector("any-dialog any-button") as any;
      const ripple = button.shadowRoot.querySelector("any-ripple-effect");
      return ripple.shadowRoot.querySelectorAll(".any-ink-active").length;
    });
    expect(active).toBe(0);
  });
  test("hides an empty footer and shows one added later", async ({ page }) => {
    await page.setContent(`
      <any-dialog visible header="Settings">
        <p>Dialog body</p>
      </any-dialog>
    `);
    await expect(page.locator("any-dialog")).toHaveClass(/hydrated/);

    const footer = page.locator("any-dialog .any-dialog-footer");
    await expect(footer).toBeHidden();

    await page.evaluate(() => {
      const actions = document.createElement("div");
      actions.slot = "footer";
      actions.textContent = "Save";
      document.querySelector("any-dialog").appendChild(actions);
    });
    await expect(footer).toBeVisible();
    await expect(footer).toHaveCSS("display", "flex");
  });
});
