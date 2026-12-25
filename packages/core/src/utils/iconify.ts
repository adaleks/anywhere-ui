import Iconify from "@iconify/iconify";
import { Build } from "@stencil/core";
import { loadIcons } from "./load-icons";

/**
 * An Iconify icon name (`prefix:name`, e.g. `fa-solid:check`), as opposed to a
 * `text:` icon or a CSS class icon (`pi pi-check`).
 */
export const isIconifyIcon = (icon?: string | null): icon is string =>
  !!icon && icon.includes(":") && !icon.startsWith("text:");

/** The icon each element currently shows (or is loading). */
const renderedIcons = new WeakMap<HTMLElement, string>();

/**
 * Renders an Iconify icon as inline SVG into `target`.
 *
 * The Iconify script only replaces `<i class="iconify" data-icon>` placeholders in
 * the document, never inside a shadow root, so a shadow component renders the SVG
 * itself. Safe to call from a `ref` on every render: an element that already shows
 * (or loads) `icon` is left alone, and a late load never overwrites a newer icon.
 * Does nothing on the server (the hydrate module), where the icon data is not
 * loaded; the browser renders it after hydration.
 */
export const renderIconify = async (
  target: HTMLElement | null | undefined,
  icon: string | null | undefined,
  options: { width?: string; height?: string } = {}
): Promise<void> => {
  if (!Build.isBrowser || !target) return;
  if (!isIconifyIcon(icon)) {
    if (renderedIcons.has(target)) {
      renderedIcons.delete(target);
      target.innerHTML = "";
    }
    return;
  }
  if (renderedIcons.get(target) === icon) return;
  renderedIcons.set(target, icon);
  try {
    await loadIcons([icon]);
  } catch {
    if (renderedIcons.get(target) === icon) renderedIcons.delete(target);
    return;
  }
  if (renderedIcons.get(target) === icon) {
    target.innerHTML = Iconify.renderHTML(icon, options);
  }
};
