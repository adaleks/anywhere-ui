import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-ripple-effect", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-ripple-effect></any-ripple-effect>");

    await expect(page.locator("any-ripple-effect")).toHaveClass(/hydrated/);
  });

  test("clears a stale ink when its parent receives focus", async ({ page }) => {
    await page.setContent(
      '<button id="host"><any-ripple-effect></any-ripple-effect></button>'
    );
    await expect(page.locator("any-ripple-effect")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      const ripple = document.querySelector("any-ripple-effect") as any;
      ripple.shadowRoot.querySelector(".any-ink").classList.add("any-ink-active");
      document.querySelector("#host").dispatchEvent(
        new FocusEvent("focusin", { bubbles: true, composed: true })
      );
    });
    await expect(page.locator("any-ripple-effect .any-ink")).not.toHaveClass(/any-ink-active/);
  });

  test("the ink shows on filled, text and outlined buttons and on list items in light and dark", async ({ page }) => {
    await page.setContent(
      `<link rel="stylesheet" href="/build/anywhere-ui.css">
      <div style="padding: 1rem; background: var(--surface-ground); color: var(--text-color)">
        <any-button id="filled" label="Filled"></any-button>
        <any-button id="text" label="Text" style-class="any-button-text"></any-button>
        <any-button id="outlined" label="Outlined" style-class="any-button-outlined"></any-button>
        <any-listbox id="list"></any-listbox>
        <div id="custom" style="--rippleColor: rgb(34, 197, 94); width: 8rem; height: 3rem; position: relative">
          Custom<any-ripple-effect></any-ripple-effect>
        </div>
      </div>`
    );
    await expect(page.locator("#list")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("#list") as any).options = [{ label: "React", value: "react" }, { label: "Vue", value: "vue" }];
    });
    const targets = ["#filled button", "#text button", "#outlined button", "#list .any-listbox-item >> nth=1", "#custom"];
    for (const theme of ["", "anywhere-default-dark-violet"]) {
      await page.evaluate((name) => {
        if (name) document.documentElement.setAttribute("data-theme", name);
        else document.documentElement.removeAttribute("data-theme");
      }, theme);
      for (const target of targets) {
        const element = page.locator(target);
        const box = (await element.boundingBox())!;
        await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
        await page.mouse.down();
        // the ink over its surface, against the surface alone (largest channel difference)
        const contrast = await element.evaluate((host) => {
          const ripple = host.querySelector("any-ripple-effect") as HTMLElement;
          const ink = ripple.shadowRoot!.querySelector(".any-ink-active") as HTMLElement;
          if (!ink) return -1;
          const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
          let surface = "rgb(255, 255, 255)";
          for (let node: Element | null = host; node; node = node.parentElement ?? ((node.getRootNode() as ShadowRoot).host ?? null)) {
            const background = getComputedStyle(node).backgroundColor;
            if (background !== "rgba(0, 0, 0, 0)" && background !== "transparent") {
              surface = background;
              break;
            }
          }
          const paint = (colors: string[]) => {
            canvas.fillStyle = "#fff";
            canvas.fillRect(0, 0, 1, 1);
            for (const color of colors) {
              canvas.fillStyle = color;
              canvas.fillRect(0, 0, 1, 1);
            }
            return Array.from(canvas.getImageData(0, 0, 1, 1).data.slice(0, 3));
          };
          const under = paint([surface]);
          const over = paint([surface, getComputedStyle(ink).backgroundColor]);
          return Math.max(...under.map((channel, index) => Math.abs(channel - over[index])));
        });
        await page.mouse.up();
        expect(contrast, `${target} in ${theme || "the default theme"}`).toBeGreaterThanOrEqual(40);
      }
    }
    // --rippleColor wins over the text color
    const custom = await page.locator("#custom any-ripple-effect").evaluate((ripple) =>
      getComputedStyle(ripple.shadowRoot!.querySelector(".any-ink")!).getPropertyValue("--rippleColor").trim()
    );
    expect(custom).toBe("rgb(34, 197, 94)");
  });

  test("reduced motion keeps the ripple: it plays as usual", async ({ page }) => {
    // Windows with animation effects off reports reduced motion to the page
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setContent(
      `<link rel="stylesheet" href="/build/anywhere-ui.css">
      <any-button id="filled" label="Filled"></any-button>
      <any-button id="text" label="Text" style-class="any-button-text"></any-button>`
    );
    await expect(page.locator("#text")).toHaveClass(/hydrated/);
    for (const id of ["#filled", "#text"]) {
      const box = (await page.locator(`${id} button`).boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.down();
      const ink = await page.locator(`${id} any-ripple-effect`).evaluate((ripple) => {
        const element = ripple.shadowRoot!.querySelector(".any-ink-active") as HTMLElement;
        if (!element) return null;
        const style = getComputedStyle(element);
        return { animation: style.animationName, background: style.backgroundColor };
      });
      await page.mouse.up();
      expect(ink, id).not.toBeNull();
      expect(ink!.animation).toBe("ripple");
      expect(ink!.background).not.toMatch(/^rgba\(0, 0, 0, 0\)$|transparent/);
    }
  });
});
