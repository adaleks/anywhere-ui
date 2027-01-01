import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { SHOWCASE_THEMES, themeLoopTimeout } from "../../../utils/test/themes";

const setup = async (page: Page, html: string) => {
  await page.setContent(`<!DOCTYPE html><link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  for (const element of await page.locator("any-splitter, any-splitter-panel").all()) {
    await expect(element).toHaveClass(/hydrated/);
  }
  await page.evaluate(() => {
    (window as any).resizes = [];
    for (const name of ["aOnResizeStart", "aOnResizeEnd"]) {
      document.addEventListener(name, (event) =>
        (window as any).resizes.push([name, (event.target as HTMLElement).id, (event as CustomEvent).detail.index, (event as CustomEvent).detail.sizes]),
      );
    }
  });
};

const resizes = (page: Page) => page.evaluate(() => (window as any).resizes);

/** Width and height of the splitter's own panels (with their gutter), rounded. */
const boxes = (page: Page, selector = "#splitter") =>
  page.locator(selector).evaluate((host) =>
    Array.from(host.children).map((panel) => {
      const rect = panel.getBoundingClientRect();
      return { width: Math.round(rect.width), height: Math.round(rect.height) };
    }),
  );

const gutterOf = (page: Page, panel: string) => page.locator(`${panel} [part~="gutter"]`);

const center = async (page: Page, panel: string) => {
  const box = (await gutterOf(page, panel).boundingBox())!;
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

// 800px wide, no border: 796px for the panels and 4px for the gutter
const TWO = (attributes = "", first = "") => `
  <any-splitter id="splitter" style="width: 804px; height: 200px; --splitterBorder: 0" ${attributes}>
    <any-splitter-panel id="one" ${first}>One</any-splitter-panel>
    <any-splitter-panel id="two">Two</any-splitter-panel>
  </any-splitter>`;

test.describe("any-splitter", () => {
  test("divides the width without the gutters by size, and the height when vertical", async ({ page }) => {
    await setup(page, TWO("", 'size="25"'));
    expect(await boxes(page)).toEqual([
      { width: 204, height: 200 },
      { width: 600, height: 200 },
    ]);
    await page.locator("#splitter").evaluate((host: any) => {
      host.layout = "vertical";
      host.gutterSize = 8;
    });
    await expect.poll(() => boxes(page)).toEqual([
      { width: 804, height: 56 },
      { width: 804, height: 144 },
    ]);
    await expect(gutterOf(page, "#one")).toHaveAttribute("aria-orientation", "horizontal");
  });

  test("a vertical splitter without a height is 16rem high; a height on the element or in anyStyle wins", async ({ page }) => {
    await setup(
      page,
      `<any-splitter id="splitter" layout="vertical"><any-splitter-panel>One</any-splitter-panel><any-splitter-panel>Two</any-splitter-panel></any-splitter>`,
    );
    const height = () => page.locator("#splitter").evaluate((host) => host.getBoundingClientRect().height);
    const rootHeight = () =>
      page.locator("#splitter").evaluate((host) => host.shadowRoot!.querySelector('[part~="root"]')!.getBoundingClientRect().height);
    expect([await height(), await rootHeight()]).toEqual([256, 256]);
    await page.locator("#splitter").evaluate((host: any) => (host.anyStyle = { height: "320px" }));
    await expect.poll(async () => [await height(), await rootHeight()]).toEqual([320, 320]);
    await page.locator("#splitter").evaluate((host: any) => (host.style.height = "120px"));
    await expect.poll(async () => [await height(), await rootHeight()]).toEqual([120, 120]);
  });

  test("dragging a gutter follows the pointer, stops at minSize and reports start and end", async ({ page }) => {
    await setup(page, TWO("", 'size="50" min-size="10"'));
    const from = await center(page, "#one");
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x - 100, from.y, { steps: 4 });
    await expect.poll(async () => (await boxes(page))[0].width).toBe(304);
    // the pointer may leave the gutter and the splitter
    await page.mouse.move(from.x + 80, from.y + 400, { steps: 4 });
    await expect.poll(async () => (await boxes(page))[0].width).toBe(484);
    await page.mouse.move(from.x - 700, from.y, { steps: 4 });
    await expect.poll(async () => (await boxes(page))[0].width).toBe(84);
    await page.mouse.up();
    expect(await resizes(page)).toEqual([
      ["aOnResizeStart", "splitter", 0, [50, 50]],
      ["aOnResizeEnd", "splitter", 0, [10, 90]],
    ]);
    // after the release the pointer moves nothing, and no text was selected
    await page.mouse.move(from.x + 200, from.y);
    expect((await boxes(page))[0].width).toBe(84);
    expect(await page.evaluate(() => String(getSelection()))).toBe("");
    // the gutter has the focus, so the arrow keys go on from here
    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => (await boxes(page))[0].width).toBe(124);
  });

  test("the grab area is wider than a thin gutter, and another button does not drag", async ({ page }) => {
    await setup(page, TWO('gutter-size="1"'));
    const from = await center(page, "#one");
    await page.mouse.move(from.x + 4, from.y);
    await page.mouse.down({ button: "right" });
    await page.mouse.up({ button: "right" });
    expect(await resizes(page)).toEqual([]);
    await page.mouse.down();
    await page.mouse.move(from.x + 44, from.y, { steps: 2 });
    await page.mouse.up();
    expect((await resizes(page)).map(([name]: [string]) => name)).toEqual(["aOnResizeStart", "aOnResizeEnd"]);
  });

  test("Escape gives up the drag, and disabling the splitter ends it", async ({ page }) => {
    await setup(page, TWO());
    const from = await center(page, "#one");
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 80, from.y, { steps: 2 });
    await expect.poll(async () => (await boxes(page))[0].width).toBe(484);
    await page.keyboard.press("Escape");
    await expect.poll(async () => (await boxes(page))[0].width).toBe(404);
    await page.mouse.move(from.x + 160, from.y);
    await page.mouse.up();
    expect((await boxes(page))[0].width).toBe(404);

    const again = await center(page, "#one");
    await page.mouse.move(again.x, again.y);
    await page.mouse.down();
    await page.mouse.move(again.x + 80, again.y, { steps: 2 });
    await page.locator("#splitter").evaluate((host: any) => (host.disabled = true));
    await expect.poll(async () => (await resizes(page)).length).toBe(4);
    await page.mouse.move(again.x + 200, again.y, { steps: 2 });
    await page.mouse.up();
    expect((await resizes(page))[3]).toEqual(["aOnResizeEnd", "splitter", 0, [60, 40]]);
    await expect.poll(async () => (await boxes(page))[0].width).toBe(484);
  });

  test("Tab stops at the gutter between the contents of its panels; the keys follow the layout", async ({ page }) => {
    await setup(
      page,
      `<any-splitter id="splitter" layout="vertical" step="10" style="height: 208px; --splitterBorder: 0">
         <any-splitter-panel id="one"><button id="a">A</button></any-splitter-panel>
         <any-splitter-panel id="two"><button id="b">B</button></any-splitter-panel>
       </any-splitter>`,
    );
    await page.locator("#a").focus();
    await page.keyboard.press("Tab");
    await expect(gutterOf(page, "#one")).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(gutterOf(page, "#one")).toHaveAttribute("aria-valuenow", "60");
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await expect(gutterOf(page, "#one")).toHaveAttribute("aria-valuenow", "40");
    await page.keyboard.press("Tab");
    await expect(page.locator("#b")).toBeFocused();
    // the separator is found by its role and name
    await expect(page.getByRole("separator", { name: "Resize panel 1" })).toBeVisible();
  });

  test("disabled: no drag, no focus, no keys", async ({ page }) => {
    await setup(page, TWO("disabled"));
    const from = await center(page, "#one");
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x + 100, from.y, { steps: 2 });
    await page.mouse.up();
    await gutterOf(page, "#one").focus();
    await page.keyboard.press("ArrowRight");
    expect((await boxes(page))[0].width).toBe(404);
    expect(await resizes(page)).toEqual([]);
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");
  });

  test("in a right-to-left page the pointer and the arrow keys still move the gutter their way", async ({ page }) => {
    await setup(page, `<div dir="rtl">${TWO()}</div>`);
    const from = await center(page, "#one");
    await page.mouse.move(from.x, from.y);
    await page.mouse.down();
    await page.mouse.move(from.x - 80, from.y, { steps: 2 });
    await page.mouse.up();
    // the first panel is on the right: moving left makes it wider
    await expect.poll(async () => (await boxes(page))[0].width).toBe(484);
    expect(Math.abs((await center(page, "#one")).x - (from.x - 80))).toBeLessThanOrEqual(1);
    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => (await boxes(page))[0].width).toBe(444);
  });

  test("with three panels a gutter moves its two neighbors only", async ({ page }) => {
    await setup(
      page,
      `<any-splitter id="splitter" style="width: 808px; height: 100px; --splitterBorder: 0">
         <any-splitter-panel id="one" size="25">One</any-splitter-panel>
         <any-splitter-panel id="two">Two</any-splitter-panel>
         <any-splitter-panel id="three" size="25" min-size="20">Three</any-splitter-panel>
       </any-splitter>`,
    );
    expect((await boxes(page)).map((box) => box.width)).toEqual([204, 404, 200]);
    await gutterOf(page, "#two").focus();
    await page.keyboard.press("End");
    await expect.poll(async () => (await boxes(page)).map((box) => box.width)).toEqual([204, 444, 160]);
    // a panel that leaves starts the others over
    await page.locator("#three").evaluate((panel) => panel.remove());
    await expect.poll(async () => (await boxes(page)).map((box) => box.width)).toEqual([205, 603]);
    await expect(gutterOf(page, "#two")).toHaveCount(0);
  });

  test("a nested splitter fills its panel without a border and its events name it", async ({ page }) => {
    await setup(
      page,
      `<any-splitter id="splitter" style="width: 804px; height: 300px; --splitterBorder: 0">
         <any-splitter-panel id="one">One</any-splitter-panel>
         <any-splitter-panel id="two">
           <any-splitter id="inner" layout="vertical">
             <any-splitter-panel id="top">Top</any-splitter-panel>
             <any-splitter-panel id="bottom">Bottom</any-splitter-panel>
           </any-splitter>
         </any-splitter-panel>
       </any-splitter>`,
    );
    expect(await boxes(page, "#inner")).toEqual([
      { width: 400, height: 152 },
      { width: 400, height: 148 },
    ]);
    await gutterOf(page, "#top").focus();
    await page.keyboard.press("ArrowUp");
    expect((await resizes(page)).map(([name, id]: [string, string]) => `${name} ${id}`)).toEqual(["aOnResizeStart inner", "aOnResizeEnd inner"]);
    expect((await boxes(page))[0].width).toBe(404);
  });

  test("stateKey keeps the sizes over a reload", async ({ page }) => {
    const html = TWO('state-key="e2e-splitter" state-storage="session"', 'size="30"');
    await setup(page, html);
    await gutterOf(page, "#one").focus();
    await page.keyboard.press("ArrowRight");
    await expect(gutterOf(page, "#one")).toHaveAttribute("aria-valuenow", "35");
    expect(await page.evaluate(() => sessionStorage.getItem("e2e-splitter"))).toBe("[35,65]");
    await page.reload();
    await expect(gutterOf(page, "#one")).toHaveAttribute("aria-valuenow", "35");
    await page.locator("#splitter").evaluate((host: any) => host.resetSizes());
    await expect(gutterOf(page, "#one")).toHaveAttribute("aria-valuenow", "30");
    expect(await page.evaluate(() => sessionStorage.getItem("e2e-splitter"))).toBe(null);
  });

  test("content that does not fit scrolls in its panel, and a narrow page never scrolls sideways", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<any-splitter id="splitter" device-mode="desktop" style="height: 120px">
         <any-splitter-panel id="one"><div style="width: 900px; height: 400px">Wide</div></any-splitter-panel>
         <any-splitter-panel id="two">Two</any-splitter-panel>
       </any-splitter>`,
    );
    const [one, two] = await boxes(page);
    expect(Math.abs(one.width - 4 - two.width)).toBeLessThanOrEqual(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const scrolls = await page.locator("#one").evaluate((host) => {
      const content = host.shadowRoot!.querySelector('[part~="panel"]')!;
      return content.scrollWidth > content.clientWidth && content.scrollHeight > content.clientHeight;
    });
    expect(scrolls).toBe(true);
  });

  test("the handle (3:1) and the text (4.5:1) stand out in all showcase themes, at rest and with the focus", async ({ page }) => {
    test.setTimeout(themeLoopTimeout(test.info().timeout));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/splitter", { waitUntil: "networkidle" });
    for (const theme of SHOWCASE_THEMES) {
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      const panel = page.locator("splitter-demo").first().locator("any-splitter-panel").first();
      await expect(panel).toHaveClass(/hydrated/);
      const measure = () =>
        panel.evaluate((host) => {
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
          const ratio = (a: string, b: string) => {
            const [light, dark] = [luminance(rgba(a)), luminance(rgba(b))].sort((x, y) => y - x);
            return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
          };
          const style = (root: ShadowRoot, part: string) => getComputedStyle(root.querySelector(`[part~="${part}"]`)!);
          const gutter = style(host.shadowRoot!, "gutter").backgroundColor;
          const splitter = style(host.parentElement!.shadowRoot!, "root");
          return {
            opaque: rgba(gutter)[3],
            handle: ratio(style(host.shadowRoot!, "gutterHandle").backgroundColor, gutter),
            text: ratio(splitter.color, splitter.backgroundColor),
            gutter: ratio(gutter, splitter.backgroundColor),
          };
        });
      const label = `theme "${theme || "default"}"`;
      const rest = await measure();
      expect(rest.opaque, label).toBe(255);
      expect(rest.handle, label).toBeGreaterThanOrEqual(3);
      expect(rest.text, label).toBeGreaterThanOrEqual(4.5);
      await panel.locator('[part~="gutter"]').focus();
      await page.keyboard.press("ArrowRight");
      const focused = await measure();
      expect(focused.gutter, `${label} with the focus`).toBeGreaterThanOrEqual(3);
    }
  });

  test("unstyled keeps the sizes and the keyboard without the look, and Pass Through reaches the panels", async ({ page }) => {
    await setup(page, TWO("unstyled"));
    const looks = () =>
      page.locator("#one").evaluate((host) => {
        const style = (part: string) => getComputedStyle(host.shadowRoot!.querySelector(`[part~="${part}"]`)!);
        return { gutter: style("gutter").backgroundColor, width: style("gutter").width, panel: style("panel").color };
      });
    await expect(page.locator("#one")).toHaveClass(/any-unstyled/);
    await expect.poll(async () => (await looks()).gutter).toBe("rgba(0, 0, 0, 0)");
    expect((await looks()).width).toBe("4px");
    await gutterOf(page, "#one").focus();
    await page.keyboard.press("ArrowRight");
    await expect.poll(async () => (await boxes(page))[0].width).toBe(444);

    await page.locator("#splitter").evaluate((host: any) => {
      host.pt = {
        gutter: ({ state }: any) => ({ style: { backgroundColor: state.disabled ? "rgb(9, 9, 9)" : "rgb(1, 2, 3)" } }),
        panel: { style: { color: "rgb(4, 5, 6)" }, "data-pane": "yes" },
      };
    });
    await expect.poll(looks).toEqual({ gutter: "rgb(1, 2, 3)", width: "4px", panel: "rgb(4, 5, 6)" });
    await expect(page.locator('#two [part~="panel"]')).toHaveAttribute("data-pane", "yes");
  });
});
