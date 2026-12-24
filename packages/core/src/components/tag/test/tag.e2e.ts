import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const THEMES = [
  "",
  "anywhere-default-dark-violet",
  "anywhere-default-light-purple",
  "anywhere-default-dark-purple",
  "bootstrap4-light-blue",
  "bootstrap4-dark-blue",
  "bootstrap4-light-purple",
  "bootstrap4-dark-purple",
];

test.describe("any-tag", () => {
  test("renders every severity", async ({ page }) => {
    await page.setContent(
      ["primary", "secondary", "success", "info", "warn", "danger", "contrast"]
        .map((severity) => `<any-tag severity="${severity}" value="${severity}"></any-tag>`)
        .join("")
    );
    await expect(page.locator("any-tag").first()).toHaveClass(/hydrated/);
    await expect(page.locator("any-tag")).toHaveCount(7);
    await expect(page.locator("any-tag[severity='warn']").locator(".any-tag")).toHaveText("warn");
  });

  test("keeps every severity readable (4.5:1) in all showcase themes", async ({ page }) => {
    await page.goto("/tag", { waitUntil: "networkidle" });
    await expect(page.locator("tag-demo any-tag").first()).toHaveClass(/hydrated/);
    for (const theme of THEMES) {
      const failures = await page.evaluate((name) => {
        if (name) document.documentElement.setAttribute("data-theme", name);
        else document.documentElement.removeAttribute("data-theme");
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        // Resolves any CSS color (rgb, color(srgb …), color-mix results) to RGBA bytes.
        const rgba = (color: string) => {
          canvas.clearRect(0, 0, 1, 1);
          canvas.fillStyle = "#000";
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
          return Array.from(canvas.getImageData(0, 0, 1, 1).data);
        };
        const luminance = ([r, g, b]: number[]) => {
          const channel = (value: number) => {
            const c = value / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          };
          return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
        };
        const pageBg = rgba(getComputedStyle(document.body).backgroundColor);
        const over = (top: number[], bottom: number[]) => {
          const alpha = top[3] / 255;
          return [0, 1, 2].map((i) => top[i] * alpha + bottom[i] * (1 - alpha));
        };
        return Array.from(document.querySelectorAll("tag-demo any-tag"))
          .map((host) => {
            const tag = host.shadowRoot!.querySelector(".any-tag")!;
            const style = getComputedStyle(tag);
            const bg = over(rgba(style.backgroundColor), pageBg);
            const fg = over(rgba(style.color), bg);
            const [light, dark] = [luminance(bg), luminance(fg)].sort((a, b) => b - a);
            const ratio = (light + 0.05) / (dark + 0.05);
            return { severity: host.getAttribute("severity"), ratio: Math.round(ratio * 100) / 100 };
          })
          .filter((item) => item.ratio < 4.5);
      }, theme);
      expect(failures, `theme "${theme || "default"}"`).toEqual([]);
    }
  });
});
