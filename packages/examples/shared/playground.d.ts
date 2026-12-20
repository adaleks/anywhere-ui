import type { PreviewChild } from "./previews.js";

export interface PreviewHandle {
  update(nodes: PreviewChild[]): void;
  unmount(): void;
}
export interface AdapterContext {
  /** Reports a binding anomaly (missing wrapper, unsupported prop) in the event log. */
  report(message: string, detail?: any): void;
}
export interface PlaygroundAdapter {
  mount(host: HTMLElement, context: AdapterContext): PreviewHandle;
  /** The global device mode setter of the build the chapter loads components from. */
  setDeviceMode(mode: "auto" | "mobile" | "desktop"): void;
}
export interface FrameworkInfo {
  id: string;
  label: string;
  binding: string;
  port: number;
}
export const FRAMEWORKS: FrameworkInfo[];
export const THEMES: Array<[string, string]>;
export function formatValue(value: any, limit?: number): string;
export function createPlayground(options: {
  root: HTMLElement;
  framework: "vanilla" | "react" | "vue" | "angular" | "svelte";
  adapter: PlaygroundAdapter;
  version: string;
  /** How the chapter was set up (e.g. Angular "standalone" / "NgModule"), shown next to the version. */
  variant?: string;
}): { select(id: string): void; render(): void };
