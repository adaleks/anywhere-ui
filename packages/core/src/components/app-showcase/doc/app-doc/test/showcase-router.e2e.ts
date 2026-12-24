import { expect } from "@playwright/test";
import { appTest as test } from "../../../../../utils/test/playwright";

// Showcase history router (runs against the dev server, desktop project).

test.describe("showcase router", () => {
  test("renders clean paths on direct load", async ({ page }) => {
    await page.goto("/components");
    await expect(page).toHaveURL(/\/components$/);
    await expect(page.locator(".overview-grid")).toBeVisible();
    await expect(page.locator('a.nav__link[href="/theming"]')).toHaveCount(1);
  });

  test("route changes start at the top of the page", async ({ page }) => {
    await page.goto("/components");
    await expect(page.locator(".overview-grid")).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 600));
    await page.locator('a.nav__link[href="/theming"]').click();
    await expect(page).toHaveURL(/\/theming$/);
    await expect(page.locator(".theme-grid")).toBeVisible();
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("a real anchor hash still scrolls to its section", async ({ page }) => {
    await page.goto("/theming#mobile-tokens");
    await expect(page).toHaveURL(/\/theming#mobile-tokens$/);
    await expect
      .poll(() =>
        page.evaluate(() => {
          const target = document.getElementById("mobile-tokens");
          if (!target) return false;
          const rect = target.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0 && window.scrollY > 0;
        })
      )
      .toBe(true);
  });

  test("the mobile gallery stays at the top after the device preview loads", async ({ page }) => {
    await page.goto("/mobile");
    await expect(page.locator("app-device-preview")).toBeVisible();
    await page.waitForTimeout(1000);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  });

  test("an API hash selects the API tab and scrolls to the property", async ({ page }) => {
    await page.goto("/checkbox#api.any-checkbox.props.anyStyle");
    const apiTab = page.locator(".doc-tabmenu li").filter({ hasText: "API" });
    await expect(apiTab).toHaveClass(/doc-tabmenu-active/);
    await expect(page.locator('[id="api.any-checkbox.props.anyStyle"]')).toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => {
          const target = document.getElementById("api.any-checkbox.props.anyStyle");
          if (!target) return false;
          const rect = target.getBoundingClientRect();
          return rect.top < window.innerHeight && rect.bottom > 0 && window.scrollY > 0;
        })
      )
      .toBe(true);
  });

  test("legacy hash routes redirect to clean paths", async ({ page }) => {
    await page.goto("/#/components");
    await expect(page).toHaveURL(/\/components$/);
    await expect(page.locator(".overview-grid")).toBeVisible();
  });
});
