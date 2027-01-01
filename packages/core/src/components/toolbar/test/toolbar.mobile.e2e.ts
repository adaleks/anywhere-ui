import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const CONTROLS = `
  <any-button id="reply" slot="start" label="Reply"></any-button>
  <any-button id="forward" slot="start" label="Forward"></any-button>
  <any-button id="archive" slot="start" label="Archive" disabled></any-button>
  <any-button id="move" slot="start" label="Move to folder"></any-button>
  <any-button id="delete" slot="end" label="Delete"></any-button>`;

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding: 1rem"><any-toolbar id="toolbar" aria-label="Message" ${attributes}>${CONTROLS}</any-toolbar></div>`,
  );
  await expect(page.locator("#toolbar")).toHaveClass(/hydrated/);
  for (const button of await page.locator("#toolbar any-button").all()) await expect(button).toHaveClass(/hydrated/);
};

const metrics = (page: Page) =>
  page.locator("#toolbar").evaluate((host) => {
    const root = host.shadowRoot!.querySelector('[part~="root"]')!;
    const style = getComputedStyle(root);
    const heights = Array.from(host.querySelectorAll("any-button")).map((button) =>
      Math.round(button.shadowRoot!.querySelector("button")!.getBoundingClientRect().height),
    );
    const tops = Array.from(host.querySelectorAll("any-button")).map((button) => Math.round(button.getBoundingClientRect().top));
    return {
      padding: style.paddingTop,
      gap: style.columnGap,
      minButton: Math.min(...heights),
      rows: new Set(tops).size,
      scrolls: root.scrollWidth > root.clientWidth,
    };
  });

test.describe("any-toolbar mobile", () => {
  test("its buttons follow it into mobile mode and reach the touch target, and it wraps without widening the page", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#toolbar")).toBe("mobile");
    expect(await deviceModeOf(page, "#reply")).toBe("mobile");
    const values = await metrics(page);
    expect(values).toMatchObject({ padding: "8px", gap: "10px", scrolls: false });
    expect(values.minButton).toBeGreaterThanOrEqual(44);
    expect(values.rows).toBeGreaterThan(1);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("overflow=\"scroll\" keeps one row that scrolls inside the toolbar, never the page", async ({ page }) => {
    await setup(page, 'overflow="scroll"');
    const values = await metrics(page);
    expect(values.rows).toBe(1);
    expect(values.scrolls).toBe(true);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a tap on a button acts and the toolbar never takes the focus; deviceMode desktop keeps the regular toolbar", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => {
      (window as any).clicks = [];
      document.getElementById("forward")!.addEventListener("click", () => (window as any).clicks.push("forward"));
    });
    await page.locator("#forward").tap();
    await expect.poll(() => page.evaluate(() => (window as any).clicks)).toEqual(["forward"]);
    // a tap between the controls focuses nothing of the toolbar
    await page.locator("#toolbar").evaluate((host) => (document.activeElement as HTMLElement)?.blur?.());
    const box = await page.locator("#toolbar").boundingBox();
    await page.touchscreen.tap(box!.x + box!.width - 3, box!.y + 3);
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");

    await page.locator("#toolbar").evaluate((host) => ((host as any).deviceMode = "desktop"));
    await expect.poll(async () => (await metrics(page)).padding).toBe("12px");
    expect(await deviceModeOf(page, "#reply")).toBe("desktop");
  });

  test("the arrow keys of a hardware keyboard move between the buttons", async ({ page }) => {
    await setup(page);
    await page.locator("#move button").focus();
    await page.keyboard.press("ArrowLeft");
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("forward");
    await page.keyboard.press("ArrowRight");
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("move");
  });

  test("unstyled drops the mobile padding and gaps too", async ({ page }) => {
    await setup(page, "unstyled");
    await expect.poll(async () => (await metrics(page)).padding).toBe("0px");
    expect((await metrics(page)).gap).toBe("0px");
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
