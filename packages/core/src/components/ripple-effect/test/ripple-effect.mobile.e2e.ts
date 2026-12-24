import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, setMobileContent, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div id="list" style="height:200px;overflow-y:auto">
       ${Array.from(
         { length: 12 },
         (_, index) =>
           `<div class="row" id="row${index}" style="height:56px;display:flex;align-items:center;padding:0 1rem">
              Row ${index}<any-ripple-effect ${attributes}></any-ripple-effect>
            </div>`
       ).join("")}
     </div>`
  );
  await expect(page.locator("#row0 any-ripple-effect")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    (window as any).clicks = [];
    document.querySelectorAll(".row").forEach((row) =>
      row.addEventListener("click", () => (window as any).clicks.push(row.id))
    );
  });
};

const inkClasses = (page: Page, row = "#row0") =>
  page.locator(`${row} any-ripple-effect .any-ink`).evaluate((element) => element.className);
const clicks = (page: Page) => page.evaluate(() => (window as any).clicks as string[]);

/** Presses a finger on the middle of a row and keeps it down while `whileDown` runs. */
const hold = async (page: Page, row: string, whileDown: () => Promise<void>) => {
  const box = await page.locator(row).boundingBox();
  const at = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await touchDrag(page, at, at, { steps: 1, whileDown });
};

test.describe("any-ripple-effect mobile", () => {
  test("a tap ripples at once and its click is not delayed", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#row0 any-ripple-effect")).toBe("mobile");
    await page.locator("#row0").tap();
    expect(await clicks(page)).toEqual(["row0"]);
    expect(await inkClasses(page)).toMatch(/any-ink-active/);
  });

  test("a resting finger holds the ink until it lifts (mobile)", async ({ page }) => {
    await setup(page);
    await hold(page, "#row1", async () => {
      await expect.poll(() => inkClasses(page, "#row1")).toMatch(/any-ink-held/);
      await page.waitForTimeout(600);
      // still held after its grow animation
      expect(await inkClasses(page, "#row1")).toMatch(/any-ink-held/);
    });
    await expect.poll(() => inkClasses(page, "#row1")).toMatch(/any-ink-release/);
  });

  test("a scroll does not ripple", async ({ page }) => {
    await setup(page);
    const box = await page.locator("#row2").boundingBox();
    const x = box.x + box.width / 2;
    await touchDrag(page, { x, y: box.y + box.height / 2 }, { x, y: box.y - 100 }, { steps: 6 });
    await expect.poll(() => page.locator("#list").evaluate((list) => list.scrollTop)).toBeGreaterThan(0);
    for (const row of ["#row1", "#row2", "#row3"]) {
      expect(await inkClasses(page, row)).not.toMatch(/any-ink-(active|held)/);
    }
    expect(await clicks(page)).toEqual([]);
  });

  test("desktop deviceMode plays the ripple once instead of holding it", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#row0 any-ripple-effect")).toBe("desktop");
    await hold(page, "#row0", async () => {
      await expect.poll(() => inkClasses(page)).toMatch(/any-ink-active/);
      expect(await inkClasses(page)).not.toMatch(/any-ink-held/);
    });
  });

  test("the ink does not block taps on the content under it", async ({ page }) => {
    await setup(page);
    const pointerEvents = await page
      .locator("#row0 any-ripple-effect")
      .evaluate((element) => getComputedStyle(element).pointerEvents);
    expect(pointerEvents).toBe("none");
  });

  test("unstyled shows no ink", async ({ page }) => {
    await setup(page, "unstyled");
    await page.locator("#row0").tap();
    const display = await page
      .locator("#row0 any-ripple-effect .any-ink")
      .evaluate((element) => getComputedStyle(element).display);
    expect(display).toBe("none");
    expect(await clicks(page)).toEqual(["row0"]);
  });

  test("keyboard: a row stays focusable and clickable with the ripple inside", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      const row = document.querySelector("#row0") as HTMLElement;
      row.tabIndex = 0;
      row.addEventListener("keydown", (event) => event.key === "Enter" && row.click());
    });
    await page.locator("#row0").focus();
    await page.keyboard.press("Enter");
    expect(await clicks(page)).toEqual(["row0"]);
  });
});
