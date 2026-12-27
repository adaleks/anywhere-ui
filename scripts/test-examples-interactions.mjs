// Tests every example chapter against the vanilla chapter. Run after
// build.examples.site.
//
// For each framework and component:
// - the component renders, hydrates and has a layout box, and the option
//   controls are present;
// - the State inspector reports no prop the binding passed differently from
//   what the element holds, and no binding anomaly was logged;
// - `unstyled` reaches the component;
// - the section's scenario (open, select, close, click, type …) produces the
//   same state and the same events as in the vanilla chapter.
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { SECTIONS } from "../packages/examples/shared/sections.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../packages/examples/dist-examples");
// Each entry is a chapter path; Angular runs twice: the standalone setup
// (provideAnywhereUI) and an NgModule app (AnywhereUiModule.forRoot()).
const frameworks = ["vanilla", "react", "react/?native", "vue", "angular", "angular/?ngmodule", "svelte"];
const failures = [];
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
};

if (!existsSync(root)) {
  console.error(`[examples] ${root} does not exist, run "npm run build.examples.site" first`);
  process.exit(1);
}

const server = createServer((request, response) => {
  const url = decodeURIComponent((request.url ?? "/").split("?")[0]);
  const file = !url || url.endsWith("/") ? join(root, url, "index.html") : join(root, url);
  if (!existsSync(file) || statSync(file).isDirectory()) {
    response.statusCode = 404;
    response.end("not found");
    return;
  }
  response.setHeader("Content-Type", types[extname(file)] ?? "application/octet-stream");
  createReadStream(file).pipe(response);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
const pageErrors = [];
let currentView = "";
page.on("pageerror", (error) => pageErrors.push(`${currentView}: ${error.message}`));

const fail = (message) => failures.push(message);
const settle = (ms = 250) => page.waitForTimeout(ms);
const preview = (selector) => page.locator(`.pg-preview ${selector}`).first();
const prop = (tag, key) =>
  page.evaluate(([t, k]) => {
    const element = document.querySelector(`.pg-preview ${t}`) ?? document.querySelector(t);
    return JSON.stringify(element?.[k] ?? null);
  }, [tag, key]);
const stateLine = () => page.locator(".state-line").innerText().catch(() => "");
const loggedEvents = () =>
  page.evaluate(() =>
    [...new Set([...document.querySelectorAll(".event-row .event-name")].map((name) => name.textContent.trim()))].sort()
  );
const clearLog = () =>
  page.evaluate(() =>
    [...document.querySelectorAll(".debug .pg-text-button")].find((button) => button.textContent === "clear")?.click()
  );
// An outside click lands on the canvas padding, away from the preview: a
// fixed page coordinate can hit a sidebar link where fonts differ (Linux CI)
// and navigate away.
const outside = () => page.locator(".pg-canvas").click({ position: { x: 6, y: 6 } });
// Form controls render a hidden input in the light DOM for native forms.
const field = (tag, element = "input") => preview(`${tag} ${element}:not([type="hidden"])`);

/**
 * Scenarios return a signature: the observable state after each step and the
 * events the component emitted. Every chapter must match the vanilla chapter.
 */
const scenarios = {
  async dropdown() {
    const steps = [];
    await preview("any-dropdown .any-dropdown").click();
    await settle();
    steps.push(await prop("any-dropdown", "visible"));
    await preview("any-dropdown .any-listbox-item:nth-child(2)").click();
    await settle();
    steps.push(await prop("any-dropdown", "value"), await prop("any-dropdown", "visible"));
    await preview("any-dropdown .any-dropdown").click();
    await settle();
    steps.push(await prop("any-dropdown", "visible"));
    await outside();
    await settle();
    steps.push(await prop("any-dropdown", "visible"), await stateLine());
    return steps;
  },
  async multiselect() {
    const steps = [];
    await preview("any-multiselect .any-multiselect").click();
    await settle();
    steps.push(await prop("any-multiselect", "visible"));
    await preview("any-multiselect .any-listbox-item:nth-child(2)").click();
    await settle();
    steps.push(await prop("any-multiselect", "value"), await prop("any-multiselect", "visible"));
    await outside();
    await settle();
    steps.push(await prop("any-multiselect", "visible"), await stateLine());
    return steps;
  },
  async listbox() {
    await preview("any-listbox .any-listbox-item:nth-child(3)").click();
    await settle();
    return [await prop("any-listbox", "value"), await stateLine()];
  },
  async "date-picker"() {
    const steps = [];
    await field("any-date-picker").click();
    await settle(400);
    steps.push(await prop("any-date-picker", "visible"));
    await preview("any-date-picker td button:text-is('15')").click();
    await settle(400);
    // The picked date stays in the component and in the field after the
    // panel closes (React and Svelte re-render on visibleChange).
    steps.push(
      await prop("any-date-picker", "value"),
      await prop("any-date-picker", "visible"),
      await field("any-date-picker").inputValue(),
      await stateLine()
    );
    return steps;
  },
  async autocomplete() {
    await field("any-autocomplete").fill("Vu");
    await settle(400);
    const open = await page.locator(".pg-preview any-autocomplete [role='option']").count();
    await field("any-autocomplete").press("Enter");
    await settle();
    return [open > 0, await prop("any-autocomplete", "value"), await stateLine()];
  },
  async "input-text"() {
    await field("any-input-text").fill("Smoke test");
    await settle();
    return [await prop("any-input-text", "value"), await stateLine()];
  },
  async "input-textarea"() {
    await field("any-input-textarea", "textarea").fill("Smoke test");
    await settle();
    return [await prop("any-input-textarea", "value"), await stateLine()];
  },
  async password() {
    await field("any-password").fill("Abc12345");
    await settle(400);
    // the strength panel opened while the field has the focus
    const strength = await page.locator(".pg-preview any-password [part~='info']").first().textContent();
    return [await prop("any-password", "value"), strength, await stateLine()];
  },
  async "input-number"() {
    await field("any-input-number").fill("42");
    await field("any-input-number").blur();
    await settle();
    return [await prop("any-input-number", "value"), await stateLine()];
  },
  async "input-switch"() {
    await preview("any-input-switch").click();
    await settle();
    return [await prop("any-input-switch", "checked"), await stateLine()];
  },
  async checkbox() {
    await preview("any-checkbox").click();
    await settle();
    return [await prop("any-checkbox", "checked"), await stateLine()];
  },
  async "toggle-button"() {
    await preview("any-toggle-button").click();
    await settle();
    return [await prop("any-toggle-button", "checked"), await stateLine()];
  },
  async "select-button"() {
    await page.locator(".pg-preview any-select-button .any-selectbutton-button").nth(1).click();
    await settle();
    return [await prop("any-select-button", "value"), await stateLine()];
  },
  async "radio-button"() {
    await preview("any-radio-button:nth-child(2)").click();
    await settle();
    return [await prop("any-radio-group", "value"), await stateLine()];
  },
  async slider() {
    const box = await preview("any-slider").boundingBox();
    await page.mouse.click(box.x + box.width * 0.75, box.y + box.height / 2);
    await settle();
    return [(await prop("any-slider", "value")) !== "null", (await stateLine()).length > 0];
  },
  async button() {
    await preview("any-button").click();
    await settle();
    return [];
  },
  async "ripple-effect"() {
    await preview(".ripple-host").click();
    await settle();
    return [];
  },
  async dialog() {
    await preview("any-button").click();
    await settle(400);
    const opened = await prop("any-dialog", "visible");
    await page.keyboard.press("Escape");
    await settle(400);
    return [opened, await prop("any-dialog", "visible")];
  },
  async drawer() {
    await preview("any-button").click();
    await settle(400);
    const opened = await prop("any-drawer", "visible");
    await page.keyboard.press("Escape");
    await settle(400);
    return [opened, await prop("any-drawer", "visible")];
  },
  async "confirm-dialog"() {
    await preview("any-button").click();
    await settle(400);
    const opened = await prop("any-confirm-dialog", "visible");
    await page.keyboard.press("Escape");
    await settle(400);
    return [opened, await prop("any-confirm-dialog", "visible")];
  },
  async "tab-view"() {
    await preview("any-tab-view [role='tab']:nth-child(3), any-tab-view .any-tabview-nav li:nth-child(3) a").click();
    await settle();
    return [await prop("any-tab-view", "activeIndex")];
  },
  async paginator() {
    await page.locator(".pg-preview any-paginator button", { hasText: "2" }).first().click();
    await settle();
    return [await prop("any-paginator", "page")];
  },
  async toast() {
    await preview("any-button").click();
    await settle(400);
    return [await page.evaluate(() => !!document.querySelector("any-toast")?.shadowRoot?.querySelector(".any-toast-message, [role='alert'], [role='status']"))];
  },
  async "virtual-scroller"() {
    await page
      .waitForFunction(() => document.querySelector(".pg-preview any-virtual-scroller")?.innerText.includes("Item 1"), null, { timeout: 4_000 })
      .catch(() => undefined);
    return [(await preview("any-virtual-scroller").innerText()).includes("Item 1")];
  },
};

const signatures = new Map();

/**
 * Angular forms (`/angular/?forms`, zoneless): the same controls bound with
 * ngModel, a reactive FormControl and Signal Forms [formField]. Typing must
 * reach the model, setting the model from code must reach the element, and a
 * disabled FormControl must disable the element.
 */
async function angularForms() {
  currentView = "angular/?forms";
  try {
    await page.goto(`http://127.0.0.1:${port}/angular/?forms`, { waitUntil: "load", timeout: 30_000 });
    await page.waitForSelector("#sf-check.hydrated", { timeout: 15_000 });
    await settle(400);
    const input = (id) => page.locator(`#${id} input:not([type="hidden"])`).first();
    const choose = async (id, index) => {
      await page.locator(`#${id} .any-dropdown`).first().click();
      await settle();
      await page.locator(`#${id} .any-listbox-item`).nth(index).click();
      await settle();
    };
    const state = async () => JSON.parse(await page.locator("#state").innerText());
    const elementState = () =>
      page.evaluate(() =>
        Object.fromEntries(
          ["ng-text", "ng-dropdown", "ng-check", "ng-number", "rx-text", "rx-dropdown", "sf-text", "sf-dropdown", "sf-check"].map((id) => {
            const element = document.getElementById(id);
            return [id, id.endsWith("check") ? element.checked : element.value];
          })
        )
      );
    const expectEqual = (label, actual, expected) => {
      if (JSON.stringify(actual) !== JSON.stringify(expected)) {
        fail(`${currentView}: ${label}\n     expected: ${JSON.stringify(expected)}\n     actual  : ${JSON.stringify(actual)}`);
      }
    };

    await input("ng-text").fill("Hello");
    await choose("ng-dropdown", 1);
    await page.locator("#ng-check").click();
    await input("ng-number").fill("42");
    await input("ng-number").blur();
    await input("rx-text").fill("Rx");
    await choose("rx-dropdown", 2);
    await input("sf-text").fill("Sig");
    await choose("sf-dropdown", 0);
    await page.locator("#sf-check").click();
    await settle();
    const { events: _events, ...models } = await state();
    expectEqual("typing did not reach the models", models, {
      ngModel: { text: "Hello", city: "ns", agree: true, amount: 42 },
      reactive: { text: "Rx", city: "ni", disabled: false },
      signalForms: { name: "Sig", city: "bg", agree: true },
    });

    await page.locator("#set-from-code").click();
    await settle();
    expectEqual("models set from code did not reach the elements", await elementState(), {
      "ng-text": "From code",
      "ng-dropdown": "ni",
      "ng-check": true,
      "ng-number": 7,
      "rx-text": "Reactive code",
      "rx-dropdown": "ns",
      "sf-text": "Signal code",
      "sf-dropdown": "bg",
      "sf-check": true,
    });

    await page.locator("#toggle-disabled").click();
    await settle();
    expectEqual("a disabled FormControl did not disable the element", await page.evaluate(() => document.getElementById("rx-text").disabled), true);

    // A (valueChange) template binding fires exactly once per DOM event (an
    // emitting @Output would make Angular call it twice).
    await input("ev-text").pressSequentially("ab");
    await settle();
    const { events } = await state();
    if (!(events.dom > 0) || events.template !== events.dom) {
      fail(`${currentView}: (valueChange) template binding differs from the DOM events: ${JSON.stringify(events)}`);
    }
  } catch (error) {
    fail(`${currentView}: ${error.message.split("\n")[0]}`);
  }
}

try {
  for (const framework of frameworks) {
    for (const section of SECTIONS) {
      const { id, tag } = section;
      currentView = `${framework}#${id}`;
      try {
        const path = framework.includes("/") ? framework : `${framework}/`;
        await page.goto(`http://127.0.0.1:${port}/${path}#${id}`, { waitUntil: "load", timeout: 30_000 });
        await page.waitForSelector(`#${id} ${tag}`, { state: "attached", timeout: 15_000 });
        await page.waitForSelector(`#${id} ${tag}.hydrated`, { timeout: 8_000 }).catch(() => undefined);
        await settle(400);

        const component = page.locator(`#${id} ${tag}`).first();
        // Modal hosts are fixed overlays and the ripple is absolutely
        // positioned ink inside its host: they have no box of their own.
        const boxless = ["dialog", "drawer", "confirm-dialog", "toast", "ripple-effect"].includes(id);
        if (!boxless) {
          const box = await component.boundingBox();
          if (!box || box.width < 2 || box.height < 2) {
            fail(`${currentView}: ${tag} has no layout box`);
            continue;
          }
        }
        if ((await page.locator(`#${id} .control`).count()) === 0) {
          fail(`${currentView}: no option controls rendered`);
        }

        const anomalies = await page.evaluate(() => ({
          mismatches: [...document.querySelectorAll(".pg-state-table tr.mismatch th")].map((row) => row.textContent.replace(/state$/, "")),
          binding: [...document.querySelectorAll(".event-row")]
            .filter((row) => /binding|render error/.test(row.querySelector(".event-name")?.textContent ?? ""))
            .map((row) => row.textContent.replace(/\s+/g, " ").slice(0, 160)),
        }));
        for (const key of anomalies.mismatches) {
          fail(`${currentView}: the element's "${key}" differs from the value the binding passed`);
        }
        for (const message of anomalies.binding) fail(`${currentView}: ${message}`);

        const scenario = scenarios[id];
        if (scenario) {
          await clearLog();
          const steps = await scenario();
          const events = await loggedEvents();
          const signature = JSON.stringify({ steps, events });
          if (framework === "vanilla") {
            signatures.set(id, signature);
            if (["button", "ripple-effect"].includes(id) && events.length === 0) {
              fail(`${currentView}: the click was not logged`);
            }
            if (id === "date-picker" && (steps[1] === "null" || !steps[3])) {
              fail(`${currentView}: the picked date did not stay in the field`);
            }
          } else if (signatures.has(id) && signatures.get(id) !== signature) {
            fail(`${currentView}: differs from vanilla\n     vanilla          : ${signatures.get(id)}\n     ${framework.padEnd(17)}: ${signature}`);
          }
        }

        if (section.options.some((option) => option.key === "unstyled")) {
          await page.keyboard.press("Escape");
          const toggled = await page.evaluate(() => {
            const control = [...document.querySelectorAll(".control")].find((label) => label.querySelector(".pg-control-name")?.textContent === "unstyled");
            const input = control?.querySelector('input[type="checkbox"]');
            if (!input || input.checked) return false;
            input.click();
            return true;
          });
          await settle();
          const unstyled = await component.evaluate((element) =>
            element.classList.contains("any-unstyled") ||
            !!element.querySelector(".any-unstyled") ||
            !!element.shadowRoot?.querySelector(".any-unstyled")
          );
          if (!toggled || !unstyled) fail(`${currentView}: unstyled was not applied to the component`);
        }
      } catch (error) {
        fail(`${currentView}: ${error.message.split("\n")[0]}`);
      }
    }
  }
  await angularForms();
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

for (const message of [...new Set(pageErrors)]) fail(`page error: ${message}`);

if (failures.length) {
  console.error(`[examples] ${failures.length} failure(s):`);
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}

console.log(
  `[examples] ${frameworks.length * SECTIONS.length} component views passed, ${signatures.size} scenarios match vanilla in every framework, Angular ngModel / reactive forms / Signal Forms work`
);
