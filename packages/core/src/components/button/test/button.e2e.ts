import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-button", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-button></any-button>");

    await expect(page.locator("any-button")).toHaveClass(/hydrated/);
  });

  test("keeps its own height like a native button (#305)", async ({ page }) => {
    await page.setContent(`
      <div id="auto"><any-button label="Save"></any-button></div>
      <div id="tall" style="height: 200px"><any-button label="Save"></any-button></div>
      <div id="row" style="display: flex; height: 120px">
        <any-button label="Save"></any-button><button id="native">Native</button>
      </div>`);
    await expect(page.locator("#row any-button")).toHaveClass(/hydrated/);
    const height = (selector: string) =>
      page.locator(selector).evaluate((element) => element.getBoundingClientRect().height);

    // A parent with an explicit height does not stretch the button.
    const natural = await height("#auto any-button");
    expect(natural).toBeLessThan(60);
    expect(await height("#tall any-button")).toBe(natural);

    // A stretching flex row stretches it like a native button, and the
    // visible button fills the host.
    expect(await height("#row any-button")).toBe(await height("#native"));
    expect(await height("#row any-button >> .any-button")).toBe(await height("#row any-button"));
  });

  for (const html of ['<any-button id="off" label="Archive" disabled></any-button>', '<any-button id="off" label="Archive" loading></any-button>']) {
    test(`no click reaches the page (#458): ${html.includes("loading") ? "loading" : "disabled"}`, async ({ page }) => {
      await page.setContent(`<div id="around">${html}</div>`);
      const button = page.locator("#off");
      await expect(button).toHaveClass(/hydrated/);
      await page.evaluate(() => {
        (window as any).clicks = [];
        for (const id of ["off", "around"]) document.getElementById(id)!.addEventListener("click", () => (window as any).clicks.push(id));
      });
      const clicks = () => page.evaluate(() => (window as any).clicks);
      const box = (await button.boundingBox())!;
      const press = () => page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      await press();
      await button.evaluate((element: HTMLElement) => element.click());
      expect(await clicks()).toEqual([]);

      // enabled again, the same click arrives, once at each listener
      await button.evaluate((element: any) => Object.assign(element, { disabled: false, loading: false }));
      await expect(button.locator("button")).toBeEnabled();
      await press();
      await expect.poll(clicks).toEqual(["off", "around"]);
    });
  }
});
