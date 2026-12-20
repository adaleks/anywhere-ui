import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";
import docs from "../../doc/docs.json";

// Every component with an `unstyled` prop must react when it changes after the
// first render (a framework binding or an inspector sets it later), not only
// when it is present at construction.
const tags: string[] = docs.components
  .filter((component) => component.tag.startsWith("any-") && component.props.some((prop) => prop.name === "unstyled"))
  .map((component) => component.tag);

const hasUnstyledClass = (element: Element) =>
  element.classList.contains("any-unstyled") ||
  !!element.shadowRoot?.querySelector(".any-unstyled") ||
  !!element.querySelector(".any-unstyled");

test.describe("unstyled at runtime", () => {
  for (const tag of tags) {
    test(`${tag} applies and removes unstyled after the first render`, async ({ page }) => {
      await page.setContent(`<${tag}></${tag}>`);
      const host = page.locator(tag).first();
      await expect(host).toHaveClass(/hydrated/);
      expect(await host.evaluate(hasUnstyledClass)).toBe(false);

      await host.evaluate((element: any) => (element.unstyled = true));
      await expect.poll(() => host.evaluate(hasUnstyledClass)).toBe(true);

      await host.evaluate((element: any) => (element.unstyled = false));
      await expect.poll(() => host.evaluate(hasUnstyledClass)).toBe(false);
    });
  }
});
