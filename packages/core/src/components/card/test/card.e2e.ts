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

/** A wide image as a data URI, so the test needs no network. */
const IMAGE =
  "data:image/svg+xml," +
  encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320"><rect width="640" height="320" fill="#6366f1"/></svg>');

const setup = async (page: Page, html: string) => {
  await page.setContent(`<!DOCTYPE html><link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  for (const card of await page.locator("any-card").all()) await expect(card).toHaveClass(/hydrated/);
};

/** The boxes of the shown parts of a card (rounded), relative to its host. */
const layout = (page: Page, selector: string) =>
  page.locator(selector).evaluate((host) => {
    const origin = host.getBoundingClientRect();
    const result: Record<string, { top: number; left: number; width: number; height: number } | null> = {};
    for (const name of ["root", "header", "body", "caption", "title", "subtitle", "content", "footer"]) {
      const element = host.shadowRoot!.querySelector(`[part~="${name}"]`)!;
      if (getComputedStyle(element).display === "none") {
        result[name] = null;
        continue;
      }
      const rect = element.getBoundingClientRect();
      result[name] = {
        top: Math.round(rect.top - origin.top),
        left: Math.round(rect.left - origin.left),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    }
    return result;
  });

test.describe("any-card", () => {
  test("media sits edge to edge above a padded body with the title, subtitle, content and footer", async ({ page }) => {
    await setup(
      page,
      `<any-card id="card" header="Bamboo Watch" subtitle="Accessories" style="width: 320px">
         <img slot="header" src="${IMAGE}" alt="Bamboo watch" />
         <p style="margin: 0">A light watch with a bamboo case.</p>
         <any-button slot="footer" label="Add to cart"></any-button>
       </any-card>`,
    );
    await expect.poll(async () => (await layout(page, "#card")).header?.height).toBe(159);
    const box = await layout(page, "#card");
    // a 1px border around everything: the image fills the inner width (318px at 2:1)
    expect(box.header).toEqual({ top: 1, left: 1, width: 318, height: 159 });
    expect(box.body!.top).toBe(160);
    expect(box.body!.width).toBe(318);
    // 1.25rem of padding, 1rem between the caption, the content and the footer
    expect(box.caption!.left).toBe(21);
    expect(box.caption!.top).toBe(180);
    expect(box.content!.top).toBe(box.caption!.top + box.caption!.height + 16);
    expect(box.footer!.top).toBe(box.content!.top + box.content!.height + 16);
    await expect(page.locator("#card").locator('[part~="title"]')).toHaveText("Bamboo Watch");
    await expect(page.locator("#card").locator('[part~="subtitle"]')).toHaveText("Accessories");
    // the title is larger and bolder than the subtitle
    const fonts = await page.locator("#card").evaluate((host) => {
      const style = (name: string) => getComputedStyle(host.shadowRoot!.querySelector(`[part~="${name}"]`)!);
      return { title: [style("title").fontSize, style("title").fontWeight], subtitle: style("subtitle").fontSize };
    });
    expect(fonts).toEqual({ title: ["20px", "600"], subtitle: "14px" });
  });

  test("an empty card draws no empty sections, and sections appear when content is slotted later", async ({ page }) => {
    await setup(page, `<any-card id="card" style="width: 300px"></any-card>`);
    const box = await layout(page, "#card");
    expect(Object.entries(box).filter(([, value]) => value).map(([name]) => name)).toEqual(["root"]);
    // only the border is left
    expect(box.root!.height).toBe(2);

    // content alone: a padded panel, no caption or footer
    await page.locator("#card").evaluate((host) => {
      const text = document.createElement("p");
      text.style.margin = "0";
      text.textContent = "Only content";
      host.append(text);
    });
    await expect
      .poll(async () => Object.entries(await layout(page, "#card")).filter(([, value]) => value).map(([name]) => name))
      .toEqual(["root", "body", "content"]);
    const filled = await layout(page, "#card");
    expect(filled.content!.top).toBe(21);
    expect(filled.root!.height).toBe(filled.content!.height + 2 * 20 + 2);

    // a slotted title replaces the prop, and a footer moved out of its slot becomes content
    await page.locator("#card").evaluate((host) => {
      (host as any).header = "Prop title";
      const title = document.createElement("h3");
      title.slot = "title";
      title.textContent = "Slotted title";
      host.append(title);
    });
    await expect(page.locator("#card")).toHaveJSProperty("header", "Prop title");
    await expect
      .poll(() => page.locator("#card").evaluate((host) => (host.shadowRoot!.querySelector('slot[name="title"]') as HTMLSlotElement).assignedElements().map((element) => element.textContent)))
      .toEqual(["Slotted title"]);
    // the slotted heading keeps the card's title look, and a page style for it still wins
    const heading = () =>
      page.locator("#card h3").evaluate((element) => {
        const style = getComputedStyle(element);
        return [style.fontSize, style.fontWeight, style.marginTop];
      });
    expect(await heading()).toEqual(["20px", "600", "0px"]);
    await page.addStyleTag({ content: "#card h3 { font-size: 30px; }" });
    expect((await heading())[0]).toBe("30px");
  });

  test("the card adds no role or tab stop, and the keyboard reaches the footer actions in order", async ({ page }) => {
    await setup(
      page,
      `<button id="before">Before</button>
       <any-card id="card" header="Order #1042">
         <p>Three items.</p>
         <any-button id="confirm" slot="footer" label="Confirm"></any-button>
         <any-button id="cancel" slot="footer" label="Cancel"></any-button>
       </any-card>
       <button id="after">After</button>`,
    );
    // the card's own root, not the roots of the buttons inside it
    const root = await page.locator("#card").evaluate((host) => {
      const element = host.shadowRoot!.querySelector('[part~="root"]')!;
      return { role: element.getAttribute("role"), tabindex: element.getAttribute("tabindex"), hostTabindex: host.getAttribute("tabindex") };
    });
    expect(root).toEqual({ role: null, tabindex: null, hostTabindex: null });
    await page.locator("#before").focus();
    const order: string[] = [];
    for (let step = 0; step < 3; step++) {
      await page.keyboard.press("Tab");
      order.push(await page.evaluate(() => document.activeElement?.id ?? ""));
    }
    expect(order).toEqual(["confirm", "cancel", "after"]);
    await page.keyboard.press("Shift+Tab");
    await expect(page.locator("#cancel")).toBeFocused();
  });

  test("cards in a grid row share the height and line up their footers", async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 800 });
    await setup(
      page,
      `<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; width: 960px">
         <any-card header="Starter"><p>Short.</p><any-button slot="footer" label="Choose"></any-button></any-card>
         <any-card header="Team"><p>${"A much longer description that wraps over several lines. ".repeat(4)}</p><any-button slot="footer" label="Choose"></any-button></any-card>
         <any-card header="Enterprise"><p>Medium length text here.</p><any-button slot="footer" label="Choose"></any-button></any-card>
       </div>`,
    );
    const boxes = await page.locator("any-card").evaluateAll((hosts) =>
      hosts.map((host) => {
        const root = host.shadowRoot!.querySelector('[part~="root"]')!.getBoundingClientRect();
        const footer = host.shadowRoot!.querySelector('[part~="footer"]')!.getBoundingClientRect();
        return { height: Math.round(root.height), footerBottom: Math.round(footer.bottom) };
      }),
    );
    expect(new Set(boxes.map((box) => box.height)).size).toBe(1);
    expect(new Set(boxes.map((box) => box.footerBottom)).size).toBe(1);
  });

  test("long words wrap inside a 320px viewport instead of widening the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<div style="padding: 1rem">
         <any-card id="card" header="Supercalifragilisticexpialidociousandmore" subtitle="averyveryverylongsubtitlewithoutanyspaces">
           <p>https://example.com/a/very/long/path/that/never/breaks/on/its/own/at/all</p>
         </any-card>
       </div>`,
    );
    const widths = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
      card: Math.round(document.querySelector("any-card")!.getBoundingClientRect().width),
    }));
    expect(widths.page).toBe(widths.viewport);
    // the body's 8px margin and the wrapper's 1rem padding on both sides
    expect(widths.card).toBe(320 - 2 * 8 - 2 * 16);
  });

  test("the title and subtitle stand out (4.5:1) from the card in all showcase themes", async ({ page }) => {
    await page.goto("/card", { waitUntil: "networkidle" });
    for (const theme of THEMES) {
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      const card = page.locator("card-demo").first().locator("any-card");
      await expect(card).toHaveClass(/hydrated/);
      const ratios = await card.evaluate((host) => {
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
        const shadow = host.shadowRoot!;
        const background = getComputedStyle(shadow.querySelector('[part~="root"]')!).backgroundColor;
        const ratio = (part: string) => {
          const color = getComputedStyle(shadow.querySelector(`[part~="${part}"]`)!).color;
          const [light, dark] = [luminance(rgba(background)), luminance(rgba(color))].sort((x, y) => y - x);
          return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
        };
        return { title: ratio("title"), subtitle: ratio("subtitle"), content: ratio("content"), opaque: rgba(background)[3] };
      });
      const label = `theme "${theme || "default"}"`;
      expect(ratios.opaque, label).toBe(255);
      expect(ratios.title, label).toBeGreaterThanOrEqual(4.5);
      expect(ratios.subtitle, label).toBeGreaterThanOrEqual(4.5);
      expect(ratios.content, label).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("unstyled drops the border, background, shadow and padding, and a Pass Through class styles it", async ({ page }) => {
    await setup(
      page,
      `<div style="width: 300px; color: rgb(0, 0, 255); font-size: 13px">
         <any-card id="card" header="Title" subtitle="Subtitle"><p style="margin: 0">Content</p></any-card>
       </div>`,
    );
    await page.locator("#card").evaluate((host) => ((host as any).unstyled = true));
    await expect(page.locator("#card")).toHaveClass(/any-unstyled/);
    const look = () =>
      page.locator("#card").evaluate((host) => {
        const shadow = host.shadowRoot!;
        const root = getComputedStyle(shadow.querySelector('[part~="root"]')!);
        const body = getComputedStyle(shadow.querySelector('[part~="body"]')!);
        const title = getComputedStyle(shadow.querySelector('[part~="title"]')!);
        return {
          border: root.borderTopWidth,
          background: root.backgroundColor,
          shadow: root.boxShadow,
          padding: body.paddingTop,
          title: [title.color, title.fontSize, title.fontWeight],
        };
      });
    // the text as the page styles the host (its font size comes from the page's stylesheet)
    const inherited = await page.locator("#card").evaluate((host) => [getComputedStyle(host).fontSize, getComputedStyle(host).fontWeight]);
    await expect
      .poll(look)
      .toEqual({
        border: "0px",
        background: "rgba(0, 0, 0, 0)",
        shadow: "none",
        padding: "0px",
        title: ["rgb(0, 0, 255)", ...inherited],
      });

    await page.locator("#card").evaluate((host) =>
      Object.assign(host, {
        externalStyles: [".framed { border: 2px solid rgb(0, 128, 0); padding: 6px; }"],
        pt: { root: { class: "framed" } },
      }),
    );
    await page.locator("#card").evaluate((host) => ((host as any).unstyled = false));
    await page.locator("#card").evaluate((host) => ((host as any).unstyled = true));
    await expect
      .poll(() =>
        page.locator("#card").evaluate((host) => {
          const root = getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!);
          return [root.borderTopWidth, root.borderTopColor, root.paddingTop];
        }),
      )
      .toEqual(["2px", "rgb(0, 128, 0)", "6px"]);
  });
});
