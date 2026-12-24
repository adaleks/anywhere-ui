import { expect, Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

/** An open any-overlay anchored to a button; its events are logged in window.log. */
const setupOpen = async (page: Page) => {
  await page.setContent(
    '<button id="target">Target</button><any-overlay><div style="height:40px">Panel</div></any-overlay>'
  );
  const overlay = page.locator("any-overlay");
  await expect(overlay).toHaveClass(/hydrated/);
  await overlay.evaluate((element: any) => {
    element.target = document.querySelector("#target");
    (window as any).log = [];
    for (const name of ["aOnShowStart", "aOnShow", "aOnHideStart", "aOnHide"]) {
      element.addEventListener(name, () => (window as any).log.push(name));
    }
    element.visible = true;
  });
  const log = () => page.evaluate(() => (window as any).log.join(","));
  await expect.poll(log).toBe("aOnShowStart,aOnShow");
  await page.evaluate(() => ((window as any).log = []));
  return { overlay, log };
};

test.describe("any-overlay", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-overlay></any-overlay>");

    await expect(page.locator("any-overlay")).toHaveClass(/hydrated/);
  });

  test("a reopen in the frame of the close still shows the panel and its events", async ({ page }) => {
    const { overlay, log } = await setupOpen(page);
    // Closed and opened again before the browser applied the hide animation:
    // the show animation must run again, or aOnShowStart/aOnShow never come
    // (MultiSelect focuses its filter on aOnShowStart).
    await overlay.evaluate((element: any) => {
      element.visible = false;
      element.visible = true;
    });
    await expect.poll(log).toBe("aOnShowStart,aOnShow");
    await expect(overlay.locator(".any-overlay")).toBeVisible();
  });

  test("a reopen right after the hide animation ended keeps the panel", async ({ page }) => {
    const { overlay, log } = await setupOpen(page);
    // Open again from the panel's own animationend, after the overlay's hide
    // handler (added on close, so it runs first) dropped the panel but before
    // the render that removes it: the reopen must keep it.
    await overlay.evaluate((element: any) => {
      element.visible = false;
      const panel = element.shadowRoot.querySelector(".any-overlay");
      panel.addEventListener("animationend", () => (element.visible = true), { once: true });
    });
    await expect.poll(log).toBe("aOnHideStart,aOnHide,aOnShowStart,aOnShow");
    await expect(overlay.locator(".any-overlay")).toBeVisible();
  });
});
