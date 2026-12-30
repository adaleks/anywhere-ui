import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "../../../utils/test/playwright";

const avatars = (count: number, attrs = 'size="large" shape="circle"') =>
  Array.from({ length: count }, (_, index) => `<any-avatar label="A${index}" aria-label="Person ${index}" ${attrs}></any-avatar>`).join("");

const setup = async (page: Page, html: string) => {
  await page.setContent(`<link rel="stylesheet" href="/build/anywhere-ui.css"><div style="padding: 1rem">${html}</div>`);
  await expect(page.locator("any-avatar-group").first()).toHaveClass(/hydrated/);
  await expect(page.locator("any-avatar").first()).toHaveClass(/hydrated/);
};

/** The left edges, widths and displays of the group's avatars, then of its "+N" avatar. */
const layout = (page: Page, selector = "any-avatar-group") =>
  page.locator(selector).evaluate((group) => {
    const box = (element: Element) => {
      const rect = element.getBoundingClientRect();
      return { left: Math.round(rect.left), width: Math.round(rect.width), display: getComputedStyle(element).display };
    };
    const overflow = group.shadowRoot!.querySelector('[part~="overflow"]');
    return { avatars: [...group.querySelectorAll("any-avatar")].map(box), overflow: overflow ? box(overflow) : null };
  });

test.describe("any-avatar-group", () => {
  test("overlaps its avatars by 30% of their size, with a ring in the background color", async ({ page }) => {
    await setup(page, `<any-avatar-group aria-label="Project members">${avatars(4)}</any-avatar-group>`);
    const { avatars: boxes, overflow } = await layout(page);
    expect(overflow).toBeNull();
    for (let index = 1; index < boxes.length; index++) {
      // whole pixels: within a pixel of 70% of the avatar's width
      expect(Math.abs(boxes[index].left - boxes[index - 1].left - boxes[index].width * 0.7)).toBeLessThanOrEqual(1);
    }
    const ring = await page
      .locator("any-avatar")
      .nth(1)
      .evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!).boxShadow);
    expect(ring).toMatch(/0px 0px 0px 2px$/);
    await expect(page.getByRole("group", { name: "Project members" })).toBeVisible();
    await expect(page.getByRole("img")).toHaveCount(4);
  });

  test("max shows that many and a +N avatar of the first one's size and shape counts the rest", async ({ page }) => {
    await setup(page, `<any-avatar-group max="2" aria-label="Project members">${avatars(5)}</any-avatar-group>`);
    await expect(page.locator('any-avatar-group [part~="overflow"]')).toHaveClass(/hydrated/);
    const { avatars: boxes, overflow } = await layout(page);
    expect(boxes.map((box) => box.display)).toEqual(["flex", "flex", "none", "none", "none"]);
    expect(overflow.width).toBe(boxes[0].width);
    expect(Math.abs(overflow.left - boxes[1].left - overflow.width * 0.7)).toBeLessThanOrEqual(1);
    await expect(page.locator('any-avatar-group [part~="overflow"] [part~="label"]')).toHaveText("+3");
    await expect(page.locator('any-avatar-group [part~="overflow"] [part~="root"]')).toHaveCSS("border-radius", "50%");
    // the hidden avatars leave the accessibility tree; the +N avatar is named
    await expect(page.getByRole("img")).toHaveCount(3);
    await expect(page.getByRole("img", { name: "3 more" })).toBeVisible();

    // more room: every avatar shows again
    await page.locator("any-avatar-group").evaluate((group: any) => (group.max = null));
    await expect(page.locator('any-avatar-group [part~="overflow"]')).toHaveCount(0);
    expect((await layout(page)).avatars.every((box) => box.display === "flex")).toBe(true);
  });

  test("follows avatars added and removed later", async ({ page }) => {
    await setup(page, `<any-avatar-group max="3">${avatars(3)}</any-avatar-group>`);
    await expect(page.locator('any-avatar-group [part~="overflow"]')).toHaveCount(0);
    await page.locator("any-avatar-group").evaluate((group) => {
      for (const label of ["X", "Y"]) {
        const avatar = document.createElement("any-avatar") as any;
        avatar.label = label;
        group.append(avatar);
      }
    });
    await expect(page.locator('any-avatar-group [part~="overflow"] [part~="label"]')).toHaveText("+2");
    await page.locator("any-avatar-group").evaluate((group) => group.lastElementChild!.remove());
    await expect(page.locator('any-avatar-group [part~="overflow"] [part~="label"]')).toHaveText("+1");
  });

  test("an empty group takes no room and the keyboard passes the group by", async ({ page }) => {
    await page.setContent(
      `<link rel="stylesheet" href="/build/anywhere-ui.css">
       <button id="before">Before</button><any-avatar-group id="empty" max="2"></any-avatar-group>
       <any-avatar-group id="full" max="1">${avatars(3)}</any-avatar-group><button id="after">After</button>`
    );
    await expect(page.locator("#full any-avatar").first()).toHaveClass(/hydrated/);
    expect(await page.locator("#empty").evaluate((group) => Math.round(group.getBoundingClientRect().width))).toBe(0);
    await page.locator("#before").focus();
    await page.keyboard.press("Tab");
    await expect(page.locator("#after")).toBeFocused();
  });

  test("unstyled puts the avatars next to each other without a ring", async ({ page }) => {
    await setup(page, `<any-avatar-group max="2" unstyled>${avatars(3, "")}</any-avatar-group>`);
    await expect(page.locator('any-avatar-group [part~="overflow"]')).toHaveClass(/hydrated/);
    const { avatars: boxes, overflow } = await layout(page);
    expect(boxes[1].left - boxes[0].left).toBe(boxes[0].width);
    expect(overflow.left - boxes[1].left).toBe(boxes[1].width);
    const shadow = await page
      .locator('any-avatar-group [part~="overflow"]')
      .evaluate((host) => getComputedStyle(host.shadowRoot!.querySelector('[part~="root"]')!).boxShadow);
    expect(shadow).toBe("none");
  });
});
