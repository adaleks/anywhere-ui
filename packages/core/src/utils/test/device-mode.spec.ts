import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { config } from "../../global/config";
import {
  DeviceModeController,
  DEVICE_MODE_ATTRIBUTE,
  getGlobalDeviceMode,
  inheritedDeviceMode,
  initDeviceMode,
  normalizeDeviceMode,
  resolveDeviceMode,
  setDeviceMode,
  setMobileBreakpoint,
  subscribeDeviceMode,
} from "../device-mode";

type FakeQuery = {
  media: string;
  matches: boolean;
  listeners: Set<() => void>;
  addEventListener: (type: string, listener: () => void) => void;
  removeEventListener: (type: string, listener: () => void) => void;
};

// A controllable matchMedia: viewport width and pointer type drive `matches`.
const device = { width: 1280, touch: false };
let created: FakeQuery[] = [];

const evaluate = (media: string) => {
  const width = /max-width:\s*(\d+)px/.exec(media);
  if (width) return device.width <= Number(width[1]);
  if (media.includes("pointer: coarse")) return device.touch;
  return false;
};

const installMatchMedia = () => {
  (window as any).matchMedia = (media: string) => {
    const query: FakeQuery = {
      media,
      matches: evaluate(media),
      listeners: new Set(),
      addEventListener: (_type, listener) => query.listeners.add(listener),
      removeEventListener: (_type, listener) => query.listeners.delete(listener),
    };
    created.push(query);
    return query;
  };
};

const resize = (width: number, touch = device.touch) => {
  device.width = width;
  device.touch = touch;
  created.forEach((query) => {
    const matches = evaluate(query.media);
    if (matches === query.matches) return;
    query.matches = matches;
    query.listeners.forEach((listener) => listener());
  });
};

describe("device mode", () => {
  let original: any;

  beforeEach(() => {
    original = (window as any).matchMedia;
    created = [];
    device.width = 1280;
    device.touch = false;
    installMatchMedia();
    config.reset({});
  });

  afterEach(() => {
    (window as any).matchMedia = original;
    config.reset({});
  });

  it("defaults to auto (#385) and ignores unknown values", () => {
    expect(getGlobalDeviceMode()).toBe("auto");
    // a wide window with a mouse: desktop
    expect(resolveDeviceMode()).toBe("desktop");
    // a phone-sized window or a touch-only device: mobile, without any configuration
    resize(375);
    expect(resolveDeviceMode()).toBe("mobile");
    resize(1280, true);
    expect(resolveDeviceMode()).toBe("mobile");
    resize(1280, false);
    expect(normalizeDeviceMode("tablet")).toBeUndefined();
    config.set("deviceMode", "tablet");
    expect(getGlobalDeviceMode()).toBe("auto");
    expect(resolveDeviceMode()).toBe("desktop");
  });

  it("keeps the desktop presentation everywhere with deviceMode desktop", () => {
    config.set("deviceMode", "desktop");
    resize(375, true);
    expect(resolveDeviceMode()).toBe("desktop");
    // a component's own value still wins
    expect(resolveDeviceMode("auto")).toBe("mobile");
  });

  it("lets the component value win over the global value", () => {
    config.set("deviceMode", "mobile");
    expect(resolveDeviceMode()).toBe("mobile");
    expect(resolveDeviceMode("desktop")).toBe("desktop");
    config.set("deviceMode", "desktop");
    expect(resolveDeviceMode("mobile")).toBe("mobile");
    expect(resolveDeviceMode(undefined)).toBe("desktop");
  });

  it("resolves auto from the viewport width and a touch-only pointer", () => {
    expect(resolveDeviceMode("auto")).toBe("desktop");
    resize(768);
    expect(resolveDeviceMode("auto")).toBe("mobile");
    resize(1180, true);
    expect(resolveDeviceMode("auto")).toBe("mobile");
    resize(1180, false);
    expect(resolveDeviceMode("auto")).toBe("desktop");
  });

  it("uses the configured breakpoint", () => {
    resize(900);
    expect(resolveDeviceMode("auto")).toBe("desktop");
    setMobileBreakpoint(1024);
    expect(resolveDeviceMode("auto")).toBe("mobile");
  });

  it("updates subscribed components on resize and on setDeviceMode", () => {
    const modes: string[] = [];
    const controller = new DeviceModeController(
      () => undefined,
      (mode) => modes.push(mode)
    );
    setDeviceMode("auto");
    controller.connect();
    resize(600);
    resize(1400);
    setDeviceMode("mobile");
    expect(modes).toEqual(["desktop", "mobile", "desktop", "mobile"]);

    controller.disconnect();
    setDeviceMode("desktop");
    expect(modes).toHaveLength(4);
  });

  it("replaces the mode a server-rendered host carries (#385)", () => {
    // the server resolves auto to desktop; Stencil keeps that attribute on the first client
    // render, so the controller writes the phone's mode itself
    const host = document.createElement("div");
    host.setAttribute("data-any-device-mode", "desktop");
    document.body.append(host);
    resize(375);
    const controller = new DeviceModeController(() => undefined, () => undefined, () => host);
    controller.connect();
    expect(host.getAttribute("data-any-device-mode")).toBe("mobile");
    resize(1280);
    expect(host.getAttribute("data-any-device-mode")).toBe("desktop");
    controller.disconnect();
    // a host without the attribute is left to the render
    const fresh = document.createElement("div");
    document.body.append(fresh);
    new DeviceModeController(() => undefined, () => undefined, () => fresh).update();
    expect(fresh.hasAttribute("data-any-device-mode")).toBe(false);
    host.remove();
    fresh.remove();
  });

  it("shares one pair of media queries between all subscribers", () => {
    const first = subscribeDeviceMode(() => undefined);
    const second = subscribeDeviceMode(() => undefined);
    expect(created).toHaveLength(2);
    const [width, touch] = created;
    expect(width.listeners.size + touch.listeners.size).toBe(2);
    first();
    second();
    expect(width.listeners.size + touch.listeners.size).toBe(0);
  });

  it("reflects the resolved global mode on <html>", () => {
    config.set("deviceMode", "auto");
    initDeviceMode();
    const root = document.documentElement;
    expect(root.getAttribute(DEVICE_MODE_ATTRIBUTE)).toBe("desktop");
    resize(375, true);
    expect(root.getAttribute(DEVICE_MODE_ATTRIBUTE)).toBe("mobile");
    setDeviceMode("desktop");
    expect(root.getAttribute(DEVICE_MODE_ATTRIBUTE)).toBe("desktop");
  });

  it("inherits the closest ancestor's deviceMode across shadow roots", () => {
    // A component host exposes deviceMode as a property; a plain element can set
    // the device-mode attribute; a portaled panel carries data-any-device-mode.
    const dialog = document.createElement("div") as any;
    dialog.deviceMode = "mobile";
    const shadow = dialog.attachShadow({ mode: "open" });
    const footer = document.createElement("footer");
    const button = document.createElement("span");
    footer.appendChild(button);
    shadow.appendChild(footer);
    document.body.appendChild(dialog);
    expect(inheritedDeviceMode(button)).toBe("mobile");

    // A component without its own value is skipped, even with a resolved attribute.
    const inner = document.createElement("div") as any;
    inner.deviceMode = undefined;
    inner.setAttribute(DEVICE_MODE_ATTRIBUTE, "desktop");
    const nested = document.createElement("span");
    inner.appendChild(nested);
    footer.appendChild(inner);
    expect(inheritedDeviceMode(nested)).toBe("mobile");

    const region = document.createElement("section");
    region.setAttribute("device-mode", "desktop");
    const field = document.createElement("span");
    region.appendChild(field);
    shadow.appendChild(region);
    expect(inheritedDeviceMode(field)).toBe("desktop");

    const panel = document.createElement("div");
    panel.setAttribute(DEVICE_MODE_ATTRIBUTE, "mobile");
    const option = document.createElement("span");
    panel.appendChild(option);
    document.body.appendChild(panel);
    expect(inheritedDeviceMode(option)).toBe("mobile");

    const plain = document.createElement("span");
    document.body.appendChild(plain);
    expect(inheritedDeviceMode(plain)).toBeUndefined();
    dialog.remove();
    panel.remove();
    plain.remove();
  });

  it("lets a controller inherit and follow an ancestor's override", () => {
    const parent = document.createElement("div") as any;
    parent.deviceMode = "mobile";
    const child = document.createElement("span");
    parent.appendChild(child);
    document.body.appendChild(parent);

    const own = { value: undefined as string | undefined };
    const seen: string[] = [];
    const controller = new DeviceModeController(
      () => own.value,
      (mode) => seen.push(mode),
      () => child
    );
    controller.connect();
    expect(seen.at(-1)).toBe("mobile");

    // The ancestor changes: its own controller calls overrideChanged().
    parent.deviceMode = "desktop";
    controller.overrideChanged();
    expect(seen.at(-1)).toBe("desktop");

    // The component's own value wins over the inherited one.
    own.value = "mobile";
    controller.overrideChanged();
    expect(seen.at(-1)).toBe("mobile");

    controller.disconnect();
    parent.remove();
  });

  it("works without matchMedia", () => {
    (window as any).matchMedia = undefined;
    expect(resolveDeviceMode("auto")).toBe("desktop");
    expect(resolveDeviceMode("mobile")).toBe("mobile");
    const unsubscribe = subscribeDeviceMode(() => undefined);
    expect(() => unsubscribe()).not.toThrow();
  });
});
