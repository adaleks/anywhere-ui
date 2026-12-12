import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { build } from "esbuild";
import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

let bundlePromise: Promise<string> | null = null;

const bundleController = () => {
  bundlePromise ??= (async () => {
    const candidates = [
      resolve(process.cwd(), "src/utils/overlay.ts"),
      resolve(process.cwd(), "packages/core/src/utils/overlay.ts"),
    ];
    const entry = candidates.find((candidate) => existsSync(candidate));
    if (!entry) {
      throw new Error("overlay.ts not found for the browser test bundle");
    }
    const result = await build({
      entryPoints: [entry],
      bundle: true,
      format: "iife",
      globalName: "OverlayFoundation",
      target: "es2020",
      write: false,
    });
    return result.outputFiles[0].text;
  })();
  return bundlePromise;
};

test.describe("overlay foundation", () => {
  test.beforeEach(async ({ page }) => {
    await page.setContent(`
      <div id="host">
        <button id="trigger">Open</button>
        <div id="panel">
          <button id="first">First</button>
          <button id="last">Last</button>
        </div>
      </div>
    `);
    await page.addScriptTag({ content: await bundleController() });
  });

  test("portals, focuses, locks scroll and restores focus on Escape", async ({
    page,
  }) => {
    const result = await page.evaluate(() => {
      const {
        OverlayController,
      } = (window as any).OverlayFoundation;
      const trigger = document.querySelector<HTMLButtonElement>("#trigger")!;
      const panel = document.querySelector<HTMLDivElement>("#panel")!;
      trigger.focus();
      const controller = new OverlayController({
        panel,
        anchor: trigger,
        autoFocus: true,
        focusTrap: true,
        scrollLock: true,
      });
      (window as any).__overlay = controller;
      controller.open();
      return {
        active: document.activeElement?.id,
        open: controller.isOpen,
        overflow: document.body.style.overflow,
        htmlOverflow: document.documentElement.style.overflow,
        parent: panel.parentElement?.tagName,
        zIndex: panel.style.zIndex,
      };
    });

    expect(result.active).toBe("first");
    expect(result.open).toBe(true);
    expect(result.overflow).toBe("hidden");
    expect(result.htmlOverflow).toBe("hidden");
    expect(result.parent).toBe("BODY");
    expect(Number(result.zIndex)).toBeGreaterThan(1000);

    await page.keyboard.press("Escape");
    const closed = await page.evaluate(() => ({
      open: (window as any).__overlay.isOpen,
      active: document.activeElement?.id,
      hidden: document.querySelector<HTMLElement>("#panel")!.hidden,
      overflow: document.body.style.overflow,
      htmlOverflow: document.documentElement.style.overflow,
    }));
    expect(closed.open).toBe(false);
    expect(closed.active).toBe("trigger");
    expect(closed.hidden).toBe(true);
    expect(closed.overflow).toBe("");
    expect(closed.htmlOverflow).toBe("");
  });

  test("closes on an outside pointer and keeps the anchor open", async ({
    page,
  }) => {
    await page.evaluate(() => {
      const {
        OverlayController,
      } = (window as any).OverlayFoundation;
      const trigger = document.querySelector<HTMLButtonElement>("#trigger")!;
      const panel = document.querySelector<HTMLDivElement>("#panel")!;
      const controller = new OverlayController({
        panel,
        anchor: trigger,
        autoFocus: false,
      });
      (window as any).__overlay = controller;
      controller.open();
    });

    await page.mouse.click(5, 500);
    expect(await page.evaluate(() => (window as any).__overlay.isOpen)).toBe(
      false
    );
  });

  test("stacks layers and Escape closes only the top", async ({ page }) => {
    const result = await page.evaluate(() => {
      const {
        OverlayController,
      } = (window as any).OverlayFoundation;
      const first = document.querySelector<HTMLButtonElement>("#trigger")!;
      const firstPanel = document.querySelector<HTMLDivElement>("#panel")!;
      const secondHost = document.createElement("div");
      secondHost.innerHTML = `
        <button id="trigger2">Open 2</button>
        <div id="panel2"><button>Second</button></div>
      `;
      document.body.appendChild(secondHost);
      const secondPanel =
        secondHost.querySelector<HTMLDivElement>("#panel2")!;

      const one = new OverlayController({
        panel: firstPanel,
        anchor: first,
        autoFocus: false,
      });
      const two = new OverlayController({
        panel: secondPanel,
        anchor: secondHost.querySelector<HTMLButtonElement>("#trigger2"),
        autoFocus: false,
      });
      (window as any).__overlays = [one, two];
      one.open();
      two.open();
      return {
        firstZ: Number(firstPanel.style.zIndex),
        secondZ: Number(secondPanel.style.zIndex),
        size: (window as any).OverlayFoundation.overlayStack.size,
      };
    });

    expect(result.secondZ).toBeGreaterThan(result.firstZ);
    expect(result.size).toBe(2);

    await page.keyboard.press("Escape");
    expect(await page.evaluate(() => (window as any).__overlays[1].isOpen)).toBe(
      false
    );
    expect(await page.evaluate(() => (window as any).__overlays[0].isOpen)).toBe(
      true
    );
  });
});
