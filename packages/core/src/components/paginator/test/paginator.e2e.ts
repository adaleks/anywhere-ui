import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

test.describe("any-paginator", () => {
  test("navigates pages and changes rows per page", async ({ page }) => {
    await page.setContent(
      '<any-paginator total-records="25" rows="10"></any-paginator>'
    );

    const paginator = page.locator("any-paginator");
    await expect(paginator).toHaveClass(/hydrated/);
    await expect(
      paginator.locator(".any-paginator-page-active")
    ).toHaveText("1");

    await paginator.locator(".any-paginator-next").click();
    await expect(
      paginator.locator(".any-paginator-page-active")
    ).toHaveText("2");

    await paginator.locator(".any-paginator-rows-select").selectOption("20");
    await expect(
      paginator.locator(".any-paginator-page-active")
    ).toHaveText("1");
    await expect(paginator.locator(".any-paginator-page")).toHaveCount(2);
  });

  test("shows the current page report", async ({ page }) => {
    await page.setContent(
      '<any-paginator total-records="42" rows="10" page="2" show-current-page-report></any-paginator>'
    );

    await expect(page.locator("any-paginator")).toHaveClass(/hydrated/);
    await expect(page.locator("any-paginator .any-paginator-report")).toHaveText(
      "11 to 20 of 42"
    );
  });
});
