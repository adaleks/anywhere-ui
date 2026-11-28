import { defineCustomElements } from "@anywhere-ui/core/loader";
import "@anywhere-ui/core/dist/anywhere-ui/anywhere-ui.css";
import "./style.css";

const options = (values: string[]) =>
  values.map((value) => ({ label: value, value }));

const FRAMEWORKS = options(["Angular", "React", "Vue", "Vanilla"]);
const CITIES = options(["New York", "Rome", "London", "Istanbul", "Paris"]);
const LANGUAGES = options(["TypeScript", "JavaScript", "CSS", "HTML", "Go"]);
const ITEMS = Array.from({ length: 100 }, (_, index) => ({
  label: `Item ${index + 1}`,
  value: index + 1,
}));

const labelOf = (value: any) =>
  value && typeof value === "object" ? value.label ?? value.value : value;

const output = (id: string, text: string) => {
  const element = document.querySelector(`#${id}`);
  if (element) element.textContent = text;
};

document.querySelector<HTMLSelectElement>("#theme")?.addEventListener("change", (event) => {
  const theme = (event.target as HTMLSelectElement).value;
  if (theme) {
    document.documentElement.setAttribute("data-theme", theme);
  } else {
    document.documentElement.removeAttribute("data-theme");
  }
});

defineCustomElements().then(() => {
  const query = <T extends Element = HTMLElement>(selector: string) =>
    document.querySelector(selector) as T | null;

  let clicks = 0;
  query("#btn-primary")?.addEventListener("aOnClick", () => {
    clicks += 1;
    output("btn-count", `clicks: ${clicks}`);
  });

  const inputText = query<HTMLElement & { value?: string }>("#input-text");
  inputText?.addEventListener("valueChange", (event: CustomEvent) => {
    output("input-text-value", `value: ${event.detail ?? "—"}`);
  });

  const textarea = query("#textarea");
  textarea?.addEventListener("valueChange", (event: CustomEvent) => {
    output("textarea-value", `value: ${event.detail?.value ?? "—"}`);
  });

  const inputNumber = query("#input-number");
  inputNumber?.addEventListener("valueChange", (event: CustomEvent) => {
    output("input-number-value", `value: ${event.detail?.value ?? "—"}`);
  });

  const inputSwitch = query("#switch");
  inputSwitch?.addEventListener("valueChange", (event: CustomEvent) => {
    output("switch-value", `checked: ${event.detail?.checked}`);
  });

  const checkbox = query("#checkbox");
  checkbox?.addEventListener("valueChange", (event: CustomEvent) => {
    output("checkbox-value", `checked: ${event.detail?.checked}`);
  });

  const radioGroup = query("#radio-group");
  radioGroup?.addEventListener("valueChange", (event: CustomEvent) => {
    output("radio-value", `value: ${event.detail?.value ?? "—"}`);
  });

  const dropdown = query<HTMLElement & { options: any[] }>("#dropdown");
  if (dropdown) {
    dropdown.options = FRAMEWORKS;
    dropdown.addEventListener("valueChange", (event: CustomEvent) => {
      output("dropdown-value", `value: ${labelOf(event.detail?.value) ?? "—"}`);
    });
  }

  const listbox = query<HTMLElement & { options: any[] }>("#listbox");
  if (listbox) {
    listbox.options = CITIES;
    listbox.addEventListener("valueChange", (event: CustomEvent) => {
      output("listbox-value", `value: ${labelOf(event.detail?.value) ?? "—"}`);
    });
  }

  const multiselect = query<HTMLElement & { options: any[] }>("#multiselect");
  if (multiselect) {
    multiselect.options = LANGUAGES;
    multiselect.addEventListener("valueChange", (event: CustomEvent) => {
      const value = event.detail?.value ?? [];
      output("multiselect-value", `value: ${value.map(labelOf).join(", ") || "—"}`);
    });
  }

  const tabView = query<HTMLElement & { activeIndex: number }>("#tabview");
  if (tabView) {
    const labels = ["One", "Two", "Three"];
    tabView.addEventListener("click", () => {
      window.setTimeout(() => {
        output("tab-value", `active: ${labels[tabView.activeIndex] ?? "One"}`);
      }, 50);
    });
  }

  const scroller = query<HTMLElement & { items: any[] }>("#virtual-scroller");
  if (scroller) {
    scroller.items = ITEMS;
    output("virtual-value", `items: ${ITEMS.length}`);
  }
});
