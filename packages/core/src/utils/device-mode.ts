import { config } from "../global/config";

/**
 * How a component chooses between its desktop and mobile presentation.
 *
 * - `auto`: mobile on small viewports or touch-only devices, desktop otherwise
 * - `mobile`: always the mobile (touch) presentation
 * - `desktop`: always the desktop presentation
 */
export type DeviceMode = "auto" | "mobile" | "desktop";

/** The presentation a component actually renders after `auto` is resolved. */
export type ResolvedDeviceMode = "mobile" | "desktop";

/** Default for `deviceMode` while the mobile mode is opt-in. */
export const DEFAULT_DEVICE_MODE: DeviceMode = "desktop";

/** Viewport width (px) up to which `auto` resolves to mobile. */
export const DEFAULT_MOBILE_BREAKPOINT = 768;

/** Attribute that carries the resolved mode on `<html>` and on component hosts. */
export const DEVICE_MODE_ATTRIBUTE = "data-any-device-mode";

const TOUCH_QUERY = "(hover: none) and (pointer: coarse)";

const MODES: readonly DeviceMode[] = ["auto", "mobile", "desktop"];

type Listener = () => void;

const listeners = new Set<Listener>();
let queries: MediaQueryList[] = [];

/** Returns the value when it is a known device mode, otherwise `undefined`. */
export const normalizeDeviceMode = (value: unknown): DeviceMode | undefined =>
  typeof value === "string" && (MODES as readonly string[]).includes(value)
    ? (value as DeviceMode)
    : undefined;

/** The global `deviceMode` from the configuration (`desktop` when unset). */
export const getGlobalDeviceMode = (): DeviceMode =>
  normalizeDeviceMode(config.get("deviceMode")) ?? DEFAULT_DEVICE_MODE;

/** The viewport width up to which `auto` resolves to mobile. */
export const getMobileBreakpoint = (): number => {
  const value = config.getNumber("mobileBreakpoint", DEFAULT_MOBILE_BREAKPOINT);
  return value > 0 ? value : DEFAULT_MOBILE_BREAKPOINT;
};

const hasMatchMedia = () =>
  typeof window !== "undefined" && typeof window.matchMedia === "function";

const widthQuery = () => `(max-width: ${getMobileBreakpoint()}px)`;

/** Whether the current viewport/pointer counts as mobile for `auto`. */
export const matchesMobileDevice = (): boolean => {
  if (!hasMatchMedia()) return false;
  return (
    window.matchMedia(widthQuery()).matches ||
    window.matchMedia(TOUCH_QUERY).matches
  );
};

/**
 * Resolves the presentation for a component. A component value (`override`)
 * wins over the global configuration; `auto` follows the viewport and pointer.
 */
export const resolveDeviceMode = (override?: unknown): ResolvedDeviceMode => {
  const mode = normalizeDeviceMode(override) ?? getGlobalDeviceMode();
  if (mode === "auto") return matchesMobileDevice() ? "mobile" : "desktop";
  return mode;
};

const applyDocumentAttribute = () => {
  if (typeof document === "undefined" || !document.documentElement) return;
  document.documentElement.setAttribute(
    DEVICE_MODE_ATTRIBUTE,
    resolveDeviceMode()
  );
};

const notify = () => {
  applyDocumentAttribute();
  listeners.forEach((listener) => listener());
};

const detachQueries = () => {
  queries.forEach((query) => {
    if (typeof query.removeEventListener === "function") {
      query.removeEventListener("change", notify);
    } else {
      (query as any).removeListener?.(notify);
    }
  });
  queries = [];
};

const attachQueries = () => {
  detachQueries();
  if (!hasMatchMedia()) return;
  queries = [window.matchMedia(widthQuery()), window.matchMedia(TOUCH_QUERY)];
  queries.forEach((query) => {
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", notify);
    } else {
      (query as any).addListener?.(notify);
    }
  });
};

/**
 * Calls `listener` whenever the resolved mode may have changed: the viewport
 * crosses the breakpoint, the pointer changes, or `setDeviceMode` /
 * `setMobileBreakpoint` is called. One shared pair of media queries serves
 * every subscriber. Returns the unsubscribe function.
 */
export const subscribeDeviceMode = (listener: Listener): (() => void) => {
  listeners.add(listener);
  if (listeners.size === 1) attachQueries();
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) detachQueries();
  };
};

/** Changes the global `deviceMode` at runtime and updates every component. */
export const setDeviceMode = (mode: DeviceMode) => {
  const value = normalizeDeviceMode(mode);
  if (!value) return;
  config.set("deviceMode", value);
  notify();
};

/** Changes the `auto` breakpoint at runtime and updates every component. */
export const setMobileBreakpoint = (breakpoint: number) => {
  config.set("mobileBreakpoint", breakpoint);
  if (listeners.size > 0) attachQueries();
  notify();
};

/** Sets the resolved mode on `<html>` and keeps it up to date (global script). */
export const initDeviceMode = () => {
  applyDocumentAttribute();
  if (hasMatchMedia()) {
    // Keep the <html> attribute current even when no component listens yet.
    subscribeDeviceMode(() => undefined);
  }
};

/**
 * Small helper that wires a component to the shared resolver:
 *
 * ```ts
 * @Prop() deviceMode?: DeviceMode;
 * @State() resolvedDeviceMode: ResolvedDeviceMode = "desktop";
 * private device = new DeviceModeController(
 *   () => this.deviceMode,
 *   (mode) => (this.resolvedDeviceMode = mode)
 * );
 * connectedCallback() { this.device.connect(); }
 * disconnectedCallback() { this.device.disconnect(); }
 * @Watch("deviceMode") deviceModeChanged() { this.device.update(); }
 * // render: <Host {...this.device.hostAttributes(this.resolvedDeviceMode)}>
 * ```
 */
export class DeviceModeController {
  private unsubscribe?: () => void;

  constructor(
    private readonly getOverride: () => unknown,
    private readonly onChange: (mode: ResolvedDeviceMode) => void
  ) {}

  /** Resolves now and starts listening for changes. */
  connect() {
    this.update();
    if (!this.unsubscribe) {
      this.unsubscribe = subscribeDeviceMode(() => this.update());
    }
  }

  /** Re-resolves the mode, for example after the component prop changed. */
  update() {
    this.onChange(resolveDeviceMode(this.getOverride()));
  }

  /** Stops listening; call it from `disconnectedCallback`. */
  disconnect() {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
  }

  /** Host attributes that expose the resolved mode to CSS. */
  hostAttributes(mode: ResolvedDeviceMode) {
    return { [DEVICE_MODE_ATTRIBUTE]: mode };
  }
}
