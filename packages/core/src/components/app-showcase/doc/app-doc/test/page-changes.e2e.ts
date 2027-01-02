import { expect, type Page } from "@playwright/test";
import { appTest as test } from "../../../../../utils/test/playwright";

// The "what changed" badges and lists of the showcase (#407, data/changes.js). The badges
// follow the released version the footer shows, so each test pins it: the 0.13.0 entries
// are upcoming for 0.12.0, current for 0.13.x and gone for a later release line.

const pinReleasedVersion = (page: Page, version: string) =>
  page.addInitScript((version) => {
    new MutationObserver((_, observer) => {
      const footer = document.getElementById("any-ui-version");
      if (!footer) return;
      footer.textContent = version;
      observer.disconnect();
    }).observe(document, { childList: true, subtree: true });
  }, version);

const sidebarLink = (page: Page, route: string) => page.locator(`.layout-sidebar a.nav__link[href$="/${route}"]`);

test.describe("page changes", () => {
  test("the sidebar badges new and updated pages, and its filter reads the names only", async ({ page }) => {
    await pinReleasedVersion(page, "0.12.0");
    await page.goto("/setup");
    const password = sidebarLink(page, "password");
    await expect(password.locator(".change-badge--new")).toBeVisible();
    await expect(password.locator(".change-badge--new [aria-hidden]")).toHaveText("New");
    await expect(password).toHaveAccessibleName("Password (new in 0.13.0, upcoming)");
    await expect(password.locator(".change-badge")).toHaveAttribute("title", "New in 0.13.0, upcoming");
    await expect(sidebarLink(page, "tailwind").locator(".change-badge--new")).toBeVisible();
    // updated in 0.13.0, renames deprecated then and removed in 1.0.0 (#386): the removal is badged
    await expect(sidebarLink(page, "input-text").locator(".change-badge--breaking")).toBeVisible();
    await expect(sidebarLink(page, "data-table").locator(".change-badge--breaking")).toHaveAttribute(
      "title",
      "Breaking in 1.0.0, upcoming"
    );
    // an unchanged page gets none
    await expect(sidebarLink(page, "tag").locator(".change-badge")).toHaveCount(0);
    // the badge stays on one line next to the name
    const box = await password.boundingBox();
    const badge = await password.locator(".change-badge").boundingBox();
    expect(badge!.y).toBeGreaterThan(box!.y);
    expect(badge!.y + badge!.height).toBeLessThan(box!.y + box!.height);

    const filter = page.locator("#sidebar-search");
    await filter.fill("new");
    await expect(password).toBeHidden();
    await filter.fill("pass");
    await expect(password).toBeVisible();
  });

  test("a release line's badges are gone one release later", async ({ page }) => {
    await pinReleasedVersion(page, "9.0.0");
    await page.goto("/setup");
    await expect(sidebarLink(page, "password")).toBeVisible();
    await expect(page.locator(".layout-sidebar .change-badge")).toHaveCount(0);
    await page.goto("/input-text");
    // the header renders with its list, so once it is there the list would be too
    await expect(page.locator(".doc-hero h1")).toHaveText("InputText");
    await expect(page.locator(".page-changes")).toHaveCount(0);
  });

  test("the component cards carry the badge, which the filter finds", async ({ page }) => {
    await pinReleasedVersion(page, "0.12.0");
    await page.goto("/components");
    const password = page.locator('.overview-card[href$="/password"]');
    await expect(password.locator(".change-badge--new")).toBeVisible();
    await expect(page.locator('.overview-card[href$="/data-table"] .change-badge--breaking')).toBeVisible();
    await expect(page.locator('.overview-card[href$="/tag"] .change-badge')).toHaveCount(0);

    await page.locator("#components-filter").fill("new");
    await expect(password).toBeVisible();
    const visible = page.locator(".overview-card:visible");
    expect(await visible.count()).toBeGreaterThan(0);
    expect(await visible.count()).toBe(await page.locator(".overview-card:visible .change-badge--new").count());
  });

  test("a component page lists its changes under the header", async ({ page }) => {
    await pinReleasedVersion(page, "0.12.0");
    await page.goto("/input-text");
    const changes = page.locator(".doc-intro .page-changes");
    // newest version first: the removals of 1.0.0 (#386), then what 0.13.0 changed
    // (the page may have changes of later releases above them)
    await expect(changes.locator(".page-changes__title").filter({ hasText: /in (1\.0|0\.13)\.0/ })).toHaveText([
      /Coming in 1\.0\.0\s*Upcoming/,
      /Coming in 0\.13\.0\s*Upcoming/,
    ]);
    const versionOf = (name: string) => changes.locator(".page-changes__version", { has: page.locator(".page-changes__title", { hasText: name }) });
    const removals = versionOf("in 1.0.0").locator(".page-changes__item");
    await expect(removals.first().locator(".change-badge--breaking")).toBeVisible();
    await expect(removals.first().locator('a[href$="/issues/386"]')).toBeVisible();
    await expect(removals.first().locator(".page-changes__guide")).toHaveAttribute("href", /\/migration#/);
    const items = versionOf("in 0.13.0").locator(".page-changes__item");
    // the update first, then the deprecations with their renames
    await expect(items.first().locator(".change-badge--updated")).toBeVisible();
    await expect(items.first()).toContainText("shadow DOM");
    await expect(items.first().locator('a[href$="/issues/340"]')).toBeVisible();
    await expect(items.filter({ hasText: "getInputRef" })).toContainText("getInputRef → getNativeElement");

    // many renames sit behind a toggle
    await page.goto("/data-table");
    const table = page.locator(".doc-intro .page-changes");
    const renames = table.locator("details.page-changes__names").first();
    await expect(renames.locator("summary")).toHaveText(/The \d+ renames/);
    await expect(renames.getByText("aOnRowClick")).toBeHidden();
    await renames.locator("summary").click();
    await expect(renames.getByText("aOnRowClick")).toBeVisible();
  });

  test("once released, the list says what changed and is no longer upcoming", async ({ page }) => {
    await pinReleasedVersion(page, "0.13.1");
    await page.goto("/password");
    // (a later release may have changes of its own on the page)
    const title = page.locator(".page-changes__title", { hasText: "in 0.13.0" });
    await expect(title).toHaveText(/What's changed in 0\.13\.0/);
    await expect(title.locator(".page-changes__upcoming")).toHaveCount(0);
    await expect(sidebarLink(page, "password")).toHaveAccessibleName("Password (new in 0.13.0)");
  });

  test("a guide page lists its changes", async ({ page }) => {
    await pinReleasedVersion(page, "0.12.0");
    await page.goto("/tailwind");
    const changes = page.locator("[data-page-changes] .page-changes");
    await expect(changes.locator(".change-badge--new")).toBeVisible();
    await changes.locator(".page-changes__more").click();
    await expect(page).toHaveURL(/\/release-notes$/);
  });

  test("the release notes list the deprecations of a release", async ({ page }) => {
    await page.goto("/release-notes");
    // 0.13.0 deprecated the old names, each kind under the issue that renamed it
    const api = page.locator("#v0-13-0 .rn-api");
    await expect(api.locator("summary")).toContainText("Deprecations and breaking changes");
    await api.locator("summary").click();
    const table = api.locator(".rn-api__list > li", { has: page.locator('a[href$="/data-table"]') });
    await expect(table).toContainText("Events:");
    await expect(table).toContainText("rowClick → aOnRowClick");
    await expect(table.locator('a[href$="/issues/381"]')).toBeVisible();
    // 1.0.0 removed them: the same renames, as breaking changes under the removal issue (#386)
    const removal = page.locator("#v1-0-0 .rn-api");
    await removal.locator("summary").click();
    const removed = removal.locator(".rn-api__list > li", { has: page.locator('a[href$="/data-table"]') });
    await expect(removed.locator(".change-badge--breaking")).toBeVisible();
    await expect(removed).toContainText("rowClick → aOnRowClick");
    await expect(removed.locator('a[href$="/issues/386"]').first()).toBeVisible();
  });

  test("the list fits a phone without scrolling sideways, in light and dark", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await pinReleasedVersion(page, "0.12.0");
    for (const [theme, amber] of [
      ["", "rgb(146, 64, 14)"],
      ["anywhere-default-dark-violet", "rgb(251, 191, 36)"],
    ]) {
      await page.addInitScript((value) => localStorage.setItem("anywhereTheme", value), theme);
      await page.goto("/input-text");
      await expect(page.locator(".page-changes")).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      // the amber of the deprecation badge follows the theme: dark text on light, light on dark
      await expect(page.locator(".page-changes .change-badge--deprecated").first()).toHaveCSS("color", amber);
    }
  });
});
