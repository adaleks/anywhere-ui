import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const setup = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  await page.evaluate(() => {
    (window as any).values = [];
    document.querySelectorAll("any-password").forEach((field) =>
      field.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(event.detail)
      )
    );
  });
  for (const host of await page.locator("any-password").all()) {
    await expect(host).toHaveClass(/hydrated/);
  }
};

/** The innermost focused element (through the shadow roots). */
const focused = (page: Page) =>
  page.evaluate(() => {
    let element = document.activeElement;
    while (element?.shadowRoot?.activeElement) element = element.shadowRoot.activeElement;
    return element ? `${element.localName}${element.getAttribute("type") ? `[${element.getAttribute("type")}]` : ""}` : null;
  });

test.describe("any-password", () => {
  test("typing emits valueChange and the show/hide button reveals the password", async ({ page }) => {
    await setup(page, `<any-password toggle-mask placeholder="Password"></any-password>`);
    const input = page.locator("any-password input");
    const toggle = page.locator("any-password .any-password-toggle button");

    await input.fill("s3cret");
    expect(await page.evaluate(() => (window as any).values.at(-1))).toBe("s3cret");
    await expect(input).toHaveAttribute("type", "password");
    await expect(toggle).toHaveAttribute("aria-label", "Show password");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");

    // a click shows the password and keeps the focus in the field
    await toggle.click();
    await expect(input).toHaveAttribute("type", "text");
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(input).toBeFocused();
    await expect(input).toHaveValue("s3cret");

    // from the keyboard: Tab reaches the button, Space toggles it
    await page.keyboard.press("Tab");
    expect(await focused(page)).toBe("button[button]");
    await page.keyboard.press("Space");
    await expect(input).toHaveAttribute("type", "password");
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
  });

  test("the strength panel follows the typed password while the field has the focus", async ({ page }) => {
    await setup(
      page,
      `<any-password feedback toggle-mask>
        <ul slot="footer"><li id="rule">At least 8 characters</li></ul>
      </any-password>
      <button id="after">After</button>`
    );
    const input = page.locator("any-password input");
    const panel = page.locator("any-password .any-password-panel");
    const info = page.locator("any-password [part~='info']");

    await expect(panel).toBeHidden();
    await input.focus();
    await expect(panel).toBeVisible();
    await expect(info).toHaveText("Enter a password");
    // the footer slot shows under the meter
    await expect(page.locator("#rule")).toBeVisible();
    await expect(input).toHaveAttribute("aria-describedby", await info.getAttribute("id"));
    await expect(input).toHaveAttribute("autocomplete", "new-password");

    await page.keyboard.type("abc");
    await expect(info).toHaveText("Weak");
    await page.keyboard.type("123");
    await expect(info).toHaveText("Medium");
    await page.keyboard.type("XY");
    await expect(info).toHaveText("Strong");
    await expect(page.locator("any-password [part~='meterLabel']")).toHaveClass(/any-password-strong/);

    // Escape closes the panel only; typing opens it again
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(input).toBeFocused();
    await page.keyboard.press("Backspace");
    await expect(panel).toBeVisible();

    // moving to the show/hide button keeps it open, leaving the component closes it
    await page.keyboard.press("Tab");
    await expect(panel).toBeVisible();
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.activeElement?.id)).toBe("after");
    await expect(panel).toBeHidden();
  });

  test("disabled blocks typing, the show/hide button, the panel and setFocus()", async ({ page }) => {
    await setup(page, `<any-password disabled toggle-mask feedback value="s3cret"></any-password>`);
    const host = page.locator("any-password");
    const input = page.locator("any-password input");
    const toggle = page.locator("any-password .any-password-toggle button");

    await expect(input).toBeDisabled();
    await expect(toggle).toBeDisabled();
    await host.click({ force: true });
    await toggle.click({ force: true });
    await expect(input).toHaveAttribute("type", "password");
    await expect(page.locator("any-password .any-password-panel")).toBeHidden();

    await host.evaluate((element: any) => element.setFocus());
    expect(await focused(page)).toBe("body");
    expect(await page.evaluate(() => (window as any).values)).toEqual([]);

    // enabling it again restores everything
    await host.evaluate((element: any) => (element.disabled = false));
    await toggle.click();
    await expect(input).toHaveAttribute("type", "text");
    await input.click();
    await expect(page.locator("any-password .any-password-panel")).toBeVisible();
  });

  test("readonly keeps the show/hide button but no strength panel", async ({ page }) => {
    await setup(page, `<any-password readonly toggle-mask feedback value="s3cret"></any-password>`);
    const input = page.locator("any-password input");
    await input.focus();
    await page.keyboard.type("more");
    await expect(input).toHaveValue("s3cret");
    await expect(page.locator("any-password .any-password-panel")).toBeHidden();
    await page.locator("any-password .any-password-toggle button").click();
    await expect(input).toHaveAttribute("type", "text");
  });

  test("the field and its button fit a 320px viewport", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<div style="padding: 1rem"><any-password toggle-mask feedback style="width: 100%"></any-password></div>`
    );
    await page.locator("any-password input").focus();
    await page.keyboard.type("Abc12345");
    // at 320px "auto" (the default) shows the inline strength of the mobile presentation (#385);
    // it renders after the typing, so wait for it before measuring
    await expect(page.locator("any-password")).toHaveAttribute("data-any-device-mode", "mobile");
    await expect(page.locator("any-password .any-password-panel")).toBeVisible();
    const boxes = await page.evaluate(() => {
      const root = document.querySelector("any-password")!.shadowRoot!;
      const box = (element: Element) => element.getBoundingClientRect().toJSON();
      return {
        input: box(root.querySelector("input")!),
        toggle: box(root.querySelector(".any-password-toggle")!),
        panel: box(root.querySelector(".any-password-panel")!),
        scroll: document.documentElement.scrollWidth,
      };
    });
    expect(boxes.scroll).toBeLessThanOrEqual(320);
    // the button sits inside the field, the panel within the viewport
    expect(boxes.toggle.right).toBeLessThanOrEqual(boxes.input.right);
    expect(boxes.toggle.left).toBeGreaterThan(boxes.input.left);
    expect(boxes.panel.right).toBeLessThanOrEqual(320);
  });
});
