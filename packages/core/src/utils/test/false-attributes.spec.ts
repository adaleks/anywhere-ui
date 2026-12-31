import { describe, it, expect } from "@stencil/vitest";
import { FalseAttributes } from "../false-attributes";

/** Lets the MutationObserver report. */
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("FalseAttributes", () => {
  it("turns a listed prop off for the attribute \"false\", now and on later changes", async () => {
    const host = document.createElement("div");
    host.setAttribute("show-toggle-all", "false");
    host.setAttribute("filter", "");
    document.body.append(host);
    const instance = { showToggleAll: true, filter: true, other: true };
    const attributes = new FalseAttributes(() => host, instance, ["showToggleAll", "filter"]);

    attributes.connect();
    expect(instance).toEqual({ showToggleAll: false, filter: true, other: true });

    // a later attribute "false", which would not change Stencil's parsed value
    host.setAttribute("filter", "false");
    await flush();
    expect(instance.filter).toBe(false);

    // a property set changes no attribute and keeps its value
    instance.filter = true;
    host.setAttribute("other", "false");
    await flush();
    expect(instance).toEqual({ showToggleAll: false, filter: true, other: true });

    attributes.disconnect();
    host.setAttribute("show-toggle-all", "true");
    instance.showToggleAll = true;
    host.setAttribute("show-toggle-all", "false");
    await flush();
    expect(instance.showToggleAll).toBe(true);
    host.remove();
  });

  it("tolerates a missing host", () => {
    expect(() => new FalseAttributes(() => undefined, {}, ["filter"]).connect()).not.toThrow();
  });
});
