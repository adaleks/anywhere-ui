import { afterEach, describe, expect, it } from "vitest";
import { applyShadowStyles } from "../styles";
import { config } from "../../global/config";

describe("shadow style helper", () => {
  afterEach(() => {
    config.set("externalStyles", null);
  });

  it("adopts external styles and the unstyled reset", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });

    applyShadowStyles(host, {
      unstyled: true,
      styles: ".custom { color: red; }",
    });

    const style = shadow.querySelector(
      "style[data-any-external-styles]"
    ) as HTMLStyleElement;

    if (style) {
      expect(style.textContent).toContain(":host(.any-unstyled)");
      expect(style.textContent).toContain(".custom { color: red; }");
    } else {
      expect(shadow.adoptedStyleSheets.length).toBeGreaterThan(0);
    }
  });

  it("reads the global externalStyles config", () => {
    const host = document.createElement("div");
    const shadow = host.attachShadow({ mode: "open" });
    config.set("externalStyles", ".global { color: blue; }");

    applyShadowStyles(host, { unstyled: false });

    const style = shadow.querySelector(
      "style[data-any-external-styles]"
    ) as HTMLStyleElement;

    if (style) {
      expect(style.textContent).toContain(".global { color: blue; }");
      expect(style.textContent).not.toContain(":host(.any-unstyled)");
    } else {
      expect(shadow.adoptedStyleSheets.length).toBeGreaterThan(0);
    }
  });
});
