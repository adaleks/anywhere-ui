import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

const pages = [
  ["dialog", "Dialog"],
  ["drawer", "Drawer"],
];

test.describe.configure({ retries: 1 });

test("showcase pages fit mobile and tablet widths", async ({ page }) => {
  test.setTimeout(120_000);
  for (const width of [390, 768]) {
    await page.setViewportSize({ width, height: 900 });

    for (const [id, title] of pages) {
      await page.goto(`/#/${id}`, { waitUntil: "load" });
      await expect(page.locator(".doc-hero h1")).toHaveText(title);
      await page.waitForLoadState("load");
      await page.waitForTimeout(500);

      const layout = await page.evaluate(() => {
        const menu = document.querySelector(".doc-tabmenu") as HTMLElement | null;
        return {
          docWidth: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
          tabWidth: menu?.getBoundingClientRect().width ?? 0,
          tabScrollWidth: menu?.scrollWidth ?? 0,
        };
      });

      expect(layout.docWidth, `${id} at ${width}px`).toBeLessThanOrEqual(
        layout.viewport + 1
      );
      expect(layout.tabScrollWidth, `${id} tabs at ${width}px`).toBeLessThanOrEqual(
        layout.tabWidth + 1
      );
    }
  }
});
