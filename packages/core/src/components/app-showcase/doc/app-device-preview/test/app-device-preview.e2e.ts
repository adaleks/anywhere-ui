import { expect } from "@playwright/test";
import { appTest as test } from "../../../../../utils/test/playwright";
import type { Page } from "@playwright/test";

// Showcase device preview (runs against the dev server, desktop project).

const frame = (page: Page) => page.frameLocator("app-device-preview iframe");

const frameState = (page: Page) =>
  page.locator("app-device-preview iframe").evaluate((iframe: HTMLIFrameElement) => {
    const win = iframe.contentWindow!;
    const root = win.document.documentElement;
    return {
      width: win.innerWidth,
      height: win.innerHeight,
      mode: root.getAttribute("data-any-device-mode"),
      embed: root.classList.contains("embed-mode"),
      theme: root.getAttribute("data-theme"),
      safeTop: getComputedStyle(root).getPropertyValue("--anySafeAreaTop").trim(),
    };
  });

const openGuide = async (page: Page) => {
  await page.goto("/mobile");
  await page.locator("app-device-preview").scrollIntoViewIfNeeded();
  await expect(frame(page).locator("#bottom-sheet-demo")).toBeVisible();
};

test.describe("app-device-preview", () => {
  test("renders the page in a phone frame in mobile mode", async ({ page }) => {
    await openGuide(page);
    const state = await frameState(page);
    expect(state).toMatchObject({ width: 390, height: 844, mode: "mobile", embed: true, safeTop: "47px" });
    await expect(frame(page).locator(".layout-topbar")).toBeHidden();
    await expect(frame(page).locator("app-device-preview")).toBeHidden();
  });

  test("switches device, orientation and device mode", async ({ page }) => {
    await openGuide(page);
    await page.locator(".device-preview__device").getByText("Tablet").click();
    await expect.poll(async () => (await frameState(page)).width).toBe(820);

    await page.locator(".device-preview__orientation").getByText("Landscape").click();
    await expect.poll(async () => (await frameState(page)).width).toBe(1180);
    // The frame stands for a touch device: auto stays mobile at any width.
    expect((await frameState(page)).mode).toBe("mobile");

    await page.locator(".device-preview__mode").getByText("Desktop").click();
    await expect.poll(async () => (await frameState(page)).mode).toBe("desktop");
    await page.locator(".device-preview__mode").getByText("Mobile").click();
    await expect.poll(async () => (await frameState(page)).mode).toBe("mobile");
  });

  test("previews another page and follows the showcase theme", async ({ page }) => {
    await openGuide(page);
    await page.evaluate(() => {
      (document.querySelector("app-device-preview") as any).path = "/dropdown";
    });
    await expect(frame(page).locator("any-dropdown").first()).toBeVisible();
    await expect(frame(page).locator(".doc-hero")).toBeHidden();

    await page.locator("#landing-theme-toggle").click();
    const theme = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
    await expect.poll(async () => (await frameState(page)).theme).toBe(theme);
  });

  test("the embed route renders only the demos with the requested mode", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/dropdown?embed=1&anywhere-ui:deviceMode=mobile&safe-top=47");
    await expect(page.locator("app-docsection any-dropdown").first()).toBeVisible();
    await expect(page.locator(".layout-topbar")).toBeHidden();
    await expect(page.locator(".layout-sidebar")).toBeHidden();
    await expect(page.locator(".doc-tabmenu")).toBeHidden();
    await expect(page.locator("html")).toHaveAttribute("data-any-device-mode", "mobile");
    const scroll = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(scroll).toBeLessThanOrEqual(0);
  });

  test("the settings panel device mode applies and is remembered", async ({ page }) => {
    await page.goto("/mobile");
    await expect(page.locator("html")).toHaveAttribute("data-any-device-mode", "desktop");
    await page.locator("#settings-toggle").click();
    await page.locator('[data-device-mode="mobile"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-any-device-mode", "mobile");
    await expect(page.locator('[data-device-mode="mobile"]')).toHaveClass(/active/);

    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-any-device-mode", "mobile");
  });
});
