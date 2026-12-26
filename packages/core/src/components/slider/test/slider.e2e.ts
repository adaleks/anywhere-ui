import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

async function setup(page: any, props: Record<string, unknown> = {}) {
  await page.setContent('<div style="width: 400px; padding: 2rem"><any-slider aria-label="Volume"></any-slider></div>');
  await expect(page.locator("any-slider")).toHaveClass(/hydrated/);
  await page.evaluate((values) => {
    const slider = document.querySelector("any-slider") as any;
    Object.assign(slider, values);
    (window as any).changes = [];
    (window as any).ends = [];
    slider.addEventListener("valueChange", (event: any) => (window as any).changes.push(event.detail.value));
    slider.addEventListener("aOnSlideEnd", (event: any) => (window as any).ends.push(event.detail.value));
  }, props);
}

test.describe("any-slider", () => {
  test("drags the handle, clicks the track and uses the keyboard", async ({ page }) => {
    await setup(page, { value: 20 });
    const slider = page.locator("any-slider");
    const handle = slider.getByRole("slider", { name: "Volume" });
    const track = slider.locator(".any-slider-track");
    await expect(handle).toHaveAttribute("aria-valuenow", "20");

    const box = await track.boundingBox();
    const y = box.y + box.height / 2;
    // Drag the handle from 20% to 60%.
    await handle.hover();
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.4, y, { steps: 4 });
    await page.mouse.move(box.x + box.width * 0.6, y, { steps: 4 });
    await page.mouse.up();
    await expect(handle).toHaveAttribute("aria-valuenow", "60");
    expect(await page.evaluate(() => (window as any).ends)).toEqual([60]);

    // A click on the track jumps there and focuses the handle.
    await page.mouse.click(box.x + box.width * 0.9, y);
    await expect(handle).toHaveAttribute("aria-valuenow", "90");
    await expect(handle).toBeFocused();

    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("PageDown");
    await expect(handle).toHaveAttribute("aria-valuenow", "79");
    await page.keyboard.press("Home");
    await expect(handle).toHaveAttribute("aria-valuenow", "0");
    const changes = await page.evaluate(() => (window as any).changes);
    expect(changes.at(-1)).toBe(0);
  });

  test("keeps range handles from crossing while dragging", async ({ page }) => {
    await setup(page, { range: true, value: [30, 50], ariaLabel: "Price" });
    const slider = page.locator("any-slider");
    const start = slider.getByRole("slider", { name: "Price start" });
    const end = slider.getByRole("slider", { name: "Price end" });
    const box = await slider.locator(".any-slider-track").boundingBox();
    await start.hover();
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 0.8, box.y + box.height / 2, { steps: 6 });
    await page.mouse.up();
    await expect(start).toHaveAttribute("aria-valuenow", "50");
    await expect(end).toHaveAttribute("aria-valuenow", "50");

    await end.focus();
    await page.keyboard.press("End");
    await expect(end).toHaveAttribute("aria-valuenow", "100");
  });

  test("keeps a disabled slider inert", async ({ page }) => {
    await setup(page, { value: 40, disabled: true });
    const slider = page.locator("any-slider");
    const box = await slider.locator(".any-slider-track").boundingBox();
    await page.mouse.click(box.x + box.width * 0.9, box.y + box.height / 2);
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowRight");
    await expect(slider.getByRole("slider")).toHaveAttribute("aria-valuenow", "40");
    expect(await page.evaluate(() => (window as any).changes)).toEqual([]);
  });

  test("fits a 320px viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 600 });
    await page.setContent('<any-slider range aria-label="Price"></any-slider>');
    await expect(page.locator("any-slider")).toHaveClass(/hydrated/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });
});
