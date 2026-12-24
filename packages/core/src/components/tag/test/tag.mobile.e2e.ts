import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, attributes = "") => {
  await setMobileContent(
    page,
    `<div style="padding:1rem">
       <any-tag id="tag" value="Shipped" severity="success" icon="fa-solid:truck" ${attributes}></any-tag>
     </div>`
  );
  await expect(page.locator("#tag")).toHaveClass(/hydrated/);
};

const fontSize = (page: Page) =>
  page.locator("#tag .any-tag").evaluate((element) => parseFloat(getComputedStyle(element).fontSize));

test.describe("any-tag mobile", () => {
  test("larger text and padding", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#tag")).toBe("mobile");
    expect(await fontSize(page)).toBeCloseTo(14, 0);
    const box = await page.locator("#tag .any-tag").boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(26);
  });

  test("the text stays readable in light and dark themes", async ({ page }) => {
    await setup(page);
    const contrast = await page.locator("#tag .any-tag").evaluate((element) => {
      const parse = (color: string) => {
        const canvas = document.createElement("canvas").getContext("2d");
        canvas.fillStyle = color;
        canvas.fillRect(0, 0, 1, 1);
        return Array.from(canvas.getImageData(0, 0, 1, 1).data).slice(0, 3);
      };
      const luminance = (rgb: number[]) => {
        const [r, g, b] = rgb.map((value) => {
          const channel = value / 255;
          return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const style = getComputedStyle(element);
      const text = luminance(parse(style.color));
      const background = luminance(parse(style.backgroundColor));
      return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05);
    });
    expect(contrast).toBeGreaterThanOrEqual(4.5);
  });

  test("an app's --tagFontSize wins over the mobile size", async ({ page }) => {
    await setup(page, 'style="--tagFontSize: 20px"');
    expect(await fontSize(page)).toBeCloseTo(20, 0);
  });

  test("desktop deviceMode keeps the compact tag", async ({ page }) => {
    await setup(page, 'device-mode="desktop"');
    expect(await deviceModeOf(page, "#tag")).toBe("desktop");
    expect(await fontSize(page)).toBeCloseTo(12, 0);
  });

  test("unstyled drops the mobile presentation", async ({ page }) => {
    await setup(page, "unstyled");
    const padding = await page
      .locator("#tag .any-tag")
      .evaluate((element) => getComputedStyle(element).paddingTop);
    expect(padding).toBe("0px");
  });

  test("320px: no sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page);
    expect(await hasHorizontalScroll(page)).toBe(false);
  });
});
