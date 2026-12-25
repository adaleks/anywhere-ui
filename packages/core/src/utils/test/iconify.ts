import type { Page } from "@playwright/test";

/**
 * Answers the Iconify API (`https://api.iconify.design/<prefix>.json?icons=a,b` and
 * its fallback hosts) from the test, so an icon test needs no network: every
 * requested icon is a filled square. Returns the icon names the page asked for.
 */
export const mockIconifyApi = async (page: Page): Promise<string[]> => {
  const requested: string[] = [];
  await page.route(/\/([a-z0-9-]+)\.json\?icons=/, async (route) => {
    const url = new URL(route.request().url());
    const prefix = url.pathname.replace(/^\//, "").replace(/\.json$/, "");
    const names = (url.searchParams.get("icons") ?? "").split(",").filter(Boolean);
    requested.push(...names.map((name) => `${prefix}:${name}`));
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify({
        prefix,
        width: 16,
        height: 16,
        icons: Object.fromEntries(
          names.map((name) => [name, { body: `<path data-icon-name="${name}" d="M0 0h16v16H0z" fill="currentColor"/>` }])
        ),
      }),
    });
  });
  return requested;
};
