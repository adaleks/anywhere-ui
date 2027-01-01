import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { appTest, test } from "../../../../../utils/test/playwright";
import { SHOWCASE_THEMES } from "../../../../../utils/test/themes";

test.describe("app-config", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<app-config></app-config>");

    await expect(page.locator("app-config")).toHaveClass(/hydrated/);
  });
});

// the middle of the scale first: a tint shows there in every theme (Poster's border is near black)
const NEUTRALS = ["--any-surface-500", "--any-text", "--any-border"];

const tokens = (page: Page, names: string[]) =>
  page.evaluate((list) => {
    const style = getComputedStyle(document.documentElement);
    return list.map((name) => style.getPropertyValue(name).trim());
  }, names);

const surface = (page: Page, id: string) => page.locator(`app-config [data-surface="${id}"]`);

/** Opens the settings panel from the top bar, once the showcase booted. */
const openSettings = async (page: Page) => {
  await page.goto("/card");
  await expect(page.locator("card-demo any-card").first()).toHaveClass(/hydrated/);
  await page.locator("#settings-toggle").click();
  await expect(page.locator("app-config .layout-config")).toHaveClass(/layout-config-active/);
};

appTest.describe("app-config surface picker", () => {
  appTest("every preset tints the neutral palette of every showcase theme", async ({ page }) => {
    await openSettings(page);
    const results = await page.evaluate(
      ({ themes, names }) => {
        const root = document.documentElement;
        const read = () => names.map((name) => getComputedStyle(root).getPropertyValue(name).trim());
        const primary = () => getComputedStyle(root).getPropertyValue("--any-primary-500").trim();
        return themes.map((theme) => {
          if (theme) root.setAttribute("data-theme", theme);
          else root.removeAttribute("data-theme");
          const pick = (id: string) => {
            document.querySelector<HTMLElement>(`app-config [data-surface="${id}"]`)!.click();
            return { tones: read(), primary: primary() };
          };
          const own = { tones: read(), primary: primary() };
          return {
            theme: theme || "default",
            own,
            neutral: pick("neutral"),
            slate: pick("slate"),
            warm: pick("warm"),
            back: pick("default"),
          };
        });
      },
      { themes: SHOWCASE_THEMES, names: NEUTRALS }
    );
    expect(results).toHaveLength(SHOWCASE_THEMES.length);
    for (const { theme, own, neutral, slate, warm, back } of results) {
      // a theme may already have one of the palettes, so the presets are compared with each other
      expect(neutral.tones[0], `${theme}: neutral is a gray`).toMatch(/^#([0-9a-f]{2})\1\1$/);
      expect(new Set([neutral.tones[0], slate.tones[0], warm.tones[0]]).size, `${theme}: three tints`).toBe(3);
      for (const preset of [neutral, slate, warm]) expect(preset.primary, `${theme}: primary`).toBe(own.primary);
      expect(back, `${theme}: back to its own palette`).toEqual(own);
    }
  });

  appTest("the chosen surface is kept after a reload", async ({ page }) => {
    await openSettings(page);
    const own = await tokens(page, NEUTRALS);
    await surface(page, "warm").click();
    const warm = await tokens(page, NEUTRALS);
    expect(warm).not.toEqual(own);
    await page.reload();
    await expect.poll(() => tokens(page, NEUTRALS)).toEqual(warm);
  });
});
