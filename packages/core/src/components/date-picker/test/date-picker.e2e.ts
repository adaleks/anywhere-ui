import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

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
  });

  const focusedDate = (page: any) =>
    page.evaluate(() =>
      document.querySelector("any-date-picker").shadowRoot.activeElement?.getAttribute("data-date")
    );

  test("selects a range across two months without moving the view", async ({ page }) => {
    await setup(page, { selectionMode: "range", numberOfMonths: 2, locale: "en-US", value: null });
    const picker = page.locator("any-date-picker");
    await picker.locator(".any-date-picker-input").click();

    const titles = picker.locator(".any-date-picker-title");
    await expect(titles).toHaveCount(2);
    const first = await titles.first().textContent();
    await picker.locator(".any-date-picker-day").filter({ hasText: /^20$/ }).first().click();
    const second = picker.locator(".any-date-picker-group").nth(1);
    await second.locator(".any-date-picker-day").filter({ hasText: /^5$/ }).hover();
    await expect(picker.locator(".any-date-picker-day-range").first()).toBeVisible();
    await second.locator(".any-date-picker-day").filter({ hasText: /^5$/ }).click();

    await expect(picker.locator(".any-date-picker-panel")).toBeHidden();
    expect(await picker.evaluate((el: any) => el.value.map((date: Date) => date.getDate()))).toEqual([20, 5]);
    await picker.locator(".any-date-picker-input").click();
    await expect(titles.first()).toHaveText(first);
  });

  test("moves keyboard focus across months, years and month ends", async ({ page }) => {
    await setup(page, { numberOfMonths: 2, value: new Date(2024, 0, 31) });
    const picker = page.locator("any-date-picker");
    await picker.locator(".any-date-picker-input").click();
    await expect.poll(() => focusedDate(page)).toBe("2024-0-31");

    // Jan 31 + 1 month is the last day of February, not March 2.
    await page.keyboard.press("PageDown");
    await expect.poll(() => focusedDate(page)).toBe("2024-1-29");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => focusedDate(page)).toBe("2024-2-1");
    await expect(picker.locator(".any-date-picker-title").nth(1)).toHaveText(/March 2024/);
    await page.keyboard.press("Shift+PageUp");
    await expect.poll(() => focusedDate(page)).toBe("2023-2-1");
    await expect(picker.locator('.any-date-picker-day[tabindex="0"]')).toHaveCount(1);
  });

  test("skips disabled days with the arrow keys", async ({ page }) => {
    await setup(page, { value: new Date(2024, 5, 14) });
    const picker = page.locator("any-date-picker");
    // Functions do not survive evaluate() arguments, so the predicate is set in the page.
    await picker.evaluate((el: any) => {
      el.disabledDates = (date: Date) => date.getDay() === 0 || date.getDay() === 6;
    });
    await picker.locator(".any-date-picker-input").click();
    await expect.poll(() => focusedDate(page)).toBe("2024-5-14");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => focusedDate(page)).toBe("2024-5-17");
  });

  test("the focus reaches the day when the panel shows late", async ({ page }) => {
    await setup(page, { value: new Date(2024, 5, 14) });
    // Slow frames: the overlay shows the panel well after the open (a fixed retry
    // delay used to give up before that and leave the focus nowhere).
    await page.evaluate(() => {
      const raf = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) => window.setTimeout(() => raf(callback), 300) as any;
    });
    await page.locator("any-date-picker .any-date-picker-input").click();
    await expect.poll(() => focusedDate(page)).toBe("2024-5-14");
    await page.keyboard.press("ArrowRight");
    await expect.poll(() => focusedDate(page)).toBe("2024-5-15");
  });

  test("previews a range end with the keyboard", async ({ page }) => {
    await setup(page, { selectionMode: "range", value: null, inline: true });
    const picker = page.locator("any-date-picker");
    await picker.locator('[data-date="2024-5-10"]').click();
    await page.keyboard.press("ArrowDown");
    await expect(picker.locator(".any-date-picker-day-range")).toHaveCount(6);
    await page.keyboard.press("Enter");
    expect(await picker.evaluate((el: any) => el.value.map((date: Date) => date.getDate()))).toEqual([10, 17]);
  });

  test("moves between months in the month grid with the arrow keys", async ({ page }) => {
    await setup(page, { view: "month", locale: "en-US" });
    const picker = page.locator("any-date-picker");
    await picker.locator(".any-date-picker-input").click();
    const june = picker.locator(".any-date-picker-grid-item", { hasText: "Jun" });
    await expect(june).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(picker.locator(".any-date-picker-grid-item", { hasText: "Sep" })).toBeFocused();
    await page.keyboard.press("ArrowLeft");
    await expect(picker.locator(".any-date-picker-grid-item", { hasText: "Aug" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect.poll(() => picker.evaluate((el: any) => el.value?.getMonth())).toBe(7);
  });

  test("shows week numbers, a day template and footer content", async ({ page }) => {
    await page.setContent(
      '<any-date-picker><button slot="footer" id="done">Done</button></any-date-picker>'
    );
    await page.evaluate(() => {
      const picker = document.querySelector("any-date-picker") as any;
      picker.value = new Date(2024, 5, 10);
      picker.showWeek = true;
      picker.firstDayOfWeek = 1;
      picker.dateTemplate = ({ day, otherMonth }: any) => {
        if (otherMonth || day !== 12) return null;
        const mark = document.createElement("span");
        mark.className = "event-dot";
        mark.textContent = "12";
        return mark;
      };
      document.getElementById("done").addEventListener("click", () => picker.close());
    });
    const picker = page.locator("any-date-picker");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.locator(".any-date-picker-input").click();

    await expect(picker.locator(".any-date-picker-week-number").first()).toHaveText("22");
    await expect(picker.locator('[data-date="2024-5-12"] .event-dot')).toBeVisible();
    await expect(picker.locator(".any-date-picker-footer-content")).toBeVisible();
    await page.locator("#done").click();
    await expect(picker.locator(".any-date-picker-panel")).toBeHidden();
  });

  test("keeps two months inside a 320px viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 900 });
    await setup(page, { numberOfMonths: 2, showWeek: true });
    const picker = page.locator("any-date-picker");
    await picker.locator(".any-date-picker-input").click();
    await expect(picker.locator(".any-date-picker-panel")).toBeVisible();
    await expect(picker.locator(".any-date-picker-table")).toHaveCount(2);
    const box = await picker.locator(".any-date-picker-panel").boundingBox();
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  });
});
