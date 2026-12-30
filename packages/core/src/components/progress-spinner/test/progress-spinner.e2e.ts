import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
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

const setup = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  await expect(page.locator("any-progress-spinner").first()).toHaveClass(/hydrated/);
};

/** The running animations of a part: name and duration in ms. */
const animations = (page: Page, selector: string, part: string) =>
  page.locator(selector).evaluate(
    (host, name) =>
      host.shadowRoot!.querySelector(`[part~="${name}"]`)!
        .getAnimations()
        .map((animation) => ({
          name: (animation as CSSAnimation).animationName,
          duration: Math.round(Number(animation.effect!.getTiming().duration)),
        })),
    part
  );

test.describe("any-progress-spinner", () => {
  test("a 40px busy progressbar that the keyboard passes by", async ({ page }) => {
    await setup(
      page,
      `<button id="before">Before</button><any-progress-spinner id="s"></any-progress-spinner><button id="after">After</button>`
    );
    const root = page.locator('#s [part~="root"]');
    await expect(root).toHaveAttribute("role", "progressbar");
    await expect(root).toHaveAttribute("aria-busy", "true");
    await expect(page.getByRole("progressbar", { name: "Loading" })).toBeVisible();
    const box = await page.locator("#s").boundingBox();
    expect(box.width).toBeCloseTo(40, 0);
    expect(box.height).toBeCloseTo(40, 0);
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
  });

  test("the arc turns and changes its length, and animationDuration sets the pace", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await setup(page, `<any-progress-spinner id="s"></any-progress-spinner>`);
    expect(await animations(page, "#s", "svg")).toEqual([{ name: "any-progress-spinner-rotate", duration: 2000 }]);
    expect(await animations(page, "#s", "circle")).toEqual([{ name: "any-progress-spinner-dash", duration: 1500 }]);
    await page.locator("#s").evaluate((element: HTMLAnyProgressSpinnerElement) => (element.animationDuration = "800ms"));
    await expect.poll(() => animations(page, "#s", "svg")).toEqual([{ name: "any-progress-spinner-rotate", duration: 800 }]);
    expect(await animations(page, "#s", "circle")).toEqual([{ name: "any-progress-spinner-dash", duration: 600 }]);
  });

  test("reduced motion keeps the arc's length and turns slowly", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await setup(page, `<any-progress-spinner id="s"></any-progress-spinner>`);
    expect(await animations(page, "#s", "svg")).toEqual([{ name: "any-progress-spinner-rotate", duration: 5000 }]);
    expect(await animations(page, "#s", "circle")).toEqual([]);
    const dash = await page
      .locator("#s")
      .evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector('[part~="circle"]')!).strokeDasharray);
    expect(dash.replace(/px/g, "")).toBe("32, 150");
  });

  test("sized by --progressSpinnerSize on the element, in CSS or through anyStyle", async ({ page }) => {
    await setup(
      page,
      `<any-progress-spinner id="a" style="--progressSpinnerSize: 4rem" stroke-width="2"></any-progress-spinner>
       <style>#b { --progressSpinnerSize: 24px; }</style>
       <any-progress-spinner id="b"></any-progress-spinner>
       <any-progress-spinner id="c"></any-progress-spinner>`
    );
    await page
      .locator("#c")
      .evaluate((element: HTMLAnyProgressSpinnerElement) => (element.anyStyle = { "--progressSpinnerSize": "3rem" }));
    // the SVG turns, so its box grows on the diagonal: the layout size is what counts
    const sizes = () =>
      page.evaluate(() =>
        ["a", "b", "c"].map((id) => {
          const host = document.getElementById(id)!;
          const svg = getComputedStyle(host.shadowRoot!.querySelector('[part~="svg"]')!);
          return [host.offsetWidth, host.offsetHeight, parseFloat(svg.width), parseFloat(svg.height)];
        })
      );
    await expect.poll(sizes).toEqual([
      [64, 64, 64, 64],
      [24, 24, 24, 24],
      [48, 48, 48, 48],
    ]);
    await expect(page.locator('#a [part~="circle"]')).toHaveAttribute("stroke-width", "2");
  });

  test("the arc stands out (3:1) from the card in all showcase themes", async ({ page }) => {
    await page.goto("/progress-spinner", { waitUntil: "networkidle" });
    for (const theme of THEMES) {
      // load the page in the theme, as the showcase does after a theme change
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      await expect(page.locator("progress-spinner-demo any-progress-spinner").first()).toHaveClass(/hydrated/);
      const ratio = await page.evaluate(() => {
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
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
        const host = document.querySelector("progress-spinner-demo any-progress-spinner")!;
        const card = rgba(getComputedStyle(host.closest(".full-card")!).backgroundColor);
        const arc = rgba(getComputedStyle(host.shadowRoot!.querySelector('[part~="circle"]')!).stroke);
        const [light, dark] = [luminance(card), luminance(arc)].sort((x, y) => y - x);
        return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
      });
      expect(ratio, `theme "${theme || "default"}"`).toBeGreaterThanOrEqual(3);
    }
  });

  test("unstyled draws in the text color without the ring and keeps turning", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await setup(page, `<div style="color: rgb(200, 0, 0)"><any-progress-spinner id="s" unstyled></any-progress-spinner></div>`);
    const strokes = await page.locator("#s").evaluate((host) => ({
      track: getComputedStyle(host.shadowRoot!.querySelector('[part~="track"]')!).stroke,
      circle: getComputedStyle(host.shadowRoot!.querySelector('[part~="circle"]')!).stroke,
    }));
    expect(strokes).toEqual({ track: "rgba(0, 0, 0, 0)", circle: "rgb(200, 0, 0)" });
    expect((await animations(page, "#s", "svg")).length).toBe(1);
  });
});
