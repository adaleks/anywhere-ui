import { expect } from "@playwright/test";
import { test } from "@stencil/playwright";

test.describe("any-dropdown", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-dropdown></any-dropdown>");

    await expect(page.locator("any-dropdown")).toHaveClass(/hydrated/);
  });

  test("keeps the root part while focused", async ({ page }) => {
    await page.setContent("<any-dropdown></any-dropdown>");
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);

    await picker.locator('.any-dropdown[part~="root"]').click();
    await expect(picker.locator('.any-dropdown[part~="root"]')).toContainText(/./);
    await expect(picker.locator('.any-dropdown[part~="root"]')).toHaveAttribute("part", /root/);
    await expect(picker.locator('.any-dropdown[part~="root"]')).toHaveAttribute("part", /any-dropdown-focused/);
  });
  test("shows invalid border", async ({ page }) => {
    await page.setContent(
      '<any-dropdown invalid helper-text="This value is not valid"></any-dropdown>'
    );
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await expect(picker.locator(".any-dropdown")).toHaveCSS(
      "border-color",
      "rgb(220, 53, 69)"
    );
    await expect(picker.locator(".any-dropdown-helper")).toHaveText(
      "This value is not valid"
    );
  });

  test("emits one valueChange per selection", async ({ page }) => {
    await page.setContent('<any-dropdown placeholder="Pick"></any-dropdown>');
    const picker = page.locator("any-dropdown");
    await expect(picker).toHaveClass(/hydrated/);
    await picker.evaluate((dropdown: any) => {
      dropdown.options = ["A", "B", "C"].map((value) => ({ label: value, value }));
      (window as any).values = [];
      dropdown.addEventListener("valueChange", (event: CustomEvent) =>
        (window as any).values.push(event.detail.value)
      );
    });
    await picker.locator(".any-dropdown").click();
    await picker.locator('.any-listbox-item[aria-label="B"]').click();
    await expect.poll(() => page.evaluate(() => (window as any).values)).toEqual(["B"]);
    await page.waitForTimeout(200);
    expect(await page.evaluate(() => (window as any).values)).toEqual(["B"]);
  });
});
