import { config } from "../global/config";
import { shared } from "./shared";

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

/**
 * Default for `deviceMode` (#385): phones and touch-only devices get the mobile
 * presentation; `setupConfig({ deviceMode: "desktop" })` keeps the desktop one.
 */
export const DEFAULT_DEVICE_MODE: DeviceMode = "auto";

/** Viewport width (px) up to which `auto` resolves to mobile. */
export const DEFAULT_MOBILE_BREAKPOINT = 768;

/** Attribute that carries the resolved mode on `<html>` and on component hosts. */
export const DEVICE_MODE_ATTRIBUTE = "data-any-device-mode";

const TOUCH_QUERY = "(hover: none) and (pointer: coarse)";

const MODES: readonly DeviceMode[] = ["auto", "mobile", "desktop"];

type Listener = () => void;

/**
 * One resolver per page, shared by every AnywhereUI build on it (see
 * `shared.ts`): `setDeviceMode()` imported from `@anywhere-ui/core` must
 * reach components defined from `dist/components`.
 */
interface DeviceModeState {
  listeners: Set<Listener>;
  queries: MediaQueryList[];
  /** The change handler on `queries` (a build removes another build's one). */
  onChange?: () => void;
  initialized: boolean;
}
const state = shared<DeviceModeState>("deviceMode", () => ({
  listeners: new Set<Listener>(),
  queries: [],
  initialized: false,
}));
const listeners = state.listeners;

/** Returns the value when it is a known device mode, otherwise `undefined`. */
export const normalizeDeviceMode = (value: unknown): DeviceMode | undefined =>
  typeof value === "string" && (MODES as readonly string[]).includes(value)
    ? (value as DeviceMode)
    : undefined;

/** The global `deviceMode` from the configuration (`auto` when unset). */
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
  const handler = state.onChange;
  state.queries.forEach((query) => {
    if (typeof query.removeEventListener === "function") {
      query.removeEventListener("change", handler);
    } else {
      (query as any).removeListener?.(handler);
    }
  });
  state.queries = [];
  state.onChange = undefined;
};

const attachQueries = () => {
  detachQueries();
  if (!hasMatchMedia()) return;
  state.queries = [window.matchMedia(widthQuery()), window.matchMedia(TOUCH_QUERY)];
  state.onChange = notify;
  state.queries.forEach((query) => {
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

/** The next element up the composed tree: the parent, or the shadow host. */
const composedParent = (node: Element): Element | null => {
  if (node.parentElement) return node.parentElement;
  const root = node.getRootNode?.() as ShadowRoot | Document | undefined;
  return root && (root as ShadowRoot).host ? (root as ShadowRoot).host : null;
};

/**
 * The device mode a component inherits when it has no `deviceMode` of its own:
 * the explicit `deviceMode` of the closest ancestor (a component prop or a
 * `device-mode` attribute on any element), across shadow roots. A plain element
 * with `data-any-device-mode`, such as a portaled overlay panel, counts too;
 * component hosts only reflect their resolved mode there, so they are skipped.
 * Returns `undefined` when no ancestor sets one (the global mode applies).
 */
export const inheritedDeviceMode = (host?: Element | null): DeviceMode | undefined => {
  const top = typeof document !== "undefined" ? document.documentElement : null;
  let node = host ? composedParent(host) : null;
  while (node && node !== top) {
    const isComponent = "deviceMode" in node;
    const mode =
      normalizeDeviceMode(isComponent ? (node as any).deviceMode : undefined) ??
      normalizeDeviceMode(node.getAttribute("device-mode")) ??
      (isComponent ? undefined : normalizeDeviceMode(node.getAttribute(DEVICE_MODE_ATTRIBUTE)));
    if (mode) return mode;
    node = composedParent(node);
  }
  return undefined;
};

/**
 * Re-resolves every component, for example after a component's own
 * `deviceMode` changed: its descendants inherit it.
 */
export const refreshDeviceMode = () => notify();

/** Sets the resolved mode on `<html>` and keeps it up to date (global script). */
export const initDeviceMode = () => {
  applyDocumentAttribute();
  if (state.initialized) return;
  state.initialized = true;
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
 *   (mode) => (this.resolvedDeviceMode = mode),
 *   () => this.element // optional: inherit an ancestor's deviceMode
 * );
 * connectedCallback() { this.device.connect(); }
 * disconnectedCallback() { this.device.disconnect(); }
 * @Watch("deviceMode") deviceModeChanged() { this.device.overrideChanged(); }
 * // render: <Host {...this.device.hostAttributes(this.resolvedDeviceMode)}>
 * ```
 */
export class DeviceModeController {
  private unsubscribe?: () => void;

  constructor(
    private readonly getOverride: () => unknown,
    private readonly onChange: (mode: ResolvedDeviceMode) => void,
    private readonly getHost?: () => Element | null | undefined
  ) {}

  /** The mode this component asks for: its own, else the inherited one. */
  private get requested(): DeviceMode | undefined {
    return (
      normalizeDeviceMode(this.getOverride()) ??
      (this.getHost ? inheritedDeviceMode(this.getHost()) : undefined)
    );
  }

  /** Resolves now and starts listening for changes. */
  connect() {
    this.update();
    if (!this.unsubscribe) {
      this.unsubscribe = subscribeDeviceMode(() => this.update());
    }
  }

  /** Re-resolves the mode, for example after the component prop changed. */
  update() {
    const mode = resolveDeviceMode(this.requested);
    this.onChange(mode);
    // The render sets the attribute through `hostAttributes()`, except on the first client
    // render of a server-rendered host: Stencil then keeps an attribute the host already has
    // (it reads the host property of that name, which a data attribute has none of). The
    // server resolves `auto` to desktop, so a phone would keep "desktop" on every component
    // it hydrates (#385); set it here too.
    const host = this.getHost?.();
    if (host?.getAttribute?.(DEVICE_MODE_ATTRIBUTE) && host.getAttribute(DEVICE_MODE_ATTRIBUTE) !== mode) {
      host.setAttribute(DEVICE_MODE_ATTRIBUTE, mode);
    }
  }

  /**
   * Call it when the component's own `deviceMode` changed: re-resolves this
   * component and every other one, since descendants inherit the value.
   */
  overrideChanged() {
    if (this.unsubscribe) refreshDeviceMode();
    else this.update();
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
