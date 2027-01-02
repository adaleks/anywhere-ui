import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const TOUCH_TARGET = 44;

/** Size, font size and min-height of the native button inside `selector`. */
const metrics = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const button = document.querySelector(target)!.shadowRoot!.querySelector("button")!;
    const rect = button.getBoundingClientRect();
    const style = getComputedStyle(button);
    return {
      width: rect.width,
      height: rect.height,
      fontSize: style.fontSize,
      minHeight: style.minHeight,
      background: style.backgroundColor,
    };
  }, selector);

const clicks = (page: Page) => page.evaluate(() => (window as any).clicks as string[]);

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await page.evaluate(() => {
    (window as any).clicks = [];
    document.querySelectorAll("any-button").forEach((button) =>
      button.addEventListener("aOnClick", () => (window as any).clicks.push(button.id))
    );
  });
  await expect(page.locator("any-button").first()).toHaveClass(/hydrated/);
};

test.describe("any-button mobile", () => {
  test("uses the touch sizes in mobile mode", async ({ page }) => {
    await setup(
      page,
      `<any-button id="save" label="Save" icon="fa-solid:check"></any-button>
       <any-button id="small" label="Small" style-class="any-button-sm"></any-button>
       <any-button id="add" icon="fa-solid:plus"></any-button>`
    );
    await expect.poll(() => deviceModeOf(page, "#save")).toBe("mobile");

    const save = await metrics(page, "#save");
    expect(save.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(save.fontSize).toBe("16px");

    // Size classes and icon-only buttons still reach the touch target.
    expect((await metrics(page, "#small")).height).toBeGreaterThanOrEqual(TOUCH_TARGET);
    const add = await metrics(page, "#add");
    expect(add.width).toBeGreaterThanOrEqual(TOUCH_TARGET);
    expect(add.height).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("a tap emits aOnClick, keyboard activation works", async ({ page }) => {
    await setup(page, `<any-button id="save" label="Save"></any-button>`);
    await page.locator("#save button").tap();
    expect(await clicks(page)).toEqual(["save"]);

    await page.locator("#save button").focus();
    await page.keyboard.press("Enter");
    await page.keyboard.press("Space");
    expect(await clicks(page)).toEqual(["save", "save", "save"]);
  });

  test("disabled and loading buttons ignore taps and keys", async ({ page }) => {
    await setup(
      page,
      `<any-button id="off" label="Off" disabled></any-button>
       <any-button id="busy" label="Busy" loading></any-button>`
    );
    for (const id of ["#off", "#busy"]) {
      await expect(page.locator(`${id} button`)).toBeDisabled();
      await page.locator(`${id} button`).tap({ force: true });
      await page.locator(`${id} button`).press("Enter");
    }
    expect(await clicks(page)).toEqual([]);
    // Still sized for touch.
    expect((await metrics(page, "#busy")).height).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-button id="own" label="Own" device-mode="desktop"></any-button>
       <div device-mode="desktop"><any-button id="inherited" label="Inherited"></any-button></div>
       <any-button id="global" label="Global"></any-button>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#global")).toBe("mobile");
    expect((await metrics(page, "#own")).height).toBeLessThan(TOUCH_TARGET);
    expect((await metrics(page, "#inherited")).height).toBeLessThan(TOUCH_TARGET);

    // Changing the prop at runtime switches the presentation.
    await page.evaluate(() => ((document.querySelector("#own") as any).deviceMode = "mobile"));
    await expect(page.locator("#own")).toHaveAttribute("data-any-device-mode", "mobile");
    expect((await metrics(page, "#own")).height).toBeGreaterThanOrEqual(TOUCH_TARGET);
  });

  test("Pass Through sees the resolved mode and unstyled drops the touch sizing", async ({ page }) => {
    await setup(
      page,
      `<any-button id="pt" label="PT"></any-button>
       <any-button id="plain" label="Plain" unstyled></any-button>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt button")).toHaveAttribute("data-mode", "mobile");

    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    // The reset sheet is adopted after the first render; the background then
    // transitions to transparent.
    await expect.poll(async () => (await metrics(page, "#plain")).background).toBe("rgba(0, 0, 0, 0)");
    expect((await metrics(page, "#plain")).minHeight).not.toBe(`${TOUCH_TARGET}px`);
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
      const press = () => page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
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
