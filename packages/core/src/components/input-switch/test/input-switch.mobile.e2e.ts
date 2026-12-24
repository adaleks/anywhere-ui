import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import {
  deviceModeOf,
  hasHorizontalScroll,
  setMobileContent,
  tapAbove,
} from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

/** Track size, hit-area ring and helper font size of the switch `selector`. */
const metrics = (page: Page, selector: string) =>
  page.evaluate((target) => {
    const root = document.querySelector(target)!.shadowRoot!;
    const track = root.querySelector(".any-inputswitch") as HTMLElement;
    const helper = root.querySelector(".any-inputswitch-helper") as HTMLElement | null;
    const rect = track.getBoundingClientRect();
    return {
      width: rect.width,
      height: rect.height,
      ring: getComputedStyle(track, "::after").content,
      helperFontSize: helper ? getComputedStyle(helper).fontSize : null,
    };
  }, selector);

const changes = (page: Page) => page.evaluate(() => (window as any).changes as string[]);

const setup = async (page: Page, html: string) => {
  await setMobileContent(page, html);
  await page.evaluate(() => {
    (window as any).changes = [];
    document.querySelectorAll("any-input-switch").forEach((item) =>
      item.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).changes.push(`${item.id}:${event.detail.checked}`)
      )
    );
  });
  await expect(page.locator("any-input-switch").first()).toHaveClass(/hydrated/);
};

test.describe("any-input-switch mobile", () => {
  test("uses the touch track", async ({ page }) => {
    await setup(page, `<any-input-switch id="wifi"></any-input-switch>`);
    await expect.poll(() => deviceModeOf(page, "#wifi")).toBe("mobile");
    const wifi = await metrics(page, "#wifi");
    expect(wifi.width).toBe(52);
    expect(wifi.height).toBe(32);
  });

  test("a tap on the hit area or the track toggles it", async ({ page }) => {
    await setup(page, `<any-input-switch id="wifi"></any-input-switch>`);
    // 4px above the 32px track: inside the 44px hit area, outside the track.
    await tapAbove(page, "#wifi .any-inputswitch", 4);
    await expect(page.locator("#wifi")).toHaveJSProperty("checked", true);
    // The hit-area ring belongs to the switch root and covers the slider.
    await page.locator("#wifi .any-inputswitch").tap();
    await expect(page.locator("#wifi")).toHaveJSProperty("checked", false);
    expect(await changes(page)).toEqual(["wifi:true", "wifi:false"]);
  });

  test("Space toggles the focused switch", async ({ page }) => {
    await setup(page, `<any-input-switch id="wifi"></any-input-switch>`);
    await page.locator("#wifi input[type='checkbox']").focus();
    await page.keyboard.press("Space");
    await expect(page.locator("#wifi")).toHaveJSProperty("checked", true);
  });

  test("disabled and readonly switches ignore taps", async ({ page }) => {
    await setup(
      page,
      `<any-input-switch id="off" disabled></any-input-switch>
       <any-input-switch id="ro" readonly></any-input-switch>`
    );
    await tapAbove(page, "#off .any-inputswitch", 4);
    await page.locator("#off .any-inputswitch").tap({ force: true });
    await page.locator("#ro .any-inputswitch").tap();
    await expect(page.locator("#off")).toHaveJSProperty("checked", false);
    await expect(page.locator("#ro")).toHaveJSProperty("checked", false);
    expect(await changes(page)).toEqual([]);
  });

  test("the invalid state is announced and the helper text grows", async ({ page }) => {
    await setup(
      page,
      `<any-input-switch id="sync" invalid helper-text="Sync needs a connection."></any-input-switch>`
    );
    const input = page.locator("#sync input[type='checkbox']");
    await expect(input).toHaveAttribute("aria-invalid", "true");
    const describedBy = await input.getAttribute("aria-describedby");
    await expect(page.locator(`#sync #${describedBy}`)).toHaveText("Sync needs a connection.");
    expect((await metrics(page, "#sync")).helperFontSize).toBe("13px");
  });

  test("its own deviceMode and an ancestor's device-mode win over the global mode", async ({ page }) => {
    await setup(
      page,
      `<any-input-switch id="own" device-mode="desktop"></any-input-switch>
       <div device-mode="desktop"><any-input-switch id="inherited"></any-input-switch></div>`
    );
    await expect.poll(() => deviceModeOf(page, "#own")).toBe("desktop");
    await expect.poll(() => deviceModeOf(page, "#inherited")).toBe("desktop");
    expect((await metrics(page, "#own")).width).toBe(48);
    expect((await metrics(page, "#inherited")).width).toBe(48);
  });

  test("Pass Through sees the resolved mode and unstyled drops the hit area", async ({ page }) => {
    await setup(
      page,
      `<any-input-switch id="pt"></any-input-switch>
       <any-input-switch id="plain" unstyled></any-input-switch>`
    );
    await page.evaluate(() => {
      (document.querySelector("#pt") as any).pt = {
        slider: ({ state }: any) => ({ "data-mode": state.deviceMode }),
      };
    });
    await expect(page.locator("#pt .any-inputswitch-slider")).toHaveAttribute("data-mode", "mobile");
    expect((await metrics(page, "#pt")).ring).toBe('""');

    await expect.poll(() => deviceModeOf(page, "#plain")).toBe("mobile");
    expect((await metrics(page, "#plain")).ring).toBe("none");
  });

  test("a settings row fits at 320px without horizontal scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<div style="display: flex; justify-content: space-between; align-items: center; gap: 1rem">
         <span>Download over mobile data</span>
         <any-input-switch id="data"></any-input-switch>
       </div>`
    );
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
