import axe from "axe-core";
import { expect } from "@playwright/test";
import { test } from "./utils/test/playwright";

const scan = async (page: any) => {
  await page.addScriptTag({ content: axe.source });
  const result = await page.evaluate(async () => {
    return (window as any).axe.run(document);
  });
  const critical = result.violations.filter(
    (violation: any) => violation.impact === "critical"
  );
  expect(critical, JSON.stringify(critical, null, 2)).toEqual([]);
};

test.describe("application-shell accessibility", () => {
  test("dialog provides a named modal, focus trap and restore", async ({
    page,
  }) => {
    await page.setContent(`
      <button id="trigger">Open dialog</button>
      <any-dialog header="Settings">
        <button id="inside">Inside</button>
      </any-dialog>
    `);
    await expect(page.locator("any-dialog")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      document.querySelector<HTMLButtonElement>("#trigger")!.focus();
      (document.querySelector("any-dialog") as any).visible = true;
    });

    const panel = page.locator("any-dialog .any-dialog");
    await expect(panel).toBeVisible();
    await expect(panel).toHaveAttribute("role", "dialog");
    await expect(panel).toHaveAttribute("aria-modal", "true");
    await expect(panel).toHaveAttribute("aria-label", "Settings");
    // The dialog moves the focus inside once it is shown; poll instead of a fixed
    // wait, which a slow frame outlasts.
    await expect
      .poll(() =>
        page.evaluate(() => {
          const host = document.querySelector("any-dialog")!;
          return !!host.shadowRoot?.activeElement;
        })
      )
      .toBe(true);
    await scan(page);

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(page.locator("#trigger")).toBeFocused();
  });

  test("drawer exposes a named modal and closes with Escape", async ({
    page,
  }) => {
    await page.setContent(`
      <any-drawer visible header="Filters">
        <button>Apply</button>
      </any-drawer>
    `);
    await expect(page.locator("any-drawer")).toHaveClass(/hydrated/);
    const panel = page.locator("any-drawer .any-drawer");
    await expect(panel).toHaveAttribute("role", "dialog");
    await expect(panel).toHaveAttribute("aria-modal", "true");
    await expect(panel).toHaveAttribute("aria-label", "Filters");
    await scan(page);

    await page.keyboard.press("Escape");
    await page.waitForTimeout(250);
    await expect(panel).toBeHidden();
  });

  test("menu uses menu semantics and keyboard navigation", async ({ page }) => {
    await page.setContent("<any-menu></any-menu>");
    await expect(page.locator("any-menu")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("any-menu") as any).items = [
        { label: "File" },
        { label: "Open recent", items: [{ label: "Project" }] },
      ];
    });
    await expect(page.locator("any-menu button.any-menu-item")).toHaveCount(2);

    const list = page.locator("any-menu .any-menu-list");
    await expect(list).toHaveAttribute("role", "menu");
    await list.focus();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator("any-menu .any-menu-submenu")).toBeVisible();
    await expect(
      page.locator("any-menu .any-menu-submenu [role='menu']")
    ).toBeVisible();
    await scan(page);

    await page.keyboard.press("Escape");
    await expect(page.locator("any-menu .any-menu-submenu")).toHaveCount(0);
  });

  test("breadcrumb exposes navigation semantics", async ({ page }) => {
    await page.setContent("<any-breadcrumb></any-breadcrumb>");
    await expect(page.locator("any-breadcrumb")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("any-breadcrumb") as any).items = [
        { label: "Home" },
        { label: "Current" },
      ];
    });

    await expect(page.locator("any-breadcrumb nav")).toHaveAttribute(
      "aria-label",
      "Breadcrumb"
    );
    await expect(
      page.locator('any-breadcrumb [aria-current="page"]')
    ).toContainText("Current");
    await scan(page);
  });

  test("context menu opens with the keyboard and exposes menu semantics", async ({
    page,
  }) => {
    await page.setContent(`
      <any-contextmenu>
        <div id="target" tabindex="0">Target</div>
      </any-contextmenu>
    `);
    await expect(page.locator("any-contextmenu")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("any-contextmenu") as any).items = [
        { label: "Copy" },
      ];
    });

    await page.locator("#target").focus();
    await page.keyboard.press("Shift+F10");
    const panel = page.locator("any-contextmenu .any-contextmenu-panel");
    await expect(panel).toBeVisible();
    await expect(
      panel.locator("[role='menu']")
    ).toBeVisible();
    await scan(page);
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
  });

  test("tooltip and popover expose their relationships", async ({ page }) => {
    await page.setContent(`
      <any-tooltip content="Help">
        <button id="tip-trigger">Hover</button>
      </any-tooltip>
      <any-popover>
        <button slot="trigger" id="pop-trigger">Open</button>
        <div>Content</div>
      </any-popover>
    `);
    await expect(page.locator("any-tooltip")).toHaveClass(/hydrated/);
    await expect(page.locator("any-popover")).toHaveClass(/hydrated/);

    await page.locator("#tip-trigger").focus();
    await expect(page.locator("any-tooltip .any-tooltip")).toHaveAttribute(
      "role",
      "tooltip"
    );
    await expect(page.locator("#tip-trigger")).toHaveAttribute(
      "aria-describedby",
      /.+/
    );

    await page.locator("#pop-trigger").click();
    await expect(page.locator("#pop-trigger")).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    await expect(page.locator("any-popover .any-popover")).toHaveAttribute(
      "role",
      "dialog"
    );
    await scan(page);
  });

  test("toast uses a live region and status roles", async ({ page }) => {
    await page.setContent("<any-toast></any-toast>");
    await expect(page.locator("any-toast")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      (document.querySelector("any-toast") as any).show({
        summary: "Saved",
        severity: "success",
        life: 0,
      });
    });

    await expect(page.locator("any-toast .any-toast-container")).toHaveAttribute(
      "aria-live",
      "polite"
    );
    await expect(page.locator("any-toast .any-toast-message")).toHaveAttribute(
      "role",
      "status"
    );
    await scan(page);
  });

  test("reduced motion and RTL keep overlays usable", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setContent(`
      <any-dialog visible header="Settings"><button>Inside</button></any-dialog>
      <any-drawer visible position="left" header="Filters"><button>Apply</button></any-drawer>
    `);
    await expect(page.locator("any-dialog")).toHaveClass(/hydrated/);
    await expect(page.locator("any-drawer")).toHaveClass(/hydrated/);
    await page.evaluate(() => {
      document.documentElement.dir = "rtl";
    });

    await expect(page.locator("any-dialog .any-dialog")).toBeVisible();
    await expect(page.locator("any-drawer .any-drawer")).toBeVisible();
    await scan(page);
  });
});
