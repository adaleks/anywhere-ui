import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-radio-group", () => {
  test("renders", async ({ page }) => {
    await page.setContent("<any-radio-group></any-radio-group>");

    await expect(page.locator("any-radio-group")).toHaveClass(/hydrated/);
  });

  const GROUP = `
    <form>
      <any-radio-group name="size" value="m">
        <any-radio-button value="s" label="Small"></any-radio-button>
        <any-radio-button value="m" label="Medium"></any-radio-button>
        <any-radio-button value="l" label="Large"></any-radio-button>
      </any-radio-group>
    </form>`;

  const groupValue = (page) => page.evaluate(() => (document.querySelector("any-radio-group") as any).value);
  const formSize = (page) =>
    page.evaluate(() => new FormData(document.querySelector("form")).get("size"));

  test("a disabled group blocks clicks and the keyboard and leaves the form (#395)", async ({ page }) => {
    await page.setContent(GROUP);
    const group = page.locator("any-radio-group");
    await expect(group).toHaveClass(/hydrated/);
    await expect.poll(() => formSize(page)).toBe("m");

    await page.evaluate(() => ((document.querySelector("any-radio-group") as any).disabled = true));
    await expect(group).toHaveAttribute("aria-disabled", "true");
    for (const input of await page.locator("any-radio-button input").all()) {
      await expect(input).toBeDisabled();
    }
    await expect.poll(() => formSize(page)).toBe(null);

    // force: Playwright treats everything inside aria-disabled="true" as disabled and would wait
    await page.locator("any-radio-button[value='s']").click({ force: true });
    await page.locator("any-radio-button[value='l'] .any-radiobutton-label").click({ force: true });
    // no radio takes the focus, so the keyboard cannot reach the group
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    expect(await groupValue(page)).toBe("m");

    await page.evaluate(() => ((document.querySelector("any-radio-group") as any).disabled = false));
    await expect(page.locator("any-radio-button[value='s'] input")).toBeEnabled();
    await page.locator("any-radio-button[value='s'] .any-radiobutton-label").click();
    await expect.poll(() => groupValue(page)).toBe("s");
    await expect.poll(() => formSize(page)).toBe("s");
  });

  test("a group disabled in its markup disables its radio buttons from the start (#395)", async ({ page }) => {
    await page.setContent(GROUP.replace('value="m"', 'value="m" disabled'));
    await expect(page.locator("any-radio-group")).toHaveClass(/hydrated/);
    for (const input of await page.locator("any-radio-button input").all()) {
      await expect(input).toBeDisabled();
    }
    await page.locator("any-radio-button[value='s']").click({ force: true });
    expect(await groupValue(page)).toBe("m");
    await expect.poll(() => formSize(page)).toBe(null);
  });

  test("a read-only group keeps its value and still submits it (#395)", async ({ page }) => {
    await page.setContent(GROUP);
    const group = page.locator("any-radio-group");
    await expect(group).toHaveClass(/hydrated/);
    await page.evaluate(() => ((document.querySelector("any-radio-group") as any).readonly = true));
    await expect(group).toHaveAttribute("aria-readonly", "true");

    await page.locator("any-radio-button[value='s']").click();
    await page.locator("any-radio-button[value='l'] .any-radiobutton-label").click();
    // the radios stay focusable; Space on one does not select it
    await page.locator("any-radio-button[value='s'] input").focus();
    await page.keyboard.press("Space");
    expect(await groupValue(page)).toBe("m");
    await expect(page.locator("any-radio-button[value='s'] input")).not.toBeChecked();
    await expect(page.locator("any-radio-button[value='m'] input")).toBeChecked();
    await expect.poll(() => formSize(page)).toBe("m");
  });

  test("shows the helper text as an error while invalid (#395)", async ({ page }) => {
    await page.setContent(GROUP);
    const group = page.locator("any-radio-group");
    await expect(group).toHaveClass(/hydrated/);
    await page.evaluate(() =>
      Object.assign(document.querySelector("any-radio-group"), { required: true, invalid: true, helperText: "Pick a size" })
    );
    const helper = group.locator(".any-radio-group-helper");
    await expect(helper).toHaveText("Pick a size");
    await expect(helper).toHaveClass(/any-invalid-helper/);
    await expect(group).toHaveAttribute("aria-invalid", "true");
    await expect(group).toHaveAttribute("aria-required", "true");
    await expect(group).toHaveAttribute("aria-description", "Pick a size");
    // --any-error of the default theme (#e4677e)
    await expect(helper).toHaveCSS("color", "rgb(228, 103, 126)");
    await expect(helper).toHaveCSS("margin-top", "4px");

    // unstyled drops the helper's own spacing
    await page.evaluate(() => ((document.querySelector("any-radio-group") as any).unstyled = true));
    await expect(group).toHaveClass(/any-unstyled/);
    await expect(helper).toHaveCSS("margin-top", "0px");
  });
});
