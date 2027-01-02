import { expect } from "@playwright/test";
import type { Page } from "@playwright/test";
import { test } from "./playwright";
import { SHOWCASE_THEMES, themeLoopTimeout } from "./themes";

// The label and the slots inside the box that all form fields share (#431).

const OPTIONS = [
  { label: "React", value: "react" },
  { label: "Vue", value: "vue" },
];

interface Field {
  tag: string;
  value: any;
  props?: Record<string, any>;
  /** The field opens a panel. */
  panel?: boolean;
  noSlots?: boolean;
}

const FIELDS: Field[] = [
  { tag: "any-input-text", value: "Belgrade" },
  { tag: "any-input-number", value: 42 },
  { tag: "any-input-textarea", value: "Hello", noSlots: true },
  { tag: "any-password", value: "secret" },
  { tag: "any-input-mask", value: "(555) 123-4567", props: { mask: "(999) 999-9999" } },
  { tag: "any-autocomplete", value: "vue", props: { options: OPTIONS } },
  { tag: "any-date-picker", value: "2026-06-10", panel: true },
  { tag: "any-dropdown", value: "react", props: { options: OPTIONS }, panel: true },
  { tag: "any-multiselect", value: ["react"], props: { options: OPTIONS }, panel: true },
];

const setup = async (page: Page, html: string, props: Record<string, any> = {}) => {
  await page.setContent(
    `<!DOCTYPE html><link rel="stylesheet" href="/build/anywhere-ui.css">
     <style>body { padding: 40px } #field { display: block; width: 18rem }</style>
     ${html}<button id="away">Away</button>`,
  );
  await expect(page.locator("#field")).toHaveClass(/hydrated/);
  await page.locator("#field").evaluate((element, values) => Object.assign(element, values), props);
};

const floatHtml = ({ tag }: Field, variant: string, attrs = "", children = "") =>
  `<${tag} id="field" label="City" float-label="${variant}" placeholder="Pick one" ${attrs}>${children}</${tag}>`;

const label = (page: Page) => page.locator("#field .any-field-label");

/** How far the middle of the label is from the middle of its box: 0 while it rests. */
const labelShift = (page: Page) =>
  label(page).evaluate((element) => {
    const text = element.getBoundingClientRect();
    const box = element.closest(".any-field-active")!.getBoundingClientRect();
    return Math.round(text.top + text.height / 2 - (box.top + box.height / 2));
  });

test.describe("form field label", () => {
  test("the label moves and shrinks in one transition, and only fades under reduced motion", async ({ page }) => {
    const transitions = () =>
      page.locator("#field").evaluate((host) => {
        const style = (selector: string) => getComputedStyle(host.shadowRoot!.querySelector(selector)!);
        // the build adds -webkit-transform next to transform
        return [".any-field-label-holder", ".any-field-label"].map((part) => style(part).transitionProperty.replace(", -webkit-transform", ""));
      });
    const scale = () => label(page).evaluate((element) => getComputedStyle(element).transform);

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await setup(page, floatHtml(FIELDS[0], "on"));
    expect(await transitions()).toEqual(["transform", "transform, color, background-size"]);
    await page.locator("#field input").focus();
    await expect.poll(scale).toBe("matrix(0.85, 0, 0, 0.85, 0, 0)");

    await page.emulateMedia({ reducedMotion: "reduce" });
    expect((await transitions())[1]).toBe("color");
  });

  test("floatLabelAnimation and the two properties set the movement", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const motion = () =>
      page.locator("#field").evaluate((host) => {
        const style = (selector: string) => getComputedStyle(host.shadowRoot!.querySelector("any-input-text")!.shadowRoot!.querySelector(selector)!);
        const holder = style(".any-field-label-holder");
        // the build adds -webkit-transform next to transform, so the first of each list counts
        const first = (list: string) => list.split(", ")[0];
        return [first(holder.transitionProperty), first(holder.transitionDuration), first(holder.transitionTimingFunction), style(".any-field-label").animationName];
      });
    // InputNumber hands both the prop and the properties to its InputText
    await setup(page, floatHtml(FIELDS[1], "on", 'style="--anyFieldLabelDuration: 400ms; --anyFieldLabelEasing: linear"'), { value: 4 });
    await expect.poll(motion).toEqual(["transform", "0.4s", "linear", "none"]);
    await page.locator("#field").evaluate((element: any) => (element.floatLabelAnimation = "fade"));
    await expect.poll(motion).toEqual(["none", "0s", "ease", "any-field-label-fade"]);
    await page.locator("#field").evaluate((element: any) => (element.floatLabelAnimation = "none"));
    await expect.poll(motion).toEqual(["none", "0s", "ease", "none"]);
    // reduced motion never slides, and "none" stays without the fade
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect.poll(motion).toEqual(["none", "0s", "ease", "none"]);
    await page.locator("#field").evaluate((element: any) => (element.floatLabelAnimation = "slide"));
    await expect.poll(motion).toEqual(["none", "0s", "ease", "any-field-label-fade"]);
  });

  for (const dir of ["ltr", "rtl"]) {
    test(`the label slides from behind the icon to the start of the box (${dir})`, async ({ page }) => {
      await setup(page, `<div dir="${dir}">${floatHtml(FIELDS[0], "on", "", '<i slot="fieldStart">i</i>')}</div>`);
      /** The distance of the label from the start of the box. */
      const inset = () =>
        label(page).evaluate((element, rtl) => {
          const text = element.getBoundingClientRect();
          const box = element.closest(".any-field-active")!.getBoundingClientRect();
          return Math.round(rtl ? box.right - text.right : text.left - box.left);
        }, dir === "rtl");
      expect(await inset()).toBeGreaterThan(30);
      await page.locator("#field input").focus();
      await expect.poll(inset).toBeLessThan(12);
    });
  }

  for (const field of FIELDS) {
    test(`${field.tag}: an error tints the floated label`, async ({ page }) => {
      await setup(page, floatHtml(field, "over"), { ...field.props, value: field.value });
      await expect(page.locator("#field .any-field-float.any-field-filled")).toBeVisible();
      const color = () => label(page).evaluate((element) => getComputedStyle(element).color);
      const filled = await color();
      await page.locator("#field").evaluate((element: any) => (element.invalid = true));
      await expect.poll(color).not.toBe(filled);
    });
  }

  for (const field of FIELDS) {
    for (const variant of ["over", "on", "in"]) {
      test(`${field.tag}: the "${variant}" label rests in the empty field and leaves for a value`, async ({ page }) => {
        await setup(page, floatHtml(field, variant), field.props);
        await expect(label(page)).toBeVisible();
        const rest = field.tag === "any-input-textarea" ? await labelShift(page) : 0;
        await expect.poll(async () => Math.abs((await labelShift(page)) - rest)).toBeLessThanOrEqual(1);

        await page.locator("#field").evaluate((element: any, value) => (element.value = value), field.value);
        await expect.poll(() => labelShift(page)).toBeLessThan(rest - 4);

        await page.locator("#field").evaluate((element: any, value) => (element.value = Array.isArray(value) ? [] : null), field.value);
        await expect.poll(async () => Math.abs((await labelShift(page)) - rest)).toBeLessThanOrEqual(1);
      });
    }

    test(`${field.tag}: the label leaves on focus and comes back after it`, async ({ page }) => {
      await setup(page, floatHtml(field, "on"), field.props);
      await expect(label(page)).toBeVisible();
      const rest = await labelShift(page);
      await page.keyboard.press("Tab");
      await expect.poll(() => labelShift(page)).toBeLessThan(rest - 4);
      await page.keyboard.press("Escape");
      await page.locator("#away").focus();
      await expect.poll(() => labelShift(page)).toBe(rest);
    });

    test(`${field.tag}: a click on the label above focuses the field and opens nothing`, async ({ page }) => {
      await setup(page, `<${field.tag} id="field" label="City"></${field.tag}>`, field.props);
      await page.locator("#field label").first().click();
      await expect(page.locator("#field")).toBeFocused();
      if (field.panel) {
        expect(await page.locator("#field").evaluate((element: any) => !!element.visible)).toBe(false);
      }
    });

    test(`${field.tag}: the label names the control`, async ({ page }) => {
      const textbox = page.locator("#field").getByRole(/dropdown|multiselect|autocomplete/.test(field.tag) ? "combobox" : "textbox", { name: "City" });
      const named = field.tag === "any-date-picker" ? page.locator("#field").getByLabel("City") : field.tag === "any-input-number" ? page.locator("#field").getByLabel("City") : textbox;
      for (const float of ["false", "on"]) {
        await setup(page, floatHtml(field, float), field.props);
        await expect(named.first()).toBeVisible();
      }
    });
  }

  test("the placeholder shows only while the label is out of its way", async ({ page }) => {
    await setup(page, floatHtml(FIELDS[0], "over"));
    const color = () => page.locator("#field input").evaluate((input) => getComputedStyle(input, "::placeholder").color);
    await expect.poll(color).toBe("rgba(0, 0, 0, 0)");
    await page.locator("#field input").focus();
    await expect.poll(color).not.toBe("rgba(0, 0, 0, 0)");
  });

  test("a long label ends with an ellipsis inside the box", async ({ page }) => {
    await setup(page, floatHtml(FIELDS[7], "over"), { options: OPTIONS, label: "A label that is much longer than the field it belongs to" });
    await expect(label(page)).toHaveText(/much longer/);
    const sizes = await label(page).evaluate((element) => ({
      right: element.getBoundingClientRect().right,
      box: element.closest(".any-field-active")!.getBoundingClientRect().right,
      cut: element.scrollWidth > element.clientWidth,
    }));
    expect(sizes.cut).toBe(true);
    expect(sizes.right).toBeLessThan(sizes.box);
  });
});

test.describe("form field slots", () => {
  const ICON = '<i slot="fieldStart" id="icon">i</i>';
  const BUTTON = '<button slot="fieldEnd" id="action" type="button">x</button>';

  for (const field of FIELDS.filter((entry) => !entry.noSlots)) {
    test(`${field.tag}: the icon and the button lie in the box, beside the text`, async ({ page }) => {
      await setup(page, `<${field.tag} id="field">${ICON}${BUTTON}</${field.tag}>`, { ...field.props, value: field.value });
      await expect(page.locator("#icon")).toBeVisible();
      await expect(page.locator("#action")).toBeVisible();
      const control = page.locator("#field .any-field-control").first();
      const layout = await page.evaluate(() => {
        const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
        const [host, icon, action] = [rect("#field"), rect("#icon"), rect("#action")];
        return { host: [host.left, host.right], icon: [icon.left, icon.right], action: [action.left, action.right] };
      });
      const text = await control.evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return [rect.left + parseFloat(getComputedStyle(element).paddingLeft), rect.right];
      });
      expect(layout.icon[0]).toBeGreaterThan(layout.host[0]);
      expect(layout.icon[1]).toBeLessThanOrEqual(text[0]);
      expect(layout.action[1]).toBeLessThan(layout.host[1]);
      expect(layout.action[0]).toBeGreaterThan(text[0]);
    });

    test(`${field.tag}: a click on the icon reaches the field, one on the button only the button`, async ({ page }) => {
      await setup(page, `<${field.tag} id="field">${ICON}${BUTTON}</${field.tag}>`, field.props);
      await page.evaluate(() => document.getElementById("action")!.addEventListener("click", () => ((window as any).clicks = ((window as any).clicks ?? 0) + 1)));
      await page.locator("#action").click();
      expect(await page.evaluate(() => (window as any).clicks)).toBe(1);
      if (field.panel) expect(await page.locator("#field").evaluate((element: any) => !!element.visible)).toBe(false);

      const icon = (await page.locator("#icon").boundingBox())!;
      await page.mouse.click(icon.x + icon.width / 2, icon.y + icon.height / 2);
      await expect(page.locator("#field")).toBeFocused();
      if (field.panel) await expect.poll(() => page.locator("#field").evaluate((element: any) => !!element.visible)).toBe(true);
    });
  }

  test("a slot filled and emptied later takes and returns its room", async ({ page }) => {
    await setup(page, '<any-input-text id="field"></any-input-text>');
    const padding = () => page.locator("#field input").evaluate((input) => parseFloat(getComputedStyle(input).paddingLeft));
    const before = await padding();
    await page.evaluate(() => document.getElementById("field")!.insertAdjacentHTML("beforeend", '<i slot="fieldStart" id="icon">i</i>'));
    await expect.poll(padding).toBe(40);
    await page.evaluate(() => document.getElementById("icon")!.remove());
    await expect.poll(padding).toBe(before);
  });

  test("the page sets the room of a slot", async ({ page }) => {
    await setup(page, `<any-input-number id="field" style="--anyFieldStartWidth: 64px">${ICON}</any-input-number>`);
    await expect.poll(() => page.locator("#field input").evaluate((input) => getComputedStyle(input).paddingLeft)).toBe("64px");
  });

  test("right to left, the start icon is on the right", async ({ page }) => {
    await setup(page, `<div dir="rtl"><any-dropdown id="field">${ICON}${BUTTON}</any-dropdown></div>`, { options: OPTIONS, value: "react" });
    const [icon, action] = [(await page.locator("#icon").boundingBox())!, (await page.locator("#action").boundingBox())!];
    expect(icon.x).toBeGreaterThan(action.x);
  });
});

test.describe("form field unstyled and themes", () => {
  for (const field of FIELDS) {
    test(`${field.tag}: unstyled leaves the label in the flow`, async ({ page }) => {
      await setup(page, floatHtml(field, "over", "unstyled"), field.props);
      await expect(label(page)).toBeVisible();
      expect(await page.locator("#field .any-field-label-holder").evaluate((element) => getComputedStyle(element).position)).toBe("static");
    });
  }

  test("the label reads on the field in every theme", async ({ page }) => {
    test.setTimeout(themeLoopTimeout(60_000));
    await page.goto("/input-text");
    for (const theme of SHOWCASE_THEMES) {
      await page.evaluate((name) => {
        if (name) localStorage.setItem("anywhereTheme", name);
        else localStorage.removeItem("anywhereTheme");
      }, theme);
      await page.reload({ waitUntil: "networkidle" });
      const field = page.locator('form-field-demo any-input-text[data-variant="in"]');
      await expect(field).toHaveClass(/hydrated/);
      const measure = () => field.evaluate((host) => {
        const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })!;
        const luminance = (color: string, over: string) => {
          canvas.fillStyle = over;
          canvas.fillRect(0, 0, 1, 1);
          canvas.fillStyle = color;
          canvas.fillRect(0, 0, 1, 1);
          const [r, g, b] = Array.from(canvas.getImageData(0, 0, 1, 1).data).map((value) => {
            const c = value / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
          });
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const background = getComputedStyle(host.shadowRoot!.querySelector("input")!).backgroundColor;
        const color = getComputedStyle(host.shadowRoot!.querySelector(".any-field-label")!).color;
        const [light, dark] = [luminance(color, background), luminance(background, background)].sort((a, b) => b - a);
        return (light + 0.05) / (dark + 0.05);
      });
      // the color fades, so a state is measured once it settled
      const settled = () =>
        field.evaluate((host) => Promise.all(host.shadowRoot!.getAnimations().map((animation) => animation.finished.catch(() => null))).then(() => undefined));
      const name = theme || "default";
      expect(await measure(), `${name} resting label`).toBeGreaterThanOrEqual(4.5);
      await field.locator("input").focus();
      await settled();
      expect(await measure(), `${name} focused label`).toBeGreaterThanOrEqual(4.5);
      await field.evaluate((element: any) => (element.invalid = true));
      await expect(field.locator("input")).toHaveClass(/any-invalid/);
      await settled();
      expect(await measure(), `${name} invalid label`).toBeGreaterThanOrEqual(4.5);
    }
  });
});
