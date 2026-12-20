export interface PreviewNode {
  tag: string;
  props: Record<string, any>;
  on: Record<string, (event: any) => void>;
  children: Array<PreviewNode | string>;
  /** Set on the section's root: the prop bound two-way (value/checked). */
  model?: "value" | "checked";
  /** Called by adapters with the value their model binding delivered. */
  onModel?: (value: any) => void;
}
export type PreviewChild = PreviewNode | string;
export function h(tag: string, props?: Record<string, any>, ...children: any[]): PreviewNode;
export function previewFor(section: any, ctx: any): PreviewChild[];
