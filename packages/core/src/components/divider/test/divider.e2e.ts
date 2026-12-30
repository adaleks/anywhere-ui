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
  for (const divider of await page.locator("any-divider").all()) await expect(divider).toHaveClass(/hydrated/);
};

/** Boxes of the parts of a divider (rounded), relative to the host's left edge and top. */
const layout = (page: Page, selector: string) =>
  page.locator(selector).evaluate((host) => {
    const origin = host.getBoundingClientRect();
    const box = (element: Element | null) => {
      if (!element || getComputedStyle(element).display === "none") return null;
      const rect = element.getBoundingClientRect();
      return {
        left: Math.round(rect.left - origin.left),
        right: Math.round(rect.right - origin.left),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    };
    const shadow = host.shadowRoot!;
    return {
      root: box(shadow.querySelector('[part~="root"]')),
      before: box(shadow.querySelector(".any-divider-line-before")),
      after: box(shadow.querySelector(".any-divider-line-after")),
      content: box(shadow.querySelector('[part~="content"]')),
    };
  });

const rem = (page: Page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

test.describe("any-divider", () => {
  test("a horizontal line takes the whole width with 1rem around it, and the keyboard passes it by", async ({ page }) => {
    await setup(
      page,
      `<div style="width: 400px">
         <button id="before">Before</button>
         <any-divider id="divider"></any-divider>
         <button id="after">After</button>
       </div>`,
    );
    const box = await layout(page, "#divider");
    expect(box.before!.width).toBe(400);
    expect(box.after).toBeNull();
    expect(box.content).toBeNull();
    const style = await page.locator("#divider").evaluate((host) => {
      const root = getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!);
      const line = getComputedStyle(host.shadowRoot!.querySelector('[part~="line"]')!);
      return { margin: [root.marginTop, root.marginBottom], border: [line.borderTopWidth, line.borderTopStyle] };
    });
    const spacing = `${await rem(page)}px`;
    expect(style.margin).toEqual([spacing, spacing]);
    expect(style.border).toEqual(["1px", "solid"]);

    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
    await expect(page.locator("#divider").locator('[role="separator"]')).toHaveAttribute("aria-orientation", "horizontal");
  });

  test("content sits at the start, in the middle or at the end, mirrored in a right-to-left page", async ({ page }) => {
    await setup(
      page,
      `<div id="box" style="width: 400px">
         <any-divider id="divider"><span>Or continue with</span></any-divider>
       </div>`,
    );
    const inset = await rem(page);
    const set = (props: Record<string, unknown>) =>
      page.locator("#divider").evaluate((host, values) => Object.assign(host, values), props);

    // default: left, a short line before the content
    let box = await layout(page, "#divider");
    expect(box.before!.width).toBe(inset);
    expect(box.content!.left).toBe(inset);
    expect(box.after!.right).toBe(400);

    await set({ align: "center" });
    await expect.poll(async () => (await layout(page, "#divider")).before!.width).toBeGreaterThan(inset);
    box = await layout(page, "#divider");
    expect(Math.abs(box.before!.width - box.after!.width)).toBeLessThanOrEqual(1);

    await set({ align: "right" });
    await expect.poll(async () => (await layout(page, "#divider")).after!.width).toBe(inset);
    box = await layout(page, "#divider");
    expect(box.content!.right).toBe(400 - inset);

    // right-to-left: "left" is the start of the line, on the right side
    await page.locator("#box").evaluate((element) => (element.dir = "rtl"));
    await set({ align: "left" });
    await expect.poll(async () => (await layout(page, "#divider")).content!.right).toBe(400 - inset);
  });

  test("long content wraps inside the container instead of widening the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 600 });
    await setup(
      page,
      `<div style="width: 280px">
         <any-divider id="divider" align="center"><span>Sign in with the email and password of your account or with a passkey</span></any-divider>
       </div>`,
    );
    const box = await layout(page, "#divider");
    expect(box.root!.width).toBe(280);
    expect(box.before!.width).toBeGreaterThanOrEqual(15);
    expect(box.after!.width).toBeGreaterThanOrEqual(15);
    expect(box.content!.height).toBeGreaterThan(30);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  });

  test("a vertical divider stretches to the row and centers its content", async ({ page }) => {
    await setup(
      page,
      `<div style="display: flex; height: 120px">
         <span>Docs</span>
         <any-divider id="plain" layout="vertical" type="dashed"></any-divider>
         <span>GitHub</span>
         <any-divider id="labelled" layout="vertical"><strong>OR</strong></any-divider>
         <span>Passkey</span>
       </div>`,
    );
    const plain = await layout(page, "#plain");
    expect(plain.root!.height).toBe(120);
    expect(plain.before!.height).toBe(120);
    const border = await page.locator("#plain").evaluate((host) => {
      const line = getComputedStyle(host.shadowRoot!.querySelector('[part~="line"]')!);
      return [line.borderLeftWidth, line.borderLeftStyle, line.borderTopWidth];
    });
    expect(border).toEqual(["1px", "dashed", "0px"]);

    const labelled = await layout(page, "#labelled");
    expect(labelled.root!.height).toBe(120);
    expect(Math.abs(labelled.before!.height - labelled.after!.height)).toBeLessThanOrEqual(1);
    await expect(page.locator("#labelled").locator('[role="separator"]')).toHaveAttribute("aria-orientation", "vertical");
  });

  test("types, custom properties and a name that follows the content", async ({ page }) => {
    await setup(
      page,
      `<any-divider id="dotted" type="dotted" style="--dividerColor: rgb(255, 0, 0); --dividerWidth: 3px"></any-divider>
       <any-divider id="named" align="center"><span id="text">Or continue with</span></any-divider>`,
    );
    const line = await page.locator("#dotted").evaluate((host) => {
      const style = getComputedStyle(host.shadowRoot!.querySelector('[part~="line"]')!);
      return [style.borderTopStyle, style.borderTopWidth, style.borderTopColor];
    });
    expect(line).toEqual(["dotted", "3px", "rgb(255, 0, 0)"]);

    const separator = page.locator("#named").locator('[role="separator"]');
    await expect(separator).toHaveAttribute("aria-label", "Or continue with");
    await page.locator("#text").evaluate((element) => (element.textContent = "Or sign in with"));
    await expect(separator).toHaveAttribute("aria-label", "Or sign in with");
    await page.locator("#named").evaluate((host) => ((host as any).ariaLabel = "Other sign-in options"));
    await expect(separator).toHaveAttribute("aria-label", "Other sign-in options");
  });

  test("the content stands out (4.5:1) from the card in all showcase themes", async ({ page }) => {
    await page.goto("/divider", { waitUntil: "networkidle" });
    for (const theme of THEMES) {
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      // the Content and alignment section's divider
      const divider = page.locator("divider-demo").nth(1).locator("any-divider");
      await expect(divider).toHaveClass(/hydrated/);
      const ratio = await divider.evaluate((host) => {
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
        // the background is the closest ancestor that paints one (the demo card)
        let element: Element | null = host;
        let background = "rgba(0, 0, 0, 0)";
        while (element && rgba(background)[3] === 0) {
          background = getComputedStyle(element).backgroundColor;
          element = element.parentElement;
        }
        const color = getComputedStyle(host.shadowRoot!.querySelector('[part~="content"]')!).color;
        const [light, dark] = [luminance(rgba(background)), luminance(rgba(color))].sort((x, y) => y - x);
        return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
      });
      expect(ratio, `theme "${theme || "default"}"`).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("unstyled drops the line, the spacing and the color, and a Pass Through class draws the line", async ({ page }) => {
    await setup(
      page,
      `<div style="width: 300px; color: rgb(0, 0, 255)">
         <any-divider id="divider" align="center"><span>Or</span></any-divider>
       </div>`,
    );
    await page.locator("#divider").evaluate((host) => ((host as any).unstyled = true));
    await expect(page.locator("#divider")).toHaveClass(/any-unstyled/);
    await expect
      .poll(() =>
        page.locator("#divider").evaluate((host) => {
          const shadow = host.shadowRoot!;
          const root = getComputedStyle(shadow.querySelector('[part~="root"]')!);
          const line = getComputedStyle(shadow.querySelector('[part~="line"]')!);
          const content = getComputedStyle(shadow.querySelector('[part~="content"]')!);
          return { margin: root.marginTop, line: [line.borderTopWidth, line.borderTopColor], color: content.color };
        }),
      )
      .toEqual({ margin: "0px", line: ["0px", "rgb(0, 0, 255)"], color: "rgb(0, 0, 255)" });

    // external styles are adopted after the reset (applied when unstyled changes), so a Pass
    // Through class wins over it
    await page.locator("#divider").evaluate((host) => ((host as any).unstyled = false));
    await expect(page.locator("#divider")).not.toHaveClass(/any-unstyled/);
    await page.locator("#divider").evaluate((host) =>
      Object.assign(host, {
        externalStyles: [".rule { border-top: 2px solid rgb(0, 128, 0); }"],
        pt: { line: { class: "rule" } },
        unstyled: true,
      }),
    );
    await expect
      .poll(() =>
        page.locator("#divider").evaluate((host) => {
          const line = getComputedStyle(host.shadowRoot!.querySelector('[part~="line"]')!);
          return [line.borderTopWidth, line.borderTopColor];
        }),
      )
      .toEqual(["2px", "rgb(0, 128, 0)"]);
  });
});
