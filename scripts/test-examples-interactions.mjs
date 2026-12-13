// Smoke-tests every example chapter: each component must be visible, expose
// controls and respond to its primary interaction. Run after build.examples.
import { createServer } from "node:http";
import { createReadStream, existsSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { SECTIONS } from "../packages/examples/shared/sections.js";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = join(here, "..");
const root = join(repoRoot, "packages/examples/dist-examples");
const frameworks = ["vanilla", "react", "vue", "angular", "svelte"];
const shellIds = ["dialog", "drawer", "tooltip", "popover", "menu", "menubar", "breadcrumb", "contextmenu", "toast", "paginator", "data-table", "date-picker", "tree"];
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
  console.error(
    `[examples-smoke] ${root} does not exist, run "npm run build.examples.site" first`
  );
  process.exit(1);
}

const server = createServer((request, response) => {
  let url = decodeURIComponent((request.url ?? "/").split("?")[0]);
  const file =
    !url || url.endsWith("/") ? join(root, url, "index.html") : join(root, url);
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
page.on("pageerror", (error) =>
  pageErrors.push(`${currentView}: ${error.message}`)
);

const fail = (message) => failures.push(message);

const state = async (id) => {
  const line = page.locator(`#${id} .state-line`);
  return (await line.count()) ? line.innerText() : "";
};

const expectStateChange = async (framework, id, action) => {
  const before = await state(id);
  await action();
  await page.waitForTimeout(200);
  const after = await state(id);
  if (before === after) {
    fail(`${framework}/#${id}: state did not change (${before})`);
  }
};

const interactions = {
  async "input-switch"(framework, id) {
    await expectStateChange(framework, id, () =>
      page.locator(`#${id} any-input-switch`).click()
    );
  },
  async checkbox(framework, id) {
    await expectStateChange(framework, id, () =>
      page.locator(`#${id} any-checkbox`).click()
    );
  },
  async "input-text"(framework, id) {
    await expectStateChange(framework, id, () =>
      page.locator(`#${id} input`).first().fill("Smoke test")
    );
  },
  async "input-textarea"(framework, id) {
    await expectStateChange(framework, id, () =>
      page.locator(`#${id} textarea`).first().fill("Smoke test")
    );
  },
  async "input-number"(framework, id) {
    await expectStateChange(framework, id, () =>
      page.locator(`#${id} input`).first().fill("42")
    );
  },
  async button(framework, id) {
    await page.locator(`#${id} any-button`).click();
    await page.waitForTimeout(150);
    const log = await page.locator(`#${id} .debug`).innerText();
    if (!log.includes("aOnClick") && !log.includes("valueChange")) {
      fail(`${framework}/#${id}: button click was not logged`);
    }
  },
  async "virtual-scroller"(framework, id) {
    await page
      .waitForFunction(
        (selector) =>
          document.querySelector(selector)?.innerText.includes("Item 1"),
        `#${id} any-virtual-scroller`,
        { timeout: 4_000 }
      )
      .catch(() => undefined);
    const text = await page.locator(`#${id} any-virtual-scroller`).innerText();
    if (!text.includes("Item 1")) {
      fail(`${framework}/#${id}: virtual scroller has no items`);
    }
  },
  async menu(framework, id) {
    const list = page.locator(`#${id} any-menu`);
    const before = await list.evaluate((element) => {
      const listElement = element.shadowRoot?.querySelector(".any-menu-list");
      return listElement ? getComputedStyle(listElement).backgroundColor : "";
    });
    const toggled = await page.evaluate((sectionId) => {
      const control = [...document.querySelectorAll(`#${sectionId} .control`)].find((label) =>
        label.textContent?.toLowerCase().includes("unstyled")
      );
      const input = control?.querySelector('input[type="checkbox"]');
      if (!input) return false;
      input.click();
      return true;
    }, id);
    await page.waitForTimeout(250);
    const after = await list.evaluate((element) => {
      const listElement = element.shadowRoot?.querySelector(".any-menu-list");
      return listElement ? getComputedStyle(listElement).backgroundColor : "";
    });
    if (!toggled || before === after) {
      fail(`${framework}/#${id}: unstyled did not change the menu styles`);
    }
  },  async badge(framework, id) {
    const selector = `#${id} any-badge`;
    await page
      .waitForFunction(
        (query) => {
          const element = document.querySelector(query);
          const text =
            element?.shadowRoot?.textContent || element?.textContent || "";
          return (
            element?.classList.contains("hydrated") && text.trim().length > 0
          );
        },
        selector,
        { timeout: 4_000 }
      )
      .catch(() => undefined);
    const text = await page
      .locator(selector)
      .evaluate((element) => element.shadowRoot?.textContent || element.textContent);
    if (!text.trim()) {
      fail(`${framework}/#${id}: badge is empty`);
    }
  },
  async "ripple-effect"(framework, id) {
    await page.locator(`#${id} .ripple-host`).click();
    await page.waitForTimeout(150);
    const log = await page.locator(`#${id} .debug`).innerText();
    if (!log.includes("aOnClick")) {
      fail(`${framework}/#${id}: ripple click was not logged`);
    }
  },
};

try {
  for (const framework of frameworks) {
    for (const section of SECTIONS) {
      const id = section.id;
      currentView = `${framework}/#${id}`;
      try {
        await page.goto(`http://127.0.0.1:${port}/${framework}/#${id}`, {
          waitUntil: "networkidle",
          timeout: 30_000,
        });
        await page.waitForSelector(`#${id} ${section.tag}`, {
          state: "attached",
          timeout: 15_000,
        });
        await page
          .waitForSelector(`#${id} ${section.tag}.hydrated`, { timeout: 8_000 })
          .catch(() => undefined);
        const component = page.locator(`#${id} ${section.tag}`);
        const visibilityTarget =
          id === "confirm-dialog"
            ? page.locator(`#${id} .demo-button`).first()
            : id === "ripple-effect"
            ? page.locator(`#${id} .ripple-host`)
            : component;
        if (!(await visibilityTarget.isVisible())) {
          fail(`${framework}/#${id}: ${section.tag} is not visible`);
          continue;
        }
        const box = await component.boundingBox();
        if (id !== "ripple-effect" && id !== "confirm-dialog" && (!box || box.width < 2 || box.height < 2)) {
          fail(`${framework}/#${id}: ${section.tag} has no layout box`);
          continue;
        }
        const controls = await page.locator(`#${id} .control`).count();
        if (controls === 0) {
          fail(`${framework}/#${id}: no option controls rendered`);
        }
        if (shellIds.includes(id)) {
          const toggled = await page.evaluate((sectionId) => {
            const control = [...document.querySelectorAll(`#${sectionId} .control`)].find((label) =>
              label.textContent?.toLowerCase().includes("unstyled")
            );
            const input = control?.querySelector('input[type="checkbox"]');
            if (!input || input.checked) return false;
            input.click();
            return true;
          }, id);
          await page.waitForTimeout(200);
          const hasUnstyled = await component.evaluate((element) =>
            element.classList.contains("any-unstyled") ||
            !!element.querySelector(".any-unstyled") ||
            !!element.shadowRoot?.querySelector(".any-unstyled")
          );
          if (!toggled || !hasUnstyled) {
            fail(`${framework}/#${id}: unstyled was not applied to the component`);
          }
        }
        const interact = interactions[id];
        if (interact) {
          await interact(framework, id);
        }
      } catch (error) {
        fail(`${framework}/#${id}: ${error.message.split("\n")[0]}`);
      }
    }
  }
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

for (const message of [...new Set(pageErrors)]) {
  fail(`page error: ${message}`);
}

if (failures.length) {
  console.error(`[examples-smoke] ${failures.length} failure(s):`);
  for (const failure of failures) {
    console.error(` - ${failure}`);
  }
  process.exit(1);
}

console.log(
  `[examples-smoke] ${frameworks.length * SECTIONS.length} component views passed`
);
