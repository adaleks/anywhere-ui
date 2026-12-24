import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";
import { deviceModeOf, hasHorizontalScroll, setMobileContent } from "../../../utils/test/mobile";

// Runs in the "mobile" Playwright project (emulated phone, touch input).

const setup = async (page: Page, script = "", attributes = "") => {
  await setMobileContent(page, `<div style="padding:0.5rem"><any-data-table id="table" ${attributes}></any-data-table></div>`);
  await page.evaluate((extra) => {
    const table = document.querySelector("#table") as any;
    table.dataKey = "name";
    table.columns = [
      { field: "name", header: "Name" },
      { field: "role", header: "Role" },
      { field: "age", header: "Age", align: "right", aggregate: "sum" },
    ];
    table.value = [
      { name: "Ada", role: "Engineer", age: 36 },
      { name: "Grace", role: "Admiral", age: 45 },
      { name: "Linus", role: "Engineer", age: 28 },
    ];
    (window as any).events = [];
    for (const name of ["rowSelectionChange", "rowToggle", "editComplete", "pageChange"]) {
      table.addEventListener(name, (event: CustomEvent) =>
        (window as any).events.push(name === "rowToggle" ? (event.detail.expanded ? "expand" : "collapse") : name)
      );
    }
    new Function("table", extra)(table);
  }, script);
  await expect(page.locator("#table")).toHaveClass(/hydrated/);
  await expect(rows(page).first()).toBeVisible();
};

const table = (page: Page) => page.locator("#table");
const rows = (page: Page) => page.locator("#table .any-data-table-row");
const events = (page: Page) => page.evaluate(() => (window as any).events);
const selection = (page: Page) =>
  page.evaluate(() => ((document.querySelector("#table") as any).selection || []).map((row: any) => row.name));

/** Label/value pairs of a card. */
const card = (page: Page, index: number) =>
  rows(page)
    .nth(index)
    .evaluate((row) =>
      Array.from(row.querySelectorAll(":scope > td"))
        .filter((cell) => cell.querySelector(".any-data-table-cell-label"))
        .map((cell) => [
          cell.querySelector(".any-data-table-cell-label").textContent,
          cell.querySelector(".any-data-table-cell-value").textContent,
        ])
    );

test.describe("any-data-table mobile", () => {
  test("stacks every row as a card of labelled values", async ({ page }) => {
    await setup(page);
    expect(await deviceModeOf(page, "#table")).toBe("mobile");
    await expect(table(page)).toHaveClass(/any-data-table-stack/);
    await expect(table(page).locator(".any-data-table-head")).toBeHidden();
    expect(await card(page, 1)).toEqual([
      ["Name", "Grace"],
      ["Role", "Admiral"],
      ["Age", "45"],
    ]);
    // a card is one block below the other, as wide as the table
    const first = await rows(page).nth(0).boundingBox();
    const second = await rows(page).nth(1).boundingBox();
    const container = await table(page).locator(".any-data-table-container").boundingBox();
    expect(second.y).toBeGreaterThanOrEqual(first.y + first.height);
    expect(Math.abs(first.width - container.width)).toBeLessThan(2);
    // the summary card lists only the column with a footer
    await expect(table(page).locator(".any-data-table-foot td")).toHaveCount(1);
    await expect(table(page).locator(".any-data-table-foot td")).toContainText("Age");
    await expect(table(page).locator(".any-data-table-foot td")).toContainText("109");
    // the accessible structure stays a table of rows and cells
    await expect(table(page).locator("table")).toHaveAttribute("role", "table");
    await expect(rows(page).first()).toHaveAttribute("role", "row");
    await expect(rows(page).first().locator("td").first()).toHaveAttribute("role", "cell");
  });

  test("no horizontal scroll at 320px with long values", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await setup(
      page,
      `table.value = [{ name: "Maximiliana Alexandrovna Konstantinopolska", role: "Principal infrastructure engineer", age: 51 }];`
    );
    expect(await hasHorizontalScroll(page)).toBe(false);
    const box = await rows(page).first().boundingBox();
    expect(box.x + box.width).toBeLessThanOrEqual(320);
  });

  test("selects with touch: card checkbox, card tap and the select-all bar", async ({ page }) => {
    await setup(page, `table.selectionMode = "multiple";`);
    const bar = table(page).locator(".any-data-table-stack-header");
    await expect(bar).toBeVisible();
    await expect(bar.locator("any-checkbox")).toContainText("Select all");

    await rows(page).nth(1).locator(".any-data-table-selection-cell any-checkbox .any-checkbox-box").tap();
    expect(await selection(page)).toEqual(["Grace"]);
    await expect(rows(page).nth(1)).toHaveAttribute("aria-selected", "true");
    await expect(bar.locator("input")).toHaveAttribute("aria-checked", "mixed");

    // the checkbox is touch-sized, its cell shares the first line of the card
    const cell = await rows(page).nth(1).locator(".any-data-table-selection-cell").boundingBox();
    expect(cell.height).toBeGreaterThanOrEqual(43);

    await rows(page).nth(2).locator("td").nth(1).tap();
    expect(await selection(page)).toEqual(["Grace", "Linus"]);

    await bar.locator(".any-checkbox-box").tap();
    expect((await selection(page)).sort()).toEqual(["Ada", "Grace", "Linus"]);
    await expect(bar.locator("input")).toHaveAttribute("aria-checked", "true");
    await bar.locator(".any-checkbox-box").tap();
    expect(await selection(page)).toEqual([]);
    expect(await events(page)).toContain("rowSelectionChange");
  });

  test("no select-all bar without multiple selection or with showSelectAll off", async ({ page }) => {
    await setup(page, `table.selectionMode = "single";`);
    await expect(table(page).locator(".any-data-table-stack-header")).toHaveCount(0);
    await page.evaluate(() => {
      const element = document.querySelector("#table") as any;
      element.selectionMode = "multiple";
      element.showSelectAll = false;
    });
    await expect(rows(page).first().locator(".any-data-table-selection-cell")).toBeVisible();
    await expect(table(page).locator(".any-data-table-stack-header")).toHaveCount(0);
  });

  test("expands a card with a touch-sized toggler", async ({ page }) => {
    await setup(
      page,
      `table.columns = [{ expander: true }, ...table.columns];
       table.rowExpansion = (row) => "Details of " + row.name;`
    );
    const toggler = rows(page).nth(0).getByRole("button", { name: "Expand Ada" });
    const box = await toggler.boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(43);
    expect(box.height).toBeGreaterThanOrEqual(43);
    // the expander is a control, not a labelled line
    expect((await card(page, 0)).map(([label]) => label)).toEqual(["Name", "Role", "Age"]);

    await toggler.tap();
    const expansion = table(page).locator(".any-data-table-row-expansion");
    await expect(expansion).toHaveText("Details of Ada");
    await expect(rows(page).nth(0).getByRole("button", { name: "Collapse Ada" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    // the expanded content continues the card right below it
    const row = await rows(page).nth(0).boundingBox();
    const details = await expansion.boundingBox();
    expect(Math.abs(details.y - (row.y + row.height))).toBeLessThan(2);

    await rows(page).nth(0).getByRole("button", { name: "Collapse Ada" }).tap();
    await expect(expansion).toHaveCount(0);
    expect(await events(page)).toEqual(["expand", "collapse"]);
  });

  test("groups rows under a group header", async ({ page }) => {
    await setup(page, `table.groupRowsBy = "role";`);
    const headers = table(page).locator(".any-data-table-row-group-header");
    await expect(headers).toHaveCount(2);
    await expect(headers.first()).toContainText("Admiral");
    await expect(headers.nth(1)).toContainText("Engineer");
    const header = await headers.first().boundingBox();
    const firstCard = await rows(page).first().boundingBox();
    expect(firstCard.y).toBeGreaterThan(header.y);
  });

  test("edits a row in its card: editors take the whole line", async ({ page }) => {
    await setup(
      page,
      `table.editMode = "row";
       table.columns = [
         { field: "name", header: "Name", editor: "text" },
         { field: "role", header: "Role", editor: "text" },
         { rowEditor: true },
       ];`
    );
    const editButton = rows(page).nth(1).getByRole("button", { name: "Edit Grace" });
    const editBox = await editButton.boundingBox();
    expect(editBox.width).toBeGreaterThanOrEqual(43);
    // the row editor ends the card's first line
    const rowBox = await rows(page).nth(1).boundingBox();
    expect(rowBox.x + rowBox.width - (editBox.x + editBox.width)).toBeLessThan(24);

    await editButton.tap();
    const editing = table(page).locator(".any-data-table-row-editing");
    await expect(editing).toHaveCount(1);
    const input = editing.locator(".any-data-table-editor > any-input-text input").first();
    await expect(input).toBeFocused();
    const inputBox = await input.boundingBox();
    expect(inputBox.width).toBeGreaterThan(rowBox.width * 0.75);
    await input.fill("Grace Hopper");
    await editing.getByRole("button", { name: "Save Grace" }).tap();
    await expect(editing).toHaveCount(0);
    expect(await card(page, 1)).toEqual([
      ["Name", "Grace Hopper"],
      ["Role", "Admiral"],
    ]);
    expect(await events(page)).toContain("editComplete");
  });

  test("keyboard: a focused card selects with Enter and moves with the arrows", async ({ page }) => {
    await setup(page, `table.selectionMode = "single";`);
    await rows(page).nth(0).focus();
    await page.keyboard.press("ArrowDown");
    await expect(rows(page).nth(1)).toBeFocused();
    await page.keyboard.press("Enter");
    expect(await selection(page)).toEqual(["Grace"]);
  });

  test("virtual scrolling keeps every card whole and reaches the last row", async ({ page }) => {
    await setup(
      page,
      `table.value = Array.from({ length: 300 }, (_, index) => ({
         name: "Person " + (index + 1),
         role: index % 2 ? "Engineer" : "A rather long role name that must stay on one line",
         age: 20 + (index % 50),
       }));
       table.virtualScroll = true;
       table.scrollable = true;
       table.scrollViewportHeight = "24rem";`
    );
    await expect(table(page)).toHaveClass(/any-data-table-stack/);
    // a card is measured as a card: nothing inside it is cut off
    const clipped = () =>
      rows(page).evaluateAll((elements) =>
        elements.filter((row) => row.scrollHeight > row.clientHeight + 1).length
      );
    await expect.poll(clipped).toBe(0);
    const heights = await rows(page).evaluateAll((elements) =>
      elements.map((row) => Math.round(row.getBoundingClientRect().height))
    );
    expect(new Set(heights).size).toBe(1);

    const container = table(page).locator(".any-data-table-container");
    await container.evaluate((element) => (element.scrollTop = element.scrollHeight));
    await expect(rows(page).last()).toContainText("Person 300");
    await expect.poll(clipped).toBe(0);
    // the last card sits whole in the scroll area, right above the summary card
    const last = await rows(page).last().boundingBox();
    const box = await container.boundingBox();
    const summary = await table(page).locator(".any-data-table-foot > tr").boundingBox();
    expect(last.y).toBeGreaterThanOrEqual(box.y);
    expect(last.y + last.height).toBeLessThanOrEqual(box.y + box.height);
    expect(Math.abs(summary.y - (last.y + last.height) - 12)).toBeLessThan(2);
  });

  test("the paginator below the cards is the compact mobile one", async ({ page }) => {
    await setup(page, `table.paginator = true; table.rows = 2;`);
    const paginator = table(page).locator("any-paginator");
    await expect(paginator).toHaveAttribute("data-any-device-mode", "mobile");
    await expect(paginator.locator(".any-paginator-status")).toHaveText("Page 1 of 2");
    await expect(rows(page)).toHaveCount(2);
    await paginator.locator(".any-paginator-next").tap();
    await expect(rows(page)).toHaveCount(1);
    await expect(rows(page).first()).toContainText("Linus");
    expect(await events(page)).toContain("pageChange");
  });

  test("scroll layout keeps the table and pins the first column", async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await setup(
      page,
      `table.selectionMode = "multiple";
       table.rowExpansion = (row) => row.name;
       table.columns = [
         { expander: true },
         { field: "name", header: "Name" },
         { field: "role", header: "Role" },
         { field: "team", header: "Team" },
         { field: "city", header: "City" },
         { field: "age", header: "Age" },
       ];`,
      'mobile-layout="scroll"'
    );
    await expect(table(page)).toHaveClass(/any-data-table-mobile-scroll/);
    await expect(table(page)).not.toHaveClass(/any-data-table-stack/);
    await expect(table(page).locator(".any-data-table-head")).toBeVisible();
    await expect(table(page).locator(".any-data-table-stack-header")).toHaveCount(0);
    expect(await hasHorizontalScroll(page)).toBe(false);

    // the expander before the first data column stays in place and pinned with it
    const cells = rows(page).first().locator(".any-data-table-cell");
    await expect(cells.nth(0)).toHaveClass(/any-data-table-control-cell/);
    await expect(cells.nth(0)).toHaveClass(/any-data-table-frozen/);
    const nameCell = cells.nth(1);
    await expect(nameCell).toHaveText("Ada");
    await expect(nameCell).toHaveClass(/any-data-table-frozen/);
    await expect(cells.nth(2)).not.toHaveClass(/any-data-table-frozen/);
    const before = await nameCell.boundingBox();
    const container = table(page).locator(".any-data-table-container");
    const scrolled = await container.evaluate((element) => {
      element.scrollLeft = 400;
      return element.scrollLeft;
    });
    expect(scrolled).toBeGreaterThan(0);
    await expect.poll(async () => (await nameCell.boundingBox()).x).toBeCloseTo(before.x, 0);
    // the role column scrolled away under it
    const role = await cells.nth(2).boundingBox();
    expect(role.x).toBeLessThan(before.x + before.width);
  });

  test("an explicitly frozen column wins over the pinned first column", async ({ page }) => {
    await setup(
      page,
      `table.columns = [
         { field: "name", header: "Name" },
         { field: "role", header: "Role", frozen: true },
         { field: "age", header: "Age" },
       ];`,
      'mobile-layout="scroll"'
    );
    // a frozen column moves to the start; only it is pinned
    const cells = rows(page).first().locator(".any-data-table-cell");
    await expect(cells.nth(0)).toHaveText("Engineer");
    await expect(cells.nth(0)).toHaveClass(/any-data-table-frozen/);
    await expect(cells.nth(1)).toHaveText("Ada");
    await expect(cells.nth(1)).not.toHaveClass(/any-data-table-frozen/);
  });

  test("switches between desktop and mobile with deviceMode and the layout prop", async ({ page }) => {
    await setup(page);
    await page.evaluate(() => ((document.querySelector("#table") as any).deviceMode = "desktop"));
    await expect(table(page)).toHaveAttribute("data-any-device-mode", "desktop");
    await expect(table(page)).not.toHaveClass(/any-data-table-stack/);
    await expect(table(page).locator(".any-data-table-head")).toBeVisible();
    await expect(table(page).locator(".any-data-table-cell-label")).toHaveCount(0);
    await expect(rows(page).first().locator("td").first()).not.toHaveAttribute("role", /.+/);

    await page.evaluate(() => ((document.querySelector("#table") as any).deviceMode = undefined));
    await expect(table(page)).toHaveAttribute("data-any-device-mode", "mobile");
    await expect(table(page)).toHaveClass(/any-data-table-stack/);

    await page.evaluate(() => ((document.querySelector("#table") as any).mobileLayout = "scroll"));
    await expect(table(page)).toHaveClass(/any-data-table-mobile-scroll/);
    await expect(table(page).locator(".any-data-table-cell-label")).toHaveCount(0);
  });

  test("unstyled drops the card styles but keeps the labels", async ({ page }) => {
    await setup(page, "", "unstyled");
    await expect(table(page)).toHaveClass(/any-unstyled/);
    await expect(table(page).locator(".any-data-table-cell-label").first()).toHaveText("Name");
    const style = await rows(page)
      .first()
      .evaluate((row) => {
        const computed = getComputedStyle(row);
        return { radius: computed.borderTopLeftRadius, border: computed.borderTopWidth, display: computed.display };
      });
    expect(style.radius).toBe("0px");
    expect(style.border).toBe("0px");
    expect(style.display).toBe("table-row");
  });
});
