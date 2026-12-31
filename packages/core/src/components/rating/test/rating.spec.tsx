import { describe, it, expect, render } from "@stencil/vitest";
import { config } from "../../../global/config";
import { formValue, recordFormValues } from "../../../utils/test/form";
import "../rating";

recordFormValues();

const starsOf = (root: HTMLElement) => Array.from(root.shadowRoot.querySelectorAll('[role="radio"]')) as HTMLElement[];

const keyDown = (target: HTMLElement, key: string) => {
  const event = target.ownerDocument.createEvent("Event");
  event.initEvent("keydown", true, true);
  Object.assign(event, { key });
  target.dispatchEvent(event);
  return event;
};

describe("any-rating", () => {
  it("renders a radio group of named stars with a roving tab stop", async () => {
    const { root, setProps, waitForChanges } = await render("<any-rating></any-rating>");
    let stars = starsOf(root);
    expect(root.shadowRoot.querySelector('[role="radiogroup"]')).not.toBeNull();
    expect(stars).toHaveLength(5);
    expect(stars[2].getAttribute("aria-label")).toBe("3 of 5 stars");
    expect(stars.map((star) => star.getAttribute("tabindex"))).toEqual(["0", "-1", "-1", "-1", "-1"]);
    expect(stars.every((star) => star.getAttribute("aria-checked") === "false")).toBe(true);
    expect(root.shadowRoot.querySelectorAll("svg path")).toHaveLength(5);

    await setProps({ stars: 10, value: 4 });
    await waitForChanges();
    stars = starsOf(root);
    expect(stars).toHaveLength(10);
    expect(stars[3].getAttribute("aria-checked")).toBe("true");
    expect(stars[3].getAttribute("tabindex")).toBe("0");
    expect(stars.filter((star) => star.getAttribute("part").split(" ").includes("starSelected"))).toHaveLength(4);

    const translations = config.get("translations", {});
    config.set("translations", { ...translations, ratingStar: "{0} od {1} zvezdica" });
    await setProps({ stars: 6 });
    await waitForChanges();
    expect(starsOf(root)[0].getAttribute("aria-label")).toBe("1 od 6 zvezdica");
    config.set("translations", translations);
    await setProps({ starLabel: "{0} points" });
    await waitForChanges();
    expect(starsOf(root)[1].getAttribute("aria-label")).toBe("2 points");
  });

  it("a click picks a star, picking it again clears it, and cancel=false keeps it", async () => {
    const { root, setProps, waitForChanges } = await render("<any-rating></any-rating>");
    const changes: (number | null)[] = [];
    root.addEventListener("valueChange", (event: CustomEvent) => changes.push(event.detail));
    starsOf(root)[2].click();
    await waitForChanges();
    expect(root.value).toBe(3);
    starsOf(root)[2].click();
    await waitForChanges();
    expect(root.value).toBeNull();
    await setProps({ cancel: false });
    starsOf(root)[1].click();
    starsOf(root)[1].click();
    await waitForChanges();
    expect(root.value).toBe(2);
    expect(changes).toEqual([3, null, 2]);
  });

  it("the keys change the score within the stars and clear it with cancel", async () => {
    const { root, setProps, waitForChanges } = await render("<any-rating></any-rating>");
    const group = root.shadowRoot.querySelector('[role="radiogroup"]') as HTMLElement;
    expect(keyDown(group, "ArrowRight").defaultPrevented).toBe(true);
    await waitForChanges();
    expect(root.value).toBe(1);
    keyDown(group, "ArrowUp");
    keyDown(group, "End");
    await waitForChanges();
    expect(root.value).toBe(5);
    keyDown(group, "ArrowRight");
    await waitForChanges();
    expect(root.value).toBe(5);
    keyDown(group, "Home");
    keyDown(group, "ArrowLeft");
    await waitForChanges();
    expect(root.value).toBe(1);
    keyDown(group, "4");
    await waitForChanges();
    expect(root.value).toBe(4);
    keyDown(group, "9");
    await waitForChanges();
    expect(root.value).toBe(4);
    keyDown(group, "Backspace");
    await waitForChanges();
    expect(root.value).toBeNull();

    await setProps({ value: 3, cancel: false });
    expect(keyDown(group, "Delete").defaultPrevented).toBe(false);
    await waitForChanges();
    expect(root.value).toBe(3);
  });

  it("normalizes the value, submits it, and blocks every input while disabled or readonly", async () => {
    const { root, setProps, waitForChanges } = await render("<any-rating></any-rating>");
    await setProps({ name: "score", value: "3.6" as any });
    expect(root.value).toBe(4);
    expect(formValue(root, "score")).toBe("4");
    await setProps({ value: 12 });
    expect(root.value).toBe(5);
    await setProps({ value: 0 });
    expect(root.value).toBeNull();
    // an empty field submits an empty entry, as a native one does
    expect(formValue(root, "score")).toBe("");

    await setProps({ value: 2, disabled: true });
    await waitForChanges();
    expect(starsOf(root).every((star) => !star.hasAttribute("tabindex"))).toBe(true);
    expect(formValue(root, "score")).toBeNull();
    const group = root.shadowRoot.querySelector('[role="radiogroup"]') as HTMLElement;
    starsOf(root)[4].click();
    keyDown(group, "ArrowRight");
    await waitForChanges();
    expect(root.value).toBe(2);

    await setProps({ disabled: false, readonly: true });
    starsOf(root)[4].click();
    keyDown(group, "End");
    keyDown(group, "Backspace");
    await waitForChanges();
    expect(root.value).toBe(2);
    expect(formValue(root, "score")).toBe("2");
    expect(group.getAttribute("aria-readonly")).toBe("true");
  });

  it("wires the validation semantics, Pass Through and unstyled", async () => {
    const { root, setProps, waitForChanges } = await render("<any-rating></any-rating>");
    await setProps({
      required: true,
      invalid: true,
      helperText: "Rate your stay",
      styleClass: "extra",
      pt: { root: { class: "custom-root" }, star: { class: "custom-star" }, icon: { "data-x": "1" } },
      unstyled: true,
    });
    await waitForChanges();
    const group = root.shadowRoot.querySelector('[role="radiogroup"]');
    const helper = root.shadowRoot.querySelector('[part~="helper"]');
    expect(group.getAttribute("aria-required")).toBe("true");
    expect(group.getAttribute("aria-invalid")).toBe("true");
    expect(group.getAttribute("aria-describedby")).toBe(helper.id);
    expect(helper.classList.contains("any-invalid-helper")).toBe(true);
    expect(starsOf(root).every((star) => star.classList.contains("custom-star"))).toBe(true);
    expect(root.shadowRoot.querySelector('[part~="icon"]').getAttribute("data-x")).toBe("1");
    const rootPart = root.shadowRoot.querySelector('[part~="root"]');
    expect(rootPart.classList.contains("custom-root")).toBe(true);
    expect(rootPart.classList.contains("extra")).toBe(true);
    expect(root.classList.contains("any-unstyled")).toBe(true);
  });
});
