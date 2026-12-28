import { describe, it, expect, render } from "@stencil/vitest";
import "../../components/tree/tree";
import "../../components/data-table/data-table";
import "../../components/paginator/paginator";
import "../../components/dropdown/dropdown";
import "../../components/checkbox/checkbox";
import "../../components/input-text/input-text";
import { containComponentEvents } from "../events";

/** An EventEmitter as Stencil builds it: a composed, bubbling, cancelable CustomEvent. */
const emitter = (target: EventTarget, name: string) => ({
  emit: (detail?: any) => {
    const event = new CustomEvent(name, { detail, bubbles: true, composed: true, cancelable: true });
    target.dispatchEvent(event);
    return event;
  },
});

describe("containComponentEvents", () => {
  it("keeps the events of rendered children inside and lets the component's own and slotted events out", () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `<div class="inner"></div><slot></slot>`;
    const slotted = document.createElement("span");
    host.appendChild(slotted);
    containComponentEvents(shadow);
    containComponentEvents(shadow); // a second call adds nothing

    const outside: string[] = [];
    const inside: string[] = [];
    document.addEventListener("valueChange", (event: CustomEvent) => outside.push(event.detail));
    const inner = shadow.querySelector(".inner");
    inner.addEventListener("valueChange", (event: CustomEvent) => inside.push(event.detail));

    emitter(inner, "valueChange").emit("inner");
    emitter(slotted, "valueChange").emit("slotted");
    emitter(host, "valueChange").emit("host");

    expect(inside).toEqual(["inner"]);
    expect(outside).toEqual(["slotted", "host"]);
    host.remove();
  });
});

describe("component events", () => {
  it("Tree emits aOnNodeToggle and aOnNodeSelect, composed, and no longer the removed names", async () => {
    const { root, setProps, waitForChanges } = await render("<any-tree></any-tree>");
    await setProps({
      nodes: [{ key: "src", label: "src", children: [{ key: "app", label: "app" }] }],
      selectionMode: "single",
    });
    await waitForChanges();
    const log: string[] = [];
    for (const name of ["aOnNodeToggle", "nodeExpand", "aOnNodeSelect", "nodeSelect"]) {
      document.addEventListener(name, (event: CustomEvent) => {
        log.push(`${name} ${event.detail.node.key}${event.composed ? "" : " (not composed)"}`);
      });
    }

    root.shadowRoot.querySelector<HTMLButtonElement>(".any-tree-toggle").click();
    await waitForChanges();
    root.shadowRoot.querySelector<HTMLButtonElement>(".any-tree-label").click();
    await waitForChanges();

    // nodeExpand and nodeSelect were removed in 1.0.0 (#386)
    expect(log).toEqual(["aOnNodeToggle src", "aOnNodeSelect src"]);
  });

  it("DataTable reports one pageChange of its own, not the ones of its Paginator", async () => {
    const { root, setProps, waitForChanges } = await render("<any-data-table></any-data-table>");
    await setProps({
      columns: [{ field: "name", header: "Name" }],
      value: [{ name: "Ada" }, { name: "Ken" }, { name: "Lin" }],
      paginator: true,
      rows: 2,
    });
    await waitForChanges();
    const pages: { from: string; page: number }[] = [];
    const onPage = (event: CustomEvent) => pages.push({ from: (event.target as Element).tagName.toLowerCase(), page: event.detail.page });
    document.addEventListener("pageChange", onPage);

    root.shadowRoot.querySelector("any-paginator").shadowRoot.querySelector<HTMLButtonElement>(".any-paginator-next").click();
    await waitForChanges();
    document.removeEventListener("pageChange", onPage);

    expect(pages).toEqual([{ from: "any-data-table", page: 2 }]); // pages count from 1
  });
});
