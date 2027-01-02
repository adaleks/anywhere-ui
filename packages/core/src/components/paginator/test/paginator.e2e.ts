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

    const rows = paginator.getByRole("combobox", { name: "Rows per page" });
    await rows.click();
    await paginator.locator(".any-listbox-item").filter({ hasText: "20" }).click();
    await expect(rows.locator(".any-dropdown-label")).toHaveText("20");
    await expect(
      paginator.locator(".any-paginator-page-active")
    ).toHaveText("1");
    await expect(paginator.locator(".any-paginator-page")).toHaveCount(2);
  });

  test("the rows list is the kit's own, with its part, keys and disabled state (#472)", async ({ page }) => {
    await page.setContent('<any-paginator total-records="100" rows="10" show-rows-per-page></any-paginator>');
    const paginator = page.locator("any-paginator");
    const rows = paginator.getByRole("combobox", { name: "Rows per page" });
    await expect(rows.locator(".any-dropdown-label")).toHaveText("10");
    await page.addStyleTag({ content: "any-paginator::part(rowsPerPageDropdown) { border-color: rgb(1, 2, 3); }" });
    await expect(rows).toHaveCSS("border-top-color", "rgb(1, 2, 3)");

    const changes = await page.evaluateHandle(() => {
      const details: any[] = [];
      for (const name of ["pageChange", "valueChange", "visibleChange"]) {
        document.querySelector("any-paginator")!.addEventListener(name, (event: any) => details.push([name, event.detail.rows]));
      }
      return details;
    });
    await rows.focus();
    await page.keyboard.press("ArrowDown");
    await expect(rows.locator(".any-dropdown-label")).toHaveText("20");
    // the events of the list stay inside
    expect(await changes.jsonValue()).toEqual([["pageChange", 20]]);

    await paginator.evaluate((element: any) => (element.disabled = true));
    await expect(rows).toHaveAttribute("aria-disabled", "true");
    await rows.click({ force: true });
    await rows.press("ArrowDown");
    await expect(rows).toHaveAttribute("aria-expanded", "false");
    await expect(rows.locator(".any-dropdown-label")).toHaveText("20");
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
