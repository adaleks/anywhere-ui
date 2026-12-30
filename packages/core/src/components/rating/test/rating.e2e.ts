import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const setup = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  for (const host of await page.locator("any-rating").all()) await expect(host).toHaveClass(/hydrated/);
};

/** Records the events of `#field` on the window. */
const recordEvents = (page: Page) =>
  page.evaluate(() => {
    const field = document.querySelector("#field")!;
    Object.assign(window, { changes: [], focuses: 0, blurs: 0 });
    field.addEventListener("valueChange", (event: CustomEvent) => (window as any).changes.push(event.detail));
    field.addEventListener("aOnFocus", () => (window as any).focuses++);
    field.addEventListener("aOnBlur", () => (window as any).blurs++);
  });

const events = (page: Page) =>
  page.evaluate(() => {
    const w = window as any;
    return { changes: w.changes as unknown[], focuses: w.focuses as number, blurs: w.blurs as number };
  });

const star = (page: Page, value: number, host = "#field") => page.locator(`${host} [role='radio']`).nth(value - 1);

const value = (page: Page, host = "#field") => page.locator(host).evaluate((el: any) => el.value);

/** The value of the focused star, or 0. */
const focusedStar = (page: Page, host = "#field") =>
  page.locator(host).evaluate((el) => [...el.shadowRoot!.querySelectorAll("[role='radio']")].indexOf(el.shadowRoot!.activeElement as HTMLElement) + 1);

/** How many stars are drawn as selected (the score or the hovered preview). */
const lit = (page: Page) => page.locator("#field .any-rating-star-on").count();

test.describe("any-rating", () => {
  test("a click picks a star, the same star clears it, and hovering previews the score", async ({ page }) => {
    await setup(page, `<any-rating id="field"></any-rating><button id="after">After</button>`);
    await recordEvents(page);
    await star(page, 3).hover();
    await expect.poll(() => lit(page)).toBe(3);
    await page.mouse.move(600, 400);
    await expect.poll(() => lit(page)).toBe(0);

    await star(page, 4).click();
    expect(await value(page)).toBe(4);
    await expect(star(page, 4)).toHaveAttribute("aria-checked", "true");
    await expect(star(page, 4)).toBeFocused();
    await star(page, 2).hover();
    await expect.poll(() => lit(page)).toBe(2);
    await star(page, 4).click();
    expect(await value(page)).toBeNull();

    await page.locator("#after").focus();
    expect(await events(page)).toEqual({ changes: [4, null], focuses: 1, blurs: 1 });
  });

  test("the group is one tab stop and the keys change the score", async ({ page }) => {
    await setup(page, `<button id="before">Before</button><any-rating id="field" value="2"></any-rating><button id="after">After</button>`);
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect.poll(() => focusedStar(page)).toBe(2);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowUp");
    await expect.poll(() => value(page)).toBe(4);
    await expect.poll(() => focusedStar(page)).toBe(4);
    await page.keyboard.press("End");
    await page.keyboard.press("ArrowRight");
    expect(await value(page)).toBe(5);
    await page.keyboard.press("Home");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("ArrowDown");
    expect(await value(page)).toBe(1);
    await page.keyboard.press("3");
    expect(await value(page)).toBe(3);
    await page.keyboard.press("Backspace");
    expect(await value(page)).toBeNull();
    // Space picks the focused star
    await page.keyboard.press("Space");
    expect(await value(page)).toBe(1);
    // Tab leaves the group at once
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect.poll(() => focusedStar(page)).toBe(1);

    // right-to-left mirrors the horizontal arrows
    await page.locator("#field").evaluate((el) => (el.dir = "rtl"));
    await page.keyboard.press("ArrowLeft");
    expect(await value(page)).toBe(2);
  });

  test("cancel=false keeps the score; readonly shows it and takes the focus", async ({ page }) => {
    await setup(
      page,
      `<any-rating id="field" value="3" cancel="false"></any-rating>
       <any-rating id="readonly" value="4" readonly></any-rating>`,
    );
    await star(page, 3).click();
    await page.keyboard.press("Delete");
    await page.keyboard.press("Backspace");
    expect(await value(page)).toBe(3);

    await star(page, 2, "#readonly").click();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("1");
    expect(await value(page, "#readonly")).toBe(4);
    await star(page, 1, "#readonly").hover();
    await expect(page.locator("#readonly .any-rating-star-on")).toHaveCount(4);
    expect(await focusedStar(page, "#readonly")).toBeGreaterThan(0);
  });

  test("required keeps the form from submitting until a star is picked", async ({ page }) => {
    await setup(page, `<form id="form"><any-rating id="field" name="score" required></any-rating></form>`);
    const invalid = () => page.locator("#field").evaluate((el) => el.matches(":invalid"));
    expect(await invalid()).toBe(true);
    await star(page, 5).click();
    await expect.poll(invalid).toBe(false);
    expect(await page.evaluate(() => new FormData(document.getElementById("form") as HTMLFormElement).get("score"))).toBe("5");
  });

  test("disabled blocks clicks, keys, the tab stop and setFocus()", async ({ page }) => {
    await setup(page, `<button id="before">Before</button><any-rating id="field" value="2" disabled></any-rating><button id="after">After</button>`);
    await recordEvents(page);
    await star(page, 4).click({ force: true });
    await page.locator("#field").evaluate((el: any) => el.setFocus());
    expect(await focusedStar(page)).toBe(0);
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
    await star(page, 5).hover({ force: true });
    await expect.poll(() => lit(page)).toBe(2);
    expect(await value(page)).toBe(2);
    expect((await events(page)).changes).toEqual([]);
  });

  test("custom icons, a label naming the group, and unstyled", async ({ page }) => {
    await page.route("**/api.iconify.design/**", (route) =>
      route.fulfill({
        contentType: "application/json",
        body: JSON.stringify({
          prefix: "fa-solid",
          icons: { heart: { body: '<path fill="currentColor" d="M2 2h20v20H2z"/>', width: 24, height: 24 } },
        }),
      }),
    );
    await setup(page, `<label for="field">Your stay</label><any-rating id="field" value="2" selected-icon="fa-solid:heart"></any-rating>`);
    await expect(page.getByRole("radiogroup", { name: "Your stay" })).toBeVisible();
    await expect(page.locator("#field .any-rating-icon svg")).toHaveCount(5);
    await expect(page.locator("#field .any-rating-icon svg path[d='M2 2h20v20H2z']")).toHaveCount(5);
    await expect(star(page, 2)).toHaveAttribute("part", /starSelected/);

    const size = () => star(page, 1).evaluate((el) => Math.round(el.getBoundingClientRect().width));
    expect(await size()).toBe(28);
    await page.locator("#field").evaluate((el: any) => (el.unstyled = true));
    await expect(page.locator("#field")).toHaveClass(/any-unstyled/);
    await expect.poll(size).toBeLessThan(28);
  });
});
