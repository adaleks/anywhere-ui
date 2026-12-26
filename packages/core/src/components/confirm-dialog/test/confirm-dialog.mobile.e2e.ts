import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<button id="opener" type="button" onclick="document.querySelector('#confirm').visible = true">Delete</button>
     <any-confirm-dialog id="confirm" header="Delete file?" message="This cannot be undone."
       accept-label="Delete" severity="danger" ${attributes}></any-confirm-dialog>`
  );
  await expect(page.locator("#confirm")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    const confirm = document.querySelector("#confirm");
    (window as any).events = [];
    for (const name of ["aOnAccept", "aOnReject", "visibleChange"]) {
      confirm.addEventListener(name, (event: CustomEvent) =>
        (window as any).events.push(`${name}:${JSON.stringify(event.detail ?? null)}`)
      );
    }
  });
};

const sheet = (page: Page) => page.locator("#confirm .any-overlay-sheet");
const actions = (page: Page) => page.locator("#confirm any-button");
const events = (page: Page) => page.evaluate(() => (window as any).events as string[]);

const open = async (page: Page) => {
  await page.locator("#opener").tap();
  await expect(sheet(page)).toBeVisible();
  await page.waitForTimeout(400);
};

const expectClosed = async (page: Page) => {
  await expect(page.locator("#confirm .any-overlay-sheet-root")).toHaveCount(0);
  expect(await page.evaluate(() => (document.querySelector("#confirm") as any).visible)).toBe(false);
};

test.describe("any-confirm-dialog mobile", () => {
  test("opens a bottom sheet with full-width actions side by side", async ({ page }) => {
    await setup(page);
    await expect.poll(() => deviceModeOf(page, "#confirm")).toBe("mobile");
    await open(page);
    await expect(page.locator("#confirm .any-overlay-sheet-title")).toHaveText("Delete file?");
    await expect(page.locator("#confirm any-dialog p")).toHaveText("This cannot be undone.");
    const [reject, accept] = await Promise.all([actions(page).nth(0).boundingBox(), actions(page).nth(1).boundingBox()]);
    expect(Math.round(reject.y)).toBe(Math.round(accept.y));
    expect(Math.abs(reject.width - accept.width)).toBeLessThanOrEqual(1);
    expect(reject.width + accept.width).toBeGreaterThan(page.viewportSize().width * 0.8);
    expect(accept.height).toBeGreaterThanOrEqual(44);
    // The danger severity colors the accept button.
    await expect(actions(page).nth(1).locator("button")).toHaveCSS("background-color", "rgb(239, 68, 68)");
  });

  test("accept and reject emit once and close the sheet", async ({ page }) => {
    await setup(page);
    await open(page);
    await actions(page).nth(1).tap();
    await expectClosed(page);
    await expect.poll(() => events(page)).toEqual(["aOnAccept:null", "visibleChange:false"]);

    await open(page);
    await actions(page).nth(0).tap();
    await expectClosed(page);
    await expect.poll(() => events(page)).toEqual([
      "aOnAccept:null",
      "visibleChange:false",
      "aOnReject:null",
      "visibleChange:false",
    ]);
  });

  test("Escape, the backdrop and the close button dismiss it and restore focus", async ({ page }) => {
    await setup(page);
    await open(page);
    await page.keyboard.press("Escape");
    await expectClosed(page);
    await expect
      .poll(() => page.evaluate(() => document.activeElement === document.querySelector("#opener")))
      .toBe(true);

    await open(page);
    await page.locator("#confirm .any-overlay-backdrop").tap({ position: { x: 20, y: 20 } });
    await expectClosed(page);

    await open(page);
    await page.locator("#confirm .any-overlay-sheet-close").tap();
    await expectClosed(page);
    expect((await events(page)).filter((entry) => entry === "visibleChange:false")).toHaveLength(3);
  });

  test("fits a 320px phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    await open(page);
    const accept = await actions(page).nth(1).boundingBox();
    expect(accept.x + accept.width).toBeLessThanOrEqual(320);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test("Pass Through reaches the sheet and unstyled drops its look", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      (document.querySelector("#confirm") as any).pt = {
        root: ({ state }) => ({ "data-mode": state.deviceMode }),
        sheet: { class: "pt-sheet" },
        backdrop: { style: { background: "rgba(1, 2, 3, 0.5)" } },
      };
    });
    await open(page);
    await expect(page.locator("#confirm")).toHaveAttribute("data-mode", "mobile");
    await expect(sheet(page)).toHaveClass(/pt-sheet/);
    await expect(page.locator("#confirm .any-overlay-backdrop")).toHaveCSS("background-color", "rgba(1, 2, 3, 0.5)");

    await page.evaluate(() => {
      const confirm = document.querySelector("#confirm") as any;
      confirm.visible = false;
      confirm.unstyled = true;
    });
    await expectClosed(page);
    await open(page);
    await expect(page.locator("#confirm any-dialog")).toHaveClass(/any-unstyled/);
    await expect(page.locator("#confirm .any-overlay-sheet-footer")).toHaveCSS("padding-top", "0px");
  });
});
