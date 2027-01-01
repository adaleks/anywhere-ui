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
  for (const element of await page.locator("any-fieldset, any-input-text").all()) await expect(element).toHaveClass(/hydrated/);
};

const FIELDSET = `
  <button id="before">Before</button>
  <any-fieldset id="fieldset" legend="Shipping address" toggleable style="width: 360px">
    <any-input-text id="city" label="City"></any-input-text>
  </any-fieldset>
  <button id="after">After</button>`;

const state = (page: Page) =>
  page.locator("#fieldset").evaluate((host) => {
    const shadow = host.shadowRoot!;
    const button = shadow.querySelector('[part~="toggleButton"]')!;
    const wrapper = shadow.querySelector(".any-fieldset-content-wrapper")!;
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
    return inner && active.id === "fieldset" ? `${active.id}>${inner.getAttribute("part")}` : active?.id;
  });

test.describe("any-fieldset", () => {
  test("is a native group named by its legend, which sits on the top border", async ({ page }) => {
    await setup(page, `<any-fieldset id="fieldset" legend="Shipping address" style="width: 360px"><any-input-text label="City"></any-input-text></any-fieldset>`);
    await expect(page.getByRole("group", { name: "Shipping address" })).toBeVisible();
    const boxes = await page.locator("#fieldset").evaluate((host) => {
      const shadow = host.shadowRoot!;
      const root = shadow.querySelector('[part~="root"]')!.getBoundingClientRect();
      const legend = shadow.querySelector('[part~="legend"]')!.getBoundingClientRect();
      return { rootTop: root.top, legendTop: legend.top, legendBottom: legend.bottom };
    });
    // a native legend straddles the border: the border runs through it
    expect(boxes.legendTop).toBeLessThanOrEqual(boxes.rootTop + 1);
    expect(boxes.legendBottom).toBeGreaterThan(boxes.rootTop);
    // no toggle without toggleable
    await expect(page.locator("#fieldset").locator('[part~="toggleButton"]')).toHaveCount(0);
  });

  test("Enter and Space on the legend button collapse and expand it, and Tab skips the collapsed controls", async ({ page }) => {
    await setup(page, FIELDSET);
    const changes: boolean[] = [];
    await page.exposeFunction("recordChange", (value: boolean) => changes.push(value));
    await page.locator("#fieldset").evaluate((host) =>
      host.addEventListener("collapsedChange", (event: Event) => (window as any).recordChange((event as CustomEvent).detail)),
    );
    await expect(page.getByRole("button", { name: "Shipping address" })).toHaveAttribute("aria-expanded", "true");

    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("fieldset>toggleButton");
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("city");

    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Enter");
    await expect.poll(() => state(page)).toEqual({ expanded: "false", inert: true, collapsed: true, contentHeight: 0 });
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("after");

    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Space");
    await expect.poll(async () => (await state(page)).expanded).toBe("true");
    // the height grows back over the animation
    await expect.poll(async () => (await state(page)).contentHeight).toBeGreaterThan(30);
    expect(changes).toEqual([true, false]);
  });

  test("toggle() does nothing without toggleable, and collapsed needs toggleable", async ({ page }) => {
    await setup(page, `<any-fieldset id="fieldset" legend="Contact" collapsed><any-input-text label="Email"></any-input-text></any-fieldset>`);
    await page.locator("#fieldset").evaluate((host) => (host as any).toggle());
    const wrapper = page.locator("#fieldset").locator(".any-fieldset-content-wrapper");
    await expect(wrapper).not.toHaveAttribute("inert");
    expect(await wrapper.evaluate((element) => Math.round(element.getBoundingClientRect().height))).toBeGreaterThan(30);
  });

  test("the collapse animates its height, and reduced motion skips it", async ({ page }) => {
    await setup(page, FIELDSET);
    const duration = () =>
      page.locator("#fieldset").evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector(".any-fieldset-content-wrapper")!).transitionDuration);
    // the height (grid rows) animates; visibility switches at its ends
    expect((await duration()).split(", ")).toContain("0.2s");

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await duration()).split(", ").every((value) => value === "0s")).toBe(true);
    await page.locator("#fieldset").evaluate((host) => (host as any).toggle());
    await page.evaluate(() => new Promise(requestAnimationFrame));
    expect((await state(page)).contentHeight).toBe(0);
  });

  test("an empty fieldset without a legend draws no legend", async ({ page }) => {
    await setup(page, `<any-fieldset id="fieldset" style="width: 300px"></any-fieldset>`);
    await expect(page.locator("#fieldset").locator('[part~="legend"]')).toBeHidden();
    await page.locator("#fieldset").evaluate((host) => ((host as any).legend = "Added later"));
    await expect(page.locator("#fieldset").locator('[part~="legend"]')).toHaveText("Added later");
  });

  test("a long legend wraps inside a 320px viewport instead of widening the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<div style="padding: 0.5rem">
         <any-fieldset id="fieldset" legend="Averyveryverylonglegendwithoutanybreakopportunityatall" toggleable device-mode="desktop">
           <any-input-text label="City"></any-input-text>
         </any-fieldset>
       </div>`,
    );
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBe(0);
  });

  test("a short legend stays on one line in a narrow fieldset, with and without unstyled", async ({ page }) => {
    await setup(
      page,
      `<div style="width: 300px">
         <any-fieldset id="fieldset" legend="Contact details" toggleable device-mode="desktop"><p>Content</p></any-fieldset>
       </div>`,
    );
    const lines = () =>
      page.locator("#fieldset").evaluate((host) => {
        const label = host.shadowRoot!.querySelector('[part~="legendLabel"]')!;
        // one line is shorter than two font sizes (the line height is "normal" when unstyled)
        return label.getBoundingClientRect().height < parseFloat(getComputedStyle(label).fontSize) * 2 ? 1 : 2;
      });
    expect(await lines()).toBe(1);
    await page.locator("#fieldset").evaluate((host) => ((host as any).unstyled = true));
    await expect(page.locator("#fieldset")).toHaveClass(/any-unstyled/);
    expect(await lines()).toBe(1);
  });

  test("the legend and the content stand out (4.5:1) from the fieldset in all showcase themes", async ({ page }) => {
    await page.goto("/fieldset", { waitUntil: "networkidle" });
    for (const theme of THEMES) {
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      const fieldset = page.locator("fieldset-demo").first().locator("any-fieldset");
      await expect(fieldset).toHaveClass(/hydrated/);
      const ratios = await fieldset.evaluate((host) => {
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
        const root = getComputedStyle(shadow.querySelector('[part~="root"]')!);
        const ratio = (part: string) => {
          const color = getComputedStyle(shadow.querySelector(`[part~="${part}"]`)!).color;
          const [light, dark] = [luminance(rgba(root.backgroundColor)), luminance(rgba(color))].sort((x, y) => y - x);
          return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
        };
        return { legend: ratio("legend"), content: ratio("content"), opaque: rgba(root.backgroundColor)[3] };
      });
      const label = `theme "${theme || "default"}"`;
      expect(ratios.opaque, label).toBe(255);
      expect(ratios.legend, label).toBeGreaterThanOrEqual(4.5);
      expect(ratios.content, label).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("unstyled drops the border, background and padding, and a Pass Through class styles it", async ({ page }) => {
    await setup(
      page,
      `<div style="width: 300px; color: rgb(0, 0, 255)">
         <any-fieldset id="fieldset" legend="Legend" toggleable><p style="margin: 0">Content</p></any-fieldset>
       </div>`,
    );
    await page.locator("#fieldset").evaluate((host) => ((host as any).unstyled = true));
    await expect(page.locator("#fieldset")).toHaveClass(/any-unstyled/);
    const look = () =>
      page.locator("#fieldset").evaluate((host) => {
        const shadow = host.shadowRoot!;
        const root = getComputedStyle(shadow.querySelector('[part~="root"]')!);
        const legend = getComputedStyle(shadow.querySelector('[part~="legend"]')!);
        return {
          border: root.borderTopWidth,
          background: root.backgroundColor,
          padding: [root.paddingTop, root.paddingLeft],
          legend: [legend.paddingLeft, legend.color],
        };
      });
    await expect.poll(look).toEqual({
      border: "0px",
      background: "rgba(0, 0, 0, 0)",
      padding: ["0px", "0px"],
      legend: ["0px", "rgb(0, 0, 255)"],
    });

    await page.locator("#fieldset").evaluate((host) =>
      Object.assign(host, {
        externalStyles: [".framed { border: 2px solid rgb(0, 128, 0); padding: 6px; }"],
        pt: { root: { class: "framed" } },
      }),
    );
    await expect
      .poll(() =>
        page.locator("#fieldset").evaluate((host) => {
          const root = getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!);
          return [root.borderTopWidth, root.borderTopColor, root.paddingTop];
        }),
      )
      .toEqual(["2px", "rgb(0, 128, 0)", "6px"]);
  });
});
