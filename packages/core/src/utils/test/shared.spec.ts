import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The package ships two builds (the lazy `dist` behind `@anywhere-ui/core` and
// `dist/components` behind the framework bindings), each with its own copy of
// every module. `vi.resetModules()` gives a second, independent copy of the
// modules, like the second build on the same page.
const loadBuild = async () => {
  vi.resetModules();
  const [global, config, deviceMode, toast] = await Promise.all([
    import("../../global/anywhere-global"),
    import("../config"),
    import("../device-mode"),
    import("../toast"),
  ]);
  const shared = await import("../../global/config");
  return { initialize: global.initialize, setupConfig: config.setupConfig, ...deviceMode, toast: toast.toast, config: shared.config };
};

describe("state shared by every AnywhereUI build on a page", () => {
  beforeEach(() => {
    delete (globalThis as any).__anywhereUI;
    delete (window as any).AnywhereUI;
  });

  afterEach(() => {
    delete (globalThis as any).__anywhereUI;
    delete (window as any).AnywhereUI;
    document.documentElement.removeAttribute("data-any-device-mode");
  });

  it("has the defaults before any global script runs", async () => {
    const build = await loadBuild();
    expect(build.config.getBoolean("unstyled", true)).toBe(false);
    expect(build.config.get("translations").emptyMessage).toBe("No results found");
  });

  it("setupConfig from one build configures the components of the other", async () => {
    const lazy = await loadBuild();
    const components = await loadBuild();
    expect(components.config).not.toBe(undefined);

    lazy.setupConfig({ unstyled: true, translations: { emptyMessage: "Nothing here" } });

    expect(components.config.getBoolean("unstyled")).toBe(true);
    expect(components.config.get("translations")).toMatchObject({
      emptyMessage: "Nothing here",
      choose: "Choose",
    });
  });

  it("a later initialize keeps the values set earlier", async () => {
    const lazy = await loadBuild();
    lazy.setupConfig({ unstyled: true, deviceMode: "mobile" });

    const components = await loadBuild();
    components.initialize();

    expect(components.config.getBoolean("unstyled")).toBe(true);
    expect(components.getGlobalDeviceMode()).toBe("mobile");
  });

  it("setDeviceMode from one build notifies the components of the other", async () => {
    const lazy = await loadBuild();
    const components = await loadBuild();
    const seen: string[] = [];
    const unsubscribe = components.subscribeDeviceMode(() => seen.push(components.resolveDeviceMode()));

    lazy.setDeviceMode("mobile");

    expect(seen).toEqual(["mobile"]);
    expect(document.documentElement.getAttribute("data-any-device-mode")).toBe("mobile");
    unsubscribe();
  });

  it("toast.show from one build reaches the any-toast of the other", async () => {
    const lazy = await loadBuild();
    const components = await loadBuild();
    const received: string[] = [];
    components.toast.subscribe((messages) => received.push(...messages.map((message) => message.summary)));

    lazy.toast.show({ summary: "Saved", life: 0 });

    expect(lazy.toast).toBe(components.toast);
    expect(received).toContain("Saved");
  });
});
