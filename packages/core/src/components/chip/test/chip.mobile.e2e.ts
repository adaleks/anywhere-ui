import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent, tapAbove } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div id="list" style="display:flex;flex-wrap:wrap;gap:0.5rem;padding:1rem">
       <any-chip id="chip" label="In stock" removable ${attributes}></any-chip>
       <any-chip label="Free shipping" removable ${attributes}></any-chip>
       <any-chip label="A very long filter label that would not fit on a phone" removable ${attributes}></any-chip>
     </div>`
  );
  await expect(page.locator("#chip")).toHaveClass(/hydrated/);
  await page.evaluate(() => {
    (window as any).removed = [];
    document.querySelector("#list").addEventListener("aOnRemove", (event: CustomEvent) =>
      (window as any).removed.push(event.detail.label)
    );
  });
};

const removed = (page: Page) => page.evaluate(() => (window as any).removed as string[]);

test.describe("any-chip mobile", () => {
  test("larger text, and a remove button with a 44px hit area that does not grow the chip", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#chip")).toBe("mobile");
    const chip = await page.locator("#chip .any-chip").boundingBox();
    expect(chip.height).toBeLessThan(44);
    const fontSize = await page.locator("#chip .any-chip").evaluate((element) => getComputedStyle(element).fontSize);
    expect(parseFloat(fontSize)).toBeGreaterThanOrEqual(15);

    const hitArea = await page
      .locator("#chip .any-chip-remove-icon")
      .evaluate((element) => {
        const style = getComputedStyle(element, "::before");
        return { width: parseFloat(style.width), height: parseFloat(style.height) };
      });
    expect(hitArea.width).toBeGreaterThanOrEqual(44);
    expect(hitArea.height).toBeGreaterThanOrEqual(44);
  });

  test("a tap beside the remove icon, inside the hit area, removes the chip", async ({ page }) => {
    await setup(page);
    // 8px above the 18px icon: outside the icon, inside the 44px hit area
    await tapAbove(page, "#chip .any-chip-remove-icon", 8);
    await expect(page.locator("#chip")).toBeHidden();
    expect(await removed(page)).toEqual(["In stock"]);
  });

  test("keyboard: Delete on the focused remove button removes the chip", async ({ page }) => {
    await setup(page);
    await page.locator("#chip .any-chip-remove-icon").focus();
    await page.keyboard.press("Delete");
    await expect(page.locator("#chip")).toBeHidden();
  });

  test("disabled: a tap does not remove the chip", async ({ page }) => {
    await setup(page, "disabled");
    await page.locator("#chip .any-chip-remove-icon").tap({ force: true });
    await expect(page.locator("#chip")).toBeVisible();
    expect(await removed(page)).toEqual([]);
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, "unstyled");
    const content = await page
      .locator("#chip .any-chip-remove-icon")
      .evaluate((element) => getComputedStyle(element, "::before").content);
    expect(["none", "normal"]).toContain(content);
  });

  test("desktop deviceMode keeps the compact chip", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#chip")).toBe("desktop");
    const fontSize = await page.locator("#chip .any-chip").evaluate((element) => getComputedStyle(element).fontSize);
    expect(parseFloat(fontSize)).toBeLessThan(15);
  });

  test("320px: chips wrap and a long label ends with an ellipsis", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    const boxes = await page.locator("#list any-chip").evaluateAll((chips) =>
      chips.map((chip) => chip.getBoundingClientRect().toJSON())
    );
    // the long chip goes to its own line and stays inside the screen
    expect(boxes[2].top).toBeGreaterThan(boxes[0].top);
    for (const box of boxes) expect(box.right).toBeLessThanOrEqual(320);
    const label = page.locator("any-chip").nth(2).locator(".any-chip-label");
    expect(await label.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
