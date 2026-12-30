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

const PORTRAIT = "/assets/images/avatar/person-1.svg";

const setup = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  await expect(page.locator("any-avatar").first()).toHaveClass(/hydrated/);
};

/** Width and height of a part, rounded to whole pixels. */
const sizeOf = (page: Page, selector: string, part = "root") =>
  page.locator(selector).evaluate((host, name) => {
    const rect = host.shadowRoot!.querySelector(`[part~="${name}"]`)!.getBoundingClientRect();
    return [Math.round(rect.width), Math.round(rect.height)];
  }, part);

const rootFontSize = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

test.describe("any-avatar", () => {
  test("normal, large and xlarge are 2, 3 and 4rem, and the keyboard passes them by", async ({ page }) => {
    await setup(
      page,
      `<button id="before">Before</button>
       <any-avatar id="normal" label="MN" aria-label="Mila Novak"></any-avatar>
       <any-avatar id="large" label="MN" size="large" shape="circle"></any-avatar>
       <any-avatar id="xlarge" icon="fa-solid:user" size="xlarge"></any-avatar>
       <button id="after">After</button>`
    );
    const rem = await rootFontSize(page);
    expect(await sizeOf(page, "#normal")).toEqual([2 * rem, 2 * rem]);
    expect(await sizeOf(page, "#large")).toEqual([3 * rem, 3 * rem]);
    expect(await sizeOf(page, "#xlarge")).toEqual([4 * rem, 4 * rem]);
    // the label is 40% of the avatar, whatever the theme's font size
    const labelSize = await page
      .locator("#large")
      .evaluate((host) => parseFloat(getComputedStyle(host.shadowRoot!.querySelector('[part~="label"]')!).fontSize));
    expect(labelSize).toBeCloseTo(1.2 * rem, 1);
    await expect(page.getByRole("img", { name: "Mila Novak" })).toBeVisible();

    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
  });

  test("a size set on the element, in CSS or through anyStyle wins", async ({ page }) => {
    await setup(
      page,
      `<style>.big { --avatarSize: 72px; }</style>
       <any-avatar id="attr" label="A" size="large" style="--avatarSize: 20px"></any-avatar>
       <any-avatar id="css" class="big" label="B" size="xlarge"></any-avatar>
       <any-avatar id="prop" label="C"></any-avatar>`
    );
    await page.locator("#prop").evaluate((element: any) => (element.anyStyle = { "--avatarSize": "44px" }));
    await expect.poll(() => sizeOf(page, "#prop")).toEqual([44, 44]);
    expect(await sizeOf(page, "#attr")).toEqual([20, 20]);
    expect(await sizeOf(page, "#css")).toEqual([72, 72]);
  });

  test("a failed image gives way to the label once, and a new image shows", async ({ page }) => {
    await setup(page, `<any-avatar id="a" label="JB" aria-label="Jonas Berg" size="large"></any-avatar>`);
    await page.locator("#a").evaluate((element: any) => {
      (window as any).errors = [];
      element.addEventListener("aOnImageError", (event: CustomEvent) => (window as any).errors.push(event.detail.image));
      element.image = "/assets/images/avatar/missing.png";
    });
    // the label shows before the image is set too: wait for the error first
    await expect.poll(() => page.evaluate(() => (window as any).errors)).toEqual(["/assets/images/avatar/missing.png"]);
    await expect(page.locator('#a [part~="label"]')).toHaveText("JB");
    await expect(page.locator('#a [part~="image"]')).toHaveCount(0);
    await expect(page.getByRole("img", { name: "Jonas Berg" })).toBeVisible();

    await page.locator("#a").evaluate((element: any, url) => (element.image = url), PORTRAIT);
    await expect(page.locator('#a [part~="image"]')).toHaveJSProperty("complete", true);
    expect(await page.locator('#a [part~="image"]').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0);
    await expect(page.locator('#a [part~="label"]')).toHaveCount(0);
    expect(await page.evaluate(() => (window as any).errors)).toHaveLength(1);
  });

  test("the badge sits on the corner of the box, or of the circle", async ({ page }) => {
    await setup(
      page,
      `<div style="padding: 2rem; display: flex; gap: 2rem">
         <any-avatar id="square" label="SI" size="xlarge"><any-badge slot="badge" dot severity="success"></any-badge></any-avatar>
         <any-avatar id="circle" label="SI" size="xlarge" shape="circle"><any-badge slot="badge" dot severity="success"></any-badge></any-avatar>
       </div>`
    );
    const offsets = (id: string) =>
      page.locator(id).evaluate((host) => {
        const avatar = host.shadowRoot!.querySelector('[part~="root"]')!.getBoundingClientRect();
        const badge = host.querySelector("any-badge")!.getBoundingClientRect();
        // where the badge's center is, relative to the avatar's top right corner, as a share of its size
        return [
          Math.round(((avatar.right - (badge.left + badge.width / 2)) / avatar.width) * 100),
          Math.round(((badge.top + badge.height / 2 - avatar.top) / avatar.height) * 100),
        ];
      });
    expect(await offsets("#square")).toEqual([0, 0]);
    // on the circle, where it meets the corner's diagonal
    expect(await offsets("#circle")).toEqual([15, 15]);
  });

  test("the label stands out (4.5:1) from the avatar in all showcase themes", async ({ page }) => {
    await page.goto("/avatar", { waitUntil: "networkidle" });
    for (const theme of THEMES) {
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      // the Basic section's label avatar (the demo sets its props, not attributes)
      const label = page.locator("avatar-demo").first().locator("any-avatar").nth(1);
      await expect(label).toHaveClass(/hydrated/);
      const ratio = await label.evaluate((host) => {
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
        const root = getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!);
        const [light, dark] = [luminance(rgba(root.backgroundColor)), luminance(rgba(root.color))].sort((x, y) => y - x);
        return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
      });
      expect(ratio, `theme "${theme || "default"}"`).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("unstyled keeps the size and drops the colors and the corners", async ({ page }) => {
    await setup(page, `<div style="color: rgb(200, 0, 0)"><any-avatar id="a" label="MN" unstyled></any-avatar></div>`);
    const rem = await rootFontSize(page);
    expect(await sizeOf(page, "#a")).toEqual([2 * rem, 2 * rem]);
    const style = await page.locator("#a").evaluate((host) => {
      const root = getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!);
      return [root.backgroundColor, root.color, root.borderRadius];
    });
    expect(style).toEqual(["rgba(0, 0, 0, 0)", "rgb(200, 0, 0)", "0px"]);
  });
});
