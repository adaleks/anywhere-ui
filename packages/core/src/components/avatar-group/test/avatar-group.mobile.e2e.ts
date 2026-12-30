import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<any-avatar-group id="group" max="2" aria-label="Project members" ${attributes}>
       <any-avatar label="A" shape="circle"></any-avatar><any-avatar label="B" shape="circle"></any-avatar><any-avatar label="C" shape="circle"></any-avatar>
     </any-avatar-group>`
  );
  await expect(page.locator('#group [part~="overflow"]')).toHaveClass(/hydrated/);
};

const size = async (page: Page, selector: string) =>
  page.locator(selector).first().evaluate((host) => {
    const rect = host.shadowRoot!.querySelector('[part~="root"]')!.getBoundingClientRect();
    return [Math.round(rect.width), Math.round(rect.height)];
  });

const rem = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

test.describe("any-avatar-group mobile", () => {
  test("the avatars and the +N avatar follow the group's mode", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#group")).toBe("mobile");
    const base = await rem(page);
    expect(await size(page, "#group > any-avatar")).toEqual([2.5 * base, 2.5 * base]);
    expect(await size(page, '#group [part~="overflow"]')).toEqual([2.5 * base, 2.5 * base]);
    await expect(page.getByRole("group", { name: "Project members" })).toBeVisible();
    expect(await hasHorizontalScroll(page)).toBe(false);

    await page.locator("#group").evaluate((group: any) => (group.deviceMode = "desktop"));
    await expect.poll(() => size(page, '#group [part~="overflow"]')).toEqual([2 * base, 2 * base]);
    await expect.poll(() => size(page, "#group > any-avatar")).toEqual([2 * base, 2 * base]);
  });

  test("a tap on the group does nothing and does not take the focus", async ({ page }) => {
    await setup(page);
    await page.locator("#group").tap();
    expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true);
  });

  test("unstyled puts the avatars next to each other without a ring", async ({ page }) => {
    await setup(page, "unstyled");
    const lefts = await page.locator("#group > any-avatar").evaluateAll((avatars) =>
      avatars.slice(0, 2).map((avatar) => avatar.getBoundingClientRect())
    );
    expect(Math.round(lefts[1].left - lefts[0].left)).toBe(Math.round(lefts[0].width));
    const shadow = await page
      .locator('#group [part~="overflow"]')
      .evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!).boxShadow);
    expect(shadow).toBe("none");
  });
});
