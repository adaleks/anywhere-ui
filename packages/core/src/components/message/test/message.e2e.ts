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

const SEVERITIES = ["success", "info", "warning", "error", "secondary", "contrast"];

const setup = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css">${html}`);
  await expect(page.locator("any-message").first()).toHaveClass(/hydrated/);
};

test.describe("any-message", () => {
  test("renders every severity with its icon", async ({ page }) => {
    await setup(
      page,
      SEVERITIES.map((severity) => `<any-message severity="${severity}" text="${severity} message"></any-message>`).join("")
    );
    await expect(page.locator("any-message")).toHaveCount(6);
    for (const severity of SEVERITIES) {
      const message = page.locator(`any-message[severity="${severity}"]`);
      await expect(message.locator(".any-message")).toHaveText(`${severity} message`);
      await expect(message.locator(".any-message-icon svg")).toBeVisible();
    }
    await expect(page.locator('any-message[severity="error"] .any-message')).toHaveAttribute("role", "alert");
    await expect(page.locator('any-message[severity="info"] .any-message')).toHaveAttribute("role", "status");
  });

  test("keeps every severity readable (4.5:1) in all showcase themes", async ({ page }) => {
    await page.goto("/message", { waitUntil: "networkidle" });
    for (const theme of THEMES) {
      // load the page in the theme, as the showcase does after a theme change: setting
      // data-theme alone leaves the page's dark surfaces out
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      await expect(page.locator("message-demo any-message").first()).toHaveClass(/hydrated/);
      const failures = await page.evaluate(() => {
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
        const over = (top: number[], bottom: number[]) => {
          const alpha = top[3] / 255;
          return [0, 1, 2].map((i) => top[i] * alpha + bottom[i] * (1 - alpha));
        };
        return Array.from(document.querySelectorAll("message-demo any-message"))
          .filter((host) => host.shadowRoot!.querySelector(".any-message"))
          .map((host) => {
            const box = host.shadowRoot!.querySelector(".any-message")!;
            const style = getComputedStyle(box);
            const card = rgba(getComputedStyle(host.closest(".full-card")!).backgroundColor);
            const bg = over(rgba(style.backgroundColor), card);
            const fg = over(rgba(style.color), bg);
            const [light, dark] = [luminance(bg), luminance(fg)].sort((a, b) => b - a);
            return { severity: host.getAttribute("severity"), ratio: Math.round(((light + 0.05) / (dark + 0.05)) * 100) / 100 };
          })
          .filter((item) => item.ratio < 4.5);
      });
      expect(failures, `theme "${theme || "default"}"`).toEqual([]);
    }
  });

  test("the close button closes it with the mouse and the keyboard, and open() shows it again", async ({ page }) => {
    await setup(page, `<any-message id="m" severity="warning" text="Your trial ends in 3 days." closable></any-message>`);
    const message = page.locator("#m");
    await page.evaluate(() => {
      (window as any).events = [];
      const host = document.querySelector("#m");
      host.addEventListener("aOnClose", (event: CustomEvent) => (window as any).events.push(`close:${event.detail.reason}`));
      host.addEventListener("visibleChange", (event: CustomEvent) => (window as any).events.push(`visible:${event.detail}`));
      // the inner button's own events stay inside the message
      host.addEventListener("aOnClick", () => (window as any).events.push("leaked aOnClick"));
    });
    const close = message.locator('[part~="closeButton"] button');
    await expect(close).toHaveAttribute("aria-label", "Close");
    await close.click();
    await expect(message).toHaveClass(/any-message-hidden/);
    expect(await message.evaluate((host) => getComputedStyle(host).display)).toBe("none");

    await message.evaluate((host: any) => host.open());
    await expect(message.locator(".any-message")).toBeVisible();
    await message.locator('[part~="closeButton"] button').focus();
    await page.keyboard.press("Enter");
    await expect(message).toHaveClass(/any-message-hidden/);
    expect(await page.evaluate(() => (window as any).events)).toEqual([
      "visible:false",
      "close:button",
      "visible:true",
      "visible:false",
      "close:button",
    ]);
  });

  test("life closes it, but waits while the pointer is on it", async ({ page }) => {
    // Only the page's own clock moves the life timer: install() lets time flow with the
    // wall clock, so it is paused before the timer starts and every step below is exact.
    await page.clock.install();
    await setup(page, `<div style="padding:2rem"><any-message id="m" severity="success" text="Saved."></any-message></div>`);
    const message = page.locator("#m");
    await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 1000);
    await message.evaluate((element: HTMLAnyMessageElement) => (element.life = 3000));
    await page.clock.runFor(2000);
    await message.locator(".any-message").hover();
    await page.clock.runFor(5000);
    await expect(message.locator(".any-message")).toBeVisible();
    await page.mouse.move(600, 600);
    await page.clock.runFor(900);
    await expect(message.locator(".any-message")).toBeVisible();
    await page.clock.runFor(200);
    await expect(message).toHaveClass(/any-message-hidden/);
  });

  test("slotted content wraps at 320px without sideways scroll", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `<div style="padding:1rem"><any-message id="m" severity="error" closable>
         Payment failed: <a href="#">update your card</a> and try again. https://example.com/a-very-long-link-that-should-wrap-inside-the-message
       </any-message></div>`
    );
    const box = await page.locator("#m .any-message").boundingBox();
    expect(box.width).toBeLessThanOrEqual(288);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    await expect(page.locator("#m a")).toBeVisible();
  });

  test("unstyled drops the box", async ({ page }) => {
    await setup(page, `<any-message id="m" severity="error" text="Plain" unstyled></any-message>`);
    const style = await page
      .locator("#m .any-message")
      .evaluate((element) => ({ padding: getComputedStyle(element).paddingTop, border: getComputedStyle(element).borderTopWidth }));
    expect(style).toEqual({ padding: "0px", border: "0px" });
  });
});
