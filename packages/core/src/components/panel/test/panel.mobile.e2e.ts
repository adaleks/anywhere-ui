import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding: 1rem">
       <any-panel id="panel" header="Monthly report" toggleable ${attributes}>
         <p style="margin: 0">Orders grew by 12% and the average basket by $4 compared with last month.</p>
       </any-panel>
     </div>`,
  );
  await expect(page.locator("#panel")).toHaveClass(/hydrated/);
};

const toggleBox = (page: Page) =>
  page.locator("#panel").evaluate((host) => {
    const rect = host.shadowRoot!.querySelector('[part~="toggleButton"]')!.getBoundingClientRect();
    return { width: Math.round(rect.width), height: Math.round(rect.height) };
  });

const expanded = (page: Page) =>
  page.locator("#panel").evaluate((host) => host.shadowRoot!.querySelector('[part~="toggleButton"]')!.getAttribute("aria-expanded"));

test.describe("any-panel mobile", () => {
  test("the toggle button reaches the 44px touch target and a tap collapses and expands the panel", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#panel")).toBe("mobile");
    const box = await toggleBox(page);
    expect(box.width).toBeGreaterThanOrEqual(44);
    expect(box.height).toBeGreaterThanOrEqual(44);

    const button = page.getByRole("button", { name: "Monthly report" });
    await button.tap();
    await expect.poll(() => expanded(page)).toBe("false");
    await button.tap();
    await expect.poll(() => expanded(page)).toBe("true");
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("a disabled panel ignores taps", async ({ page }) => {
    await setup(page, "disabled");
    await page.getByRole("button", { name: "Monthly report" }).tap({ force: true });
    expect(await expanded(page)).toBe("true");
  });

  test("device-mode=\"desktop\" keeps the compact toggle on a phone", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#panel")).toBe("desktop");
    expect((await toggleBox(page)).height).toBe(32);
  });

  test("unstyled drops the mobile sizes too", async ({ page }) => {
    await setup(page, "unstyled");
    const header = await page.locator("#panel").evaluate((host) => {
      const style = getComputedStyle(host.shadowRoot!.querySelector('[part~="header"]')!);
      return [style.paddingTop, style.minHeight];
    });
    expect(header).toEqual(["0px", "0px"]);
  });
});
