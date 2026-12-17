import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { config } from "../../global/config";
import {
  DeviceModeController,
  DEVICE_MODE_ATTRIBUTE,
  getGlobalDeviceMode,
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

  it("defaults to desktop and ignores unknown values", () => {
    expect(getGlobalDeviceMode()).toBe("desktop");
    expect(resolveDeviceMode()).toBe("desktop");
    expect(normalizeDeviceMode("tablet")).toBeUndefined();
    config.set("deviceMode", "tablet");
    expect(resolveDeviceMode()).toBe("desktop");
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

  it("works without matchMedia", () => {
    (window as any).matchMedia = undefined;
    expect(resolveDeviceMode("auto")).toBe("desktop");
    expect(resolveDeviceMode("mobile")).toBe("mobile");
    const unsubscribe = subscribeDeviceMode(() => undefined);
    expect(() => unsubscribe()).not.toThrow();
  });
});
