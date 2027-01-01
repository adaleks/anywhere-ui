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
  await page.setContent(`<!DOCTYPE html><link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  for (const panel of await page.locator("any-panel").all()) await expect(panel).toHaveClass(/hydrated/);
};

const PANEL = `
  <button id="before">Before</button>
  <any-panel id="panel" header="Monthly report" toggleable style="width: 360px">
    <button id="export" slot="icons">Export</button>
    <p style="margin: 0">Orders grew by 12%.</p>
    <button id="inside">Details</button>
    <span slot="footer">Updated today</span>
  </any-panel>
  <button id="after">After</button>`;

/** The toggle button, the content wrapper and the rendered height of the panel. */
const state = (page: Page) =>
  page.locator("#panel").evaluate((host) => {
    const shadow = host.shadowRoot!;
    const button = shadow.querySelector('[part~="toggleButton"]')!;
    const wrapper = shadow.querySelector(".any-panel-content-wrapper")!;
    return {
      expanded: button.getAttribute("aria-expanded"),
      inert: wrapper.hasAttribute("inert"),
      collapsed: (host as any).collapsed,
      contentHeight: Math.round(wrapper.getBoundingClientRect().height),
    };
  });

const focused = (page: Page) =>
  page.evaluate(() => {
    const active = document.activeElement as HTMLElement;
    const inner = active?.shadowRoot?.activeElement as HTMLElement | null;
    return inner ? `${active.id}>${inner.getAttribute("part")}` : active?.id;
  });

test.describe("any-panel", () => {
  test("lays out the header with the title, the actions and the toggle button, then the content and the footer", async ({ page }) => {
    await setup(page, PANEL);
    const boxes = await page.locator("#panel").evaluate((host) => {
      const shadow = host.shadowRoot!;
      const box = (selector: string) => {
        const rect = shadow.querySelector(selector)!.getBoundingClientRect();
        return { top: Math.round(rect.top), left: Math.round(rect.left), right: Math.round(rect.right), bottom: Math.round(rect.bottom) };
      };
      return {
        header: box('[part~="header"]'),
        title: box('[part~="title"]'),
        icons: box('[part~="icons"]'),
        toggle: box('[part~="toggleButton"]'),
        content: box('[part~="content"]'),
        footer: box('[part~="footer"]'),
      };
    });
    expect(boxes.title.right).toBeLessThanOrEqual(boxes.icons.left);
    expect(boxes.icons.right).toBeLessThanOrEqual(boxes.toggle.left);
    expect(boxes.toggle.bottom).toBeLessThanOrEqual(boxes.header.bottom);
    expect(boxes.content.top).toBeGreaterThanOrEqual(boxes.header.bottom);
    expect(boxes.footer.top).toBeGreaterThanOrEqual(boxes.content.bottom);
  });

  test("Enter and Space on the toggle button collapse and expand it, and Tab skips the collapsed content", async ({ page }) => {
    await setup(page, PANEL);
    const changes: boolean[] = [];
    await page.exposeFunction("recordChange", (value: boolean) => changes.push(value));
    await page.locator("#panel").evaluate((host) =>
      host.addEventListener("collapsedChange", (event: Event) => (window as any).recordChange((event as CustomEvent).detail)),
    );

    // the order: the header actions, the toggle button, then the content
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("export");
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("panel>toggleButton");
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("inside");

    await page.keyboard.press("Shift+Tab");
    expect(await focused(page)).toBe("panel>toggleButton");
    await page.keyboard.press("Enter");
    await expect.poll(() => state(page)).toEqual({ expanded: "false", inert: true, collapsed: true, contentHeight: 0 });

    // collapsed content is out of the tab order
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("after");

    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Space");
    await expect.poll(async () => (await state(page)).expanded).toBe("true");
    expect((await state(page)).inert).toBe(false);
    // the height grows back over the animation
    await expect.poll(async () => (await state(page)).contentHeight).toBeGreaterThan(40);
    expect(changes).toEqual([true, false]);
  });

  test("the toggle button is named by the title and controls the content region", async ({ page }) => {
    await setup(page, PANEL);
    const button = page.getByRole("button", { name: "Monthly report" });
    await expect(button).toHaveAttribute("aria-expanded", "true");
    // the region holds the slotted content, which is not its own text in the shadow tree
    const region = page.getByRole("region", { name: "Monthly report" });
    await expect(region).toBeVisible();
    expect(await button.getAttribute("aria-controls")).toBe(await region.getAttribute("id"));
  });

  test("disabled locks the toggle button and toggle(), and the content stays usable", async ({ page }) => {
    await setup(page, PANEL);
    await page.locator("#panel").evaluate((host) => ((host as any).disabled = true));
    const button = page.getByRole("button", { name: "Monthly report" });
    await expect(button).toBeDisabled();
    await button.click({ force: true });
    await page.locator("#panel").evaluate((host) => (host as any).toggle());
    expect(await state(page)).toMatchObject({ expanded: "true", inert: false, collapsed: false });

    await page.locator("#inside").focus();
    expect(await focused(page)).toBe("inside");
  });

  test("the collapse animates its height, and reduced motion skips it", async ({ page }) => {
    await setup(page, PANEL);
    const duration = () =>
      page.locator("#panel").evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector(".any-panel-content-wrapper")!).transitionDuration);
    // the height (grid rows) animates; visibility switches at its ends
    expect((await duration()).split(", ")).toContain("0.2s");

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await duration()).split(", ").every((value) => value === "0s")).toBe(true);
    await page.locator("#panel").evaluate((host) => (host as any).toggle());
    // without a transition the height is final at the next frame
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect((await state(page)).contentHeight).toBe(0);

    await page.locator("#panel").evaluate((host) => (host as any).toggle());
    await expect(page.locator("#panel").locator(".any-panel")).toHaveClass(/any-panel-settled/);
  });

  test("an empty panel draws only its border, and the header needs a title, an action or the toggle", async ({ page }) => {
    await setup(page, `<any-panel id="panel" style="width: 300px"></any-panel>`);
    const height = () => page.locator("#panel").evaluate((host) => Math.round(host.getBoundingClientRect().height));
    expect(await height()).toBe(2);

    await page.locator("#panel").evaluate((host) => ((host as any).header = "Title"));
    await expect.poll(height).toBeGreaterThan(40);

    // content slotted later shows
    await page.locator("#panel").evaluate((host) => {
      const text = document.createElement("p");
      text.textContent = "Added later";
      host.append(text);
    });
    await expect(page.locator("#panel").locator('[part~="content"]')).toBeVisible();
  });

  test("a long title wraps inside a 320px viewport instead of widening the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<div style="padding: 0.5rem">
         <any-panel id="panel" header="Averyveryverylongtitlewithoutanybreakopportunityatall" toggleable device-mode="desktop">
           <p style="margin: 0">Content</p>
         </any-panel>
       </div>`,
    );
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
    const button = await page.getByRole("button").boundingBox();
    expect(button!.x + button!.width).toBeLessThanOrEqual(320);
  });

  test("the title and the content stand out (4.5:1) from their backgrounds in all showcase themes", async ({ page }) => {
    await page.goto("/panel", { waitUntil: "networkidle" });
    for (const theme of THEMES) {
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      const panel = page.locator("panel-demo").first().locator("any-panel");
      await expect(panel).toHaveClass(/hydrated/);
      const ratios = await panel.evaluate((host) => {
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
        const style = (part: string) => getComputedStyle(shadow.querySelector(`[part~="${part}"]`)!);
        const ratio = (color: string, background: string) => {
          const [light, dark] = [luminance(rgba(background)), luminance(rgba(color))].sort((x, y) => y - x);
          return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
        };
        const header = style("header").backgroundColor;
        const root = style("root").backgroundColor;
        return {
          title: ratio(style("title").color, header),
          content: ratio(style("content").color, root),
          root: rgba(root)[3],
          header: rgba(header)[3],
        };
      });
      const label = `theme "${theme || "default"}"`;
      // the root is opaque; the header tint mixes in the theme's text color, which may carry a
      // little alpha (254 of 255), and is drawn over the root
      expect(ratios.root, label).toBe(255);
      expect(ratios.header, label).toBeGreaterThanOrEqual(250);
      expect(ratios.title, label).toBeGreaterThanOrEqual(4.5);
      expect(ratios.content, label).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("unstyled drops the border, backgrounds and padding, and a Pass Through class styles it", async ({ page }) => {
    await setup(
      page,
      `<div style="width: 300px; color: rgb(0, 0, 255)">
         <any-panel id="panel" header="Title" toggleable><p style="margin: 0">Content</p></any-panel>
       </div>`,
    );
    await page.locator("#panel").evaluate((host) => ((host as any).unstyled = true));
    await expect(page.locator("#panel")).toHaveClass(/any-unstyled/);
    const look = () =>
      page.locator("#panel").evaluate((host) => {
        const shadow = host.shadowRoot!;
        const root = getComputedStyle(shadow.querySelector('[part~="root"]')!);
        const header = getComputedStyle(shadow.querySelector('[part~="header"]')!);
        const content = getComputedStyle(shadow.querySelector('[part~="content"]')!);
        return {
          border: root.borderTopWidth,
          background: root.backgroundColor,
          header: [header.backgroundColor, header.paddingTop, header.borderBottomWidth],
          content: content.paddingTop,
          title: getComputedStyle(shadow.querySelector('[part~="title"]')!).color,
        };
      });
    await expect.poll(look).toEqual({
      border: "0px",
      background: "rgba(0, 0, 0, 0)",
      header: ["rgba(0, 0, 0, 0)", "0px", "0px"],
      content: "0px",
      title: "rgb(0, 0, 255)",
    });

    await page.locator("#panel").evaluate((host) =>
      Object.assign(host, {
        externalStyles: [".custom-header { padding: 7px; background: rgb(0, 128, 0); }"],
        pt: { header: { class: "custom-header" } },
      }),
    );
    await expect
      .poll(() =>
        page.locator("#panel").evaluate((host) => {
          const header = getComputedStyle(host.shadowRoot!.querySelector('[part~="header"]')!);
          return [header.paddingTop, header.backgroundColor];
        }),
      )
      .toEqual(["7px", "rgb(0, 128, 0)"]);
  });
});
