import { expect } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const nodes = [
  { key: "src", label: "src", children: [{ key: "app", label: "app" }] },
  { key: "readme", label: "README.md", leaf: true },
];

test("any-tree expands and selects nodes", async ({ page }) => {
  await page.setContent("<any-tree></any-tree>");
  await page.evaluate((value) => {
    const tree = document.querySelector("any-tree") as any;
    tree.nodes = value;
    tree.selectionMode = "single";
  }, nodes);
  await expect(page.locator("any-tree")).toHaveClass(/hydrated/);

  const tree = page.locator("any-tree");
  await tree.locator(".any-tree-toggle").first().click();
  await expect(tree.locator(".any-tree-node")).toHaveCount(3);
  await tree.locator(".any-tree-label").last().click();
  await expect(tree.locator(".any-tree-node-selected")).toHaveCount(1);
});
