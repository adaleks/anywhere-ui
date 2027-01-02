// Components are built from the kit's own controls (#472): a native <select>, <input>, <textarea>
// or <button> in a component needs an entry here with the reason it stays native. `count` is the
// number of such tags in the source, so an added one is noticed too. Part of `npm run audit:inputs`.
import { readdirSync, readFileSync } from "node:fs";

const PRIMITIVE = "it is the kit's own control";
const QUERY = "the combobox input itself: its value, ARIA and focus belong to the component";
const CONTENT = "its content is the component's own, and there can be one per row, cell or header";
const ICON = "an icon-only action with an inline SVG or a character: any-button takes icon names only (own icons: #469, #470)";
const TOGGLE = "a toggle or menu trigger with its own ARIA states, which any-button does not have";

/** file → tag → [count, reason] */
const ALLOWED = {
  "accordion/accordion-panel.tsx": { button: [1, CONTENT] },
  "autocomplete/autocomplete.tsx": { input: [2, QUERY], button: [1, TOGGLE] },
  "breadcrumb/breadcrumb.tsx": { button: [1, TOGGLE] },
  "button/button.tsx": { button: [1, PRIMITIVE] },
  "checkbox/checkbox.tsx": { input: [1, PRIMITIVE] },
  "data-table/data-table.tsx": { button: [7, `${ICON}; the sort headers and row togglers: ${CONTENT}`] },
  "date-picker/date-picker.tsx": {
    input: [1, PRIMITIVE],
    button: [8, `navigation and the trigger: ${ICON}; the title, days, months, years and presets: ${CONTENT}`],
  },
  "dialog/dialog.tsx": { button: [1, ICON] },
  "drawer/drawer.tsx": { button: [1, ICON] },
  "dropdown/dropdown.tsx": { input: [1, "hidden: a click on the label lands on it and moves on to the combobox"] },
  "fieldset/fieldset.tsx": { button: [1, CONTENT] },
  "input-mask/input-mask.tsx": { input: [1, PRIMITIVE] },
  "input-otp/input-otp.tsx": { input: [1, PRIMITIVE] },
  "input-switch/input-switch.tsx": { input: [1, PRIMITIVE] },
  "input-text/input-text.tsx": { input: [1, PRIMITIVE] },
  "input-textarea/input-textarea.tsx": { textarea: [1, PRIMITIVE] },
  "menu/menu.tsx": { button: [2, TOGGLE] },
  "menubar/menubar.tsx": { button: [1, TOGGLE] },
  "multiselect/multiselect.tsx": { input: [1, QUERY] },
  "overlay/overlay.tsx": { button: [1, ICON] },
  "paginator/paginator.tsx": {
    button: [8, `${ICON}; the page numbers: ${CONTENT}; the mobile rows button opens a sheet with an any-listbox`],
  },
  "panel/panel.tsx": { button: [1, TOGGLE] },
  "password/password.tsx": { input: [1, PRIMITIVE] },
  "radio-button/radio-button.tsx": { input: [1, PRIMITIVE] },
  "toast/toast.tsx": { button: [1, ICON] },
  "toggle-button/toggle-button.tsx": { button: [1, PRIMITIVE] },
  "tree-table/tree-table.tsx": { button: [2, CONTENT] },
  "tree/tree.tsx": { button: [2, CONTENT] },
};

const ROOT = "packages/core/src/components";
const problems = [];
const seen = new Set();

const files = readdirSync(ROOT, { recursive: true })
  .map((file) => String(file).replaceAll("\\", "/"))
  .filter((file) => file.endsWith(".tsx") && !file.startsWith("app-showcase/") && !file.includes("/test/"));

for (const file of files) {
  const source = readFileSync(`${ROOT}/${file}`, "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
  const counts = {};
  for (const [, tag] of source.matchAll(/<(select|input|textarea|button)(?=[\s/>])/g)) {
    counts[tag] = (counts[tag] ?? 0) + 1;
  }
  const allowed = ALLOWED[file] ?? {};
  for (const tag of new Set([...Object.keys(counts), ...Object.keys(allowed)])) {
    const count = counts[tag] ?? 0;
    const expected = allowed[tag]?.[0] ?? 0;
    seen.add(file);
    if (count > expected) {
      problems.push(`${file}: ${count} native <${tag}>, ${expected} allowed: use the any-* component, or add it with a reason`);
    } else if (count < expected) {
      problems.push(`${file}: ${count} native <${tag}>, but ${expected} listed: lower the count`);
    }
  }
}
for (const file of Object.keys(ALLOWED)) {
  if (!seen.has(file)) problems.push(`${file}: listed, but not found`);
}

if (problems.length) {
  console.error(`[controls] ${problems.length} problem(s) (scripts/audit-native-controls.mjs):`);
  for (const problem of problems) console.error(` - ${problem}`);
  process.exit(1);
}
console.log(`[controls] OK: ${files.length} component files, no native <select>, every other native control has a reason`);
