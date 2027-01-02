import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = 'total-records="120"') => {
  await setMobileContent(
    page,
    `<form id="form"><div style="padding:0.5rem"><any-paginator id="pages" ${attributes}></any-paginator></div></form>`
  );
  await page.evaluate(() => {
    const paginator = document.querySelector("#pages") as any;
    (window as any).changes = [];
    (window as any).leaked = [];
    paginator.addEventListener("pageChange", (event: CustomEvent) =>
      (window as any).changes.push({ page: event.detail.page, rows: event.detail.rows })
    );
    // the sheet's own events (overlay, listbox) stay inside the paginator
    for (const name of ["valueChange", "aOnShow", "aOnHide", "aOnShowStart", "aOnHideStart", "aOnDismiss"]) {
      document.addEventListener(name, () => (window as any).leaked.push(name));
    }
  });
  await expect(page.locator("#pages")).toHaveClass(/hydrated/);
  await expect(status(page)).toBeVisible();
};

const status = (page: Page) => page.locator("#pages .any-paginator-status");
const previous = (page: Page) => page.locator("#pages .any-paginator-prev");
const next = (page: Page) => page.locator("#pages .any-paginator-next");
const rowsButton = (page: Page) => page.locator("#pages .any-paginator-rows-button");
const sheet = (page: Page) => page.locator("#pages any-overlay .any-overlay-sheet");
const option = (page: Page, label: string) =>
  page.locator("#pages any-overlay any-listbox .any-listbox-item", { hasText: new RegExp(`^${label}$`) });
const changes = (page: Page) => page.evaluate(() => (window as any).changes);
const leaked = (page: Page) => page.evaluate(() => (window as any).leaked);

/** The deepest focused element's accessible label or text. */
const focused = (page: Page) =>
  page.evaluate(() => {
    let active = document.activeElement as HTMLElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement as HTMLElement;
    return active?.getAttribute("aria-label") || active?.className || null;
  });

test.describe("any-paginator mobile", () => {
  test("a compact bar: previous, the page status and next, touch-sized", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#pages")).toBe("mobile");
    await expect(status(page)).toHaveText("Page 1 of 12");
    await expect(page.locator("#pages .any-paginator-page")).toHaveCount(0);
    await expect(page.locator("#pages .any-paginator-first")).toHaveCount(0);
    await expect(page.locator("#pages .any-paginator-last")).toHaveCount(0);
    await expect(previous(page)).toBeDisabled();
    for (const target of [previous(page), next(page), rowsButton(page)]) {
      const box = await target.boundingBox();
      expect(box.height).toBeGreaterThanOrEqual(44);
    }
    expect((await next(page).boundingBox()).width).toBeGreaterThanOrEqual(44);
    // previous, status and next share one line
    const tops = await Promise.all(
      [previous(page), status(page), next(page)].map(async (target) => {
        const box = await target.boundingBox();
        return Math.round(box.y + box.height / 2);
      })
    );
    expect(new Set(tops).size).toBe(1);
  });

  test("taps on previous and next change the page", async ({ page }) => {
    await setup(page);
    await next(page).tap();
    await expect(status(page)).toHaveText("Page 2 of 12");
    await next(page).tap();
    await expect(status(page)).toHaveText("Page 3 of 12");
    await previous(page).tap();
    await expect(status(page)).toHaveText("Page 2 of 12");
    expect(await changes(page)).toEqual([
      { page: 2, rows: 10 },
      { page: 3, rows: 10 },
      { page: 2, rows: 10 },
    ]);
    await page.evaluate(() => ((document.querySelector("#pages") as any).page = 12));
    await expect(status(page)).toHaveText("Page 12 of 12");
    await expect(next(page)).toBeDisabled();
  });

  test("rows per page are picked in a sheet", async ({ page }) => {
    await setup(page, 'total-records="120" page="3"');
    await expect(rowsButton(page)).toHaveAttribute("aria-label", "Rows per page: 10");
    await expect(rowsButton(page)).toHaveAttribute("aria-expanded", "false");
    await rowsButton(page).tap();
    await expect(sheet(page)).toBeVisible();
    await expect(rowsButton(page)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator("#pages any-overlay .any-overlay-sheet-title")).toHaveText("Rows per page");
    await expect(page.locator("#pages any-overlay any-listbox .any-listbox-item")).toHaveText(["10", "20", "50"]);
    await expect(option(page, "10")).toHaveAttribute("aria-selected", "true");
    // focus moves into the list
    await expect.poll(() => focused(page)).toBe("Rows per page");
    await option(page, "20").tap();
    await expect(sheet(page)).toBeHidden();
    await expect(rowsButton(page)).toHaveAttribute("aria-label", "Rows per page: 20");
    // a new page size starts on the first page
    await expect(status(page)).toHaveText("Page 1 of 6");
    expect(await changes(page)).toEqual([{ page: 1, rows: 20 }]);
    expect(await leaked(page)).toEqual([]);
    // nothing of the paginator is submitted with a surrounding form
    expect(await page.evaluate(() => [...new FormData(document.querySelector("#form") as HTMLFormElement).keys()])).toEqual([]);
  });

  test("the current value again or Escape closes the sheet without a change", async ({ page }) => {
    await setup(page);
    await rowsButton(page).tap();
    await expect(sheet(page)).toBeVisible();
    await option(page, "10").tap();
    await expect(sheet(page)).toBeHidden();
    await expect(rowsButton(page)).toHaveAttribute("aria-label", "Rows per page: 10");

    await rowsButton(page).focus();
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeVisible();
    await expect.poll(() => focused(page)).toBe("Rows per page");
    await page.keyboard.press("Escape");
    await expect(sheet(page)).toBeHidden();
    await expect(rowsButton(page)).toHaveAttribute("aria-expanded", "false");
    // the focus returns to the button
    await expect.poll(() => focused(page)).toBe("Rows per page: 10");
    expect(await changes(page)).toEqual([]);
    expect(await leaked(page)).toEqual([]);
  });

  test("the keyboard picks rows per page in the sheet", async ({ page }) => {
    await setup(page);
    await rowsButton(page).focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => focused(page)).toBe("Rows per page");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(sheet(page)).toBeHidden();
    await expect(rowsButton(page)).toHaveAttribute("aria-label", "Rows per page: 50");
    expect(await changes(page)).toEqual([{ page: 1, rows: 50 }]);
    await expect.poll(() => focused(page)).toBe("Rows per page: 50");
  });

  test("templates and labels follow the props", async ({ page }) => {
    await setup(
      page,
      'total-records="45" rows="20" show-current-page-report page-status-template="{page} / {pageCount}" rows-per-page-label="Per page"'
    );
    await expect(status(page)).toHaveText("1 / 3");
    await expect(page.locator("#pages .any-paginator-report")).toHaveText("1 to 20 of 45");
    await expect(rowsButton(page)).toHaveAttribute("aria-label", "Per page: 20");
    await rowsButton(page).tap();
    await expect(page.locator("#pages any-overlay .any-overlay-sheet-title")).toHaveText("Per page");
  });

  test("disabled blocks the buttons and the sheet", async ({ page }) => {
    await setup(page, 'total-records="120" page="2" disabled');
    await expect(previous(page)).toBeDisabled();
    await expect(next(page)).toBeDisabled();
    await expect(rowsButton(page)).toBeDisabled();
    await rowsButton(page).tap({ force: true });
    await next(page).tap({ force: true });
    await page.waitForTimeout(200);
    await expect(sheet(page)).toHaveCount(0);
    await expect(status(page)).toHaveText("Page 2 of 12");
    expect(await changes(page)).toEqual([]);
  });

  test("disabling the paginator closes an open sheet", async ({ page }) => {
    await setup(page);
    await rowsButton(page).tap();
    await expect(sheet(page)).toBeVisible();
    await page.evaluate(() => ((document.querySelector("#pages") as any).disabled = true));
    await expect(sheet(page)).toBeHidden();
  });

  test("switching the device mode shows the page links on desktop", async ({ page }) => {
    await setup(page);
    await rowsButton(page).tap();
    await expect(sheet(page)).toBeVisible();
    await page.evaluate(() => ((document.querySelector("#pages") as any).deviceMode = "desktop"));
    await expect.poll(() => deviceModeOf(page, "#pages")).toBe("desktop");
    // the mobile sheet is gone; the rows list brings its own overlay, inside any-dropdown
    await expect
      .poll(() => page.locator("#pages").evaluate((element) => element.shadowRoot!.querySelectorAll("any-overlay").length))
      .toBe(0);
    await expect(page.locator("#pages .any-paginator-page")).toHaveCount(5);
    await expect(page.locator("#pages .any-paginator-rows-select")).toBeVisible();
    await page.evaluate(() => ((document.querySelector("#pages") as any).deviceMode = "mobile"));
    await expect(status(page)).toBeVisible();
    await expect(sheet(page)).toHaveCount(0);
  });

  test("a mobile ancestor makes the paginator mobile", async ({ page }) => {
    await page.setContent(
      `<link rel="stylesheet" href="/build/anywhere-ui.css"><div device-mode="mobile"><any-paginator id="pages" total-records="30"></any-paginator></div>`
    );
    await expect(page.locator("#pages")).toHaveClass(/hydrated/);
    await expect.poll(() => deviceModeOf(page, "#pages")).toBe("mobile");
    await expect(status(page)).toHaveText("Page 1 of 3");
  });

  test("unstyled drops the mobile styles", async ({ page }) => {
    await setup(page, 'total-records="120" unstyled');
    await expect(status(page)).toBeVisible();
    const minHeight = await next(page).evaluate((button) => getComputedStyle(button).minHeight);
    expect(minHeight).not.toBe("44px");
    const border = await rowsButton(page).evaluate((button) => getComputedStyle(button).borderTopWidth);
    expect(border).toBe("0px");
  });

  test("320px: the bar fits without page scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, 'total-records="12345" show-current-page-report');
    expect(await hasHorizontalScroll(page)).toBe(false);
    const box = await page.locator("#pages .any-paginator").boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    await expect(status(page)).toHaveText("Page 1 of 1235");
  });
});
