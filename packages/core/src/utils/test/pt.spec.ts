import { describe, it, expect } from "vitest";
import { classNames, getPT, resolvePT } from "../pt";
import type { PTGlobalOptions, PTOptions } from "../pt";

describe("pass through utilities", () => {
  it("builds class names from strings, arrays and objects", () => {
    expect(
      classNames("base", ["one", { two: true, three: false }], null, 4)
    ).toBe("base one two 4");
  });

  it("resolves object and function sections", () => {
    expect(resolvePT({ class: "object" }, {})).toEqual({ class: "object" });
    expect(
      resolvePT(
        ({ state }) => ({ class: state.checked ? "checked" : "unchecked" }),
        { state: { checked: true } }
      )
    ).toEqual({ class: "checked" });
  });

  it("merges the global options before the instance options", () => {
    const globalPT: PTGlobalOptions = {
      checkbox: {
        box: {
          class: "global",
          "data-global": "1",
          style: { color: "red" },
        },
      },
    };
    const instancePT: PTOptions = {
      box: {
        class: "instance",
        "data-instance": "2",
        style: { backgroundColor: "blue" },
      },
    };

    const result = getPT("checkbox", "box", instancePT, {}, globalPT);

    expect(result.class).toBe("global instance");
    expect(result.style).toEqual({ color: "red", backgroundColor: "blue" });
    expect(result["data-global"]).toBe("1");
    expect(result["data-instance"]).toBe("2");
  });

  it("lets the instance override non-class attributes", () => {
    const globalPT: PTGlobalOptions = {
      checkbox: { box: { "aria-label": "global" } },
    };
    const instancePT: PTOptions = {
      box: { "aria-label": "instance" },
    };

    expect(
      getPT("checkbox", "box", instancePT, {}, globalPT)["aria-label"]
    ).toBe("instance");
  });

  it("resolves array sections in order", () => {
    expect(
      resolvePT([{ class: "first" }, { class: "second" }], {})
    ).toEqual({ class: "first second" });
  });
});
