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
  });
  test("updates the time and preserves it when selecting a day", async ({ page }) => {
    await setup(page, { showTime: true, hourFormat: "24", value: new Date(2024, 5, 10, 9, 30) });
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    await expect(picker.locator(".any-date-picker-time")).toBeVisible();
    const selects = picker.locator(".any-date-picker-time-select");
    await selects.nth(0).selectOption("14");
    await selects.nth(1).selectOption("45");
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(/14:45/);

    await picker.locator(".any-date-picker-day").filter({ hasText: /^15$/ }).first().click();
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(/Jun 15, 2024.*14:45/);
    const selected = await page.locator("any-date-picker").evaluate((el: any) => ({
      day: el.value.getDate(),
      hour: el.value.getHours(),
      minute: el.value.getMinutes(),
    }));
    expect(selected).toEqual({ day: 15, hour: 14, minute: 45 });
  });

  test("supports time-only mode", async ({ page }) => {
    await setup(page, { timeOnly: true, hourFormat: "24", value: new Date(2024, 5, 10, 9, 30) });
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    await expect(picker.locator(".any-date-picker-time")).toBeVisible();
    await expect(picker.locator(".any-date-picker-table")).toHaveCount(0);
    const selects = picker.locator(".any-date-picker-time-select");
    await selects.nth(0).selectOption("07");
    await selects.nth(1).selectOption("05");
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(/07:05/);
  });

  test("selects a month in month view", async ({ page }) => {
    await setup(page, { view: "month", value: new Date(2024, 5, 10) });
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    await expect(picker.locator(".any-date-picker-months")).toBeVisible();
    await picker.locator(".any-date-picker-grid-item").filter({ hasText: /^Jun$/ }).click();
    await expect(picker.locator(".any-date-picker-panel")).toBeHidden();
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(/Jun 1, 2024/);
  });

  test("selects a year in year view", async ({ page }) => {
    await setup(page, { view: "year", value: new Date(2024, 5, 10) });
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    await expect(picker.locator(".any-date-picker-years")).toBeVisible();
    await picker.locator(".any-date-picker-grid-item").filter({ hasText: "2025" }).click();
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(/Jan 1, 2025/);
  });

  test("renders and selects in an inline calendar", async ({ page }) => {
    await setup(page, { inline: true, value: new Date(2024, 5, 10) });
    const picker = page.locator("any-date-picker");

    await expect(picker.locator(".any-date-picker-input")).toHaveCount(0);
    await expect(picker.locator(".any-date-picker-panel")).toBeVisible();
    await picker.locator(".any-date-picker-day").filter({ hasText: /^15$/ }).first().click();
    await expect(picker.locator(".any-date-picker-panel")).toBeVisible();
    expect(await picker.evaluate((el: any) => el.value.getDate())).toBe(15);
  });

  test("applies a preset range", async ({ page }) => {
    await setup(page, {
      selectionMode: "range",
      value: [new Date(2024, 5, 10), new Date(2024, 5, 18)],
      presets: [
        { label: "Last 7 days", start: new Date(2024, 5, 4), end: new Date(2024, 5, 10) },
      ],
    });
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    await picker.locator(".any-date-picker-preset").click();
    await expect(picker.locator(".any-date-picker-panel")).toBeHidden();
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(/Jun 4, 2024.*Jun 10, 2024/);
  });

  test("navigates the day grid with the keyboard", async ({ page }) => {
    await setup(page);
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    const focused = picker.locator(".any-date-picker-day").filter({ hasText: /^10$/ }).first();
    await expect(focused).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(/Jun 18, 2024/);
  });

  test("does not open when disabled", async ({ page }) => {
    await setup(page, { disabled: true });
    const picker = page.locator("any-date-picker");
    await picker.locator(".any-date-picker-input").click({ force: true });
    await expect(picker.locator(".any-date-picker-panel")).toBeHidden();
  });
  test("follows the en-US 12h format with AM/PM", async ({ page }) => {
    await setup(page, {
      timeOnly: true,
      locale: "en-US",
      value: new Date(2024, 5, 10, 14, 30),
    });
    const picker = page.locator("any-date-picker");

    await picker.locator(".any-date-picker-input").click();
    const period = picker.locator('select[aria-label="AM/PM"]');
    await expect(period).toBeVisible();
    await expect(picker.locator('select[aria-label="Hour"]')).toHaveValue("2");
    await period.selectOption("PM");
    await picker.locator('select[aria-label="Hour"]').selectOption("3");
    await expect(picker.locator(".any-date-picker-input")).toHaveValue(/03:30 PM/);
    expect(await picker.evaluate((el: any) => el.value.getHours())).toBe(15);
  });});
