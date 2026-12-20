import type { PreviewChild } from "./shared/previews.js";

/** The current preview tree; a raw state field, so a new tree re-renders it. */
export class PreviewTree {
  nodes = $state.raw<PreviewChild[]>([]);
}
