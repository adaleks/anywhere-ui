import { expect, type Page } from "@playwright/test";
import { appTest as test } from "../../../../../utils/test/playwright";
// @ts-ignore: browser-ready showcase module without type declarations
import { guideSet } from "../../../../../app/data/deprecated-api.js";

// The "Migrating to 1.0" guide (/migration, #384): the tables render every rename of the sets
// of deprecated-api.js (#419), the events table follows the chosen framework, and Get Started,
// the deprecations of a component page and the release notes link to it.

const { events: DEPRECATED_EVENTS, members: DEPRECATED_MEMBERS, parts: DEPRECATED_PARTS } = guideSet();

const pinReleasedVersion = (page: Page, version: string) =>
  page.addInitScript((version) => {
    new MutationObserver((_, observer) => {
      const footer = document.getElementById("any-ui-version");
      if (!footer) return;
      footer.textContent = version;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  }, version);

const count = (names: Record<string, Record<string, string>>) =>
  Object.values(names).reduce((sum, renames) => sum + Object.keys(renames).length, 0);

const table = (page: Page, kind: string) => page.locator(`[data-migration-table="${kind}"] table`);

test.describe("migration guide", () => {
  test("renders every rename and is a new page in the sidebar", async ({ page }) => {
    await pinReleasedVersion(page, "0.12.0");
    await page.goto("/setup");
    const link = page.locator('.layout-sidebar a.nav__link[href$="/migration"]');
    await expect(link).toHaveAccessibleName("Migrating to 1.0 (new in 0.13.0, upcoming)");
    await link.click();
    await expect(page).toHaveURL(/\/migration$/);
    await expect(page.locator(".migration-guide h1")).toHaveText("Migrating to 1.0");
    await expect(page.locator("[data-page-changes] .change-badge--new")).toBeVisible();

    await expect(table(page, "events").locator("tbody tr")).toHaveCount(count(DEPRECATED_EVENTS));
    await expect(table(page, "parts").locator("tbody tr")).toHaveCount(count(DEPRECATED_PARTS));
    await expect(table(page, "members").locator("tbody tr")).toHaveCount(count(DEPRECATED_MEMBERS));
    await expect(table(page, "events").locator('[data-rename="data-table.rowClick"]')).toContainText("aOnRowClick");
    await expect(table(page, "parts").locator('[data-rename="button.any-button"]')).toContainText("::part(root)");
    await expect(table(page, "members").locator('[data-rename="button.getButtonRef"]')).toContainText("getNativeElement()");
    await expect(table(page, "members").locator('[data-rename="dropdown.isOpened"] td').last()).toContainText("visibleChange");
  });

  test("the events table shows the names as the chosen framework writes them", async ({ page }) => {
    await page.goto("/migration");
    const slider = table(page, "events").locator('[data-rename="slider.slideEnd"]');
    await expect(slider).toContainText("aOnSlideEnd");
    const syntax = page.locator("#migration-syntax");
    await expect(syntax).toHaveClass(/hydrated/);
    for (const [label, from, to] of [
      ["Vue", "@slide-end", "@a-on-slide-end"],
      ["React", "onSlideEnd", "onAOnSlideEnd"],
      ["Angular", "(slideEnd)", "(aOnSlideEnd)"],
    ]) {
      await syntax.getByText(label, { exact: true }).click();
      await expect(slider.locator("td").nth(0)).toHaveText(from);
      await expect(slider.locator("td").nth(1)).toHaveText(to);
    }
    // the other tables are CSS and element APIs: the same in every framework
    await expect(table(page, "parts").locator('[data-rename="button.any-button"] td').nth(1)).toHaveText("::part(root)");
  });

  test("lists the deprecations since 1.0 from the later sets (#419)", async ({ page }) => {
    await page.goto("/migration");
    const later = page.locator("[data-migration-later]");
    // deprecation-sets.spec.ts renders a test set; the data has none after 1.0 yet
    await expect(later.locator(".migration-none")).toHaveText(
      "Nothing is deprecated since 1.0.0: every name of the 1.0 API works in each 1.x release."
    );
    await expect(page.locator("#deprecations")).toHaveText("Deprecated since 1.0");
  });

  test("the overview links scroll to their sections on the same page", async ({ page }) => {
    await page.goto("/migration");
    await page.locator(".migration-steps a[href='#members']").click();
    await expect(page).toHaveURL(/\/migration#members$/);
    await expect(page.locator("#members")).toBeInViewport();
  });

  test("Get Started, a component's deprecations and the release notes link to it", async ({ page }) => {
    await pinReleasedVersion(page, "0.13.0");
    await page.goto("/setup");
    await page.locator(".get-started-upgrade a").click();
    await expect(page).toHaveURL(/\/migration$/);

    await page.goto("/data-table");
    await page.locator(".page-changes .page-changes__guide").first().click();
    await expect(page).toHaveURL(/\/migration#events$/);
    await expect(page.locator("#events")).toBeInViewport();

    await page.goto("/release-notes");
    const api = page.locator(".rn-release .rn-api").first();
    await api.locator("summary").click();
    await api.locator(".rn-api__intro a").click();
    await expect(page).toHaveURL(/\/migration$/);
  });

  test("fits a phone without scrolling the page sideways, in light and dark", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    for (const theme of ["", "anywhere-default-dark-violet"]) {
      await page.addInitScript((value) => localStorage.setItem("anywhereTheme", value), theme);
      await page.goto("/migration");
      await expect(table(page, "members")).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      // a wide table scrolls inside its own box
      const box = page.locator('[data-migration-table="events"] .migration-table');
      expect(await box.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
      await expect(box).toHaveCSS("overflow-x", "auto");
    }
  });
});
