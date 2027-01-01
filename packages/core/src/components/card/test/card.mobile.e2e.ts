import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding: 1rem">
       <any-card id="card" header="Delivery" subtitle="Arrives Friday" ${attributes}>
         <p style="margin: 0">Your order left the warehouse and is on its way.</p>
         <any-button id="track" slot="footer" label="Track parcel"></any-button>
       </any-card>
     </div>`,
  );
  await expect(page.locator("#card")).toHaveClass(/hydrated/);
  await expect(page.locator("#track")).toHaveClass(/hydrated/);
};

const metrics = (page: Page) =>
  page.locator("#card").evaluate((host) => {
    const shadow = host.shadowRoot!;
    const body = getComputedStyle(shadow.querySelector('[part~="body"]')!);
    const content = getComputedStyle(shadow.querySelector('[part~="content"]')!);
    const subtitle = getComputedStyle(shadow.querySelector('[part~="subtitle"]')!);
    const button = document.querySelector("#track")!.shadowRoot!.querySelector("button")!.getBoundingClientRect();
    return {
      padding: body.paddingTop,
      fontSize: content.fontSize,
      subtitle: subtitle.fontSize,
      buttonHeight: Math.round(button.height),
    };
  });

test.describe("any-card mobile", () => {
  test("uses 1rem of padding and the 16px mobile text, and its footer buttons reach the touch target", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#card")).toBe("mobile");
    // the button inherits the card's mode
    expect(await deviceModeOf(page, "#track")).toBe("mobile");
    const values = await metrics(page);
    expect(values).toMatchObject({ padding: "16px", fontSize: "16px", subtitle: "15px" });
    expect(values.buttonHeight).toBeGreaterThanOrEqual(44);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });

  test("deviceMode desktop keeps the regular card, and switching to mobile follows", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#card")).toBe("desktop");
    await expect.poll(async () => (await metrics(page)).padding).toBe("20px");
    expect((await metrics(page)).subtitle).toBe("14px");

    await page.locator("#card").evaluate((host) => ((host as any).deviceMode = "mobile"));
    await expect.poll(async () => (await metrics(page)).padding).toBe("16px");
    expect((await metrics(page)).subtitle).toBe("15px");
  });

  test("padding set by the app wins in mobile mode", async ({ page }) => {
    await setup(page, 'style="--cardPadding: 2rem"');
    await expect.poll(async () => (await metrics(page)).padding).toBe("32px");
  });

  test("a tap on the card does nothing and it never takes the focus, a tap on its button does", async ({ page }) => {
    await setup(page);
    await page.locator("#card").locator('[part~="content"]').tap();
    expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe("ANY-CARD");
    await page.locator("#card").evaluate((host) => {
      (window as any).clicks = 0;
      host.querySelector("#track")!.addEventListener("click", () => (window as any).clicks++);
    });
    await page.locator("#track").tap();
    await expect.poll(() => page.evaluate(() => (window as any).clicks)).toBe(1);
  });

  test("unstyled drops the mobile padding too", async ({ page }) => {
    await setup(page, "unstyled");
    await expect.poll(async () => (await metrics(page)).padding).toBe("0px");
    const inherited = await page.locator("#card").evaluate((host) => getComputedStyle(host).fontSize);
    const title = await page.locator("#card").evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector('[part~="title"]')!).fontSize);
    expect(title).toBe(inherited);
  });
});
