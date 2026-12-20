import type { PreviewChild, PreviewNode } from "./previews.js";

export interface DomInstance {
  element: Node;
  set(key: string, value: any): void;
  listen(name: string, handler: (event: any) => void): void;
  destroy?(): void;
}
export function createDomRenderer(
  host: HTMLElement,
  factory: { create(node: PreviewNode, children: Node[]): DomInstance }
): { update(nodes: PreviewChild[]): void; unmount(): void };
export function setElementProp(element: Element, key: string, value: any): void;
