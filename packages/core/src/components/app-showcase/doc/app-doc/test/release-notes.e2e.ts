import { expect } from "@playwright/test";
import { appTest as test } from "../../../../../utils/test/playwright";
import { RELEASE_HIGHLIGHTS } from "../../../../../app/data/release-notes.js";

// Showcase release notes page and the home "New in" strip (dev server, desktop project).

test.describe("release notes", () => {
  test("the timeline joins the curated highlights with the changelog", async ({ page }) => {
    await page.goto("/release-notes");
    const releases = page.locator(".rn-release");
    await expect(releases.first()).toBeVisible();
    expect(await releases.count()).toBeGreaterThanOrEqual(9);

    // every version has a jump link, and each release section has its anchor
    const versions = await page.locator("#rn-versions a").allTextContents();
    expect(versions.length).toBe(await releases.count());

    // a released version carries its date from CHANGELOG.md and its full lists with issue links
    const v011 = page.locator("#v0-11-0");
    await expect(v011.locator("time")).toHaveText(/\d{1,2} [A-Z][a-z]{2} \d{4}/);
    await v011.locator(".rn-changes summary").click();
    await expect(v011.locator(".rn-changes li").first()).toBeVisible();
    await expect(v011.locator('.rn-changes a[href*="/issues/"]').first()).toBeVisible();
    await expect(v011.locator(".rn-release__head a")).toHaveAttribute("href", /\/releases\/tag\/v0\.11\.0$/);

    // exactly one version is badged Latest; an Upcoming one (if any) comes before it
    await expect(page.locator(".rn-badge--latest")).toHaveCount(1);
    const badges = await page.locator(".rn-badge").allTextContents();
    expect(badges.filter((badge) => /upcoming/i.test(badge)).length).toBeLessThanOrEqual(1);
  });

  test("a drawn figure keeps its own caption or takes the release's", async ({ page }) => {
    await page.goto("/release-notes");
    // 0.13.0 drew the codemod first, with the default caption; 1.0.0 reuses it with its own
    await expect(page.locator("#v0-13-0 .rn-media--migrate figcaption")).toHaveText(/keep working until 1\.0/);
    await expect(page.locator("#v1-0-0 .rn-media--migrate figcaption")).toHaveText(/removed in 1\.0/);
    await expect(page.locator("#v0-12-0 .rn-media--ssr figcaption")).toHaveText(/hydrated without mismatches/);
  });

  for (const { name, width } of [
    { name: "a column next to the timeline", width: 1440 },
    { name: "a bar under the topbar", width: 390 },
  ]) {
    test(`the version list stays in view as ${name}, marks the version being read and jumps to one`, async ({ page }) => {
      await page.setViewportSize({ width, height: 850 });
      await page.goto("/release-notes");
      const aside = page.locator(".rn-aside");
      const link = page.locator('#rn-versions a[data-version="v0-9-0"]');
      // the newest entry (the upcoming release while CHANGELOG.md has an Unreleased section) is marked first
      const newest = await page.locator("#rn-versions a").first().getAttribute("data-version");
      expect(newest).toBeTruthy();
      await expect(page.locator("#rn-versions a.is-active")).toHaveAttribute("data-version", newest!);

      await link.click();
      await expect(link).toHaveClass(/is-active/);
      await expect(page.locator("#rn-versions a.is-active")).toHaveCount(1);
      await expect(page).toHaveURL(/\/release-notes#v0-9-0$/);

      // the version starts right below the sticky topbar (and the bar), not under them
      const covered = async () =>
        page.evaluate(() => {
          const topbar = document.querySelector(".layout-topbar")!.getBoundingClientRect().bottom;
          const aside = document.querySelector(".rn-aside")!;
          const bar = window.matchMedia("(max-width: 1199px)").matches ? aside.getBoundingClientRect().bottom : topbar;
          return Math.max(topbar, bar);
        });
      await expect
        .poll(async () => {
          const top = await page.locator("#v0-9-0").evaluate((el) => el.getBoundingClientRect().top);
          const limit = await covered();
          return top >= limit && top <= limit + 48;
        })
        .toBe(true);

      // the list is still on screen far down the page
      const box = await aside.boundingBox();
      expect(box!.y).toBeGreaterThanOrEqual(0);
      expect(box!.y).toBeLessThan(200);
      if (width < 1200) {
        // the active pill is scrolled into the bar
        const inBar = await link.evaluate((el) => {
          const bar = el.parentElement!.getBoundingClientRect();
          const pill = el.getBoundingClientRect();
          return pill.left >= bar.left - 1 && pill.right <= bar.right + 1;
        });
        expect(inBar).toBe(true);
      }
    });
  }

  test("screenshots load and follow the theme", async ({ page }) => {
    await page.goto("/release-notes");
    const figure = page.locator(".rn-media--image").first();
    await figure.scrollIntoViewIfNeeded();
    const light = figure.locator(".rn-media__light img");
    const dark = figure.locator(".rn-media__dark img");
    await expect(light).toBeVisible();
    await expect(dark).toBeHidden();
    await expect.poll(() => light.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);

    await page.evaluate(() => document.documentElement.setAttribute("data-theme", "anywhere-default-dark-violet"));
    await expect(dark).toBeVisible();
    await expect(light).toBeHidden();
    await expect.poll(() => dark.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth)).toBeGreaterThan(0);

    // every referenced screenshot exists in both variants
    const sources = await page.locator(".rn-media img").evaluateAll((imgs) => imgs.map((img) => (img as HTMLImageElement).src));
    expect(sources.length).toBeGreaterThan(0);
    for (const src of sources) {
      const response = await page.request.get(src);
      expect(response.status(), src).toBe(200);
    }
  });

  test("no horizontal scroll at phone and tablet widths", async ({ page }) => {
    for (const width of [320, 390, 768]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/release-notes");
      await expect(page.locator(".rn-release").first()).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `${width}px`).toBeLessThanOrEqual(0);
    }
  });

  test("the home page links the newest highlights and the release notes", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator("#landing-news .landing-news__card");
    await expect(cards).toHaveCount(4);
    await expect(page.locator(".landing-eyebrow--link")).toHaveAttribute("href", /release-notes$/);
    // the hero's link names the newest curated release with highlights, like the strip (a patch
    // release such as 1.0.1 has a story but no highlights, and the strip keeps showing 1.0)
    const latest = RELEASE_HIGHLIGHTS.find((release) => release.highlights?.length);
    await expect(page.locator("#landing-eyebrow-version")).toHaveText(`New in ${latest.version.replace(/\.0$/, "")}`);
    await expect(page.locator("#landing-eyebrow-title")).toHaveText(latest.title);
    await expect(page.locator("#landing-news-version")).toHaveText(latest.version.replace(/\.0$/, ""));
    await page.locator(".landing-news__head a").click();
    await expect(page).toHaveURL(/\/release-notes$/);
    await expect(page.locator(".rn-release").first()).toBeVisible();
    await expect(page.locator('.landing-nav a[href="/release-notes"]')).toHaveClass(/active/);
  });
});
