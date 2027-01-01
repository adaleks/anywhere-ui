import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, touchDrag } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "", panels?: string) => {
  await setMobileContent(
    page,
    `<any-splitter id="splitter" style="--splitterBorder: 0" ${attributes}>${
      panels ??
      `<any-splitter-panel id="one" min-size="20"><div style="height: 120px">One</div></any-splitter-panel>
       <any-splitter-panel id="two"><div style="height: 80px"><any-button id="button" label="Open"></any-button></div></any-splitter-panel>`
    }</any-splitter><div style="height: 2000px"></div>`,
  );
  for (const element of await page.locator("any-splitter, any-splitter-panel").all()) {
    await expect(element).toHaveClass(/hydrated/);
  }
};

const boxes = (page: Page) =>
  page.locator("#splitter").evaluate((host) =>
    Array.from(host.children).map((panel) => {
      const rect = panel.getBoundingClientRect();
      return { left: Math.round(rect.left), top: Math.round(rect.top), width: Math.round(rect.width), height: Math.round(rect.height) };
    }),
  );

const gutterOf = (page: Page, panel: string) => page.locator(`${panel} [part~="gutter"]`);

const center = async (page: Page, panel: string) => {
  const box = (await gutterOf(page, panel).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const value = async (page: Page, panel: string) => Number(await gutterOf(page, panel).getAttribute("aria-valuenow"));

test.describe("any-splitter mobile", () => {
  test("panels side by side stack at their own height, without gutters, and the components inside follow", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#splitter")).toBe("mobile");
    expect(await deviceModeOf(page, "#one")).toBe("mobile");
    expect(await deviceModeOf(page, "#button")).toBe("mobile");
    const [one, two] = await boxes(page);
    expect(one.width).toBe(two.width);
    // one line between the panels
    expect(one.height).toBe(121);
    expect(two).toMatchObject({ left: one.left, top: one.top + 121, height: 80 });
    await expect(page.locator('[part~="gutter"]')).toHaveCount(0);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a stacked splitter with a fixed height scrolls, and a vertical one inside it keeps room to divide", async ({ page }) => {
    await setup(page, "", `
      <any-splitter-panel id="one"><div style="height: 300px">One</div></any-splitter-panel>
      <any-splitter-panel id="two">
        <any-splitter id="inner" layout="vertical"><any-splitter-panel id="top">Top</any-splitter-panel><any-splitter-panel>Bottom</any-splitter-panel></any-splitter>
      </any-splitter-panel>`);
    expect(await page.locator("#inner").evaluate((host) => host.getBoundingClientRect().height)).toBe(256);
    await expect(gutterOf(page, "#top")).toBeVisible();
    await page.locator("#splitter").evaluate((host) => (host.style.height = "200px"));
    const scrolls = await page.locator("#splitter").evaluate((host) => {
      const root = host.shadowRoot!.querySelector('[part~="root"]')!;
      return root.clientHeight === 200 && root.scrollHeight > 500;
    });
    expect(scrolls).toBe(true);
  });

  test("mobileLayout split: a finger drags the gutter, which reaches the touch target", async ({ page }) => {
    await setup(page, 'mobile-layout="split"');
    const gutter = (await gutterOf(page, "#one").boundingBox())!;
    expect(gutter.width).toBe(12);
    const target = await gutterOf(page, "#one").evaluate((element) => {
      const style = getComputedStyle(element, "::before");
      return Math.round(parseFloat(style.width));
    });
    expect(target).toBe(44);
    const from = await center(page, "#one");
    // starts 18px beside the gutter, still in its touch target
    await touchDrag(page, { x: from.x + 18, y: from.y }, { x: from.x + 98, y: from.y });
    await expect.poll(async () => Math.round((await center(page, "#one")).x - from.x)).toBe(80);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a vertical splitter keeps its gutter, and dragging it does not scroll the page", async ({ page }) => {
    await setup(page, 'layout="vertical"');
    const from = await center(page, "#one");
    expect(await value(page, "#one")).toBe(50);
    await touchDrag(page, from, { x: from.x, y: from.y - 60 });
    await expect.poll(async () => Math.round((await center(page, "#one")).y - from.y)).toBe(-60);
    expect(await page.evaluate(() => scrollY)).toBe(0);
    // and it stops at minSize
    const again = await center(page, "#one");
    await touchDrag(page, again, { x: again.x, y: 1 });
    await expect.poll(() => value(page, "#one")).toBe(20);
  });

  test("disabled: a finger moves nothing; a hardware keyboard works without it", async ({ page }) => {
    await setup(page, 'mobile-layout="split" disabled');
    const from = await center(page, "#one");
    await touchDrag(page, from, { x: from.x + 80, y: from.y });
    expect(await value(page, "#one")).toBe(50);
    await page.locator("#splitter").evaluate((host: any) => (host.disabled = false));
    await expect(gutterOf(page, "#one")).toHaveAttribute("tabindex", "0");
    await gutterOf(page, "#one").focus();
    await page.keyboard.press("ArrowLeft");
    await expect.poll(() => value(page, "#one")).toBe(45);
  });

  test("deviceMode desktop puts the panels side by side again with their sizes", async ({ page }) => {
    await setup(page);
    await page.locator("#splitter").evaluate((host: any) => (host.deviceMode = "desktop"));
    await expect(gutterOf(page, "#one")).toHaveCount(1);
    // the panels render one after the other: wait for both
    await expect
      .poll(async () => {
        const [one, two] = await boxes(page);
        return { sameRow: one.top === two.top, difference: one.width - two.width };
      })
      .toEqual({ sameRow: true, difference: 4 });
  });

  test("unstyled drops the line between stacked panels", async ({ page }) => {
    await setup(page, "unstyled");
    await expect.poll(async () => (await boxes(page))[0].height).toBe(120);
    await expect(page.locator('[part~="gutter"]')).toHaveCount(0);
  });
});
