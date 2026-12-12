/**
 * Wires the static application-shell example markup used by every framework
 * playground. The markup itself lives in sections.js (SHELL_MARKUP); this
 * helper assigns array properties and the imperative toast/dialog actions.
 */
export function setupShellDemo(root, items) {
  if (!root) return;
  const menuItems = Array.isArray(items) ? items : [];

  for (const selector of ["any-menu", "any-menubar", "any-contextmenu"]) {
    const element = root.querySelector(selector);
    if (element) element.items = menuItems;
  }

  const breadcrumb = root.querySelector("any-breadcrumb");
  if (breadcrumb) {
    breadcrumb.items = [
      { label: "Home", url: "/" },
      { label: "Components" },
      { label: "Application shell" },
    ];
  }

  const dialog = root.querySelector("any-dialog");
  root.querySelector("[data-shell-dialog]")?.addEventListener("click", () => {
    if (dialog) dialog.visible = true;
  });

  const drawer = root.querySelector("any-drawer");
  root.querySelector("[data-shell-drawer]")?.addEventListener("click", () => {
    if (drawer) drawer.visible = true;
  });

  const toast = root.querySelector("any-toast");
  root.querySelector("[data-shell-toast]")?.addEventListener("click", () => {
    toast?.show?.({
      severity: "success",
      summary: "Saved",
      detail: "Application-shell example",
      life: 2500,
    });
  });
}
