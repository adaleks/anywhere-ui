import { describe, it, expect, render } from "@stencil/vitest";
import "../date-picker";
import { formValue, recordFormValues } from "../../../utils/test/form";

recordFormValues();

const dayButton = (root: any, day: number) =>
  Array.from(root.shadowRoot.querySelectorAll(".any-date-picker-day")).find(
    (button: any) => button.textContent.trim() === String(day)
  ) as HTMLButtonElement;

describe("any-date-picker", () => {
  it("opens, selects a day and emits the value", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({ value: new Date(2024, 5, 10) });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("valueChange", (event: any) => events.push(event.detail));

    root.shadowRoot
      .querySelector<HTMLInputElement>(".any-date-picker-input")
      .click();
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-date-picker-panel")).not.toBeNull();

    dayButton(root, 15).click();
    await waitForChanges();

    expect(events.at(-1).getDate()).toBe(15);
    expect(root.shadowRoot.querySelector(".any-date-picker-input").getAttribute("aria-expanded")).toBe("false");
  });

  it("selects a range", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({
      value: new Date(2024, 5, 10),
      selectionMode: "range",
    });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("valueChange", (event: any) => events.push(event.detail));

    root.shadowRoot
      .querySelector<HTMLInputElement>(".any-date-picker-input")
      .click();
    await waitForChanges();

    dayButton(root, 12).click();
    await waitForChanges();
    dayButton(root, 18).click();
    await waitForChanges();

    const range = events.at(-1);
    expect(range[0].getDate()).toBe(12);
    expect(range[1].getDate()).toBe(18);
  });

  it("disables dates outside min/max and clears the value", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({
      value: new Date(2024, 5, 10),
      minDate: new Date(2024, 5, 12),
      maxDate: new Date(2024, 5, 20),
    });
    await waitForChanges();

    root.shadowRoot
      .querySelector<HTMLInputElement>(".any-date-picker-input")
      .click();
    await waitForChanges();
    expect(dayButton(root, 10).disabled).toBe(true);
    expect(dayButton(root, 12).disabled).toBe(false);

    root.shadowRoot
      .querySelector<HTMLButtonElement>(".any-date-picker-footer .any-date-picker-action:last-child")
      .click();
    await waitForChanges();
    expect(root.shadowRoot.querySelector<HTMLInputElement>(".any-date-picker-input").value).toBe("");
  });


  it("does not open or select while disabled", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({ disabled: true, value: new Date(2024, 5, 10) });
    await waitForChanges();
    root.shadowRoot.querySelector<HTMLInputElement>(".any-date-picker-input").click();
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-date-picker-input").getAttribute("aria-expanded")).toBe("false");
  });

  it("selects a month directly in month view", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({ value: new Date(2024, 5, 10), view: "month" });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("valueChange", (event: any) => events.push(event.detail));

    root.shadowRoot.querySelector<HTMLInputElement>(".any-date-picker-input").click();
    await waitForChanges();
    expect(root.shadowRoot.querySelector(".any-date-picker-months")).not.toBeNull();
    (
      Array.from(root.shadowRoot.querySelectorAll(".any-date-picker-grid-item")).find(
        (button: any) => button.getAttribute("aria-label")?.startsWith("June")
      ) as HTMLButtonElement
    ).click();
    await waitForChanges();

    expect(events.at(-1).getMonth()).toBe(5);
    expect(events.at(-1).getFullYear()).toBe(2024);
  });

  it("selects a year directly in year view", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({ value: new Date(2024, 5, 10), view: "year" });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("valueChange", (event: any) => events.push(event.detail));

    root.shadowRoot.querySelector<HTMLInputElement>(".any-date-picker-input").click();
    await waitForChanges();
    (
      Array.from(root.shadowRoot.querySelectorAll(".any-date-picker-grid-item")).find(
        (button: any) => button.textContent.trim() === "2025"
      ) as HTMLButtonElement
    ).click();
    await waitForChanges();

    expect(events.at(-1).getFullYear()).toBe(2025);
    expect(events.at(-1).getMonth()).toBe(0);
  });

  it("renders an inline calendar without an input", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({ inline: true, value: new Date(2024, 5, 10) });
    await waitForChanges();

    expect(root.shadowRoot.querySelector(".any-date-picker-input")).toBeNull();
    expect(root.shadowRoot.querySelector(".any-date-picker-panel")).not.toBeNull();

    dayButton(root, 15).click();
    await waitForChanges();
    expect((root as any).value.getDate()).toBe(15);
    expect(root.shadowRoot.querySelector(".any-date-picker-panel")).not.toBeNull();
  });

  it("selects a preset range", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({
      selectionMode: "range",
      value: [new Date(2024, 5, 10), new Date(2024, 5, 18)],
      presets: [
        { label: "Last 7 days", start: new Date(2024, 5, 4), end: new Date(2024, 5, 10) },
      ],
    });
    await waitForChanges();

    const events: any[] = [];
    root.addEventListener("valueChange", (event: any) => events.push(event.detail));

    root.shadowRoot.querySelector<HTMLInputElement>(".any-date-picker-input").click();
    await waitForChanges();
    root.shadowRoot.querySelector<HTMLButtonElement>(".any-date-picker-preset").click();
    await waitForChanges();

    expect(events.at(-1)[0].getDate()).toBe(4);
    expect(events.at(-1)[1].getDate()).toBe(10);
  });
  it("follows the locale hour format and supports an explicit override", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    const periodList = () =>
      Array.from(root.shadowRoot.querySelectorAll<any>(".any-date-picker-time-select")).find(
        (list) => list.ariaLabel === "AM/PM"
      ) ?? null;
    await setProps({
      timeOnly: true,
      locale: "en-US",
      value: new Date(2024, 5, 10, 14, 30),
    });
    await waitForChanges();
    expect(periodList()).not.toBeNull();

    await setProps({ locale: "de-DE" });
    await waitForChanges();
    expect(periodList()).toBeNull();

    await setProps({ locale: "en-US", hourFormat: "24" });
    await waitForChanges();
    expect(periodList()).toBeNull();
  });

  it("shows several months with one title each and blank adjacent days", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({ inline: true, locale: "en-US", numberOfMonths: 2, value: new Date(2024, 5, 10) });
    await waitForChanges();

    const shadow = root.shadowRoot;
    expect(shadow.querySelectorAll(".any-date-picker-table")).toHaveLength(2);
    expect(
      Array.from(shadow.querySelectorAll(".any-date-picker-title")).map((title) => title.textContent)
    ).toEqual(["June 2024", "July 2024"]);
    expect(shadow.querySelectorAll('button[aria-label="Previous month"]')).toHaveLength(1);
    expect(shadow.querySelectorAll('button[aria-label="Next month"]')).toHaveLength(1);
    // Every day is rendered once: no duplicate keys across the two months.
    expect(shadow.querySelectorAll('[data-date="2024-6-1"]')).toHaveLength(1);
    expect(shadow.querySelectorAll(".any-date-picker-day-other")).toHaveLength(0);
    expect(shadow.querySelectorAll('.any-date-picker-day[tabindex="0"]')).toHaveLength(1);

    // Selecting a day in the second month keeps the view where it is.
    (shadow.querySelector('[data-date="2024-6-15"]') as HTMLButtonElement).click();
    await waitForChanges();
    expect(shadow.querySelector(".any-date-picker-title").textContent).toBe("June 2024");
  });

  it("renders ISO week numbers", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    await setProps({
      inline: true,
      showWeek: true,
      weekHeader: "W",
      firstDayOfWeek: 1,
      value: new Date(2024, 11, 20),
    });
    await waitForChanges();

    const shadow = root.shadowRoot;
    expect(shadow.querySelector(".any-date-picker-week-header").textContent).toBe("W");
    const weeks = Array.from(shadow.querySelectorAll(".any-date-picker-week-number")).map(
      (cell) => cell.textContent
    );
    // December 2024 starts in ISO week 48 and Dec 30 belongs to week 1 of 2025.
    expect(weeks).toEqual(["48", "49", "50", "51", "52", "1"]);
  });

  it("renders day content from dateTemplate", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    const seen: any[] = [];
    await setProps({
      inline: true,
      value: new Date(2024, 5, 10),
      dateTemplate: (meta: any) => {
        seen.push(meta);
        if (meta.day === 12 && !meta.otherMonth) {
          const mark = document.createElement("strong");
          mark.className = "holiday";
          mark.textContent = "12*";
          return mark;
        }
        return meta.day === 14 && !meta.otherMonth ? "14!" : null;
      },
    });
    await waitForChanges();

    const shadow = root.shadowRoot;
    expect(shadow.querySelector('[data-date="2024-5-12"] .holiday').textContent).toBe("12*");
    expect(shadow.querySelector('[data-date="2024-5-14"]').textContent).toBe("14!");
    expect(shadow.querySelector('[data-date="2024-5-15"]').textContent).toBe("15");
    const selected = seen.find((meta) => meta.selected);
    expect(selected.day).toBe(10);
    expect(selected.month).toBe(5);
  });

  it("resolves function presets on click and marks the active preset", async () => {
    const { root, setProps, waitForChanges } = await render(
      "<any-date-picker></any-date-picker>"
    );
    let calls = 0;
    await setProps({
      selectionMode: "range",
      inline: true,
      presets: [
        {
          label: "Relative",
          start: () => {
            calls++;
            return new Date(2024, 5, 3);
          },
          end: () => new Date(2024, 5, 9),
        },
      ],
    });
    await waitForChanges();
    const preset = () => root.shadowRoot.querySelector<HTMLButtonElement>(".any-date-picker-preset");
    expect(preset().getAttribute("aria-pressed")).toBe("false");

    preset().click();
    await waitForChanges();
    expect(calls).toBeGreaterThan(0);
    expect((root as any).value.map((date: Date) => date.getDate())).toEqual([3, 9]);
    expect(preset().getAttribute("aria-pressed")).toBe("true");
    expect(preset().classList.contains("any-date-picker-preset-active")).toBe(true);
  });

  it("shows the footer slot and exposes show/hide methods", async () => {
    const { root, waitForChanges } = await render(
      '<any-date-picker><button slot="footer">Done</button></any-date-picker>'
    );
    await waitForChanges();
    const footer = root.shadowRoot.querySelector<HTMLElement>(".any-date-picker-footer-content");
    expect(footer.hidden).toBe(false);
    expect(footer.querySelector('slot[name="footer"]')).not.toBeNull();

    await (root as any).open();
    await waitForChanges();
    expect((root as any).visible).toBe(true);
    await (root as any).close();
    await waitForChanges();
    expect((root as any).visible).toBe(false);
  });

  it("submits its value in the formats of the native date inputs (#395)", async () => {
    const { root, setProps } = await render("<any-date-picker></any-date-picker>");
    await setProps({ name: "when", value: new Date(2024, 5, 3, 9, 5) });
    expect(formValue(root, "when")).toBe("2024-06-03");

    await setProps({ showTime: true });
    expect(formValue(root, "when")).toBe("2024-06-03T09:05");
    await setProps({ showTime: false, timeOnly: true });
    expect(formValue(root, "when")).toBe("09:05");
    await setProps({ timeOnly: false, view: "month" });
    expect(formValue(root, "when")).toBe("2024-06");
    await setProps({ view: "year" });
    expect(formValue(root, "when")).toBe("2024");

    await setProps({ view: "date", selectionMode: "range", value: [new Date(2024, 5, 1), new Date(2024, 5, 7)] });
    expect(formValue(root, "when")).toBe("2024-06-01,2024-06-07");
    // a range with only its start
    await setProps({ value: [new Date(2024, 5, 1)] });
    expect(formValue(root, "when")).toBe("2024-06-01");

    await setProps({ value: null });
    expect(formValue(root, "when")).toBe("");

    // a string value is parsed like the calendar does
    await setProps({ selectionMode: "single", value: "2024-12-31T00:00:00" });
    expect(formValue(root, "when")).toBe("2024-12-31");
  });

  it("leaves the form data while disabled (#395)", async () => {
    const { root, setProps } = await render("<any-date-picker></any-date-picker>");
    await setProps({ name: "when", value: new Date(2024, 5, 3) });
    expect(formValue(root, "when")).toBe("2024-06-03");
    await setProps({ disabled: true });
    expect(formValue(root, "when")).toBeNull();
    await setProps({ disabled: false });
    expect(formValue(root, "when")).toBe("2024-06-03");
  });
});
