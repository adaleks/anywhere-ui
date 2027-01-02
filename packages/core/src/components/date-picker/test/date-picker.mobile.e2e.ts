import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, focusTrail, setMobileContent, touchDrag, trackFocus } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

const setup = async (page: Page, attributes = "", props: Record<string, unknown> = {}) => {
  await setMobileContent(
    page,
    `<any-date-picker id="date" ${attributes}></any-date-picker>
     <button id="after" type="button">After</button>`
  );
  await expect(page.locator("#date")).toHaveClass(/hydrated/);
  await page.evaluate((values) => {
    const picker = document.querySelector("#date") as any;
    picker.value = new Date(2024, 5, 10);
    Object.assign(picker, values);
    (window as any).values = [];
    picker.addEventListener("valueChange", (event: CustomEvent) =>
      (window as any).values.push(
        Array.isArray(event.detail)
          ? event.detail.map((date: Date) => date.toDateString())
          : event.detail?.toDateString?.() ?? event.detail
      )
    );
  }, props);
};

const input = (page: Page) => page.locator("#date .any-date-picker-input");
const sheet = (page: Page) => page.locator("#date .any-overlay-sheet");
const sheetRoot = (page: Page) => page.locator("#date .any-overlay-sheet-root");
const day = (page: Page, text: number) =>
  page.locator("#date .any-date-picker-day").filter({ hasText: new RegExp(`^${text}$`) }).first();
const title = (page: Page) => page.locator("#date .any-date-picker-title").first();
const values = (page: Page) => page.evaluate(() => (window as any).values);

const open = async (page: Page) => {
  await input(page).tap();
  await expect(sheet(page)).toBeVisible();
  // Let the slide-in animation finish.
  await page.waitForTimeout(400);
};

const expectClosed = async (page: Page) => {
  await expect(sheetRoot(page)).toHaveCount(0);
  await expect(input(page)).toHaveAttribute("aria-expanded", "false");
};

/** The element that has the focus, inside the picker's shadow roots. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let active: Element | null = document.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return { className: active?.className ?? "", label: active?.getAttribute("aria-label") ?? "" };
  });

/** A horizontal touch swipe over the calendar grid. */
const swipeCalendar = async (page: Page, distance: number) => {
  const box = (await page.locator("#date .any-date-picker-table").first().boundingBox())!;
  const y = box.y + box.height / 2;
  const from = { x: box.x + box.width / 2 - distance / 2, y };
  await touchDrag(page, from, { x: from.x + distance, y }, { steps: 6 });
};

test.describe("any-date-picker mobile", () => {
  test("opens a titled bottom sheet with touch-sized days and pinned actions", async ({ page }) => {
    await setup(page);
    await expect.poll(() => deviceModeOf(page, "#date")).toBe("mobile");
    expect((await input(page).boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    // The input never raises the on-screen keyboard.
    await expect(input(page)).toHaveAttribute("readonly", "");

    await open(page);
    await expect(sheet(page)).toHaveAttribute("role", "dialog");
    await expect(page.locator("#date .any-overlay-sheet-title")).toHaveText("Choose a date");
    await expect(page.locator("#date .any-overlay-sheet-close")).toBeVisible();
    const cell = (await day(page, 15).boundingBox())!;
    expect(cell.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    for (const label of ["Previous month", "Next month"]) {
      const nav = (await page.locator(`#date [aria-label="${label}"]`).boundingBox())!;
      expect(nav.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    }
    // Today, Clear and Done sit in the sheet footer, below the calendar.
    const footer = page.locator("#date .any-date-picker-sheet-footer");
    await expect(footer.locator("any-button")).toHaveCount(3);
    const table = (await page.locator("#date .any-date-picker-table").boundingBox())!;
    expect((await footer.boundingBox())!.y).toBeGreaterThanOrEqual(table.y + table.height - 1);
    // The desktop button bar is not repeated in the panel.
    await expect(page.locator("#date .any-date-picker-panel .any-date-picker-footer")).toHaveCount(0);
  });

  test("a tapped day is selected, closes the sheet and restores focus", async ({ page }) => {
    await setup(page);
    await open(page);
    await expect.poll(async () => (await focused(page)).label).toMatch(/Jun 10, 2024/);
    await trackFocus(page);
    await day(page, 15).tap();
    await expectClosed(page);
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    // the focus returns to the read-only field once: no on-screen keyboard (#460)
    const trail = await focusTrail(page);
    expect(trail.filter((step) => step.raisesKeyboard)).toEqual([]);
    expect(trail.filter((step) => !step.inSheet).map((step) => step.element)).toEqual(["ANY-DATE-PICKER>INPUT"]);
    expect(await values(page)).toEqual([new Date(2024, 5, 15).toDateString()]);
    await expect(input(page)).toHaveValue(/Jun 15, 2024/);
    await expect.poll(async () => (await focused(page)).className).toContain("any-date-picker-input");
  });

  test("a horizontal swipe changes the month; vertical moves do not", async ({ page }) => {
    await setup(page);
    await open(page);
    await expect(title(page)).toHaveText(/June 2024/);
    await swipeCalendar(page, -160);
    await expect(title(page)).toHaveText(/July 2024/);
    await swipeCalendar(page, 160);
    await swipeCalendar(page, 160);
    await expect(title(page)).toHaveText(/May 2024/);
    // The sheet stays open and nothing was selected.
    await expect(sheetRoot(page)).toHaveCount(1);
    expect(await values(page)).toEqual([]);

    const box = (await page.locator("#date .any-date-picker-table").boundingBox())!;
    const x = box.x + box.width / 2;
    await touchDrag(page, { x, y: box.y + 40 }, { x: x + 20, y: box.y + 140 }, { steps: 6 });
    await expect(title(page)).toHaveText(/May 2024/);
  });

  test("a range takes two taps; Clear and Done work from the footer", async ({ page }) => {
    await setup(page, "", { selectionMode: "range", value: null });
    await open(page);
    await expect(page.locator("#date .any-overlay-sheet-title")).toHaveText("Choose a date range");
    await page.evaluate(() => {
      const picker = document.querySelector("#date") as any;
      picker.value = [];
    });
    await day(page, 12).tap();
    await expect(sheetRoot(page)).toHaveCount(1);
    await day(page, 18).tap();
    await expectClosed(page);
    await expect(input(page)).toHaveValue(/12.*18/);

    await open(page);
    await page.locator("#date .any-date-picker-sheet-footer any-button", { hasText: "Clear" }).tap();
    await expect(input(page)).toHaveValue("");
    await page.locator("#date .any-date-picker-sheet-footer any-button", { hasText: "Done" }).tap();
    await expectClosed(page);
    await expect.poll(async () => (await focused(page)).className).toContain("any-date-picker-input");
  });

  test("Today selects the current date and closes", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.locator("#date .any-date-picker-sheet-footer any-button", { hasText: "Today" }).tap();
    await expectClosed(page);
    expect(await values(page)).toEqual([new Date().toDateString()]);
  });

  test("month and year views use touch-sized cells", async ({ page }) => {
    await setup(page);
    await open(page);
    await title(page).tap();
    const month = page.locator("#date .any-date-picker-grid-item").first();
    await expect(month).toBeVisible();
    expect((await month.boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    await page.locator("#date .any-date-picker-grid-item", { hasText: "Mar" }).tap();
    await expect(title(page)).toHaveText(/March/);
  });

  test("time selects reach the touch target and follow the locale", async ({ page }) => {
    await setup(page, "", { showTime: true, locale: "en-US" });
    await open(page);
    const selects = page.locator("#date .any-date-picker-time-select");
    await expect(selects).toHaveCount(3);
    for (const index of [0, 1, 2]) {
      expect((await selects.nth(index).boundingBox())!.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    }
    await expect(page.locator("#date").getByRole("combobox", { name: "AM/PM" })).toBeVisible();
  });

  test("a time list opens as its own titled sheet and returns to the calendar (#472)", async ({ page }) => {
    await setup(page, "", { showTime: true, hourFormat: "24" });
    await open(page);
    const hour = page.locator("#date .any-date-picker-time-select").first();
    const box = hour.locator('[role="combobox"]');
    const calendar = page.locator("#date .any-date-picker-panel");

    await box.tap();
    await expect(page.getByRole("dialog", { name: "Hour" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Hour" })).toBeHidden();
    await expect(calendar).toBeVisible();

    await box.tap();
    await hour.locator(".any-listbox-item").filter({ hasText: "00" }).tap();
    await expect(page.getByRole("dialog", { name: "Hour" })).toBeHidden();
    await expect(calendar).toBeVisible();
    await expect(box.locator(".any-dropdown-label")).toHaveText("00");
  });

  test("backdrop, Escape and the close button close it without a change", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.locator("#date .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expectClosed(page);

    await open(page);
    await page.keyboard.press("Escape");
    await expectClosed(page);

    await open(page);
    await page.locator("#date .any-overlay-sheet-close").tap();
    await expectClosed(page);
    expect(await values(page)).toEqual([]);
    await expect(input(page)).toHaveValue(/Jun 10, 2024/);
  });

  test("a hardware keyboard moves between days and selects", async ({ page }) => {
    await setup(page);
    await input(page).focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible();
    await expect.poll(async () => (await focused(page)).label).toMatch(/Jun 10, 2024/);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expectClosed(page);
    expect(await values(page)).toEqual([new Date(2024, 5, 18).toDateString()]);
  });

  test("disabled and readonly block opening from every entry point", async ({ page }) => {
    await setup(page, "disabled");
    await input(page).tap({ force: true });
    await page.evaluate(() => (document.querySelector("#date") as any).open());
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    await page.evaluate(() => {
      const picker = document.querySelector("#date") as any;
      picker.disabled = false;
      picker.readonly = true;
    });
    await input(page).tap();
    await page.locator("#date .any-date-picker-trigger").tap({ force: true });
    await page.evaluate(() => (document.querySelector("#date") as any).toggle());
    await page.waitForTimeout(300);
    await expect(sheetRoot(page)).toHaveCount(0);

    // Disabling an open picker closes its sheet.
    await page.evaluate(() => ((document.querySelector("#date") as any).readonly = false));
    await open(page);
    await page.evaluate(() => ((document.querySelector("#date") as any).disabled = true));
    await expectClosed(page);
  });

  test("min/max and disabled dates stay disabled", async ({ page }) => {
    await setup(page, "", { minDate: new Date(2024, 5, 5), maxDate: new Date(2024, 5, 25) });
    await page.evaluate(() => {
      (document.querySelector("#date") as any).disabledDates = (date: Date) => date.getDay() === 0;
    });
    await open(page);
    await expect(day(page, 3)).toBeDisabled();
    await expect(day(page, 27)).toBeDisabled();
    await expect(day(page, 16)).toBeDisabled(); // a Sunday
    await day(page, 17).tap();
    await expectClosed(page);
    expect(await values(page)).toEqual([new Date(2024, 5, 17).toDateString()]);
  });

  test("invalid shows the error on the input and the helper text", async ({ page }) => {
    await setup(page, 'invalid helper-text="Pick a date"');
    await expect(input(page)).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator("#date .any-date-picker-helper")).toHaveText("Pick a date");
  });

  test("fits a 320px screen, also with two months", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, "", { numberOfMonths: 2, showWeek: true });
    await open(page);
    const box = (await sheet(page).boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    // The months stack; every day cell stays on screen.
    const cells = await page.locator("#date .any-date-picker-day").evaluateAll((items) =>
      items.map((item) => {
        const rect = item.getBoundingClientRect();
        return rect.right;
      })
    );
    expect(Math.max(...cells)).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    // Stacked months keep both navigation buttons in the first header.
    const headers = page.locator("#date .any-date-picker-header");
    await expect(headers.nth(0).locator('[aria-label="Previous month"]')).toBeVisible();
    await expect(headers.nth(0).locator('[aria-label="Next month"]')).toBeVisible();
    await expect(headers.nth(1).locator('[aria-label="Next month"]')).toHaveCount(0);
  });

  test("an inline calendar gets touch-sized days and keeps its own footer", async ({ page }) => {
    await setup(page, "inline");
    // The value arrives after the first render: tap only once the calendar shows its
    // month, or the tap lands on the month shown before (today's) on a slow frame.
    await expect(title(page)).toContainText("2024");
    // poll: the mobile styles apply once the device mode reaches the inline panel
    await expect.poll(async () => (await day(page, 15).boundingBox())?.height ?? 0).toBeGreaterThanOrEqual(TOUCH_TARGET);
    await expect(page.locator("#date .any-date-picker-panel .any-date-picker-footer")).toHaveCount(1);
    await day(page, 15).tap();
    await expect.poll(() => values(page)).toEqual([new Date(2024, 5, 15).toDateString()]);
  });

  test("Pass Through reaches the sheet and unstyled drops the touch styling", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      (document.querySelector("#date") as any).pt = {
        input: ({ state }: any) => ({ "data-mode": state.deviceMode }),
        sheetHeader: { class: "my-sheet-header" },
        doneButton: { class: "my-done" },
        backdrop: { style: { background: "rgb(0, 0, 255)" } },
      };
    });
    await expect(input(page)).toHaveAttribute("data-mode", "mobile");
    await open(page);
    await expect(page.locator("#date .any-overlay-sheet-header")).toHaveClass(/my-sheet-header/);
    await expect(page.locator("#date any-button.my-done")).toHaveCount(1);
    const backdrop = await page.locator("#date .any-overlay-backdrop").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(backdrop).toBe("rgb(0, 0, 255)");
    await page.keyboard.press("Escape");
    await expectClosed(page);

    await page.evaluate(() => ((document.querySelector("#date") as any).unstyled = true));
    await expect(page.locator("#date")).toHaveClass(/any-unstyled/);
    await open(page);
    await expect(page.locator("#date any-overlay")).toHaveClass(/any-unstyled/);
    expect((await day(page, 15).boundingBox())!.height).toBeLessThan(TOUCH_TARGET);
  });

  test("an own desktop mode keeps the anchored panel", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => ((document.querySelector("#date") as any).deviceMode = "desktop"));
    await expect(page.locator("#date")).toHaveAttribute("data-any-device-mode", "desktop");
    await input(page).tap();
    await expect(page.locator("#date .any-date-picker-panel")).toBeVisible();
    await expect(sheetRoot(page)).toHaveCount(0);
    await expect(page.locator("#date .any-date-picker-panel .any-date-picker-footer")).toHaveCount(1);
  });
});
