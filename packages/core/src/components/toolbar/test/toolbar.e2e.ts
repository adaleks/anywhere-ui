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
  for (const element of await page.locator("any-toolbar, any-button, any-input-text").all()) {
    await expect(element).toHaveClass(/hydrated/);
  }
};

/** The id of the focused element (a shadow component reports its host). */
const focused = (page: Page) => page.evaluate(() => document.activeElement?.id ?? "");

/** The boxes of the shown parts (rounded), relative to the host. */
const layout = (page: Page, selector: string) =>
  page.locator(selector).evaluate((host) => {
    const origin = host.getBoundingClientRect();
    const result: Record<string, { left: number; top: number; width: number; height: number } | null> = {};
    for (const name of ["root", "start", "center", "end"]) {
      const element = host.shadowRoot!.querySelector(`[part~="${name}"]`)!;
      if (getComputedStyle(element).display === "none") {
        result[name] = null;
        continue;
      }
      const rect = element.getBoundingClientRect();
      result[name] = {
        left: Math.round(rect.left - origin.left),
        top: Math.round(rect.top - origin.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      };
    }
    return result;
  });

const FILES = `
  <any-toolbar id="toolbar" aria-label="Files" style="width: 640px">
    <any-button id="new" slot="start" label="New"></any-button>
    <any-button id="open" slot="start" label="Open"></any-button>
    <any-button id="save" slot="start" label="Save" disabled></any-button>
    <any-button id="print" slot="start" label="Print"></any-button>
    <span slot="center">Report</span>
    <any-input-text id="find" slot="end" placeholder="Find"></any-input-text>
    <any-button id="share" slot="end" label="Share"></any-button>
  </any-toolbar>`;

test.describe("any-toolbar", () => {
  test("is a named toolbar with the start group at the start, the center in the middle and the end group at the end", async ({ page }) => {
    await setup(
      page,
      `<any-toolbar id="toolbar" aria-label="Document" style="width: 640px">
         <any-button slot="start" label="Undo"></any-button>
         <any-button slot="start" label="Redo"></any-button>
         <span slot="center">Report</span>
         <any-button slot="end" label="Share"></any-button>
       </any-toolbar>`,
    );
    expect(await page.locator("#toolbar").evaluate((host) => host.shadowRoot!.querySelector('[part~="root"]')!.getAttribute("role"))).toBe(
      "toolbar",
    );
    await expect(page.getByRole("toolbar", { name: "Document" })).toBeVisible();

    const box = await layout(page, "#toolbar");
    expect(box.root).toMatchObject({ left: 0, top: 0, width: 640 });
    // 0.75rem of padding and a 1px border
    expect(box.start!.left).toBe(13);
    // edges within a pixel of rounding
    expect(Math.abs(box.end!.left + box.end!.width - (640 - 13))).toBeLessThanOrEqual(1);
    // the start and end groups share the room equally, so the center group is centered
    expect(Math.abs(box.start!.width - box.end!.width)).toBeLessThanOrEqual(1);
    expect(Math.abs(box.center!.left + box.center!.width / 2 - 320)).toBeLessThanOrEqual(1);
    // one row: the groups are centered on the same line
    const middles = [box.start!, box.center!, box.end!].map((group) => group.top + group.height / 2);
    expect(Math.max(...middles) - Math.min(...middles)).toBeLessThanOrEqual(1);
  });

  test("without a center group the end group stays at the end, alone as well", async ({ page }) => {
    await setup(
      page,
      `<any-toolbar id="both" style="width: 500px">
         <any-button slot="start" label="New"></any-button>
         <any-button slot="end" label="Settings"></any-button>
       </any-toolbar>
       <any-toolbar id="end" style="width: 500px"><any-button slot="end" label="Settings"></any-button></any-toolbar>
       <any-toolbar id="center" style="width: 500px"><span slot="center">Title</span></any-toolbar>`,
    );
    const both = await layout(page, "#both");
    expect(both.start!.left).toBe(13);
    expect(Math.abs(both.end!.left + both.end!.width - (500 - 13))).toBeLessThanOrEqual(1);
    const end = await layout(page, "#end");
    expect(end.start).toBeNull();
    expect(Math.abs(end.end!.left + end.end!.width - (500 - 13))).toBeLessThanOrEqual(1);
    const center = await layout(page, "#center");
    expect(Math.abs(center.center!.left + center.center!.width / 2 - 250)).toBeLessThanOrEqual(1);
  });

  test("Left, Right, Home and End move between the controls, skip the disabled one and wrap at the ends", async ({ page }) => {
    await setup(page, FILES);
    await page.locator("#new button").focus();
    expect(await focused(page)).toBe("new");
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("open");
    // Save is disabled: skipped
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("print");
    await page.keyboard.press("ArrowLeft");
    expect(await focused(page)).toBe("open");
    await page.keyboard.press("End");
    expect(await focused(page)).toBe("share");
    // wraps from the last control to the first and back
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("new");
    await page.keyboard.press("ArrowLeft");
    expect(await focused(page)).toBe("share");
    await page.keyboard.press("Home");
    expect(await focused(page)).toBe("new");

    // every control keeps its own Tab stop
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("open");
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("print");
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("find");
  });

  test("a text field keeps its arrow keys, and an arrow key a control handles itself does not move the focus", async ({ page }) => {
    await setup(
      page,
      FILES.replace(
        '<any-button id="share"',
        '<button id="own" slot="end">Own keys</button><any-button id="share"',
      ),
    );
    await page.locator("#find").locator("input").fill("report");
    await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Home");
    expect(await focused(page)).toBe("find");
    const caret = await page.locator("#find").locator("input").evaluate((input: HTMLInputElement) => input.selectionStart);
    expect(caret).toBe(0);
    // Right from the field's caret moves the caret, not the focus
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("find");

    await page.locator("#own").evaluate((button) =>
      button.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") event.preventDefault();
      }),
    );
    await page.locator("#own").focus();
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("own");
    // Left is not handled by the control: the toolbar moves on (the field before it)
    await page.keyboard.press("ArrowLeft");
    expect(await focused(page)).toBe("find");
  });

  test("the arrow keys follow the reading direction in a right-to-left page", async ({ page }) => {
    await setup(page, `<div dir="rtl">${FILES}</div>`);
    await page.locator("#new button").focus();
    await page.keyboard.press("ArrowLeft");
    expect(await focused(page)).toBe("open");
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("new");
    const box = await layout(page, "#toolbar");
    // the start group is on the right (within a pixel of rounding)
    expect(Math.abs(box.start!.left + box.start!.width - (640 - 13))).toBeLessThanOrEqual(1);
  });

  test("an empty toolbar is not shown, and content slotted later shows it", async ({ page }) => {
    await setup(page, `<any-toolbar id="toolbar" aria-label="Empty"></any-toolbar>`);
    await expect(page.getByRole("toolbar")).toHaveCount(0);
    expect(await page.locator("#toolbar").evaluate((host) => host.getBoundingClientRect().height)).toBe(0);
    // no control: the arrow keys do nothing
    await page.keyboard.press("ArrowRight");

    await page.locator("#toolbar").evaluate((host) => {
      const button = document.createElement("any-button");
      button.id = "late";
      (button as any).label = "Added later";
      host.append(button);
    });
    await expect(page.getByRole("toolbar", { name: "Empty" })).toBeVisible();
    await expect.poll(async () => (await layout(page, "#toolbar")).start).not.toBeNull();
  });

  test("wraps onto more rows in a 320px viewport instead of widening the page", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, FILES.replace('style="width: 640px"', 'device-mode="desktop"'));
    const sizes = await page.evaluate(() => {
      const host = document.querySelector("any-toolbar")!;
      const root = host.shadowRoot!.querySelector('[part~="root"]')!;
      const tops = Array.from(host.querySelectorAll("any-button, any-input-text")).map((element) =>
        Math.round(element.getBoundingClientRect().top),
      );
      return {
        page: document.documentElement.scrollWidth,
        viewport: document.documentElement.clientWidth,
        toolbar: Math.round(host.getBoundingClientRect().width),
        overflows: root.scrollWidth > root.clientWidth,
        rows: new Set(tops).size,
      };
    });
    expect(sizes.page).toBe(sizes.viewport);
    expect(sizes.toolbar).toBe(320 - 2 * 8);
    expect(sizes.overflows).toBe(false);
    expect(sizes.rows).toBeGreaterThan(1);
  });

  test("overflow=\"scroll\" keeps one row that scrolls inside the toolbar and brings the focused control into view", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(page, FILES.replace('style="width: 640px"', 'overflow="scroll" device-mode="desktop"'));
    const sizes = () =>
      page.evaluate(() => {
        const host = document.querySelector("any-toolbar")!;
        const root = host.shadowRoot!.querySelector('[part~="root"]')!;
        const tops = Array.from(host.querySelectorAll("any-button, any-input-text")).map((element) => {
          const rect = element.getBoundingClientRect();
          return Math.round(rect.top + rect.height / 2);
        });
        const share = document.getElementById("share")!.getBoundingClientRect();
        const box = root.getBoundingClientRect();
        return {
          page: document.documentElement.scrollWidth,
          viewport: document.documentElement.clientWidth,
          scrolls: root.scrollWidth > root.clientWidth,
          scrollLeft: Math.round(root.scrollLeft),
          rows: new Set(tops).size,
          shareVisible: share.left >= box.left - 1 && share.right <= box.right + 1,
        };
      });
    const before = await sizes();
    expect(before.page).toBe(before.viewport);
    expect(before.scrolls).toBe(true);
    expect(before.rows).toBe(1);
    expect(before.shareVisible).toBe(false);

    await page.locator("#new button").focus();
    await page.keyboard.press("End");
    expect(await focused(page)).toBe("share");
    await expect.poll(async () => (await sizes()).shareVisible).toBe(true);
    expect((await sizes()).scrollLeft).toBeGreaterThan(0);
    expect((await sizes()).page).toBe(before.viewport);
  });

  test("the text stands out (4.5:1) from an opaque toolbar in all showcase themes", async ({ page }) => {
    await page.goto("/toolbar", { waitUntil: "networkidle" });
    for (const theme of THEMES) {
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      const toolbar = page.locator("toolbar-demo").nth(1).locator("any-toolbar");
      await expect(toolbar).toHaveClass(/hydrated/);
      const result = await toolbar.evaluate((host) => {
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
        const title = getComputedStyle(host.querySelector(".toolbar-demo-title")!);
        const ratio = (color: string) => {
          const [light, dark] = [luminance(rgba(root.backgroundColor)), luminance(rgba(color))].sort((x, y) => y - x);
          return Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100;
        };
        return { opaque: rgba(root.backgroundColor)[3], text: ratio(root.color), title: ratio(title.color) };
      });
      const label = `theme "${theme || "default"}"`;
      expect(result.opaque, label).toBe(255);
      expect(result.text, label).toBeGreaterThanOrEqual(4.5);
      expect(result.title, label).toBeGreaterThanOrEqual(4.5);
    }
  });

  test("unstyled drops the border, background and padding, and a Pass Through class styles it", async ({ page }) => {
    await setup(page, `<any-toolbar id="toolbar"><any-button label="New"></any-button></any-toolbar>`);
    await page.locator("#toolbar").evaluate((host) => ((host as any).unstyled = true));
    await expect(page.locator("#toolbar")).toHaveClass(/any-unstyled/);
    const look = () =>
      page.locator("#toolbar").evaluate((host) => {
        const root = getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!);
        return [root.borderTopWidth, root.backgroundColor, root.paddingTop, root.columnGap];
      });
    await expect.poll(look).toEqual(["0px", "rgba(0, 0, 0, 0)", "0px", "0px"]);

    await page.locator("#toolbar").evaluate((host) =>
      Object.assign(host, {
        externalStyles: [".framed { border: 2px solid rgb(0, 128, 0); padding: 6px; }"],
        pt: { root: { class: "framed" } },
      }),
    );
    await expect
      .poll(() =>
        page.locator("#toolbar").evaluate((host) => {
          const root = getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!);
          return [root.borderTopWidth, root.borderTopColor, root.paddingTop];
        }),
      )
      .toEqual(["2px", "rgb(0, 128, 0)", "6px"]);
    // the arrow keys work unstyled as well
    await page.locator("#toolbar").evaluate((host) => {
      const button = document.createElement("any-button");
      button.id = "second";
      (button as any).label = "Open";
      host.append(button);
    });
    await expect(page.locator("#second")).toHaveClass(/hydrated/);
    await page.locator("#toolbar any-button button").first().focus();
    await page.keyboard.press("ArrowRight");
    expect(await focused(page)).toBe("second");
  });
});
