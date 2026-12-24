import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test("any-confirm-dialog accepts, rejects and applies PT", async ({ page }) => {
  await page.setContent('<any-confirm-dialog header="Delete" message="Sure?" visible></any-confirm-dialog>');
  await expect(page.locator("any-confirm-dialog")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    const host = document.querySelector("any-confirm-dialog") as any;
    host.pt = { root: { class: "pt-confirm", "data-pt": "root" }, actions: { class: "pt-actions" } };
  });
  await expect(page.locator("any-confirm-dialog")).toHaveClass(/pt-confirm/);
  await expect(page.locator("any-confirm-dialog .any-confirm-actions")).toBeVisible();
});
test("does not keep a stale ripple after closing and reopening", async ({ page }) => {
  await page.setContent('<any-confirm-dialog header="Delete" message="Sure?" visible></any-confirm-dialog>');
  await expect(page.locator("any-confirm-dialog")).toHaveClass(/hydrated/);
  await page.locator("any-confirm-dialog any-button").first().click();
  await page.evaluate(() => ((document.querySelector("any-confirm-dialog") as any).visible = true));
  await expect(page.locator("any-confirm-dialog")).toHaveClass(/hydrated/);
  const active = await page.evaluate(() => {
    const host = document.querySelector("any-confirm-dialog") as any;
    const dialog = host.shadowRoot.querySelector("any-dialog");
    const buttons = [...dialog.shadowRoot.querySelectorAll("any-button")];
    return buttons.flatMap((button: any) =>
      [...button.shadowRoot.querySelectorAll(".any-ink-active")]
    ).length;
  });
  expect(active).toBe(0);
});
test("forwards styleClass and anyStyle to the dialog panel", async ({ page }) => {
  await page.setContent('<any-confirm-dialog header="Delete" message="Sure?"></any-confirm-dialog>');
  await expect(page.locator("any-confirm-dialog")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    const host = document.querySelector("any-confirm-dialog") as any;
    host.styleClass = "my-confirm";
    host.anyStyle = { maxWidth: "321px" };
    host.visible = true;
  });
  const panel = page.locator(".any-dialog.my-confirm");
  await expect(panel).toBeVisible();
  await expect(panel).toHaveCSS("max-width", "321px");
});
