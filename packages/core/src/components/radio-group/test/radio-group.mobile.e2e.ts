import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const boxSize = (page: Page, selector: string) =>
  page.evaluate(
    (target) =>
      document
        .querySelector(target)!
        .shadowRoot!.querySelector(".any-radiobutton-box")!
        .getBoundingClientRect().width,
    selector
  );

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await expect(page.locator("any-radio-group").first()).toHaveClass(/hydrated/);
  await expect(page.locator("any-radio-button").first()).toHaveClass(/hydrated/);
};

test.describe("any-radio-group mobile", () => {
  test("its radio buttons follow the group's resolved mode", async ({ page }) => {
    await setup(
      page,
      `<any-radio-group id="group" value="a">
         <any-radio-button id="a" value="a" label="A"></any-radio-button>
         <any-radio-button id="b" value="b" label="B"></any-radio-button>
       </any-radio-group>`
    );
    await expect.poll(() => deviceModeOf(page, "#group")).toBe("mobile");
    await expect.poll(() => deviceModeOf(page, "#a")).toBe("mobile");
    expect(await boxSize(page, "#b")).toBe(24);

    await page.locator("#b .any-radiobutton-label").tap();
    await expect.poll(() => page.evaluate(() => (document.querySelector("#group") as any).value)).toBe("b");
  });

  test("a desktop group keeps its radio buttons desktop on a phone, and switches at runtime", async ({ page }) => {
    await setup(
      page,
      `<any-radio-group id="group" device-mode="desktop">
         <any-radio-button id="a" value="a" label="A"></any-radio-button>
       </any-radio-group>`
    );
    await expect.poll(() => deviceModeOf(page, "#a")).toBe("desktop");
    expect(await boxSize(page, "#a")).toBe(20);

    await page.evaluate(() => ((document.querySelector("#group") as any).deviceMode = "mobile"));
    await expect.poll(() => deviceModeOf(page, "#a")).toBe("mobile");
    expect(await boxSize(page, "#a")).toBe(24);
  });

  test("Pass Through sees the resolved mode; an unstyled radio button keeps no touch sizing", async ({ page }) => {
    await setup(
      page,
      `<any-radio-group id="group">
         <any-radio-button id="plain" value="a" label="A" unstyled></any-radio-button>
       </any-radio-group>`
    );
    await page.evaluate(() => {
      (document.querySelector("#group") as any).pt = {
        root: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#group")).toHaveAttribute("data-mode", "mobile");
    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    const ring = await page.evaluate(
      () =>
        getComputedStyle(
          document.querySelector("#plain")!.shadowRoot!.querySelector(".any-radiobutton-box")!,
          "::before"
        ).content
    );
    expect(ring).toBe("none");
  });

  test("an inline group wraps at 320px without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<any-radio-group id="group" style="display: flex; flex-wrap: wrap; gap: 0.5rem 1rem">
         <any-radio-button value="a" label="Standard delivery"></any-radio-button>
         <any-radio-button value="b" label="Express delivery"></any-radio-button>
         <any-radio-button value="c" label="Pick-up point"></any-radio-button>
       </any-radio-group>`
    );
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
