/**
 * Mounts the interactive native example for each 0.7.0 component inside any
 * framework playground. The host element is re-used so framework renderers only
 * need a small ref/effect for the `mountShellExample` call.
 */
export function mountShellExample(host, id, config = {}) {
  if (!host) return;
  host.innerHTML = "";

  const applyConfig = (element) => {
    for (const [key, value] of Object.entries(config)) {
      if (value === undefined) continue;
      try {
        element[key] = value;
      } catch {
        // readonly framework wrapper property
      }
    }
  };

  const button = (label, action) => {
    const element = document.createElement("button");
    element.type = "button";
    element.className = "demo-button";
    element.textContent = label;
    element.addEventListener("click", action);
    host.appendChild(element);
    return element;
  };

  switch (id) {
    case "dialog": {
      const dialog = document.createElement("any-dialog");
      dialog.header = config.header || "Edit profile";
      dialog.innerHTML = "<p>Dialog content uses the shared overlay controller.</p>";
      host.appendChild(dialog);
      button("Open dialog", () => (dialog.visible = true));
      break;
    }
    case "drawer": {
      const drawer = document.createElement("any-drawer");
      drawer.header = config.header || "Filters";
      drawer.position = config.position || "right";
      drawer.innerHTML = "<p>Drawer content uses the same focus contract.</p>";
      host.appendChild(drawer);
      button("Open drawer", () => (drawer.visible = true));
      break;
    }
    case "tooltip": {
      const tooltip = document.createElement("any-tooltip");
      tooltip.content = config.content || "Helpful text";
      tooltip.position = config.position || "top";
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "demo-button";
      trigger.textContent = "Hover or focus me";
      tooltip.appendChild(trigger);
      host.appendChild(tooltip);
      break;
    }
    case "popover": {
      const popover = document.createElement("any-popover");
      popover.position = config.position || "bottom";
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "demo-button";
      trigger.slot = "trigger";
      trigger.textContent = "Open popover";
      popover.appendChild(trigger);
      const content = document.createElement("p");
      content.textContent = "Popover content";
      popover.appendChild(content);
      host.appendChild(popover);
      break;
    }
    case "menu": {
      const menu = document.createElement("any-menu");
      menu.items = config.items || [
        { label: "New file" },
        { label: "Open recent", items: [{ label: "Project A" }] },
        { separator: true },
        { label: "Settings" },
      ];
      host.appendChild(menu);
      break;
    }
    case "menubar": {
      const menubar = document.createElement("any-menubar");
      menubar.items = config.items || [
        { label: "File", items: [{ label: "New" }, { label: "Open" }] },
        { label: "Edit" },
        { label: "Help" },
      ];
      host.appendChild(menubar);
      break;
    }
    case "breadcrumb": {
      const breadcrumb = document.createElement("any-breadcrumb");
      breadcrumb.items = config.items || [
        { label: "Home", url: "/" },
        { label: "Components" },
        { label: "Breadcrumb" },
      ];
      breadcrumb.separator = config.separator || "/";
      host.appendChild(breadcrumb);
      break;
    }
    case "contextmenu": {
      const contextmenu = document.createElement("any-contextmenu");
      contextmenu.items = config.items || [
        { label: "Copy" },
        { label: "Paste" },
        { separator: true },
        { label: "Delete" },
      ];
      const target = document.createElement("div");
      target.className = "context-target";
      target.tabIndex = 0;
      target.textContent = "Right click or press Shift+F10";
      contextmenu.appendChild(target);
      host.appendChild(contextmenu);
      break;
    }
    case "skeleton": {
      const skeleton = document.createElement("any-skeleton");
      skeleton.width = config.width || "18rem";
      skeleton.height = config.height || "1rem";
      skeleton.shape = config.shape || "rectangle";
      host.appendChild(skeleton);
      break;
    }
    case "progress-bar": {
      const progress = document.createElement("any-progress-bar");
      progress.value = config.value ?? 65;
      progress.max = config.max ?? 100;
      progress.mode = config.mode || "determinate";
      progress.label = config.label || "Uploading";
      host.appendChild(progress);
      break;
    }
    case "confirm-dialog": {
      const dialog = document.createElement("any-confirm-dialog");
      dialog.header = config.header || "Delete project";
      dialog.message = config.message || "This cannot be undone.";
      host.appendChild(dialog);
      button("Open confirmation", () => (dialog.visible = true));
      break;
    }
    case "accordion": {
      const accordion = document.createElement("any-accordion");
      accordion.innerHTML = `<any-accordion-panel header="One">First panel</any-accordion-panel><any-accordion-panel header="Two">Second panel</any-accordion-panel>`;
      host.appendChild(accordion);
      break;
    }
    case "tree": {
      const tree = document.createElement("any-tree");
      tree.nodes = config.nodes || [
        { key: "src", label: "src", children: [{ key: "app", label: "app" }] },
        { key: "readme", label: "README.md" },
      ];
      tree.selectionMode = config.selectionMode || "single";
      tree.checkbox = config.checkbox ?? false;
      host.appendChild(tree);
      break;
    }
    case "date-picker": {
      const picker = document.createElement("any-date-picker");
      picker.value = config.value ? new Date(config.value) : new Date(2024, 5, 10);
      picker.selectionMode = config.selectionMode || "single";
      picker.view = config.view || "date";
      picker.inline = config.inline ?? false;
      picker.showTime = config.showTime ?? false;
      picker.timeOnly = config.timeOnly ?? false;
      picker.hourFormat = config.hourFormat === "12" || config.hourFormat === "24" ? config.hourFormat : undefined;
      picker.presets = config.presets || [];
      picker.placeholder = config.placeholder || "Select a date";
      picker.showButtonBar = config.showButtonBar ?? true;
      picker.locale = config.locale || "en-US";
      picker.firstDayOfWeek = config.firstDayOfWeek ?? 0;
      picker.minDate = config.minDate ? new Date(config.minDate) : null;
      picker.maxDate = config.maxDate ? new Date(config.maxDate) : null;
      picker.disabledDates = config.disabledDates || null;
      picker.required = config.required ?? false;
      picker.invalid = config.invalid ?? false;
      picker.helperText = config.helperText || undefined;
      host.appendChild(picker);
      break;
    }
    case "data-table": {
      const table = document.createElement("any-data-table");
      table.columns = config.columns || [
        { field: "name", header: "Name", sortable: true, filter: true },
        { field: "role", header: "Role" },
      ];
      table.value = config.value || [
        { name: "Ada", role: "Engineer" },
        { name: "Grace", role: "Admiral" },
        { name: "Linus", role: "Engineer" },
      ];
      table.selectionMode = config.selectionMode || "multiple";
      table.dataKey = config.dataKey || "name";
      table.paginator = config.paginator ?? true;
      table.showCurrentPageReport = config.showCurrentPageReport ?? true;
      host.appendChild(table);
      break;
    }
    case "paginator": {
      const paginator = document.createElement("any-paginator");
      paginator.totalRecords = config.totalRecords ?? 42;
      paginator.rows = config.rows ?? 10;
      paginator.showCurrentPageReport = config.showCurrentPageReport ?? true;
      host.appendChild(paginator);
      break;
    }
    case "toast": {
      const toast = document.createElement("any-toast");
      toast.position = config.position || "bottom-right";
      host.appendChild(toast);
      button("Show toast", () =>
        toast.show({
          severity: "success",
          summary: "Saved",
          detail: "Application-shell example",
          life: 2500,
        })
      );
      break;
    }
    default:
      break;
  }

  for (const child of host.children) {
    if (child.tagName.startsWith("ANY-")) applyConfig(child);
  }
}
