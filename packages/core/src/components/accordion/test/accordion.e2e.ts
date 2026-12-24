import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test("any-accordion opens a panel", async ({ page }) => {
  await page.setContent(
    '<any-accordion><any-accordion-panel header="One">First</any-accordion-panel><any-accordion-panel header="Two">Second</any-accordion-panel></any-accordion>'
  );
  await expect(page.locator("any-accordion")).toHaveClass(/hydrated/);
  await page.locator("any-accordion-panel").nth(1).locator("button").click();
  await expect(page.locator("any-accordion-panel").nth(1).locator(".any-accordion-content")).toBeVisible();
});

// `unstyled` set after the first render still reaches the component.
test("any-accordion-panel applies unstyled at runtime", async ({ page }) => {
  await page.setContent("<any-accordion><any-accordion-panel header=\"One\">First</any-accordion-panel></any-accordion>");
  const host = page.locator("any-accordion-panel");
  await expect(host).toHaveClass(/hydrated/);
  await expect(host).not.toHaveClass(/any-unstyled/);
  await page.evaluate(() => ((document.querySelector("any-accordion-panel") as any).unstyled = true));
  await expect(host).toHaveClass(/any-unstyled/);
  await page.evaluate(() => ((document.querySelector("any-accordion-panel") as any).unstyled = false));
  await expect(host).not.toHaveClass(/any-unstyled/);
});

test("any-accordion: ARIA, keyboard and the accordion's pt and disabled reach the panels", async ({ page }) => {
  await page.setContent(`
    <any-accordion>
      <any-accordion-panel header="One">First</any-accordion-panel>
      <any-accordion-panel header="Two" disabled>Second</any-accordion-panel>
      <any-accordion-panel header="Three">Third</any-accordion-panel>
    </any-accordion>`);
  await expect(page.locator("any-accordion")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    (document.querySelector("any-accordion") as any).pt = { header: { class: "from-accordion" } };
  });
  const headers = page.locator("any-accordion-panel .any-accordion-header");
  await expect(headers.nth(2)).toHaveClass(/from-accordion/);
  await expect(headers.nth(0)).toHaveAttribute("aria-expanded", "true");
  const region = page.locator("any-accordion-panel").nth(0).locator('[role="region"]');
  await expect(headers.nth(0)).toHaveAttribute("aria-controls", (await region.getAttribute("id")) ?? "");

  // arrows skip the disabled panel
  await headers.nth(0).focus();
  await page.keyboard.press("ArrowDown");
  await expect(headers.nth(2)).toBeFocused();
  await page.keyboard.press("Space");
  await expect(page.locator("any-accordion-panel").nth(2).locator(".any-accordion-content")).toBeVisible();
  await page.keyboard.press("Home");
  await expect(headers.nth(0)).toBeFocused();

  // a disabled accordion disables every header
  await page.evaluate(() => ((document.querySelector("any-accordion") as any).disabled = true));
  await expect(headers.nth(0)).toBeDisabled();
  await expect(headers.nth(2)).toBeDisabled();
  await headers.nth(0).click({ force: true });
  await expect(page.locator("any-accordion-panel").nth(2).locator(".any-accordion-content")).toBeVisible();
});
