import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

const setup = async (page: any, props: Record<string, unknown> = {}) => {
  await page.setContent("<any-date-picker></any-date-picker>");
  await page.evaluate((values) => {
    const picker = document.querySelector("any-date-picker") as any;
    picker.value = new Date(2024, 5, 10);
    Object.assign(picker, values);
  }, props);
  await expect(page.locator("any-date-picker")).toHaveClass(/hydrated/);
};

test.describe("any-date-picker", () => {
  test("opens the calendar and selects a day", async ({ page }) => {
    await setup(page);
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    await expect(picker.locator(".any-date-picker-panel")).toBeVisible();
    await picker
      .locator(".any-date-picker-day")
      .filter({ hasText: /^15$/ })
      .first()
      .click();

    await expect(picker.locator(".any-date-picker-panel")).toBeHidden();
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(
      /Jun 15, 2024/
    );
  });

  test("supports ranges and keyboard dismissal", async ({ page }) => {
    await setup(page, { selectionMode: "range" });
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    await picker
      .locator(".any-date-picker-day")
      .filter({ hasText: /^12$/ })
      .first()
      .click();
    await picker
      .locator(".any-date-picker-day")
      .filter({ hasText: /^18$/ })
      .first()
      .click();

    await expect(picker.locator(".any-date-picker-input")).toHaveValue(
      /Jun 12, 2024.*Jun 18, 2024/
    );

    await picker.locator(".any-date-picker-input").click();
    await page.keyboard.press("Escape");
    await expect(picker.locator(".any-date-picker-panel")).toBeHidden();
  });

  test("stays inside the viewport on mobile", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await setup(page);
    await page.locator("any-date-picker .any-date-picker-input").click();

    const panel = page.locator("any-date-picker .any-date-picker-panel");
    await expect(panel).toBeVisible();
    const box = await panel.boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(390);
  });

  test("switches month and year from the title and previews a range", async ({ page }) => {
    await setup(page, { selectionMode: "range" });
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    await picker.locator(".any-date-picker-title").click();
    await expect(picker.locator(".any-date-picker-months")).toBeVisible();
    await picker.locator(".any-date-picker-grid-item").filter({ hasText: "Mar" }).click();
    await expect(picker.locator(".any-date-picker-title")).toContainText("March 2024");

    await picker.locator(".any-date-picker-title").click();
    await picker.locator(".any-date-picker-title").click();
    await expect(picker.locator(".any-date-picker-years")).toBeVisible();
    await picker.locator(".any-date-picker-grid-item").filter({ hasText: "2025" }).click();
    await expect(picker.locator(".any-date-picker-months")).toBeVisible();
    await picker.locator(".any-date-picker-grid-item").filter({ hasText: "Jan" }).click();

    await picker.locator(".any-date-picker-day").filter({ hasText: /^12$/ }).first().click();
    await picker.locator(".any-date-picker-day").filter({ hasText: /^18$/ }).first().hover();
    await expect(picker.locator(".any-date-picker-day-range").first()).toBeVisible();
  });
  test("closes on an outside click", async ({ page }) => {
    await setup(page);
    const picker = page.locator("any-date-picker");
    await picker.locator(".any-date-picker-input").click();
    await expect(picker.locator(".any-date-picker-panel")).toBeVisible();
    await page.mouse.click(10, 10);
    await expect(picker.locator(".any-date-picker-panel")).toBeHidden();
  });});
